import { fitCivicCrowns } from "./civic/yard-crowns.mjs";
import { windsor, windsorElm } from "./neighborhood-east-windsor.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crowd, crownTop, fillProfile, growTree, habitFor, habits, treeSize } from "./tree-growth.mjs";
import { gunzipSync } from "node:zlib";
import { DataUtils, Vector3 } from "three";
import { generateTrees } from "./green.js";
import { addExtraTrees, treeCard, treeIndex, yardTrees } from "./tree-records.mjs";
import extraTrees from "../tree-models/extra-trees.json" with { type: "json" };
import { sceneTrees } from "./scene-trees.mjs";
import { coreFaces, coreSpots, crownCore } from "./tree-core.mjs";
import { addTree, joint, shapeSize, toItem, treeBuffers, treeShapes } from "./tree-mesh.mjs";
import { cellBox, cells, columns, groupCells, groups, kinds, leafKind, rows, sheetUV, stemHeight } from "./leaf-shapes.mjs";

const pilot = JSON.parse(readFileSync(new URL("../tree-models/pilot.json", import.meta.url)));
const oak = pilot.trees.find((t) => t.row === 1061);

const packed = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name, import.meta.url))));

test("species map to a known habit, with a fallback for blank names", () => {
  assert.equal(habitFor("Ulmus americana"), "Ulmus");
  assert.equal(habitFor("Quercus palustris"), "Quercus palustris");
  assert.equal(habitFor("Quercus rubra"), "Quercus");
  assert.equal(habitFor("Celtis occidentalis"), "spreading");
  assert.equal(habitFor("Metasequoia glyptostroboides"), "Redwood");
  assert.equal(habitFor(""), "rounded");
  for (const t of pilot.trees) assert.ok(habits[habitFor(t.name[2])]);
});

test("a record always grows the same connected tree", () => {
  const size = treeSize(oak, pilot.curves);
  const a = growTree(size, "Quercus palustris", oak.row), b = growTree(size, "Quercus palustris", oak.row);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.x, growTree(size, "Quercus palustris", oak.row + 1).x);
  for (let i = 1; i < a.x.length; i++) assert.ok(a.parent[i] >= 0 && a.parent[i] < i);
});

test("shade-intolerant trees shed more of their interior", () => {
  const size = treeSize(oak, pilot.curves);
  const lost = (shade) => [1, 2, 3, 4].reduce((s, seed) => s + growTree(size, { ...habits.rounded, shade }, seed).shed, 0);
  assert.ok(lost(1.5) > 2 * lost(4.5));
  // What is left still forms one connected tree.
  const g = growTree(size, "Gleditsia", 7);
  assert.ok(g.shed > 0 && g.heir.every((h, i) => h < 0 || g.parent[h] === i));
});

test("rubbing removes some crossing branches without opening the crown", () => {
  const grown = pilot.trees.filter((t) => t.source === "lidar").map((t) => growTree(treeSize(t, pilot.curves), habitFor(t.name[2]), t.row));
  const share = grown.map((g) => g.rubbed / (g.shed + g.tips.length));
  assert.ok(share.filter((v) => v > 0).length > grown.length / 4);
  assert.ok(share.reduce((a, b) => a + b) / share.length < 0.15);
  for (const g of grown) assert.ok(g.rubbed <= g.shed && g.tips.length > 20);
});

test("a thinly sampled slice takes its width from its neighbors", () => {
  const filled = fillProfile([0, 1, 0, 0.5, 0, 0]);
  assert.ok(filled[0] === 0 && filled[2] > 0.6 && filled[2] < 0.9 && filled[4] === 0 && filled[5] === 0);
  assert.ok(fillProfile([1, 1, 1, 1, 1, 0])[5] > 0.4);
  // Stray returns far above the crown do not stretch it.
  assert.equal(crownTop(30, 6, [1, 1, 0.8, 0, 0, 0]).height, 18);
  assert.equal(crownTop(30, 6, [1, 1, 0.8, 0.5, 0.4, 0]).height, 30);
  // A pinched middle opens up, and an even taper stays a taper.
  assert.ok(fillProfile([1, 1, 0.4, 0.4, 1, 0.6])[2] > 0.65);
  const taper = fillProfile([1, 0.9, 0.8, 0.6, 0.4, 0.2]);
  assert.ok(taper.every((w, i) => !i || w < taper[i - 1]));
});

test("a neighbor limits a crown and thins the side facing it", () => {
  const open = treeSize({ ...oak, near: undefined }, pilot.curves), round = { ...open, spread: Array(8).fill(25) };
  const cut = crowd(round, [20, ...Array(7).fill(99), ...Array(8).fill(0)]);
  assert.deepEqual(cut.spread, [10, 25, 25, 25, 25, 25, 25, 25]);
  // Tall trees on the east side only. Sector 0 points east, along +x.
  const shaded = crowd(round, [...Array(8).fill(99), 70, 70, 0, 0, 0, 0, 0, 70]);
  const east = (size) => [1, 2, 3, 4, 5, 6].reduce((s, seed) => {
    const g = growTree(size, "Acer", seed);
    return s + g.tips.filter((i) => g.x[i] > 8).length;
  }, 0);
  assert.ok(east(shaded) < 0.92 * east(round));
});

