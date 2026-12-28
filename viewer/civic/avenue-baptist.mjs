// Massachusetts Avenue Baptist Church, 146 Hampshire Street.
// The entrance, window above, nave and belfry use four distinct planes.
import { archTrim, arched, rail, roundHead, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { openings } from "./open-arches.mjs";
import { foyer } from "./avenue-entry.mjs";
import {
  tower,
  towerDeck,
  belt,
  red,
  darkRed,
  lightRed,
  brown,
  granite,
  limestone,
  shadow,
  bronze,
  gray,
} from "./avenue-tower.mjs";

export const baptist = {
  name: "Massachusetts Avenue Baptist Church",
  tone: red,
  kind: "brick",
  roof: 0x514e49,
  frontWidth: 24.96,
  bearing: 47.3514,
  displayShape: towerDeck,
  shapeNote: "The illustration separates the parapet from the lower tower roof. The City model shows one flat top.",
  floors: 2,
  minW: 2.16,
  minH: 4.83,
  groundSection: true,
  draw,
};

function sideLight(f, p, x, y, w, h, round = false, deep = false) {
  const r = w / 2,
    rise = round ? r * 1.21 : 0.51,
    spring = y + h - rise;
  arched(p, x, spring, 0.134, r + 0.21, rise + 0.21, y - 0.11, brown);
  if (deep) {
    archTrim(p, x, spring, 0.234, r + 0.19, rise + 0.19, 0.68, darkRed);
    archTrim(p, x, spring, 0.29, r + 0.88, rise + 0.88, 0.16, lightRed);
    for (const d of [-1, 1]) p.box(x + d * (r + 0.53), y, 0.13, 0.59, spring - y, 0.36, darkRed);
  }
  arched(p, x, spring, 0.246, r - 0.13, rise - 0.11, y, 0x524e45);
  archTrim(p, x, spring, 0.321, r - 0.07, rise - 0.07, 0.24, bronze);
  glazing(f, p, x, y + 0.13, w - 0.32, spring - y - 0.21, {
    kind: 4,
    tint: bronze,
    z: 0.363,
    rows: deep ? 3 : 2,
    bar: 0.17,
  });
  p.box(x, y - 0.39, 0.26, w + 0.56, 0.42, 0.81, granite);
  if (f.fine && deep) {
    for (let j = 0; j < 3; j++) {
      const a = y + 0.29 + (j * (spring - y - 0.4)) / 3;
      p.box(x, a, 0.48, w - 0.34, 0.16, 0.12, bronze);
      for (const v of [-0.34, 0.34]) p.box(x + v, a, 0.54, 0.079, (spring - y - 0.4) / 3, 0.11, gray);
    }
  }
}
// White band and stepped brick gable. Heights are first-return profiles
// relative to the local ground sample, in the long nave's front frame.
function parapet(p, x, y, a, b) {
  // One continuous vertical screen. The slopes above the original
  // roof are too steep for adjoining horizontal brick boxes.
  const front = 0.14,
    back = -1.19;
  const run = [
    [x, y],
    [a, b],
    [a, b - 4.24],
    [x, y - 4.24],
  ];
  p.form(run, front, red);
  p.form(run, back, darkRed);
  for (const [s, h] of [
    [x, y],
    [a, b],
  ]) {
    p.form(
      [
        [s, h, back],
        [s, h, front],
        [s, h - 4.24, front],
        [s, h - 4.24, back],
      ],
      0,
      darkRed,
      "side",
    );
  }
  p.form(
    [
      [x, y, back],
      [a, b, back],
      [a, b, front],
      [x, y, front],
    ],
    0,
    granite,
    "plan",
  );
  rail(p, x, y, a, b, -0.41, 0.31, 1.76, granite);
}
function lightWall(f, p) {
  const x = 13.17,
    y = 10.38,
    b = 2.71,
    r = 7.29;
  openings(f, p, [x], b, y, r, 7.36, 0.89, red, brown);
  arched(p, x, y, -0.91, r + 0.14, 7.52, b - 0.09, bronze);
  arched(p, x, y, -0.77, r - 0.21, 7.06, b + 0.05, 0x585e61);
  const left = x - r + 0.46,
    right = x + r - 0.46;
  // The brown and blue lancets share one very broad round head. Clip
  // the top of each upright to the arc, including the middle leadwork.
  const top = (t) => y + 7.03 * Math.sqrt(Math.max(0, 1 - ((t - x) / (r - 0.21)) ** 2));
  for (const a of [left, x - 2.92, x + 2.92, right]) {
    p.box(a, b, -0.57, 0.36, top(a) - b, 0.37, bronze);
  }
  p.box(x, b, -0.66, 5.58, top(x - 2.84) - b, 0.15, 0x76523b);
  if (f.dist < (f.mobile ? 183 : 337)) {
    for (let j = 1; j < 14; j++) {
      const t = left + ((right - left) * j) / 14;
      stroke(p, t, b, t, top(t), -0.52, 0.061, 0x927855);
    }
    for (let j = 0; j < 11; j++) {
      const h = b + 0.34 + j * 1.37;
      const span = Math.min(r - 0.57, (r - 0.21) * Math.sqrt(1 - (Math.max(0, h - y) / 7.03) ** 2));
      p.box(x, h, -0.49, span * 2, 0.081, 0.1, j % 3 === 0 ? bronze : 0x877355);
    }
    for (let j = -3; j <= 3; j++) {
      const t = x + j * 0.78;
      for (const h of [6.36, 7.91, 9.46]) {
        p.form(
          [
            [t - 0.36, h],
            [t, h + 0.69],
            [t + 0.36, h],
            [t, h - 0.69],
          ],
          -0.362,
          (j + 3) % 2 ? 0x834d36 : 0x643936,
        );
        if (f.fine)
          for (const d of [-1, 1]) {
            stroke(p, t - 0.36, h, t, h + d * 0.69, -0.34, 0.051, shadow);
            stroke(p, t + 0.36, h, t, h + d * 0.69, -0.34, 0.051, shadow);
          }
      }
    }
  }
  for (const d of [-1, 1]) {
    p.box(x + d * (r + 0.77), b, 0.093, 1.53, y - b, 0.43, granite);
    p.box(x + d * (r - 0.16), b, -0.29, 0.28, y - b, 0.62, bronze);
    if (f.fine)
      for (let j = 1; j < 7; j++) p.box(x + d * (r + 0.77), b + j * 1.12, 0.323, 1.55, 0.032, 0.063, gray);
  }
  archTrim(p, x, y, 0.127, r, 7.36, 1.63, shadow);
  roundHead(p, x, y, 0.336, r, 7.36, 1.55, granite, 0x9a9386, 19);
  archTrim(p, x, y, -0.07, r - 0.34, 7.05, 0.36, bronze);
  p.box(1.13, 0, 0.23, 2.19, 23.21, 0.93, lightRed);
  p.box(1.09, 23.08, 0.12, 2.41, 0.46, 1.26, granite);
  parapet(p, 0, 21.21, 14.16, 28.05);
  parapet(p, 14.16, 28.05, 23.46, 22.54);
}
function shoulder(f, p) {
  const { w } = f;
  p.box(1.21, 0, 0.23, 2.48, 40.12, 0.86, red);
  p.box(1.15, 40.03, 0.19, 2.72, 0.42, 1.32, limestone);
  p.box(3.91, 31.89, -0.41, 7.72, 8.14, 1.44, red);
  belt(p, w / 2, w, 14.57, 0.66);
  parapet(p, 0.16, 40.19, 7.56, 40.19);
  parapet(p, 7.56, 40.19, w, 45.48);
  sideLight(f, p, 9.53, 4.39, 3.91, 6.83);
  sideLight(f, p, 9.53, 15.84, 3.91, 6.41);
  sideLight(f, p, 9.53, 27.59, 3.87, 7.47, true);
}
function hall(f, p) {
  const { w, h, bearing } = f,
    front = bearing < 140,
    far = w > 60;
  belt(p, w / 2, w, 14.57, 0.68);
  const n = front ? 5 : far ? 5 : w > 30 ? 3 : 1;
  const step = front ? 9.14 : (w - 4.56) / n;
  for (let j = 0; j < n; j++) {
    const x = (front ? 7.91 : 2.28 + step / 2) + step * j;
    if (!front || j !== 0) sideLight(f, p, x, 4.19, 4.07, 6.84);
    sideLight(f, p, x, 15.62, 4.31, 15.47, true, true);
  }
  if (front) {
    const x = 5.87;
    arched(p, x, 9.36, 0.17, 3.45, 1.28, 0, brown);
    archTrim(p, x, 9.36, 0.28, 3.48, 1.31, 0.51, darkRed);
    p.box(x, 0, 0.23, 6.12, 9.31, 0.19, 0x6e3028);
    p.box(x, 0.41, 0.36, 0.12, 8.86, 0.16, bronze);
    p.box(13.68, 35.26, -7.1, 2.64, 6.82, 2.68, darkRed);
    p.box(13.68, 41.89, -7.1, 2.91, 0.36, 2.97, granite);
    p.box(w - 1.21, 0, 0.23, 2.54, 40.14, 0.86, red);
    p.box(w - 1.21, 40.03, 0.16, 2.76, 0.43, 1.18, limestone);
    p.box(w * 0.59, 0, 0.37, 0.19, 34.36, 0.24, bronze);
  }
  const a = front ? w - 2.42 : w;
  p.box(a / 2, h - 0.3, 0.39, a, 0.53, 1.14, brown);
  p.box(a / 2, h + 0.22, 0.68, a, 0.63, 1.87, 0x59534a);
  if (f.fine) for (let x = 1; x < a; x += 1.86) p.box(x, h - 0.79, 0.51, 0.32, 0.62, 0.92, gray);
}
function draw(f, p) {
  const { w, h, base } = f;
  if (f.front) {
    foyer(f, p);
    // Fill the wedge between the offset masonry and City sidewalk 2268.
    p.apron(
      [
        [-15.69, 1.11],
        [-14.71, -0.1],
        [-2.03, -5.11],
        [0.04, 0.05],
        [24.96, 0.05],
        [38.89, -5.78],
        [41.51, 1.92],
      ],
      0xb7afa0,
    );
  } else if (base + h > 56.1) tower(f, p);
  else if (base > 21 && w > 21) lightWall(f, p);
  else if (w > 13 && w < 14 && f.bearing < 40) shoulder(f, p);
  else if (w > 15.5) hall(f, p);
  else if (h > 20) {
    belt(p, w / 2, w, 14.57, 0.63);
    if (w > 4.8 && w < 6.1) {
      for (const y of [0.54, 6.99]) {
        arched(p, w / 2, y + 4.42, 0.12, 1.46, 0.55, y, darkRed);
        arched(p, w / 2, y + 4.47, 0.23, 1.14, 0.34, y + 0.24, red);
      }
    }
  }
}
