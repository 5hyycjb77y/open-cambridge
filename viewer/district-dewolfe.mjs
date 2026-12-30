// Boston University's DeWolfe Boathouse. The 2010 City solid gives the roof,
// its vaults and the floor heights, but fills the deep porches out to the
// eaves. This study removes those outer walls and draws the real ones behind
// them, with the plaza, boat bays and docks. Photographs, sources and
// estimates are in walk/dewolfe-boathouse.md.
import { dewolfe } from "./building-seats.mjs";

export const studies = {
  5: {
    ...dewolfe,
    requiresTerrain: true,
    name: "DeWolfe Boathouse",
    kind: "wood",
    tone: 0xd9bf78,
    use: "civic",
    floors: 2,
    bearing: 3,
    frontWidth: 98.3,
    section: true,
    upper: true,
    canopy: true,
    seams: true,
    plazaWalls: true,
    roof: 0x86a295,
  },
};

const yellow = 0xdcc078,
  shade = 0xb99c5c,
  white = 0xe9eae6,
  red = 0x6e2028,
  copper = 0x5d9181,
  seam = 0x6f8f82,
  granite = 0x57595c,
  joint = 0x3f4144,
  cap = 0x77797b,
  steel = 0xb4b8b8,
  black = 0x24272a,
  slate = 0x5a5f62,
  tan = 0xa8876c,
  deckwood = 0x8c8071,
  park = 0x1f5a41;
// Heights above the foot of the surveyed walls, in feet. Fronts are measured
// from the east end of the street side, with z negative toward the river.
export const floor = 22.26;
const eave = 33.54,
  under = 31.7,
  sill = 11.7;
export const outline = [
  [0.4, 0], [98.7, 0], [98.7, -18.7], [120.1, -18.7], [120.1, -58.8], [98.7, -58.8],
  [98.7, -71.2], [0.4, -71.2], [0.4, -58.6], [-21.2, -58.6], [-21.2, -18.7], [0.4, -18.7],
];
const E = -Math.PI / 2,
  W = Math.PI / 2,
  S = Math.PI;
// Walls behind the eaves: left end as seen from outside, direction, length and kind.
export const walls = [
  [17, -4.5, 0, 65, "street"],
  [17, -21.7, E, 17.2, "porch"],
  [82, -4.5, W, 17.2, "porch"],
  [-17.7, -21.7, 0, 19, "band"],
  [1.3, -21.7, 0, 15.7, "doors"],
  [82, -21.7, 0, 15.7, "doors"],
  [97.7, -21.7, 0, 18.9, "band"],
  [-17.7, -55.3, E, 33.6, "band"],
  [116.6, -21.7, W, 33.6, "band"],
  [116.6, -55.3, S, 21.4, "band"],
  [95.2, -55.3, W, 12.4, "band"],
  [95.2, -67.7, S, 91.3, "river"],
  [3.9, -67.7, E, 12.4, "band"],
  [3.9, -55.3, S, 21.6, "band"],
];

// A pen for one straight wall: s runs left to right, out is toward the viewer.
function face(p, x, z, t) {
  const c = Math.cos(t),
    n = Math.sin(t),
    at = (s, out) => [x + c * s + n * out, z - n * s + c * out];
  return {
    box(s, y, out, w, h, d, color, tilt = 0) {
      const [a, b] = at(s, out);
      p.box(a, y, b, w, h, d, color, tilt, t);
    },
    glass(s, y, out, w, h) {
      const [a, b] = at(s, out);
      p.glass(a, y, b, w, h, 1, null, t);
    },
    sign(s, y, out, w, h, text, back, tone) {
      const [a, b] = at(s, out);
      p.sign(a, y, b, w, h, text, back, tone, t);
    },
    form(points, out, color) {
      p.form(
        points.map(([s, y]) => {
          const [a, b] = at(s, out);
          return [a, y, b];
        }),
        0,
        color,
        Math.abs(n) > 0.5 ? "side" : "wall",
      );
    },
  };
}

const near = (f) => f.dist < (f.mobile ? 260 : 420);

function boards(f, q, s, y, w, h, out = 0) {
  if (!out) q.box(s, y, -0.2, w, h, 0.4, yellow);
  if (near(f)) for (let a = y + 0.55; a < y + h - 0.1; a += 0.55) q.box(s, a, 0.02 + out, w, 0.07, 0.06, shade);
}

