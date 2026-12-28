// Cambridge Skating Club, 177 Mount Auburn Street: a dark timber clubhouse with
// red window frames, zigzag boards, tiled roofs and a copper-tipped cupola. The
// 2010 City solid gives walls and roofs. Looks follow two photographs of
// December 27, 2026. Sources and estimates are in walk/skating-club.md.
import { stroke } from "./district-stonework.mjs";

export const studies = {
  7713: {
    id: "305-1",
    sourceDate: "2010-04-14",
    sourcePeak: 43.201,
    sourceHeight: 38.8,
    name: "Cambridge Skating Club",
    kind: "wood",
    tone: 0x51443a,
    use: "civic",
    floors: 1,
    bearing: 184.4,
    frontWidth: 43.2,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    minW: 3.5,
    minH: 1.4,
    roof: 0x5d3c33,
  },
};

const brown = 0x51443a,
  brownDark = 0x3f352e,
  gray = 0x4c565a,
  grayLight = 0x5b676b,
  red = 0xb23a35,
  tile = 0x9b5d49,
  tileDark = 0x85503f,
  shingle = 0x7d4439,
  copper = 0x82b793,
  stone = 0x8d867a,
  iron = 0x1f2224,
  gold = 0xd8bc6a;
// Feet above the lowest wall: main eaves, main ridge and the end wings' ridge,
// with the distance from the street wall back to the ridge.
export const roof = { eave: 18.8, ridge: 34.4, wing: 24.8, wingEave: 11.2, back: 12.7 };
const near = (f) => f.dist < (f.mobile ? 150 : 260);

// Wide brown boards with a shadow under each.
function boards(f, p, x, w, from, to) {
  p.box(x, from, 0.05, w, to - from, 0.16, brown);
  if (!near(f)) return;
  for (let y = from + 0.75; y < to - 0.1; y += 0.75) p.box(x, y, 0.1, w, 0.07, 0.16, brownDark);
}

// Upright gray boards cut to points over a red rail.
function pointed(f, p, x, w, from, to) {
  p.box(x, from - 0.75, 0.16, w, 1.1, 0.3, red);
  p.box(x, from + 0.3, 0.12, w, to - from - 0.3, 0.3, gray);
  if (!near(f)) return;
  const n = Math.round(w / 0.75),
    d = w / n;
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + i * d;
    p.form([[a, from + 0.35], [a + d, from + 0.35], [a + d / 2, from - 0.3]], 0.34, gray, "wall");
    if (i) p.box(a, from + 0.3, 0.29, 0.09, to - from - 0.3, 0.06, 0x3b4447);
  }
}

function sash(f, p, x, y, w, h) {
  p.box(x, y, 0.3, w, h, 0.26, red);
  p.glass(x, y + 0.24, 0.46, w - 0.44, h - 0.48, 0);
  if (!near(f)) return;
  p.box(x, y, 0.5, 0.13, h, 0.1, red);
  for (const k of [1 / 3, 2 / 3]) p.box(x, y + h * k - 0.06, 0.5, w, 0.12, 0.1, red);
}

const post = (p, x, from, to, color = gray, w = 0.62) => p.box(x, from, 0.26, w, to - from, 0.34, color);
const brace = (p, x, y, X, Y) => stroke(p, x, y, X, Y, 0.36, 0.72, grayLight);

function eaves(f, p, x, w, h, end = 1.4) {
  // The roof carries past the wall above short rafter tails.
  p.form([[x - w / 2 - end, h + 0.35, 0], [x + w / 2 + end, h + 0.35, 0], [x + w / 2 + end, h - 1.25, 1.9], [x - w / 2 - end, h - 1.25, 1.9]], 0, 0x5d3c33, "plan");
  p.box(x, h - 1.75, 1.85, w + 2 * end, 0.62, 0.24, grayLight);
  if (near(f)) for (let a = x - w / 2 + 1; a < x + w / 2; a += 1.9) p.box(a, h - 1.5, 1.1, 0.32, 0.4, 1.4, 0x70675d);
}

