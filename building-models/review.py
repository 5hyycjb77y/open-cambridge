#!/usr/bin/env python3
"""Combine review images into DIR/review.png and print a compact summary.

    python building-models/review.py DIR [--quick]

`--quick` skips the per-surface lidar score from `laser.py`.
"""

import json
from pathlib import Path
import sys

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
WIDE = 1560


def level(cells, wide=WIDE, most=720):
    h = min(most, int((wide - 6 * (len(cells) - 1)) / sum(c.shape[1] / c.shape[0] for c in cells)))
    out = np.full((h, wide, 3), 255, np.uint8)
    x = 0
    for c in cells:
        w = min(wide - x, int(c.shape[1] * h / c.shape[0]))
        out[:, x : x + w] = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)
        x += w + 6
    return out


def picture(d):
    im = {n: cv2.imread(str(d / f"{n}.png")) for n in ("compare", "openings", "views", "drape", "windows", "paint")}
    rows = []
    if im["compare"] is not None:
        cams = json.loads((d / "solved.json").read_text())["cameras"]
        first = im["compare"][: im["compare"].shape[0] // max(1, len(cams))]
        w = first.shape[1] // 3
        front = [first[:, w : 2 * w]] + ([im["openings"]] if im["openings"] is not None else [first[:, 2 * w :]])
        if first.shape[0] > w:
            front.insert(1, first[:, 2 * w :])
        rows.append(level(front))
    if im["views"] is not None:
        rows.append(level([im["views"]] + ([im["drape"]] if im["drape"] is not None else [])))
    small = [im[n] for n in ("windows", "paint") if im[n] is not None]
    if small:
        rows.append(level(small[:1], most=360))
    if not rows:
        return
    cv2.imwrite(str(d / "review.png"), np.vstack([q for r in rows for q in (r, np.full((6, WIDE, 3), 255, np.uint8))]))


def main(d, quick=False):
    d = Path(d)
    load = lambda n: json.loads((d / n).read_text()) if (d / n).exists() else {}  # noqa: E731
    picture(d)
    check, gate, solved = load("check.json"), load("gate.json"), load("solved.json")
    print("SUMMARY")
    m, a = check["model"], check["first_floor"]
    print(f"  roof labeled building: {m['median_ft']} ft off at the median, {m['within_1ft']:.1%} within 1 ft, {m['over_3ft']:.1%} over 3 ft, {m['covered']:.0%} covered")
    print(f"  first floor: model {a['model_sqft']} sq ft, assessor {a['assessor_sqft']} (enclosed porches are extra)")
    for name, c in solved.get("cameras", {}).items():
        a = c.get("align") or {}
        eye = f", {c['eye_ft']:g} ft above the ground there" if c.get("eye_ft") is not None else ""
        print(f"  {name}: corners {c['median_px']:.1f} px off, eye at x {c['cam'][3]:.0f}, y {c['cam'][4]:.0f}, z {c['cam'][5]:.1f}{eye}")
        if a.get("refined"):
            print(
                f"    alignment moved it: outline {a['outline_before']} to {a['outline_after']}, corners {a['mark_median_before']:.1f} to"
                f" {a['mark_median_after']:.1f} px. If the overlay got worse, fix the marks, or set \"align\": false"
            )
        elif a.get("reason") == "camera_height":
            print("    alignment refused: it would put the camera at an unlikely height. Check the marks")
    print(
        "  gate: "
        + ("pass" if gate["pass"] else "STOP, " + "; ".join(gate["why"]))
        + "".join(f", {k.replace('_', ' ')} {gate[k]}" for k in ("outline", "boxes", "door_ft", "sill_ft") if gate.get(k) is not None)
    )
    for k in ("off_the_wall", "odd_size", "buried"):
        if gate.get(k):
            print(f"  {k.replace('_', ' ')}: {', '.join(gate[k])}")
    if not quick:
        import laser

        laser.score(d)
    print(f"Look at {d}/review.png. Larger: compare, openings, drape, views, windows, paint .png beside it.")


if __name__ == "__main__":
    a = [v for v in sys.argv[1:] if v != "--quick"]
    if len(a) != 1:
        sys.exit(__doc__)
    main(a[0], "--quick" in sys.argv)
