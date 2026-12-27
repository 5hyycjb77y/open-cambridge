"""Opt-in checks of existing public citations. Never request owners or personal contact fields."""
from collections import Counter, defaultdict
import csv
import json
import re
from urllib.parse import parse_qs, quote, urlsplit
from urllib.request import urlopen

CARD = "4xjz-zvc9"
CASES = "mytq-5qzr"
PERMITS = {"qu2z-8suj", "du4x-rm75", "ddej-349p", "qwvv-deed", "79ih-g44d", "tdg3-whvc"}


def fetch(dataset, key, ids):
    fields = ("pid,map_lot,address,yearofassessment,exterior_numstories,condition_yearbuilt"
              if dataset == CARD else "plan_number,full_address,decision_date,application_status"
              if dataset == CASES else "id,full_address,mbl,issue_date,status")
    for start in range(0, len(ids), 70):
        group = ids[start:start+70]
        if not all(re.fullmatch(r"[0-9-]+", x) for x in group):
            raise ValueError(f"Recheck lookup IDs for {dataset}")
        where = quote(key + " in ('" + "','".join(group) + "')")
        url = f"https://data.cambridgema.gov/resource/{dataset}.json?$select={fields}&$where={where}"
        with urlopen(url, timeout=25) as response:
            data = json.load(response)
        if Counter(r[key] for r in data) != Counter(group):
            raise ValueError(f"Missing or ambiguous {key} in {dataset}, batch {start}")
        yield from data


def check(root):
    def table(file):
        with (root / "data" / file).open(encoding="utf-8-sig") as stream:
            return list(csv.DictReader(stream))

    lots = {int(x["building_row"]): x["map_lot"] for x in table("building-dates.csv")}
    addresses = {(x["building_id"], x["maplot"], x["full_addr"].lower()) for x in table("addresses.csv")}
    lookups = defaultdict(dict)
    for path in ("assessment-notes.json", "site-history.json"):
        for note in json.loads((root / "data" / path).read_bytes()):
            url = urlsplit(note["source"])
            if url.hostname == "data.cambridgema.gov":
                dataset = url.path.rsplit("/", 1)[1].removesuffix(".json")
                if dataset not in PERMITS | {CARD, CASES}:
                    raise ValueError(f"Unreviewed dataset {dataset}")
                key = "pid" if dataset == CARD else "plan_number" if dataset == CASES else "id"
                params = parse_qs(url.query)
                keys = params.get(key) or re.findall(r"'(\d+)'", params["$where"][0])
            elif note["kind"] == "Assessment":
                # HTML cards have no API identifier. Require one record on the primary lot.
                dataset, key, keys = CARD, "map_lot", [lots[note["row"]]]
            else:
                continue
            index = lookups[dataset, key]
            if not keys or any(i in index for i in keys):
                raise ValueError(f"Recheck source key on row {note['row']}")
            index.update((i, note) for i in keys)

    failed, counts = [], Counter()
    for (dataset, key), index in lookups.items():
        for record in fetch(dataset, key, sorted(index)):
            note = index[record[key]]
            row = note["row"]
            lot = lots[row]
            if dataset == CARD:
                address = record["address"]
                if row == 9848 and address == "431-433 Huron Ave":
                    if all(("199-54", lot, x + " huron ave") in addresses for x in ("431", "433")):
                        address = "433 Huron Ave"
                text = note["description"]
                stories = re.search(r"(\d+(?:\.\d+)?|two|three) stor(?:y|ies)", text)[1]
                stories = {"two":"2", "three":"3"}.get(stories, stories)
                year = re.search(r"recorded year built is (\d{4})", text)
                counts["explicit years"] += bool(year)
                good = (note["roll"] == "FY" + record["yearofassessment"] and record["map_lot"] == lot
                        and address == note["address"] and record["exterior_numstories"] == stories
                        and (not year or year[1] == record.get("condition_yearbuilt")))
                counts["profiles"] += 1
            else:
                event = (record.get("issue_date") or record["decision_date"])[:10]
                status = record.get("status") or record["application_status"]
                address = record["full_address"].split(",")[0].lower()
                good = (event in note["event_date"] and record.get("mbl", lot) == lot
                        and (address == note["address"].lower() or (note["building"], lot, address) in addresses))
                for phrase, expected in (("active","Active"), ("complete","Complete"), ("granted","Granted")):
                    if re.search(rf"\b{phrase}\b", (note["qualification"] + " " + note["description"]).lower()):
                        good &= expected == status
                counts[status] += 1
            if not good:
                failed.append((row, dataset))
    print("City API matches requested", dict(counts))
    if failed:
        raise ValueError(f"Review dated City records for {failed}")
