# Cambridge roofs and exterior details

The [City of Cambridge GIS 3D download map](https://www.cambridgema.gov/gis/3d/3ddata/3ddatadownloadmap) supplies the 16 building tiles. Their OBJ files include roof, wall and base geometry. The collection draws on aerial imagery from different years. The dates in the tile catalogs range from 2010 to 2023, and 11,706 of the 13,567 accepted meshes are dated 2010. A visible building may have changed since then. A 2023 archive label does not date every model in it.

The [City's 3D program](https://www.cambridgema.gov/gis/3d/3ddata) describes the data as free and open. Its [OBJ guide](https://www.cambridgema.gov/gis/3d/3ddata/buildngmodelobj) describes use in web visualization and credits CyberCity 3D. The OBJ guide and bundled model readme specify no separate license code. The [City's open-data policy](https://www.cambridgema.gov/departments/opendata/news/2024/02/cambridgeadoptspddllicenseforopendataamilestoneforenhancedusabilityandpublictrust) applies PDDL by dataset. Preserve the 3D source and credit information separately from the software and 2D data licenses. The conversion includes geometry only. It omits textures, aerial photos, source links to commercial imagery and externally credited 3D Warehouse and BPDA objects.

## How footprints and models align

The input was the city's 2023 tiled building model collection. The sources and SHA-256 digests are in [mesh_sources.json](mesh_sources.json). The build reads the City catalogs and uses the ground elevation supplied with each model. The original state-plane offsets are 731100 ft east and 2902900 ft north. Coordinates in the web tiles are relative to 761000 ft east and 2963000 ft north in EPSG 2249. Z remains in NAVD88 feet. No rotation, stretching or manual alignment was added.

The builder projects each surface triangle onto the horizontal plane and unions the results. It compares that shape with the 0.1-foot city footprints by intersection area divided by union area. Where a City building ID is present, the best spatial match must agree with it and reach 65% overlap. Missing IDs require at least 85%. No other candidate may reach 50%. The centroid gap must be at most the larger of 8 feet and 10% of the square root of footprint area. If a positive mapped peak is available, the modeled peak above local ground must agree within the larger of 14 feet and 30% of the mapped peak. These thresholds are project choices for visual alignment. They cannot verify the currency of the roof or its legal height.

Of 22,436 catalog entries, 5,038 lacked a usable catalog ground and were excluded. The remaining filters and one-model-per-footprint selection yielded 12,239 ID-confirmed matches and 1,328 spatial-only matches. The median intersection over union was 91.1% and the median centroid gap was 1.13 feet. The 13,567 matches include 12,523 of the 14,206 features classified as BLDG. The remaining matches include 1,037 outbuildings, three mobile structures, two overhead walkways and two gas stations. The complete counts and tile bounds are in [tiles/index.json](tiles/index.json).

Each row of [tiles/models.csv](tiles/models.csv) records the city source row, model identifier, catalog date and available source credit. Its one-based row refers to this specific 2026 building footprint snapshot. Several IDs in the footprint layer repeat. The source row is the join key. A blank credit means the source catalog did not identify a model author. Of accepted models, 12,785 list CyberCity 3D, 341 list CyberCity 3D with Harvard Planning modifications and 441 have blank credit.

## Exterior hints

The [FY2027 parcel download](https://www.cambridgema.gov/gis/gisdatadictionary/assessing/fy2027/assessing_parcelsfy2027) includes the City's assessing table. The [Cambridge property dataset](https://data.cambridgema.gov/Assessing/Cambridge-Property-Database-FY2016-FY2027/eey2-rv59) is released under [PDDL 1.0](https://opendatacommons.org/licenses/pddl/1.0/). The conversion reads the unmodified City ZIP in memory. Only the assessment year, GIS ID, building sequence, style, stories, wall type and year built enter the conversion. The checksum covers these selected columns. Do not distribute the original ZIP with this project.

There were 30,255 assessment rows on 12,831 distinct GIS IDs. Only 9,783 IDs appeared once. Eligible parcels must have a unique map-lot reference in the atlas, a unique land-use join and one assessment row with building sequence 1. Vacant land, public open space and transportation uses are excluded. A parcel must intersect exactly one BLDG footprint by at least ten square feet and at least 5% of that footprint. The selected footprint must have at least 150 square feet and 90% on this parcel and less than 5% on any other. This deliberately omits ambiguous shared sites and most condominiums. The result is a parcel-based inference about a building.

[tiles/facades.json](tiles/facades.json) maps the same one-based source row string to an array with four entries in this order.

| Value | Interpretation |
| --- | --- |
| Material family | A broad visual grouping of the assessor's wall type. For example, brick includes veneer and glass includes the metal-and-glass category. |
| Style | Assessor's category, which sometimes describes use instead of architectural form. |
| Stories | Assessor's value, including fractional stories. It may differ from the number of visible window rows. |
| Year | Assessor's year built if between 1600 and 2026. It can be approximate. |

There are 7,160 hints, 6,929 of which match an accepted mesh. The file has 7,114 usable wall groups, 7,151 styles, 7,160 story values and 7,154 years. Missing values are JSON nulls. The hints do not specify paint, window geometry, exact door placement or current facade condition. Any rendering of those features is illustrative.

## Reproduction and format

Use Python 3.13 from the repository root. To check the supplied tiles offline with dependencies already installed, run `python3 buildings.py` followed by `python3 walk/check_meshes.py`. The first command recreates the local footprint file from the bundled 2D archive.

To rebuild the mesh tiles and exterior hints, follow the [atlas setup](../README.md) and run the following commands from the repository root. The project already includes the two parcel tables. If you need to recreate those tables, run the parcel and atlas builds in the README first.

```sh
python3 buildings.py
python3 walk/make_meshes.py
python3 walk/make_facades.py
python3 walk/check_meshes.py
```

The mesh builder downloads any missing City OBJ archives into the ignored `vendor/mesh-cache/` directory. Use `--cache PATH` to choose a different location. The facade builder downloads the original assessment archive anew on each run and reads it in memory. Both builders write to `walk/tiles/` by default. The scripts stop when the relevant City data or locally generated inputs no longer match the snapshot.

The conversion reads the exact snapshot of `buildings.json` recorded in `mesh_sources.json`. It checks each municipal archive and both parcel CSVs before reuse. The downloadable tile set is 24,257,648 bytes and contains 760,499 vertices and 1,242,877 triangles. Each little-endian binary starts with a uint32 model count followed by the following fields for each model.

| Field | Storage |
| --- | --- |
| City footprint source row | uint32 |
| Catalog ground, NAVD88 ft | float32 |
| Vertex and triangle counts | two uint32 values |
| XYZ vertices | three float32 values per vertex |
| Zero-based triangle indices, local to the model | three uint32 values per triangle |

The catalog ground may differ from a model's lowest vertex, especially on slopes. Some meshes have reversed face winding. Render both sides and skip zero-area faces when computing face normals. The checker found 30 tiny or degenerate triangles after Float32 conversion. It verified vertex bounds, finite coordinates, checksums, index ranges, unique source-row mappings and facade keys. These are geometric and data-integrity checks. No survey, on-site verification or photographic comparison is implied.
