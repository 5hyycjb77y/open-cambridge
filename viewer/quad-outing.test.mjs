import test from "node:test";
import assert from "node:assert/strict";
import timetable from "../river/timetable.json" with { type: "json" };
import { along, ARCHES, courseOf, crewsAt, docksOf, OUTINGS, TYPES } from "../river/crews.mjs";
import { apart } from "../river/sculling.mjs";
import { BERTH, BOW, hullHits, obstacle, quadOuting } from "./quad-outing.mjs";
import { toWorld } from "./riverside-landing.mjs";
const drive = 0.317, DT = 1 / 60;

test("the quad waits at the float with three rowers and the bow seat free", () => {
  const q = quadOuting();
  assert.equal(hullHits(q.boat), "");
  assert.equal(q.guest.people.filter((p) => p === "empty").length, 1);
  assert.equal(q.guest.people[BOW], "empty");
  assert.ok(q.beside(...toWorld(-14, 28)));
  assert.ok(!q.beside(...toWorld(60, 28)) && !q.beside(...toWorld(-14, 10)));
});
test("every arch the crews use is open, and the piers beside them are not", () => {
  for (const { name, up, down } of ARCHES) for (const p of [up, down]) assert.equal(obstacle(...p), "", name);
  for (const { up, down } of ARCHES.slice(0, 5)) {
    let shut = 0;
    for (let k = 0; k <= 1; k += 0.01) shut += obstacle(up[0] + (down[0] - up[0]) * k, up[1] + (down[1] - up[1]) * k) === "pier";
    assert.ok(shut > 0 && shut < 40, String(shut));
  }
});
test("a visitor can go everywhere the simulated crews go", () => {
  OUTINGS.forEach((o, i) => docksOf(o.club).forEach((_, d) => {
    const c = courseOf(i, d);
    for (let t = 0; t < c.total; t += 4) {
      const p = along(c, t);
      if (Math.min(p.done ?? t, c.total - t) < 60) continue; // Their own floats.
      assert.equal(obstacle(p.x, p.y), "", `${o.club} ${o.type} at ${p.x.toFixed()}, ${p.y.toFixed()}`);
    }
  }));
});
test("no simulated crew touches the waiting quad", () => {
  const { boat } = quadOuting();
  for (let t = 5 * 3600; t < 20.5 * 3600; t += 4) for (const c of crewsAt(timetable, t)) {
    if (Math.hypot(c.x - boat.x, c.y - boat.y) > 90) continue;
    assert.ok(apart(boat, 44, c, TYPES[c.type].length).gap > 18.8, `${c.type} at ${t}`);
  }
});
test("rowing away, meeting the bank and going home", () => {
  const q = quadOuting(), me = { kit: 1 };
  q.board(me);
  assert.equal(q.guest.people[BOW], me);
  let bumps = 0;
  // The shove comes first, and the keys wait for it.
  for (let t = 0; t < 5; t += DT) q.step({ row: true }, DT, drive);
  assert.ok(q.guest.shove > 0.7 && q.boat.speed === 0);
  for (let t = 0; t < 12; t += DT) assert.equal(q.step({ row: true, left: t < 2.5 }, DT, drive), "");
  assert.ok(q.boat.speed > 7 && !q.home());
  for (let t = 0; t < 60; t += DT) {
    if (q.step({ row: true, left: true }, DT, drive)) bumps++;
    assert.equal(hullHits(q.boat), "");
  }
  for (let t = 0; t < 90; t += DT) {
    if (q.step({ row: true }, DT, drive)) bumps++;
    assert.equal(hullHits(q.boat), "");
  }
  assert.ok(bumps > 0 && q.guest.marks.length < 8);
  const shore = q.land();
  assert.ok(q.beside(...shore));
  assert.equal(q.guest.people[BOW], "empty");
  assert.deepEqual([q.boat.x, q.boat.y], BERTH.at);
});
test("the visitor's boat slides clear of a passing crew", () => {
  const q = quadOuting();
  q.board({});
  for (let t = 0; t < 20; t += DT) q.step({ row: true, left: t < 3 }, DT, drive);
  const { x, y, heading } = q.boat, crew = { x: x + 4, y, heading, type: "8+" };
  for (let t = 0; t < 1; t += DT) q.step({}, DT, drive, [crew]);
  assert.ok(apart(q.boat, 44, crew, 57).gap > 8);
});
