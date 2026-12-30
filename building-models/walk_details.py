#!/usr/bin/env python3
"""Pack the measured windows, doors, porches and trim of chosen houses for Walk. No AI, no downloads.

  python building-models/walk_details.py 10683 [more rows]   packs or refreshes these rows from their work folders
  python building-models/walk_details.py --compact ROW...   opts these rows into lossless 16-bit deltas
  python building-models/walk_details.py --check             compares the packed rows with their saved specs, offline

walk.py packs the plain shape of every saved building, and Walk adds its own openings. Rows packed here are drawn close up
from the finished model instead. Choose houses whose openings were measured from photos. Writes walk/house-details/.

Each file holds triangles (vertices as int16 at SCALE to the foot from the origin in index.json, then uint32 corners) and
panes of glass (float32: x, y, bottom, outward normal x and y, width, height). A model
with only blank walls has no panes. index.json lists the groups in triangle order.
Optional delta16 files keep the same coordinates, triangle order and glass.
They store consecutive differences for x, y, z and corner indices, starting
at zero for each run, modulo 65536. The three coordinate runs together
and the corner run each store all low bytes then all high bytes. Both
sections end on a four-byte boundary for the following typed array.
`footing` colors the wall that Walk extends below the model on a sloping lot.
`siding` names the timber color when the clapboards share a house
with a larger brick or stucco section.
"""

import json, pickle, struct, sys
from pathlib import Path
import numpy as np
import identity, made
from build import COLORS, SIDE
from walk import MASONRY, ORIGIN, ROOT

HERE = Path(__file__).resolve().parent
OUT = ROOT / "walk/house-details"
SCALE = 200
WALLS = MASONRY | {"wood", "wall", "shingle"}


def fingerprint(row):
    return made.digest(json.dumps(json.loads((HERE / "specs" / f"{row}.json").read_text())["spec"], sort_keys=True).encode())


def turn(v, frame):
    a = np.radians(frame["x_axis_deg"])
    out = np.array(v, float)
    out[:, :2] = out[:, :2] @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) + np.array(frame["origin"]) - ORIGIN
    return out


def opening_normals(spec, frame):
    """The outside of a courtyard window can face the building's own origin."""
    normals = {}
    for p in spec["parts"]:
        if p["type"] not in ("window", "door", "windows", "fill"):
            continue
        axis, sign = SIDE[p["wall"]]
        angle = frame["x_axis_deg"] + (p["turn"][2] if "turn" in p and p["type"] != "door" else 0)
        a = np.radians(angle + 90 * axis)
        outward = sign * np.array([np.cos(a), np.sin(a)])
        # Match the individual glass parts made by Building.window, windows and door.
        if p["type"] in ("windows", "fill"):
            for i in range(len(p["centers"])):
                normals[f"{p['name']} {i + 1} glass"] = outward
        else:
            normals[p["name"] + " glass"] = outward
    return normals


def pane(v, f, middle, outward=None):
    """A flat box of glass as one rectangle on its outer face. None if it leans, as a skylight does."""
    t = v[f]
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    area = np.linalg.norm(n, axis=1)
    n = n[area.argmax()] / area.max()
    if abs(n[2]) > .02:
        return None
    n = n[:2] / np.linalg.norm(n[:2])
    c = (v.min(0) + v.max(0)) / 2
    if n @ (outward if outward is not None else c[:2] - middle) < 0:
        n = -n
    along, out = v[:, :2] @ np.array([-n[1], n[0]]), v[:, :2] @ n
    u, d = (along.min() + along.max()) / 2, out.max()
    return [*(u * np.array([-n[1], n[0]]) + d * n), v[:, 2].min(), *n, np.ptp(along), np.ptp(v[:, 2])]


def jay_grade(name, vertices):
    """Meet the pavement at 33 Jay in Walk, leaving the survey and GLB alone."""
    # The scanned walk is 1.83 ft above the patio. Walk's sidewalk is
    # only about .09 ft higher. Keep the deck, garden steps and street
    # landing fixed. Distribute the drop over all ten street risers.
    landing, measured, drawn = 6.50, .68, -1.075
    if name.startswith(("Jay tread ", "Jay riser ")) or name in ("Jay soffit", "Jay north stringer", "Jay south stringer"):
        v = np.array(vertices, float)
        v[:, 2] = landing + (v[:, 2] - landing) * ((landing - drawn) / (landing - measured))
    elif name in ("Jay north post", "Jay south post", "Jay north rail", "Jay south rail"):
        # Follow the new slope without stretching the handrail height.
        v = np.array(vertices, float)
        v[:, 2] += (measured - drawn) * np.clip((v[:, 0] + 16.43) / (9 * .684), -1, 0)
    elif name.startswith(("east lift section ", "west lift section ")) or name in (
        "garage lip", "concrete bed", "east reveal", "west reveal", "middle divider",
        "garage surround start", "garage surround end",
    ):
        # The brick apron beside the garden sits higher in Walk. Keep
        # all four panels above it, preserving both heads at 5.10 ft.
        v = np.array(vertices, float)
        v[:, 2] = 5.10 + (v[:, 2] - 5.10) * ((5.10 + .99) / (5.10 + 1.80))
    else:
        return vertices
    return v