test("every neighbor limit is usable and respected", () => {
  const inventory = packed("tree-inventory.json.gz"), { rows, near } = packed("tree-shapes.json.gz");
  assert.ok(Object.keys(near).length > 10000);
  for (const [i, v] of Object.entries(near)) {
    assert.equal(v.length, 16, `record ${i}`);
    const size = shapeSize(rows[i], inventory.records[i][5], v);
    assert.ok(v.every((n) => Number.isInteger(n) && n >= 0) && size.spread.every((r, k) => r <= v[k] / 2 && r > 0), `record ${i}`);
  }
});

test("limbs never thicken away from the trunk, and the trunk matches its record", () => {
  const g = growTree(treeSize(oak, pilot.curves), "Quercus palustris", oak.row);
  for (let i = 1; i < g.x.length; i++) assert.ok(g.r[i] <= g.r[g.parent[i]] + 1e-6);
  let chest = 0;
  while (g.y[chest] < 4.5) chest = g.heir[chest];
  assert.ok(Math.abs(g.r[chest] * 24 - oak.dbh) < oak.dbh * 0.03);
});

test("limbs thin steadily toward their tips", () => {
  const { maxima, tips } = pilot.trees.filter((t) => t.dbh >= 12).slice(0, 40).reduce((sum, t) => {
    const g = growTree(treeSize(t, pilot.curves), habitFor(t.name[2]), t.row), stem = new Set();
    for (let i = 0; i >= 0; i = g.heir[i]) stem.add(i);
    for (let i = 1; i < g.x.length; i++) {
      if (stem.has(i) || !stem.has(g.parent[i]) || g.r[i] < 0.12) continue;
      const run = [i];
      while (g.heir[run.at(-1)] >= 0) run.push(g.heir[run.at(-1)]);
      if (run.length < 8) continue;
      sum.maxima.push(Math.max(...run.slice(1).map((k, n) => 1 - g.r[k] / g.r[run[n]])));
      sum.tips.push(g.r[run[run.length >> 1]] / g.r[i]);
    }
    return sum;
  }, { maxima: [], tips: [] });
  const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  assert.ok(maxima.length > 50);
  assert.ok(median(maxima) < 0.35, `sharpest step ${median(maxima)}`);
  assert.ok(median(tips) < 0.6, `halfway ${median(tips)}`);
});

test("grown crowns stay inside the measured size", () => {
  for (const t of pilot.trees.filter((t) => t.source === "lidar")) {
    const size = treeSize(t, pilot.curves), g = growTree(size, habitFor(t.name[2]), t.row);
    const widest = Math.max(...size.spread);
    assert.ok(Math.max(...g.y) < size.height * 1.08 + 1, `row ${t.row} too tall`);
    assert.ok(Math.max(...g.x.map((x, i) => Math.hypot(x, g.z[i]))) < widest * 1.15 + 1, `row ${t.row} too wide`);
  }
});

test("estimates use the fitted curves, including trees without a diameter", () => {
  const size = treeSize({ dbh: 0, source: "estimate" }, pilot.curves);
  assert.ok(size.height > 4 && size.height < 20);
  assert.ok(treeSize({ dbh: 20 }, pilot.curves).height > size.height);
});

test("buffers are finite and every index is in range", () => {
  const items = pilot.trees.slice(0, 40).map((t) => ({
    x: 0, z: 0, seed: t.row, scientific: t.name[2], size: treeSize(t, pilot.curves), habit: habitFor(t.name[2]),
  }));
  const { wood, leaves } = treeBuffers(items);
  for (const b of [wood, leaves]) {
    const count = b.pos.length / 3;
    assert.equal(b.uv.length, count * 2);
    assert.equal(b.col.length, count * 3);
    assert.ok(b.ix.every((i) => i < count));
    for (const key of ["pos", "uv", "col"]) assert.ok(b[key].every(Number.isFinite));
  }
  assert.equal(leaves.leafTone.length, leaves.pos.length / 3);
});

test("every inventory record has a usable shape", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const find = treeShapes(inventory, shapes);
  assert.equal(shapes.rows.length, inventory.records.length);
  shapes.rows.forEach((row, i) => {
    assert.ok(row.length === 3 || row.length === 17, `record ${i}`);
    assert.ok(row.every((v) => Number.isInteger(v) && v >= 0), `record ${i}`);
    const size = shapeSize(row);
    assert.ok(size.dbh > 0 && size.height > size.base && size.height < 135, `record ${i}`);
    assert.ok(Math.max(...size.spread) > 0.5 && Math.max(...size.spread) < 75, `record ${i}`);
  });
  assert.equal(find(5).seed, inventory.records[5][5]);
  // A stale or missing file falls back to the simpler trees.
  assert.equal(treeShapes(inventory, null)(5), undefined);
  assert.equal(treeShapes(inventory, { ...shapes, sha256: "old" })(5), undefined);
});

