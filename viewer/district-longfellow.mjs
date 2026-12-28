// Longfellow House, 105 Brattle Street: yellow clapboard with white pilasters,
// dark shutters, two open porches, a rooftop balustrade, and the lattice fence
// on Brattle Street. The 2010 City solid gives walls, roofs and chimneys. Looks
// follow photographs of December 27, 2026. Sources and estimates are in
// walk/longfellow-house.md.
import { arc, disk, stroke } from "./district-stonework.mjs";

export const studies = {
  8639: {
    id: "288-1",
    sourceDate: "2010-04-14",
    sourcePeak: 47.393,
    sourceHeight: 49,
    name: "Longfellow House",
    kind: "wood",
    tone: 0xe8c37a,
    use: "civic",
    floors: 2,
    bearing: 198.8,
    frontWidth: 20.4,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    minW: 2.8,
    minH: 4,
    roof: 0x4d4852,
    lattice: true,
    recorded: "Longfellow House",
  },
};

const yellow = 0xe8c37a,
  yellowDark = 0xcba65f,
  brick = 0xd9b064,
  white = 0xf1eee4,
  shade = 0xd6d1c2,
  shutter = 0x26302c,
  slate = 0x4d4852,
  olive = 0x716b58,
  oliveDark = 0x615c4b,
  foundation = 0x70757a,
  brownstone = 0x7d5a4b;
// City fence lines redrawn here, tenths of a foot: the lattice fence on
// Brattle Street, then the balustrade on the terrace.
export const fences = new Map([
  [11516, [-38776, -5564, -39233, -5420]],
  [12399, [-39768, -5242, -39307, -5395]],
  [13575, [-39055, -4574, -39460, -4436, -39053, -4569, -39069, -4622]],
  [13617, [-38958, -4661, -38942, -4609, -38535, -4754, -38939, -4612]],
]);
export const EAVE = 28;
const near = (f) => f.dist < (f.mobile ? 150 : 280);

function clapboards(f, p, from = 1.2, to = f.h) {
  if (!f.fine || f.mobile || f.dist > 170) return;
  for (let y = from + 0.5; y < to - 0.3; y += 0.5) p.box(f.w / 2, y, 0.02, f.w, 0.055, 0.07, yellowDark);
}

function sash(f, p, x, y, w = 3.7, h = 6.6, shutters = true) {
  p.box(x, y - 0.3, 0.12, w + 0.7, h + 0.7, 0.26, white);
  p.glass(x, y, 0.27, w, h, 0);
  p.box(x, y - 0.55, 0.3, w + 1.1, 0.3, 0.7, white);
  p.box(x, y + h + 0.25, 0.3, w + 1, 0.3, 0.6, white);
  if (shutters) for (const k of [-1, 1]) p.box(x + k * (w / 2 + 1.25), y - 0.1, 0.16, 1.65, h + 0.3, 0.26, shutter);
  if (!near(f)) return;
  p.box(x, y + h / 2 - 0.1, 0.34, w, 0.2, 0.12, white);
  for (const k of [-1, 1]) p.box(x + (k * w) / 6, y, 0.32, 0.09, h, 0.08, white);
  for (const k of [0.25, 0.75]) p.box(x, y + h * k, 0.32, w, 0.09, 0.08, white);
  if (shutters && f.fine && f.dist < 80) for (const k of [-1, 1]) for (let i = 1; i < 17; i++) p.box(x + k * (w / 2 + 1.25), y + (i * h) / 17, 0.3, 1.35, 0.07, 0.05, 0x39453f);
}

// Dentils and a deep cornice under the roof.
function cornice(f, p, x, w, h) {
  p.box(x, h - 2, 0.12, w, 1.1, 0.26, white);
  p.box(x, h - 0.75, 0.6, w + 0.9, 0.4, 1.4, white);
  p.box(x, h - 0.35, 0.8, w + 1.3, 0.4, 1.8, white);
  if (near(f)) for (let a = x - w / 2 + 0.4; a < x + w / 2; a += 0.95) p.box(a, h - 1.05, 0.5, 0.5, 0.36, 0.7, shade);
}