// Dark red sash with a row of small panes above, set in white trim.
function sash(f, q, s, y, w, h, count, low = false) {
  const pitch = w / count;
  q.box(s, y - 0.15, 0.05, w + 0.3, h + 0.3, 0.24, red);
  for (let i = 0; i < count; i++) {
    const a = s + (i - (count - 1) / 2) * pitch;
    q.glass(a, y + 0.12, 0.2, pitch - 0.34, h - 0.24);
    if (!near(f)) continue;
    if (!low) q.box(a, y + h * 0.7, 0.24, pitch - 0.3, 0.16, 0.1, red);
    for (const k of [-1, 0, 1]) q.box(a + (k * pitch) / 4, low ? y : y + h * 0.7, 0.23, 0.07, low ? h : h * 0.3, 0.06, red);
  }
}

function wall(f, p, [x, z, t, w, kind]) {
  const q = face(p, x, z, t),
    mid = w / 2;
  // Lower story, down to the bank or the dock.
  q.box(mid, 11, -0.2, w, floor - 11, 0.4, kind === "river" ? 0xb7b4aa : yellow);
  q.box(mid, 5, -0.2, w, 6, 0.5, granite);
  if (kind === "band" && near(f)) boards(f, q, mid, 11, w, floor - 11.4, 0.001);
  // White frieze below the soffit and a board at the floor.
  q.box(mid, floor + 8.8, -0.12, w, under - floor - 8.8, 0.5, white);
  q.box(mid, floor - 0.35, 0, w + 0.1, 0.5, 0.5, copper);
  if (kind === "street") {
    boards(f, q, mid, floor, w, 2.4);
    q.box(mid, floor + 2.4, -0.05, w, 0.6, 0.5, white);
    q.box(mid, floor + 3, -0.2, w, 5.8, 0.4, white);
    for (const k of [-1, 1]) {
      sash(f, q, mid + k * 25.5, floor + 3.1, 3.4, 5.5, 1);
      sash(f, q, mid + k * 16.4, floor + 3.1, 11.4, 5.5, 3);
      sash(f, q, mid + k * 7.9, floor + 3.1, 3.4, 5.5, 1);
    }
    q.box(mid, floor + 3, -0.1, 10.4, 5.8, 0.34, yellow);
    boards(f, q, mid, floor + 3, 10.4, 5.8, 0.07);
    plaque(f, q, mid);
  } else if (kind === "band") {
    boards(f, q, mid, floor, w, 5.6);
    q.box(mid, floor + 2.3, 0.02, w, 0.55, 0.3, white);
    q.box(mid, floor + 5.6, -0.05, w, 0.8, 0.5, white);
    q.box(mid, floor + 6.4, -0.2, w, 2.4, 0.4, white);
    const count = Math.max(1, Math.round(w / 11)),
      pitch = w / count;
    for (let i = 0; i < count; i++) {
      sash(f, q, (i + 0.5) * pitch, floor + 6.5, pitch - 1.4, 2.1, Math.max(1, Math.round(pitch / 4.2)), true);
      if (i) q.box(i * pitch, floor, 0.06, 0.9, 6, 0.3, white);
    }
    for (const s of [0.35, w - 0.35]) q.box(s, floor, 0.06, 0.8, 8.8, 0.36, white);
  } else if (kind === "porch") {
    boards(f, q, mid, floor, w, 2.4);
    q.box(mid, floor + 2.4, -0.05, w, 0.6, 0.5, white);
    q.box(mid, floor + 3, -0.2, w, 5.8, 0.4, white);
    sash(f, q, mid, floor + 3.1, w - 2, 5.5, 3);
  } else if (kind === "doors") {
    q.box(mid, floor, -0.2, w, 8.8, 0.4, white);
    for (const s of [2.2, w - 2.2]) sash(f, q, s, floor + 0.9, 3, 7.6, 1);
    sash(f, q, mid, floor + 0.05, 6.6, 8.4, 2);
    q.box(mid, floor + 0.05, 0.22, 0.4, 6, 0.2, red);
    for (const k of [-1, 1]) q.box(mid + k * 0.5, floor + 2.6, 0.4, 0.12, 1.5, 0.12, steel);
  } else {
    // River side: a glazed middle behind a balcony, and boat bays below.
    boards(f, q, mid, floor, w, 8.8);
    sash(f, q, mid, floor + 0.3, 47, 8.2, 12);
    for (const k of [-1, 1]) sash(f, q, mid + k * 34.5, floor + 3.1, 12, 5.4, 3);
    for (let i = 0; i < 5; i++) {
      const s = mid + (i - 2) * 17.4;
      q.box(s, sill, 0.1, 14.6, 9.4, 0.3, white);
      q.box(s, sill, 0.24, 13.6, 8.9, 0.2, red);
      q.glass(s, sill + 5.4, 0.36, 12.8, 2.6);
      if (near(f)) for (let y = 1.6; y < 5.4; y += 1.6) q.box(s, sill + y, 0.35, 13.5, 0.1, 0.06, 0x54161d);
    }
  }
}

