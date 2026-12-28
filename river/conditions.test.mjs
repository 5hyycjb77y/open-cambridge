import test from "node:test";
import assert from "node:assert/strict";
import { current, describe, downwind, GAUGE, gauge, live, lookConditions, openWater, parseGauge, roughness, surfaceField, typical, waveHeight, grid } from "./conditions.mjs";

const reading = (value, at) => ({ value: { timeSeries: [{ values: [{ value: [{ value, dateTime: new Date(at).toISOString() }] }] }] } });

test("typical conditions are sensible in every month and hour", () => {
  for (let m = 1; m <= 12; m++) for (let h = 0; h < 24; h += 0.5) {
    const c = typical(m, h);
    assert.ok(c.flow > 20 && c.flow < 2000 && c.wind > 1 && c.wind < 9 && c.from > -360 && c.from < 720, JSON.stringify(c));
  }
  assert.ok(typical(4, 12).flow > typical(8, 12).flow); // Spring runs high.
  assert.ok(typical(7, 14).wind > typical(7, 3).wind); // Afternoons are windier.
});

test("the current runs downstream, faster with more water, and never on land", () => {
  const slow = current(-1294, -4941, 100), fast = current(-1294, -4941, 800);
  assert.ok(fast[1] < 0 && Math.abs(fast[1] / slow[1] - 8) < 0.01);
  assert.ok(Math.hypot(...fast) > 0.05 && Math.hypot(...fast) < 2);
  assert.deepEqual(current(0, 0, 800), [0, 0]);
});

test("waves grow with wind and open water, and the wind blows away from its bearing", () => {
  assert.ok(waveHeight(8, 3000) > waveHeight(8, 300) && waveHeight(8, 3000) > waveHeight(3, 3000) && waveHeight(8, 3000) < 1.5);
  assert.equal(waveHeight(0, 3000), 0);
  assert.ok(roughness(10) > roughness(2));
  assert.ok(downwind(270)[0] > 0.99 && downwind(0)[1] < -0.99);
  const open = openWater(270), field = surfaceField(270);
  assert.equal(open.length, grid.width * grid.height);
  assert.equal(field.length, open.length * 4);
  assert.ok(Math.max(...open) > 3000 && Math.min(...open) === 0);
});

test("the gauge accepts only a recent, real reading and fails quietly", async () => {
  const now = Date.now();
  assert.equal(parseGauge(reading("412", now - 900000), now).flow, 412);
  for (const bad of [reading("-999999", now), reading("412", now - 8 * 3600000), {}, null]) assert.equal(parseGauge(bad, now), null);
  assert.equal(await gauge(async () => { throw new Error("offline"); }), null);
  assert.equal(await gauge(async () => ({ ok: false })), null);
  let asked;
  await gauge(async (u) => ((asked = u), { ok: true, json: async () => reading("5", now) }));
  assert.equal(asked, GAUGE);
});

test("live conditions use Cambridge time and describe themselves", () => {
  const c = live(new Date("2026-07-04T18:30:00Z"));
  assert.ok(Math.abs(c.hour - 14.5) < 0.01);
  assert.match(describe(c), /wind .* river flow \d+/);
  assert.equal(live(new Date(), null, { flow: 321, at: Date.now() }).flow, 321);
  assert.equal(lookConditions("golden").hour, 17);
});
