// Society of Saint John the Evangelist, 980 Memorial Drive: a granite church
// with a rose window, a bell tower, and stuccoed monastery and guest wings. The
// 2010 City solid gives walls and roofs. Looks follow photographs of
// December 27, 2026. Sources and estimates are in walk/society-of-st-john.md.
import { arc, archTrim, arched, disk, roundHead, stroke } from "./district-stonework.mjs";

export const studies = {
  6831: {
    id: "356-38",
    sourceDate: "2010-04-14",
    sourcePeak: 86.945,
    sourceHeight: 85.6,
    name: "Society of Saint John the Evangelist",
    kind: "stone",
    tone: 0xa79d88,
    use: "civic",
    floors: 3,
    bearing: 234.9,
    frontWidth: 26.8,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    minH: 5,
    roof: 0x565c62,
  },
};

const granite = [0x978d79, 0xb3a78f, 0x8b8474, 0xa49a8b, 0xb7a88b, 0x9c8f7f],
  dressed = 0xddd5c0,
  dressedShade = 0xc2b9a3,
  voussoir = [0xa39f97, 0xb0a99f, 0x96938d],
  stucco = 0x979070,
  stuccoShade = 0x878063,
  leaded = 0x39434a,
  lead = 0x20272b,
  maroon = 0x7e1c25,
  door = 0x96242b,
  gold = 0xe6c98a,
  white = 0xeceae2,
  copper = 0x5d9a83,
  gutter = 0x3f4646,
  brick = 0x8a4a3c,
  iron = 0x1f2122;
export const FLOOR = 4.2; // The church door above the forecourt.
const near = (f) => f.dist < (f.mobile ? 150 : 270);

// Church, tower or stuccoed wing, from where the middle of the wall stands:
// a runs in from the front gable, c runs right from its middle.
export function part({ X, Y, u, v, w, h, base }) {
  const x = X + (u * w) / 2 + 3484.5,
    y = Y + (v * w) / 2 + 2097,
    a = x * 0.818 + y * 0.575,
    c = x * 0.575 - y * 0.818;
  if (base > 36 && h > 30) return "tower";
  return a < 72 && Math.abs(c) < 34 ? "church" : "wing";
}

// Uncoursed blocks of warm and gray granite.
function ashlar(f, p, w, from, to) {
  if (!f.fine || f.dist > (f.mobile ? 60 : 130) || w < 3) return;
  for (let y = from, j = 0; y < to - 0.8; j++) {
    const t = [1.25, 0.95, 1.55, 1.1][j % 4];
    for (let x = 0.15, i = 0; x < w - 0.9; i++) {
      const n = (i * 37 + j * 61 + Math.round(w * 3)) % 17,
        b = Math.min(1.3 + (n % 6) * 0.42, w - 0.15 - x);
      if (n % 3) p.box(x + b / 2, y, 0.02, b - 0.12, Math.min(t, to - y) - 0.12, 0.1, granite[n % 6]);
      x += b;
    }
    y += t;
  }
}

function lattice(f, p, x, y, w, h, z) {
  if (!f.fine || f.dist > 90) return;
  const n = Math.max(2, Math.round(h / 1.1));
  for (let i = 0; i < n; i++)
    for (const k of [-1, 1]) stroke(p, x - (k * w) / 2, y + (h * i) / n, x + (k * w) / 2, y + (h * (i + 1)) / n, z, 0.07, lead);
}

