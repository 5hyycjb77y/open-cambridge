#!/usr/bin/env python3
"""Extract weekday 07:00–19:00 turning counts from three pinned City PDI reports."""

import argparse
from dataclasses import dataclass
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

from extract_counts import CLASSES, CROSS, LEGS, add, check, clock, totals

CITY = "https://www.cambridgema.gov/-/media/"
CHECKED = "2026-12-25"
STARTS = tuple(clock(m) for m in range(7 * 60, 19 * 60, 15))
PDI_TIMES = tuple(f"{int(t[:2]) % 12 or 12}:{t[3:]} {'AM' if t < '12:00' else 'PM'}"
                  for t in STARTS)
MOVEMENTS = ["right", "through", "left", "u", "cross1", "cross2"]
PDI_TURNS = ("Right", "Thru", "Left", "U-Turn")
DIRECTIONS = dict(zip(LEGS, ("North", "East", "South", "West")))
ROW = re.compile(r"^(\d{1,2}:\d{2} [AP]M) (.*)$")


@dataclass(frozen=True)
class Report:
    url: str
    digest: str
    job: str
    client: str
    offsets: tuple[int, ...]
    span: int

    @property
    def filename(self):
        return self.url.rsplit("/", 1)[-1]


WIDE_OFFSETS = (0, 3, 5, 8, 10, 12, 14, 16)
REPORTS = {
    "B": Report(CITY + "Files/Traffic/2025projects/Broadway/240156cambridgeatrsandtmcs.pdf",
                "a04f75cec7ab63e927f143698d9f729b0ae25e7c03dd8f391fe8e9e97ec26a43",
                "240156", "Kittelson", WIDE_OFFSETS, 18),
    "CA": Report(CITY + "Images/departmentoftransportation/2024projects/cambridgest/249928cambridgetmcs.pdf",
                 "67281d9098a48e339203ade17824cc5491a433b6884f32ae3d12c09627955a88",
                 "249928", "Toole", tuple(range(0, 24, 3)), 24),
    "CM": Report(CITY + "images/departmentoftransportation/2024projects/cambridgest/249987cambridgeatrstmcs.pdf",
                 "a6e82a48aa5c881351e844401fb2e6224140138d299dfdf43be51b82c2e54b05",
                 "249987", "Toole", WIDE_OFFSETS, 18),
}


@dataclass(frozen=True)
class Site:
    report: str
    letter: str
    first_page: int
    date: str
    streets: tuple[str | None, ...]

    @property
    def approaches(self):
        return {leg: name for leg, name in zip(LEGS, self.streets) if name is not None}


def approaches(main, north, south):
    return north, main, south, main


def broadway(letter, page, north, south):
    return Site("B", letter, page, "2024-09-10", approaches("Broadway", north, south))


CAMBRIDGE = "Cambridge Street"
SITES = {
    "broadway-trowbridge": broadway("A", 53, None, "Trowbridge Street"),
    "broadway-ellery": broadway("B", 71, "Ellery Street", "Ellery Street"),
    "broadway-fayette": broadway("C", 89, "Fayette Street", "Lee Street"),
    "broadway-inman": broadway("D", 107, "Inman Street", "Inman Street"),
    "broadway-prospect": broadway("E", 125, "Prospect Street", "Prospect Street"),
    "broadway-columbia": broadway("F", 143, "Columbia Street", "Columbia Street"),
    "broadway-windsor": broadway("G", 161, "Windsor Street", "Windsor Street"),
    "cambridge-prospect": Site("CA", "A", 2, "2024-04-09",
                               approaches(CAMBRIDGE, "Prospect Street", "Prospect Street")),
    "cambridge-warren": Site("CA", "B", 26, "2024-04-10",
                             approaches(CAMBRIDGE, "Warren Street", "Cardinal Medeiros Avenue")),
    "cambridge-lambert": Site("CA", "C", 50, "2024-04-09",
                              approaches(CAMBRIDGE, "Lambert Street", "Fulkerson Street")),
    "cambridge-webster": Site("CM", "A", 26, "2024-05-14",
                              approaches(CAMBRIDGE, "Webster Avenue", "Columbia Street")),
    "cambridge-windsor": Site("CM", "B", 44, "2024-05-14",
                              approaches(CAMBRIDGE, "Windsor Street", "Windsor Street")),
}


