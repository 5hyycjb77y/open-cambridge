// details.test.js: run with `node --test details.test.js`. MIT.
import test from "node:test";
import assert from "node:assert/strict";
import { detailBay, belt } from "./details.js";

const STYLES = [
  "THREE-DECKER",
  "CONVENTIONAL",
  "VICTORIAN",
  "TWO-FAMILY",
  "OLD STYLE TWO FAMILY",
  "COLONIAL",
  "APARTMENTS",
  "ROW",
  "ROW-END",
  "TUDOR",
  "MULT-RESDNCE",
  "DUPLEX",
  "CONTEMPORARY",
  "MANSARD",
  "",
];
const KINDS = ["wood", "brick", "stone", "stucco", "metal", "glass"];
const YEARS = [1838, 1852, 1873, 1894, 1910, 1925, 1937, 1968, 0];
const HEX = /^#[0-9a-f]{6}$/;

function run(p) {
  const boxes = [],
    panes = [];
  const res = detailBay(
    p,
    (x, y, z, w, h, d, c) => boxes.push({ x, y, z, w, h, d, c }),
    (x, y, z, w, h, c) => panes.push({ x, y, z, w, h, c }),
  );
  return { boxes, panes, res };
}
function cases() {
  const out = [];
  let seed = 1;
  for (const style of STYLES)
    for (const kind of KINDS)
      for (const year of YEARS)
        for (const quality of [0, 1]) {
          const w = 3.2 + ((seed * 37) % 79) / 10,
            h = 6 + ((seed * 53) % 81) / 10;
          out.push({
            width: Math.min(11, w),
            height: Math.min(14, h),
            kind,
            style,
            year,
            story: seed % 3,
            levels: 3,
            seed: seed++,
            trim: "#f4f1e8",
            accent: "#2c3b33",
            front: seed % 2 === 0,
            quality,
          });
        }
  for (const width of [3.2, 11])
    for (const height of [6, 14])
      for (const kind of KINDS)
        for (const quality of [0, 1])
          out.push({
            width,
            height,
            kind,
            style: "VICTORIAN",
            year: 1880,
            story: 0,
            levels: 2,
            seed: 9,
            trim: "#fff",
            accent: "#123456",
            quality,
          });
  return out;
}
// faces of two boxes on the same plane, facing the same way, overlapping in area -> z-fighting
function fights(boxes, panes) {
  const faces = [];
  for (const b of boxes) {
    const lo = [b.x - b.w / 2, b.y - b.h / 2, b.z - b.d / 2],
      hi = [b.x + b.w / 2, b.y + b.h / 2, b.z + b.d / 2];
    for (let ax = 0; ax < 3; ax++)
      for (const s of [-1, 1]) {
        if (ax === 2 && s === -1) continue; // backs face the wall and are never seen
        const o = [0, 1, 2].filter((a) => a !== ax);
        faces.push({ ax, s, v: s > 0 ? hi[ax] : lo[ax], r: o.map((a) => [lo[a], hi[a]]), o, self: b });
      }
  }
  // a face buried inside another solid is never drawn, so it cannot flicker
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
  for (let i = faces.length - 1; i >= 0; i--) if (buried(faces[i])) faces.splice(i, 1);
  for (const q of panes)
    faces.push({
      ax: 2,
      s: 1,
      v: q.z,
      r: [
        [q.x - q.w / 2, q.x + q.w / 2],
        [q.y - q.h / 2, q.y + q.h / 2],
      ],
    });
  let n = 0;
  for (let i = 0; i < faces.length; i++)
    for (let j = i + 1; j < faces.length; j++) {
      const a = faces[i],
        b = faces[j];
      if (a.ax !== b.ax || a.s !== b.s || Math.abs(a.v - b.v) > 1e-5) continue;
      const ov = a.r.every((ra, k) => Math.min(ra[1], b.r[k][1]) - Math.max(ra[0], b.r[k][0]) > 1e-4);
      if (ov) n++;
    }
  return n;
}

test("every case: budgets, bounds, depth, colours, no coplanar overlaps", () => {
  let total = 0,
    maxNear = 0,
    maxMed = 0,
    zf = 0;
  for (const p of cases()) {
    const { boxes, panes, res } = run(p);
    total++;
    const maxB = p.quality === 0 ? 6 : 22;
    assert.ok(boxes.length <= maxB, `${boxes.length} boxes for ${JSON.stringify(p)}`);
    assert.ok(boxes.length >= (p.quality === 0 ? 4 : 6));
    assert.equal(panes.length, 2);
    assert.equal(res.boxes, boxes.length);
    if (p.quality === 0) maxMed = Math.max(maxMed, boxes.length);
    else maxNear = Math.max(maxNear, boxes.length);
    const W = p.width,
      H = p.height;
    for (const b of [...boxes, ...panes.map((q) => ({ ...q, d: 0 }))]) {
      assert.ok(b.x - b.w / 2 >= -W / 2 - 1e-9 && b.x + b.w / 2 <= W / 2 + 1e-9, "x bounds");
      assert.ok(b.y - b.h / 2 >= -1e-9 && b.y + b.h / 2 <= H + 1e-9, "y bounds");
      assert.ok(b.z - b.d / 2 > 0 && b.w > 0 && b.h > 0, "depth/size");
      assert.match(b.c, HEX);
    }
    const f = fights(boxes, panes);
    zf += f;
    assert.equal(f, 0, `coplanar overlap in ${JSON.stringify(p)}`);
  }
  console.log(
    `bays: ${total} cases, max near ${maxNear} boxes, max medium ${maxMed} boxes, coplanar overlaps ${zf}`,
  );
});