test("Walk draws a tree with fewer triangles at a distance and keeps its record selectable", () => {
  const row = [337, 63, 18, 56, 56, 50, 50, 52, 54, 56, 58, 20, 18, 16, 14, 13, 12];
  const shape = { row, seed: 1061, scientific: "Quercus palustris" };
  const draw = (far, level) => generateTrees({ Vector3 }, [[100, -50, 33.7, far, "spreading", 9, shape, level]], 0, true);
  const triangles = (b) => (b.wood.ix.length + b.leaves.ix.length) / 3;
  const near = draw(false, 0), across = draw(false, 1), far = draw(true);
  assert.ok(triangles(near) > 2 * triangles(across) && triangles(across) > 5 * triangles(far));
  // The lighter level halves the triangles of every spray and drops none.
  assert.equal(near.leaves.ix.length, 2 * across.leaves.ix.length);
  assert.ok(triangles(far) < 240);
  for (const b of [near, across, far]) {
    assert.deepEqual([...b.leaves.ranges], [0, b.leaves.ix.length / 3, 9]);
    assert.equal(b.leaves.crownOffset.length, b.leaves.pos.length);
    const ys = b.leaves.pos.filter((_, i) => i % 3 === 1);
    assert.ok(Math.max(...ys) > 52 && Math.max(...ys) < 72);
  }
});

test("each tree carries its own kind of leaf", () => {
  const expected = {
    "Acer rubrum": "maple", "Acer negundo": "leaflets", "Quercus robur": "oak", "Quercus phellos": "oval", "Platanus x acerifolia": "plane",
    "Liquidambar styraciflua": "plane", "Ulmus americana": "toothed", "Betula nigra": "toothed", "Ginkgo biloba": "fan", "Gleditsia triacanthos": "leaflets",
    "Tilia cordata": "oval", "": "oval",
  };
  for (const [name, kind] of Object.entries(expected)) assert.equal(leafKind(name), kind, name);
  assert.equal(leafKind("Pinus strobus", true), "needles");
  // Every cell of the sheet is painted once, and each sits inside the sheet.
  assert.equal(kinds.length, columns * columns);
  assert.deepEqual(Object.values(cells).flat().sort((a, b) => a - b), kinds.map((_, i) => i));
  // Each kind also has cells that show a whole group of sprays, and no two cells overlap.
  const boxes = Array.from({ length: kinds.length + groups.length }, (_, i) => cellBox(i));
  for (const kind of new Set(kinds)) if (kind !== "shrub") for (const i of groupCells(kind)) assert.equal(groups[i - kinds.length], kind);
  boxes.forEach(([x, y, w], i) => {
    assert.ok(x >= 0 && y >= 0 && x + w <= columns && y + w <= rows);
    for (const [u, v, q] of boxes.slice(0, i)) assert.ok(x >= u + q || u >= x + w || y >= v + q || v >= y + w, `cell ${i}`);
  });
  for (let i = 0; i < boxes.length; i++) for (const uv of [sheetUV(i, 0, 0), sheetUV(i, 1, 1)]) assert.ok(uv.every((v) => v > 0 && v < 1));
});

// Corners of a spray: two along the bottom, two along the top, then a raised middle close up.
const corners = (level) => (level ? 4 : 5);
const small = [200, 50, 15, 40, 40, 40, 40, 40, 40, 40, 40, 20, 20, 18, 16, 14, 12];
const large = [300, 80, 14, 70, 70, 70, 70, 70, 70, 70, 70, 20, 20, 18, 16, 14, 12];
// A crown's core, where it has one, comes before the sprays and has 42 corners.
const canopyLeaves = (scientific, level, row = small) => {
  const all = generateTrees({ Vector3 }, [[0, 0, 20, level === 2, "", 9, { row, seed: 5, scientific }, level]], 0, true, true).leaves;
  // Without Float16Array the renderer receives the half floats as raw bits.
  for (const key of ["uv", "leafFade"]) if (all[key] instanceof Uint16Array)
    all[key] = Float32Array.from(all[key], DataUtils.fromHalfFloat);
  const n = all.pos.length / 3, core = n % corners(level) ? 42 : 0, part = (from, to) => Object.fromEntries(
    [["pos", 3], ["uv", 2], ["leafFade", 4]].map(([key, size]) => [key, all[key].subarray(from * size, to * size)]));
  assert.equal((n - core) % corners(level), 0);
  return { ...part(core, n), core: core ? part(0, core) : null };
};
test("leaves hang below their twig on every kind of tree", () => {
  const drop = (name) => {
    let sum = 0;
    for (const level of [0, 1, 2]) {
      const { pos } = canopyLeaves(name, level);
      for (let i = 0; i < pos.length; i += 3 * corners(level)) {
        // The painted leaves point toward the bottom edge, so it must stay below the top.
        assert.ok(pos[i + 1] < pos[i + 10] && pos[i + 4] < pos[i + 7], `${name} level ${level}`);
        // How far the twig line falls from the wood to its end, for its length.
        const at = (a, b, k) => pos[i + a + k] * (1 - stemHeight) + pos[i + b + k] * stemHeight;
        const d = [0, 1, 2].map((k) => at(3, 6, k) - at(0, 9, k));
        if (!level) sum += -d[1] / Math.hypot(...d) / (pos.length / 15);
      }
    }
    return sum;
  };
  const [birch, linden, maple, ginkgo] = ["Betula nigra", "Tilia cordata", "Acer rubrum", "Ginkgo biloba"].map(drop);
  assert.ok(birch > ginkgo + 0.2 && linden > ginkgo + 0.2 && maple > ginkgo, [birch, linden, maple, ginkgo].join());
  drop("Pinus strobus");
});

