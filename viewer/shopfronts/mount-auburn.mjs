// The glazed block, reception house, and two garages have different
// street setbacks and rooflines. Keep all four on their own mesh runs.
import { arc, disk, rail, stroke } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import {
  band,
  garage,
  light,
  entrance,
  cornice,
  letters,
  facing,
  white,
  cream,
  brass,
  bronze,
  ink,
  iron,
  slate,
  sand,
} from "./joinery.mjs";

const settings = { minW: 2.2, minH: 5 };
const pearl = 0xf3eee0,
  black = 0x282928,
  oak = 0x663f30,
  brick = 0x925441;
export const mountAuburn = {
  8035: { ...settings, kind: "brick", tone: 0x925942, floors: 2, bearing: 169, use: "office", paint: office },
  7944: {
    ...settings,
    kind: "stucco",
    tone: 0xe2ded1,
    floors: 1,
    bearing: 171,
    use: "office",
    seams: true,
    paint: reception,
  },
  7966: { ...settings, kind: "brick", tone: brick, floors: 1, bearing: 170, use: "industrial", paint: service },
  7928: { ...settings, kind: "brick", tone: 0x8b4c38, floors: 1, bearing: 169, use: "industrial", paint: hayg },
};

function curtain(f, p, y, h, n) {
  const { w } = f;
  light(f, p, w / 2, y, w - 0.34, h, { frame: black, cols: n, kind: 1, bar: 0.165, z: 0.311 });
  const mullion = y + h - (h > 9 ? 2.37 : 1.51);
  p.box(w / 2, mullion, 0.372, w, 0.153, 0.27, black);
  if (f.fine)
    for (let i = 0; i < n; i++) {
      const step = (w - 0.34) / n;
      if (i % 3 === 1) p.box(0.17 + step * (i + 0.5), y + 2.17, 0.377, step, 0.14, 0.204, iron);
      p.box(0.17 + step * i, y, 0.362, 0.152, h, 0.33, ink);
    }
}

function office(f, p) {
  const { w, h, base, front } = f;
  if (base > 23) {
    f.kind = "metal";
    f.tone = slate;
    return true;
  }
  if (facing(f, 169)) {
    const n = front ? 8 : w > 20 ? 5 : 2;
    if (!base && h < 13) {
      f.kind = "metal";
      f.tone = iron;
      entrance(f, p, w / 2, 6.28, 9.65, ink);
      for (const x of [1.36, w - 1.36])
        light(f, p, x, 1.18, 2.24, 8.39, { kind: 1, frame: black, rows: 2, split: 0.732 });
      p.box(w / 2, h - 0.81, 0.47, w + 0.47, 0.753, 1.09, 0xacada3);
      return true;
    }
    cornice(f, p, slate, 0.47);
    const start = base ? 0.89 : 12.22;
    // The City upper wall sits several feet behind the ground canopy.
    curtain(f, p, start, h - start - 0.9, n);
    if (!base) {
      curtain(f, p, 1.04, 8.39, n);
      band(f, p, 9.53, 2.61, 0.35, iron);
      band(f, p, 11.93, 0.195, 0.57, black);
      band(f, p, 9.49, 0.197, 0.59, black);
      for (let i = 0; i <= n; i++) p.box((w * i) / n, 9.56, 0.31, 0.154, 2.56, 0.448, ink);
    } else band(f, p, 0, 0.76, 0.44, iron);
    return true;
  }
  if (!facing(f, 79)) return;
  cornice(f, p, iron, 0.43);
  for (const [x, a] of [
    [14.43, 1.72],
    [22.16, 3.49],
    [32.76, 3.16],
    [40.1, 1.37],
  ]) {
    for (const y of [4.25, 15.54])
      light(f, p, x, y, a, 4.36, { kind: 1, frame: ink, sill: bronze, rows: 2, split: x < 23 ? 0.36 : 0.57 });
  }
  p.box(20.01, 9.31, 0.249, 1.32, h - 9.16, 0.68, ink);
  p.box(22.07, 8.68, 0.31, 28.54, 1.36, 0.786, ink);
  p.box(8.36, 1.52, 0.244, 1.19, 8.28, 0.73, ink);
  p.box(36.12, 9.51, 0.35, 1.23, 1.46, 0.61, ink);
  if (f.fine) {
    for (const x of [20.31, 29.08]) p.box(x, 20.14, 0.39, 0.57, 0.61, 0.544, slate);
    p.box(26.68, 19.58, 0.239, 0.84, 0.82, 0.52, slate);
  }
  letters(f, p, 7.35, 16.83, 0.083, 2.76, 1.31, "575", white);
  letters(f, p, 7.35, 15.64, 0.082, 8.43, 1.18, "Mount Auburn St.", white);
  return true;
}