function pilaster(f, p, x, h) {
  p.box(x, 1, 0.42, 2.4, 1.5, 0.95, white);
  p.box(x, 2.5, 0.42, 2.1, 0.4, 0.85, shade);
  p.box(x, 2.9, 0.38, 1.75, h - 7, 0.7, white);
  if (near(f)) for (const k of [-2, -1, 0, 1, 2]) p.box(x + k * 0.31, 3.2, 0.74, 0.07, h - 7.6, 0.03, shade);
  // Ionic capital.
  p.box(x, h - 4.1, 0.44, 2.1, 0.5, 0.8, white);
  for (const k of [-1, 1]) {
    disk(p, x + k * 0.95, h - 3.35, 0.9, 0.52, white, 14);
    disk(p, x + k * 0.95, h - 3.35, 0.94, 0.24, shade, 10);
  }
  p.box(x, h - 3.4, 0.44, 2.5, 0.6, 0.85, white);
  p.box(x, h - 2.8, 0.5, 2.5, 0.8, 1, white);
}

function base(p, x, w) {
  p.box(x, -2.4, 0.1, w, 3.5, 0.3, foundation);
  p.box(x, 1.1, 0.16, w, 0.35, 0.36, white);
}

function flank(f, p) {
  const { w, h } = f,
    x = w / 2,
    left = f.X < -3910;
  base(p, x, w);
  clapboards(f, p);
  pilaster(f, p, left ? 1.3 : w - 1.3, h);
  for (const k of [-1, 1]) for (const y of [4.6, 17.1]) sash(f, p, x + (left ? 0.8 : -0.8) + k * 4.5, y);
  cornice(f, p, x, w, h);
}

function doorway(f, p, x) {
  const y = 1.3;
  p.box(x, y, 0.3, 6.9, 9.6, 0.5, white);
  for (const k of [-1, 1]) {
    p.box(x + k * 2.9, y, 0.7, 0.95, 9, 0.6, white);
    p.box(x + k * 2.9, y + 8.6, 0.8, 1.3, 0.4, 0.8, shade);
  }
  p.box(x, y + 9.1, 0.8, 7.4, 0.9, 1, white);
  p.box(x, y + 10, 1, 8.3, 0.4, 1.7, white);
  p.box(x, y, 0.62, 4, 8, 0.12, 0xe9e5d8);
  if (near(f)) for (const k of [-1, 1]) for (const [o, h] of [[0.4, 1.8], [2.6, 2.3], [5.3, 2.2]]) p.box(x + k * 0.95, y + o, 0.71, 1.4, h, 0.06, shade);
  // Winter wreath.
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    disk(p, x + 1.05 * Math.cos(a), y + 5.6 + 1.05 * Math.sin(a), 0.9 + 0.02 * (i % 2), 0.42, i % 2 ? 0x3c5438 : 0x4c6a45, 8);
  }
  disk(p, x, y + 4.6, 1, 0.3, 0xa33a38, 8);
  for (let i = 0; i < 4; i++) p.box(x, -2.4, 1.6 + i * 1.1, 8.6 - i * 0.1, 3.6 - i * 0.55, 1.15, brownstone);
}

