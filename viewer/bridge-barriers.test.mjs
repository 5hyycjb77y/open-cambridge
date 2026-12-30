import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group, Texture } from "three";
import { addBarrier, bridgeBarriers } from "./bridge-barriers.mjs";
import { riverCrossings, walkSurface } from "./walk-surface.mjs";
import { createTerrain } from "./terrain.js";
import { createMotion, fly, leap } from "./walker.mjs";
import { rejoin } from "./roam.mjs";
import { Held } from "./ride-controls.js";
import { createBikeState, stepBike } from "./bike.mjs";
import { avenueBridge } from "./avenue-bridge.mjs";
import * as harvard from "./harvard-deck.mjs";
import * as bu from "./bu-bridge.mjs";
import { longfellow } from "./longfellow-bridge.mjs";
import { dispose } from "./dispose.js";

const read = file => readFileSync(new URL("../" + file, import.meta.url));
const terrain = walkSurface(createTerrain(JSON.parse(read("data/terrain.json"))));
terrain.raised = true;
const streets = JSON.parse(gunzipSync(read("walk/streets.json.gz")));
const root = new Group();
for (const [, draw] of riverCrossings) draw(root, terrain);
bu.buBridge(root, terrain);
avenueBridge(root, streets, ...harvard.place(900, 0), { pave: { mat: { map: new Texture() } } }, true);
const barriers = bridgeBarriers(terrain, root);
test.after(() => dispose(root));

test("both outer rails on all eight drawn crossings stop long wheel steps and allow movement along the deck", () => {
  const spans = [
    ...riverCrossings.map(([span]) => [span, (span.from + span.to) / 2, span.edges((span.from + span.to) / 2)]),
    [bu, 325, [-30.2, 30.2]],
    [harvard, 900, [-33.5, 37.8]],
  ];
  for (const [span, s, edges] of spans) for (const o of edges) {
    const side = Math.sign(o), label = (span.name ?? span.place(s, 0)) + " " + side;
    const start = span.place(s, o - side * 5), target = span.place(s, o + side * 19);
    const feet = terrain.elevationAt(...start);
    const stopped = barriers.move(...start, target, feet);
    const [, d] = span.station(...stopped);
    assert((o - d) * side > 0.8 && (o - d) * side < 4, label + " stopped at " + d);
    const slide = barriers.move(...stopped, span.place(s + 15, o + side * 8), feet);
    const [t, lateral] = span.station(...slide);
    assert(t > s + 14 && (o - lateral) * side > 0.7, label + " slide " + [t, lateral]);
  }
});

test("a bicycle and a return to the road cannot skip the Harvard curb rail", () => {
  const [x, y] = harvard.place(900, 31), [east, north] = harvard.place(900, 0);
  const yaw = Math.atan2(east - x, north - y);
  const walls = { move: (a, b, dx, dy) => barriers.move(a, b, [a + dx, b + dy], terrain.elevationAt(a, b)) };
  let bike = { ...createBikeState(), speed: 24 }, point = { x, y };
  for (let i = 0; i < 6; i++) {
    point = stepBike(bike, { ...point, dt: 0.1, yaw, walls, held: new Held(["pedal"]) });
    bike = point.state;
  }
  assert(harvard.station(point.x, point.y)[1] > 29);
  assert.equal(bike.speed, 0);
  const rail = { x: east, y: north };
  const first = rejoin(walls, [x, y], rail, 28);
  assert(first.foot && rejoin(walls, first.foot, rail, 28).blocked);
});

test("the two traffic and two track separators on Longfellow are solid on deck, with room underneath", () => {
  const s = 70, ground = longfellow.deckLevel(s);
  for (const o of [-43, -12.9, 12.9, 38]) {
    const from = longfellow.place(s, o - 4), to = longfellow.place(s, o + 4);
    for (const height of [ground, ground + 1.7])
      assert(longfellow.station(...barriers.move(...from, to, height))[1] < o - 0.8);
    for (const height of [ground - 12, ground + 3.3])
      assert(Math.abs(longfellow.station(...barriers.move(...from, to, height))[1] - o - 4) < 1e-4);
  }
});

test("the stair gap on the BU approach, rail ends and disabled illustrations remain open", () => {
  const from = bu.place(644, 27), to = bu.place(644, 34), z = terrain.elevationAt(...from);
  assert(Math.abs(bu.station(...barriers.move(...from, to, z))[1] - 34) < 1e-4);
  const none = bridgeBarriers(terrain);
  assert.equal(none.vault(0, 0, 0, [1, 0]), null);
  assert(Math.abs(none.move(0, 0, [1, 10], 0)[1] - 10) < 1e-6);
});

test("a directed assisted jump clears the widest rail at low and high frame rates, ordinary jumps still collide", () => {
  const group = new Group();
  addBarrier(group, [[-16, 0], [16, 0]], 2.4, 4.9, () => 8);
  const rail = bridgeBarriers(terrain, group);
  for (const hz of [10, 30, 60, 120]) {
    const dt = 1 / hz;
    const [x, y] = rail.move(0, -6, [0, 5], 8);
    assert.equal(rail.vault(x, y, 8, [1, 0]), null);
    assert.equal(rail.vault(x, y, 8, [0, -1]), null);
    assert.equal(rail.vault(x, -10, 8, [0, 1]), null);
    for (const start of [y, -6]) {
      const vault = rail.vault(x, start, 8, [0, 1]);
      assert(vault);
      for (const assisted of [false, true]) {
        let m = leap(createMotion(), 8, assisted ? vault : null), p = start;
        const target = start + vault.distance;
        while (m.feet !== null) {
          assert.equal(leap(m, 8, vault), m);
          const next = rail.move(x, p, [x, Math.min(p + 10 * dt, target)], m.feet)[1];
          if (p < 0 && next >= 0) assert(m.feet >= 12.9);
          p = next;
          m = fly(m, 8, dt);
        }
        assert.equal(m.vault, null);
        assert(assisted ? p > 2.05 : p < -2, [hz, start, assisted, p].join());
      }
    }
  }
});

test("the Harvard example crosses the curb onto the sidewalk and stops at the outer rail", () => {
  let p = [5626.5964, -8491.8495];
  const yaw = 38.45 * Math.PI / 180, dir = [Math.sin(yaw), Math.cos(yaw)];
  const ahead = (distance, d = dir) => [p[0] + distance * d[0], p[1] + distance * d[1]];
  for (let i = 0; i < 2; i++) p = barriers.move(...p, ahead(24), terrain.elevationAt(...p));
  const curb = harvard.station(...p)[1], base = terrain.elevationAt(...p);
  assert(curb > 26 && curb < 28);
  const vault = barriers.vault(...p, base, dir);
  assert(vault);
  let m = leap(createMotion(), base, vault), left = vault.distance;
  while (m.feet !== null) {
    const next = barriers.move(...p, ahead(Math.min(left, 1 / 6), vault.dir), m.feet);
    left = Math.max(0, left - Math.hypot(next[0] - p[0], next[1] - p[1]));
    p = next;
    m = fly(m, terrain.elevationAt(...p), 1 / 60);
  }
  assert(harvard.station(...p)[1] > 29);
  p = barriers.move(...p, ahead(24), terrain.elevationAt(...p));
  const outer = harvard.station(...p)[1];
  assert(outer > 36 && outer < 37.5);
});
