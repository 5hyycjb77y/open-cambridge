import unittest

from traffic.inputs import sensors


WEEKDAYS = [f"2026-12-{day:02}" for day in (1, 2, 3, 8, 9, 10, 15, 16, 17, 22)]


def hour(date, qty=1, entrance="N", exit="S"):
    return [
        {"id": "site", "timebin": f"{date}T13:{minute:02}:00", "entrance": entrance, "exit": exit,
         "v": str(qty), "lo": str(qty), "n": "1", "q": "1", "u": "1"}
        for minute in (0, 15, 30, 45)
    ]


def summarize(dates, rows):
    valid, bad = sensors.collect(["site"], dates, rows)
    profiles, daily, _, _ = sensors.summarize("site", dates, valid, bad)
    return profiles["weekday-08"], daily["weekday-08"]


class TrafficSensorsTest(unittest.TestCase):
    def test_missing_quarter_is_not_a_reported_zero(self):
        incomplete, zero = WEEKDAYS[:2]
        rows = hour(incomplete)[:3]
        profile, daily = summarize([incomplete], rows)
        self.assertEqual(daily[incomplete]["quarters"], [0, 15, 30])
        self.assertEqual(profile["quality"]["excluded"], {incomplete: ["missing-Light-quarter"]})
        self.assertIsNone(profile["entries"])
        self.assertEqual(profile["datesUsed"], [])

        profile, _ = summarize([incomplete, zero], rows + hour(zero, 0))
        self.assertEqual(profile["datesUsed"], [zero])
        self.assertEqual(profile["entries"], 0)
        self.assertEqual(profile["turns"], {"N>S": 0})

    def test_bad_record_excludes_only_its_hour_even_with_four_quarters(self):
        good, bad = WEEKDAYS[:2]
        rows = hour(good) + hour(bad, 5)
        extra = hour(bad, 2, "E", "W")[0]
        for record, reason in (
            (extra | {"n": "2"}, "duplicate-or-invalid-record"),
            (extra | {"q": "0"}, "duplicate-or-invalid-record"),
            (extra | {"u": "0"}, "duplicate-or-invalid-record"),
            (extra | {"v": "-1", "lo": "-1"}, "invalid-quantity"),
            (rows[-1], "missing-or-repeated-leg-key"),
        ):
            with self.subTest(record=record):
                profile, _ = summarize([good, bad], rows + [record])
                self.assertEqual(profile["quality"]["excluded"], {bad: [reason]})
                self.assertEqual(profile["datesUsed"], [good])
                self.assertEqual(profile["entries"], 4)

    def test_persistent_legs_require_ninety_percent_of_complete_hours(self):
        first, second, *middle, last = WEEKDAYS
        rows = hour(first) + hour(first, 1, "N", "W")
        rows += hour(second) + hour(second, 1, "E", "S")
        for date in middle:
            rows += hour(date) + hour(date, 2, "E", "W")
        profile, _ = summarize(WEEKDAYS[:-1], rows)
        self.assertEqual(profile["quality"]["excluded"], {})
        self.assertEqual(profile["dates"], WEEKDAYS[:-1])

        rows += hour(last) + hour(last, 2, "E", "W")
        profile, daily = summarize(WEEKDAYS, rows)
        self.assertEqual(daily[first]["missingPersistentApproaches"], ["E"])
        self.assertEqual(daily[second]["missingPersistentExits"], ["W"])
        self.assertEqual(profile["quality"]["excluded"], {
            first: ["missing-persistent-Light-leg"], second: ["missing-persistent-Light-leg"],
        })
        self.assertEqual(profile["dates"], WEEKDAYS[2:])
        self.assertEqual(profile["entries"], 12)

    def test_trim_whole_dates_by_entries_before_averaging_all_movements(self):
        dates = WEEKDAYS[:5]
        rows = []
        for date, (south, east) in zip(dates[:4], [(5, 1), (2, 0), (1, 7), (19, 1)]):
            rows += hour(date, south) + hour(date, east, "W", "E") + hour(date, 1, "N", "E")
        profile, _ = summarize(dates, rows)
        self.assertEqual((profile["n"], profile["nUsed"]), (4, 4))
        self.assertEqual(profile["datesUsed"], dates[:4])
        self.assertEqual(profile["entries"], 40)

        rows += hour(dates[4], 1) + hour(dates[4], 4, "W", "E") + hour(dates[4], 1, "N", "E")
        profile, _ = summarize(dates, rows)
        self.assertEqual((profile["n"], profile["nUsed"]), (5, 3))
        self.assertEqual(profile["datesUsed"], [dates[0], dates[2], dates[4]])
        self.assertEqual(profile["entries"], 29.333)
        self.assertEqual(profile["turns"], {"N>S": 9.333, "W>E": 16, "N>E": 4})
        self.assertEqual(profile["approaches"], {"N": 13.333, "W": 16})
        self.assertEqual(profile["exits"], {"S": 9.333, "E": 20})


if __name__ == "__main__":
    unittest.main()
