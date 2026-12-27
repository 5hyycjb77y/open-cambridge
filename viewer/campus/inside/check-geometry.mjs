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
console.log(checked + " directed passages clear, including all paired lobby approaches.");

const { tunnelGrade } = await import("./grade.mjs");
const grade = tunnelGrade(plan.ramp);
const {
  start: [a, b],
  axis: [c, s],
  folds: [f, g, h, j],
  offset,
} = plan.ramp;
const height = (d) => grade(a + d * c, b + d * s);
for (const [d, y] of [
  [f, 0],
  [g, offset],
  [h, offset],
  [j, 0],
]) {
  assert(Math.abs(height(d) - y) < 1e-5);
  assert(Math.abs(height(d - 0.01) - height(d + 0.01)) < 0.002);
}
assert(grade(...plan.nodes.t68e) === 0 && grade(...plan.nodes.t17s) === 0);
assert(grade(...plan.nodes.t68x) < -0.8);
for (const slab of plan.levels.lower.slabs) {
  const t = slab.flat().filter(([x, z]) => grade(x, z) < -0.01);
  if (!t.length) continue;
  const heights = slab.flat().map(([x, z]) => grade(x, z));
  assert(Math.min(...heights) >= offset && Math.max(...heights) <= 0);
}
const { makePhysics } = await import("./physics.mjs");
const physics = makePhysics(T, plan.physics);
physics.updateMatrixWorld();
for (const mesh of physics.children) assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
for (const [i, k] of network.pairs.main) {
  const p = plan.nodes[i],
    q = plan.nodes[k];
  if (p[3] !== "6C" && q[3] !== "6C") continue;
  const from = new T.Vector3(p[0], 1.63, p[1]),
    dir = new T.Vector3(q[0], 1.63, q[1]).sub(from);
  const ray = new T.Raycaster(from, dir.clone().normalize(), 0, dir.length());
  assert.equal(ray.intersectObject(physics).length, 0, "6C sight line: " + i + " to " + k);
}
console.log("Checked both tunnel ramps and all 6C approaches.");
