#!/usr/bin/env python3
"""Inspect a photo closely and convert between photo pixels and building feet.

    python building-models/photo.py DIR zoom U0 V0 U1 V1 [...]      write zoom-N.png (up to 6 regions)
    python building-models/photo.py DIR zoom "front door" "porch*"  close-ups of built parts with model edges (up to 6)
    python building-models/photo.py DIR feet x=-27.5 U,V [...]      photo pixels to feet on x=, y= or z= plane
    python building-models/photo.py DIR wall NAME U0,V0,U1,V1 [...] opening pixels projected onto a part's wall (any angle)
    python building-models/photo.py DIR pixel X,Y,Z [...]           building feet to photo pixels
    python building-models/photo.py DIR marks                       leave-one-out camera refit to spot a bad mark

DIR is a work folder such as building-models/work/9544. Pixel coordinates are in photo-0.png
pixels (matching solved.json and spec.json). Dark crops are brightened for legibility; do not
sample colors from zoom sheets. It opens the photo named in reading.json, or photo-0. Add --photo photo-1
anywhere to inspect another. Each zoom writes a new zoom-N.png and prints its path: open that one.
"""

import fnmatch
import json
from pathlib import Path
import pickle
import re
import sys

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
WIDE, TALL = 780, 620


def load(d, name):
    d = Path(d)
    png = d / f"{name}.png"
    full = d / f"{name}-full.jpg"
    f = full if full.exists() else png
    if not f.exists():
        sys.exit(f"{f} is missing.")
    im = cv2.imread(str(f))
    if f == full and png.exists():
        ref = cv2.imread(str(png))
        k = max(im.shape[:2]) / max(ref.shape[:2])
    else:
        k = 1.0
    return d, im, k


def bright(c):
    """Lift a dark crop so its middle tone is readable; leave a bright crop alone."""
    mid = np.median(cv2.cvtColor(c, cv2.COLOR_BGR2GRAY)) / 255
    g = np.clip(np.log(0.5) / np.log(np.clip(mid, 0.02, 0.98)), 0.45, 1.0)
    return (255 * (c / 255.0) ** g).astype(np.uint8)


def label(c, v, at):
    x, y = at
    cv2.rectangle(c, (x - 1, y - 10), (x + 8 * len(str(v)), y + 2), (0, 0, 0), -1)
    cv2.putText(c, str(v), at, 0, 0.4, (255, 255, 255), 1, cv2.LINE_AA)


