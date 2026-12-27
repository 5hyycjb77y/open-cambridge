"""Build the intersection scenario profiles. Run with python3 -m traffic.scenarios.build."""

import argparse
from collections import defaultdict
from functools import cache
from itertools import pairwise
import json
from math import atan2, degrees, dist
from pathlib import Path
import re
from statistics import mean, median

from shapely import LineString, MultiLineString

from layers.shapes import local
from transportation.corridors import BROADWAY_DETOUR, DIRECTION_FILLS, build_network
from .studies import PERIODS, study

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "data/traffic/city.js"
BEARINGS = {leg: i * 45 for i, leg in enumerate(("N", "NE", "E", "SE", "S", "SW", "W", "NW"))}
CITY = dict(name="Cambridge centerlines · October 2026",
            url="https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines",
            note="City of Cambridge. Survey feet, October 29 snapshot. Selected streets, not a routing graph.")
MODEL = dict(name="Estimated directional traffic",
             url="https://data.cambridgema.gov/d/jwtp-n65u",
             note="Directional class priors and time profiles from City Light sensors (Aug–Dec 2026) "
                  "and Cars studies (2022–24). Local observations fade with distance. "
                  "Road volumes, transfers between periods and unsurveyed junctions are estimates.")
DIRECTION_SOURCES = {
    "inventory": dict(
        name="MassDOT · Road Inventory 2025",
        url="https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/RoadInventoryYearEndFiles/FeatureServer/11",
        note="Direction only. Matched street operation and carriageway geometry, not traffic counts."),
    "detour": dict(
        name="Cambridge · Broadway detour · October 2026",
        url="https://www.cambridgema.gov/departments/publicworks/news/2021/03/kendallsquareconstructionprojects",
        note="Temporary eastbound motor traffic only from Galileo Galilei Way through Ames St to Third St. "
             "Expected through spring 2027; recheck before reuse."),
    "obrien": dict(
        name="Cambridge · O’Brien Highway plans · 2021",
        url="https://www.cambridgema.gov/-/media/files/cdd/transportation/projects/obrienhwy/finaldesignplans.pdf#page=52",
        note="Opposing travel on the highway, Cambridge St and North First St. Design and markings, not counts."),
    "ramps": dict(
        name="Massachusetts DCR · Memorial Drive ramps · October 2024",
        url="https://www.mass.gov/doc/updated-dcr-memorial-dr-construction-plan-october-2024/download",
        note="S-01: westbound off-ramp and eastbound on-ramp by the BU Bridge. No mainline count."),
    "auburn": dict(
        name="Cambridge · Inner Mt Auburn · August 2020",
        url="https://www.cambridgema.gov/-/media/Files/Traffic/2019innermtauburnproject/20200820innermtauburnrollplan.pdf",
        note="Eastbound southern carriageway from Putnam to Mass Ave. Direction only, not a traffic count."),
}


def street(name):
    text = name.lower().replace("mount ", "mt ").replace("galileo ", "").replace("n. ", "north ")
    return re.sub(r" (?:st(?:reet)?|ave(?:nue)?|rd|road|parkway|pkwy|way|drive|dr|highway|hwy)$", "", text.strip())


def sensor_junction(site, junctions):
    point = local(site["lon"], site["lat"])
    names = {street(n) for n in re.split(r" and | at | & ", site["name"])}
    matches = [j for j in junctions if names <= {street(n) for n in j["name"].split(" & ")}
               and dist(j["xy"], point) <= 300]
    if not matches:
        raise ValueError(f"No nearby junction with both sensor street names: {site['name']}")
    return min(matches, key=lambda j: dist(j["xy"], point))


