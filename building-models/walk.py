#!/usr/bin/env python3
"""Pack the walls, roofs and chimneys of every saved building for Walk. No AI, no downloads.

  python building-models/walk.py [--check]
  python building-models/walk.py --read      first, after saving a house whose bays or dormers were read from its photo

Reads saved specs, walk-parts.json and existing Walk studies. Writes walk/house-models/: tiles in the format of walk/tiles (see walk/MESHES.md) and index.json.
A building with several wall finishes keeps one surface. Its triangles are sorted by finish and its index row lists where each one starts.
Chimneys are separate models, numbered CHIMNEY + the building row. Windows, doors, porches and steps stay out: Walk draws its own.
viewer/custom-rows.mjs protects existing drawings, except a storefront fitted to this exact spec.

A few specs place bays and dormers by photo pixels. --read solves those from the work folder and keeps their sizes in feet in
walk-parts.json, so packing needs no photo.
"""

import hashlib, json, struct, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np
import shapely as g
from manifold3d import Manifold, OpType
from build import COLORS, SIDE, hull, planes, slab, under
from shorthand import expand
import identity

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from viewer.neighborhoods.host_fit import projection, wall_conflict

OUT = ROOT / "walk/house-models"
HERE = Path(__file__).resolve().parent
PARTS = HERE / "walk-parts.json"
ORIGIN = np.array([761000.0, 2963000.0])  # shared by every Walk tile
CELL = 2400  # feet
CHIMNEY = 1_000_000
MASONRY = {"brick", "stone", "concrete", "stucco", "panel", "metal"}
NOT_WALL = {"roof", "trim", "slate"}  # masses that never choose the main finish
FITTINGS = NOT_WALL | {"glass", "door", "frame", "shutter"}  # nor add one of their own
SHARE = 0.03  # of the wall area, before a second finish is kept
LEVEL = 0.23  # Walk draws a face as roof when its normal rises more than this. See viewer/building-geometry.mjs
STEEP = 0.25  # roof sides up to here are listed. Rounding can tip one just over LEVEL back to a wall


def mesh(solids, frame, finish=None, steep=()):
    """One closed surface in Walk's coordinates, heights above the ground beside the house.

    With a finish number for every solid, or with steep roof planes, sort the triangles by finish and also return
    where each finish starts. Faces on the steep planes come last.
    """
    if finish:
        solids = [s.as_original() for s in solids]
    m = Manifold.batch_boolean(solids, OpType.Add).to_mesh()
    v, t = np.array(m.vert_properties, float)[:, :3], np.array(m.tri_verts)
    count = max(finish or [0]) + 1
    if finish or steep:
        tag = np.zeros(len(t), int)
        if finish:
            owner = {s.original_id(): n for s, n in zip(solids, finish)}
            tag = np.repeat([owner[i] for i in m.run_original_id], np.diff(m.run_index) // 3)
        if steep:
            tag = np.where(on_planes(v[t], steep), count, tag)
            count += 1
        order = np.argsort(tag, kind="stable")
        t, tag = t[order], tag[order]
    a = np.radians(frame["x_axis_deg"])
    out = v[:, :2] @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
    v[:, :2] = out + np.array(frame["origin"]) - ORIGIN
    v, back = np.unique(np.round(v, 2).astype("<f4"), axis=0, return_inverse=True)
    t = back.reshape(-1)[t]
    keep = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])
    # Nothing sees the underside.
    keep &= ~(v[t][:, :, 2] < 0.01).all(1)
    body = v, t[keep].astype("<u4")
    return (*body, np.searchsorted(tag[keep], range(count)).tolist()) if finish or steep else body


def steep_planes(mass, solids):
    """Roof planes that Walk would take for walls, such as the sides of a mansard, and the material of the largest.

    As in build.py, the top planes are roof if the mass has a roof or is one. Any other sloped top is wall.
    """
    found, size = [], Counter()
    for p, s in zip(mass, solids):
        cover = p.get("roof") or (p.get("material") if p.get("material") in ("roof", "slate") else None)
        if p["type"] != "mass" or not cover:
            continue
        steep = [q for q in planes(p["top"]) if 1 / np.hypot(1, np.hypot(*q[:2])) <= STEEP]
        if steep:
            found += steep
            size[cover] += s.volume()
    return found, size.most_common(1)[0][0] if size else None


