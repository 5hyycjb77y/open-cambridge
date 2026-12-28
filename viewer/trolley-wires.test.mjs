import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { cellAt, vicinity } from "./city-layers.js";
import { overheadGeometry } from "./overhead.js";
import { GAP, HEIGHT, LANE, TURN, WIDE, guyed, huron, inner, outer, pairs, trolleyLayout, trolleyWires } from "./trolley-wires.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url));
const aerial = JSON.parse(gunzipSync(read("grid/overhead.json.gz")));
const terrain = createTerrain(JSON.parse(read("data/terrain.json")));
terrain.enabled = true;
const pole = (id) => aerial.rows.find((r) => r[1] === "INFRA_UtilityPoles" && r[2] === id);
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const above = (p) => p.y - terrain.elevationAt(p.x, -p.z);
const corner = [2164, 1688, 1689, 2156];

test("each span joins two City utility poles facing each other across the road", () => {
  const every = [...pairs, ...huron], all = every.filter((pair) => !pair.includes(null));
  assert.ok(every.flat().filter((id) => id !== null).every(pole));
  assert.equal(new Set(every.flat().filter((id) => id !== null)).size, every.length + all.length);
  for (const pair of all) {
    const [a, b] = pair.map(pole);
    for (const p of [a, b]) assert.equal(p[3], "UTILITY-POLE");
    const [[x, y], [u, v]] = [a[8][0], b[8][0]];
    const width = Math.hypot(u - x, v - y) / 10;
    assert.ok(width > 34 && width < 74, `${pair} ${width}`);
    assert.ok(y > v, `${pair} runs north to south`);
  }
});

test("the wires clear the road and hang below the cross wire", () => {
  const { spans, runs, held, lines } = trolleyLayout(aerial.rows, terrain);
  assert.equal(spans.length, pairs.length + huron.length);
  assert.equal(runs.length, (pairs.length + huron.length - 2) * 4 + (outer.length + 1) * 2 + (inner.length + 1) * 2 + 4);
  // Walk's terrain grid smooths the road, so the drawn clearance varies.
  for (const run of runs) {
    for (const p of run) assert.ok(above(p) > 15 && above(p) < 19, `${above(p)}`);
  }
  // Two gaps on Huron Avenue near Fayerweather Street have no mapped pole at all.
  const long = runs.filter((run) => flat(run[0], run.at(-1)) > 165);
  assert.equal(long.length, 8);
  for (const run of long) assert.ok(flat(run[0], run.at(-1)) < 235);
  for (const [i, { ends, contacts }] of spans.entries()) {
    const lane = i < pairs.length ? LANE : i === pairs.length ? TURN : WIDE;
    for (const p of contacts) assert.ok(Math.abs(above(p) - HEIGHT) < 1e-6);
    if (ends[0] && ends[1]) assert.equal(ends[0].y, ends[1].y);
    // The poles are drawn 31 ft tall.
    for (const p of ends.filter(Boolean)) assert.ok(p.y > Math.max(...contacts.map((q) => q.y)) + 2 && above(p) > 15 && above(p) < 30, `${above(p)}`);
    assert.ok(Math.abs(flat(contacts[0], contacts[1]) - GAP) < 1e-6);
    assert.ok(Math.abs(flat(contacts[1], contacts[2]) - (2 * lane - GAP)) < 1e-6);
  }
  for (const [a, b] of held) assert.ok(Math.abs(flat(a, b) - GAP) < 1e-6);
  for (const { from, to, poles } of lines) for (const [i, p] of [from, to].entries()) {
    assert.ok(above(p) > 17 && above(p) < 30, `${above(p)}`);
    assert.ok(!poles[i] || p.y > HEIGHT);
  }
});

