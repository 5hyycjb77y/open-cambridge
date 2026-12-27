// Canted bays on Cambridge Street. The storefronts below them don't
// necessarily follow the same planes as the sash windows upstairs.
import { disk } from "../district-stonework.mjs";
import {
  band,
  cornice,
  light,
  row,
  entrance,
  letters,
  sidingAbove,
  cream,
  white,
  ink,
  brass,
  bronze,
  iron,
  sand,
  slate,
  facing,
} from "./joinery.mjs";

const sash = { frame: white, rows: 2, kind: 0, sill: white };
const narrow = { minH: 5, minW: 2.2, kind: "wood", floors: 3 };
const cherry = 0x733034,
  alabaster = 0xe7e1d6,
  khaki = 0xb49664;
export const corners = {
  6465: { ...narrow, bearing: 9, tone: 0xd7d4cc, paint: planks, blind: [99] },
  6637: {
    ...narrow,
    bearing: 11,
    tone: 0xafa896,
    paint: gallery,
    blind: [100, 280],
    party: [[202, 34.78, 10.57, 16.26, 15.7]],
  },
  6673: { ...narrow, bearing: 9, tone: cherry, paint: twins, blind: [99, 279] },
  6687: { ...narrow, bearing: 9, tone: 0x713032, paint: twins, blind: [99, 279] },
  6833: { ...narrow, minW: 1.4, bearing: 189, tone: 0xcacbc5, paint: nursery },
  6862: { ...narrow, bearing: 189, tone: 0xd7be8a, paint: ochre, blind: [100, 280] },
  6884: { ...narrow, bearing: 189, tone: 0xe4e0d6, paint: steps },
};

function planks(f, p) {
  const { w, h } = f;
  if (!facing(f, 9)) {
    if (!facing(f, 279) || w < 60) return;
    sidingAbove(f, p, 3.88, 0xd7d4cc, 0x8d4e40);
    light(f, p, 1.96, 4.09, 2.86, 5.61, { frame: bronze, kind: 2, seed: 0.72 });
    for (const x of [12, 27, 43, 54]) light(f, p, x, 4.21, 2.69, 4.63, sash);
    row(f, p, 13.95, 4.6, 6, 2.68, sash);
    return true;
  }
  if (f.base) {
    if (f.base < 23) {
      light(f, p, w / 2, 0.93, w - 1.79, 4.96, sash);
      cornice(f, p, white, 0.39);
    }
    return true;
  }
  if (!f.front) {
    if (w > 12) {
      row(f, p, 4.4, 5.78, 2, 4.91, { frame: bronze, cols: 2, sill: sand });
      for (const y of [14.19, 23.94]) row(f, p, y, 4.97, 3, 2.89, sash);
      cornice(f, p, white, 0.74);
    } else {
      entrance(f, p, w / 2, 3.7, 8.2, iron);
      for (const y of [13.68, 22.05]) light(f, p, w / 2, y, 2.54, 4.21, sash);
    }
    return true;
  }
  sidingAbove(f, p, 3.86, 0xd7d4cc, 0x8d4e40, white);
  for (const x of [4.27, 12.43, 21.35]) light(f, p, x, 13.81, 2.78, 4.94, sash);
  entrance(f, p, 3.17, 3.71, 9.39, ink);
  entrance(f, p, 21.8, 4.4, 9.33, bronze);
  for (const [x, a] of [
    [9.02, 5.65],
    [15.97, 6.62],
    [26.73, 4.59],
  ])
    light(f, p, x, 4.09, a, 5.32, { frame: bronze, kind: 2, seed: 0.718, sill: sand, cols: a > 5 ? 2 : 1 });
  band(f, p, h - 0.46, 0.45, 0.42, white);
  // Rough-ended planks and a pair of recessed bolts.
  for (let i = 0; i < 4; i++) {
    p.box(
      21.74 + (i % 2) * 0.15,
      10.23 + i * 0.41,
      0.29,
      8.4 - (i % 3) * 0.31,
      0.402,
      0.42,
      i % 2 ? 0xc9ae88 : 0xd8c3a4,
    );
    if (f.fine) for (const x of [18.36, 25.25]) disk(p, x, 10.43 + i * 0.41, 0.515, 0.064, bronze, 7);
  }
  letters(f, p, 21.82, 10.42, 0.535, 6.62, 1.29, "ROCK & ROLL", bronze);
  return true;
}

