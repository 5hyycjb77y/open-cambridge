# Boston across the river

Walk draws Boston and a little of Brookline as a view from Cambridge: from the riverbank, the bridges and the drone. It covers Allston, Boston University, Kenmore Square, the Fenway, Back Bay, Beacon Hill, the West End and downtown. It is scenery beyond the edge of the map. As with Somerville and the other neighbors, it has no streets to walk or drive, no records to open and no search results, and the drone stops 1,500 feet past the last mapped street. No other page draws it.

It loads the first time a visitor comes within 900 feet of the Charles or takes off with the drone, and adds about 820 KB. In rain and mist the haze still closes in.

## Files

- `fetch.py FOLDER` downloads the inputs.
- `build.py FOLDER` writes `walk/boston.json.gz` (buildings, ground, shoreline, trees) and `walk/boston-ground.webp` (roads, parks and water from above). It needs numpy, scipy, shapely 2.1 and Pillow.
- `../viewer/boston.mjs` draws them. `../viewer/boston-landmarks.mjs` holds the landmarks drawn by hand. `../viewer/river-haze.mjs` clears the haze over the river while Boston is showing.

## Measured, and guessed

| Part | Basis |
| --- | --- |
| Building outlines | Mapped roof outlines. Buildings with two outlines keep one |
| Heights and setbacks | 2021 laser scan, simplified to a few flat levels |
| Ground and shoreline | 2021 laser scan every 200 feet, and City shoreline maps |
| Trees | Tall treetops in parks and near the river from the scan. Shapes and colors are generic. Trees touching a building are left out |
| Wall colors and windows | **Guessed** from height and neighborhood. Not a survey of materials |
| Lit windows at night | **Made up** |

## Landmarks drawn by hand

Newell Boathouse and the river bridges have their own models, made from photographs. Nothing here is drawn on top of them, and `../viewer/hand-drawn.test.mjs` checks that. A bridge added to `riverCrossings` is protected the same way.

WHOOP's headquarters, the Citgo sign, BU's Center for Computing & Data Sciences, the Prudential Tower, the old John Hancock building and its beacon, the State House, the Custom House roof, Harvard Stadium, Baker Library's cupola, the Zakim Bridge and the Hatch Shell. Their details are simplified. Signs are redrawn from scratch and show where things are; they suggest no sponsorship.

Finished after the scan, so placed from published descriptions:

- **WHOOP**, One Kenmore Square: eight floors on the measured lot. The lettering's size and place are estimates.
- **Citgo sign**: 60 feet square, moved in 2026 about 120 feet east and 30 feet higher. The new spot is worked out from those distances and the old sign's place in the scan.
- **BU's Center for Computing & Data Sciences**: 305 feet and 19 floors. The offsets of its stacked boxes are by eye.
- **Winthrop Center**, **South Station Tower** and **Raffles Boston**: plain glass blocks at their published heights.

The Zakim Bridge follows its mapped road. Its tower and cable sizes are approximate and have not been checked against drawings.

## Sources

| What | Source | Terms |
| --- | --- | --- |
| Building outlines | [MassGIS Building Structures](https://www.mass.gov/info-details/massgis-data-building-structures-2-d). Credit: MassGIS, City of Boston | Public record |
| Roads | [MassGIS-MassDOT Roads](https://www.mass.gov/info-details/massgis-data-massgis-massdot-roads) | Public record |
| Parks, water and shoreline | [Analyze Boston](https://data.boston.gov/) Open Space, Hydrography and 2020 census tracts | Open Data Commons PDDL |
| Heights, ground and trees | USGS 3DEP lidar, Central Eastern Massachusetts 2021 | Public domain |
| Citgo sign's move | [City of Boston](https://www.boston.gov/news/familiar-glow-returns-kenmore-square) and local reporting, November 2026 | Facts only |
| Newer building heights | BU, WHOOP, Boston Planning Department and Skyscraper Center descriptions | Facts only |

The Boston Planning Department's 3D city model was not used, because its download page states no license.
