import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Group, PerspectiveCamera, ShaderLib } from "three";
import { writeDamage } from "./car-damage.mjs";
import { samples } from "./response-rates.mjs";
import { walkTraffic } from "./walk-traffic.js";

async function traffic(t) {
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true, json: () => JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url))),
  }));
  return walkTraffic(new Group(), { enabled: false, elevationAt: () => 0 }, true, []);
}

test("damage stays with one car across detail changes and clears on slot reuse", async t => {
  const cars = await traffic(t), camera = new PerspectiveCamera();
  const x = 4000, y = -5946;
  cars.setTime("weekday", 780);
  camera.position.set(x, 5, -y);
  const frame = () => cars.update(x, y, 0, false, camera);
  frame();
  const [far, near] = cars.group.children.filter(o => o.name === "Simulated sedan")
    .sort((a, b) => a.geometry.index.count - b.geometry.index.count);
  const car = near.userData.cars[0];
  car.damage = { front: .5, left: 1 };
  frame();
  for (const mesh of [near, far]) {
    if (mesh === far) {
      camera.position.x += 160;
      frame();
    }
    const i = mesh.userData.cars.indexOf(car), attr = mesh.geometry.attributes.damage;
    assert.ok(i >= 0);
    assert.deepEqual([...attr.array.slice(i * 4, i * 4 + 4)], [128, 0, 255, 0]);
    assert.equal(attr.array.filter(Boolean).length, 2);
    const version = attr.version;
    writeDamage(mesh, i, car.damage);
    assert.equal(attr.version, version);
    writeDamage(mesh, i, { rear: 1.5, right: .25, left: -1 });
    assert.deepEqual([...attr.array.slice(i * 4, i * 4 + 4)], [0, 255, 0, 64]);
    writeDamage(mesh, i, undefined);
    assert.ok(attr.array.every(v => v === 0));
  }
});

test("all bodies fold inward, leaving wheels unchanged and panels above ground", async t => {
  const cars = await traffic(t);
  for (const [minute, x, y] of Object.values(samples)) {
    cars.setTime("weekday", minute);
    cars.update(x, y, 0, false, new PerspectiveCamera());
  }
  const batches = cars.group.children.filter(o => o.userData.cars);
  assert.ok(batches.length >= 11);
  for (const { geometry, name } of batches) {
    const { position: p, hub, part, endFold, doorFold } = geometry.attributes;
    let ridge = 0, front = 0, rear = 0, left = 0, right = 0, pane = 0, lamp = 0;
    for (let i = 0; i < p.count; i++) {
      const dz = endFold.getX(i), dx = doorFold.getX(i);
      if (hub.getX(i)) {
        for (const fold of [endFold, doorFold])
          assert.ok(!fold.getX(i) && !fold.getY(i) && !fold.getZ(i), name);
        continue;
      }
      assert.ok(dz * p.getZ(i) <= 0 && dx * p.getX(i) <= 0, name);
      assert.ok(p.getY(i) + Math.min(0, endFold.getY(i)) + Math.min(0, doorFold.getY(i)) >= 0, name);
      front = Math.max(front, dz);
      rear = Math.max(rear, -dz);
      left = Math.max(left, dx);
      right = Math.max(right, -dx);
      ridge = Math.max(ridge, endFold.getY(i));
      if (part.getX(i) === 2) pane = Math.max(pane, endFold.getZ(i));
      if (part.getX(i) === 3) lamp = Math.max(lamp, endFold.getZ(i));
    }
    assert.ok(front > 1 && rear > 1 && left > .7 && right > .7, name);
    assert.ok(ridge > .4 && pane > .8 && lamp > .8, name);
  }

  // All batches share the one paint shader. A second decoration would
  // redeclare the attributes or apply the deformation twice.
  const shader = { ...ShaderLib.phong, uniforms: {} };
  batches[0].material.onBeforeCompile(shader);
  assert.equal(shader.vertexShader.match(/attribute vec4 damage;/g).length, 1);
  assert.match(shader.vertexShader, /hub \+ spin.*transformed\.zy \+=.*#include <project_vertex>/s);
  assert.match(shader.fragmentShader, /vBrake.*float severity.*#include <opaque_fragment>/s);
  assert.ok(shader.uniforms.night && shader.uniforms.pulse);
});
