import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createNavigator } from "./navigation.mjs";
import { HALF, ROADWAY, TRACK, abutments, arches, belowLongfellow, besideTracks, clearing, longfellow, longfellowBridge, piers, seatTrack } from "./longfellow-bridge.mjs";

// Level banks beside the Cambridge abutment, then level water.
const bank = () => ({
  enabled: true,
  raised: true,
  elevationAt: (x, y) => (longfellow.station(x, y)[0] > 190 ? 0 : 6),
  slopeAt: (x, y, target = [0, 0]) => ((target[0] = target[1] = 0), target),
});
const poly = (...points) => [points.flatMap(([s, o]) => longfellow.place(s, o).map((v) => v * 10))];
const span = (shape) => {
  const s = [];
  for (const ring of shape) for (let i = 0; i < ring.length; i += 2) s.push(longfellow.station(ring[i] / 10, ring[i + 1] / 10)[0]);
  return [Math.min(...s), Math.max(...s)].map((v) => Math.round(v * 100) / 100);
};

test("people cross on the deck while the river stays level", () => {
  const top = longfellow.over(bank()),
    at = longfellow.place(975, -47);
  assert(Math.abs(top.elevationAt(...at) - longfellow.deckLevel(975)) < 1e-4);
  assert.equal(top.land.elevationAt(...at), 0);
  assert.equal(top.elevationAt(...longfellow.place(975, 120)), 0);
  assert(top.covers(...at) && !top.covers(...longfellow.place(975, 120)));
});

test("Memorial Drive passes below with room for a car", () => {
  const top = longfellow.over(bank());
  for (const s of [16, 135]) for (const o of [-40, 0, 40]) {
    const road = top.land.elevationAt(...longfellow.place(s, o));
    assert(road < 2.6, "road at " + s);
    assert(longfellow.deckLevel(s) - road > 14);
  }
  // Away from the bridge the road climbs back to the measured bank.
  assert.equal(top.land.elevationAt(...longfellow.place(135, 250)), 6);
});

test("the plain Geometry view and flat ground are unchanged", () => {
  for (const off of ["enabled", "raised"]) {
    const ground = bank(),
      top = longfellow.over(ground);
    top[off] = false;
    assert.equal(ground[off], false);
    assert.equal(top.elevationAt(...longfellow.place(975, 0)), 0);
    assert.equal(top.covers(...longfellow.place(148, -157)), false);
  }
});

test("mapped surfaces split between the deck and the road below", () => {
  // The deck's own strips stay up. So does pavement elsewhere in the city.
  assert.equal(belowLongfellow(poly([-57, -43], [422, -43], [422, -14], [-57, -14])), null);
  assert.equal(belowLongfellow(poly([-300, -43], [-60, -43], [-60, -14])), null);
  assert.equal(belowLongfellow([[-20000, -20000, -19900, -20000, -19900, -19900]]), null);
  const lower = poly([121, -88], [121, 79], [149, 79], [149, -88]);
  assert.deepEqual(belowLongfellow(lower), { up: [], down: [lower] });
  // Main Street joins the lower road. Its two parts meet at the first span.
  const { up, down } = belowLongfellow(poly([-300, -40], [30, -40], [30, 40], [-300, 40]));
  assert.deepEqual([span(up[0])[0], span(down[0])[1]], [-300, 30]);
  assert(Math.abs(span(up[0])[1] + 57.5) < 0.1 && Math.abs(span(down[0])[0] + 57.5) < 0.1);
  // Lane lines run along the deck. Marks across it belong to the road below.
  const lane = poly([125, -30], [140, -30], [140, -29.6], [125, -29.6]);
  const across = poly([135, -30], [135.4, -30], [135.4, -15], [135, -15]);
  assert.equal(belowLongfellow(lane, "paint"), null);
  assert.equal(belowLongfellow(across, "paint").down.length, 1);
});

test("eleven arches fit between the piers and clear the deck", () => {
  assert.equal(arches.length, 11);
  assert.equal(piers.length, 10);
  for (const { a, b, foot, crown } of arches) {
    assert(b - a > 90 && b - a < 190);
    assert(foot < crown && longfellow.deckLevel((a + b) / 2) - crown > 3);
  }
  assert(arches[0].a >= abutments[0][1] && arches.at(-1).b <= abutments[1][0]);
});

test("each train keeps right on its own track and rides the deck", () => {
  const line = [-400, -190, 300, 900, 1500, 2100].map((s) => longfellow.place(s, 14));
  const out = seatTrack(line),
    back = seatTrack(line.toReversed());
  assert.deepEqual(out.onDeck, [false, true, true, true, true, false]);
  for (const i of [1, 2, 3, 4]) {
    assert(Math.abs(longfellow.station(...out.line[i])[1] + TRACK) < 1e-6);
    assert(Math.abs(longfellow.station(...back.line[i])[1] - TRACK) < 1e-6);
  }
  assert.equal(out.line[0], line[0]);
});

test("guided walks keep off the tracks and off the road below", () => {
  const line = (...points) => points.flatMap(([s, o]) => longfellow.place(s, o).map((v) => Math.round(v * 10)));
  const paths = [
    ["Longfellow Bridge", line([1234, 3], [138, 1]), 2, 1, 2],
    ["Longfellow Bridge", line([138, 1], [18, 1]), 2, 2, 3],
    ["Main St", line([18, 1], [-158, 2]), 1, 3, 4],
    ["Memorial Dr", line([138, 1], [138, -86]), 1, 2, 5],
    ["Main St", line([-298, 1], [-577, 1]), 1, 6, 7],
  ];
  const nav = createNavigator(besideTracks(paths));
  const start = nav.nearest(...longfellow.place(900, 0), { dx: -1, dy: 0 });
  for (const feet of [0, 500, 850, 960]) {
    const at = nav.sample(nav.advance(start, feet)), [s, o] = longfellow.station(at.x, at.y);
    assert(Math.abs(s - (900 - feet)) < 2 && Math.abs(o - ROADWAY) < 0.2, [s, o].join());
  }
  const [, , , road, main] = besideTracks(paths);
  assert.equal(road, paths[3]);
  assert.equal(main, paths[4]);
});

test("the drawn woods leave the deck clear", () => {
  assert(clearing(...longfellow.place(1800, 0)) && clearing(...longfellow.place(1700, HALF)));
  assert(!clearing(...longfellow.place(1800, 200)) && !clearing(...longfellow.place(900, 0)));
});

test("the drawing builds with finite positions", (t) => {
  // Lettering needs a canvas, which Node does not have.
  const context = new Proxy({}, { get: () => () => {}, set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }) };
  t.after(() => delete globalThis.document);
  const group = longfellowBridge(new T.Scene(), longfellow.over(bank()));
  let draws = 0;
  group.traverse((mesh) => {
    if (!mesh.geometry) return;
    draws++;
    assert(mesh.geometry.attributes.position.array.every(Number.isFinite), mesh.name);
    if (mesh.isInstancedMesh) assert(mesh.instanceMatrix.array.every(Number.isFinite), mesh.name);
  });
  assert(draws < 14, draws + " draws");
});