const fir = 0x29463e,
  pine = 0x1d302c,
  sage = 0x466258;
const houseGlass = { kind: 0, frame: fir, rows: 2, cols: 2, sill: pearl, bar: 0.122, z: 0.352 };
function frieze(f, p, ornate = false) {
  const { w, h } = f;
  band(f, p, h - 2.98, 2.94, 0.49, fir);
  for (const [down, thick, d, tone] of [
    [0.23, 0.23, 1.21, sage],
    [0.46, 0.22, 1.016, pine],
    [1.06, 0.151, 0.77, sage],
    [2.32, 0.21, 0.731, pine],
    [2.86, 0.21, 0.764, sage],
    [3.03, 0.182, 0.89, pine],
  ])
    band(f, p, h - down, thick, d, tone);
  if (!f.fine) return;
  const n = Math.max(1, Math.round(w / 3.45));
  for (let j = 0; j < n; j++) {
    const dx = w / n,
      x = dx * (j + 0.5);
    p.box(x, h - 1.02, 0.599, 0.21, 0.63, 0.902, pine);
    p.box(x, h - 1.23, 0.503, 0.28, 0.383, 0.623, sage);
    if (!ornate) continue;
    p.box(x, h - 2.25, 0.439, dx - 0.29, 1.13, 0.069, pine);
    p.box(x, h - 2.13, 0.481, dx - 0.52, 0.89, 0.061, fir);
    for (const sign of [-1, 1]) {
      const q = arc(x + sign * 0.439, h - 1.71, 0.42, 0.272, 6, 0, Math.PI);
      for (let k = 1; k < q.length; k++) stroke(p, ...q[k - 1], ...q[k], 0.536, 0.064, sage);
    }
  }
}

// Only draw the chimney at the documented east end of the ridge, on
// the supported roof. Its cap is illustrative. See the source notes.
function receptionStack(f, p) {
  if (
    !f.fine ||
    !f.roof?.some((t) =>
      t.some(([X, Y, h]) => {
        const x = (X - f.X) * f.u + (Y - f.Y) * f.v,
          d = (Y - f.Y) * f.u - (X - f.X) * f.v;
        return Math.abs(x - 21.26) < 0.06 && Math.abs(d - 19.13) < 0.06 && Math.abs(h - 24.35) < 0.05;
      }),
    )
  )
    return;
  const x = 21.13,
    z = -18.57;
  p.box(x, 22.34, z, 2.34, 7.048, 2.71, brick);
  for (let i = 0; i < 15; i++) p.box(x, 24.43 + 0.31 * i, z, 2.364, 0.045, 2.734, 0xb78568);
  p.box(x, 28.93, z, 2.59, 0.24, 2.99, oak);
  p.box(x, 29.17, z, 2.84, 0.491, 3.26, brick);
  p.box(x, 29.661, z, 2.93, 0.171, 3.36, 0x977f71);
  p.box(x, 29.832, z, 1.52, 0.028, 2.22, black);
}

