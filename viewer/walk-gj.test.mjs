import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group } from "three";
import { offsetLine, walkGrandJunction } from "./walk-gj.js";
import { createTerrain } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { drive, takeWheel } from "./take-wheel.mjs";
import { onRailBridge, seatTrack, track } from "./bu-bridge.mjs";
import { stopTimes, positionAt, tripsAt, trainsAt } from "./gj-sim.js";

const data = JSON.parse(readFileSync(new URL("../data/grand-junction-proposal.json", import.meta.url)));
const story = JSON.parse(readFileSync(new URL("../data/grand-junction-story.json", import.meta.url)));
const plan = (id) => story.proposals.find((p) => p.id === id);
const stationsFor = (p) => (p.stations === "cra2024" ? data.stations : p.stations || []);

test("the line data is labeled as a proposal and cites the study", () => {
  assert.equal(data.status, "proposal");
  assert.match(data.meaning, /Not planned, funded or built/);
  assert.ok(data.sources.some((s) => /Grand Junction Transit Study/.test(s.title)));
  assert.equal(data.stations.length, 4);
  assert.equal(data.crossings.length, 6);
});

test("stations sit in order along the line and clear of the crossings", () => {
  const mids = data.stations.map((s) => (s.northbound[0] + s.northbound[1]) / 2);
  assert.deepEqual([...mids].sort((a, b) => a - b), mids);
  for (const s of data.stations)
    for (const dir of ["northbound", "southbound"]) {
      const [a, b] = s[dir];
      assert.equal(Math.round(b - a), data.track.length_ft);
      for (const c of data.crossings) assert.ok(c.at_ft < a || c.at_ft > b, `${s.name} ${dir} covers ${c.street}`);
    }
});

test("a 2024 train waits at each stop for the study's dwell and moves forward between", () => {
  const sv = plan("cra-core").services[0];
  const stops = stopTimes(data.stations, sv.timetable.northbound, data.length_ft, "northbound");
  assert.equal(stops.length, 6);
  const kendall = stops[3];
  assert.equal(positionAt(stops, kendall[1] + 0.1).d, kendall[0]);
  let last = -1;
  for (let t = stops[0][2]; t <= stops.at(-1)[1]; t += 0.05) {
    const p = positionAt(stops, t);
    assert.ok(p.d >= last - 1e-6);
    last = p.d;
  }
  assert.equal(positionAt(stops, stops.at(-1)[1] + 0.1), null);
});

test("departures repeat every headway", () => {
  assert.deepEqual(tripsAt(31, 15, 0, 17.5), [1, 16, 31]);
});

test("each plan runs the number of trains its study describes", () => {
  const count = (id) => {
    // Count train entries into Cambridge over a day, sampling each minute.
    const p = plan(id), seen = new Set();
    for (let m = 0; m < 1440; m += 0.5)
      for (const t of trainsAt(p, stationsFor(p), data.length_ft, m)) seen.add(`${t.dir}:${Math.round(m - t.head / 1000)}`);
    return seen.size;
  };
  // Equipment moves today: two a day (CRA 2024 p. 5-8).
  const today = plan("today"), runs = [];
  for (let m = 0; m < 1440; m += 1) runs.push(trainsAt(today, [], data.length_ft, m).length);
  assert.ok(Math.max(...runs) >= 1 && runs.filter(Boolean).length < 120);
  assert.ok(count("cra-core") > count("ctps-high"));
  assert.ok(count("ctps-high") > count("ctps-low"));
});

test("trains are in service only during the plan's hours", () => {
  const p = plan("cra-core");
  assert.equal(trainsAt(p, stationsFor(p), data.length_ft, 3 * 60).length, 0);
  assert.ok(trainsAt(p, stationsFor(p), data.length_ft, 8 * 60 + 8).length > 0);
});

test("the actual proposal line fits each BU railway bay in one- and two-track views", () => {
  const [a, b] = track.slice(6, 8);
  const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
  for (const [side, bay] of [[0, 0], [7, 0], [-7, 1]]) {
    const line = side ? offsetLine(data.line, side) : data.line;
    const points = seatTrack(line, bay).filter(p => onRailBridge(...p));
    assert.ok(points.length > 40);
    for (const [x, y] of points) {
      const across = ((y - a[1]) * dx - (x - a[0]) * dy) / length;
      assert.ok(Math.abs(across - bay * 17) < 0.5, `bay ${bay} at ${across} ft`);
    }
  }
});

test("a model Grand Junction train strikes a driver at the Broadway crossing on its rendered grade", async t => {
  const previous = { document: globalThis.document, location: globalThis.location };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  // The station labels and lights need a canvas. The geometry and
  // crossing coordinates come from the same checked-in data as Walk.
  const context = new Proxy({
    measureText: () => ({ width: 100 }), createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  globalThis.location = { search: "" };
  const read = name => readFileSync(new URL("../" + name, import.meta.url));
  t.mock.method(globalThis, "fetch", async name => new Response(read(name)));
  const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
  const terrain = walkSurface(createTerrain(JSON.parse(read("data/terrain.json")), water));
  terrain.enabled = terrain.raised = true;
  const rail = await walkGrandJunction(new Group(), water, () => terrain);
  rail.visible = true;
  rail.setClock({ play: false });
  // Distance along the offset northbound track at the street centerline.
  const at = 10400.4;
  rail.setHero(at);
  const [x, , south] = rail.heroPoint(0), y = -south;
  assert.ok(Math.hypot(x - 6041.4, y + 4732.2) < 1);
  for (const rate of [12, 60, 144]) {
    const dt = 1 / rate, driver = { x, y, dt };
    rail.setHero(at - 15);
    rail.update(driver);
    const car = takeWheel({ x, y, heading: -1.13 }, 0, 15.5, "sedan");
    let hits = 0;
    for (let i = 1; i <= .75 * rate; i++) {
      rail.setHero(at - 15 + 34 * i * dt);
      rail.update(driver);
      const before = { x: car.x, y: car.y };
      drive(car, {}, dt, null, [], () => true, null, terrain.elevationAt, rail.bodies);
      if (car.bumped) hits++;
      assert.ok(Math.hypot(car.x - before.x, car.y - before.y) < 38 * dt);
    }
    assert.equal(hits, 1);
    assert.ok(car.damage.left > .66 && car.damage.left < .72 && !car.clearance);
    assert.ok(Math.abs(Math.hypot(car.x - x, car.y - y) - 15) < .5);
    rail.setHero(at + 11, "emu", 2, true);
    rail.update(driver);
    assert.equal(rail.bodies.length, 0);
  }
});
