# Anderson Memorial Bridge

[The renderer](../viewer/anderson-bridge.mjs) draws the bridge in Walk with the riverfront. Its raised deck, arches and approach walls use [shared parts](../viewer/river-spans.mjs). People and vehicles cross on the raised deck, and the river keeps its own level below. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Deck heights and edges:** [2021 USGS lidar](../docs/audit/bridges.md), as the median of deck returns every 25 feet. Heights are relative to NAVD88.
- **Alignment, pavement, sidewalks and lane lines:** the City's street data. It ends near the Boston bank, so the road stops there.
- **Shore ends of the outer arches:** the City's water outline.

## What is drawn from photographs

mterwiesch took the photographs on foot on December 27, 2026.

- Three arches with banded brick piers, and brick parapets with stone panels under a broad cap.
- Four corner pillars with bronze eagles and wreaths. Three carry their inscriptions.
- Lantern posts along both curbs and the red brick corner plaza.
- The granite marker for the Great Bridge, with the readable words transcribed.

Records: [side](../evidence/records/anderson-bridge-side.json), [pillar](../evidence/records/anderson-bridge-pillar.json), [great bridge](../evidence/records/anderson-bridge-great-bridge.json), [parapet](../evidence/records/anderson-bridge-parapet.json).

## What is estimated

Pier positions, arch heights, trim, stone and brick sizes, and lamp spacing are estimated by eye. None is a survey, a clearance or an engineering record. Phone positions were not used to place anything.

## Left out

The fourth pillar, on the Cambridge upstream corner, has a wreath but no words because its inscription was not photographed. Eagles and wreaths are simplified.

## Check it

Run `node --test viewer/anderson-bridge.test.mjs viewer/bridge-search.test.mjs`. Then search for Anderson Memorial Bridge in Walk, or open `walk.html?light=day#point=-2898,-3134`.