function pediment(f, p, x, height) {
  const { w, h } = f;
  p.form(
    [
      [0, h - 0.246],
      [w, h - 0.246],
      [x, h + height],
    ],
    0.145,
    fir,
  );
  for (const u of [0, w]) {
    rail(p, u, h - 0.08, x, h + height, 0.28, 0.42, 1.03, sage);
    rail(p, u, h - 0.57, x, h + height - 0.51, 0.218, 0.196, 0.72, pine);
    rail(p, u + (u ? -0.95 : 0.95), h + 0.17, x, h + height - 1.05, 0.211, 0.12, 0.22, sage);
  }
  const center = h + height * 0.362;
  disk(p, x, center, 0.223, 1.56, pine);
  disk(p, x, center, 0.246, 1.34, sage);
  disk(p, x, center, 0.273, 1.18, f.front ? cream : ink);
  if (!f.front || !f.fine) return;
  for (let j = 0; j < 12; j++) {
    const angle = (j * Math.PI) / 6;
    p.box(
      x + Math.cos(angle) * 0.971,
      center - 0.085 + Math.sin(angle) * 0.971,
      0.311,
      0.052,
      0.17,
      0.052,
      fir,
      angle - Math.PI / 2,
    );
  }
  // A clock face in the cartouche, independent of simulation time.
  stroke(p, x, center, x - 0.42, center + 0.37, 0.325, 0.102, pine);
  stroke(p, x, center, x + 0.236, center + 0.79, 0.325, 0.067, pine);
  for (const s of [-1, 1]) {
    const motif = arc(x + s * 2.79, center - 0.74, 1.11, 0.63, 10);
    for (let j = 1; j < motif.length; j++) stroke(p, ...motif[j - 1], ...motif[j], 0.29, 0.118, sage);
  }
}

// Display stones sit on the narrow plinth in front of the showroom.
// The shapes are deliberately plain, with no inscriptions.
function samples(f, p, right) {
  const end = right ? 0.74 : 0.43;
  const colors = [0x746960, 0x927969, 0x98968f, 0x454442];
  for (let i = 0; i < 4; i++) {
    const x = end + ((i + 0.54) * (f.w - 1.48)) / 4,
      h = [2.91, 3.33, 2.64, 3.03][i];
    p.box(x, 1.568, 1.38, 2.52, 0.27, 1.128, 0x81796f);
    p.box(x, 1.838, 1.38, 2.15, h - 0.42, 0.635, colors[right ? i : 3 - i]);
    if (f.fine) {
      const a = 1.83 + h - 0.42;
      p.form(arc(x, a, 1.08, 0.413), 1.702, colors[right ? i : 3 - i]);
      p.form(arc(x, a, 1.08, 0.413), 1.058, colors[right ? i : 3 - i]);
      const top = arc(x, a, 1.08, 0.413, 8);
      for (let j = 1; j < top.length; j++)
        rail(p, ...top[j - 1], ...top[j], 1.38, 0.059, 0.66, colors[right ? i : 3 - i]);
    }
  }
}

