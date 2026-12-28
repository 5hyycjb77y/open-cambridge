# Weeks Footbridge

[The renderer](../viewer/weeks-bridge.mjs) draws the bridge in Walk with the riverfront. Its raised deck, arches and approach walls use [shared parts](../viewer/river-spans.mjs). People and vehicles cross on the raised deck, and the river keeps its own level below. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Deck heights and edges:** [2021 USGS lidar](../docs/audit/bridges.md), as the median of deck returns every 25 feet. Heights are relative to NAVD88.
- **Alignment, pavement, sidewalks and lane lines:** the City's street data. It ends near the Boston bank, so the road stops there.
- **Shore ends of the outer arches:** the City's water outline.

## What is drawn from photographs

mterwiesch took the photographs on foot on December 27, 2026.

- Three brick arches with limestone trim, and a carved emblem over each pier.
- The balustrade, four obelisks with lanterns, paired lamp posts and the paved deck.
- The bronze tablets on the obelisk bases, with the readable words transcribed.

Records: [side](../evidence/records/weeks-bridge-side.json), [tablet](../evidence/records/weeks-bridge-tablet.json), [rail](../evidence/records/weeks-bridge-rail.json).

## What is estimated

Pier positions, arch heights, trim, stone and brick sizes, and lamp spacing are estimated by eye. None is a survey, a clearance or an engineering record. Phone positions were not used to place anything.

## Left out

The emblems are simplified. Words that could not be read on the donors' tablet are left out.

## Check it

Run `node --test viewer/weeks-bridge.test.mjs viewer/bridge-search.test.mjs`. Then search for Weeks Footbridge in Walk, or open `walk.html?light=day#point=-1498,-3287`.