function street(f, p) {
  const { w, h } = f,
    x = w / 2,
    rail = 10.6;
  boards(f, p, x, w, 0, rail);
  pointed(f, p, x, w, rail, h - 0.8);
  // Windows in two rows: one column, five together, then one more.
  const from = 13.4,
    to = 30.4;
  p.box((from + to) / 2, 5.7, 0.2, to - from, 10.6, 0.36, gray);
  p.box((from + to) / 2, 5.4, 0.5, to - from + 0.6, 0.4, 0.8, grayLight);
  const cols = [14.6, 17.35, 19.7, 22.05, 24.4, 26.75, 29.3];
  for (const a of cols) for (const y of [6.1, 11.2]) sash(f, p, a, y, 2.05, 4.8);
  if (f.fine) p.sign(19.7 - 0.45, 9.2, 0.62, 0.85, 1.1, "NO ICE", 0x2b2f2c, 0xd9d2a8);
  for (const a of [0.4, w - 0.4]) post(p, a, 0, h - 1, red, 0.8);
  for (const a of [12.9, 30.9]) post(p, a, 0, 16.4);
  brace(p, 1, rail - 1, 8.8, 0.2);
  brace(p, 12.6, rail - 1, 5, 0.2);
  brace(p, 31.3, rail - 1, 38.6, 0.2);
  brace(p, w - 1, rail - 1, 35.4, 0.2);
  // Name board.
  p.box(6.6, 13.2, 0.45, 6.4, 2.6, 0.24, 0x35403f);
  p.sign(6.6, 14.8, 0.6, 6, 0.75, "CAMBRIDGE SKATING CLUB", null, gold);
  p.sign(6.6, 13.75, 0.6, 1.8, 0.75, "1898", null, gold);
  if (f.fine) for (const [a, b, c, d] of [[3.9, 15.5, 5.4, 15.3], [7.6, 15.3, 9.4, 15.5], [3.9, 13.6, 5.4, 13.8], [7.8, 13.8, 9.4, 13.6]]) stroke(p, a, b, c, d, 0.6, 0.06, 0xb9c0bd);
  eaves(f, p, x, w, h);
  gables(f, p);
  wingRoofs(f, p);
  cupola(f, p);
  garden(f, p);
}

// The upper part of each gable end, above the lower wing beside it.
function gables(f, p) {
  const { eave, ridge, back } = roof;
  for (const [x, k] of [[-0.14, -1], [f.w + 0.14, 1]]) {
    const q = (z, y, o = 0) => [x + k * o, y, -z],
      depth = back * 2 - 0.3,
      at = (y) => ((y - eave) / (ridge - eave)) * back;
    p.form([q(0, eave), q(depth, eave), q(back, ridge)], 0, brown, "side");
    p.form([q(at(27.4), 27.4, 0.08), q(depth - at(27.4), 27.4, 0.08), q(back, ridge - 0.6, 0.08)], 0, red, "side");
    if (near(f)) {
      for (let z = at(27.4) + 0.7; z < depth - at(27.4); z += 0.8) p.form([q(z - 0.05, 27.4, 0.12), q(z + 0.05, 27.4, 0.12), q(z + 0.05, Math.min(eave + (Math.min(z, depth - z) / back) * (ridge - eave), ridge), 0.12), q(z - 0.05, Math.min(eave + (Math.min(z, depth - z) / back) * (ridge - eave), ridge), 0.12)], 0, 0x8d2f2c, "side");
      for (let y = eave + 0.9; y < 26.6; y += 0.9) p.form([q(at(y), y, 0.06), q(depth - at(y), y, 0.06), q(depth - at(y), y + 0.08, 0.06), q(at(y), y + 0.08, 0.06)], 0, brownDark, "side");
    }
    p.form([q(at(26.6), 26.6, 0.14), q(depth - at(26.6), 26.6, 0.14), q(depth - at(27.4), 27.4, 0.14), q(at(27.4), 27.4, 0.14)], 0, gray, "side");
    // Roof edge, carried out with a gray board and a red ridge end.
    for (const s of [0, 1]) {
      const e = (z) => (s ? depth - z : z);
      p.form([q(e(-1.7), eave - 1.9, 1.4), q(back, ridge + 0.3, 1.4), q(back, ridge - 0.9, 1.4), q(e(-1.7), eave - 3, 1.4)], 0, grayLight, "side");
      p.form([q(e(-1.8), eave - 1.5, 0), q(back, ridge + 0.5, 0), q(back, ridge + 0.5, 1.5), q(e(-1.8), eave - 1.5, 1.5)], 0, 0x5d3c33, "plan");
    }
    p.box(x + k * 2.2, ridge - 0.5, -back, 2.6, 0.8, 0.8, red);
  }
}