function gallery(f, p) {
  const { w, bearing } = f;
  if (f.base || !facing(f, 11, 45)) return;
  sidingAbove(f, p, 11.86, 0xaca694, 0xa27c61, alabaster);
  cornice(f, p, alabaster, 0.84);
  if (f.front) {
    for (const y of [15.24, 25.08]) row(f, p, y, 4.85, [0.12, 0.41, 0.6, 0.88], 2.83, sash);
    // Glazed lobby set between a brick pier and a narrow ribbon of lights.
    entrance(f, p, 22.02, 4.81, 9.11, bronze);
    light(f, p, 10.18, 3.07, 15.44, 5.87, { kind: 4, frame: bronze, cols: 6, sill: sand });
    light(f, p, 27.73, 2.79, 4.96, 6.18, { kind: 1, frame: slate, cols: 3 });
    band(f, p, 9.34, 0.63, 0.089, 0xb18f76);
    if (f.fine) for (let x = 0.28; x < w - 0.2; x += 0.313) p.box(x, 9.34, 0.095, 0.027, 0.62, 0.033, 0x786759);
    return true;
  }
  for (const y of [15.24, 25.08]) light(f, p, w / 2, y, Math.min(w - 0.86, 2.77), 4.85, sash);
  if (bearing < 50 || bearing > 300)
    light(f, p, w / 2, 2.79, w - 0.32, 6.18, {
      kind: 1,
      frame: slate,
      cols: Math.max(1, Math.round(w / 1.34)),
      bar: 0.083,
    });
  return true;
}

// The two red houses have opposite bay positions and different entries.
function twins(f, p) {
  const { w, front } = f;
  if (f.base || !facing(f, 9, 52)) return;
  const left = f.row === 6673;
  const bay = !front && facing(f, 9);
  const x = front
    ? left
      ? 6.72
      : 6.02
    : bay
      ? left
        ? 3.76
        : 3.97
      : facing(f, 49)
        ? left
          ? 3.41
          : 2.66
        : w * 0.47;
  const base = left ? 15.49 : 15.94;
  sidingAbove(f, p, 10.46, left ? cherry : 0x713032, 0x7e443c);
  for (const y of [base, base + 9.79]) light(f, p, x, y, front ? 2.6 : bay ? 2.42 : 2.13, 5.04, sash);
  band(f, p, 9.21, 3.96, 0.194, alabaster);
  band(f, p, 12.99, 0.27, 0.59, white);
  if (!left || front) band(f, p, 10.73, 0.22, 0.39, white);
  cornice(f, p, cream, 0.98, true);
  if (front) {
    const cx = left ? 8.96 : 2.69;
    entrance(f, p, cx, 3.38, 8.88, cream);
    light(f, p, left ? 3.33 : 7.25, 2.34, left ? 5.95 : 3.57, 6.45, {
      frame: bronze,
      kind: 2,
      sill: cream,
      seed: 0.613,
    });
    letters(f, p, cx, 9.48, 0.413, 3.43, 1.07, left ? "740" : "744", bronze);
  } else if (left && bay) {
    entrance(f, p, 3.98, 3.23, 8.49, bronze);
    for (const [a, v] of [
      [1.15, 1.88],
      [6.36, 1.13],
    ])
      light(f, p, a, 2.42, v, 6.23, { frame: bronze, kind: 4 });
    band(f, p, 9.38, 2.38, 0.31, 0x31443a);
    letters(f, p, w / 2, 9.89, 0.36, w - 0.35, 1.22, "HEALING", brass);
  } else {
    light(f, p, w / 2, 2.44, w - 0.61, 6.23, {
      frame: left ? bronze : cream,
      kind: 2,
      sill: cream,
      seed: 0.619,
      cols: bay ? 2 : 1,
    });
    if (left) band(f, p, 9.38, 2.38, 0.31, 0x31443a);
    if (!left && bay) letters(f, p, w / 2, 9.49, 0.421, w - 0.28, 1.18, "NAILS", cherry);
  }
  return true;
}