function centre(f, p) {
  const { w, h } = f,
    x = w / 2;
  base(p, x, w);
  clapboards(f, p);
  for (const k of [-1, 1]) pilaster(f, p, x + k * (w / 2 - 1.3), h);
  sash(f, p, x, 17.1);
  doorway(f, p, x);
  cornice(f, p, x, w, h);
  // Pediment with a fan window.
  const top = 36.2;
  p.form([[-0.4, h], [w + 0.4, h], [x, top]], 0.12, yellow, "wall");
  for (const k of [-1, 1]) {
    p.form([[x + k * (x + 1), h - 0.1], [x, top + 0.7], [x, top - 0.7], [x + k * (x - 1.4), h - 0.1]], 0.9, white, "wall");
    p.form([[x + k * (x + 1.1), h, -0.6], [x, top + 0.75, -0.6], [x, top + 0.75, 1.3], [x + k * (x + 1.1), h, 1.3]], 0, white, "plan");
    if (near(f)) for (let i = 1; i < 12; i++) p.box(x + k * (x * (1 - i / 12) - 0.2), h + ((top - h - 0.6) * i) / 12 - 0.5, 0.55, 0.42, 0.4, 0.6, shade);
  }
  const s = h + 1.5;
  p.form([...arc(x, s, 3, 2.9, 18), [x - 3, s - 0.4], [x + 3, s - 0.4]], 0.2, white, "wall");
  p.form(arc(x, s, 2.35, 2.25, 18), 0.28, 0x3b4c58, "wall");
  for (let i = 1; i < 6; i++) stroke(p, x, s, x + 2.3 * Math.cos((i * Math.PI) / 6), s + 2.2 * Math.sin((i * Math.PI) / 6), 0.34, 0.12, white);
  p.form(arc(x, s, 0.8, 0.75, 12), 0.36, white, "wall");
  deck(f, p);
  terrace(f, p);
  lattice(f, p);
}

// Turned white balusters between posts, along x or along z.
function balustrade(f, p, [x, z], [X, Z], y, Y, { posts = 9, h = 2.9 } = {}) {
  const l = Math.hypot(X - x, Z - z),
    n = Math.max(1, Math.round(l / posts)),
    m = Math.max(1, Math.ceil(l / 4)),
    along = Math.abs(X - x) > Math.abs(Z - z),
    at = (t) => [x + (X - x) * t, y + (Y - y) * t, z + (Z - z) * t];
  for (let i = 0; i < m; i++) {
    const [a, b, c] = at((i + 0.5) / m);
    for (const [o, t, d] of [[0.3, 0.25, 0.5], [h - 0.5, 0.3, 0.6]]) p.box(a, b + o, c, along ? l / m + 0.04 : d, t, along ? d : l / m + 0.04, white);
  }
  for (let i = 0; i <= n; i++) {
    const [a, b, c] = at(i / n);
    p.box(a, b - 0.6, c, 0.85, h + 0.7, 0.85, white);
    p.box(a, b + h + 0.1, c, 1.1, 0.16, 1.1, white);
    p.column(a, b + h + 0.26, c, 0.24, 0.4, white);
    p.column(a, b + h + 0.6, c, 0.36, 0.34, white);
    p.column(a, b + h + 0.94, c, 0.16, 0.36, white);
  }
  if (!near(f)) return;
  const gap = f.mobile ? 1.2 : 0.72;
  for (let s = gap / 2; s < l; s += gap) {
    const [a, b, c] = at(s / l);
    p.column(a, b + 0.55, c, 0.13, h - 1.05, white);
    p.column(a, b + 0.8, c, 0.24, (h - 1.05) * 0.4, white);
  }
}

// The rooftop walk between the chimneys.
export const deckRail = { left: -8, right: 28.4, front: -14.5, back: -33.5, y: 39 };
function deck(f, p) {
  const { left, right, front, back, y } = deckRail;
  p.box((left + right) / 2, y - 0.3, (front + back) / 2, right - left, 0.5, front - back, 0x5a5560);
  for (const [a, b] of [[[left, front], [right, front]], [[right, front], [right, back]], [[right, back], [left, back]], [[left, back], [left, front]]]) balustrade(f, p, a, b, y, y, { posts: 7.5, h: 2.7 });
}

function terrace(f, p) {
  const low = (x) => -1.15 + x * 0.0085;
  balustrade(f, p, [-38, 31], [5, 31], low(-38), low(5));
  balustrade(f, p, [16.6, 31], [60, 31], low(16.6), low(60));
  for (const x of [5, 16.6]) balustrade(f, p, [x, 31], [x, 36], low(x), low(x) - 0.4, { posts: 5 });
  for (let i = 0; i < 3; i++) p.box(10.8, -2.2, 31.5 + i * 1.3, 10.6, 1.5 - i * 0.35, 1.35, brownstone);
}

