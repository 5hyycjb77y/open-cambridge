"""Exercise the camera context from a clean checkout without a generated atlas."""
from pathlib import Path
import json, unittest, zipfile, math

ROOT = Path(__file__).resolve().parent


class TourTests(unittest.TestCase):
    def test_alewife_heights(self):
        with zipfile.ZipFile(ROOT / "sources/BASEMAP_Buildings.shp.zip") as archive:
            dbf = archive.read("BASEMAP_Buildings.dbf")
        header = int.from_bytes(dbf[8:10], "little")
        width = int.from_bytes(dbf[10:12], "little")
        offset = 1
        for i in range(32, header - 1, 32):
            size = dbf[i + 16]
            if dbf[i:i+11].rstrip(b"\0") == b"TOP_GL":
                break
            offset += size
        else:
            self.fail("Expected TOP_GL in municipal building records")
        sites = json.loads((ROOT / "tour/alewife/context.json").read_text())
        self.assertGreater(len(sites), 30)
        for row, height, outline in sites:
            self.assertGreaterEqual(row, 1)
            start = header + (row-1)*width + offset
            self.assertAlmostEqual(float(dbf[start:start+size])*1200/3937, height, delta=.0051)
            self.assertGreaterEqual(len(outline), 3)
            self.assertTrue(all(math.isfinite(v) for xy in outline for v in xy))
