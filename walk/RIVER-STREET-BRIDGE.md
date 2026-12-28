# River Street Bridge

[The renderer](../viewer/river-street-bridge.mjs) draws the bridge in Walk with the riverfront. Its raised deck, arches and approach walls use [shared parts](../viewer/river-spans.mjs). People and vehicles cross on the raised deck, and the river keeps its own level below. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Deck heights and edges:** [2021 USGS lidar](../docs/audit/bridges.md), as the median of deck returns every 25 feet. Heights are relative to NAVD88.
- **Alignment, pavement, sidewalks and lane lines:** the City's street data. It ends near the Boston bank, so the road stops there.
- **Shore ends of the outer arches:** the City's water outline.

## What is drawn from photographs

mterwiesch took the photographs on foot on December 27, 2026.

- Three low arches with stone trim, solid parapets and a pilaster over each pier.
- The long coursed walls that carry the road out from each bank.
- Tall gray lamp poles along both curbs.

Records: [side](../evidence/records/river-street-bridge-side.json).

## What is estimated

Pier positions, arch heights, trim, stone and brick sizes, and lamp spacing are estimated by eye. None is a survey, a clearance or an engineering record. Phone positions were not used to place anything.

## Left out

The photograph shows the arches in shadow, so stone sizes are estimates. The green iron railing on the river path is not drawn.

## Check it

Run `node --test viewer/river-street-bridge.test.mjs viewer/bridge-search.test.mjs`. Then search for River Street Bridge in Walk, or open `walk.html?light=day#point=-1061,-6025`.