test("deterministic per seed, varied across seeds and styles", () => {
  const base = {
    width: 6,
    height: 9,
    kind: "wood",
    style: "THREE-DECKER",
    year: 1905,
    story: 1,
    levels: 3,
    trim: "#f2efe6",
    accent: "#30403a",
    quality: 1,
  };
  const sig = (p) =>
    JSON.stringify(
      run(p).boxes.map((b) =>
        [b.x, b.y, b.z, b.w, b.h, b.d, b.c].map((v) => (typeof v === "number" ? +v.toFixed(4) : v)),
      ),
    );
  assert.equal(sig({ ...base, seed: 7 }), sig({ ...base, seed: 7 }));
  const seeds = new Set();
  for (let s = 0; s < 30; s++) seeds.add(sig({ ...base, seed: s }));
  assert.ok(seeds.size >= 6, `only ${seeds.size} variants`);
  const periods = new Set();
  for (const [style, year, kind] of [
    ["CONVENTIONAL", 1848, "wood"],
    ["TWO-FAMILY", 1872, "wood"],
    ["VICTORIAN", 1890, "wood"],
    ["THREE-DECKER", 1910, "wood"],
    ["COLONIAL", 1928, "wood"],
    ["APARTMENTS", 1912, "brick"],
    ["ROW", 1871, "brick"],
    ["TUDOR", 1937, "stucco"],
    ["APARTMENTS", 1972, "glass"],
    ["CONVENTIONAL", 1820, "wood"],
  ])
    periods.add(run({ ...base, style, year, kind, seed: 1 }).res.period);
  console.log("periods covered:", [...periods].join(", "));
  assert.ok(periods.size >= 9);
});

test("colours: trim and accent are used; bad colours fall back", () => {
  const { boxes } = run({
    width: 7,
    height: 9,
    kind: "wood",
    style: "COLONIAL",
    year: 1925,
    seed: 3,
    trim: "#abcdef",
    accent: "#123456",
    quality: 1,
    front: true,
  });
  assert.ok(boxes.some((b) => b.c === "#abcdef"));
  const bad = run({
    width: 7,
    height: 9,
    kind: "wood",
    style: "COLONIAL",
    year: 1925,
    seed: 3,
    trim: "nope",
    accent: null,
    quality: 1,
  });
  assert.ok(bad.boxes.every((b) => HEX.test(b.c)));
  assert.ok(
    run({
      width: 8,
      height: 9,
      kind: "glass",
      style: "APARTMENTS",
      year: 1990,
      seed: 1,
      quality: 1,
    }).panes.every((q) => HEX.test(q.c)),
  );
});

test("belt: upper 0.8 ft, full width, <= 8 boxes, cornice only on the top story", () => {
  let n = 0;
  for (const kind of KINDS)
    for (const style of STYLES)
      for (const year of YEARS)
        for (const story of [0, 1, 2]) {
          const p = {
            width: 18 + (n % 20),
            height: 9.5,
            kind,
            style,
            year,
            story,
            levels: 3,
            seed: n++,
            trim: "#eeeeee",
            accent: "#334455",
          };
          const boxes = [];
          belt(p, (x, y, z, w, h, d, c) => boxes.push({ x, y, z, w, h, d, c }));
          assert.ok(boxes.length >= 1 && boxes.length <= 8);
          for (const b of boxes) {
            assert.ok(b.y - b.h / 2 >= p.height - 0.8 - 1e-9 && b.y + b.h / 2 <= p.height + 1e-9);
            assert.ok(Math.abs(b.x) + b.w / 2 <= p.width / 2 + 1e-9 && b.z - b.d / 2 > 0);
            assert.match(b.c, HEX);
          }
          if (story === 2) assert.ok(boxes.reduce((m, b) => Math.max(m, b.z + b.d / 2), 0) >= 0.2);
          assert.equal(fights(boxes, []), 0);
        }
  console.log(`belts: ${n} cases`);
});

test("speed: 10k near bays", () => {
  const t = performance.now();
  let c = 0;
  for (let i = 0; i < 10000; i++)
    detailBay(
      {
        width: 4 + (i % 7),
        height: 9,
        kind: KINDS[i % 6],
        style: STYLES[i % STYLES.length],
        year: YEARS[i % YEARS.length],
        seed: i,
        quality: 1,
      },
      () => c++,
      () => c++,
    );
  const ms = performance.now() - t;
  console.log(`10k bays ${ms.toFixed(0)} ms, ${c} primitives`);
  assert.ok(ms < 3000);
});
