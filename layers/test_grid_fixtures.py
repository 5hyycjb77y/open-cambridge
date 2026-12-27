"""Guard against treating historical inventory fields as current observations."""
import unittest

from layers.grid_fixtures import fixture_info


class GridFixtureTests(unittest.TestCase):
    def test_mixed_hydrant_fields_only_prompt_review(self):
        base = dict(LIFECYCLES="ACT", ENABLED=1, Notes="", COMMENTS="", HYDRANT_DR="")
        def info(**overrides):
            return fixture_info("INFRA_Hydrants", {**base, **overrides})
        self.assertIn("Current service unverified", info())
        self.assertNotIn("review", info(COMMENTS="loose"))
        for result in (info(Notes="REMOVED"), info(COMMENTS="oos sample note"),
                       info(HYDRANT_DR="OOS"), info(ENABLED=0)):
            self.assertIn("ACT", result)
            self.assertIn("Secondary fields need review", result)
            self.assertNotRegex(result.lower(), "removed|oos|sample note")
        for code in ("ABN", "MITFL", ""):
            self.assertIn(code or "unreported", info(LIFECYCLES=code))

    def test_unidentified_shelter_is_distinct_from_a_stop(self):
        self.assertIn("No stop ID", fixture_info("TRANS_BusShelters", {"STOP_ID": 0}))
        self.assertIn("2018", fixture_info("TRANS_BusShelters", {"STOP_ID": 2151}))
        for key in (0, 2151):
            self.assertIn("separately", fixture_info("TRANS_BusShelters", {"STOP_ID": key}))

    def test_light_counts_are_separate_from_pole_counts(self):
        for src in ("INFRA_StreetLights", "INFRA_ParkLights"):
            self.assertIn("No positive lamp count", fixture_info(src, {"NumLamps": 0}))
            self.assertIn("Recorded lamps · 2", fixture_info(src, {"NumLamps": 2}))
        self.assertIn("2010", fixture_info("INFRA_StreetLightsNotCityOwned", {}))
        self.assertIn("duplicates", fixture_info("INFRA_StreetLightsNotCityOwned", {}))
        self.assertEqual("", fixture_info("TRANS_Centerlines", {}))
