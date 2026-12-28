# Riverside Boat Club

The [illustration](../viewer/district-riverside.mjs) covers the boathouse at 769 Memorial Drive, beside Magazine Beach. It is footprint row 3751, building 721-2, in the December 23, 2026 snapshot. The City address list places 769 Memorial Drive at this building. The shared park parcel, map-lot 274-1G, uses 719. The building card leads with 769 and keeps 719 as the parcel address.

## What is measured

The [club history](https://www.riversideboatclub.com/news/2012/10/8/our-boathouses-100th-anniversary) dates completion to September 1912 and includes a newspaper photograph. It gives the original two-story building as 50 by 70 feet. [Those dimensions](../evidence/records/riverside-boathouse-completion.json) apply to the original structure. The survey below is the reference for the later footprint.

The 2010-04-14 City solid supplies the outline, eaves, hipped roof, four dormers and south wing. The river side of the solid closes a covered porch down to the ground. Its outer face lies 10.65 feet in front of the house wall. The drawing moves a display copy of that face back and leaves the two ends open. The solid, parcel record, picking and walking footprint are unchanged.

The [terrain](../data/terrain.json) puts the street side 5.5 feet above the river bank. The posts, ramps and outside stair follow that slope. The dock floats about a foot above the drawn water. Both also fit the flat ground used without terrain.

## What follows photographs

The City solid does not describe the facade. These details follow photographs taken on December 26, 2026. Their sizes, spacing and colors are estimates.

- **Memorial Drive side.** Pale blue-gray shingles, white trim, windows, black double doors, pilasters, dentil cornice, gray-and-white steps, handrails, the louvered front dormer, chimney and three painted signs.
- **Low wing.** White double doors between two guarded windows ([record](../evidence/records/riverside-boat-club-wing-door.json)).
- **South side.** Red and blue racks, covered shells, an oar rack, two sheds, hoops, gravel, worn ground and a timber edge ([record](../evidence/records/riverside-boat-club-south-side.json)).
- **North side.** The metal outside stair ([record](../evidence/records/riverside-boat-club-north-stair.json)), seven windows, a gravel path to the drawbridge, a brick-edged bed with hoops, two navy racks, two trestles and a stand of aluminum skiffs. Lettering on the skiffs is left out.

More photographs from that day: [front door](../evidence/records/riverside-boat-club-front-door.json), [street corner](../evidence/records/riverside-boat-club-street-corner.json), [north wall](../evidence/records/riverside-boat-club-north-wall.json), [porch end](../evidence/records/riverside-boat-club-porch-end.json), [drawbridge](../evidence/records/riverside-boat-club-drawbridge.json), [leaning tree](../evidence/records/riverside-boat-club-leaning-tree.json), [shore piles](../evidence/records/riverside-boat-club-shore-piles.json), [yard racks](../evidence/records/riverside-boat-club-yard-racks.json), [oar rack and shed](../evidence/records/riverside-boat-club-oar-rack-shed.json), [north racks](../evidence/records/riverside-boat-club-north-racks.json).

## The river side

The river face follows [John Phelan's photograph of August 26, 2012](https://commons.wikimedia.org/wiki/File:Riverside_Boat_Club,_Cambridge_MA.jpg), CC BY-SA 3.0 ([record](../evidence/records/riverside-boat-club-river-face.json)). It shows six posts, dark bay doors, folding wooden gallery doors, shingled closets, the store, ramps, dock, launches, name board, baskets, pennant and gray porch roof. The image is not copied into this repository, and details may have changed since. A temporary banner, people, loose oars and chairs are left out. Dimensions are estimates. The two launches are drawn inside the float, not along its river edge, so that rowing crews can land there.

The drawbridge north of the porch is drawn **lowered**, so that visitors can walk out to the float. In the [photographs of December 26, 2026](../evidence/records/riverside-boat-club-drawbridge.json) it stands upright. Its slope and hinge height are estimates that join the drawn bank to the float. Four timbers cross the gravel path, and reeds are left out of that landing.

A quad waits beside the drawbridge with three rowers and a free bow seat. Press F on the float to take it. [The river notes](../river/README.md#row-it-yourself) explain how it moves.

Eight trees, including the leaning one beside the drawbridge, are placed by eye from the same photographs because the City inventory has none there. Their species are not identified, and their leaves follow the season used across Walk. A surveyed fence south of the club (run 3368) does not appear in the photographs, so it is hidden.

The illustrated sign at the fourth bay is blank pending a dated photograph of its lettering.

## Crests

The signs carry simplified drawings of the Riverside Boat Club shield, the BC High Rowing shield and the Simmons College Crew emblem, as they appear on the building. The designs belong to those organizations. They identify the building's real signs, imply no endorsement and are not offered for reuse under this project's license. All of them are drawn in `viewer/district-riverside-signs.mjs`, so they can be removed without changing the building.

## Still to check

- A current photograph of the river face, head on.
- The window spacing on the north wall and above the low wing.
- The number and position of the racks and hoops, and the length of the dock. Racks and boats move with the season.

## Try the quad

Open [Riverside in Walk](../walk.html?light=day#district=riverside). In Illustrated mode with activity on, tap **+** once or walk forward down the ramp. Choose **Take the free seat** or press **F**. After the crew pushes off, hold **Row** or **W**. Use **Bow seat** or **V** to change the camera. **Finish** or **Esc** takes you back to the dock. The outing is a simulation.

## Review

Run `node --test viewer/district-riverside.test.mjs` from the repository root. It checks the record, the opened porch, ramp clearance, the height and position of the dock, and that the gravel and trees stay on dry land. Compare the [new view](../walk.html?light=day#F_760518_2954747~row-3751) with the [same place without district drawings](../walk.html?light=day&districts=0#F_760518_2954747~row-3751). The standalone Memorial Drive ride uses a simpler blue-gray version.
