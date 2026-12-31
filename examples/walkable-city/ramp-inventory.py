"""Extract two nearby City ramp inventory rows; never infer measured access."""
import argparse
import hashlib
import json
import math
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).parent
ARCHIVE_SHA = "f7b24e75c48670e9d82a8cf1d398cb1fc05a308cfcafe22c40cc757063cfd98c"
SCALE = 1200 / 3937
# grid/core rounds coordinates to 0.1 survey foot; half-step in each axis
# and crossing.json rounds to 0.001 m (both axes).
POINT_TOL_M = math.sqrt(2) * (0.05 * SCALE + 0.0005)
FIELDS = ("LOCATION", "SW_WIDTH", "TOTAL_RAMP", "OPENING_WI", "LIP",
          "SLOPE_COMP", "MATERIAL_T", "CONDITION", "PUDDLING", "RAMP_LINE_",
          "CONTRACT", "DATE", "GLOBALID")

DIMENSIONS = ("SW_WIDTH", "TOTAL_RAMP", "OPENING_WI", "LIP")

def records(archive, pilot):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != ARCHIVE_SHA:
        raise ValueError("Unrecognized archive: review source changes before updating pin")
    with zipfile.ZipFile(archive) as z:
        shp = z.read("DPW_PedestrianRamps.shp")
        dbf = z.read("DPW_PedestrianRamps.dbf")
        if b'UNIT["Foot_US",0.3048006096012192]' not in z.read("DPW_PedestrianRamps.prj"):
            raise ValueError("Unrecognized coordinate frame")
    header, stride = struct.unpack_from("<HH", dbf, 8)
    count = struct.unpack_from("<I", dbf, 4)[0]
    pos, fields, offset = 32, {}, 1
    while dbf[pos] != 13:
        field = dbf[pos:pos+32]
        width = field[16]
        fields[field[:11].split(b"\0")[0].decode().upper()] = (offset, width)
        pos += 32
        offset += width
    def raw(row, name):
        off, n = fields[name]
        i = header+(row-1)*stride+off
        return dbf[i:i+n].decode().strip()
    found = {}
    pos = 100
    while pos < len(shp):
        row, words = struct.unpack_from(">ii", shp, pos)
        body = shp[pos+8:pos+8+words*2]
        pos += 8+words*2
        if row not in (4068, 4069):
            continue
        if row in found or row > count or dbf[header+(row-1)*stride] != 32:
            raise ValueError("Duplicate or deleted row")
        shape, x, y = struct.unpack("<idd", body)
        if shape != 1 or not all(map(math.isfinite, (x,y))):
            raise ValueError("Invalid source point")
        ramp_id = f"ramp:{row}"
        matches = [r for r in pilot["ramps"] if r["id"] == ramp_id and r["end"]]
        if len(matches) != 1:
            raise ValueError("Missing or ambiguous pilot point")
        match = matches[0]
        point = [(x-pilot["originUSSurveyFt"][0])*SCALE, (y-pilot["originUSSurveyFt"][1])*SCALE]
        error = math.dist(point, match["point"])
        if error > POINT_TOL_M:
            raise ValueError("Source point does not match pinned grid record")
        found[row] = {"id":ramp_id, "pointUSSurveyFt":[x,y], "pilotPointM":match["point"],
                      "end":match["end"],"distanceM":match["distanceM"],
                      "pointDifferenceM":round(error,6),
                      "raw":{f:raw(row,f) for f in FIELDS}}
    if sorted(found) != [4068,4069]:
        raise ValueError("Required rows missing")
    contracts = {r["raw"]["CONTRACT"] for r in found.values()}
    if len(contracts) != 1 or "" in contracts:
        raise ValueError("The two rows no longer share one contract")
    contract = contracts.pop()
    # How the rest of that contract reads: identical answers with few dimensions are weak evidence about one corner.
    peers = [i for i in range(1, count+1)
             if dbf[header+(i-1)*stride] == 32 and raw(i, "CONTRACT") == contract]
    answers = ("SLOPE_COMP", "CONDITION", "PUDDLING")
    same = [i for i in peers if all(raw(i, f) == found[4068]["raw"][f] for f in answers)]
    sized = [i for i in peers if any(float(raw(i, f) or 0) > 0 for f in DIMENSIONS)]
    return {"schema":"cambridge-ramp-inventory/1","archiveSha256":ARCHIVE_SHA,
            "sourceUrl":"https://gis.cambridgema.gov/download/shp/DPW_PedestrianRamps.shp.zip",
            "dictionaryUrl":"https://www.cambridgema.gov/gis/gisdatadictionary/dpw/dpw_pedestrianramps",
            "layerRevision":"2026-01-05","sourceRowCount":count,
            "originUSSurveyFt":pilot["originUSSurveyFt"],"sourceCommit":pilot["sourceCommit"],
            "pointToleranceM":POINT_TOL_M,"records":[found[i] for i in sorted(found)],
            "sameContract":{"contract":contract,"records":len(peers),"sameAnswers":len(same),"withAnyDimension":len(sized)},
            "limits":"Historical raw inventory labels. DATE meaning and dimension units are not documented in the dictionary; zero dimensions are unknown. No City linkage to crossing; nearby point matching only. No current inspection or accessibility determination."}

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("archive", type=Path)
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    result = json.dumps(records(args.archive, json.loads((ROOT/"crossing.json").read_text())), indent=2)+"\n"
    out = ROOT/"ramp-inventory.json"
    if args.check:
        if out.read_text() != result:
            raise SystemExit("Stale ramp-inventory.json")
    else:
        out.write_text(result)
    print("Two exact nearby inventory records verified")