// Olive lattice panels between square posts, and gate piers with ball finials.
function lattice(f, p) {
  const z = 117,
    low = (x) => -2.18 + x * 0.0105;
  const pier = (x) => {
    const y = low(x);
    for (const [o, w, h] of [[-0.6, 3, 1.8], [1.2, 2.7, 0.3], [1.5, 2.3, 5.6], [7.1, 2.7, 0.35], [7.45, 3.2, 0.35], [7.8, 1.3, 0.5]]) p.box(x, y + o, z, w, h, w, o === 1.5 ? olive : oliveDark);
    p.box(x, y + 2, z + 1.2, 1.4, 4.6, 0.12, 0x7b7561);
    for (const [o, r, h] of [[8.3, 0.4, 0.3], [8.55, 0.7, 0.25], [8.8, 0.95, 0.55], [9.35, 0.72, 0.25], [9.6, 0.4, 0.2]]) p.column(x, y + o, z, r, h, olive);
  };
  const panel = (a, b) => {
    const x = (a + b) / 2,
      w = b - a,
      y = low(x);
    p.box(x, y - 0.8, z, w, 1.7, 0.4, olive);
    p.box(x, y + 0.9, z, w, 0.22, 0.7, oliveDark);
    p.box(x, y + 3.75, z, w, 0.35, 0.36, olive);
    p.box(x, y + 4.1, z, w, 0.18, 0.7, oliveDark);
    p.box(a, y - 0.8, z, 0.62, 5.4, 0.62, olive);
    p.box(a, y + 4.6, z, 0.9, 0.18, 0.9, oliveDark);
    if (!near(f)) return;
    // Two sets of slanted bars, clipped to the panel.
    const B = y + 1.1,
      T = y + 3.75,
      rise = 0.72;
    for (const k of [-1, 1])
      for (let s = -(T - B) / rise; s < w; s += 1.45) {
        const x0 = Math.max(0, s),
          x1 = Math.min(w, s + (T - B) / rise);
        if (x1 - x0 < 0.3) continue;
        const X = (q) => (k > 0 ? a + q : b - q);
        stroke(p, X(x0), B + (x0 - s) * rise, X(x1), B + (x1 - s) * rise, z + 0.02 * k, 0.2, k > 0 ? olive : oliveDark);
      }
  };
  const run = (a, b) => {
    const n = Math.round((b - a) / 8.6);
    for (let i = 0; i < n; i++) panel(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n);
  };
  run(-41, 5.6);
  run(17.4, 63);
  pier(7);
  pier(16);
}

// Porches were surveyed as solid blocks. Dark, set-back walls stand behind
// white columns on the outer face.
function porch(f, p) {
  const { w, h } = f,
    x = w / 2,
    n = Math.max(1, Math.round(w / 7.6));
  p.box(x, -2.2, 0.1, w, 4, 0.3, foundation);
  p.box(x, 1.6, 0.03, w, h - 4.2, 0.1, 0x59503a);
  if (w > 20)
    for (let i = 0; i < n; i++) {
      const a = (w * (i + 0.5)) / n;
      p.box(a, 3.4, 0.1, 3.9, 7.6, 0.08, 0xb9b5a6);
      p.glass(a, 3.7, 0.16, 3.2, 7, 0);
    }
  for (let i = 0; i <= n; i++) {
    const a = 0.6 + ((w - 1.2) * i) / n;
    p.box(a, 1.8, 0.7, 1.2, 0.5, 1.2, white);
    p.column(a, 2.3, 0.7, 0.8, h - 5.4, white);
    p.box(a, h - 3.2, 0.7, 1.2, 0.5, 1.2, white);
  }
  p.box(x, h - 2.7, 0.6, w + 0.3, 1.5, 1, white);
  p.box(x, h - 1.2, 0.8, w + 1, 0.45, 1.7, white);
  p.box(x, h - 0.75, 0.9, w + 1.3, 0.4, 2, 0x8d9299);
  if (near(f)) {
    for (let a = 0.8; a < w; a += 0.72) p.box(a, 2.2, 0.7, 0.16, 2, 0.16, white);
    p.box(x, 4.2, 0.7, w, 0.22, 0.4, white);
  }
}