def painted(p, solid, paint):
    """The color of a part painted over its whole height on every side. Bands and single walls stay out of Walk."""
    _, _, low, _, _, high = solid.bounding_box()
    for q in paint:
        if q["on"] == p["name"] and "wall" not in q and q["z"][0] <= low + 0.5 and q["z"][1] >= high - 0.5:
            return q["color"]


def on_planes(corners, P):
    """Which triangles lie on one of the planes z = a x + b y + c and face up. An upright wall that meets one does not."""
    n = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    up = n[:, 2] > 0.02 * np.linalg.norm(n, axis=1)
    gap = [abs(corners @ [a, b, -1] + c).max(1) / np.linalg.norm([a, b, 1]) for a, b, c in P]
    return up & (np.min(gap, axis=0) < 0.01)


def solid(p):
    if p["type"] == "dormer":
        (ax, sg), half, front = SIDE[p["wall"]], p["width"] / 2, p["at"]
        rise, head = p["peak"] - p["eave"], p.get("head", "triangle")
        crown = [(0, p["peak"])] if head == "triangle" else [(half * np.cos(t), p["eave"] + rise * np.sin(t)) for t in np.linspace(0.1, np.pi - 0.1, 9)] if head == "arc" else [(-half, p["peak"]), (half, p["peak"])]
        outline = [(-half, p["z0"]), (half, p["z0"]), (-half, p["eave"]), (half, p["eave"]), *crown]
        return hull([(d, p["center"] + u, z) if ax == 0 else (p["center"] + u, d, z) for u, z in outline for d in (front, front - sg * p["depth"])])
    P = planes(p["top"])
    return under(slab(p["area"], p.get("base") or 0, max(80, 2 * max(c for *_, c in P))), P)


def read():
    """Bays and dormers that only exist as photo marks in the spec, as plain masses in feet."""
    out = {}
    for f in sorted((HERE / "specs").glob("*.json"), key=lambda f: int(f.stem)):
        spec, d = json.loads(f.read_text())["spec"], HERE / "work" / f.stem
        if not (spec.get("bays") or spec.get("dormers") or any(p["type"] == "dormer" for p in spec["parts"])):
            continue
        if not (d / "solved.json").exists() or json.loads((d / "spec.json").read_text()) != spec:
            sys.exit(f"Rebuild {f.name} with model.py rebuild first.")
        have = {p["name"] for p in spec["parts"]}
        parts = expand(json.loads(f.read_text())["spec"], json.loads((d / "facts.json").read_text()), json.loads((d / "solved.json").read_text())["boxes"])
        found = [p for p in parts if p["type"] in ("mass", "dormer") and p["name"] not in have]
        if found:
            out[f.stem] = found
    PARTS.write_text("{\n" + ",\n".join(f'"{k}": {json.dumps(v, default=lambda n: round(float(n), 2))}' for k, v in out.items()) + "\n}\n")
    print({k: [p["name"] for p in v] for k, v in out.items()})


def on_posts(p, parts):
    """An upper floor over an open porch: porch posts inside its outline reach its underside."""
    base = p.get("base") or 0
    if p["type"] != "mass" or not base:
        return False
    area = p["area"]
    outline = g.box(area[0], area[2], area[1], area[3]) if np.ndim(area[0]) == 0 else g.Polygon(area)
    return any(q["type"] == "column" and abs(q["z"][1] - base) < 0.5 and outline.covers(g.MultiPoint(q["at"])) for q in parts)


