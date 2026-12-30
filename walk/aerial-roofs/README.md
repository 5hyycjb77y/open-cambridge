# Spring roof colors for Walk

The generic distant roofs in Walk use a single swatch of natural color per footprint where possible. These are **illustrative colors**. The spring flight records reflections, weather, shadow and the angle of each roof. It cannot establish a material, prove a construction date or tell us what is on a hidden slope. The normal Walk lighting and surface textures are still applied. Near models, authored roof finishes, walls, geometry, the atlas and the City data are unchanged.

## Sources and registration

- [MassGIS, 2025 aerial imagery](https://www.mass.gov/info-details/massgis-data-2025-aerial-imagery), spring 2025 leaf-off, checked 2026-12-30. The publisher allows public use and distribution. The 18 JPEG 2000 tiles from its [tile index](https://s3.dualstack.us-east-1.amazonaws.com/download.massgis.digital.mass.gov/images/coq2025_jp2/COQ2025INDEX_POLY.zip) cover Cambridge building centers. The filenames and checksums in [source.sha256](source.sha256) locate the exact images. The last band is near infrared. No aerial image is shipped or requested by the viewer.
- City of Cambridge, snapshot `cambridge-2026-12-23`, Walk sites, BASEMAP_Buildings, building dates and coverage as of `516f8c76` (including the new illustrations at 139–141 Elm and 14 Antrim). Join on source row and building ID. Reproject local tenths of US survey feet from the Walk origin (761000, 2963000 in EPSG 2249) into the imagery's NAD83(2011) UTM 19N, EPSG 6348, in meters. Use the first 30 cm overview of the 15 cm source, matching sample centers to the polygon including any courtyard holes.

Skip protected drawings, previous aerial readings, published overrides, missing heights and known new footprints or construction from 2025 onwards. Inset the footprint by the larger of 1.5 m and 12% of the height to reduce parallax. Reject clipped insets, very small cores, vegetation, glare, strong shadow and roofs without a coherent color cluster. The remaining 7,918 swatches use a per-channel median near the 60th percentile of brightness. Compress the range in sRGB before linear shading. Polygons with multiple finishes use one dominant color. Adjacent trees, solar panels, misregistration, recent changes and shadows can still affect a swatch. A missing or mismatched key keeps the previous roof palette.

## Reproduce

Use Python 3.13 with NumPy 2.5.5, pyproj 3.8.0, pyshp 3.2.0, Shapely 2.1.2 and rasterio 1.5.2 with JP2OpenJPEG. The first command downloads roughly 350 MB to a scratch directory. Omit `--fetch` to use local tiles. For a newer snapshot, review any changes to building identities and exclusions before replacing the table.

```sh
python3 walk/aerial-roofs/sample.py /tmp/cambridge-ortho --fetch --out /tmp/roof-colors.json
cmp /tmp/roof-colors.json walk/aerial-roofs/colors.json
python3 walk/aerial-roofs/test_sample.py
node --test viewer/aerial-roof.test.mjs
python3 street_build.py
```

The visual check used the 30 largest eligible cores by area around MIT and Kendall (local east 3450–9450, north −8050 to −3150 feet). Compare the warm roof on row 14563 with the dark membrane-like roof on 16905 and pale roof on 14187. The unmeasured parking area on row 17208 is excluded. Inspect the overhead view at `walk.html?quality=full&light=day#point=7800,-6900` with building textures enabled.
