import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync, gzipSync } from "node:zlib";
import { Color, Group } from "three";
import route from "../walk/memorial-route.json" with { type: "json" };
import bank from "../walk/memorial-buildings.json" with { type: "json" };
import { skylineSteps } from "./avenue.mjs";
import { dimensions } from "./building-geometry.mjs";
import { farCitySteps } from "./far-city.mjs";
import { buildingSectors } from "./memorial-buildings.mjs";
import { layers } from "./memorial-buildings-finish.mjs";
import { riverProfiles } from "./river-houses.mjs";
import { buildRiverProfiles } from "./river-profiles-build.mjs";
import { finishNow } from "./slices.mjs";
import { tables } from "./walk-build.mjs";
import { distantHeight } from "./walk-heights.mjs";
import { waterfrontProfile } from "./walk-waterfront.mjs";

const read = name => readFileSync(new URL("../walk/" + name, import.meta.url));
const rows = [4155, 5275, 16589, 17148, 17923];
const sites = new Map(JSON.parse(gunzipSync(read("sites.dat"))).B.map(b => [b[4], b]));
const cache = new Map(bank.map(r => [r[0], r]));
const { OC_RIVER_PROFILES: packed, OC_BANK_PEAKS } = tables();
const profile = riverProfiles(packed), peaks = new Map(OC_BANK_PEAKS);
const state = { districts: true, memorial: true, avenue: true, textures: true };
const height = b => distantHeight(b, state, peaks, true);

// Use the actual E-3 and E-4 records rather than a flat test rectangle.
// Lowell alone comes from the older waterfront study.
const loaded = new Map([[17923, waterfrontProfile(cache, sites.get(17923))]]);
for (const tile of ["E-3", "E-4"]) {
  const data = read("tiles/" + tile + ".bin");
  const u = new Uint32Array(data.buffer, data.byteOffset, data.length / 4);
  const v = new Float32Array(data.buffer, data.byteOffset, data.length / 4);
  let at = 1;
  for (let i = 0; i < u[0]; i++) {
    const row = u[at], split = at + 4 + 3 * u[at+2], end = split + 3 * u[at+3];
    if (rows.includes(row)) loaded.set(row, {
      floor: v[at+1], vertices: v.subarray(at+4, split), index: u.subarray(split, end),
    });
    at = end;
  }
}

test("river profiles require a matching footprint, illustrated height, ID and model date", () => {
  assert.deepEqual(Object.keys(JSON.parse(packed)).map(Number), rows);
  for (const row of rows) {
    const b = sites.get(row), h = height(b), before = JSON.stringify(b);
    const m = profile(b, h);
    assert.ok(m && m === profile(b, h));
    assert.equal(JSON.stringify(b), before);
    assert.equal(profile(b, h + .01), undefined);
    assert.equal(riverProfiles({})(b, h), undefined);
    for (const edit of [
      c => c[0] += " other", c => c[1]++, c => c[2] = "CONSTRUCT", c => c[4]++,
      c => c[3][0].at(-1)[1]++, c => c[3].push([]), c => c[9] = { wall: 0x111111 },
      c => c[6] ? c[6][0] = "2026-01-01" : c[6] = ["2010-04-14"],
    ]) {
      const copy = structuredClone(b);
      edit(copy);
      assert.equal(profile(copy, h), undefined);
    }
    const changed = cache.get(row).slice();
    changed[7] += " other";
    assert.deepEqual(buildRiverProfiles([changed]), {});
  }
  assert.equal(profile(sites.get(17923), 55.7), undefined);
});

function covers([a, b, c], x, y) {
  const cross = (p, q) => (q[0]-p[0])*(y-p[1]) - (q[1]-p[1])*(x-p[0]);
  const s = [cross(a, b), cross(b, c), cross(c, a)];
  return s.every(n => n > 0) || s.every(n => n < 0);
}

test("the river skyline follows measured wings, leaves both courts open and confines each tower", () => {
  let triangles = 0;
  for (const row of rows) {
    const b = sites.get(row), m = profile(b, height(b)), source = cache.get(row)[5];
    const gridPoint = (x, y, z) => [x, y, z].map(n => Math.round(n*4)).join();
    const grid = new Set();
    for (let j = 0; j < source.length; j += 3)
      grid.add(gridPoint(source[j]/10, source[j+1]/10, source[j+2]/10));
    for (let j = 0; j < m.vertices.length; j += 3)
      assert.ok(grid.has(gridPoint(...m.vertices.subarray(j, j+3))));
    const top = dimensions(m).h;
    assert.ok(Math.abs(top - dimensions(loaded.get(row)).h) < .005);
    const tower = row === 17923 ? [-1667.6, -2503.3] : row === 5275 ? [-1047.1, -3383.1] : null;
    const court = row === 17923 ? [-1760, -2580] : [-1120, -3418];
    const colors = new Set(), tri = [];
    let count = 0, roof = false;
    m.draw((x, z, y, n, part, u, v, c) => {
      count++;
      assert.ok(Number.isFinite(x+y+z+u+v+c.r+c.g+c.b));
      assert.ok(Math.abs(Math.hypot(...n)-1) < 1e-6);
      if (tower && z > 82) assert.ok(Math.hypot(x-tower[0], -y-tower[1]) < 20);
      if (tower && Math.abs(n[1]) > .35 && Math.abs(n[1]) < .95 && z < 70) roof = true;
      colors.add(c.getHex());
      tri.push([x, -y, z]);
      if (tri.length !== 3) return;
      if (tower) {
        assert.equal(covers(tri, ...court), false);
        if (c.getHex() === 0xfff8e6 && z < 70) {
          const xs = tri.map(p => p[0]), ys = tri.map(p => p[1]);
          assert.ok(Math.max(...xs)-Math.min(...xs) < 5.4 && Math.max(...ys)-Math.min(...ys) < 5.4);
        }
      }
      const [a, b, c1] = tri;
      const l = b.map((v, i) => v-a[i]), r = c1.map((v, i) => v-a[i]);
      const dot = [n[0], -n[2], n[1]].reduce((sum, v, i) =>
        sum + v*(l[(i+1)%3]*r[(i+2)%3] - l[(i+2)%3]*r[(i+1)%3]), 0);
      assert.ok(dot > 0);
      tri.length = 0;
    });
    assert.equal(count, m.capacity);
    triangles += count / 3;
    if (tower) {
      assert.ok(roof && colors.has(0x50545e) && colors.has(0xa6503b) && colors.has(0x212635));
      assert.ok(colors.has(row === 17923 ? 0x214e83 : 0xb5392e));
    }
    if (row === 16589 || row === 4155) assert.ok(colors.has(0xd47848) && colors.has(0x537188));
  }
  assert.ok(triangles < 5600);
  assert.ok(gzipSync(packed).length < 28000);
});

