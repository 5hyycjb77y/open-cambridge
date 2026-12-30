import assert from "node:assert/strict";
import test from "node:test";
import { readCity } from "./context.js";
import { insidePolygon } from "./footprint.mjs";
import { readFileSync } from "node:fs";
import { Group, Matrix4, MeshLambertMaterial } from "three";
import { drawPerimeters } from "./perimeters.js";
import { gateOpenings, gates } from "./neighborhood-gates.mjs";
import { studies as dewolfe } from "./district-dewolfe.mjs";
import { studies as harvard } from "./neighborhood-harvard.mjs";
import { studies as mid } from "./neighborhood-mid.mjs";
import { studies as tech } from "./neighborhood-tech.mjs";
import { studies as west } from "./neighborhood-west.mjs";
import { auburnOffice } from "./shopfronts/auburn-office.mjs";
import { hancock } from "./shopfronts/hancock.mjs";
import { studies as civic } from "./civic/index.mjs";
import { brickShops } from "./shopfronts/spinelli-brick.mjs";
import { moulton } from "./shopfronts/moulton.mjs";
import { kiosk } from "./shopfronts/kiosk.mjs";
import { mansard } from "./neighborhood-east-mansard.mjs";
import { mason } from "./neighborhood-east-mason.mjs";
import { thingvalla } from "./neighborhood-east-thingvalla.mjs";
import { jeffersonFive } from "./neighborhood-east-jefferson.mjs";
import { hamilton } from "./neighborhood-east-hamilton.mjs";
import { prospect } from "./neighborhood-east-prospect.mjs";
import { otisDormers } from "./neighborhood-east-otis-dormers.mjs";
import { websterCorner } from "./neighborhood-east-webster-corner.mjs";
import { elmBay } from "./neighborhood-east-elm-bay.mjs";
const studies = { ...elmBay, ...websterCorner, ...otisDormers, ...prospect, ...hamilton, ...mason, ...thingvalla, ...jeffersonFive, ...mansard, ...civic, ...mid, ...harvard, ...tech, ...west, ...dewolfe, ...auburnOffice, ...hancock, ...brickShops, ...moulton, ...kiosk };

test("Only the front house at Thingvalla opens the mapped fence at its stairs", () => {
  const { path } = gates.find(g => g.id === 6284);
  const apply = gateOpenings(new Set([18018]), gates);
  const [west, east] = apply(6284, "FENCE", path);
  assert.deepEqual(west.slice(0, 4), path.slice(0, 4));
  assert.deepEqual(east.slice(2), path.slice(4));
  const gap = Math.hypot(west.at(-2) - east[0], west.at(-1) - east[1]) / 10;
  assert.ok(gap > 9.5 && gap < 9.54);
  assert.equal(apply(6284, "FENCE", path.with(0, path[0] + 1)), undefined);
  assert.equal(apply(6284, "WALL", path), undefined);
  assert.equal(apply(6283, "FENCE", path), undefined);
  assert.equal(gateOpenings(new Set([18019]), gates), undefined);
});

test("The timber screen at 229 Elm replaces only the long street segment of fence 198", () => {
  const [{ id, path }] = gates.filter(g => g.row === 6727);
  assert.equal(id, 198);
  const apply = gateOpenings(new Set([6727]), gates);
  const [left, boards, right] = apply(id, "FENCE", path);
  assert.deepEqual([left, right], [path.slice(0, 6), path.slice(6)]);
  assert.deepEqual(boards.slice(), path.slice(4, 8));
  assert.equal(boards.horizontalBoards, true);
  assert.equal(path.horizontalBoards, undefined);
  const fence = { walls: [], fences: [[id, "FENCE", 0, path]] };
  const render = split => {
    const group = new Group();
    const mat = new MeshLambertMaterial();
    drawPerimeters(group, fence, 4346, -2102, { solid: { mat } }, null, split);
    const [mesh] = group.children;
    assert.equal(mesh.name, "Mapped fences, hedges and walls");
    assert.equal(mesh.userData.instances, undefined);
    const pieces = Array.from({ length: mesh.count }, (_, i) => {
      const m = new Matrix4();
      mesh.getMatrixAt(i, m);
      return m.elements;
    });
    mesh.geometry.dispose();
    mat.dispose();
    return pieces;
  };
  const original = render();
  const illustrated = render(apply);
  const slats = illustrated.filter(m => Math.hypot(m[0], m[2]) > 25);
  assert.equal(slats.length, 6);
  for (const [i, m] of slats.entries()) {
    assert.ok(Math.abs(m[12] - (path[4] + path[6]) / 20) < .05);
    assert.ok(Math.abs(m[14] + (path[5] + path[7]) / 20) < .05);
    assert.ok(Math.abs(m[13] - (.668 + i * .53)) < .001);
  }
  assert.notDeepEqual(illustrated, original);
  assert.deepEqual(render(gateOpenings(new Set([6674, 811]), gates)), original);
  assert.deepEqual(render(apply), illustrated);
  assert.equal(apply(id, "FENCE", path.with(6, path[6] + 1)), undefined);
  assert.equal(apply(id, "WALL", path), undefined);
  assert.equal(gateOpenings(new Set([6674, 811]), gates)?.(id, "FENCE", path), undefined);
});