def grounded(mass):
    """Run walls that stand on a modeled foundation down to the ground.

    Walk puts openings only on walls that start near grade. A foundation drawn
    as its own set-back course would leave every wall above it blank.
    """
    stone = [p for p in mass if p["type"] == "mass" and "foundation" in p["name"]]
    if not stone:
        return mass
    top = max(c for p in stone for *_, c in planes(p["top"]))
    return [{k: v for k, v in p.items() if k != "base"} if p["type"] == "mass" and (p.get("base") or 0) <= top + 1 else p
            for p in mass if p not in stone]


def wall_areas(v, t, starts):
    """Square feet of wall in each finish. Roofs keep one color, so they do not count."""
    cross = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    size = np.linalg.norm(cross, axis=1)
    area = np.where(abs(cross[:, 2]) <= LEVEL * size, size / 2, 0)
    return [float(a.sum()) for a in np.split(area, starts[1:])]


def finishes(mass, solids, main, look, color, frame, steep, coats):
    """The merged surface sorted by wall finish, and the finishes in order with the main one first. No surface if there is only one.

    A small part, trim, or a dormer without a wall material of its own takes the finish of the walls it is built into.
    """
    def paint(name):
        # A custom name such as "red" gives a color and no material. Keep the main one.
        kind = name if name in MASONRY | {"shingle"} else "wood" if name in COLORS else look[0]
        return kind, color.get(name, color["wood"])

    first = tuple(look[:2])
    own = [first if p.get("material", "wall") == main else
           None if p.get("material", "wall" if p["type"] == "mass" else "trim") in FITTINGS else
           paint(p.get("material", "wall")) for p in mass]
    own = [(o[0], c) if o and c else o for o, c in zip(own, coats)]
    kept = [first, *sorted(set(own) - {first, None})]
    while len(kept) > 1:
        hosts = [(s, kept.index(o)) for s, o in zip(solids, own) if o in kept]
        number = []
        for s, o in zip(solids, own):
            if o not in kept:
                shared = Counter()
                for host, n in hosts:
                    shared[n] += (s ^ host).volume()
                n, volume = shared.most_common(1)[0]
                o = kept[n if volume > 0 else 0]
            number.append(kept.index(o))
        body = mesh(solids, frame, number, steep)
        area = wall_areas(*body)[:len(kept)]
        small = [n for n in range(1, len(kept)) if area[n] < SHARE * sum(area)]
        if not small:
            return body, kept
        # Drop the smallest first. Its parts may join another finish that then passes.
        kept.pop(min(small, key=area.__getitem__))
    return None, kept


def model(r, extra):
    spec = r["spec"]
    porches = set(spec.get("porches", {}))
    mass = [p for p in spec["parts"] if p["type"] in ("mass", "dormer") and p["name"] not in porches] + extra
    # Walk leaves out porches and draws its own doors. Without its posts an upper floor would float,
    # and the front door would be lost, so carry that wall down to the ground.
    mass = [p | {"base": 0} if on_posts(p, spec["parts"]) else p for p in mass]
    mass = grounded(mass)
    flues = [p for p in spec["parts"] if p["type"] == "block" and p["name"].startswith("chimney") and "top" not in p]
    solids = [solid(p) for p in mass]
    flue = mesh([slab(p["area"], max(0, p["z"][0] if p["z"][0] != "ground" else 0), p["z"][1]) for p in flues], r["frame"]) if flues else None
    color = COLORS | spec.get("colors", {})
    size = Counter()
    for p, s in zip(mass, solids):
        if p["type"] == "mass" and p.get("material") not in NOT_WALL:
            size[p.get("material", "wall")] += s.volume()
    wall = size.most_common(1)[0][0]
    roof = Counter(p.get("roof", "roof") for p in mass if p["type"] == "mass").most_common(1)[0][0]
    look = [wall if wall in MASONRY | {"shingle"} else "wood", color.get(wall, color["wood"]), color.get(roof, color["roof"]), color["trim"], color["brick"]]
    steep, cover = steep_planes(mass, solids)
    coats = [painted(p, s, spec.get("paint", [])) for p, s in zip(mass, solids)]
    body, kept = finishes(mass, solids, wall, look, color, r["frame"], steep, coats)
    v, t, *starts = body or mesh(solids, r["frame"], steep=steep)
    if not starts:
        return (v, t), flue, look, []
    # The sides of a mansard close the list, if any of them show.
    listed = kept + [("roof", color.get(cover, look[2]))] if steep and starts[0][-1] < len(t) else kept
    return (v, t), flue, look, [[*finish, start] for finish, start in zip(listed[1:], starts[0][1:])]


