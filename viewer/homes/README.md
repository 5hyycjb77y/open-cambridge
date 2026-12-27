# Residential illustrations in Walk

These are additions to Illustrated, in local survey feet. They do not
change the City model, Geometry, parcel records, entrances in the address
data or collision. Append `?homes=0` before a location hash to compare.
After rebuilding, try `walk.html?light=day#point=3410,-4726` and look west
along Columbia Terrace, then inspect 55–59 Columbia from the street.

## What is covered

`rows.json` lists eligible solids, not individual photo readings. On the
December 23, 2026 snapshot, 6,130 are eligible and 5,958 emit a detail,
illustrated connection or roof finish in the offline close-view check.
The groups below overlap.

- 106 elevations in `studies.mjs` refer to exterior photographs. 56 use
  the porch builder. The balconies and lower landing at 85 Sherman have
  their own drawing. `openings.mjs` gives façade coordinates in
  feet for 66 of the studies. Sill elevations are relative to the Walk
  building seat. Materials, unseen faces and small details are estimates.
- Other homes use estimates constrained by actual wall triangles, neighbor
  roofs, grade, steps, decks, perimeters and the street. A wing gets no
  automatic entrance. Separate City address points support the three
  Columbia Terrace studies and the 267 Norfolk wing on the assessor's
  265 Norfolk lot. The pointers do not assign a door to a unit.
- 3,727 roof colors have paired aerial readings or an explicit reviewed
  exception. 184 roofs have panels. The 2018 survey provides outlines.
  On 17 additional roofs, 603 panel positions are
  estimated from major joints or rail spacing in a newer image. 37
  openings are drawn as roof lights. Lidar projections are capped shapes
  of uncertain purpose. Neither installations nor capacities are certified.

## Adding or retiring a building