test("The steps at 64 Otis reach the sidewalk between two retained runs of fence", () => {
  const [{ id, path }] = gates.filter(g => g.row === 5764);
  const apply = gateOpenings(new Set([5764]), gates);
  const [a, b] = apply(id, "FENCE", path);
  assert.equal(id, 2891);
  assert.deepEqual(a.slice(0, 2), path.slice(0, 2));
  assert.deepEqual(b.slice(-2), path.slice(-2));
  const gap = Math.hypot(a[2] - b[0], a[3] - b[1]) / 10;
  assert.ok(gap > 6.9 && gap < 7);
  assert.equal(apply(id, "FENCE", path.with(2, path[2] + 1)), undefined);
  assert.equal(apply(id, "WALL", path), undefined);
  assert.equal(gateOpenings(new Set([5702]), gates)?.(id, "FENCE", path), undefined);
});

test("The two low walls beside the split stair at 190 Prospect stop at the garden path", () => {
  const cuts = gates.filter(g => g.row === 5577);
  assert.deepEqual(cuts.map(g => g.id), [5333,5334]);
  const split = gateOpenings(new Set([5577]), gates);
  for (const { id, path } of cuts) {
    assert.deepEqual(split(id, "WALL", path), []);
    assert.equal(split(id, "FENCE", path), undefined);
    assert.equal(split(id, "WALL", path.with(1, 0)), undefined);
    assert.equal(gateOpenings(new Set([5489,5600]), gates)?.(id, "WALL", path), undefined);
  }
  const [a,b] = cuts.map(g => g.path);
  assert.ok(Math.hypot(a[2]-b[0], a[3]-b[1]) > 48);
});

test("Only the four garden partitions meeting the Hamilton lean-tos replace their iron spans", () => {
  const runs = gates.filter(g => g.row === 4579);
  const split = gateOpenings(new Set([4579]), gates);
  assert.deepEqual(runs.map(g => g.id), [3330, 5755, 5756, 14808]);
  for (const { id, path } of runs) {
    assert.deepEqual(split(id, "FENCE", path), id === 3330 ? [path.slice(0, 6)] : []);
    assert.equal(split(id, "FENCE", path.with(-1, 0)), undefined);
    assert.equal(split(id, "HEDGE", path), undefined);
    assert.equal(gateOpenings(new Set([4554, 4591]), gates)?.(id, "FENCE", path), undefined);
  }
});

test("The path at 4 Mason crosses the bend without widening either opening at 12", () => {
  const [{ id, path }] = gates.filter(g => g.row === 1169);
  const apply = (...rows) => gateOpenings(new Set(rows), gates)(id, "FENCE", path);
  const pair = apply(8245), single = apply(1169), all = apply(8245, 1169);
  assert.equal(id, 17759);
  assert.equal(pair.length, 3);
  assert.equal(single.length, 2);
  assert.equal(all.length, 4);
  assert.deepEqual(all.slice(2), pair.slice(1));
  assert.deepEqual(all[0], single[0]);
  assert.deepEqual(all[1].slice(0, 2), single[1].slice(0, 2));
  assert.deepEqual(all[1].slice(-2), pair[0].slice(-2));
  const along = ([x, y]) => (x / 10 + 3199.382) * -0.99968 + (y / 10 + 703.088) * 0.02522;
  assert.ok(along(single[0].slice(-2)) > 5.8 && along(single[1]) < 1.1);
  const split = gateOpenings(new Set([1169]), gates);
  assert.equal(split(id, "FENCE", path.with(-1, 0)), undefined);
  assert.equal(split(id, "HEDGE", path), undefined);
  assert.equal(apply(777), undefined);
});

