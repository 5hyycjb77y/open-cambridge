# Cambridge roofs and exterior details

The [City of Cambridge GIS 3D download map](https://www.cambridgema.gov/gis/3d/3ddata/3ddatadownloadmap) supplies the 16 building tiles. Their OBJ files include roof, wall and base geometry. The collection draws on aerial imagery from different years. The dates in the tile catalogs range from 2010 to 2023, and 11,767 of the 13,793 accepted meshes are dated 2010. A visible building may have changed since then. A 2023 archive label does not date every model in it.

The [City's 3D program](https://www.cambridgema.gov/gis/3d/3ddata) describes the data as free and open. Its [OBJ guide](https://www.cambridgema.gov/gis/3d/3ddata/buildngmodelobj) describes use in web visualization and credits CyberCity 3D. The OBJ guide and bundled model readme specify no separate license code. The [City's open-data policy](https://www.cambridgema.gov/departments/opendata/news/2024/02/cambridgeadoptspddllicenseforopendataamilestoneforenhancedusabilityandpublictrust) applies PDDL by dataset. Preserve the 3D source and credit information separately from the software and 2D data licenses. The conversion includes geometry only. It omits textures, aerial photos, source links to commercial imagery and externally credited 3D Warehouse and BPDA objects.

In Illustrated views, Walk draws several hundred ordinary houses from [building models](../building-models/README.md#show-the-models-in-walk) instead. Their shapes are in `house-models/`, apart from the City tiles described here. Geometry keeps the original City shape or footprint fallback.

## How footprints and models align

The input was the city's 2023 tiled building model collection. The sources and SHA-256 digests are in [mesh_sources.json](mesh_sources.json). The build reads the City catalogs and uses the ground elevation supplied with each model. The original state-plane offsets are 731100 ft east and 2902900 ft north. Coordinates in the web tiles are relative to 761000 ft east and 2963000 ft north in EPSG 2249. Z remains in NAVD88 feet. No rotation, stretching or manual alignment was added.

The builder projects each surface triangle onto the horizontal plane and unions the results. It compares that shape with the 0.1-foot city footprints by intersection area divided by union area. Where a City building ID is present, the best spatial match must agree with it and reach 65% overlap. Missing IDs require at least 85%. No other candidate may reach 50%. The centroid gap must be at most the larger of 8 feet and 10% of the square root of footprint area. If a positive mapped peak is available, the modeled peak above local ground must agree within the larger of 14 feet and 30% of the mapped peak. A lower model is still accepted when the mapped peak is shared, as described below. These thresholds are project choices for visual alignment. They cannot verify the currency of the roof or its legal height.

Of 22,436 catalog entries, 5,038 lacked a usable catalog ground and were excluded. The remaining filters and one-model-per-footprint selection yielded 12,457 ID-confirmed matches and 1,336 spatial-only matches. The median intersection over union was 91.1% and the median centroid gap was 1.13 feet. The 13,793 matches include 12,748 of the 14,206 features classified as BLDG. The remaining matches include 1,038 outbuildings, three mobile structures, two overhead walkways and two gas stations. The complete counts and tile bounds are in [tiles/index.json](tiles/index.json).

Each row of [tiles/models.csv](tiles/models.csv) records the city source row, model identifier, catalog date and available source credit. Its one-based row refers to this specific 2026 building footprint snapshot. Several IDs in the footprint layer repeat. The source row is the join key. A blank credit means the source catalog did not identify a model author. Of accepted models, 12,959 list CyberCity 3D, 386 list CyberCity 3D with Harvard Planning modifications and 448 have blank credit.

### Shared footprint peaks

The City layer often gives every part of a connected complex the same five elevations: `BASE_ELEV`, `ELEV_SL`, `TOP_SL`, `ELEV_GL` and `TOP_GL`. The mapped peak then describes the tallest part. For example, 206-9 and the larger building attached to it, 206-10, both list 100.8 feet. Their models reach 55.4 and 103.8 feet.

The builder accepts a model below the mapped peak when all five values repeat on a footprint within one foot and every other test passes. This adds 226 models. A model that agrees with the mapped peak still takes precedence. The [building dates table](../data/building-dates.csv) marks these rows `shared_footprint_peak`. The mapped peak itself is unchanged. Geometry shows the new models. Illustrated uses them too, except where a building already had its own drawing. That includes façades drawn on the plain footprint at an estimated height, the [MIT illustrations](DISTRICT-MIT.md) and the featured buildings in the original pilot. Background pilot sites use the models. A taller model, or a peak that is not shared, still counts as a conflict.

A random sample of ten such rows was compared with the [USGS spring 2021 laser survey](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json) on December 28, 2026. The 99th percentile roof return fell within ten feet of the model on seven and of the mapped peak on none. Rows 6297, 17025 and 17053 were unclear. The sample is too small to give an error rate, and a model can still omit rooftop features. No other rows were measured for this rule.

## Exterior hints

The [exterior evidence notes](FACADES.md) explain the linkage to the City’s assessment, address and parcel data. The [attribute table](tiles/facades.json) contains at least one field for 9,576 buildings. Of these, 9,339 have a corresponding 3D mesh. Some entries contain only the year built. [Supporting data](tiles/facade-evidence.json) supplies roof form, covering and, for a subset of condominium buildings, documented residential levels. Building heights and roof geometry come from the 3D model where available. The records do not establish paint color, exact window placement or current facade condition.

## Reproduction and format

Use Python 3.13 from the repository root. To check the supplied tiles offline with dependencies already installed, run `python3 buildings.py` followed by `python3 walk/check_meshes.py`. The first command recreates the local footprint file from the bundled 2D archive.

To rebuild the mesh tiles and exterior hints, follow the [atlas setup](../README.md) and run the following commands from the repository root. The project already includes the two parcel tables. If you need to recreate those tables, run the parcel and atlas builds in the README first.

```sh
python3 buildings.py
python3 walk/make_meshes.py
python3 walk/make_facades.py
python3 walk/check_meshes.py
```

The mesh builder downloads any missing City OBJ archives into the ignored `vendor/mesh-cache/` directory. Use `--cache PATH` to choose a different location. The facade builder reads the assessment and address archives in memory on each run. Both builders write to `walk/tiles/` by default. The scripts stop when the relevant City data or locally generated inputs no longer match the snapshot.

The conversion reads the exact snapshot of `buildings.json` recorded in `mesh_sources.json`. It checks each municipal archive and both parcel CSVs before reuse. The downloadable tile set is 24,821,724 bytes and contains 779,076 vertices and 1,271,005 triangles. Each little-endian binary starts with a uint32 model count followed by the following fields for each model.

| Field | Storage |
| --- | --- |
| City footprint source row | uint32 |
| Catalog ground, NAVD88 ft | float32 |
| Vertex and triangle counts | two uint32 values |
| XYZ vertices | three float32 values per vertex |
| Zero-based triangle indices, local to the model | three uint32 values per triangle |

The files in `house-models/` use the same format. A row in its `index.json` holds the building ID, wall kind, wall, roof, trim and brick colors, whether the photo check passed and the median roof error in feet. A building with more than one wall finish has a ninth value, a list of `[kind, color, first triangle]`. Its triangles are sorted by finish. Those before the first listed triangle have the main finish. The last entry can have the kind `roof`. It lists roof faces that are as steep as a wall.

The catalog ground may differ from a model's lowest vertex, especially on slopes. Some meshes have reversed face winding. Render both sides and skip zero-area faces when computing face normals. The checker found 31 tiny or degenerate triangles after Float32 conversion. It verified vertex bounds, finite coordinates, checksums, index ranges, unique source-row mappings and facade keys. These are geometric and data-integrity checks. No survey, on-site verification or photographic comparison is implied.

## Distant roof levels

Around Kendall and MIT, [129 measured profiles](roof-levels/README.md) give distant Illustrated buildings lower wings and setbacks while keeping the catalog peak. A loaded survey or custom drawing takes precedence. Geometry retains the City reference.
