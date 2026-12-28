// Leverett House. F faces the court from Grant, G from the east.
// There are four bevelled corners to the folded screen. At a bevel
// both ends of the facet are outside crests, not a crest and a valley.
import { centres, pair } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { panel } from "./panels.mjs";
import { site } from "./site.mjs";

const ashlar = 0xd0c5b2, cream = 0xdcd1bf, warm = 0xc7b9a4, joint = 0x908678;
const shadow = 0x4b4943, iron = 0x3d4242, metal = 0xa39e92, silver = 0xece9e0;
const enamel = 0xf6f4eb, zinc = 0xbabbb7, membrane = 0xe1e0d7, tar = 0x676963;

const options = { minW: 3, minH: 5, groundSection: true, seams: true, openRoof: screen };
export const studies = {
  5425: site(5425, "Leverett House · Tower F", "stone", ashlar, membrane, 12, 199.35, 101.62, {
    ...options, frontX: -1226.556, frontY: -3066.656,
  }),
  5330: site(5330, "Leverett House · Tower G", "stone", ashlar, membrane, 12, 289.41, 102.29, {
    ...options, frontX: -1086.51, frontY: -3113.992,
  }),
};

const near = (a, b) => Math.abs(a - b) < 0.04;
const key = pt => pt.slice(0, 2).join(",");
const edge = (a, b) => a < b ? a + "/" + b : b + "/" + a;

// The City model closes a concertina of upright panels with a horizontal
// lid. Only open that lid in Illustrated. Match every outer edge of both
// horizontal sheets to a whole wall on the same coordinates first.
function sheet(triangles, walls, low, high, area) {
  const edges = new Map();
  let total = 0;
  for (const t of triangles) {
    if (t.length !== 3 || !t.every(v => near(v[2], high))) return;
    const [[x, y], [a, b], [c, d]] = t;
    total += Math.abs((a - x) * (d - y) - (b - y) * (c - x)) / 2;
    for (let j = 0; j < 3; j++) {
      const k = edge(key(t[j]), key(t[(j + 1) % 3]));
      edges.set(k, (edges.get(k) ?? 0) + 1);
    }
  }
  if (!near(total, area)) return;
  for (const { f, tris } of walls) {
    if (!near(f.base, low) || !near(f.base + f.h, high) || tris.length !== 2) return;
    const points = tris.flatMap(([t]) => t);
    const ends = y => [...new Map(points.filter(v => near(v[2], y)).map(v => [key(v), v])).values()];
    const top = ends(high), bottom = ends(low);
    // The lower wall feet drift up to 0.00062 ft in the Walk tile.
    if (top.length !== 2 || bottom.length !== 2 ||
        !top.every(([x, y]) => bottom.some(([a, b]) => Math.hypot(a - x, b - y) < 0.001))) return;
    const span = edge(...top.map(key));
    if (edges.get(span) !== 1) return;
    edges.delete(span);
  }
  return edges.size === triangles.length - 1 && [...edges.values()].every(n => n === 2);
}

function screen(frames, roof) {
  const court = frames.find(({ f }) => f.front)?.f;
  if (!court || frames.length !== 64 || roof?.length !== 60) return;
  const s = studies[court.row];
  if (!s || !near(court.X, s.frontX) || !near(court.Y, s.frontY) ||
      !near(court.w, s.frontWidth) || !near(court.bearing, s.bearing)) return;
  const [low, high, deckArea, area] = court.row === 5425 ?
    [102.802, 113.602, 4662.23, 2129.32] : [104.047, 114.418, 4694.15, 2157.44];
  const walls = frames.filter(({ f }) => !f.base), panels = frames.filter(({ f }) => f.base);
  const deck = roof.filter(t => near(t[0][2], low)), cap = roof.filter(t => near(t[0][2], high));
  if (deck.length === 2 && walls.length === 4 && cap.length === 58 &&
      sheet(deck, walls, 0, low, deckArea) && sheet(cap, panels, low, high, area)) return cap;
}

