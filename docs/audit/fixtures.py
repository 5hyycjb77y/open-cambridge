"""Check five archived GIS layers and safety sign records, keeping original classifications."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
from hashlib import sha256
from io import BytesIO, StringIO
import json
from math import dist
from pathlib import Path
import sys
from urllib.parse import urlencode
from urllib.request import urlopen
from zipfile import ZipFile

import shapefile
from shapely.geometry import shape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT))
from layers.grid_fixtures import fixture_info

TABLE = HERE / "shelter-review.csv"
LIGHTS = HERE / "light-review.csv"
LAYERS = {"TRANS_BusShelters", "INFRA_Hydrants", "INFRA_StreetLights",
          "INFRA_StreetLightsNotCityOwned", "INFRA_ParkLights"}
SOURCES = json.loads((ROOT / "grid/index.json").read_bytes())["sources"]


def get(url):
    with urlopen(url, timeout=45) as stream:
        return stream.read()


def reader(name, folder):
    meta = SOURCES[name]
    data = (folder / "data" / (name + ".zip")).read_bytes() if folder else get(meta["zip"])
    if sha256(data).hexdigest() != meta["sha256"]:
        raise ValueError(f"Review changed City archive for {name}")
    with ZipFile(BytesIO(data)) as z:
        return shapefile.Reader(**{k: BytesIO(z.read(name + "." + k)) for k in ("shp", "shx", "dbf")})


def aerial(east, north):
    bbox = ",".join(f"{v:.1f}" for v in (east-100, north-100, east+100, north+100))
    return ("https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/"
            f"MapServer/export?bbox={bbox}&bboxSR=2249&imageSR=2249&size=600,600&format=jpg&f=image")


def compare_lights(lights):
    """Retain each original row. Coincident points can still carry separate fixtures."""
    out = StringIO()
    table = csv.writer(out, lineterminator="\n")
    table.writerow(["street_light_row", "owner_field", "lamps", "other_layer", "other_row",
                    "other_owner_field", "other_lamps", "source_points_within_0.001_ft", "city_aerial_2026"])
    pairs = Counter()
    for entries in lights.values():
        if len(entries) == 1:
            continue
        if len(entries) != 2 or entries[0][0] != "INFRA_StreetLights":
            raise ValueError("Review new co-located fixtures")
        (_, first, xy, owner, n), (second, row, point, owner2, n2) = entries
        if dist(xy, point) > 0.001:
            raise ValueError("Coincidence depends on coordinate rounding")
        pairs[second] += 1
        table.writerow([first, owner, n, second, row, owner2, n2, "yes", aerial(*xy)])
    print("Light positions", len(lights), "shared with a street light by layer", dict(pairs))
    return out.getvalue()


def compare_shelters(points):
    routes = json.loads((ROOT / "data/bus-routes.json").read_bytes())
    if routes["grid"]["origin_east_north"] != [761000, 2963000] or routes["grid"]["crs"] != "EPSG:2249":
        raise ValueError("Check coordinate reference")
    stops = {s["id"]: s for s in routes["stops"]}
    print(routes["feed"]["feed_version"], len(stops), "bus stops")
    counts = Counter()
    out = StringIO()
    table = csv.writer(out, lineterminator="\n")
    table.writerow(["city_row", "city_stop_name", "city_stop_id", "same_id_mbta_name", "same_id_distance_ft",
                    "nearest_mbta_id", "nearest_mbta_name", "nearest_distance_ft", "review", "city_aerial_2026"])
    for row, (record, center) in sorted(points.items()):
        stop = str(record["STOP_ID"] or "")
        here = (center.x - 761000, center.y - 2963000)
        gap, nearest = min((dist(here, s["point"]), key) for key, s in stops.items())
        same = stops.get(stop)
        offset = dist(here, same["point"]) if same else None
        status = ("No recorded ID" if not stop else "ID outside comparison set" if not same else
                  "Same ID over 100 ft" if offset > 100 else "Same ID within 100 ft")
        counts[status] += 1
        table.writerow([row, record["STOP_NAME"], stop, same["name"] if same else "",
                        round(offset, 1) if same else "", nearest, stops[nearest]["name"], round(gap, 1), status, aerial(center.x, center.y)])
    print("Shelters", dict(counts))
    return out.getvalue()


def check_signs(rows, folder):
    meta = SOURCES["safety"]
    if folder:
        data = (folder / "city-projects/20_mph_Safety_Zones_WFL1-3.geojson").read_bytes()
        if sha256(data).hexdigest() != meta["sha256"]:
            raise ValueError("Review changed sign records")
        signs = [s["properties"] for s in json.loads(data)["features"]]
    else:
        url = meta["url"] + "/query?" + urlencode(dict(where="1=1", f="json", returnGeometry="false",
                                                      outFields="OBJECTID,SignID,Street,Cross_St,Status"))
        signs = [s["attributes"] for s in json.loads(get(url))["features"]]
    if len(signs) != len(rows) or len({s["OBJECTID"] for s in signs}) != len(rows):
        raise ValueError("Review changed safety sign count")
    for s in signs:
        record = rows[s["OBJECTID"]]
        kind = "sign" if s["Status"] == "Installed" else "pending"
        label = "20 mph · " + " at ".join(v.strip() for v in (s["Street"], s["Cross_St"]) if v)
        if record[0] != kind or record[3] != label.strip() or record[4] != s["Status"] + ". Approximate sign location.":
            raise ValueError(f"Review changed safety sign {s['OBJECTID']}")
    print("Signs", dict(Counter(s["Status"] for s in signs)))


def run(folder):
    index = defaultdict(dict)
    for name in ("core", "surface"):
        with gzip.open(ROOT / f"grid/{name}.json.gz") as stream:
            for row in json.load(stream)["rows"]:
                if row[1] in LAYERS or row[1] == "safety":
                    if row[2] in index[row[1]]:
                        raise ValueError(f"Duplicate source row in {row[1]}")
                    index[row[1]][row[2]] = row
    check_signs(index["safety"], folder)
    points, lights = {}, defaultdict(list)
    for name in sorted(LAYERS):
        counts = Counter()
        with reader(name, folder) as archive:
            if len(archive) != SOURCES[name]["count"] or len(index[name]) != SOURCES[name]["retained"]:
                raise ValueError(f"Review count in {name}")
            for row_id, row in index[name].items():
                record = archive.record(row_id-1).as_dict()
                counts["mapped"] += 1
                if row[4] != fixture_info(name, record):
                    raise ValueError(f"Review fixture notes in {name}")
                if name == "INFRA_Hydrants":
                    active = record["LIFECYCLES"] == "ACT"
                    if row[0] != ("hydrant" if active else "pending"):
                        raise ValueError("Review lifecycle classification")
                    counts[record["LIFECYCLES"] or "unknown"] += 1
                    counts["review"] += "Secondary fields" in row[4]
                    counts["ACT_review"] += active and "Secondary fields" in row[4]
                if name == "TRANS_BusShelters":
                    points[row_id] = record, shape(archive.shape(row_id-1).__geo_interface__).centroid
                if name in ("INFRA_StreetLights", "INFRA_ParkLights", "INFRA_StreetLightsNotCityOwned"):
                    xy = tuple(archive.shape(row_id-1).points[0][:2])
                    packed = tuple(row[8][0])
                    if packed != (round((xy[0]-761000)*10), round((xy[1]-2963000)*10)):
                        raise ValueError(f"Review location in {name}")
                    lights[packed].append((name, row_id, xy, record.get("Owner"), record.get("NumLamps")))
                if "NumLamps" in record:
                    counts["no_count"] += not record["NumLamps"]
                    counts["multiple"] += record["NumLamps"] > 1
                    counts["placeholder"] += record["FixtureTyp"] in ("?", "`")
                    if row[3] in ("?", "`"):
                        raise ValueError("Placeholder displayed as a fixture type")
        print(name, dict(counts))
    return {TABLE: compare_shelters(points), LIGHTS: compare_lights(lights)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--raw", type=Path, help="Local grid source directory")
    source.add_argument("--fetch", action="store_true", help="Check five City ZIPs and live sign attributes")
    parser.add_argument("--write", action="store_true", help="Recreate shelter-review.csv and light-review.csv")
    args = parser.parse_args()
    for path, content in run(args.raw).items():
        if args.write:
            path.write_text(content, encoding="utf-8")
        elif path.read_text(encoding="utf-8") != content:
            raise SystemExit(f"Review changed fixture records before updating {path.name}.")
