# Shorelines in Walk

The illustrated map draws the City's water outlines from `walk/sites.dat`
at the levels in `terrain.waterAt`. Each connected basin is level. A single
triangulation can follow its whole perimeter, including island holes. Walk
keeps those triangles out of the moving 925 ft pavement window. The Charles
and inland water retain the offsets used by the active ground and bridge
study. The separate Boston water fills beneath the boathouses remain in place.

The shoreline and tree shade map uses 16 ft cells. A 96 ft grid bounds
the reflection camera, which still renders at most one reflection per
frame. On High the water beyond the reflection uses the same pigment,
wave field and a sky and bank approximation. Standard retains the blue
map finish on inland water.

The aerial maps have 60 ft and roughly 150 ft cells. At every shoreline
crossing the four corners of a cell stay below the basin, including narrow
inlets and edges with no vertex in view. This adjusts only the distant
scenery. The outer 600 ft of the moving aerial map blends into the city
map at the same world coordinates. The measured ground, bridges, landing
boards and walkable paths retain their own heights.

## Checks

Run `node --test viewer/shoreline.test.mjs` from the repository root. It
casts rays on both sides of the former clip and samples the triangles
under the shorelines at intervals of at most three feet. The counts below
compare the original corner heights with the two rendered meshes using
the checked-in survey.

| Aerial map and center in feet | Shore samples | Original intersections | Remaining intersections |
| --- | ---: | ---: | ---: |
| Fresh Pond, −10100, 2000 | 8,242 | 26 | 0 |
| Charles, 3420, −9250 | 3,714 | 510 | 0 |
| Whole city, −500, 0 | 58,186 | 1,859 | 0 |

For a visual check, open `walk.html#point=-8348,1750`, fly northwest over
Fresh Pond and look across the reservoir. Check the peninsula and wooded
edge from near the water and at altitude. At the Charles, look along the
river from Harvard Bridge and move toward the Boston bank. Check the
underside of each bridge and switch terrain off and back on during flight.
