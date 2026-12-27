#!/usr/bin/env python3
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, time, timedelta, timezone
import gzip
import hashlib
from itertools import batched
import json
from pathlib import Path
from statistics import mean, median
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo


ROOT = "https://data.cambridgema.gov"
INV = "2ngj-fgwd"
VOL = "jwtp-n65u"
METRIC = "Light"
LOCAL = ZoneInfo("America/New_York")
UTC = timezone.utc
HOURS = (8, 13, 17, 20)
LEGS = {"N", "NE", "E", "SE", "S", "SW", "W", "NW"}
THIRD_CAMBRIDGE = "57c71cf1-b2ac-45b1-b2d5-746fd3616f09"
GARDEN_MASS = "3fa84f37-c4cf-46be-acfe-1cf3333e7e36"
THIRD_BINNEY = "711d26bd-4773-419c-91c9-41eb27f21393"
ANTRIM = "cea19042-6fc7-4af9-bdef-0a2be119e084"
CAMBRIDGE_FIRST = "452e4f7f-bb89-4e99-9924-13df40ef2735"
DAY_NAMES = {1: "weekday", 2: "weekday", 3: "weekday", 5: "sat", 6: "sun"}
GROUP_FIELDS = "id,timebin,entrance,exit"
ROW_CAP = 22000
RAW_SAMPLE_WHERE = "timebin >= '2026-12-01T13:00:00' and timebin < '2026-12-01T14:00:00'"
CUTOFF = "2026-12-25T00:00:00"


def dates_in(*spans):
    return [str(d)
            for a, b in spans
            for start, end in [(date.fromisoformat(a), date.fromisoformat(b))]
            for offset in range((end - start).days + 1)
            if (d := start + timedelta(days=offset)).weekday() in DAY_NAMES]


COHORTS = {
    "late-2026": dates_in(("2026-11-17", "2026-11-22"), ("2026-12-01", "2026-12-13"),
                          ("2026-12-15", "2026-12-17")),
    "oct-nov-2026": dates_in(("2026-10-03", "2026-10-08"), ("2026-10-17", "2026-10-22"),
                              ("2026-10-24", "2026-10-29"), ("2026-11-03", "2026-11-08")),
    "aug-2026": dates_in(("2026-08-04", "2026-08-09"), ("2026-08-11", "2026-08-16"),
                          ("2026-08-18", "2026-08-23"), ("2026-08-25", "2026-08-27")),
}
SITE_COHORTS = {ANTRIM: "aug-2026", THIRD_BINNEY: "oct-nov-2026"}
SITE_FLAGS = {
    GARDEN_MASS: ["documented-erratic-northbound"],
    THIRD_BINNEY: ["construction-possible", "upstream-throughput-not-conserved"],
    CAMBRIDGE_FIRST: ["multiple-named-arms-check-geometry"],
}
SITE_NOTES = {
    GARDEN_MASS: [
        "examples/car-free-harvard-square/README.md:81",
        "Erratic northbound is a heading caveat, not a bad N entrance. Do not use the reported total as an unqualified calibration target; south-side entries and north-side exits need geometric verification before attributing the affected movement.",
    ],
    THIRD_BINNEY: [
        "https://www.cambridgema.gov/departments/publicworks/news/2021/03/kendallsquareconstructionprojects",
        "Construction and intervening turns may alter traffic between adjacent sensors.",
    ],
}


def endpoint(dataset, params):
    return f"{ROOT}/resource/{dataset}.json?{urlencode(params)}"


def get(dataset, params, cache):
    url = endpoint(dataset, params)
    path = cache / (hashlib.sha256(url.encode()).hexdigest() + ".json") if cache else None
    if path and path.exists():
        return json.loads(path.read_bytes())
    for attempt in range(2):
        try:
            req = Request(url, headers={"Accept-Encoding": "gzip", "User-Agent": "Open Cambridge bounded traffic profiles"})
            with urlopen(req, timeout=75) as f:
                raw = f.read()
                if f.headers.get("Content-Encoding") == "gzip":
                    raw = gzip.decompress(raw)
            rows = json.loads(raw)
            if not isinstance(rows, list):
                raise ValueError(f"Expected array, got {rows}")
            if path:
                temp = path.with_suffix(".part")
                temp.write_bytes(raw)
                temp.replace(path)
            return rows
        except (HTTPError, URLError, TimeoutError) as exc:
            if attempt or isinstance(exc, HTTPError) and exc.code < 500 and exc.code != 429:
                raise


