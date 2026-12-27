# BU Bridge and the rail bridge below it

[The renderer](../viewer/bu-bridge.mjs) draws the Boston University Bridge and the Grand Junction rail bridge that passes under it. [A second file](../viewer/bu-graffiti.mjs) paints the graffiti, and [a third](../viewer/bu-tablet.mjs) shapes the towers and their bronze. All appear in Walk with the riverfront. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Road:** the City's street snapshot gives the alignment, pavement, sidewalks and lane lines. Its polygons end about 508 feet from the Memorial Drive end. The drawing continues the same cross-section to a stone wall at the last street node.
- **Track:** the centerline is [MassGIS Trains](https://www.mass.gov/info-details/massgis-data-trains), Grand Junction, read December 26, 2026. It puts the track under the Boston end of the arch.
- **Ground:** the elevation data is bare earth, so it leaves the bridge out and drops to the river. The road is lifted from that surface. Lawns, banks and water are not.

## What is estimated from photographs

The photographs were taken on foot on December 26, 2026 by mterwiesch. Phone positions drifted by hundreds of feet on the bridge, so they were not used to place anything.

- Road height, arch height, tower positions, panel count and every steel size. None is a survey, a clearance or an engineering record.
- The rail bridge's height, its six spans and the spacing of its piers.
- The two rail bays: one still has a track. The upstream bay has open floor framing.
- A green steel stair down each side of the Boston approach. Both tops are photographed. The number of steps, the landings and the foot are estimates. Walk does not climb them.
- Rivet rows on the arch plates. Their pattern is simplified and is not a count.
- Granite parapets and towers, lattice railings with ball ornaments, green lamp posts, green bike lanes, white posts and the metal rail along the curb.

Records: [arch](../evidence/records/bu-bridge-arch.json), [sidewalk](../evidence/records/bu-bridge-sidewalk.json), [parapet](../evidence/records/bu-bridge-parapet.json), [tower](../evidence/records/bu-bridge-tower.json), [tablet](../evidence/records/bu-bridge-tablet.json), [stair](../evidence/records/bu-bridge-stair.json), [rail upstream](../evidence/records/bu-bridge-rail-upstream.json), [rail downstream](../evidence/records/bu-bridge-rail-downstream.json), [pier lettering](../evidence/records/bu-bridge-pier-lettering.json), [girder lettering](../evidence/records/bu-bridge-girder-lettering.json).

## Sharing the crossing with another track layer

The bridge structure and the track on it are separate, so a layer with its own track and trains can use this bridge. [#113](https://github.com/burhanazeem/open-cambridge/pull/113) proposes one for the whole Grand Junction. `viewer/bu-bridge.mjs` exports what such a layer needs:

- `shareRailway(river, on)` hides the plain track here while the other layer is on, and returns whether this bridge is on screen. The other layer can hide its own bridge then.
- `seatTrack(line, bay)` moves a track into bay 0 (downstream, in use) or bay 1 (upstream, open framing), and eases back to the original line along the approaches.
- `railHeight(x, y, beyond)` gives the top of rail on the bridge and eases into the other layer's height beyond it.
- `onRailBridge(x, y)` marks the open deck, where ballast should stop.
- `terrain.land` is the ground without the raised road. A railway should read this, or it climbs onto the road where it passes below.

With no other layer, or with it turned off, the plain track shows.

## Graffiti

Panel colors and their order follow the photographs span by span on both outer sides. Words in plain hand-painted capitals that can be read in the photographs are set in simple letters near where they were seen: KURMAKOV with a later black S, MRC, NEYS CALLING, NUWR and the large letters on the lilac span. Some letters are partly hidden, so these are readings and not confirmed wording. The bubble-letter tags are invented. No artist's piece is traced or copied. Spans that the photographs do not show clearly use invented layers. Graffiti changes, so this is one day's view.

## State arms and name tablet

The downstream tower at the Boston end carries the bronze arms of Massachusetts and the 1949 tablet that names the bridge. Both are redrawn from one photograph, and their sizes are estimates. The tablet's words are transcribed. The university seal is only a plain round boss. At least two of the other towers carry an emblem that is too far away to read in the photographs. All three repeat the stone shape with a plain shield.

## Where the railway goes

The Grand Junction line passes under the Boston end of the arch, crosses the river to Cambridge, runs northeast beside Vassar Street through MIT, and turns north near Kendall Square toward Somerville. In the State's track data and the City's street lines it meets Memorial Drive, Massachusetts Avenue, Main Street, Broadway, Binney Street and Cambridge Street. Only the river crossing is drawn here.

## Left out

The roads under the Boston approach, the detail of the university seal, and the mural on a building beyond the Boston end.

[An open proposal by another contributor](https://github.com/burhanazeem/open-cambridge/pull/113) draws the whole Grand Junction line with trains as a separate view. If both are merged, one of the two rail bridges should be switched off in that view.

## Check it

Run `node --test viewer/bu-bridge.test.mjs` from the repository root. To compare by eye, open Walk at BU Bridge, stand on the downstream sidewalk near the Boston towers and look down toward Cambridge.
