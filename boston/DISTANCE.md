# Boston from the air

From central Cambridge, launch the drone, gain altitude and look south past Back Bay toward Roxbury, southeast toward Dorchester or east across the harbor. Try 400, 1,000 and 2,000 feet on a clear day, then compare a rainy view. This layer adds scenery only. The existing flight boundary, city records, search, collisions and detailed Boston models stay in place.

## Sources and scope

Checked December 29, 2026.

* The City of Boston Planning Department GIS team publishes [Boston Buildings with Roof Breaks](https://data.boston.gov/dataset/boston-buildings-with-roof-breaks) under the [Open Data Commons PDDL](https://opendatacommons.org/licenses/pddl/1-0/). The [shapefile](https://data.boston.gov/dataset/08fd5249-2d75-42ef-ac23-951f3e0ec259/resource/f3999b56-70c2-422e-888e-2f5f5a9d29c8/download/boston_buildings_with_roof_breaks.zip) is dated September 29, 2025. The City credits Infotech's 2011 imagery interpretation, later CyberCity3D and Urban Design Division work, and Esri 3D Basemaps with Nearmap elevations through 2025. Observation dates vary by structure.
* Ground heights use USGS 3DEP one arc-second DEM tiles [n43w071](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n43w071/USGS_1_n43w071.tif) and [n43w072](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n43w072/USGS_1_n43w072.tif), public domain. The files are mosaics with varied survey dates. Heights are smoothed, converted from meters to survey feet and sampled every 512 feet.
* The standalone ground colors use [ESA WorldCover 2021 v200](https://doi.org/10.5281/zenodo.7254221), [tile N42W072](https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N42W072_Map.tif). © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We reprojected, clipped, recolored, resampled and compressed the classes into a WebP. Shorelines are approximate.

The linked City field dictionary required sign-in. We interpret `BLDG_HGT_2` as height in feet and require agreement within two feet with `ROOF_ELEV_ - GRND_ELEV_`. Two checks against the familiar skyline in the existing viewer were 788.19 for 200 Clarendon and 748 for the Prudential (zero-based shapefile records 27086 and 31498). These towers remain in the detailed scene. The renderer uses relative height only and makes no assumption about the City's vertical datum.

## From outlines to scenery

The bake projects WGS84 to EPSG:2249, subtracts the atlas origin and selects building roof parts (`IEL_TYPE=BLDG`) from 128,608 records. It keeps clockwise exterior rings of at least 450 square feet with consistent heights of 8–900 feet. Each becomes an oriented rectangle scaled to the ring's area. It drops very sparse or narrow rectangles and excludes any rounded rectangle touching existing Boston or neighbor land triangles, building outlines or Cambridge building footprints. Distant blocks can overlap one another and simplify courtyards and setbacks. Materials and flat roof colors are illustrative.

The result contains **79,612 roof parts** in 99 tiles. Several parts can belong to one building. Within 2,000 feet of the test locations there are 1,500 in Roxbury, 1,325 in Dorchester, 1,808 in South Boston and 2,481 in East Boston. Each tile stores offsets east and north, width, depth, counterclockwise angle in degrees and height. Linear units are feet.

The 742 KB compressed layer loads above 100 feet. Where regional scenery is absent a 379 KB ground map supplies a backdrop. Blocks fade in from 180 to 500 feet. The viewer culls whole tiles, thins small roofs with distance and uses a lighter selection on small screens. The relief and roofs share sky depth, atmospheric haze and curvature. Tile draw order approximates distant occlusion, so a ridge or roof can hide less than it would in a street-level model.

## Rebuild

Download the four inputs above to one folder, naming the shapefile archive `roofs.zip` and keeping the TIFF filenames. The bake checks SHA-256 digests against the downloaded versions. A refreshed upstream tile needs a fresh review.

Use Python 3.13 with NumPy, SciPy, Shapely 2.1, pyshp 3.2, pyproj, rasterio and Pillow with WebP support. The bake also reads the existing Walk city and neighbor assets. From the repository root run

```sh
python3 boston/distance.py FOLDER
python3 street_build.py
node --test viewer/boston-distance.test.mjs viewer/boston.test.mjs viewer/neighbors.test.mjs
```
