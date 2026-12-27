// Building W8 projects over the river. The 2018 solid supplies the
// roof and terrace. Photographs from the river path in December 2026 show the
// entrance ramp, the boat bays on the upstream side and the railings, and the
// City's 2026 aerial gives the deck and docks. See walk/river-basin.md.
export const reschStudy = {
  id: "742-5",
  name: "Richard J. Resch Boathouse",
  kind: "stucco",
  tone: 0xa4adb0,
  use: "civic",
  floors: 2,
  blank: true,
  bearing: 335,
  frontWidth: 107.8,
  section: true,
  upper: true,
  roof: 0xb0b2ad,
};
const white = 0xebebe2,
  gray = 0x9eaaa9,
  trim = 0xcacdc7,
  seal = 0x525c5b;
const red = 0x9a2d28,
  timber = 0x94532f;
const near = (f) => f.dist < (f.mobile ? 188 : 330);

function fascia(p, w, h) {
  p.box(w / 2, h - 2.21, 0.84, w + 0.41, 2.28, 2.08, white);
  p.box(w / 2, h - 0.33, 1.06, w + 0.43, 0.39, 2.18, trim);
  p.box(w / 2, h - 2.45, 0.67, w + 0.27, 0.24, 1.92, 0x747876);
}

function piles(p, w, count) {
  p.box(w / 2, -1.26, -0.21, w - 0.04, 1.61, 1.78, 0x727871);
  for (let i = 0; i <= count; i++) {
    const x = 1.37 + (i * (w - 2.74)) / count;
    p.column(x, -5.15, -1.18, 1.55, 4.36, 0x787b72);
  }
}

// Heights in feet above the river's mapped level, where the walls start.
export const floor = 12, // upper floor, entrance and balcony
  path = 6.3, // river path at the entrance
  deck = -1.5, // rowing deck, about 3 ft above the drawn water
  wood = 0x7a4a30;
const pane = 0xd6dcdb;

// A straight railing with frosted panels and a timber handrail, from one point
// to another. It may slope.
function guard(p, x, z, y, X, Z, Y, panels = true) {
  const run = Math.hypot(X - x, Z - z),
    turn = -Math.atan2(Z - z, X - x),
    n = Math.max(1, Math.round(run / 4.6)),
    tilt = Math.atan2(Y - y, run),
    length = Math.hypot(run, Y - y);
  const bar = (up, h, d, tint) => p.box((x + X) / 2, (y + Y) / 2 + up, (z + Z) / 2, length, h, d, tint, tilt, turn);
  bar(3.4, 0.22, 0.42, wood);
  bar(3.16, 0.14, 0.2, white);
  bar(0.4, 0.14, 0.18, white);
  if (panels) bar(0.72, 2.2, 0.07, pane);
  else for (const up of [1.1, 1.75, 2.4]) bar(up, 0.08, 0.08, white);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    p.box(x + (X - x) * t, y + (Y - y) * t, z + (Z - z) * t, 0.18, 3.3, 0.18, white);
  }
}

// The bridge from the river path to the doors: a ramp beside broad steps.
// It fits the gap between the City's two runs of retaining wall.
function entrance(p, center, raised) {
  const L = center - 6.6,
    R = center + 6.6,
    split = center + 2.2,
    start = 17.6,
    landing = 9.4,
    foot = (raised ? path : 0) + 0.3,
    // Pages with flat ground need the full climb, and a ramp would be too steep.
    steps = raised ? 9 : 18,
    edge = raised ? split : R;
  if (p.apron)
    p.apron([
      [center - 7, 13.9],
      [center + 7, 13.9],
      [center + 7, 18.75],
      [center - 7, 18.75],
    ]);
  p.box(center, floor - 0.8, landing / 2, R - L, 0.8, landing, trim);
  p.box(center, floor, landing / 2, R - L - 0.3, 0.05, landing - 0.1, 0xc6c8c3);
  const rise = (floor - foot) / steps,
    tread = (start - landing) / steps;
  for (let i = 0; i < steps; i++) {
    const z = start - tread * (i + 0.5),
      y = foot + rise * (i + 1);
    p.box((L + edge) / 2, y - 0.2, z, edge - L, 0.2, tread + 0.16, 0xc9cbc6);
    p.box((L + edge) / 2, y - rise, z - tread / 2 + 0.04, edge - L, rise, 0.08, 0x8d9190);
  }
  const run = start - landing,
    tilt = Math.atan2(floor - foot, run),
    slope = Math.hypot(run, floor - foot);
  // The ramp is steeper here than the real one, which folds back out of view.
  if (raised) p.box((split + R) / 2, (floor + foot) / 2 - 0.4, (start + landing) / 2, slope, 0.4, R - split - 0.2, 0xc4c7c2, tilt, Math.PI / 2);
  for (const x of [L, split, R]) guard(p, x, start, foot, x, landing, floor);
  for (const x of [L, R]) {
    guard(p, x, landing, floor, x, 0.9, floor);
    p.box(x, (floor + foot) / 2 - 1.1, (start + landing) / 2, slope, 0.9, 0.3, trim, tilt, Math.PI / 2);
    for (const z of [3, 9]) p.column(x, -5, z, 0.7, floor + 4.2, 0x787b72);
  }
}

