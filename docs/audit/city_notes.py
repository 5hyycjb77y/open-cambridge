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


def request(dataset, fields, key=None, ids=None):
    url = f"https://data.cambridgema.gov/resource/{dataset}.json?$select={fields}"
    if ids is not None:
        if not ids or not all(re.fullmatch(r"[0-9-]+", x) for x in ids):
            raise ValueError(f"Recheck lookup IDs for {dataset}")
        url += "&$where=" + quote(key + " in ('" + "','".join(ids) + "')")
    with urlopen(url, timeout=30) as response:
        result = json.load(response)
    if len(result) >= 1000:
        raise ValueError(f"Review paging for {dataset}")
    return result


def fetch(dataset, key, ids, fields=None):
    if fields is None:
        fields = ("pid,map_lot,address,yearofassessment,exterior_numstories,condition_yearbuilt"
                  if dataset == CARD else "plan_number,full_address,decision_date,application_status"
                  if dataset == CASES else "id,full_address,mbl,issue_date,status")
    for start in range(0, len(ids), 70):
        group = ids[start:start+70]
        data = request(dataset, fields, key, group)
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
    check_houses(root, table("addresses.csv"))
    check_plans(root, table("building-permits.csv"))


def check_houses(root, addresses):
    cards, keys = {}, set()
    for path in (root / "building-models/specs").glob("*.json"):
        model = json.loads(path.read_bytes())
        card, = model["sources"]["assessor"]
        cards[card["url"].rsplit("/", 1)[1]] = model
        keys.add((model["building_id"], model["lot"]))
    fields = {"exterior_style": "Style", "exterior_numstories": "Number of Stories",
              "exterior_walltype": "Exterior Wall Type", "exterior_rooftype": "Roof Type",
              "exterior_roofmaterial": "Roof Material", "condition_yearbuilt": "Year Built"}
    checked = Counter()
    for r in fetch(CARD, "pid", sorted(cards), "pid,map_lot,address,yearofassessment," + ",".join(fields)):
        h = cards[r["pid"]]
        # Address ranges for two parcels are independently checked against both door IDs below.
        address = {8761: "36-38 Lawn St", 14580: "37-39 Essex St"}.get(h["row"], h["address"])
        saved = dict(h["sources"]["assessor"][0]["exterior"])
        if (r["map_lot"], r["address"], r["yearofassessment"]) != (h["lot"], address, "2027"):
            raise ValueError(f"Review house assessment {h['row']}")
        for field, title in fields.items():
            value = r.get(field)
            if value == "0" and field in ("exterior_numstories", "condition_yearbuilt"):
                value = None
            if saved.get(title) != value:
                raise ValueError(f"Review {title} for house {h['row']}")
            checked[field] += value is not None
    # Include adjacent 34 Lawn and the aliases for three waterfront sites.
    ids = {a["address_id"]: a for a in addresses if (a["building_id"], a["maplot"]) in keys
           or a["address_id"] in {"14299", "26064", "72", "32506", "35359", "9643", "9730"}}
    labels = "address_id,full_addr,maplot,building_id"
    for r in fetch("vup6-kpwv", "address_id", sorted(ids), labels):
        if any(r[k] != ids[r["address_id"]][k] for k in labels.split(",")):
            raise ValueError(f"Review door {r['address_id']}")
    print(len(cards), "house cards", dict(checked), len(ids), "City addresses")


def check_plans(root, permits):
    fields = ("id,viewpoint_id,full_address,mbl,status,applicant_submit_date,issue_date,"
              "stories_above_grade,building_height,proposed_count_of_dwelling,gross_square_footage,"
              "proposed_building_use")
    # The publisher repeats two records. Accept exact repeats, never conflicting values.
    current = {}
    for r in request("9qm7-wbdc", fields + ",storm_sewer_connections"):
        if current.setdefault(r["id"], r) != r:
            raise ValueError(f"Conflicting permit records for {r['id']}")
    for p in permits:
        r = current.get(p["id"], {})
        for k in fields.split(","):
            value = " ".join(r.get(k, "").split())
            if k in ("applicant_submit_date", "issue_date"):
                value = value[:10]
            if p[k] != value:
                raise ValueError(f"Recheck {k} in permit {p['id']}")
    print(len(permits), "construction records match,",
          len(current.keys() - {p["id"] for p in permits}), "new records outside the snapshot")

    with (root / "docs/audit/landmarks-plans.csv").open() as f:
        plans = {x["permit"]: x for x in csv.DictReader(f)}
    print("Planned permits, applicant sewer answer", dict(Counter(
        current[k].get("storm_sewer_connections") for k in plans)))

    revisions = {p["revision"]: p for p in plans.values() if p["revision"]}
    expected = set(revisions) | {"1235559"}  # personnel change at 79 Rice
    fields = "id,orig_permit_num,viewpoint_id,mbl,status,issue_date,change_scope,change_personnel"
    changes = request("tdg3-whvc", fields, "orig_permit_num", sorted(plans))
    if Counter(r["id"] for r in changes) != Counter(expected):
        raise ValueError("Reconcile plan modifications against the City register")
    for change in changes:
        p = plans[change["orig_permit_num"]]
        scope = change["id"] in revisions
        if scope:
            expected_id, issued = p["revision"], p["revision_issued"]
            expected_record = p["source"].rsplit("/", 1)[1]
        else:
            expected_id, issued, expected_record = "1235559", "2026-10-29", "1492554"
        if (change["id"], change["issue_date"][:10], change["viewpoint_id"], change["mbl"],
                change["status"], change["change_scope"], change["change_personnel"]) != (
                expected_id, issued, expected_record, p["map_lot"], "Complete", scope, not scope):
            raise ValueError(f"Recheck modification {change['id']}")
    print(len(revisions), "scope changes, one personnel change")
