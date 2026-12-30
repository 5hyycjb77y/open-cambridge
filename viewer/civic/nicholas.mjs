// BB&N Nicholas Athletic Center on the field side of 80 Gerry's Landing.
// Keep the two folds in the clock face and the separate elevated survey
// faces behind them. The entry and glass return are below the same eave.
import { disk, stroke } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { upperEntry, upperReturn } from "./nicholas-terrace.mjs";
import { field } from "./nicholas-field.mjs";
import { athleticRoof } from "./nicholas-roof.mjs";

const sand = 0xd0bfa9,
  grout = 0xa08c7c,
  cream = 0xe2dccc,
  frame = 0xb5b9b4,
  iron = 0x4c5052,
  slate = 0x3a4245,
  rust = 0xad6751,
  granite = 0xa29c92;

export const nicholas = {
  name: "Nicholas Athletic Center · BB&N",
  kind: "concrete",
  tone: sand,
  roof: 0xd8d9d4,
  roofShade: 0.61,
  surveyBase: 8.9941,
  terrace: true,
  floors: 2,
  bearing: 168.5349,
  frontWidth: 247.128,
  groundSection: true,
  seams: true,
  minW: 4.5,
  minH: 5.5,
  draw,
};

function clock(f, p) {
  const x = f.w / 2 + 0.22,
    y = f.h - 3.76;
  disk(p, x, y, 0.57, 1.18, cream, 32);
  if (f.dist < 285) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        c = Math.cos(a),
        s = Math.sin(a);
      const radius = i % 3 ? 1.81 : 2.08;
      stroke(p, x + 1.37 * c, y + 1.37 * s, x + radius * c, y + radius * s, 0.604, 0.155, cream);
    }
  }
  stroke(p, x, y, x - 0.67, y + 0.84, 0.651, 0.213, slate);
  stroke(p, x + 0.06, y - 0.37, x - 0.18, y + 1.64, 0.683, 0.139, slate);
  disk(p, x, y, 0.727, 0.173, iron, 10);
}

function tower(f, p) {
  const { w, h, bearing, base } = f;
  const face = bearing > 165 && bearing < 171,
    road = bearing < 84;
  const right = face && w < 6.6;
  const upper = h - 14.15;
  p.box(w / 2, h - 0.36, 0.062, w + 0.31, 0.49, 0.74, iron);
  if (face || road || f.dist < 302)
    for (let y = 12.26 - base; y < h - 0.6; y += 4.14)
      if (y > 0 && (!face || y < upper)) p.box(w / 2, y, 0.073, w + 0.05, 0.182, 0.19, grout);
  if (right || (road && w < 6)) {
    p.box(w / 2, upper, 0.21, w + 0.05, 13.58, 0.42, rust);
    p.box(w / 2, upper - 0.39, 0.22, w + 0.18, 0.46, 0.63, cream);
    const width = right ? 1.07 : 1.68;
    const mid = right ? w - width / 2 : width / 2;
    p.box(mid, 11.88, 0.226, width, upper - 11.87, 0.39, rust);
    for (let i = 0; i < 23; i++) {
      const y = h - 0.95 - i * 2.134;
      const narrow = y < upper;
      p.box(narrow ? mid : w / 2, y, 0.46, narrow ? width : w, 0.263, 0.104, sand);
    }
    if (right) clock(f, p);
  }
  if (face) {
    const x = right ? 1.91 : w - 1.89;
    p.box(x, 5.93, 0.27, 3.12, 4.13, 0.41, granite);
    if (f.dist < 192) for (let i = 0; i < 9; i++) p.box(x, 6.11 + i * 0.43, 0.52, 2.97, 0.117, 0.15, frame);
  }
}

function endLobby(f, p) {
  f.recess = arcade(f, 10.18, [
    [-Infinity, 11.64, null],
    [11.64, Infinity, 0],
  ]);
  p.box(f.w / 2, 10, 0.14, f.w, 0.97, 0.56, granite);
  glazing(f, p, 8.94, 11.29, 17.51, 9.61, { z: 0.235, kind: 5, cols: 3, rows: 3, tint: cream, bar: 0.25 });
  p.box(f.w / 2, 21.24, 0.12, f.w, 1.91, 0.54, grout);
  p.box(f.w / 2, 23.12, 0.15, f.w + 0.38, 0.56, 0.86, frame);
  const floor = (f.rise?.(14.8, 0) ?? 0) + 0.38;
  p.box(14.94, floor, 0.143, 6.5, 10.05 - floor, 0.26, granite);
  if (f.dist < 269)
    for (let j = 0; j < 12; j++)
      p.box(14.94, floor + 0.33 + (j * (9.58 - floor)) / 12, 0.31, 6.41, 0.109, 0.131, frame);
}

// Only carry panel joints, eaves and the high dark strip across the
// screened gym walls. There is no surveyed window count on those sides.
function side(f, p) {
  const { w, h, bearing } = f;
  const west = w > 142 && bearing > 251 && bearing < 268;
  const cap = west ? w - 8.4 : w;
  if (west) {
    f.recess = arcade(f, 21.49, [
      [-Infinity, cap, 0],
      [cap, Infinity, null],
    ]);
    const floor = f.rise?.(w - 1.81, 0) ?? 0;
    p.column(w - 1.81, floor, 0, 1.17, 21.56 - floor, cream);
    p.box(w - 4.16, 21.47, 0.11, 8.68, 1.76, 0.41, grout);
    p.box(w - 4.16, 23.07, 0.12, 8.83, 0.67, 0.63, frame);
  } else p.box(w / 2, h - 0.51, 0.133, w + 0.49, 0.55, 0.77, frame);
  if (h > 43) {
    p.box(w / 2, h - 6.09, 0.178, w, 5.41, 0.34, slate);
    p.box(w / 2, h - 6.46, 0.267, w + 0.23, 0.46, 0.7, grout);
  }
  if (f.dist > 356) return;
  const top = h > 43 ? h - 6.57 : h - 0.9;
  for (let y = 4.09; y < top; y += 4.13) p.box(cap / 2, y, 0.052, cap, 0.122, 0.174, grout);
  const n = Math.max(1, Math.round(cap / 22));
  for (let i = 1; i < n; i++) {
    p.box((cap * i) / n, 0.12, 0.069, 0.16, top - 0.14, 0.18, grout);
    if (h > 43) p.box((w * i) / n, h - 6.12, 0.39, 0.31, 5.62, 0.24, iron);
  }
}

function draw(f, p) {
  const { w, h, base, bearing } = f;
  if (f.front) {
    field(f, p);
    athleticRoof(f, p);
  } else if (h + base > 61.77 && w < 15) tower(f, p);
  else if (!base && w > 18 && w < 18.5 && bearing < 80) endLobby(f, p);
  else if (!base && w > 24 && w < 25 && bearing > 165) upperEntry(f, p);
  else if (!base && w > 16 && w < 16.2 && bearing < 80) upperReturn(f, p);
  else if (!base && w >= 9) side(f, p);
}
