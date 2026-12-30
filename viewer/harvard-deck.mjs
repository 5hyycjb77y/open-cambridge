// Street level where Massachusetts Avenue meets the Harvard Bridge. The bare
// earth grid has no bridge deck, and leveling the river pulls the last 100 ft
// of the street down to the water. The 2021 lidar supplies the road profile.
// December 2026 photographs show the granite wall and piers.
// See walk/AVENUE-BRIDGE.md.
import * as T from "three";
import { roadHeight } from "./bridge-profiles.mjs";

const east = 5322.9,
  north = -7665,
  span = Math.hypot(684.4, 1863.2),
  U = 684.4 / span,
  V = -1863.2 / span;
// Station toward Boston, and offset toward the east, as in avenue-bridge.mjs.
export const station = (x, y) => [U * (x - east) + V * (y - north), U * (y - north) - V * (x - east)];
export const place = (t, d) => [east + U * t - V * d, north + V * t + U * d];

export const BOSTON = 1842;
const BANK = 10.4,
  INLAND = -200,
  LANDFALL = 2340;
const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n) => ((n = clamp(n)), n * n * (3 - 2 * n));

// The City's shoreline is within 2 ft of this line for 1,400 ft.
export const shore = (d) => -38 - 0.0762 * d;
// Sixty granite blocks west of the bridge, at the basin railing's
// upstream joint. Both stretches meet on the same north-south cut.
const joinOffset = -312;
export const [joinEast, joinNorth] = place(shore(joinOffset), joinOffset);
export const deckLevel = (t) => roadHeight("harvard", t);
export const nearDeck = (x, y) => {
  const [t, d] = station(x, y);
  return t > -1000 && t < 2900 && Math.abs(d) < 1300;
};
const onDeck = (t, d) => Math.abs(d - 2) < 43 && t < LANDFALL;

// The join between the measured ground and the Cambridge approach.
export function approachJoin(x, y) {
  const [t, d] = station(x, y);
  return Math.abs(t - INLAND) < 40 && Math.abs(d) < 740;
}

// True where the walk uses street level in place of the leveled river.
export function raisedAt(x, y) {
  const [t, d] = station(x, y);
  if (t < INLAND || t > LANDFALL || Math.abs(d) > 700) return false;
  return t < shore(d) + 2.5 || onDeck(t, d);
}
// Street level for one lattice point. The ground stays as measured inland.
export function streetLevel(x, y, ground) {
  const [t, d] = station(x, y);
  if (t < INLAND || t > LANDFALL || Math.abs(d) > 760) return ground(x, y);
  // The profile continues past the modeled abutment and the final walk
  // node. Blend only beyond the last sample on the Boston approach.
  if (t > 2100) {
    const k = ease((t - 2100) / (LANDFALL - 2100));
    const local = ease((t - 2230) / 70);
    const end = (1 - local) * ground(...place(LANDFALL, d)) + local * ground(x, y);
    return deckLevel(t) * (1 - k) + end * k;
  }
  // Keep the old riverbank away from the crossing. The measured profile
  // represents the roadway, not the entire waterfront at the same station.
  const k = clamp((t - INLAND) / 100);
  const bank = ease((Math.abs(d) - 65) / 170);
  const height = (1 - bank) * deckLevel(t) + bank * BANK;
  const level = ground(...place(INLAND, d)) * (1 - k) + height * k;
  const fade = ease((Math.abs(d) - 480) / 210);
  return level * (1 - fade) + ground(x, y) * fade;
}

// Cut the wide plane under the ground at the river wall. Land keeps its level
// up to the wall. The rest lies below the water.
export function splitFloor(x, y, a, basin = false) {
  let rest = [[x - a, y - a], [x + a, y - a], [x + a, y + a], [x - a, y + a]];
  const out = [];
  function cut(poly, f) {
    const below = [], above = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], m = f(...station(...p)), n = f(...station(...q));
      (m <= 0 ? below : above).push(p);
      if (m * n < 0) {
        const s = m / (m - n), c = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
        below.push(c);
        above.push(c);
      }
    });
    return [below, above];
  }
  const keep = (poly, land) => poly.length > 2 && out.push({ poly, land });
  const west = basin ? (t, d) => joinEast - place(t, d)[0] : (t, d) => -640 - d;
  for (const f of [west, (t, d) => d - 640]) {
    const [inside, outside] = cut(rest, f);
    keep(outside, false);
    rest = inside;
  }
  const [land, water] = cut(rest, (t, d) => t - shore(d));
  keep(land, true);
  const [river, boston] = cut(water, (t) => t - 1905);
  keep(river, false);
  keep(boston, true);
  return out;
}

