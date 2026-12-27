// Kendall power station, 265 First Street (rows 14129 and 14132).
// The City's 2010 study supplies both stepped shells. This adds what it leaves
// out: four stacks, the later glazed hall and the openings on First Street.
// Measurements, dates and estimates are in walk/memorial-buildings.md.

const brick = 0xdac8a2,
  pale = 0xe0d5b9,
  old = 0xae9365,
  coping = 0x6b3a3c,
  maroon = 0x5d3336,
  pane = 0x34343a,
  mullion = 0x75605a,
  screen = 0x9c8a5a,
  rib = 0xb8a676,
  steel = 0x6f6a62,
  metal = 0xa3a5a6,
  white = 0xf1f1ec,
  cream = 0xdcd2b2,
  deck = 0x55585c,
  skylight = 0xa9b4b8;

// Heights are above each shell's own base. The 2021 laser returns have been
// moved from the surrounding ground to that base.
export const stacks = {
  14129: [
    { x: 8930.7, y: -5319.4, foot: 0, top: 177.8, radius: [6.8, 5.2], ring: [150.4, 10], color: old, crown: 153 },
    { x: 8862.5, y: -5312.6, foot: 0, top: 176.3, radius: [6.8, 5.1], ring: [150.9, 10], color: old, crown: 153 },
    { x: 8796, y: -5402.5, foot: 64.38, top: 177.5, radius: [4.8, 4.2], ring: [142.8, 8.2], color: pale },
  ],
  14132: [
    {
      x: 8736.5, y: -5367.1, foot: 0, top: 252.1, radius: [9.3, 9.3], ring: [138.8, 13.6],
      upper: [230.5, 11.8], color: pale, bands: 11.5,
    },
  ],
};

// Coordinates along a wall from a to b. Positive d faces outward when the
// building is on the left.
function wall(batch, a, b) {
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]),
    dx = (b[0] - a[0]) / span,
    dy = (b[1] - a[1]) / span;
  const p = (u, z, d) => [a[0] + u * dx + d * dy, a[1] + u * dy - d * dx, z];
  // Every slab closes back to depth `from`, so nothing floats off the brick.
  function slab(u, v, lo, hi, d, color, from = 0) {
    batch.quad(p(u, lo, d), p(v, lo, d), p(v, hi, d), p(u, hi, d), color);
    batch.quad(p(u, hi, d), p(v, hi, d), p(v, hi, from), p(u, hi, from), color);
    batch.quad(p(u, lo, d), p(v, lo, d), p(v, lo, from), p(u, lo, from), color, 0.6);
    batch.quad(p(u, lo, d), p(u, hi, d), p(u, hi, from), p(u, lo, from), color, 0.82);
    batch.quad(p(v, lo, d), p(v, hi, d), p(v, hi, from), p(v, lo, from), color, 0.82);
  }
  function opening(u, v, lo, hi, columns, rows) {
    slab(u - 0.3, v + 0.3, lo - 0.3, hi + 0.3, 0.12, maroon);
    slab(u, v, lo, hi, 0.2, pane, 0.12);
    for (let i = 1; i < columns; i++) {
      const c = u + ((v - u) * i) / columns;
      slab(c - 0.13, c + 0.13, lo, hi, 0.3, mullion, 0.2);
    }
    for (let i = 1; i < rows; i++) {
      const c = lo + ((hi - lo) * i) / rows;
      slab(u, v, c - 0.13, c + 0.13, 0.3, mullion, 0.2);
    }
  }
  return { span, p, slab, opening };
}

function tube(batch, x, y, lo, hi, r, R, color, shade = 1, sides = 24) {
  const at = (i, radius, z) => {
    const a = (2 * Math.PI * i) / sides;
    return [x + radius * Math.cos(a), y + radius * Math.sin(a), z];
  };
  for (let i = 0; i < sides; i++)
    batch.quad(at(i, r, lo), at(i + 1, r, lo), at(i + 1, R, hi), at(i, R, hi), color, shade);
}