function upper(f, p) {
  const { w, h } = f,
    x = w / 2;
  clapboards(f, p, 0, h);
  if (h > 8.5 && w > 11) {
    const n = Math.max(1, Math.round(w / 8.6));
    for (let i = 0; i < n; i++) sash(f, p, (w * (i + 0.5)) / n, Math.max(0.9, h - 10.6), 3.4, Math.min(6.3, h - 3.6), false);
  }
  cornice(f, p, x, w, h);
}

function ell(f, p) {
  const { w, h } = f,
    x = w / 2,
    n = Math.max(1, Math.round(w / 9));
  base(p, x, w);
  clapboards(f, p);
  if (w > 6)
    for (let i = 0; i < n; i++) {
      const a = (w * (i + 0.5)) / n;
      if (h > 6.8) sash(f, p, a, 3, 3.3, Math.min(5.8, h - 4.8), h > 20);
      if (h > 22) sash(f, p, a, 15.6, 3.3, 6, true);
    }
  p.box(x, h - 0.9, 0.3, w + 0.4, 0.5, 0.7, white);
  p.box(x, h - 0.4, 0.5, w + 0.8, 0.4, 1.1, white);
}

function chimney(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, -1, 0.06, w, h + 1, 0.16, brick);
  if (near(f)) for (let y = 0; y < h - 1.4; y += 0.6) p.box(x, y, 0.12, w, 0.06, 0.08, yellowDark);
  p.box(x, h - 1.5, 0.2, w + 0.5, 0.4, 0.6, brick);
  p.box(x, h - 0.6, 0.3, w + 0.8, 0.6, 0.8, 0xe3bd74);
  if (w > 5 && Math.abs(f.bearing - 199) < 4) for (const k of [-1.5, -0.5, 0.5, 1.5]) for (const z of [-1.3, -3.3]) {
    p.column(x + k * 1.3, h, z, 0.55, 2, brick);
    p.column(x + k * 1.3, h + 1.7, z, 0.68, 0.35, 0xe3bd74);
  }
}

function dormer(f, p) {
  const { w, h } = f,
    x = w / 2,
    r = x + 0.9,
    y = Math.min(f.left ?? h, f.right ?? h, h) - 0.4;
  p.box(x, 0, 0.1, w + 0.9, y, 0.3, white);
  p.glass(x, 1.2, 0.28, w - 0.7, y - 1.8, 0);
  if (near(f)) {
    p.box(x, 1.2, 0.34, 0.09, y - 1.8, 0.06, white);
    for (const k of [0.25, 0.5, 0.75]) p.box(x, 1.2 + (y - 1.8) * k, 0.34, w - 0.7, 0.1, 0.06, white);
  }
  p.box(x, y - 0.1, 0.4, r * 2, 0.35, 0.9, white);
  p.form([[x - r, y + 0.2], [x + r, y + 0.2], [x, y + 2.1]], 0.5, white, "wall");
  p.form([[x - r + 0.8, y + 0.45], [x + r - 0.8, y + 0.45], [x, y + 1.6]], 0.56, yellow, "wall");
}

export function draw(f, p) {
  if (f.row !== 8639) return false;
  const { w, h, base: from } = f;
  if (from > 36) chimney(f, p);
  else if (from > 27) dormer(f, p);
  else if (from > 10) {
    if (w > 6) upper(f, p);
  } else if (f.front) centre(f, p);
  else if (h > 27.5) flank(f, p);
  else if (h > 16.2 && h < 17 && w < 58 && !(f.bearing < 30)) porch(f, p);
  else ell(f, p);
  return true;
}
