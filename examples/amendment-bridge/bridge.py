"""Join the published Walk Cambridge demo to one pinned Open Cambridge release."""
import argparse
import csv
import hashlib
import io
from collections import Counter, defaultdict
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
WALK = "https://walk-cambridge.vijetaandburhan-canc.chatgpt.site/"
DEMO_HASH = "992d680dbeb1f30e983c114fd18520203f1d28530d2d1390c43ea43e9a62ed52"
CITY_HASH = "9ee66efac2ee7651f20ae783822547b0902df6a95f9d795190e2a4178ed5de92"
FIELDS = "demo_line,walk,building_id,map_lot,status,building_row,loc_id,baseline_url,demo_url".split(",")


def read(raw, expected, name):
    digest = hashlib.sha256(raw).hexdigest()
    if digest != expected:
        raise ValueError(f"{name} changed ({digest}). Review the source and update its pin before rebuilding.")
    return list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"), newline="")))


def join(demo, city):
    index = defaultdict(list)
    for b in city:
        index[b["building_id"], b["map_lot"]].append(b)
    keys = [(a["Building ID"].removeprefix("Bldg "), a["Parcel"].removeprefix("ML ")) for a in demo]
    counts = Counter(keys)
    for n, (a, key) in enumerate(zip(demo, keys), 2):
        bid, lot = key
        hits = index[key]
        status = "unmatched"
        row = loc = url = ""
        if counts[key] > 1 or len(hits) > 1:
            status = "ambiguous"
        elif bid and lot and hits and hits[0]["primary_loc_id"] and hits[0]["building_row"]:
            b = hits[0]
            status = "matched"
            row, loc, url = b["building_row"], b["primary_loc_id"], b["inspect"]
        route = a["Walk"].split()[0].lower()
        detail = "/" + bid if a["Position"] == "Street front" else ""
        yield [n, a["Walk"], bid, lot, status, row, loc, url, WALK + "#" + route + detail]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--csv", type=Path)
    group.add_argument("--download", action="store_true")
    parser.add_argument("--check", action="store_true", help="compare with the checked-in CSV without writing")
    opt = parser.parse_args()
    if opt.download:
        with urlopen(WALK + "buildings.csv", timeout=20) as response:
            raw = response.read(5_000_000)
    else:
        raw = opt.csv.read_bytes()
    demo = read(raw, DEMO_HASH, "Walk Cambridge")
    city = read((HERE.parents[1] / "data/building-dates.csv").read_bytes(), CITY_HASH, "City snapshot")
    rows = list(join(demo, city))
    buf = io.StringIO(newline="")
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(FIELDS)
    writer.writerows(rows)
    target = HERE / "matches.csv"
    data = buf.getvalue().encode()
    if opt.check:
        if target.read_bytes() != data:
            raise SystemExit("matches.csv is stale")
    else:
        target.write_bytes(data)
    print(dict(Counter(r[4] for r in rows)))


if __name__ == "__main__":
    main()
