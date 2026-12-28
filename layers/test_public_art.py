"""Tests use invented records and no network connection. Run from the repo root."""
from collections import Counter
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import tempfile
import unittest

from layers import public_art as art
from layers.shapes import inside, local

ROOT = Path(__file__).resolve().parents[1]
LON, LAT = -71.1, 42.37
HERE = local(LON, LAT)


def rect(center, half_e, half_n):
    x, y = center
    ring = [x - half_e, y - half_n, x + half_e, y - half_n, x + half_e, y + half_n, x - half_e, y + half_n]
    return [[round(v * 10) for v in ring]]


def ground(**changes):
    """A sidewalk ten feet wide running north and south, with Test St to its east."""
    x, y = HERE
    line = [round(v * 10) for v in (x + 20, y - 300, x + 20, y + 300)]
    streets = {"walks": [rect(HERE, 5, 200)], "roads": [rect((x + 20, y), 14.5, 200)], "lights": [], "trees": [],
               "paths": [["Test St", line]]}
    buildings = changes.pop("buildings", [rect((x - 40, y), 30, 60)])
    return art.Ground(streets | changes, wells=changes.pop("wells", []), buildings=buildings)


def poem(ident="CAC.POEM.900", **extra):
    row = {"poem_id": ident, "title": "Test Lines", "author": "A Poet", "contest_year": "2020",
           "poem_text": "First line here,\nsecond line \u2014 there.", "poem_installed_date": "2021-05-04T00:00:00.000",
           "status": "Displayed", "condition": "Good Condition", "date_of_last_visit": "2025-05-21T00:00:00.000",
           "location_description": "Poem on Test Street near the door.", "latitude": str(LAT), "longitude": str(LON),
           "sitecore_photo_url": "https://www.cambridgema.gov/-/media/test.jpg"}
    row.update(extra)
    return {k: v for k, v in row.items() if v is not None}


def work(fid=1, number="T.1", lon=LON, lat=LAT, **extra):
    fields = {"Accession_Number": number, "List_Title": "Test Work", "Artist_Full_Name": "An Artist", "Art_Year": 1999,
              "Website_Category": "Sculpture", "Object_Type": "Metal", "Detailed_Materials": "Steel ", "Dimensions": '72""(h)',
              "Interior_Exterior": "Exterior", "Temporary_Permanent": "Permanent", "Location": "Test Park",
              "Latitude": lat, "Longitude": lon, "Photo_Website_URL": "https://www.cambridgema.gov/-/media/work.jpg"}
    return {"id": fid, "geometry": {"type": "Point", "coordinates": [lon, lat]}, "properties": fields | extra}


