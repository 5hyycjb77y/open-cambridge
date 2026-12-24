# Build with Open Cambridge

Start with a single block on Berkshire Street. You can select a building, follow it to a parcel and see why two measurements disagree. The browser example reads one public JSON file. The Python example reads the citywide CSV tables. Both run without keys, a database or a build step.

## Explore the block

[Open the example](https://burhanazeem.github.io/open-cambridge/examples/berkshire/#row=6156) or run it locally. These commands use Git and Python 3.13.

```sh
git clone --depth=1 https://github.com/burhanazeem/open-cambridge.git
cd open-cambridge
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local example](http://127.0.0.1:8000/examples/berkshire/#row=6156) and leave the server running. Switch to row 689 to see one outbuilding cross four parcels. Rows 17126 and 17127 have unknown heights. Stop the server with Ctrl+C.

Edit [block.js](examples/berkshire/block.js) and reload. Try changing the fill for buildings with no measured height. The [block data](examples/berkshire/7_3.json) stores whole footprints and clipped lots. Coordinates are local metres, east and south. See [source dates](examples/berkshire/index.json) and the [3D export guide](layers/SCENES.md) to work with a different block. The example uses relative paths to the other viewers, so serve from the project root.

## Query any mapped footprint

In the repository root, run these commands with Python 3.13. They read local files and return JSON arrays.

```sh
python3 -m layers.records --row 6156 --snapshot cambridge-2026-12-23
python3 -m layers.records --building-id 129-7
```

The first query finds 112 Berkshire Street. Its April 2010 model predates the October 2026 footprint layer. The parcel record reports 7,472 square feet and the mapped polygon measures 7,316.924. [The legal lot area is unresolved](examples/112-berkshire-area.json). The second query returns **both** rows 18197 and 18198 because one City ID appears twice.

Load the data once for a larger project. This example finds footprints touching multiple parcels and keeps the two area measures separate.

```python
from layers.records import Snapshot

city = Snapshot()
for row in city.rows():
    record = city.footprint(row, snapshot=city.edition)
    if len(record["overlaps"]) > 1:
        print(row, [(lot["cdd_land_area_sqft"], lot["gis_area_sqft"])
                    for lot in record["overlaps"]])
```

## Keep the evidence attached

| If you use | Save with your result |
| --- | --- |
| A footprint | The [snapshot](layers/catalog.json) and building_row. The scene calls this source_row. City IDs repeat. |
| A parcel | Snapshot and parcel_globalid. An overlap is a geographic match. One building can overlap several parcels or none. |
| A measurement | Source, units, method, observation or revision date and review flags. Missing numbers are null. |
| A study | Git commit, data snapshot, input assumptions and scenario changes. Keep results in your own layer. |

The snapshot identifies the source edition. Corrections can ship between editions. Pin a specific commit for reproducibility and use the [source register](data/source-dates.csv) to look up individual dates. A saved row from another edition is rejected when you supply its snapshot. Cross-edition identity remains an open problem.

For other languages, start with [footprints](data/building-dates.csv), [overlaps](data/building-parcel-overlaps.csv) and [parcels](data/cambridge-parcels-fy2027.csv). Join building_row to source_row, then parcel_globalid to parcel_globalid. Keep identifiers as text. Preserve multiple and missing matches.

## Choose where your work belongs

- **Evidence.** Use [Check a building](https://burhanazeem.github.io/open-cambridge/verify/) or the [parcel pilot](START.md) to contribute one dated observation. A reviewer checks the source and location.
- **Presentation.** Keep textures, inferred geometry and lighting in the viewer. Verify the underlying record stays the same with illustrations off.
- **Independent apps.** Start in your own repository. You can [share a project](https://github.com/burhanazeem/open-cambridge/issues/new?template=project.md) without merging your code here. Include a link to one supported place, data version and limitations. For an adapter, include a small input and expected output.

Original project code is MIT licensed. Review [source and reuse terms](README.md#sources-and-reuse) and [municipal mesh credits](walk/MESHES.md) separately before redistributing assets.

Run `python3 check_project.py` before proposing changes. See [contributing](CONTRIBUTING.md) for the full viewer checks and [rebuild instructions](README.md#rebuild-the-snapshot) for regenerating files.
