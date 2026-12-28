"""Sidewalk poems and public art in Cambridge, from two City datasets.

Poems come from the City's Sidewalk Poetry table and artworks from the Cambridge GIS public art
layer. Fetch once into a folder outside the repository, then build from those files. The build makes
no requests. It adds the drawing position each view needs: a sidewalk panel for a stamped poem and,
for an outdoor work mapped inside a footprint, a marker point beside the wall. The City's own point
is always kept next to it, with the distance between the two.

    python -m layers.public_art --fetch /path/to/inputs
    python -m layers.public_art /path/to/inputs --checked 2026-12-28 --write data/public-art.json
"""
import argparse
from collections import Counter
from datetime import date, datetime, timezone
import gzip
from hashlib import sha256
import json
import math
from pathlib import Path
import re
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

from layers.shapes import inside, local
from layers.storefronts import clean, segment_gap

ROOT = Path(__file__).resolve().parents[1]
PORTAL = "https://data.cambridgema.gov"
POEM_ID = "a68d-rnzz"
# The GIS layer is pinned to the last commit that changed the file, so a rebuild reads the same bytes.
ART_COMMIT = ("ec94d0342b0bd1ce5336978fc28db9fa4c210c6e", "2022-12-06")
ART_PATH = "Landmark/Public_Art/LANDMARK_PublicArt.geojson"
ART_URL = f"https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/{ART_COMMIT[0]}/{ART_PATH}"
ART_PAGE = f"https://github.com/cambridgegis/cambridgegis_data/blob/{ART_COMMIT[0]}/{ART_PATH}"
AGENT = "open-cambridge-build/1.0"

# Only these poem columns are requested. The table also holds each poet's age, which is never read.
POEM_FIELDS = ["poem_id", "title", "author", "contest_year", "poem_text", "poem_title_translation",
               "poem_text_translation", "poem_installed_date", "status", "condition", "date_of_last_visit",
               "location_description", "latitude", "longitude", "sitecore_photo_url"]
ART_FIELDS = {"title": "List_Title", "artist": "Artist_Full_Name", "year": "Art_Year",
              "category": "Website_Category", "object_type": "Object_Type", "materials": "Detailed_Materials",
              "dimensions": "Dimensions", "setting": "Interior_Exterior", "term": "Temporary_Permanent",
              "location": "Location", "address": "Actual_Address", "location_note": "Additional_Location_Info",
              "neighborhood": "Neighborhood", "tour": "Tour_Card"}
ART_LINKS = {"photo": "Photo_Website_URL", "more_info": "More_Info_URL", "tour_url": "Tour_Card_URL"}
CATEGORIES = ("Electronic", "Landscape", "Mosaic", "Mural", "Sculpture", "Stained Glass")

# The condition under which nothing is left in the pavement to draw.
FILLED = "Gone/Filled in by DPW"

# Which way each stamp reads, from the City photo linked to its record, checked 2026-12-27. The value
# is where the street lies for someone reading the poem upright: on their left, on their right, or
# behind them. Poems missing here have a photo that does not show the street.
STREET_SIDE = {
    "CAC.POEM.004": "left", "CAC.POEM.007": "left", "CAC.POEM.008": "behind", "CAC.POEM.011": "right",
    "CAC.POEM.013": "left", "CAC.POEM.016": "left", "CAC.POEM.017": "left", "CAC.POEM.019": "right",
    "CAC.POEM.022": "left", "CAC.POEM.023": "left", "CAC.POEM.024": "left", "CAC.POEM.025": "left",
    "CAC.POEM.026": "left", "CAC.POEM.027": "right", "CAC.POEM.028": "right", "CAC.POEM.029": "right",
    "CAC.POEM.030": "left", "CAC.POEM.031": "right", "CAC.POEM.032": "behind", "CAC.POEM.033": "behind",
    "CAC.POEM.034": "left", "CAC.POEM.035": "left", "CAC.POEM.037": "right",
}
# Second review, 2026-12-28. Sides are from the reader's perspective, after
# rotating the photograph to put the letters upright.
STREET_SIDE.update({"CAC.POEM.005": "left", "CAC.POEM.009": "right", "CAC.POEM.014": "left",
                    "CAC.POEM.015": "right"})