// Round-headed lights joined by slim limestone columns.
function arcade(f, p, x, y, r, rise, pitch, count, blind = () => false) {
  for (let i = 0; i < count; i++) {
    const a = x + (i - (count - 1) / 2) * pitch,
      s = y + rise,
      shut = blind(i);
    if (!shut) {
      arched(p, a, s, 0.16, r, r, y, leaded);
      lattice(f, p, a, y, r * 2, rise + r * 0.6, 0.2);
    }
    archTrim(p, a, s, 0.36, r, r, (pitch - 2 * r) * 0.95, i % 2 ? dressed : 0xe4dcc8);
  }
  for (let i = 0; i <= count; i++) {
    const a = x + (i - count / 2) * pitch;
    if (i && i < count) {
      p.column(a, y, 0.42, 0.52, rise - 0.7, dressed);
      p.box(a, y + rise - 0.75, 0.42, 0.95, 0.75, 0.6, 0xe9e2d0);
    } else for (let k = 0, q = y; q < y + rise; q += 1.05, k++) p.box(a + (i ? 0.2 : -0.2) * (k % 2 ? 2.2 : 1), q, 0.16, k % 2 ? 1.5 : 0.9, 1, 0.34, dressed);
  }
}

function rose(f, p, x, y, r) {
  disk(p, x, y, 0.2, r + 0.95, dressedShade, 40);
  disk(p, x, y, 0.3, r + 0.65, dressed, 40);
  disk(p, x, y, 0.36, r, dressedShade, 36);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * (i + 0.5)) / 6,
      c = Math.cos(a),
      s = Math.sin(a),
      q = (m, k) => [x + m * c - k * s, y + m * s + k * c];
    // Petals widen outward and end in a half round.
    p.form([q(1.15, -0.2), q(r - 0.85, -0.68), ...[-60, -20, 20, 60].map((g) => q(r - 0.85 + 0.62 * Math.cos((g * Math.PI) / 180), 0.68 * Math.sin((g * Math.PI) / 180))), q(r - 0.85, 0.68), q(1.15, 0.2)], 0.42, leaded);
  }
  disk(p, x, y, 0.5, 0.95, dressed, 20);
  disk(p, x, y, 0.56, 0.52, leaded, 16);
}

// The four winged signs of the evangelists, simplified.
function evangelist(p, x, y) {
  p.box(x, y - 0.95, 0.3, 1.5, 0.3, 0.6, dressedShade);
  p.form([[x - 0.55, y - 0.7], [x + 0.6, y - 0.7], [x + 0.7, y + 0.1], [x + 0.2, y + 0.5], [x - 0.6, y + 0.2]], 0.62, 0xb9b09b);
  for (const k of [-1, 1]) p.form([[x, y - 0.1], [x + k * 1, y + 0.9], [x + k * 0.9, y - 0.2], [x + k * 0.3, y - 0.5]], 0.55, 0xa79e8a);
  disk(p, x, y + 0.65, 0.68, 0.36, 0xc4bba6, 12);
}

function sign(f, p, x, y) {
  const w = 5,
    h = 6.2;
  p.box(x, y - 0.35, 0.3, w + 0.9, 0.35, 0.5, white);
  arched(p, x, y + h, 0.3, w / 2 + 0.42, 2.4, y, white);
  for (const k of [-1, 1]) p.box(x + k * (w / 2 + 0.35), y + h - 0.2, 0.3, 0.9, 0.4, 0.5, white);
  p.box(x, y + h + 2.2, 0.32, 0.6, 0.8, 0.5, white);
  arched(p, x, y + h, 0.36, w / 2, 2, y, maroon);
  for (const [t, o, a, b] of [["SOCIETY", 6.35, 3.2, 0.95], ["OF", 5.65, 0.8, 0.5], ["SAINT JOHN", 4.75, 4, 0.9], ["THE", 4.05, 1, 0.5], ["EVANGELIST", 3.1, 4.1, 0.9], ["A monastic community", 2.1, 3.5, 0.5], ["of the Episcopal Church", 1.6, 3.6, 0.5], ["980 MEMORIAL DRIVE", 0.35, 3.9, 0.5]])
    p.sign(x, y + o, 0.42, a, b, t, null, gold);
}