def readings(network, observations, study_dir):
    if observations["class"] != "Light" or observations["timeZone"] != "America/New_York":
        raise ValueError("Expected Cambridge-local Miovision Light counts")
    sites = {}
    for j in network["junctions"]:
        if slug := j["study"]:
            slug = {"hampshire": "hampshire-prospect", "cambridge": "cambridge-prospect"}.get(slug, slug)
            path = ROOT / "walk/counts.json" if slug == "hampshire-prospect" else study_dir / f"{slug}.json"
            data = study(path, j["name"])
            sites[j["id"]] = dict(data, kind="study", flags=[], name=j["name"])
    for site in observations["sites"]:
        profiles = {key: p for key, p in site["profiles"].items() if p["entries"] is not None}
        if not profiles:
            continue
        for key, p in profiles.items():
            for field in ("approaches", "exits"):
                reported = sum(v for v in p[field].values() if v is not None)
                if not p["nUsed"] or abs(reported - p["entries"]) > .01:
                    raise ValueError(f"Unreconciled {key} {field}: {site['id']}")
        j = sensor_junction(site, network["junctions"])
        if j["id"] in sites:
            raise ValueError(f"Overlapping observations at {j['name']}")
        flags = site["quality"]["flags"]
        dates = sorted(d for p in profiles.values() for d in p["datesUsed"])
        text = f"{dates[0]} to {dates[-1]}"
        limits = "Capture may be incomplete."
        if "documented-erratic-northbound" in flags:
            limits = "Unreliable northbound readings; the junction total may be incomplete."
        elif "earlier-2026-sample" in flags:
            limits = "Earlier 2026 sample; not a December reading."
        if "construction-possible" in flags:
            limits += " Construction and intervening turns may affect flows."
        if "entry-exit-leg-sets-differ" in flags:
            limits += " Different legs report entries and exits."
        if "multiple-named-arms-check-geometry" in flags:
            limits += " Multiple named arms; geometry uncertain."
        if any(p["nUsed"] < 3 for p in profiles.values()):
            limits += " Fewer than three dates for " + ", ".join(k for k, p in profiles.items() if p["nUsed"] < 3)
        source = dict(name=f"{j['name']} · {text} · Light", url=observations["sources"]["volumes"],
                      note=f"City of Cambridge Miovision {site['id']}. Trimmed full-hour means. {limits}")
        sites[j["id"]] = dict(kind="sensor", source=source, profiles=profiles, flags=flags,
                              name=j["name"], quality=site["quality"])
    return sites


def bearing(xy):
    a = xy[0]
    b = next((p for p in xy[1:] if dist(a, p) >= 60), xy[-1])
    return degrees(atan2(b[0] - a[0], b[1] - a[1])) % 360


def match_legs(site, arms):
    if "documented-erratic-northbound" in site["flags"] or len(arms) > 4:
        return {}
    labels = site.get("legs")
    if not labels:
        labels = {leg: None for p in site["profiles"].values() for f in ("approaches", "exits") for leg in p[f]}
    matches = defaultdict(list)
    for road, end in arms:
        angle = bearing(road["xy"] if end == 0 else road["xy"][::-1])
        options = sorted((abs((angle - BEARINGS[leg] + 180) % 360 - 180), leg)
                         for leg, name in labels.items() if not name or street(name) == street(road["name"]))
        if not options or options[0][0] > (70 if site["kind"] == "study" else 35):
            continue
        if len(options) > 1 and options[1][0] - options[0][0] < 10:
            continue
        matches[options[0][1]].append((road["id"], end))
    return {keys[0]: leg for leg, keys in matches.items() if len(keys) == 1}


def allowed(road, start):
    return road["direction"] in ("both", ("forward", "reverse")[start])


