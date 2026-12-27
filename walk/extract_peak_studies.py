#!/usr/bin/env python3
"""Read split-peak PDI turning counts for three Cambridge sites. Python 3.9+ and Poppler pdftotext.

Keeps the quarter hours printed in each count table. Reported totals that cover more time than
the printed rows are listed under discrepancies and never spread over intervals.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

from extract_counts import CLASSES, CROSS, LEGS, add, check, clock, totals

FILES = "https://www.cambridgema.gov/-/media/Files/Traffic/"
PROJECTS = "https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/"
SOURCES = {
    "228967": dict(
        url=FILES + "2023/hampshirest/Counts/hampshirestreetcountsnovember2023.pdf",
        project=PROJECTS + "hampshirestreetsafetyimprovementproject",
        sha256="b9d853ea79d6ec9eb3971bbabeade2d472f99517b7329ef92baa2218a72faf4d",
        client="Toole Design", date="2022-11-10", printed="Thursday, November 10, 2022",
        windows=((420, 570), (960, 1170))),
    "240365": dict(
        url=FILES + "2025projects/quincykirkland/Data/240365cambridgetmc.pdf",
        project=PROJECTS + "quincykirklandsafetyimprovementproject",
        sha256="3798e2bcb56e39e34a3f5477b4f9711a2b6ed856c230874958633f9c6cfe7fb6",
        client="Kittelson", date="2024-12-12", printed="Thursday, December 12, 2024",
        windows=((420, 540), (960, 1080))),
}
STUDIES = {
    "broadway-hampshire": dict(job="228967", site="C", first=34, legs=dict(
        N="Hampshire Street", E="Broadway", S="Technology Square", W="Broadway")),
    "broadway-portland": dict(job="228967", site="D", first=50, legs=dict(
        N="Portland Street", E="Broadway", S="Portland Street", W="Broadway")),
    "kirkland-quincy": dict(job="240365", site="A", first=2, legs=dict(
        E="Kirkland Street", S="Quincy Street", W="Kirkland Street")),
}
MOVES = ("Right", "Thru", "Left", "U-Turn")
ROW = re.compile(r"(\d+:\d\d [AP]M)((?: \d+)+)$")


def twelve(minutes):
    return f"{(minutes // 60 - 1) % 12 + 1}:{minutes % 60:02} {'AM' if minutes < 720 else 'PM'}"


def exit_leg(leg, move):
    return LEGS[(LEGS.index(leg) - 1 - move) % 4]


def slots(study, leg, key):
    """Printed columns as positions in the six-value movement array."""
    turns = [m for m in range(4) if exit_leg(leg, m) in study["legs"]]
    return turns + ([4, 5] if key in ("bikes", "peds") else [])


def pages_for(study, period):
    return {k: study["first"] + 8 * period + i for i, k in enumerate(CLASSES)}


def grid(text, study, key, period, pageno):
    """Check one page's headings, columns and time labels. Return its cells as text."""
    source, legs = SOURCES[study["job"]], study["legs"]
    first, last = source["windows"][period]
    label = f"PDF page {pageno} ({key})"
    lines = [" ".join(x.replace("\u2010", "-").split()) for x in text.splitlines()]
    split = [i for i, x in enumerate(lines) if x.startswith("Peak Hour Analysis")]
    check(len(split) == 1, label + " peak block")
    main, peak = lines[:split[0]], lines[split[0]:]
    names = [legs[k] for k in LEGS if k in legs]
    header = []
    for k in legs:
        header += [(*MOVES, *("CW-" + d + "B" for d in CROSS[k]))[i] for i in slots(study, k, key)]
        header.append("Total")
    columns = [" ".join(names), " ".join("from " + dict(N="North", E="East", S="South", W="West")[k]
                                          for k in legs), " ".join(header + ["Total"])]
    pairs = [" ".join(f"{k}: {legs[k]}" for k in pair if k in legs) for pair in ("NS", "EW")]
    for heading in (f"PDI File #: {study['job']} {study['site']}", f"Location: {pairs[0]}",
                    f"Location: {pairs[1]}", f"Count Date: {source['printed']}",
                    f"Start Time: {twelve(first)}", f"End Time: {twelve(last)}"):
        check(any(x == heading or x.startswith(heading + " ") for x in main), f"{label}: {heading}")
    check("Class: " + CLASSES[key] in main, label + " class")
    check(all(x in main for x in columns) and all(x in peak for x in columns[1:]), label + " columns")
    span = [twelve(m).zfill(8) for m in (first, last)]
    check(peak[0] == f"Peak Hour Analysis from {span[0]} to {span[1]} begins at:", label + " peak window")
    begins = [x[:-len(columns[0]) - 1] for x in peak if x.endswith(" " + columns[0])]
    check(len(begins) == 1, label + " peak start")
    block = range(first, last + (first - last) % 60, 15)
    start = next((m for m in block if twelve(m) == begins[0]), None)
    check(start is not None and start + 60 <= block.stop, label + " peak start")

    def cells(values):
        values = values.split()
        check(len(values) == len(header) + 1, label + " row length")
        return values

    def rows(part, times, name):
        found = [ROW.match(x) for x in part if re.match(r"\d+:\d\d [AP]M \d", x)]
        check(all(found) and [x[1] for x in found] == [twelve(m) for m in times],
              f"{label} {name} time labels")
        return {m: cells(x[2]) for m, x in zip(times, found)}

    def named(part, prefix):
        return [cells(x[len(prefix):]) for x in part if re.match(prefix + r"\d", x)]

    out = dict(rows=rows(main, range(first, last, 15), "count"), hours=named(main, "Total "),
               grand=named(main, "Grand Total "), peak=rows(peak, range(start, start + 60, 15), "peak"),
               volume=named(peak, "Total Volume "),
               exits=[x.split()[3:] for x in main if x.startswith("Exiting Leg Total ")])
    check(len(out["hours"]) == len(block) // 4 and len(out["grand"]) == len(out["volume"]) == 1
          and out["exits"] and len(out["exits"][0]) == len(legs) + 1, label + " total rows")
    return out


