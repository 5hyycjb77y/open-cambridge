import { inInfiniteCorridor, makeSun, positionSun } from "./campus/inside/mithenge.mjs";
import * as THREE from "three";
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeChapel, chapelPlan } from "./campus/inside/chapel.mjs";
import { barrierField } from "./campus/inside/navigation.mjs";

test("W15 aisle continues through the narthex and ends before the altar", () => {
  const group = makeChapel(THREE),
    { walls, start } = group.userData;
  const plan = chapelPlan(),
    [x, z] = start;
  assert.deepEqual(walls, plan.walls);
  assert(walls.every((w) => w.length === 4 && w.every(Number.isFinite)));
  const move = barrierField(walls);
  const east = move([x, z, "chapel"], 30, 0);
  assert.ok(Math.abs(east[0] - (plan.glassEnd - 0.34)) < 0.015);
  const west = move(east, -31, 0);
  assert.ok(Math.abs(west[0] - (plan.altar + plan.platform + 0.34)) < 0.015);
  assert.ok(Math.abs(west[1]) < 0.02);
  assert.ok(move([1, 0, "chapel"], 0, -6)[1] > -1, "chair blocks side movement");
  assert.ok(move([10, 0, "chapel"], 0, 6)[1] < plan.halfWidth, "entry wall bounds movement");
  const ray = new THREE.Raycaster(
    new THREE.Vector3(east[0], 1.63, 0),
    new THREE.Vector3(-1, 0, 0),
    0,
    east[0] - west[0],
  );
  assert.equal(ray.intersectObject(group).length, 0);
  for (const mesh of group.children) {
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(mesh.geometry.attributes.color.array.every(Number.isFinite));
  }
});

import { makeLobby } from "./campus/inside/lobbies.mjs";
import { graph, distance, sheets } from "./campus/inside/navigation.mjs";
import buildings from "./campus/inside/buildings.json" with { type: "json" };
import routes from "./campus/inside/routes.json" with { type: "json" };
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const { nodes, edges, stops } = routes;
const network = graph({ ...routes, levels: sheets });

test("Inside MIT • all stops have a campus code and a plan, switches stay in one building", () => {
  const codes = new Set(buildings.map((b) => b.id)),
    seen = new Set();
  assert.equal(codes.size, 170);
  assert.equal(codes.size, buildings.length);
  assert.equal(Object.keys(stops).length, 38);
  const ids = Object.keys(nodes);
  for (const [a, b, source] of edges) {
    const key = [a, b].sort().join("-");
    assert(!seen.has(key));
    seen.add(key);
    assert.notEqual(a, b);
    const p = nodes[a],
      q = nodes[b];
    assert(p && q);
    assert.equal(p[2] !== q[2], source === "link");
    if (source === "link") {
      assert(p[3]);
      assert.equal(p[3], q[3]);
      assert(distance(p, q) < 21);
    } else {
      assert(distance(p, q) > 1);
      assert(["tunnel", "basement", "main", "bridge"].includes(source));
      assert.equal(p[2] === "lower", ["tunnel", "basement"].includes(source));
    }
  }
  for (const id of ids) assert(network.near.get(id).length > 0);
  const totals = {},
    isolated = [];
  for (const [b, levels] of Object.entries(stops)) {
    assert(codes.has(b));
    for (const [sheet, id] of Object.entries(levels)) {
      assert.deepEqual(nodes[id].slice(2), [sheet, b]);
      totals[sheet] = (totals[sheet] || 0) + 1;
      if (!network.route(nodes.m7, id)) isolated.push(id);
    }
  }
  assert.deepEqual(totals, { lower: 33, main: 31, north2: 18, upper2: 33, upper3: 31, upper4: 27 });
  assert.deepEqual(isolated.sort(), ["t24", "m24", "u24", "v24", "w24", "u33"].sort());
});

