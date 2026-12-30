# From the Charles to the horizon

Launch **Drone** from [Harvard Bridge](../walk.html?light=day#point=5746,-8468). Look east toward Boston Harbor and the islands, then follow the Charles west. The drone starts just above the pavement and settles into a 13-foot hover. Hold W to climb and Shift to climb faster. The maximum simulated height remains 5,200 feet above local terrain. The regional maps load when a visitor flies in Illustrated mode.

## How far should the scenery go?

Using a 6,371 km spherical Earth and no atmospheric refraction, the distance to sea level is √(2Rh + h²). At 400 feet the geometric horizon is 39.4 km away, at 1,000 feet it is 62.3 km, and at 2,000 feet it is 88.1 km. At the 5,200-foot simulation ceiling the geometric horizon is about 142 km away. It can extend beyond the mapped area, especially along the cardinal directions. The outer surface fades into haze before the edge. Elevated terrain can be visible beyond the geometric horizon. The baked square reaches 119.85 km from the atlas origin in every cardinal direction, and farther along diagonals. The viewer draws a curved surface behind the city. Distance haze and a soft outer fade conceal the edge. The renderer does not model atmospheric refraction or distant peaks outside that square.

The local map spans 39.95 km at 32 survey feet per pixel. The regional map spans 239.71 km at 256 feet per pixel. They overlap and blend from 77% to 99% of the local half-width. The mesh samples elevation at 256-foot intervals near the city, then 1,024 and 4,096 feet. A shared grid avoids cracks. The scene uses existing local streets, water, structures and picking in front of this background. The added geography is scenery only. Flight limits in the horizontal direction are unchanged.

## Inputs checked December 29, 2026

| Source | Use and limitations |
| --- | --- |
| [USGS 3DEP one arc-second DEM](https://www.usgs.gov/3d-elevation-program) | Eleven public-domain tiles in the current National Map mosaic. Elevation, converted from metres to US survey feet, is smoothed for relief and shading. Tile survey dates vary. Ocean cells have no ground elevation. |
| [ESA WorldCover 2021 v200](https://doi.org/10.5281/zenodo.7254221) | Four 10 m land-cover maps. The 2021 classes supply woods, vegetation, built areas, cropland, wetlands and open water, including outside Massachusetts. The maps are reprojected, resampled, hillshaded, recolored and compressed. They are not aerial photographs. |
| [US Census Bureau TIGER/Line 2025](https://www2.census.gov/geo/tiger/TIGER2025/) | Area water, linear water and roads for Essex, Middlesex, Norfolk, Plymouth, Suffolk and Worcester counties. Water polygons preserve islands. The 224 line parts labeled Charles Riv or Charles River Basin continue the river through narrow reaches toward its headwaters. A one-pixel symbol can overstate river and road widths. The detailed streets and bridge decks still take priority. |

© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). USGS and Census data are public domain. The palette, road symbols, sunlight and haze are illustrative. This layer supplies no navigational or property information.

### Checks and rebuild

Reprojection uses Massachusetts Mainland EPSG:2249 with the same (761000, 2963000) origin as atlas.py. The local raster is 18.92% water and the regional raster 39.79% by pixel count before road symbols. Local WorldCover fractions are 53.69% tree cover and 20.99% built area. Regional fractions are 49.69% and 3.28%. These are pixel checks on the two squares, not estimates of Cambridge land use.

Use Python 3.13 with NumPy, SciPy, rasterio, pyproj, pyshp 3.2 and Pillow with WebP. Run `python3 region/build.py /path/to/cache`, then `python3 street_build.py` and `node --test viewer/region.test.mjs viewer/aircraft.test.mjs`. The builder lists every input URL. The SHA-256 inventory in sources.json records the versions used. Review changes to the inventory when refreshing current USGS tiles. The source archives stay in the cache. About 5.9 MB of derived assets load on demand.