function fold(f, p, study) {
  f.omit = true;
  const theta = study.bearing * Math.PI / 180, u = -Math.cos(theta), v = Math.sin(theta);
  const crest = x => {
    const a = f.X + f.u * x - study.frontX, b = f.Y + f.v * x - study.frontY;
    return Math.abs(a * u + b * v - 51) > 35.3 || Math.abs(a * v - b * u + 23) > 15.3;
  };
  const w = f.w, h = f.h;
  const left = crest(0), right = crest(w);
  if (left && right) {
    p.form([[0.28, h], [w - 0.28, h], [w / 2, 0.88, -0.8]], 0, enamel);
  } else {
    const at = (x, y) => [left ? x : w - x, y, (y / h - 1) * 0.69];
    p.form([at(0.29, h), at(w - 0.34, h), at(0.88, 0.71)], 0, enamel);
    p.form([at(w, h - 1.03), at(1.52, 0.82), at(w, 0.82)], 0, silver);
  }
  if (left) p.box(0.07, 0, -0.48, 0.18, h, 0.19, metal);
  if (f.dist < (f.mobile ? 156 : 319)) {
    for (const y of [1.05, h * 0.43, h * 0.75, h - 0.18])
      panel(p, w / 2, y, (y / h - 1) * 0.69 - 0.12, w, 0.17, metal);
  }
}

function penthouse(f, p) {
  const long = f.row === 5425, w = long ? 41.37 : 20.55, x = long ? 40.92 : 50.76;
  const y = f.h, top = long ? 113.34 : 113.41, z = -23.18;
  p.box(51, y - 0.1, z, 66.48, 0.72, 25.12, tar);
  p.box(x, y, z, w, top - y - 0.29, 20.97, zinc);
  p.box(x, top - 0.31, z, w + 0.28, 0.31, 21.25, membrane);
  for (const s of pair) {
    p.box(x, top, z + 10.43 * s, w, 0.14, 0.16, silver);
    p.box(x + (w / 2 - 0.09) * s, top, z, 0.17, 0.14, 20.84, silver);
    p.box(51, y + 0.6, z + 12.35 * s, 66.47, 0.37, 0.36, metal);
  }
  if (long) {
    p.box(71.53, y + 0.56, z, 18.84, 0.45, 20.68, zinc);
    p.column(72.56, y + 0.98, -22.82, 5.68, 3.16, metal);
    p.column(72.56, y + 4.08, -22.82, 5.87, 0.44, silver);
    p.column(72.56, y + 4.51, -22.82, 4.36, 0.71, zinc);
    p.column(64.52, y + 0.96, -32.01, 2.87, 1.7, cream);
    if (f.dist < 290) for (const a of [22.33, 41.18])
      for (const t of centres(3, z, 0.52)) p.box(a, top, t, 1.48, 0.23, 0.28, metal);
  } else {
    for (const a of [29.44, 72.83]) {
      p.box(a, y + 0.61, -23.58, 12.9, top - y - 0.88, 8.15, iron);
      p.box(a, top - 0.33, -23.58, 13.1, 0.33, 8.36, zinc);
      for (const u of centres(4, a, 3.03)) for (const t of [-21.87, -25.31]) {
        p.column(u, top, t, 2.88, 0.24, iron);
        if (f.dist < 286) p.column(u, top + 0.23, t, 0.51, 0.09, metal);
      }
      p.box(a, y + 0.5, -16.06, 14.01, 1.81, 5.42, metal);
    }
  }
}

// The smaller metal sash pivots on a central axis. Leave the dark
// reveal fixed and turn the glass, stile and edge strips together.
function pivot(f, p, x, y, h, side, index) {
  const w = 2.48, a = y + 2.15, b = h - 2.94;
  const detail = f.dist < (f.mobile ? 158 : 298);
  const open = detail && (17 * index + 3 * side + f.row) % 13 < 2;
  if (detail) {
    panel(p, x, y + 0.047, 0.071, w + 0.34, h - 0.61, shadow);
    panel(p, x, y + 0.16, 0.18, w + 0.13, 1.85, warm);
    if (f.fine && (!f.mobile || index < 30))
      p.box(x, y + 0.15, 0.19, w + 0.1, 0.13, 0.38, joint);
  }
  if (!open) {
    panel(p, x, a - 0.116, 0.152, w + 0.238, b + 0.23, silver);
    p.glass(x, a, 0.213, w, b, 0);
    if (detail) panel(p, x, a, 0.269, 0.113, b, silver);
    return;
  }
  const turn = side * (index % 2 ? 0.42 : 0.33), c = Math.cos(turn), s = Math.sin(turn);
  const frame = (u, v, width, height) =>
    p.box(x + u * c, v, 0.44 - u * s, width, height, 0.13, silver, 0, turn);
  // The dark reveal occludes the inboard edge of the turning sash.
  p.glass(x, a, 0.44, w, b, 0, null, turn);
  for (const u of [-w / 2, 0, w / 2]) frame(u, a, 0.113, b);
  for (const v of [a - 0.081, a + b - 0.027]) frame(0, v, w + 0.1, 0.136);
}

