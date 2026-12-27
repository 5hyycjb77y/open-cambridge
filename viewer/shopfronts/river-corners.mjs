// The low shops at William and Kinnaird sit in front of taller housing.
// Use the photographed corner and grade for each. Leave the other City
// rows on these parcels alone.
import { arc, archTrim, rail } from "../district-stonework.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import {
  band,
  light,
  row,
  entrance,
  cornice,
  letters,
  facing,
  cream,
  iron,
  ink,
  brass,
  bronze,
  white,
  slate,
  sand,
} from "./joinery.mjs";
import { oriel } from "./oriels.mjs";

const spans = { minW: 2.2, minH: 5 };
const ivory = 0xf1efe4,
  garnet = 0x572f28,
  lead = 0x565754;
const sash = { frame: ivory, rows: 2, sill: ivory, kind: 0 };

export const riverCorners = {
  4645: { ...spans, kind: "wood", tone: 0x999d91, bearing: 337, floors: 2, paint: william, blind: [129, 218] },
  16594: { ...spans, kind: "wood", tone: 0x948880, bearing: 335, floors: 3, paint: pair, blind: [39] },
  4632: { ...spans, minW: 1.54, kind: "wood", tone: 0xd8d5ca, bearing: 156, floors: 2, paint: kinnaird },
  15825: { ...spans, kind: "brick", tone: 0x7f584c, bearing: 338, floors: 3, paint: kelly },
};

function fanlight(f, p, x, w) {
  const y = 6.98,
    a = w / 2,
    h = 3.03;
  light(f, p, x, 1.74, w, y - 1.82, { kind: 2, seed: 0.598, frame: garnet, sill: cream, z: 0.331 });
  p.form(arc(x, y, a, h), 0.29, 0x3f4446);
  archTrim(p, x, y, 0.31, a, h, 0.284, garnet);
  p.box(x, y - 0.32, 0.337, w + 0.18, 0.33, 0.22, garnet);
  if (f.fine) {
    for (let i = 1; i < 8; i++) {
      const r = (i * Math.PI) / 8;
      rail(p, x, y, x + a * Math.cos(r), y + h * Math.sin(r), 0.377, 0.104, 0.176, ink);
    }
    archTrim(p, x, y, 0.394, a * 0.44, h * 0.46, 0.114, ink);
    p.box(x, y + h, 0.321, 0.47, 0.35, 0.38, garnet);
  }
}

// This door is set back on the taller run, well clear of the wedge
// occupied by the restaurant. Connect the sill to the local grade.
function stoop(f, p, x) {
  const sill = ground(f, x, 2.07) + 1.18;
  for (let i = 0; i < 3; i++)
    p.box(x, sill - 2.12, 1.67 - i * 0.45, 5.07, 1 + i * 0.56, 3.49 - i * 0.9, 0x7e5848);
  p.box(x, sill, 0.207, 4.47, 7.81, 0.444, bronze);
  p.box(x, sill + 0.13, 0.46, 2.9, 7.42, 0.161, 0x634137);
  p.form(arc(x, sill + 5.08, 0.75, 1.31, 24, 0, Math.PI * 2).slice(1), 0.561, 0x9ba69e);
  for (const s of [-1, 1]) {
    light(f, p, x + s * 1.817, sill + 1.11, 0.562, 5.61, { kind: 4, z: 0.546, frame: bronze });
    p.box(x + s * 2.39, sill - 0.13, 0.48, 0.361, 8.31, 0.572, ivory);
    rail(p, x, sill + 10.23, x + s * 3.18, sill + 8.16, 0.66, 0.39, 1.51, ivory);
  }
  p.form(
    [
      [x - 2.98, sill + 8.12],
      [x + 2.98, sill + 8.12],
      [x, sill + 10.1],
    ],
    1.02,
    lead,
  );
  p.box(x, sill + 7.87, 0.741, 6.63, 0.35, 1.53, cream);
  p.box(x + 1.02, sill + 3.27, 0.631, 0.173, 0.463, 0.21, brass);
}

