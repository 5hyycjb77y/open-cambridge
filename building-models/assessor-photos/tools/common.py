"""Paths and lookups shared by these tools."""
import csv
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
KIT = HERE.parent
REPO = KIT.parent
WORK = KIT / "work"  # ignored by Git
PHOTOS = WORK / "photos"
SITE = "https://housing.crschmidt.net"
COLLECTIONS = {"photo_2019": "prop-images", "photo_2021": "cambma-images-2021"}
CITY = "https://www.cambridgema.gov/propertydatabase"  # for the links find.py prints, and for one record a person is authorized to fetch. See city-photos.md
MOST = 6  # a lot with many condo accounts repeats one picture

sys.path.insert(0, str(KIT))


def table(path):
    with open(path, encoding="utf8", newline="") as f:
        return list(csv.DictReader(f))


def buildings():
    """Building rows with an address, by row number."""
    return {int(r["building_row"]): r for r in table(REPO / "data/building-detail.csv") if r["feature_type"] == "BLDG"}


def lots():
    """The lots under each building row, largest share first. Slivers under 5% are left out."""
    out = {}
    for r in table(REPO / "data/building-parcel-overlaps.csv"):
        if float(r["footprint_share_pct"]) >= 5:
            out.setdefault(int(r["source_row"]), []).append((float(r["intersection_sqft"]), r["ml"]))
    return {k: [ml for _, ml in sorted(v, reverse=True)] for k, v in out.items()}


def accounts():
    """Assessor accounts that have a saved photo, by lot."""
    out = {}
    for r in table(HERE / "photo-index.csv"):
        for lot in {r["lot"], r["unit_lot"]} - {""}:
            out.setdefault(lot, []).append(r)
    return out


def photos_for(row, lots_by_row, by_lot):
    """Accounts with photos for one row: its main lot first."""
    out, seen = [], set()
    for lot in lots_by_row.get(row, []):
        for r in by_lot.get(lot, []):
            if r["property_id"] not in seen:
                seen.add(r["property_id"])
                out.append(r)
    return out[:MOST]


def flat_things(P, roof, least=8, low=1.2, high=9):
    """Groups of laser points with a flat top that stand clear of the roof below, such as a chimney or a hatch. P is x, y, z.
    Labels don't matter: the scan often files chimneys and vents as plants. Leaves have no flat top, so they drop out."""
    import numpy as np

    P = P[np.isfinite(roof) & (P[:, 2] > roof + low) & (P[:, 2] < roof + high)]
    left = list(range(len(P)))
    while left:
        group, todo = [], [left.pop()]
        while todo:
            i = todo.pop()
            group.append(i)
            close = {j for j in left if np.hypot(*(P[i, :2] - P[j, :2])) < 1.8}
            left = [j for j in left if j not in close]
            todo += close
        q = P[group]
        flat = abs(q[:, 2] - np.median(q[:, 2])) < 0.7
        if flat.sum() >= least and flat.mean() > 0.75:
            yield q[flat]
