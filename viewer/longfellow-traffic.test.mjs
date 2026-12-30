import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group, PerspectiveCamera } from "three";
import { walkTraffic } from "./walk-traffic.js";
import { createTerrain } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { longfellow } from "./longfellow-bridge.mjs";
import { carCandidate } from "./car-entry.mjs";

async function bridge(t) {
  const read = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url)));
  const traffic = read("traffic/data.json"), terrain = walkSurface(createTerrain(read("data/terrain.json")));
  terrain.enabled = terrain.raised = true;
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => traffic }));
  const camera = new PerspectiveCamera(), x = 8960, y = -5904;
  camera.position.set(x, terrain.elevationAt(x, y) + 5, -y);
  const cars = await walkTraffic(new Group(), terrain, false);
  const street = o => traffic.streets[o.path.legs[o.leg].k][0];
  function frame(dt) {
    if (dt) cars.advance(dt);
    cars.update(x, y, dt, false, camera);
  }
  return { cars, frame, terrain, street };
}

test("Memorial Drive traffic passes below both Longfellow roadways without changing level at the rails", async t => {
  const { cars, frame, terrain, street } = await bridge(t);
  const shade = cars.group.children.find(m => m.isInstancedMesh && !m.userData.cars);
  const lower = new Set(), upper = new Set();
  // An evening trip in each direction of the underpass. Exercise the same
  // viewer update that supplies the body, contact shade and rider position.
  for (const minute of [1085, 1050]) {
    cars.setTime("weekday", minute);
    for (let i = 0; i < 120; i++) {
      frame(i ? .1 : 0);
      for (const [n, o] of cars.streetCars.entries()) {
        const { x, y, z } = o.pose;
        const [s, offset] = longfellow.station(x, y);
        if (s < 0 || s > 175 || Math.abs(offset) > 51) continue;
        const road = street(o), below = road === "Memorial Dr";
        if (below) lower.add(s < 75 ? "west" : "east");
        else upper.add(road);
        const ground = below ? terrain.land : terrain;
        assert.ok(terrain.elevationAt(x, y) - terrain.land.elevationAt(x, y) > 12);
        assert.ok(Math.abs(z - ground.elevationAt(x, y)) < .001, road + " " + o.id);
        const mesh = cars.group.children.find(m => m.userData.cars?.includes(o));
        const k = mesh.userData.cars.indexOf(o);
        assert.ok(Math.abs(mesh.instanceMatrix.array[16 * k + 13] - z - .03) < .001);
        assert.ok(Math.abs(shade.instanceMatrix.array[16 * n + 13] - z - .08) < .001);
        if (below && s > 5 && s < 165) assert.ok(Math.abs(mesh.instanceMatrix.array[16 * k + 9]) < .001);
      }
    }
  }
  assert.deepEqual(lower, new Set(["west", "east"]));
  assert.ok(upper.has("Longfellow Bridge") && upper.has("Main St"));
});

test("the lower road carries passengers and drivers, outside the reach of walkers on the deck", async t => {
  const { cars, frame, terrain, street } = await bridge(t);
  cars.setTime("weekday", 1085);
  frame(0);
  const target = cars.streetCars.find(o => {
    const [s, offset] = longfellow.station(o.pose.x, o.pose.y);
    return street(o) === "Memorial Dr" && s > 5 && s < 165 && Math.abs(offset) < 40 && o.speed < 10;
  });
  assert.ok(target);
  const { x, y } = target.pose, road = terrain.land.elevationAt(x, y), deck = terrain.elevationAt(x, y);
  const reach = h => carCandidate({ x, y }, 0, [target], [], (a, b, dx, dy, z) => Math.abs(h - z) < 5);
  assert.equal(reach(deck), undefined);
  assert.equal(reach(road).body, target);
  cars.board(target, false);
  assert.equal(cars.ridden().lift, road);
  assert.equal(Math.abs(cars.ridden().climb), 0);
  assert.ok(cars.takeOver());
  const wheel = cars.steer({ brake: true }, 1 / 30);
  assert.ok(Math.abs(wheel.z - road) < .01);
  assert.ok(Math.abs(cars.ridden().lift - road) < .01);
});