function william(f, p) {
  const { front, w, h, base } = f;
  if (front || (facing(f, 215) && h < 12) || (facing(f, 45) && w < 4)) {
    f.tone = 0xa65039;
    cornice(f, p, ivory, 0.63);
    for (const y of [0.05, 1.52]) band(f, p, y, 0.27, 0.46, cream);
    for (const x of [0.21, w - 0.21]) p.box(x, 0, 0.16, 0.42, h - 0.55, 0.363, ivory);
    if (front) {
      for (const x of [5.53, 14.93, 22.36]) p.box(x, 0, 0.158, 0.52, h - 0.71, 0.445, ivory);
      fanlight(f, p, 10.26, 7.58);
      fanlight(f, p, 26.72, 6.86);
      entrance(f, p, 2.85, 3.72, 7.38, garnet);
      p.box(2.85, 7.78, 0.27, 4.43, 2.09, 0.43, 0x712c2b);
      letters(f, p, 2.85, 8.5, 0.519, 4.23, 0.96, "PAI KIN KAO");
    } else if (w > 14) {
      p.box(3.84, 7.71, 0.261, 6.31, 2.28, 0.41, 0x712c2b);
      letters(f, p, 3.84, 8.39, 0.49, 5.91, 1.08, "PAI KIN KAO");
    }
    return true;
  }
  if (facing(f, 129)) return true;
  if (!facing(f, 309)) return;
  cornice(f, p, ivory, 0.61);
  const opt = { ...sash, frame: white, sill: garnet };
  if (base) {
    if (h > 9) for (const x of w < 10 ? [5.47] : [5.39, 13.41]) light(f, p, x, 3.13, 2.83, 4.81, opt);
    else row(f, p, 0.94, 3.64, 2, 2.64, opt);
  } else if (w > 20) {
    for (const x of [4.91, 11.51, 17.98]) {
      light(f, p, x, 14.63, 2.44, 5.07, opt);
      if (x > 9) light(f, p, x, 4.56, 2.39, 4.98, opt);
    }
    stoop(f, p, 5.43);
  } else if (w > 4) {
    light(f, p, w / 2, 4.65, 2.53, 4.37, sash);
    light(f, p, w / 2, 12.25, 2.53, 4.36, sash);
  }
  return true;
}