function reception(f, p) {
  const { w, h, front } = f;
  const east = facing(f, 81),
    west = facing(f, 261),
    rear = facing(f, 351);
  if (h < 16) {
    f.kind = "brick";
    f.tone = 0x815142;
    cornice(f, p, fir, 0.53);
    return true;
  }
  if (rear) {
    f.kind = "wood";
    f.tone = white;
    frieze(f, p);
    if (w > 18) {
      const x = 10.78;
      pediment(f, p, x, 7.35);
      const sill = ground(f, x);
      p.box(x, sill - 0.58, 0.197, 5.27, 9.17, 0.391, fir);
      p.box(x, sill - 0.72, 0.62, 5.58, 0.74, 1.49, sand);
      for (const s of [-1, 1])
        for (const y of [0.38, 4.38]) {
          p.box(x + s * 1.23, sill + y, 0.395, 2.14, 3.54, 0.163, sage);
          p.box(x + s * 1.23, sill + y + 0.15, 0.477, 1.72, 3.23, 0.083, fir);
        }
    }
    return true;
  }
  if (east || west) {
    frieze(f, p);
    if (w < 29) return true;
    if (west) {
      light(f, p, 6.92, 5.09, 3.42, 7.58, houseGlass);
      light(f, p, 18.77, 4.61, 4.5, 8.41, { frame: fir, sill: cream, kind: 1 });
    } else {
      // The two openings in the east return are boarded in the later view.
      for (const x of [11.68, 24.45]) {
        p.box(x, 4.89, 0.148, 3.92, 8.49, 0.23, fir);
        p.box(x, 5.08, 0.275, 3.54, 8.07, 0.184, 0x263532);
        if (f.fine) for (let j = -2; j <= 2; j++) p.box(x + j * 0.626, 5.09, 0.37, 0.045, 8.06, 0.046, pine);
      }
    }
    return true;
  }
  frieze(f, p, true);
  const right = w < 13.9;
  const depth = front ? 1.27 : 2.44;
  // A dark backing, returned soffit and six posts suggest the shallow
  // piazza without cutting a recess into the City shell.
  p.box(w / 2, 0, 0.103, w - 0.019, 14.03, 0.221, 0xadae9f);
  p.box(w / 2, 13.71, depth * 0.5, w, 0.336, depth + 0.68, fir);
  p.box(w / 2, 13.98, depth, w, 0.213, 0.46, pine);
  p.box(w / 2, 0, depth * 0.5, w, 1.43, depth + 0.531, 0x998e7c);
  p.box(w / 2, 1.38, depth * 0.5, w, 0.19, depth + 0.684, sand);
  for (const x of front ? [0.71, w - 0.71] : right ? [w * 0.51, w - 0.65] : [0.65, w * 0.49]) {
    p.box(x, 1.42, depth, 0.81, 12.38, 0.834, white);
    for (const y of [1.45, 13.18]) p.box(x, y, depth, 1.073, 0.51, 1.061, pearl);
    p.box(x, 13.61, depth, 1.32, 0.27, 1.16, sand);
  }
  if (front) {
    receptionStack(f, p);
    pediment(f, p, 10.482, 7.35);
    for (const x of [3.68, 17.66]) light(f, p, x, 5.07, 3.58, 7.69, houseGlass);
    // Three broad risers with a darker pair of wood and glass leaves.
    const x = w / 2;
    for (let j = 0; j < 3; j++) p.box(x, -0.28, 1.639, 5.63, 0.78 + j * 0.53, 3.87 - j * 1.41, 0xa49c8d);
    p.box(x, 1.57, 0.273, 5.04, 10.98, 0.261, pine);
    p.box(x, 1.56, 0.373, 4.56, 9.14, 0.34, fir);
    for (const a of [x - 1.067, x + 1.067]) {
      light(f, p, a, 4.98, 1.72, 5.15, { frame: fir, kind: 1, z: 0.643 });
      p.box(a, 1.92, 0.527, 1.71, 2.71, 0.13, sage);
      p.box(a, 2.07, 0.592, 1.45, 2.42, 0.056, fir);
    }
    light(f, p, x, 10.89, 4.41, 1.44, { cols: 2, kind: 1, frame: fir, z: 0.517 });
    for (const u of [x - 0.231, x + 0.231]) p.box(u, 4.479, 0.651, 0.13, 0.57, 0.263, brass);
  } else samples(f, p, right);
  if (!front) for (const x of [w * 0.246, w * 0.758]) light(f, p, x, 5.07, 3.53, 7.69, houseGlass);
  return true;
}

const lead = 0x686a64;
function service(f, p) {
  const { front, w, h } = f;
  if (!front) {
    if (facing(f, 260) || facing(f, 80)) {
      band(f, p, h - 1.69, 1.67, 0.27, cream);
      band(f, p, h - 0.23, 0.21, 0.43, white);
      return true;
    }
    return;
  }
  // Two different doors. The right opening is deep in shade in July 2017.
  garage(f, p, 8.21, 10.58, 9.92, "glass", 0xafa994);
  garage(f, p, 22.67, 10.39, 9.97, "shadow");
  p.box(15.73, 0, 0.175, 3.78, 10.39, 0.398, pearl);
  p.box(15.73, 6.41, 0.444, 3.16, 3.13, 0.234, 0xe4dcca);
  if (f.fine) {
    for (const [j, text] of ["STATE", "INSPECTION", "ONLY"].entries())
      letters(f, p, 15.73, 8.21 - j * 0.78, 0.587, 2.941, 0.817, text, 0x9f3726);
  }
  entrance(f, p, 39.64, 3.31, 8.02, lead);
  light(f, p, 45.78, 2.13, 7.89, 5.79, { cols: 2, frame: iron, sill: cream, kind: 1 });
  p.box(43.68, 8.31, 0.209, 12.56, 2.37, 0.43, pearl);
  for (const a of [37.25, 50.27]) p.box(a, 0.27, 0.25, 0.37, 10.49, 0.63, cream);
  band(f, p, 10.73, 0.26, 0.82, sand);
  band(f, p, 12.41, 2.34, 0.44, 0xc7ae83);
  p.box(w / 2, h - 0.69, 0.79, w + 2.98, 0.69, 2.64, pearl);
  p.box(w / 2, h - 0.814, 0.77, w + 2.88, 0.147, 2.59, 0xc9b073);
  return true;
}

