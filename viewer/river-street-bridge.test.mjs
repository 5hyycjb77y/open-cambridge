import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { arches, riverStreet, riverStreetBridge } from "./river-street-bridge.mjs";

// Flat banks at 6 ft with level water below the middle of the bridge.
const wet = [arches[0].a, arches.at(-1).b];
const bank = () => ({
  enabled: true,
  raised: true,
  elevationAt(x, y) {
    const [s] = riverStreet.station(x, y);
    return s > wet[0] && s < wet[1] ? 1 : 6;
  },
  slopeAt: (x, y, target = [0, 0]) => ((target[0] = target[1] = 0), target),
});
const middle = (arches[1].a + arches[1].b) / 2;

test("stations and offsets round trip", () => {
  for (const [s, o] of [[0, 0], [middle, 9], [riverStreet.to, -12]]) {
    const [a, b] = riverStreet.station(...riverStreet.place(s, o));
    assert(Math.abs(a - s) < 1e-4 && Math.abs(b - o) < 1e-4);
  }
});

test("people cross on the deck while the water below stays level", () => {
  const top = riverStreet.over(bank()),
    at = riverStreet.place(middle, 0);
  assert(Math.abs(top.elevationAt(...at) - riverStreet.deckLevel(middle)) < 1e-4);
  assert.equal(top.land.elevationAt(...at), 1);
  const [, left] = riverStreet.edges(middle);
  assert.equal(top.elevationAt(...riverStreet.place(middle, left + 30)), 1);
  assert(top.covers(...at) && !top.covers(...riverStreet.place(middle, left + 60)));
});

test("the plain Geometry view and flat ground are unchanged", () => {
  for (const off of ["enabled", "raised"]) {
    const ground = bank(),
      top = riverStreet.over(ground);
    top[off] = false;
    assert.equal(ground[off], false);
    assert.equal(top.elevationAt(...riverStreet.place(middle, 0)), 1);
  }
});

test("the deck clears every arch, and has no sudden step", () => {
  for (const { a, b, crown } of arches) assert(riverStreet.deckLevel((a + b) / 2) > crown + 1);
  for (let i = 1; i < arches.length; i++) assert(arches[i].a > arches[i - 1].b);
  for (let s = riverStreet.from; s < riverStreet.to; s += 5)
    assert(Math.abs(riverStreet.deckLevel(s + 5) - riverStreet.deckLevel(s)) < 0.6, "step at " + s);
});

test("the drawing builds with finite positions", (t) => {
  // Lettering needs a canvas, which Node does not have.
  const context = new Proxy({}, { get: (_, key) => (key === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }) };
  t.after(() => delete globalThis.document);
  const group = riverStreetBridge(new T.Scene(), riverStreet.over(bank()));
  let points = 0;
  group.traverse((mesh) => {
    if (!mesh.geometry) return;
    const { array } = mesh.geometry.attributes.position;
    points += array.length / 3;
    assert(array.every(Number.isFinite), mesh.name);
  });
  assert(points > 1000);
});