test("the lighter level keeps every spray in place, apart from those buried in a core", () => {
  for (const [name, row] of [["Acer rubrum", small], ["Pinus strobus", large], ["Ginkgo biloba", small], ["Acer rubrum", large], ["Quercus palustris", large]]) {
    const near = canopyLeaves(name, 0, row), next = canopyLeaves(name, 1, row), sprays = near.pos.length / 15;
    let kept = 0;
    for (let i = 0; i < sprays; i++) {
      const at = (n, k) => near.pos[15 * i + 3 * n + k], fade = (n, k) => near.leafFade[20 * i + 4 * n + k];
      if (fade(0, 3)) {
        // A buried spray draws in to a point inside the core.
        assert.ok(near.core && fade(0, 3) === 1);
        const point = [0, 1, 2].map((k) => at(0, k) - fade(0, k)), ball = [0, 1, 2].map((k) => near.core.pos[k] - near.core.leafFade[k]);
        const reach = Array.from({ length: 42 }, (_, n) => Math.hypot(...near.core.leafFade.subarray(4 * n, 4 * n + 3)));
        assert.ok(Math.hypot(...point.map((v, k) => v - ball[k])) < Math.max(...reach));
        continue;
      }
      const flat = (n, k) => next.pos[12 * kept + 3 * n + k];
      for (let n = 0; n < 4; n++) for (let k = 0; k < 3; k++) {
        assert.equal(at(n, k), flat(n, k));
        assert.equal(fade(n, k), 0);
      }
      for (let n = 0; n < 8; n++) assert.equal(near.uv[10 * i + n], next.uv[8 * kept + n]);
      // The raised middle settles onto the flat card. Offsets are good to a tenth of an inch.
      for (let k = 0; k < 3; k++) {
        const middle = [0, 1, 2, 3].reduce((sum, n) => sum + flat(n, k) / 4, 0);
        assert.ok(Math.abs(at(4, k) - fade(4, k) - middle) < 0.03, name);
      }
      kept++;
    }
    assert.equal(next.pos.length / 12, kept, name);
    assert.ok(near.core ? kept < sprays && kept > 0.6 * sprays : kept === sprays, `${name}: ${kept} of ${sprays}`);
  }
});

test("only a deep, leafy crown gets a core, the same at both levels and inside its leaves", () => {
  const sapling = [30, 18, 6, 12, 12, 12, 12, 12, 12, 12, 12, 20, 20, 18, 16, 14, 12];
  for (const level of [0, 1, 2]) {
    assert.equal(canopyLeaves("Pinus strobus", level, large).core, null);
    assert.equal(canopyLeaves("Acer rubrum", level, sapling).core, null);
  }
  const near = canopyLeaves("Acer rubrum", 0, large), next = canopyLeaves("Acer rubrum", 1, large);
  assert.deepEqual(near.core.pos, next.core.pos);
  assert.ok(near.core.leafFade.every((v, i) => i % 4 !== 3 || v === -1));
  for (let k = 0; k < 3; k++) {
    const span = (list) => list.filter((_, i) => i % 3 === k), leaves = span(next.pos), core = span(next.core.pos);
    assert.ok(Math.min(...core) > Math.min(...leaves) + 3 && Math.max(...core) < Math.max(...leaves) - 3, `axis ${k}`);
  }
  // Every face has three different corners of a patch of leaves, so none is stretched.
  assert.ok(coreFaces.every((f) => new Set(f.map((i) => coreSpots[i])).size === 3));
});

test("a group's card is in place before its sprays go", () => {
  const near = canopyLeaves("Acer rubrum", 1, large), far = canopyLeaves("Acer rubrum", 2, large);
  const turns = (b) => new Set(b.leafFade.filter((_, i) => i % 4 === 3)), cards = turns(far);
  for (const v of cards) assert.ok(v > 0 && v <= 1);
  // Every spray follows the turn of one distant card, and most cards have some.
  const used = turns(near);
  for (const v of used) assert.ok(cards.has(v));
  assert.ok(used.size > 0.6 * cards.size, `${used.size} of ${cards.size}`);
});

