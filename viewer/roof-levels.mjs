// Illustrated distant shells only. The City's loaded model, hand drawings,
// Geometry view, flight clearance and street-level collisions stay separate.
import earcut from "earcut";
import { riverProfile } from "./river-houses.mjs";
import profiles from "../walk/roof-levels/profiles.json" with { type: "json" };

function signature(poly) {
  let h = 2166136261;
  for (const ring of poly) {
    h = Math.imul(h ^ ring.length, 16777619);
    for (const n of ring) h = Math.imul(h ^ n, 16777619);
  }
  return h >>> 0;
}

// Each upper outline sits entirely on the previous solid. USGS contours
// run counterclockwise outside, clockwise inside. City rings run in reverse.
function model(footprint, first, levels) {
  const vertices = [], index = [];
  function slab(poly, bottom, top) {
    const flat = [], holes = [];
    const start = vertices.length / 3;
    for (const ring of poly) {
      if (flat.length) holes.push(flat.length / 2);
      const base = vertices.length / 3;
      for (let j = 0; j < ring.length; j += 2) {
        const p = bottom ? j : ring.length - j - 2;
        const x = ring[p], y = ring[p + 1];
        flat.push(x, y);
        vertices.push(x / 10, y / 10, bottom, x / 10, y / 10, top);
        const a = base + j, b = base + (j + 2) % ring.length;
        index.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    for (const i of earcut(flat, holes)) index.push(start + 2 * i + 1);
  }
  slab(footprint, 0, first);
  let bottom = first;
  for (const [top, polygons] of levels) {
    for (const poly of polygons) slab(poly, bottom, top);
    bottom = top;
  }
  return { vertices: new Float32Array(vertices), index: new Uint16Array(index), floor: 0, draw };
}

const cache = new WeakMap();
export function roofLevels(b, height) {
  const entry = profiles[b[4]];
  if (!entry) return riverProfile(b, height);
  if (b[2] !== "BLDG" || b[9] || b[3].length !== 1) return;
  const [id, date, hash, first, levels] = entry;
  if (b[0] !== id || b[6]?.[0] !== date || b[6][4] !== height ||
      levels.at(-1)[0] !== height || signature(b[3][0]) !== hash) return;
  if (!cache.has(b)) cache.set(b, model(b[3][0], first, levels));
  return cache.get(b);
}

// Feed the existing tile material and row mask. Only the bottom wall ring
// reaches under the terrain. All upper walls start at a measured setback.
function draw(emit) {
  const { vertices: v, index } = this;
  for (let i = 0; i < index.length; i += 3) {
    const a = 3 * index[i], b = 3 * index[i + 1], c = 3 * index[i + 2];
    const roof = v[a + 2] === v[b + 2] && v[a + 2] === v[c + 2];
    const dx = v[b] - v[a], dy = v[b + 1] - v[a + 1], length = Math.hypot(dx, dy);
    const normal = roof ? [0, 1, 0] : [dy / length, 0, dx / length];
    const bays = Math.max(1, Math.round(length / 8.5));
    for (const j of [a, b, c]) {
      const x = v[j], y = v[j + 1], z = v[j + 2] || -8;
      const u = !roof && j !== a && j !== a + 3 ? bays : 0;
      emit(x, z, -y, normal, roof ? "roof" : "wall", u, roof ? 0 : z / 11.6);
    }
  }
}