function shore(f, p) {
  const { w, h } = f,
    pitch = w / 6,
    entry = w / 2 - 8.95;
  const level = floor;
  fascia(p, w, h);
  p.box(w / 2, 0.11, 0.31, w, 1.11, 0.71, 0x727a75);
  for (let i = 0; i <= 6; i++) {
    const x = 0.11 + ((w - 0.22) * i) / 6;
    p.box(x, 0.04, 0.64, 0.36, h - 2.17, 1.77, white);
    p.box(x, h - 2.54, 1.22, 1.15, 0.35, 1.35, trim);
    p.box(x, h - 2.6, 1.31, 0.68, 0.15, 0.85, 0xffebb6);
    p.box(x, h - 2.16, 2.32, 0.37, 0.76, 1.52, trim);
    if (near(f) && i < 6 && i !== 2) {
      for (let j = 1; j < 14; j++) p.box(x + (j * pitch) / 14, 1.27, 0.046, 0.047, h - 3.8, 0.098, 0x8a9697);
    }
  }
  p.box(entry, level - 0.53, 0.17, pitch - 0.37, h - level - 1.87, 0.59, seal);
  p.glass(entry, level + 0.23, 0.58, pitch - 0.89, h - level - 2.86, 1, 0.91);
  p.box(entry, level + 8.16, 0.67, pitch - 0.56, 0.34, 0.58, white);
  p.box(entry, level + 11, 0.67, pitch - 0.56, 0.21, 0.58, white);
  const door = entry + 1.74;
  for (const s of [-1, 1]) {
    const x = door + s * 1.74;
    p.box(door + s * 3.63, level, 0.68, 0.39, h - level - 2.44, 0.63, white);
    p.box(entry + s * 6.26, level, 0.65, 0.19, h - level - 2.49, 0.41, trim);
    p.box(x, level + 0.17, 0.71, 3.41, 7.91, 0.27, timber);
    p.box(x, level + 1.29, 0.91, 2.53, 6.06, 0.15, 0x743b24);
    p.box(door + s * 0.46, level + 2.85, 1.08, 0.13, 2.06, 0.24, trim);
  }
  if (f.fine) {
    p.sign(door, level + 8.34, 1.18, 12.13, 1.29, "RICHARD J. RESCH BOATHOUSE", white, 0x313431);
    p.sign(entry + 12.49, level + 8.41, 0.54, 2.47, 1.6, "409", null, 0x3a413e);
    p.sign(entry + 15.76, level + 8.71, 0.54, 4.21, 0.87, "Memorial Drive", null, 0x3a413e);
  }
  entrance(p, entry, !!f.rise);
}

// A continuous bank of upper windows around the three water elevations.
function studio(f, p, x, sill, width, height, count) {
  const pitch = width / count;
  p.box(x, sill - 0.18, 0.19, width + 0.11, 0.26, 0.61, white);
  for (let i = 0; i < count; i++) {
    const a = x - width / 2 + pitch * (i + 0.5);
    p.glass(a, sill, 0.24, pitch - 0.16, height, 1, 0.34);
    p.box(a - pitch / 2, sill, 0.37, 0.22, height, 0.83, white);
    if (near(f)) {
      p.box(a, sill + 0.68 * height, 0.38, pitch, 0.16, 0.33, trim);
      p.box(a, sill, 0.36, 0.12, height, 0.31, trim);
    }
  }
  p.box(x + width / 2, sill, 0.38, 0.22, height, 0.84, white);
}

// The white balcony railing: posts, a top rail and light panels.
function rail(f, p, x, level, z, width) {
  const count = Math.round(width / 5.9);
  p.box(x, level + 3.2, z, width, 0.2, 0.3, white);
  p.box(x, level + 0.3, z, width, 0.14, 0.2, white);
  p.box(x, level + 0.6, z, width, 2.3, 0.06, pane);
  for (let i = 0; i <= count; i++) p.box(x + width * (i / count - 0.5), level, z, 0.2, 3.3, 0.22, white);
}

function endRail(p, x, level, width) {
  p.box(x, level + 3.2, width / 2, 0.3, 0.2, width, white);
  p.box(x, level + 0.3, width / 2, 0.2, 0.14, width, white);
  p.box(x, level + 0.6, width / 2, 0.06, 2.3, width, pane);
}