// The five-sided sign carries the building's name and crossed oars. The
// university's crest between them is left out on purpose.
function plaque(f, q, s) {
  const y = floor + 3.3,
    shape = (g) => [
      [s - 1.45 + g, y + g], [s + 1.45 - g, y + g], [s + 1.45 - g, y + 3.2],
      [s + 2.2 - g * 1.2, y + 4.1], [s, y + 5.35 - g * 1.2], [s - 2.2 + g * 1.2, y + 4.1], [s - 1.45 + g, y + 3.2],
    ];
  q.form(shape(0), 0.16, 0x8c2432);
  q.form(shape(0.19), 0.24, 0xeadfce);
  if (!near(f)) return;
  for (const k of [-1, 1]) {
    const lean = Math.atan2(2.9, k * 2.3),
      at = (t) => [s + k * (t - 0.5) * 2.3, y + 0.85 + t * 2.9];
    q.box(s, y + 2.25, 0.3, 3.7, 0.1, 0.05, 0xc4b9a6, lean);
    const [a, b] = at(0.97);
    q.box(a, b - 0.17, 0.33, 0.72, 0.34, 0.05, 0x8c2432, lean);
  }
  if (!f.fine) return;
  q.sign(s, y + 4.1, 0.4, 2.1, 0.5, "DEWOLFE", null, 0x4b4038);
  q.sign(s, y + 3.72, 0.4, 2.1, 0.5, "BOATHOUSE", null, 0x4b4038);
}

const arches = {
  street: { x: 0, z: -3.8, t: 0, base: 35.2, points: [[23.7, 36.9], [28.6, 42.45], [34.7, 46.6], [41.6, 49.2], [48.9, 50.06], [56.2, 49.2], [63.2, 46.6], [69.2, 42.45], [74.1, 36.9]] },
  river: { x: 98, z: -67.55, t: S, base: 35.2, points: [[22.7, 35.9], [27.8, 41.5], [33.9, 45.6], [41, 48.2], [48.4, 49.1], [55.8, 48.2], [62.9, 45.6], [69, 41.5], [74.1, 35.9]] },
  east: { x: -18.65, z: -60, t: E, base: 35, points: [[10.5, 37.4], [13.1, 39.3], [15.9, 40.7], [19, 41.5], [22.1, 41.75], [25.3, 41.5], [28.4, 40.7], [31.2, 39.3], [33.8, 37.4]] },
  west: { x: 116.8, z: 0, t: W, base: 35, points: [[25.6, 35.5], [28.2, 37.7], [31.2, 39.4], [34.5, 40.5], [38, 40.8], [41.4, 40.5], [44.7, 39.4], [47.7, 37.7], [50.4, 35.5]] },
};