function pair(f, p) {
  // Only two vertical openings are visible toward the back of the
  // clapboard return. Leave the corner and service meters clear.
  if (facing(f, 218) && f.w > 30) {
    cornice(f, p, ivory, 0.57);
    for (const y of [12.71, 22.25]) light(f, p, 22.84, y, 2.58, 4.84, sash);
    if (f.fine) {
      p.box(10.45, 3.24, 0.24, 3.42, 2.63, 0.55, iron);
      for (const x of [9.46, 10.45, 11.44]) {
        p.box(x, 0.08, 0.323, 0.163, 3.35, 0.146, lead);
        p.box(x, 4.18, 0.55, 0.64, 0.73, 0.36, slate);
      }
    }
    return true;
  }
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, ivory, 0.62);
  for (const x of [1.24, 9.4, 17.93, 26.33, 33.46, w - 1]) {
    for (const dx of [-0.29, 0.29]) {
      p.box(x + dx, 28.54, 0.42, 0.31, 0.72, 0.81, sand);
      p.box(x + dx, 28.27, 0.28, 0.226, 0.44, 0.59, cream);
    }
  }
  for (const x of [4.76, 14.38, 27.58, 36.79]) {
    light(f, p, x, 22.38, 2.72, 5.17, sash);
    if (x < 7 || x > 30) light(f, p, x, 13.52, 2.67, 4.98, sash);
  }
  // The two faces meet at the tip. No third pane or flat central bay.
  for (const x of [13.06, 26.59]) {
    oriel(f, p, x, {
      width: 7.26,
      face: 0,
      depth: 1.64,
      bottom: 10.75,
      top: 20.73,
      sills: [13.31],
      height: 4.97,
      glazing: 2.56,
      trim: ivory,
      frame: white,
      panel: 0xaca69c,
    });
    p.form(
      [
        [x - 3.81, 20.74, 0.03],
        [x, 20.74, 1.91],
        [x + 3.81, 20.74, 0.03],
        [x, 21.08, 0.023],
      ],
      0,
      lead,
      "plan",
    );
  }
  p.box(19.83, 10.54, 0.542, 6.24, 0.328, 1.23, white);
  // Separately framed stairs at both ends, with two short shops in the middle.
  p.box(20.46, 0, 0.082, 30.92, 7.92, 0.178, garnet);
  for (const x of [2.63, 37.92]) {
    entrance(f, p, x, 2.83, 7.39, bronze);
    p.box(x, 7.41, 0.261, 3.61, 0.263, 0.53, white);
  }
  for (const [a, b] of [
    [5.27, 9.83],
    [13.63, 18.41],
    [19.49, 25.52],
    [29.95, 35.26],
  ]) {
    const mid = (a + b) / 2;
    light(f, p, mid, 2.14, b - a, 5.13, {
      kind: 2,
      seed: a < 19 ? 0.31 : 0.82,
      frame: bronze,
      cols: b - a > 5 ? 3 : 2,
      sill: bronze,
      z: 0.334,
    });
    if (f.fine) for (let j = 0; j < 4; j++) p.box(mid, 0.32 + j * 0.39, 0.183, b - a, 0.086, 0.081, 0x422621);
  }
  entrance(f, p, 11.71, 3.11, 7.19, garnet);
  entrance(f, p, 27.81, 3.18, 6.91, ivory);
  p.box(20.47, 7.48, 0.21, 30.95, 0.44, 0.46, 0x472421);
  for (const x of [5.01, 10.03, 13.4, 18.87, 25.74, 29.67, 35.51]) p.box(x, 0, 0.224, 0.281, 7.52, 0.516, garnet);
  if (f.fine) {
    p.box(25.96, 8.11, 0.57, 2.88, 1.42, 1.23, iron);
    for (let i = 0; i < 11; i++) p.box(24.81 + i * 0.221, 8.21, 1.202, 0.071, 1.19, 0.064, slate);
  }
  return true;
}

function blocks(f, p, x, w, y, h) {
  // Use a single sheet with slender joints and pale edges to the blocks.
  const cols = Math.max(1, Math.round(w / 0.54)),
    rows = Math.round(h / 0.56);
  p.box(x, y, 0.196, w, h, 0.142, 0x829591);
  if (!f.fine) return;
  for (let i = 0; i <= cols; i++) p.box(x - w / 2 + (i * w) / cols, y, 0.293, 0.064, h, 0.128, 0xb4beb3);
  for (let i = 0; i <= rows; i++) {
    p.box(x, y + (h * i) / rows, 0.291, w, 0.072, 0.14, 0xaeb7a7);
    if (i < rows) p.box(x, y + (h * i) / rows + 0.066, 0.274, w, 0.055, 0.071, 0x5d7472);
  }
}