class Network:
    def __init__(self, network, daily):
        self.junctions = network["junctions"]
        self.roads = {r["id"]: r for r in network["roads"]}
        self.daily, self.sources = daily_priors(self.roads, daily)
        self.arms = defaultdict(list)
        self.length = {}
        self.next = {}
        ends = defaultdict(list)
        for road in self.roads.values():
            rid = road["id"]
            self.length[rid] = sum(dist(a, b) for a, b in pairwise(road["xy"]))
            if not self.length[rid]:
                raise ValueError(f"Degenerate geometry: {rid}")
            for end, field in enumerate(("from", "to")):
                if road[field] is not None:
                    self.arms[road[field]].append((road, end))
                ends[road["name"], tuple(road["xy"][0 if end == 0 else -1])].append((rid, end))
        for pair in ends.values():
            if len(pair) == 2:
                a, b = pair
                self.next[a], self.next[b] = b, a

    def anchor(self, road, end, inbound, evidence):
        rid = road["id"]
        length = self.length[rid] / 2
        while length < 2400:
            key = rid, end
            if key in evidence:
                return (length, *evidence[key][inbound]) if evidence[key][inbound] else None
            if key not in self.next:
                break
            rid, other = self.next[key]
            if not allowed(self.roads[rid], other if inbound else 1 - other):
                break
            end = 1 - other
            length += self.length[rid]
        return None


def daily_priors(roads, daily):
    """A small, relative correction to class priors, never an hourly rate."""
    pool = [p for p in daily["priors"] if p["count_scope"] == "two_way"
            and p["units"] == "motor_vehicles_per_day" and p["aadt_year"] >= 2020]
    if not pool:
        return {}, []
    reference = median(p["aadt"] for p in pool)
    sources = []
    matches = {}
    for p in pool:
        line = MultiLineString([path for segment in p["segments"] for path in segment["paths_local_ft"]])
        point = line.interpolate(.5, normalized=True)
        name = street(p.get("network_name_hint", p["corridor"]))
        candidates = [(point.distance(LineString(r["xy"])), rid) for rid, r in roads.items()
                      if r["direction"] == "both" and street(r["name"]) == name]
        distance, rid = min(candidates, default=(float("inf"), None))
        if distance > 20 or rid in matches:
            raise ValueError(f"Recheck daily reach: {p['id']}")
        ratio = min(2, max(.25, p["aadt"] / reference))
        matches[rid] = len(sources), 1 + .25 * (ratio - 1)
        ids = ", ".join(str(s["object_id"]) for s in p["segments"])
        sources.append(dict(name=f"MassDOT · {p['corridor']} · {p['aadt_year']} AADT",
                            url=daily["sources"][p["source"]],
                            note=f"OID {ids}: {p['aadt']:,} motor vehicles/day, {p['basis']}, "
                                 "both ways. Weak relative prior only, not an hourly count."))
    return matches, sources


def peak(profile):
    return mean((profile["weekday-08"], profile["weekday-17"]))


def time_shapes(graph, sites):
    ratios = defaultdict(list)
    sensors = []
    for j in graph.junctions:
        site = sites.get(j["id"])
        if not site:
            continue
        if "documented-erratic-northbound" in site["flags"]:
            continue
        values = {k: p["entries"] for k, p in site["profiles"].items()}
        if not {"weekday-08", "weekday-17"} <= values.keys() or not peak(values):
            continue
        norm = {k: value / peak(values) for k, value in values.items()}
        if site["kind"] == "sensor":
            sensors.append((j["xy"], norm))
        for k, value in norm.items():
            if site["kind"] == "sensor":
                ratios[None, k].append(value)
            for name in site["name"].split(" & "):
                ratios[name, k].append(value)
    base = {k: median(ratios[None, k]) for k in PERIODS}

    @cache
    def shape(name, xy):
        nearby = [(1 - d / 2600, values) for point, values in sensors if (d := dist(point, xy)) < 2600]
        result = {}
        for k in PERIODS:
            group = ratios[name, k]
            total = 2 * base[k] + (len(group) * median(group) if group else 0)
            weight = 2 + len(group)
            for w, values in nearby:
                if k in values:
                    total += w * values[k]
                    weight += w
            result[k] = total / weight
        return result

    return shape


def fill(values, shape):
    support = mean(values[k] / shape[k] for k in values)
    return {k: values.get(k, support * shape[k]) for k in PERIODS}