// At 761–763, the old photograph predates the change of use. The
// later A-1 shows a left stair, six display lights and a door on the
// return. Only the opening dimensions come from the earlier image.
function nursery(f, p) {
  const { w, h } = f;
  if (f.base) {
    if (!facing(f, 189, 48)) return;
    cornice(f, p, alabaster, 0.51);
    if (w > 2.48 || facing(f, 146, 2))
      for (const y of [2.13, 12.37]) light(f, p, w / 2, y, Math.min(w - 0.78, 2.35), 4.94, sash);
    return true;
  }
  if ((facing(f, 9) && w > 35) || ((facing(f, 99) || facing(f, 279)) && h < 15 && w > 40)) {
    f.kind = "brick";
    f.tone = 0xa29683;
    band(f, p, h - 0.28, 0.28, 0.52, slate);
    return true;
  }
  if (facing(f, 189) && h > 13 && !f.front && w < 10) {
    f.kind = "brick";
    f.tone = 0xa29683;
    return true;
  }
  if (!facing(f, 189) || (!f.front && h > 13)) return;
  if (f.front) {
    for (const y of [14.37, 24.12]) light(f, p, 4.47, y, 2.45, 5.28, sash);
    cornice(f, p, alabaster, 0.63);
    // The setback behind the display leaves a ledge under the sash.
    band(f, p, 11.92, 0.31, 0.68, white);
    light(f, p, w / 2, 1.13, w - 0.24, 6.66, { frame: cream, cols: 2, kind: 1, seed: 0.685 });
    const navy = 0x273944;
    p.box(2.42, 8.13, 0.12, 26.66, 3.81, 0.298, 0xad9681);
    p.box(0.19, 11.98, 0.28, 31.35, 0.22, 0.69, iron);
    p.box(0.68, 8.46, 0.28, 13.46, 2.55, 0.61, alabaster);
    letters(f, p, 1.77, 9.17, 0.604, 10.25, 1.11, "PANDA BILINGUAL", navy);
    if (f.fine) {
      // A small two-colour face drawn from circles on the hanging board.
      for (const x of [-5.23, -3.81]) disk(p, x, 10.31, 0.608, 0.31, navy, 12);
      disk(p, -4.52, 9.68, 0.628, 0.921, navy, 24);
      disk(p, -4.52, 9.68, 0.647, 0.837, white, 24);
      for (const x of [-4.88, -4.16]) {
        disk(p, x, 9.78, 0.662, 0.238, navy, 12);
        disk(p, x + 0.061, 9.85, 0.676, 0.057, white, 8);
      }
      disk(p, -4.52, 9.42, 0.668, 0.13, navy, 9);
    }
  } else {
    f.kind = "brick";
    f.tone = 0xb09d87;
    if (w > 13) {
      light(f, p, 9.84, 1.13, w - 4.45, 6.66, { frame: cream, cols: 3, kind: 1, seed: 0.685 });
      p.box(2.21, 0, 0.099, 3.81, 10.38, 0.22, bronze);
      light(f, p, 2.22, 3.69, 3.05, 6.12, { frame: cream, kind: 4, z: 0.295 });
      for (let i = 0; i < 6; i++) p.box(2.21, 0.54 * i, 0.897 - 0.115 * i, 3.69, 0.58, 1.81 - 0.23 * i, sand);
    } else {
      entrance(f, p, 5.91, 3.07, 7.79, bronze);
      light(f, p, 1.92, 1.13, 3.61, 6.66, { kind: 1, seed: 0.685, frame: cream });
    }
  }
  return true;
}

