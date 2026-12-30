"""Bake regional scenery in Walk's local survey feet. See README.md for sources and limits."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image
import pyproj
import rasterio
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from scipy.ndimage import gaussian_filter, map_coordinates
import shapefile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "walk" / "region"
OX, OY = 761000, 2963000  # atlas.py, EPSG:2249
METERS = 1200 / 3937
HALF = 393216
# Preserve local relief around the detailed city. A coarser grid suffices past the harbor.
AXIS = np.r_[np.arange(0, 32768, 256), np.arange(32768, 98304, 1024), np.arange(98304, HALF+1, 4096)]
AXIS = np.r_[-AXIS[:0:-1], AXIS]
TRANSFORM = pyproj.Transformer.from_crs(4269, 2249, always_xy=True)
COUNTIES = ("009", "017", "021", "023", "025", "027")


def sources():
    for lat in (42, 43, 44):
        for west in (70, 71, 72, 73):
            if (lat, west) == (43, 70):  # offshore
                continue
            tile = f"n{lat}w0{west}"
            yield f"https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/{tile}/USGS_1_{tile}.tif"
    for lat in (39, 42):
        for west in (72, 75):
            yield ("https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/"
                   f"ESA_WorldCover_10m_2021_v200_N{lat}W0{west}_Map.tif")
    for county in COUNTIES:
        for layer in ("areawater", "linearwater", "roads"):
            yield (f"https://www2.census.gov/geo/tiger/TIGER2025/{layer.upper()}/"
                   f"tl_2025_25{county}_{layer}.zip")


def read_tiles(folder, prefix, radius, size, elevation):
    step = 2*radius/size
    result = np.zeros((size, size), dtype=np.float32 if elevation else np.uint8)
    for url in sources():
        name = url.split("/")[-1]
        if not name.startswith(prefix):
            continue
        with rasterio.open(folder / name) as src:
            reproject(rasterio.band(src, 1), result, dst_crs="EPSG:2249",
                      dst_transform=from_origin(OX-radius, OY+radius, step, step),
                      init_dest_nodata=False, resampling=Resampling.bilinear if elevation else Resampling.nearest)
    return result


def shapes(folder):
    """Reproject TIGER/Line parts once. Keep interior rings and each road's class."""
    for url in sources():
        if not url.endswith(".zip"):
            continue
        layer = url.rsplit("_", 1)[1].split(".")[0]
        with shapefile.Reader(str(folder / url.split("/")[-1])) as src:
            for sr in src.iterShapeRecords():
                road = layer == "roads"
                major = sr.record.MTFCC in ("S1100", "S1200", "S1630")
                charles = sr.record.FULLNAME in ("Charles Riv", "Charles River Basin")
                if layer == "linearwater" and not charles:
                    continue
                if road and not major and sr.record.MTFCC != "S1400":
                    continue
                x, y = TRANSFORM.transform(*np.asarray(sr.shape.points).T)
                points = np.column_stack((x-OX, y-OY))
                if road and not major and np.abs(points[0]).max() > 70000:
                    continue
                if layer == "areawater":
                    rings = np.split(points, sr.shape.parts[1:])
                    yield "water", {"type": "Polygon", "coordinates": [r.tolist() for r in rings]}
                else:
                    for part in np.split(points, sr.shape.parts[1:]):
                        yield ("major" if major else "street") if road else "river", {"type": "LineString", "coordinates": part.tolist()}


def draw(vectors, key, radius, size):
    transform = from_origin(-radius, radius, 2*radius/size, 2*radius/size)
    return rasterize((g for k, g in vectors if k == key), out_shape=(size,size), transform=transform,
                     default_value=1, dtype="uint8").astype(bool)


def bake(folder, vectors, name, radius, size):
    step = 2*radius/size
    cover = read_tiles(folder, "ESA_", radius, size, False)
    # WorldCover labels. The tile fill outside the classified ocean is open water.
    colors = {0: "336781", 10: "526942", 20: "829257", 30: "92a365", 40: "a8a76b",
              50: "9d988a", 60: "baa982", 70: "ced5ce", 80: "336781", 90: "69836d",
              95: "54674a", 100: "949572"}
    lut = np.zeros((256, 3), np.float32)
    for code, color in colors.items():
        lut[code] = list(bytes.fromhex(color))
    assert set(np.unique(cover)) <= colors.keys()
    sea = (cover == 80) | (cover == 0)
    water = draw(vectors, "water", radius, size)
    river = draw(vectors, "river", radius, size)
    wet = sea | water | river
    dem = read_tiles(folder, "USGS_", radius, size, True)
    dem = np.maximum(dem, 0) / METERS
    # Relief and shaded texture share the same 3DEP samples. Subtle light from the northwest.
    smooth = gaussian_filter(dem, max(1., 64/step))
    dy, dx = np.gradient(smooth, step)
    shade = np.clip(1 + (dx+dy)*1.35, .68, 1.26)
    shade[wet] = 1
    image = lut[cover] * shade[:, :, None]
    image[wet] = [56, 103, 125]
    if name == "metro":
        image[draw(vectors, "street", radius, size)] = [119, 118, 113]
    image[draw(vectors, "major", radius, size)] = [166, 160, 143]
    Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).save(OUT/(name+".webp"), quality=86, method=5)
    print(name, "step (ft)", step, "water %", round(100*wet.mean(), 2),
          "Charles pixels", int(river.sum()), "built %", round(100*(cover==50).mean(), 2),
          "tree %", round(100*(cover==10).mean(), 2), "max ft", round(dem.max()), flush=True)
    q = (radius + AXIS)/step - .5
    return map_coordinates(smooth, np.meshgrid(q[::-1], q, indexing="ij"), order=1, mode="nearest")


def main(folder):
    folder.mkdir(exist_ok=True, parents=True)
    OUT.mkdir(exist_ok=True, parents=True)
    manifest = {}
    for url in sources():
        name = url.split("/")[-1]
        path = folder/name
        if not path.exists():
            subprocess.run(["curl", "-fsSL", "--retry", "2", url, "-o", str(path)+".part"], check=True)
            Path(str(path)+".part").rename(path)
        manifest[name] = hashlib.sha256(path.read_bytes()).hexdigest()
    (ROOT/"region/sources.json").write_text(json.dumps(manifest, sort_keys=True, indent=2)+"\n")
    vectors = list(shapes(folder))
    print("Charles River line parts", sum(k == "river" for k,g in vectors), flush=True)
    far = bake(folder, vectors, "region", HALF, 3072)
    near = bake(folder, vectors, "metro", 65536, 4096)
    inside = np.abs(AXIS) < 65536
    height = np.where(inside[:, None] & inside, near, far)
    data = dict(axis=AXIS.tolist(), ft=np.rint(height).astype(int).ravel().tolist())
    (OUT/"relief.json.gz").write_bytes(gzip.compress(json.dumps(data, separators=(",", ":")).encode(), mtime=0))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="folder for the original GeoTIFFs and TIGER/Line archives")
    main(parser.parse_args().cache)
