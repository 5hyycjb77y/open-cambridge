// One mesh, two school wings, and a metal-clad link on Elm Street.
// The street doors sit below the corner of the gym, not in that link.
import { arc, archTrim, stroke, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { schoolCourt } from "./elm-court.mjs";

const bone = 0xe7dbc1,
  white = 0xf2ebda,
  iron = 0x283331,
  teal = 0x285745,
  green = 0x32826c,
  burgundy = 0x722f25,
  shadow = 0x78372d,
  red = 0xaa543e,
  rust = 0x904230,
  block = 0x6f4540,
  concrete = 0xada594,
  sand = 0xc6bcaa,
  wall = 0xae624d;
export const cambridgeport = {
  name: "Cambridgeport School",
  kind: "brick",
  tone: red,
  roof: 0x928c80,
  use: "academic",
  bearing: 113.4694,
  frontWidth: 62.03,
  floors: 4,
  minH: 6,
  paintedYard: true,
  draw,
};

const lintel = 13.64,
  depth = 12.94,
  span = 18.28;
function gym(f, p) {
  const { w, h } = f;
  f.tone = wall;
  f.recess = arcade(f, lintel, [
    [-Infinity, span, depth],
    [span, Infinity, 0],
  ]);
  // Back and sides, shallow fascia, pale ceiling and the green support.
  p.box(0, 0, -9.14, 0.33, lintel, 7.98, block);
  p.box(span, 0, -depth / 2, 0.36, lintel, depth + 0.12, block);
  p.box(span / 2, lintel - 0.31, -depth / 2, span + 0.17, 0.34, depth + 0.09, sand);
  p.box(span / 2, lintel - 0.28, 0, span + 0.26, 0.42, 0.36, iron);
  p.column(1.54, 0.32, -0.86, 1.09, lintel - 0.55, green);
  for (const x of [4.13, 13.16]) {
    p.box(x, lintel - 0.51, -6.11, 1.3, 0.22, 1.32, iron);
    p.box(x, lintel - 0.55, -6.11, 0.83, 0.19, 0.82, white);
  }
  // Stainless letters cast a slight shadow on the brick.
  p.sign(13.34, lintel + 0.79, 0.118, 24.16, 2.24, "CAMBRIDGEPORT SCHOOL", null, block);
  p.sign(13.27, lintel + 0.91, 0.17, 24.16, 2.24, "CAMBRIDGEPORT SCHOOL", null, white);
  const door = 7.16;
  p.box(door, 0.88, -depth + 0.07, 9.54, 8.64, 0.36, iron);
  glazing(f, p, door, 1.1, 8.71, 7.94, { cols: 2, kind: 3, tint: teal, bar: 0.39, z: -depth + 0.35 });
  for (const x of [door - 0.54, door + 0.54]) p.box(x, 4.37, -depth + 0.72, 0.12, 1.52, 0.14, sand);
  p.box(door, 1.01, -depth + 0.54, 9.28, 0.23, 1.31, concrete);
  const awning = pivot(p, door, -depth, Math.PI / 2);
  awning.box(-2.02, 9.74, 0, 4.61, 0.34, 10.47, burgundy, 0.28);
  awning.box(-4.16, 9.01, 0, 0.16, 0.53, 10.57, burgundy);
  if (f.fine) for (let i = -5; i <= 5; i++) awning.box(-2.02, 10.03, i * 0.97, 4.57, 0.105, 0.1, rust, 0.28);
  p.box(span / 2, 0.06, -5.24, span, 1.02, 15.38, block);
  p.box(span / 2, 0.27, 2.4, span, 0.86, 0.62, concrete);
  for (let i = 0; i < 2; i++) p.box(8.98, 0.27, 3.1 + i * 0.8, 9.81, 0.56 - i * 0.26, 0.86, concrete);
  for (const z of [-0.52, -3.8]) {
    for (const a of [11.47, 14.42, 17.44]) p.box(a, 1.05, z, 0.14, 3.13, 0.15, teal);
    for (const y of [2.67, 4.05]) p.box(14.51, y, z, 6.27, 0.17, 0.17, teal);
  }
  p.apron(
    [
      [-1, 1.19],
      [span, 1.19],
      [span, 3.64],
      [-1, 3.91],
    ],
    0xa39387,
  );
  p.box(w / 2, h - 0.34, 0, w, 0.37, 0.56, concrete);
  p.box(w / 2, h - 1.22, 0, w, 0.44, 0.37, rust);
  p.box(w / 2, 16.98, 0.09, 0.061, h - 18.43, 0.25, rust);
  service(f, p, span, w, 32.37);
}

function service(f, p, a, b, egress) {
  const w = b - a,
    x = (a + b) / 2;
  p.box(x, -0.67, 0.098, w, 9.36, 0.31, block);
  p.box(x, -0.26, 0.18, w, 1.28, 0.49, concrete);
  if (f.dist < 192) {
    for (let j = 1; j < 7; j++) stroke(p, a, j * 1.11, b, j * 1.11, 0.294, 0.041, 0x9c7662);
    for (let i = 0; i < w / 1.82; i++) stroke(p, a + i * 1.82, 1, a + i * 1.82, 8.6, 0.291, 0.05, 0x9c7662);
  }
  p.box(x, 8.37, 0.17, w, 0.51, 0.66, red);
  glazing(f, p, x, 8.98, w - 0.61, 4.45, {
    z: 0.33,
    cols: Math.max(2, Math.round(w / 3.13)),
    bar: 0.21,
    tint: teal,
  });
  if (egress) {
    p.box(egress, 0.16, 0.41, 4.11, 8.87, 0.41, teal);
    glazing(f, p, egress, 3.61, 3.11, 4.25, { kind: 3, z: 0.732, tint: teal });
    p.box(egress + 1.26, 3.29, 0.89, 0.19, 1.11, 0.26, bone);
  }
}
function bridge(f, p) {
  const w = f.w;
  p.box(w / 2, 10.19, 0.21, w, 18.96, 0.63, sand);
  for (const y of [11.83, 13.6, 24.24, 28.92]) p.box(w / 2, y, 0.53, w, 0.25, 0.24, concrete);
  for (let i = 0; i < 20; i++)
    stroke(p, ((i + 0.5) * w) / 20, 14.04, ((i + 0.5) * w) / 20, 24.09, 0.59, 0.061, bone);
  glazing(f, p, w / 2, 24.85, w - 0.67, 3.5, { tint: teal, cols: 10, z: 0.69 });
  p.box(w / 2, 0.13, 0.17, w, 9.88, 0.49, block);
  p.box(w / 2, 9.86, 3.81, w, 0.39, 7.71, 0xaa8142);
  p.form(
    [
      [0, 10.16],
      [w, 10.16],
      [w, 11.18],
      [0, 11.18],
    ],
    7.77,
    0xb39461,
  );
  p.apron(
    [
      [0, 0],
      [w, 0],
      [w, 8.14],
      [0, 8.51],
    ],
    block,
  );
  glazing(f, p, w * 0.4, 4.43, w * 0.58, 4.66, { tint: teal, cols: 6, z: 0.67 });
}

// The 1903 wing has a rusticated lower floor, shallow segmental heads,
// taller white frames and a heavy projecting cornice with paired brackets.
function classroom(f, p, x, y, w, h, i) {
  p.box(x, y - 0.22, 0.147, w + 0.94, h + 0.87, 0.36, shadow);
  glazing(f, p, x, y, w, h, { z: 0.459, tint: bone, bar: 0.243, rows: 2 });
  p.box(x, y - 0.52, 0.276, w + 1.12, 0.47, 0.88, bone);
  p.form(arc(x, y + h + 0.18, w / 2 + 0.39, 0.52, 8), 0.416, shadow);
  if (f.dist > 300) return;
  const top = y + h + 0.14;
  if (!i) {
    p.form(
      [
        [x - w / 2 - 0.38, top],
        [x - w / 2 - 1.57, top + 1.92],
        [x + w / 2 + 1.57, top + 1.92],
        [x + w / 2 + 0.38, top],
      ],
      0.46,
      red,
    );
    if (f.fine)
      for (let j = -2; j <= 2; j++) stroke(p, x + j * 0.82, top, x + j * 1.41, top + 1.94, 0.49, 0.061, shadow);
  } else archTrim(p, x, top, 0.459, w / 2 + 0.24, 0.43, 0.31, rust);
}
function older(f, p) {
  const { w, h, bearing: a } = f,
    mid = w / 2;
  const arch = a > 200 && a < 205 && w > 34,
    link = w > 27 && w < 28;
  p.box(mid, 0.12, 0.12, w, 8.41, 0.31, rust);
  for (const [y, z, d, t] of [
    [8.13, 0.14, 0.51, red],
    [9.28, 0.21, 0.73, red],
    [22.36, 0.14, 0.52, rust],
    [23.1, 0.26, 0.96, rust],
    [23.64, 0.13, 0.61, shadow],
  ])
    p.box(mid, y, z, w, 0.51, d, t);
  p.box(mid, h - 2.09, 0.18, w + 0.53, 0.44, 0.91, sand);
  p.box(mid, h - 0.87, 0.56, w + 1.42, 0.83, 2.12, bone);
  p.box(mid, h - 0.09, 0.81, w + 1.9, 0.34, 2.65, white);
  if (f.dist < 230) {
    const n = Math.ceil(w / 2.41);
    for (let i = 0; i < n; i++) p.box(((i + 0.5) * w) / n, h - 1.72, 0.44, 0.61, 0.86, 1.35, bone);
    for (let k = 0; k < 10; k++) stroke(p, 0, 10.44 + k * 1.23, w, 10.44 + k * 1.23, 0.13, 0.095, shadow);
  }
  if (w < 12) return;
  const n = link ? 5 : w > 90 ? 13 : w > 38 ? 5 : w > 22 ? 4 : 2;
  for (let j = 0; j < n; j++) {
    const x = link ? ((j + 0.5) * w) / n : 3.78 + ((j + 0.5) * (w - 7.56)) / n;
    for (let i = 0; i < 3; i++) {
      if (arch && !i && j > 0 && j < 3) continue;
      classroom(f, p, x, 11.2 + i * 14.43, link ? 3.71 : 4.03, 8.59, i);
    }
    if (!arch && !link) glazing(f, p, x, 1.31, 3.25, 4.73, { z: 0.515, tint: grayTrim, kind: 4 });
  }
  if (link) p.box(mid, 35.66, 0.21, 9.31, 2.91, 0.57, bone);
  if (arch) {
    const spring = 9.72;
    p.form([[mid + 4.62, 1], ...arc(mid, spring, 4.62, 4.62), [mid - 4.62, 1]], 0.49, iron);
    archTrim(p, mid, spring, 0.64, 4.72, 4.72, 1.45, rust);
    archTrim(p, mid, spring, 0.69, 6.21, 6.21, 0.29, shadow);
    glazing(f, p, mid, 1.65, 6.88, 7.64, { z: 0.76, cols: 2, tint: teal, kind: 3 });
    for (let j = 0; j < 3; j++) p.box(mid, 0.07, j + 1.18, 9.17, 1.64 - j * 0.52, 1.14, concrete);
  }
}
const grayTrim = 0x968270;
function draw(f, p) {
  const { w, h, base, bearing: a } = f;
  if (f.front) gym(f, p);
  else if (!base && h > 53) older(f, p);
  else if (!base && a > 111 && a < 116) {
    if (w > 30) bridge(f, p);
    else if (w > 20) {
      service(f, p, 0, w, w - 3.23);
      p.form(
        [
          [0, 13.75],
          [w, 13.75],
          [w, f.right],
          [0, f.left],
        ],
        0.18,
        sand,
      );
      const top = (x) => f.left + ((f.right - f.left) * x) / w;
      for (let j = 0; j < 11; j++) stroke(p, j * 1.9, 13.78, j * 1.9, top(j * 1.9), 0.28, 0.098, concrete);
      rail(p, 0, f.left, w, f.right, 0.22, 0.29, 0.71, concrete);
      glazing(f, p, 12.45, 16.45, 2.19, 2.81, { rows: 5, tint: bone, z: 0.43 });
    }
  } else if (!base && Math.abs(w - 5.369) < 0.04 && a > 201 && a < 206) {
    f.recess = arcade(f, lintel, [[-Infinity, Infinity, null]]);
  } else if (!base && a < 25 && w > 70) schoolCourt(f, p);
  else if (!base && a > 290 && h > 20) {
    p.box(w / 2, 0.27, 0.165, w, 11.32, 0.47, block);
    if (w < 34) p.box(w / 2, 11.54, 0.121, w, h - 11.54, 0.43, sand);
    glazing(f, p, w / 2, 6.12, w - 3.4, 4.8, { cols: Math.floor(w / 4), z: 0.489, tint: teal });
    glazing(f, p, w - 5.82, 0.61, 6.64, 8.26, { cols: 2, z: 0.671, tint: teal, kind: 3 });
  } else if (base > 25 && w > 80) {
    for (let i = 1; i < 39; i++) {
      const u = (w * i) / 39;
      pivot(p, u, 0, -Math.PI / 2).box(10.57, -5.62, 0, 24.02, 0.16, 0.12, grayTrim, -Math.atan2(11.38, 21.14));
    }
  }
  return true;
}
