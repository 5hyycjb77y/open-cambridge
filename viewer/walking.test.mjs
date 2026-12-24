import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { createNavigator } from "./navigation.mjs";
import { faster, followTurn, readPace, turnLabel, walkRate } from "./walking.mjs";

test("walk pace scales keyboard, automatic travel and evening travel and resets", () => {
  assert.deepEqual([null, "stroll", "1", "2", "4", "-4", "1e7"].map(readPace), [1, "stroll", 1, 2, 4, 1, 1]);
  let pace = "stroll";
  assert.equal(walkRate({pace}, 0), 4.2);
  assert.equal(walkRate({pace}, -1), -4.2);
  for (const rate of [1, 2, 4, 1]) {
    pace = faster(pace);
    assert.equal(pace, rate);
    assert.equal(walkRate({pace}, 1), 19 * rate);
    assert.equal(walkRate({pace}, -1), -19 * rate);
    assert.equal(walkRate({pace}, 0), 10 * rate);
    assert.equal(walkRate({pace, light: "rain"}, 0), 5.1 * rate);
  }
});

test("preview further connected junctions, then walk through the selected turn", () => {
  const nav = createNavigator([
    ["Main", [0, 0, 5000, 0], 1, 1, 2],
    ["Main", [10000, 0, 5000, 0], 1, 3, 2],
    ["Cross", [5000, 0, 5000, 400], 0, 2, 4],
    ["Right", [10000, -400, 10000, 0], 0, 5, 3],
    ["Left", [10000, 0, 10000, 400], 0, 3, 6],
    ["Overpass", [2500, 0, 2500, 500], 1, 7, 8],
  ]);
  const start = nav.nearest(22, 0);
  const [first, second] = nav.junctions(start);
  assert.equal(first[0].distance, 478);
  assert.equal(second[0].distance, 978);
  assert.deepEqual(first.map(turnLabel), ["↰ Left · Cross", "↑ Ahead · Main"]);
  assert.deepEqual(second.map(turnLabel), ["↰ Left · Left", "↱ Right · Right"]);
  assert.deepEqual(nav.turns(start), first);
  assert.equal(nav.junctions(start, { limit: 1 }).length, 1);

  const approach = followTurn(nav, start, 975, second[1]);
  assert.equal(approach.turn.distance, 3);
  assert.equal(nav.sample(approach.pos).x, 997);
  const crossing = followTurn(nav, approach.pos, 9, approach.turn);
  assert.equal(crossing.turn, null);
  assert.equal(nav.sample(crossing.pos).name, "Right");
  assert.equal(nav.sample(crossing.pos).y, -6);
  const exact = followTurn(nav, start, 478, first[0]);
  assert.equal(nav.sample(exact.pos).name, "Cross");
  assert.equal(exact.turn, null);
  assert.equal(followTurn(nav, approach.pos, -1, approach.turn).turn, null);
  assert.equal(nav.junctions(crossing.pos).length, 0);
});

test("the live map offers distinct turns at Mass Ave and Prospect", () => {
  const {paths} = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
  const nav = createNavigator(paths);
  const i = paths.findIndex(([name, , , a, b]) => name === "Massachusetts Ave" && (a === 782 || b === 782));
  assert.ok(i >= 0);
  const dir = paths[i][4] === 782 ? 1 : -1;
  const start = nav.advance({ i, dir, d: dir === 1 ? Infinity : 0 }, -5);
  const [turns] = nav.junctions(start);
  const prospect = turns.find(t => t.name === "Prospect St");
  assert.ok(prospect);
  assert.equal(nav.sample(followTurn(nav, start, 11, prospect).pos).name, "Prospect St");
});