function kinnaird(f, p) {
  const { w, h, base, front } = f;
  if (base) {
    if (facing(f, 246) && w > 23) {
      // This gable belongs to the house over the one-storey shop.
      const apex = 11.77;
      for (const [x, y] of [
        [12.24, 3.43],
        [12.28, 11.67],
      ])
        light(f, p, x, y, 2.79, 4.66, sash);
      for (const x of [0, w]) {
        rail(p, x, 10.5, apex, 19.64, 0.2, 0.55, 0.68, ivory);
        rail(p, x, 9.94, apex, 19.08, 0.111, 0.23, 0.41, sand);
        p.box(x ? x - 0.32 : 0.32, 10.08, 0.121, 1.31, 0.376, 0.45, ivory);
      }
      return true;
    }
    if (facing(f, 156) && w > 10) {
      row(f, p, 3.39, 4.53, 2, 2.74, sash);
      cornice(f, p, ivory, 0.58);
      return true;
    }
    return;
  }
  if (h > 22) {
    if (facing(f, 156)) {
      const projecting = w < 10;
      const xs = projecting ? [w / 2] : [3.84, 10.63];
      for (const x of xs) {
        for (const y of [5.38, 18.84]) light(f, p, x, y, 2.69, 4.89, sash);
      }
      cornice(f, p, ivory, 0.67);
      return true;
    }
    return;
  }
  if (Math.abs(h - 16.37) > 0.12) return;
  f.kind = "stucco";
  f.tone = 0x686969;
  const edge = facing(f, 262),
    apex = facing(f, 201),
    joint = facing(f, 236) && w < 2;
  band(f, p, h - 1.88, 1.87, 0.26, 0x696455);
  band(f, p, h - 1.94, 0.258, 0.732, charcoal);
  band(f, p, h - 0.15, 0.156, 0.413, iron);
  band(f, p, 0, 0.46, 0.18, 0x8c8580);
  if (!(edge || front || apex || joint)) return true;
  if (apex) {
    p.form(arc(w / 2, h - 0.41, w / 2 - 0.19, 1.746), 0.323, 0x847e67);
    archTrim(p, w / 2, h - 0.41, 0.354, w / 2 - 0.19, 1.746, 0.146, lead);
    p.box(w / 2, 10.21, 0.246, w - 0.33, 2.24, 0.41, cream);
    letters(f, p, w / 2, 10.87, 0.474, w - 0.67, 1.15, "EN’YA", charcoal);
  }
  const x = edge ? 28.66 : front ? 5.54 : w / 2;
  if (front) {
    for (const a of [13.26, 18.21]) light(f, p, a, 5.33, 3.97, 3.62, { frame: ink, kind: 2, z: 0.313 });
    entrance(f, p, 24.18, 3.37, 8.11, charcoal);
    p.box(24.18, 8.77, 0.291, 1.67, 0.894, 0.59, bronze);
    letters(f, p, 24.18, 8.89, 0.61, 1.51, 0.62, "125");
    if (f.fine) {
      p.box(23.71, 9.88, 0.327, 1.46, 0.34, 0.517, 0xaf3021);
      p.box(23.71, 9.73, 0.491, 1.72, 0.17, 0.877, lead);
    }
  }
  if (!joint) {
    const a = apex ? 3.04 : edge ? 2.78 : 5.03;
    light(f, p, x, 5.26, a, 3.76, { frame: ink, kind: 4, sill: ink, z: 0.391 });
    if (edge) {
      blocks(f, p, w - 0.89, 1.69, 5.24, 3.81);
      blocks(f, p, 26.36, 1.36, 5.24, 3.81);
    }
    if (apex) for (const a of [0.486, w - 0.486]) blocks(f, p, a, 0.85, 5.24, 3.81);
    if (front) {
      blocks(f, p, 1.37, 2.66, 5.24, 3.81);
      blocks(f, p, 9.48, 2.13, 5.24, 3.81);
    }
  } else blocks(f, p, x, w - 0.04, 5.24, 3.81);
  const width = edge ? 6.76 : front ? 20.7 : w;
  for (const level of [4.86, 9.03]) {
    p.box(edge ? w - width / 2 : width / 2, level, 0.293, width + 0.04, 0.39, 0.63, ink);
  }
  return true;
}

