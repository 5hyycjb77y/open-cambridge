"""Read a small USGS sample for the largest City height differences. No property pages."""
import argparse
import csv
import gzip
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def compare():
    # Require the building-models dependencies only when explicitly requested.
    sys.path.insert(0, str(ROOT / "building-models"))
    import gather
    import numpy as np
    import shapely as geo

    data = (ROOT / "walk/sites.dat").read_bytes()
    if hashlib.sha256(data).hexdigest() != "0d7957915d2499c7aba229daca7a923dbea5120fc9381e989e73fa59d1d04fc9":
        raise ValueError("Review the footprint sample against the new snapshot")
    rows = {b[4]: b for b in json.loads(gzip.decompress(data))["B"]}
    with (HERE / "landmarks.csv").open() as f:
        sample = {int(x["row"]): x["building_id"] for x in csv.DictReader(f)
                  if x["mesh_ft"] and x["footprint_ft"]
                  and abs(float(x["mesh_ft"]) - float(x["footprint_ft"])) >= 30}
    if set(sample) != {17027, 14071, 7791, 17064, 17072, 17054, 8808}:
        raise ValueError("Review the set of gaps of at least 30 feet")

    def ring(coords):
        return np.array(coords).reshape(-1, 2) / 10 + (761000, 2963000)

    out = csv.writer(sys.stdout)
    out.writerow(["row", "building_id", "ground_points", "ground_median_ft", "ground_p05_p95_span_ft",
                  "building_points", "p99_ft", "max_ft", "points_above_midpoint",
                  "above_midpoint_east_span_ft", "above_midpoint_north_span_ft"])
    for i, bid in sample.items():
        b = rows[i]
        if b[0] != bid:
            raise ValueError(f"Recheck row {i}")
        footprint = geo.union_all([
            geo.make_valid(geo.Polygon(ring(r), [ring(h) for h in holes]))
            for r, *holes in b[3]])
        nearby = footprint.buffer(30)
        x, y, z, classification, echo = gather.lidar(nearby.bounds).T
        # Use the median of ground-class returns 3–30 ft outside this footprint.
        ground = z[(classification == 2) & geo.contains_xy(nearby, x, y)
                   & ~geo.contains_xy(footprint.buffer(3), x, y)]
        # Allow a 2 ft inset to reduce contamination from neighboring walls.
        roofs = (classification == 6) & (echo == 1) & geo.contains_xy(footprint.buffer(-2), x, y)
        if not len(ground) or not roofs.any():
            raise ValueError(f"Insufficient classified returns at row {i}")
        low, base, high = np.percentile(ground, [5, 50, 95])
        heights = z[roofs] - base
        midpoint = (b[1] + b[6][4]) / 2
        upper = roofs & (z - base > midpoint)
        spans = [round(np.ptp(dim[upper]), 1) if upper.any() else None for dim in (x, y)]
        out.writerow([i, bid, len(ground), round(base, 1), round(high - low, 1), len(heights),
                      round(np.percentile(heights, 99), 1), round(heights.max(), 1),
                      int(upper.sum()), *spans])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true", required=True,
                        help="Read USGS 2021 point tiles for the seven selected sites")
    parser.parse_args()
    compare()
