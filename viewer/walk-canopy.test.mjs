import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { dispose } from "./dispose.js";
import { generateTrees, treeTransfers } from "./green.js";
import { finishNow } from "./slices.mjs";
import { treeShapes } from "./tree-mesh.mjs";
import { treeIndex } from "./tree-records.mjs";
import { canopySizes, canopyWindow, streetCanopy } from "./walk-canopy.mjs";

const describe = ([x, y, dbh], level) => [x / 10, -y / 10, dbh, level === 2, "rounded", dbh, null, level];
const flat = { enabled: false };

test("overlap includes every crown in the next step, across negative grid lines and dense rows", () => {
  const ranges = [[32, 58], [113, 165], [555, 730]];
  const points = [];
  for (let x = -800; x <= 800; x += 16)
    for (let y = -256; y <= 256; y += 32) points.push([x * 10, y * 10, 8]);
  let live;
  for (let x = -130; x <= 130; x += 21) {
    live = canopyWindow(points, x, -3.2, ranges, live);
    for (const [level, [, end]] of ranges.entries()) {
      const visible = [...live.values()].filter(p => p.level === level).flatMap(p => p.rows);
      const set = new Set(visible);
      assert.equal(set.size, visible.length);
      for (const p of points) {
        const d = Math.hypot(p[0] / 10 - x, p[1] / 10 + 3.2);
        if (d <= end + 55) assert.ok(set.has(p), "missing tree in overlap");
        if (d > end + 58 + Math.SQRT2 * canopySizes[level]) assert.ok(!set.has(p));
      }
    }
  }
});

test("the worker transfers whole-tree heights and root positions on both wood and leaves", () => {
  const points = [[-11223.9, 17.3, 8, false, "rounded", 0, null, 1, 39.25],
    [6245.3, -8931.5, 11, true, "cone", 189, null, 2, -4]];
  const ground = generateTrees(T, points.map((p) => [...p.slice(0, 8), 0]), 0, true, true);
  const patch = generateTrees(T, points, 0, true, true);
  const moved = structuredClone(patch, { transfer: treeTransfers(patch) });
  for (const part of ["wood", "leaves"]) {
    const a = ground[part], b = moved[part];
    assert.equal(patch[part].root.byteLength, 0);
    assert.deepEqual(a.ix, b.ix);
    assert.deepEqual(a.ranges, b.ranges);
    assert.equal(b.root.length, (b.pos.length / 3) * 2);
    assert.equal(b.col.byteLength, a.col.byteLength);
    for (let r = 0; r < points.length; r++) {
      const [x, z, , , , record, , , base] = points[r];
      const [start, end, id] = b.ranges.slice(3 * r, 3 * r + 3);
      assert.equal(id, record);
      assert.ok(end > start);
      for (const i of b.ix.subarray(start * 3, end * 3)) {
        assert.equal(b.root[i * 2], Math.round(x));
        assert.equal(b.root[i * 2 + 1], Math.round(z));
        assert.equal(b.pos[i * 3], a.pos[i * 3]);
        assert.equal(b.pos[i * 3 + 1], Math.fround(a.pos[i * 3 + 1] + base));
        assert.equal(b.pos[i * 3 + 2], a.pos[i * 3 + 2]);
      }
    }
  }
});

function mockCanvas(t) {
  const noop = () => {};
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop, save: noop, translate: noop, scale: noop, restore: noop,
    beginPath: noop, moveTo: noop, quadraticCurveTo: noop, lineTo: noop, fill: noop, stroke: noop, rect: noop, clip: noop, ellipse: noop,
  };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  t.after(() => { delete globalThis.document; });
}

