# Towns past the city line

Walk can draw the neighboring towns as scenery, so Cambridge does not end at an empty lawn. They are off the map: no streets to walk or drive, no records to open and no search results, and the drone stops 1,500 feet past the last mapped street. No other page draws them. [Boston](../boston/README.md) works the same way.

Each town is one file here, such as `somerville.json`, with its own note beside it. `street_build.py` picks up whichever are present, so towns can be added or removed on their own. A town loads the first time a visitor comes within 900 feet of it, or within the drone's view.

## Build one

```
python3 neighbors/fetch.py somerville FOLDER
python3 neighbors/build.py somerville FOLDER
python3 street_build.py
```

`fetch.py` needs laspy with a LAZ reader, numpy and pyproj. `build.py` needs numpy, scipy, shapely 2.1 and Pillow. `../viewer/neighbors.mjs` draws the result.

## Measured, and guessed

| Part | Basis |
| --- | --- |
| Building outlines | Mapped roof outlines. Anything Cambridge's or Boston's data already draws is left out, and so are sheds |
| Heights | 2021 laser scan, simplified to a few flat levels |
| Ground | Cambridge's own terrain where it reaches past the line, then the 2021 laser scan every 200 feet |
| Streets and water | One flat picture, 8 feet to a pixel. Street widths are estimated from road class |
| Trees | Tall treetops from the scan. Shapes and colors are generic |
| Wall colors, windows and night lights | **Made up** from building size. Not a survey of materials |

Buildings finished after the 2021 scan are missing or show what stood there before.

## Sources

| What | Source | Terms |
| --- | --- | --- |
| Building outlines | [MassGIS Building Structures](https://www.mass.gov/info-details/massgis-data-building-structures-2-d) | Public record |
| Roads | [MassGIS-MassDOT Roads](https://www.mass.gov/info-details/massgis-data-massgis-massdot-roads) | Public record |
| Town lines and water | MassGIS municipal boundaries and 1:25,000 hydrography | Public record |
| Boston neighborhoods and parks | [Analyze Boston](https://data.boston.gov/) | Open Data Commons PDDL |
| Heights, ground and trees | USGS 3DEP lidar, Central Eastern Massachusetts 2021 | Public domain |