test("the curves at Huron Avenue follow the wire returns in the 2021 laser scan", () => {
  // East, north and height over the road in feet, from USGS MA_CentralEastern_1_2021.
  const returns = [[-5191.1, 1572.5, 18.4], [-5189.8, 1570.7, 18.4], [-5171.4, 1580.2, 18.3], [-5172.7, 1582.1, 18.6],
    [-5165.4, 1583.4, 18.5], [-5156.7, 1584.5, 18.1], [-5149.8, 1586.4, 17.9], [-5140, 1585, 17.8], [-5125.4, 1582, 17.7],
    [-5125.4, 1580.3, 17.9], [-5118.7, 1580.6, 17.7], [-5118.7, 1577.5, 17.2], [-5112.3, 1572.8, 17.6], [-5103.7, 1572.6, 17.9],
    [-5145.4, 1570, 17.7], [-5137.6, 1570.8, 17.4], [-5128.2, 1570.4, 17.6], [-5121.5, 1568.9, 17.2], [-5110.2, 1562.4, 17.3]];
  const { runs } = trolleyLayout(aerial.rows, terrain);
  const p = new T.Vector3(), q = new T.Vector3();
  for (const [x, y, h] of returns) {
    p.set(x, 0, -y);
    const gap = Math.min(...runs.flatMap((run) => run.slice(1).map((b, i) =>
      new T.Line3(run[i].clone().setY(0), b.clone().setY(0)).closestPointToPoint(p, true, q).distanceTo(p))));
    assert.ok(gap < 2, `${x},${y} ${gap}`);
    assert.ok(Math.abs(h - HEIGHT) < 1.2);
  }
});

test("the wires stop past the west curb of Larch Road, guyed to poles by 500 Huron Avenue", () => {
  const { runs, lines } = trolleyLayout(aerial.rows, terrain);
  const guys = lines.slice(0, 4);
  // The west curb where Larch Road meets Huron is near -8529 east. 500 Huron is at -8592.
  for (const { from, to } of guys) {
    assert.ok(from.x < -8529 && from.x > -8545, `${from.x}`);
    assert.ok(runs.some((run) => run.at(-1).distanceTo(from) < 1e-6));
    assert.ok(to.y > from.y + 1 && flat(from, to) > 50 && flat(from, to) < 90);
    assert.ok(Math.min(...guyed.map((id) => Math.hypot(pole(id)[8][0][0] / 10 - to.x, pole(id)[8][0][1] / 10 + to.z))) < 0.4);
  }
  assert.ok(Math.min(...runs.flat().map((p) => p.x)) > -8545);
});

test("one mesh, drawn only where its poles are loaded and apart from surveyed wires", () => {
  const mesh = trolleyWires(aerial.rows, terrain);
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  assert.match(mesh.name, /illustrative/);
  assert.equal(mesh.userData.items, undefined);
  mesh.dispose();
  const near = (x, y) => vicinity(aerial, ...cellAt(x, y, aerial.width));
  for (const at of [[-4360, 980], [-5137, 1593], [-8400, 800]]) assert.ok(trolleyWires(near(...at), terrain));
  assert.equal(trolleyWires(near(2000, -4000), terrain), null);
  // A missing pole leaves a gap. It never moves the wire to another pole.
  const whole = trolleyLayout(aerial.rows, terrain);
  const without = (id) => trolleyLayout(aerial.rows.filter((r) => r[1] !== "INFRA_UtilityPoles" || r[2] !== id), terrain);
  assert.equal(without(1678).spans.length, whole.spans.length - 1);
  assert.equal(without(1678).runs.length, whole.runs.length - 8);
  for (const id of corner) {
    assert.equal(without(id).lines.length, 4); // the guys at Larch Road
    assert.equal(without(id).runs.length, (pairs.length + huron.length - 2) * 4 + 4);
  }
  for (const id of guyed) {
    assert.equal(without(id).lines.length, whole.lines.length - 4);
    assert.equal(without(id).runs.length, whole.runs.length - 4);
  }
  // Every support is a pole Walk actually draws.
  const drawn = new Set([[-4360, 980], [-5137, 1593], [-6300, 1250], [-7200, 1150], [-8000, 930], [-8500, 800]].flatMap((at) => overheadGeometry(near(...at), null, terrain).children)
    .flatMap((m) => m.userData.items ?? []).filter(({ row }) => row[0] === "pole").map(({ row }) => row[2]));
  for (const id of [...pairs.flat().filter(Boolean), ...huron.flat().filter(Boolean), ...guyed, ...corner]) assert.ok(drawn.has(id), `${id}`);
});
