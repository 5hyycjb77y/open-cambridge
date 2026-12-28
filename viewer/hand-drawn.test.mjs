// Newell Boathouse and the river bridges are drawn by hand. Boston and the towns must never cover them.
import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { bostonSteps, handDrawn } from "./boston.mjs";
import { neighborSteps } from "./neighbors.mjs";
import { place } from "./newell-boathouse.mjs";
import { finishNow } from "./slices.mjs";
import { riverCrossings } from "./walk-surface.mjs";

const at = (path) => new URL("../" + path, import.meta.url), read = (path) => JSON.parse(gunzipSync(readFileSync(at(path))));
const towns = existsSync(at("walk/neighbors")) ? readdirSync(at("walk/neighbors")).filter((f) => f.endsWith(".json.gz")) : [];
const boston = finishNow(bostonSteps({ data: read("walk/boston.json.gz") }));
const places = [["Boston", boston], ...towns.map((f) => [f, finishNow(neighborSteps({ data: read("walk/neighbors/" + f), air: { value: 0.001 } }))])];

test("nothing stands on Newell Boathouse, and its dock is over water", () => {
  for (const [name, made] of places)
    for (let s = -90; s <= 235; s += 5) for (let t = -25; t <= 170; t += 5) assert.equal(made.roofAt(...place(s, t)), -Infinity, `${name} at ${s}, ${t}`);
  for (let s = 140; s <= 225; s += 5) for (let t = 5; t <= 205; t += 5) assert.ok(!boston.on(...place(s, t)), `land under the dock at ${s}, ${t}`);
});

test("nothing stands on a river bridge, and the bank stays below its deck", () => {
  for (const [span] of riverCrossings)
    for (let s = span.from + 1; s < span.to; s += 6) {
      const [right, left] = span.edges(s);
      for (let k = 0; k <= 6; k++) {
        const o = right + (left - right) * k / 6, [x, y] = span.place(s, o);
        for (const [name, made] of places) assert.equal(made.roofAt(x, y), -Infinity, `${name} on ${span.name} at ${s}`);
        if (boston.on(x, y)) assert.ok(boston.groundAt(x, y) < span.deckLevel(s), `the bank covers ${span.name} at ${s}`);
      }
    }
});

test("no tree grows through anything drawn by hand", () => {
  for (const [name, made] of places) made.group.traverse((mesh) => {
    if (mesh.isInstancedMesh) for (let i = 0; i < mesh.count; i++) {
      const [x, z] = [mesh.instanceMatrix.array[16 * i + 12], mesh.instanceMatrix.array[16 * i + 14]];
      assert.ok(!handDrawn(x, -z), `${name}: ${x}, ${-z}`);
    }
  });
});

test("the Museum of Science and the bank under the rail bridge are left to their own models", () => {
  for (const [x, y] of [[11072, -3702], [11151, -3759], [11163, -3767], [11130, -3746], [11222, -3737], [11277, -4139]])
    assert.equal(boston.roofAt(x, y), -Infinity, `${x}, ${y}`);
  assert.ok(!boston.on(300, -9390) && boston.on(300, -9440));
});