def columns(site, key):
    wide = key in ("bikes", "peds")
    reported = site.approaches
    heading, indices = [], {}
    for leg in reported:
        turns = [
            (i, title) for i, title in enumerate(PDI_TURNS)
            if i == 3 or LEGS[(LEGS.index(leg) - i - 1) % 4] in reported
        ]
        if wide:
            turns.extend((i, "CW-" + d + "B") for i, d in enumerate(CROSS[leg], 4))
        heading.extend([*(v for _, v in turns), "Total"])
        indices[leg] = [i for i, _ in turns]
    return " ".join(heading + ["Total"]), indices


def table_lines(page, site, key, heading, label):
    report = REPORTS[site.report]
    observed = date.fromisoformat(site.date)
    date_label = f"Count Date: {observed:%A, %B} {observed.day}, {observed.year}"
    lines = [" ".join(x.split()) for x in page.splitlines()]
    first_data = next((i for i, x in enumerate(lines) if ROW.match(x) or x.startswith("Total ")), len(lines))
    header = lines[:first_data]
    for expected in (f"PDI File #: {report.job} {site.letter}", f"Class: {CLASSES[key]}",
                     "Start Time: 7:00 AM", "End Time: 7:00 PM"):
        check(expected in header, f"{label}: expected {expected}")
    check(any(x == date_label or x.startswith(date_label + " ") for x in header),
          f"{label}: expected {date_label}")
    names = site.approaches
    if site.report == "CA" and site.letter == "C":
        names["E"] = "Cambridge Stret"
    for pair in ("NS", "EW"):
        expected = "Location: " + " ".join(f"{leg}: {names[leg]}" for leg in pair if leg in names)
        check(expected in header, f"{label}: expected {expected}")
    street_heading = " ".join(names.values())
    direction_heading = " ".join(f"from {DIRECTIONS[leg]}" for leg in names)
    check(any(header[i:i + 3] == [street_heading, direction_heading, heading]
              for i in range(len(header))), f"{label}: movement columns")
    return lines[first_data:]


def table(pages, site, key, first_page):
    heading, indices = columns(site, key)
    rows, decoded, grand, hours = [], [], None, 0
    for n, page in enumerate(pages, first_page):
        label = f"PDF page {n} ({key})"
        for line in table_lines(page, site, key, heading, label):
            if line.startswith("Grand Total "):
                check(n == first_page + 1 and len(rows) == len(STARTS) and hours == 12,
                      f"{label}: early Grand Total")
                grand = numbers(line.removeprefix("Grand Total "), label)
                break
            if line.startswith("Total "):
                check(len(rows) == (hours + 1) * 4, f"{label}: hourly boundary")
                check(numbers(line.removeprefix("Total "), label) == add(rows[-4:]),
                      f"{label}: hourly totals")
                hours += 1
            if match := ROW.match(line):
                time_label, values = match.groups()
                i = len(rows)
                check(i < len(STARTS) and time_label == PDI_TIMES[i] and hours == i // 4,
                      f"{label}: missing, duplicate or out-of-order interval near {time_label}")
                row = numbers(values, f"{label} {time_label}")
                rows.append(row)
                decoded.append(movements(row, indices, f"{label} {time_label}"))
    check(grand is not None and grand == add(rows), f"PDF page {first_page + 1} ({key}): day totals")
    return decoded


def numbers(text, label):
    cells = text.split()
    check(all(re.fullmatch(r"[0-9]+", cell) for cell in cells), f"{label}: non-integer or negative count")
    return list(map(int, cells))


