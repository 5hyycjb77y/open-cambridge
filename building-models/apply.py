#!/usr/bin/env python3
"""Step 4. Merge photo readings into the drafted specs. No AI.

  python apply.py readings.json --model ID --thinking LEVEL    (or --by-hand)

readings.json: {"9544": {"material": "brick", "colors": {...}, "marks": [[u, v, "A.fl"], ...], ...}}

Pixels are read off read.png. Keys: material, roof (material names), colors, photo, marks, edges, openings, windows, paint, porches, bays, dormers, blank, notes, unresolved,
drop (part names to remove), set ({part: {field: value}}), parts (extra parts). SPEC.md explains them.
"""

import json, sys
from pathlib import Path
import draft, identity, made
from sheet import shown

WORK = Path(__file__).resolve().parent / "work"


def to_photo(r, k):
    """Readings are in read.png pixels. Convert every pixel to photo pixels."""
    for m in r.get("marks", []):  # [u, v, "A.fl"] or [u, v, x, y, z]
        m[:2] = [round(v * k) for v in m[:2]]
    for e in r.get("edges", []):
        e[:4] = [round(v * k) for v in e[:4]]
    for o in r.get("openings", []):
        for kind in ("px", "door"):
            o[kind] = [[round(v * k) for v in q] for q in o.get(kind, [])]
    for o in r.get("bays", []) + r.get("dormers", []):
        o["px"] = [round(v * k) for v in o["px"]]
    return r


def apply(spec, r):
    spec["parts"] = [p for p in spec["parts"] if p["name"] not in r.get("drop", [])]
    for p in spec["parts"]:
        if p["type"] == "mass":
            p["material"], p["roof"] = r.get("material", p.get("material")), r.get("roof", p.get("roof", "roof"))
        p.update(r.get("set", {}).get(p["name"], {}))
    have = {p["name"] for p in r.get("parts", [])}
    spec["parts"] = [p for p in spec["parts"] if p["name"] not in have] + r.get("parts", [])
    if r.get("marks"):
        spec["photos"] = {r.get("photo", "photo-0"): dict(marks=r["marks"], edges=r.get("edges", []))}
    for k in ("colors", "openings", "porches", "bays", "dormers", "windows", "paint", "blank", "stoop", "notes", "unresolved"):
        if k in r:
            spec[k] = r[k]
    spec["fill"] = r.get("fill", True)
    return spec


def apply_reading(d, reading, who):
    # Redraft in memory, never on top of a contributor's spec. A missed
    # photo, bad reading or failed draft must leave their work intact.
    facts = json.loads((d / "facts.json").read_text())
    name = reading.get("photo", "photo-0") + ".png"
    photo = next((p for p in facts["photos"] if p["file"] == name), None)
    if not photo:
        sys.exit(f"{d.name}: missing {name} in the assessment record.")
    f = d / "spec.json"
    current = json.loads(f.read_text())
    reader = made.load(d / "reader.json")
    fresh = draft.main(d, write=False)
    if current != fresh and (reader.get("spec") != made.spec_digest(d) or reader.get("edits")):
        sys.exit(f"{f} has local edits. Keep the work folder and apply corrections by hand.")
    updated = apply(fresh, to_photo(reading, 1 / shown(*photo["size"])))
    # An earlier reading, even one with no hand edits, is worth keeping.
    if reader and current != updated:
        backup = d / "readings"
        backup.mkdir(exist_ok=True)
        saved = dict(spec=current, reader=reader)
        (backup / (made.spec_digest(d) + ".json")).write_text(json.dumps(saved, indent=1))
    temp = f.with_suffix(".part")
    temp.write_text(json.dumps(updated, indent=1, allow_nan=False))
    temp.replace(f)
    made.wrote(d, who)


if __name__ == "__main__":
    who, args = made.flags(sys.argv[1:])
    if not who:
        sys.exit(made.WHO)
    readings = json.loads(Path(args[0]).read_text())
    source = identity.source_rows()
    for row in identity.reading_rows(readings, args[1:]):
        directory = WORK / row
        facts = json.loads((directory / "facts.json").read_text())
        identity.require_row(facts, source)
        if facts["row"] != int(row):
            sys.exit(f"Wrong source files in {directory}.")
        identity.require_local_photos(directory, facts)
        apply_reading(directory, readings[row], who)
