import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { crossingAt, waterMask, waterRecovery, wheelStep } from "./water-recovery.mjs";
import { createSurfaces } from "./commute-path.mjs";
import { createNavigator } from "./navigation.mjs";
import { riverCrossings } from "./walk-surface.mjs";
import { place as bu } from "./bu-bridge.mjs";
import { place as harvard } from "./harvard-deck.mjs";
import { gangway, toWorld } from "./riverside-landing.mjs";
import { bikePath } from "./memorial-paths.mjs";

const read = name => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name, import.meta.url))));
const { water } = read("sites.dat"), streets = read("streets.json.gz");
const nav = createNavigator(streets.paths);
const shore = waterRecovery({ water, surfaces: createSurfaces(streets),
  supported: (x, y) => !!nav.nearest(x, y, { maxDist: 4 }), blocked: () => false });

test("a wheel step cannot skip a brook, a teleport can, and recovery avoids walls", () => {
  const water = [[[0, -2000, 35, -2000, 35, 2000, 0, 2000]]];
  const brook = waterRecovery({ water, surfaces: createSurfaces({}), blocked: x => x < 0 });
  const from = { x: -10, y: -70 }, to = { x: 13, y: -70 };
  const hit = brook.entry(from, to);
  assert.ok(hit && hit.x >= 0 && hit.x <= 3.5);
  assert.equal(brook.entry(from, { x: 5000, y: -70 }), null);
  const [x, y] = brook.ashore(hit, from);
  assert.ok(x > 5.5 && !brook.open(x, y));
  assert.ok(Math.hypot(x - hit.x, y - hit.y) < 12);
});

test("islands stay dry even when covered by the surrounding polygon bounds", () => {
  const mask = waterMask([[[-100, -100, 100, -100, 100, 100, -100, 100], [-30, -30, 30, -30, 30, 30, -30, 30]]]);
  assert.ok(mask(6, -2));
  assert.ok(!mask(0, 0) && !mask(5, 11));
});

test("a start in Fresh Pond or the Charles returns a dry bank, including far from any prior step", () => {
  const wet = waterMask(water);
  for (const [x, y] of [[-10220, 2200], [3000, -9300], [10000, -6500]]) {
    const hit = shore.entry(null, { x, y }, true);
    assert.deepEqual(hit, { x, y });
    const [a, b] = shore.ashore(hit);
    assert.ok(!wet(a, b) && !shore.entry(null, { x: a, y: b }, true));
    assert.ok(Math.hypot(x - a, y - b) < 800);
  }
  assert.ok(!shore.open(2400, -4600));
});

test("bridge sidewalks, traffic lanes and the Riverside approach are dry but the water beside them is open", () => {
  for (const [span] of riverCrossings) {
    const s = (span.from + span.to) / 2, [a, b] = span.edges(s);
    for (const o of [a + 1, 0, b - 1]) assert.ok(crossingAt(...span.place(s, o)), span.name);
  }
  for (const [place, length, width] of [[bu, 600, 30], [harvard, 1842, 39]]) {
    for (let s = 0; s < length; s += 5)
      for (const o of [-width, 0, width]) assert.ok(!shore.open(...place(s, o)));
    assert.ok(shore.open(...place(length / 2, width + 80)));
  }
  for (let d = -6; d < 31; d += .15) assert.ok(!shore.open(...toWorld(gangway.x, d), true));
  assert.ok(shore.open(...toWorld(gangway.x, 26), false));
  assert.ok(shore.open(...toWorld(gangway.x, 46), true));
});

test("a drone can touch open water below high spans while lower decks and docks stay dry", () => {
  for (const [x, y] of [harvard(900, 0), bu(300, 0), ...riverCrossings.map(([span]) => span.place((span.from + span.to) / 2, 0))]) {
    assert.equal(shore.flightWater(x, y, true, false), false);
    assert.equal(shore.flightWater(x, y, true, true), true);
  }
  assert.equal(shore.flightWater(...toWorld(gangway.x, 26), true, false), false);
  for (const [x, y] of [[-10220, 2200], [3000, -9300]]) assert.equal(shore.flightWater(x, y, true, false), true);
  assert.equal(shore.flightWater(2400, -4600, true, true), false);
});

test("the full Memorial bike path and public street network remain traversable", () => {
  for (const [x, y] of bikePath) assert.ok(!shore.open(x, y, true));
  for (const [name, path] of streets.paths) {
    for (let i = 2; i < path.length; i += 2) {
      const x = path[i - 2] / 10, y = path[i - 1] / 10;
      const u = path[i] / 10 - x, v = path[i + 1] / 10 - y;
      const count = Math.max(1, Math.ceil(Math.hypot(u, v) / 4));
      for (let k = 0; k <= count; k++) assert.ok(!shore.open(x + k * u / count, y + k * v / count, true), name);
    }
  }
});

test("two wheel movements in one frame stop at a narrow brook", () => {
  const water = [[[0, -2000, 35, -2000, 35, 2000, 0, 2000]]];
  const recovery = waterRecovery({ water, surfaces: createSurfaces({}), blocked: () => false });
  const at = {x:-10,y:-70};
  let hit;
  for (let i=0; i<2 && !hit; i++) {
    wheelStep(at, 24, feet => { at.x += feet; }, from => {
      hit = recovery.entry(from,at);
      if (hit) at.x = hit.x;
    });
  }
  const {x} = at;
  assert.equal(x,0);
  assert.deepEqual(hit,{x:0,y:-70});
  assert.equal(recovery.entry(null,{x:38,y:-70}),null);
});