// Sloped granite buttress with a stepped foot.
function buttress(f, p, x, w, h) {
  p.box(x, 0, 0.9, w, h, 1.8, 0xa1977f);
  p.box(x, 0, 1.1, w + 0.2, 16, 2.4, 0x9a907b);
  p.box(x, 0, 1.2, w + 0.5, 2.6, 2.8, 0x928b7c);
  if (!f.fine || f.dist > 130) return;
  for (let y = 0.3, j = 0; y < h - 1; y += 1.35, j++) {
    const z = y < 2.6 ? 2.62 : y < 16 ? 2.32 : 1.82,
      s = j % 2 ? 0.62 : 0.38;
    p.box(x - w / 2 + (w * s) / 2, y, z, w * s - 0.12, 1.22, 0.05, granite[(j * 5) % 6]);
    p.box(x + w / 2 - (w * (1 - s)) / 2, y, z, w * (1 - s) - 0.12, 1.22, 0.05, granite[(j * 7 + 2) % 6]);
  }
}

// The gable to the river road: rose window, five arches and the red sign.
function gable(f, p) {
  const { w, h } = f,
    x = w / 2;
  ashlar(f, p, w, 0.2, h - 0.6);
  p.box(x, 0, 0.2, w, 1.5, 0.5, 0x8f8878);
  for (const k of [-1, 1]) buttress(f, p, x + k * (w / 2 - 1.7), 3.6, h - 3.5);
  p.box(x, 22.3, 0.3, w - 6.6, 0.6, 0.6, dressedShade);
  arcade(f, p, x, 23, 1.05, 4.4, 2.95, 5, (i) => i === 0 || i === 4);
  rose(f, p, x, 37.2, 3.9);
  for (const [a, b] of [[0, 6.3], [-6.1, 0.3], [6.1, 0.3]]) evangelist(p, x + a, 37.2 + b);
  sign(f, p, x, 8.2);
  forecourt(f, p);
}

// Straight runs in the gable's frame, stepped so each piece follows its line.
function run(points, step, place) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i],
      n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / step));
    for (let k = 0; k < n; k++) place(a + ((c - a) * (k + 0.5)) / n, b + ((d - b) * (k + 0.5)) / n, Math.abs(c - a) / n, Math.abs(d - b) / n, k);
  }
}