def widen(cells, study, key, label):
    """Validate one printed row's sums and place its cells in NESW × six movements."""
    values, out, at, approaches = list(map(int, cells)), [0] * 24, 0, 0
    for leg in study["legs"]:
        places = slots(study, leg, key)
        part, total = values[at:at + len(places)], values[at + len(places)]
        check(sum(part) == total, label + " approach total")
        for place, value in zip(places, part):
            out[LEGS.index(leg) * 6 + place] = value
        at, approaches = at + len(places) + 1, approaches + total
    check(approaches == values[-1], label + " intersection total")
    return out


def table(text, study, key, period, pageno):
    """Validate one count table. Excess is what its totals hold beyond the printed rows."""
    label = f"PDF page {pageno} ({key})"
    raw = grid(text, study, key, period, pageno)
    wide = lambda cells: widen(cells, study, key, label)
    rows = {m: wide(x) for m, x in raw["rows"].items()}
    peak = {m: wide(x) for m, x in raw["peak"].items()}
    hours, grand = [wide(x) for x in raw["hours"]], wide(raw["grand"][0])
    values = list(rows.values())
    printed = [add(values[i:i + 4]) for i in range(0, len(values), 4)]
    whole = len(values) // 4
    check(hours[:whole] == printed[:whole], label + " complete hours")
    check(add(hours) == grand, label + " grand total")
    excess = [a - b for a, b in zip(grand, add(values))]
    check(min(excess) >= 0, label + " partial hour below its printed rows")
    departed = [0] * 4
    for i in range(24):
        leg, move = LEGS[i // 6], i % 6
        departed[LEGS.index(leg if move > 3 else exit_leg(leg, move))] += grand[i]
    check(list(map(int, raw["exits"][0])) ==
          [departed[LEGS.index(k)] for k in study["legs"]] + [sum(departed)], label + " outbound totals")
    check(all(peak[m] == rows[m] for m in peak if m in rows), label + " peak rows")
    check(wide(raw["volume"][0]) == add(peak.values()), label + " peak total")
    check(sum(add(peak.values())) >= max(sum(add(values[i:i + 4])) for i in range(len(values) - 3)),
          label + " published peak hour")
    beyond = {m: x for m, x in peak.items() if m not in rows}
    if beyond:
        left = [a - b for a, b in zip(excess, add(beyond.values()))]
        complete = len(beyond) == 4 * len(hours) - len(rows)
        check(min(left) >= 0 and not (complete and any(left)), label + " rows after the printed window")
    if key == "peds":
        check(not any(v for i, v in enumerate(grand) if i % 6 < 4), label + " roadway pedestrians")
    return dict(rows=rows, grand=grand, excess=excess, beyond=beyond)


def split_classes(values, label):
    check(values["motor"] == add([values["cars"], values["heavy"]]), label + " motor split")
    check(values["heavy"] == add([values[k] for k in ("buses", "single", "articulated")]),
          label + " heavy split")


def read_period(pages, study, period):
    """Return printed intervals, page locators and any totals that exceed them."""
    numbers = pages_for(study, period)
    first, last = SOURCES[study["job"]]["windows"][period]
    tables = {k: table(pages[p - 1], study, k, period, p) for k, p in numbers.items()}
    intervals = []
    for m in range(first, last, 15):
        split_classes({k: t["rows"][m] for k, t in tables.items()}, clock(m))
        legs = {leg: {k: t["rows"][m][i * 6:i * 6 + 6] for k, t in tables.items()}
                for i, leg in enumerate(LEGS)}
        intervals.append(dict(start=clock(m), legs=legs, totals=totals(legs)))
    split_classes({k: t["excess"] for k, t in tables.items()}, "excess")
    excess = {k: sum(t["excess"]) for k, t in tables.items()}
    if not any(excess.values()):
        return intervals, numbers, None
    end = last + (first - last) % 60
    shown = {k: [clock(m) for m in t["beyond"]] for k, t in tables.items() if t["beyond"]}
    return intervals, numbers, dict(
        kind="reported totals exceed printed intervals", start=clock(first), printedEnd=clock(last),
        impliedEnd=clock(end), confirmedByPeakRows=any(len(v) == (end - last) // 15 for v in shown.values()),
        reported={k: sum(t["grand"]) for k, t in tables.items()}, excess=excess, peakRowsBeyond=shown)


def extract(pages, slug, start=None, minutes=60):
    """All printed intervals, or one window inside a single period when start is given."""
    study = STUDIES[slug]
    source, legs = SOURCES[study["job"]], study["legs"]
    periods, intervals, discrepancies = [], [], []
    for period, (first, last) in enumerate(source["windows"]):
        begin, end = (first, last) if start is None else (start, start + minutes)
        if start is not None and not first <= start < last:
            continue
        check(begin % 15 == end % 15 == 0 and begin < end <= last, "Window must stay inside printed intervals")
        rows, numbers, issue = read_period(pages, study, period)
        rows = rows[(begin - first) // 15:(end - first) // 15]
        sums = {k: sum(r["totals"][k] for r in rows) for k in rows[0]["totals"]}
        periods.append(dict(start=clock(begin), end=clock(end), pdfPages=numbers, totals=sums))
        intervals += rows
        discrepancies += [issue] if issue else []
    check(periods, "Window must stay inside printed intervals")
    absent = {k: [i for i in range(6) if i not in slots(study, k, "bikes")] if k in legs else list(range(6))
              for k in LEGS}
    return dict(date=source["date"], timezone="America/New_York", intervalMinutes=15,
                scope="full" if start is None else "sample",
                source=dict(url=source["url"], project=source["project"], sha256=source["sha256"],
                            checked="2026-12-25", attribution="Precision Data Industries, LLC for "
                            f"{source['client']}, job {study['job']} {study['site']}. City of Cambridge, MA."),
                approaches=legs, absentMovements={k: v for k, v in absent.items() if v},
                movements=["right", "through", "left", "u", "cross1", "cross2"], crossDirections=CROSS,
                periods=periods, intervals=intervals, discrepancies=discrepancies)


def layout(pages, slug):
    """Check every page's structure without converting or returning any count."""
    study, beyond = STUDIES[slug], []
    for period, (first, last) in enumerate(SOURCES[study["job"]]["windows"]):
        for key, p in pages_for(study, period).items():
            late = [clock(m) for m in grid(pages[p - 1], study, key, period, p)["peak"] if m >= last]
            beyond += [f"p{p} {key} peak table prints {', '.join(late)}"] if late else []
    return beyond


def read_pdf(pdf, slug):
    check(sha256(pdf.read_bytes()).hexdigest() == SOURCES[STUDIES[slug]["job"]]["sha256"],
          "Report checksum differs from the reviewed file")
    return subprocess.run(["pdftotext", "-layout", str(pdf), "-"],
                          capture_output=True, check=True).stdout.decode().split("\f")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("study", choices=STUDIES)
    parser.add_argument("pdf", type=Path, help="Saved City report")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--layout", action="store_true", help="Check page structure only, no counts")
    mode.add_argument("--start", help="Sample window start, local HH:MM")
    mode.add_argument("--full", action="store_true", help="All printed intervals, after the sample is approved")
    parser.add_argument("--minutes", type=int, default=60)
    parser.add_argument("-o", "--out", type=Path)
    args = parser.parse_args()
    pages = read_pdf(args.pdf, args.study)
    if args.layout:
        print(args.study, "16 pages match the expected layout", *layout(pages, args.study), sep="\n")
        return
    start = None
    if args.start:
        check(re.fullmatch(r"[0-2]\d:[0-5]\d", args.start), "Use HH:MM")
        start = int(args.start[:2]) * 60 + int(args.start[3:])
    study = extract(pages, args.study, start, args.minutes)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(study, separators=(",", ":")) + "\n")
    print(json.dumps(dict(periods=study["periods"], discrepancies=study["discrepancies"]), indent=1))


if __name__ == "__main__":
    main()
