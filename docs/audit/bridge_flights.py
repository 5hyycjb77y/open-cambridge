"""Date the returns used for both road profiles, checked December 27, 2026.

USGS MA_CentralEastern_1_2021, PointSourceId in the public EPT tiles
https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json
and PS_ID, FlightDate, START_TIME and END_TIME in the USGS Swath_Poly table
https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/metadata/MA_CentralEastern_2021_B21/MA_CentralEastern_1_2021/spatial_metadata/USGS/

By default reconcile the recorded counts with bridge-samples.csv. Use --fetch
with the building-models dependencies to repeat the join. No files are written.
"""
from argparse import ArgumentParser
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import csv
import io
import json
import sys

import bridge_profiles as profiles

TABLE = ("https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/metadata/"
         "MA_CentralEastern_2021_B21/MA_CentralEastern_1_2021/spatial_metadata/USGS/"
         "USGS_MA_CentralEastern_1_2021_Swath_Poly.dbf")
# USGS work unit 218599, records 1–3. Include both fit and check stations.
FLIGHT = ("03202021A_3546_t", "3/20/2021")
COUNTS = {"bu": {102: 13812}, "harvard": {100: 25501, 101: 30815}}


def tiles(gather, box):
    # Follow gather.lidar's EPT hierarchy. That reader discards PointSourceId
    # and GpsTime, so keep those two LAS fields for this independent join.
    west, south, _, east, _, _ = json.loads(gather.fetch(gather.EPT + "ept.json"))["bounds"]
    nodes = {}
    todo = [(0, 0, 0, 0)]
    while todo:
        depth, x, y, z = todo.pop()
        key = f"{depth}-{x}-{y}-{z}"
        size = (east - west) / 2**depth
        if (west + x*size > box[2] or west + (x+1)*size < box[0]
                or south + y*size > box[3] or south + (y+1)*size < box[1]):
            continue
        if depth == 0 or nodes.get(key) == -1:
            nodes.update(json.loads(gather.fetch(gather.EPT + f"ept-hierarchy/{key}.json")))
        if key not in nodes:
            continue
        if nodes[key] > 0:
            yield gather.EPT + f"ept-data/{key}.laz"
        todo.extend((depth+1, 2*x+i, 2*y+j, 2*z+k)
                    for i in (0, 1) for j in (0, 1) for k in (0, 1))


def verify(rows):
    sys.path.insert(0, str(profiles.ROOT / "building-models"))
    import gather
    import laspy
    import numpy as np
    import shapefile
    from pyproj import Transformer

    table = shapefile.Reader(dbf=io.BytesIO(gather.fetch(TABLE)))
    swaths = {r.PS_ID: r for r in table.iterRecords() if r.WU_ID == 218599}
    to = Transformer.from_crs(2249, 3857, always_xy=True)
    back = Transformer.from_crs(3857, 2249, always_xy=True)
    for name, (origin, delta, offset, _, box) in profiles.NAMES.items():
        bounds = to.transform_bounds(*box)

        def read(url):
            points = laspy.read(io.BytesIO(gather.fetch(url)))
            x, y = np.asarray(points.x), np.asarray(points.y)
            keep = (x >= bounds[0]) & (x <= bounds[2]) & (y >= bounds[1]) & (y <= bounds[3])
            e, n = back.transform(x[keep], y[keep])
            return np.column_stack((e, n, np.asarray(points.classification)[keep],
                                    points.point_source_id[keep], points.gps_time[keep]))

        with ThreadPoolExecutor(3) as pool:
            points = np.vstack(list(pool.map(read, tiles(gather, bounds))))
        axis = np.array(delta) / np.linalg.norm(delta)
        xy = points[:, :2] - (761000, 2963000) - np.array(origin)
        t = xy @ axis + offset
        d = xy @ [-axis[1], axis[0]]
        counts = Counter()
        for row in rows:
            if row["bridge"] != name:
                continue
            s = int(row["station_ft"])
            window = (np.abs(t-s) < 10) & (np.abs(d) < 10)
            deck = window & (points[:, 2] == 17)
            ground = window & (points[:, 2] == 2) & (s < (25 if name == "bu" else 0))
            if (deck.sum(), ground.sum()) != (int(row["deck_returns"]), int(row["ground_returns"])):
                raise ValueError(f"Review station counts at {name} {s}")
            sources, times = points[deck | ground, 3:].T
            for source in np.unique(sources):
                r = swaths[int(source)]
                stamps = times[sources == source]
                # FlightDate gives the day directly. Compare times in the source's
                # numeric convention without inferring a date from the GPS flag.
                if ((r.LIFT_ID, r.FlightDate) != FLIGHT or stamps.min() < r.START_TIME
                        or stamps.max() > r.END_TIME):
                    raise ValueError(f"Review USGS swath {source}")
                counts[int(source)] += len(stamps)
        if counts != COUNTS[name]:
            raise ValueError(f"Review {name} swath counts {counts}")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    with profiles.SAMPLES.open() as f:
        rows = list(csv.DictReader(f))
    for name, sources in COUNTS.items():
        total = sum(int(r["deck_returns"]) + int(r["ground_returns"])
                    for r in rows if r["bridge"] == name)
        if sum(sources.values()) != total:
            raise ValueError(f"Review {name} sample size")
        print(name, "recorded flight", *FLIGHT, "point source counts", sources)
    if args.fetch:
        verify(rows)
        print("All station counts, swath dates and time ranges matched.")