test("trees without a measured shape keep every spray at any distance", () => {
  for (const form of ["", "vase", "cone", "plane"]) {
    const [near, next, far] = [0, 1, 2].map((level) => generateTrees({ Vector3 }, [[30, -20, 20, level === 2, form, 9, null, level]], 0, true, true));
    assert.equal(near.leaves.pos.length / 15, next.leaves.pos.length / 12);
    assert.deepEqual(next.leaves.pos, far.leaves.pos, form);
    for (const b of [next, far]) assert.ok(b.leaves.leafFade.every((v) => v === 0));
    assert.ok(far.wood.ix.length < 0.2 * near.wood.ix.length && far.wood.ix.length + far.leaves.ix.length < 3 * 500, form);
  }
});

test("the tree card says which heights were measured", () => {
  const data = { date: "2026-11-30", names: [["Oak", "Pin oak", "Quercus palustris"]], records: [[0, 0, 33.7, 0, "7", 1061]] };
  assert.match(treeCard(data, 0, Array(17).fill(63)).lines.at(-1), /63 ft.*2021/);
  assert.match(treeCard(data, 0, [25, 9, 4]).lines.at(-1), /estimated/);
  assert.equal(treeCard(data, 0).lines.at(-1), "Illustrated shape and height");
});

test("Walk sets aside only lidar crowns that predate a recorded planting, keeping the raw rows", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const find = treeShapes(inventory, shapes);
  const rejected = [];
  for (const [i, record] of inventory.records.entries()) {
    const row = record[5], shape = shapes.rows[i];
    if (find(i)) continue;
    rejected.push(row);
    assert.equal(shape.length, 17);
    for (const input of [undefined, shape]) {
      const card = treeCard(inventory, i, input).lines.join(" ");
      assert.match(card, /2021 lidar predates the planting record/);
      assert.doesNotMatch(card, /\d+ ft/);
    }
  }
  assert.deepEqual(rejected, [28232,28235,28270,28338,28339,28507,29483,30056,30511,30632,30862,40584,40726,40728,41474,41611,42170]);
  const at = row => inventory.records.findIndex(r => r[5] === row);
  assert.equal(shapes.rows[at(30511)][1], 26);
  assert.match(treeCard(inventory, at(40584)).lines.join(" "), /Cartegraph planting 2024-11-14/);
  assert.match(treeCard(inventory, at(41737)).lines.join(" "), /removal date 2026-10-26.*status unconfirmed/);
  assert.match(treeCard(inventory, at(321)).lines.join(" "), /Removal flagged.*status unconfirmed/);
  assert.equal(find(at(29912)).row.length, 3); // Keep diameter estimates for later plantings.
});

test("a sourced tree outside the City inventory is added after it", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const points = inventory.records.map((r) => r.slice(0, 3)), n = points.length, first = points[0];
  addExtraTrees(points, inventory, shapes, extraTrees.trees);
  assert.equal(points.length, n + extraTrees.trees.length);
  const index = treeIndex(points, inventory), find = treeShapes(inventory, shapes);
  assert.equal(index.get(first)[1], 0);
  assert.equal(index.get(points[n])[1], n);
  for (const t of extraTrees.trees) assert.ok(t.source.startsWith("https://") && t.limits && t.row.length === 17);
  assert.equal(find(n).scientific, "Fagus sylvatica");
  const card = treeCard(inventory, n, find(n).row);
  assert.equal(card.title, "Houghton Beech");
  assert.ok(!card.lines.some((l) => /Cambridge GIS/.test(l)));
  // Without matching lists nothing changes.
  const lone = [];
  addExtraTrees(lone, inventory, shapes, extraTrees.trees);
  assert.equal(lone.length, 0);
});

test("yard trees stay apart from drawn trees and claim no species", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz"), data = packed("yard-trees.json.gz");
  const points = inventory.records.map((r) => r.slice(0, 3)), n = points.length, names = inventory.names.length, extra = yardTrees(data);
  assert.equal(extra.length, JSON.parse(readFileSync(new URL("../tree-models/yard-fit.json", import.meta.url))).counts.drawn);
  // No trunk may stand within 6 ft of one that Walk already draws. Positions round to 0.1 ft.
  const cells = new Map(), key = (x, y) => Math.floor(x / 10) + "/" + Math.floor(y / 10);
  const known = [...points.map(([x, y]) => [x / 10, y / 10]), ...sceneTrees(), ...extraTrees.trees.map((t) => [t.e - 761000, t.n - 2963000])];
  for (const p of known) cells.set(key(...p), [...(cells.get(key(...p)) ?? []), p]);
  for (const { e, n: north, row } of extra) {
    const x = e - 761000, y = north - 2963000;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++)
      for (const p of cells.get(key(x + 10 * i, y + 10 * j)) ?? [])
        assert.ok(Math.hypot(p[0] - x, p[1] - y) > 5.7, `a yard tree at ${e}, ${north} doubles a drawn one`);
    assert.equal(row.length, 17);
    assert.ok(row.every(Number.isFinite) && row[0] >= 20 && row[1] >= 15 && row[2] < row[1]);
    assert.ok(row.slice(3, 11).some((v) => v > 0) && row.slice(11).some((v) => v > 0));
  }
  addExtraTrees(points, inventory, shapes, extra);
  assert.equal(points.length, n + extra.length);
  assert.equal(inventory.names.length, names + 1, "yard trees share one blank name");
  const index = treeIndex(points, inventory), find = treeShapes(inventory, shapes);
  for (let i = n; i < points.length; i += 97) {
    assert.equal(index.get(points[i])[1], i);
    const { row, seed, scientific } = find(i), size = shapeSize(row, seed);
    assert.equal(scientific, "");
    assert.ok(size.height > 0 && size.spread.every((v) => v > 0));
  }
  const card = treeCard(inventory, n, find(n).row);
  assert.match(card.title, /outside the City inventory/);
  assert.match(card.lines.join(" "), /Species unrecorded.*canopy map, 2024.*estimated/);
  assert.ok(!card.lines.some((l) => /Cambridge GIS|Trunk diameter|2021/.test(l)));
  assert.deepEqual(yardTrees(null), []);
});

