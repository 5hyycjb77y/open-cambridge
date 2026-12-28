import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { portrait, tourHead } from "./portrait.mjs";

test("Both renderers agree on head size, normals and reflected winding", () => {
  for (const seed of [0, 1, 15, 113]) {
    const tour = tourHead(T, seed), p = tour.attributes.position;
    const walk = [], triangles = [];
    portrait(seed, (x,y,z) => walk.push([x,y,z]), (a,b,c) => triangles.push(a,c,b));
    assert.deepEqual(triangles, [...tour.index.array]);
    assert.ok(p.count < 600 && triangles.length < 2700);
    assert.ok(triangles.every(i => i >= 0 && i < p.count));
    assert.ok(tour.attributes.normal.array.every(Number.isFinite));
    const point = new T.Vector3();
    for (let i = 0; i < p.count; i++)
      assert.ok(point.fromBufferAttribute(p,i).distanceTo(new T.Vector3(...walk[i]).multiplyScalar(.3048)) < 1e-6);
    tour.dispose();
  }
});
