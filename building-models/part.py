#!/usr/bin/env python3
"""Inspect and edit a building's DIR/reading.json without writing code.

    python building-models/part.py DIR list ["porch*"]              every drafted or added part: size, height, source
    python building-models/part.py DIR show NAME                    one part in full JSON
    python building-models/part.py DIR set NAME KEY=VALUE [...]     change fields: z='[2, 2.9]' material=trim out=null
    python building-models/part.py DIR add '{"type": "block", ...}' add or replace a part (or a list of parts)
    python building-models/part.py DIR drop NAME [NAME ...]         drop parts (* globs supported here and in list)
    python building-models/part.py DIR put KEY VALUE                set any key: colors.trim '"#e0ddd5"', marks[2] '[...]'
    python building-models/part.py DIR cut KEY                      remove a key: marks[2], paint

DIR is a work folder such as building-models/work/9544. Nothing is built until the reading is
applied and `model.py finish DIR` runs.
"""

import fnmatch
import json
from pathlib import Path
import re
import sys

import numpy as np

LISTS = ("marks", "edges", "openings", "bays", "dormers", "parts", "drop", "paint", "blank", "notes", "unresolved")


def value(text):
    try:
        return json.loads(text)
    except ValueError:
        if text[:1] in '[{"':
            sys.exit(f"Not valid JSON: {text}")
        return text


def extent(p):
    q = p.get("area") or p.get("line")
    if not q:
        return " ".join(f"{k} {p[k]}" for k in ("on", "wall", "at", "box", "px") if k in p)
    q = np.array(q, float) if np.ndim(q[0]) else np.array(q, float).reshape(2, 2).T
    return f"x {q[:, 0].min():g} to {q[:, 0].max():g}, y {q[:, 1].min():g} to {q[:, 1].max():g}"


def height(p):
    for k in ("z", "top"):
        if k in p:
            return f"{k} {json.dumps(p[k])}"
    return ""


def names(d, r):
    spec = json.loads((d / "spec.json").read_text())
    added = {q["name"] for q in r.get("parts", [])}
    out = {p["name"]: (p, "added" if p["name"] in added else "draft") for p in spec["parts"]}
    out.update({p["name"]: (p, "added") for p in r.get("parts", [])})
    return out


def find(have, wanted):
    got = [n for n in have if fnmatch.fnmatch(n, wanted)] or [n for n in have if n == wanted]
    if not got:
        close = [n for n in have if any(w in n for w in wanted.replace("*", " ").split())]
        sys.exit(f"No part named {wanted!r}." + (f" Close: {', '.join(close[:8])}" if close else ""))
    return got


def walk_to(r, path, make):
    keys = [int(k[1:-1]) if k[0] == "[" else k for k in re.findall(r"\[\d+\]|[^.\[\]]+", path)]
    at = r
    for k, following in zip(keys, keys[1:]):
        if make and isinstance(at, dict) and k not in at:
            at[k] = [] if isinstance(following, int) else {}
        try:
            at = at[k]
        except (KeyError, IndexError, TypeError):
            sys.exit(f"{path} is not in the reading.")
    return at, keys[-1]


def main(a):
    if len(a) < 2:
        sys.exit(__doc__)
    folder, what, *rest = a
    d = Path(folder)
    f = d / "reading.json"
    if not (d / "spec.json").exists():
        sys.exit(f"Nothing drafted in {d}. Run model.py start first.")
    r = json.loads(f.read_text()) if f.exists() else {}
    have = names(d, r)
    if what == "list" and len(rest) <= 1:
        for n in find(have, rest[0]) if rest else have:
            p, made = have[n]
            gone = "  DROPPED" if n in r.get("drop", []) and made == "draft" else ""
            changed = f"  set {sorted(r['set'][n])}" if n in r.get("set", {}) else ""
            print(f"{n:<28} {p['type']:<8} {extent(p)}  {height(p)}  {p.get('material', '')}  {p.get('from', '')}, {made}{changed}{gone}")
        return
    if what == "show" and len(rest) == 1:
        for n in find(have, rest[0]):
            print(json.dumps(have[n][0]))
        return
    if what == "set" and len(rest) >= 2:
        name = find(have, rest[0])
        if len(name) > 1:
            sys.exit("Set one part at a time.")
        name, new = name[0], {}
        for t in rest[1:]:
            k, eq, v = t.partition("=")
            if not eq:
                sys.exit(f"{t} is not KEY=VALUE.")
            new[k] = value(v)
        unknown = sorted(set(new) - set(have[name][0]))
        mine = next((p for p in r.get("parts", []) if p["name"] == name), None)
        at = mine if mine is not None else r.setdefault("set", {}).setdefault(name, {})
        for k, v in new.items():
            if v is None and mine is not None:
                at.pop(k, None)
            else:
                at[k] = v
        said = f"{name}: {json.dumps(at)}"
        if unknown:
            said = f"note: {', '.join(unknown)} is new on this part, so check the spelling in SPEC.md\n" + said
    elif what == "add" and len(rest) == 1:
        new = value(rest[0])
        new = new if isinstance(new, list) else [new]
        if any(not isinstance(p, dict) or not {"type", "name", "from"} <= set(p) for p in new):
            sys.exit('Each part needs "type", "name" and "from". SPEC.md lists valid "from" values.')
        fresh_names = {p["name"] for p in new}
        old = [p["name"] for p in r.get("parts", []) if p["name"] in fresh_names]
        r["parts"] = [p for p in r.get("parts", []) if p["name"] not in fresh_names] + new
        said = f"added {', '.join(sorted(fresh_names))}" + (f" (replaced {', '.join(old)})" if old else "")
    elif what == "drop" and rest:
        gone = [n for w in rest for n in find(have, w)]
        added = {n for n in gone if have[n][1] == "added"}
        r["parts"] = [p for p in r.get("parts", []) if p["name"] not in added]
        r["drop"] = list(dict.fromkeys(r.get("drop", []) + [n for n in gone if n not in added]))
        said = f"dropped {', '.join(gone)}"
    elif what == "put" and len(rest) == 2:
        at, k = walk_to(r, rest[0], True)
        v = value(rest[1])
        if isinstance(at, list):
            if not isinstance(k, int) or k > len(at):
                sys.exit(f"{rest[0]}: that list has {len(at)} entries. Use [{len(at)}] to add one.")
            at[k : k + 1] = [v]
        elif at is r and k in LISTS and not isinstance(v, list):
            sys.exit(f"{k} is a list.")
        else:
            at[k] = v
        said = f"{rest[0]} = {json.dumps(v)}"
    elif what == "cut" and len(rest) == 1:
        at, k = walk_to(r, rest[0], False)
        try:
            said = f"removed {rest[0]}: {json.dumps(at.pop(k))}"
        except (KeyError, IndexError, TypeError):
            sys.exit(f"{rest[0]} is not in the reading.")
    else:
        sys.exit(__doc__)
    temp = f.with_suffix(".part")
    temp.write_text(json.dumps(r, indent=1, allow_nan=False) + "\n")
    temp.replace(f)
    print(said[:600])


if __name__ == "__main__":
    main(sys.argv[1:])