test("the wall at 186 ends beside the kiosk door only when the study is present", () => {
  const [{id, path}] = gates.filter(g => g.row === 777);
  const split = gateOpenings(new Map([[777, kiosk[777]]]), gates);
  assert.equal(id, 1132);
  const [run] = split(id, "RETWALL", path);
  assert.deepEqual(run.slice(0, 6), path.slice(0, 6));
  assert.ok(Math.abs(run[6] - 90157.42) < 0.001 && Math.abs(run[7] + 22031.96) < 0.001);
  assert.equal(split(id, "WALL", path), undefined);
  assert.equal(split(id, "RETWALL", path.with(1, path[1]+1)), undefined);
  assert.equal(gateOpenings(new Map([[5155, hancock[5155]]]), gates)(id, "RETWALL", path), undefined);
});

test("the Moulton rails follow four fences and only the matching wall of the switchback", () => {
  const lines = gates.filter(({row}) => row in moulton);
  assert.deepEqual(lines.map(({id}) => id), [6567, 9054, 9055, 9056, 9057]);
  for (const {row, id, path} of lines) {
    const type = row === 12324 ? "WALL" : "FENCE";
    const single = gateOpenings(new Map([[row, moulton[row]]]), gates);
    const other = row === 12324 ? 12450 : 12324;
    assert.deepEqual(single(id, type, path), []);
    assert.equal(single(id, type === "WALL" ? "FENCE" : "WALL", path), undefined);
    assert.equal(single(id, type, path.with(-1, path.at(-1) + 1)), undefined);
    assert.equal(gateOpenings(new Map([[other, moulton[other]]]), gates)(id, type, path), undefined);
  }
});

test("only 30 Spinelli lifts the two complete deck rails", () => {
  const split = gateOpenings(new Map([[12470, brickShops[12470]]]), gates);
  const other = gateOpenings(new Map([[5155, hancock[5155]]]), gates);
  const deck = gates.filter(g => g.row === 12470 && g.segment === 0);
  assert.deepEqual(deck.map(g => g.id), [17915, 17916]);
  for (const {id, path} of deck) {
    assert.deepEqual(split(id, "FENCE", path), []);
    assert.equal(split(id, "FENCE", path.with(5, path[5] + 1)), undefined);
    assert.equal(split(id, "WALL", path), undefined);
    assert.equal(other(id, "FENCE", path), undefined);
  }
});

test("the Parsons stair retains the cross fence and both hedges", () => {
  const {id, path} = gates.find(g => g.id === 11496);
  const split = gateOpenings(new Map([[7717, civic[7717]]]), gates);
  assert.deepEqual(split(id, "FENCE", path), [path.slice(0, 4)]);
  const run = gates.find(g => g.id === 10417);
  const east = split(run.id, "FENCE", run.path);
  assert.equal(east.length, 1);
  assert.deepEqual(east[0].slice(2), run.path.slice(4));
  assert.ok(Math.abs(east[0][0] - (-60979 + .37 * 1031)) < 1e-6);
  assert.equal(split(run.id, "FENCE", run.path.with(7, 0)), undefined);
  for (const hedge of [22050, 22051]) assert.equal(split(hedge, "HEDGE", path), undefined);
  assert.equal(split(id, "FENCE", path.with(4, path[4] + 1)), undefined);
  assert.equal(gateOpenings(new Map([[6069, civic[6069]]]), gates)(id, "FENCE", path), undefined);
});

test("Marsh Post keeps the river fence, the south fence and the service pen", () => {
  const cuts = gates.filter((g) => g.row === 6069);
  assert.equal(cuts.length, 3);
  const [{ id, path }, , short] = cuts;
  const split = gateOpenings(new Map([[6069, civic[6069]]]), gates);
  assert.deepEqual(split(id, "FENCE", path), [path.slice(0,6)]);
  assert.deepEqual(split(short.id, "FENCE", short.path), []);
  assert.equal(split(16656, "FENCE", path), undefined);
  assert.equal(split(id, "FENCE", path.with(0,path[0]+1)), undefined);
  assert.equal(gateOpenings(new Map([[5155, {}]]), gates)(id, "FENCE", path), undefined);
});