function eachTreeVertex(item, check) {
  for (const level of [0, 1, 2]) {
    const batch = () => ({ pos: [], uv: [], col: [], ix: [], off: [], tone: [] });
    const bark = batch(), leaf = batch();
    addTree(bark, leaf, item, level);
    for (const { pos } of [bark, leaf]) {
      assert.ok(pos.length);
      for (let j = 0; j < pos.length; j += 3) {
        check(pos, j);
      }
    }
  }
}

test("the Windsor elm clears the paired entrance and switches back to the original crown", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const source = treeShapes(inventory, shapes)(8683), point = inventory.records[8683].slice(0, 3);
  const fitted = windsorElm(source, point, windsor[5754]);
  assert.equal(windsorElm(source, point, undefined), source);
  assert.equal(windsorElm(source, point.with(1, 0), windsor[5754]), source);
  assert.equal(source.row[11], 20);
  assert.deepEqual(fitted.row, source.row.with(11, 15));
  assert.equal(fitted.seed, source.seed);
  function low(shape) {
    let count = 0;
    eachTreeVertex(toItem(point[0] / 10, -point[1] / 10, shape), (p, j) => {
      const x = p[j] - 4860.276, y = 2763.48 - p[j + 2];
      const a = -0.26481 * x - 0.9643 * y, d = -0.9643 * x + 0.26481 * y;
      const steps = a > 4.75 && a < 11.55 && d >= 2 && d < 9.7;
      const porch = a > 1.5 && a < 13.6 && d > 0 && d < 2.6;
      if ((steps || porch) && p[j + 1] < 12.5) count++;
    });
    return count;
  }
  const original = low(source);
  assert.ok(original > 0);
  assert.equal(low(fitted), 0);
  assert.equal(low(source), original);
});

test("the two illustrated BB&N crowns clear the athletic stair and Upper School", () => {
  // The appended index seeds the limb generator. Use the same full list
  // and order as Walk so this checks the trees a visitor actually sees.
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const points = inventory.records.map((r) => r.slice(0, 3)), n = points.length;
  const yards = packed("yard-trees.json.gz"), extra = [...extraTrees.trees, ...yardTrees(yards)];
  addExtraTrees(points, inventory, shapes, extra);
  fitCivicCrowns(inventory, shapes, yards, points);
  const find = treeShapes(inventory, shapes);
  // Check BB&N's field stair under the southwest branch. The upper
  // landing is at NAVD88 20.12 ft. Test the generated leaves too, since
  // a hanging spray can extend several feet below the lowest twig.
  const stair = points.findIndex(([x, y]) => x === -63275 && y === -20042);
  assert.ok(stair >= n);
  const source = extra[stair - n].row, art = find(stair).row;
  assert.deepEqual(source.slice(11, 13), [20, 20]);
  assert.deepEqual(art, source.with(11, 6).with(12, 12).with(13, 15));
  const { leaves } = treeBuffers([toItem(-6327.5, 2004.2, find(stair))]);
  for (let j = 0; j < leaves.pos.length; j += 3) {
    const x = leaves.pos[j] + 6374.933, y = -leaves.pos[j + 2] + 2023.75;
    const a = x * 0.9802 + y * 0.1982, z = x * 0.1982 - y * 0.9802;
    if (a > 17 && a < 26 && z > 2 && z < 20)
      assert.ok(14.2 + leaves.pos[j + 1] > 27.4, "leaf below head height over stair 7047");
  }
  // A second supplemental tree sits 8.15 feet in front of the ribbed
  // wall. Its crown clears the hall at all three levels of detail.
  const court = points.findIndex(([x, y]) => x === -62594 && y === -25996);
  assert.ok(court >= n);
  const original = extra[court - n].row;
  assert.equal(original[2], 15);
  assert.equal(original[11], 15);
  assert.deepEqual(find(court).row, original.with(2, 37).with(11, 9));
  const item = toItem(-6259.4, 2599.6, find(court));
  eachTreeVertex(item, (pos, j) => {
    const x = pos[j] + 6248.6753, y = 2603.6643 - pos[j + 2];
    const a = -0.9097 * x - 0.4153 * y, z = -0.4153 * x + 0.9097 * y;
    if (a >= 0 && a <= 31.52 && pos[j + 1] + 8.8 < 39.8)
      assert.ok(z > 0.86, "branch through the Upper School wall");
  });
});

