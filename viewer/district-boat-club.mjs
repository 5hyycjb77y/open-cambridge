// Cambridge Boat Club, below the Eliot Bridge: a white and tan shingled
// clubhouse with blue doors, a river porch below an open deck, and a
// board-and-batten gable. The 2010 City solid gives walls and roofs, and fills
// the porch out to its outer edge, so the porch is drawn on that face. Looks
// follow photographs of December 27, 2026 from the Eliot Bridge. Sources and
// estimates are in walk/cambridge-boat-club.md.
import { stroke } from "./district-stonework.mjs";

export const studies = {
  6729: {
    id: "383-1",
    sourceDate: "2010-04-14",
    sourcePeak: 34.512,
    sourceHeight: 32.9,
    name: "Cambridge Boat Club",
    kind: "shingle",
    tone: 0xb3a88b,
    use: "civic",
    floors: 2,
    bearing: 97.6,
    frontWidth: 53.8,
    section: true,
    upper: true,
    blank: true,
    minW: 4,
    minH: 4,
    roof: 0x3a3d43,
  },
};

const tan = 0xb3a88b,
  shade = 0x978d73,
  white = 0xf0f1ee,
  dim = 0xd3d6d4,
  blue = 0x2a68b8,
  deep = 0x1f4f92,
  grey = 0x8b9094,
  hollow = 0x343a40,
  roof = 0x3a3d43,
  deck = 0xa7a69f;
// Porch floor and the open deck above it, in feet over the foot of the walls.
const PORCH = 8.6,
  TOP = 17.5;
const near = (f) => f.dist < (f.mobile ? 160 : 280);

// White rails with a crossed panel between each pair of posts.
export function crossed(f, p, x, X, y, z, bays) {
  const w = (X - x) / bays;
  p.box((x + X) / 2, y + 2.9, z, X - x, 0.28, 0.4, white);
  p.box((x + X) / 2, y + 0.35, z, X - x, 0.2, 0.26, white);
  for (let i = 0; i <= bays; i++) p.box(x + i * w, y, z, 0.32, 3.2, 0.32, white);
  for (let i = 0; i < bays; i++) {
    const a = x + i * w + 0.2,
      b = x + (i + 1) * w - 0.2;
    for (const o of [0.06, -0.06]) {
      stroke(p, a, y + 0.5, b, y + 2.9, z + o, 0.17, white);
      stroke(p, a, y + 2.9, b, y + 0.5, z + o, 0.17, white);
    }
  }
}

function sash(f, p, x, y, w, h, trim = white) {
  p.box(x, y - 0.35, 0.08, w + 0.9, h + 0.8, 0.26, trim);
  p.glass(x, y, 0.24, w, h, 0);
  p.box(x, y + h / 2 - 0.09, 0.3, w, 0.18, 0.1, trim);
  if (near(f)) p.box(x, y, 0.3, 0.1, h, 0.08, trim);
}

function door(f, p, x, y, w, h, z = 0.1) {
  p.box(x, y, z, w, h, 0.24, blue);
  if (!near(f)) return;
  if (w > 5) p.box(x, y, z + 0.14, 0.12, h, 0.06, deep);
  for (const k of [0.33, 0.67]) p.box(x, y + h * k, z + 0.14, w, 0.1, 0.05, deep);
}

// One stretch of the two-story porch along the river.
function porch(f, p, from, to, { posts = 1, doors = [], rooms = [], open = false, deckRail = true } = {}) {
  const x = (from + to) / 2,
    w = to - from,
    pitch = w / posts;
  // The lower story is gray, or open below the main floor.
  p.box(x, -4, 0.06, w, PORCH + 3.4, 0.3, open ? hollow : grey);
  for (const [a, d] of doors) door(f, p, a, 0.2, d, 7.4, 0.24);
  // The upper wall in shade, with its doors and windows.
  p.box(x, PORCH + 0.3, 0.05, w, TOP - PORCH - 0.3, 0.26, shade);
  for (const [a, d, glass] of rooms) {
    if (glass) sash(f, p, a, PORCH + 1.2, d, 6, white);
    else door(f, p, a, PORCH + 0.4, d, 6.9, 0.2);
  }
  p.box(x, PORCH - 0.5, 0.6, w + 0.1, 0.9, 1.5, white);
  p.box(x, TOP - 1.1, 0.6, w + 0.1, 1.1, 1.5, white);
  for (let i = 0; i <= posts; i++) {
    const a = from + i * pitch;
    p.box(a, -4, 1.05, 0.42, TOP + 3.4, 0.42, white);
    if (near(f)) for (const k of [-1, 1]) if (a + k > from - 0.1 && a + k < to + 0.1) stroke(p, a + k * 0.1, TOP - 2.4, a + k * 1.1, TOP - 1.1, 1.05, 0.24, white);
  }
  crossed(f, p, from, to, PORCH + 0.4, 1.05, posts);
  if (deckRail) {
    p.box(x, TOP - 0.05, 0.5, w + 0.2, 0.3, 1.7, deck);
    crossed(f, p, from, to, TOP + 0.25, 1.05, posts);
  }
}