test("the Broadway approach keeps the long run and its break beside the steps", () => {
  const [{id, path}] = gates.filter(g => g.row === 5452);
  const split = gateOpenings(new Map([[5452, mansard[5452]]]), gates);
  assert.equal(id, 1652);
  assert.deepEqual(split(id, "FENCE", path), []);
  assert.equal(split(1651, "FENCE", path), undefined);
  assert.equal(split(id, "FENCE", path.with(2, path[2] + 1)), undefined);
  assert.equal(split(id, "WALL", path), undefined);
  assert.equal(gateOpenings(new Map([[5155, hancock[5155]]]), gates)(id, "FENCE", path), undefined);
});

test("the Hancock pickets replace only the photographed front section", () => {
  const [{id, path}] = gates.filter(g => g.row === 5155);
  const split = gateOpenings(new Map([[5155, hancock[5155]]]), gates);
  assert.deepEqual(split(id, "FENCE", path), [path.slice(2)]);
  assert.equal(split(id, "FENCE", path.with(0, path[0] - 1)), undefined);
  assert.equal(split(15118, "FENCE", path), undefined);
  assert.equal(split(id, "WALL", path), undefined);
  assert.equal(gateOpenings(new Map([[8198, {}]]), gates)(id, "FENCE", path), undefined);
});

test("625 Mt Auburn only replaces the two long picket runs beside the bridge", () => {
  const found = gates.filter((g) => g.row === 8198);
  assert.equal(found.length, 2);
  const split = gateOpenings(new Map([[8198, auburnOffice[8198]]]), gates);
  for (const { id, path } of found) {
    assert.deepEqual(split(id, "FENCE", path), [id === 8645 ? path.slice(0, 4) : path.slice(2)]);
    assert.equal(split(id, "FENCE", path.with(0, path[0] + 1)), undefined);
    assert.equal(split(id, "RETWALL", path), undefined);
    assert.equal(gateOpenings(new Map([[3819, {}]]), gates)(id, "FENCE", path), undefined);
  }
});

test("break only identified fence spans and keep the original vertices and winding", () => {
  const path = Object.freeze([0, 0, 100, 0, 100, 80, 180, 80]);
  const cuts = [
    { row: 2, id: 3, path, segment: 0, from: 0.72, to: 1 },
    { row: 2, id: 3, path, segment: 1, from: 0, to: 0.5 },
    { row: 2, id: 3, path, segment: 2, from: 0.5, to: 0.75 },
  ];
  const apply = gateOpenings(new Map([[2, {}]]), cuts);
  assert.deepEqual(apply(3, "FENCE", path), [
    [0, 0, 72, 0],
    [100, 40, 100, 80, 140, 80],
    [160, 80, 180, 80],
  ]);
  assert.equal(apply(3, "RETWALL", path), undefined);
  assert.equal(apply(3, "HEDGE", path), undefined);
  assert.equal(apply(3, "FENCE", path.with(-1, 90)), undefined);
  assert.equal(apply(3, "FENCE", path.slice(0, -2)), undefined);
  assert.equal(apply(2, "FENCE", path), undefined);
  assert.equal(gateOpenings(new Map([[3, {}]]), cuts), undefined);
  assert.equal(gateOpenings(null, cuts), undefined);
});

test("each illustrated approach matches an existing perimeter in this snapshot", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (path) => new Response(readFileSync(new URL("../" + path, import.meta.url)));
  try {
    const { streets } = await readCity(),
      lines = [...streets.perimeters.fences, ...streets.perimeters.walls];
    const sites = new Map(Object.entries(studies).map(([row, study]) => [+row, study]));
    const split = gateOpenings(sites, gates);
    const segmentIds = new Map();
    for (const { row, id, kind: type = "FENCE", path, segment, from, to } of gates) {
      assert.ok(sites.has(row), "No study for row " + row);
      const where = [type, id, segment].join("/");
      const existing = segmentIds.get(where) ?? [];
      assert.ok(
        existing.every((g) => g.to <= from || g.from >= to),
        "Overlapping fence cuts " + where,
      );
      existing.push({ from, to });
      segmentIds.set(where, existing);
      assert.ok(Number.isInteger(segment) && segment >= 0 && 2 * segment + 3 < path.length);
      assert.ok(0 <= from && from < to && to <= 1);
      const hit = lines.filter(
        ([key, kind, , run]) =>
          key === id && kind === type && run.length === path.length && run.every((v, i) => v === path[i]),
      );
      assert.equal(hit.length, 1, "Changed survey line " + id);
      const original = hit[0][3].slice(),
        parts = split(id, type, hit[0][3]);
      assert.deepEqual(hit[0][3], original);
      const length = (run) =>
        run.reduce(
          (total, x, i) =>
            i % 2 || i < 2 ? total : total + Math.hypot(x - run[i - 2], run[i + 1] - run[i - 1]),
          0,
        );
      const ordinary = parts.filter(p => !p.horizontalBoards);
      const diff = length(original) - ordinary.reduce((total, p) => total + length(p), 0);
      const removed = gates
        .filter((gate) => gate.id === id && (gate.kind ?? "FENCE") === type)
        .reduce(
          (total, g) => total + length(g.path.slice(g.segment * 2, g.segment * 2 + 4)) * (g.to - g.from),
          0,
        );
      assert.ok(diff > 0 && Math.abs(diff - removed) < 1e-5);
    }
  } finally {
    globalThis.fetch = original;
  }
});