def utc_hour(d, h):
    return datetime.combine(date.fromisoformat(d), time(h), LOCAL).astimezone(UTC)


def parse_bin(s):
    t = datetime.fromisoformat(s).replace(tzinfo=UTC).astimezone(LOCAL)
    if t.minute not in (0, 15, 30, 45) or t.second or t.microsecond:
        raise ValueError(f"Off-grid timestamp: {s}")
    return t


def verify_sample(cache):
    params = {"id": THIRD_CAMBRIDGE, "class": METRIC, "$where": RAW_SAMPLE_WHERE, "$limit": 500}
    rows = get(VOL, params, cache)
    grouped = get(VOL, params | {"$select": "timebin,entrance,exit,sum(qty) as v,count(*) as n,count(distinct unique_identifier) as u", "$group": "timebin,entrance,exit"}, cache)
    def key(r):
        return r["timebin"], r["entrance"], r["exit"]
    a, b = {key(r): int(r["qty"]) for r in rows}, {key(r): int(r["v"]) for r in grouped}
    if not (a == b and len(rows) == len(a) == len({r["unique_identifier"] for r in rows}) == 47
            and all(r["n"] == r["u"] == "1" for r in grouped)):
        raise ValueError("Raw and grouped sample rows disagree")
    for r in rows:
        t = parse_bin(r["timebin"])
        iso_z = t.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
        if t.hour != 8 or r["unique_identifier"] != THIRD_CAMBRIDGE + iso_z + METRIC + r["entrance"] + r["exit"]:
            raise ValueError("Sample source clock or unique key disagrees")
    sides = [Counter(), Counter(), Counter()]
    for (stamp, entry, exit), n in a.items():
        for dest, k in zip(sides, (parse_bin(stamp).strftime("%H:%M"), entry, exit)):
            dest[k] += n
    if dict(sides[0]) != {"08:00": 289, "08:15": 278, "08:30": 289, "08:45": 302}:
        raise ValueError(f"Frozen sample quads changed: {sides[0]}")
    return {"id": THIRD_CAMBRIDGE, "localDate": "2026-12-01", "hour": 8, "uniqueMovements": 47,
            "entries": sum(a.values()), "quarters": dict(sides[0]), "approaches": dict(sides[1]),
            "exits": dict(sides[2]), "rawSource": endpoint(VOL, params)}


def batch_query(ids, ds):
    by_utc_hours = defaultdict(list)
    for d in ds:
        lo, *_, end = (utc_hour(d, h) for h in HOURS)
        by_utc_hours[tuple(utc_hour(d, h).hour for h in HOURS)].append(
            f"(timebin >= '{lo:%Y-%m-%dT%H:%M:%S}' and timebin < '{end + timedelta(hours=1):%Y-%m-%dT%H:%M:%S}')")
    windows = []
    for utc_hours, ranges in by_utc_hours.items():
        windows.append(f"(date_extract_hh(timebin) in ({','.join(map(str, utc_hours))}) and ({' or '.join(ranges)}))")
    idlist = ",".join(f"'{id}'" for id in ids)
    return {
        "$where": f"id in ({idlist}) and class='{METRIC}' and ({' or '.join(windows)})",
        "$select": GROUP_FIELDS + ",sum(qty) as v,min(qty) as lo,count(*) as n,count(qty) as q,count(distinct unique_identifier) as u",
        "$group": GROUP_FIELDS,
        "$limit": ROW_CAP,
    }


def collect(ids, ds, rows):
    if len(rows) >= ROW_CAP:
        raise ValueError("Grouped request reached its cap; use a smaller batch")
    ids, ds = set(ids), set(ds)
    valid = defaultdict(dict)
    bad = defaultdict(list)
    for r in rows:
        t = parse_bin(r["timebin"])
        d = t.date().isoformat()
        site, entry, exit = r["id"], r.get("entrance"), r.get("exit")
        if site not in ids or t.hour not in HOURS or d not in ds:
            raise ValueError(f"Grouped response fell outside its query: {r}")
        key = site, d, t.hour, t.minute
        turn = entry, exit
        if r.get("n") != "1" or r.get("q") != "1" or r.get("u") != "1":
            bad[key].append("duplicate-or-invalid-record")
        elif r.get("lo") != r.get("v") or int(r["v"]) < 0:
            bad[key].append("invalid-quantity")
        elif turn in valid[key] or not entry or not exit:
            bad[key].append("missing-or-repeated-leg-key")
        else:
            valid[key][turn] = int(r["v"])
    return valid, bad


