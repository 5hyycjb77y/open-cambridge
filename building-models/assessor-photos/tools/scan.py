#!/usr/bin/env python3
"""See whether the 2021 laser scan shows the building that stands there today. Needs no photo.

  python scan.py 8004 8067 8124          one line for each row
  python scan.py 8004 8067 --map         also draw building-models/work/maps/ROW.png
  python scan.py 8004 --map --wide       show 200 ft around it, for lots with several large buildings

Run it on a list of rows before you prepare them, or ask anyone about City photos. It contacts only the public USGS laser
archive. "roof" is the share of today's outline, in 3 ft squares, with a building return more than 6 ft above the ground.

  NO ROOF    nothing to measure: built after the scan, or filed as trees. Skip it
  PARTLY     much of the outline is empty. It may be new, added to, or replace an older building. Match it with care
             "open ground" is where the laser found no roof but did reach the ground, so nothing stood there. Where it
             found neither, trees or a wrong label may hide a roof, and that is no reason to skip
  CHANGED?   the outline is full, but the roof of 2021 runs past it, or City records say it was built later

It also prints a later year built from the assessment, and permits for new buildings on the lot, from files in this
repository. The map shows the laser roof colored by height, with every outline nearby and its row number, so you can see
which building a photo shows on a lot with several.
"""
import argparse
import sys
from concurrent.futures import ThreadPoolExecutor

from common import REPO, WORK, buildings, table

SCANNED = 2021


