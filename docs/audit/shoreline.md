# Reading Cambridge’s old shoreline

Checked December 27, 2026. **The [1886 view](../../topo/#date=1886) highlights about 127 hectares in 20 areas.** Those are places where the old map shows water and the modern map suggests land. The drawings alone cannot establish how much land was filled, when work happened or who did it.

![Map of Cambridge. The largest highlighted areas are on the MIT riverfront, near East Cambridge and along Miller’s River. Orange strips show additional differences when the two maps are compared directly.](shoreline.svg)

## What the area means

**High confidence in the arithmetic.** The 20 area labels in [filled.json](../../topo/filled.json) add to 1,265,759 m². The mapped polygons themselves cover 1,265,684 m², a difference of 75 m². Both round to 126.6 hectares. None of the highlights overlap the City’s water, pond, stream or retention classes. About 0.85 ha overlaps its two wet area classes. The [City’s water layer](https://www.cambridgema.gov/gis/gisdatadictionary/hydro/hydro_waterbodies) has a July 27, 2021 modification date. It includes wetlands and gives no observation date for individual features.

**Lower confidence in a total for land change.** We clipped the 15 [historic water polygons](../../topo/shoreline.json) to the [project’s city outline](../../grid/index.json) and removed the open water classes in the [municipal archive](../../sources/HYDRO_WaterBodies.shp.zip). That direct comparison gives **147.18 ha**, including 20.64 ha outside the highlights. Removing mapped wet areas as well gives 145.62 ha. The direct comparison includes small patches and narrow edges, some of which could result from differences in alignment, tides or how the water was drawn. About 0.03 ha in the highlights falls beyond the direct comparison. No highlights were redrawn from this check.

| Test on the direct comparison | Result |
| --- | --- |
| Substitute the full [City boundary](https://gis.cambridgema.gov/download/shp/BOUNDARY_CityBoundary.shp.zip) for the simplified outline | 147.18 ha, unchanged to two decimals |
| Move all 1885–86 water 13 m in each of four compass directions | 144.66–150.54 ha |
| Repeat at 31 m | 143.41–156.15 ha |

The shifts use the [street corner errors](../../topo/README.md#how-the-outlines-were-made) for scale. The ranges show sensitivity to a uniform shift. Local distortions vary, and the ranges give no statistical confidence interval. The tracing also omits channels narrower than about 30 m. At Alewife a narrow gap between a pond and a ditch may inflate the highlighted area.

## Map dates and original images

The [source list](../../topo/sheets.csv) has 101 rows. The eight USGS views use 24 scans. This review excludes the 1854 Walling map and 1916 Bromley atlas. The dates below were checked against the map margins, including the four sheets in each of the 1943, 1949, 1956, 1970 and 1977 groups. Links in the table open individual USGS scans in GeoTIFF format. Each sheet has its own scale, edition and coverage.

| View | What to inspect |
| --- | --- |
| [1886](../../topo/scans/1886.webp) | [Boston 352499](../../evidence/records/boston-1886-water.json) gives the survey as 1885–86 at lower left and the edition as August 1893 at lower right. |
| [1900](../../topo/scans/1900.webp) | [Boston 352504](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston_352504_1903_62500_geo.tif) gives 1898–1900 in the survey credit and July 1903 for the edition. |
| [1943](../../topo/scans/1943.webp) | The preliminary sheets give 1943 for mapping. On [Boston North 350028](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20North_350028_1943_24000_geo.tif), compare the lower margins for the mapping year and preliminary 1944 edition. |
| [1949](../../topo/scans/1949.webp) | [Lexington 351835](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Lexington_351835_1946_31680_geo.tif) identifies a 1946 edition, 1949 revision and corrected 1950 reprint. The legends on [Boston South 350874](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20South_350874_1954_25000_geo.tif) and [Newton 351155](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Newton_351155_1954_25000_geo.tif) specify **1950 road data**. |
| [1956](../../topo/scans/1956.webp) | The sheets say aerial photographs in 1955, field check in 1956. [Boston South 350035](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20South_350035_1956_24000_geo.tif) also identifies Coast and Geodetic Survey chart 246 from 1956. |
| [1970](../../topo/scans/1970.webp) | All four identify 1969 aerial photographs. The southern pair was field checked in 1970 and the northern pair in 1971. [Boston South 350037](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20South_350037_1970_24000_geo.tif) cites selected hydrography from charts 246 and 248 dated 1971. |
| [1977](../../topo/scans/1977.webp) | All four orthophotoquads give April 1, 1977 for aerial photography. See [Boston North 350869](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20North_350869_1977_25000_geo.tif) at lower left. |
| [1978](../../topo/scans/1978.webp) | The right margins of [Boston North 350867](../../evidence/records/boston-north-1978-water.json) and [Boston South 350871](https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/MA/MA_Boston%20South_350871_1987_25000_geo.tif) give 1978 photography and 1979 field checks. Both use **selected hydrography from 1982 charts**. Editing dates are 1985 and 1987. Which particular shores used the charts is unclear. |

## Repeat the calculation

From the repository root with [the project dependencies](../../requirements.txt) installed, run `python3 docs/audit/shoreline.py`. This uses the local city outline and source archive, including all 74 municipal features. Add `--write` to refresh the illustration. Only the display simplifies the geometry further. The optional comparison above with the full City boundary used the [pinned boundary download](../../layers/fetch_grid_streets.py) separately.