def summarize(site, ds, valid, bad):
    bins = {}
    for d in ds:
        for h in HOURS:
            counts = Counter()
            minutes = []
            problems = []
            for m in (0, 15, 30, 45):
                key = site, d, h, m
                problems.extend(bad.get(key, []))
                if key in valid:
                    minutes.append(m)
                    counts.update(valid[key])
            bins[d, h] = (minutes, sorted(set(problems)), counts)
    complete = [counts for minutes, problems, counts in bins.values() if len(minutes) == 4 and not problems]
    legs = [set(k[i] for a in complete for k in a) for i in range(2)]
    support = [Counter(k for a in complete for k in {x[i] for x in a}) for i in range(2)]
    persistent = [{k for k, n in s.items() if len(complete) >= 8 and n / len(complete) >= .9} for s in support]
    profiles, daily = {}, {}
    for day in ("weekday", "sat", "sun"):
        candidates = [d for d in ds if DAY_NAMES[date.fromisoformat(d).weekday()] == day]
        for h in HOURS:
            key = f"{day}-{h:02}"
            samples, excluded, detail = {}, {}, {}
            for d in candidates:
                minutes, problems, counts = bins[d, h]
                totals = sum(counts.values())
                per_side = [set(turn[i] for turn in counts) for i in range(2)]
                missed = [sorted(p - seen) for p, seen in zip(persistent, per_side)]
                detail[d] = {"quarters": minutes, "entriesReported": totals, "missingPersistentApproaches": missed[0],
                             "missingPersistentExits": missed[1], "turns": {f"{a}>{b}": n for (a, b), n in sorted(counts.items())}}
                reasons = problems + ([] if len(minutes) == 4 else ["missing-Light-quarter"])
                if any(missed):
                    reasons.append("missing-persistent-Light-leg")
                if reasons:
                    excluded[d] = sorted(set(reasons))
                else:
                    samples[d] = totals, counts
            daily[key] = detail
            n = len(samples)
            ordered = sorted(samples, key=lambda d: (samples[d][0], d))
            trim = n // 5
            used = ordered[trim:n - trim] if trim else ordered
            m = len(used)
            totals = [a[0] for a in samples.values()]
            turns = Counter()
            for d in used:
                turns.update(samples[d][1])
            sides, side_support = [Counter(), Counter()], [Counter(), Counter()]
            for (a, b), count in turns.items():
                sides[0][a] += count
                sides[1][b] += count
            for d in used:
                for i in range(2):
                    side_support[i].update({turn[i] for turn in samples[d][1]})
            dirs = [{k: round(sides[i][k] / m, 3) if m and k in sides[i] else None for k in sorted(legs[i])} for i in range(2)]
            flags = []
            if excluded:
                flags.append("incomplete-candidate-hours")
            if 0 < n < 3:
                flags.append("low-n")
            if n >= 3 and median(totals) and (max(totals) - min(totals)) / median(totals) >= .5:
                flags.append("wide-daily-range")
            if any(0 < c < m for s in side_support for c in s.values()):
                flags.append("intermittent-reported-leg")
            profiles[key] = {
                "entries": round(mean(samples[d][0] for d in used), 3) if m else None,
                "approaches": dirs[0], "exits": dirs[1],
                "turns": {f"{a}>{b}": round(v / m, 3) for (a, b), v in sorted(turns.items())},
                "n": n, "nUsed": m, "dates": sorted(samples), "datesUsed": sorted(used),
                "quality": {"status": "missing" if not n else "thin" if n < 3 else "observed",
                            "flags": flags, "excluded": excluded, "candidateN": len(candidates),
                            "dailyRange": [min(totals), max(totals)] if n else None,
                            "approachDatesWithRows": {k: side_support[0][k] for k in sorted(legs[0])},
                            "exitDatesWithRows": {k: side_support[1][k] for k in sorted(legs[1])}},
            }
    return profiles, daily, legs, persistent