def measure(row, around=40):
    """What the laser saw at one outline. None if there is no ground near it to measure from."""
    import gather
    import numpy as np
    import shapely
    from shapely.geometry import shape

    layer = gather.layer(REPO, "BASEMAP_Buildings")
    g = shape(layer.shape(row - 1).__geo_interface__).buffer(0)
    p = gather.lidar(g.buffer(around).bounds)
    near = [(s.shape.oid + 1, shape(s.shape.__geo_interface__).buffer(0)) for s in layer.iterShapeRecords(bbox=list(g.buffer(around).bounds))]
    ground = p[(p[:, 3] == 2) & ~shapely.contains_xy(g, p[:, 0], p[:, 1])]
    if not len(ground):
        return None
    z0 = np.median(ground[:, 2])
    high = p[(p[:, 3] == 6) & (p[:, 2] > z0 + 6)]
    on = high[shapely.contains_xy(g, high[:, 0], high[:, 1])]
    x0, y0, x1, y1 = g.bounds
    xs, ys = np.meshgrid(np.arange(x0 + 1.5, x1, 3), np.arange(y0 + 1.5, y1, 3))
    xs, ys = (v[shapely.contains_xy(g, xs, ys)] for v in (xs, ys))
    if not len(xs):
        return None
    square = lambda a, b: {(int(u), int(v)) for u, v in zip((a - x0) // 3, (b - y0) // 3)}  # noqa: E731
    want = square(xs, ys)
    share = len(want & square(on[:, 0], on[:, 1])) / len(want)
    low = p[(p[:, 2] <= z0 + 6) & (p[:, 3] != 7) & shapely.contains_xy(g, p[:, 0], p[:, 1])]
    bare = len((want & square(low[:, 0], low[:, 1])) - square(on[:, 0], on[:, 1])) / len(want)
    # Eaves reach about 2 ft past a wall. Roof further out, and not over another outline, belongs to a building that is gone or was cut back.
    others = shapely.union_all([o.buffer(3) for r, o in near if r != row] or [shapely.Polygon()])
    ring = g.buffer(15).difference(g.buffer(3)).difference(others)
    past = high[shapely.contains_xy(ring, high[:, 0], high[:, 1])]
    return dict(outline=g, around=around, near=near, high=high, z0=float(z0), share=share, bare=bare, returns=len(on),
                middle=float(np.median(on[:, 2]) - z0) if len(on) else 0.0, past_sqft=9 * len(square(past[:, 0], past[:, 1])))


def verdict(m, later):
    if m["returns"] < 60:
        return "NO ROOF"
    if m["share"] < 0.8:
        return "PARTLY"
    return "CHANGED?" if later or m["past_sqft"] > 0.08 * m["outline"].area else "ok"


def records(rows):
    """Later building dates and permits for new buildings, by row, from files in this repository."""
    dates = {int(r["building_row"]): r for r in table(REPO / "data/building-dates.csv") if r["building_row"].isdigit()}
    permits = {}
    for p in table(REPO / "data/building-permits.csv"):
        permits.setdefault(p["mbl"], []).append(p)
    out = {}
    for row in rows:
        year, lot = (dates.get(row, {}).get(k, "") for k in ("assessed_year_built", "map_lot"))
        year = year if year.isdigit() and int(year) >= SCANNED else ""
        found = [f"{p['issue_date'][:4] or 'no date'} {p['status']}" + (f", {p['stories_above_grade']} stories" if p["stories_above_grade"] else "")
                 for p in permits.get(lot, []) if lot and p["issue_date"][:4] >= str(SCANNED - 1)]
        out[row] = year, found
    return out


def draw(row, m):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    f, ax = plt.subplots(figsize=(9, 9))
    q = m["high"]
    dots = ax.scatter(q[:, 0], q[:, 1], c=q[:, 2] - m["z0"], s=5, cmap="turbo")
    x0, y0, x1, y1 = m["outline"].buffer(m["around"]).bounds
    for r, o in m["near"]:
        for part in getattr(o, "geoms", [o]):
            ax.plot(*part.exterior.xy, color="black" if r == row else "gray", lw=3 if r == row else 1.2)
        c = o.representative_point()
        ax.text(min(max(c.x, x0), x1), min(max(c.y, y0), y1), str(r), ha="center", weight="bold" if r == row else "normal",
                bbox=dict(fc="white", ec="none", alpha=0.75, pad=1.5))
    ax.set(xlim=(x0, x1), ylim=(y0, y1), aspect="equal", xticks=[], yticks=[],
           title=f"{row}: laser roofs of spring 2021 under today's outlines. North is up")
    f.colorbar(dots, label="feet above the ground", shrink=0.7)
    out = WORK / "maps" / f"{row}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    f.savefig(out, dpi=90, bbox_inches="tight")
    plt.close(f)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("rows", nargs="+", type=int)
    a.add_argument("--map", action="store_true", help="draw each row's laser roof and the outlines around it")
    a.add_argument("--wide", action="store_true", help="look 200 ft around each building instead of 40")
    a = a.parse_args()
    rows, known = list(dict.fromkeys(a.rows)), buildings()
    wrong = [r for r in rows if r not in known]
    if wrong:
        sys.exit(f"not building rows: {', '.join(map(str, wrong))}")
    said = records(rows)

    def one(row):
        try:
            return measure(row, 200 if a.wide else 40)
        except (Exception, SystemExit) as e:
            return f"could not check ({type(e).__name__}: {e})"

    with ThreadPoolExecutor(3) as ex:
        for row, m in zip(rows, ex.map(one, rows)):
            where, (year, permits) = known[row]["address"] or "no address", said[row]
            if m is None or isinstance(m, str):
                print(f"{row}  {where}: {m or 'no ground nearby to measure from'}", flush=True)
                continue
            line = f"{row}  {verdict(m, year or permits):8}  roof {m['share']:4.0%} of the outline, middle height {m['middle']:.0f} ft"
            line += f", {m['bare']:.0%} open ground" if m["bare"] >= 0.05 else ""
            line += f", {m['past_sqft']} sq ft of roof past it" if m["past_sqft"] > 0.04 * m["outline"].area else ""
            line += f". ASSESSED AS BUILT {year}" if year else ""
            line += f". Permits on the lot: {'; '.join(permits)}" if permits else ""
            print(f"{line}  [{where}]", flush=True)
            if a.map:
                draw(row, m)
    if a.map:
        print(f"Maps are in {WORK / 'maps'}")


if __name__ == "__main__":
    main()