// Brighter tiles on the lower roofs at both ends.
function wingRoofs(f, p) {
  const { wing, wingEave, back } = roof;
  for (const [a, b, eave, top, deep] of [[-15.6, 0, wingEave, wing, back], [f.w, f.w + 10.2, 12.1, 23.6, back]]) {
    const y = (t) => eave - 0.5 + (top + 0.5 - eave) * t,
      z = (t) => 1.2 - (deep + 1.2) * t;
    p.form([[a, y(0) + 0.24, z(0)], [b, y(0) + 0.24, z(0)], [b, y(1) + 0.24, z(1)], [a, y(1) + 0.24, z(1)]], 0, tileDark, "plan");
    for (let i = 0; i < 12; i++) {
      const [s, t] = [i / 12, (i + 1) / 12];
      p.form([[a, y(s) + 0.42, z(s)], [b, y(s) + 0.42, z(s)], [b, y(t) + 0.3, z(t)], [a, y(t) + 0.3, z(t)]], 0, i % 3 ? tile : tileDark, "plan");
    }
    p.box((a + b) / 2, eave - 0.95, 1.2, b - a, 0.55, 0.22, grayLight);
    p.form([[a, y(1) + 0.28, z(1)], [b, y(1) + 0.28, z(1)], [b, y(0) + 0.4, -2 * deep - 1.2], [a, y(0) + 0.4, -2 * deep - 1.2]], 0, tileDark, "plan");
  }
}

function cupola(f, p) {
  const x = 22.6,
    z = -13,
    y = 31.8;
  p.box(x, y, z, 5.1, 3.4, 5.1, shingle);
  for (let i = 0; i < 6; i++) p.box(x, y + i * 0.55, z, 5.3 - i * 0.06, 0.09, 5.3 - i * 0.06, 0x5f3129);
  p.box(x, y + 3.4, z, 4.2, 2.2, 4.2, 0x1d2022);
  for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) p.box(x + a, y + 3.4, z + b, 0.75, 2.2, 0.75, shingle);
  if (near(f)) for (let i = 0; i < 4; i++) p.box(x, y + 3.6 + i * 0.5, z, 4.5, 0.12, 4.5, 0x3b4144);
  p.box(x, y + 5.6, z, 6, 0.3, 6, 0x3e3431);
  // A small tiled roof with gables to each side, then the copper spire.
  for (const k of [-1, 1]) {
    p.form([[x + k * 2.9, y + 5.8, z + 3], [x + k * 2.9, y + 5.8, z - 3], [x + k * 2.9, y + 8.6, z]], 0, shingle, "side");
    p.form([[x - 3.1, y + 5.7, z + k * 3.2], [x + 3.1, y + 5.7, z + k * 3.2], [x + 3.1, y + 8.8, z], [x - 3.1, y + 8.8, z]], 0, 0x5d3c33, "plan");
    p.box(x + k * 3.4, y + 8.3, z, 1, 0.5, 0.5, red);
  }
  for (let i = 0; i < 9; i++) p.column(x, y + 7.2 + i * 1.05, z, 1.75 - i * 0.18, 1.06, i % 2 ? copper : 0x8cc09d);
  p.column(x, y + 16.6, z, 0.42, 0.55, iron);
  p.box(x, y + 17, z, 0.13, 4.6, 0.13, iron);
  p.box(x, y + 18.6, z, 1.9, 0.11, 0.11, iron);
  p.box(x, y + 18.6, z, 0.11, 0.11, 1.9, iron);
  p.form([[x - 1.1, y + 20, z], [x + 0.7, y + 19.8, z], [x + 1.2, y + 20.15, z], [x + 0.7, y + 20.5, z], [x - 1.1, y + 20.4, z]], 0, iron, "wall");
}

