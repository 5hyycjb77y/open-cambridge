# Stepped roofs around Kendall and MIT

In [Walk](../../walk.html?light=day#point=7800,-6900), use an Illustrated view and fly the drone north toward Kendall. Look for the low wing at 1 Main Street, the narrow tower above a broad base at 15 Memorial Drive and the roof changes along Massachusetts Avenue. Move closer and the usual City models and architectural drawings take over. Geometry mode, parcel records, collisions and the drone's clearance heights stay unchanged.

The distant skyline used to extend one roof height over the entire footprint. [129 profiles](profiles.json) now describe two to five levels each. With districts, Memorial Drive and Massachusetts Avenue enabled, 118 of these can replace ordinary distant blocks. Eleven defer to other drawings with different heights. A loaded survey or detailed model still takes precedence.

## Sources and scope

* US Geological Survey, [3DEP point cloud MA_CentralEastern_1_2021](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json), public domain. The [flight report](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/MA_CentralEastern_2021_B21/USGS_MA_CentralEastern_2021_B21_Project_Report.pdf#page=3) gives March 20 through April 24, 2021. Checked December 30, 2026. [OpenStreet3D's survey index](https://openstreet3d.org/lib/usgs.json) identified this flight. The build reads the original federal returns directly so that each building retains a common vertical datum.
* City of Cambridge GIS, [2026 footprint snapshot](../../buildings.md), [3D model catalog and credits](../MESHES.md) and [model crosswalk](../tiles/models.csv). Coordinates are US survey feet in Massachusetts Mainland EPSG 2249 relative to 761000 east and 2963000 north. Heights are NAVD88 feet above the catalog ground reference for each model. The [building dates](../../data/building-dates.csv) and [permit records](../../data/building-permits.csv) help exclude later work. A missing record cannot establish that a roof is unchanged.
* The study box spans 3450 to 9450 feet east and −8050 to −3150 feet north in this grid. Qualifying buildings have one valid polygon, at least 3,200 square feet, a matched City mesh from before 2021 and a peak of at least 30 feet. The build excludes recorded exterior studies, packed house models, listed permits on overlapping parcels, and construction or completion years from 2021 onward. This leaves 215 candidates before checking the laser measurements.

## From measurements to an illustration

[Source selection](source.py) walks the USGS octree through depth 10. [The fitter](build.py) selects first returns classified as building, converts vertical meters with a factor of 3937/1200, and stays two feet inside each footprint. In a four-foot grid aligned to the dominant wall direction, it takes the upper quartile of heights in each occupied cell. This limits the influence of vertical walls and gives dense cells the same weight as sparse ones.

Five of seven interleaved sets of cells supply the fit. Modes in the height distribution identify broad decks. The algorithm removes narrow and isolated features, simplifies the contours and clips each upper level to its support. A small inset keeps rounded coordinates inside the outline. The original City mesh peak remains the highest point. The resulting steps approximate decks and rooftop volumes. Slopes, mechanical rooms and fine equipment can blend together.

One additional set screens each candidate. A roof needs at least 18 screening cells, a median absolute difference no greater than five feet, and a mean absolute difference at least 30% smaller than the full-height block. The last set stays out of fitting and per-building screening.

## Results

| Comparison | Sample size | Single-height block | Stepped profile |
| --- | ---: | ---: | ---: |
| [Held-out cells](checks.csv), 129 roofs | 26,827 cells | 24.68 ft | 3.51 ft |
| [Additional returns](control.csv), 50 roofs | 598,965 points | 25.69 ft | 5.89 ft |

The numbers are mean absolute vertical differences from the same survey, weighted by cells or points respectively. The comparison uses the single-height block at the matched City peak for each of the 129 profiles. It measures the distant approximation only. Individual detailed drawings have different geometry.

For the second comparison, [the verifier](verify.py) uses a disjoint sample of 150 depth-11 tiles. Selection uses the node name alone. The source tiles and returns do not overlap the fitting set. These points include walls, sparse returns and small rooftop details. Coverage is uneven and some roofs have very few returns. This check uses the same flight and cannot establish current conditions or independent survey accuracy.

The [viewer](../../viewer/roof-levels.mjs) checks the snapshot row, building ID, footprint including holes, mesh date and peak before drawing any stepped shell. The profiles add about 35 KB compressed. Walk makes no live lidar requests.

## Rebuild and verify

Use Python 3.13 with NumPy, SciPy, Shapely 2.1, pyproj, rasterio, laspy and lazrs. From the repository root, choose an empty cache outside the checkout. The two downloads total about 118 MiB. The scripts check each file against the [fit](source.sha256) or [additional sample](control.sha256) manifest.

```sh
cache=../roof-scan
python3 walk/roof-levels/source.py "$cache" --fetch
python3 walk/roof-levels/source.py "$cache" --fetch --control
python3 walk/roof-levels/build.py "$cache"
python3 walk/roof-levels/verify.py "$cache"
python3 street_build.py
node --test viewer/roof-levels.test.mjs viewer/far-city.test.mjs viewer/avenue.test.mjs viewer/walk-heights.test.mjs
```

The tests check outward normals, triangulated area around courtyards, exact peak heights, current row and footprint matches, compactness and the transitions between the two skyline passes and loaded models.
