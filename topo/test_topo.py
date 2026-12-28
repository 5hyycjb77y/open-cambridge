import csv
import json
import struct
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build  # noqa: E402

DATES = build.DATES


class MapHistory(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.outlines = build.read("outlines.json")["buildings"]
        cls.dates = build.read("dates.json")
        cls.sheets = build.table(HERE / "sheets.csv")
        cls.matches = build.table(HERE / "matches.csv")

    def test_projection(self):
        # Reference values from PROJ, EPSG:2249 to EPSG:4269
        for (x, y), (lon, lat) in REFERENCE.items():
            a, b = build.degrees(x, y)
            self.assertAlmostEqual(a, lon, 6)
            self.assertAlmostEqual(b, lat, 6)

    def test_outlines_are_closed_shapes_inside_the_scans(self):
        grid = self.dates["scan_grid"]
        for date in DATES:
            self.assertEqual([r[0] for r in self.outlines[date]],
                             [f"{date}-{i:03}" for i in range(1, len(self.outlines[date]) + 1)])
            for name, symbol, _, area, rings in self.outlines[date]:
                self.assertIn(symbol, ("solid", "hatched", "outline"))
                self.assertGreaterEqual(area, 40, name)
                for ring in rings:
                    self.assertGreaterEqual(len(ring), 6, name)
                    self.assertEqual(len(ring) % 2, 0, name)
                    for x, y in zip(ring[::2], ring[1::2]):
                        east = (761000 + x / 10) * build.FOOT - grid["west_m"]
                        south = grid["north_m"] - (2963000 + y / 10) * build.FOOT
                        self.assertTrue(0 < east < grid["width"] * 2 and 0 < south < grid["height"] * 2, name)
                shoelace = sum(self.area(r) * (1 if i == 0 else -1) for i, r in enumerate(rings))
                self.assertAlmostEqual(shoelace, area, delta=max(2, area * .02), msg=name)

    @staticmethod
    def area(ring):
        xy = list(zip(ring[::2], ring[1::2]))
        total = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(xy, xy[1:] + xy[:1]))
        return abs(total) / 200 * build.FOOT ** 2

    def test_links_between_dates_agree(self):
        rows = {r["id"]: r for r in self.matches}
        for r in self.matches:
            for date in DATES:
                other = r[f"same_{date}"]
                if other:
                    self.assertEqual(rows[other][f"same_{r['map_date']}"], r["id"])
            self.assertEqual(bool(r["building_row"]), r["today"] == "same", r["id"])

    def test_each_link_is_a_direct_outline_match(self):
        try:
            import match
        except ModuleNotFoundError as e:
            if e.name == "shapely":
                self.skipTest("Install requirements.txt to recompute historical outline matches")
            raise
        rings = {r[0]: match.polygon(r[4]) for date in DATES for r in self.outlines[date]}
        for r in self.matches:
            for date in DATES:
                other = r[f"same_{date}"]
                if other and date > r["map_date"]:
                    self.assertGreaterEqual(match.likeness(rings[r["id"]], rings[other]), match.SAME,
                                            (r["id"], other))

    def test_exported_areas_match_the_csv_and_stored_rings(self):
        features = {f["id"]: f["properties"] for f in build.read("buildings.geojson")["features"]}
        sizes = {r["id"]: int(r["area_sq_m"]) for r in self.matches}
        for date in DATES:
            for name, _, _, _, rings in self.outlines[date]:
                area = self.area(rings[0]) - sum(self.area(r) for r in rings[1:])
                self.assertEqual(sizes[name], round(area), name)
                self.assertEqual(features[name]["area_sq_m"], sizes[name], name)

    def test_year_leads_point_to_a_real_conflict(self):
        evidence = {"1943": 1943, "1949": 1949, "1956": 1956, "1970": 1971, "1978": 1979}
        for r in build.table(HERE / "year-leads.csv"):
            self.assertGreater(int(r["assessed_year_built"]), evidence[r["earliest_map_date"]])

    def test_every_drawn_sheet_has_a_date_and_source(self):
        listed = {r["usgs_scan"]: r for r in self.sheets}
        self.assertEqual(len(self.sheets), 101)
        for date in self.dates["dates"]:
            for sheet in date["sheets"]:
                self.assertEqual(listed[sheet]["map_date"], date["key"])
                self.assertEqual(listed[sheet]["drawn_here"], "yes")
        self.assertEqual({s for d in self.dates["dates"] for s in d["sheets"]},
                         {r["usgs_scan"] for r in self.sheets if r["drawn_here"] == "yes"})
        for r in self.sheets:
            self.assertTrue(r["source"].startswith("https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/"))

    def test_only_building_maps_have_outlines(self):
        self.assertEqual([d["key"] for d in self.dates["dates"] if d["buildings"]], list(DATES))

    def test_scans_match_the_grid(self):
        grid = self.dates["scan_grid"]
        for date in self.dates["dates"]:
            head = (HERE / "scans" / f"{date['key']}.webp").read_bytes()[:30]
            self.assertEqual((head[:4], head[8:16]), (b"RIFF", b"WEBPVP8 "))
            width, height = struct.unpack("<HH", head[26:30])
            self.assertEqual((width & 0x3fff, height & 0x3fff), (grid["width"], grid["height"]))

    def test_every_drawn_sheet_can_be_placed(self):
        fits = build.read("street-fit.json")
        for r in self.sheets:
            if r["drawn_here"] != "yes":
                continue
            if r["map_date"] in fits:
                self.assertEqual(fits[r["map_date"]]["sheet"], r["usgs_scan"])
            else:
                self.assertLess(abs(float(r["shift_east_m"])) + abs(float(r["shift_north_m"])), 20)
        self.assertEqual(len(fits["1886"]["corners"]), 20)

    def test_maps_from_other_sources_fit_their_images(self):
        guide = (HERE / "OTHER-MAPS.md").read_text(encoding="utf-8")
        fitted = [m for m in build.all_maps() if "grid" in m]
        self.assertEqual({m["key"] for m in fitted}, {p.stem for p in (HERE / "fits").glob("*.json")})
        for m in fitted:
            fit = build.read(f"fits/{m['key']}.json")
            grid, size = fit["grid"], fit["grid"]["metres_per_pixel"]
            if "hosted" in fit:
                self.assertRegex(fit["hosted"]["url"], r"^https://\S+\.tif$")
                self.assertRegex(fit["hosted"]["sha256"], r"^[0-9a-f]{64}$")
                continue
            data = (HERE / "scans" / f"{m['key']}.tif").read_bytes()
            self.assertLess(len(data), 50e6, "GitHub warns about files over 50 MB")
            self.assertIn(b"LAYOUT=IFDS_BEFORE_DATA", data[:400])
            at, = struct.unpack("<I", data[4:8])
            count, = struct.unpack("<H", data[at:at + 2])
            rows = [struct.unpack("<HHI4s", data[at + 2 + i * 12:at + 14 + i * 12]) for i in range(count)]
            tags = {tag: struct.unpack("<H2x" if kind == 3 else "<I", value)[0] for tag, kind, _, value in rows}
            self.assertEqual((tags[256], tags[257]), (grid["width"], grid["height"]))
            corner, scale = (struct.unpack(f"<{n}d", data[tags[t]:tags[t] + 8 * n]) for t, n in ((33922, 6), (33550, 3)))
            self.assertEqual(corner[3:5], (grid["west_m"], grid["north_m"]))
            self.assertAlmostEqual(scale[0], size)
            for sheet in fit["sheets"]:
                left, top, right, bottom = sheet["area"]
                places = [tuple(c["at"]) for c in sheet["corners"]]
                self.assertEqual(len(places), len(set(places)))
                self.assertIn(f"| {sheet['name']} | {len(places)} |", guide)
                for c in sheet["corners"]:
                    x, y = c["pixel"]
                    self.assertTrue(left < x < right and top < y < bottom, c)
                    east, south = c["at"][0] - grid["west_m"], grid["north_m"] - c["at"][1]
                    self.assertTrue(0 < east < grid["width"] * size and 0 < south < grid["height"] * size, c)

    def test_linked_words_are_in_the_note(self):
        for m in build.read("other-maps.json")["maps"]:
            if "note_link" in m:
                self.assertEqual(m["note"].count(m["note_link"]["text"]), 1, m["key"])

    def test_atlas_sheets_and_points_belong_together(self):
        for file in (HERE / "fits").glob("*-points.csv"):
            name = file.name.removesuffix("-points.csv")
            fit = build.read(f"fits/{name}.json")
            grid, sheets = fit["grid"], {s["name"]: s for s in fit["sheets"]}
            self.assertEqual(len(sheets), len(fit["sheets"]))
            width, height = (grid[k] * grid["metres_per_pixel"] for k in ("width", "height"))
            # One gray pixel for each half metre. Its value is the sheet's place in the list, so 255 sheets at most.
            head = (HERE / "fits" / f"{name}-sheets.png").read_bytes()[:26]
            self.assertEqual(struct.unpack(">IIBB", head[16:]), (width * 2, height * 2, 8, 0))
            self.assertLess(len(sheets), 256)
            used = set()
            for r in build.table(file):
                used |= {r["sheet"], r["other_sheet"]}
                self.assertIn(r["kind"], fit["bend"]["trust_m"])
                self.assertEqual(r["kind"] == "next sheet", bool(r["other_sheet"]))
                for sheet, x, y in ((r["sheet"], r["x"], r["y"]), (r["other_sheet"], r["other_x"], r["other_y"])):
                    if sheet:
                        # The middle of a building cut off by the edge of the page can lie just outside it.
                        across, down = sheets[sheet]["size"]
                        self.assertTrue(-150 < float(x) < across + 150 and -150 < float(y) < down + 150, r)
                if not r["other_sheet"]:
                    self.assertTrue(0 < float(r["east"]) - grid["west_m"] < width and 0 < grid["north_m"] - float(r["north"]) < height, r)
            self.assertLessEqual(used - {""}, set(sheets))

    def test_names_use_known_dates(self):
        keys = {d["key"] for d in self.dates["dates"]}
        for r in build.table(HERE / "places.csv"):
            self.assertIn(r["map_date"], keys)
            self.assertTrue(r["place"] and r["printed_name"])


REFERENCE = {
    (0, 0): (-71.1120098, 42.3779691),
    (-93560, 59255): (-71.1465452, 42.3943404),
    (107578, -23089): (-71.0722385, 42.3714923),
}

if __name__ == "__main__":
    unittest.main()