test("Inside MIT • a continuous Infinite Corridor leads to the Stata tunnels", () => {
  const infinite = ["m7door", "m7", "m3", "m10", "m4", "m8"];
  let length = 0;
  for (let i = 1; i < infinite.length; i++) {
    const from = infinite[i - 1],
      to = infinite[i];
    assert(network.near.get(from).some((e) => e.id === to));
    length += distance(nodes[from], nodes[to]);
  }
  assert(Math.abs(length - 775 * 0.3048) < 3);
  assert(network.route(nodes.m7, "u31").includes(nodes.u37w));
  const route = network.route(nodes.t10, "t32");
  assert(route.every((p) => p[2] === "lower"));
  assert(route.includes(nodes.t8));
  const under = edges.filter((e) => e[2] === "tunnel");
  const meters = under.reduce((s, [a, b]) => s + distance(nodes[a], nodes[b]), 0);
  assert(Math.abs(meters - 3350) < 15);
  const connected = new Set(["t32"]);
  for (const node of connected)
    for (const [a, b] of under) {
      if (a === node) connected.add(b);
      if (b === node) connected.add(a);
    }
  assert(under.every(([a, b]) => connected.has(a) && connected.has(b)));
});

test("Inside MIT • the three rooms have open sight lines and finite, batched geometry", () => {
  const openings = {
    7: [
      [0, 0, 9.7, 0],
      [0, 0, 0, -9.7],
      [0, 0, 0, 9.7],
      [-26, 0.85, -11, 0.85],
      [-11, 0.85, -3, 0],
    ],
    10: [
      [-11.7, -2.1, 11.7, -2.1],
      [0, 0, 0, -4.3],
    ],
    32: [
      [-22.7, 0, 22.7, 0],
      [0, 0, 0, 5.2],
    ],
  };
  for (const n of [7, 10, 32]) {
    const group = makeLobby(THREE, n);
    assert.equal(group.children.length, 1);
    const mesh = group.children[0];
    for (const attr of Object.values(mesh.geometry.attributes)) assert(attr.array.every(Number.isFinite));
    for (const [x, z, u, v] of openings[n]) {
      const p = new THREE.Vector3(x, n === 7 && x < -15 ? -1.25 : 1.63, z);
      const q = new THREE.Vector3(u, 1.63, v);
      const length = p.distanceTo(q);
      const ray = new THREE.Raycaster(p, q.sub(p).normalize(), 0, length);
      assert.equal(
        ray.intersectObject(mesh).length,
        0,
        JSON.stringify({ n, x, z, u, v, point: ray.intersectObject(mesh)[0]?.point }),
      );
    }
  }
});

test("Inside MIT • the shipped assets match the stamped page", () => {
  const read = (name) => readFileSync(new URL("../campus/" + name, import.meta.url));
  const html = read("inside.html").toString();
  for (const name of ["inside.js", "inside.css"]) {
    const stamp = createHash("sha256").update(read(name)).digest("hex").slice(0, 12);
    assert(html.includes(name + "?v=" + stamp));
  }
  assert(read("mit-atlas.pdf").toString("ascii", 0, 4) === "%PDF");
  assert.equal(read("mit-coverage.csv").toString().trim().split("\n").length, buildings.length + 1);
  assert(read("W15.svg").toString().includes("MIT Chapel"));
});

import studies from "./campus/inside/studies.json" with { type: "json" };

test("Inside MIT • each visitor plan has a directory entry, vector drawing and coverage record", () => {
  const read = (name) => readFileSync(new URL("../campus/" + name, import.meta.url), "utf8");
  const csv = read("mit-coverage.csv").split("\n");
  const codes = Object.keys(studies);
  assert.equal(new Set([...codes, ...Object.keys(stops)]).size, 122);
  assert.equal(codes.length, 94);
  assert(csv[0].includes("supplementary_study"));
  for (const id of codes) {
    assert(buildings.some((b) => b.id === id));
    assert(csv.some((row) => row.startsWith(id + ",") && row.includes("," + studies[id] + ",")));
    const svg = read(id + ".svg");
    assert.match(svg, /<title[ >]/);
    assert.match(svg, /<desc[ >]/);
    assert.doesNotMatch(svg, /<(?:image|script|foreignObject)\b/i);
  }
});

