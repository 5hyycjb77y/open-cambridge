"""Build a printable record of each reported quarter hour using the shipped replay files."""
from argparse import ArgumentParser
from collections import defaultdict
import json
from pathlib import Path
from xml.sax.saxutils import escape

WALK = Path(__file__).resolve().parents[2] / "walk"
OUTPUT = Path(__file__).with_name("traffic.svg")
# One shared scale for motor vehicles and bicycles combined. The final class
# is an empty interval. Do not fill it with a zero or with nearby values.
COLORS = ["#e0efed", "#a7d5cb", "#64b3ad", "#2b8387", "#12546a", "#112e43", "#d25929"]
BREAKS = [50, 100, 200, 300, 500]


def label(name):
    for full, short in [("Massachusetts Avenue", "Mass Ave"), ("Galileo Galilei Way", "Galileo"),
                        ("Alewife Brook Parkway", "Alewife Brook Pkwy"), (" Street", ""),
                        (" St at ", " and "), (" Avenue", ""), (" Road", ""), (" and ", " / ")]:
        name = name.replace(full, short)
    return escape(name)


def chart():
    sites = json.loads((WALK / "traffic/index.json").read_text())
    width, height = 1072, 182 + 27 * len(sites)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
           '<title id="title">Cambridge traffic by quarter hour, December 16, 2026</title>',
           '<desc id="desc">Darker cells show more movements. Orange marks intervals without counts. '
           'Detailed totals and gaps are listed in the traffic counts notes.</desc>',
           '<rect width="100%" height="100%" fill="#fcfbf6"/>',
           '<g font-family="Arial, sans-serif" fill="#112e43" font-size="14">',
           '<text x="22" y="35" font-size="24" font-weight="bold">Reported movements by quarter hour</text>',
           '<text x="22" y="60">December 16, 2026 · Motor vehicles and bicycles · Published time, zone unconfirmed</text>']
    for i, (color, caption) in enumerate(zip(COLORS, ["0–49", "50–99", "100–199", "200–299", "300–499", "500+", "Missing"])):
        x = 22 + 149 * i
        out.append(f'<rect x="{x}" y="78" width="15" height="15" fill="{color}"/>')
        out.append(f'<text x="{x+23}" y="91">{caption}</text>')
    for h in range(0, 24, 2):
        out.append(f'<text x="{254 + 32*h}" y="122">{h:02}:00</text>')
    paths = defaultdict(list)
    for i, site in enumerate(sorted(sites, key=lambda s: -(s["motor"] + s["bicycle"]))):
        y = 132 + i * 27
        slug = site["slug"]
        path = WALK / ("central-counts.json" if slug == "central" else f"traffic/{slug}.json")
        data = json.loads(path.read_text())
        assert data["source"]["id"] == site["id"] and data["date"] == "2026-12-16"
        assert len(data["bins"]) == 96 and data["intervalMinutes"] == 15
        out.append(f'<text x="22" y="{y+16}">{label(site["name"])}</text>')
        for n, row in enumerate(data["bins"]):
            values = row["movements"]
            total = sum(m[-1] for m in values)
            k = sum(total >= v for v in BREAKS) if values else len(COLORS)-1
            paths[k].append(f'M{254 + n*8} {y}h{7 if n%8 == 7 else 8}v21h-{7 if n%8 == 7 else 8}z')
    for k, path in sorted(paths.items()):
        out.append(f'<path fill="{COLORS[k]}" d="{"".join(path)}"/>')
    out += [f'<text x="22" y="{height-16}" font-size="13">City of Cambridge · Miovision Traffic Volume Data (All) · '
            'Sites ordered by reported daily movements · A trip can pass several counters</text>', '</g>', '</svg>']
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    if parser.parse_args().check:
        if not OUTPUT.is_file() or OUTPUT.read_text() != chart():
            parser.error("Rebuild with python3 docs/audit/traffic_chart.py")
    else:
        OUTPUT.write_text(chart())
