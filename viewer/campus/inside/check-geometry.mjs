// Run on the exact plan about to be bundled. No live map or GPU required.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as T from "three";
import { makeLobby } from "./lobbies.mjs";
import { graph, barrierField, lobbyWalls, distance } from "./navigation.mjs";

const plan = JSON.parse(readFileSync(process.argv[2], "utf8"));
const network = graph(plan);
const blocks = {};
for (const [id, room] of Object.entries(plan.rooms)) {
  const lobby = makeLobby(T, plan.nodes[id][3], room);
  blocks[id] = lobby.userData.blockers;
  const footprint = plan.footprints.find((p) => p.row === { m7: 17064, m10: 17173, m32: 17052 }[id]);
  assert.equal(footprint.id, "668-" + plan.nodes[id][3]);
}
let checked = 0;
for (const [level, { walls }] of Object.entries(plan.levels)) {
  const move = barrierField(level === "main" ? walls.concat(lobbyWalls(plan, blocks)) : walls);
  for (const pair of network.pairs[level])
    for (const [a, b] of [pair, [...pair].reverse()]) {
      const p = plan.nodes[a],
        q = plan.nodes[b];
      const next = move(p, q[0] - p[0], q[1] - p[1]);
      assert(distance(next, q) < 0.01, level + " corridor blocked between " + a + " and " + b);
      checked++;
    }
  if (level === "main")
    for (const side of [1, -1]) {
      let pos = [-26.5, 0.85 * side, "main"];
      for (const dest of network.route(pos, "m7")) {
        pos = move(pos, dest[0] - pos[0], dest[1] - pos[1]);
        assert(distance(pos, dest) < 0.01, "blocked approach to 7");
      }
      assert(distance(pos, plan.nodes.m7) < 0.01);
    }
}
console.log(checked + " directed passages clear, including both directions through the three modeled halls.");
