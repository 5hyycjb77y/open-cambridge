# Longfellow Bridge

[The renderer](../viewer/longfellow-bridge.mjs) draws the bridge in Walk with the riverfront. Its raised deck uses [shared parts](../viewer/river-spans.mjs). People, vehicles and Red Line trains cross on the deck. Memorial Drive and its path pass below, and the river keeps its own level. The Memorial Drive ride and the plain Geometry view are unchanged.

## What is measured

- **Deck heights:** 2021 USGS lidar, as the median of deck returns every 25 feet. Heights are relative to NAVD88.
- **Piers, towers, turrets and rails:** positions, widths and heights from the same lidar. The four domed towers rise about 58 feet above the deck.
- **The road below:** lidar ground returns on both sides of the bridge put Memorial Drive near 2.4 feet. The coarse ground grid in Walk misses that dip, so the bridge sets it.
- **Pavement, sidewalks, fence lines and lane lines:** the City's street data. It maps the whole deck, so shapes that cross the bridge are split between the deck and the road below.

## What is drawn from photographs

Marit Wettstein photographed the bridge from the river path in December 2026. Six of those photographs gave the form of these parts. The photographs are not in this repository.

- Granite piers with rounded noses, and two large piers with carved ship prows.
- Domed towers with corner bosses, and stair turrets with a door, steps and lanterns.
- Steel arches with close vertical posts, below an olive iron balustrade and cornice.
- Paired lanterns over the piers, and taller poles beside the tracks.
- The path's green railing, the low green rail at the curb, the old pipe rail on the bank and the 11′-0″ sign.

## What is estimated

Arch rises, inner ribs, stone courses, carving, trim and lamp spacing are estimated by eye. The published train line drifts across a roadway here, so each direction is centered on its own track. None of this is a survey, a clearance or an engineering record.

## Left out

The turret steps are drawn but Walk does not climb them. Graffiti is not drawn. The City's data ends at the Boston abutment, so the bridge stops there.

## Check it

Run `node --test viewer/longfellow-bridge.test.mjs viewer/bridge-search.test.mjs`. Then search for Longfellow Bridge in Walk, or open `walk.html?light=day#point=9040,-6085` to see it from the path.