// Granite blocks from the water to the path, with a lighter coping.
export function riverWall(group, x, y, terrain, basin = false) {
  const [, eye] = station(x, y);
  const p = [], c = [], ix = [], tint = new T.Color();
  const tones = [0x8b867c, 0x7d796f, 0x948d80, 0x736f67, 0x88806f];
  function quad(corners, color) {
    const i = p.length / 3;
    tint.setHex(color);
    for (const [t, d, h] of corners) {
      const [e, n] = place(t, d);
      p.push(e, h, -n);
      c.push(tint.r, tint.g, tint.b);
    }
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const top = (d) => terrain.elevationAt(...place(shore(d) - 1.5, d)) + 0.34;
  const block = 5.2;
  for (let k = Math.ceil(Math.max(basin ? joinOffset : -695, eye - 690) / block); k * block < Math.min(695, eye + 690); k++) {
    const a = k * block, b = a + block, courses = 6;
    for (let j = 0; j < courses; j++) {
      const s = j % 2 ? 1.7 : 0, m = a + s, n = b + s - 0.09;
      const h = (d, i) => -5 + ((top(d) - 0.55 + 5) * i) / courses;
      const color = j ? tones[(((k * 7 + j * 3) % 5) + 5) % 5] : 0x3f423c;
      quad([[shore(n), n, h(n, j)], [shore(m), m, h(m, j)], [shore(m), m, h(m, j + 1) - 0.07], [shore(n), n, h(n, j + 1) - 0.07]], color);
    }
    quad([[shore(b) - 0.12, b, -5], [shore(a) - 0.12, a, -5], [shore(a) - 0.12, a, top(a)], [shore(b) - 0.12, b, top(b)]], 0x4a4842);
    quad([[shore(b) + 0.25, b, top(b) - 0.6], [shore(a) + 0.25, a, top(a) - 0.6], [shore(a) + 0.25, a, top(a)], [shore(b) + 0.25, b, top(b)]], 0xa9a498);
    if (Math.abs(a - 2) > 40)
      quad([[shore(b) + 0.25, b, top(b)], [shore(a) + 0.25, a, top(a)], [shore(a) - 2.2, a, top(a)], [shore(b) - 2.2, b, top(b)]], 0xaaa69b);
  }
  if (!ix.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  mesh.name = "River wall at the Harvard Bridge";
  mesh.receiveShadow = true;
  group.add(mesh);
}

// Piers alternate wide and narrow spans, starting with a wide one.
export const piers = [];
for (let t = 67, wide = false; t < BOSTON - 45; wide = !wide) {
  piers.push(t);
  t += wide ? 105 : 76;
}

// Steel girders with curved lower edges, brackets under the walks, bearings
// and dark masonry piers. Heights here are below the deck at each station.
export function underside(parent, { mid, grade, eye, mobile, backdrop = false }) {
  const p = [], c = [], ix = [], tint = new T.Color();
  function face(corners, color) {
    const i = p.length / 3;
    tint.setHex(color);
    for (const [t, d, h] of corners) {
      p.push(t, h, -d);
      c.push(tint.r, tint.g, tint.b);
    }
    for (let k = 2; k < corners.length; k++) ix.push(i, i + k - 1, i + k);
  }
  // A block with separate top and bottom sizes.
  function block(t, d, lo, hi, [w, l], [m, n], color, cap = color) {
    const ring = (a, b, h) => [[t - a / 2, d - b / 2, h], [t + a / 2, d - b / 2, h], [t + a / 2, d + b / 2, h], [t - a / 2, d + b / 2, h]];
    const a = ring(w, l, lo), b = ring(m, n, hi);
    for (let k = 0; k < 4; k++) face([a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]], color);
    face(b, cap);
  }
  const steel = 0x73756d, dark = 0x4b4e4a, stone = 0x5b554c, wet = 0x3b3933, ledge = 0x777064;
  // Seen from across the river the outer girders hide the inner steel.
  // Keep the profile of each span and the same stepped masonry below it.
  const lines = backdrop ? [-30.5, 30.5] : [-30.5, -18.5, -6, 6, 18.5, 30.5];
  const ends = [shore(0) - 1, ...piers, BOSTON + 2];
  const depth = (f) => 3.7 + 3.9 * (2 * f - 1) ** 2;
  for (let i = 1; i < ends.length; i++) {
    const a = ends[i - 1], b = ends[i], far = Math.max(a - eye, eye - b, 0) > (mobile ? 500 : 900);
    const n = backdrop ? 4 : far ? 6 : 12;
    for (let k = 0; k < n; k++) {
      const f = k / n, g = (k + 1) / n, s = a + (b - a) * f, e = a + (b - a) * g;
      const at = (t, d, h) => [t, mid(t) + d, grade(t) + h];
      face([at(s, -35.4, -0.5), at(e, -35.4, -0.5), at(e, 35.4, -0.5), at(s, 35.4, -0.5)], 0x5a5a55);
      for (const side of [-1, 1])
        face([at(s, side * 36.15, 0.5), at(e, side * 36.15, 0.5), at(e, side * 36.15, -1.15), at(s, side * 36.15, -1.15)], 0xada592);
      for (const d of lines) {
        const outer = Math.abs(d) > 30;
        face([at(s, d, -0.5), at(e, d, -0.5), at(e, d, -depth(g)), at(s, d, -depth(f))], outer ? steel : dark);
        face([at(s, d - 0.7, -depth(f)), at(e, d - 0.7, -depth(g)), at(e, d + 0.7, -depth(g)), at(s, d + 0.7, -depth(f))], dark);
        if (backdrop || !outer || (far && k % 2)) continue;
        // A stiffener and the bracket that carries the edge of the walk.
        const o = Math.sign(d), q = d + 0.3 * o;
        if (k % 2 === 0) {
          face([at(s - 0.2, q, -0.5), at(s + 0.2, q, -0.5), at(s + 0.2, q, -depth(f)), at(s - 0.2, q, -depth(f))], 0x5d6059);
          for (const z of [-0.18, 0.18])
            face([at(s + z, d, -0.5), at(s + z, d + 5 * o, -0.5), at(s + z, d + 5 * o, -1.2), at(s + z, d, -3.3)], 0x5d6059);
          face([at(s - 0.3, d + 5 * o, -1.2), at(s + 0.3, d + 5 * o, -1.2), at(s + 0.3, d, -3.3), at(s - 0.3, d, -3.3)], dark);
        }
      }
    }
  }
  for (const t of piers) {
    const m = mid(t), g = grade(t), top = g - 9.2,
      water = g - deckLevel(t) - 4.5;
    // Two stepped courses above a broader base, as in the photographs.
    block(t, m, water - 5, water + 2.3, [12.6, 76], [12.2, 75.4], wet, ledge);
    block(t, m, water + 2.3, water + 3, [13.2, 76.6], [13.2, 76.6], ledge);
    block(t, m, water + 3, top - 0.5, [11.4, 74], [10.8, 73.2], stone, ledge);
    block(t, m, top - 0.5, top, [11.8, 74.2], [11.8, 74.2], ledge);
    for (const d of lines) {
      block(t, m + d, top, top + 0.65, [5, 4.4], [4.6, 4], stone, ledge);
      block(t, m + d, top + 0.65, top + 1.1, [2.6, 2], [1, 1.4], dark);
      block(t, m + d, top + 1.1, g - 7.55, [1, 1.4], [2.6, 2], dark);
    }
  }
  // Solid sides carry the last approach over the lower Boston shore.
  for (let t = BOSTON; t < LANDFALL; t += 20)
    for (const side of [-1, 1]) {
      const at = (s, h) => [s, mid(s) + side * 36.2, grade(s) + h];
      face([at(t, 0.5), at(t + 20, 0.5), at(t + 20, -12), at(t, -12)], 0x9b9484);
    }
  const m = mid(BOSTON);
  face([[BOSTON, m - 36, 0], [BOSTON, m - 36, -16], [BOSTON, m + 36, -16], [BOSTON, m + 36, 0]], 0x7e7869);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  geometry.setIndex(ix);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  mesh.name = "Bridge girders and piers";
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
