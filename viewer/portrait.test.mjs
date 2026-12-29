import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { portrait, pupil, tourHead } from "./portrait.mjs";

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

function face(seed, detailed, reflected) {
  const xyz = [], indices = [];
  portrait(seed, (x, y, z) => xyz.push(x, y, reflected ? -z : z),
    (a, b, c) => indices.push(a, b, c), reflected, detailed);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}

for (const [name, detailed, triangles] of [["compact", false, 162], ["full", true, 789]]) {
  test(name + " head keeps bounds, indices, winding, normals and both socket depths", () => {
    // The bridge mirrors Z. Check both sides of the transform with front-face
    // rays so an inside-out triangle can't pass by shading its back instead.
    const material = new T.MeshBasicMaterial({ side: T.FrontSide });
    for (const seed of [0, 1, -1, 15, 113, 201, 313]) {
      const local = face(seed, detailed, false), walk = face(seed, detailed, true);
      const { position, normal } = local.attributes;
      const a = local.index.array, b = walk.index.array;
      assert.equal(a.length, triangles * 3);
      assert.ok(a.every(i => i < position.count));
      for (let i = 0; i < a.length; i += 3) {
        assert.equal(b[i], a[i]);
        assert.equal(b[i + 1], a[i + 2]);
        assert.equal(b[i + 2], a[i + 1]);
      }
      const { min, max } = local.boundingBox;
      assert.ok(min.x > -.33 && min.x < -.26 && max.x > .26 && max.x < .33);
      assert.ok(min.y > -.37 && min.y < -.33 && max.y > .37 && max.y < .41);
      assert.ok(min.z > -.36 && min.z < -.28 && max.z > .39 && max.z < .42);
      for (let i = 0; i < position.count; i++) {
        const n = new T.Vector3().fromBufferAttribute(normal, i);
        assert.ok(Math.abs(n.length() - 1) < 1e-6);
        n.z *= -1;
        assert.ok(n.distanceTo(new T.Vector3().fromBufferAttribute(walk.attributes.normal, i)) < 1e-6);
      }
      for (const [geometry, sign] of [[local, 1], [walk, -1]]) {
        const mesh = new T.Mesh(geometry, material);
        const depths = [-1, 1].map(side => {
          const start = new T.Vector3(side * pupil.x, pupil.y, sign);
          const ray = new T.Raycaster(start, new T.Vector3(0, 0, -sign));
          const hit = ray.intersectObject(mesh)[0];
          assert.ok(hit && sign * hit.normal.z > .5);
          const z = sign * hit.point.z;
          assert.ok(z > pupil.back && z < pupil.front && Math.abs(z - .299) < .002,
            "seed " + seed + " eye " + side + " surface at " + z);
          return z;
        });
        assert.ok(Math.abs(depths[0] - depths[1]) < .002);
        geometry.dispose();
      }
    }
    material.dispose();
  });
}
