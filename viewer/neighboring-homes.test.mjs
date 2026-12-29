import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { localCity, separateBuildings } from "./homes/select.mjs";
import { match } from "./homes/index.mjs";
import reviewed from "./homes/evidence/neighbors.json" with { type: "json" };
import rows from "./homes/rows.json" with { type: "json" };

test("Independent roof and frontage checks apply only to the reviewed pair", async () => {
  const { B, P } = await localCity(),
    byRow = new Map(B.map((b) => [b[4], b]));
  const selected = new Set(rows);
  const parts = JSON.parse(readFileSync("building-models/walk-parts.json"));
  const digest = (n) =>
    createHash("sha256")
      .update(readFileSync("building-models/specs/" + n + ".json"))
      .digest("hex");
  for (const [key, [id, ...pairs]] of Object.entries(reviewed)) {
    const b = byRow.get(+key),
      other = new Set(pairs.map(([n]) => n));
    assert.equal(b[0], id);
    assert.equal(other.size, pairs.length);
    // A detached outbuilding has no residential drawing of its own.
    // These City shells bound the shed lot at 138 Spring. Their checked
    // gaps to both models on the parcel keep the detached drawing eligible.
    const spring = (+key === 5305 && b[0] === "504-24") || (+key === 17142 && b[0] === "999-5031");
    if (spring) {
      assert.ok(!selected.has(+key) && b[5].some(([i]) => i === 4463));
      assert.deepEqual([...other], [5368, 5374]);
    }
    // 123 Otis crosses onto the shed lot at 117-119 Otis. Its gaps to both
    // models keep that detached drawing too.
    const otis = +key === 16645 && b[0] === "999-4977";
    if (otis) {
      assert.ok(!selected.has(+key) && b[5].some(([i]) => i === 2550));
      assert.deepEqual([...other], [6079, 6125]);
    }
    // 50 Porter Rd (18099) touches shed lot 1129 (row 2562). Its gap to the
    // modeled NE end unit (18103) keeps that detached drawing eligible.
    const porter = +key === 18099 && b[0] === "100-12";
    if (porter) {
      assert.ok(!selected.has(+key) && b[5].some(([i]) => i === 1129));
      assert.deepEqual([...other], [18103]);
    }
    assert.ok((selected.has(+key) || b[2] === "OUTBLDG" || spring || otis || porter) && separateBuildings(b, other, digest, parts));
    assert.ok(!separateBuildings(b, other, () => "changed", parts));
    assert.ok(!separateBuildings(b, new Set([...other, -1]), digest, parts));
    assert.ok(!separateBuildings(b, new Set([b[4]]), digest, parts));
    assert.ok(!separateBuildings({ 0: id + "a", 4: +key }, other, digest, parts));
    for (const n of other) {
      assert.ok(!separateBuildings(b, other, digest, { [n]: [{ type: "dormer" }] }));
      assert.ok(!selected.has(n));
      assert.ok(byRow.get(n)[5].some(([i]) => b[5].some(([j]) => i === j)));
    }
  }
  // One shared wing spans a #289 main and a #306 wing. Both gaps matter.
  assert.deepEqual(reviewed[5634].slice(1).map(([n]) => n), [520, 5663]);
  // These close wings keep their details beside bare models only.
  const details = JSON.parse(readFileSync("walk/house-details/index.json")).rows;
  for (const [wing, model, gap] of [[6279, 6250, 5.185], [7009, 6958, 3.084]]) {
    assert.ok(selected.has(wing));
    assert.deepEqual(reviewed[wing].slice(1), [[model, gap, digest(model)]]);
    assert.ok(!details[model]);
  }
  for (const n of [4338, 5571, 15735]) assert.ok(selected.has(n));
  for (const n of [368, 782, 820, 825, 1295, 3778, 3924, 4162, 4413, 4917, 5062, 5153, 5584, 5634, 6155, 6248, 6279, 6744, 6888, 7009, 8527, 8925, 9490, 11193, 11258, 14313, 14495, 14571, 15726, 16624]) {
    const finish = match(byRow.get(n), P);
    assert.ok(finish?.wing && !finish.spec, "Doorless wing " + n);
  }
  for (const n of [7062, 16836, 17585, 17611, 17616]) assert.ok(!selected.has(n));
});

test("289 Elm keeps its openings while the neighboring model fails clearance", () => {
  const models = JSON.parse(readFileSync("walk/house-models/index.json")).rows;
  const colors = JSON.parse(readFileSync("viewer/homes/colors.json"));
  assert.ok(rows.includes(7236));
  assert.deepEqual(colors[7236], ["347-25", null, "3b4047"]);
  assert.ok(!models[18128]);
  assert.ok(!reviewed[7265]?.slice(1).some(([n]) => n === 18128));
});

test("Smith, Frost and Gorham keep fitted roofs while their close details await review", () => {
  const models = JSON.parse(readFileSync("walk/house-models/index.json")).rows;
  const details = JSON.parse(readFileSync("walk/house-details/index.json")).rows;
  for (const n of [18121, 18131, 18152]) {
    assert.ok(models[n], "Keep the surveyed shape of " + n);
    assert.ok(!details[n], "Recheck the openings and steps before restoring " + n);
  }
  assert.ok(!details[18128]);
  assert.equal(details[18160].id, models[18160][0]);
});
