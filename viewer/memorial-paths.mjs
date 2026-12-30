// Cambridge's shared path, pedestrian track and sidewalks. Measurements,
// illustration choices and source dates are in walk/memorial-paths.md.
import * as T from "three";
import { finishNow } from "./slices.mjs";
import { pavingGLSL, pavingGrain } from "./paving-grain.mjs";
import { slabAxis, stoneGLSL } from "./paving-stone.mjs";
import earcut from "earcut";
import paths from "../walk/memorial-paths.json" with { type: "json" };
import { noise } from "./memorial-sky.mjs";
import { clipFlatDecks } from "./memorial-waterfront.mjs";
import { surface } from "./memorial-surface.mjs";

export const bikePath = paths.bikePath;
export const walkExclusions = paths.walkExclusions;
const { widths } = paths;
export { surface };

// Each gravel polygon was clipped to cells for streaming. Ignore the
// coincident cut edges so no grass appears across a continuing path.
function gravelBoundary() {
  const all = new Map(),
    groups = new Map();
  for (const [concrete, holes, points] of paths.paving) {
    if (concrete) continue;
    const ring = [];
    const stops = [0, ...holes, points.length / 3];
    for (let k = 1; k < stops.length; k++) {
      for (let i = stops[k - 1]; i < stops[k]; i++) {
        const j = i + 1 < stops[k] ? i + 1 : stops[k - 1];
        const a = points[3 * i],
          b = points[3 * i + 1],
          x = points[3 * j],
          y = points[3 * j + 1];
        const key = a < x || (a === x && b < y) ? [a, b, x, y].join() : [x, y, a, b].join();
        const edge = { a, b, dx: x - a, dy: y - b, key };
        all.set(key, (all.get(key) || 0) + 1);
        ring.push(edge);
      }
    }
    groups.set(points, ring);
  }
  for (const [points, edges] of groups)
    groups.set(
      points,
      edges.filter((e) => all.get(e.key) === 1),
    );
  return groups;
}

// Earcut vertices all lie on the boundary. Sample inside each triangle
// too, so the shader can interpolate distance to a bank without a mask
// texture. Outlines and holes retain the paving source values.
function gravel(batch, points, holes, edges, vertex, height) {
  const indices = new Map();
  function at(x, y) {
    const key = x + "/" + y;
    if (indices.has(key)) return indices.get(key);
    let nearest = 32 * 32;
    for (const { a, b, dx, dy } of edges) {
      const u = x - a,
        v = y - b;
      const t = Math.max(0, Math.min(1, (u * dx + v * dy) / (dx * dx + dy * dy || 1)));
      nearest = Math.min(nearest, (u - t * dx) ** 2 + (v - t * dy) ** 2);
    }
    const id = batch.p.length / 3;
    vertex(batch, [x / 10, y / 10, height], 0xc3ac87, 2, Math.sqrt(nearest) / 10);
    indices.set(key, id);
    return id;
  }
  const tri = earcut(points, holes, 3);
  for (let i = 0; i < tri.length; i += 3) {
    const a = tri[i] * 3,
      b = tri[i + 1] * 3,
      c = tri[i + 2] * 3;
    const center = at(
      (points[a] + points[b] + points[c]) / 3,
      (points[a + 1] + points[b + 1] + points[c + 1]) / 3,
    );
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const mid = at((points[u] + points[v]) / 2, (points[u + 1] + points[v + 1]) / 2);
      batch.ix.push(at(points[u], points[u + 1]), mid, center, mid, at(points[v], points[v + 1]), center);
    }
  }
}

export function addPaths(...args) {
  return finishNow(addPathsSteps(...args));
}

