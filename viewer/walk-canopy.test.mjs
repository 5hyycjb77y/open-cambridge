import { aerialCoverage } from "./summer-canopy.mjs";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { dispose } from "./dispose.js";
import { generateTrees, treeTransfers } from "./green.js";
import { finishNow } from "./slices.mjs";
import { treeShapes } from "./tree-mesh.mjs";
import { treeHit, treeIndex } from "./tree-records.mjs";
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

test("without native Float16Array, Walk still transfers compact WebGL channels", t => {
  const native = globalThis.Float16Array;
  t.after(() => { globalThis.Float16Array = native; });
  const row = [250, 50, 15, 40, 40, 40, 40, 40, 40, 40, 40, 20, 20, 18, 16, 14, 12];
  const input = [[170.3, -66.5, 25, true, "", 123, { row, seed: 42, scientific: "Acer rubrum" }, 2, 18]];
  const exact = generateTrees(T, input, 0, true, true);
  globalThis.Float16Array = undefined;
  const compact = generateTrees(T, input, 0, true, true);
  const result = structuredClone(compact, { transfer: treeTransfers(compact) });
  for (const name of ["wood", "leaves"]) {
    const a = exact[name], b = result[name];
    for (const key of ["pos", "ix", "root", "ranges"]) assert.deepEqual(b[key], a[key]);
    for (const key of ["uv", "col", "crownOffset", "leafTone", "leafFade"]) {
      if (!a[key]) continue;
      assert.ok(b[key] instanceof Uint16Array);
      const attr = new T.Float16BufferAttribute(b[key].buffer, 1);
      assert.equal(attr.count, a[key].length);
      for (let i = 0; i < attr.count; i++) {
        const v = native ? a[key][i] : T.DataUtils.fromHalfFloat(a[key][i]);
        assert.ok(Math.abs(attr.getX(i) - v) <= .001 * Math.max(1, Math.abs(v)), key);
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

test("opening draws near trees first and fills in the distance without a step", async t => {
  mockCanvas(t);
  const group = new T.Group(), points = [[10, 10, 8], [1700, 20, 9], [4000, 20, 9]];
  const canopy = streetCanopy(points, describe, true);
  const levels = () => new Set(group.children.map(m => m.userData.canopy.level));
  const move = () => canopy.move(0, 0, flat, null, () => true, () => group);
  finishNow(canopy.initial(group, 0, 0, flat, null, true));
  assert.deepEqual(levels(), new Set([0, 1]));
  const near = group.children.slice();
  await canopy.move(0, 0, flat, null, () => false, () => assert.fail("superseded"));
  assert.deepEqual(group.children, near);
  const beside = move();
  assert.ok(beside);
  assert.equal(move(), undefined, "one request at a time");
  await beside;
  assert.ok(group.children.length > near.length, "the rest of the near level");
  assert.deepEqual(levels(), new Set([0, 1]));
  assert.ok(canopy.filling);
  await move();
  assert.equal(canopy.filling, false);
  assert.deepEqual(levels(), new Set([0, 1, 2]));
  assert.ok(near.every(m => group.children.includes(m)));
  assert.equal(move(), undefined);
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

test("picking follows a hidden, moving or fully grown leaf at each level", t => {
  mockCanvas(t);
  const canopy = streetCanopy([[0, 0, 8]], describe, true), original = new T.Group();
  finishNow(canopy.initial(original, 0, 0, flat, null));
  const levels = original.children.filter(m => m.geometry.attributes.leafFade);
  assert.equal(levels.length, 3);
  const trees = new T.Group(), back = new T.Mesh(new T.PlaneGeometry(4, 4));
  back.position.z = -1;
  back.userData.treeRanges = [0, 2, 41];
  trees.add(back);
  const click = (level, distance, code, x) => {
    const front = levels[level], g = front.geometry = new T.PlaneGeometry(2, 2);
    front.material = new T.MeshBasicMaterial();
    front.userData.treeRanges = [0, 2, 8];
    front.userData.canopy.eye.set(distance, 0);
    g.setAttribute("treeRoot", new T.Int16BufferAttribute(new Int16Array(8), 2));
    const fade = new T.Float32BufferAttribute(new Float32Array(16), 4);
    const p = g.attributes.position;
    for (let i = 0; i < 4; i++) fade.setXYZW(i, p.getX(i), p.getY(i), 0, code);
    g.setAttribute("leafFade", fade);
    trees.add(front);
    trees.updateMatrixWorld();
    const hit = treeHit(new T.Raycaster(new T.Vector3(x, 0, 3), new T.Vector3(0, 0, -1)), trees);
    trees.remove(front);
    return hit;
  };
  assert.equal(click(0, 20, -1, .1), 41, "collapsed crown core");
  assert.equal(click(0, 55, -1, .8), 8, "core has filled out");
  assert.equal(click(1, 57, .5, .1), 41, "middle foliage hidden until the handoff");
  assert.equal(click(1, 58, .5, .1), 8, "middle foliage takes over at 58 feet");
  assert.equal(click(1, 180, .5, .2), 8, "inside a shrinking spray");
  assert.equal(click(1, 180, .5, .8), 41, "outside a shrinking spray");
  assert.equal(click(2, 140, .5, .1), 41, "group card yet to grow");
  assert.equal(click(2, 170, .5, .8), 8, "group card fully grown");
});

test("summer shading keeps the tree worker, canopy overlap and shared materials intact", t => {
  mockCanvas(t);
  const points = [[0, 0, 8], [390, 5, 10]];
  function load(summer) {
    const group = new T.Group();
    finishNow(streetCanopy(points, describe, true, summer).initial(group, 0, 0, flat, null));
    return group;
  }
  const original = load(false), preview = load(true);
  assert.equal(original.children.length, preview.children.length);
  assert.equal(new Set(preview.children.map(o => o.material)).size, 6);
  for (const [i, mesh] of preview.children.entries()) {
    const base = original.children[i];
    assert.equal(mesh.material.map, base.material.map);
    assert.equal(mesh.castShadow, base.castShadow);
    assert.deepEqual(mesh.geometry.attributes.position.array, base.geometry.attributes.position.array);
    assert.deepEqual(mesh.userData.treeRanges, base.userData.treeRanges);
    assert.notEqual(mesh.material.customProgramCacheKey(), base.material.customProgramCacheKey());
    const shader = { ...T.ShaderLib.lambert, uniforms: {} };
    mesh.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /treeCoverage/);
    assert.ok(shader.vertexShader.includes(aerialCoverage));
    assert.ok(shader.uniforms.treeEye);
    if (mesh.material.userData.crownSun) {
      assert.match(shader.vertexShader, /vSummer/);
      assert.match(shader.fragmentShader, /if \(!autumn\)/);
      assert.equal(shader.uniforms.autumn, mesh.material.userData.autumn);
      assert.equal(shader.uniforms.summerTime.value, 0);
    } else assert.match(shader.fragmentShader, /gradientBark/);
  }
  dispose(preview);
  dispose(original);
});
