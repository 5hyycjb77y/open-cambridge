#!/usr/bin/env python3
"""Sanity-check the unphotographed sides of a built model.

    python building-models/backs.py DIR

Lists openings on unseen walls floor by floor, and every deck, porch and landing with its
doors, railings and path down to ground. `<<` marks items to explain or fix; these are
prompts for review, not automatic errors. Writes DIR/backs.json.
"""

import json
from pathlib import Path
import re
import sys

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, str(Path(__file__).resolve().parent))
OUT = {"front": (-1, 0), "back": (1, 0), "left": (0, 1), "right": (0, -1)}


def shape(a):
    return Polygon(a).buffer(0) if np.ndim(a[0]) else box(min(a[0], a[1]), min(a[2], a[3]), max(a[0], a[1]), max(a[2], a[3]))


def heights(p):
    v = [float(q) if isinstance(q, (int, float)) else -9.0 for q in np.ravel(np.array(p.get("z", [-9]), object))]
    return min(v), max(v)


def openings(parts, boxes):
    for p in parts:
        if p["type"] not in ("door", "window", "windows", "fill") or p.get("hidden") or p.get("wall") not in OUT:
            continue
        b = p.get("box") or boxes.get(p["name"])
        if b and "turn" in p:
            a = np.radians(p["turn"][2])
            turn = lambda x, y: (x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a))  # noqa: E731
            n = turn(*OUT[p["wall"]])
            wall = max(OUT, key=lambda w: OUT[w][0] * n[0] + OUT[w][1] * n[1])
            u, at = (b[0] + b[1]) / 2, p.get("at", 0)
            spot = turn(*((at, u) if p["wall"] in ("front", "back") else (u, at)))
            yield (
                "door" if p["type"] == "door" else "window",
                wall,
                p["name"],
                Point(p["turn"][0] + spot[0], p["turn"][1] + spot[1]),
                float(b[2]),
                float(b[3]),
                p.get("from", "guess"),
            )
            continue
        if b:
            spots, z = [(b[0] + b[1]) / 2], b[2:]
        elif "centers" in p:
            spots, z = p["centers"], p["z"]
        else:
            continue
        z = np.ravel(z)
        for s in spots:
            at = (p["at"], s) if p["wall"] in ("front", "back") else (s, p["at"])
            yield ("door" if p["type"] == "door" else "window", p["wall"], p["name"], Point(at), float(z[0]), float(z[-1]), p.get("from", "guess"))


NOT_FLOORS = (
    r"roof\b(?! deck)|soffit|cornice|ceiling|beam|cap\b|header|step|tread|pier|base|"
    r"foundation|gutter|canopy|hood|belt|skirt|band|trim|frieze|eave|water table|"
    r"planter|bulkhead|hatch|chimney|window well|skylight"
)


def floors_of(parts):
    for p in parts:
        if p["type"] != "block" or "area" not in p or p.get("material") == "roof" or re.search(NOT_FLOORS, p["name"], re.I):
            continue
        g, z = shape(p["area"]), heights(p)
        inside = [
            shape(q["area"])
            for q in parts
            if q["type"] == "mass"
            and "area" in q
            and (q["base"] if isinstance(q.get("base"), (int, float)) else -9) < z[1] + 1
            and over(q, g) > z[1] + 3
        ]
        free = g.difference(shapely.union_all(inside)) if inside else g
        solid = p["z"][0] == "ground" and z[1] < 9
        if 12 <= free.area <= 500 and not free.buffer(-1.3).is_empty and (solid or z[1] - z[0] < 1.8):
            yield p["name"], g, float(z[1])


def over(mass, g):
    from shorthand import top_at

    here = shape(mass["area"]).intersection(g)
    if here.is_empty:
        return -9.0
    c = here.representative_point()
    if not isinstance(mass.get("top"), dict):
        return float(mass["top"])
    return 99.0 if "hip" in mass["top"] else float(top_at(mass, c.x, c.y))


def way_down(g, z, parts, stairs, ground):
    flat = []
    for p in parts:
        if p["type"] == "block" and "area" in p and "top" not in p:
            a = shape(p["area"])
            if a.area >= 1.4 and not a.buffer(-0.3).is_empty:
                flat.append((a, heights(p)[1]))
    todo, seen = [(g, z)], set()
    while todo:
        a, h = todo.pop()
        if h - ground(a.centroid) < 1.4 and a is not g:
            return True
        edge = a.exterior
        ring = [edge.interpolate(t) for t in np.arange(0, edge.length, 0.5)]
        if any(abs(s["z"] - h) < 1 and any(touches(s, q) for q in ring) for s in stairs):
            return True
        for i, (b, k) in enumerate(flat):
            if i not in seen and -0.15 <= h - k <= 1.2 and a.distance(b) < 0.5:
                seen.add(i)
                todo.append((b, k))
    return False


