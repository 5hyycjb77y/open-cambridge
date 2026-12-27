"""Replay three Walk tiles and the Houghton Beech from USGS returns in temporary storage.

Requires the lidar packages in tree-models/README.md. Use --fetch for a live check.
This compares the geometry of the stored crowns before any planting date exclusions.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
GRAPHIC = HERE / "tree-lidar.svg"
SAMPLES = {30511: "Triangle Park", 40584: "Carl Barron Plaza", 41474: "Concord Avenue"}


def compare_crown(t, row):
    """Compare all lidar-derived dimensions, excluding trunk size."""
    import numpy as np

    cap = min(55, 1.6 * float(np.median([v for v in t["spread"] if v > 0])))
    result = [round(t["height"]), round(t["base"]),
              *(round(min(v, cap) * 2) for v in t["spread"]),
              *(round(v * 20) for v in t["profile"])]
    if row[1:] != result:
        raise ValueError(f"Check lidar shape at inventory index {t['i']}")


def section(measure, e, n, box):
    """Project nearby vegetation, including neighboring crowns, onto an east-west line."""
    x, y, right, top = box
    p = measure.lidar(box)
    h = measure.heights(p, x, y, math.ceil((right - x) / measure.CELL), math.ceil((top - y) / measure.CELL))
    dx = p[:, 0] - e
    inside = ((abs(dx) <= 40) & (abs(p[:, 1] - n) <= 12) & (h > 5) & (h <= 90)
              & (p[:, 3] >= 3) & (p[:, 3] <= 5))
    return sorted({(round(4 * x), round(-4 * z)) for x, z in zip(dx[inside], h[inside])})


def graphic(profiles):
    svg = ['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 718">
<title>Vegetation in the spring 2021 USGS survey at three Cambridge sites</title>
<desc>Two locations have a later planting record and cannot use the earlier 26-foot estimates. The separate Houghton Beech estimate is 71 feet. Dots include neighboring vegetation.</desc>
<rect width="1280" height="718" fill="#102c38"/>
<g font-family="system-ui,sans-serif" fill="#f8f7ec">
<text x="42" y="54" font-size="34" font-weight="700">What the laser saw in spring 2021</text>
<text x="44" y="90" font-size="20" fill="#c6dedf">Vegetation above local ground in feet · Each section spans 80 feet west to east and 24 feet north to south.</text>''']
    for index, (row, site, condition, date, height, points) in enumerate(profiles):
        x = 254 + index * 393
        color = "#ffd073" if row else "#43e7c3"
        svg.append(f'''<g transform="translate({x},538)">
<text x="-160" y="-388" font-size="24" font-weight="700">{site}</text>
<rect x="-160" y="-360" width="320" height="360" fill="#193e4c"/>
<path stroke="#7196a1" stroke-dasharray="3 6" d="M0 -360V0"/>''')
        for level in range(0, 81, 20):
            svg.append(f'<path stroke="#446978" d="M-160 {-4*level}h320"/>')
            if not index:
                svg.append(f'<text x="-172" y="{6-4*level}" text-anchor="end" font-size="18">{level}</text>')
        dots = "".join(f"M{u} {v}h.1" for u, v in points)
        svg.append(f'''<path d="{dots}" stroke="#b0e7d7" stroke-width="3.2" stroke-linecap="round"/>
<path d="M-160 {-4*height}h320" stroke="{color}" stroke-width="2" stroke-dasharray="9 6"/>
<text x="-160" y="38" font-size="21" fill="{color}" font-weight="700">{height} ft · {condition}</text>
<text x="-160" y="69" font-size="18">{date}</text>
</g>''')
    svg.append('''<g fill="#c6dedf" font-size="18">
<text x="44" y="661">The vertical line marks the mapped site. Points include nearby plants. The horizontal line marks the full crown estimate.</text>
<text x="44" y="690">USGS MA Central Eastern 2021 · Cambridge GIS tree inventory · Historical estimates only. Current heights are unknown.</text>
</g></g></svg>''')
    return "\n".join(svg) + "\n"


def replay(tmp):
    sys.path.insert(0, str(ROOT / "tree-models"))
    import city
    import measure
    import extra

    # Keep the source cache and every measured tile outside the checkout.
    measure.HERE = tmp
    city.OUT = tmp / "tiles"
    city.OUT.mkdir()
    inv = city.INVENTORY
    with gzip.open(ROOT / "walk/tree-shapes.json.gz") as stream:
        shapes = json.load(stream)
    if any(inv[k] != shapes[k] for k in ("date", "sha256")):
        raise ValueError("Check inventory and crown sources")
    keys = {(x // (city.TILE * 10), y // (city.TILE * 10)) for x, y, *_, row in inv["records"] if row in SAMPLES}
    total = crowns = 0
    samples = {}
    for key in sorted(keys):
        _, error = city.one(key)
        if error:
            raise ValueError(error)
        x = 761000 + key[0] * city.TILE
        y = 2963000 + key[1] * city.TILE
        pad = measure.MARGIN
        box = x - pad, y - pad, x + city.TILE + pad, y + city.TILE + pad
        for t in json.loads((city.OUT / f"{key[0]}_{key[1]}.json").read_text()):
            total += 1
            shape = shapes["rows"][t["i"]]
            if len(shape) != 17:
                continue
            compare_crown(t, shape)
            crowns += 1
            row = inv["records"][t["i"]][-1]
            if row in SAMPLES:
                site = inv["sites"][str(row)]
                date = site.get("planted") or site["cartegraph"]
                if date <= "2021-04-24":
                    raise ValueError(f"Review planting date at {row}")
                print(row, SAMPLES[row], t["height"], "ft,", t["returns"], "assigned returns")
                if row != 41474:
                    samples[row] = (row, SAMPLES[row], "earlier crown excluded", f"Planting record {date}",
                                    shape[1], section(measure, t["e"], t["n"], box))
        print(f"Replayed tile {key}, {crowns} crowns checked so far", flush=True)
    if (total, crowns) != (1137, 229):
        raise ValueError(f"Review {total} sites, {crowns} crowns")
    tree, = [t for t in json.loads(extra.FILE.read_text())["trees"] if t["title"] == "Houghton Beech"]
    shape, count = extra.crown(tree)
    if shape != tree["row"] or count != tree["returns"]:
        raise ValueError("Check Houghton Beech")
    e, n, radius = tree["e"], tree["n"], tree["within"] + 20
    box = e - radius, n - radius, e + radius, n + radius
    beech = (None, tree["title"], "2021 estimate", "Trunk size from " + tree["dbh_date"], shape[1],
             section(measure, e, n, box))
    print(tree["title"], shape[1], "ft,", count, "returns")
    return graphic([samples[30511], samples[40584], beech])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true", required=True, help="Download about 67 MB from USGS")
    parser.add_argument("--write", action="store_true", help="Replace only tree-lidar.svg")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temp:
        result = replay(Path(temp))
    if args.write:
        GRAPHIC.write_text(result, encoding="utf-8")
    elif GRAPHIC.read_text(encoding="utf-8") != result:
        raise SystemExit("Review changed profiles before updating the graphic.")