class PublicArtTests(unittest.TestCase):
    def build(self, poems=(), works=(), on=None):
        with tempfile.TemporaryDirectory() as tmp:
            rows, layer = Path(tmp) / "poems.json", Path(tmp) / "art.geojson"
            rows.write_text(json.dumps(list(poems)), encoding="utf-8")
            layer.write_text(json.dumps({"features": list(works)}), encoding="utf-8")
            return art.build(rows, layer, "2026-12-27", ground=on or ground())

    def test_projection_agrees_with_the_city_grid(self):
        # Cambridge City Hall's front door, checked against the City address list.
        first, second = local(-71.1, 42.37), local(-71.1, 42.371)
        # A thousandth of a degree of latitude is 364.5 feet here.
        self.assertAlmostEqual(math.dist(first, second), 364.5, delta=0.5)
        self.assertEqual(self.build([poem()])["poems"][0]["point"], [round(v, 1) for v in HERE])

    def test_poem_words_line_breaks_and_dashes_are_quoted_exactly(self):
        record = self.build([poem(poem_text="One \u2014 two,\r\n\r\n  three")])["poems"][0]
        self.assertEqual(record["poem_text"], "One \u2014 two,\n\n  three")

    def test_a_panel_lies_on_the_sidewalk_and_reads_from_the_expected_side(self):
        record = self.build([poem()])["poems"][0]
        slab, street = record["slab"], ground().streets
        self.assertEqual((slab["reads"], slab["street"]), ("assumed", "Test St"))
        # The street is east. Reading with the street on the left means facing south.
        self.assertAlmostEqual(slab["up"], 180, delta=1)
        walk = art.pairs(street["walks"][0][0])
        (x, y), (across, along) = slab["at"], slab["size"]
        for a in (-0.48, 0.48):
            for b in (-0.48, 0.48):
                self.assertTrue(inside((x + a * across, y + b * along), walk))
        self.assertLessEqual(slab["moved_ft"], art.SEARCH_FT)
        self.assertFalse(inside(record["marker"], art.pairs(street["roads"][0][0])))

    def test_a_panel_keeps_clear_of_trees_lamps_and_tree_openings(self):
        x, y = HERE
        blocked = ground(trees=[[round(x * 10), round(y * 10), 5]], lights=[[round(x * 10), round((y + 6) * 10)]])
        slab = self.build([poem()], on=blocked)["poems"][0]["slab"]
        (across, along) = slab["size"]
        for post in ((x, y), (x, y + 6)):
            dx, dy = abs(post[0] - slab["at"][0]), abs(post[1] - slab["at"][1])
            self.assertTrue(dx > across / 2 + 0.5 or dy > along / 2 + 0.5)

    def test_filled_and_unmapped_poems_have_no_panel(self):
        data = self.build([poem("CAC.POEM.901", condition=art.FILLED),
                           poem("CAC.POEM.902", latitude=None, longitude=None, poem_installed_date=None)])
        filled, unmapped = data["poems"]
        self.assertIn("point", filled)
        self.assertNotIn("slab", filled)
        self.assertFalse({"point", "slab", "marker", "poem_installed_date"} & unmapped.keys())
        self.assertEqual((data["counts"]["poems_filled_in"], data["counts"]["poems_unmapped"]), (1, 1))

    def test_a_poem_far_from_any_sidewalk_keeps_its_point_without_a_panel(self):
        far = ground(walks=[rect((HERE[0] + 900, HERE[1]), 5, 20)])
        record = self.build([poem()], on=far)["poems"][0]
        self.assertIn("point", record)
        self.assertNotIn("slab", record)

    def test_a_poet_s_age_is_never_requested_or_kept(self):
        self.assertFalse([f for f in art.POEM_FIELDS if "age" in f.split("_")])
        self.assertNotIn("Zq77", json.dumps(self.build([poem(author_age="Zq77")])))

    def test_works_keep_city_fields_and_a_marker_stands_outside_the_wall(self):
        inside_wall = local(LON, LAT)
        data = self.build(works=[work(), work(2, "T.2", Interior_Exterior="Interior")],
                          on=ground(roads=[], buildings=[rect((inside_wall[0] - 25, inside_wall[1]), 30, 60)]))
        outdoor, indoor = data["works"]
        self.assertEqual((outdoor["materials"], outdoor["dimensions"]), ("Steel", '72"(h)'))
        self.assertAlmostEqual(outdoor["marker"][0], inside_wall[0] + 7, delta=0.2)
        self.assertNotIn("marker", indoor)
        self.assertEqual(data["counts"]["works_marker_moved"], 1)

    def test_shared_or_missing_accession_numbers_still_get_their_own_id(self):
        data = self.build(works=[work(1, "T.1"), work(2, "T.1"), work(3, None), work(4, "T.4")])
        self.assertEqual([w["id"] for w in data["works"]], ["T.1-1", "T.1-2", "CAC.row-3", "T.4"])
        self.assertNotIn("accession_number", data["works"][2])

    def test_two_positions_in_one_record_are_reported(self):
        data = self.build(works=[work(Latitude=LAT + 0.0002)])
        self.assertAlmostEqual(data["works"][0]["point_gap_ft"], 73, delta=1)
        self.assertEqual(data["counts"]["works_point_conflict"], 1)

    def test_only_city_links_survive(self):
        good = "https://www.cambridgema.gov/a.jpg"
        self.assertEqual(art.link(" " + good + " "), good)
        for bad in ("", None, "http://www.cambridgema.gov/a.jpg", "https://example.org/a.jpg", "javascript:alert(1)",
                    'https://www.cambridgema.gov/a".jpg', "https://www.cambridgema.gov/a b.jpg", *art.BROKEN):
            self.assertIsNone(art.link(bad), bad)

    def test_an_unexpected_category_stops_the_build(self):
        with self.assertRaises(ValueError):
            self.build(works=[work(Website_Category="Hologram")])


class PublishedDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw = (ROOT / "data/public-art.json").read_bytes()
        cls.data = json.loads(cls.raw)

    def test_the_file_is_compact_deterministic_and_uses_plain_line_endings(self):
        self.assertEqual(art.dumps(self.data), self.raw)
        self.assertNotIn(b"\r", self.raw)

    def test_counts_match_the_records(self):
        poems, works, counts = self.data["poems"], self.data["works"], self.data["counts"]
        self.assertEqual((len(poems), len(works)), (42, 423))
        self.assertEqual((counts["poems_mapped"], counts["poems_drawn"], counts["poems_filled_in"], counts["poems_unmapped"]),
                         (sum("point" in p for p in poems), sum("slab" in p for p in poems), 2, 5))
        self.assertEqual(Counter(w["setting"] for w in works), {"Exterior": 354, "Interior": 69})
        self.assertEqual(Counter(w["term"] for w in works), {"Permanent": 420, "Temporary": 3})
        self.assertEqual(Counter(w["category"] for w in works), self.data["categories"])
        self.assertEqual({p["condition"] for p in poems if "point" not in p}, {"Fabricated/Not stamped"})

    def test_every_position_is_in_the_city_and_every_panel_is_near_its_point(self):
        for record in self.data["poems"] + self.data["works"]:
            for key in ("point", "marker"):
                if key in record:
                    e, n = record[key]
                    self.assertTrue(-12500 < e < 11500 and -9500 < n < 9500, record)
        for p in self.data["poems"]:
            if "slab" in p:
                self.assertLessEqual(math.dist(p["slab"]["at"], p["point"]), art.SEARCH_FT + 0.2)
                self.assertEqual(p["slab"]["reads"] == "photo", p["poem_id"] in art.STREET_SIDE)

    def test_every_joint_fits_and_follows_the_paving_section(self):
        ground = art.Ground.load()
        for poem in self.data["poems"]:
            if "slab" not in poem:
                continue
            slab = poem["slab"]
            i, j, q = slab["walk"], slab["section"], slab["at"]
            angle, rings = ground.cuts.get(i, [(ground.labels[i][2], ground.streets["walks"][i])])[j]
            self.assertTrue(art.covered(q, [[art.pairs(r) for r in rings]]), poem["poem_id"])
            self.assertEqual(angle, slab["curb_rad_e5"])
            self.assertLess(abs(math.remainder(slab["up"] + math.degrees(angle/1e5), 90)), 0.00006)
            radians = math.radians(slab["up"])
            up = (math.sin(radians), math.cos(radians))
            here = ground.around(q, reach=10)
            self.assertTrue(art.fits(q, up, slab["size"], here), poem["poem_id"])
            self.assertTrue(art.fits(poem["marker"], up, (0.66, 0.66), here), poem["poem_id"])
            self.assertTrue(slab["evidence"])
            if slab["reads"] == "photo":
                self.assertIn("photo", poem)
                self.assertNotIn("photo_shows", poem)
        self.assertEqual(self.data["counts"]["poems_read_from_photo"], 27)

    def test_tiny_holes_and_curbs_between_samples_are_not_missed(self):
        here = ground(wells=[rect((HERE[0]+0.5, HERE[1]+0.5), 0.1, 0.1)]).around(HERE)
        self.assertFalse(art.fits(HERE, (0, 1), [4, 4], here))
        self.assertTrue(art.crosses((-4, -1), (4, 1), 2, 2))
        self.assertFalse(art.crosses((-3, 1.6), (-1.6, 3), 2, 2))

    def test_only_measured_plates_on_clear_pavement_are_drawn(self):
        ground = art.Ground.load()
        plates = [w for w in self.data["works"] if "plate" in w]
        self.assertEqual(len(plates), 14)
        for w in plates:
            self.assertEqual((w["materials"], w["dimensions"]), ("Bronze", '8" (dia.)'))
            self.assertEqual(w["plate"]["diameter_in"], 8)
            q = w["plate"]["at"]
            self.assertTrue(art.fits(q, (0, 1), (8/12, 8/12), ground.around(q, 4)))
            self.assertGreater(math.dist(q, w["marker"]), 1)
        self.assertEqual([w["id"] for w in self.data["works"] if "plate_limit" in w], ["CAC.02.01s"])

    def test_wall_markers_clear_the_building_and_the_street(self):
        ground = art.Ground.load()
        for work in self.data["works"]:
            if "wall" not in work:
                continue
            self.assertEqual(work["setting"], "Exterior")
            p = work["marker"]
            self.assertFalse(art.covered(p, art.near_polygons(ground.buildings, p, 2)))
            self.assertFalse(art.covered(p, art.near_polygons(ground.streets["roads"], p, 2)))
            if work["view"] == "sidewalk":
                self.assertTrue(art.covered(p, art.near_polygons(ground.streets["walks"], p, 2)))

    def test_no_personal_details_and_only_city_links(self):
        text = self.raw.decode("utf-8")
        self.assertFalse(re.search(r"[\w.]+@[\w.]+\.\w+|\(\d{3}\) ?\d{3}|\"[a-z_]*age\":", text))
        for record in self.data["poems"] + self.data["works"]:
            for key in ("photo", "tour_url", "more_info"):
                if key in record:
                    self.assertEqual(art.link(record[key]), record[key])

    def test_text_written_here_has_no_long_dashes(self):
        for name in ("layers/public_art.py", "layers/test_public_art.py"):
            self.assertIsNone(re.search("[\u2013\u2014]", (ROOT / name).read_text(encoding="utf-8")), name)
        self.assertIsNone(re.search("[\u2013\u2014]", self.data["meaning"] + json.dumps(self.data["sources"], ensure_ascii=False)))

    def test_the_record_names_its_inputs(self):
        for source in ("poems", "works"):
            self.assertRegex(self.data["sources"][source]["sha256"], r"^[0-9a-f]{64}$")
        self.assertEqual(self.data["sources"]["works"]["commit"], art.ART_COMMIT[0])


if __name__ == "__main__":
    unittest.main()
