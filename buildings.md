# Cambridge building footprints

The [City of Cambridge GIS dictionary](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_buildings) describes the [BASEMAP_Buildings shapefile](https://gis.cambridgema.gov/download/shp/BASEMAP_Buildings.shp.zip) and makes it available under the [Open Data Commons Public Domain Dedication and License 1.0](https://opendatacommons.org/licenses/pddl/1.0/). This snapshot was retrieved December 23, 2026. The dictionary lists October 28, 2026 as the last modification. The archive server reports November 2, 2026.

The basemap extends into a 200-foot fringe and includes the Charles River shoreline toward Boston. The converted data retains that coverage. Feature counts include ancillary structures and small mapping fragments. To count buildings within Cambridge, apply a city boundary and define how to treat cross-border footprints and ancillary structures.

## Using the file

Each row of `buildings.json` contains five values in order.

| Position | Value |
| --- | --- |
| 0 | City `BldgID` as a string. IDs beginning with `999-` identify structures without an address in the city dictionary. |
| 1 | `TOP_GL` in feet, the highest mapped point above local ground. Zero and negative heights become JSON `null`. Positive values remain unchanged. This field does not establish zoning height. |
| 2 | Original `TYPE` code. |
| 3 | List of polygons. Each polygon contains its exterior ring followed by any interior rings. Each ring is a flat array of alternating easting and northing, with the final edge implicit. |
| 4 | One-based physical shapefile row. Pair it with the source checksum to identify this specific snapshot. |

Absolute coordinates are in NAD83 Massachusetts Mainland State Plane, EPSG 2249, US survey feet. The archive's projection file specifies US survey feet for both horizontal and vertical coordinates and NAVD88 for the vertical datum. Coordinates are rounded to 0.1 ft for display. Output bounds run from 747716.7 to 773575.3 east and 2953957.1 to 2972572.6 north. Use the original shapefile for measurements that need the source precision.

## Coverage and quality checks

The archive contained 18,236 physical rows. Row 18,210 had a blank ID, blank type, zero area and no vertices. Of 18,235 mapped features, six needed topology-aware rounding to resolve invalid rings. One of these, row 17,371 (`999-5207`), covered only 0.001775 square feet and collapsed at the requested precision. The export omits both the empty row and that collapsed footprint.

The resulting 18,234 features have 18,231 distinct building IDs. Each of `114-3`, `218-2` and `129-7` belongs to two spatially separate footprints. Preserve both rows when joining sources. Eight exported fragments are smaller than one square foot. All exported geometries passed a separate reconstruction test for validity, positive area and open ring encoding. The file contains 18,240 polygons including five multipart features and 52 interior rings. A separate check matched every ID, type and converted height to its source row.

| Type | Features |
| --- | ---: |
| BLDG | 14,206 |
| OUTBLDG | 3,911 |
| MOBILE | 71 |
| OVHD-WALKWAY | 33 |
| BORDER | 5 |
| CONSTRUCT | 2 |
| FOUNDATION | 2 |
| GAS-STATION | 2 |
| PAD-CONC | 1 |
| RUINS | 1 |

Of the exported features, 17,984 have a positive height. Values range from 0.9 ft at `999-376` to 327.4 ft at `668-54`. The only other value above 300 ft is 306.7 ft at `502-1`. Of 250 missing heights, 249 were zero and one, `999-4266`, was −0.1 ft in the archive.

## Rebuilding

Run `python3 buildings.py` from the script directory. The script uses a sibling `vendor/` directory when available or installed Python packages otherwise. The tested versions were pyshp 3.2.0, Shapely 2.1.2 and NumPy 2.5.5. The script uses the cached City shapefile or downloads it if missing. Run `python3 buildings.py --refresh` to fetch the published file again. A changed source digest stops the build before replacing the cache.

The building, street and water archives keep the City's original `.cpg`, `.dbf`, `.prj`, `.shp` and `.shx` bytes. The packaging omits optional spatial indexes and XML administration history. The scripts verify the SHA-256 digest of the five members concatenated in filename order. This check works across ZIP compression settings. The first two rows below distinguish the source archive from the smaller file in this release.

| File or payload | SHA-256 |
| --- | --- |
| Original City building ZIP | `d305d2db409e3e798b99c9bf050751cd82841293fcd86d2c5337fa62d49dd6a3` |
| `sources/BASEMAP_Buildings.shp.zip` | `d79a6d197a657c5c5712a8131b430b26da6c5b4e03161162f187555a3acc3296` |
| Five building members | `eda4cc484d1bf1695363c5d62d50713c3adcac7eac0a06eebfe199ce532db07a` |
| Five [street centerline](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines) members | `0ad6890f293ee5199a4387030626ff25160cd280d4343df510b0d37824c3dd71` |
| Five [water](https://www.cambridgema.gov/gis/gisdatadictionary/hydro/hydro_waterbodies) members | `6589a8b6773d6326e86f7b229098e5ab7157c402fb28e57776e41910d0510249` |
| `buildings.json` | `cf19b9e80d235ddfd7a3a197d4c0917a2dd90fe821caab5a85c36e9d0df9e06e` |
