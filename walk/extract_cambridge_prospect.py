"""Extract only site A's published motor AM peak from the City Cambridge Street report."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess

from extract_counts import CLASSES, CROSS, LEGS, add, check, totals

URL = ("https://www.cambridgema.gov/-/media/Images/departmentoftransportation/"
       "2024projects/cambridgest/249928cambridgetmcs.pdf")
DIGEST = "67281d9098a48e339203ade17824cc5491a433b6884f32ae3d12c09627955a88"
PAGES = dict(motor=2, cars=5, heavy=8, buses=11, single=14, articulated=17, bikes=20, peds=23)
STARTS = ("08:15", "08:30", "08:45", "09:00")


def table(page, key):
    lines = [" ".join(line.split()) for line in page.splitlines()]
    label = f"{key} table"
    for heading in ("PDI File #: 249928 A", "Location: N: Prospect Street S: Prospect Street",
                    "Location: E: Cambridge Street W: Cambridge Street",
                    "Count Date: Tuesday, April 9, 2024", "Class: " + CLASSES[key],
                    "Prospect Street Cambridge Street Prospect Street Cambridge Street",
                    "from North from East from South from West"):
        check(any(line.startswith(heading) for line in lines), f"{label}: {heading}")
    wide = key in ("bikes", "peds")
    width = 7 if wide else 5
    header = " ".join("Right Thru Left U-Turn " + (
        " ".join("CW-" + d + "B" for d in CROSS[k]) + " " if wide else "") + "Total"
        for k in LEGS) + " Total"
    check(header in lines, f"{label}: movement columns")
    rows = []
    for start in STARTS:
        prefix = start.lstrip("0") + " AM "
        matches = [line for line in lines if line.startswith(prefix)]
        check(len(matches) == 1, f"{label}: {start}")
        row = list(map(int, matches[0].split()[2:]))
        check(len(row) == 4 * width + 1 and min(row) >= 0, f"{label}: {start} shape")
        for i in range(0, 4 * width, width):
            check(sum(row[i:i+width-1]) == row[i+width-1], f"{label}: {start} approach")
        check(sum(row[width-1:-1:width]) == row[-1], f"{label}: {start} intersection")
        rows.append(row)
    return rows


def extract(pdf):
    check(sha256(pdf.read_bytes()).hexdigest() == DIGEST, "Expected April 2024 report checksum")
    text = subprocess.run(["pdftotext", "-layout", "-l", "23", str(pdf), "-"],
                          capture_output=True, check=True).stdout.decode()
    pages = text.split("\f")
    tables = {k: table(pages[p-1], k) for k, p in PAGES.items()}
    peak = " ".join(pages[2].split()).split("AM Peak Hour Analysis", 1)[1].split("MidDay", 1)[0]
    check("begins at: 8:15 AM" in peak, "Published AM peak")
    for start, values in zip(STARTS, tables["motor"]):
        check(start.lstrip("0") + " AM " + " ".join(map(str, values)) in peak, f"Peak {start}")
    check("Total Volume " + " ".join(map(str, add(tables["motor"]))) in peak, "Peak total")
    intervals = []
    for i, start in enumerate(STARTS):
        legs = {}
        for j, leg in enumerate(LEGS):
            v = legs[leg] = {}
            for key, rows in tables.items():
                width = (len(rows[i]) - 1) // 4
                v[key] = rows[i][j*width:(j+1)*width-1] + ([0, 0] if width == 5 else [])
            check(v["motor"] == add([v["cars"], v["heavy"]]), f"{start} {leg} motor")
            check(v["heavy"] == add([v["buses"], v["single"], v["articulated"]]),
                  f"{start} {leg} heavy")
            check(not any(v["peds"][:4]), f"{start} {leg} roadway pedestrians")
        intervals.append(dict(start=start, legs=legs, totals=totals(legs)))
    sums = {k: sum(r["totals"][k] for r in intervals) for k in intervals[0]["totals"]}
    check([sums[k] for k in ("motor", "cars", "heavy")] == [1282, 1203, 79], "Page 3 split")
    return dict(date="2024-04-09", timezone="America/New_York", intervalMinutes=15,
                source=dict(url=URL, sha256=DIGEST, checked="2026-12-25", peakPage=3,
                            attribution="Precision Data Industries, LLC for Toole, job 249928 A. City of Cambridge, MA."),
                approaches=dict(N="Prospect Street", E="Cambridge Street",
                                S="Prospect Street", W="Cambridge Street"),
                movements=["right", "through", "left", "u", "cross1", "cross2"], crossDirections=CROSS,
                periods=[dict(start=STARTS[0], end="09:15", pdfPages=PAGES, totals=sums)],
                intervals=intervals)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("-o", "--out", type=Path, default=Path(__file__).with_name("cambridge-prospect.json"))
    args = parser.parse_args()
    study = extract(args.pdf)
    args.out.write_text(json.dumps(study, separators=(",", ":")) + "\n")
    print(study["periods"][0])