// The City's garden wall and fence lines, in feet along and out from the gable.
export const gardenWall = [[-9, 0.4], [-9, 18], [-41, 20], [-64, 22]];
export const greenFence = [[55, -1], [55, 15], [81, 15], [136, 15], [219, 18]];
function forecourt(f, p) {
  // Gray setts, with bands of flagstone that cross on the diagonal.
  p.gravel?.([[-8.4, 0.6, 25], [44, 0.6, 25]], 0x8f8d88, [false, false, false, false]);
  const lift = (z) => 0.8 - z * 0.017,
    band = (a, b, c, d, color) => {
      const m = Math.hypot(c - a, d - b),
        s = (0.8 * (d - b)) / m,
        t = (0.8 * (c - a)) / m;
      p.form([[a + s, lift(b), b - t], [c + s, lift(d), d - t], [c - s, lift(d), d + t], [a - s, lift(b), b + t]], 0, color, "plan");
    };
  if (near(f)) {
    for (let i = -1; i < 4; i++)
      for (const k of [-1, 1]) {
        // Clip each diagonal to the paved ground.
        const x0 = 4 + i * 13 + (k < 0 ? 13 : 0),
          at = (z) => x0 + k * ((z - 2) / 22) * 13;
        for (let j = 0; j < 4; j++) {
          const a = 2 + j * 5.5,
            b = a + 5.35;
          if (Math.min(at(a), at(b)) > -7.6 && Math.max(at(a), at(b)) < 43.2) band(at(a), a, at(b), b, [0xb4a68b, 0xa89c88, 0xbcab8c][(i + j + 4) % 3]);
        }
      }
    for (let x = -8.4, i = 0; x < 43; x += 4.4, i++) band(x, 24.4, x + 4.3, 24.4, i % 2 ? 0xb9ab92 : 0xaea28d);
  }
  // Cement garden wall with a red arched gate.
  const cement = 0xa59f8c;
  run(gardenWall, 6, (x, z, w, d, k) => {
    p.box(x, -1.5, z, Math.max(w + 0.05, 1.3), 8.4, Math.max(d + 0.05, 1.3), k % 2 ? cement : 0x9f9986);
    p.box(x, 6.9, z, Math.max(w + 0.05, 1.8), 0.6, Math.max(d + 0.05, 1.8), 0x8b8674);
  });
  const g = -7.95,
    z = 7.5,
    q = (o, y) => [g, y, z + o];
  p.form([q(-2.7, -0.4), q(2.7, -0.4), ...arc(0, 7.1, 2.7, 1.1, 10).map(([o, y]) => q(o, y))], 0, 0x6d2523, "side");
  p.form([q(-2.7, 6), q(2.7, 6), ...arc(0, 7.1, 2.7, 1.1, 10).map(([o, y]) => [g - 1.5, y, z + o])], 0, 0x6d2523, "side");
  p.box(g + 0.12, -0.4, z, 0.22, 7.3, 4.6, 0x8f2d27);
  if (f.fine) for (const [o, y, h] of [[-1.05, 0.4, 2.6], [1.05, 0.4, 2.6], [-1.05, 3.6, 2.7], [1.05, 3.6, 2.7]]) p.box(g + 0.26, y, z + o, 0.08, h, 1.5, 0x7c2622);
  for (const y of [2.1, 3.1]) p.box(-5, y, 13.4, 7, 0.14, 0.14, iron);
  for (const x of [-8, -5, -2]) p.box(x, -0.4, 13.4, 0.14, 3.6, 0.14, iron);
  // The dedication tablet, with its small text left as lines.
  p.box(-13.5, 2.7, 19.1, 3.5, 3, 0.16, gold);
  p.box(-13.5, 2.8, 19.18, 3.3, 2.8, 0.1, 0x5e1a26);
  if (f.fine) for (let i = 0; i < 8; i++) p.box(-13.5, 5.15 - i * 0.29, 19.25, [2.4, 2.7, 2.6, 2.8, 2.9, 2.8, 2.5, 1.9][i], 0.09, 0.04, gold);
  // Tall solid fence, dark green, along the path to the south.
  run(greenFence, 8, (x, z, w, d) => {
    p.box(x, -1.5, z, Math.max(w, 0.3), 7.9, Math.max(d, 0.3), 0x1f2e27);
    p.box(x, 6.2, z, Math.max(w, 0.7), 0.4, Math.max(d, 0.7), 0x26382f);
    p.box(x - w / 2, -1.5, z - d / 2, 0.6, 8.4, 0.6, 0x26382f);
    p.box(x - w / 2, 6.9, z - d / 2, 0.95, 0.25, 0.95, 0x1a2621);
    if (f.fine && f.dist < 90 && w > 1) for (let a = 0.7; a < w; a += 0.75) p.box(x - w / 2 + a, -1, z + 0.17, 0.05, 7.1, 0.05, 0x17221d);
  });
}

