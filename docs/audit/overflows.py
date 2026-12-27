"""Reconcile the City's 2025 daily tables with annual volumes. No live requests.

With --report FILE, re-extract the signed City PDF via Poppler. With no arguments
validate the shipped rows, sums and graphic using the Python standard library.
"""
from argparse import ArgumentParser
from collections import Counter
import csv
from datetime import date, timedelta, datetime
from decimal import Decimal
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
DIGEST = "908b75721ad7bde3a39e64c4bb2a56d19edcba306dbad419c2288a58aa525132"
START = date(2025, 1, 1)
SITES = ("CAM001", "CAM002", "CAM401A", "CAM401B", "CAM005", "CAM007", "CAM017")
# City Table 8, first two numeric columns only. Other columns are simulations and targets.
ACTIVATIONS = (0, 0, 17, 2, 6, 0, 0)
VOLUMES = tuple(map(Decimal, ("0", "0", "10.15", "0.04", "0.53", "0", "0")))
CSV = HERE / "overflows-2025.csv"
CHART = HERE / "overflows.svg"


def extract(report):
    if sha256(report.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Different edition. Review report, tables and pagination first.")
    pages = subprocess.check_output(["pdftotext", "-layout", "-f", "48", "-l", "59", str(report), "-"],
                                    encoding="utf-8").split("\f")
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["date", "pdf_page", *[s+"_million_gallons" for s in SITES]])
    for month in range(1, 13):
        page = pages[month-1]
        if " ".join(SITES) not in " ".join(page.split()):
            raise ValueError(f"Review the columns on page {47+month}")
        for line in page.splitlines():
            if not re.match(r"^\s*\d+/\d+/2025\s", line):
                continue
            cells = line.split()
            day = datetime.strptime(cells[0], "%m/%d/%Y").date()
            if len(cells) != 16 or day.month != month:
                raise ValueError(f"Review daily table at {day}")
            # Skip rainfall, then read alternating volume and duration fields.
            writer.writerow([day, month+47, *cells[2::2]])
    return out.getvalue()


def check(content):
    records = list(csv.reader(StringIO(content)))
    if records[0] != ["date", "pdf_page", *[s+"_million_gallons" for s in SITES]] or len(records) != 366:
        raise ValueError("Review headers or missing dates")
    totals = [Decimal(0)]*7
    active = [0]*7
    monthly = Counter()
    dates = []
    reporting_sites = Counter()
    for i, (iso, page, *amounts) in enumerate(records[1:]):
        d = START+timedelta(days=i)
        if iso != str(d) or int(page) != d.month+47 or len(amounts) != 7:
            raise ValueError("Missing, misaligned or duplicate date at "+iso)
        values = list(map(Decimal, amounts))
        if not all(v.is_finite() and v >= 0 for v in values):
            raise ValueError("Invalid volume at "+iso)
        reporting_sites[sum(v > 0 for v in values)] += 1
        if values[3]:
            dates.append(iso)
        for j, value in enumerate(values):
            totals[j] += value
            active[j] += int(value > 0)
            monthly[d.month, 0 if j < 4 else 1] += value
    if tuple(totals) != VOLUMES or dates != ["2025-09-06", "2025-10-08"]:
        raise ValueError("Daily observations and report summary differ")
    # Positive day counts happen to match here. They are not a definition of activations.
    if reporting_sites != {0: 348, 1: 11, 2: 4, 3: 2}:
        raise ValueError("Review the 17 distinct discharge dates and their site counts")
    if tuple(active) != ACTIVATIONS:
        raise ValueError("Review positive days against Table 8. Check multi-day and same-day events.")
    print("365 reported days, 7 sites, daily volumes match Table 8 by site", *totals)
    return monthly


def chart(monthly):
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 424">',
             '<title>Cambridge 2025 combined sewer overflow volumes by month</title>',
             '<rect width="640" height="424" fill="#102c38"/>',
             '<g fill="#faf9f3" font-family="sans-serif" font-size="22">',
             '<text x="24" y="40" font-size="27" font-weight="bold">Reported volume · million gallons</text>',
             '<text x="24" y="81" fill="#43e7c3">■ Alewife Brook 10.19</text>',
             '<text x="326" y="81" fill="#ffcf6a">■ Charles River 0.53</text>']
    for level in (0, 1, 2, 3):
        y = 351 - 75*level
        lines.append(f'<text x="20" y="{y+7}">{level}</text>'
                     f'<path d="M46 {y}h566" stroke="#678795"/>')
    for m, name in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),1):
        x = 54+47*(m-1)
        lines.append(f'<text x="{x+15}" y="390" font-size="19" text-anchor="middle">{name}</text>')
        y = Decimal(351)
        for region, color, water in ((0,"#43e7c3","Alewife Brook"), (1,"#ffcf6a","Charles River")):
            value = monthly[m, region]
            height = value*75
            y -= height
            lines.append(f'<rect x="{x}" y="{y}" width="30" height="{height}" fill="{color}">'
                         f'<title>{name} · {water} · {value:.2f} million gallons</title></rect>')
    lines.append('</g></svg>')
    return "\n".join(lines)+"\n"


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("--report", type=Path)
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    content = extract(args.report.resolve()) if args.report else CSV.read_text()
    svg = chart(check(content))
    if args.write:
        CSV.write_text(content)
        CHART.write_text(svg)
    elif content != CSV.read_text() or svg != CHART.read_text():
        raise ValueError("Recheck the 2025 daily table and graphic")


if __name__ == "__main__":
    main()
