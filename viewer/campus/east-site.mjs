import { Draw, turf } from "./west-geometry.mjs";
import { world } from "./west-plan.mjs";
import { drawWestWalk, westWalkSteps, seatFixtures } from "./west-site.mjs";
import { eastBuilding, paintEast } from "./east-plan.mjs";
import { eastArchitecture } from "./east-architecture.mjs";
import { drapeGeometrySteps } from "../terrain.js";

function* details(group, mat, terrain, center) {
  const near = (x, z, r) => !center || Math.hypot(x - center[0], z - center[1]) < r + 265;
  const g = new Draw(group, mat, terrain);
  paintEast((ring, col, level) => {
    if (!near(...ring[0], 230)) return;
    g.flat(ring, 0.17 + level * 0.012, col, level < 4 || level === 6 ? turf : 0);
  });
  yield;
  const lawns = g.build("MIT · Courts, quads and paths", 0, false);
  if (terrain && lawns) lawns.geometry = yield* drapeGeometrySteps(lawns.geometry, terrain, world(...center));
  const iron = 0x303c3b;
  function lamp(x, z) {
    g.pole(x, z, 0.14, 0, 4.53, iron, 7);
    g.pole(x, z, 0.28, 0.1, 0.76, iron, 7);
    g.pole(x, z, 0.31, 4.52, 5.18, 0xfff6d1, 7);
    g.pole(x, z, 0.42, 5.18, 5.32, iron, 8);
  }
  function bench(x, z, d) {
    for (let i = -1; i <= 1; i++) g.box(x + i * 0.227, z - 1.52, 0.2, 3.04, 0.77, 0.9, 0x976740);
    for (const k of [-1, 1]) g.box(x - 0.31, z + k - 0.06, 0.63, 0.14, 0, 0.79, iron);
    for (let i = 0; i < 3; i++) g.box(x + d * 0.26, z - 1.52, 0.12, 3.04, 1 + i * 0.17, 1.13 + i * 0.17, 0x815035);
  }
  if (near(1905, 1103, 133)) {
    for (const x of [1848.4, 1962.6])
      for (let i = 0; i < 5; i++) {
        lamp(x, 1025 + i * 36.5);
        bench(x, 1036 + i * 36.5, x < 1900 ? 1 : -1);
      }
    for (const x of [1872, 1938]) for (const z of [1023, 1129, 1176]) lamp(x, z);
  }
  if (near(2551, 994, 100)) {
    for (const x of [2503, 2564, 2610])
      for (const z of [1026, 1038, 1051]) {
        lamp(x, z + 3);
        bench(x, z, x === 2610 ? 1 : -1);
      }
    for (let i = 0; i < 5; i++) lamp(2538 + i * 6, 956 - i * 10.6);
  }
  yield;
  const props = g.build("MIT · Benches and lamps");
  yield* seatFixtures(props, terrain);
}

const east = { building: eastBuilding, draw: eastArchitecture, details };
export const drawEastWalk = (ground, solids, rows, terrain, e, n) =>
  drawWestWalk(ground, solids, rows, terrain, e, n, east);

export const eastWalkSteps = (ground, solids, rows, terrain, e, n, previous) =>
  westWalkSteps(ground, solids, rows, terrain, e, n, previous, east);