DIRECTION_NOTES = {
    "CAC.POEM.001": "Close crop of the mat only.",
    "CAC.POEM.003": "School paving and planting edge visible, roadway out of frame.",
    "CAC.POEM.004": "Park railing on right, verge and trees on left.",
    "CAC.POEM.005": "Granite curb and asphalt beyond the passing feet at upper left.",
    "CAC.POEM.006": "Stone edge and soil visible, no clear roadway.",
    "CAC.POEM.007": "Parked cars and curb on left, library wall on right.",
    "CAC.POEM.008": "Text faces the school fence across the sidewalk.",
    "CAC.POEM.009": "Curb right of the brick band. The point is nearer Centre St than the listed Hancock St.",
    "CAC.POEM.016": "Brick strip on left. The point and photo filename indicate Cambridge St, the note says Third St.",
    "CAC.POEM.010": "Mat and shadow only, adjacent street out of frame.",
    "CAC.POEM.011": "Bike lane and road along the right edge.",
    "CAC.POEM.012": "Linked photo is the Morse School stamp, not this installation.",
    "CAC.POEM.013": "Cars on left, Cambridge Common fence on right.",
    "CAC.POEM.014": "Title at the west end of the panel, library entrance on the reader's right.",
    "CAC.POEM.015": "With the text upright the asphalt borders the right edge, soil on the left.",
    "CAC.POEM.017": "Ramp and street furniture on left, planting bed on right.",
    "CAC.POEM.019": "With the text upright the park fence runs along the left edge.",
    "CAC.POEM.020": "Linked photo shows a different poem on Huron Avenue.",
    "CAC.POEM.021": "No street edge visible. The paving runs beside Donnell St at Concord Ave.",
    "CAC.POEM.022": "Curb on left, school stairs on right.",
    "CAC.POEM.023": "Road on left, retaining wall on right.",
    "CAC.POEM.024": "Road and lamp on left, hedge on right.",
    "CAC.POEM.025": "Playground bed and benches to the right of the reader.",
    "CAC.POEM.026": "Common fence on right, roadway on left.",
    "CAC.POEM.027": "Chain link fence on left, curb and car on right.",
    "CAC.POEM.028": "Playground gate on left, curb on right.",
    "CAC.POEM.029": "Park fence and grass on the left.",
    "CAC.POEM.030": "Curb and road on left, brick forecourt on right.",
    "CAC.POEM.031": "Library planting wall on left, curbside planting on right.",
    "CAC.POEM.032": "Text faces the park fence across the sidewalk.",
    "CAC.POEM.033": "Text faces the grass across the sidewalk joints.",
    "CAC.POEM.034": "Traffic on left, library entrance on right.",
    "CAC.POEM.035": "Street on left, playground railing on right.",
    "CAC.POEM.036": "Leaves on both sides, neither curb visible.",
    "CAC.POEM.037": "Planting bed on left, street curb on right.",
}
# Two records link a photo of another stamp. Seen in the photos on 2026-12-27.
PHOTO_SHOWS = {"CAC.POEM.012": "CAC.POEM.015", "CAC.POEM.020": "CAC.POEM.024"}

# Links that no longer open. Every photo, tour card and project link was requested on 2026-12-27.
BROKEN = {"https://www.cambridgema.gov/arts/News/2019/01/foundrypublicart"}

# Lettering measured by eye from the City photos, in feet: a wide sans about 2.2 inches to the em,
# set flush left. These set the panel, not the poem.
EM, LEADING, CHAR = 0.185, 1.32, 0.56
SEARCH_FT, STREET_FT, SLACK_FT, PANEL_FT = 16, 130, 15, 5.8


def required(value, label):
    if value in (None, ""):
        raise ValueError(f"Missing {label}")
    return value