def movements(row, indices, label):
    check(len(row) == sum(len(v) + 1 for v in indices.values()) + 1, f"{label}: row width")
    legs = {leg: [0] * len(MOVEMENTS) for leg in LEGS}
    j, total = 0, 0
    for leg, positions in indices.items():
        end = j + len(positions)
        check(sum(row[j:end]) == row[end], f"{label}: {leg} approach total")
        for i, value in zip(positions, row[j:end]):
            legs[leg][i] = value
        total += row[end]
        j = end + 1
    check(row[-1] == total, f"{label}: intersection total")
    return legs


def check_classes(legs, start):
    for leg, v in legs.items():
        label = f"{start} {leg}"
        check(v["motor"] == add([v["cars"], v["heavy"]]), f"{label}: motor class split by movement")
        check(v["heavy"] == add([v["buses"], v["single"], v["articulated"]]),
              f"{label}: heavy class split by movement")
        check(not any(v["peds"][:4]), f"{label}: roadway pedestrian movement not representable")


def extract(slug, pdf):
    site = SITES[slug]
    report = REPORTS[site.report]
    check(sha256(pdf.read_bytes()).hexdigest() == report.digest, f"{pdf}: unexpected report checksum")
    end = site.first_page + report.span - 1
    text = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", "-f", str(site.first_page),
                           "-l", str(end), str(pdf), "-"], capture_output=True, check=True).stdout.decode("utf-8")
    pages = text.removesuffix("\f").split("\f")
    check(len(pages) == report.span, f"{slug}: expected PDF pages {site.first_page}–{end}")
    tables = {k: table(pages[i:i + 2], site, k, site.first_page + i)
              for k, i in zip(CLASSES, report.offsets)}
    intervals = []
    for i, start in enumerate(STARTS):
        legs = {leg: {k: by_leg[i][leg] for k, by_leg in tables.items()} for leg in LEGS}
        check_classes(legs, start)
        intervals.append(dict(start=start, legs=legs, totals=totals(legs)))
    pdf_pages = dict(zip(CLASSES, (site.first_page + i for i in report.offsets)))
    sums = {k: sum(x["totals"][k] for x in intervals) for k in intervals[0]["totals"]}
    source = dict(url=report.url, sha256=report.digest, checked=CHECKED,
                  attribution=f"Precision Data Industries, LLC for {report.client}, job "
                              f"{report.job} {site.letter}. City of Cambridge, MA.")
    _, reported = columns(site, "bikes")
    coverage = {leg: [MOVEMENTS[i] for i in reported.get(leg, ())] for leg in LEGS}
    return dict(date=site.date, timezone="America/New_York", intervalMinutes=15,
                source=source, approaches=site.approaches, movements=MOVEMENTS, crossDirections=CROSS,
                reportedMovements=coverage,
                periods=[dict(start="07:00", end="19:00", pdfPages=pdf_pages,
                              pdfEndPages={k: n + 1 for k, n in pdf_pages.items()}, totals=sums)],
                intervals=intervals)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf-dir", type=Path, required=True, help="Directory of saved City PDFs")
    parser.add_argument("--out-dir", type=Path, default=Path(__file__).with_name("studies"))
    choice = parser.add_mutually_exclusive_group(required=True)
    choice.add_argument("--site", choices=SITES, action="append", help="Site slug (repeatable)")
    choice.add_argument("--all", action="store_true", help="Extract all 12 sites after human clearance")
    args = parser.parse_args()
    slugs = list(SITES) if args.all else list(dict.fromkeys(args.site))
    studies = {}
    for slug in slugs:
        try:
            studies[slug] = extract(slug, args.pdf_dir / REPORTS[SITES[slug].report].filename)
        except (OSError, ValueError) as e:
            parser.exit(1, f"{slug}: {e}\n")
        except subprocess.CalledProcessError as e:
            parser.exit(1, f"{slug}: pdftotext exited {e.returncode}: "
                           f"{e.stderr.decode('utf-8', errors='replace').strip()}\n")
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for slug, study in studies.items():
        path = args.out_dir / f"{slug}.json"
        path.write_text(json.dumps(study, separators=(",", ":")) + "\n", encoding="utf-8")
        print(f"{path}: {len(study['intervals'])} measured intervals on {study['date']}")


if __name__ == "__main__":
    main()