def montgomery_grade(name, vertices):
    """Keep 59 Montgomery's court stair fixed and meet Walk's higher rear lawn."""
    # The two stair feet are about .08 ft apart in height in the scan.
    # After the court is seated, the lawn at the bottom of the garden
    # flight is +.34 in the model frame. Keep the back landing level.
    landing, measured, lawn = 4.547, -.179, .34
    if name == "garden flight":
        v = np.array(vertices, float)
        v[:, 2] = landing + (v[:, 2] - landing) * ((landing - lawn) / (landing - measured))
    elif name in ("garden slant", "back newel"):
        # Keep the handrail height as the bottom tread rises.
        v = np.array(vertices, float)
        v[:, 2] += (lawn - measured) * (6 / 7) * np.clip((4.916 - v[:, 1]) / (4.916 + .155), 0, 1)
    else:
        return vertices
    return v


def deltas(values):
    """Separate the high bytes so runs of small differences compress well."""
    d = np.diff(values, axis=-1, prepend=0).astype("<u2", order="C")
    return d.view(np.uint8).reshape(-1, 2).T.tobytes()


def align(data):
    return data + bytes(-len(data) % 4)


def geometry(data, entry):
    """Read either layout for offline checks and neighboring building footprints."""
    n = entry["vertices"]
    count = 3 * sum(g[2] for g in entry["groups"])
    start = (6 * n + 3) // 4 * 4
    compact = entry.get("layout") == "delta16"
    if "layout" in entry and not compact:
        raise ValueError("Unknown house detail layout")
    end = start + count * (2 if compact else 4)
    glass = (end + 3) // 4 * 4
    if glass + 28 * entry["panes"] != len(data) or any(data[6*n:start]) or any(data[end:glass]):
        raise ValueError("Bad house detail length or padding")
    if compact:
        if n > 65536:
            raise ValueError("Too many vertices for delta16")

        def decode(offset, size):
            lo, hi = np.frombuffer(data, np.uint8, 2 * size, offset).reshape(2, size)
            return lo + (hi.astype(np.uint16) << 8)

        v = np.cumsum(decode(0, 3*n).reshape(3, n), axis=1, dtype=np.int16).T
        f = np.cumsum(decode(start, count), dtype=np.uint16)
    else:
        v = np.frombuffer(data, "<i2", 3*n).reshape(n, 3)
        f = np.frombuffer(data, "<u4", count, start)
    if f.size and int(f.max()) >= n:
        raise ValueError("Bad house detail index")
    return v, f.reshape(-1, 3)