def guards(parts, z):
    out = []
    for p in parts:
        if p["type"] in ("rail", "lattice") and "line" in p:
            line = np.array(p["line"], float)
            low = line[:, 2].min() if line.shape[1] > 2 else heights(p)[0]
            high = line[:, 2].max() + p.get("h", 2.9) if line.shape[1] > 2 else heights(p)[1]
            if low < z + 1.5 < high:
                out.append(LineString(line[:, :2]).buffer(0.8))
        elif p["type"] in ("block", "mass") and "area" in p:
            if p["type"] == "block":
                low, high = heights(p)
            else:
                low = p["base"] if isinstance(p.get("base"), (int, float)) else -9
                high = p["top"] if np.isscalar(p.get("top")) else 99
            if low < z + 1.5 < high:
                out.append(shape(p["area"]).buffer(0.8))
    return shapely.union_all(out) if out else Polygon()


def on_neighbors(parts, neighbors):
    for p in parts:
        if p["type"] == "fence":
            for n in map(shape, neighbors):
                if LineString(p["line"]).intersection(n).length > 1:
                    yield p["name"], 0, n.bounds
        if p["type"] != "mass" or "area" not in p:
            continue
        a = shape(p["area"])
        for n in map(shape, neighbors):
            h = a.intersection(n).area
            if h > 40 and h > 0.25 * min(a.area, n.area):
                yield p["name"], h, n.bounds


