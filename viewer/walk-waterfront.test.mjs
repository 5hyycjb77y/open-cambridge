import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { ensureTiles, modelFor } from "./houses.js";
import { walkWaterfront, waterfrontIndex } from "./walk-waterfront.mjs";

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