function arch(f, p, { x, z, t, base, points }, large) {
  const q = face(p, x, z, t),
    [first, last] = [points[0], points.at(-1)],
    mid = (first[0] + last[0]) / 2;
  q.form([[first[0], base], ...points, [last[0], base]], 0, white);
  // Raised rim along the curve.
  const drop = large ? 1.5 : 0.8;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]],
      inner = ([s, y]) => [s + ((mid - s) * drop) / 26, y - drop];
    q.form([a, b, inner(b), inner(a)], 0.35, 0xf2f2ee);
    q.form([inner(a), inner(b), [inner(b)[0], inner(b)[1] - 0.18], [inner(a)[0], inner(a)[1] - 0.18]], 0.3, 0xb9bcb8);
  }
  const top = (s) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      if (s <= b[0]) return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
    }
    return last[1];
  };
  if (!large) {
    for (let i = -2; i <= 2; i++) {
      const s = mid + i * 3.6,
        h = Math.min(top(s - 1.5), top(s + 1.5)) - 1.3 - base - 0.9;
      if (h > 0.6) {
        q.box(s, base + 0.75, 0.05, 3.2, h + 0.3, 0.2, red);
        q.glass(s, base + 0.9, 0.18, 2.9, h);
      }
    }
    return;
  }
  // Two tiers of dark red windows with white posts between them. The middle
  // of the upper tier is a louver.
  const split = base + 6.6;
  for (let i = -5; i <= 5; i++) {
    const s = mid + i * 4,
      w = 3.3,
      limit = Math.min(top(s - w / 2), top(s + w / 2)) - 2.1;
    const lower = Math.min(split, limit) - base - 1;
    if (lower > 1) {
      q.box(s, base + 0.9, 0.06, w + 0.2, lower + 0.2, 0.2, red);
      q.glass(s, base + 1.05, 0.2, w - 0.15, lower - 0.1);
      if (near(f)) q.box(s, base + 1 + lower * 0.66, 0.24, w, 0.16, 0.08, red);
    }
    const upper = limit - split - 0.9;
    if (upper > 0.9) {
      q.box(s, split + 0.8, 0.06, w + 0.2, upper + 0.2, 0.2, red);
      if (Math.abs(i) > 0) {
        q.glass(s, split + 0.95, 0.2, w - 0.15, upper - 0.1);
        if (near(f)) for (const k of [-1, 0, 1]) q.box(s + k * 0.8, split + 0.9, 0.24, 0.08, upper, 0.06, red);
      } else for (let y = 0.2; y < upper; y += 0.42) q.box(s, split + 0.9 + y, 0.22, w, 0.2, 0.16, 0x3c1219);
    }
  }
}

// Fascia, copper gutter and wood soffit follow the surveyed eaves.
function eaves(f, p) {
  p.form(outline.map(([x, z]) => [x, under, z]), 0, 0x4d2a20, "plan");
  outline.forEach(([x, z], i) => {
    const [X, Z] = outline[(i + 1) % outline.length],
      along = Math.abs(X - x) > 1,
      l = Math.hypot(X - x, Z - z),
      n = along ? [0, X > x ? 1 : -1] : [Z < z ? 1 : -1, 0];
    const strip = (y, h, out, d, color) => {
      const [a, c] = [(x + X) / 2 + n[0] * out, (z + Z) / 2 + n[1] * out];
      if (along) p.box(a, y, c, l + 2 * Math.max(out, 0), h, d, color);
      else p.box(a, y, c, d, h, l + 2 * Math.max(out, 0), color);
    };
    strip(under - 0.1, 1.5, -0.1, 0.3, white);
    strip(eave - 0.75, 0.75, 0.35, 0.9, copper);
    strip(eave - 0.05, 0.12, 0.6, 0.45, 0x7fae9d);
  });
}

// Standing seams run down each facet of the surveyed roof.
function seams(f, p) {
  const step = f.mobile ? 4.4 : 2.2;
  for (const tri of f.roof) {
    const q = tri.map(([x, y, h]) => [(x - f.X) * f.u + (y - f.Y) * f.v, h, (x - f.X) * f.v - (y - f.Y) * f.u]);
    const [a, b, c] = q,
      e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    // Slope of height over the plan of this facet.
    const det = e[0] * g[2] - e[2] * g[0];
    if (Math.abs(det) < 1) continue;
    const dx = (e[1] * g[2] - e[2] * g[1]) / det,
      dz = (e[0] * g[1] - e[1] * g[0]) / det,
      slope = Math.hypot(dx, dz);
    if (slope < 0.08) continue;
    const [ax, az] = [-dz / slope, dx / slope],
      reach = q.map(([x, , z]) => x * ax + z * az);
    for (let k = Math.ceil(Math.min(...reach) / step) * step; k < Math.max(...reach); k += step) {
      const cut = [];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3,
          t = (k - reach[i]) / (reach[j] - reach[i]);
        if (t >= 0 && t <= 1) cut.push([0, 1, 2].map((m) => q[i][m] + (q[j][m] - q[i][m]) * t));
      }
      if (cut.length < 2) continue;
      const [m, n] = cut;
      if (Math.hypot(n[0] - m[0], n[2] - m[2]) < 0.6) continue;
      const side = (v, s, up) => [v[0] + ax * s, v[1] + up, v[2] + az * s];
      const flat = Math.abs(ax) > Math.abs(az) ? "side" : "wall";
      p.form([side(m, 0, 0), side(n, 0, 0), side(n, 0, 0.24), side(m, 0, 0.24)], 0, seam, flat);
      p.form([side(m, -0.09, 0.2), side(n, -0.09, 0.2), side(n, 0.09, 0.2), side(m, 0.09, 0.2)], 0, 0xa3bbb0, "plan");
    }
  }
}