def build(args):
    check = verify_sample(args.cache)
    print("Raw sample verified:", check["entries"], "Light entries;", check["quarters"], flush=True)
    if args.verify_only:
        return
    inventory = get(INV, {"$order": "id", "$limit": 100}, args.cache)
    extents = {r["id"]: r["last"] for r in get(VOL, {
        "$select": "id,max(timebin) as last", "$where": f"class='{METRIC}' and timebin < '{CUTOFF}'",
        "$group": "id", "$limit": 100,
    }, args.cache)}
    by_cohort = defaultdict(list)
    for s in inventory:
        if s["id"] in extents:
            by_cohort[SITE_COHORTS.get(s["id"], "late-2026")].append(s["id"])
    jobs = []
    for cohort, ids in sorted(by_cohort.items()):
        for batch in batched(ids, 4):
            jobs.append((cohort, batch, batch_query(batch, COHORTS[cohort])))
    def download(job):
        cohort, sites, q = job
        rows = get(VOL, q, args.cache)
        print(cohort, len(sites), "sites:", len(rows), "grouped movement rows", flush=True)
        return cohort, sites, q, *collect(sites, COHORTS[cohort], rows)
    with ThreadPoolExecutor(3) as pool:
        responses = list(pool.map(download, jobs))
    source = {}
    site_data = {}
    for cohort, ids, query, valid, bad in responses:
        for site in ids:
            source[site] = endpoint(VOL, query)
            site_data[site] = summarize(site, COHORTS[cohort], valid, bad)
    sites = []
    for item in inventory:
        i = item["id"]
        cohort = SITE_COHORTS.get(i, "late-2026") if i in extents else None
        profiles, daily, legs, persistent = site_data[i] if i in site_data else summarize(i, [], {}, {})
        site_flags = list(SITE_FLAGS.get(i, []))
        if not cohort:
            site_flags.append("no-Light-data")
        elif cohort != "late-2026":
            site_flags.append("earlier-2026-sample")
        if any(leg not in LEGS for side in legs for leg in side):
            site_flags.append("nonstandard-city-leg-code")
        if legs[0] != legs[1] and cohort:
            site_flags.append("entry-exit-leg-sets-differ")
        result = {
            "id": i, "name": item["name"], "lon": float(item["longitude"]), "lat": float(item["latitude"]),
            "source": {"inventory": endpoint(INV, {"id": i}), "volumes": endpoint(VOL, {"id": i, "class": METRIC}),
                       "groupedRequest": source.get(i), "notes": SITE_NOTES.get(i, [])},
            "quality": {"cohort": cohort, "lastLightBinUtc": extents[i].split(".")[0] + "Z" if i in extents else None,
                        "flags": site_flags, "approachLegsSeen": sorted(legs[0]), "exitLegsSeen": sorted(legs[1]),
                        "persistentApproaches": sorted(persistent[0]), "persistentExits": sorted(persistent[1])},
            "profiles": profiles,
        }
        sites.append(result)
        if args.stage and i in site_data:
            (args.stage / f"{i}.json").write_text(json.dumps({"site": result, "daily": daily}, indent=2, sort_keys=True) + "\n")
    out = {
        "schemaVersion": 1, "publisher": "City of Cambridge", "referenceDate": "2026-12-25",
        "timeZone": str(LOCAL), "class": METRIC, "unit": "reported Light movements per full local clock hour",
        "sources": {"inventory": f"{ROOT}/d/{INV}", "volumes": f"{ROOT}/d/{VOL}"},
        "cohorts": COHORTS, "sampleVerification": check, "sites": sites,
    }
    args.output.write_text(json.dumps(out, indent=2, sort_keys=True) + "\n")
    print(f"Inventory: {len(sites)}; reporting: {len(source)}; output: {args.output}", flush=True)


def main():
    p = argparse.ArgumentParser(description="Reproduce bounded Cambridge Miovision Light profiles (Python 3.12+).")
    p.add_argument("--output", type=Path, default=Path("observations.json"))
    p.add_argument("--cache", type=Path, help="Optional local query cache; omit for fresh responses")
    p.add_argument("--stage", type=Path, help="Optional per-site daily QA scratch")
    p.add_argument("--verify-only", action="store_true")
    args = p.parse_args()
    for directory in (args.cache, args.stage, args.output.parent):
        if directory:
            directory.mkdir(parents=True, exist_ok=True)
    build(args)


if __name__ == "__main__":
    main()