First check open work, `building-models/specs`, studies, permit lots and
records. Match the snapshot row, City ID, mesh date and all parcel overlaps.
A parcel can contain multiple solids and IDs repeat. Edit source, then
run `node viewer/homes/select.mjs --write` to refresh the eligible list
and links. Do not add a finished model until its row and conflicting
details are removed from this fallback. Selection reads the saved models in
[the kit](../../building-models/specs/) directly, including the estimated
openings from [#170](https://github.com/burhanazeem/open-cambridge/pull/170)
and [#196](https://github.com/burhanazeem/open-cambridge/pull/196).

`city-walls.json` keeps the City walls available for measured elevations
at 329 Harvard and 61–69 Bolton. Match both the footprint row and building
ID. The model packer and selection use the same exceptions, so the other
Bolton wing stays eligible too. Recheck all parcel overlaps before removing
an exception. By default, saved models reserve overlapping parcels even
when a deck or another drawing rules out their replacement shells.

Check [the work board](https://github.com/burhanazeem/open-cambridge/issues/173)
for other contributions. See `select.mjs`
for the reviewed 0.0008% corner overlap at 243 Columbia.

For [#196](https://github.com/burhanazeem/open-cambridge/pull/196),
`evidence/neighbors.json` lists the City ID followed by each independently
checked neighbor, the horizontal gap in feet and the SHA-256 of its spec.
Check these pairs with `python viewer/homes/check_neighbors.py` in the
building-models environment. It uses the same body builder as Walk.
The 50 pairs have at least 1.52 feet of clearance between projected roofs.
Their 47 illustrations and one dependent wing retained the same 4,110
opening checks with the City and replacement shapes. This includes
three doorless wings beside models on their own lots. No modeled building
gets a second drawing. Selection drops the exception for a new neighbor,
a changed spec or any extra mass or dormer in `walk-parts.json`. Recheck
entry, stair and trim clearance in both views before restoring it.

For a new photo reading use the [model kit](../../building-models/WORKFLOW.md).
Identify the correct solid and visible wall, solve camera controls where
available, project openings onto the actual display plane and reproject the
drawn edges. Exclude occluded controls. Inspect silhouettes and compare
the same camera in both views. A good façade fit is not a whole-model
gate result. If the evidence no longer fits, keep the generic illustration
and flag the site for review. Never batch-fetch the assessor database.

For a local reprojection check, run
`node viewer/homes/check.mjs --panes 6225 11876`. The JSON groups the
near glazing by row. Each entry has a horizontal centre `xy` in Walk's
local survey feet, an outward unit normal `n`, centre height `h` above
the seated building base, width `w` and height `H`. The horizontal ends
are `xy ± w/2 × [-n[1],n[0]]`. Transform the four corners to the kit's
frame before projecting. Check the actual glass as well as the casings,
including any generic windows left on the same elevation. This check
uses rectangular bounds for round lights. Reflections, frames, plants,
view angle and changes after the photo can all affect the comparison.

At 43–49 Ellery (6532) check both flights and the sloping porch seam.
At 85 Sherman (11876) the photograph shows temporary barriers at the
entrance. The landing turns at the common edge of the surveyed deck and
stair. The stair layout uses those polygons, with estimated risers. At
10 Ellery (5668) the screen and basement windows are read from a winter
1965–66 print. The survey catalog's acceptance dates are not photo dates.

## Sources and limits

Checked December 27, 2026. No photographs or lidar tiles ship with the
viewer. Source hashes refer to the inputs used for reading, not to the
HTML around them.

- `evidence/sources.json` stores kind, public record number, capture date
  if known and SHA-256 by row. `evidence.mjs` builds the links. The 81
  City of Cambridge [assessor](https://www.cambridgema.gov/propertydatabase)
  readings used saved exterior material. Another 22 readings use
  [Historical Commission](https://cdash.cambridgema.gov/s/cdash) survey
  views. Older photos can predate changes. No claim of current paint color.
- [HRI](https://www.homeownersrehab.org/properties/columbia-terrace)
  and three historical survey records cover Columbia Terrace. See
  `evidence/terrace.json` for locators and limitations. No names or
  observations of occupants are needed.
- City building, parcel, terrain, step and street geometry comes from the
  project snapshot. [USGS Central Eastern Massachusetts 2021 lidar](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json)
  helps reject poor roof fits. Multiple returns through glazing are possible.
  The City [rooftop solar layer](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_rooftopsolarpanels)
  is checked with the source fingerprint in `../commercial-roofs.py`.
- City GIS [2021](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2021/MapServer),
  [2023](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bluesky_2023/MapServer)
  and [2026](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer)
  images use EPSG:2249. The paired sampler rejects inconsistent brightness,
  shadows, vegetation and low coverage. `evidence/finishes.json` gives
  reviewed image bounds, sizes, hashes and exceptions. `arrays.json` in
  that directory gives occupied positions, spacing and dimensions in feet,
  angles in milliradians and roof-light boxes in tenths of a foot.
  Its `surveys` entries identify the paired 2023 and 2026 JPEGs for new
  readings. A pair of touching skylight surrounds needs two separate
  seats on one continuous plane. The chimney cap height at 101 Pearl is
  estimated from the exterior view and checked against elevated returns. A
  surveyed block can differ from the 2021 roof. Check the entire final
  rectangle, including across changes of pitch. At row 6291 only, test
  individual rigid frames across a shallow drainage change with less than
  0.093 ft of separation on the entire quantized footprint.

## Reproduce

Run at repository root with Node 24 and the project dependencies.

```sh
node viewer/homes/select.mjs
node --test viewer/homes.test.mjs
node viewer/homes/check.mjs --openings
python3 street_build.py
node viewer/circuit-build.mjs
```

The selection and exhaustive checks use only tracked inputs. The latter
verifies the actual mesh tiles and both levels of joinery detail. Add
`--json` for per-row coverage. The Python checks use the model kit
environment plus the dependencies of the commercial roof builder.
Cache raw files outside the checkout. The following examples use
`$cache` for that directory. Save the City
[solar archive](https://gis.cambridgema.gov/download/shp/BASEMAP_RooftopSolarPanels.shp.zip)
as `$cache/RooftopSolarPanels.zip`. Only the two preparation commands
accept `--download` to retrieve missing USGS and aerial inputs.

```sh
python3 viewer/homes/test_roofs.py
python3 viewer/homes/laser.py "$cache/laser"
python3 viewer/homes/aerial.py "$cache/flights"
python3 viewer/homes/roof_fit.py "$cache/laser" "$cache"
python3 viewer/homes/mansards.py "$cache/laser"
python3 viewer/homes/roof_colors.py "$cache/laser" "$cache" "$cache/flights"
```

Compare the printed source fingerprints before refreshing a snapshot.
USGS tiles gave `c5e010c2d3858881a51c3537358b862d0e726f2280d293d0cf79e3ec653407b6`.
The paired City images gave `5b250b58109a69e5ca53bff3a0447ac2a832cc8bb1f9ef8540064ac1225bca09`.
The last three commands compare with the tracked results. Use `--write`
only after reviewing changes to the inputs and protected rows.