test("both illustrated skyline passes retain row masks and prefer an available survey tile", () => {
  for (const row of rows) {
    const b = structuredClone(sites.get(row)), ring = b[3][0][0];
    const xs = ring.filter((_, i) => !(i%2)), ys = ring.filter((_, i) => i%2);
    b.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(n => n/10);
    const [x, y] = b.box, group = new Group();
    const far = finishNow(farCitySteps({
      group, from: [x, y], buildings: [b], heightOf: height, colorOf: () => 0x888888,
      terrain: { elevationAt: () => 0 }, roofProfileFor: profile,
    })).tiles[0].meshes[0].geometry.attributes;
    const street = { group, all: [b], near: [], x, y, displayHeight: height, roofProfileFor: profile };
    const close = finishNow(skylineSteps(street, true));
    const positions = close.geometry.attributes.position;
    assert.equal(positions.count, far.position.count);
    assert.ok(far.row.array.every(i => i === row));
    assert.equal(close.userData.rows.length, positions.count/3);
    assert.ok(close.userData.rows.every(i => i === row));
    for (let i = 0; i < positions.count; i++)
      assert.equal(positions.getY(i), Math.max(0, far.position.getY(i)));
    assert.equal(finishNow(skylineSteps({ ...street, near: [b] }, true)), undefined);
    if (height(b) < 55) continue;
    const survey = loaded.get(row), original = structuredClone(survey);
    const full = finishNow(skylineSteps({ ...street, modelFor: () => survey }, true));
    assert.ok(full.geometry.attributes.position.count > positions.count);
    assert.deepEqual(survey, original);
    assert.ok(full.userData.rows.every(i => i === row));
    const colors = full.geometry.attributes.color;
    const accent = row === 5275 ? 0xb5392e : row === 17923 ? 0x214e83 : 0x537188;
    const color = new Color();
    let found = false;
    for (let i = 0; i < colors.count; i++) {
      if (color.fromBufferAttribute(colors, i).getHex() === accent) {
        found = true;
        break;
      }
    }
    assert.ok(found, "loaded accent on row " + row);
    const plain = finishNow(skylineSteps({ ...street, modelFor: () => survey, roofProfileFor: undefined }, true));
    assert.equal(plain.geometry.attributes.position.count, survey.index.length);
  }
});

test("waterfront trim stays inside each measured height and shares the existing material", () => {
  let triangles = 0;
  for (const row of rows) {
    const record = cache.get(row), original = structuredClone(record);
    const [block] = buildingSectors(route, [record]).values();
    const high = Math.max(...record[5].filter((_, i) => i%3 === 2))/10;
    const paint = new Set();
    for (let i = 0; i < block.layer.length; i++) {
      assert.ok(block.xyz[i*3+1] <= high+.001);
      if (block.layer[i] === layers.paint)
        paint.add(new Color().fromArray(block.color, 3*i).getHex());
    }
    if (row === 17923) assert.ok(paint.has(0xd7a84a) && paint.has(0x232831));
    if (row === 5275) assert.ok(paint.has(0x972331) && paint.has(0x9c3935));
    if (row === 16589 || row === 4155) assert.ok(paint.has(0xd47848) && paint.has(0x486077));
    else assert.ok(paint.has(0x334550) && block.layer.includes(layers.slate));
    let stem = 0;
    // In particular, the faces filling the clock dials and arch heads
    // should have real area all the way to the middle.
    for (let i = 0; i < block.index.length; i += 3) {
      const [a, b, c] = block.index.slice(i, i+3).map(j => 3*j);
      // Only the face above the courtyard pediment shares this plane.
      if (row === 5275 && [a, b, c].every(j =>
        block.xyz[j+1] > 56 && block.xyz[j+1] < 74 &&
        Math.abs((block.xyz[j]+1072.7)*34.16 - (block.xyz[j+2]-3374.54)*16.45) < .6)) {
        assert.equal(block.layer[a/3], layers.plain);
        stem++;
      }
      const p = block.xyz, u = [0, 1, 2].map(j => p[b+j]-p[a+j]), v = [0, 1, 2].map(j => p[c+j]-p[a+j]);
      assert.ok(u.some((x, k) => Math.abs(x*v[(k+1)%3] - v[k]*u[(k+1)%3]) > 1e-8));
    }
    if (row === 5275) assert.ok(stem >= 2);
    assert.deepEqual(record, original);
    triangles += block.index.length/3;
  }
  assert.ok(triangles < 26000);
});