def fit(graph, sites):
    shape = time_shapes(graph, sites)
    observations = {}
    classes = defaultdict(list)
    for jid, site in sites.items():
        for (rid, end), label in match_legs(site, graph.arms[jid]).items():
            road = graph.roads[rid]
            xy = road["xy"] if end == 0 else road["xy"][::-1]
            sides = []
            for field in ("exits", "approaches"):
                values = {k: p[field][label] for k, p in site["profiles"].items() if p[field].get(label) is not None}
                if site["kind"] == "sensor" and label not in site["quality"]["persistent" + field.title()]:
                    values = {}
                if not values:
                    sides.append(None)
                    continue
                series = fill(values, shape(road["name"], tuple(xy[0])))
                sides.append((series, jid))
                if field == "approaches" and allowed(road, 1-end) and peak(series) > 0:
                    classes[road["roadClass"]].append((peak(series), xy[0], bearing(xy)))
            observations[rid, end] = sides
    medians = {c: median(v[0] for v in group) for c, group in classes.items()}

    def prior(road, start):
        c = road["roadClass"]
        base = medians[c]
        xy = road["xy"] if start == 1 else road["xy"][::-1]
        mid = tuple(map(mean, zip(xy[0], xy[-1])))
        angle = bearing(xy)
        near = sorted((dist(mid, p), v) for v, p, a in classes[c]
                      if abs((angle - a + 180) % 360 - 180) <= 45 and dist(mid, p) < 6600)[:5]
        weights = [(1 - d / 6600, v) for d, v in near]
        amplitude = (4 * base + sum(w * v for w, v in weights)) / (4 + sum(w for w, _ in weights))
        if road["id"] in graph.daily:
            amplitude *= graph.daily[road["id"]][1]
        profile = shape(road["name"], mid)
        return [amplitude * profile[k] for k in PERIODS]

    return shape, prior, observations


def direction(graph, road, start, prior, evidence):
    if not allowed(road, start):
        return [0] * 12, set()
    ends = [graph.anchor(road, start, False, evidence), graph.anchor(road, 1-start, True, evidence)]
    anchors = [a for a in ends if a]
    baseline = prior(road, start)
    if not anchors:
        return baseline, set()
    weight = sum(1 / d for d, _, _ in anchors)
    closest = min(d for d, _, _ in anchors)
    local_weight = min(1, (2400 - closest) / 1750) if len(anchors) == 2 else max(0, 1 - closest / 1600)
    if not local_weight:
        return baseline, set()
    estimates = []
    for k, fallback in zip(PERIODS, baseline):
        value = sum(series[k] / d for d, series, _ in anchors) / weight
        estimates.append(value * local_weight + fallback * (1 - local_weight))
    return estimates, {jid for _, _, jid in anchors}


