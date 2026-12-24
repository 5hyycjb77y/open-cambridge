# Hampshire Street fixtures

[The inventory](furniture.json) uses nine City of Cambridge GIS layers. Their City revision dates range from 2020 to 2026. The [manifest](furniture-sources.json) gives the data dictionary, download URL, exact digests, counts and [PDDL terms](https://opendatacommons.org/licenses/pddl/1-0/) for each layer. Use the [Hampshire Street project page](https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/hampshirestreetsafetyimprovementproject) for later street changes. The older layers may disagree with the newer plan.

The extract covers locations within 220 feet of a line along Hampshire Street from Prospect through Columbia and Windsor to Webster Avenue. This includes nearby side streets. The builder selects records by type and status where available, then keeps one record per kind at each rounded location.

| City record | Count | What appears in the walk |
| --- | ---: | --- |
| Pedestrian ramp | 74 | 73 illustrative tactile pads aligned to nearby sidewalk edges. One has no suitable match. |
| Catch basin | 72 | Slotted grates |
| Bike rack | 40 | Rings and inverted U racks. Parked bicycles are illustrative. |
| Utility pole | 18 | Timber poles with crossarms |
| Signal | 14 | Four mapped points at Prospect, six at Columbia and four at Windsor |
| Hydrant | 14 | Painted hydrants |
| In-service metered space | 13 | Space centroids in the inventory only. They cannot locate meter hardware. |
| Litter barrel | 11 | Round bins or rectangular compactors |
| Park bench | 2 | Slatted seats oriented along the longest mapped edge |

The signal layer places all 14 points on the roadway. The viewer treats each as an overhead signal. The builder estimates 12 supports on nearby sidewalks, avoiding mapped trees, poles, ramps, racks, bins, lights and hydrants. Two pairs of signals share supports. Street names identify the crossing roads. Signs, mounting hardware, directions, colors, phases and timing are illustrative. The scene does not represent live traffic or an observed signal program. Fixture models, finishes, parked bikes and warning surfaces do not document current conditions or accessibility.

## Read a record

Each array holds the feature kind, east coordinate, north coordinate, detail and one-based source row. Positions use integer tenths of a US survey foot from (761000, 2963000) in EPSG 2249. The point is the source geometry's centroid. The row number applies to the exact archive in the manifest.

- Signal detail holds the City's intersection number and the estimated support east and north coordinates.
- Ramp detail holds the estimated pad center east and north and its rotation in radians counterclockwise from east. Zero omits the plate.
- Bench detail holds the longest edge's east and north differences in feet.
- A detail of one marks a classic post and ring rack or a Bigbelly bin. Other details default to zero.

## Reproduce the extract

Install the packages in the repository's `requirements.txt` and keep `walk/streets.json.gz` in place. Run the following from the repository root.

```sh
scratch=$(mktemp -d)
python3 walk/furniture.py --fetch --out "$scratch"
cmp "$scratch/furniture.json" walk/furniture.json
cmp "$scratch/furniture-sources.json" walk/furniture-sources.json
```

The builder verifies the five named shapefile components before reading each source. Updated downloads will fail that check. To use matching local City downloads offline, replace `--fetch` with `--raw /path/to/archives`. Use `--streets` for an alternate copy of the street geometry. Omitting `--out` writes to the script's directory.
