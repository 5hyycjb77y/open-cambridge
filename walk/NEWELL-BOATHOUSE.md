# Newell Boathouse

Harvard's red slate boathouse stands on the Boston bank, across from Riverbend Park. [The renderer](../viewer/newell-boathouse.mjs) draws it in Walk with the riverfront. Cambridge's building data stops at the river, so generic trees stood here before. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

Plan and heights are read from [2021 USGS lidar](../docs/audit/bridges.md) on a five-foot grid turned to match the walls: four corner towers, the hall between them, two low wings, the porch roof and the dormers. Heights are relative to NAVD88. They are rounded, so walls can be off by a few feet.

## What is drawn from photographs

mterwiesch took the photographs on foot on December 27, 2026.

- Red wall slates, green roofs with copper ridges, and tall copper and iron finials.
- The entrance porch with paired red columns and a central gable numbered 801.
- Six-pointed stars of pale green slate, on the porch gable and the eyebrow gables.
- Arched and square windows with small panes, steep dormers, and eyebrow gables on the low wings.

Records: [porch](../evidence/records/newell-boathouse-porch.json), [corner](../evidence/records/newell-boathouse-corner.json), [wing](../evidence/records/newell-boathouse-wing.json).

## What is estimated

- The whole river side, with its boat doors, slips and float. It was not photographed.
- Window spacing, column spacing and every ornament size.
- The walk, parking lot and bicycle loops, which are only suggested.

## Check it

Run `node --test viewer/newell-boathouse.test.mjs viewer/bridge-search.test.mjs`. Then search for Newell Boathouse in Walk, or open `walk.html?light=day#point=-3830,-3102`.
