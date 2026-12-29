# Detached buildings in Walk

On the December 23, 2026 Cambridge snapshot, Illustrated adds detail
to 330 existing outbuildings on 323 residential parcels. Switch to
Geometry to see the City's model or its flat footprint extrusion.
The two views use the same building rows, addresses and collision data.

## What to look for

- At [239 Brookline St](https://burhanazeem.github.io/open-cambridge/walk.html#F_762297_2955844~roof~row-121)
  the gable falls 2.95 ft from the recorded peak. Compare this with the
  low, wide roof behind [141 Allston St](https://burhanazeem.github.io/open-cambridge/walk.html#F_762217_2955937~roof~row-130).
- The blue-green roof at [8 Berkeley St](https://burhanazeem.github.io/open-cambridge/walk.html#F_757448_2962920~roof~row-1393)
  has closely spaced seams on two slopes. At 113 Auburn St the much
  wider spacing crosses a single pitch. At 1 Sargent St the pyramid is
  already part of the City model. The drawing distinguishes its finish.
- The driveway at [513 Putnam Ave](https://burhanazeem.github.io/open-cambridge/walk.html#F_761756_2955680~roof~row-102)
  suggests an opening. Width, panel divisions, hardware, trim and paint
  are estimates. A drawing says nothing about the use of a structure,
  the number of cars or whether it is accessible. The street name
  identifies the parcel.

## Evidence and limits

The [house selection rules](../homes/select.mjs) exclude protected sites,
including saved models, permits, district illustrations and
registered roof work. We also set aside lots with a business, an
individually illustrated house or an ambiguous outbuilding link.
At 37 Huron Ave the later front porch study on 11226 leaves the
existing hip roof on 2282 in place. This pair shares lot 206-82.
The house also overlaps lot 206-83 by 0.0105%, where 2288 has
another measured hip. The gaps from the house exceed 3.5 and
24.2 ft respectively. The test checks vertices because the
axis-aligned boxes on 206-82 overlap.

A saved model's outline can slightly overlap a neighboring lot without
touching the outbuilding there. The outbuilding keeps its drawing if every
building on its lot has been measured at least 1.5 ft from each model it
shares a lot with. [neighbors.json](../homes/evidence/neighbors.json) lists
those gaps. The same rule covers an outbuilding behind a modeled house. After adding models, run
`python viewer/homes/check_neighbors.py --missing ROW...` with their rows to
list the entries to review. The outbuilding at row 16554 has trim reaching
0.32 ft out. Walk omits the measured trim of 3880, which would approach
within 0.81 ft of its wall. At 138 Spring Street, row 15738 remains eligible
with the City walls of 5305 and the checked neighbors 5368 and 5374.

`select.mjs` requires one residential lot, at least 94% overlap, one
exterior ring and a separate eligible main house.
Two checked exceptions in `measured.json` retain the existing drawings
behind 69 Vassal Lane and 59 Granville Road. Each lot contains only those
two structures. The outbuilding roofs clear the measured house bounds
by more than 23 ft and 5 ft respectively on the north–south axis. The
test compares the full roof to the packed house bounds. Review a changed
house spec, detail file, lot or building ID before renewing either pair. Reconcile new claims
against [the work notes](https://github.com/burhanazeem/open-cambridge/issues/173)
and [building ledger](../../docs/audit/landmarks.csv) before extending this set.

Of the original 1,212 candidates, 147 retained drawings use City meshes and 51 keep a
flat extrusion. On 132 more, the 2021 laser data supports a change in
pitch. These include 92 gables, 21 hips and 19 single slopes. The
footprint and peak remain fixed. The fitter checks ground returns and
coverage in a four by four grid, then compares errors against the flat
extrusion twice, using local ground and Walk's terrain. In the second
check, the median of the 132 per-roof median absolute vertical errors
fell from 1.78 ft to 0.49 ft. These are fit errors on the selected
returns, not independent accuracy estimates. Some trees, wires and
low structures are difficult to distinguish.

A broad paved approach within the same lot supports 84 illustrative
panel openings. The driveway must have a continuous clear run and
terminate at a single suitable wall. The wall, slope at the sill,
headroom, adjacent roofs and mapped fences are checked again in Walk.
Ends are stored in local coordinates so changing triangle order cannot
silently move the opening around the corner. Solid raised panels and
paired leaves share the trim batch with the houses. No rooms or lights
are inferred.

City aerials inform 111 roof colors. Two image dates help reject strong
shadows and changes in cover. [Individual observations](evidence.json)
record exceptions, including 17 sites withheld from the older scan
because of apparent changes, occlusion or uncertain identity. An omission
does not establish demolition. On 13 roofs the drawings include small
features such as curbs, a raised object, coping and seams. Each full
span must fit a surface of the displayed mesh after rounding. Relief,
material and the function of any raised feature remain uncertain.

## Inputs and checks

The City footprints, drives, parcel links, building tiles and terrain
come from this project. The [USGS Central Eastern Massachusetts 2021 scan](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/ept.json)
and City GIS images from
[2021](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2021/MapServer),
[2023](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bluesky_2023/MapServer)
and [2026](https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer)
are external inputs. No source images, point clouds or runtime requests
for these surveys are included. The detailed image references give
the export bounds in EPSG:2249, square pixel dimensions and SHA-256
of the returned JPEG. The two later flights are used for individual
checks. Their measurements and notes are manual inputs.

Run the following at the repository root with Node 24, viewer dependencies
and the [house survey environment](../homes/README.md#reproduce).
The first three checks use local files only.

```sh
node viewer/outbuildings/select.mjs
node --test viewer/links.test.mjs viewer/outbuildings.test.mjs
python3 viewer/outbuildings/test_survey.py
```

Use an external cache for the raw surveys. The first two preparation
commands accept `--download` for missing USGS and City GIS files.
The last command compares the result with `drawings.json` unless given
`--write`.

```sh
python3 viewer/outbuildings/scan_yards.py "$cache/laser"
python3 viewer/homes/aerial.py "$cache/flights"
python3 viewer/outbuildings/make_drawings.py "$cache/laser" "$cache/flights"
python3 street_build.py
node viewer/circuit-build.mjs
python3 check_project.py --viewer
```

The 1,903 USGS tiles gave fingerprint
`7d6a94334cf13d5a6f23b46ba983807e275a2db6a1c15566e3e6854166ae2d21`.
The 86 paired image files used here gave
`5445a9c96e8b0926d785bb2ee9782df324c64fd7ce8e0e57673273ccb146f1f8`.
Check new images before repeating any manual reading.

## Drawing format

Each `drawings.json` key is a snapshot row. Values give City ID, lot
index, main house row, roof form, horizontal angle in ten-thousandths
of a radian, signed eave drop in twentieths of a US survey foot, cover
and optional opening endpoints in hundredths of a foot. A negative
drop reverses the fall of a single slope.

A cover stores hexadecimal color, a low-slope flag and optional material,
details and tones. Each tone gives the east and north gradients of one
pitch and its color. The packed tone adds a smooth finish flag.
In `evidence.json`, the axis is measured counterclockwise
from east in ten-thousandths of a radian. A reading gives part, offsets
from the oriented footprint center along and left of that axis, width,
depth and height in feet. A seam group substitutes count for width and
spacing for height. The packed detail gives part, east and north in
tenths of a foot, angle in milliradians, width and depth in tenths,
two gradients scaled by 10,000, level in hundredths, count, and spacing
or height in hundredths. Local horizontal coordinates use the project's
origin of 761000 east and 2963000 north.
