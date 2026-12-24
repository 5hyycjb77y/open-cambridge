# Open Cambridge

**Independent working snapshot • Cambridge, Massachusetts • 23 December 2026**

[Explore the 3D atlas](https://burhanazeem.github.io/open-cambridge/Cambridge.html) · [Copy the contributor prompt](https://burhanazeem.github.io/open-cambridge/) · [Review queue](https://github.com/burhanazeem/open-cambridge/issues?q=is%3Aissue+is%3Aopen+label%3Aparcel-review) · [Download the data](data/cambridge-parcels-fy2027.csv)

Open Cambridge is a citywide model for checking parcel records and studying zoning proposals. Our first public project is to verify 20 questions about land area, footprints and district boundaries.

## Contribute with Codex

Copy the text below into a fresh Codex chat. Use your own account. A signed-in contributor can leave a public claim and a proposed finding. Without GitHub access, Codex can prepare a local draft. A person checks the evidence before the map changes.

```text
Do one Open Cambridge parcel review. Read https://raw.githubusercontent.com/burhanazeem/open-cambridge/main/START.md and work in a fresh folder using public records only. If I’m signed in to GitHub, I authorize one public claim and one cited review or release on that project under my account. Otherwise save a local draft. No paid extras, private data, or other posts. Stop after one task and show me the result.
```

[Read the full instructions](START.md) or [review a parcel manually](CONTRIBUTING.md). The workflow uses public documents and a free, read-only queue helper. It never pools accounts or asks for keys. It uses the contributor’s own plan allowance. No background jobs.

[![Open Cambridge citywide atlas](preview.png)](https://burhanazeem.github.io/open-cambridge/Cambridge.html)

## Explore the atlas

Open [the live map](https://burhanazeem.github.io/open-cambridge/Cambridge.html) or download [the offline HTML](https://raw.githubusercontent.com/burhanazeem/open-cambridge/main/Cambridge.html) and open it in a current browser with WebGL 2. The city fits in this one offline file. Zoom, switch between 2D and 3D, or search for a street, map–lot or location ID. Choose **Review** and **2D** to see where a contributor could help. The area layer uses the city land-use table. The map also shows the measured area of each assessing polygon.

**Try 112 Berkshire St.** The city land-use record lists 7,472 square feet. The parcel shape measures 7,316.924 square feet in the local projection. Those values are useful for different purposes. The [worked review](examples/112-berkshire-area.json) leaves the zoning lot area unresolved. A plan or deed would be more useful here than another reading of the same map.

## What you can do today

- [Inspect the parcel table](data/cambridge-parcels-fy2027.csv) and [read the field definitions](PARCELS.md). There are 12,920 source polygons and 12,758 unique matches with positive land area. Import identifiers as text.
- [See every positive district overlap](data/parcel-district-intersections.csv). Colors show grouped base districts or one review flag per parcel. Very small intersections are common. The CSV preserves them.
- [Check the building crosswalk](data/building-parcel-overlaps.csv). Join by source row within this snapshot. Identifiers can repeat. Every positive overlap is retained, including tiny fractions rounded to zero for display. Of 18,234 drawable features, 1,709 overlap two or more parcels by at least 5% of footprint area each. 1,074 lack an overlap, including features in the surrounding fringe. A spatial match alone cannot establish ownership or zoning lot membership.
- [Pick a review](data/pilot.csv), use the matching file under [tasks](tasks/) or download a new one from any parcel. The last column links to a task when appended to the atlas filename, for example `Cambridge.html#F_766939_2960510~area`. See [how to contribute](CONTRIBUTING.md).
- [Plan a zoning comparison](DESIGN.md). The current atlas has no approved zoning lot crosswalk or ordinance engine. It does not determine legal capacity or predict construction.

## Volunteer pilot

The first ten tasks are near Berkshire Street. The other ten are near Memorial Drive and Magazine Street. This deliberately varied sample includes routine parcel checks, shared footprints, split districts and overlays. It cannot estimate the prevalence of errors across Cambridge.

Each pilot question has a GitHub issue. The first valid claim lasts one day. The queue helper skips active claims and proposed reviews pending human verification. Submit one source-backed finding at a time. No credentials or software installs are needed to browse the atlas or read the public assignments.

The first funding decision should follow this pilot. Track reviewer time and accepted evidence separately from compute. Prioritize cases that change the answer to a published question.

## Rebuild the snapshot

The following build uses the supplied sources and writes the generated data and viewer. Run in an unpacked copy. Python 3.13 and Node 20 were used for testing. Python and npm package installation require internet access. The finished atlas works offline.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
npm ci --prefix viewer --ignore-scripts
python3 build.py
python3 buildings.py
python3 atlas.py
python3 check_review.py CAM-01 examples/112-berkshire-area.json
python3 -m unittest -q
python3 check_tasks.py
```

Run `python3 atlas.py --ui-only` after changing the viewer if the intermediate atlas and pilot files exist. The 20 task files in this snapshot were downloaded from the viewer. Refresh those files explicitly if the underlying data or prompts change. Several counts and example locations in the viewer refer to this specific release.

## How the drawing works

Calculations use the full original geometries in EPSG 2249. The viewer draws simplified flat-topped masses from the footprint and positive TOP_GL values, all on one ground plane. Heights are absent on 250 features. They appear flat. The map uses a local origin of 761000, 2963000 US survey feet and rounds coordinates to tenths of a foot for rendering. Shading is illustrative. Neither shadow positions nor flat roofs should be used for measurement. Square labels and street labels are navigation aids.

## Sources and reuse

See [parcel metadata](PARCELS.md) and [building metadata](buildings.md). Additional Cambridge GIS layers include [street centerlines](https://www.cambridgema.gov/gis/gisdatadictionary/trans/trans_centerlines) dated October 29, 2026, and [water bodies](https://www.cambridgema.gov/gis/gisdatadictionary/hydro/hydro_waterbodies) dated July 27, 2021. The viewer uses street label points on named lines over 75 feet long and excludes wetland polygons from open water. The build omits an empty centerline. All seven municipal layers carry the [Open Data Commons PDDL 1.0](https://opendatacommons.org/licenses/pddl/1.0/). This is an independent analysis. No City endorsement is implied. No owner data is necessary to use the atlas.

The [MIT license](LICENSE) applies to original project code. The bundled Earcut library carries the [ISC license](viewer/EARCUT-LICENSE). Source data retain their own terms. Check reuse rights separately before adding photos, survey scans or detailed 3D assets.
