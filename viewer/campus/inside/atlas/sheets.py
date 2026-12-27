"""Draw the campus overview and six linked sheets in top-left page coordinates."""

import json
from pathlib import Path
import math
import re
from collections import defaultdict

from coverage_index import BULLETIN, NO_DRAWING, NUMBER, SHEETS
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

W, H = 1224, 792
left, right = 34, W - 34
ink = "#25364F"
mid = "#506175"
teal = "#136B76"
muted = "#536F6E"
gold = "#F8CF79"
separate_color = "#9A451D"
edge = "#CEDBD6"
paper2 = "#F5F6EE"
tunnel = "#693F88"
white = "#FFFFFF"
mleft, mtop, mw, mh = left, 109, 884, 548
mx, my = -91, -241
scale = 1.208
bottom = mtop + mh
sx = 942


def draw(out, fonts, plan, codes, ground, base, coverage):
    """All vector paths and fonts come from the repository."""
    source = Path(__file__).resolve().parents[1]
    studies = json.loads((source / "studies.json").read_text())
    places = json.loads((source / "places.json").read_text())
    rooms = {room["code"] for room in places.values()}
    buildings = {row["id"]: row["name"] for row in codes}
    buildings.update(
        {
            "76": "Koch Institute",
            "32": "Stata Center",
            "33": "Guggenheim Lab",
            "55": "Moghadam Building",
            "6C": "Building 6C",
            "9": "Lee Building",
            "14": "Hayden Library",
            "6": "Eastman Labs",
            "10": "Maclaurin / Lobby 10",
            "7": "Rogers / Lobby 7",
        }
    )
    nodes = plan["nodes"]
    edges = plan["edges"]
    stops_by_code = plan["stops"]
    for f, filename in [
        ("reg", "InstrumentSans-Medium"),
        ("bold", "InstrumentSansCaption-SemiBold"),
        ("title", "BarlowCondensed-SemiBold"),
    ]:
        pdfmetrics.registerFont(TTFont(f, str(fonts / (filename + ".ttf"))))

    def cx(u):
        return mleft + (u - mx) * scale

    def cy(v):
        return mtop + (v - my) * scale

    def xy(p):
        return cx(p[0]), cy(p[1])

    def pt(n):
        return xy(nodes[n])

    def rgb(s):
        return HexColor(s)

    def fill(s):
        canvas.setFillColor(rgb(s))

    def stroke(s, w=0.7):
        canvas.setStrokeColor(rgb(s))
        canvas.setLineWidth(w)

    def rect(x, y, w, h, color, outline=None, line=0.7):
        if color:
            fill(color)
        if outline:
            stroke(outline, line)
        canvas.rect(x, H - y - h, w, h, fill=bool(color), stroke=bool(outline))

    def line(x, y, a, b, color=edge, w=0.7):
        stroke(color, w)
        canvas.line(x, H - y, a, H - b)

    def circ(x, y, r, color, outline=None, line=0.7):
        if color:
            fill(color)
        if outline:
            stroke(outline, line)
        canvas.circle(x, H - y, r, fill=bool(color), stroke=bool(outline))

    def poly(rings, color, outline=None, width=0.75, mapper=lambda p: p):
        path = canvas.beginPath()
        for ring in rings:
            if not ring:
                continue
            for i, p in enumerate(ring):
                x, y = mapper(p)
                (path.moveTo if i == 0 else path.lineTo)(x, H - y)
            path.close()
        if color:
            fill(color)
        if outline:
            stroke(outline, width)
        canvas.drawPath(path, fill=bool(color), stroke=bool(outline), fillMode=0)

    def tw(t, f, s):
        return pdfmetrics.stringWidth(t, f, s)

    def txt(x, y, t, sz=11, font="reg", col=ink, align="l", rotate=0):
        canvas.saveState()
        canvas.translate(x, H - y)
        canvas.rotate(rotate)
        canvas.setFont(font, sz)
        fill(col)
        {"l": canvas.drawString, "r": canvas.drawRightString, "c": canvas.drawCentredString}[align](
            0, 0, t
        )
        canvas.restoreState()
        return tw(t, font, sz)

    def ext(x, y, t, url, sz=10):
        w = txt(x, y, t, sz, "bold", teal)
        line(x, y + 1.8, x + w, y + 1.8, "#99B7BC", 0.5)
        canvas.linkURL(url, (x, H - y - 3, x + w, H - y + sz), relative=0, thickness=0)
        return x + w

    def bookmark(x, y, w, h, dest):
        canvas.linkRect("", dest, (x, H - y - h, x + w, H - y), relative=0, thickness=0)

    def order(b):
        a, n, z = re.match(r"([A-Z]*)(\d+)([A-Z]*)", b).groups()
        return a, int(n), z

    def marker(x, y, b, join, r=10):
        r = max(r, tw(b, "bold", 11.3) * 0.5 + 3.3)
        circ(x, y, r + 1.3, white)
        circ(x, y, r, gold if join else white, ink, 1.35)
        txt(x, y + 3.9, b, 11.3, "bold", ink, "c")
        return r + 1.3

    def maplabel(u, v, t, deg=0, sz=9.1, col=muted):
        txt(cx(u), cy(v), t, sz, "bold", col, "c", deg)

    def basemap():
        # Vector background at the same scale and registration for all sheets.
        canvas.beginForm("ground", 0, 0, W, H)
        canvas.saveState()
        canvas.setLineJoin(1)
        canvas.setLineCap(1)
        path = canvas.beginPath()
        path.rect(mleft, H - mtop - mh, mw, mh)
        canvas.clipPath(path, stroke=0, fill=0)
        rect(mleft, mtop, mw, mh, paper2)
        for k, color in [
            ("drives", "#ECECE5"),
            ("walks", "#FAFAF7"),
            ("footpaths", "#FFFFFC"),
            ("roads", "#FFFFFF"),
            ("islands", "#E2EFE2"),
        ]:
            for part in ground[k]:
                poly(part, color, "#DEE3DE", 0.45, xy)
        for a, b, r in ground["trees"]:
            circ(cx(a), cy(b), min(3.3, max(1.9, r * 0.75)), "#CFE1D2")
        for b in plan["footprints"]:
            poly(b["rings"], "#E1E8EA", "#9AAFB5", 0.65, xy)
        # Labels in open spaces.
        for args in [
            (-35.6, 56, "MASS. AVE.", 89),
            (194, -198, "VASSAR STREET", 9.4),
            (576, -147, "MAIN STREET", -30),
            (457.8, 47, "AMES STREET", 90),
            (536, 105, "AMHERST STREET"),
            (326, 200, "MEMORIAL DRIVE"),
            (112, 90, "KILLIAN"),
            (112, 100, "COURT"),
            (405, 41, "EAST"),
            (405, 51, "CAMPUS"),
            (341, 56, "McDERMOTT", 0, 8.6),
            (341, 65, "COURT", 0, 8.6),
            (267, 38, "EASTMAN", 0, 8.6),
            (267, 47, "COURT", 0, 8.6),
            (389, -107, "HOCKFIELD", 0, 8.6),
            (389, -98, "COURT", 0, 8.6),
        ]:
            maplabel(*args)
        canvas.restoreState()
        rect(mleft, mtop, mw, mh, None, "#B6C8C8", 0.75)
        canvas.endForm()

    def header(lev, heading):
        txt(left, 33, "OPEN CAMBRIDGE", 15.4, "title", teal)
        line(left + 106, 22, left + 106, 34, "#A3B6BB", 1.2)
        txt(left + 117, 33, "MIT   /   INTERIOR ATLAS", 10.8, "bold", mid)
        txt(left, 81, heading, 44, "title")
        line(left + 261, 22, left + 261, 34, "#A3B6BB", 1.2)
        txt(left + 272, 33, "01   CAMPUS OVERVIEW", 10.8, "bold", teal)
        line(left + 272, 36, left + 392, 36, "#9FBBBC", 0.55)
        bookmark(left, 11, 394, 30, "overview")
        x = 601
        for i, (key, h, t) in enumerate(SHEETS):
            here = key == lev
            x1 = x + i * 100
            line(x1, 29, x1 + 87, 29, teal if here else edge, 3.5 if here else 1.3)
            txt(x1, 52, f"{i + 2:02}", 13, "bold", teal if here else mid)
            tt = h if key.startswith("upper") else t
            txt(x1, 76, tt, 10.95 if key.startswith("upper") else 13.4, "bold", teal if here else ink)
            if not here:
                bookmark(x1, 24, 91, 60, key)

    def legend(lev, route):
        y = 688
        line(left + 2, y, left + 29, y, route, 4)
        txt(left + 39, y + 3.7, ("Tunnel" if lev == "lower" else "Corridor"), 11.4, "bold")
        if lev == "main":
            rect(123, y - 6, 16, 12, "#FFE1CD", "#AA6246", 1.2)
            txt(148, y + 3.7, "Room study", 11.4, "bold")
        if lev == "lower":
            line(127, y, 154, y, teal, 4)
            txt(164, y + 3.7, "Basement", 11.4, "bold")
        marker(249, y, "6", False, 9)
        txt(267, y + 3.7, "Building", 11.4, "bold")
        marker(353, y, "7", True, 9)
        txt(371, y + 3.7, "Level change", 11.4, "bold")
        rect(489, y - 7.5, 19, 14, "#E1E8EA", "#9AAFB5")
        txt(517, y + 3.7, "Building outline", 11.4, "bold")
        x = 719
        span = 50 * scale
        rect(x, y - 1, span, 4, ink)
        rect(x + span, y - 1, span, 4, None, ink)
        for i, t in enumerate(("0", "50", "100 m")):
            txt(x + i * span, y - 6, t, 9.7, "bold", mid, "c")
        # EPSG:2249 grid north in the local Infinite Corridor frame
        x, y = 889, 689
        canvas.saveState()
        canvas.translate(x, H - y)
        canvas.rotate(-24.47)
        canvas.translate(0, -H)
        poly([[(0, -12), (-6, 10), (0, 6), (6, 10)]], ink)
        poly([[(0.4, -6), (0.4, 5), (4, 8)]], white)
        canvas.restoreState()
        txt(x + 8, y - 14, "N", 9.4, "bold", ink, "c")

    def sources(lev=None):
        line(left, 717, right, 717, "#ADC2C4", 0.8)
        txt(left, 739, "Sources", 10.8, "bold")
        x = ext(
            left + 52,
            739,
            "MIT tunnel map (2023)",
            "https://web.mit.edu/Facilities/maps/mit_Tunnel_map.pdf",
        )
        x = ext(
            x + 16,
            739,
            "MIT circulation diagrams (2023, p. 2)",
            "https://web.mit.edu/Facilities/maps/mit-accessibility-bw.pdf#page=2",
        )
        x = ext(
            x + 16,
            739,
            "MIT campus index (2026)",
            "https://web.mit.edu/facilities/maps/campusmap_index.pdf",
        )
        x = ext(
            x + 16,
            739,
            "Cambridge GIS buildings",
            "https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_buildings",
        )
        x = ext(
            x + 16,
            739,
            "Street data",
            "https://github.com/burhanazeem/open-cambridge/blob/main/STREETS.md",
        )
        x = ext(x + 16, 739, "MIT markers", "https://whereis.mit.edu/")
        x = ext(x + 16, 739, "Color campus map", "https://web.mit.edu/facilities/maps/campus_map.pdf")
        if lev == "main":
            x = ext(x + 16, 739, "Stata Center", "https://www.csail.mit.edu/about/stata-center")
        txt(right, 739, "27 DEC 2026", 10.1, "bold", mid, "r")
        xx = txt(
            left,
            758,
            "Selected corridors only. Routes and level changes are approximate. Check current access with MIT.",
            10.3,
            "reg",
            mid,
        )
        t = "MIT construction notice"
        sx = left + xx + 14
        x = ext(sx, 758, t, BULLETIN, 10.3)
        tt = "reports closures at entrances to Building 39 from adjoining buildings."
        if x + 4 + tw(tt, "reg", 10.3) >= right - 61:
            raise ValueError("Construction notice overflow")
        txt(x + 4, 758, tt, 10.3, "reg", mid)
        txt(right, 758, "17 × 11 in", 10.1, "reg", mid, "r")

    def labelmap(lev, stops, joins, route):
        canvas.doForm("ground")
        lines = []
        if lev == "main":
            for node, room in plan["rooms"].items():
                x, y = pt(node)
                y -= room["corridorZ"] * scale
                w = room["width"] * scale
                d = room["length"] * scale
                rect(x - w * 0.5, y - d * 0.5, w, d, "#FFE1CD", "#AA6246", 1.4)
            maplabel(299, -163.7, "STUDENT STREET", 0, 8.3, ink)
        for a, b, s in edges:
            if nodes[a][2] != lev or nodes[b][2] != lev:
                continue
            lines.append([*pt(a), *pt(b), s])
        for w, col in [(6.8, white), (4.1, route)]:
            for x, y, a, b, s in lines:
                line(x, y, a, b, teal if w == 4.1 and s == "basement" else col, w)
        labels = []
        if lev == "main":
            maplabel(112, 31, "INFINITE CORRIDOR", 0, 9.2, teal)
        for b in stops:
            n = stops_by_code[b][lev]
            x, y = pt(n)
            # Shift a few badges along their lines without moving the graph.
            if b == "33" and lev in ("main", "north2", "upper3"):
                y += 10
            if b == "37" and lev == "north2":
                x -= 10
            if b == "39" and lev == "north2":
                x += 5
            if b == "3" and lev == "upper2":
                y += 9
            if b == "37" and lev == "upper2":
                x -= 4
            if b == "55" and lev == "lower":
                y -= 4
            if b == "54" and lev == "lower":
                x -= 2
            r = marker(x, y, b, bool(joins[b]))
            if len(joins[b]) == 1:
                bookmark(x - r + 0.5, y - r + 0.5, 2 * r - 1, 2 * r - 1, next(iter(joins[b])))
            for xx, yy, rr, bb in labels:
                if math.hypot(x - xx, y - yy) < r + rr:
                    raise ValueError(f"Adjust overlapping labels {bb} and {b} on {lev}.")
            labels.append((x, y, r, b))

    def index(lev, stops, joins):
        txt(sx, 126, f"{len(stops)} building codes", 23, "title")
        txt(right, 126, "TO SHEET", 9.6, "bold", mid, "r")
        line(sx, 137, right, 137, ink, 1.1)
        row = min(21, (bottom - 140) / len(stops))
        size = min(11.5, row * 0.7)
        for i, b in enumerate(stops):
            y = 139 + (i + 0.5) * row
            txt(sx, y + size * 0.34, b, size, "bold", teal)
            name = buildings[b].split(" / ")[0] if lev != "main" else buildings[b]
            if lev == "main" and b == "32":
                name = "Stata / Student Street"
            fs = min(size, 148 / tw(name, "reg", 1))
            if fs < 9:
                raise ValueError(f"Shorten the sidebar name for {b}.")
            txt(sx + 30, y + size * 0.34, name, fs)
            if i < len(stops) - 1:
                line(sx, y + 0.5 * row, right, y + 0.5 * row, edge, 0.5)
            ar = sorted(joins[b], key=lambda lev: NUMBER[lev])
            for j, k in enumerate(ar):
                x = right - 22 * (len(ar) - 1 - j) - 9
                txt(x, y + size * 0.34, f"{NUMBER[k]:02}", size, "bold", teal, "c")
                line(x - 7, y + size * 0.34 + 1.7, x + 7, y + size * 0.34 + 1.7, "#99B7BC", 0.55)
                bookmark(x - 10, y - 0.45 * row, 20, 0.9 * row, k)
        txt(sx, 680, "Select a sheet number to change levels.", 10.65, "bold", ink)
        txt(
            sx,
            696,
            "Room outlines and transfers are estimates."
            if lev == "main"
            else "Gold marks the building. Transfer points vary.",
            10.1,
            "reg",
            mid,
        )

    def opening():
        canvas.bookmarkPage("overview")
        canvas.addOutlineEntry("Campus coverage", "overview")
        canvas.setLineCap(1)
        canvas.setLineJoin(1)
        txt(left, 33, "OPEN CAMBRIDGE", 15.4, "title", teal)
        line(left + 106, 22, left + 106, 34, "#A3B6BB", 1.2)
        txt(left + 117, 33, "CAMBRIDGE, MA   /   CAMPUS STUDY", 10.8, "bold", mid)
        txt(left, 83, "MIT interior atlas", 48, "title")
        txt(
            left + 350,
            49,
            f"The virtual walk links {len(coverage.connected)} building codes to Lobby 7.",
            18,
            "bold",
        )
        txt(
            left + 350,
            75,
            "Choose a filled code to open a floor map, or a pale green code for the visitor drawings index.",
            12.7,
            "reg",
            mid,
        )
        txt(right, 33, "01   /   OVERVIEW", 11, "bold", teal, "r")
        x0, y0 = left, 108
        w, h = right - left, 434
        factor = w / 2800

        def q(point):
            u, v = point
            return x0 + (u + 1470) * factor, y0 + (v + 716) * factor

        canvas.saveState()
        clip = canvas.beginPath()
        clip.rect(x0, H - y0 - h, w, h)
        canvas.clipPath(clip, stroke=0, fill=0)
        rect(x0, y0, w, h, "#F1F4EC")
        for k, color, bdr in [
            ("rivers", "#CBE6ED", None),
            ("streets", "#FFFFFF", None),
            ("land", "#DDE3E5", "#CBD2D3"),
        ]:
            for rings in base[k]:
                poly(rings, color, bdr, 0.22, q)

        def label(u, v, t, sz=11, deg=0, col="#5C7777"):
            txt(*q([u, v]), t, sz, "bold", col, "c", deg)

        label(0, 293, "CHARLES RIVER", 11.4, 0, "#4F7486")
        label(-1130, -378, "CAMBRIDGEPORT", 10.4)
        label(912, -242, "KENDALL SQUARE", 10.4)
        label(-714, 48, "BRIGGS FIELD", 9.4)
        label(-104, 215, "MEMORIAL DRIVE", 8.5)
        label(777, 212, "MEMORIAL DRIVE", 8.5)
        label(-192, -351, "MASS. AVE.", 9.1, -64)
        label(935, -110, "MAIN STREET", 9.2)
        label(-906, -104, "VASSAR STREET", 8.8, 0)
        labels = []
        colors = {"connected": teal, "separate": separate_color, NO_DRAWING: "#4D6276"}

        def markerlabel(x, y, b, size):
            has = b in stops_by_code
            cs = colors[coverage.status(b)]
            study = b in studies and not has
            color = white if has else teal if study else cs
            wd = tw(b, "bold", size) + 3.7
            rect(x - wd / 2, y - 5.3, wd, 10.6, cs if has else "#C1E9DE" if study else "#FFFEFC")
            txt(x, y + 3.05, b, size, "bold", color, "c")

        places = {b["id"]: q(b["xz"]) for b in codes}

        def overlap(rect1, rect2, d=1.1):
            x, y, w, h = rect1
            u, v, a, t = rect2
            return abs(x - u) < (w + a) / 2 + d and abs(y - v) < (h + t) / 2 + d

        def nearby(b):
            return sum(math.dist(places[b], loc) < 21 for loc in places.values())

        def intersects(line1, line2):
            x, y, X, Y = line1
            u, v, U, V = line2

            def orient(x, y, X, Y, u, v):
                return (X - x) * (v - y) - (Y - y) * (u - x)

            return (
                orient(x, y, X, Y, u, v) * orient(x, y, X, Y, U, V) < 0
                and orient(u, v, U, V, x, y) * orient(u, v, U, V, X, Y) < 0
            )

        anchors = {b: [x, y, 1.6, 1.6] for b, (x, y) in places.items()}
        leads = []
        fixed = {}
        # Place dense clusters first. Try the marker itself, then progressively
        # wider orbits. Keep text clear of other markers and reject crossed leaders.
        for b in sorted(places, key=lambda b: (-nearby(b), b not in stops_by_code, order(b))):
            x, y = places[b]
            fs = 9.4 if b in stops_by_code else 8.8
            wd = tw(b, "bold", fs) + 3.8
            hgt = 10.6
            offsets = [(0, 0)]
            for i in range(1, 14):
                for j in range(16):
                    angle = math.pi * j / 8
                    offsets.append(
                        (math.cos(angle) * (wd * 0.5 + 4 * i), math.sin(angle) * (hgt * 0.5 + 4 * i))
                    )
            candidates = []
            for dx, dy in offsets:
                px, py = x + dx, y + dy
                r = (px, py, wd, hgt)
                if not x0 + wd / 2 + 2 < px < x0 + w - wd / 2 - 2 or not y0 + 6 < py < y0 + h - 6:
                    continue
                if any(overlap(r, u) for u in labels):
                    continue
                if any(overlap(r, u, 0.7) for code, u in anchors.items() if code != b):
                    continue
                if any(intersects((x, y, px, py), other) for other in leads):
                    continue
                if not dx and not dy:
                    candidates = [(0, px, py)]
                    break
                dist = math.sqrt(dx**2 + dy**2)
                for ax, ay, bx, by in leads:
                    if any(
                        overlap(r, (ax * (1 - t) + bx * t, ay * (1 - t) + by * t, 1, 1), 0.1)
                        for t in (0.2, 0.4, 0.6, 0.8)
                    ):
                        dist += 50
                candidates.append((dist, px, py))
                if len(candidates) >= 10:
                    break
            if not candidates:
                raise ValueError(f"No clear position for {b} on the overview")
            _, px, py = min(candidates)
            if (x, y) != (px, py):
                leads.append((x, y, px, py))
            labels.append((px, py, wd, hgt))
            fixed[b] = (px, py, fs)
        for x, y, px, py in leads:
            line(x, y, px, py, white, 1.7)
            line(x, y, px, py, mid, 0.62)
            circ(x, y, 1.05, ink, white, 0.4)
        for b, (x, y, sz) in fixed.items():
            markerlabel(x, y, b, sz)
            if b in studies and b not in stops_by_code:
                width = tw(b, "bold", sz) + 3.7
                bookmark(x - width / 2, y - 5.3, width, 10.6, "directory")
            if b in stops_by_code:
                target = "main" if "main" in stops_by_code[b] else min(stops_by_code[b], key=NUMBER.get)
                width = tw(b, "bold", sz) + 3.7
                bookmark(x - width / 2, y - 5.3, width, 10.6, target)
        canvas.restoreState()
        rect(x0, y0, w, h, None, "#B6C8C8", 0.75)
        # Locator key
        for x, k, lab in [
            (left + 10, "7", f"{len(coverage.connected)} linked to Lobby 7"),
            (left + 178, "24", f"{len(coverage.standalone)} drawn separately"),
            (left + 333, "W7", f"{len(coverage.gaps & studies.keys())} visitor study only"),
            (left + 487, "42C", f"{len(coverage.gaps - studies.keys())} gaps"),
        ]:
            markerlabel(x, 565, k, 9.2)
            txt(x + 18, 569, lab, 11.4, "bold", ink)
        txt(
            right,
            569,
            f"{len(codes)} codes include towers, annexes and affiliated sites. Positions are approximate.",
            11.1,
            "reg",
            mid,
            "r",
        )
        # A visual contents row with named internal PDF destinations.
        y = 604
        txt(left, y, "Select a drawing", 19, "title")
        txt(
            right,
            y,
            f"{len(stops_by_code)} codes drawn   /   {sum(len(st) for st in stops_by_code.values())} stops across six levels",
            11.2,
            "bold",
            mid,
            "r",
        )
        span = (right - left + 14) / len(SHEETS)
        for i, (level, heading, _) in enumerate(SHEETS):
            x = left + span * i
            n = sum(level in g for g in stops_by_code.values())
            col = tunnel if level == "lower" else teal
            line(x, 616, x + span - 14, 616, col, 2)
            txt(x, 640, f"{NUMBER[level]:02}", 16, "title", col)
            title = {"lower": "Basement", "main": "Floor 1", "north2": "North 2"}.get(level, heading)
            txt(x + 26, 640, title, 13.5, "bold")
            txt(x + 26, 658, f"{n} building codes", 11, "reg", mid)
            bookmark(x, 614, span - 11, 49, level)
        rect(944, 671, 245, 38, "#E1F4ED")
        txt(958, 695, "08    Visitor drawings index", 13, "bold", teal)
        txt(1176, 695, str(len(studies)), 13, "bold", teal, "r")
        bookmark(944, 671, 245, 38, "directory")
        txt(left, 687, "How to read the floors", 11.5, "bold")
        txt(
            left + 139,
            687,
            "MIT labels the North Group one floor higher than the Main Group on the paired upper sheets. Separate lines indicate gaps in the drawings.",
            11.3,
            "reg",
            mid,
        )
        connected, standalone, separate = coverage.connected, coverage.standalone, coverage.separate
        details = [
            f"{b} ({', '.join(f'{NUMBER[k]:02}' for k in sorted(keys, key=NUMBER.get))})"
            for b, keys in sorted(separate.items())
            if b in connected
        ]
        note = "Building 24 appears on separate paths." if "24" in standalone else ""
        if details == ["33 (05)"] and "24" in standalone:
            note = "Building 24 and the section of Building 33 on sheet 05 have no modeled connection to Lobby 7. You can reach the other drawn levels of 33."
        elif details:
            note += " Other isolated sections by building and sheet include " + ", ".join(details) + "."
        txt(left + 139, 704, note, 10.9, "reg", mid)
        sources()
        canvas.showPage()

    canvas = Canvas(str(out), pagesize=(W, H), pageCompression=1, invariant=1)
    canvas.setTitle("MIT interior atlas | Open Cambridge")
    canvas.setAuthor("Open Cambridge")
    canvas.setSubject("Selected pedestrian connections, Cambridge, Massachusetts")
    canvas.setCreator("Open Cambridge")
    basemap()
    opening()
    for lev, heading, _ in SHEETS:
        route = tunnel if lev == "lower" else teal
        canvas.bookmarkPage(lev)
        canvas.addOutlineEntry(heading, lev)
        canvas.setLineCap(1)
        canvas.setLineJoin(1)
        stops = sorted([b for b in stops_by_code if lev in stops_by_code[b]], key=order)
        joins = defaultdict(set)
        for a, b, s in edges:
            if nodes[a][2] == nodes[b][2]:
                continue
            if nodes[a][2] == lev:
                joins[nodes[a][3]].add(nodes[b][2])
            if nodes[b][2] == lev:
                joins[nodes[b][3]].add(nodes[a][2])
        if set(joins) - set(stops) or any(len(g) > 3 for g in joins.values()):
            raise ValueError(f"Check the transfer column for {lev}")
        header(lev, heading)
        labelmap(lev, stops, joins, route)
        index(lev, stops, joins)
        legend(lev, route)
        sources(lev)
        canvas.showPage()
    canvas.bookmarkPage("directory")
    canvas.addOutlineEntry("Visitor drawings index", "directory")
    txt(left, 35, "OPEN CAMBRIDGE   /   MIT INTERIORS", 13, "bold", teal)
    txt(right, 35, "08   /   INDEX", 11, "bold", teal, "r")
    txt(left, 83, "Visitor drawings", 43, "title")
    txt(left + 343, 60, f"{len(studies)} drawings of selected rooms, floors and shared spaces", 16, "bold")
    txt(left + 343, 83, "Find a code under Highlights in the viewer. A 3D tag marks a separate space you can walk through.", 12, "reg", mid)
    count = math.ceil(len(studies) / 3)
    stride = (right - left + 18) / 3
    step = min(24, 601 / count)
    for index, code in enumerate(sorted(studies, key=order)):
        column, row = divmod(index, count)
        x, y = left + column * stride, 115 + step * row
        if row == 0:
            line(x, 105, x + stride - 18, 105, teal, 1.5)
        rect(x, y, 49, step - 3, "#DAEEE9")
        size = min(11.6, (stride - 148) / tw(studies[code], "reg", 1))
        txt(x + 24, y + step / 2 + 2, code, 11, "bold", teal, "c")
        txt(x + 59, y + step / 2 + 2, studies[code], size, "reg")
        if code in rooms:
            txt(x + stride - 74, y + step / 2 + 2, "3D", 10, "bold", separate_color)
        line(x + 54, y + step - 1, x + stride - 18, y + step - 1)
    line(left, 728, right, 728, teal, 1.35)
    txt(left, 751, "01   Campus map", 12, "bold", teal)
    bookmark(left, 733, 132, 32, "overview")
    txt(right, 751, "Views span different dates. Check the source notes for each drawing. No building access or current conditions implied.", 11.5, "reg", mid, "r")
    canvas.showPage()
    canvas.save()
