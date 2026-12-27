#!/usr/bin/env python3
import argparse
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = "https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/"
TRAFFIC = ROOT + "TrafficInventoryYearEnd/FeatureServer/1"
LIVE = ROOT + "RoadInventoryLRS/FeatureServer/56"
ROAD = ROOT + "RoadInventoryYearEndFiles/FeatureServer/11"
STATIONS = ROOT + "TrafficCountLocations/FeatureServer/0"
DICTIONARY = "https://www.mass.gov/doc/road-inventory-data-dictionary/download"
HPMS = "https://www.fhwa.dot.gov/policyinformation/hpms/fieldmanual/page04.cfm"
FIELDS = ("OBJECTID,St_Name,City,route_id,from_measure,to_measure,Route_Direction,"
          "Facility,F_F_Class,Num_Lanes,Opp_Lanes,AADT,AADT_Year,AADT_Deriv,Source,"
          "Local_ID,Record_ID,QC_Code,TestDate")
ROAD_FIELDS = ("OBJECTID,St_Name,route_id,from_measure,to_measure,Operation,Oneway,Route_Direction,"
               "Facility,F_F_Class,Num_Lanes,Opp_Lanes")
LIVE_FIELDS = ("OBJECTID,Route_ID,From_Measure,To_Measure,AADT,AADT_Year,AADT_Deriv,Source,"
               "Local_ID,QC_Code,Data_Date,GlobalID,AADT_P_Dir,AADT_O_Dir")
HERE = Path(__file__).resolve().parent


def read_url(url):
    with urlopen(url, timeout=30) as file:
        result = json.load(file)
    if "error" in result:
        raise ValueError(result["error"])
    return result


def query(layer, where, fields, count=400, geometry=True, sr=4326):
    url = layer + "/query?" + urlencode({
        "f": "json", "where": where, "outFields": fields, "resultRecordCount": count,
        "orderByFields": "OBJECTID ASC", "returnGeometry": str(geometry).lower(), "outSR": sr,
    })
    result = read_url(url)
    if result.get("exceededTransferLimit") or len(result["features"]) == count:
        raise ValueError(f"Query exceeded bound: {where}")
    return url, result["features"]


