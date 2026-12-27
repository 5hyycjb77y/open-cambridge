import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { readCity } from "./context.js";
import { createTerrain } from "./terrain.js";
import { BOSTON, deckLevel, piers, place, raisedAt, riverWall, shore, splitFloor, station, underside } from "./harvard-deck.mjs";

const read = (f) => readFileSync(new URL("../" + f.split("?")[0], import.meta.url));
const real = globalThis.fetch;
globalThis.fetch = async (f) => new Response(read(f));
const { water } = await readCity();
globalThis.fetch = real;
const data = JSON.parse(read("data/terrain.json"));
const city = createTerrain(data, water);
const level = (t, d) => city.elevationAt(...place(t, d));

test("Massachusetts Avenue climbs from Memorial Drive onto the 2021 measured deck", () => {
  const heights = [];
  for (let t = -200; t <= 60; t += 5)
    for (const d of [-30, -10, 0, 10, 30]) heights.push(level(t, d));
  // The old level-approach assumption misses the measured rise. Test each
  // side of the road, the measured levels and the grade change separately.
  const rise = Math.max(...heights) - Math.min(...heights);
  assert(rise > 5 && rise < 6.5);
  for (const d of [-30, 0, 30]) {
    assert(Math.abs(level(-100,d) - 13.1) < 0.25);
    assert(Math.abs(level(0,d) - 15.0) < 0.2);
    assert(Math.abs(level(50,d) - 15.8) < 0.15);
  }
  for (let t = -200; t < 60; t += 5) assert(Math.abs(level(t + 5, 0) - level(t, 0)) < 0.15, "bump at " + t);
});

test("the crossing has no steps as far as the Back Bay", () => {
  for (const d of [-30, 2, 30]) for (let t = -190; t < 2400; t += 5)
    assert(Math.abs(level(t + 5, d) - level(t, d)) < 0.4, "step at " + t + ", offset " + d);
});

test("the river stays level under the deck and beyond the wall", () => {
  for (const t of [60, 500, 1500]) {
    assert(Math.abs(city.waterAt(...place(t, 0))) < 0.01);
    assert(Math.abs(level(t, 120)) < 0.01);
    assert(level(t, 0) > 10);
  }
  for (const d of [-400, -120, 120, 400]) {
    assert(level(shore(d) - 4, d) > 5, "bank at " + d);
    assert(Math.abs(level(shore(d) + 6, d)) < 0.01, "water at " + d);
  }
});

test("ground away from the bridge keeps its measured height", () => {
  const plain = createTerrain(data, water);
  // The western sample lies on Memorial Drive. Compare the avenue alone
  // against the measured surface, then the combined view against the basin.
  plain.setRoutes(true, false);
  const basin = createTerrain(data, water);
  basin.setRoutes(false, true);
  for (const [t, d] of [[-400, 0], [-150, 900], [-150, -900], [2600, 0]]) {
    const [x, y] = place(t, d);
    assert(!raisedAt(x, y));
    assert.equal(plain.elevationAt(x, y), plain.waterAt(x, y));
    assert.equal(city.elevationAt(x, y), basin.elevationAt(x, y));
  }
});

test("floor pieces cover the whole window once", () => {
  const area = (p) => Math.abs(p.reduce((s, [x, y], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return s + x * v - u * y;
  }, 0)) / 2;
  for (const t of [-300, 0, 1000, 2000]) {
    const [x, y] = place(t, 5), parts = splitFloor(x, y, 925);
    assert(Math.abs(parts.reduce((s, p) => s + area(p.poly), 0) - 1850 ** 2) < 1);
  }
});

test("piers alternate their gaps and stand in the river below the deck", () => {
  const gaps = piers.slice(1).map((t, i) => t - piers[i]);
  assert.deepEqual([...new Set(gaps)].sort((a, b) => a - b), [76, 105]);
  gaps.slice(1).forEach((g, i) => assert.notEqual(g, gaps[i]));
  assert(piers[0] > shore(0) && piers.at(-1) < BOSTON);
  const group = new T.Group();
  underside(group, { mid: () => 0, grade: () => 0.089, eye: 0, mobile: false });
  const mesh = group.children[0], a = mesh.geometry.attributes.position;
  assert(mesh.geometry.index.count / 3 < 40000);
  for (let i = 0; i < a.count; i++) {
    assert(Number.isFinite(a.getX(i)));
    if (Math.abs(a.getZ(i)) < 35 && a.getX(i) < BOSTON) assert(a.getY(i) < 0, "above the road");
  }
});

test("the river wall reaches from the water to the path", () => {
  const group = new T.Group();
  riverWall(group, ...place(0, -100), city);
  const a = group.children[0].geometry.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const [t, d] = station(a.getX(i), -a.getZ(i));
    assert(a.getY(i) < level(shore(d) - 1.5, d) + 0.5 && a.getY(i) >= -5);
    assert(Math.abs(t - shore(d)) < 3);
  }
  assert(deckLevel(0) > 10);
});

test("turning off the illustrated avenue removes the deck from ground queries", () => {
  const p = place(500, 0);
  city.setRoutes(false, true);
  assert.equal(city.elevationAt(...p), city.waterAt(...p));
  city.setRoutes(true, true);
  assert.ok(city.elevationAt(...p) > 10);
});