// Small cast snow guards in pairs above the gutters.
function guards(p) {
  outline.forEach(([x, z], i) => {
    const [X, Z] = outline[(i + 1) % outline.length],
      l = Math.hypot(X - x, Z - z),
      along = Math.abs(X - x) > 1,
      [nx, nz] = along ? [0, X > x ? -1 : 1] : [Z < z ? -1 : 1, 0];
    for (let s = 2; s < l - 1; s += 3.3)
      for (const k of [0, 1])
        p.box(x + ((X - x) * (s + k * 0.8)) / l + nx * (0.9 + k * 0.5), eave + 0.35 + k * 0.2, z + ((Z - z) * (s + k * 0.8)) / l + nz * (0.9 + k * 0.5), 0.28, 0.28, 0.28, 0x3d5a51);
  });
}

// White corner pier with brackets that widen toward the eaves.
function pier(f, p, x, z, sx, sz) {
  p.column(x, floor, z, 1.9, under - floor, white);
  p.box(x, floor, z, 2.3, 0.7, 2.3, white);
  if (near(f))
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.box(x + 0.95 * Math.cos(a), floor + 0.7, z + 0.95 * Math.sin(a), 0.09, under - floor - 0.7, 0.09, 0xcfd1cc, 0, -a);
    }
  // Brown downspout from the gutter to the foot of the pier.
  const lean = Math.atan2(4.7, -sx * 1.9),
    side = z + sz * 0.95;
  p.column(x - sx * 1.25, floor + 0.3, side, 0.34, 4.5, 0x5a3c31);
  p.box(x - sx * 2.2, floor + 6.98, side, 5.15, 0.32, 0.32, 0x5a3c31, lean);
  for (const [dx, dz] of [[sx, 0], [0, sz]]) {
    if (!dx && !dz) continue;
    const c = dx ? "wall" : "side",
      point = (r, y, off) => [x + dx * r + (dx ? 0 : off), y, z + dz * r + (dx ? off : 0)];
    for (const off of [-0.16, 0.16])
      p.form([point(0.6, floor + 0.7, off), point(3.9, under, off), point(0.6, under, off)], 0, off < 0 ? 0xdadcd7 : 0xf0f0ec, c);
    p.form([point(0.6, floor + 0.7, -0.16), point(0.6, floor + 0.7, 0.16), point(3.9, under, 0.16), point(3.9, under, -0.16)], 0, white, dx ? "side" : "wall");
  }
}

function railing(f, p, [x, z], [X, Z], y, color = steel, height = 3.4) {
  const l = Math.hypot(X - x, Z - z),
    t = Math.atan2(-(Z - z), X - x),
    c = [(x + X) / 2, (z + Z) / 2];
  p.box(c[0], y + height - 0.2, c[1], l, 0.2, 0.2, color, 0, t);
  p.box(c[0], y + 0.4, c[1], l, 0.13, 0.13, color, 0, t);
  const count = Math.max(1, Math.round(l / 6));
  for (let i = 0; i <= count; i++) p.box(x + ((X - x) * i) / count, y, z + ((Z - z) * i) / count, 0.2, height, 0.2, color);
  if (near(f)) for (let s = 0.5; s < l; s += 0.5) p.box(x + ((X - x) * s) / l, y + 0.45, z + ((Z - z) * s) / l, 0.075, height - 0.6, 0.075, color);
}

function stoneWall(f, p, a, b, z, height) {
  const w = b - a,
    foot = floor - 5;
  p.box((a + b) / 2, foot, z, w, 5 + height - 0.45, 1.2, granite);
  p.box((a + b) / 2, floor + height - 0.45, z, w + 0.1, 0.45, 1.4, cap);
  if (near(f))
    for (let y = floor + height - 0.5, k = 0; y > foot; y -= 1.25, k++) {
      p.box((a + b) / 2, y - 0.05, z, w + 0.02, 0.06, 1.24, joint);
      for (let x = a + (k % 2 ? 1.4 : 2.9); x < b; x += 3) p.box(x, y - 1.25, z, 0.06, 1.25, 1.24, joint);
    }
  for (const x of [a, b]) {
    p.box(x, foot, z, 1.9, 5 + height + 0.5, 1.9, granite);
    p.box(x, floor + height + 0.5, z, 2.1, 0.35, 2.1, cap);
    const y = floor + height + 0.85,
      r = 1.05;
    for (const [m, n, plane] of [[[-r, -r], [r, -r], "wall"], [[r, r], [-r, r], "wall"], [[r, -r], [r, r], "side"], [[-r, r], [-r, -r], "side"]])
      p.form([[x + m[0], y, z + m[1]], [x + n[0], y, z + n[1]], [x, y + 0.5, z]], 0, cap, plane);
  }
}