def link(value):
    """An https address on the City's own site, or None. A stray space makes a link unusable."""
    value = str(value or "").strip()
    if not value or value in BROKEN or re.search(r"[\s\"'<>\\]", value):
        return None
    url = urlsplit(value)
    return value if url.scheme == "https" and url.hostname == "www.cambridgema.gov" else None


def text(value):
    """One line of plain text. The layer's export doubled some quotation marks."""
    return re.sub(r'"{2,}', '"', clean(value))


def day(value):
    return date.fromisoformat(str(value)[:10]).isoformat() if value else None


def rounded(point):
    return [round(point[0], 1), round(point[1], 1)]


def kept(record):
    """Records leave out what the City leaves blank."""
    return {k: v for k, v in record.items() if v not in (None, "")}


# ---------------------------------------------------------------- the ground under each stamp

def pairs(ring):
    return [(ring[i] / 10, ring[i + 1] / 10) for i in range(0, len(ring), 2)]


def near_polygons(polygons, p, reach):
    """Polygons in tenths of a foot whose bounds come within reach feet of p."""
    out = []
    for polygon in polygons:
        e, n = polygon[0][::2], polygon[0][1::2]
        if (min(e) / 10 - reach <= p[0] <= max(e) / 10 + reach
                and min(n) / 10 - reach <= p[1] <= max(n) / 10 + reach):
            out.append([pairs(ring) for ring in polygon])
    return out


def covered(p, polygons):
    return any(inside(p, rings[0]) and not any(inside(p, hole) for hole in rings[1:]) for rings in polygons)


class Ground:
    """The sidewalks, roads, trees, lamps and footprints the map already ships."""

    def __init__(self, streets, wells=(), buildings=(), paving=None):
        self.streets, self.wells, self.buildings = streets, wells, buildings
        paving = paving or {}
        self.labels, self.cuts, self.lids = paving.get("labels"), dict(paving.get("cuts", [])), paving.get("lids", [])

    @classmethod
    def load(cls, root=ROOT):
        read = lambda name: json.loads(gzip.decompress((root / "walk" / name).read_bytes()))
        footprints = [polygon for b in read("sites.dat")["B"] if b[2] in ("BLDG", "OUTBLDG", "MOBILE")
                      for polygon in b[3]]
        paving = read("sidewalks.json.gz")
        return cls(read("streets.json.gz"), paving["wells"], footprints, paving)

    def street(self, p, wanted=""):
        """The nearest street point and name. A street named in the record wins when it is about as near."""
        best = {}
        for row in self.streets["paths"]:
            line = pairs(row[1])
            for a, b in zip(line, line[1:]):
                gap = segment_gap(p, a, b)
                if gap <= STREET_FT and gap < best.get(row[0], (math.inf,))[0]:
                    dx, dy = b[0] - a[0], b[1] - a[1]
                    k = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)))
                    best[row[0]] = (gap, (a[0] + k * dx, a[1] + k * dy))
        if not best:
            return None
        name = min(best, key=lambda k: best[k][0])
        for other in sorted(best, key=lambda k: best[k][0]):
            if street_words(other) & wanted_streets(wanted) and best[other][0] <= best[name][0] + SLACK_FT:
                name = other
                break
        return {"name": name, "at": best[name][1], "gap": best[name][0]}

    def around(self, p, reach=SEARCH_FT + 8):
        s = self.streets
        indexed = [(i, poly) for i, poly in enumerate(s["walks"]) if near_polygons([poly], p, reach)]
        walks = [[pairs(r) for r in poly] for _, poly in indexed]
        blocked = near_polygons(self.buildings, p, reach) + near_polygons(s["roads"], p, reach)
        blocked += near_polygons([[ring] for ring in flat_wells(self.wells)], p, reach)
        edges = [(a, b, 0) for a, b in boundaries(walks + blocked) if segment_gap(p, a, b) <= reach]
        for line in s.get("curbs", []):
            points = pairs(line)
            edges.extend((a, b, 0.44) for a, b in zip(points, points[1:]) if segment_gap(p, a, b) <= reach)
        keepout = [((x/10, y/10), r) for rows, r in ((s["lights"], 0.7), (s["trees"], 1), (self.lids, 1.38))
                   for x, y, *_ in rows if math.hypot(x/10-p[0], y/10-p[1]) <= reach]
        return dict(indexed=indexed, walks=walks, blocked=blocked, edges=edges, keepout=keepout)


