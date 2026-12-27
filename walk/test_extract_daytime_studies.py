import json
import os
from pathlib import Path
import tempfile
import unittest

from extract_daytime_studies import REPORTS, SITES, check_classes, extract, table


SAMPLE_SLUG = "cambridge-prospect"
TROWBRIDGE = "broadway-trowbridge"

SAMPLE_HEADER = """PDI File #: 249928 A
Location: N: Prospect Street S: Prospect Street
Location: E: Cambridge Street W: Cambridge Street
Count Date: Tuesday, April 9, 2024
Start Time: 7:00 AM
End Time: 7:00 PM
Class: Cars and Heavy Vehicles (Combined)
Prospect Street Cambridge Street Prospect Street Cambridge Street
from North from East from South from West
Right Thru Left U-Turn Total Right Thru Left U-Turn Total Right Thru Left U-Turn Total Right Thru Left U-Turn Total Total
"""

TROWBRIDGE_HEADER = """PDI File #: 240156 A
Location: S: Trowbridge Street
Location: E: Broadway W: Broadway
Count Date: Tuesday, September 10, 2024 Email: counts@example.invalid
Start Time: 7:00 AM
End Time: 7:00 PM
Class: Bicycles (on Roadway and Crosswalks)
Broadway Trowbridge Street Broadway
from East from South from West
Thru Left U-Turn CW-SB CW-NB Total Right Left U-Turn CW-WB CW-EB Total Right Thru U-Turn CW-NB CW-SB Total Total
"""


def pages_for(header, values, split_at):
    def numeric_line(multiplier):
        return " ".join(str(multiplier * v) for v in values)

    lines = []
    for h in range(7, 19):
        for m in (0, 15, 30, 45):
            lines.append(f"{h if h <= 12 else h - 12}:{m:02d} {'AM' if h < 12 else 'PM'} " + numeric_line(1))
        lines.append("Total " + numeric_line(4))
    return [
        header + "\n".join(lines[:split_at]),
        header + "\n".join(lines[split_at:] + [
            "Grand Total " + numeric_line(48),
            "AM Peak Hour Analysis from 07:00 AM to 10:00 AM begins at:",
            "7:00 AM " + numeric_line(2),
        ]),
    ]


