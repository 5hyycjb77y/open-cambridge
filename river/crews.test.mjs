import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import timetable from "./timetable.json" with { type: "json" };
import { along, courseOf, crewsAt, describeCrew, DOCKS, docksOf, OUTINGS, TYPES, WAIT } from "./crews.mjs";
import { build, close } from "./timetable.mjs";
import * as eliot from "../viewer/eliot-bridge.mjs";
import * as anderson from "../viewer/anderson-bridge.mjs";
import * as weeks from "../viewer/weeks-bridge.mjs";
import * as western from "../viewer/western-bridge.mjs";
import * as riverStreet from "../viewer/river-street-bridge.mjs";
import { railPiers } from "../viewer/bu-bridge.mjs";
import * as harvard from "../viewer/harvard-deck.mjs";

const { sin, cos, abs, hypot, floor, min, max } = Math;
const courses = OUTINGS.flatMap((o, i) => docksOf(o.club).map((_, d) => ({ name: `${o.club} ${o.type} ${d}`, c: courseOf(i, d), T: TYPES[o.type] })));
// The mapped river, with its edges sorted into rows so that checks are quick.
const rows = new Map(), H = 20;
for (const r of JSON.parse(readFileSync(new URL("../walk/memorial-ground.json", import.meta.url))).water.flat())
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const e = [r[i], r[i + 1], r[j], r[j + 1]].map((v) => v / 10);
    for (let k = floor(min(e[1], e[3]) / H); k <= floor(max(e[1], e[3]) / H); k++) rows.set(k, [...(rows.get(k) ?? []), e]);
  }
const wet = (x, y) => {
  let hit = false;
  for (const [a, b, c, d] of rows.get(floor(y / H)) ?? []) if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  return hit;
};
// Both oar tips, the bow and the stern.
const outline = (x, y, h, T) => [[1, 0], [-1, 0], [0, 1], [0, -1], [0.45, 1], [-0.45, 1]].map(([f, s]) => [x + (sin(h) * f * T.length) / 2 + cos(h) * s * T.reach, y + (cos(h) * f * T.length) / 2 - sin(h) * s * T.reach]);

test("every course stays on the river, oars and all", () => {
  for (const { name, c, T } of courses) for (let i = 0; i < c.path.length; i++) {
    const dock = i * 12 < 60 || c.length - i * 12 < 60;
    // The inside oars rest over the float at the dock.
    for (const [x, y] of outline(...c.path[i], c.heading[i], dock ? { ...T, reach: 1.5 } : T)) assert.ok(wet(x, y), `${name} at ${x.toFixed()}, ${y.toFixed()}`);
  }
});

test("crews go through the arches and never touch a pier", () => {
  for (const [name, b, crossing] of [["Eliot", eliot, eliot.eliot], ["Anderson", anderson, anderson.anderson], ["Weeks", weeks, weeks.weeks], ["Western", western, western.western], ["River Street", riverStreet, riverStreet.riverStreet]]) {
    let passes = 0;
    for (const { name: who, c, T } of courses) for (let i = 0; i < c.path.length; i++) for (const p of outline(...c.path[i], c.heading[i], T)) {
      const [s, o] = crossing.station(...p);
      if (s < 90 || s > 480 || abs(o) > (name === "Weeks" ? 14 : 34)) continue;
      passes++;
      assert.ok(b.arches.some(({ a, b: end }) => s > a + 1.5 && s < end - 1.5), `${who} under ${name} at ${s.toFixed()}`);
    }
    assert.ok(passes > 100, name);
  }
  for (const { name, c, T } of courses) for (let i = 0; i < c.path.length; i++) for (const p of outline(...c.path[i], c.heading[i], T)) {
    const [s, o] = harvard.station(...p);
    if (s > 0 && s < harvard.BOSTON && abs(o) < 50) assert.ok(harvard.piers.every((q) => abs(q - s) > 5), `${name} at Harvard Bridge ${s.toFixed()}`);
    for (const [[a, b], [u, v]] of railPiers) {
      const l = hypot(u - a, v - b), t = max(0, min(1, ((p[0] - a) * (u - a) + (p[1] - b) * (v - b)) / l / l));
      assert.ok(hypot(p[0] - a - t * (u - a), p[1] - b - t * (v - b)) > 6, `${name} at the rail bridge ${p.map(Math.round)}`);
    }
  }
});

test("crews pass outside every float and the boats waiting at it", () => {
  for (const [club, list] of Object.entries(DOCKS)) for (const { at, way } of list) for (const { name, c, T } of courses) for (let i = 0; i < c.path.length; i++) {
    if (i * 12 < 300 || c.length - i * 12 < 460) continue; // Their own way out and in.
    const dx = c.path[i][0] - at[0], dy = c.path[i][1] - at[1], a = dx * way[0] + dy * way[1], out = dx * -way[1] + dy * way[0];
    if (abs(a) < 60 && abs(out) < 90) assert.ok(out > T.reach + 11.5, `${name} passes ${club} ${out.toFixed(1)} ft out`);
  }
});

test("no two boats come close at any time of day", () => {
  for (let t = 5 * 3600; t < 20.2 * 3600; t += 10) {
    const out = crewsAt(timetable, t);
    for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++)
      assert.ok(!close(out[i], TYPES[out[i].type], out[j], TYPES[out[j].type], 0), `${out[i].outing.club} and ${out[j].outing.club} at ${(t / 3600).toFixed(3)}`);
  }
});

test("every crew leaves its own dock, comes home and only then disappears", () => {
  for (const [outing, dock, start] of timetable) {
    const { at } = docksOf(OUTINGS[outing].club)[dock], c = courseOf(outing, dock);
    for (const t of [0, c.total]) {
      const p = along(c, t);
      assert.ok(hypot(p.x - at[0], p.y - at[1]) < 14 && p.still);
    }
    assert.ok(start > 5 * 3600 && start + c.total + WAIT < 20.1 * 3600);
  }
  assert.equal(crewsAt(timetable, 0).length, 0);
  for (const club of Object.keys(DOCKS)) assert.ok(timetable.some(([o]) => docksOf(OUTINGS[o].club) === DOCKS[club]), club);
});

test("the river is busy in the morning and the afternoon", () => {
  const at = (h) => crewsAt(timetable, h * 3600).length;
  assert.ok(at(8) > 18 && at(17) > 18 && at(12) < at(17) && at(17) <= 40, [at(8), at(12), at(17)].join());
  const types = new Set(crewsAt(timetable, 8 * 3600).concat(crewsAt(timetable, 13 * 3600)).map((c) => c.type));
  assert.equal(types.size, 5);
});

test("the timetable file matches its script", () => assert.deepEqual(build(), timetable));

test("motion is continuous and a crew can be described", () => {
  for (const { c } of courses) {
    let last = along(c, 0);
    for (let t = 0.5; t < c.total; t += 0.5) {
      const p = along(c, t);
      assert.ok(hypot(p.x - last.x, p.y - last.y) < 8.5 && abs(p.heading - last.heading) < 0.12 && p.stroke >= last.stroke);
      last = p;
    }
  }
  const [crew] = crewsAt(timetable, 8 * 3600);
  const card = describeCrew(crew, 8 * 3600);
  assert.ok(card.title && card.rows.every(([a, b]) => a && b));
});
