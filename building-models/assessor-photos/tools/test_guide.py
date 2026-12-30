#!/usr/bin/env python3
"""Keep this folder correct: links, commands and copied reference text. Offline.

  python building-models/assessor-photos/tools/test_guide.py
"""
import json
import re
import tempfile
import unittest
from pathlib import Path

from common import CITY, HERE, KIT, REPO, accounts, buildings, lots, photos_for

DOCS = sorted(HERE.rglob("*.md"))


class Guide(unittest.TestCase):
    def test_links_stay_inside_the_folder(self):
        for f in DOCS:
            for link in re.findall(r"\]\(([^)]+)\)", f.read_text()):
                if link in (CITY, "https://www.cambridgema.gov/robots.txt"):
                    continue  # the only outside pages this guide points to
                with self.subTest(file=f.name, link=link):
                    path, _, anchor = link.partition("#")
                    target = (f.parent / path).resolve() if path else f
                    self.assertTrue(target.is_relative_to(HERE), "points outside this folder")
                    self.assertTrue(target.exists(), "missing file")
                    if anchor:
                        heads = [re.sub(r"[^\w -]", "", h).strip().lower().replace(" ", "-") for h in re.findall(r"^#+ (.+)$", target.read_text(), re.M)]
                        self.assertIn(anchor, heads)

    def test_json_examples_are_valid(self):
        for f in DOCS:
            for block in re.findall(r"^```json\n(.*?)^```", f.read_text(), re.S | re.M):
                if "..." in block or block.count("\n{") or block.startswith('"'):
                    continue  # fragments and several objects in one block
                with self.subTest(file=f.name, block=block[:50]):
                    json.loads(block)

    def test_scripts_named_here_exist(self):
        for f in DOCS:
            for name in set(re.findall(r"building-models/[\w./-]+\.(?:py|md|json|txt)\b", f.read_text())):
                if "/work/" in name or "/specs/" in name:
                    continue
                with self.subTest(file=f.name, script=name):
                    self.assertTrue((REPO / name).exists())

    def test_reference_pages_match_the_kit(self):
        """If this fails, someone changed READING.md or SPEC.md. Copy the changed lines here."""
        for theirs, ours in (("READING.md", "reading.md"), ("SPEC.md", "parts.md")):
            have = (HERE / ours).read_text().splitlines()
            for line in (KIT / theirs).read_text().splitlines()[1:]:
                line = line.replace("[READING.md](READING.md)", "[reading.md](reading.md)")
                self.assertTrue(line in have, f"{ours} is behind {theirs}: {line[:80]}")

    def test_every_reading_key_is_explained(self):
        source = (KIT / "apply.py").read_text().split("def to_photo")[1].split("def apply_reading")[0]
        text = (HERE / "reading.md").read_text() + (HERE / "parts.md").read_text()
        for key in set(re.findall(r'r\.get\("(\w+)"', source)):
            self.assertTrue(f"`{key}`" in text, f"{key} is not explained")

    def test_photo_index(self):
        by_lot = accounts()
        rows = {r["property_id"]: r for group in by_lot.values() for r in group}
        self.assertEqual(len(rows), 12903)
        for r in rows.values():
            self.assertIn("1", (r["photo_2019"], r["photo_2021"]))
        self.assertFalse([k for k in rows["20625"] if re.search("owner|name|address|sale|value", k)])
        self.assertEqual([p["property_id"] for p in photos_for(18127, lots(), by_lot)], ["20625"])
        self.assertIn(18127, buildings())

    def test_city_photo_is_checked_and_never_requested(self):
        import prepare
        from PIL import Image

        at = "https://www.cambridgema.gov/Assess/PropertyDatabase/Photos/0123/a%20b.jpg"
        with tempfile.TemporaryDirectory() as t:
            photo, page = Path(t) / "house.jpg", Path(t) / "page.jpg"
            Image.new("RGB", (40, 30)).save(photo)
            page.write_text("<html>")
            self.assertEqual(prepare.city_photo(photo, at.replace("www.cambridgema.gov/Assess", "WWW.cambridgema.gov/assess") + "?x=1"), (photo, at))
            for file, address in ((page, at), (photo, "https://www.cambridgema.gov/propertydatabase/123"), (Path(t) / "none.jpg", at)):
                with self.subTest(file=file.name, address=address), self.assertRaises(SystemExit):
                    prepare.city_photo(file, address)

    def test_direct_access_rejects_lists_before_any_request_or_write(self):
        from unittest.mock import patch
        import prepare

        with patch.object(prepare, "WORK") as work, patch.object(prepare, "one") as one, patch.object(prepare.subprocess, "run") as run:
            for extra in ([], ["--one"]):
                with patch("sys.argv", ["prepare.py", "8004", "8067", "--from-city", *extra]):
                    with self.assertRaisesRegex(SystemExit, "single authorized row"):
                        prepare.main()
            work.mkdir.assert_not_called()
            one.assert_not_called()
            run.assert_not_called()

    def test_city_page_gives_only_its_photos(self):
        import io
        from unittest import mock

        import gather
        import prepare
        from PIL import Image

        page = """<p>Owner PRIVATE PERSON</p><h2>Building Information</h2><table><tr><td>Style</td><td>COLONIAL</td></tr>
            <tr><td>Owner</td><td>PRIVATE PERSON</td></tr></table>""" + "".join(
            f'<a href="/Assess/PropertyDatabase/Photos/0123/{n}.jpg">x</a>' for n in "abcd")
        raw = io.BytesIO()
        Image.new("RGB", (40, 30)).save(raw, "JPEG")
        asked = []

        def city(path):
            asked.append(path)
            return (page.encode(), None) if path.startswith("/propertydatabase/") else (raw.getvalue(), "Sat, 25 May 2019 12:25:16 GMT")

        with tempfile.TemporaryDirectory() as t, mock.patch.object(prepare, "PHOTOS", Path(t)), mock.patch.object(gather, "city", city):
            with mock.patch.object(gather, "records", lambda lot: [{"pid": "5", "stateclasscode": "101"}]):
                got = prepare.fetch_city(1, "1-1", None, {})
                self.assertEqual(asked, ["/propertydatabase/5"] + [f"/Assess/PropertyDatabase/Photos/0123/{n}.jpg" for n in "abc"])
                self.assertNotIn("PRIVATE", str(got))
                self.assertEqual([f.suffix for f in Path(t).rglob("*") if f.is_file()], [".jpg"] * 3)
                prepare.fetch_city(1, "1-1", "5", {})
                self.assertEqual(len(asked), 5, "photos already here are not asked for again")
                with self.assertRaises(SystemExit):
                    prepare.fetch_city(1, "1-1", "6", {})
            with mock.patch.object(gather, "records", lambda lot: [{"pid": "5"}, {"pid": "6"}]), self.assertRaises(SystemExit):
                prepare.fetch_city(1, "1-1", None, {})
            self.assertEqual(len(asked), 5)

    def test_scan_measures_the_share_with_a_roof(self):
        from unittest import mock

        import gather
        import numpy as np
        import scan
        from shapely.geometry import box

        outline = box(0, 0, 60, 30)
        layer = mock.Mock()
        layer.shape.return_value = outline
        layer.iterShapeRecords.return_value = []

        xs, ys = (v.ravel() for v in np.meshgrid(np.arange(-15, 75, 1.0), np.arange(-15, 45, 1.0)))
        half = (xs > 0) & (xs < 30) & (ys > 0) & (ys < 44)
        points = np.c_[xs, ys, np.where(half, 125.0, 100.0), np.where(half, 6, 2), np.ones(len(xs))]
        with mock.patch.object(gather, "layer", lambda *_: layer), mock.patch.object(gather, "lidar", lambda _: points):
            m = scan.measure(1)
        self.assertAlmostEqual(m["share"], 0.5, delta=0.05)
        self.assertAlmostEqual(m["bare"], 0.5, delta=0.05)
        self.assertEqual(m["middle"], 25.0)
        self.assertGreater(m["past_sqft"], 200)
        self.assertEqual(scan.verdict(m, ""), "PARTLY")
        self.assertEqual(scan.verdict({**m, "share": 1}, ""), "CHANGED?")
        self.assertEqual(scan.verdict({**m, "share": 1, "past_sqft": 0}, ""), "ok")
        self.assertEqual(scan.verdict({**m, "share": 1, "past_sqft": 0}, "2024"), "CHANGED?")
        self.assertEqual(scan.verdict({**m, "returns": 5}, ""), "NO ROOF")

    def test_build_reports_changed_openings_and_bare_laser_roofs(self):
        import pickle
        from unittest import mock

        import apply_row
        import numpy as np
        import shorthand
        import solve

        window = {"type": "window", "name": "w", "wall": "front", "at": 0, "px": ["photo-0", 0, 0, 5, 4]}
        solved = {"cameras": {"photo-0": {"cam": [], "size": [9, 9]}}, "boxes": {"w": [0, 3, 0, 4]}}
        xs, ys = (v.ravel() for v in np.meshgrid(np.arange(0.5, 10), np.arange(0.5, 10)))
        roof = lambda x: np.c_[xs + x, ys, np.full(len(xs), 10.0), np.full(len(xs), 6), np.ones(len(xs))]  # noqa: E731
        square = np.array([[0, 0, 10], [10, 0, 10], [10, 10, 10], [0, 10, 10]], float)
        parts = {"parts": [("roof", "roof", "laser", square, np.array([[0, 1, 2], [0, 2, 3]]))]}
        with tempfile.TemporaryDirectory() as t:
            d = Path(t)
            (d / "spec.json").write_text("{}")
            (d / "facts.json").write_text(json.dumps({"footprint": [[[0, 0], [10, 0], [10, 10], [0, 10]]], "around": {"neighbors": []}}))
            (d / "parts.pkl").write_bytes(pickle.dumps(parts))
            with mock.patch.object(shorthand, "expand", lambda *_: [window]), mock.patch.object(solve, "back", lambda cam, uv, *_: np.array([0, *uv], float)):
                self.assertEqual(list(apply_row.moved(d, solved)), [("w", [5.0, 4.0, 3.0, 4.0])])
                solved["boxes"]["w"] = [0, 5.1, 0, 4]
                self.assertEqual(list(apply_row.moved(d, solved)), [])
            np.save(d / "points.npy", roof(0))
            self.assertEqual(apply_row.unmodeled(d), [])
            np.save(d / "points.npy", np.r_[roof(0), roof(10)])
            found = apply_row.unmodeled(d)
            self.assertEqual(len(found), 1)
            self.assertGreater(found[0][:, 0].min(), 10)

    def test_small_openings_are_named_as_small(self):
        from unittest import mock

        import apply_row
        import shorthand

        with tempfile.TemporaryDirectory() as t:
            d = Path(t)
            for n in ("spec.json", "facts.json"):
                (d / n).write_text("{}")
            solved = {"boxes": {"transom": [0, 3, 8, 8.7], "lost": [0, 3, 4, 8], "kept": [5, 8, 4, 8]}}
            with mock.patch.object(shorthand, "expand", lambda *_: [{"name": "kept"}]):
                self.assertEqual(list(apply_row.tiny(d, solved)), [("transom", (3, 0.7))])

    def test_flat_things_on_a_roof(self):
        import numpy as np
        from common import flat_things

        chimney = np.array([[x, y, 24.0] for x in (1, 2, 3) for y in (1, 2, 3)])
        leaves = np.array([[20 + i % 3, i // 3, 22.0 + i * 0.7] for i in range(9)])
        P = np.r_[chimney, leaves]
        self.assertEqual([len(q) for q in flat_things(P, np.full(len(P), 20.0))], [9])
        self.assertEqual(list(flat_things(P, np.full(len(P), 23.5)))[:1], [])

    def test_attached_houses_are_compared(self):
        import neighbors
        import numpy as np
        from shapely.geometry import box

        def house(row, x0, things, points=()):
            r = neighbors.Row.__new__(neighbors.Row)
            r.row, r.outline, r.things = row, box(x0, 0, x0 + 20, 30), things
            r.points, r.roof = np.array(points, float).reshape(-1, 3), lambda xy: np.full(len(xy), 20.0)
            return r

        thing = lambda x0, x1, color: dict(name="chimney", color=color, shape=box(x0, 10, x1, 13), z=24.0)  # noqa: E731
        seen = [[x, y, 24] for x in (18.5, 19.5, 20.5, 21.5) for y in (10, 11.5, 13)]
        halves = house("1", 0, [thing(18, 20, "#808080")], seen), house("2", 20, [thing(20, 22, "#808080")])
        self.assertEqual(neighbors.compare(*halves), [])
        twice = house("1", 0, [thing(18, 20.9, "#808080")]), house("2", 20, [thing(19, 22, "#808080")])
        self.assertIn("overlap", neighbors.compare(*twice)[0])
        colors = house("1", 0, [thing(18, 20, "#808080")]), house("2", 20, [thing(20, 22, "#a03020")])
        self.assertIn("differ in color", neighbors.compare(*colors)[0])
        missing = house("1", 0, [], seen), house("2", 20, [])
        self.assertIn("one thing across the wall", neighbors.compare(*missing)[0])

    def test_clean_keeps_what_it_says(self):
        import contextlib
        import io
        from unittest import mock

        import clean

        with tempfile.TemporaryDirectory() as t, mock.patch.object(clean, "WORK", Path(t) / "work"), mock.patch.object(clean, "SPECS", Path(t) / "specs"), mock.patch.object(clean, "rebuild_trouble", lambda r: r.get("trouble")):
            d, saved = Path(t) / "work/5", Path(t) / "specs/5.json"
            outside = Path(t) / "outside"
            for folder in (d / "rounds", saved.parent, outside, Path(t) / "work/photos"):
                folder.mkdir(parents=True)
            kept = {"review.png", "views.png", "reading.json", "spec.json"}
            for name in kept | {"photo-0.png", "points.npy", "notes.py", "rounds/reading.json", "../photos/a.jpg"}:
                (d / name).write_text("{}")
            (d / "big.json").write_text(" " * (clean.SMALL + 1))
            (outside / "mine.txt").write_text("x")
            (d / "link").symlink_to(outside)
            before = sorted(d.rglob("*"))

            def run(reviewed):
                with contextlib.redirect_stdout(io.StringIO()) as out:
                    return clean.clean(5, reviewed), out.getvalue()

            for record in (None, {"spec": {}}, {"spec": {"changed": 1}, "build": {"a": 1}}, {"spec": {}, "build": {"a": 1}, "trouble": "deck"}):
                if record:
                    saved.write_text(json.dumps(record))
                with self.subTest(record=record):
                    self.assertFalse(run(True)[0])
                    self.assertEqual(sorted(d.rglob("*")), before)
            saved.write_text(json.dumps({"spec": {}, "build": {"a": 1}}))
            ok, said = run(False)
            self.assertTrue(ok)
            self.assertIn("photo-0.png", said)
            self.assertEqual(sorted(d.rglob("*")), before, "without --reviewed nothing goes")
            self.assertTrue(run(True)[0])
            self.assertEqual({f.name for f in d.iterdir()}, kept)
            self.assertTrue((outside / "mine.txt").exists() and (d / "../photos/a.jpg").exists())
            self.assertIn("already clean", run(True)[1])

    def test_practice_reading(self):
        r = json.loads((HERE / "examples/practice-18127.json").read_text())
        self.assertGreaterEqual(2 * len(r["marks"]) + len(r["edges"]), 8)
        self.assertIsInstance(r["notes"], list)


if __name__ == "__main__":
    unittest.main()
