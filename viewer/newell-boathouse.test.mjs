import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { bridges } from "./bridge-search.mjs";
import { clearing, EAVE, FLOAT, FLOOR, HALF, name, near, newellBoathouse, PEAK, place, RIDGE, star, station, towers, wings } from "./newell-boathouse.mjs";

test("local feet round trip", () => {
  for (const p of [[0, 0], [104, 111.5], [-60, 140]]) {
    const q = station(...place(...p));
    assert(Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6);
  }
});

test("the towers stand clear of each other, and roofs rise in order", () => {
  for (const a of towers) for (const b of towers) if (a !== b) assert(Math.max(Math.abs(a.s - b.s), Math.abs(a.t - b.t)) > 2 * HALF);
  assert(FLOAT < FLOOR && FLOOR < EAVE && EAVE < RIDGE && RIDGE < PEAK);
  for (const { high, low } of wings) assert(low > FLOOR && high < EAVE);
});

test("the slate ornament is a six-pointed star", () => {
  const points = star(0, 0, 1),
    reach = points.map(([x, h]) => Math.hypot(x, h));
  assert.equal(points.length, 12);
  assert.equal(reach.filter((r) => r > 0.99).length, 6);
  assert(reach.every((r, i) => (i % 2 ? r < 0.6 : r > 0.99)));
});

test("the open ground holds the building and leaves the bank beyond it", () => {
  for (const { s, t } of towers) assert(clearing(...place(s, t)));
  assert(!clearing(...place(60, 260)) && !clearing(...place(60, -120)));
  // Search opens at the entrance side, on the open ground.
  const { point } = bridges.find((b) => b.id === "newellboathouse");
  assert(clearing(...point) && station(...point)[0] < -20);
  assert(near(...point, 300) && !near(0, 0, 960));
});

test("the drawing builds with finite positions inside its plot", () => {
  const terrain = { enabled: true, elevationAt: () => 6 };
  const scene = new T.Scene(),
    group = newellBoathouse(scene, terrain);
  assert.equal(scene.getObjectByName(name), group);
  let points = 0;
  group.traverse((mesh) => {
    const p = mesh.geometry?.attributes.position;
    if (!p) return;
    points += p.count;
    assert(p.array.every(Number.isFinite), mesh.name);
    if (mesh.name.endsWith("sign")) return;
    for (let i = 0; i < p.count; i += 7) assert(clearing(p.getX(i), -p.getZ(i), 1), mesh.name);
  });
  assert(points > 5000 && points < 200000, String(points));
});

test("the Newell roof, dock and windows preserve the shared weather and flight fog shader", () => {
  const group = newellBoathouse(new T.Scene(), { elevationAt: () => 6 });
  for (const name of ["Newell slates", "Newell trim", "Newell windows"]) {
    const { material } = group.getObjectByName(name);
    const template = material.isMeshStandardMaterial ? T.ShaderLib.standard : T.ShaderLib.lambert;
    const shader = { fragmentShader: template.fragmentShader, uniforms: {} };
    material.onBeforeCompile(shader);
    // Walk changes FogExp2 density as the drone climbs or weather closes in.
    // A local distance curve bypasses both changes, even with fog enabled.
    assert.equal(material.fog, true, name);
    assert.match(shader.fragmentShader, /#include <fog_fragment>/, name);
  }
});