def build(graph, sites):
    sources = [CITY, MODEL, *(site["source"] for site in sites.values()), *graph.sources]
    direction_refs = {key: len(sources) + i for i, key in enumerate(DIRECTION_SOURCES)}
    sources.extend(DIRECTION_SOURCES.values())
    refs = {jid: i for i, jid in enumerate(sites, 2)}
    shape, prior, evidence = fit(graph, sites)
    roads = {}
    for road in graph.roads.values():
        src = {0, 1}
        if road["direction"] == "unknown":
            f = r = [None] * 12
            src = {0}
            basis = quality = "unknown"
        else:
            basis, quality = "estimate", "low"
            f, fsites = direction(graph, road, 0, prior, evidence)
            r, rsites = direction(graph, road, 1, prior, evidence)
            f, r = list(map(round, f)), list(map(round, r))
            src.update(refs[jid] for jid in fsites | rsites)
            if road["id"] in graph.daily:
                src.add(2 + len(sites) + graph.daily[road["id"]][0])
            if road["id"] in DIRECTION_FILLS:
                src.add(direction_refs[DIRECTION_FILLS[road["id"]][1]])
            if road["id"] in BROADWAY_DETOUR:
                src.add(direction_refs["detour"])
        roads[road["id"]] = dict(road, f=f, r=r, basis=[basis] * 12, confidence=[quality] * 12, src=sorted(src))
    junctions = []
    for j in graph.junctions:
        jid = j["id"]
        site = sites.get(jid)
        src = set()
        values, basis, confidence, n = [], [], [], []
        if site:
            src.add(refs[jid])
            observed = {k: p["entries"] for k, p in site["profiles"].items()}
            typical = fill(observed, shape(site["name"].split(" & ")[0], tuple(j["xy"])))
        for i, k in enumerate(PERIODS):
            if site and k in site["profiles"]:
                p = site["profiles"][k]
                n.append(p.get("nUsed", p["n"]))
                values.append(round(p["entries"]))
                basis.append(site["kind"])
                weak = site["flags"] or n[-1] < 3 or p.get("quality", {}).get("flags")
                confidence.append("low" if weak else "medium")
                continue
            n.append(0)
            if site:
                src.add(1)
                total = round(typical[k])
            else:
                incoming = []
                for road, end in graph.arms[jid]:
                    link = roads[road["id"]]
                    src.update(link["src"])
                    incoming.append(link["f" if end else "r"][i])
                total = sum(incoming) if incoming and None not in incoming else None
            values.append(total)
            basis.append("estimate" if total is not None else "unknown")
            confidence.append("low" if total is not None else "unknown")
        lead = refs[jid] if site else 1 if values[0] is not None else 0
        ordered = [lead] + sorted(src - {lead})
        junctions.append(dict(j, v=values, basis=basis, confidence=confidence, n=n, src=ordered))
    return dict(version=1, roads=list(roads.values()), junctions=junctions, sources=sources)


def holdouts(graph, sites):
    rows = defaultdict(list)
    for jid, site in sites.items():
        training = {i: s for i, s in sites.items() if i != jid}
        model = build(graph, training)
        prediction = next(j["v"] for j in model["junctions"] if j["id"] == jid)
        for i, key in enumerate(PERIODS):
            if key in site["profiles"]:
                actual = site["profiles"][key]["entries"]
                rows[site["kind"]].append((site["name"], key, actual, prediction[i]))

    def summary(label, group):
        scored = [(observed, estimate) for _, _, observed, estimate in group if estimate is not None]
        if not scored:
            print(f"{label}: no supported totals")
            return
        volume = sum(t for t, _ in scored)
        error = sum(abs(y-t) for t, y in scored)
        bias = sum(y-t for t, y in scored)
        print(f"{label}: {len(scored)}/{len(group)}, MAE {error/len(scored):.1f}/h, "
              f"WAPE {error/volume:.1%}, bias {bias/volume:+.1%}")

    for kind, group in rows.items():
        summary(kind, group)
        for key in PERIODS:
            period = [row for row in group if row[1] == key]
            if period:
                summary(f"  {key}", period)
        for name in sorted({r[0] for r in group}):
            summary(f"  {name}", [row for row in group if row[0] == name])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path, default=ROOT / "traffic/inputs")
    parser.add_argument("--studies", type=Path, default=ROOT / "walk/studies")
    parser.add_argument("--out", type=Path, default=OUTPUT)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--holdouts", action="store_true", help="Hide all observations at each site in turn")
    args = parser.parse_args()
    network = build_network()
    observations = json.loads((args.inputs / "observations.json").read_text())
    daily = json.loads((args.inputs / "traffic-priors.json").read_text())
    sites = readings(network, observations, args.studies)
    graph = Network(network, daily)
    if args.holdouts:
        holdouts(graph, sites)
    data = build(graph, sites)
    script = "globalThis.OC_TRAFFIC = " + json.dumps(data, separators=(",", ":"), allow_nan=False) + ";\n"
    if args.check:
        if args.out.read_text() != script:
            raise SystemExit(f"Stale {args.out}")
    else:
        args.out.parent.mkdir(exist_ok=True, parents=True)
        args.out.write_text(script)


if __name__ == "__main__":
    main()
