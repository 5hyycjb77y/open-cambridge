// shop.test.mjs: run with `node --test shop.test.mjs`. MIT.
import test from "node:test";
import assert from "node:assert/strict";
import { storefront } from "./shop.js";
const HEX = /^#[0-9a-f]{6}$/;
function run(p) {
  const boxes = [],
    panes = [];
  const res = storefront(
    p,
    (x, y, z, w, h, d, c) => boxes.push({ x, y, z, w, h, d, c }),
    (x, y, z, w, h, c) => panes.push({ x, y, z, w, h, c }),
  );
  return { boxes, panes, res };
}
function fights(boxes, panes) {
  const faces = [];
  for (const b of boxes) {
    const lo = [b.x - b.w / 2, b.y - b.h / 2, b.z - b.d / 2],
      hi = [b.x + b.w / 2, b.y + b.h / 2, b.z + b.d / 2];
    for (let ax = 0; ax < 3; ax++)
      for (const s of [-1, 1]) {
        if (ax === 2 && s === -1) continue;
        const o = [0, 1, 2].filter((a) => a !== ax);
        faces.push({ ax, s, v: s > 0 ? hi[ax] : lo[ax], r: o.map((a) => [lo[a], hi[a]]), o, self: b });
      }
  }
  const buried = (f) =>
    boxes.some((b) => {
      if (b === f.self) return false;
      const lo = [b.x - b.w / 2, b.y - b.h / 2, b.z - b.d / 2],
        hi = [b.x + b.w / 2, b.y + b.h / 2, b.z + b.d / 2];
      return (
        lo[f.ax] < f.v - 1e-6 &&
        f.v + 1e-6 < hi[f.ax] &&
        f.o.every((a, k) => f.r[k][0] >= lo[a] - 1e-9 && f.r[k][1] <= hi[a] + 1e-9)
      );
    });
  const vis = faces.filter((f) => !buried(f));
  for (const q of panes)
    vis.push({
      ax: 2,
      s: 1,
      v: q.z,
      r: [
        [q.x - q.w / 2, q.x + q.w / 2],
        [q.y - q.h / 2, q.y + q.h / 2],
      ],
    });
  const bad = [];
  for (let i = 0; i < vis.length; i++)
    for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i],
        b = vis[j];
      if (
        a.ax === b.ax &&
        a.s === b.s &&
        Math.abs(a.v - b.v) < 1e-5 &&
        a.r.every((ra, k) => Math.min(ra[1], b.r[k][1]) - Math.max(ra[0], b.r[k][0]) > 1e-4)
      )
        bad.push([a, b]);
    }
  return bad;
}
export function cases() {
  const out = [];
  let seed = 1;
  for (const year of [1890, 1915, 1928, 1955, 1965, 1978, 1992, 2015])
    for (const kind of ["wood", "brick", "stucco", "glass", "metal", ""])
      for (const door of [true, false])
        for (const [width, height] of [
          [7, 8],
          [7, 14],
          [9.5, 10.5],
          [12, 11],
          [15, 8],
          [15, 14],
          [8.3, 12.7],
        ])
          out.push({
            width,
            height,
            year,
            kind,
            door,
            seed: seed++,
            accent: ["#2f4a3a", "#7a2430", "#22385c", "#3b3530"][seed % 4],
          });
  return out;
}
test("budgets, bounds, depth envelope, colours, no coplanar overlaps", () => {
  let n = 0,
    maxB = 0,
    maxP = 0,
    z = 0;
  for (const p of cases()) {
    const { boxes, panes, res } = run(p);
    n++;
    maxB = Math.max(maxB, boxes.length);
    maxP = Math.max(maxP, panes.length);
    assert.ok(boxes.length <= 38 && panes.length <= 6 && panes.length >= 2, JSON.stringify(p));
    for (const b of [...boxes, ...panes.map((q) => ({ ...q, d: 0 }))]) {
      const y0 = b.y - b.h / 2,
        z1 = b.z + b.d / 2;
      assert.ok(b.x - b.w / 2 >= -p.width / 2 - 1e-9 && b.x + b.w / 2 <= p.width / 2 + 1e-9, "x");
      assert.ok(y0 >= -1e-9 && b.y + b.h / 2 <= p.height + 1e-9, "y");
      assert.ok(b.z - b.d / 2 > 0 && z1 <= 1.7 + 1e-9, "z");
      if (y0 < 7.5 - 1e-9)
        assert.ok(z1 <= 0.42 + 1e-9, `low depth ${z1} at y ${y0} ${JSON.stringify(p)}`);
      assert.match(b.c, HEX);
    }
    const f = fights(boxes, panes);
    z += f.length;
    assert.equal(
      f.length,
      0,
      "coplanar " + JSON.stringify(p) + " " + JSON.stringify(f[0]?.map((x) => [x.ax, x.s, x.v])),
    );
    if (p.door)
      assert.ok(
        panes.some((q) => q.z < 0.1 && q.y - q.h / 2 < 2),
        "door glass",
      );
  }
  console.log(`${n} cases, max ${maxB} boxes, max ${maxP} panes, coplanar overlaps ${z}`);
});
test("eras, determinism, variation, accent use", () => {
  const eras = new Set(
    ["1910|wood", "1962|brick", "2010|glass", "1930|brick"].map((k) => {
      const [year, kind] = k.split("|");
      return run({ width: 11, height: 11, year: +year, kind, door: true, seed: 1 }).res.era;
    }),
  );
  assert.deepEqual([...eras].sort(), ["glass", "midcentury", "prewar"]);
  const sig = (p) => JSON.stringify(run(p).boxes);
  const base = { width: 11, height: 12, year: 1915, kind: "wood", door: true, accent: "#7a2430" };
  assert.equal(sig({ ...base, seed: 5 }), sig({ ...base, seed: 5 }));
  const v = new Set();
  for (let s = 0; s < 30; s++) v.add(sig({ ...base, seed: s }));
  assert.ok(v.size >= 10, `${v.size} variants`);
  assert.ok(run({ ...base, seed: 2 }).boxes.some((b) => b.c === "#7a2430"));
  console.log(`eras ${[...eras].join(", ")}; ${v.size} distinct prewar variants from 30 seeds`);
});
test("door flag: no door means no door glass", () => {
  const { panes } = run({ width: 10, height: 11, year: 1920, kind: "wood", door: false, seed: 3 });
  assert.ok(!panes.some((q) => q.z < 0.1 && q.y - q.h / 2 < 2));
});