def close_up(im, k, b, title="", lift=True):
    H, W = im.shape[:2]
    u0, v0, u1, v1 = b
    u0, v0, u1, v1 = max(0, u0), max(0, v0), min(W / k, u1), min(H / k, v1)
    if u1 - u0 < 4 or v1 - v0 < 4:
        sys.exit(f"{b} is outside the photo, or too small.")
    c = im[int(v0 * k) : int(v1 * k), int(u0 * k) : int(u1 * k)]
    s = min(WIDE / (u1 - u0), TALL / (v1 - v0))
    size = (int((u1 - u0) * s), int((v1 - v0) * s))
    c = cv2.resize(c, size, interpolation=cv2.INTER_AREA if s < k else cv2.INTER_CUBIC)
    c = bright(c) if lift else c
    lay = c.copy()
    step = next(q for q in (10, 20, 50, 100, 200) if q * s >= 45)
    lines = [(v, 0, int((v - u0) * s)) for v in range(int(-(-u0 // step) * step), int(u1), step)]
    lines += [(v, 1, int((v - v0) * s)) for v in range(int(-(-v0 // step) * step), int(v1), step)]
    for v, down, at in lines:
        cv2.line(lay, (0, at) if down else (at, 0), (size[0], at) if down else (at, size[1]), (0, 255, 255), 1)
    c = cv2.addWeighted(lay, 0.45, c, 0.55, 0)
    for v, down, at in lines:
        label(c, v, (2, at - 2) if down else (at + 2, 11))
    out = np.full((TALL + 20, WIDE, 3), 255, np.uint8)
    out[20 : 20 + size[1], : size[0]] = c
    cv2.putText(out, title or f"u {u0:.0f} to {u1:.0f}, v {v0:.0f} to {v1:.0f}", (3, 14), 0, 0.45, (0, 0, 160), 1, cv2.LINE_AA)
    return out


def read_sheet(d):
    """Re-label read.png's grid in photo-0.png pixels instead of scaled sheet pixels."""
    from sheet import shown

    d = Path(d)
    im, old = cv2.imread(str(d / "photo-0.png")), cv2.imread(str(d / "read.png"))
    s = shown(im.shape[1], im.shape[0])
    W = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).shape[1]
    c = cv2.resize(im, (W, old.shape[0]), interpolation=cv2.INTER_AREA)
    lay = c.copy()
    grid = [(v, down, int(v * s)) for down, end in ((0, im.shape[1]), (1, im.shape[0])) for v in range(50, end, 50)]
    for v, down, at in grid:
        cv2.line(lay, (0, at) if down else (at, 0), (W, at) if down else (at, old.shape[0]), (0, 255, 255) if v % 100 else (0, 0, 255), 1)
    c = cv2.addWeighted(lay, 0.4, c, 0.6, 0)
    for v, down, at in grid:
        if v % 100 == 0:
            label(c, v, (2, at - 3) if down else (at + 2, 12))
    cv2.imwrite(str(d / "read.png"), np.hstack([c, old[:, W:]]))


def sheet(cells, path, across=2):
    cells = cells + [np.full_like(cells[0], 255)] * (-len(cells) % across)
    cv2.imwrite(str(path), np.vstack([np.hstack(cells[i : i + across]) for i in range(0, len(cells), across)]))
    print(path)


def fresh(d):
    """Return the next unused zoom-N.png path so earlier close-ups are kept."""
    used = [int(m[1]) for f in d.glob("zoom-*.png") if (m := re.fullmatch(r"zoom-(\d+)\.png", f.name))]
    return d / f"zoom-{max(used, default=0) + 1}.png"


def camera(d, name):
    f = Path(d) / "solved.json"
    cams = json.loads(f.read_text())["cameras"] if f.exists() else {}
    if name not in cams:
        sys.exit(f"No camera for {name} yet. Solve the camera with solve.py or model.py finish first.")
    return cams[name]


def pick(parts, names):
    """What to show for each name: up to three parts one by one, or more of them together in one close-up.
    A window or door is built as several parts, such as "front A window 2 frame", so its own name finds them all."""
    out, unknown = [], []
    for a in names:
        exact = [p for p in parts if fnmatch.fnmatchcase(p[0], a)]
        some = exact or [p for p in parts if fnmatch.fnmatchcase(p[0], a + " *")]
        if not some:
            unknown.append(a)
        elif len(some) > 3 or not exact or len(names) > 1:
            out.append((a, np.vstack([p[3] for p in some])))
        else:
            out += [(p[0], p[3]) for p in some]
    return out, unknown


def zoom(d, name, args):
    from look import edges
    from render import raster
    from solve import project

    d, im, k = load(d, name)
    numbers = " ".join(args).split()  # also when the shell passes them as one word
    if all(re.fullmatch(r"-?\d+(\.\d+)?", a) for a in numbers):
        args = numbers
        v = [float(a) for a in args]
        if len(v) % 4 or not 1 <= len(v) // 4 <= 6:
            sys.exit("Give four numbers for each region, up to six regions.")
        return sheet([close_up(im, k, v[i : i + 4]) for i in range(0, len(v), 4)], fresh(d), 1 if len(v) == 4 else 2)
    cam = camera(d, name)
    K = pickle.loads((d / "parts.pkl").read_bytes())
    picked, unknown = pick(K["parts"], args)
    if unknown:
        print("No part has this name:", ", ".join(unknown), "(part.py DIR list shows them)")
    if not picked:
        sys.exit("Nothing to show.")
    if picked[6:]:
        print("Not shown, only six fit:", ", ".join(n for n, _ in picked[6:]))
    drawn = raster(K["parts"], K["colors"], cam, None, tuple(cam["size"]))
    ph = cv2.resize(im, tuple(cam["size"]), interpolation=cv2.INTER_AREA)
    red = edges(ph, drawn)
    cells = []
    for n, V in picked[:6]:
        uv, z = project(cam["cam"], V, cam["size"])
        uv = uv[z > 1]
        if not len(uv):
            print(f"{n} is behind the camera")
            continue
        (u0, v0), (u1, v1) = uv.min(0), uv.max(0)
        pad = max(30, 0.25 * max(u1 - u0, v1 - v0))
        b = (u0 - pad, v0 - pad, u1 + pad, v1 + pad)
        if b[0] >= cam["size"][0] - 4 or b[1] >= cam["size"][1] - 4 or b[2] <= 4 or b[3] <= 4:
            print(f"{n} is outside the photo")
            continue
        cells += [close_up(im, k, b, n), close_up(red, 1, b, f"{n}: model edges in red")]
    if cells:
        sheet(cells, fresh(d))


def points(args, n):
    try:
        out = [[float(v) for v in a.split(",")] for a in args]
    except ValueError:
        out = []
    if not out or any(len(p) != n for p in out):
        sys.exit(f"Give points as {n} comma-separated numbers with no spaces.")
    return out


def feet(d, name, args):
    from solve import back

    plane = re.fullmatch(r"([xyz])=(-?\d+(?:\.\d+)?)", args[0]) if args else None
    if not plane:
        sys.exit("Name a plane first: x=-27.5 for a front wall, y=14 for a side wall, z=0 for ground.")
    axis, at = "xyz".index(plane[1]), float(plane[2])
    c = camera(d, name)
    eye = np.array(c["cam"][3:6])
    for uv in points(args[1:], 2):
        X = back(c["cam"], uv, axis, at, c["size"])
        ray = X - eye
        steep = abs(ray[axis]) / np.linalg.norm(ray)
        px = np.linalg.norm(back(c["cam"], [uv[0] + 1, uv[1] + 1], axis, at, c["size"]) - X)
        print(
            f"{uv[0]:g},{uv[1]:g} -> x {X[0]:.2f}  y {X[1]:.2f}  z {X[2]:.2f}   "
            f"one pixel is {px:.2f} ft" + ("   << almost edge-on, so rough" if steep < 0.25 else "")
        )


def walls(parts, name):
    """Upright faces of a part as (start, end, outward_normal) and a burial predicate."""
    import shapely
    from shorthand import shape, top_at

    part = next((p for p in parts if p["name"] == name and "area" in p), None)
    if part is None:
        sys.exit(f"No part named {name!r} with an area. Parts with walls: " + ", ".join(p["name"] for p in parts if p["type"] == "mass"))
    others = [(p, shape(p["area"])) for p in parts if p["type"] == "mass" and p["name"] != name]

    def buried(x, y, z):
        return any(p.get("base", -9) < z < top_at(p, x, y) and g.contains(shapely.Point(x, y)) for p, g in others)

    g = shapely.geometry.polygon.orient(shape(part["area"]))
    P, out = np.array(g.exterior.coords), []
    for a, b in zip(P[:-1], P[1:]):
        e = b - a
        if np.hypot(*e) < 0.8:
            continue
        out.append((a, b, np.array([e[1], -e[0]]) / np.hypot(*e)))
    return out, buried


def on_wall(c, faces, buried, px):
    """Project an opening pixel box onto the nearest visible face of a part."""
    from solve import undistort_xy

    K = np.array(c["cam"][:7], float)
    R, eye = cv2.Rodrigues(K[:3])[0], K[3:6]

    def ray(u, v):
        xn, yn = undistort_xy(c["cam"], float(u), float(v), c["size"])
        return np.array([xn, yn, 1.0]) @ R

    found = []
    for a, b, n in faces:
        if (eye[:2] - a) @ n <= 0:
            continue
        m, L = (a + b) / 2, np.hypot(*(b - a))
        along = np.array([n[1], -n[0]])

        def hit(u, v, m=m, n=n, along=along):
            d = ray(u, v)
            t = ((m - eye[:2]) @ n) / (d[:2] @ n)
            X = eye + d * t
            return t, float((X[:2] - m) @ along), float(X[2])

        (_, p, z1), (_, q, z0) = hit(*px[:2]), hit(*px[2:])
        t, u, z = hit((px[0] + px[2]) / 2, (px[1] + px[3]) / 2)
        if t <= 0 or buried(*(m + along * np.clip(u, 0.2 - L / 2, L / 2 - 0.2) + n * 0.3), z):
            continue
        d = ray((px[0] + px[2]) / 2, (px[1] + px[3]) / 2)
        found.append((max(0, abs(u) - L / 2), t, (a, b, n), m, [min(p, q), max(p, q), min(z0, z1), max(z0, z1)], abs(d[:2] @ n) / np.linalg.norm(d), L))
    if not found:
        return None
    found.sort(key=lambda f: (round(f[0] * 2), f[1]))
    over, _, face, m, box, square, L = found[0]
    return face, m, box, square, max(over, max(-L / 2 - box[0], box[1] - L / 2, 0))


def placed(c, parts, p, photo_name):
    """Turn {"on": part, "px": [...]} into an axis-aligned or turned opening dict."""
    q = {k: v for k, v in p.items() if k not in ("on", "px")}
    got = on_wall(c, *walls(parts, p["on"]), p["px"])
    if got is None:
        sys.exit(f"{p['name']}: the camera sees no wall of {p['on']} there.")
    (_, _, n), m, box, square, over = got
    said = f"{p['name']}: {box[1] - box[0]:.1f} x {box[3] - box[2]:.1f} ft, sill {box[2]:.1f}"
    ax = int(abs(n[1]) > abs(n[0]))
    if abs(n[ax]) > 0.9995:
        q |= {"wall": (("back", "left") if n[ax] > 0 else ("front", "right"))[ax], "at": round(float(m[ax]), 2), "px": [photo_name, *p["px"]]}
        said += f", {q['wall']} wall at {q['at']}"
    else:
        q |= {
            "wall": "front",
            "at": 0,
            "box": [round(float(v), 2) for v in box],
            "seen": [photo_name, *p["px"]],
            "turn": [*(round(float(v), 3) for v in m), round(float(np.degrees(np.arctan2(n[1], n[0]))) - 180, 2)],
        }
        said += f", on the wall facing {np.degrees(np.arctan2(n[1], -n[0])):+.0f} degrees from the street (+ is left)"
    if over > 0.3:
        said += f"   << {over:.1f} ft past the end of that wall. Wrong pixels, wrong part, or a camera that is off"
    if square < 0.25:
        said += "   << almost edge-on, so its width is rough. Give a usual width by hand if it looks wrong"
    return q, said


def expanded(d):
    from shorthand import expand

    d = Path(d)
    read = lambda n: json.loads((d / n).read_text())  # noqa: E731
    return expand(read("spec.json"), read("facts.json"), read("solved.json")["boxes"])


def wall(d, name, args):
    d = Path(d)
    c, parts = camera(d, name), expanded(d)
    for i, px in enumerate(points(args[1:], 4)):
        q, said = placed(c, parts, {"type": "window", "name": f"{args[0]} window {i + 1}", "from": "photo", "on": args[0], "px": px}, name)
        print(said)
        print("  " + json.dumps(q))


def pixel(d, name, args):
    from solve import project

    c = camera(d, name)
    X = points(args, 3)
    uv, z = project(c["cam"], X, c["size"])
    for p, q, depth in zip(X, uv, z):
        off = depth < 0 or not (0 <= q[0] <= c["size"][0] and 0 <= q[1] <= c["size"][1])
        print(f"{p[0]:g},{p[1]:g},{p[2]:g} -> {q[0]:.0f},{q[1]:.0f}" + ("   outside the photo" if off else ""))


def marks(d, name):
    from shorthand import spot
    from solve import camera as fit, eye_range, get_config, project, street_ground_z

    d = Path(d)
    spec, survey, facts = (json.loads((d / f).read_text()) for f in ("spec.json", "survey.json", "facts.json"))
    ph = spec.get("photos", {}).get(name)
    if not ph:
        sys.exit("No marks yet. Apply a reading and solve first.")
    size, focal = next((p["size"], p.get("focal_px")) for p in facts["photos"] if p["file"] == f"{name}.png")
    default_g = street_ground_z(d, facts, survey) if get_config().street_ground else float(np.median([v for v in survey["ground"].values() if v is not None]))
    ground = ph.get("ground", default_g)
    solved = camera(d, name)
    new = solved.get("renamed", {})
    M = [m if len(m) == 5 else [*m[:2], *spot(spec, new.get(m[2], m[2]))] for m in ph["marks"]]
    E = [e if len(e) == 6 else [*e[:4], *spot(spec, new.get(e[4], e[4]), True)[:2]] for e in ph.get("edges", [])]
    eye = np.array(solved["cam"][3:6])
    away = eye - np.mean([m[2:5] for m in M], 0)
    turn = float(np.degrees(np.arctan2(away[1], away[0])))
    far = (float(np.hypot(*away[:2])),)
    go = lambda A: fit(A, E, focal, size, ground, (turn - 20, turn, turn + 20), far, 150, eye=eye_range(name, ph))  # noqa: E731
    cam, err, _ = go(M)
    print(f"all {len(M)} marks: median {np.median(err):.1f} px, worst {err.max():.0f}, eye {np.round(cam[3:6], 1).tolist()}")
    if 2 * (len(M) - 1) + len(E) < 8 or len(M) < 5:
        return print("Too few marks to leave one out. Add more.")
    print("leaving out one at a time: `lands` is how far the others put it from where you marked it")
    rows = []
    for i, m in enumerate(M):
        c, e, _ = go(M[:i] + M[i + 1 :])
        q = project(c, m[2:5], size)[0][0]
        rows.append((float(np.median(e)), float(e.max()), float(np.hypot(*(q - m[:2]))), q, c, i))
    usual = np.median([r[2] for r in rows])
    for med, worst, lands, q, c, i in rows:
        m = ph["marks"][i]
        odd = lands > 25 and lands > 2.5 * usual and med < 0.75 * np.median(err)
        print(
            f"  {str(m[2] if len(m) == 3 else m[2:]):<24} at {m[0]:.0f},{m[1]:.0f}  the rest: median {med:.1f}, worst {worst:.0f}   "
            f"lands {lands:.0f} px off, at {q[0]:.0f},{q[1]:.0f}   eye z {c[5]:.1f}" + ("   << check this one first" if odd else "")
        )
    print("A mark far from all the others lands far off even when it is right. Look at it before you move or drop it.")


def main_photo(d):
    """The photo the reading was made from. Marks, boxes and most questions are about that one."""
    f = Path(d) / "reading.json"
    try:
        return json.loads(f.read_text()).get("photo", "photo-0")
    except (OSError, ValueError, AttributeError):
        return "photo-0"


def main(a):
    name = None
    if "--photo" in a:
        i = a.index("--photo")
        if i + 1 == len(a):
            sys.exit("Name the photo after --photo, as in --photo photo-1")
        name = a[i + 1]
        a = a[:i] + a[i + 2 :]
    if len(a) < 2:
        sys.exit(__doc__)
    folder, what, *rest = a
    if name is None and (name := main_photo(folder)) != "photo-0":
        print(f"Using {name}, the photo in reading.json")
    if what == "marks" and not rest:
        marks(folder, name)
    elif what in ("zoom", "feet", "wall", "pixel") and rest:
        {"zoom": zoom, "feet": feet, "wall": wall, "pixel": pixel}[what](folder, name, rest)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