import { interiors, byCode } from "./campus/inside/places.mjs";
import { makeComputing } from "./campus/inside/computing.mjs";

test("Each separate 3D scene has one drawing and a distinct stop in the exported index", () => {
  const rows = readFileSync(new URL("../campus/mit-coverage.csv", import.meta.url), "utf8").split("\n");
  assert.equal(byCode.size, Object.keys(interiors).length);
  for (const [code, id] of byCode) {
    assert(studies[code]);
    assert(!nodes[id]);
    assert(!stops[code]);
    assert(rows.find((row) => row.startsWith(code + ",")).includes("," + studies[code] + "," + id + ","));
  }
});

test("45 • Both stairs reach the upper level, the bench stays on the ground", () => {
  const room = makeComputing(THREE),
    { start, grade, walls } = room.userData;
  const move = barrierField(walls),
    startAt = [start[0], start[1], "computing"];
  assert(room.children[0].geometry.attributes.position.array.every(Number.isFinite));
  const bench = move(startAt, 0, -21);
  assert(bench[1] > -2.25 && bench[1] < -1.8);
  assert.equal(grade(...bench), 0);
  for (const side of [-1, 1]) {
    let p = move(startAt, side * 4.4, 0);
    let y = 0;
    for (let i = 0; i < 240; i++) {
      p = move(p, 0, -0.1);
      const h = grade(...p);
      assert(h >= y && h - y < 0.06);
      y = h;
    }
    assert(Math.abs(y - 6.8) < 0.001);
    assert(p[1] < -12);
  }
});

test("MIThenge clears Lobby 7's open doors and the street beyond, with both leaves visible", () => {
  const lobby = makeLobby(THREE, 7);
  const direction = new THREE.Vector3(-1, Math.tan(0.51 * Math.PI / 180), 0).normalize();
  const hits = z => new THREE.Raycaster(new THREE.Vector3(48, 1.63, z), direction, 0, 123)
    .intersectObject(lobby);
  for (const z of [-0.5, 0, 0.5]) assert.equal(hits(z).length, 0);
  for (const z of [-1.5, 1.5]) assert.ok(hits(z).some(hit => hit.point.x < -10.3 && hit.point.x > -12));
});

test("MIThenge keeps its westward bearing and angular size without moving the observer", () => {
  const sun = makeSun();
  assert.equal(sun.visible, false);
  assert.equal(sun.material.depthTest, true);
  assert.equal(sun.material.depthWrite, false);
  for (const x of [-26, 0, 50, 120, 225]) {
    const eye = Object.freeze({ x, y: 1.63, z: 0.48 });
    positionSun(sun, eye);
    const distance = eye.x - sun.position.x;
    assert.ok(distance > 0);
    assert.equal(sun.position.z, eye.z);
    assert.ok(Math.abs(Math.atan2(sun.position.y - eye.y, distance) * 180 / Math.PI - 0.51) < 1e-8);
    assert.ok(Math.abs(Math.atan2(sun.scale.x / 12, distance) * 180 / Math.PI - 0.267) < 1e-8);
  }
  sun.geometry.dispose();
  sun.material.dispose();
});

test("MIThenge is available only along the first-floor Infinite Corridor", () => {
  assert.ok(inInfiniteCorridor([50, 0, "main"], 225));
  for (const pos of [[10, 0, "main"], [50, 3, "main"], [228, 0, "main"], [50, 0, "lower"], [50, 0, "chapel"]])
    assert.equal(inInfiniteCorridor(pos, 225), false);
});