function stack(batch, s) {
  const [r, R] = s.radius,
    { x, y, foot, top } = s;
  const radius = (z) => r + ((R - r) * (z - foot)) / (top - foot);
  const split = s.crown ?? top;
  tube(batch, x, y, foot, split, r, radius(split), s.color);
  if (split < top) tube(batch, x, y, split, top, radius(split), R, 0xc9b68d);
  // Dark lip and the inside of the flue.
  tube(batch, x, y, top - 1.5, top, R + 0.35, R + 0.35, steel);
  tube(batch, x, y, top, top, R + 0.35, R - 1, steel);
  tube(batch, x, y, top - 5, top, R - 1, R - 1, 0x29272a);
  tube(batch, x, y, top - 5, top - 5, R - 1, 0, 0x1d1c1e);
  for (const ring of [s.ring, s.upper]) {
    if (!ring) continue;
    // A service gallery: floor, underside and an open guard rail.
    const [z, reach] = ring,
      inner = radius(z);
    tube(batch, x, y, z, z, inner, reach, steel);
    tube(batch, x, y, z - 1.6, z, inner, reach, steel, 0.6);
    for (const h of [1.8, 3.5]) tube(batch, x, y, z + h, z + h + 0.3, reach, reach, steel);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6,
        c = Math.cos(a),
        q = Math.sin(a);
      const post = (side, h) => [x + reach * c - side * q * 0.14, y + reach * q + side * c * 0.14, z + h];
      batch.quad(post(-1, 0), post(1, 0), post(1, 3.8), post(-1, 3.8), steel);
    }
  }
  if (s.bands)
    for (let z = foot + s.bands; z < top - 6; z += s.bands)
      tube(batch, x, y, z, z + 0.4, radius(z) + 0.07, radius(z) + 0.07, 0x8d8268);
}

function box(batch, a, b, width, lo, hi, color) {
  const w = wall(batch, a, b);
  w.slab(0, w.span, lo, hi, width / 2, color, -width / 2);
  const p = w.p,
    d = -width / 2;
  batch.quad(p(0, lo, d), p(w.span, lo, d), p(w.span, hi, d), p(0, hi, d), color);
}

// The mesh stops at the old 64 foot roof. By 2021 a translucent enclosure with
// an open steel frame stood on it. The west bays have a frame but no roof.
function hall(batch) {
  const corners = [
    [8743, -5471.3],
    [8948.4, -5490.7],
    [8951.6, -5457.8],
    [8746.2, -5438.3],
  ];
  const lo = 64.38,
    hi = 91.5,
    roof = 85.5;
  corners.forEach((a, i) => {
    const w = wall(batch, a, corners[(i + 1) % 4]);
    w.slab(0, w.span, lo, hi, 0, screen, -0.5);
    batch.quad(w.p(0, lo, -0.5), w.p(w.span, lo, -0.5), w.p(w.span, hi, -0.5), w.p(0, hi, -0.5), screen, 0.8);
    if (i > 1) return;
    const n = Math.round(w.span / 6.9);
    for (let k = 1; k < n; k++) {
      const u = (w.span * k) / n;
      w.slab(u - 0.12, u + 0.12, lo + 0.6, hi - 0.8, 0.14, rib);
    }
    for (const z of [73.4, 82.4]) w.slab(0, w.span, z - 0.12, z + 0.12, 0.17, rib);
    w.slab(0, w.span, lo, lo + 0.6, 0.35, coping);
    w.slab(0, w.span, hi - 0.8, hi, 0.4, cream, -0.9);
  });
  const south = wall(batch, corners[0], corners[1]);
  const { p, span } = south;
  const depth = 33,
    open = 36;
  const slope = (u, v, d, e, z, color) => batch.quad(p(u, z, -d), p(v, z, -d), p(v, z, -e), p(u, z, -e), color);
  slope(open, span - 0.5, 0.5, depth, roof, deck);
  south.slab(open, open + 0.4, lo, roof, -0.5, screen, -depth);
  const bays = 11,
    first = open + 14,
    step = (span - 16 - first) / bays;
  for (let i = 0; i < bays; i++)
    slope(first + i * step + 0.7, first + (i + 1) * step - 0.7, 7, 24, roof + 0.25, skylight);
  const bar = (u, d, v, e) => box(batch, p(u, 0, -d), p(v, 0, -e), 0.8, hi - 0.9, hi - 0.1, cream);
  for (const u of [open / 2, open]) bar(u, 0.5, u, depth);
  for (const u of [0, open / 2, span - 17]) {
    bar(u, 0.5, u + open / 2 - 1, depth);
    bar(u, depth, u + open / 2 - 1, 0.5);
  }
  for (let u = open + 6; u < span - 17; u += 6.9) bar(u, 26.5, u, depth);
  bar(open, 26.5, span - 17, 26.5);
}