// Slate and tan squares. The mix is irregular, so it is seeded, not traced.
function plaza(f, p) {
  const areas = [[-17.7, 2.4, 7, 9.8], [97, 116.6, 0.1, 7.3, Math.max(0, f.rise(100, 5) - floor + 0.42, f.rise(115, 5) - floor + 0.42)], [-17.7, 116.6, -4.5, 7], [-17.7, 17, -21.7, -4.5], [82, 116.6, -21.7, -4.5]];
  for (const [a, b, c, d, lift = 0] of areas) {
    p.box((a + b) / 2, floor - 0.6 + lift, (c + d) / 2, b - a, 0.56, d - c, 0x6f6a66);
    if (!near(f)) continue;
    const nx = Math.round((b - a) / 2.3),
      nz = Math.round((d - c) / 2.3),
      [w, h] = [(b - a) / nx, (d - c) / nz];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = a + (i + 0.5) * w,
          z = c + (j + 0.5) * h,
          r = Math.abs(Math.sin(Math.round(x) * 12.9898 + Math.round(z) * 78.233) * 43758.5) % 1,
          pale = (i + j) % 2 ? r < 0.62 : r < 0.16;
        p.box(x, floor - 0.06 + lift, z, w - 0.07, 0.08, h - 0.07, pale ? (r * 7) % 1 < 0.5 ? tan : 0x9c7d68 : (r * 5) % 1 < 0.5 ? slate : 0x4d5255);
      }
  }
  p.box(-17.7, floor - 9, -7.3, 1, 9.5, 28.6, granite);
  p.box(116.6, floor - 9, -7.3, 1, 9.5, 28.6, granite);
  stoneWall(f, p, 2.4, 41.4, 7.2, 1.7);
  stoneWall(f, p, 58.6, 96, 7.2, 1.3);
  railing(f, p, [-17.7, 6.6], [-17.7, -21.5], floor + 0.5);
  railing(f, p, [116.6, 6.6], [116.6, -21.5], floor + 0.5);
  // Two black racks with hanging loops, at the west end.
  for (const z of [-3.6, -11.4]) {
    p.box(107, floor + 2.9, z, 11, 0.24, 0.24, black);
    for (const x of [101.5, 112.5]) {
      p.box(x, floor, z, 0.24, 3, 0.24, black);
      p.box(x, floor, z, 0.4, 0.14, 3.2, black);
    }
    if (near(f))
      for (let i = 0; i < 6; i++)
        for (const s of [-1, 1]) {
          const x = 102.6 + i * 1.76 + s * 0.4;
          p.box(x, floor + 1.1, z + 0.35, 0.11, 1.9, 0.11, black);
          if (s > 0) p.box(x - 0.4, floor + 1.05, z + 0.35, 0.9, 0.11, 0.11, black);
        }
  }
  // Downlights, the blue-light call box and a steel drinking fountain.
  if (near(f)) for (const x of [-12, 6, 24, 40, 58, 74, 92, 110]) p.column(x, under - 0.12, x < 0 || x > 99 ? -20 : -2.2, 0.7, 0.1, 0xffe9b8);
  p.box(1.9, floor + 2.3, -2, 0.75, 3.1, 0.6, 0xb7bab8);
  p.box(1.9, floor + 3.9, -1.68, 0.6, 1, 0.08, 0xa5242b);
  p.box(1.9, floor + 5.4, -2, 0.6, 0.5, 0.5, 0x2f8fe0);
  p.box(2.4, floor + 0.1, 8.4, 0.75, 0.9, 0.5, 0xaeb3b4);
  p.column(2.4, floor + 1, 8.8, 1.5, 0.18, 0xd5d9da);
  // Paired bins at the east corner.
  for (const x of [-14.8, -12]) {
    p.box(x, floor, 4.6, 2.6, 4.3, 2.8, 0x3a3c3e);
    p.box(x, floor + 4.3, 4.6, 2.7, 0.3, 2.4, black);
    p.box(x, floor + 3.1, 6.05, 1.9, 0.75, 0.06, black);
  }
}