// A flight of white steps or a gangway between two points along the wall.
function flight(f, p, x, y, X, Y, z, wide = 4) {
  const n = Math.max(2, Math.round(Math.abs(Y - y) / 0.62)),
    l = X - x;
  for (let i = 0; i < n; i++) p.box(x + (l * (i + 0.5)) / n, y + ((Y - y) * (i + 0.5)) / n - 0.15, z, Math.abs(l) / n + 0.12, 0.22, wide, dim);
  for (const e of [-1, 1]) {
    const o = z + (e * wide) / 2;
    stroke(p, x, y - 0.4, X, Y - 0.4, o + 0.04, 0.8, white);
    stroke(p, x, y - 0.4, X, Y - 0.4, o - 0.04, 0.8, white);
    for (const h of [1.6, 3]) for (const q of [0.04, -0.04]) stroke(p, x, y + h, X, Y + h, o + q, 0.22, white);
    const m = Math.max(2, Math.round(Math.abs(l) / 5));
    for (let i = 0; i <= m; i++) p.box(x + (l * i) / m, y + ((Y - y) * i) / m - 0.3, o, 0.22, 3.4, 0.22, white);
  }
}

// The long straight part: a white wall with the gangway door, then the porch
// under the main roof.
function river(f, p) {
  const { w } = f,
    split = 17.5;
  p.box(split / 2, -4, 0.06, split, PORCH + 3.4, 0.3, hollow);
  p.box(split / 2, PORCH - 0.5, 0.12, split, TOP - PORCH + 0.5, 0.4, white);
  for (const a of [0.25, split / 2, split - 0.3]) p.box(a, -4, 0.5, 0.45, PORCH + 3.8, 0.45, white);
  p.box(split / 2, 1.6, 0.5, split, 0.5, 0.5, white);
  door(f, p, 13.4, PORCH, 6.2, 7.2, 0.36);
  porch(f, p, split, w, { posts: 4, open: true, deckRail: false, rooms: [[21, 3.6], [29.2, 4.6], [38.2, 4.6], [47.8, 4.4]] });
  // Racked shells in the open lower story.
  if (near(f)) for (const y of [2, 3.9, 5.8]) p.box(36, y, 0.5, 26, 0.5, 0.7, y > 5 ? 0xb9bfc2 : 0x4b5e78);
  p.box(w / 2, TOP - 0.1, 0.9, w + 0.6, 0.7, 2, roof);
  // Steps from the door, a landing, and the gangway to the float.
  p.box(13.4, PORCH - 0.3, 3.4, 6.4, 0.3, 6, dim);
  for (const a of [10.3, 16.5]) for (const z of [3, 6.2]) p.box(a, -5, z, 0.45, PORCH + 4.8, 0.45, white);
  flight(f, p, 15.8, PORCH, 22.4, 3.4, 8.6);
  p.box(24.2, 3.1, 8.6, 4, 0.3, 4.4, dim);
  for (const a of [22.6, 25.8]) for (const z of [6.7, 10.5]) p.box(a, -6, z, 0.5, 9.2, 0.5, white);
  gangway(f, p, [24.2, 3.3, 10.6], [56, FLOAT + 0.25, 38]);
  flight(f, p, 45.5, PORCH, 33.2, 0.2, 3.9, 3.6);
}

// Top of the float over the foot of the walls.
const FLOAT = -9;
function gangway(f, p, [x, y, z], [X, Y, Z]) {
  // A sloping deck with cross battens, open underneath.
  const n = 34,
    at = (t, e, up = 0) => [x + (X - x) * t + e * 2.1, y + (Y - y) * t + up, z + (Z - z) * t];
  p.form([at(0, -1), at(0, 1), at(1, 1), at(1, -1)], 0, dim, "plan");
  for (let i = 1; i < n; i++) p.form([at(i / n, -1, 0.05), at(i / n, 1, 0.05), at((i + 0.18) / n, 1, 0.05), at((i + 0.18) / n, -1, 0.05)], 0, grey, "plan");
  for (const e of [-1, 1])
    for (const h of [0, 1.7, 3.1]) {
      const a = [x + e * 2.1, y + h, z],
        b = [X + e * 2.1, Y + h, Z];
      const rail = [a, b, [b[0], b[1] + 0.22, b[2]], [a[0], a[1] + 0.22, a[2]]];
      p.form(rail, 0, white, "side");
    }
  for (let i = 0; i <= 8; i++)
    for (const e of [-1, 1]) {
      const [a, b, c] = at(i / 8, e);
      p.form([[a - 0.1, b, c], [a + 0.1, b, c], [a + 0.1, b + 3.3, c], [a - 0.1, b + 3.3, c]], 0, white, "wall");
    }
}