def flat_wells(wells):
    """Tree openings arrive either as one flat ring or as a ring in a list."""
    return [w if isinstance(w[0], (int, float)) else w[0] for w in wells]


ORDINALS = {"1st": "first", "2nd": "second", "3rd": "third", "4th": "fourth", "5th": "fifth", "6th": "sixth"}
SUFFIX = {"st", "street", "ave", "avenue", "rd", "road", "pl", "place", "dr", "drive", "sq", "square"}


def street_words(name):
    words = [ORDINALS.get(w, w) for w in re.findall(r"[a-z0-9]+", name.lower())]
    return {" ".join(w for w in words if w not in SUFFIX)}


def wanted_streets(text):
    """The street after "poem on" in a location note, as in "poem on 3rd Street near ..."."""
    found = re.search(r"poem (?:on|near(?: \d+)?) ((?:[A-Za-z0-9.]+ ){1,3}?(?:Street|Avenue|Road|St|Ave))\b", str(text or ""), re.I)
    return street_words(found[1]) if found else set()


def stamped_lines(poem):
    """The lines as the City stamps them: title, poem, poet, year. Untitled poems carry no title."""
    lines = []
    if poem["title"].lower() != "untitled":
        words = poem["title"].split()
        while words:
            row = words.pop(0)
            while words and len(row) + len(words[0]) < 38:
                row += " " + words.pop(0)
            lines.append(row)
        lines.append("")
    return lines + poem["poem_text"].split("\n") + ["", poem["author"], "", str(poem["contest_year"])]


def panel_size(poem):
    lines = stamped_lines(poem)
    across = max(4.2, min(6.2, max(map(len, lines)) * CHAR * EM + 1.2))
    return across, max(4.6, len(lines) * LEADING * EM + 1.3)


def boundaries(polygons):
    for rings in polygons:
        for ring in rings:
            yield from zip(ring, ring[1:] + ring[:1])


def crosses(a, b, x, y):
    """Segment versus a centered rectangle, including a segment wholly inside it."""
    if min(a[0], b[0]) > x or max(a[0], b[0]) < -x or min(a[1], b[1]) > y or max(a[1], b[1]) < -y:
        return False
    return abs(a[0]*b[1] - a[1]*b[0]) <= x*abs(b[1]-a[1]) + y*abs(b[0]-a[0])


def fits(center, up, size, here):
    """Prove containment by checking the center and every boundary, including holes.
    Dimensions and center are already rounded as in the published file. Allow for the
    joint and Walk's 0.26 ft curb half-width (up to 0.434 ft at a miter).
    """
    s, c = up
    x, y = size[0] / 2 + 0.06, size[1] / 2 + 0.06

    def uv(q):
        dx, dy = q[0] - center[0], q[1] - center[1]
        return dx*c - dy*s, dx*s + dy*c

    for p, r in here["keepout"]:
        u, v = uv(p)
        if abs(u) < x+r and abs(v) < y+r:
            return False
    if not covered(center, here["walks"]) or covered(center, here["blocked"]):
        return False
    return not any(crosses(uv(a), uv(b), x+r, y+r) for a, b, r in here["edges"])


def panels_near(p, ground, here):
    """The same section index and 1e-5 radian curb bearings as viewer/ground.js."""
    for i, poly in here["indexed"]:
        label = ground.labels[i] if ground.labels else ()
        default = label[2] if len(label) > 2 else None
        for j, (angle, piece) in enumerate(ground.cuts.get(i, [(default, poly)])):
            rings = near_polygons([piece], p, SEARCH_FT)
            if rings:
                yield i, j, angle, rings


