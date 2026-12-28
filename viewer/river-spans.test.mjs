import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createTerrain } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { overBridge, place } from "./bu-bridge.mjs";
import { eliot, tunnels } from "./eliot-bridge.mjs";
import { weeks } from "./weeks-bridge.mjs";
import { western } from "./western-bridge.mjs";
import { riverStreet } from "./river-street-bridge.mjs";
import { anderson } from "./anderson-bridge.mjs";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url));
const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
const ground = createTerrain(JSON.parse(read("data/terrain.json")), water);
const spans = [eliot, weeks, western, riverStreet, anderson];
const bu = overBridge(ground);
const terrain = spans.reduce((layer, span) => span.over(layer), bu);

test("each deck meets real terrain on both approaches without a step", () => {
  terrain.enabled = terrain.raised = true;
  for (const span of spans) {
    for (const [end, sign] of [[span.from, -1], [span.to, 1]]) {
      const [right, left] = span.edges(end);
      for (const offset of [right + 1, -9, 0, 9, left - 1]) {
        const at = (d) => span.place(end + sign * d, offset);
        for (let d = -10; d < 155; d += 5) {
          const h = terrain.elevationAt(...at(d));
          assert.ok(Math.abs(h - terrain.elevationAt(...at(d + 5))) < .6, [span.name, end, offset, d].join());
          if (d > 0) {
            assert.ok(Math.hypot(...terrain.slopeAt(...at(d))) < .12);
            assert.equal(terrain.land.elevationAt(...at(d)), ground.elevationAt(...at(d)));
            assert.equal(terrain.waterAt(...at(d)), ground.waterAt(...at(d)));
            assert.ok(!terrain.covers(...at(d)));
          }
        }
        assert.equal(terrain.elevationAt(...at(155)), ground.elevationAt(...at(155)));
      }
      for (const offset of [right - 25, left + 25]) {
        const xy = span.place(end + sign * 25, offset);
        assert.equal(terrain.elevationAt(...xy), ground.elevationAt(...xy));
      }
    }
    const mid = (span.from + span.to) / 2, xy = span.place(mid, 0);
    assert.ok(Math.abs(terrain.elevationAt(...xy) - span.deckLevel(mid)) < .001);
    assert.equal(terrain.land.elevationAt(...xy), ground.waterAt(...xy));
    assert.ok(terrain.covers(...xy));
  }
  for (const { a, b } of tunnels) {
    const xy = eliot.place((a + b) / 2, 0);
    assert.equal(terrain.land.elevationAt(...xy), ground.elevationAt(...xy));
  }
  assert.equal(terrain.elevationAt(...place(332, 0)), bu.elevationAt(...place(332, 0)));
});

test("roads joining Eliot and Anderson cross the sides of the approaches smoothly", () => {
  terrain.enabled = terrain.raised = true;
  // Stations at Eliot Circle, Gerry's Landing and Memorial Drive.
  for (const [span, s, side] of [[eliot, 579, -1], [eliot, 558, -1], [anderson, -11, 1], [anderson, 10, -1]]) {
    const [right, left] = span.edges(s);
    const at = (d) => span.place(s, (side < 0 ? right : left) + side * d);
    for (let d = 0; d < 25; d += 5) {
      const h = terrain.elevationAt(...at(d));
      assert.ok(Math.abs(h - terrain.elevationAt(...at(d + 5))) < .6, [span.name, s, d].join());
      assert.equal(terrain.land.elevationAt(...at(d)), ground.elevationAt(...at(d)));
    }
  }
});

test("level ground or disabling the waterfront restores the original surface and fences", () => {
  for (const off of ["enabled", "raised"]) {
    terrain.enabled = terrain.raised = true;
    terrain[off] = false;
    assert.equal(bu[off], false);
    for (const span of spans) {
      for (const s of [span.from - 25, (span.from + span.to) / 2, span.to + 25]) {
        const xy = span.place(s, 0);
        assert.equal(terrain.elevationAt(...xy), bu.elevationAt(...xy));
        assert.deepEqual(terrain.slopeAt(...xy), bu.slopeAt(...xy));
        assert.ok(!terrain.covers(...xy));
      }
    }
  }
});

test("skipping distant crossings leaves the full deck, approach, land and fence profiles intact", () => {
  const fast = walkSurface(ground);
  for (const enabled of [false, true]) for (const raised of [true, false]) {
    terrain.enabled = fast.enabled = enabled;
    terrain.raised = fast.raised = raised;
    for (const span of spans) {
      const [l, s, r, n] = span.box;
      const check = (x, y) => {
        assert.equal(fast.elevationAt(x, y), terrain.elevationAt(x, y));
        assert.equal(fast.land.elevationAt(x, y), terrain.land.elevationAt(x, y));
        assert.equal(fast.covers(x, y), terrain.covers(x, y));
        assert.deepEqual(fast.slopeAt(x, y), terrain.slopeAt(x, y));
      };
      for (const x of [l - 1, l, r, r + 1]) for (const y of [s - 1, (s + n) / 2, n + 1]) check(x, y);
      for (let t = span.from - 175; t < span.to + 176; t += 25) {
        const [a, b] = span.edges(t);
        for (const d of [a - 70, a - 14, a, 0, b, b + 14, b + 70]) check(...span.place(t, d));
      }
    }
  }
});