// Low river deck, balcony and floating docks.
function riverside(f, p) {
  p.box(49.9, floor - 0.7, -72.9, 51.8, 0.7, 4.4, 0xd4d5d0);
  railing(f, p, [75.6, -74.8], [24.1, -74.8], floor, white);
  for (const x of [24.4, 41.5, 58.4, 75.4]) p.box(x, sill, -74.2, 1, under - sill + 0.4, 1, white);

  // The water lattice is level out here. Sample it beyond the fitted bank
  // and use the same offset as the river drawn in this block.
  const water = f.rise(66, -116) - (f.waterOffset ?? 4.5);
  const boards = water + 1.05, hinge = boards + Math.min(1, (sill - boards) / 4);
  const panels = [];
  // Distances a and b run toward the river (-z), or out along a finger (+x).
  // Rotate about the top of each board so the ends meet at either water level.
  function panel(x, width, a, b, high, low, color = deckwood, finger = false) {
    const mid = (a + b) / 2, tilt = Math.atan2(low - high, b - a);
    const thickness = high === boards ? 1.3 : 0.7;
    const center = mid + Math.sin(tilt) * thickness / 2;
    const bottom = (high + low - thickness * (1 + Math.cos(tilt))) / 2;
    p.box(finger ? center : x, bottom, finger ? -x : -center, Math.hypot(b - a, low - high),
      thickness, width, color, tilt, finger ? 0 : W);
    const level = (d) => high + (low - high) * ((d - a) / (b - a));
    panels.push({ x, width, a, b, finger, level });
    if (near(f) && color !== steel) for (let d = a + 1; d < b; d += 1.1) {
      p.box(finger ? d : x, level(d) - 0.02, finger ? -x : -d,
        finger ? 0.09 : width, 0.04, finger ? width : 0.09, 0x6d6357);
    }
  }
  // Keep the five boat bays and white balcony posts on the high landing.
  panel(52, 136, 67, 79, sill, sill);
  panel(52, 136, 79, 99, sill, hinge);
  panel(52, 136, 99, 103, hinge, hinge);
  panel(66, 91, 103, 106.6, hinge, boards, steel);
  // BU's shell lies at -127.5. Leave 2.9 ft to its center for the shove off.
  panel(66, 91, 106.6, 124.6, boards, boards, 0x9a8f80);
  for (const [d, end, top] of [[77, 146, sill], [101, 126, hinge]]) {
    panel(d, 3.4, 120, end, top, boards, steel, true);
    panel(d, 3.4, end, 170, boards, boards, deckwood, true);
  }
  for (const [d, top] of [[78, sill], [101, hinge]]) {
    p.box(52, top - 1.3, -d, 136, 0.65, 1.4, 0x5a5348);
    if (top > water) for (let x = -14; x <= 118; x += 16.5) p.column(x, water - 1.5, -d, 1, top - water + 0.3, 0x5a5348);
  }

  // Below the bank's interpolated height, the boards themselves determine
  // footing. Keep water between the fingers and beyond the outer edge open.
  f.dockLevel = (x, z) => {
    for (const panel of panels) {
      const d = panel.finger ? x : -z, across = panel.finger ? -z : x;
      if (d >= panel.a && d <= panel.b && Math.abs(across - panel.x) <= panel.width / 2) return panel.level(d);
    }
    return null;
  };
}

