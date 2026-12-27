# Western Avenue Bridge

[The renderer](../viewer/western-bridge.mjs) draws the bridge in Walk with the riverfront. Its raised deck, arches and approach walls use [shared parts](../viewer/river-spans.mjs). People and vehicles cross on the raised deck, and the river keeps its own level below. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Deck heights and edges:** [2021 USGS lidar](../docs/audit/bridges.md), as the median of deck returns every 25 feet. Heights are relative to NAVD88.
- **Alignment, pavement, sidewalks and lane lines:** the City's street data. It ends near the Boston bank, so the road stops there.
- **Shore ends of the outer arches:** the City's water outline.

## What is drawn from photographs

mterwiesch took the photographs on foot on December 27, 2026.

- Three low arches with stone trim, solid parapets and a pilaster over each pier.
- Tall gray lamp poles along both curbs.
- The bronze tablet on the downstream parapet, with the readable words transcribed.

Records: [side](../evidence/records/western-avenue-bridge-side.json), [tablet](../evidence/records/western-avenue-bridge-tablet.json), [parapet](../evidence/records/western-avenue-bridge-parapet.json).

## What is estimated

Pier positions, arch heights, trim, stone and brick sizes, and lamp spacing are estimated by eye. None is a survey, a clearance or an engineering record. Phone positions were not used to place anything.

## Left out

Weathering and moss are simplified. Two City lamps that stand on the bridge are drawn with it, so the riverside park layer skips them. Worn words on the tablet are left out.

## Check it

Run `node --test viewer/western-bridge.test.mjs viewer/bridge-search.test.mjs`. Then search for Western Avenue Bridge in Walk, or open `walk.html?light=day#point=-1095,-4988`.
