"""Write walk/sacramento-field.json and walk/sacramento-field.bin.gz, the drawing used by viewer/sacramento-field.mjs.

    python3 -m pip install -r building-models/requirements.txt
    python3 walk/sacramento-field/build.py          write both files
    python3 walk/sacramento-field/build.py --check  fail if they are stale

See walk/SACRAMENTO-FIELD.md for the sources and limits.
"""

import gzip
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

import equipment
import ground
import shapes

OUT = Path(__file__).resolve().parents[1]
MIDDLE = np.array([10.0, 25.0])  # heights are kept relative to Walk's ground here
BLADE_FREE = ["court", "plaza", "rack slab", "bollard pads", "bench pads", "bin pad", "tot lot", "slide apron", "entry", "path", "wood chips", "mulch", "path strip", "court lines"]


def pack():
    ground.build()
    equipment.build()
    level = float(ground.G0(*MIDDLE)) - ground.LIFT
    # Draw order: closed ground, thin grass, herringbone, then everything that casts a shadow.
    group = lambda name: 0 if name in BLADE_FREE or name == "worn grass" else 1 if name == "thin grass" else 2 if name == "herringbone path" else 3
    parts = sorted(shapes.PARTS, key=lambda p: group(p[0]))
    wear = [f"wear {k}" for k in range(len(ground.WEAR))]
    palette = sorted({p[1] for p in parts if isinstance(p[1], str)}) + wear
    points, tones, faces, count, n = [], [], [], [0, 0, 0, 0], 0
    for name, material, _, v, f in parts:
        tone = np.array([palette.index(m) for m in material]) if isinstance(material, list) else np.full(len(v), palette.index(material))
        q = np.rint((v - [*MIDDLE, level]) * 100)
        assert np.abs(q).max() < 32768, name
        q, back = np.unique(np.c_[q, tone].astype("<i2"), axis=0, return_inverse=True)
        f = back.reshape(-1)[f]
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        points.append(q[:, :3])
        tones.append(q[:, 3].astype("u1"))
        faces.append(f.astype("<u4") + n)
        n += len(q)
        count[group(name)] += len(f)
    faces = np.vstack(faces)
    raw = np.vstack(points).astype("<i2").tobytes() + faces.astype("<u4").tobytes() + np.concatenate(tones).tobytes()
    data = gzip.compress(raw, 9, mtime=0)
    listed = lambda p: (np.asarray(p, float) - [*MIDDLE, level]).round(2).tolist()
    note = {
        "file": "sacramento-field.bin.gz",
        "version": hashlib.sha256(data).hexdigest()[:12],
        "middle": [MIDDLE[0] + ground.EAST, MIDDLE[1] + ground.NORTH],
        "vertices": n,
        "triangles": len(faces),
        "parts": count,
        "colors": [ground.C["worn earth" if m in wear else m] for m in palette],
        "wear": [ground.WEAR[wear.index(m)] if m in wear else 1 for m in palette],
        "hill": {"west": ground.HX - MIDDLE[0], "south": ground.HY - MIDDLE[1], "step": ground.HS, "rows": ground.HILL.tolist()},
        "mesh": [[listed(a), listed(b), round(h, 2)] for _, _, a, b, h in shapes.MESH],
        "words": [
            {"name": name, "lines": [[t, h, round(d, 2)] for t, h, d in lines], "at": listed(o), "along": [round(float(c), 4) for c in u[:2]], "color": color}
            for name, lines, o, u, color in shapes.WORDS
        ],
    }
    return data, json.dumps(note, separators=(",", ":")) + "\n"


def main():
    data, note = pack()
    files = {OUT / "sacramento-field.bin.gz": data, OUT / "sacramento-field.json": note.encode()}
    if "--check" in sys.argv:
        stale = [p.name for p, b in files.items() if not p.is_file() or p.read_bytes() != b]
        raise SystemExit(f"Rebuild {', '.join(stale)}" if stale else 0)
    for path, b in files.items():
        path.write_bytes(b)
    d = json.loads(note)
    print(d["vertices"], "points,", d["triangles"], "triangles,", len(data), "bytes")


if __name__ == "__main__":
    main()