def dump(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def quoted(value):
    return "'" + value.replace("'", "''") + "'"


def stage(path, corridor_file):
    groups = json.loads(corridor_file.read_text())
    assigned = set()
    result = {}
    for group, names in groups.items():
        if assigned.intersection(names):
            raise ValueError(f"Duplicate corridor assignment: {group}")
        assigned.update(names)
        name_clause = "UPPER(St_Name) IN (" + ",".join(map(quoted, names)) + ")"
        where = "City=49 AND AADT>0 AND " + name_clause
        traffic_url, traffic = query(TRAFFIC, where, FIELDS)
        road_url, roads = query(ROAD, "City=49 AND " + name_clause,
                                "OBJECTID,St_Name,route_id,from_measure,to_measure,Operation,Oneway",
                                geometry=False)
        result[group] = {"names": names, "traffic_query": traffic_url, "traffic": traffic,
                         "road_query": road_url, "road": roads}
    dump(path, result)


def download(layer, ids, fields, *, sr=4326, geometry=True):
    result = {}
    for start in range(0, len(ids), 80):
        batch = ids[start:start + 80]
        scope = "To_Date IS NULL" if layer == LIVE else "City=49"
        where = f"{scope} AND OBJECTID IN (" + ",".join(map(str, batch)) + ")"
        _, features = query(layer, where, fields, count=100, sr=sr, geometry=geometry)
        result.update({f["attributes"]["OBJECTID"]: f for f in features})
    if set(result) != set(ids):
        raise ValueError(f"Missing source rows: {set(ids) - set(result)}")
    return result


def live_component_row(feature, road_attrs, global_id):
    a = feature["attributes"]
    if a["GlobalID"] != global_id or a["Route_ID"] != road_attrs["route_id"]:
        raise ValueError(f"Live event changed: {a['OBJECTID']}")
    feature["attributes"] = {
        **a, **{k: road_attrs[k] for k in ("St_Name", "Route_Direction", "Facility",
                                           "F_F_Class", "Num_Lanes", "Opp_Lanes")},
        "route_id": a["Route_ID"], "from_measure": a["From_Measure"], "to_measure": a["To_Measure"],
        "Record_ID": None, "TestDate": None,
    }
    return feature


def rounded(point):
    lon, lat = point[:2]
    if not (-71.18 < lon < -71.05 and 42.33 < lat < 42.42):
        raise ValueError(f"Coordinate outside Cambridge working envelope: {point}")
    return [round(lon, 7), round(lat, 7)]


def component(feature, projected_feature):
    a = feature["attributes"]
    geometry = feature.get("geometry", {}).get("paths")
    if not geometry or any(len(path) < 2 for path in geometry):
        raise ValueError(f"Missing or invalid geometry: {a['OBJECTID']}")
    projected = projected_feature.get("geometry", {}).get("paths")
    if [len(p) for p in projected or []] != [len(p) for p in geometry]:
        raise ValueError(f"Inconsistent projected geometry: {a['OBJECTID']}")
    if not (0 <= a["from_measure"] < a["to_measure"] and a["AADT"] > 0):
        raise ValueError(f"Invalid measures or AADT: {a['OBJECTID']}")
    result = {
        "object_id": a["OBJECTID"], "record_id": a["Record_ID"], "street_name": a["St_Name"],
        "route_id": a["route_id"], "route_direction": a["Route_Direction"],
        "from_measure": a["from_measure"], "to_measure": a["to_measure"],
        "start_lonlat": rounded(geometry[0][0]), "end_lonlat": rounded(geometry[-1][-1]),
        "paths_lonlat": [[rounded(p) for p in path] for path in geometry],
        "paths_local_ft": [[[round(x-761000, 1), round(y-2963000, 1)] for x, y, *_ in path]
                           for path in projected],
        "facility_code": a["Facility"], "functional_class_code": a["F_F_Class"],
        "num_lanes": a["Num_Lanes"], "opp_lanes": a["Opp_Lanes"],
        "inventory_test_date_epoch_ms": a["TestDate"], "qc_code": (a["QC_Code"] or "").strip() or None,
    }
    if "GlobalID" in a:
        result.update(live_global_id=a["GlobalID"], event_data_date_epoch_ms=a["Data_Date"],
                      aadt_primary_direction=a["AADT_P_Dir"], aadt_opposite_direction=a["AADT_O_Dir"])
    return result


def build(spec, output):
    groups = spec["groups"]
    ids = sorted(r for e in groups for r in e["rows"])
    if len(set(ids)) != len(ids) or len({e["id"] for e in groups}) != len(groups):
        raise ValueError("Repeated inventory OID or anchor ID")
    if not ids or len(ids) > 250:
        raise ValueError("Expected a small explicit inventory selection")
    live_ids = sorted(r for e in groups if e.get("live_global_id") for r in e["rows"])
    release_ids = sorted(set(ids) - set(live_ids))
    raw = download(TRAFFIC, release_ids, FIELDS)
    local_xy = download(TRAFFIC, release_ids, "OBJECTID", sr=2249)
    road_ids = sorted({r for e in groups for r in e.get("road_inventory_object_ids", [])})
    road = download(ROAD, road_ids, ROAD_FIELDS, geometry=False)
    if live_ids:
        live_rows = download(LIVE, live_ids, LIVE_FIELDS)
        local_xy.update(download(LIVE, live_ids, "OBJECTID", sr=2249))
        for e in groups:
            if e.get("live_global_id"):
                oid, = e["rows"]
                road_id, = e["road_inventory_object_ids"]
                raw[oid] = live_component_row(live_rows[oid], road[road_id]["attributes"],
                                              e["live_global_id"])
    meta = read_url(TRAFFIC + "?f=json")
    domains = {f["name"]: {v["code"]: v["name"] for v in f["domain"]["codedValues"]}
               for f in meta["fields"] if f["name"] in {"AADT_Deriv", "Source"}}
    priors, excluded = [], []
    seen_stations = set()
    for e in groups:
        if e["count_scope"] not in {"two_way", "one_way", "unknown"}:
            raise ValueError(e["id"])
        rows = sorted((raw[r] for r in e["rows"]), key=lambda f:
                      (f["attributes"]["route_id"], f["attributes"]["from_measure"]))
        identities = {
            (a["AADT"], a["AADT_Year"], a["AADT_Deriv"], a["Source"], (a["Local_ID"] or "").strip())
            for a in (f["attributes"] for f in rows)
        }
        if len(identities) != 1:
            raise ValueError(f"Mixed AADT provenance: {e['id']}: {identities}")
        aadt, year, deriv, source, station = identities.pop()
        if "expected_aadt_vintage_derivation" in e and e["expected_aadt_vintage_derivation"] != [aadt, year, deriv]:
            raise ValueError(f"AADT source changed: {e['id']}")
        segments = [component(f, local_xy[f["attributes"]["OBJECTID"]]) for f in rows]
        for a, b in zip(segments, segments[1:]):
            if (a["route_id"] != b["route_id"] or abs(a["to_measure"] - b["from_measure"]) > 0.00015
                    or max(abs(x-y) for x, y in zip(a["end_lonlat"], b["start_lonlat"])) > 1e-5):
                raise ValueError(f"Group is not one contiguous route interval: {a['object_id']}, {b['object_id']}")
        basis = "actual" if deriv == 1 else "grown" if deriv in (3, 14) else "estimated"
        usable = e["use"] != "excluded"
        if usable and (not year or year < 2020 or e["count_scope"] == "unknown"):
            raise ValueError(f"Unsupported vintage or volume scope: {e['id']}")
        if usable:
            ops = [road[r]["attributes"] for r in e.get("road_inventory_object_ids", [])]
            expected_op = 2 if e["count_scope"] == "two_way" else 1
            for term in segments:
                matching = [r for r in ops if r["route_id"] == term["route_id"]
                            and r["from_measure"] < term["to_measure"] and r["to_measure"] > term["from_measure"]]
                if not matching or any(r["Operation"] != expected_op for r in matching):
                    raise ValueError(f"Missing supporting road operation: {term['object_id']}")
                last = term["from_measure"]
                for r in sorted(matching, key=lambda x: x["from_measure"]):
                    if r["from_measure"] > last + 0.00015:
                        raise ValueError(f"Uncovered operation interval: {term['object_id']}")
                    last = max(last, r["to_measure"])
                if last < term["to_measure"] - 0.00015:
                    raise ValueError(f"Incomplete operation interval: {term['object_id']}")
        if usable and station:
            if station in seen_stations:
                raise ValueError(f"Station allocated more than once: {station}")
            seen_stations.add(station)
        if e["count_scope"] == "one_way" and not e.get("count_direction"):
            raise ValueError(f"No supported count direction: {e['id']}")
        prior = {k: v for k, v in e.items() if k not in
                 ("rows", "expected_aadt_vintage_derivation", "live_global_id")}
        prior.update({
            "aadt": aadt, "aadt_year": year, "basis": basis, "derivation_code": deriv,
            "derivation_label": domains["AADT_Deriv"].get(deriv),
            "source_code": source, "source_code_label": domains["Source"].get(source),
            "station_id": station or None,
            "source": "massdot-lrs-active-traffic" if e.get("live_global_id") else "massdot-traffic-inventory-2024",
            "units": "motor_vehicles_per_day", "count_direction": e.get("count_direction"),
            "segments": segments,
        })
        (priors if usable else excluded).append(prior)
    dump(output, {
        "version": 1, "as_of": spec["as_of"], "coordinate_reference": "WGS84 [longitude, latitude]",
        "local_coordinate_reference": "EPSG:2249 US survey feet minus [761000, 2963000], [east, north]",
        "quantity": "Annual average daily motor-vehicle traffic (all classes)",
        "interpretation": [
            "One number per retained group; segments are a spatial footprint, never addends.",
            "Rows with shared dependency IDs or copied inputs are not independent observations.",
            "Route direction is the linear reference, not the AADT split. Two-way is an HPMS section convention supported by applicable physical evidence, not directional count data.",
            "Use only as a coarse daily plausibility prior on the named reach, never as a raw sensor, hourly value, light-only count, day-type profile, or junction total.",
            "No local-street, ramp, bridge, or grade-separated junction transfer by proximity.",
        ],
        "sources": {
            "massdot-traffic-inventory-2024": TRAFFIC, "massdot-road-inventory-2025": ROAD,
            "massdot-lrs-active-traffic": LIVE,
            "massdot-traffic-count-locations": STATIONS, "massdot-road-inventory-dictionary": DICTIONARY,
            "fhwa-hpms-field-manual": HPMS,
        },
        "priors": priors, "excluded": excluded, "gaps": spec.get("gaps", []),
    })


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--spec", type=Path, default=HERE / "selection.json")
    p.add_argument("--output", type=Path, default=HERE / "traffic-priors.json")
    p.add_argument("--stage", type=Path)
    p.add_argument("--corridors", type=Path, default=HERE / "corridors.json")
    a = p.parse_args()
    if a.stage:
        stage(a.stage, a.corridors)
    else:
        build(json.loads(a.spec.read_text()), a.output)


if __name__ == "__main__":
    main()
