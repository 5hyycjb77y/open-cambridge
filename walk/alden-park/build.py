"""Write walk/alden-park.json and walk/alden-park.bin.gz, the Edward Alden Park drawing used by viewer/alden-park.mjs.

    python3 -m pip install -r building-models/requirements.txt
    python3 walk/alden-park/build.py          write both files
    python3 walk/alden-park/build.py --check  fail if they are stale

See walk/alden-park.md for the sources and limits.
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
# Where x = y = 0 lies in Walk feet, and the frame's turn.
ORIGIN, TURN = np.array([759727.1497 - 761000, 2964580.9339 - 2963000]), np.radians(-89.92368)
# The middle of the park and the level of its ball court. Walk sets the drawing on its own ground at `CENTER`.
CENTER, COURT = np.array([-192.0, 80.0]), 0.9
FLAT = {
    "tree pit", "sandbox floor", "wood chips under the climber", "wood chips under the swings", "spilled sand",
    "blue rubber surface", "blue rubber corner", "planting bed", "mulch along the fence", "brick entry",
    "asphalt terrace", "asphalt court", "court line", "chalk square",
}  # fmt: skip


def turned(p):
    """Offset east and north of the park's middle, and height above the court."""
    p = np.atleast_2d(np.asarray(p, float))
    x, y = (p[:, :2] - CENTER).T
    c, s = np.cos(TURN), np.sin(TURN)
    return np.c_[c * x - s * y, s * x + c * y, p[:, 2] - COURT]


def surfaces():
    """Outline and level of the raised ground, so a walker stands on it."""
    ring = ground.TER.intersection(ground.park).simplify(0.15)
    ring = max(ring.geoms, key=lambda g: g.area) if hasattr(ring, "geoms") else ring
    xy = np.array(ring.exterior.coords)[:-1]
    return turned(np.c_[xy, np.full(len(xy), 2.45)])[:, :2].round(1).ravel().tolist(), round(2.45 - COURT, 2)


def pack():
    ground.build()
    equipment.build()
    parts = sorted(shapes.PARTS, key=lambda p: (p[0] not in FLAT, p[0] != "brick entry"))
    palette = sorted({p[1] for p in parts})
    points, tones, faces, flat, brick, n = [], [], [], 0, 0, 0
    for name, material, _, v, f in parts:
        q, back = np.unique(np.rint(turned(v) * 100).astype("<i2"), axis=0, return_inverse=True)
        f = back.reshape(-1)[f]
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        points.append(q)
        tones.append(np.full(len(q), palette.index(material), "u1"))
        faces.append(f.astype("<u4") + n)
        n += len(q)
        if name in FLAT:
            flat += len(f)
        if name == "brick entry":
            brick += len(f)
    faces = np.vstack(faces)
    raw = np.vstack(points).astype("<i2").tobytes() + faces.astype("<u4").tobytes() + np.concatenate(tones).tobytes()
    data = gzip.compress(raw, 9, mtime=0)
    c, s = np.cos(TURN), np.sin(TURN)
    middle = ORIGIN + [c * CENTER[0] - s * CENTER[1], s * CENTER[0] + c * CENTER[1]]
    outline, rise = surfaces()
    listed = lambda p: turned(p)[0].round(2).tolist()
    way = lambda u: [round(float(v), 4) for v in (c * u[0] - s * u[1], s * u[0] + c * u[1])]
    note = {
        "file": "alden-park.bin.gz",
        "version": hashlib.sha256(data).hexdigest()[:12],
        "middle": middle.round(2).tolist(),
        "vertices": n,
        "triangles": len(faces),
        "ground_triangles": flat,
        "brick_triangles": brick,
        "colors": [ground.C[m] for m in palette],
        "court": turned([-140, 75, COURT])[0, :2].round(1).tolist(),
        "raised": {"rise": rise, "outline": outline},
        "mesh": [[kind, listed(a), listed(b), round(h, 2)] for _, kind, a, b, h in shapes.MESH],
        "words": [
            {
                "name": name,
                "lines": [[t, h, round(d, 2)] for t, h, d in lines],
                "at": listed(o),
                "along": way(u),
                "color": color,
            }
            for name, lines, o, u, color in shapes.WORDS
        ],
    }
    return data, json.dumps(note, separators=(",", ":")) + "\n"


def main():
    data, note = pack()
    files = {OUT / "alden-park.bin.gz": data, OUT / "alden-park.json": note.encode()}
    if "--check" in sys.argv:
        stale = [p.name for p, b in files.items() if not p.is_file() or p.read_bytes() != b]
        raise SystemExit(f"Rebuild {', '.join(stale)}" if stale else 0)
    for path, b in files.items():
        path.write_bytes(b)
    d = json.loads(note)
    print(d["vertices"], "points,", d["triangles"], "triangles,", len(data), "bytes")


if __name__ == "__main__":
    main()