const charcoal = 0x302d29;
const pool = 0x559994;
function kelly(f, p) {
  const { front, w, h } = f;
  if (f.base || h < 32.7) return;
  const side = facing(f, 45),
    corner = facing(f, 24);
  if (!front && !side && !corner) return;
  // The brick parapet is higher in the laser than in this older mesh.
  // Compress the band and upper sashes within the original high edge.
  band(f, p, h - 2.01, 2.01, 0.182, 0xa38a6f);
  band(f, p, h - 0.21, 0.196, 0.51, 0xbfaf92);
  if (f.fine) {
    const n = Math.ceil(w / 0.51);
    for (let i = 0; i < n; i++) {
      p.box(((i + 0.5) * w) / n, h - 1.91, 0.221, w / n - 0.091, 0.63, 0.164, i % 3 === 1 ? 0xb29875 : 0xae906e);
    }
  }
  const xs = front
    ? [2.11, 11.88, 18.42]
    : corner
      ? [2.69, 7.23]
      : [4.35, 10.13, 15.9, 20.52, 27.43, 32.89, 40.81, 47.14, 53.75, 59.33, 65.39, 71.68];
  for (const x of xs) {
    for (const y of [15.75, 25.41]) {
      light(f, p, x, y, 2.69, 5.17, { ...sash, frame: 0xbfb5a5, sill: lead, head: y < 20 ? sand : null });
    }
  }
  const length = side ? 10.36 : w,
    at = w - length / 2;
  p.box(at, 0, 0.069, length - 0.031, 11.91, 0.166, pool);
  p.box(at, 0, 0.144, length - 0.02, 0.676, 0.332, ivory);
  p.box(at, 11.71, 0.163, length, 0.263, 0.447, bronze);
  if (f.fine)
    for (let i = 1; i < 22; i++) p.box(at, 0.51 + 0.503 * i, 0.167, length - 0.07, 0.053, 0.047, 0x417871);
  for (const x of [w - length + 0.28, w - 0.28]) p.box(x, 0.28, 0.159, 0.553, 11.41, 0.164, 0x795144);
  if (side) {
    light(f, p, w - 4.24, 3.14, 5.23, 5.64, {
      frame: ivory,
      z: 0.393,
      kind: 1,
      rows: 4,
      cols: 4,
      bar: 0.144,
      sill: sand,
    });
    entrance(f, p, 50.63, 3.73, 8.11, bronze);
    light(f, p, 54.89, 3.01, 2.36, 4.38, { frame: bronze, sill: lead });
    for (const x of [4.35, 10.13, 16.06, 20.75, 29.26, 33.93, 40.87]) {
      light(f, p, x, 5.03, 2.64, 5.08, { ...sash, sill: lead, frame: sand });
    }
    for (const x of [6.63, 12.19, 17.81, 31.78]) light(f, p, x, 1.68, 2.34, 1.51, { frame: bronze, kind: 4 });
    // Red infill beside the dark side entrance. Follow the bond at
    // street level. Keep each patch clear of the neighbouring openings.
    for (const [x, width] of [
      [45.69, 4.51],
      [60.68, 8.57],
    ]) {
      p.box(x, 0.61, 0.031, width, 9.59, 0.097, 0x965847);
      if (f.fine)
        for (let k = 0; k < 31; k++) {
          const y = 0.65 + k * 0.307;
          p.box(x, y, 0.079, width, 0.031, 0.043, 0xb17d67);
          if (k % 3 === 0)
            p.box(x + (k % 2 ? 0.52 : -0.51), y + 0.064, 0.082, width * 0.42, 0.17, 0.024, 0x894e40);
        }
    }
    p.box(50.63, 8.11, 0.312, 4.41, 0.486, 0.693, 0x7b5948);
    for (const a of [48.57, 52.69]) p.box(a, 0.1, 0.138, 0.31, 8.18, 0.36, bronze);
    band(f, p, 11.92, 0.238, 0.321, 0x664339);
    return true;
  }
  if (corner) {
    light(f, p, 2.63, 3.05, 2.54, 5.82, { frame: ivory, kind: 2, cols: 2, rows: 3, z: 0.321 });
    entrance(f, p, 7.77, 3.17, 9.02, ivory, 0.33);
    p.box(7.72, 9.16, 0.342, 5.67, 2.37, 0.31, ivory);
    letters(f, p, 7.72, 9.69, 0.52, 4.77, 1.21, "198", ink);
  } else {
    light(f, p, 4.74, 4.68, 3.84, 4.18, { frame: ivory, kind: 1, z: 0.38, rows: 2, split: 0.8, sill: white });
    light(f, p, 14.06, 5.22, 5.29, 3.42, { frame: ivory, z: 0.38, rows: 2, split: 0.74, kind: 1, sill: cream });
    p.box(9.21, 0.72, 0.233, 0.94, 10.97, 0.27, 0x805044);
    p.box(14.06, 9.22, 0.213, 7.03, 2.11, 0.26, ivory);
    letters(f, p, 14.06, 9.69, 0.373, 6.74, 1.17, "198 RIVER", charcoal);
    p.box(2.76, 0.65, 0.215, 2.62, 1.54, 0.22, bronze);
  }
  return true;
}