def offsets(reach, step=0.5):
    grid = range(-int(reach / step), int(reach / step) + 1)
    return sorted((math.hypot(i, j)*step, i*step, j*step) for i in grid for j in grid
                  if math.hypot(i, j)*step <= reach)


def place_slab(poem, ground):
    p = tuple(poem["point"])
    # Boudreau Library stands at a corner. The panel is on the Donnell leg.
    wanted = "" if poem["poem_id"] == "CAC.POEM.021" else poem.get("location_description")
    street = ground.street(p, wanted)
    if not street:
        return None
    here = ground.around(p)
    nx, ny = street["at"][0] - p[0], street["at"][1] - p[1]
    seen = STREET_SIDE.get(poem["poem_id"])
    side = seen or "left"
    forward = {"left": (ny, -nx), "right": (-ny, nx), "behind": (-nx, -ny)}[side]
    wide, along = panel_size(poem)
    steps = offsets(SEARCH_FT)
    best = None

    def at(o, a, b):
        return rounded((o[0] + a*c + b*s, o[1] - a*s + b*c))

    for i, j, angle, rings in panels_near(p, ground, here):
        # Quarter turns allow for a stamp facing across the walk. The street
        # vector only selects a quadrant. The paving supplies the exact angle.
        heading = math.atan2(*forward)
        axis = math.pi / 2 - angle / 1e5 if angle is not None else heading
        heading = axis + round((heading - axis) / (math.pi / 2)) * (math.pi / 2)
        bearing = round(math.degrees(heading) % 360, 4)
        s, c = math.sin(math.radians(bearing)), math.cos(math.radians(bearing))

        for shrink in (1, 0.94, 0.88, 0.82, 0.76, 0.7):
            size = rounded((wide * shrink, along * shrink))
            for gap, a, b in steps:
                cost = gap + (1 - shrink) * 24
                if best and cost >= best[0]:
                    break
                q = at(p, a, b)
                if covered(q, rings) and fits(q, (s, c), size, here):
                    best = cost, q, size, bearing, i, j, angle, rings
                    break
    if not best:
        return None
    _, center, size, bearing, i, j, angle, rings = best
    s, c = math.sin(math.radians(bearing)), math.cos(math.radians(bearing))
    # Widen in small steps on both sides, testing the actual rounded result.
    for sign in (-1, 1):
        while size[0] < PANEL_FT:
            q = at(center, sign * 0.1, 0)
            larger = [round(size[0] + 0.2, 1), size[1]]
            if (math.dist(q, p) > SEARCH_FT or not covered(q, rings)
                    or not fits(q, (s, c), larger, here)):
                break
            center, size = q, larger
    slab = {"at": center, "up": bearing, "size": size, "moved_ft": round(math.dist(p, center), 1),
            "street": street["name"], "reads": "photo" if seen else "assumed", "street_side": side,
            "evidence": DIRECTION_NOTES.get(poem["poem_id"], "No verified street cue.")}
    if angle is not None:
        slab.update(walk=i, section=j, curb_rad_e5=angle)
    # A plaque cannot cover the reading edge, stand in traffic or occupy a tree pit.
    toward = 1 if c*nx - s*ny > 0 else -1
    x, y = size[0]/2, size[1]/2
    for a, b in [(sign*(x+0.65), k) for sign in (toward, -toward) for k in (y-0.4, 0)] + [
            (k, y+0.75) for k in (toward*(x-0.55), -toward*(x-0.55), 0)]:
        q = at(center, a, b)
        if fits(q, (s, c), (0.66, 0.66), here):
            return slab, q
    raise ValueError(f"No clear plaque site at {poem['poem_id']}")


