import assert from "node:assert/strict";
import test from "node:test";
import "../data/traffic/city.js";
import { createProfiles, profileHour, profileSettings } from "./profiles.mjs";
import { playLink } from "./traffic-links.js";
import { compareHour } from "./scenario.mjs";
import { demandEvents, exitLeg, route } from "./playback.mjs";

const profiles = createProfiles(globalThis.OC_TRAFFIC);
const all = Object.values(profiles);
const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);

test("both map routes resolve the correct site, local day, hour and one-hour event ledger", () => {
  assert.equal(all.filter(p => p.sensor).length, 21);
  assert.equal(all.filter(p => p.report).length, 5);
  assert.equal(new Set(all.filter(p => p.sensor).map(p => p.sensor.id)).size, 21);
  let means = 0;
  for (const profile of all) {
    const { item, site, sensor, roads } = profile;
    const crossing = item.id === "j-20943_39979" ? [-2067.3, 3908.9] : item.xy;
    assert.ok(Math.hypot(...site.origin.map((v,i) => v - crossing[i])) < 70, item.name);
    for (let slot = 0; slot < 12; slot++) {
      for (const mode of ["plan", "aerial"]) {
        const params = new URLSearchParams(playLink(item, slot, mode).href.split("#")[1]);
        const settings = profileSettings(params, profiles);
        assert.equal(settings.study, profile);
        assert.equal(settings.slot, slot);
        assert.equal(params.get("view"), mode);
      }
      const { reading, turns, total, held, start } = profileHour(profile, slot);
      const { base } = compareHour(start, turns, {});
      assert.equal(base.intervals.length, 1);
      assert.equal(base.intervalMinutes, 60);
      assert.equal(base.totals.motor + held, total);
      assert.equal(total, item.v[slot]);
      const scheduled = demandEvents(base, 42, site);
      assert.equal(scheduled.length, total - held);
      assert.ok(scheduled[0].time < 900 && scheduled.at(-1).time > 2700 && scheduled.at(-1).time < 3600);
      const ledger = {};
      for (const e of scheduled) {
        assert.equal(e.kind, "car");
        const pair = e.leg + exitLeg(e.leg, e.move);
        ledger[pair] = (ledger[pair] ?? 0) + 1;
      }
      for (const t of turns.filter(t => !t.held))
        assert.equal(ledger[t.from + t.to] ?? 0, t.count);
      if (sensor) {
        const day = ["weekday","sat","sun"][slot >> 2], hour = ["08","13","17","20"][slot % 4];
        assert.equal(sensor.profiles[`${day}-${hour}`], reading);
        assert.equal(reading.nUsed, item.n[slot]);
        assert.ok(Math.abs(sum(turns, "value") - reading.entries) < 0.01);
        assert.deepEqual(Object.fromEntries(turns.map(t => [t.key, t.value])), reading.turns);
        for (const t of turns) assert.ok(Math.abs(t.count - t.value) < 1);
        means += turns.length;
      } else {
        assert.equal(item.basis[slot], "estimate");
        assert.equal(reading, undefined);
        for (const r of roads)
          assert.equal(sum(turns.filter(t => t.from === r.arm), "count"), r.enter[slot]);
        for (const t of turns.filter(t => !t.held)) {
          assert.notEqual(t.from, t.to);
          assert.ok(roads.find(r => r.arm === t.to).leave[slot] > 0);
        }
      }
    }
  }
  assert.equal(means, 2391);
});

test("offset, missing and restricted arms are not silently turned into through lanes", () => {
  const movements = (id) => profileHour(profiles[id], 2).turns;
  const get = (id, key) => movements(id).find(t => t.key === key);
  assert.equal(get("j54859_-42287", "NW>SE").move, 1);
  assert.equal(get("j64650_-41555", "NW>E").move, 1);
  assert.equal(get("j64650_-41555", "W>E").from, "S");
  assert.equal(get("j-19248_-10431", "N>N").to, "E");
  assert.ok(get("j-19248_-10431", "S>N").held);
  assert.ok(get("j-20943_39979", "W>E").held);
  assert.ok(get("j-46841_21266", "E>W").held);
  assert.ok(get("j46585_-64708", "E>S").held);
  assert.ok(movements("j-3454_-28725").find(t => t.from === "N").held);
  for (let slot = 0; slot < 12; slot++) {
    for (const t of profileHour(profiles["j61298_-47739"], slot).turns)
      assert.ok(t.held || t.from !== "E");
    for (const t of profileHour(profiles["j75075_-55412"], slot).turns)
      assert.ok(t.held || (t.to !== "W" && t.from !== "S"));
  }
});

test("what-ifs preserve source totals and use only mapped, active movement pairs", () => {
  for (const profile of all) {
    const { site } = profile;
    for (let slot = 0; slot < 12; slot++) {
      const { turns, start, total, held } = profileHour(profile, slot);
      const changes = { motorPct: 40, shiftPct: 35, turnPct: -50 };
      const { base, scenario } = compareHour(start, turns, changes);
      assert.equal(base.totals.motor, total - held);
      assert.ok(Math.abs(scenario.totals.motor + scenario.totals.bikes - 1.4 * (total - held)) < 1e-6);
      const valid = new Set(turns.filter(t => !t.held && t.count).map(t => t.from + t.to));
      const events = demandEvents(scenario, 42, site);
      assert.ok(events.some(e => e.kind === "bike"));
      for (const { leg, move, kind } of events) {
        assert.ok(valid.has(leg + exitLeg(leg, move)));
        assert.ok(kind === "car" || (kind === "bike" && move !== 3));
      }
      for (const t of turns.filter(t => !t.held && t.count)) {
        const p = route(site, t.from, t.move, false);
        assert.ok(p.start < -16 && p.finish > p.span + 16);
        for (const s of [p.start, 0, p.span/2, p.span, p.finish])
          assert.ok(p.at(s).every(Number.isFinite));
      }
    }
  }
});
