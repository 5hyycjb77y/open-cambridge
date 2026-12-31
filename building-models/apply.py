#!/usr/bin/env python3
"""Step 4. Merge photo readings into the drafted specs. No AI.

  python apply.py readings.json --model ID --thinking LEVEL    (or --by-hand)

readings.json: {"9544": {"material": "brick", "colors": {...}, "marks": [[u, v, "A.fl"], ...], ...}}

Pixels are read off read.png. Keys: material, roof (material names), colors, photo, marks, edges, align, eye_ft, openings, windows, paint, porches, bays, dormers, blank, notes, unresolved,
more (the same building in other photos, each with its own marks and openings), drop (part names to remove), set ({part: {field: value}}), parts (extra parts). SPEC.md explains them.
"""

import copy, json, sys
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


def add_photos(spec, r, facts):
    """Other photos of the building, under "more". Each has its own camera, and its openings are measured from it."""
    used = {r.get("photo", "photo-0")}
    for m in r.get("more", []):
        name = m.get("photo")
        photo = next((p for p in facts["photos"] if p["file"] == f"{name}.png"), None)
        if not photo or name in used:
            sys.exit(f"more: {name!r} is not another photo of this building. Name each photo once.")
        if odd := set(m) - {"photo", "marks", "edges", "align", "eye_ft", "openings", "bays", "dormers"}:
            sys.exit(f"more, {name}: {', '.join(sorted(odd))} cannot go here. Put it in the main reading.")
        if not r.get("marks") or not m.get("marks"):
            sys.exit(f"more, {name}: the main photo and this one each need marks.")
        used.add(name)
        m = to_photo(copy.deepcopy(m), 1 / shown(*photo["size"]))
        spec["photos"][name] = {k: m[k] for k in ("marks", "edges", "align", "eye_ft") if m.get(k) is not None}
        for k in ("openings", "bays", "dormers"):
            if m.get(k):
                spec[k] = spec.get(k, []) + [dict(o, photo=name) for o in m[k]]
    return spec


def ignored(spec, r):
    """Things in a reading that have no effect, one line each. Names must match a drafted part exactly."""
    drafted = {p["name"] for p in spec["parts"]}
    for key in ("drop", "set"):
        for name in r.get(key, []):
            if name not in drafted:
                yield f"{key}: no drafted part is called {name!r}, so nothing changed. See part.py DIR list for exact names"
    for o in [o for m in [r, *r.get("more", [])] for o in m.get("openings", [])]:
        for key in ("glass_from", "glass_inset"):
            if key in o and not o.get("door"):
                yield f"openings, {o.get('on')}: {key} is only for doors, and this entry has none"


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
        if r.get("eye_ft") is not None:  # taken from a drone or an upper window
            spec["photos"][r.get("photo", "photo-0")]["eye_ft"] = r["eye_ft"]
        if r.get("align") is False:  # keep the camera the marks give
            spec["photos"][r.get("photo", "photo-0")]["align"] = False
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
    for line in ignored(fresh, reading):
        print(f"LOOK: {line}")
    updated = add_photos(apply(fresh, to_photo(reading, 1 / shown(*photo["size"]))), reading, facts)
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