// Fieldstone edging and evergreen shrubs between the wall and the sidewalk.
function garden(f, p) {
  const { w } = f;
  for (let x = -14, i = 0; x < w + 8; i++) {
    const b = 1 + ((i * 7) % 5) * 0.22;
    p.box(x + b / 2, -1, 7.4 + ((i * 3) % 4) * 0.06, b - 0.08, 2.1 + ((i * 5) % 4) * 0.12, 1.1, [stone, 0x7f776b, 0x9b9486, 0x86806f][i % 4]);
    x += b;
  }
  for (const [x, r] of [[-9, 1.9], [-5.2, 2.3], [2, 1.8], [7.4, 2.1], [10.4, 1.5], [25, 1.3], [33.2, 1.9], [38.8, 1.6]])
    for (let i = 0; i < 6; i++) p.column(x + 0.2 * ((i % 3) - 1), -0.4 + i * r * 0.25, 3.9, r * [0.95, 1.12, 1.16, 1.02, 0.78, 0.45][i], r * 0.26, [0x4c6238, 0x5a7340, 0x536a3b][i % 3]);
  // Cream board fence on the City's line toward Longfellow Park.
  for (let i = 0; i < 40; i++) {
    const [x, z] = [53.5 + i * 3.85, 11.2 + i * 0.58];
    p.box(x, -0.6, z, 3.9, 6.2, 0.2, i % 2 ? 0xd6c6ae : 0xd1c0a7);
    p.box(x, 5.5, z, 3.9, 0.22, 0.6, 0xc6b498);
    p.box(x - 1.9, -0.6, z - 0.3, 0.45, 6.4, 0.45, 0xc6b498);
    if (f.fine && f.dist < 90) for (let k = 1; k < 7; k++) p.box(x - 1.95 + k * 0.56, -0.4, z + 0.12, 0.05, 5.9, 0.03, 0xb09d84);
  }
}

// The low wings and the walls toward the rink.
function side(f, p) {
  const { w, h } = f,
    x = w / 2,
    low = h < 14,
    rail = low ? h - 1.2 : 10.6;
  boards(f, p, x, w, 0, rail);
  if (!low) {
    pointed(f, p, x, w, rail, h - 0.8);
    p.box(x, 5.7, 0.2, w * 0.7, 10.6, 0.36, gray);
    const n = Math.round((w * 0.7) / 2.5);
    for (let i = 0; i < n; i++) for (const y of [6.1, 11.2]) sash(f, p, x + (i - (n - 1) / 2) * 2.5, y, 2.05, 4.8);
    eaves(f, p, x, w, h);
  } else p.box(x, h - 0.9, 0.2, w + 0.3, 0.6, 0.4, grayLight);
  for (const a of [0.35, w - 0.35]) post(p, a, 0, low ? h - 0.5 : h - 1, low ? gray : red);
  const end = Math.abs(f.bearing - 274.3) < 4 && w > 20;
  if (end) {
    // The gable over the corner entrance.
    p.form([[0, h], [w, h], [x, roof.wing]], 0.1, gray, "wall");
    p.form([[x - 5, roof.wing - 5.2], [x + 5, roof.wing - 5.2], [x, roof.wing - 0.4]], 0.16, red, "wall");
    p.box(x, 0, 0.3, 4, 7.6, 0.3, red);
    p.box(x, 0.2, 0.42, 3.3, 7, 0.2, brownDark);
    for (const k of [-1, 1]) sash(f, p, x + k * 6.4, 3.6, 2.6, 4.4);
    for (const k of [-1, 1]) p.form([[x + k * (x + 1.4), h - 1.4], [x, roof.wing + 0.7], [x, roof.wing - 0.4], [x + k * (x + 1.4), h - 2.5]], 0.9, grayLight, "wall");
  } else if (low && w > 13 && f.bearing < 170) sash(f, p, x, 3.6, 2.6, 4);
}

function chimney(f, p) {
  const { w, h } = f,
    x = w / 2;
  for (let y = 0, j = 0; y < h - 2.6; y += 0.95, j++)
    for (let a = 0, i = 0; a < w - 0.2; i++) {
      const b = Math.min(w - a, 0.9 + ((i * 7 + j * 3) % 4) * 0.3);
      p.box(a + b / 2, y, 0.08, b - 0.08, 0.87, 0.24, [stone, 0x9b9486, 0x7a7266, 0xa49c8e][(i * 3 + j) % 4]);
      a += b;
    }
  p.box(x, h - 2.6, 0.06, w - 0.3, 2.2, 0.2, 0x74443a);
  p.box(x, h - 2.7, 0.2, w + 0.6, 0.3, 0.6, 0xa09a8c);
  p.box(x, h - 0.4, 0.2, w + 0.7, 0.35, 0.7, 0xa09a8c);
}

export function draw(f, p) {
  if (f.row !== 7713) return false;
  if (f.base > 31) return true; // The cupola and gables cover these faces.
  if (f.base > 20) chimney(f, p);
  else if (f.base > 5) p.box(f.w / 2, 0, 0.05, f.w, f.h, 0.16, brown);
  else if (f.front) street(f, p);
  else side(f, p);
  return true;
}