// The green river railing continues west from the plaza. A plain white
// memorial bicycle stands at it, without a name.
function sidewalk(f, p) {
  const y = (x) => f.rise(x, 8.2);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [118.6 + i * 5, 123.6 + i * 5],
      [m, n] = [y(a), y(b)],
      l = Math.hypot(b - a, n - m),
      t = Math.atan2(n - m, b - a),
      bar = (up, size) => p.box((a + b) / 2, (m + n) / 2 + up, 7.4, l, size, size, park, t);
    bar(3.35, 0.4);
    bar(0.45, 0.2);
    p.column(a, m, 7.4, 0.5, 4, park);
    if (i === 3) p.column(b, n, 7.4, 0.5, 4, park);
    if (near(f)) for (let s = 0.5; s < 5; s += 0.5) p.box(a + s, m + ((n - m) * s) / 5 + 0.5, 7.4, 0.11, 3, 0.11, park);
  }
  if (!near(f)) return;
  const x = 125.4,
    z = 8.5,
    g = y(x),
    paint = 0xf0f0ec;
  const tube = (a, b, w = 0.13) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    p.box(x + (a[0] + b[0]) / 2, g + (a[1] + b[1]) / 2 - w / 2, z, l, w, w, paint, Math.atan2(b[1] - a[1], b[0] - a[0]));
  };
  for (const c of [-1.75, 1.75]) {
    const at = (i, r) => [c + r * Math.cos((i * Math.PI) / 9), 1.13 + r * Math.sin((i * Math.PI) / 9)];
    for (let i = 0; i < 18; i++) tube(at(i, 1.08), at(i + 1, 1.08), 0.11);
    for (let i = 0; i < 6; i++) tube(at(i * 1.5, 1.05), at(i * 1.5 + 9, 1.05), 0.03);
  }
  const [rear, front, crank, seat, head] = [[-1.75, 1.13], [1.75, 1.13], [-0.35, 0.98], [-0.85, 2.7], [1.15, 2.75]];
  for (const [a, b] of [[rear, crank], [rear, seat], [crank, seat], [crank, head], [seat, head], [head, front], [seat, [-0.98, 3.1]], [head, [1.05, 3.3]]]) tube(a, b);
  p.box(x - 1, g + 3.08, z, 0.85, 0.16, 0.42, paint);
  p.box(x + 1.05, g + 3.3, z, 0.12, 0.12, 1.7, paint);
}

// Stone steps follow the measured bank down from the sidewalk.
function steps(f, p, a, b, top, foot) {
  const count = Math.round((top - foot) / 2.2),
    mid = (a + b) / 2;
  for (let i = 0; i < count; i++) {
    const z = top - ((i + 0.5) * (top - foot)) / count,
      y = f.rise(mid, z) + 0.35;
    p.box(mid, y - 1.2, z, Math.abs(b - a), 1.45, (top - foot) / count + 0.05, 0x9c978d);
    if (near(f)) p.box(mid, y + 0.16, z + (top - foot) / count / 2, Math.abs(b - a), 0.12, 0.16, 0xc1bbaf);
  }
}

// Dry ornamental grass between the plaza and the boat ramp.
function planting(f, p) {
  for (let i = 0; i < 26; i++) {
    const r = Math.abs(Math.sin(i * 91.7) * 4375.5) % 1,
      x = -19.5 - r * 6.5,
      z = 4 - ((i * 0.618) % 1) * 38,
      y = f.rise(x, z) - 0.1,
      h = 3.6 + r * 2.2;
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + r * 6,
        lean = 1.1 + ((k * 0.37 + r) % 1) * 1.1,
        [u, v] = [Math.cos(a), Math.sin(a)];
      p.form([[x - v * 0.14, y, z + u * 0.14], [x + v * 0.14, y, z - u * 0.14], [x + u * lean, y + h, z + v * lean]], 0, [0xb59a68, 0xa58653, 0xc7b285][k % 3], Math.abs(u) > 0.7 ? "wall" : "side");
    }
  }
}

export function draw(f, p) {
  // Without measured ground there is no lower bank to stand on, so the level
  // setting keeps the surveyed walls and the ordinary windows.
  if (!f.rise) return false;
  if (!f.front) return true;
  for (const w of walls) wall(f, p, w);
  eaves(f, p);
  arch(f, p, arches.street, true);
  arch(f, p, arches.river, true);
  arch(f, p, arches.east, false);
  arch(f, p, arches.west, false);
  for (const [x, z, sx, sz] of [[3.6, -3.4, -1, 1], [95.4, -3.4, 1, 1], [-17.4, -21.4, -1, 1], [116.4, -21.4, 1, 1], [-17.4, -55.6, -1, -1], [116.4, -55.6, 1, -1]]) pier(f, p, x, z, sx, sz);
  if (f.roof && near(f)) seams(f, p);
  if (f.fine) guards(p);
  for (const [x, z, h] of [[-3.5, -34, 7], [-4.5, -41, 5.4], [103, -34, 6.4]]) {
    p.column(x, 40.5, z, 2.3, h, 0x5f7f74);
    p.column(x, 40.5 + h, z, 1.7, 0.8, 0x4c6a60);
  }
  plaza(f, p);
  riverside(f, p);
  sidewalk(f, p);
  steps(f, p, -27, -41, 4.5, -34);
  steps(f, p, 118.4, 123.4, 5.8, -26);
  if (near(f)) planting(f, p);
  return true;
}
