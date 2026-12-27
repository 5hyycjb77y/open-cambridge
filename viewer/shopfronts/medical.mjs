// 725 Concord. See the land survey on p.11 and rear entrance on pp.12–14
// of BZA-012851-2017. The southwest photograph is a view of two walls.
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, iron, letters, light, white } from "./joinery.mjs";

export const medical = {
  12285: { kind: "brick", tone: 0xb36451, bearing: 190, floors: 6, minH: 5, minW: 2.2, paint: concord },
};

const brick = 0x934e41,
  aluminum = 0xbbbfba,
  charcoal = 0x343e42,
  wine = 0x7b333b;
const trim = { frame: aluminum, kind: 1, bar: 0.12 };
const clearance = 9.08;

// The survey gives a 17.4 ft flush end and three successive steps of
// 6.9, 8.4 and 15 ft. The City mesh is the outline of the floors above.
const steps = [
  [-Infinity, 17.4, 0],
  [17.4, 93.3, 6.9],
  [93.3, 107.6, 15.3, 44.13],
  [107.6, 125.9, 30.3],
];
function portico(f, p) {
  f.recess = arcade(f, clearance, steps);
  for (let j = 1; j < steps.length; j++) {
    const [l, r, d, top = clearance] = steps[j],
      before = steps[j - 1][2],
      x = (l + r) / 2;
    p.box(x, top - 0.13, -d / 2, r - l + 0.02, 0.17, d + 0.06, white);
    p.box(l, -0.42, -(d + before) / 2, 0.34, clearance + 0.42, d - before, brick);
    if (f.fine) for (let u = l + 6; u < r; u += 14) p.box(u, top - 0.19, -3.23, 0.88, 0.08, 0.57, white);
  }
  for (const x of [32.3, 62.42, 92.55, 107.72, 123.19]) {
    const a = x > 93 ? 15.19 : 1.59;
    p.box(x, -0.63, -a, 2.75, clearance + 0.64, 3.29, brick);
  }
  p.apron(
    [
      [17.28, 1.43],
      [126.04, 1.43],
      [126.04, -30.42],
      [107.49, -30.42],
      [107.49, -15.39],
      [93.18, -15.39],
      [93.18, -6.95],
      [17.28, -6.95],
    ],
    0xd7d4ca,
  );
  light(f, p, 9.67, 3.07, 12.93, 5.78, { ...trim, cols: 3, rows: 2, split: 0.59, kind: 4 });
  // The two continuous bands run behind the brick piers. Clip their
  // frames just inside each change in depth.
  for (const [l, r, d, n] of [
    [17.65, 93.04, 6.9, 16],
    [93.52, 107.42, 15.3, 3],
  ]) {
    const x = (l + r) / 2;
    p.box(x, -0.09, 0.07 - d, r - l, 2.84, 0.15, aluminum);
    light(f, p, x, 2.77, r - l - 0.12, 5.82, { ...trim, cols: n, rows: 2, split: 0.61, z: 0.19 - d, kind: 4 });
  }
  p.box(51.1, 10.57, 0.254, 12.09, 2.33, 0.52, wine);
  letters(f, p, 51.1, 11.59, 0.536, 11.78, 1.27, "MOUNT AUBURN ENTRANCE", white);
  letters(f, p, 51.1, 10.59, 0.535, 6.38, 0.88, "725 CONCORD", white);
}