// Seven curved steps up to a deep granite arch and a pair of red doors.
function porch(f, p) {
  const { w, h } = f,
    x = w * 0.46,
    r = 2.9,
    s = FLOOR + 7.1;
  ashlar(f, p, w, 0.2, h - 1.6);
  p.box(x, FLOOR, 0.1, r * 2 + 0.5, 7.1, 0.3, dressedShade);
  arched(p, x, s, 0.27, r, r, FLOOR, 0xcfc6b1);
  arched(p, x, s, 0.32, r - 0.7, r - 0.7, FLOOR, 0xbdb39c);
  p.box(x, FLOOR, 0.4, 3.9, 7.4, 0.2, dressed);
  for (const k of [-1, 1]) {
    p.box(x + k * 0.84, FLOOR, 0.55, 1.6, 7, 0.14, door);
    if (f.fine) for (let i = -1; i <= 1; i++) p.box(x + k * 0.84 + i * 0.42, FLOOR + 0.1, 0.63, 0.04, 6.8, 0.04, 0x761a21);
  }
  p.box(x - 0.95, FLOOR + 3.4, 0.68, 0.95, 1.7, 0.08, 0xc79b52);
  p.box(x - 0.95, FLOOR + 3.55, 0.72, 0.72, 1.4, 0.06, 0xf1ede0);
  roundHead(p, x, s, 0.44, r, r, 3, voussoir[0], voussoir[1], 13);
  for (const k of [-1, 1]) p.box(x + k * (r + 2.3), s - 0.8, 0.3, 4.6, 0.8, 0.5, white);
  // Hanging lantern.
  p.box(x, s + 0.2, 1, 0.5, 1.3, 0.5, 0xffe9b0);
  for (const y of [s + 0.1, s + 1.45]) p.box(x, y, 1, 0.7, 0.14, 0.7, iron);
  p.box(x, s + 1.5, 1, 0.08, 1.2, 0.08, iron);
  p.box(x, 18.1, 0.3, w, 0.5, 0.6, dressedShade);
  arcade(f, p, x, 18.7, 0.98, 3.6, 2.85, 3);
  // Later brick keys into the granite at the far corner.
  for (let y = 9, i = 0; y < h - 1; y += 1.15, i++) p.box(w - (i % 3 ? 1.1 : 1.7), y, 0.12, i % 3 ? 2.2 : 3.4, 1.12, 0.26, i % 2 ? brick : 0x7f4336);
  p.box(w - 0.7, 6, 0.6, 0.45, h - 6, 0.45, copper);
  eaves(p, x, w, h);
  for (let i = 0; i < 7; i++) {
    const m = 3.9 + (6 - i) * 0.95,
      y = (FLOOR * i) / 7;
    p.form(Array.from({ length: 19 }, (_, k) => {
      const a = (Math.PI * k) / 18;
      return [x + m * 1.12 * Math.cos(a), y + 0.6, m * Math.sin(a) + 0.2];
    }), 0, i % 2 ? 0xb0a897 : 0xa79f8f, "plan");
    const rim = arc(0, 0, m * 1.12, m, 14);
    for (let k = 1; k < rim.length; k++) {
      const [a, b] = rim[k - 1],
        [c, d] = rim[k];
      p.form([[x + a, y - 0.6, b + 0.2], [x + c, y - 0.6, d + 0.2], [x + c, y + 0.6, d + 0.2], [x + a, y + 0.6, b + 0.2]], 0, k % 3 ? 0x8d8778 : 0x969081, Math.abs(c - a) > Math.abs(d - b) ? "wall" : "side");
    }
  }
  for (const k of [-1, 1]) {
    const a = x + k * 3.6;
    for (const [z, y] of [[1.2, FLOOR], [5.4, 2.2], [9.4, 0]]) p.box(a, y, z, 0.16, 3, 0.16, iron);
    p.form([[a, FLOOR + 2.85, 1.2], [a, FLOOR + 3.05, 1.2], [a, 3.05, 9.4], [a, 2.85, 9.4]], 0, iron, "side");
  }
}

function eaves(p, x, w, h) {
  p.box(x, h - 0.9, 0.3, w, 0.35, 0.7, dressedShade);
  p.box(x, h - 0.45, 0.6, w + 0.6, 0.45, 1.2, gutter);
}

function aisle(f, p) {
  const { w, h } = f,
    x = w / 2;
  ashlar(f, p, w, 0.2, h - 1);
  p.box(x, 16.9, 0.3, w, 0.45, 0.5, dressedShade);
  arcade(f, p, x + 0.6, 17.6, 0.95, 4.4, 2.75, 3, () => true);
  arcade(f, p, x + 0.6, 7.6, 0.85, 6.4, 2.6, 1);
  p.box(0.5, 0, 0.5, 0.42, h - 0.5, 0.42, copper);
  eaves(p, x, w, h);
}