function firstStreet(batch) {
  // One front plane, south to north, 185 feet long.
  const w = wall(batch, [8974.85, -5494.72], [8992.32, -5310.81]);
  // Four tall lights over a dark red entrance.
  w.slab(67.4, 98, 68.6, 69.8, 0.7, pale);
  for (const c of [70.2, 78.5, 86.9, 95.2]) w.opening(c - 2.3, c + 2.3, 8.6, 68, 3, 11);
  w.slab(73.5, 90.5, 0, 6.8, 2.6, maroon);
  // Joints in the brick on either side of the tall bay.
  for (const u of [62.6, 105.2]) w.slab(u - 0.2, u + 0.2, 0, 96.4, 0.16, 0xb79f6c);
  for (const [u, v, lo, hi] of [
    [46.8, 49.7, 28, 34],
    [53, 56, 28, 34],
    [46.8, 49.7, 17.6, 24],
    [53, 56, 17.6, 24],
    [109.4, 112, 19.2, 25],
    [115, 117.8, 19.2, 25],
  ])
    w.opening(u, v, lo, hi, 1, 2);
  // South wing: two strips of dark lights and a shaded recess at the parapet.
  for (const [lo, hi] of [
    [26.8, 32.8],
    [17, 22.8],
  ]) {
    w.opening(3, 19, lo, hi, 4, 1);
    w.opening(23, 38.5, lo, hi, 4, 1);
  }
  w.slab(1, 39, 34.6, 35.4, 0.9, pale);
  // Low windows along the base, on both sides of the entrance.
  for (const [u, v, hi, columns] of [
    [11, 20, 4.2, 2],
    [27, 34, 4.2, 2],
    [45.5, 60.5, 5.6, 4],
    [66, 73, 5.2, 2],
    [91, 99.5, 5.2, 2],
  ])
    w.opening(u, v, 0.8, hi, columns, 1);
  // North wing: a strip of windows whose dark red lines turn down to the ground.
  w.opening(124, 135, 20, 25.6, 3, 1);
  w.opening(142.5, 154.5, 20, 25.6, 3, 1);
  for (const [z, end] of [
    [27.3, 180],
    [24.4, 177.4],
    [21.5, 174.8],
  ]) {
    w.slab(z > 27 ? 123.6 : 155, end, z - 0.3, z + 0.3, 0.35, maroon);
    w.slab(end - 0.6, end, 1, z - 0.3, 0.35, maroon);
  }
  w.slab(133, 146, 14, 17, 0.4, 0xe6ebe9);
}

function canalSide(batch) {
  const front = wall(batch, [8806.12, -5510.11], [8947.1, -5523.5]),
    rear = wall(batch, [8738.31, -5503.67], [8806.12, -5510.11]);
  // One even spacing for both sections, measured out from the roof step. The
  // upper row stops at the step and the lower row runs on to the back.
  const bay = rear.span / 5,
    inset = 1.15;
  for (let i = 0; i < 10; i++)
    for (const lo of [47.5, 32]) front.opening(i * bay + inset, (i + 1) * bay - inset, lo, lo + 7, 3, 2);
  for (let i = 0; i < 5; i++) rear.opening(i * bay + inset, (i + 1) * bay - inset, 32, 39, 3, 2);
  // Tall dark bays at ground level. Only the four nearest First Street are
  // visible in the video. Equipment hides the wall behind them.
  for (let i = 6; i < 10; i++) front.opening(i * bay + inset, (i + 1) * bay - inset, 1.5, 20.5, 2, 4);
  // Six wide openings fill the wall between the canal roof and the hall, with
  // two windows farther back over the lower roof.
  const upper = wall(batch, [8741.27, -5472.53], [8950.06, -5492.36]);
  for (let i = 0; i < 6; i++) upper.opening(68.8 + i * 24.1, 87.4 + i * 24.1, 59.9, 62.9, 4, 1);
  upper.opening(3.5, 17, 52.5, 58.5, 3, 2);
  upper.opening(21.5, 35, 52.5, 58.5, 3, 2);
  // The canal end of the low front wing.
  const side = wall(batch, [8950.06, -5492.36], [8974.85, -5494.72]);
  for (const [u, v, lo, hi] of [
    [17.5, 23, 26.8, 32.8],
    [4.5, 10.5, 17, 22.8],
    [13, 20.5, 17, 22.8],
    [2.5, 8.5, 2.5, 8],
  ])
    side.opening(u, v, lo, hi, 1, 2);
  // Slots light the stair in the tallest part of the front.
  const stair = wall(batch, [8953.47, -5456.51], [8978.26, -5458.86]);
  for (const z of [51, 63, 75]) stair.opening(20, 21.3, z, z + 5, 1, 1);
}