function ochre(f, p) {
  if (f.base || !facing(f, 189, 44)) return;
  const { w, front } = f,
    frame = 0x735b40;
  const small = w < 4.5;
  cornice(f, p, cream, 0.87, true);
  band(f, p, 11.98, 0.37, 0.68, khaki);
  band(f, p, 12.37, 1.09, 0.27, cream);
  for (const y of [15.84, 26.45]) {
    if (front) row(f, p, y, 5.12, 2, 2.92, sash);
    else light(f, p, w / 2, y, small ? 1.78 : 3.08, 5.12, { ...sash, frame: cream });
  }
  if (front) {
    band(f, p, 9.72, 1.85, 0.32, khaki);
    entrance(f, p, 3.45, 3.22, 9.72, frame);
    entrance(f, p, 14.17, 3.51, 9.72, frame);
    light(f, p, 8.83, 4.73, 5.92, 4.73, { frame: cream, kind: 6, sill: cream, seed: 0.7 });
    letters(f, p, w / 2, 10.08, 0.352, 5.17, 0.97, "781", bronze);
    if (f.fine) for (let i = 0; i < 3; i++) p.box(6.99 + 1.83 * i, 1.08, 0.119, 1.54, 2.94, 0.244, 0xa1acac);
  } else {
    light(f, p, w / 2, 4.12, w - 0.59, 5.46, { frame: cream, kind: 6, sill: cream, seed: 0.715 });
    band(f, p, 10.1, 1.3, 0.29, small ? khaki : 0x5f6555);
    if (f.fine && !small)
      for (const x of [w * 0.26, w * 0.74]) p.box(x, 1.18, 0.11, w * 0.43, 2.43, 0.24, 0x9ca7a2);
  }
  return true;
}

// The 2022 exterior shows occupied bays all the way to the bottom, with
// the two sheltered stair entries between them. No shop in those bays.
function steps(f, p) {
  const { w, h, base } = f;
  if (!facing(f, 189, 48)) return;
  const low = 0x813639;
  if (base) {
    if (base < 11 || base > 12) return;
    cornice(f, p, white, 0.51);
    for (const y of [4.82, 15.04]) row(f, p, y, 5.42, w > 12 ? 2 : 1, 2.37, sash);
  } else if (f.front) {
    band(f, p, h - 0.34, 0.34, 0.58, white);
    for (const x of [3.49, w - 1.22]) light(f, p, x, 5.86, 1.88, 5.12, sash);
    band(f, p, 0, 3.19, 0.13, low);
    const mid = 14.96;
    p.box(mid, 1.63, 0.19, 12.28, 9.43, 0.44, 0x332626);
    for (const x of [mid - 2.85, mid + 2.85]) {
      p.box(x, 3.37, 0.446, 4.89, 7.34, 0.18, 0x583a2b);
      light(f, p, x, 5.76, 2.53, 3.91, { frame: bronze, kind: 4, z: 0.64 });
    }
    for (const x of [mid - 6.22, mid, mid + 6.22]) p.box(x, 2.95, 0.7, 0.47, 8.14, 1.37, x === mid ? low : white);
    for (let i = 0; i < 6; i++) p.box(mid, 0.55 * i, 1.25 - i * 0.132, 12.51, 0.62, 2.54 - i * 0.264, sand);
    if (f.fine)
      for (const x of [mid - 5.95, mid - 0.26, mid + 0.26, mid + 5.95]) {
        for (const z of [1.32, 2.37]) p.box(x, z === 1.32 ? 3.19 : 0.54, z, 0.093, 2.82, 0.091, ink);
        p.box(x, 4.63, 1.845, 2.85, 0.12, 0.12, ink, 1.194, Math.PI / 2);
      }
  } else {
    cornice(f, p, white, 0.58);
    band(f, p, 0, 3.18, 0.12, low);
    const a = facing(f, 189, 5);
    for (const y of [6, 16.58, 26.71])
      light(
        f,
        p,
        a ? (facing(f, 189, 2) && w > 7.55 ? 5.36 : w * 0.56) : w * 0.52,
        y,
        a ? 2.37 : 2.09,
        5.27,
        sash,
      );
  }
  return true;
}