// Most of the long second-storey lights are gridded, with one raised
// sill over the brick end. The two upper rows have twice as many bays.
function south(f, p) {
  portico(f, p);
  light(f, p, 9.68, 15.85, 13.51, 3.98, { ...trim, cols: 3 });
  light(f, p, 23.3, 13.97, 13.65, 5.86, { ...trim, cols: 3, rows: 2, split: 0.38 });
  for (const x of [47.42, 77.69]) light(f, p, x, 13.97, 27.64, 5.86, { ...trim, cols: 6, rows: 2, split: 0.38 });
  for (const y of [27.68, 39.82]) {
    for (let i = 0; i < 6; i++) light(f, p, 9.68 + 15.13 * i, y, 13.15, 3.87, { ...trim, cols: 3 });
  }
  // A tall recess interrupts the windows below a continuous parapet.
  // The second-floor plan shows both returns. The inset face is hidden.
  for (const x of [93.26, 107.64]) p.box(x, clearance - 0.13, -7.63, 0.29, 44.26 - clearance, 15.32, brick);
}

function west(f, p) {
  for (const y of [27.53, 39.69])
    for (let j = 0; j < 6; j++) light(f, p, f.w - 9.93 - 15.01 * j, y, 13.19, 3.96, { ...trim, cols: 3 });
  for (const x of [20.39, 50.36, 80.29]) {
    light(f, p, x, 15.73, 27.86, 3.88, { ...trim, cols: 6 });
    light(f, p, x, 3.11, 27.72, 5.89, { ...trim, cols: 6, rows: 2, split: 0.59, kind: 4 });
  }
  if (f.fine) {
    p.box(73.38, 10.12, 0.13, 1.81, 1.94, 0.27, aluminum);
    p.box(73.38, 10.31, 0.64, 1.36, 1.42, 1.11, iron);
    p.box(79.01, 10.58, 0.26, 1.01, 1.36, 0.72, white);
    p.box(79.01, 10.61, 0.63, 1.1, 0.36, 0.82, iron);
    p.box(78.92, 20.67, 0.09, 1.2, 1.09, 0.19, charcoal);
    for (let i = 0; i < 3; i++) p.box(78.92, 20.73 + 0.31 * i, 0.2, 1.17, 0.1, 0.22, aluminum);
  }
}

// The 2018 and 2026 orthophotos show the angled edge over the rear
// drop-off. The 2021 laser returns cluster around 15.84 ft above grade.
function rear(f, p) {
  const path = [
    [-11.62, 1.44],
    [0.09, 1.44],
    [0.09, -0.04],
    [f.w, -0.04],
    [f.w, 0.72],
    [18.64, 0.72],
    [15, 12.21],
    [-11.64, 3.76],
  ];
  for (const h of [13.61, 15.84])
    p.form(
      path.map(([x, z]) => [x, h, z]),
      0,
      h > 15 ? 0x636d70 : white,
      "plan",
    );
  for (let i = 0; i < path.length; i++) {
    const [a, b] = path[i],
      [c, d] = path[(i + 1) % path.length];
    const w = Math.hypot(c - a, d - b),
      angle = -Math.atan2(d - b, c - a);
    p.box((a + c) / 2, 13.57, (b + d) / 2, w + 0.04, 2.27, 0.21, aluminum, 0, angle);
    p.box((a + c) / 2, 15.79, (b + d) / 2, w + 0.05, 0.17, 0.36, charcoal, 0, angle);
  }
  const y = ground(f, 12.41, 8.63);
  p.column(12.41, y - 0.48, 8.63, 1.11, 14.19 - y, aluminum);
  p.apron(
    [
      [-11.2, 1.5],
      [18.35, 1.53],
      [15.08, 12.57],
      [-11.62, 3.94],
    ],
    0xd9d6cb,
  );
  entrance(f, p, f.w / 2, 7.39, 10.14, charcoal);
  for (const x of [1.21, f.w - 1.21]) light(f, p, x, 1.13, 1.83, 8.61, { frame: iron, kind: 4 });
  p.box(f.w / 2, 16.05, 0.4, f.w + 0.15, 7.61, 0.88, aluminum);
  light(f, p, f.w / 2, 23.82, f.w - 0.36, 5.07, { frame: aluminum, cols: 3, kind: 5 });
  if (f.fine) for (const x of [2.7, 8.8, 14]) p.box(x, 13.46, 3.7, 0.62, 0.17, 0.82, white);
}