// The stair housing on the middle roof and the three ridged units beside the
// brick stacks are gray corrugated metal, not brick.
const isUnit = (w) => w.low > 43 && w.top > 60 && w.top < 63 && w.x > 8850 && w.y > -5372 && w.y < -5327;
// The round tank beside them is smooth and white.
export const tank = { x: 8835.57, y: -5341.94, radius: 6.6, low: 37.11, top: 75.9 };
const isTank = (w) => Math.hypot(w.x - tank.x, w.y - tank.y) < 7 && Math.abs(w.top - tank.top) < 0.2;
export const isMetal = (row, w) =>
  row === 14129 && ((w.low > 100 && w.top > 116) || isUnit(w) || isTank(w));

// Vertical ribs along a wall whose top follows the given height.
function ribs(batch, w, lo, height) {
  const { p, span } = w;
  const count = Math.round(span / 1.3);
  for (let k = 0; k < count; k++) {
    const u = (span * k) / count,
      m = (span * (k + 0.5)) / count,
      v = (span * (k + 1)) / count;
    batch.quad(p(u, lo, 0), p(m, lo, 0.2), p(m, height(m), 0.2), p(u, height(u), 0), metal);
    batch.quad(p(m, lo, 0.2), p(v, lo, 0), p(v, height(v), 0), p(m, height(m), 0.2), metal, 0.82);
  }
}

function housing(batch) {
  const corners = [
    [8821.64, -5418.92],
    [8835.04, -5420.21],
    [8837.19, -5398.02],
    [8823.78, -5396.72],
  ];
  const hi = 117;
  corners.forEach((a, i) => {
    const w = wall(batch, a, corners[(i + 1) % 4]);
    ribs(batch, w, 106.24, () => hi);
    w.slab(0, w.span, hi - 0.5, hi + 0.1, 0.35, steel, -0.2);
  });
}

// Southeast, northeast, ridge, northwest and southwest corners, then the eave.
export const units = [
  [[8866.3, -5362.2], [8869.4, -5329.2], [8860.8, -5328.4], [8853.5, -5327.7], [8850.4, -5360.7], 61.3],
  [[8913, -5366.6], [8916.1, -5334.4], [8905.6, -5333.4], [8895.8, -5332.4], [8892.8, -5364.7], 60.9],
  [[8959.5, -5371], [8962.6, -5338.7], [8951.7, -5337.6], [8942, -5336.7], [8938.9, -5369.1], 60.5],
];

function roofUnits(batch) {
  const lo = 43.25,
    ridge = 62.8;
  for (const [se, ne, top, nw, sw, eave] of units) {
    for (const [a, b] of [
      [se, ne],
      [nw, sw],
    ]) {
      const side = wall(batch, a, b);
      ribs(batch, side, lo, () => eave);
      side.slab(0, side.span, eave - 0.4, eave + 0.05, 0.35, steel);
    }
    const end = wall(batch, ne, nw);
    const peak = Math.hypot(top[0] - ne[0], top[1] - ne[1]);
    ribs(batch, end, lo, (u) => {
      const t = u < peak ? u / peak : (end.span - u) / (end.span - peak);
      return eave + (ridge - eave) * Math.max(0, t);
    });
    // Plain gray sheets over the shell's roof, with the pale ridge strip seen
    // from the air.
    const back = [top[0] + se[0] - ne[0], top[1] + se[1] - ne[1]];
    const at = (q, z) => [q[0], q[1], z + 0.08];
    batch.quad(at(se, eave), at(ne, eave), at(top, ridge), at(back, ridge), 0x8b8e90);
    batch.quad(at(back, ridge), at(top, ridge), at(nw, eave), at(sw, eave), 0x8b8e90);
    box(batch, top, back, 0.9, ridge - 0.2, ridge + 0.15, 0xd3d5d4);
  }
}

// A dark red metal unit on the boiler roof with a rounded south edge. It stops
// short of the parapet beside the tall stack. Seat the curved profile on
// the higher City roof while retaining the top from the laser returns.
export const boiler = { from: [8676, -5383.6], to: [8714.5, -5387.3], low: 124.61, top: 128.4, depth: 18 };

