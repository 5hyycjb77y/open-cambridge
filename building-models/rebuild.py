#!/usr/bin/env python3
"""Rebuild GLB files from saved records that embed build inputs, without photos or lidar.

    python building-models/rebuild.py                  # every record with build inputs whose record or code changed
    python building-models/rebuild.py 9544             # only these rows
    python building-models/rebuild.py --all            # every record with build inputs
    python building-models/rebuild.py --out DIR        # write GLBs to DIR (default: building-models/work/glb)

A record saved with `model.py save --with-build` keeps in "build" what build.py needs beyond the spec:
  boxes       each opening measured from a photo, in feet on its wall: [from, to, bottom, top]
  footprint   the building's outline, in the record's frame
  neighbors   outlines within 45 ft, which decide where no window is guessed
  ground      the smoothed ground grid: x and y as [first, last, count], and hundredths of a foot per row.
              Points are 3 ft apart, or 1.5 ft in older records. Each is rebuilt on its own grid

"built" records the bounding box in feet and material areas in square feet at save time. A rebuild whose
shape differs beyond floating-point tolerance stops so the change can be reviewed before publishing.
"""

import argparse
from concurrent.futures import ProcessPoolExecutor
import hashlib
from importlib.metadata import version
import io
import json
import os
from pathlib import Path
import sys
import tempfile

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

SPECS = HERE / "specs"
DEFAULT_OUT = HERE / "work/glb"
FOOT = 0.3048006  # US survey foot in meters, matching build.py's glTF export
LIBRARIES = ("numpy", "scipy", "shapely", "trimesh", "manifold3d", "mapbox_earcut")


def inputs(d):
    """Extract the work-folder inputs needed to rebuild a record offline without photos or lidar."""
    import build

    d = Path(d)
    b, facts = build.Building(d), json.loads((d / "facts.json").read_text())
    line = lambda v: [round(float(v[0]), 4), round(float(v[-1]), 4), len(v)]  # noqa: E731
    return dict(
        boxes=b.boxes,
        footprint=facts["footprint"],
        neighbors=facts["around"]["neighbors"],
        ground=dict(
            x=line(b.gx),
            y=line(b.gy),
            hundredths=[" ".join(map(str, r)) for r in np.round(b.gz * 100).astype(int).tolist()],
        ),
    )


def glb(record):
    """Build one record's GLB bytes from its embedded spec and build inputs."""
    import build

    saved = record["build"]
    g = saved["ground"]
    z = np.array([[int(v) for v in r.split()] for r in g["hundredths"]]) / 100
    x, y = np.meshgrid(np.linspace(*g["x"]), np.linspace(*g["y"]), indexing="ij")
    if z.shape != x.shape:
        raise SystemExit(f"Model {record['row']}: ground grid is {z.shape}, expected {x.shape}")
    with tempfile.TemporaryDirectory() as tmp:
        d = Path(tmp)
        np.save(d / "points.npy", np.c_[x.ravel(), y.ravel(), z.ravel(), np.full(z.size, 2), np.ones(z.size)])
        (d / "spec.json").write_text(json.dumps(record["spec"]))
        (d / "solved.json").write_text(json.dumps(dict(boxes=saved["boxes"])))
        # The saved ground is already smoothed, at whatever spacing it was saved with. build.py uses it as it is.
        facts = dict(footprint=saved["footprint"], around=dict(neighbors=saved["neighbors"]), ground_grid=dict(x=g["x"], y=g["y"], z=z.tolist()))
        (d / "facts.json").write_text(json.dumps(facts))
        build.main(d)
        return (d / "model.glb").read_bytes()


def size(data):
    """Bounding box in feet and area per material in square feet, excluding the ground slab."""
    import trimesh

    area, points = {}, []
    for m in trimesh.load(io.BytesIO(data), file_type="glb", process=False).dump():
        name = m.visual.material.name
        if name != "ground":
            area[name] = area.get(name, 0) + m.area / FOOT**2
            points.append(m.vertices / FOOT)
    p = np.vstack(points)
    x, y, z = p[:, 0], -p[:, 2], p[:, 1]  # glTF is y-up
    return dict(
        box=[round(float(v), 2) for v in (x.min(), y.min(), z.min(), x.max(), y.max(), z.max())],
        sqft={k: round(float(v), 1) for k, v in sorted(area.items())},
    )


def differs(was, now):
    """Return why two build summaries differ beyond rounding tolerance, or an empty string."""
    if was["sqft"].keys() != now["sqft"].keys():
        return f"materials {sorted(was['sqft'])}, now {sorted(now['sqft'])}"
    if max(abs(a - b) for a, b in zip(was["box"], now["box"], strict=True)) > 0.05:
        return f"box {was['box']}, now {now['box']}"
    return "; ".join(
        f"{k} {a} sq ft, now {now['sqft'][k]}"
        for k, a in was["sqft"].items()
        if abs(a - now["sqft"][k]) > 0.5 + 0.005 * a
    )


def _one(args):
    row, out_dir = args
    record = json.loads((SPECS / f"{row}.json").read_text())
    if "build" not in record or "built" not in record:
        return row, 0, "record has no build inputs; save it with model.py save --with-build"
    with open(os.devnull, "w") as quiet:
        out, sys.stdout = sys.stdout, quiet
        try:
            data = glb(record)
        finally:
            sys.stdout = out
    if why := differs(record["built"], size(data)):
        return row, 0, f"it no longer builds as saved: {why}"
    part = out_dir / f"{row}.glb.part"
    part.write_bytes(data)
    part.replace(out_dir / f"{row}.glb")
    return row, len(data), ""


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("rows", nargs="*")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args(argv)
    out_dir = args.out
    stamp = out_dir / ".built.json"
    out_dir.mkdir(parents=True, exist_ok=True)
    code = hashlib.sha256(
        json.dumps([
            (HERE / "build.py").read_text(),
            (HERE / "shorthand.py").read_text(),
            Path(__file__).read_text(),
            sys.version,
            [version(n) for n in LIBRARIES],
        ]).encode()
    )
    want, skipped = {}, 0
    explicit = set(args.rows)
    for f in SPECS.glob("*.json"):
        raw = f.read_bytes()
        if f.stem not in explicit:
            rec = json.loads(raw)
            if "build" not in rec or "built" not in rec:
                skipped += 1
                continue
        key = code.copy()
        key.update(raw)
        want[f.stem] = key.hexdigest()
    if unknown := explicit - want.keys():
        sys.exit(f"No record in building-models/specs/ for {', '.join(sorted(unknown))}.")
    have = json.loads(stamp.read_text()) if stamp.is_file() else {}
    fresh = {r for r in want if have.get(r) == want[r] and (out_dir / f"{r}.glb").is_file()}
    todo = sorted(args.rows or (want if args.all else want.keys() - fresh), key=int)
    have, wrong = {r: want[r] for r in fresh - set(todo)}, []
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1, len(todo) or 1)) as pool:
        for row, _, why in pool.map(_one, [(r, out_dir) for r in todo]):
            if why:
                wrong.append(f"Model {row}: {why}")
            else:
                have[row] = want[row]
    for f in out_dir.glob("*.glb"):
        if f.stem not in want:
            f.unlink()
    stamp.write_text(json.dumps(have, indent=1) + "\n")
    note = f", {skipped} without build inputs skipped" if skipped else ""
    print(f"== {len(todo) - len(wrong)} models built from their records, {len(want) - len(todo)} unchanged{note}", flush=True)
    if wrong:
        sys.exit("\n".join(wrong))


if __name__ == "__main__":
    main()
