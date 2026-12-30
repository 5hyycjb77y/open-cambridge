import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync, gzipSync } from "node:zlib";
import { Group } from "three";
import { skylineSteps } from "./avenue.mjs";
import { finishNow } from "./slices.mjs";
import { farCitySteps } from "./far-city.mjs";
import { aerialRoof } from "./aerial-roof.mjs";
import { roofLevels } from "./roof-levels.mjs";
import { distantHeight } from "./walk-heights.mjs";
import { houseLook } from "./house-models.mjs";

const read = name => readFileSync(new URL("../walk/" + name, import.meta.url));
const sites = JSON.parse(gunzipSync(read("sites.dat")));
const rows = new Map(sites.B.map(b => [b[4], b]));
const packed = read("roof-levels/profiles.json");
const profiles = JSON.parse(packed);
const state = { districts: true, memorial: true, avenue: true, textures: true };
const height = b => distantHeight(b, state, new Map(), true);

test("measured distant profiles leave current City records, custom heights and new buildings alone", () => {
  const b = rows.get(14071); // 1 Main Street
  const saved = JSON.stringify(b), peak = b[6][4];
  const model = roofLevels(b, peak);
  assert.ok(model);
  assert.equal(roofLevels(b, peak), model);
  assert.equal(JSON.stringify(b), saved);
  assert.equal(roofLevels(b, peak + 1), undefined);
  for (const edit of [
    c => c[0] += " other", c => c[4]++, c => c[2] = "CONSTRUCT",
    c => c[3][0][0][0]++, c => c[6] = null, c => c[6][0] = "2026-01-01",
    c => c[9] = { wall: 0xffcc33 },
  ]) {
    const copy = structuredClone(b);
    edit(copy);
    assert.equal(roofLevels(copy, peak), undefined);
  }
  for (const row of [17052, 17209, 17977]) assert.equal(roofLevels(rows.get(row), 100), undefined);
});

test("step walls wind outward, keep the original peak and cover each deck without filling courtyards", () => {
  let used = 0, triangles = 0;
  for (const [key, [, , , first, levels]] of Object.entries(profiles)) {
    const b = rows.get(+key), peak = b[6][4];
    assert.equal(houseLook(b), null);
    assert.ok(b[6][0] < "2021");
    const m = roofLevels(b, peak);
    assert.ok(m, key);
    if (roofLevels(b, height(b))) used++;
    assert.ok(m.vertices.length / 3 < 65536);
    const area = ring => {
      let sum = 0;
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
        sum += ring[j] * ring[i + 1] - ring[i] * ring[j + 1];
      return Math.abs(sum) / 200;
    };
    const covers = new Map();
    const tri = [];
    let count = 0;
    m.draw((x, y, z, n, part, u, v) => {
      count++;
      assert.ok(Number.isFinite(u + v));
      tri.push([x, y, z]);
      if (tri.length !== 3) return;
      const [a, b, c] = tri;
      const p = b.map((v, i) => v - a[i]), q = c.map((v, i) => v - a[i]);
      const cross = [p[1]*q[2] - p[2]*q[1], p[2]*q[0] - p[0]*q[2], p[0]*q[1] - p[1]*q[0]];
      assert.ok(cross[0]*n[0] + cross[1]*n[1] + cross[2]*n[2] > 0, key);
      if (part === "roof") covers.set(y, (covers.get(y) ?? 0) + cross[1] / 2);
      tri.length = 0;
    });
    assert.equal(count, m.index.length);
    triangles += count / 3;
    assert.equal(covers.size, levels.length + 1);
    assert.equal(Math.max(...covers.keys()), Math.fround(peak));
    for (const [h, polygons] of [[first, b[3]], ...levels]) {
      let expected = 0;
      for (const [outer, ...holes] of polygons) expected += area(outer) - holes.reduce((a, r) => a + area(r), 0);
      assert.ok(Math.abs(covers.get(Math.fround(h)) - expected) < 1, key + " deck " + h);
    }
  }
  assert.ok(used >= 110);
  assert.ok(triangles < 35000);
  assert.ok(gzipSync(packed).length < 40000);
});

test("both skyline passes agree across a tile handoff and prefer loaded geometry", () => {
  const b = structuredClone(rows.get(14071));
  b.box = [8500, -5800, 8900, -5600];
  const args = { group: new Group(), from: [8000, -5700], buildings: [b], heightOf: height,
    colorOf: () => 0x887766, terrain: { elevationAt: () => 0 } };
  const city = roofProfileFor => finishNow(farCitySteps({ ...args, roofProfileFor })).tiles[0].meshes[0];
  const heights = obj => {
    const pos = obj.geometry.attributes.position, set = new Set();
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) set.add(pos.getY(i));
    return [...set].sort((a,b) => a - b);
  };
  const far = city(roofLevels);
  assert.equal(heights(city()).length, 1);
  assert.equal(heights(far).length, 4);
  assert.ok(far.geometry.attributes.row.array.every(row => row === b[4]));
  const street = { group: new Group(), all: [b], near: [], x: 8000, y: -5700, roofProfileFor: roofLevels };
  const close = finishNow(skylineSteps(street));
  assert.deepEqual(heights(close), heights(far));
  assert.deepEqual(close.userData.modeled, [b[4]]);
  const modelFor = () => ({ floor: 0, vertices: [0,0,0, 1,0,1, 0,1,1], index: [0,1,2] });
  const loaded = finishNow(skylineSteps({ ...street, modelFor }));
  assert.deepEqual(heights(loaded), [1]);
  assert.equal(finishNow(skylineSteps({ ...street, near: [b] })), undefined);
});

test("a sampled finish colors every stepped deck without recoloring the vertical returns", () => {
  const b = structuredClone(rows.get(14626));
  b.box = [7300, -4100, 7600, -3600];
  const swatch = aerialRoof(b);
  assert.ok(swatch && roofLevels(b, height(b)));
  const render = roofColorOf => finishNow(farCitySteps({
    group: new Group(), from: [6900, -3800], buildings: [b], heightOf: height,
    colorOf: () => 0x887766, terrain: { elevationAt: () => 0 },
    roofProfileFor: roofLevels, roofColorOf,
  })).tiles[0].meshes[0].geometry.attributes;
  const base = render(), sampled = render(aerialRoof), decks = new Set();
  for (const key of ["position", "normal", "row", "uv"]) assert.deepEqual(sampled[key].array, base[key].array);
  for (let i = 0; i < sampled.color.count; i++) {
    if (sampled.normal.getY(i) > .99) {
      decks.add(sampled.position.getY(i));
      for (const [get, channel] of [["getX", "r"], ["getY", "g"], ["getZ", "b"]])
        assert.ok(Math.abs(sampled.color[get](i) - swatch[channel]) < .003);
    } else {
      assert.deepEqual(sampled.color.array.slice(4*i, 4*i+4), base.color.array.slice(4*i, 4*i+4));
    }
  }
  assert.equal(decks.size, profiles[b[4]][4].length + 1);
});