def valve_plate(record, ground):
    """Only the specifically dimensioned, flush bronze sidewalk series qualifies."""
    if not (record["title"] == "Drawn Water (Valve plate)" and record["materials"] == "Bronze"
            and record["dimensions"] == '8" (dia.)'
            and record["location_note"] == "Bronze relief in sidewalk outside of building"):
        return None
    p = record["point"]
    here = ground.around(p)
    for _, x, y in offsets(SEARCH_FT, 0.25):
        q = rounded((p[0] + x, p[1] + y))
        if not fits(q, (0, 1), (8/12, 8/12), here):
            continue
        for dx, dy in ((1.5, 0), (-1.5, 0), (0, 1.5), (0, -1.5)):
            marker = rounded((q[0]+dx, q[1]+dy))
            if fits(marker, (0, 1), (1.2, 1.2), here):
                return {"at": q, "diameter_in": 8, "moved_ft": round(math.dist(p, q), 1)}, marker
    return None


def viewing_point(p, ground, mural):
    """Project onto a nearby facade, then look outward for a clear viewing spot.
    In particular, do not move a fence, a playground panel or a temporary scrim
    to a building merely because it was catalogued as a mural.
    """
    buildings = near_polygons(ground.buildings, p, 60)
    occupied = covered(p, buildings)
    if not occupied and not mural:
        return None
    walks = near_polygons(ground.streets["walks"], p, 24)
    roads = near_polygons(ground.streets["roads"], p, 24)
    street = ground.street(p) if mural else None
    candidates = []
    for rings in buildings:
        if occupied and not covered(p, [rings]):
            continue
        for a, b in boundaries([[rings[0]]]):
            length = math.dist(a, b)
            if length < 0.5 or segment_gap(p, a, b) > (60 if occupied else 3):
                continue
            u, v = (b[0]-a[0])/length, (b[1]-a[1])/length
            t = max(0, min(length, (p[0]-a[0])*u + (p[1]-a[1])*v))
            foot = (a[0]+u*t, a[1]+v*t)
            for nx, ny in ((-v, u), (v, -u)):
                if covered((foot[0]+0.1*nx, foot[1]+0.1*ny), [rings]):
                    continue
                faces = street and (street["at"][0]-foot[0])*nx + (street["at"][1]-foot[1])*ny > 0
                for d in ([1.25, 2, 3, 4, 6, 8, 10, 12, 15, 18] if mural else [2]):
                    q = rounded((foot[0]+nx*d, foot[1]+ny*d))
                    if covered(q, buildings) or covered(q, roads):
                        break
                    if any(segment_gap(q, x, y) < 0.85 for x, y in boundaries(buildings)):
                        continue
                    sidewalk = covered(q, walks)
                    cost = math.dist(p, foot) + d/4 + (4 if mural and not faces else 0)
                    if mural and not sidewalk:
                        cost += 5
                    candidates.append((cost, q, rounded(foot), sidewalk))
                    if sidewalk:
                        break
    if not candidates:
        return None
    _, q, foot, sidewalk = min(candidates)
    return {"marker": q, "wall": foot, "view": "sidewalk" if sidewalk else "wall"}


# ---------------------------------------------------------------- records

def build_poems(rows, ground, counts):
    poems = []
    for r in sorted(rows, key=lambda r: r["poem_id"]):
        # The poem is a quotation. Its words, line breaks and punctuation are never cleaned.
        verse = required(r.get("poem_text"), f"poem text in {r['poem_id']}").replace("\r\n", "\n")
        record = {"poem_id": r["poem_id"], "title": clean(required(r.get("title"), "title")),
                  "author": clean(required(r.get("author"), "author")),
                  "contest_year": int(float(r["contest_year"])), "poem_text": verse,
                  "poem_title_translation": clean(r.get("poem_title_translation")),
                  "poem_text_translation": r.get("poem_text_translation"),
                  "poem_installed_date": day(r.get("poem_installed_date")), "status": clean(r.get("status")),
                  "condition": clean(r.get("condition")), "date_of_last_visit": day(r.get("date_of_last_visit")),
                  "location_description": clean(r.get("location_description")),
                  "photo": link(r.get("sitecore_photo_url")), "photo_shows": PHOTO_SHOWS.get(r["poem_id"])}
        if r.get("latitude") and r.get("longitude"):
            record["point"] = rounded(local(float(r["longitude"]), float(r["latitude"])))
            counts["poems_mapped"] += 1
            if record["condition"] == FILLED:
                counts["poems_filled_in"] += 1
            else:
                placed = place_slab(record, ground)
                if placed:
                    record["slab"], record["marker"] = placed
                    counts["poems_drawn"] += 1
                    counts["poems_read_from_photo"] += placed[0]["reads"] == "photo"
        else:
            counts["poems_unmapped"] += 1
        poems.append(kept(record))
    return poems