function boilerUnit(batch) {
  const { from, to, low, top, depth } = boiler,
    { p, span } = wall(batch, from, to);
  const r = (top - low) / 2,
    red = 0x6c423e;
  // Profile from the roof, around the south edge, over the top and down.
  const profile = [];
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 10;
    profile.push([r - r * Math.sin(a), low + r - r * Math.cos(a)]);
  }
  profile.push([depth, top], [depth, low]);
  const strip = (u, v, out, color) => {
    for (let i = 1; i < profile.length; i++) {
      const [d, z] = profile[i - 1],
        [e, y] = profile[i];
      const lift = (q, h) => [out * (q < r ? 1 : q === depth ? -1 : 0), h > low + r ? h + out : h];
      const [a, za] = lift(d, z),
        [b, zb] = lift(e, y);
      batch.quad(p(u, za, a - d), p(v, za, a - d), p(v, zb, b - e), p(u, zb, b - e), color, i < 5 ? 0.8 : 1);
    }
  };
  strip(0, span, 0, red);
  // Raised seams between the metal sections.
  const sections = 6;
  for (let k = 0; k <= sections; k++) {
    const u = Math.min(span - 0.35, Math.max(0, (span * k) / sections - 0.175));
    strip(u, u + 0.35, 0.15, 0x51302d);
  }
  // Closed ends, as a fan of quads from the middle.
  for (const u of [0, span])
    for (let i = 1; i < profile.length; i++) {
      const [d, z] = profile[i - 1],
        [e, y] = profile[i],
        hub = p(u, low + r, -depth / 2);
      batch.quad(hub, p(u, z, -d), p(u, y, -e), hub, red, 0.9);
    }
  batch.quad(p(0, low, -r), p(0, low, -depth), p(0, low + r, -depth / 2), p(0, low, -r), red, 0.9);
  batch.quad(p(span, low, -r), p(span, low, -depth), p(span, low + r, -depth / 2), p(span, low, -r), red, 0.9);
}

// The exposed top edges of a wall. A wall can step down along its length, so
// one height for the whole plane would leave a cap hanging in the air.
export function topEdges(w) {
  const at = (p) => [(p[0] - w.x) * w.dx + (p[1] - w.y) * w.dy, p[2]];
  const faces = [];
  for (let i = 0; i < w.points.length; i += 3) faces.push(w.points.slice(i, i + 3).map(at));
  const covers = (f, u, z) => {
    const s = f.map((a, i) => {
      const b = f[(i + 1) % 3];
      return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (u - a[0]);
    });
    return s.every((v) => v > 0.001) || s.every((v) => v < -0.001);
  };
  const edges = [];
  for (const f of faces)
    for (let i = 0; i < 3; i++) {
      const [a, b] = [f[i], f[(i + 1) % 3]].sort((p, q) => p[0] - q[0]),
        c = f[(i + 2) % 3];
      if (Math.abs(a[1] - b[1]) > 0.05 || c[1] > a[1] || b[0] - a[0] < 0.5) continue;
      // Split long edges where a taller face starts or stops beside them.
      const cuts = faces.flat().map((p) => p[0]).filter((u) => u > a[0] + 0.1 && u < b[0] - 0.1);
      const stops = [a[0], ...cuts.sort((p, q) => p - q), b[0]];
      for (let k = 1; k < stops.length; k++) {
        const u = (stops[k - 1] + stops[k]) / 2;
        if (stops[k] - stops[k - 1] < 0.1 || faces.some((g) => covers(g, u, a[1] + 0.15))) continue;
        const last = edges.at(-1);
        if (last && last[2] === a[1] && Math.abs(last[1] - stops[k - 1]) < 0.11) last[1] = stops[k];
        else edges.push([stops[k - 1], stops[k], a[1]]);
      }
    }
  return edges;
}

// A dark red metal cap follows every parapet.
function parapets(batch, walls) {
  for (const w of walls) {
    if (w.top - w.low < 3.4) continue;
    for (const [u, v, z] of topEdges(w)) {
      if (z < 20) continue;
      const on = (t) => [w.x + w.dx * t, w.y + w.dy * t];
      box(batch, on(u), on(v), 0.64, z - 0.9, z + 0.12, coping);
    }
  }
}

export const isPowerStation = (row, id) =>
  (row === 14129 && id === "620-63") || (row === 14132 && id === "620-62");

export function powerStation(batch, row, walls) {
  parapets(batch, [...walls].filter((w) => !isMetal(row, w)));
  for (const s of stacks[row]) stack(batch, s);
  if (row === 14129) {
    hall(batch);
    housing(batch);
    roofUnits(batch);
    const { x, y, radius, low, top } = tank;
    tube(batch, x, y, low, top + 0.1, radius, radius, white, 1, 32);
    tube(batch, x, y, top + 0.1, top + 0.1, radius, 0, white, 1, 32);
    firstStreet(batch);
    canalSide(batch);
    // Steel housing at the foot of the slim stack.
    box(batch, [8787.5, -5409.2], [8805.4, -5410.9], 14, 64.38, 69.2, 0xb0aaa0);
  } else {
    boilerUnit(batch);
  }
}

export const wallColor = brick;
