import test from "node:test";
import assert from "node:assert/strict";
import { Color } from "three";
import { bodyGeometry, PAINT_MARK, createActor, disposeActor } from "./vehicles.js";

test("Close cars retain paint, glazing, independent wheel hubs and lamp tags", () => {
  for (const type of ["sedan", "fastback", "suv"]) {
    const g = bodyGeometry(type, true);
    const { position, color, normal, hub } = g.attributes;
    const tints = new Set(), wheels = new Set(), c = new Color();
    assert.ok(g.index.count / 3 < 6500);
    assert.ok(g.index.array.every(i => i < position.count));
    assert.ok(normal.array.every(Number.isFinite));
    for (let i = 0; i < position.count; i++) {
      tints.add(c.fromBufferAttribute(color, i).getHex());
      const y = hub.getX(i), z = hub.getY(i);
      if (!y) continue;
      wheels.add(Math.sign(position.getX(i)) + "/" + z);
      assert.ok(Math.hypot(position.getY(i)-y,position.getZ(i)-z) < y+.001);
    }
    assert.equal(wheels.size, 4);
    for (const tag of [PAINT_MARK, 0x324854, 0xffefca, 0xb53428]) assert.ok(tints.has(tag));
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y > -.001 && g.boundingBox.min.y < .001);
    assert.ok(g.boundingBox.max.z < 7.76 && g.boundingBox.min.z > -7.76);
    g.dispose();
  }
});

test("Cars keep one draw per actor, shared finish and a lighter distance level", () => {
  const near = createActor("car", 42), far = createActor("car", 42, false);
  assert.equal(near.children.length, 1);
  assert.equal(near.children[0].material, far.children[0].material);
  assert.ok(far.children[0].geometry.index.count < near.children[0].geometry.index.count / 2);
  disposeActor(near);
  disposeActor(far);
});
