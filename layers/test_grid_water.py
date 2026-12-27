"""Exercise the source gates separately from the rendered geometry."""
import unittest

from layers.grid_water import _feature, depth_note


class GravityTests(unittest.TestCase):
    def pipe(self, shape="CIR", start="A", screen=None, **changes):
        a = dict(OBJECTID=9, FACILITYID="A_B", LIFECYCLESTATUS="IS", WATERTYPE="SEW",
                 UPSTREAMINVERT=11, DOWNSTREAMINVERT=10, DIAMETER=12)
        a.update(changes)
        row = dict(attributes=a, geometry=dict(paths=[[[0, 0], [1, 0]]]))
        holes = {key: [dict(attributes=dict(OBJECTID=100+x, WATERTYPE="SEW", SURFACEELEVATION=18,
                                            INVERTELEVATION=11-x), geometry=dict(x=x, y=0))]
                 for x, key in enumerate(("A", "B"))}
        section = dict(PIPESHAPE=shape, FROMSTRID=start, TOSTRID="B") if shape else None
        return _feature("gravity", row, holes, set(), {}, section, screen)

    def test_terrain_review_only_removes_the_affected_end(self):
        screen = {("manholes", 100): {"reason": "conflict"}, ("manholes", 101): {"reason": "datum"}}
        pipe = self.pipe(screen=screen)
        self.assertEqual(pipe["depth"], [None, 7.5])
        self.assertEqual(pipe["extra"]["surfaceChecks"], [["Start", 100, "conflict"], ["End", 101, "datum"]])

    def test_overlay_crosscheck(self):
        self.assertEqual(self.pipe()["extra"]["ends"], ["match", "match"])
        for shape in ("EGG", "ELIP", None):
            pipe = self.pipe(shape=shape)
            self.assertEqual(pipe["depth"], [None, None])
            self.assertIsNone(pipe["diameter"])
        self.assertEqual(self.pipe(start="C")["extra"]["flags"], ["ends"])
        self.assertEqual(self.pipe(start="C")["depth"], [None, None])
        self.assertIn("order", self.pipe(FACILITYID="B_A")["extra"]["flags"])

    def test_two_consistent_ends(self):
        self.assertEqual(self.pipe()["depth"], [6.5, 7.5])
        self.assertEqual(self.pipe(UPSTREAMINVERT=11.05)["depth"], [6.45, 7.5])
        self.assertEqual(self.pipe(UPSTREAMINVERT=11.06)["depth"], [None, 7.5])

    def test_review_does_not_silently_change_direction_or_size(self):
        section = self.pipe(HEIGHT=16)
        self.assertIsNone(section["diameter"])
        self.assertIn("diameter field 12 in", section["info"])
        self.assertEqual(section["extra"]["flags"], ["section"])
        rise = self.pipe(DOWNSTREAMINVERT=11.06)
        self.assertEqual(rise["extra"]["flags"], ["rise"])
        self.assertIn("Downstream invert 11.06 ft", rise["info"])
        for row in [rise, section, self.pipe(LIFECYCLESTATUS="ABN"), self.pipe(DIAMETER=None)]:
            self.assertEqual(row["depth"], [None, None])
            self.assertNotIn("Estimated", depth_note(row["depth"]))

    def test_elevations_and_outfall_systems(self):
        a = dict(OBJECTID=2, WATERTYPE="COMB", SURFACEELEVATION=21, INVERTELEVATION=24)
        row = dict(attributes=a, geometry=dict(x=0, y=0))
        self.assertEqual(_feature("manholes", row, {}, set(), {})["extra"]["flags"], ["rim"])
        a["INVERTELEVATION"] = 999
        self.assertIsNone(_feature("manholes", row, {}, set(), {})["extra"])
        self.assertEqual(_feature("outfalls", row, {}, set(), {})["extra"]["network"], "combined")


class StormwaterTests(unittest.TestCase):
    def test_comparison_has_no_construction_year_fallback(self):
        from layers.grid_stormwater import describe, read, same_type, year
        pairs = read()
        self.assertEqual(year(1388534400000), "2014")  # midnight UTC on January 1
        self.assertEqual(year(None), "")
        self.assertTrue(same_type("Cultec_System", "Cultec System"))
        self.assertFalse(same_type("Rain_Tank", "Storage Tank"))
        found = dict(OBJECTID=769075, Type="Infiltration_System")
        note, details = describe(found, pairs[482])
        self.assertTrue(details["labelsDiffer"])
        self.assertFalse(details["yearsDiffer"])
        self.assertIn("no year for the structure and 2020 for the practice", note)
        with self.assertRaises(ValueError):
            describe(found, pairs[862])
        with self.assertRaises(ValueError):
            describe(dict(found, Type="Drywell"), pairs[482])