// Long church walls and the high windows above the aisle roofs.
function churchWall(f, p) {
  const { w, h, base } = f,
    x = w / 2;
  ashlar(f, p, w, 0.2, h - 1);
  if (h > 4) eaves(p, x, w, h);
  if (w < 8 || h < 7) return;
  const n = Math.max(1, Math.round(w / 9.5));
  for (let i = 0; i < n; i++) {
    const a = (w * (i + 0.5)) / n;
    if (base > 5) arcade(f, p, a, Math.max(1.4, h - 9), 0.8, Math.min(4.4, h - 5.4), 2.3, w > 30 ? 3 : 2);
    else arcade(f, p, a, h * 0.42, 0.85, Math.min(5.6, h * 0.32), 2.4, 1);
  }
}

function tower(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, 0, 0.05, w, h, 0.16, 0xa99c81);
  ashlar({ ...f, dist: f.dist * 0.7 }, p, w, 0.4, h - 2);
  if (w > 10) {
    // Belfry openings in pairs, then small windows down the shaft.
    for (const k of [-1, 1]) {
      const a = x + k * 3.6;
      arcade(f, p, a, h - 13.2, 0.72, 6.2, 2.05, 2);
      for (const y of [h - 21, h - 29]) {
        arched(p, a, y + 3, 0.18, 0.55, 0.55, y, leaded);
        archTrim(p, a, y + 3, 0.26, 0.55, 0.55, 0.35, dressed);
      }
    }
    p.box(x, h - 14.3, 0.3, w, 0.5, 0.6, dressedShade);
    p.box(x, h - 4.2, 0.24, w, 0.4, 0.5, dressedShade);
    for (let a = 0.8; a < w - 0.4; a += 1.35) p.box(a, h - 1.7, 0.4, 0.6, 0.8, 0.7, dressedShade);
  }
  p.box(x, h - 0.9, 0.5, w + 0.9, 0.6, 1.2, dressed);
  p.box(x, h - 0.35, 0.7, w + 1.4, 0.4, 1.6, gutter);
}

// Olive stucco with white casements and dark green eaves.
function wing(f, p) {
  const { w, h, base } = f,
    x = w / 2;
  p.box(x, 0, 0.05, w, h, 0.18, stucco);
  if (h > 4) p.box(x, h - 0.5, 0.6, w + 0.8, 0.5, 1.4, gutter);
  if (h > 9 && base > 30 && w < 7) {
    p.box(x, h - 0.6, 0.2, w + 0.7, 0.9, 0.8, stuccoShade); // Chimney cap.
    return;
  }
  if (w < 6 || h < 7) return;
  if (!base) p.box(x, 0, 0.12, w, 1.4, 0.3, 0x99917d);
  const n = Math.max(1, Math.round(w / 9)),
    rows = Math.max(1, Math.floor(h / 10.5)),
    rise = (h - 1.5) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const a = (w * (i + 0.5)) / n,
        y = j * rise + rise * 0.36,
        t = Math.min(5, rise * 0.52);
      p.box(a, y - 0.3, 0.14, 3.6, t + 0.7, 0.24, 0xe9e7da);
      p.glass(a, y, 0.28, 3, t, 0);
      if (!near(f)) continue;
      p.box(a, y, 0.33, 0.22, t, 0.08, 0xe9e7da);
      if (f.fine) for (const k of [0.33, 0.66]) p.box(a, y + t * k, 0.33, 3, 0.1, 0.07, 0xe9e7da);
      p.box(a, y - 0.6, 0.35, 4.1, 0.35, 0.6, 0xb5ad8d);
    }
}

export function draw(f, p) {
  if (f.row !== 6831) return false;
  const kind = part(f),
    street = Math.abs(f.bearing - 234.9) < 4 && !f.base;
  if (kind === "tower") tower(f, p);
  else if (kind === "wing") wing(f, p);
  else if (f.front) gable(f, p);
  else if (street && f.w > 14 && f.w < 16 && f.h > 26) porch(f, p);
  else if (street && f.w > 13 && f.w < 14.2) aisle(f, p);
  else churchWall(f, p);
  return true;
}
