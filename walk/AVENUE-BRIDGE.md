# Harvard Bridge in the illustrated walk

The [bridge renderer](../viewer/avenue-bridge.mjs) covers Massachusetts Avenue from the Charles River side of Memorial Drive to the end of Cambridge’s street graph. All distances here are in local US survey feet. These are present-day drawings based on records from different years. They have no effect on the 1916 scene.

## Crossing a railing in Walk

[Start on the Harvard Bridge facing the east sidewalk](../walk.html?view=first#point=5663,-8446). Hold **W** or scroll forward to reach the roadside rail. You can move along it, but walking and biking stop at the rail. On foot, face the rail and press **Space** or select **Jump rail**. The same controls work in third person. After landing on the sidewalk, the outer rail separates you from the river.

The [collision checks](../viewer/bridge-barriers.mjs) use the visible bridge drawings for Harvard, BU, Longfellow, Weeks, Anderson, Western Avenue, River Street and Eliot. They include the Harvard curb rails and the Longfellow sidewalk and track dividers. Below a raised deck, the path stays open. Switching to Geometry removes the illustrated barriers.

The character uses a short assisted jump when facing a rail within five feet. The animation uses a higher takeoff speed and the usual gravity. Ordinary jumps keep their original height. Rail heights, body clearance and vault distance are simulation settings. The checks approximate continuous barriers and omit individual lamps and ornamental posts. Guided street routes and traffic simulations keep their mapped paths.

## Where the map ends

The [City street snapshot](street-sources.json) gives this part of the route a different name. In [the street data](streets.json.gz), Massachusetts Ave ends at node 1661 at (5298.5, −7554.0). The Harvard Bridge record runs through (5322.9, −7665.0) and (5813.2, −8999.9) to node 1673 at (6007.3, −9528.2). The stored order is the reverse of that walk. The graphic uses station zero at the first point after node 1661. Its axis points from there to node 1673 at station 1984.92. Offsets are positive on the east side.

These values can be checked by intersecting the road, walk and paint polygons in the December 23, 2026 snapshot with perpendiculars to that axis. Divide the stored coordinates by ten before taking distances. The drawing follows the slight shift of the deck and the much larger shift of the double center stripe. It smooths the survey lines.

| Station | West and east road edges | East walk edges | Center of double stripe |
|---:|---:|---:|---:|
| 0 | −25.5 to 26.9 | 26.6 to 36.2 | −5.0 |
| 320 | −24.8 to 27.3 | 27.3 to 37.2 | −4.4 |
| 850 | −23.7 to 28.1 | 28.4 to 38.2 | 2.1 |
| 1300 | −22.8 to 29.0 | 29.4 to 39.1 | 2.9 |
| 1770 | −19.5 to 32.5 | 32.5 to 43.7 | 3.5 |

The four road polygons end by station 1882, roughly 103 feet short of the last route point. Only the east sidewalk appears as a continuous walk polygon. Both sides are visible in photographs. The illustration mirrors the sidewalk profile, covers the deck with an asphalt strip and carries it past the last mapped edge into a visual backdrop. The route still ends at node 1673. Neither Beacon Street nor the Back Bay frontage is a navigable extension or a new parcel survey.

## What the images support

* In the [MassDOT drawings published October 24, 2022](https://mass.streetsblog.org/2022/10/24/massdot-calls-harvard-bridge-road-diet-extremely-effective-says-changes-will-become-permanent-this-fall), compare the Memorial Drive plan with the Beacon Street plan. The first shows a red northbound approach lane, broken paint near the right turn and bicycle buffers. The [City’s bus priority page](https://www.cambridgema.gov/departments/transportation/gettingaroundcambridge/bytransit/buspriority) also lists these approaches. The plans alone cannot establish present paint condition.
* **The red fill is omitted.** A [City photograph on slide 22, February 2023](https://www.cambridgema.gov/-/media/files/cdd/transportation/transitcommittee/2023/02feb/20230202_tac_slides_web.pdf#page=22) shows white BUS ONLY lettering on dark asphalt. The [2026 City aerial](../evidence/records/harvard-bridge-bus-paint.json) independently shows the gray surface, six right-turn arrows close to Memorial Drive and two BUS ONLY legends near stations 139 and 361. It also shows staggered lamps and long white buffers. These observations take precedence over the proposed coloring. The widths, emblem placement and Boston transition remain approximate.
* The [October 26, 2023 Streetsblog photos](https://mass.streetsblog.org/2023/10/26/eyes-on-the-street-posts-replace-cones-on-mass-ave-bridge) show the [change from cones to white posts](../evidence/records/harvard-bridge-flexposts.json). The opening view toward Boston shows chevrons, yellow double lines, a low round roadside rail, dark outer fencing and a lamp with a curved brace. The reverse view behind the workers shows the concrete footway and post bases. These take precedence over the earlier cones. There are no corresponding bridge lamps in the walk light points. Their design, spacing and stagger are approximated. The drawing replaces generic fence instances within the deck strip only.
* [MIT’s account of the measurement](https://news.mit.edu/2026/mit-media-unpack-my-cambridge-president-sally-kornbluth) gives the 1958 origin and the 364.4 figure. The [July 2024 photograph](../evidence/records/harvard-bridge-smoot.json) records an earlier terminal mark on the east side. That mark is no longer drawn.
* **Smoot marks.** Photographs taken by mterwiesch on December 26, 2026 follow the upstream (west) sidewalk from Cambridge toward Boston. The [mark list](../viewer/smoots.mjs) holds 54 marks from 364.4 down to 77, where the photographs stop. The contributor reports photographing those 54 marks. The evidence folder includes selected views. The remaining readings cannot be checked against a corresponding photograph here. No mark is drawn below 77. The one at 120 is painted as 420, and 89 as AT9. Colors, wording and order come from the photographs. The lettering is redrawn with simple strokes.
* **Where the marks sit.** Each is placed by its own number: one Smoot is 5 feet 7 inches, counted from the Boston end, with 364.4 at station −32. On this scale zero falls at station 2002.5, about 8 feet past the end of the drawn deck. Positions were not surveyed. Four numbers are readings rather than certainties: the blue outlined 259, the pale 21 (placed at 216.5 from its spacing), the Union Jack (placed at 102) and the nearly erased 79.
* **Upstream sidewalk.** The same photographs show the thick round top rail, posts with a pale strap, joints about one Smoot apart, white sealant in some joints, two steel plates, tread-plate hatches near the curb and rusted cast lamp bases. Counts and spacing are estimates. The east side repeats the same railing and was not photographed up close.
* **Cambridge corner.** A concrete marker with a plaque from October 4, 2008 stands at the end of the upstream railing. A green railing with a row of rings runs west from it. The City’s wall line places the railing for about 273 feet, up to the joint with the [basin railing](river-basin.md), in place of the generic wall and fence. The plaque shows its title and date. Its longer text appears only as lines.
* The [2021 photo published with the 2022 account](https://mass.streetsblog.org/wp-content/uploads/sites/16/2022/10/MassAveBridgeConeProtectedBikeLane.jpg?w=1024) shows the stepped Prudential silhouette and a slender curved tower to its right. The 2023 view closer to Boston shows trees, red masonry, projecting bays and a traffic signal beyond the water. The far shore uses simplified silhouettes with compressed rendering depth. Building positions, crowns and window grids are artistic estimates. No Boston address or business is assigned.

## Street level, river wall and underside

The bare earth grid has no bridge deck. Leveling the river also pulled the last 100 ft of Massachusetts Avenue down to the water, which left deep bumps in a level street. `viewer/harvard-deck.mjs` holds the street, the paths and the deck at street level from 200 ft inland to the Back Bay. The river stays at its own level beneath. Beyond that area the measured ground is unchanged.

December 26, 2026 photographs by mterwiesch, taken from the river path west of the bridge, show the rest:

- Girders with curved lower edges, deepest at the piers, with upright stiffeners and brackets under the walks. A pale concrete edge runs above them.
- Dark masonry piers almost as wide as the bridge, with a projecting ledge. Rows of short bearings stand on top, with daylight between them.
- Gaps between piers that alternate between wide and narrow.
- A river wall with a granite edge below the green railing, a small foot under each railing panel, and a green slatted bench on a pad with a granite border.

In terrain mode the road follows [USGS observations on March 20, 2021](../docs/audit/bridges.md). The highest fitted station is about 24 ft relative to NAVD88. The profile continues to station 2100, beyond the last walk node. The drawing then blends into the edge of the terrain. Its water level is illustrative, so the elevation cannot give clearance.

The [original bridge opened on September 1, 1891](../evidence/records/harvard-bridge-opening.json). The [historical engineering record](https://tile.loc.gov/storage-services/master/pnp/habshaer/ma/ma1200/ma1293/data/ma1293data.pdf#page=5) describes piers spaced 75 to 105 ft apart before reconstruction. The drawing’s 105 ft and 76 ft gaps remain approximate. Girder depths and counts, the wall pattern and the bench position are visual estimates.

The Charles Circuit and the level street setting have no measured ground. There the river is only 4.5 ft below the road, so the girders reach the water and the piers are hidden.

Photograph records: [piers](../evidence/records/harvard-bridge-piers.json), [bench](../evidence/records/harvard-bridge-bench.json), [marker](../evidence/records/harvard-bridge-marker.json), [smoot 364](../evidence/records/harvard-bridge-smoot-364.json), [smoot 350](../evidence/records/harvard-bridge-smoot-350.json), [deck](../evidence/records/harvard-bridge-deck.json), [smoot 314](../evidence/records/harvard-bridge-smoot-314.json), [smoot halfway](../evidence/records/harvard-bridge-smoot-halfway.json), [smoot flag](../evidence/records/harvard-bridge-smoot-flag.json), [smoot 99](../evidence/records/harvard-bridge-smoot-99.json).

## Limits and checks

The earlier references were checked December 25, 2026. The later photo records give their own observation and review dates. The geometry of the water surface comes from the existing City hydrography triangles. A shader places the ripple pattern visually below the eye. It does not measure river level, and the clearance under the deck is an estimate. Lamps, shadows, walkers, cyclists, vehicles, greenery and signal states are illustrative. The credited photographs document the scene. The renderer does not use them as textures.

Run `node --test viewer/avenue-bridge.test.mjs viewer/harvard-deck.test.mjs viewer/bridge-profiles.test.mjs` and `python3 evidence/check.py` from the repository root. To compare visually, look south toward Boston from the middle of the crossing. Turn to face Cambridge, then compare the west sidewalk at the Memorial Drive end with the 364.4 mark and the plaque. Switch to Geometry to inspect the original flat surface data.
