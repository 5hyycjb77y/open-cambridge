"""Recheck City source fingerprints without modifying the published snapshot."""

import argparse
import hashlib
import io
import json
from pathlib import Path
from urllib.parse import urldefrag
from urllib.request import urlopen
import zipfile

ROOT = Path(__file__).resolve().parents[2]
# Hash the study PDFs themselves, independent of the linked page number.
REPORTS = {
    "pearl": "638fb2e5a1302ebddab105bcd6b2692093967db82b124b5786d088404133d9cd",
    "central": "9c314e5301a12138f71b2f1a9a8ea2384e3b69e6a85a667f12925e87cbbc9ab0",
    "garden": "ee09b3fd20e218daac7adf8a931d3ed95238baa878dab9f3af1eb0f8cf0c0177",
    "east-cambridge-st": "be2c3859cd425f31f5576b71fcbac175ffeba06aab4b96ad7f11f918b96e4b1e",
    "brattle": "037c9be6d707ae1ddc122836caa7f8ecbea9b77d6930f4960e1aa03dcd43a572",
    "west-cambridge-st": "026ba8f9b46a612162e7e7947e88adde166844af5051c97107bd003b4dcabc3a",
    "first-original": "b0fb3576559524c89d312dde44d7bf3954cd04531df0bf7af2d6a6d47b7826cf",
}
CITY = "https://www.cambridgema.gov/"
GIS = "https://gis.cambridgema.gov/download/shp/"
REPO = "https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/"


def read(path):
    return json.loads((ROOT / path).read_bytes())


def sources():
    for name in ("street", "furniture"):
        for layer in read(f"walk/{name}-sources.json")["layers"]:
            yield layer["download"], layer["sha256_selected_members"]
    for url, digest in read("parking/inputs/sources.json")["sha256"].items():
        if url.endswith((".geojson", ".pdf")):
            yield url, digest
    yield (CITY + "~/media/Files/Traffic/trafficregulations/schedules/bschedulejuly2014.pdf",
           "6534e52ee5b323f9ed81ad1bbe381b9581e2f63634d89ab940c958d3ac6d9d0a")
    studies = {s["id"]: urldefrag(s["source"]).url for s in read("parking/summary.json")["studies"]}
    if studies.pop("first-west") != studies["first-original"] or studies.keys() != REPORTS.keys():
        raise ValueError("Review changed study list")
    for key, url in studies.items():
        yield url, REPORTS[key]


def verify(url, expected, raw):
    if not url.startswith((CITY, GIS, REPO)):
        raise ValueError("Unexpected source")
    filename = url.split("/")[-1]
    if raw:
        content = (raw / filename).read_bytes()
    else:
        with urlopen(url, timeout=60) as response:
            content = response.read()
    if filename.endswith(".shp.zip"):
        name = filename.removesuffix(".shp.zip")
        with zipfile.ZipFile(io.BytesIO(content)) as archive:
            content = b"".join(archive.read(name + "." + ext) for ext in ("cpg", "dbf", "prj", "shp", "shx"))
    if hashlib.sha256(content).hexdigest() != expected:
        raise ValueError("Content changed. Review dates and evidence before replacing the snapshot.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--raw", type=Path, help="Offline directory with the original URL filenames")
    mode.add_argument("--fetch", action="store_true", help="Download public files in memory")
    args = parser.parse_args()
    failed = 0
    urls = list(sources())
    for url, expected in urls:
        try:
            verify(url, expected, args.raw)
        except (OSError, ValueError, KeyError, zipfile.BadZipFile) as error:
            print(url, error)
            failed += 1
    print(f"{len(urls) - failed}/{len(urls)} files matched. File identity alone cannot confirm current conditions.")
    raise SystemExit(bool(failed))
