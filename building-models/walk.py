#!/usr/bin/env python3
"""Pack the walls, roofs and chimneys of every saved building for Walk. No AI, no downloads.

  python building-models/walk.py [--check]
  python building-models/walk.py --read      first, after saving a house whose bays or dormers were read from its photo

Reads saved specs, walk-parts.json and existing Walk studies. Writes walk/house-models/: tiles in the format of walk/tiles (see walk/MESHES.md) and index.json.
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


def mesh(solids, frame):
    """One closed surface in Walk's coordinates, heights above the ground beside the house."""
    m = Manifold.batch_boolean(solids, OpType.Add).to_mesh()
    v, t = np.array(m.vert_properties, float)[:, :3], np.array(m.tri_verts)
    a = np.radians(frame["x_axis_deg"])
    out = v[:, :2] @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
    v[:, :2] = out + np.array(frame["origin"]) - ORIGIN
    v, back = np.unique(np.round(v, 2).astype("<f4"), axis=0, return_inverse=True)
    t = back.reshape(-1)[t]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]
    # Nothing sees the underside.
    return v, t[~(v[t][:, :, 2] < 0.01).all(1)].astype("<u4")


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


def model(r, extra):
    spec = r["spec"]
    porches = set(spec.get("porches", {}))
    mass = [p for p in spec["parts"] if p["type"] in ("mass", "dormer") and p["name"] not in porches] + extra
    # Walk leaves out porches and draws its own doors. Without its posts an upper floor would float,
    # and the front door would be lost, so carry that wall down to the ground.
    mass = [p | {"base": 0} if on_posts(p, spec["parts"]) else p for p in mass]
    mass = grounded(mass)
    flues = [p for p in spec["parts"] if p["type"] == "block" and p["name"].startswith("chimney") and "top" not in p]
    body = mesh([solid(p) for p in mass], r["frame"])
    flue = mesh([slab(p["area"], max(0, p["z"][0] if p["z"][0] != "ground" else 0), p["z"][1]) for p in flues], r["frame"]) if flues else None
    color = COLORS | spec.get("colors", {})
    size = Counter()
    for p in mass:
        if p["type"] == "mass" and p.get("material") not in ("roof", "trim", "slate"):
            size[p.get("material", "wall")] += solid(p).volume()
    wall = size.most_common(1)[0][0]
    roof = Counter(p.get("roof", "roof") for p in mass if p["type"] == "mass").most_common(1)[0][0]
    look = [wall if wall in MASONRY | {"shingle"} else "wood", color.get(wall, color["wood"]), color.get(roof, color["roof"]), color["trim"], color["brick"]]
    return body, flue, look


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
        body, flue, look = model(r, extra.get(f.stem, []))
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
        index[r["row"]] = [r["building_id"], *look, int(r["gate"]["pass"]), score.get("median_ft")]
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
