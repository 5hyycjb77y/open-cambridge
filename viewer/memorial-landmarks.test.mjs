import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import * as T from "three";
import { addLandmarks } from "./memorial-landmarks.mjs";
import { addRiver, moorings } from "./memorial-river.mjs";
import { sample } from "./memorial-course.mjs";
import data from "../walk/memorial-ground.json" with { type: "json" };
import buildings from "../walk/memorial-buildings.json" with { type: "json" };

function checkMesh(mesh) {
  const g = mesh.geometry;
  for (const attr of Object.values(g.attributes)) {
    assert.ok(attr.array.every(Number.isFinite));
    assert.equal(attr.count, g.attributes.position.count);
  }
  assert.equal(g.index.count % 3, 0);
  assert.ok(g.index.array.every((i) => i < g.attributes.position.count));
  assert.ok(g.index.count > 0);
}

test("memorial architecture is tied to the intended rows and the Great Dome is centered on the court", () => {
  const raw = readFileSync(new URL("../walk/sites.dat", import.meta.url));
  assert.equal(
    createHash("sha256").update(raw).digest("hex"),
    "0d7957915d2499c7aba229daca7a923dbea5120fc9381e989e73fa59d1d04fc9",
  );
  const sites = JSON.parse(gunzipSync(raw));
  const city = new Map(sites.B.map((b) => [b[4], b[0]]));
  const blocks = new Map(buildings.map((b) => [b[0], b]));
  for (const [i, key] of [
    [17066, "668-1"],
    [17068, "668-2"],
    [17067, "668-3"],
    [17172, "668-4"],
    [17173, "668-10"],
  ]) {
    assert.equal(city.get(i), key);
    assert.ok(!blocks.has(i), "campus shell would be drawn twice");
  }
  assert.equal(city.get(3970), "668-50");
  assert.equal(city.get(5275), "513-1");
  assert.ok(blocks.has(3970));
  assert.ok(Math.max(...blocks.get(5275)[5].filter((_, i) => i % 3 === 2)) > 1300);
  const scene = new T.Scene();
  const [court, walker] = addLandmarks(scene);
  scene.children.forEach(checkMesh);
  assert.equal(scene.children.length, 2);
  assert.ok(Math.abs(new T.Box3().setFromObject(court).max.y - 149.1) < 0.01);
  assert.deepEqual(new Set(court.userData.rows), new Set([17066, 17067, 17068, 17172, 17173]));
  assert.ok(new T.Box3().setFromObject(walker).max.y > 60);
  const p = sample(3845);
  const local = court.worldToLocal(new T.Vector3(p.x, p.h, -p.y));
  assert.ok(Math.abs(local.x) < 4 && local.z > 700);
});

function inside(x, y, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    if (
      ring[i + 1] > y !== ring[j + 1] > y &&
      x < ring[i] + ((ring[j] - ring[i]) * (y - ring[i + 1])) / (ring[j + 1] - ring[i + 1])
    )
      hit = !hit;
  }
  return hit;
}
test("river craft clear bridges and sit within the clipped Charles River polygons", () => {
  const scene = new T.Scene();
  const tiles = data.water.map((rings) => {
    const x = rings[0].filter((_, i) => i % 2 === 0),
      y = rings[0].filter((_, i) => i % 2 === 1);
    return { rings, x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) };
  });
  const afloat = (x, y) =>
    tiles.some(
      (t) =>
        x >= t.x0 &&
        x <= t.x1 &&
        y >= t.y0 &&
        y <= t.y1 &&
        inside(x, y, t.rings[0]) &&
        !t.rings.slice(1).some((r) => inside(x, y, r)),
    );
  const fleet = addRiver(scene);
  assert.ok(fleet.length > 0 && fleet.length <= 6);
  for (const mesh of fleet) {
    checkMesh(mesh);
    const attribute = mesh.geometry.attributes.position;
    for (let i = 0; i < attribute.count; i++)
      assert.ok(afloat(attribute.getX(i) * 10, -attribute.getZ(i) * 10));
  }
  for (const [d, offset, length] of moorings) {
    const p = sample(d, -offset);
    assert.ok(Math.abs(d - 4344) > 500 && d > 1200);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      assert.ok(afloat((p.x + length * Math.cos(a)) * 10, (p.y + length * Math.sin(a)) * 10));
    }
  }
});

test("the Great Dome and the outer courts have pickable outward glazing only on open runs", () => {
  for (const avenueFront of [false, true]) {
    const [mesh] = addLandmarks(new T.Scene(), { walker: false, avenueFront });
    mesh.updateMatrixWorld();
    const hit = (x, z, dx, dz, height = 24) => {
      const origin = mesh.localToWorld(new T.Vector3(x + 4 * dx, height, z + 4 * dz));
      const direction = new T.Vector3(-dx, 0, -dz).transformDirection(mesh.matrixWorld);
      const [first] = new T.Raycaster(origin, direction, 0, 5).intersectObject(mesh);
      assert.ok(first, "missing wall at " + [x, z]);
      // Tall windows occupy the top left of the atlas.
      if (first.uv.x < .5 && first.uv.y > .62) return mesh.userData.rows[first.faceIndex];
    };
    for (const dir of [-1, 1]) assert.equal(hit(dir * 62.5, 5.125, dir, 0), 17173);
    assert.equal(hit(-242, 242.5, -1, 0), 17067);
    assert.equal(hit(242, 318.1, 1, 0), 17172);
    assert.equal(hit(-106.25, 38, 0, -1), 17067);
    assert.equal(hit(-152, 38, 0, -1), 17067, "glazed above the low passage");
    assert.equal(hit(-152, 38, 0, -1, 10), undefined, "no panes inside the passage");
    assert.equal(hit(327, 384, 0, -1), undefined, "the Building 6 connection is solid");
    assert.equal(hit(162, 38, 0, -1), 17172);
    assert.equal(hit(-242, 65, -1, 0), undefined, "shared with Building 7");
    assert.equal(hit(242, 165, 1, 0), undefined, "east connection");
    assert.equal(hit(0, -62.5, 0, -1), undefined, "shared with Building 13");
  }
});

test("Building 10 keeps its roof height and a 27 ft glazed oculus inside the metal rim", () => {
  const [court] = addLandmarks(new T.Scene(), { walker: false });
  court.updateMatrixWorld();
  for (const [x, glass] of [[.1, true], [13.4, true], [13.8, false]]) {
    const p = court.localToWorld(new T.Vector3(x, 155, 0));
    const [hit] = new T.Raycaster(p, new T.Vector3(0, -1, 0)).intersectObject(court);
    assert.equal(court.userData.rows[hit.faceIndex], 17173);
    assert.ok(Math.abs(hit.point.y - 149.1) < .01);
    assert.equal(hit.uv.y > .25 && hit.uv.y < .62, glass);
  }
});