test("yard trees at Shady Hill clear the west eave at 505 and the north gable at 501", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const points = inventory.records.map((r) => r.slice(0, 3)), n = points.length;
  const yards = packed("yard-trees.json.gz"), extra = [...extraTrees.trees, ...yardTrees(yards)];
  const index = extra.findIndex((t) => t.e === 754030.7 && t.n === 2960719.6);
  assert.ok(index >= 0);
  const source = structuredClone(extra[index]), i = n + index;
  addExtraTrees(points, inventory, shapes, extra);
  fitCivicCrowns(inventory, shapes, yards, points);
  assert.deepEqual(inventory.records[i][6], source);
  assert.deepEqual(points[i], [-69727, -22902, source.dbh]);
  const tree = treeShapes(inventory, shapes)(i);
  assert.deepEqual(tree.row, source.row.with(2, 28));
  assert.match(treeCard(inventory, i, tree.row).lines.join(" "), /Trunk position and size estimated/);
  const item = toItem(points[i][0] / 10, -points[i][1] / 10, tree);
  eachTreeVertex(item, (pos, j) => {
    const x = pos[j] + 6963.031, y = 2305.5754 - pos[j + 2];
    const a = 0.9768 * x + 0.2141 * y, z = 0.2141 * x - 0.9768 * y;
    if (z > -29.94 && z < 1.24 && pos[j + 1] + 8.79 < 9.908 + 10.8)
      assert.ok(a < -1.27, "branch through the west eave at 505");
  });
  const j = points.findIndex(([x, y]) => x === -69666 && y === -21983);
  assert.ok(j >= n);
  const branch = treeShapes(inventory, shapes)(j), original = extra[j - n].row;
  assert.equal(original[2], 10);
  assert.deepEqual(branch.row, original.with(2, 17));
  eachTreeVertex(toItem(-6966.6, 2198.3, branch), (pos, k) => {
    const x = pos[k] + 6957.4282, y = 2178.1226 - pos[k + 2];
    const a = -0.3082 * x - 0.9513 * y, z = -0.9513 * x + 0.3082 * y;
    const h = pos[k + 1] + 14.805 - 11.1876;
    if (a <= 0 || a >= 49.58 || h >= 14.66) return;
    // The trunk sits between the two window groups. Check the face
    // of its plinth below, then the projected roof edge above.
    const clear = h < 9.24 && a > 17 && a < 25 ? 0.142 : 0.8;
    assert.ok(z > clear, "branch through the angled wing of 501");
  });
  // A later entry at this point must keep its own location.
  const revised = { ...source, row: source.row.with(1, source.row[1] + 1) };
  points[i] = [-69693, -22804, source.dbh];
  inventory.records[i] = [...points[i], ...inventory.records[i].slice(3, 6), revised];
  shapes.rows[i] = revised.row;
  fitCivicCrowns(inventory, shapes, yards, points);
  assert.deepEqual(points[i].slice(0, 2), [-69693, -22804]);
  assert.equal(shapes.rows[i], revised.row);
});

test("every branch starts inside the wood it grows from", () => {
  for (const { row } of extraTrees.trees) {
    const g = growTree(shapeSize(row, 5), "Fagus", 5);
    for (let i = 1; i < g.x.length; i++) {
      const p = g.parent[i];
      if (g.heir[p] === i || p < 2) continue;
      const [first] = joint(g, i, 0);
      // Distance from the parent's line, which continues below the fork.
      let near = Infinity;
      for (let k = p, hops = 0; g.parent[k] >= 0 && hops < 6; k = g.parent[k], hops++) {
        const o = g.parent[k], d = [g.x[k] - g.x[o], g.y[k] - g.y[o], g.z[k] - g.z[o]], v = [first.x - g.x[o], first.y - g.y[o], first.z - g.z[o]];
        const t = Math.min(1, Math.max(0, (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1)));
        near = Math.min(near, Math.hypot(...v.map((c, n) => c - d[n] * t)) - g.r[k]);
      }
      assert.ok(near < 0.12, `branch ${i} starts ${near.toFixed(2)} ft outside its parent`);
    }
  }
});

test("the tree card uses the same filtered crown height as the mesh", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const i = inventory.records.findIndex(r => r[4] === "9935");
  const { row, seed, near } = treeShapes(inventory, shapes)(i);
  assert.equal(Math.round(shapeSize(row, seed, near).height), 13);
  assert.match(treeCard(inventory, i, row).lines.at(-1), /13 ft.*filtered USGS lidar/);
  assert.equal(row[1], 28, "the original lidar return is still in the data");
  addExtraTrees(inventory.records.map(r => r.slice(0, 3)), inventory, shapes, extraTrees.trees);
  assert.equal(new Set(inventory.records.map(r => r[5])).size, inventory.records.length);
});