// A short mansard fascia wrapping the garage only. The freestanding
// canopy in the later aerial is a separate structure.
function apronRoof(f, p) {
  const { w, h } = f;
  const bottom = 11.56,
    top = h - 0.74;
  const n = Math.max(1, Math.round(w / 0.97));
  p.form(
    [
      [0, top, 0.145],
      [0, bottom, 1.51],
      [w, bottom, 1.51],
      [w, top, 0.145],
    ],
    0,
    0x67615e,
    "plan",
  );
  p.box(w / 2, bottom - 0.28, 0.781, w, 0.273, 1.59, 0x484541);
  p.box(w / 2, top, 0.221, w, 0.735, 0.53, cream);
  if (f.fine) {
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      p.box(w / 2, top + t * (bottom - top), 0.145 + 1.365 * t, w, 0.089, 0.145, 0x494642);
    }
    for (let i = 1; i < n; i++) {
      const x = (w * i) / n;
      const t = i % 2 ? 0 : 0.604;
      p.form(
        [
          [x, top + (bottom - top) * t, 0.173 + 1.365 * t],
          [x, top + (bottom - top) * (t + 0.36), 0.173 + 1.365 * (t + 0.36)],
          [x + 0.052, top + (bottom - top) * (t + 0.36), 0.173 + 1.365 * (t + 0.36)],
          [x + 0.052, top + (bottom - top) * t, 0.173 + 1.365 * t],
        ],
        0,
        0x544c48,
        "plan",
      );
    }
  }
  for (const x of [0, w])
    p.form(
      [
        [x, bottom, 0.069],
        [x, bottom, 1.51],
        [x, top, 0.144],
      ],
      0,
      lead,
      "side",
    );
}

function hayg(f, p) {
  const { front, w, h } = f;
  const side = facing(f, 79),
    entranceBay = facing(f, 169) && w > 19 && !front;
  if (!front && !side && !facing(f, 169)) {
    if (facing(f, 350) && h < 16) return;
    band(f, p, h - 0.51, 0.5, 0.47, sand);
    return true;
  }
  if (w < 4) {
    band(f, p, h - 0.51, 0.5, 0.47, sand);
    return true;
  }
  apronRoof(f, p);
  if (entranceBay) {
    entrance(f, p, 4.68, 3.48, 9.29, iron);
    light(f, p, 13.39, 2.86, 11.04, 6.76, { kind: 2, frame: iron, sill: white, cols: 2, rows: 2, split: 0.787 });
    p.box(11.71, 9.68, 0.279, 18.66, 1.32, 0.571, pearl);
    p.box(11.53, 12.18, 1.31, 15.24, 3.68, 0.323, pearl);
    p.box(11.56, 12.04, 1.27, 15.48, 0.166, 0.541, brick);
    letters(f, p, 11.53, 14.01, 1.496, 13.51, 1.68, "HAYG AUTO", 0xa34030);
    letters(f, p, 11.53, 12.51, 1.496, 13.29, 1.46, "SALES & SERVICE", ink);
  } else if (side) {
    // The two service doors seen from the crossing are on different runs.
    f.kind = "wood";
    f.tone = 0x817976;
    if (w > 17) {
      garage(f, p, 12.11, 10.43, 9.17, "panel");
      p.box(12.12, 9.37, 0.311, 11.71, 1.54, 0.54, pearl);
      letters(f, p, 12.12, 9.53, 0.604, 11.17, 1.09, "STATE INSPECTION", 0x943526);
    } else garage(f, p, 8.08, 9.28, 10.18, "panel", 0xbfb5a9);
  } else if (front) {
    garage(f, p, 6.89, 9.62, 10.17, "panel");
    garage(f, p, 17.19, 9.28, 10.17, "panel");
  } else {
    garage(f, p, 6.92, 10.07, 10.39, "panel");
    p.box(6.92, 10.56, 0.36, 11.28, 0.741, 0.536, brick);
    letters(f, p, 6.92, 10.54, 0.656, 9.16, 0.74, "INSPECTION", pearl);
  }
  return true;
}
