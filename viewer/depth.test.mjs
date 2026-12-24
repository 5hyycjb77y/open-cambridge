// depth.test.mjs: node --test viewer/depth.test.mjs (no three.js needed). MIT.
import test from "node:test";
import assert from "node:assert/strict";
import { detailBay } from "./details.js";
import { deepBay, entryReveal, DEPTH_LIMITS, depthLimits } from "./depth.js";

const STYLES = ["THREE-DECKER", "CONVENTIONAL", "VICTORIAN", "TWO-FAMILY", "COLONIAL", "APARTMENTS", "ROW", "TUDOR", "MANSARD", ""];
const KINDS = ["wood", "brick", "stone", "stucco"];
const YEARS = [1838, 1852, 1873, 1894, 1910, 1925, 1937, 0];
function cases() {
  const out = []; let seed = 1;
  for (const style of STYLES) for (const kind of KINDS) for (const year of YEARS) {
    const w = 3.2 + ((seed * 37) % 79) / 10, h = 6 + ((seed * 53) % 81) / 10;
    out.push({ width: Math.min(11, w), height: Math.min(14, h), kind, style, year, story: seed % 3, levels: 3, seed: seed++, trim: "#f4f1e8", accent: "#2c3b33", front: seed % 2 === 0, quality: 1 });
  }
  return out;
}
const run = (p, lim) => {
  const plain = { boxes: [], panes: [] }, deep = { boxes: [], panes: [] };
  detailBay(p, (...a) => plain.boxes.push(a), (...a) => plain.panes.push(a));
  const d = deepBay((...a) => deep.boxes.push(a), (...a) => deep.panes.push(a), lim);
  detailBay(p, d.box, d.pane); const stats = d.flush();
  return { plain, deep, stats };
};
// coplanar same-facing overlapping faces (same rule as details.test.mjs, buried faces ignored)
function fights(boxes, panes) {
  const bx = boxes.map(([x, y, z, w, h, d]) => ({ lo: [x - w / 2, y - h / 2, z - d / 2], hi: [x + w / 2, y + h / 2, z + d / 2] }));
  const faces = [];
  for (const b of bx) for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
    if (ax === 2 && s === -1) continue;
    const o = [0, 1, 2].filter((a) => a !== ax);
    faces.push({ ax, s, v: s > 0 ? b.hi[ax] : b.lo[ax], r: o.map((a) => [b.lo[a], b.hi[a]]), o, self: b });
  }
  const buried = (f) => bx.some((b) => b !== f.self && b.lo[f.ax] < f.v - 1e-6 && f.v + 1e-6 < b.hi[f.ax] && f.o.every((a, k) => f.r[k][0] >= b.lo[a] - 1e-9 && f.r[k][1] <= b.hi[a] + 1e-9));
  const live = faces.filter((f) => !buried(f));
  for (const [x, y, z, w, h] of panes) live.push({ ax: 2, s: 1, v: z, r: [[x - w / 2, x + w / 2], [y - h / 2, y + h / 2]] });
  let n = 0;
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j];
    if (a.ax !== b.ax || a.s !== b.s || Math.abs(a.v - b.v) > 1e-5) continue;
    if (a.r.every((ra, k) => Math.min(ra[1], b.r[k][1]) - Math.max(ra[0], b.r[k][0]) > 1e-4)) n++;
  }
  return n;
}

