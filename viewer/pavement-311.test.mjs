import test from "node:test";
import assert from "node:assert/strict";
import { pavementWear } from "./pavement-311.mjs";
import marks from "./pavement-311.json" with { type: "json" };

test("311 snapshot has only projected marks and public ticket IDs", () => {
  assert.deepEqual([0,1,2,3].map(k => marks.filter(m => m[2] === k).length), [15,38,1020,299]);
  assert.equal(new Set(marks.map(m => m[3])).size, marks.length);
  for (const m of marks) assert.ok(m.length === 4 && m.every(Number.isInteger));
});
test("wear follows the street and sidewalk heights and stays bounded", () => {
  const source = Array.from({length:150}, (_, i) => [i, 0, i % 4, 1000+i]);
  assert.equal(pavementWear(1500, 0, false, source), undefined);
  for (const mobile of [false, true]) {
    const g = pavementWear(0, 0, mobile, source);
    const { position, uv, normal } = g.attributes;
    assert.equal(position.count, (mobile ? 36 : 90)*6);
    for (let i=0; i<position.count; i++) {
      assert.ok(normal.getY(i) > .99);
      assert.ok(Math.abs(position.getY(i) - (Math.floor(i/6)%2 ? .399 : .009)) < .00001);
      assert.equal(Math.floor(uv.getY(i)*4), 3-Math.floor(i/6)%4);
      assert.ok(uv.getX(i)>0 && uv.getX(i)<1);
    }
  }
});

test("a late texture redraws stationary marks without a camera change", async t => {
  const T = await import("three");
  let loaded;
  t.mock.method(T.TextureLoader.prototype, "load", (url, done) => {
    loaded = done;
    return new T.Texture();
  });
  // Each page owns one shared material in either graphics setting.
  for (const mode of ["standard", "high"]) {
    const { serviceFinish } = await import("./pavement-311.mjs?" + mode);
    const group = new T.Group(), [x,y] = marks[0];
    let frames = 0;
    serviceFinish(group, x/10, y/10, false, () => {
      assert.equal(group.children[0].material.opacity, 1);
      frames++;
    });
    assert.equal(group.children[0].material.opacity, 0);
    assert.equal(frames, 0);
    loaded();
    assert.equal(frames, 1);
  }
});