function balcony(f, p, out) {
  const { w } = f;
  p.box(w / 2, floor - 1.5, out / 2, w + 0.2, 1.5, out + 0.5, white);
  p.box(w / 2, floor - 1.62, out / 2, w - 0.5, 0.12, out, trim);
  rail(f, p, w / 2, floor, out + 0.02, w);
}

function ribs(f, p, from, to) {
  if (!near(f)) return;
  for (let x = 1.1; x < f.w - 0.6; x += 1.05) p.box(x, from, 0.05, 0.05, to - from, 0.1, 0x87918f);
}

const bays = 5;
// The upstream side: five red boat doors on the deck, a balcony with a stair
// up from the path, a door and a few windows above.
function upstream(f, p) {
  const { w, h } = f,
    out = 8.7,
    pitch = w / bays;
  fascia(p, w, h);
  p.box(w / 2, deck, 0.2, w - 0.2, floor - deck - 1.4, 0.5, 0xb7ad99);
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * pitch,
      wide = pitch * 0.56;
    p.box(x, deck, 0.34, wide + 0.7, 10.3, 0.5, 0x6d5b50);
    p.box(x, deck + 0.05, 0.5, wide, 9.8, 0.4, red);
    p.glass(x, deck + 6.1, 0.73, wide * 0.42, 1.5, 1, 0.35);
    if (near(f)) for (let k = 1; k < 5; k++) p.box(x, deck + k * 1.96, 0.72, wide, 0.1, 0.06, 0x742a23);
  }
  for (let i = 0; i <= bays; i++) {
    const x = 0.4 + ((w - 0.8) * i) / bays;
    p.box(x, floor, 0.4, 0.55, h - floor - 2.2, 1.1, white);
    p.box(x, deck, 0.6, 0.7, floor - deck, 0.9, trim);
    p.box(x, floor - 2.5, out / 2, 0.5, 1, out, white);
    p.box(x, h - 2.58, 1.29, 0.54, 0.24, 0.87, 0xffe5b2);
  }
  ribs(f, p, floor, h - 2.4);
  const door = w * 0.49;
  p.box(door, floor, 0.4, 4.3, 8, 0.3, white);
  for (const s of [-1, 1]) p.glass(door + s * 0.98, floor + 0.3, 0.58, 1.7, 7.3, 1, 0.5);
  studio(f, p, w * 0.86, floor + 3, w * 0.2, 5, 4);
  balcony(f, p, out);
  endRail(p, w - 0.12, floor, out);
  stair(p, out, !!f.rise);
  launch(f, p);
}

// Down from the north end of the balcony to a landing at the river path.
function stair(p, out, raised) {
  const steps = raised ? 10 : 18,
    z = out / 2 + 1.6,
    reach = 11.5,
    foot = (raised ? path : 0) + 0.2,
    rise = (floor - foot) / steps;
  for (let i = 0; i < steps; i++)
    p.box(0.2 - (reach * (i + 0.5)) / steps, floor - rise * (i + 1) - 0.18, z, reach / steps + 0.14, 0.2, 5, 0xc9cbc6);
  for (const s of [-1, 1]) {
    guard(p, 0.2, z + s * 2.6, floor, 0.2 - reach, z + s * 2.6, foot, false);
    p.box(0.2 - reach / 2, (floor + foot) / 2 - 1.1, z + s * 2.6, Math.hypot(reach, floor - foot), 0.9, 0.24, white, -Math.atan2(floor - foot, reach) * -1, 0);
  }
}