test("Building 5 clears the roads on its three frontages up to each mapped edge", async () => {
  const saved = globalThis.fetch;
  globalThis.fetch = async path => new Response(readFileSync(new URL("../" + path, import.meta.url)));
  try {
    const { streets } = await readCity();
    const apply = gateOpenings(new Set([18014]), gates);
    const off = gateOpenings(new Set([2811,2823]), gates);
    const road = (x,y) => [924,962].some(i => insidePolygon(streets.roads[i], x, y));
    for (const id of [6394,6397,6398,7430,7444,7445,8315]) {
      const [,kind,,path] = streets.perimeters.fences.find(r => r[0] === id);
      const runs = apply(id,kind,path);
      assert.equal(off?.(id,kind,path), undefined);
      assert.equal(apply(id,"WALL",path), undefined);
      assert.equal(apply(id,kind,path.with(0, path[0]+1)), undefined);
      assert.equal(runs.length === 0, id === 7430 || id === 7445);
      for (const run of runs) for (let k = 2; k < run.length; k += 2) {
        const [x,y,a,b] = run.slice(k-2,k+2);
        assert.ok(!road((x+a)/2,(y+b)/2));
      }
      for (const { segment, from, to } of gates.filter(g => g.row === 18014 && g.id === id)) {
        const [x,y,a,b] = path.slice(segment*2, segment*2+4);
        const onRoad = t => road(x+(a-x)*t, y+(b-y)*t);
        for (let k = 0; k < 64; k++) assert.ok(onRoad(from+(to-from)*(k+.5)/64));
        if (from > 0) assert.ok(!onRoad(from-.00001) && onRoad(from+.00001));
        if (to < 1) assert.ok(onRoad(to-.00001) && !onRoad(to+.00001));
      }
    }
  } finally {
    globalThis.fetch = saved;
  }
});

test("separate shared approaches retain the fence between the porches", () => {
  const path = Object.freeze([0, 0, 100, 0, 100, 80]);
  const cut = (row, from, to) => ({ row, id: 17, path, segment: 0, from, to });
  const cuts = [cut(5, 0.6, 0.8), cut(6, 0.1, 0.2)],
    sites = new Map([
      [5, {}],
      [6, {}],
    ]);
  const view = (g) => gateOpenings(sites, g)(17, "FENCE", path);
  assert.deepEqual(view(cuts), [
    [0, 0, 10, 0],
    [20, 0, 60, 0],
    [80, 0, 100, 0, 100, 80],
  ]);
  assert.equal(view([...cuts, cut(6, 0.1, 0.9)]), undefined);
  assert.deepEqual(view([cut(5, 0.1, 0.3), cut(5, 0.3, 0.7)]), [
    [0, 0, 10, 0],
    [70, 0, 100, 0, 100, 80],
  ]);
  sites.delete(5);
  assert.deepEqual(view(cuts), [
    [0, 0, 10, 0],
    [20, 0, 100, 0, 100, 80],
  ]);
});

test("the wire above the Edmunds drive stops at the same survey point as the original pickets", () => {
  const { id, path } = gates.find(g => g.id === 7133);
  const cut = gateOpenings(new Map([[3232, civic[3232]]]), gates);
  const [line] = cut(id, "FENCE", path);
  assert.deepEqual(line.slice(0, -2), path.slice(0, -2));
  assert.equal(line.at(-2), -56443 + .58 * 700);
  assert.equal(line.at(-1), 75367 + .58 * 15);
  assert.equal(cut(id, "WALL", path), undefined);
  assert.equal(cut(id, "FENCE", path.with(0, 0)), undefined);
  assert.equal(cut(8368, "FENCE", path), undefined);
  assert.equal(gateOpenings(new Map([[875, civic[875]]]), gates)?.(id, "FENCE", path), undefined);
});