def fits_decks(body, record, decks):
    """Use the City shell if even one archived platform loses its wall."""
    if not decks:
        return True
    solid = projection(*body)
    peak = float(body[0][:, 2].max())
    for deck in decks:
        if deck["id"] != record["building_id"]:
            raise ValueError(f"Check deck identity at row {record['row']}")
        polygon = g.Polygon(np.array(deck["ring"]).reshape(-1, 2) * .1)
        if deck["height"] + 2 >= peak or wall_conflict(polygon, solid):
            return False
    return True


def pack():
    decks = defaultdict(list)
    for deck in json.loads((ROOT / "viewer/neighborhoods/decks.json").read_text()):
        decks[deck["row"]].append(deck)
    held = []
    custom = json.loads(subprocess.run(["node", "viewer/custom-rows.mjs"], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    source, cells, index, extra = identity.source_rows(), {}, {}, json.loads(PARTS.read_text())
    for f in sorted((ROOT / "building-models/specs").glob("*.json"), key=lambda f: int(f.stem)):
        r = json.loads(f.read_text())
        identity.require_row(r, source)
        if f.stem in custom:
            continue
        body, flue, look, more = model(r, extra.get(f.stem, []))
        if not fits_decks(body, r, decks.get(r["row"])):
            held.append(r["row"])
            continue
        key = tuple(np.floor((np.array(r["frame"]["origin"]) - ORIGIN) / CELL).astype(int).tolist())
        cells.setdefault(key, []).append((r["row"], body))
        if flue:
            cells[key].append((CHIMNEY + r["row"], flue))
        # The saved camera and roof checks are independent. A close
        # roof match does not turn the Walk windows into measurements.
        score = r["check"]["model"]
        index[r["row"]] = [r["building_id"], *look, int(r["gate"]["pass"]), score.get("median_ft"), *([more] if more else [])]
    if held:
        print(f"Kept City walls for {len(held)} deck hosts:", *held)
    files, tiles = {}, []
    for (i, j), models in sorted(cells.items()):
        data = struct.pack("<I", len(models))
        for row, (v, t) in models:
            data += struct.pack("<IfII", row, 0, len(v), len(t)) + v.tobytes() + t.tobytes()
        V = np.concatenate([v for _, (v, _) in models])
        name = f"{i}_{j}.bin"
        files[name] = data
        tiles.append(dict(id=f"{i}_{j}", file=name + "?v=" + hashlib.sha256(data).hexdigest()[:12], count=len(models), bytes=len(data),
                          bbox=[round(float(q), 1) for q in (*V[:, :2].min(0), *V[:, :2].max(0))]))
    text = "{\n" + f'"snapshot": {json.dumps(source[0])},\n"chimney": {CHIMNEY},\n"tiles": [\n' + ",\n".join(map(json.dumps, tiles))
    text += '\n],\n"rows": {\n' + ",\n".join(f'"{k}": {json.dumps(v)}' for k, v in index.items()) + "\n}\n}\n"
    files["index.json"] = text.encode()
    return files


if __name__ == "__main__":
    if "--read" in sys.argv:
        read()
    files = pack()
    if "--check" in sys.argv:
        old = {f.name: f.read_bytes() for f in OUT.iterdir()}
        if old != files:
            sys.exit("walk/house-models is out of date. Run python building-models/walk.py.")
    else:
        OUT.mkdir(exist_ok=True)
        for f in OUT.iterdir():
            f.unlink()
        for name, data in files.items():
            (OUT / name).write_bytes(data)
    index = json.loads(files["index.json"])
    print(f"{len(index['rows'])} buildings, {len(index['tiles'])} tiles, {sum(map(len, files.values())) / 1e6:.1f} MB")
