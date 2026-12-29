# Street car models

The close passenger cars adapt the three [CC0 Blender Vehicles exports](../tour/traffic/README.md)
already in this project. Credit goes to Mike C. Fletcher and the contributors
who prepared the touring models. See the [upstream license](https://github.com/mcfletch/blender-vehicles/tree/729850699941bc641c798d1437df8554d34609e1#licences).
Checked December 28, 2026. The models are illustrations. Paint choices, lamp
states and trips do not identify real cars.

## Scope

The street actor pool, intersections, near parked props and parkway traffic
can draw an electric sedan, fastback or SUV. In the citywide driving simulation
near sedans and SUVs use two additional instanced batches. Each type has
up to 5 close models within 72 feet on phones or 14 within 168 feet on desktop.
A ridden sedan or SUV gets the first slot, followed by the nearest cars
of that type by horizontal camera distance. Ties use trip IDs. The remaining
cars and the rooftop view use the cheaper distance models. My commute
draws its own detailed orange sedan in the outside driving view. Wagons, vans and pickups
keep their existing silhouettes and gain mirrors, trim and lamp details.
Buses, trucks, the custom race car and the existing full-resolution tour cars
keep their own geometry.

The citywide traffic renderer uses the existing wheel centres, lamp tags,
per-instance paint and picking scheme. The locations of the four hubs
on the new shells follow the tour wheel pivots. Reflections approximate
the skyline and sky. The windows are opaque and the driver view hides the
occupied car as before. An abrupt switch of silhouettes can be visible at
the distance threshold. No simulation, observation or collision data changed.

## Rebuild and review

The checked-in coachwork.json uses signed little-endian millimetres and
unsigned-range indices below 32768 in the same 16-bit layout. To reproduce
it after installing viewer dependencies, run the following from the root.

```sh
npm install --prefix viewer --no-save --package-lock=false --ignore-scripts meshoptimizer@1.3.0
node viewer/build-coachwork.mjs
node --test viewer/coachwork.test.mjs viewer/walk-traffic.test.mjs
python3 street_build.py
python3 memorial_build.py
node viewer/circuit-build.mjs
```

The simplifier is an offline dependency. No extra decoder or model fetch runs
in Walk. Serve the project locally and visit
/walk.html?cars=weekday-1050&light=day#street=harvard. Inspect cars from
the sidewalk, select one, then try Drive and the rooftop view. Under Views,
open My commute and drive between two addresses in Outside view. Compare
/central-traffic.html for the intersection actors. The original GLBs and
their materials remain untouched.

## Matched render

![Original on the left and updated cars on the right](cars-comparison.jpg)

Illustration rendered from the two versions with the same camera, actor ID and lighting. This is a studio comparison, not a survey photograph.
