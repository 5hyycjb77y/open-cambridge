import test from "node:test";
import assert from "node:assert/strict";
import { apart, createQuad, REST, rowQuad, split } from "./sculling.mjs";
const drive = 0.317, start = () => createQuad({ at: [0, 0], heading: 0 });
function row(q, keys, seconds, each) {
  for (let t = 0; t < seconds; t += 1 / 60) { q = rowQuad(q, keys, 1 / 60, drive); each?.(q); }
  return q;
}
test("steady rowing settles at the pace of the simulated quads, and a sprint is faster", () => {
  const q = row(start(), { row: true }, 60);
  assert.ok(Math.abs(q.pace - 14) < 0.8, String(q.pace));
  assert.ok(Math.abs(q.rate - 20) < 0.1);
  const s = row(q, { row: true, sprint: true }, 40);
  assert.ok(s.pace > 16.5 && s.pace < 19.5, String(s.pace));
  assert.equal(split(14), "1:57");
  assert.equal(split(0), "–:––");
});
test("a boat runs on after the last stroke, and holding water stops it sooner", () => {
  const q = row(start(), { row: true }, 40), run = row(q, {}, 10), stop = row(q, { back: true }, 6);
  assert.ok(run.speed > 5 && run.speed < q.speed);
  assert.ok(Math.abs(run.phase - REST) < 1e-6 && run.rate === 0);
  assert.ok(stop.speed < 2.5, String(stop.speed));
});
test("backing down goes backward slowly", () => {
  const q = row(start(), { back: true }, 20);
  assert.ok(q.speed < -2 && q.speed > -7, String(q.speed));
});
test("the crew can turn at rest and steer at speed, either way", () => {
  const spin = row(start(), { right: true }, 8);
  assert.ok(spin.heading > 0.4 && Math.hypot(spin.x, spin.y) < 1);
  const left = row(row(start(), { row: true }, 30), { row: true, left: true }, 5);
  assert.ok(left.heading < -0.4 && left.heading > -1.2, String(left.heading));
});
test("the oars never jump, whatever keys are pressed", () => {
  const all = [{ row: true }, {}, { back: true }, { row: true, sprint: true }, { left: true }, { row: true }, { back: true }, {}];
  let q = start();
  for (const keys of all) {
    let last = q.phase;
    q = row(q, keys, 3.3, (n) => {
      const d = Math.abs(n.phase - last);
      assert.ok(Math.min(d, 1 - d) < 0.0105, JSON.stringify(keys));
      last = n.phase;
    });
  }
});
test("boats know how far apart they are and which way is clear", () => {
  const a = { x: 0, y: 0, heading: 0 }, b = { x: 5, y: 10, heading: 0 }, { gap, away } = apart(a, 40, b, 40);
  assert.ok(Math.abs(gap - 5) < 1e-6 && away[0] < -0.99);
});
