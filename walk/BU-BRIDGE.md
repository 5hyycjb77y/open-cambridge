# BU Bridge and the rail bridge below it

[The renderer](../viewer/bu-bridge.mjs) draws the Boston University Bridge and the Grand Junction rail bridge that passes under it. [A second file](../viewer/bu-graffiti.mjs) paints the graffiti. Both appear in Walk with the riverfront. The Memorial Drive ride and the plain Geometry view are unchanged.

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

## Graffiti

The painted girders follow the colors and density in the photographs. The tags are invented. No artist's work is traced or copied. Three words that are plainly legible in the photographs, KURMAKOV, MRC and CALLING, are set in simple letters near where they were seen. Graffiti changes, so this is one day's view.

## Left out

The roads under the Boston approach, the wording and seal on the bronze tablet, and the mural on a building beyond the Boston end.

[An open proposal by another contributor](https://github.com/burhanazeem/open-cambridge/pull/113) draws the whole Grand Junction line with trains as a separate view. If both are merged, one of the two rail bridges should be switched off in that view.

## Check it

Run `node --test viewer/bu-bridge.test.mjs` from the repository root. To compare by eye, open Walk at BU Bridge, stand on the downstream sidewalk near the Boston towers and look down toward Cambridge.