import { shopEvidence, shopWall, relief } from "./frontage.js";
import * as T from "three";

function example() {
  const b = [
    "fixture",
    24,
    "BLDG",
    [],
    9,
    [[0, 99]],
    null,
    ["brick", "RETAIL-STORE", 2, 1925],
    ["flat", "gravel", null, "single"],
  ];
  Object.assign(b, {
    residential: false,
    use: "Commercial",
    address: "10 Test St",
    box: [-16, 0, 16, 32],
  });
  const streets = { paths: [["Test St", [-800, -235, 800, -235]]] };
  const reg = { nx: 0, ny: 1, min: -16, max: 16, hi: 24, cut: 24, band: 11.6, lo: 0 };
  const a = [-16, 0, 0],
    d = [16, 0, 0],
    c = [16, 0, 24],
    e = [-16, 0, 24];
  const faces = [
    [[a, d, c], [-16, 16, 16], reg],
    [[a, c, e], [-16, 16, -16], reg],
  ];
  const style = {
    kind: "brick",
    trim: "#eee6db",
    accent: "#553030",
    seed: 41,
    year: 1925,
    style: "RETAIL-STORE",
  };
  return { b, reg, faces, streets, style, planes: new Map([[reg, faces]]) };
}
test("requires retail evidence and a compatible use, even when the address matches", () => {
  const { b } = example();
  assert(shopEvidence(b));
  for (const use of [
    "Residential",
    "Office",
    "Industrial",
    "Hotel",
    "Higher Education",
    "Residential with Commercial",
  ]) {
    b.use = use;
    assert(!shopEvidence(b));
  }
  b.use = "Commercial";
  for (const kind of ["BANK", "OFFICE", "COM-GRGE-SVC", "MIX NBHD CTR W/RES", "APARTMENTS", null]) {
    b[7][1] = kind;
    assert(!shopEvidence(b));
  }
  b.use = "Residential with Ground Floor Commercial";
  b[7][1] = "MIX NBHD CTR W/RES";
  assert(shopEvidence(b));
  b[5][0][1] = 82;
  assert(!shopEvidence(b));
  b[5][0][1] = 99;
  b[8] = null;
  assert(!shopEvidence(b));
});
test("requires a complete, street-facing ground wall with room for the full canopy", () => {
  const { b, reg, faces, streets, style, planes } = example();
  const select = () => shopWall(b, planes, faces, streets, style);
  assert.equal(select().count, 3);
  b.address = "20 Other St";
  assert.equal(select(), undefined);
  b.address = "10 Test St";
  reg.max = 60;
  assert.equal(select(), undefined);
  reg.max = 16;
  reg.lo = 3;
  assert.equal(select(), undefined);
  reg.lo = 0;
  planes.set(reg, faces.slice(0, 1));
  assert.equal(select(), undefined);
  planes.set(reg, faces);
  const side = { paths: [["Test St", [300, -550, 300, 550]]] };
  assert.equal(shopWall(b, planes, faces, side, style), undefined);
  const blocked = { ...streets, roads: [[[42, -10, 44, -10, 44, -280, 42, -280]]] };
  assert.equal(shopWall(b, planes, faces, blocked, style), undefined);
});
test("one door and distinct shop panes, upper windows retained and counted separately", () => {
  const { b, faces, streets, style } = example();
  const group = new T.Group(),
    mat = new T.MeshLambertMaterial(),
    item = { mat };
  const render = relief(group, { solid: item, glass: item, brick: item });
  const windows = render.building(b, faces, 2, null, style, 20, streets);
  render.flush();
  assert.equal(b.shop.doors, 1);
  assert.equal(b.shop.bays, 3);
  assert(windows > 0);
  const panes = group.children.find((m) => m.name === "Glazing");
  assert.equal(panes.count, b.shop.panes + 2 * windows);
  assert(panes.userData.instances.every((i) => i === 9));
  b.shop = null;
  render.building(
    b,
    faces,
    2,
    { reg: faces[0][2], u: 0, v: -1, center: 0, radius: 3, top: 9 },
    style,
    10,
    streets,
  );
  assert.equal(b.shop, null);
  for (const m of group.children) {
    m.geometry.dispose();
    m.dispose();
  }
  mat.dispose();
});

import { addEntry } from "./entry.js";
test("a zero placeholder or overlapping parcel labels suppress the house plate", () => {
  const site = {
    X: 0,
    Y: 0,
    u: 1,
    v: 0,
    l: -2.35,
    r: 2.35,
    width: 4.3,
    top: 8.7,
    depth: 1.6,
    landing: 1.6,
    posts: false,
    roof: 0,
    count: 0,
    base: 0.86,
    leaves: 1,
    bays: [],
    offset: 0,
    half: 2,
    run: 0,
  };
  const { b } = example();
  b.residential = true;
  b.use = "Residential";
  b[7][1] = "CONVENTIONAL";
  b[5] = [[1, 100]];
  const measure = (address) => {
    b.address = address;
    const group = new T.Group(),
      mesh = addEntry({ row: b[4], b, group, site });
    const count = mesh.geometry.index.count;
    mesh.geometry.dispose();
    return count;
  };
  const none = measure("");
  assert.equal(measure("0 Blanchard Rd"), none);
  assert.equal(measure("12-14 Test St"), none);
  assert(measure("12 Test St") > none);
  b[5].push([2, 0]);
  assert.equal(measure("12 Test St"), none);
});