export function* addPathsSteps(scene, route, grain = noise(), flat = false, decks = []) {
  if (!route?.length) return;
  const layer = new T.Group();
  layer.name = "Dr. Paul Dudley White Path and Cambridge walks";
  const material = surface(grain),
    cells = new Map(),
    color = new T.Color();
  function cell(x, y) {
    const id = Math.floor(x / 600) + "," + Math.floor(y / 600);
    if (!cells.has(id)) cells.set(id, { p: [], c: [], uv: [], ix: [] });
    return cells.get(id);
  }
  function vertex(batch, [x, y, h], tint, u, d) {
    batch.p.push(x, h, -y);
    color.setHex(tint);
    batch.c.push(color.r, color.g, color.b);
    batch.uv.push(u, d);
  }
  yield;
  const edges = gravelBoundary();
  for (const [concrete, holes, points] of paths.paving) {
    const batch = cell(points[0] / 10, points[1] / 10);
    if (!concrete) {
      // Keep the gravel surface at its original grade. Walk recesses the base beneath it.
      gravel(batch, points, holes, edges.get(points), vertex, flat ? 0.365 : 0.32);
      continue;
    }
    const first = batch.p.length / 3;
    const outer = points.slice(0, holes.length ? holes[0] * 3 : points.length);
    const [u, v] = slabAxis(outer.filter((_, i) => i % 3 !== 2));
    const angle = Math.atan2(v, u);
    for (let i = 0; i < points.length; i += 3) {
      vertex(batch, [points[i] / 10, points[i + 1] / 10, 0.447], 0xd0c6b3, 3, angle);
    }
    for (const idx of earcut(points, holes, 3)) batch.ix.push(first + idx);
  }
  // Preserve the survey stripes where the path crosses a side street.
  yield;
  for (const [yellow, xy] of paths.paint) {
    const batch = cell(xy[0] / 100, xy[1] / 100),
      start = batch.p.length / 3;
    for (let j = 0; j < xy.length; j += 2) {
      vertex(batch, [xy[j] / 100, xy[j + 1] / 100, 0.53], yellow ? 0xf9bc3c : 0xf0ebd7, 4, 0);
    }
    for (const i of earcut(xy)) batch.ix.push(start + i);
  }
  // Walk keeps these sidewalks, except on the bridges it raises. In the race
  // those same sidewalks rise with the individually drawn bridge decks.
  for (const batch of cells.values())
    if (!flat || decks.length) clipFlatDecks({ ...batch, kind: 0 }, flat ? decks : undefined);
  // The waterfront side is positive. Average the tangent at each station
  // so every pair of five-foot sections shares an edge, also across cells.
  // Continue the deck behind the starting gate so the following camera
  // starts over pavement. The extension is outside the playable route.
  const first = bikePath[0],
    second = bikePath[1];
  const runIn = 10;
  const samples = Array.from({ length: runIn }, (_, i) =>
    first.map((v, j) => v + (i - runIn) * (second[j] - v)),
  ).concat(bikePath);
  let d = -runIn * Math.hypot(second[0] - first[0], second[1] - first[1]),
    prev;
  const last = samples.length - 1;
  for (let i = 0; i <= last; i++) {
    if (!(i % 128)) yield;
    const [x, y, h] = samples[i],
      r = widths[Math.max(0, i - runIn)] / 2;
    const p = samples[Math.max(0, i - 1)],
      q = samples[Math.min(last, i + 1)];
    const angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const at = (s, z) => [x - Math.sin(angle) * s, y + Math.cos(angle) * s, z];
    if (i) {
      const batch = cell(x, y),
        from = d;
      d += Math.hypot(x - p[0], y - p[1]);
      function strip(a, b, c, e, tint, left = 4, right = 4) {
        const start = batch.p.length / 3;
        vertex(batch, a, tint, left, from);
        vertex(batch, b, tint, right, from);
        vertex(batch, c, tint, right, d);
        vertex(batch, e, tint, left, d);
        batch.ix.push(start, start + 1, start + 2, start, start + 2, start + 3);
      }
      strip(
        prev.at(-prev.r, h),
        prev.at(prev.r, h),
        at(r, h),
        at(-r, h),
        d > 17500 ? 0x85837f : 0x66696b,
        -1,
        1,
      );
      for (const sign of [-1, 1]) {
        const j = sign * prev.r,
          k = sign * r;
        if (d > 17500 && d < 21100) {
          // Low, worn margin on both edges. It sits beneath crossing paths.
          const rim = sign > 0 ? 3.45 : 2.3;
          strip(
            prev.at(j, 0.359),
            prev.at(j + sign * rim, 0.359),
            at(k + sign * rim, 0.359),
            at(k, 0.359),
            0xab9270,
            5,
            6,
          );
        }
        strip(prev.at(j, h), prev.at(j + sign * 0.19, 0.28), at(k + sign * 0.19, 0.28), at(k, h), 0x756d60);
      }
      if (d < 1240) {
        // Low parapet and railing at Broad Canal, where planimetric
        // water continues under the road and the adjoining deck.
        const edge = 6.4;
        strip(prev.at(prev.r, 0.454), prev.at(edge, 0.454), at(edge, 0.454), at(r, 0.454), 0xb5ab9c);
        strip(prev.at(edge, 0.454), prev.at(edge, -5), at(edge, -5), at(edge, 0.454), 0x8a8277);
        for (const [z, thick] of [
          [0.46, 0.47],
          [1.25, 0.12],
          [3.73, 0.15],
          [4.02, 0.18],
        ]) {
          const paint = z < 1 ? 0xbcb09e : 0x23473f;
          strip(
            prev.at(edge - 0.64, z),
            prev.at(edge - 0.64, z + thick),
            at(edge - 0.64, z + thick),
            at(edge - 0.64, z),
            paint,
          );
          strip(
            prev.at(edge - 0.64, z + thick),
            prev.at(edge, z + thick),
            at(edge, z + thick),
            at(edge - 0.64, z + thick),
            paint,
          );
        }
        const lerp = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
        for (let j = 0; j < 6; j++) {
          const z0 = j ? 1.25 : 0.84,
            z1 = j ? 3.76 : 4.08;
          const post = (z, u) => lerp(prev.at(edge - 0.57, z), at(edge - 0.57, z), u);
          const a = j / 6,
            b = a + (j ? 0.015 : 0.055);
          strip(post(z0, a), post(z0, b), post(z1, b), post(z1, a), 0x28554e);
        }
      }
    }
    prev = { at, r };
  }
  for (const { p, c, uv, ix } of cells.values()) {
    yield;
    if (!ix.length) continue;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.name = "Charles River paths";
    layer.add(mesh);
  }
  scene.add(layer);
  return layer;
}
