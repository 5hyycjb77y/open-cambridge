#!/usr/bin/env python3
"""Build one model from building-models/work/ROW/reading.json and print what to look at.

  python apply_row.py ROW --model ID --thinking LEVEL      an AI model wrote the reading
  python apply_row.py ROW --by-hand                        a person did

Run it again after every change to the reading. No network.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from common import KIT, WORK

LISTS = ("notes", "unresolved")  # later steps need lists


def run(*args):
    r = subprocess.run([sys.executable, *map(str, args)], capture_output=True, text=True)
    text = (r.stdout + r.stderr).strip()
    if r.returncode:
        sys.exit(f"Stopped:\n{text[-1800:]}")
    return text


def twice(d, solved):
    """Pairs of openings read from different photos that land on each other."""
    from shorthand import expand

    spec, facts = (json.loads((d / n).read_text()) for n in ("spec.json", "facts.json"))
    seen = [p for p in expand(spec, facts, solved["boxes"]) if "px" in p and p["name"] in solved["boxes"] and not p.get("hidden")]
    for i, p in enumerate(seen):
        for q in seen[i + 1 :]:
            if p["px"][0] == q["px"][0] or p["wall"] != q["wall"] or abs(p["at"] - q["at"]) > 2:
                continue
            (a0, a1, b0, b1), (c0, c1, d0, d1) = solved["boxes"][p["name"]], solved["boxes"][q["name"]]
            both = max(0, min(a1, c1) - max(a0, c0)) * max(0, min(b1, d1) - max(b0, d0))
            if both > 0.3 * min((a1 - a0) * (b1 - b0), (c1 - c0) * (d1 - d0)):
                yield p["name"], q["name"]


def main(row, *flags):
    from sheet import shown

    d = WORK / row
    f = d / "reading.json"
    if not d.exists():
        sys.exit(f"building-models/work/{row} is not there. Run prepare.py {row} first")
    if not f.exists():
        sys.exit(f"Write {f} first")
    try:
        reading = json.loads(f.read_text())
    except ValueError as e:
        sys.exit(f"reading.json is not valid JSON: {e}")
    if list(reading) == [row]:
        sys.exit("reading.json holds the reading itself. Take off the row number around it")
    if reading.get("skip"):
        sys.exit(f"The reading says skip: {reading['skip']}")
    for k in LISTS:
        if isinstance(reading.get(k), str):
            reading[k] = [reading[k]]
    with tempfile.TemporaryDirectory() as t:
        wrapped = Path(t) / "readings.json"
        wrapped.write_text(json.dumps({row: reading}))
        run(KIT / "apply.py", wrapped, *flags)
    built = run(KIT / "model.py", "finish", d)
    print(run(KIT / "review.py", d, "--quick"))
    say = ("loose pieces", "ouches nothing", "Not watertight", "near x", "off the wall", "renamed to fit")
    print("\n".join(line for line in built.splitlines() if any(s in line for s in say)))
    solved, facts = (json.loads((d / n).read_text()) for n in ("solved.json", "facts.json"))
    for a, b in twice(d, solved):
        print(f"LOOK: {a} and {b} are the same place, seen in two photos. Keep the one that shows it best")
    sizes = {p["file"][:-4]: p["size"] for p in facts["photos"]}
    if not solved["cameras"]:
        print("LOOK: no camera was solved. Add marks or edges")
    for name, c in solved["cameras"].items():
        print(f"{name}: 1 read.png pixel = {1 / shown(*sizes[name]):.3f} {name}.png pixels")
        lo, hi = c.get("eye_range") or (1, 12)
        if not lo <= c["eye_ft"] <= hi:
            print(f"LOOK: the camera is {c['eye_ft']:g} ft above the ground, not {lo:g} to {hi:g}. A mark is probably on the wrong corner")


if __name__ == "__main__":
    main(*sys.argv[1:]) if len(sys.argv) > 2 else sys.exit(__doc__)