class TestDaytimeTables(unittest.TestCase):
    def setUp(self):
        self.pages = pages_for(SAMPLE_HEADER, [1, 3, 5, 0, 9] * 4 + [36], 54)

    def test_late_hour_boundary_and_peak_repeat(self):
        rows = table(self.pages, SITES[SAMPLE_SLUG], "motor", 2)
        self.assertEqual(len(rows), 48)
        self.assertEqual(rows[0]["N"], [1, 3, 5, 0, 0, 0])
        self.assertEqual(rows[-1]["W"], [1, 3, 5, 0, 0, 0])

    def test_three_leg_table_with_directional_crossings(self):
        values = [1, 2, 3, 4, 5, 15, 6, 7, 8, 9, 10, 40, 11, 12, 13, 14, 15, 65, 120]
        rows = table(pages_for(TROWBRIDGE_HEADER, values, 57), SITES[TROWBRIDGE], "bikes", 67)
        self.assertEqual(len(rows), 48)
        self.assertEqual(rows[-1], {
            "N": [0, 0, 0, 0, 0, 0],
            "E": [0, 1, 2, 3, 4, 5],
            "S": [6, 0, 7, 8, 9, 10],
            "W": [11, 12, 0, 13, 14, 15],
        })
        self.assertNotIn("N", SITES[TROWBRIDGE].approaches)

    def test_time_order_and_completeness_fail_closed(self):
        for old, new in (("12:00 PM ", "12:00 AM "), ("7:15 AM ", "7:00 AM "),
                         ("11:45 AM ", "bad time ")):
            p0 = self.pages[0].replace(old, new, 1)
            with self.subTest(old=old), self.assertRaisesRegex(ValueError, "interval|hourly boundary"):
                table([p0, self.pages[1]], SITES[SAMPLE_SLUG], "motor", 2)
        p1 = self.pages[1].replace("6:45 PM ", "bad time ", 1)
        with self.assertRaisesRegex(ValueError, "hourly boundary"):
            table([self.pages[0], p1], SITES[SAMPLE_SLUG], "motor", 2)

    def test_rejects_bad_header(self):
        for old, new, expected in (
            ("249928 A", "249928 B", "PDI File"), ("April 9", "April 10", "Count Date"),
            ("Combined)", "Wrong)", "Class"), ("N: Prospect Street", "N: Wrong Street", "Location"),
            ("from North from East", "from East from North", "movement columns"),
            ("Right Thru Left", "Left Thru Right", "movement columns"),
        ):
            with self.subTest(old=old), self.assertRaisesRegex(ValueError, expected):
                table([self.pages[0].replace(old, new, 1), self.pages[1]], SITES[SAMPLE_SLUG], "motor", 2)

    def test_checks_bins_hours_and_day_independently(self):
        for page, old, new, expected in (
            (0, "7:00 AM 1 3 5 0 9", "7:00 AM 1 3 5 0 8", "approach total"),
            (0, "9 36\n", "9 37\n", "intersection total"),
            (0, "7:00 AM 1", "7:00 AM -1", "negative count"),
            (0, "7:00 AM 1 3", "7:00 AM 1", "row width"),
            (0, "Total 4 12", "Total 5 12", "hourly totals"),
            (1, "Grand Total 48", "Grand Total 49", "day totals"),
        ):
            with self.subTest(expected=expected), self.assertRaisesRegex(ValueError, expected):
                pages = self.pages.copy()
                pages[page] = pages[page].replace(old, new, 1)
                table(pages, SITES[SAMPLE_SLUG], "motor", 2)

    def test_class_checks_apply_to_movements_not_just_totals(self):
        classes = {
            "motor": [3, 2, 0, 0, 0, 0],
            "cars": [2, 1, 0, 0, 0, 0],
            "heavy": [1, 1, 0, 0, 0, 0],
            "buses": [1, 0, 0, 0, 0, 0],
            "single": [0, 1, 0, 0, 0, 0],
            "articulated": [0, 0, 0, 0, 0, 0],
            "peds": [0, 0, 0, 0, 1, 2],
        }
        check_classes({"N": classes}, "08:15")
        for key, values, expected in (
            ("cars", [1, 2, 0, 0, 0, 0], "motor class split"),
            ("buses", [0, 1, 0, 0, 0, 0], "heavy class split"),
            ("peds", [1, 0, 0, 0, 0, 2], "roadway pedestrian movement"),
        ):
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, expected):
                check_classes({"N": {**classes, key: values}}, "08:15")

    def test_changed_pdf_is_rejected_before_conversion(self):
        with tempfile.TemporaryDirectory() as tmp:
            pdf = Path(tmp) / "other.pdf"
            pdf.write_bytes(b"%PDF not the pinned report")
            with self.assertRaisesRegex(ValueError, "unexpected report checksum"):
                extract(SAMPLE_SLUG, pdf)


@unittest.skipUnless(os.environ.get("DAYTIME_PDF_DIR"), "Set DAYTIME_PDF_DIR for the City sample")
class TestCambridgeProspectPdf(unittest.TestCase):
    def test_full_measured_day_matches_published_totals(self):
        pdf = Path(os.environ["DAYTIME_PDF_DIR"]) / REPORTS["CA"].filename
        study = extract(SAMPLE_SLUG, pdf)
        self.assertEqual(study["date"], "2024-04-09")
        intervals = study["intervals"]
        self.assertEqual(len(intervals), 48)
        self.assertEqual((intervals[0]["start"], intervals[-1]["start"]), ("07:00", "18:45"))
        self.assertEqual(intervals[-1]["legs"]["E"]["motor"], [2, 52, 15, 1, 0, 0])
        self.assertEqual(intervals[-1]["legs"]["W"]["motor"], [1, 47, 15, 0, 0, 0])
        total = study["periods"][0]["totals"]
        self.assertEqual({k: total[k] for k in ("motor", "cars", "heavy", "buses", "single",
                                              "articulated", "bikes", "peds")}, {
            "motor": 15230, "cars": 14428, "heavy": 802, "buses": 286, "single": 483,
            "articulated": 33, "bikes": 896, "peds": 3703,
        })
        self.assertEqual((total["bikeRoad"], total["bikeCross"]), (827, 69))
        peak = [r for r in intervals if "08:15" <= r["start"] < "09:15"]
        self.assertEqual([r["totals"]["motor"] for r in peak], [318, 313, 326, 325])
        if pilot_path := os.environ.get("DAYTIME_PILOT_JSON"):
            pilot = json.loads(Path(pilot_path).read_text(encoding="utf-8"))
            self.assertEqual(peak, pilot["intervals"])


if __name__ == "__main__":
    unittest.main()