// The deck in front of the boat bays, its docks and davit. The City's 2026
// aerial places them, to about a foot.
export const docks = [
  // position along the wall, width, distance from the wall at each end
  [8.8, 14, 47, 101],
  [39.8, 11.5, 46, 98],
  [92, 11.5, 46, 101],
];
function launch(f, p) {
  const { w } = f,
    out = 46;
  p.box(w / 2 + 2, deck - 0.9, out / 2, w + 4, 0.9, out, 0x9b9d9c);
  p.box(w / 2 + 2, deck - 1, out, w + 4, 0.7, 0.3, 0x8a7a56);
  for (let i = 0; i < 6; i++) p.column(2 + (i * (w - 1)) / 5, -6, out - 1.5, 0.9, 4.2, 0x5b594f);
  for (const [x, wide, a, b] of docks) {
    p.box(x, -3.6, (a + b) / 2, wide, 0.9, b - a, 0x8b8273);
    for (const s of [-1, 1]) p.box(x + (s * wide) / 2, -3.7, (a + b) / 2, 0.24, 0.9, b - a, 0x5f594e);
    if (near(f)) for (let z = a + 1.6; z < b; z += 1.6) p.box(x, -2.72, z, wide - 0.2, 0.03, 0.08, 0x625b4f);
  }
  p.box(68, deck - 1.2, 52, 4, 0.4, 13, 0xa7a9a6);
  // Davit: a white post and an arm over the edge of the deck.
  p.box(7.5, deck, 14, 0.9, floor + 8.5 - deck, 0.9, white);
  p.box(7.5, floor + 7.9, 22, 0.7, 0.8, 26, white);
  p.box(7.5, floor + 4.5, 7, 0.3, 0.3, 16, trim, 0.42, Math.PI / 2);
  // Racing shells on a rack, and launches tied up and hauled out.
  for (const y of [1.6, 3.5, 5.4]) {
    for (const z of [12.4, 14.6]) p.box(w * 0.55, deck + y, z, 27, 0.75, 1.2, 0xdfe2e2);
  }
  for (const s of [-1, 0, 1])
    for (const z of [11.4, 15.6]) p.box(w * 0.55 + s * 9, deck, z, 0.25, 6.3, 0.25, 0x9da1a1);
  for (const [x, z, y] of [[24, 27, deck + 1], [70, 20, deck + 1], [3, 63, -4.3], [15.5, 66, -4.3], [3, 86, -4.3], [15.5, 88, -4.3]]) boat(p, x, z, y);
}

function boat(p, x, z, y) {
  p.box(x, y, z, 4.6, 1.7, 14, 0xe4e6e4);
  p.box(x, y + 0.4, z + 8.2, 3, 1.35, 3, 0xe4e6e4);
  p.box(x, y + 1.72, z - 0.6, 3.6, 0.06, 11.6, 0x7e8486);
  p.box(x, y + 1.7, z + 0.6, 1.7, 1.5, 1.4, 0xf0f1ef);
  p.box(x, y + 0.8, z - 7.6, 1.2, 2.4, 1.2, 0x23282b);
}

// The downstream side is plain but for a band of high windows near the river.
function downstream(f, p) {
  const { w, h } = f;
  fascia(p, w, h);
  p.box(w / 2, -0.6, 0.2, w, 1.2, 0.6, 0x5e625f);
  for (let i = 0; i <= 5; i++) {
    const x = 0.4 + ((w - 0.8) * i) / 5;
    p.box(x, 0.06, 0.4, 0.55, h - 2.2, 1, white);
  }
  ribs(f, p, 0.4, h - 2.4);
  for (const i of [0, 1, 2]) studio(f, p, ((i + 0.5) * w) / 5, floor + 4.4, w / 5 - 3.4, 4.2, 4);
  // A narrow float follows the wall.
  p.box(w / 2, -4, 5, w, 1, 3.4, 0xb9ac86);
}

function river(f, p) {
  const { w, h } = f;
  if (f.base > 10) {
    fascia(p, w, h);
    // The glazed end room and a single opening interrupt a much
    // quieter river elevation. Seen only from the aerial and older pictures.
    studio(f, p, w * 0.83, 3.37, w * 0.319, h - 6.03, 6);
    p.glass(w * 0.434, 3.12, 0.37, 6.1, h - 5.78, 1, 0.61);
    p.box(w * 0.434, 3.11, 0.51, 0.25, h - 5.7, 0.27, white);
    for (let i = 0; i <= 6; i++) {
      const a = 0.37 + (i * (w - 0.74)) / 6;
      p.box(a, h - 2.16, 2.32, 0.37, 0.76, 1.52, trim);
      p.box(a, h - 2.63, 1.4, 0.59, 0.21, 0.78, 0xffe5b2);
      if (near(f)) p.box(a, 3.13, 0.14, 0.21, h - 5.31, 0.41, white);
    }
    return;
  }
  p.box(w / 2, h - 3.21, 2.16, w + 0.21, 1.18, 4.78, white);
  for (let i = 0; i <= 6; i++) p.box(0.5 + (i * (w - 1)) / 6, 0, 0.4, 0.6, h - 3.2, 1, white);
  ribs(f, p, 0.4, h - 3.3);
  rail(f, p, w / 2, h - 2, 4.32, w);
  endRail(p, 0.12, h - 2, 4.32);
  endRail(p, w - 0.12, h - 2, 4.32);
}

export function resch(f, p) {
  if (f.w < 22 || f.h < 11) return true;
  if (!f.base) piles(p, f.w, Math.round(f.w / 14));
  if (f.front) shore(f, p);
  else if (Math.abs(f.bearing - 155) < 8) river(f, p);
  else if (f.bearing > 180) upstream(f, p);
  else downstream(f, p);
  return true;
}
