import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { arches, eliot, eliotBridge, eliotUnderpass, pawMarks, pawSurface, tunnels } from "./eliot-bridge.mjs";

// Flat banks at 6 ft with level water below the middle of the bridge.
const wet = [arches[0].a, arches.at(-1).b];
const bank = () => ({
  enabled: true,
  raised: true,
  elevationAt(x, y) {
    const [s] = eliot.station(x, y);
    return s > wet[0] && s < wet[1] ? 1 : 6;
  },
  slopeAt: (x, y, target = [0, 0]) => ((target[0] = target[1] = 0), target),
});
const middle = (arches[1].a + arches[1].b) / 2;

test("stations and offsets round trip", () => {
  for (const [s, o] of [[0, 0], [middle, 9], [eliot.to, -12]]) {
    const [a, b] = eliot.station(...eliot.place(s, o));
    assert(Math.abs(a - s) < 1e-4 && Math.abs(b - o) < 1e-4);
  }
});

test("people cross on the deck while the water below stays level", () => {
  const top = eliot.over(bank()),
    at = eliot.place(middle, 0);
  assert(Math.abs(top.elevationAt(...at) - eliot.deckLevel(middle)) < 1e-4);
  assert.equal(top.land.elevationAt(...at), 1);
  const [, left] = eliot.edges(middle);
  assert.equal(top.elevationAt(...eliot.place(middle, left + 30)), 1);
  assert(top.covers(...at) && !top.covers(...eliot.place(middle, left + 60)));
});

test("the plain Geometry view and flat ground are unchanged", () => {
  for (const off of ["enabled", "raised"]) {
    const ground = bank(),
      top = eliot.over(ground);
    top[off] = false;
    assert.equal(ground[off], false);
    assert.equal(top.elevationAt(...eliot.place(middle, 0)), 1);
  }
});

test("the deck clears every arch, and has no sudden step", () => {
  for (const { a, b, crown } of arches) assert(eliot.deckLevel((a + b) / 2) > crown + 1);
  for (let i = 1; i < arches.length; i++) assert(arches[i].a > arches[i - 1].b);
  for (let s = eliot.from; s < eliot.to; s += 5)
    assert(Math.abs(eliot.deckLevel(s + 5) - eliot.deckLevel(s)) < 0.6, "step at " + s);
});

test("the river path passes under each approach", () => {
  for (const { a, b } of tunnels) {
    const m = (a + b) / 2;
    const line = [-20, 0, 20].flatMap((o) => eliot.place(m, o).map((v) => v * 10));
    assert(eliotUnderpass(line));
  }
  assert(!eliotUnderpass([200, 230].flatMap((s) => eliot.place(s, 0).map((v) => v * 10))));
});

test("the painted paw has a pad and four toes", () => {
  assert(pawMarks.length >= 5);
});

test("the drawing builds with finite positions", (t) => {
  // Lettering needs a canvas, which Node does not have.
  const context = new Proxy({}, { get: (_, key) => (key === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }) };
  t.after(() => delete globalThis.document);
  const group = eliotBridge(new T.Scene(), eliot.over(bank()));
  let points = 0;
  group.traverse((mesh) => {
    if (!mesh.geometry) return;
    const { array } = mesh.geometry.attributes.position;
    points += array.length / 3;
    assert(array.every(Number.isFinite), mesh.name);
  });
  assert(points > 1000);
});

test("the photographic BEAR stencil stays on the upstream granite with its original fallback", () => {
  const sketch = new T.Texture(), photo = new T.Texture();
  const original = pawSurface(eliot.deckLevel, sketch, null);
  const mark = pawSurface(eliot.deckLevel, sketch, photo);
  assert.equal(mark.geometry.index.count, original.geometry.index.count);
  assert.equal(mark.material.map, sketch);
  assert.equal(original.geometry.parameters.width, .95);
  const center = mark.localToWorld(new T.Vector3(0, .1, 0));
  assert.ok(Math.abs(center.x - original.position.x) < .001);
  assert.ok(Math.abs(center.z - original.position.z) < .001);
  const { position } = mark.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const v = mark.localToWorld(new T.Vector3().fromBufferAttribute(position, i));
    const h = v.y - eliot.deckLevel(v.x);
    assert.ok(h > 3.5 && h < 3.51);
    assert.ok(Math.abs(v.z - 23.8) < .95);
  }
  const shader = { ...T.ShaderLib.lambert, uniforms: {} };
  mark.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.bearPhoto.value, photo);
  assert.match(mark.userData.credit, /mterwiesch/);
  assert.match(shader.fragmentShader, /textureSize\(bearPhoto/);
});
