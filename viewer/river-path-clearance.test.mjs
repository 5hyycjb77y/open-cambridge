import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as T from "three";
import route from "../walk/memorial-route.json" with { type: "json" };
import { readCity } from "./context.js";
import { eliotUnderpass } from "./eliot-bridge.mjs";
import { drawGround } from "./ground.js";
import { nearDeck } from "./harvard-deck.mjs";
import { belowLongfellow } from "./longfellow-bridge.mjs";
import { riverDistance } from "./memorial-layer.mjs";
import { addPaths } from "./memorial-paths.mjs";
import { isCharles } from "./memorial-water.mjs";
import { createTerrain, drapeDetails, drapeGround } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";

const size = 880, step = 2, width = size / step;

// Interpolate the final triangles instead of querying terrain.elevationAt.
// Two surfaces can agree at their vertices and still cross in between.
function sample(mesh, west, south, draw, gravel = false) {
  const { position: p, uv } = mesh.geometry.attributes, index = mesh.geometry.index.array;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i], b = index[i + 1], c = index[i + 2];
    const tag = uv.getX(a);
    if (gravel && tag !== 2) continue;
    const ax = (p.getX(a) - west) / step, ay = (-p.getZ(a) - south) / step;
    const bx = (p.getX(b) - west) / step, by = (-p.getZ(b) - south) / step;
    const cx = (p.getX(c) - west) / step, cy = (-p.getZ(c) - south) / step;
    const dx = bx - ax, dy = by - ay, ex = cx - ax, ey = cy - ay, det = dx * ey - dy * ex;
    if (!det) continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), right = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const bottom = Math.max(0, Math.ceil(Math.min(ay, by, cy))), top = Math.min(width - 1, Math.floor(Math.max(ay, by, cy)));
    for (let y = bottom; y <= top; y++) for (let x = left; x <= right; x++) {
      const u = ((x - ax) * ey - (y - ay) * ex) / det, v = ((y - ay) * dx - (x - ax) * dy) / det;
      if (u >= 0 && v >= 0 && u + v <= 1)
        draw(y * width + x, p.getY(a) * (1 - u - v) + p.getY(b) * u + p.getY(c) * v, tag);
    }
  }
}

test("walks and gravel clear the rendered ground along the mapped Charles and at its crossings", async t => {
  const root = new URL("../", import.meta.url), before = globalThis.fetch;
  globalThis.fetch = async path => new Response(readFileSync(new URL(String(path).split("?")[0], root)));
  t.after(() => { globalThis.fetch = before; });
  const { streets, water } = await readCity();
  const terrain = walkSurface(createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water));
  terrain.raised = true;
  const paths = addPaths(new T.Group(), route, undefined, true, terrain.decks);
  drapeDetails(paths, terrain.land);
  for (const mesh of paths.children) mesh.geometry.computeBoundingBox();

  // Cover the whole shoreline, including the Boston side wherever the City
  // maps paths. A cell's far corner is 623 feet from the center. The 790 ft
  // cutoff includes at least the first 167 feet inland on both banks.
  const distance = riverDistance(water), shore = water.find(isCharles)[0];
  const edge = axis => {
    const coords = shore.filter((_, i) => i % 2 === axis).map(v => v / 10);
    return [Math.floor((Math.min(...coords) - 790) / size) * size, Math.max(...coords) + 790];
  };
  const [west, east] = edge(0), [south, north] = edge(1);
  const material = { mat: new T.MeshStandardMaterial(), w: 5, h: 5 };
  const mats = { grass: material, walk: material, solid: material, pave: material };
  const { footpaths, walks, lawns } = streets;
  const local = { footpaths, walks, lawns, riverWater: () => material.mat, passesBelow: eliotUnderpass, belowDeck: belowLongfellow };
  const [grass, path, sidewalk, gravel] = Array.from({ length: 4 }, () => new Float32Array(width * width));
  const checks = {};
  for (let l = west; l < east; l += size) for (let b = south; b < north; b += size) {
    const x = l + size / 2, y = b + size / 2;
    if (distance(x, y, 900) >= 790) continue;
    const group = new T.Group();
    drawGround(group, local, [], x, y, mats, null, false, true, false, undefined, null, nearDeck(x, y), terrain.basin, true);
    const children = group.children.filter(m => ["Ground and verges", "Sidewalks and footpaths", "Paths below bridges"].includes(m.name));
    // Keep the original local height as a test tag to distinguish the
    // footpath from the .39 ft sidewalk in their shared material batch.
    for (const mesh of children) {
      const { position, uv } = mesh.geometry.attributes;
      for (let i = 0; i < position.count; i++) uv.setX(i, position.getY(i));
    }
    drapeGround({ children, userData: {} }, terrain, x, y);
    for (const layer of [grass, path, sidewalk, gravel]) layer.fill(-Infinity);
    // Sample off grid lines so shared edges do not dominate the result.
    const left = l + .73, bottom = b + .53;
    for (const mesh of children) {
      const land = mesh.name === "Ground and verges";
      sample(mesh, left, bottom, (i, h, tag) => {
        const layer = land ? grass : tag > .38 ? sidewalk : path;
        layer[i] = Math.max(layer[i], h);
      });
    }
    for (const mesh of paths.children) {
      const { min, max } = mesh.geometry.boundingBox;
      if (min.x > l + size || max.x < l || -max.z > b + size || -min.z < b) continue;
      sample(mesh, left, bottom, (i, h) => { gravel[i] = Math.max(gravel[i], h); }, true);
    }
    function check(name, i, gap) {
      const s = checks[name] ??= { count: 0, min: Infinity };
      s.count++;
      if (gap < s.min) {
        s.min = gap;
        s.at = [left + i % width * step, bottom + Math.floor(i / width) * step];
      }
    }
    for (let i = 0; i < grass.length; i++) {
      if (Number.isFinite(path[i])) check("footpath", i, path[i] - grass[i]);
      if (Number.isFinite(sidewalk[i])) check("sidewalk", i, sidewalk[i] - grass[i]);
      if (Number.isFinite(gravel[i])) {
        check("gravel", i, gravel[i] - grass[i]);
        if (Number.isFinite(path[i])) check("gravelFinish", i, gravel[i] - path[i]);
      }
    }
  }
  for (const [name, minimum] of Object.entries({ footpath: 320000, sidewalk: 380000, gravel: 67000, gravelFinish: 67000 })) {
    const { count, min, at } = checks[name];
    t.diagnostic(`${name}: ${count} samples, least clearance ${min.toFixed(4)} ft at ${at}`);
    assert.ok(count >= minimum, `missing ${name} samples`);
    assert.ok(min > .005, `${name} clearance ${min} ft at ${at}`);
  }
});