test("the crown follows the same leaf distances as a full sort in all 42 directions", () => {
  // Recover the icosphere directions from a core and check both sides of each
  // axis independently. Repeated measurements must count toward the quantile.
  const seeds = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
  const axes = crownCore(seeds, 1).corners.map(p => p.map(v => v / Math.hypot(...p)));
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const leaves = axes.flatMap((dir, i) => [8, 5, 8, 7, 12, 10, 14].map(r => dir.map(v => v * (r + i % 4))));
  for (const points of [leaves, leaves.slice(0, 9), leaves.slice().reverse(), seeds, [[1, 2, 3]]]) {
    const { center, radii } = crownCore(points, 0.7);
    const rays = points.map(p => p.map((v, k) => v - center[k]));
    const distance = v => Math.hypot(...v) || 0.01;
    const sorted = rays.map(distance).sort((a, b) => a - b);
    const reach = axes.map(dir => {
      const values = rays.filter(ray => dot(ray, dir) > 0.84 * distance(ray)).map(distance).sort((a, b) => a - b);
      const d = values.length < 0.015 * rays.length ? 0.3 * sorted[Math.floor(rays.length / 2)] : values[Math.floor(values.length * 0.8)];
      return (dir[1] < -0.3 ? 0.72 : 1) * d * 0.7;
    });
    assert.equal(radii.length, 42);
    axes.forEach((dir, i) => {
      const near = reach.filter((_, j) => i !== j && dot(dir, axes[j]) > 0.8);
      const cap = 1.15 * near.reduce((a, b) => a + b, 0) / near.length;
      assert.ok(Math.abs(radii[i] - Math.min(cap, reach[i])) < 1e-8);
    });
  }
});

test("each level samples its own leaf cells after switching species", () => {
  const values = [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]];
  for (const level of [2, 0, 1, 2]) for (const name of ["Acer rubrum", "Ginkgo biloba", "Pinus strobus"]) {
    const { uv } = canopyLeaves(name, level), stride = 2 * corners(level);
    const kind = leafKind(name, name === "Pinus strobus");
    const allowed = (level === 2 ? groupCells(kind) : cells[kind]).map(cell =>
      values.slice(0, corners(level)).flatMap(([u, v]) => sheetUV(cell, u, v)));
    assert.ok(uv.length > 0);
    for (let i = 0; i < uv.length; i += stride)
      assert.ok(allowed.some(coords => coords.every((v, j) => Math.abs(v - uv[i + j]) < 0.0005)), name);
  }
});

test("the 504 yard trunk stays in the bed and its low sprays clear the classroom roofs", () => {
  const inventory = packed("tree-inventory.json.gz"), shapes = packed("tree-shapes.json.gz");
  const points = inventory.records.map((r) => r.slice(0, 3));
  const yards = packed("yard-trees.json.gz"), extra = [...extraTrees.trees, ...yardTrees(yards)];
  const j = extra.findIndex((t) => t.e === 754193.4 && t.n === 2960700.1);
  assert.ok(j >= 0);
  const i = points.length + j, original = structuredClone(extra[j]);
  addExtraTrees(points, inventory, shapes, extra);
  fitCivicCrowns(inventory, shapes, yards, points);
  assert.deepEqual(points[i], [-68111, -22972, original.dbh]);
  assert.deepEqual(inventory.records[i][6], original);
  const crown = treeShapes(inventory, shapes)(i);
  assert.equal(original.row[2], 14);
  assert.deepEqual(crown.row, original.row.with(2, 22));
  eachTreeVertex(toItem(-6811.1, 2297.2, crown), (pos, k) => {
    const x = pos[k] + 6769.0151, y = 2328.9617 - pos[k + 2];
    const a = .9764*x + .2162*y, z = .2162*x - .9764*y;
    const h = pos[k + 1] + 9.082 - 7.9724;
    // Include the eave overhangs on both sides of the corner.
    if (a > -36.66 && a < -22 && z > -36.35 && z < -18.42)
      assert.ok(h > 14.45, "spray through west hip at 504");
    if (a > -23.81 && a < -10 && z > -43.53 && z < -19.02)
      assert.ok(h > 16.95, "spray through shoulder at 504");
  });
  for (const revised of [{ ...original, yard: false }, { ...original, row: original.row.with(0, 190) }]) {
    points[i] = [-68066, -22999, original.dbh];
    inventory.records[i] = [...points[i], ...inventory.records[i].slice(3, 6), revised];
    shapes.rows[i] = revised.row;
    fitCivicCrowns(inventory, shapes, yards, points);
    assert.deepEqual(points[i].slice(0, 2), [-68066, -22999]);
    assert.equal(shapes.rows[i], revised.row);
  }
});
