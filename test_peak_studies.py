"""Synthetic PDI pages exercise the split-peak reader. No report counts are used here."""
from pathlib import Path
import random
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent / "walk"))
import extract_peak_studies as p
from extract_counts import CLASSES, CROSS, LEGS, add

NAMES = dict(N="North", E="East", S="South", W="West")
WIDE = ("bikes", "peds")


def report(slug, seed=1, peak_hour=1):
    """Make both periods. Partial last hours get two unprinted rows, as in the 2022 report."""
    study, rng = p.STUDIES[slug], random.Random(seed)
    source, legs = p.SOURCES[study["job"]], study["legs"]
    pages = [""] * (study["first"] + 15)
    for period, (first, last) in enumerate(source["windows"]):
        end = first + -(-(last - first) // 60) * 60
        times, data = list(range(first, end, 15)), {k: [] for k in CLASSES}
        for i, _ in enumerate(times):
            busy = 9 if i // 4 == peak_hour else 1
            row = {}
            for k in CLASSES:
                row[k] = [[rng.randrange(1, 5) * busy if m in p.slots(study, leg, k)
                           and not (k == "peds" and m < 4) else 0 for m in range(6)] for leg in legs]
            row["heavy"] = [add([row[k][j] for k in ("buses", "single", "articulated")]) for j in range(len(legs))]
            row["motor"] = [add([row["cars"][j], row["heavy"][j]]) for j in range(len(legs))]
            for k in CLASSES:
                data[k].append(row[k])
        for key, number in p.pages_for(study, period).items():
            pages[number - 1] = page(study, key, first, last, times, data[key], peak_hour * 4)
    return pages


def page(study, key, first, last, times, rows, peak):
    source, legs = p.SOURCES[study["job"]], study["legs"]
    keep = {leg: p.slots(study, leg, key) for leg in legs}

    def line(name, row):
        cells = []
        for leg, values in zip(legs, row):
            cells += [values[m] for m in keep[leg]] + [sum(values)]
        return "   ".join([name, *map(str, cells), str(sum(map(sum, row)))])

    total = lambda some: [add([r[j] for r in some]) for j in range(len(legs))]
    names = ["Right", "Thru", "Left", "U-Turn"]
    header = "  ".join("  ".join([*[(names + ["CW-" + d + "B" for d in CROSS[k]])[m] for m in keep[k]], "Total"])
                       for k in legs) + "  Total"
    heads = ["  ".join(legs.values()), "  ".join("from " + NAMES[k] for k in legs), header]
    printed = [(m, r) for m, r in zip(times, rows) if m < last]
    out = [f"PDI File #: {study['job']} {study['site']}",
           "Location: " + " ".join(f"{k}: {legs[k]}" for k in "NS" if k in legs),
           "Location: " + " ".join(f"{k}: {legs[k]}" for k in "EW" if k in legs),
           f"Count Date: {source['printed']}   Office: 508", f"Start Time: {p.twelve(first)}",
           f"End Time: {p.twelve(last)}", "Class: " + CLASSES[key].replace("-", "\u2010"),
           *(h.replace("U-Turn", "U\u2010Turn") for h in heads)]
    for i in range(0, len(rows), 4):
        out += [line(p.twelve(m), r) for m, r in printed[i:i + 4]] + [line("Total", total(rows[i:i + 4]))]
    grand = total(rows)
    leaving = {k: 0 for k in legs}
    for leg, values in zip(legs, grand):
        for m, value in enumerate(values):
            if value:
                leaving[leg if m > 3 else p.exit_leg(leg, m)] += value
    out += [line("Grand Total", grand), "Approach %   1.0   2.0",
            "Exiting Leg Total   " + "   ".join(map(str, [*leaving.values(), sum(leaving.values())])), "",
            f"Peak Hour Analysis from {p.twelve(first).zfill(8)} to {p.twelve(last).zfill(8)} begins at:",
            p.twelve(times[peak]) + "   " + heads[0], *heads[1:]]
    hour = rows[peak:peak + 4]
    out += [line(p.twelve(m), r) for m, r in zip(times[peak:], hour)] + [line("Total Volume", total(hour))]
    return "\n".join(out).replace("U-Turn", "U\u2010Turn")


class PeakStudies(unittest.TestCase):
    def test_partial_hours_stay_out_of_intervals(self):
        study = p.extract(report("broadway-hampshire"), "broadway-hampshire")
        starts = [r["start"] for r in study["intervals"]]
        self.assertEqual((len(starts), starts[9], starts[10], starts[-1]), (24, "09:15", "16:00", "19:15"))
        self.assertEqual([(x["start"], x["end"]) for x in study["periods"]],
                         [("07:00", "09:30"), ("16:00", "19:30")])
        for period, issue in zip(study["periods"], study["discrepancies"]):
            for key in CLASSES:
                self.assertEqual(period["totals"][key] + issue["excess"][key], issue["reported"][key])
            self.assertGreater(issue["excess"]["motor"], 0)
            self.assertFalse(issue["confirmedByPeakRows"])
        self.assertEqual([x["impliedEnd"] for x in study["discrepancies"]], ["10:00", "20:00"])
        self.assertEqual(study["absentMovements"], {})

    def test_peak_rows_can_confirm_unprinted_time(self):
        pages = report("broadway-portland", peak_hour=2)
        issue = p.extract(pages, "broadway-portland", 7 * 60)["discrepancies"][0]
        self.assertTrue(issue["confirmedByPeakRows"])
        self.assertEqual(issue["peakRowsBeyond"]["motor"], ["09:30", "09:45"])
        self.assertEqual(len(p.layout(pages, "broadway-portland")), 8)

    def test_three_legs_keep_source_columns(self):
        pages = report("kirkland-quincy")
        self.assertIn("Thru Left U\u2010Turn Total Right Left U\u2010Turn Total Right Thru U\u2010Turn Total Total",
                      " ".join(pages[1].split()))
        study = p.extract(pages, "kirkland-quincy")
        self.assertEqual(study["absentMovements"], dict(N=[0, 1, 2, 3, 4, 5], E=[0], S=[1], W=[2]))
        self.assertEqual((len(study["intervals"]), study["discrepancies"]), (16, []))
        self.assertNotIn("N", study["approaches"])
        for row in study["intervals"]:
            self.assertEqual(list(row["legs"]), list(LEGS))
            for key in CLASSES:
                self.assertEqual(row["legs"]["N"][key], [0] * 6)
                self.assertEqual([row["legs"][leg][key][m] for leg, m in (("E", 0), ("S", 1), ("W", 2))], [0] * 3)
            for leg in "ESW":
                self.assertTrue(all(row["legs"][leg]["peds"][4:]))
                self.assertFalse(any(row["legs"][leg]["peds"][:4]))

    def test_sample_window(self):
        pages = report("broadway-hampshire")
        study = p.extract(pages, "broadway-hampshire", 495)
        self.assertEqual((study["scope"], [r["start"] for r in study["intervals"]]),
                         ("sample", ["08:15", "08:30", "08:45", "09:00"]))
        for start, minutes in ((540, 60), (570, 15), (720, 60), (500, 60), (480, 0)):
            with self.subTest(start=start, minutes=minutes), self.assertRaises(ValueError):
                p.extract(pages, "broadway-hampshire", start, minutes)

    def test_layout_and_arithmetic_changes_fail(self):
        slug = "kirkland-quincy"
        changes = [("Quincy Street", "Oxford Street"), ("Thursday, December 12, 2024", "Friday, December 13, 2024"),
                   ("7:15 AM", "7:20 AM"), ("Thru  Left", "Left  Thru"), ("End Time: 9:00", "End Time: 9:30"),
                   ("Grand Total   ", "Grand Total   1"), ("Exiting Leg Total   ", "Exiting Leg Total   1"),
                   ("Total Volume   ", "Total Volume   1"), ("7:30 AM   ", "7:30 AM   1")]
        for old, new in changes:
            pages = report(slug)
            text = pages[1].replace(old, new)
            self.assertNotEqual(text, pages[1], old)
            pages[1] = text
            with self.subTest(old=old), self.assertRaises(ValueError):
                p.extract(pages, slug)

    def test_vehicle_classes_must_reconcile(self):
        pages = report("kirkland-quincy")
        pages[2] = report("kirkland-quincy", seed=2)[2]
        with self.assertRaisesRegex(ValueError, "motor split"):
            p.extract(pages, "kirkland-quincy")

    def test_complete_period_cannot_hide_an_excess(self):
        pages = report("kirkland-quincy")
        lines = pages[1].split("\n")
        i = next(i for i, x in enumerate(lines) if x.startswith("7:45 AM"))
        lines[i] = lines[i - 1].replace("7:30 AM", "7:45 AM")
        pages[1] = "\n".join(lines)
        with self.assertRaisesRegex(ValueError, "complete hours"):
            p.extract(pages, "kirkland-quincy")


if __name__ == "__main__":
    unittest.main()
