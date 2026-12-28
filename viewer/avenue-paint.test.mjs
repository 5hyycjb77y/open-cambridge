import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { axisSegments, closest } from "./avenue-catalog.mjs";
import { avenuePaint } from "./avenue-paint.mjs";
import { dispose } from "./dispose.js";
import paint from "../walk/avenue-paint.json" with { type: "json" };

const streets = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
const axis = axisSegments(streets.paths);

test("small marking strokes and centerline pairs stay inside the avenue corridor", () => {
  const expected = { bikes: 3240, letters: 182, pairs: 33 };
  for (const [kind, rows] of Object.entries(paint)) {
    assert.equal(rows.length, expected[kind]);
    for (const [oid, p] of rows) {
      assert.ok(Number.isInteger(oid) && oid > 0 && oid <= 95791);
      assert.ok(p.length >= 4 && p.length % 2 === 0 && p.every(Number.isInteger));
      for (let i = 0; i < p.length; i += 2) {
        assert.ok(p[i] >= -63500 && p[i + 1] >= -75500);
        assert.ok(closest(axis, p[i] / 10, p[i + 1] / 10).dist < (kind === "pairs" ? 8.1 : 48.1));
      }
    }
  }
});

test("paint batches stay local and do not appear on the river or off route", () => {
  for (const [x, y, present] of [
    [2187, -4507, true],
    [-2046, 3790, true],
    [484, -3270, true],
    [-4430, 6431, true],
    [5650, -8557, false],
    [3969, -2566, false],
  ]) {
    for (const mobile of [true, false]) {
      const group = new T.Group();
      avenuePaint(group, x, y, mobile, streets, axis);
      assert.equal(group.children.length > 0, present);
      assert.ok(group.children.length <= 2);
      for (const mesh of group.children) {
        const { position } = mesh.geometry.attributes;
        assert.ok(position.array.every(Number.isFinite));
        assert.ok(mesh.geometry.index.array.every((i) => i < position.count));
        if (mesh.isInstancedMesh) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
      }
      dispose(group);
    }
  }
});

test("both yellow lines survive a change of block on the Central Square approach", () => {
  // At the second anchor the tail ends are 20 feet away. The starts
  // are outside the first block even with its 40-foot marking margin.
  for (const [x, y] of [[469, -3262], [328, -3194]]) {
    const group = new T.Group();
    avenuePaint(group, x, y, true, streets, axis);
    const { position, color } = group.children[0].geometry.attributes;
    const tips = [];
    for (let i = 0; i < position.count; i += 4) {
      if (color.getZ(i) > .1 || color.getX(i) < .99) continue;
      tips.push([(position.getX(i+1) + position.getX(i+2))/2, -(position.getZ(i+1) + position.getZ(i+2))/2]);
    }
    for (const [u, v] of [[347.2, -3203.6], [346.9, -3204.3]])
      assert.ok(tips.some(([a,b]) => Math.hypot(a-u, b-v) < .001), `missing yellow endpoint at ${u}, ${v}`);
    dispose(group);
  }
});