function upper(f, p, spans) {
  const x = f.w / 2, start = 11.84, pitch = (f.h - start - 1.28) / 11;
  const detail = f.dist < (f.mobile ? 165 : 319);
  p.box(x, f.h - 0.43, 0, f.w + 0.35, 0.43, 0.56, cream);
  p.box(x, 9.44, 0, f.w + 0.14, 2.18, 0.52, ashlar);
  for (let j = 0; j < 11; j++) {
    const y = start + j * pitch, h = pitch - 0.96;
    panel(p, x, y - 0.29, 0.064, f.w - 0.86, 0.31, shadow);
    p.box(x, y + h, 0.125, f.w - 0.29, 0.744, 0.38, cream);
    let left = 0;
    for (const [i, width] of spans.entries()) {
      const mid = left + width / 2, w = width - 8.95, index = j * 6 + i;
      if (detail) {
        panel(p, mid, y, 0.069, w + 0.6, h, shadow);
        if (i) panel(p, left, y, 0.085, 0.096, h, joint);
      }
      panel(p, mid, y + 0.03, 0.144, w + 0.3, h - 0.24, silver);
      p.glass(mid, y + 0.173, 0.198, w, h - 0.53, 0);
      if (f.fine) p.box(mid, y, 0.223, w + 0.39, 0.144, 0.417, zinc);
      for (const s of pair) pivot(f, p, mid + s * (width / 2 - 2.33), y, h, s, index);
      left += width;
    }
  }
}

// Two glazed leaves, one on either side of the middle pier. The
// limestone end bays and the transom line continue around the corners.
function lobby(f, p, spans) {
  const d = 4.28, z = -d + 0.31, w = f.w, height = 9.51;
  f.recess = arcade(f, height, [
    [-Infinity, d - 0.18, null], [d - 0.18, w - d + 0.18, d], [w - d + 0.18, Infinity, null],
  ]);
  p.box(w / 2, 9.26, -d / 2, w, 0.37, d + 0.19, warm);
  p.box(w / 2, -2, -d - 0.37, w - 2 * d + 0.16, 11.32, 1.08, warm);
  // Each side owns its left corner column, including the return.
  p.box(1.22, -1.94, -1.22, 2.07, 11.29, 2.07, ashlar);
  const sill = f.front ? 0.52 + Math.max(...[0.34, 0.5, 0.66].flatMap(a =>
    [0, -d].map(t => f.rise?.(w * a, t) ?? 0))) : 0;
  let left = 0;
  for (const [i, width] of spans.entries()) {
    if (i) {
      p.box(left, -1.94, -1.24, 2.13, 11.31, 2.2, cream);
      if (f.fine) panel(p, left + 0.43, -1.36, -0.085, 0.046, 10.52, warm);
    }
    const l = Math.max(d, left), r = Math.min(w - d, left + width);
    const mid = (l + r) / 2, door = f.front && (i === 2 || i === 3);
    const rail = f.front ? sill + 7.42 : 7.42, step = (r - l) / 5;
    for (let k = 0; k < 5; k++) {
      const x = l + (k + 0.5) * step;
      p.glass(x, rail + 0.08, z, step - 0.112, 9.2 - rail, 4);
      if (door || k === 0 || k === 4 || (!f.front && i % 3 === 1))
        p.glass(x, -1.59, z, step - 0.115, rail + 1.58, 4);
      if (f.fine) p.box(l + k * step, -1.49, z + 0.053, 0.109, 10.78, 0.132, metal);
    }
    p.box(mid, rail - 0.067, z + 0.075, r - l, 0.14, 0.16, metal);
    if (door) {
      p.box(mid, sill - 1.82, -d / 2, r - l, 1.82, d, joint);
      for (const s of pair) p.box(mid + s * step / 2, sill, z + 0.16, 0.21, 7.44, 0.18, silver);
      for (const a of [0, 3.25, 7.22])
        p.box(mid, sill + a, z + 0.18, step, a === 0 ? 0.39 : 0.22, 0.18, silver);
      p.box(mid + (i === 2 ? 1 : -1) * 1.27, sill + 2.52, z + 0.37, 0.105, 1.84, 0.12, iron);
      p.column(mid, 9.14, -2.26, 0.71, 0.16, silver);
    }
    left += width;
  }
}

export function draw(f, p, study) {
  if (f.base) fold(f, p, study);
  else {
    // Only the outer picture windows are squeezed on the three-bay ends.
    const end = (f.w - 16.95) / 2;
    const spans = f.w < 50 ? [end, 16.95, end] : Array(6).fill(f.w / 6);
    lobby(f, p, spans);
    upper(f, p, spans);
    if (f.front) penthouse(f, p);
  }
  return true;
}