def main(d):
    from shorthand import expand

    d = Path(d)
    load = lambda n: json.loads((d / n).read_text())  # noqa: E731
    spec, facts, solved = load("spec.json"), load("facts.json"), load("solved.json")
    parts = expand(spec, facts, solved["boxes"])
    P = np.load(d / "points.npy")
    G = P[P[:, 3] == 2]
    ground = lambda q: float(np.median(G[np.argsort(np.hypot(G[:, 0] - q.x, G[:, 1] - q.y))[:15], 2]))  # noqa: E731
    holes = list(openings(parts, solved["boxes"]))
    body = shapely.union_all([shape(p["area"]) for p in parts if p["type"] == "mass" and "area" in p])
    x0, y0, x1, y1 = body.bounds
    eyes = [c["cam"][3:5] for c in solved["cameras"].values()]
    unseen = [
        w
        for w, seen in (("back", lambda e: e[0] > x1), ("left", lambda e: e[1] > y1), ("right", lambda e: e[1] < y0))
        if not any(seen(e) for e in eyes)
    ]
    marks = []

    def say(text, mark=""):
        print(f"  {text}{'   << ' + mark if mark else ''}")
        if mark:
            marks.append(mark)

    print("OUT OF SIGHT: check the unphotographed sides")
    for name, h, (nx0, ny0, nx1, ny1) in on_neighbors(parts, facts["around"]["neighbors"]):
        if not h:
            say(f"{name}: runs through neighbor building at x {nx0:.0f} to {nx1:.0f}, y {ny0:.0f} to {ny1:.0f}", "end the fence there")
            continue
        say(
            f"{name}: {h:.0f} sq ft overlaps neighbor outline at x {nx0:.0f} to {nx1:.0f}, y {ny0:.0f} to {ny1:.0f}",
            "City lists that as another building; leave it out and note it in unresolved",
        )
    sills = sorted(z for kind, _, _, _, z, _, src in holes if kind == "window" and src == "photo")
    levels = []
    for z in sills:
        if z > 2 and (not levels or z - levels[-1][0] > 6):
            levels.append([z])
        elif z > 2:
            levels[-1].append(z)
    levels = [float(np.median(v)) for v in levels]
    for w in unseen:
        here = [h for h in holes if h[1] == w]
        doors = [h for h in here if h[0] == "door"]
        text = [f"floor {i + 1}: {sum(1 for h in here if h[0] == 'window' and abs(h[4] - z) < 4)}" for i, z in enumerate(levels)]
        mid = dict(back=(x1 + 1, (y0 + y1) / 2), left=((x0 + x1) / 2, y1 + 1), right=((x0 + x1) / 2, y0 - 1))[w]
        dirt = ground(Point(mid))
        empty = [
            str(i + 1)
            for i, z in enumerate(levels[: max(1, len(levels) - 1)])
            if z > dirt and not any(abs((h[4] if h[0] == "window" else h[4] + 2.5) - z) < 4 for h in here)
        ]
        mark = "nothing on this wall at all" if not here else f"no window or door on floor {' or '.join(empty)}" if empty else ""
        say(f"{w} wall: {len(doors)} doors, windows by {', '.join(text) or 'floor: unknown'}", mark)
    behind = [h for h in holes if h[0] == "door" and h[1] != "front"]
    if not behind:
        say("no door at the back or side", "how do people get out to the yard?")
    stairs = [p for p in parts if p["type"] == "steps"]
    down, floors = [], list(floors_of(parts))
    opens = lambda g, z: [h[2] for h in holes if h[0] == "door" and g.buffer(1.5).contains(h[3]) and abs(h[4] - z) < 1.0]  # noqa: E731
    reached = [i for i, (_, g, z) in enumerate(floors) if opens(g, z)]
    for i in reached:
        reached += [j for j, (_, g, z) in enumerate(floors) if j not in reached and abs(z - floors[i][2]) < 1.3 and g.distance(floors[i][1]) < 0.5]
    for i, (name, g, z) in enumerate(floors):
        if (
            g.centroid.x < (x0 + x1) / 2
            and not ("left" in unseen and g.centroid.y > (y0 + y1) / 2 and g.centroid.x > x0 + 6)
            and not ("right" in unseen and g.centroid.y < (y0 + y1) / 2 and g.centroid.x > x0 + 6)
        ):
            continue
        drop = z - ground(g.centroid)
        near = opens(g, z)
        edge = g.exterior
        ring = [edge.interpolate(t) for t in np.arange(0, edge.length, 0.5)]
        stop = guards(parts, z)
        open_side = [q for q in ring if not any(s for s in stairs if abs(s["z"] - z) < 1 and touches(s, q))]
        held = np.mean([stop.contains(q) for q in open_side]) if open_side else 1.0
        way = way_down(g, z, parts, stairs, ground)
        down.append((g, z, way))
        why = []
        if i not in reached and drop > 1:
            why.append("no door opens onto it")
        if drop > 2.5 and held < 0.7:
            why.append(f"{1 - held:.0%} of its edge has no railing or wall")
        say(f"{name}: {g.area:.0f} sq ft, {drop:.1f} ft up, {len(near)} doors, {held:.0%} of the edge guarded", ", ".join(why))
    for kind, wall, name, at, z, _, _ in behind:
        rise = z - ground(at)
        under = [
            p
            for p in parts
            if p["type"] == "block" and "area" in p and abs(heights(p)[1] - z) < 1.0 and shape(p["area"]).buffer(1.5).contains(at)
        ]
        on = under or [way for g, fz, way in down if g.buffer(1.5).contains(at) and abs(fz - z) < 1.0]
        if rise > 1.3 and not on and not any(touches(s, at) and abs(s["z"] - z) < 1 for s in stairs):
            say(f"{name}: sill {rise:.1f} ft up", "opens onto nothing")
    behind_it = [(z - ground(g.centroid), way) for g, z, way in down if g.centroid.x > (x0 + x1) / 2]
    low = [way for drop, way in behind_it if 1.4 < drop < 8]
    level = [h for h in behind if h[4] - ground(h[3]) < 1.4 or any(touches(s, h[3]) and abs(s["z"] - h[4]) < 1 for s in stairs)]
    if (low and not any(low)) or (behind_it and not low and not level and not any(way for _, way in behind_it)):
        say("back decks and landings", "no steps lead down from any of them")
    words = " ".join(map(str, (spec.get("notes") or []) + (spec.get("unresolved") or [])))
    for w in unseen:
        for kind in ("window", "door"):
            told = [
                s
                for s in re.split(r"(?<=[.;])\s", words)
                if re.search(rf"\b{w}\b(?!\s+(?:side\s+)?(?:of\s+the\s+)?(?:front|street))", s, re.I)
                and re.search(rf"\b{kind}s?\b", s, re.I)
                and re.search(r"guess", s, re.I)
                and not re.search(r"\bno\b[^.;,]*" + kind + r"s?\b", s, re.I)
            ]
            told = [
                s
                for s in told
                if not any(re.search(rf"\b{o}\b", s, re.I) and any(h[0] == kind and h[1] == o for h in holes) for o in OUT if o != w)
            ]
            if told and not any(h[0] == kind and h[1] == w for h in holes):
                say(f"notes mention a guessed {kind} on the {w}", "the model has none; update one or the other")
    print(f"  {len(marks)} to explain or fix" if marks else "  nothing stands out. Look at views.png all the same")
    (d / "backs.json").write_text(json.dumps(marks, indent=1))
    return marks


def touches(step, q):
    ax = 0 if step.get("wall", "front") in ("front", "back") else 1
    lo, hi = sorted(step["span"])
    v, u = (q.x, q.y) if ax == 0 else (q.y, q.x)
    return abs(v - step["at"]) < 1.5 and lo - 0.8 <= u <= hi + 0.8


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
