# Commercial roof details in illustrated Walk

For snapshot `cambridge-2026-12-23`, 2,002 rooftop survey features passed the plan and height checks on 374 eligible commercial footprints. These include 1,526 fan records, 17 generator records, 369 other rooftop structures and 90 solar outlines across eight roofs. Counts describe the fitted source records before Walk applies distance limits, mesh availability and custom building exclusions. A record can represent a bank of equipment. Individual fan disks and solar module counts are illustrative.

## Sources and limitations

Checked 2026-12-26. The City of Cambridge GIS [Rooftop Mechanicals](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_rooftopmechanicals) and [Rooftop Solar Panels](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_rooftopsolarpanels) dictionaries credit WSP. They describe a one-inch-to-40-foot basemap from the April 12 and April 22, 2018 flights. Both list a last modification of 06-09-2020 and [PDDL 1.0](https://opendatacommons.org/licenses/pddl/1.0/). The two shapefiles contain 10,827 mechanical and 2,111 solar features citywide. Their outlines, mechanical types and `TOP_GL` values guide the illustration. The solar layer itself identifies the feature class even where the type field is blank.

[Walk's City 3D meshes](../walk/MESHES.md) supply the roof surfaces. See [model dates and credits](../walk/tiles/models.csv) by footprint row and building ID. Host and equipment dates can differ. Neither record establishes current installation or occupancy. Housings, vents, colors, mounts and solar subdivisions are interpretations. The illustration leaves the source layers and geometry view unchanged.

## Matching and display

At [126 Prospect St](../walk.html#F_763810_2959398~row-14799), the 2010 mesh sets the whole roof level with the outer parapet. [Illustrated](shopfronts/prospect-office.mjs) keeps all four corners. The membrane steps down inside that rim. The USGS 2021 returns near the rim put the base at 13.61 feet in the Walk height frame, 1.67 below the ordinary street seat. The nearly level membrane is about 27.04 feet above that base. This leaves out the shallow drainage slopes.

For a spatial check, count every 2021 building return at least 1.9 feet inside the outline in one of three staggered groups of three-foot squares. On 564 returns the median absolute height difference is 4.02 feet at the ordinary Walk placement, 2.35 at the corrected base with the old roof and 0.13 on the lower deck. This includes returns on the equipment. It checks deck height against the same scan used for the drawing. The upper tenth still differs by about three feet or more.

The copy seats the nine fans 5588–5596 and three low housings 2040–2042 on the membrane. The two later City flights show a small fitting further along the roof than 2039, and in 2026 a pair of large light-colored housings sit near Prospect. Blue covers obscure some units in 2023. The white pair, a rear unit, an additional fan and the small fitting are illustrations. The archive and its original overlay remain available with the street drawings turned off.

At [140 River St](../walk.html#F_761842_2957770~row-4588), filed under 53 Pleasant St, Walk puts the main eaves at 17.233 feet plus the City model height. The [Illustrated roof](shopfronts/pleasant-river.mjs) dips toward its inside corner and slopes down to the side lane on the lower wing. The 2021 USGS scan guides the fit. One in three staggered three-foot squares was left out of the height fit. On building returns at least 1.75 feet inside each roof, the median absolute height difference falls from 0.20 to 0.04 feet on the upper part (1,271 returns) and from 0.35 to 0.02 on the lower (54). These are checks of the deck heights, including outliers over the equipment.

The archive places three housings here. In the 2018 rectangles for 2946, 2947 and 2948 the highest building returns in 2021 were 14.56, 17.08 and 15.94 feet above the Illustrated base. The old tops were 17.83, 19.00 and 17.80 feet. Both the 2023 and 2026 flights linked below show a changed layout. Two larger housings match groups of 30 returns apiece. A low box remains at 2947 and the square flue near Kinnaird Street has a distinct long shadow. The grilles, caps and finishes are estimates. The new fittings require the matching roof planes. With districts off the archived rectangles stay on the original mesh.

At [488 Green St](../walk.html#F_761995_2959009~row-5006), [Illustrated](shopfronts/green-street.mjs) adds the raised workshop between 18.6 and 67 feet behind the front wall. The 2021 USGS scan supplied the extent and the crown. Fitting the heights skipped one of every three five-foot squares in a staggered pattern. On 2,878 building returns in those squares the median absolute height error drops from 5.48 feet on the flat City surface to 0.06 feet across five joined strips. This checks the heights only. The window spacing along the raised part is an estimate.

The [2023](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bluesky_2023/MapServer) and [2026](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer) City flights show six groups of roof lights toward the rear and two L-shaped screens around housings 3153–3156. The [leasing photo](../walk/SHOPFRONTS.md#green-st) shows the screen over 488. Of 162 returns near the two screen tops, 147 have the vegetation classification. The corners in both flights support using these returns here. The scan puts the four housings lower than the screens. Their surveyed outlines and original heights remain in the archive.

At [853–863 Main St](../walk.html#F_764640_2957746~row-14155), the 2021 laser returns at the two Main Street eaves give the [Illustrated building](shopfronts/main-bishop.mjs) a shared base of 4.701 ft. Across the 120 fitting returns the median absolute roof height difference falls from 2.49 ft to 0.13 ft. On the opposite Bishop Allen edges the medians fall from 2.32 and 2.39 ft to 0.16 ft each. The west end still differs by 0.62 ft. The five original footprints remain in place. In survey order (4464–4468), the fitted tops are 40.08, 30.49, 40.18, 27.70 and 31.62 ft above that base. Geometry keeps the original placement.

At [29 River St](../walk.html#F_762592_2958257~row-4767), the 2021 scan places the top of fan 3033 at 18.17 ft above Walk's base. The drawing keeps the original footprint and 14.77 ft support. The 2.3 ft survey housing remains the default with districts off.

At [290–294 Concord Ave](../walk.html#F_755033_2965036~row-10795), the 2021 laser returns over fan 7235 cluster at 18.86 feet above the mesh base. The [Walden corner](shopfronts/walden-shops.mjs) uses that lid height with the archived position and 16.66-foot support. The default 0.2-foot cover remains available with districts off.

At [221–225 Concord Ave](../walk.html#F_755676_2964812~row-10541), the archive retains fan 7206 on the 2018 flat roof. The 2021 survey puts the new gabled house above that location. Walk omits the fan only when the [Illustrated courtyard](shopfronts/concord-court.mjs) replaces its support. With the district drawing off, the original roof still carries the fan.

[The commercial index](commercial.py) checks building IDs and parcel shares against [all overlaps](../data/building-parcel-overlaps.csv). The roof builder requires the whole survey polygon inside exactly one building with a matching index entry and a City mesh. It skips known construction years after 2018. A one-part polygon must fill at least 86% of its minimum oriented rectangle. The rectangle is quantized, inset and tested again against the outline. Overlapping placements are omitted. The entire rectangle must sit on the highest intersecting mesh triangles within 0.025 feet of a common level. This excludes sloping roofs, stepped edges and courtyards.

Walk expresses each plane relative to the building base. `TOP_GL` measures the surveyed highest point above local ground. Ground references and survey years vary. The builder skips differences below −2.5 feet or above 12 feet for mechanicals and 4 feet for solar. Differences below 0.65 feet receive a shallow 0.2-foot cap to avoid doubling a modeled structure. The remaining heights approximate the difference. Walk adds terrain height separately to every instance. Each batch uses at most two instanced meshes for all rectangular pieces and round fans. Where the waterfront model owns a separate roof, its fittings are batched separately.

[The fitted index](commercial-roofs.json) maps snapshot footprint row to `[building ID, Walk tile, features]`. An optional fourth entry lists zero-based indices of features that also fit the matching Memorial Drive study mesh. The builder checks coverage and level again on those triangles and permits a height difference below 0.012 feet. Each feature stores `[kind, source row, east, north, angle, length, width, support level, rise]`. Kind 0 denotes solar, 1 a fan, 2 a generator and 3 another structure. Source rows are one-based in the pinned shapefile for that layer. Coordinates are EPSG:2249 relative to 761000 east and 2963000 north in US survey feet. Distances use tenths of a foot except support level in hundredths. Angles use milliradians counterclockwise from east. Every rendered piece carries its footprint row in `userData.instances` and its source row in `userData.rooftopFeatures`, positive for mechanicals and negative for solar.

- **340 River St** uses building 681-5, row 4213, tile E-4. Parcel 128-72 accounts for 99.975% of the footprint and 128-30 for the remainder. Solar row 100 reports a 44.0-foot top above ground. It receives a shallow cap on the 45.19-foot model plane.
- **4 Canal Pk** uses building 468-4, row 5508, tile H-3, parcel 8-61. Mechanical row 3360 reports a fan at 85.9 feet above ground. Its model support is 85.82 feet.
- **55 Cambridge Parkway** uses building 552-6, row 15768. All nine fitted features sit on the 126.08-foot tier, clear of the lower terrace.

## Reproduction

Use Python 3.13 with the root [requirements](../requirements.txt) and Node 24 with the viewer dependencies. From the repository root, keep the unmodified downloads outside the worktree. The builder checks SHA-256 over the sorted DBF, PRJ, SHP and SHX contents of each ZIP and verifies tile hashes. Omit the roof builder's `--check` flag to regenerate the fitted JSON.

```sh
cache="$(mktemp -d)"
curl -fsSL https://gis.cambridgema.gov/download/shp/BASEMAP_RooftopMechanicals.shp.zip -o "$cache/RooftopMechanicals.zip"
curl -fsSL https://gis.cambridgema.gov/download/shp/BASEMAP_RooftopSolarPanels.shp.zip -o "$cache/RooftopSolarPanels.zip"
python3 viewer/commercial.py --check --audit "$cache/overlaps.json"
python3 viewer/commercial-roofs.py --sources "$cache" --check
node --test viewer/commercial-roofs.test.mjs
```