def build_works(features, ground, counts):
    numbers = Counter(f["properties"].get("Accession_Number") for f in features)
    works = []
    for f in sorted(features, key=lambda f: f["id"]):
        p, number = f["properties"], f["properties"].get("Accession_Number")
        # Four numbers are shared by two works and two works have none. The City's row number settles both.
        ident = number if number and numbers[number] == 1 else f"{number or 'CAC.row'}-{f['id']}"
        if not re.fullmatch(r"[A-Za-z0-9.-]+", ident):
            raise ValueError(f"Unexpected accession number {ident}")
        record = {"id": ident, "accession_number": number}
        for key, source in ART_FIELDS.items():
            record[key] = p[source] if key == "year" else text(p.get(source))
        for key, source in ART_LINKS.items():
            record[key] = link(p.get(source))
        if (record["category"] not in CATEGORIES or record["setting"] not in ("Exterior", "Interior")
                or record["term"] not in ("Permanent", "Temporary")):
            raise ValueError(f"Unexpected category or setting in {ident}")
        point = local(*f["geometry"]["coordinates"])
        record["point"] = rounded(point)
        attributes = local(p["Longitude"], p["Latitude"])
        if math.dist(point, attributes) > 10:
            record["point_gap_ft"] = round(math.dist(point, attributes))
            counts["works_point_conflict"] += 1
        if record["setting"] == "Exterior":
            plate = valve_plate(record, ground)
            if plate:
                record["plate"], record["marker"] = plate
                counts["works_plates"] += 1
            elif record["title"] == "Drawn Water (Valve plate)":
                record["plate_limit"] = "No clear mapped sidewalk within 16 feet of the City point."
            else:
                mural = record["category"] == "Mural" and record["location"] in {
                    "Microcenter (Building)", "Cambridge Health Alliance (Inman Square)",
                    "First Street Garage", "Inman Square Firehouse"}
                view = viewing_point(point, ground, mural)
                if view:
                    record.update(view)
                    counts["works_marker_moved"] += 1
        counts["works_" + record["setting"].lower()] += 1
        counts["works_with_photo"] += record["photo"] is not None
        works.append(kept(record))
    if len({w["id"] for w in works}) != len(works):
        raise ValueError("Repeated artwork id")
    return works