def pack(row, compact=False):
    saved, d = json.loads((HERE / "specs" / f"{row}.json").read_text()), HERE / "work" / str(row)
    digest = made.digest(json.dumps(saved["spec"], sort_keys=True).encode())
    if made.load(d / "made.json").get("spec") != digest:
        sys.exit(f"Rebuild {row} with model.py rebuild first. Its work folder does not hold the saved model.")
    with (d / "parts.pkl").open("rb") as stream:
        built = pickle.load(stream)
    look = json.loads((ROOT / "walk/house-models/index.json").read_text())["rows"].get(str(row))
    if not look:
        sys.exit(f"Walk does not draw row {row} from a saved model. Run walk.py first.")
    color = COLORS | built["colors"]
    # Use the textured wall batch for clapboards even when another
    # material has more area. Stucco keeps its smooth paint at Porter.
    # The brick return at 149 Hamilton has a separate masonry batch.
    siding = look[1] in ("stucco", "brick") and len(look) > 8 and any(
        kind == "wood" and paint == color["wood"] for kind, paint, _ in look[8]
    )
    middle = np.array(saved["frame"]["origin"]) - ORIGIN
    normals = opening_normals(saved["spec"], saved["frame"])
    jay = row == 4844 and saved["building_id"] == "578-34" and digest == "08c534d7cf4e"
    montgomery = row == 18049 and saved["building_id"] == "49-17" and digest == "f4840014482f"
    groups, panes = {}, []
    for name, material, _, v, f in built["parts"]:
        if material == "ground":
            continue
        if jay:
            v = jay_grade(name, v)
        elif montgomery:
            v = montgomery_grade(name, v)
        v, f = turn(v, saved["frame"]), np.asarray(f)
        if material == "glass" and (flat := pane(v, f, middle, normals.get(name))):
            panes.append(flat)
            continue
        paint = color.get(material, color["wall"])
        wall = material == "wood" if siding else material in WALLS and paint == look[2]
        kind = "roof" if material in ("roof", "slate") else "brick" if material == "brick" else "wall" if wall else "paint"
        groups.setdefault((kind, paint), []).append((v, f))
    vertices, corners, listed, n = [], [], [], 0
    for (kind, paint), parts in sorted(groups.items()):
        t = np.concatenate([v[f] for v, f in parts])
        q = np.round((t - [*middle, 0]) * SCALE).astype(int)
        if abs(q).max() > 32767:
            sys.exit(f"Row {row} is too large for this format.")
        area = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1)
        q = q[area > 0]
        v, f = np.unique(q.reshape(-1, 3), axis=0, return_inverse=True)
        listed.append([kind, paint, len(f) // 3])
        vertices.append(v)
        corners.append(f.reshape(-1) + n)
        n += len(v)
    v, f = np.concatenate(vertices), np.concatenate(corners)
    g = np.array(panes, float).reshape(-1, 7)  # a photo can show only blank walls
    # Keep the panes in the local frame too. City coordinates lose precision as float32.
    g[:, :2] -= middle
    if compact:
        if len(v) > 65536:
            sys.exit(f"Row {row} has too many vertices for delta16.")
        shape, indices = deltas(v.T), deltas(f)
    else:
        shape, indices = v.astype("<i2").tobytes(), f.astype("<u4").tobytes()
    data = align(shape) + align(indices) + g.astype("<f4").tobytes()
    box = v / SCALE + [*middle, 0]
    entry = dict(id=saved["building_id"], spec=fingerprint(row), file=f"{row}.bin?v={made.digest(data)}", bytes=len(data),
                 origin=[round(float(c), 3) for c in middle], bbox=[round(float(c), 1) for c in (*box[:, :2].min(0), *box[:, :2].max(0))],
                 vertices=len(v), panes=len(g), footing=color["stone"], groups=listed)
    if siding:
        entry["siding"] = color["wood"]
    if compact:
        entry["layout"] = "delta16"
    return data, entry


def load():
    f = OUT / "index.json"
    return json.loads(f.read_text())["rows"] if f.exists() else {}


def check():
    source, rows = identity.source_rows(), load()
    files = {f.name for f in OUT.iterdir()} - {"index.json"}
    if files != {f"{r}.bin" for r in rows}:
        sys.exit("walk/house-details and its index list different files.")
    for row, e in rows.items():
        saved, data = json.loads((HERE / "specs" / f"{row}.json").read_text()), (OUT / f"{row}.bin").read_bytes()
        identity.require_row(saved, source)
        if e["id"] != saved["building_id"] or e["spec"] != fingerprint(row):
            sys.exit(f"The saved model of row {row} changed. Run python building-models/walk_details.py {row}.")
        if len(data) != e["bytes"] or made.digest(data) != e["file"].split("=")[1]:
            sys.exit(f"{row}.bin does not match its index entry.")
        try:
            geometry(data, e)
        except ValueError as exc:
            sys.exit(f"{row}.bin: {exc}")
    print(f"{len(rows)} houses with measured openings")


def main(args):
    if args == ["--check"]:
        return check()
    compact = args[:1] == ["--compact"]
    if compact:
        args = args[1:]
    if not args or not all(a.isdigit() for a in args):
        sys.exit(__doc__)
    rows = load()
    OUT.mkdir(exist_ok=True)
    for row in args:
        # An ordinary refresh preserves each existing file's layout.
        layout = rows.get(row, {}).get("layout")
        if layout not in (None, "delta16"):
            sys.exit(f"Unknown house detail layout for row {row}.")
        data, rows[row] = pack(int(row), compact=compact or layout == "delta16")
        (OUT / f"{row}.bin").write_bytes(data)
        print(row, f"{len(data) / 1024:.0f} KB, {sum(g[2] for g in rows[row]['groups'])} triangles, {rows[row]['panes']} panes")
    text = "{\n" + f'"scale": {SCALE},\n"rows": {{\n' + ",\n".join(f'"{r}": {json.dumps(rows[r])}' for r in sorted(rows, key=int)) + "\n}\n}\n"
    (OUT / "index.json").write_text(text)


if __name__ == "__main__":
    main(sys.argv[1:])
