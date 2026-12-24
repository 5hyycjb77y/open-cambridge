"""Build the paired Berkshire Street previews from the walk's local GIS snapshot.

Run python3 layer_maps.py. Both previews use the same north-up extent. Geometry
is stored in tenths of a US survey foot, parcel centers are in whole feet.
Labels are hand placed at this scale. Circle size is symbolic for street trees.
"""
from pathlib import Path
import gzip
import json

WALK = Path(__file__).resolve().parent / "walk"
LOCATION = "F_766939_2960510"
SCALE = 1.4
WIDTH, HEIGHT = 960, 600


def read(name):
    with gzip.open(WALK / name, "rt", encoding="utf-8") as stream:
        return json.load(stream)


def create_maps():
    sites = read("sites.dat")
    street = read("streets.json.gz")
    lot = next(p for p in sites["P"] if p[2] == LOCATION)
    cx, cy = lot[3:5]
    left, right = cx * 10 - 5 * WIDTH / SCALE, cx * 10 + 5 * WIDTH / SCALE
    bottom, top = cy * 10 - 5 * HEIGHT / SCALE, cy * 10 + 5 * HEIGHT / SCALE

    def xy(x, y):
        return (x - left) * SCALE / 10, (top - y) * SCALE / 10

    def visible(line):
        xs, ys = line[::2], line[1::2]
        return min(xs) <= right and max(xs) >= left and min(ys) <= top and max(ys) >= bottom

    def commands(line):
        return "M" + " ".join("%.1f,%.1f" % xy(x, y) for x, y in zip(line[::2], line[1::2]))

    def polygons(polys):
        return "".join(commands(r) + "Z" for poly in polys if visible(poly[0]) for r in poly)

    def path(d, fill, stroke="none", weight=1):
        return f'<path fill="{fill}" stroke="{stroke}" stroke-width="{weight}" d="{d}"/>'

    lots = "".join(polygons(p[8]) for p in sites["P"])
    chosen = polygons(lot[8])
    footprints = "".join(polygons(b[3]) for b in sites["B"])
    surfaces = [
        path(polygons(street[k]), tint)
        for k, tint in (
            ("roads", "#8ca7a8"),
            ("drives", "#c9d5ce"),
            ("parking", "#b7c7bf"),
            ("footpaths", "#ede8d9"),
            ("walks", "#fff8e8"),
            ("islands", "#f1eee5"),
            ("markings", "#fffff8"),
        )
    ]
    curbs = "".join(commands(r) for r in street["curbs"] if visible(r))
    trees = [
        '<circle cx="%.1f" cy="%.1f" r="6.1"/>' % xy(x, y)
        for x, y, *_ in street["trees"]
        if left - 45 <= x <= right + 45 and bottom - 45 <= y <= top + 45
    ]

    for detail in (False, True):
        suffix = "streets" if detail else "lots"
        layers = [
            '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" '
            'viewBox="0 0 960 600" fill-rule="evenodd" stroke-linejoin="round" '
            'font-family="Helvetica Neue, Arial, sans-serif">',
            '<title>112 Berkshire St, Cambridge, Massachusetts</title>',
            '<rect width="960" height="600" fill="#f9f6ed"/>',
            path(lots, "#e3eee4" if detail else "#eaf0e9", "#64938c", 1.6),
            path(chosen, "#ffbb79"),
        ]
        if detail:
            layers.extend(surfaces)
            layers.append(path(curbs, "none", "#537a79", 1.15))
            layers.append('<g transform="translate(3,4)" opacity=".18">')
            layers.append(path(footprints, "#0c3c40"))
            layers.append("</g>")
            layers.append(path(footprints, "#638e8c", "#245554", 1.5))
            layers.append('<g fill="#81a988" stroke="#4b7e65" stroke-width="1.3">')
            layers.extend(trees)
            layers.append("</g>")
        layers.append(path(chosen, "none", "#ca521d", 4))
        labels = [
            ("Berkshire St", 306, 372, -67.3),
            ("Marcella St", 626, 99, 22.7),
            ("Marney St", 392, 556, 22.7),
            ("Cardinal Medeiros Ave", 806, 430, -67.3),
        ]
        street_names = {r[0] for r in street["paths"]}
        layers.append('<g text-anchor="middle" font-weight="600" fill="#234e4d" '
                      'font-size="20" stroke="#f9f6ed" stroke-width="5" paint-order="stroke">')
        for name, x, y, angle in labels:
            assert name in street_names
            layers.append(f'<text transform="translate({x},{y}) rotate({angle})" y="7">{name}</text>')
        layers.append("</g>")
        layers.extend([
            '<path d="M226 176H294L405 273" fill="none" stroke="#fffef5" stroke-width="6"/>',
            '<path d="M226 176H294L405 273" fill="none" stroke="#a3441c" stroke-width="2.6"/>',
            '<circle cx="405" cy="273" r="7" fill="#ce5216" stroke="#fffef5" stroke-width="3"/>',
            '<rect x="35" y="130" width="238" height="91" rx="9" fill="#fffdf6" stroke="#bf7249" stroke-width="1.5"/>',
            f'<text x="53" y="167" font-size="25" fill="#154b49" font-weight="650">{lot[0]}</text>',
            f'<text x="53" y="198" fill="#a64821" font-size="19" font-weight="600">Map–lot {lot[1]}</text>',
            '<g transform="translate(-5,-10)" fill="#1a514f" font-size="17" font-weight="600" text-anchor="middle">',
            '<rect x="29" y="507" width="171" height="65" rx="8" fill="#fffdf6" opacity=".94"/>',
            '<text x="60" y="532">N</text><path d="M60 536L70 559L60 554L50 559Z"/>',
            '<text x="137" y="540">50 ft</text>',
            f'<path d="M102 547v8h{50*SCALE:.0f}v-8" stroke="#1a514f" stroke-width="3" fill="none"/>',
            '</g></svg>',
        ])
        (WALK / f"layers-{suffix}.svg").write_text("\n".join(layers) + "\n", encoding="utf-8")


if __name__ == "__main__":
    create_maps()