def build(poems_path, art_path, checked, ground=None, table=None):
    ground = ground or Ground.load()
    date.fromisoformat(checked)
    raw_poems, raw_art = Path(poems_path).read_bytes(), Path(art_path).read_bytes()
    counts = Counter(poems_filled_in=0, poems_unmapped=0, works_point_conflict=0, works_marker_moved=0)
    poems = build_poems(json.loads(raw_poems), ground, counts)
    works = build_works(json.loads(raw_art)["features"], ground, counts)
    counts.update(poems=len(poems), works=len(works))
    updated = table and table.get("rowsUpdatedAt")
    return {
        "schema_version": 1,
        "layer": "public-art",
        "checked": checked,
        "meaning": ("poems are the City's Sidewalk Poetry records and works its public art layer. A field the City "
                    "leaves blank is left out. poem_text is quoted exactly, with the table's line breaks, which can "
                    "differ from the stamp. point is the City's own coordinate. slab and marker are drawing positions "
                    "worked out here: slab is the sidewalk panel the poem is drawn on, up is the compass direction the "
                    "top of the poem faces and moved_ft is its distance from point. reads is photo when the City photo "
                    "supports the street side and assumed otherwise. walk and section index the Walk paving polygon "
                    "and cut from zero. curb_rad_e5 is its bearing in hundred-thousandths of a radian from east. "
                    "A poem with no slab has no stamp to draw: "
                    "the City filled it in or has not stamped it. photo_shows names the poem a linked photo really "
                    "shows. On a work, marker is a viewing point. A plate has a recorded diameter and an illustrative "
                    "position. point_gap_ft is the distance between the two positions its record gives. A marker is never a drawing of the work."),
        "grid": {"crs": "EPSG:2249", "unit": "US survey foot", "origin_east_north": [761000, 2963000],
                 "order": ["east", "north"], "precision_ft": 0.1},
        "sources": {
            "poems": kept({"dataset": POEM_ID, "name": "Public Art: Sidewalk Poetry",
                           "publisher": "Cambridge Arts Council, City of Cambridge Open Data", "url": f"{PORTAL}/d/{POEM_ID}",
                           "license": "PDDL 1.0", "sha256": sha256(raw_poems).hexdigest(),
                           "updated": datetime.fromtimestamp(updated, timezone.utc).date().isoformat() if updated else None}),
            "works": {"name": "LANDMARK_PublicArt", "publisher": "City of Cambridge GIS", "url": ART_PAGE,
                      "license": "PDDL 1.0", "commit": ART_COMMIT[0], "updated": ART_COMMIT[1],
                      "sha256": sha256(raw_art).hexdigest()},
            "ground": {"files": ["walk/streets.json.gz", "walk/sidewalks.json.gz", "walk/sites.dat"],
                       "fields": "slab, plate, wall and marker"},
        },
        "counts": dict(sorted(counts.items())),
        "categories": dict(sorted(Counter(w["category"] for w in works).items())),
        "poems": poems,
        "works": works,
    }


def dumps(data):
    """Compact and deterministic, with one record per line so changes can be reviewed."""
    pack = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"), sort_keys=True, allow_nan=False)
    rows = []
    for key, value in data.items():
        body = "[\n" + ",\n".join(map(pack, value)) + "\n]" if isinstance(value, list) else pack(value)
        rows.append(f"{pack(key)}:{body}")
    return ("{\n" + ",\n".join(rows) + "\n}\n").encode("utf-8")


def get(url):
    with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=120) as response:
        return response.read()


def fetch(folder):
    folder.mkdir(parents=True, exist_ok=True)
    limit = 500
    raw = get(f"{PORTAL}/resource/{POEM_ID}.json?" + urlencode(
        {"$select": ",".join(POEM_FIELDS), "$order": "poem_id", "$limit": limit}))
    rows = json.loads(raw)
    if not rows or len(rows) >= limit:
        raise SystemExit(f"poems: got {len(rows)} rows. Review the source before updating.")
    (folder / "poems.json").write_bytes(raw)
    (folder / "table.json").write_bytes(get(f"{PORTAL}/api/views/{POEM_ID}.json"))
    (folder / "art.geojson").write_bytes(get(ART_URL))
    print(f"poems: {len(rows)} rows")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("inputs", type=Path, nargs="?", help="Folder with poems.json, table.json and art.geojson")
    parser.add_argument("--fetch", type=Path, help="Download the inputs into this folder")
    parser.add_argument("--checked", default=date.today().isoformat(), help="Date the sources were read")
    parser.add_argument("--write", type=Path, help="Write the JSON record here")
    args = parser.parse_args()
    if args.fetch:
        fetch(args.fetch)
    folder = args.inputs or args.fetch
    if not folder:
        parser.error("Give an input folder or --fetch")
    table = folder / "table.json"
    data = build(folder / "poems.json", folder / "art.geojson", args.checked,
                 table=json.loads(table.read_text(encoding="utf-8")) if table.is_file() else None)
    if args.write:
        args.write.write_bytes(dumps(data))
    print(json.dumps(data["counts"], indent=2))
    print(f"{len(dumps(data))} bytes")


if __name__ == "__main__":
    main()
