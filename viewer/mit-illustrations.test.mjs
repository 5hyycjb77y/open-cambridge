import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { Draw, cameraPoint, metres, glass } from "./campus/west-geometry.mjs";
import { architecture } from "./campus/west-architecture.mjs";
import { eastArchitecture } from "./campus/east-architecture.mjs";
import { plan, unit, westBuilding } from "./campus/west-plan.mjs";
import { eastBuilding } from "./campus/east-plan.mjs";

const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
const byRow = new Map(B.map((b) => [b[4], b]));

// Cast in the local plan so another house, tree or car cannot mask a
// misplaced door. All directions are from outside the building.
function probe(t, row) {
  const source = byRow.get(row);
  const [poly] = source[3];
  const rings = poly.map((ring) =>
    Array.from({ length: ring.length / 2 }, (_, i) => plan(ring[i * 2] / 10, ring[i * 2 + 1] / 10)),
  );
  const g = new Draw(null, new MeshBasicMaterial({ side: DoubleSide }));
  const west = westBuilding(source);
  const draw = west ? architecture : eastArchitecture;
  draw(g, row, rings, west || eastBuilding(source), true);
  const mesh = g.build("Study", row);
  assert.equal(mesh.userData.landmarkRow, row);
  t.after(() => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  const { detail } = mesh.geometry.attributes;
  function hit(origin, dir) {
    const ray = new Raycaster(new Vector3(...cameraPoint(origin)), new Vector3(...dir));
    const [first] = ray.intersectObject(mesh);
    assert.ok(first, row + " at " + origin);
    return { glass: detail.getZ(first.face.a) === glass, point: first.point };
  }
  function roof(x, z, feet) {
    const y = hit([x, 30, z], [0, -1, 0]).point.y * unit / metres;
    assert.ok(Math.abs(y - feet) < 0.25, row + " at " + [x, z] + " got " + y);
  }
  return { hit, roof };
}

test("428 Memorial puts the door on the five-bay side and the glass on the three-bay return", (t) => {
  const { hit, roof } = probe(t, 15698);
  const west = (z, h) => hit([1080, h, z], [1, 0, 0]);
  const south = (x, h) => hit([x, h, 1214], [0, 0, -1]);
  for (const z of [1187.95, 1193.54, 1197.51, 1201.48, 1207.07]) assert.ok(west(z, 7).glass);
  for (const x of [1086.38, 1090.24, 1094.19]) assert.ok(south(x, 7).glass);
  const door = west(1197.54, 1.94);
  assert.ok(!door.glass && door.point.x / metres + 1180 < 1083.1);
  assert.ok(south(1090.24, 1.94).glass);
  const setback = west(1179.13, 4.95);
  assert.ok(setback.glass && setback.point.x / metres + 1180 > 1083.55);
  assert.ok(!hit([1099, 6.4, 1197], [-1, 0, 0]).glass);
  assert.ok(hit([1091.43, 1.65, 1168], [0, 0, 1]).glass);
  roof(1090, 1200, 46.97);
  roof(1090, 1176, 39.09);
});

test("372 Memorial steps around the rear wing and gives each gable its own ridge length", (t) => {
  const { hit, roof } = probe(t, 3557);
  const west = (z, h) => hit([1318, h, z], [1, 0, 0]);
  for (const y of [2.13, 6.22, 10.5, 15.66]) {
    for (const z of [1198.84, 1206.99]) assert.ok(west(z, y).glass);
    assert.ok(!west(1202.2, y).glass);
  }
  for (const z of [1187.39, 1190.3, 1193.21]) assert.ok(west(z, 2.55).glass);
  assert.ok(hit([1325.93, 2.47, 1183], [0, 0, 1]).glass);
  roof(1324.59, 1206.5, 61.98);
  roof(1324.59, 1197.1, 51.16);
  roof(1338.21, 1190, 62.47);
  roof(1332.4, 1190, 43.28);
  roof(1325, 1189, 20.15);
});

test("Building 13 has an inset lobby and a four-level curtain wall below the dome", (t) => {
  const original = structuredClone(byRow.get(15722));
  const { hit, roof } = probe(t, 15722);
  const north = (x, y) => hit([x, y, 907], [0, 0, 1]);
  for (const h of [8.24, 13.24, 18.32, 22.66])
    for (let i = 0; i < 10; i++) assert.ok(north(1804.3 + (i + 0.369) * 13.552, h).glass);
  assert.ok(north(1812.6, 2.1).point.z > north(1812.6, 8.24).point.z + 2 * metres);
  assert.ok(north(1817.85, 2.1).point.z < north(1812.6, 2.1).point.z - metres);
  assert.ok(hit([1830.6, 8.24, 954], [0, 0, -1]).glass);
  assert.ok(!hit([1905, 8.24, 954], [0, 0, -1]).glass);
  assert.ok(hit([1798, 18.32, 939.77], [1, 0, 0]).glass);
  roof(1855, 922, 70.37);
  roof(1904, 944, 76.28);
  roof(1799, 926, 56.6);
  assert.deepEqual(byRow.get(15722), original);
});