// The hospital's view from across the lot shows a glass curtain wall
// wrapped around three steps. A pair of silver bands turns only the
// first corner. Keep the floor breaks aligned even across the setbacks.
const cool = 0xafbfcb,
  frame = 0x8d9ba4,
  mirror = 0x345367;
function curtain(f, p, silver = false) {
  const { w, h, base } = f;
  const n = Math.max(2, Math.round(w / 4.92));
  const top = Math.min(base + h - 0.16, 69.37) - base;
  const bottom = base ? 0.07 : silver ? 29.16 : 16.69;
  f.kind = "glass";
  f.tone = mirror;
  // Use the same seed on both sides of a shoulder. Breaks in the
  // reflected skyline should come from changes in the wall direction.
  function sheet(y, to) {
    if (to - y < 0.4) return;
    p.glass(w / 2, y, 0.131, w - 0.08, to - y, 5, 0.31);
    for (let i = 0; i <= n; i++) p.box((i * w) / n, y - 0.04, 0.21, 0.17, to - y + 0.08, 0.17, frame);
    for (const m of [y, to]) p.box(w / 2, m - 0.09, 0.22, w, 0.18, 0.17, frame);
    const y0 = y + base,
      y1 = to + base;
    for (const t of [20.05, 28.94, 32.75, 41.27, 45.47, 53.37, 57.38, 65.43])
      if (t > y0 + 0.35 && t < y1 - 0.35) {
        const bar = t === 32.75 || t === 45.47 || t === 57.38 ? 0.16 : 0.24;
        p.box(w / 2, t - base - bar / 2, 0.22, w, bar, 0.195, frame);
      }
  }
  function metal(y, to) {
    if (to <= y) return;
    band(f, p, y, to - y, 0.165, cool);
    if (f.fine) for (let i = 1; i < n; i++) p.box((i * w) / n, y, 0.17, 0.045, to - y, 0.049, frame);
  }
  sheet(bottom, top);
  if (!base) {
    metal(-0.42, 3.67);
    sheet(3.74, 10.06);
    metal(10.15, 16.61);
    if (silver) {
      sheet(16.68, 20.41);
      metal(20.49, 29.1);
    }
  }
  metal(top + 0.05, h - 0.12);
}

function concord(f, p) {
  const { base, w, h } = f;
  band(f, p, h - 0.14, 0.14, 0.182, iron);
  if (f.front) south(f, p);
  else if (!base && facing(f, 280) && w > 96) west(f, p);
  else if (!base && facing(f, 10) && w > 12 && w < 13) rear(f, p);
  else if (!base && facing(f, 99) && Math.abs(w - 31.23) < 0.1)
    f.recess = arcade(f, clearance, [
      [-Infinity, 30.3, null],
      [30.3, Infinity, 0],
    ]);
  else if (!base && facing(f, 10) && h > 86) {
    // The lit opening above the brick service tower.
    light(f, p, 10.87, 74.44, 5.88, 7.07, { ...trim, cols: 1, kind: 5 });
    p.box(10.87, 74.09, 0.22, 6.2, 0.32, 0.56, iron);
  } else if (!base && facing(f, 10) && h < 54) {
    for (const y of [16.03, 28.06, 40.12]) light(f, p, w / 2, y, 11.33, 3.86, { ...trim, cols: 2 });
  } else if (!base && (facing(f, 10) || facing(f, 280)) && h > 61 && h < 76) {
    const wrap = w > 33 || (facing(f, 280) && w < 30.5);
    curtain(f, p, wrap);
  } else if (base > 50 && base < 66 && (facing(f, 190) || facing(f, 280)) && w > 52) curtain(f, p);
  else if (base > 31 && base < 33 && facing(f, 10)) curtain(f, p);
  // The far service block, narrow returns and roof plant remain opaque.
  return true;
}
