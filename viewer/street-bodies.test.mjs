import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { streetBodies } from "./street-bodies.mjs";
import { finishNow } from "./slices.mjs";

const ground = { enabled: true, elevationAt: (x, y) => 35 + x * .03 + y * .02 };

function block() {
  const close = new T.BoxGeometry(3, 6, 4), far = new T.PlaneGeometry(3, 6);
  for (const shape of [close, far]) {
    const rgb = new Float32Array(3 * shape.attributes.position.count);
    rgb.fill(shape === close ? .32 : .8);
    shape.setAttribute("color", new T.BufferAttribute(rgb, 3));
  }
  const parts = [{ body: close, limit: 50 ** 2 }, { body: far, limit: Infinity }];
  const actors = [0, 47, 68, 110, 200].map((east, i) =>
    ({ east, north: 15, height: 1 + i, heading: .4 * i, car: i % 2, parts }));
  const { geometry, focus } = finishNow(streetBodies(actors, -100, 15));
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + ground.elevationAt(p.getX(i), -p.getZ(i)));
  geometry.computeBoundingSphere();
  return { geometry, focus, actors, close, far };
}

test("A moving camera can exchange a shape before the last edit reaches the GPU", () => {
  const { geometry, focus, actors, close, far } = block();
  const attributes = [geometry.index, ...Object.values(geometry.attributes)];
  const uploaded = attributes.map(a => a.array.slice());
  const point = new T.Vector3();
  for (const path of [[0, 110, 0], [50], [68, 75], [200, 50, -100]]) {
    for (const x of path) focus(x, 15, ground);
    // Simulate exactly the ranges a single upload will see after these moves.
    for (const [i, a] of attributes.entries()) {
      for (const { start, count } of a.updateRanges) {
        assert.ok(start >= 0 && count > 0 && start + count <= a.array.length);
        uploaded[i].set(a.array.subarray(start, start + count), start);
      }
      a.clearUpdateRanges();
    }
    const [index, position, normal, color, car] = uploaded;
    let k = 0;
    for (const actor of actors) {
      const body = Math.abs(actor.east - path.at(-1)) < 50 ? close : far;
      for (const local of body.index.array) {
        const i = index[k++];
        assert.equal(i, actor.offset + local);
        assert.equal(car[i], actor.car);
        assert.equal(color[3*i], body.attributes.color.getX(local));
        point.fromArray(position, 3*i);
        assert.ok(geometry.boundingSphere.distanceToPoint(point) <= 1e-8, String(geometry.boundingSphere.distanceToPoint(point)));
        assert.ok(Math.abs(point.y - actor.height - ground.elevationAt(point.x, -point.z)
          - body.attributes.position.getY(local)) < .00001);
        assert.ok(Math.abs(point.fromArray(normal, 3*i).length() - 1) < .00001);
      }
    }
    assert.equal(geometry.drawRange.count, k);
    const versions = attributes.map(a => a.version);
    focus(path.at(-1) + .01, 15, ground);
    assert.deepEqual(attributes.map(a => a.version), versions);
  }
  geometry.dispose();
  close.dispose();
  far.dispose();
});

test("two close-ups exchanging the same space keep the following object's triangles", () => {
  const near = new T.BoxGeometry(3, 3, 4), far = new T.PlaneGeometry(3, 4);
  for (const body of [near, far]) {
    const color = new Float32Array(3 * body.attributes.position.count).fill(.55);
    body.setAttribute("color", new T.BufferAttribute(color, 3));
  }
  const actors = [10, -10, 50].map((east, i) => ({
    east, north: 0, heading: 0, height: 0, car: true,
    parts: [
      ...i === 2 ? [] : [{ body: near, limit: 10 ** 2 }],
      { body: far, limit: Infinity },
    ],
  }));
  const { geometry, focus } = finishNow(streetBodies(actors, -.5, 0));
  const length = near.index.count + 2 * far.index.count;
  assert.equal(geometry.drawRange.count, length);
  const tail = () => geometry.index.array.slice(length - far.index.count, length);
  const fixed = tail();
  for (const x of [.5, -.5, 0, -.5, .5]) {
    focus(x, 0);
    const n = x === 0 ? 3 * far.index.count : length;
    assert.equal(geometry.drawRange.count, n);
    assert.deepEqual(geometry.index.array.slice(n - far.index.count, n), fixed);
    const bodies = [x > 0 ? near : far, x < 0 ? near : far, far];
    let k = 0;
    for (const [i, actor] of actors.entries()) for (const v of bodies[i].index.array) {
      assert.equal(geometry.index.array[k++], actor.offset + v);
    }
  }
  geometry.dispose();
  near.dispose();
  far.dispose();
});
