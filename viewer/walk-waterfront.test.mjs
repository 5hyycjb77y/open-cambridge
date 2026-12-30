import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { ensureTiles, modelFor } from "./houses.js";
import { Group } from "three";
import { finishNow } from "./slices.mjs";
import { skylineSteps } from "./avenue.mjs";
import { walkWaterfront, waterfrontIndex, waterfrontProfile } from "./walk-waterfront.mjs";

const read = name => readFileSync(new URL("../" + name.split("?")[0], import.meta.url));
const packed = read("walk/waterfront.json.gz");
const records = JSON.parse(read("walk/memorial-buildings.json"));

test("the compact Walk index reproduces every coordinate and triangle of the full waterfront", async t => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async name => {
    requests.push(name);
    return new Response(read(name));
  });
  const pending = walkWaterfront(modelFor);
  assert.equal(walkWaterfront(modelFor), pending);
  const index = await pending;
  assert.equal(requests.length, 1);
  assert.match(requests[0], /^walk\/waterfront\.json\.gz/);
  assert.ok(packed.length < 300000);
  for (const tile of JSON.parse(read("walk/tiles/index.json")).tiles)
    assert.equal(await ensureTiles(...tile.bbox.slice(0, 2)), 0);
  for (const r of records) {
    assert.equal(index.has(r[0]), true);
    assert.deepEqual(index.get(r[0]), r, "study row " + r[0]);
    assert.equal(index.get(r[0]), index.get(r[0]));
  }
});

test("a missing model never masks a fallback or prevents a later tile retry", () => {
  const compact = JSON.parse(gunzipSync(packed));
  const [row] = compact.find(r => r[4]), study = compact.find(r => !r[4]);
  const loaded = new Map();
  const index = waterfrontIndex(compact, id => loaded.get(id));
  assert.equal(index.incomplete(row), true);
  assert.equal(index.get(row), undefined);
  assert.equal(index.has(row), false);
  assert.equal(index.has(-1), false);
  assert.equal(index.get(study[0]), study);
  const model = { floor: 1, vertices: new Float32Array([.125, -.125, .25, .375, -.375, 5]), index: new Uint32Array([0,1,0]) };
  const original = structuredClone(model);
  loaded.set(row, model);
  assert.equal(index.incomplete(row), false);
  assert.equal(index.has(row), true);
  assert.deepEqual(index.get(row)[5], [1.2, -1.2, -1.5, 3.8, -3.8, 40]);
  assert.deepEqual(index.get(row)[6], [0,1,0]);
  assert.deepEqual(model, original);
});

test("the distant skyline keeps the waterfront tower on its podium without requesting another tile", () => {
  const compact = JSON.parse(gunzipSync(packed));
  const record = compact.find(r => r[0] === 17923);
  const index = waterfrontIndex(compact, () => assert.fail("unexpected survey lookup"));
  const b = [record[7], 55.7, "BLDG", [], record[0]];
  b.box = [-1894, -2792, -1462, -2411];
  assert.equal(waterfrontProfile(null, b), undefined);
  assert.equal(waterfrontProfile(index, b.with(0, "unrelated")), undefined);
  const model = waterfrontProfile(index, b);
  assert.equal(waterfrontProfile(index, b), model);
  assert.deepEqual(model.vertices, Float32Array.from(record[5], n => n / 10));
  assert.deepEqual(model.index, record[6]);
  const height = Math.max(...record[5].filter((v, i) => i % 3 === 2)) / 10;
  const street = finishNow(skylineSteps({
    all: [b], near: [], group: new Group(), x: -331, y: -3184, mobile: true,
    skylineRange: 2355, displayHeight: () => height, modelFor: () => model,
  }));
  const p = street.geometry.attributes.position;
  assert.equal(p.count, record[6].length);
  assert.ok(street.geometry.attributes.uv.array.every(Number.isFinite));
  assert.equal(street.userData.rows.length, p.count / 3);
  assert.ok(street.userData.rows.every(row => row === b[4]));
  const tall = new Set();
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 130) tall.add(p.getX(i));
  assert.ok(tall.size > 1);
  street.geometry.dispose();
  street.material.dispose();
});
