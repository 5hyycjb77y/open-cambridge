"""Build the read-only May & Lawn evidence crop from tracked public inputs.
Run from a full checkout at its pinned snapshot; --check never writes.
"""
import argparse
import gzip
import hashlib
import io
import json
import math
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).with_name("crossing.json")
PIN = "8b19567e653365eb095b179f1287dae10a1a3f4f"
SCALE = 1200 / 3937
# Each end stops inside the mapped sidewalk (1.60 m deep on the east, 2.05 m on the west along
# this line). A longer line would leave the back of the sidewalk and report a gap of its own making.
APPROACH_M = 1.5
GRID_ORIGIN = (761000, 2963000)  # grid/core.json.gz stores tenths of a survey foot from here
VIEW = (-17, -6, 17, 25)  # metres shown on the page
NEAR_M = 3  # a ramp point this close to a paved edge is listed with that end
PINNED = {
    "sources/BASEMAP_Sidewalks.shp.zip": "309baced6ac27567650af545ee7fd6186988b5a4",
    "sources/BASEMAP_PublicFootpaths.shp.zip": "de99072792ebaa36aae3bd40d59aae168213aced",
    "examples/may-lawn-curb/map.json": "9713737083a610df52e2575c553219dbe532c820",
    "examples/may-lawn-curb/markings.json": "f3873ec6173c8738f48bc1165cc814dda1067263",
    "examples/may-lawn-curb/scenario.json": "8fd3b28f53ceb97d64f411fed71a728e1bdc9957",
    "grid/core.json.gz": "52b1713a9a62717337c1e0c5af508ca5f89eb86a",
}
def source(name):
    data = (ROOT / name).read_bytes()
    blob = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
    if blob != PINNED[name]:
        raise ValueError(f"Source changed: {name}; assess and update the pin explicitly")
    return data

def polygons(raw, origin, layer):
    """Read original Polygon shapefile rings with row IDs; do not repair or flatten."""
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        shp = z.read(next(n for n in z.namelist() if n.endswith(".shp")))
        dbf = z.read(next(n for n in z.namelist() if n.endswith(".dbf")))
    header, row_bytes = struct.unpack_from("<HH", dbf, 8)
    fields, k, offset = {}, 32, 1
    while dbf[k] != 13:
        field = dbf[k:k+32]
        name, size = field[:11].split(b"\0")[0].decode(), field[16]
        fields[name] = offset, size
        offset += size
        k += 32
    rows, pos = [], 100
    while pos < len(shp):
        row, words = struct.unpack_from(">ii", shp, pos)
        end = pos + 8 + words*2
        data = shp[pos+8:end]
        pos = end
        shape = struct.unpack_from("<i", data)[0]
        if shape == 0:
            continue
        if shape != 5:
            raise ValueError(f"Unsupported shape {shape}")
        x0,y0,x1,y1 = struct.unpack_from("<4d", data, 4)
        if x0>origin[0]+120 or x1<origin[0]-120 or y0>origin[1]+120 or y1<origin[1]-120:
            continue
        start, size = fields["TYPE"]
        typ = dbf[header+(row-1)*row_bytes+start:header+(row-1)*row_bytes+start+size].decode().strip()
        nr, nv = struct.unpack_from("<ii", data, 36)
        indices = [*struct.unpack_from(f"<{nr}i", data, 44), nv]
        points = struct.unpack_from(f"<{nv*2}d",data,44+4*nr)
        rings = [[[ (points[2*i]-origin[0])*SCALE, (points[2*i+1]-origin[1])*SCALE] for i in range(a,b)] for a,b in zip(indices,indices[1:])]
        rows.append({"id":f"{layer}:{row}","type":typ,"rings":rings})
    return rows

def ramps(raw, origin, crossing):
    """City ramp points in view. Matching a point to an end is by distance only, not a City link."""
    ends = {"west": crossing["westernPavedEdge"], "east": crossing["easternPavedEdge"]}
    found = []
    for row in json.loads(gzip.decompress(raw))["rows"]:
        if row[0] != "ramp" or row[1] != "DPW_PedestrianRamps":
            continue
        point = [(GRID_ORIGIN[i] + row[8][0][i]/10 - origin[i])*SCALE for i in range(2)]
        if not (VIEW[0] <= point[0] <= VIEW[2] and VIEW[1] <= point[1] <= VIEW[3]):
            continue
        end, distance = min(((k, math.dist(point, p)) for k, p in ends.items()), key=lambda x: x[1])
        near = distance <= NEAR_M
        found.append({"id": f"ramp:{row[2]}", "point": [round(v, 3) for v in point],
                      "end": end if near else None, "distanceM": round(distance, 2) if near else None})
    return found

def build():
    data = {k:source(k) for k in PINNED}
    m = json.loads(data["examples/may-lawn-curb/map.json"])
    marks = json.loads(data["examples/may-lawn-curb/markings.json"])
    crossing = json.loads(data["examples/may-lawn-curb/scenario.json"])["crossing"]
    origin=m["originUSSurveyFt"]
    sidewalks=polygons(data["sources/BASEMAP_Sidewalks.shp.zip"],origin,"sidewalk")
    paths=polygons(data["sources/BASEMAP_PublicFootpaths.shp.zip"],origin,"footpath")
    route = [
        [crossing["westernPavedEdge"][i]-APPROACH_M*crossing["direction"][i] for i in range(2)],
        crossing["westernPavedEdge"], crossing["easternPavedEdge"],
        [crossing["easternPavedEdge"][i]+APPROACH_M*crossing["direction"][i] for i in range(2)],
    ]
    return {
      "schema":"cambridge-walk-evidence/1","sourceCommit":PIN,"snapshot":"cambridge-2026-12-23",
      "frame":"EPSG:2249","units":"m","originUSSurveyFt":origin,"verticalDatum":None,
      "inputs":{k:{"blob":PINNED[k],"sha256":hashlib.sha256(v).hexdigest()} for k,v in data.items()},
      "sources":{"sidewalk":{"date":"2026-02-13","url":"https://www.cambridgema.gov/GIS/gisdatadictionary/basemap/basemap_sidewalks"},
                 "footpath":{"date":"2025-08-05","url":"https://www.cambridgema.gov/GIS/gisdatadictionary/basemap/basemap_publicfootpaths"},
                 "markings":{"date":"2025-08-25","url":"https://www.cambridgema.gov/GIS/gisdatadictionary/traffic/traffic_pavementmarkings"},
                 "ramps":{"date":"2026-01-05","url":"https://www.cambridgema.gov/GIS/gisdatadictionary/DPW/DPW_PedestrianRamps"}},
      "surfaceFeatures":sidewalks+paths,
      "roads":m["roads"],"curbs":m["curbs"],
      "markings":[{"id":str(f["sourceRecord"]),"rings":[[[x*SCALE,y*SCALE] for x,y in ring] for ring in f["partsUSft"]]} for f in marks["features"]],
      "ramps":ramps(data["grid/core.json.gz"],origin,crossing),
      "crossing":crossing,"route":route,
      "limits":"Horizontal mapped geometry only. Ramp records are points. No surveyed width, slope, ramp shape, current condition, legal access, or navigation claim."
    }

if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--check",action="store_true")
    args=p.parse_args()
    result=json.dumps(build(),separators=(",",":"),ensure_ascii=False)+"\n"
    if args.check:
        if OUT.read_text()!=result:
            raise SystemExit("Stale crossing.json")
    else:
        OUT.write_text(result)
    print("Pilot source pin and generated JSON verified")
