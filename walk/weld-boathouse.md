# Weld Boathouse

Harvard's stucco and brick boathouse stands on Memorial Drive, just downstream of the Anderson Memorial Bridge. The [photograph of the entrance](../evidence/photos/weld-boathouse-front.jpg) shows 971 Memorial Drive on the wall to the right of the door. The City's point at that number is a park on a different parcel. The [building ledger](../docs/audit/landmarks.md) identifies the boathouse on 274-1H by footprint 5365. The drawing is in [district-weld.mjs](../viewer/district-weld.mjs).

## What is measured

Footprint row 5365, `437-11`. Walls, chimneys, dormers and roofs are the City's building solid of April 14, 2010. The solid slopes the two end gables back to the ridge. The photographs show upright walls there, so the drawing stands each gable at the foot of that slope.

## What the photographs show

Photographs taken on December 27, 2026 show the tan stucco, stepped brick quoins, red doors in toothed brick arches, red sash, stone doorway, copper dormers and downspouts, brick terrace with urns, and the carved crest of a ship's prow in a shell. One view from the bridge shows the half-round gable window and the gray docks. Photos by mterwiesch under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), cropped and stripped of location metadata. See [front](../evidence/records/weld-boathouse-front.json), [crest](../evidence/records/weld-boathouse-crest.json), [door](../evidence/records/weld-boathouse-door.json), [river](../evidence/records/weld-boathouse-river.json).

## What is estimated

- Window and door positions within each wall, and all ornament sizes.
- The river side's door count and balcony, which are seen only from far away.
- The terrace, steps, urns, deck and slips. The Memorial Drive ride keeps its earlier, simpler boat bays.

The crest and the carving over the door are simplified.

## Check it

Run `node --test viewer/district-weld.test.mjs viewer/districts.test.mjs`. Then open `walk.html?light=day#district=weld`.