test("cancelling a refill keeps old GPU buffers usable until their replacements are ready", async t => {
  mockCanvas(t);
  const old = new T.Group(), current = new T.Group();
  const canopy = streetCanopy([[10, 10, 8], [1320, 20, 9], [20000, 20, 10]], describe, true);
  finishNow(canopy.initial(old, 0, 0, flat, null));
  const initial = old.children.slice(), retired = [];
  for (const mesh of initial) mesh.geometry.addEventListener("dispose", () => retired.push(mesh));
  assert.ok(initial.length >= 6);
  assert.equal(new Set(initial.map(m => m.material)).size, 6);
  assert.equal(initial.filter(m => m.castShadow).length, 4, "two trees cast shadows from a single level");
  canopy.attach(current);
  dispose(old);
  assert.deepEqual(retired, []);
  const publish = () => current;
  assert.equal(canopy.move(10, 0, flat, null, () => true, publish), undefined);
  await canopy.move(31, 0, flat, null, () => false, () => assert.fail("superseded"));
  assert.deepEqual(current.children, initial);
  await canopy.move(31, 0, flat, null, () => true, publish);
  assert.ok(current.children.length > initial.length);
  assert.ok(initial.every(m => current.children.includes(m)));
  assert.equal(canopy.jumping, false);
  // A stalled worker has left the eye at the last covered point.
  // Once the refill arrives, stopping should finish the blend in small
  // increments, without another input or a second jump.
  const eye = initial[0].userData.canopy.eye;
  const late = moveTo(54);
  assert.ok(late);
  moveTo(93);
  const held = eye.x;
  assert.ok(held < 93);
  await late;
  const finish = moveTo(93);
  assert.ok(canopy.settling);
  assert.equal(eye.x, held + 1);
  await finish;
  for (let i = 0; i < 45 && canopy.settling; i++) {
    const previous = eye.x;
    moveTo(93);
    assert.ok(eye.x > previous && eye.x <= previous + 1);
  }
  assert.equal(eye.x, 93);
  assert.equal(canopy.settling, false);
  function moveTo(x) { return canopy.move(x, 0, flat, null, () => true, publish); }
  const jump = canopy.move(2000, 0, flat, null, () => true, publish);
  assert.equal(canopy.jumping, true);
  assert.deepEqual(retired, []);
  await jump;
  canopy.move(2000, 0, flat, null, () => true, publish);
  assert.equal(canopy.jumping, false);
  assert.equal(retired.length, initial.length);
  assert.ok(current.children.every(m => m.userData.treeRanges[2] === 10));
  dispose(current);
});

test("late tree windows stay covered through a long ride and a reversal", async t => {
  mockCanvas(t);
  const group = new T.Group(), canopy = streetCanopy([[0, 0, 8]], describe, true);
  finishNow(canopy.initial(group, 0, 0, flat, null));
  const eye = group.children[0].userData.canopy.eye;
  const move = x => canopy.move(x, 0, flat, null, () => true, () => group);
  const first = move(24);
  for (let x = 25; x <= 167; x++) move(x);
  await first;
  for (let i = 0; i < 168 && eye.x < 167; i++) {
    const x = eye.x;
    await move(167);
    assert.ok(eye.x > x && eye.x <= x + 1);
    assert.ok(Math.abs(canopy.center[0] - eye.x) <= 55);
  }
  assert.equal(eye.x, 167);
  await move(167);
  const next = move(197);
  assert.ok(next);
  for (let x = 196; x >= 123; x--) move(x);
  assert.equal(eye.x, 123);
  await next;
  assert.ok(Math.abs(canopy.center[0] - 123) < 21);
  assert.equal(eye.x, 123);
  dispose(group);
});

test("five quick manual steps wait for the camera's own tree window", async () => {
  const group = new T.Group(), canopy = streetCanopy([], describe, true);
  const move = x => canopy.move(x, 0, flat, null, () => true, () => group);
  finishNow(canopy.initial(group, 0, 0, flat, null));
  canopy.stepTo(28, 0);
  assert.equal(canopy.jumping, false);
  const first = move(28);
  for (const x of [56, 84, 112, 140]) {
    canopy.stepTo(x, 0);
    assert.equal(canopy.jumping, true);
    assert.equal(move(x), undefined);
  }
  await first;
  assert.deepEqual(canopy.center, [28, 0]);
  const last = move(140);
  assert.equal(canopy.jumping, true);
  await last;
  move(140);
  assert.deepEqual(canopy.center, [140, 0]);
  assert.equal(canopy.jumping, false);
  // A step back is already covered and needs no hold.
  canopy.stepTo(112, 0);
  assert.equal(canopy.jumping, false);
});

test("plantings newer than the survey keep their own roots and picking IDs through each transition", () => {
  const read = name => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name + ".json.gz", import.meta.url))));
  const data = read("tree-inventory"), shape = treeShapes(data, read("tree-shapes"));
  const points = data.records.map(row => row.slice(0, 3));
  const records = treeIndex(points, data);
  const recent = points.filter((p, i) => !shape(i));
  assert.ok(recent.length > 0);
  for (const level of [0, 1, 2]) {
    const input = recent.map(p => {
      const [habit, id] = records.get(p);
      return [p[0] / 10, -p[1] / 10, p[2] || 11, level === 2, habit, id, shape(id), level];
    });
    const { wood, leaves } = generateTrees(T, input, 0, true, true);
    for (const part of [wood, leaves]) {
      assert.equal(part.ranges.length, recent.length * 3);
      for (let i = 0; i < recent.length; i++) {
        const [start, end, id] = part.ranges.slice(3 * i, 3 * i + 3);
        assert.ok(end > start);
        assert.equal(points[id], recent[i]);
        const vertex = part.ix[3 * start];
        assert.equal(part.root[2 * vertex], Math.round(input[i][0]));
        assert.equal(part.root[2 * vertex + 1], Math.round(input[i][1]));
      }
    }
  }
});
