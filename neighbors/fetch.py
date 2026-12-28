#!/usr/bin/env python3
"""Download one town's inputs: python3 neighbors/fetch.py TOWN FOLDER

TOWN names a file in neighbors/, such as somerville. Needs laspy with a LAZ reader, numpy and pyproj.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "boston"))
import fetch as source  # noqa: E402  (boston/fetch.py)

BUILDINGS, ROADS, TOWNS = (source.STATE + s for s in (
    "Building_Structures/FeatureServer/0", "MassGIS_Roads_Hosted_Feature_Layer/FeatureServer/0", "TOWNSSURVEY_POLYM/FeatureServer/0"))
WATER = "1_25_000_USGS_MassDEP_Hydrography/FeatureServer/1"

if __name__ == "__main__":
    config, folder = json.loads((ROOT / "neighbors" / (sys.argv[1] + ".json")).read_text()), Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    x0, y0, x1, y1 = config["box"]
    bounds = x0 + source.OX, y0 + source.OY, x1 + source.OX, y1 + source.OY
    def layer(name, base, service, bounds, step, fields):
        if not (folder / name).exists():  # delete a file to download it again
            source.layer(folder / name, base, service, bounds, step, fields)
    layer("b.json", "", BUILDINGS, bounds, 2500, source.FIELDS["b.json"])
    layer("roads.json", "", ROADS, bounds, 4000, source.FIELDS["roads.json"])
    layer("towns.json", "", TOWNS, bounds, 30000, "*")
    layer("water.json", source.STATE, WATER, bounds, 9000, "OBJECTID,NAME,POLY_CODE")
    layer("hoods.json", source.CITY, "BPDA_Neighborhood_Boundaries/FeatureServer/0", bounds, 30000, "FID,name")
    layer("open.json", source.CITY, "OpenSpace/FeatureServer/0", bounds, 4000, "*")
    if not (folder / "b6.npz").exists():
        source.scan(folder, config["box"])