// White boards and battens fill the gable over the deck, behind the flagpole.
function gable(f, p) {
  const { w } = f,
    x = w / 2,
    peak = 16.6,
    half = w / 2 + 0.4,
    at = (a) => 4.4 + (peak - 4.4) * (1 - Math.abs(a - x) / half);
  p.form([[x - half, 0], [x + half, 0], [x + half, 4.4], [x, peak], [x - half, 4.4]], 0.06, tan, "wall");
  if (near(f)) for (let a = 1.1; a < w; a += 1.45) p.box(a, 0, 0.14, 0.3, at(a) - 0.4, 0.14, white);
  p.box(x, 7.1, 0.2, w - 5.6, 0.5, 0.3, white);
  for (const k of [-1, 1]) {
    stroke(p, x + k * (half + 0.7), 3.9, x, peak + 0.2, 0.7, 0.9, white);
    stroke(p, x + k * (half + 0.7), 4.4, x, peak + 0.8, 0.9, 0.35, roof);
  }
  p.box(x, 0, 0.3, 3.4, 6.6, 0.2, white);
  sash(f, p, x, 2.6, 2.4, 3.6);
  p.box(x, 7.2, 1.1, 5, 0.25, 2.2, roof);
  sash(f, p, x, 10, 1.8, 2.8);
  for (const k of [-1, 1]) sash(f, p, x + k * 8, 1.6, 3.4, 4.4);
  p.column(x, peak - 1, 0.8, 0.34, 13, white);
  p.column(x, peak + 12, 0.8, 0.6, 0.5, 0xd8b13e);
  for (let i = 0; i < 13; i++) p.box(x + 3.2, peak + 7 + i * 0.32, 0.8, 6, 0.32, 0.1, i % 2 ? white : 0xa8323a);
  p.box(x + 1.4, peak + 8.92, 0.8, 2.5, 2.24, 0.14, 0x2c3b69);
}

// Four windows in a long dormer whose ends rise to small gables.
function dormers(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, 0, 0.05, w, h, 0.2, tan);
  for (let i = 0; i < 4; i++) sash(f, p, x + (i - 1.5) * (w - 6.4) / 3, 0.8, 2.6, 3.5);
  p.box(x, h - 0.4, 0.4, w - 11, 0.5, 0.9, white);
  for (const k of [-1, 1]) {
    const a = x + (k * (w - 6.4)) / 2;
    p.form([[a - 3.7, h - 0.2], [a + 3.7, h - 0.2], [a, h + 3]], 0.16, tan, "wall");
    for (const e of [-1, 1]) stroke(p, a + e * 4.1, h - 0.5, a, h + 3.2, 0.5, 0.6, white);
  }
}

// The end wall toward the Eliot Bridge: small windows below the eaves and
// blue boat doors at the ground.
function end(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, 0, 0.08, w, 8, 0.26, grey);
  for (let i = 0; i < 4; i++) door(f, p, w * (0.2 + i * 0.2), 0.2, 6.4, 7.4, 0.22);
  p.box(x, 8, 0.12, w, 0.6, 0.4, white);
  for (let i = 0; i < 7; i++) sash(f, p, w * (0.2 + i * 0.105), h - 5.3, 2.4, 2.7);
  trim(f, p);
}

function trim(f, p) {
  const { w, h } = f;
  for (const a of [0.35, w - 0.35]) p.box(a, 0, 0.12, 0.7, h, 0.36, white);
  p.box(w / 2, h - 0.8, 0.2, w, 0.8, 0.5, white);
  p.box(w / 2, h - 0.1, 0.9, w + 1, 0.45, 2, roof);
}

// The land side was not photographed: plain shingles with regular windows.
function plain(f, p) {
  const { w, h } = f,
    n = Math.max(1, Math.floor(w / 9.5));
  if (w > 6) for (let i = 0; i < n; i++) for (const y of h > 15 ? [3, 11.8] : [Math.max(1, h - 5.5)]) sash(f, p, (w * (i + 0.5)) / n, y, 2.8, 4.4);
  trim(f, p);
}

const faces = (f, bearing) => Math.abs(f.bearing - bearing) < 6;
export function draw(f, p) {
  if (f.row !== 6729) return false;
  const { w, h, base } = f;
  const water = f.bearing > 35 && f.bearing < 150;
  if (!base) {
    if (f.front) river(f, p);
    else if (water && Math.abs(h - TOP) < 0.6) {
      const wide = w > 12;
      porch(f, p, 0, w, { posts: wide ? 2 : 1, doors: wide ? [[w * 0.62, 8]] : faces(f, 121) || faces(f, 71.6) ? [[w / 2, 5.2]] : [], rooms: wide ? [[w * 0.25, 3, true], [w * 0.75, 3, true]] : [[w / 2, 3, !faces(f, 121)]] });
    } else if (faces(f, 187.6) && w > 40) end(f, p);
    else plain(f, p);
  } else if (faces(f, 97.6) && w > 50) return true; // Edge of the main roof.
  else if (base > 20) dormers(f, p);
  else if (faces(f, 97.6) && w > 24) gable(f, p);
  else plain(f, p);
  return true;
}