test("glass, counts and footprints unchanged; wall contact kept; one depth scale per bay", () => {
  let deepened = 0, total = 0;
  for (const lim of [DEPTH_LIMITS.desktop, DEPTH_LIMITS.mobile]) for (const p of cases()) {
    const { plain, deep, stats } = run(p, lim);
    assert.deepEqual(deep.panes, plain.panes);
    assert.equal(deep.boxes.length, plain.boxes.length);
    plain.boxes.forEach((a, i) => {
      const b = deep.boxes[i];
      for (const k of [0, 1, 3, 4, 6]) assert.equal(b[k], a[k]);
      const ab = a[2] - a[5] / 2, bb = b[2] - b[5] / 2, af = a[2] + a[5] / 2, bf = b[2] + b[5] / 2;
      if (Math.abs(ab - 0.006) < 1e-9) assert.ok(Math.abs(bb - ab) < 1e-9, "wall contact lost");
      if (b[5] > a[5] + 1e-12) {
        const s = (bf - 0.006) / (af - 0.006);
        assert.ok(Math.abs((bb - 0.006) - (ab - 0.006) * s) < 1e-9, "not one affine scale");
        assert.ok(bf <= lim.capFt + 1e-9, "past cap");
      } else assert.ok(Math.abs(bb - ab) < 1e-12 && Math.abs(bf - af) < 1e-12);
    });
    deepened += stats.deepened; total += stats.boxes;
  }
  assert.ok(deepened > 0.15 * total, `${deepened} of ${total}`);
});
test("no new coplanar overlaps compared with the current bays", () => {
  let worse = 0, before = 0, after = 0;
  for (const p of cases()) {
    const { plain, deep } = run(p, DEPTH_LIMITS.desktop);
    const a = fights(plain.boxes, plain.panes), b = fights(deep.boxes, deep.panes);
    before += a; after += b; if (b > a) worse++;
  }
  assert.equal(worse, 0, `before ${before}, after ${after}`);
});
test("every period and kind gets a deeper head and a deeper sill", () => {
  for (const kind of KINDS) for (const year of [1838, 1873, 1894, 1925]) {
    const p = { width: 7, height: 10, kind, style: "", year, story: 1, levels: 3, seed: 5, trim: "#ffffff", accent: "#223344", quality: 1 };
    const { plain, deep } = run(p, DEPTH_LIMITS.desktop);
    const y0 = Math.min(...plain.panes.map(([, y, , , h]) => y - h / 2)), y1 = Math.max(...plain.panes.map(([, y, , , h]) => y + h / 2));
    const grew = (pred) => plain.boxes.some((a, i) => pred(a) && deep.boxes[i][5] > a[5] + 1e-9);
    assert.ok(grew(([, y, , , h]) => y - h / 2 >= y1 - 0.03), `head ${kind} ${year}`);
    assert.ok(grew(([, y, , , h]) => y + h / 2 <= y0 + 0.03), `sill ${kind} ${year}`);
  }
});
test("a bay with no glass passes through unchanged", () => {
  const out = []; const d = deepBay((...a) => out.push(a), () => {});
  d.box(0, 1, 0.1, 2, 0.5, 0.2, "#fff"); d.flush();
  assert.deepEqual(out, [[0, 1, 0.1, 2, 0.5, 0.2, "#fff"]]);
});
test("entrance reveal: six layers, inside the surround, clear of door, transom and sidelights", () => {
  for (const [width, leaves] of [[4.3, 1], [4.87, 1], [6.6, 2], [8, 2]]) for (const lim of [DEPTH_LIMITS.desktop, DEPTH_LIMITS.mobile]) {
    const site = { base: 0.86, top: 8.7, radius: width / 2 + 0.21, width, leaves };
    const out = []; const n = entryReveal(site, (...a) => out.push(a), "#f4eedf", lim);
    assert.equal(n, 6); assert.equal(out.length, 6);
    const half = width / 2, doorWidth = leaves === 2 ? Math.min(5.87, width - 0.76) : 3.22, head = Math.min(site.top - 0.34, site.base + 7.12);
    const gap = (width - doorWidth) / 2;
    for (const [x, y, z, w, h, d] of out) {
      const under = [[0.25, 0.29], [0.32, 0.34], [0.33, 0.36]].find(([lw]) => Math.abs(lw - w) < 1e-9);
      assert.ok(under && Math.abs(Math.abs(x) - (half - 0.16)) < 1e-9, "not centred on an entry.js surround piece");
      assert.ok(w < under[1], "wider than the piece it sits on");
      assert.ok(Math.abs(x) - w / 2 >= doorWidth / 2 - 1e-9, "over the door leaves or transom");
      if (gap > 1.04) assert.ok(Math.abs(x) - w / 2 >= half - 0.375 - 1e-9, "over a sidelight");
      assert.ok(y + h / 2 <= head + 0.1 + 1e-9 && y - h / 2 >= site.base - 1e-9);
      assert.ok(z - d / 2 >= 0.29 - 1e-9 && z + d / 2 <= 0.34 + lim.revealFt + 1e-9);
    }
  }
  assert.equal(entryReveal({ base: 1, top: 3, radius: 2.4 }, () => {}, "#fff"), 0);
  assert.equal(entryReveal(null, () => {}, "#fff"), 0);
});
test("mobile limits are tighter and bound the extra instances", () => {
  const d = depthLimits(false), m = depthLimits(true);
  for (const k of ["bayFt", "entryFt", "maxEntries", "factor", "capFt", "revealFt"]) assert.ok(m[k] <= d[k], k);
  assert.equal(d.maxEntries * 6, 240); assert.equal(m.maxEntries * 6, 96);
});
