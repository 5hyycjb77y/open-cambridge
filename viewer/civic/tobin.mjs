// Main entrance on Vassal Lane, lower classrooms on the bend, higher
// classrooms overlooking the west court, gym and auditorium toward Concord.
import { rail, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { mainEntry } from "./tobin-entry.mjs";
import { corner, upperSchool } from "./tobin-roofs.mjs";

export const school = {
  name: "Tobin Montessori and Darby Vassall Upper Schools",
  use: "academic",
  kind: "brick",
  tone: 0xd8ad75,
  roof: 0xe6e4dc,
  bearing: 191.03,
  frontWidth: 191.33,
  floors: 4,
  height: 42,
  peak: 70.5,
  minW: 2.1,
  draw,
};

const aluminum = 0xbbbfc1,
  silver = 0xd9dada,
  bronze = 0x514d41,
  brown = 0x895344,
  sill = 0xb3aaa0,
  gray = 0x949596,
  shade = 0x45463c;

function bands(f, p, top) {
  const w = f.w,
    x = w / 2;
  p.box(x, -0.13, 0.038, w, 2.56, 0.24, sill);
  p.box(x, top - 0.35, 0.09, w, 0.37, 0.55, aluminum);
  if (f.dist > 425) return;
  for (let y = 13.5; y < top - 4; y += 13.5) p.box(x, y, 0.03, w, 0.31, 0.12, brown);
  // Horizontal soldier courses stop behind the window frames.
  if (f.dist < 238) {
    for (let j = 0; j < 10; j++) {
      const y = 2.9 + j * 0.98;
      stroke(p, 0, y, w, y, 0.15, 0.44, brown);
    }
  }
}

function bay(f, p, x, w, floors, { first = true, spandrel = false, single = false } = {}) {
  if (first) glazing(f, p, x, 2.64, w, 8.05, { cols: single ? 1 : 2, transom: 2.08 });
  for (let i = 1; i < floors; i++) {
    const y = 13.5 * i + 2.48;
    glazing(f, p, x, y, w, 8.22, { cols: single ? 1 : 2, transom: 2.38 });
    if (i > 1 && spandrel) p.box(x, y - 5.28, 0.16, w, 5.28, 0.135, gray);
    if (f.dist < 216) {
      p.box(x, y - 0.22, 0.27, w + 0.27, 0.22, 0.6, sill);
      p.box(x, y + 5.8, 0.63, w + 0.52, 0.17, 1.24, shade);
      if (f.fine && f.dist < 96)
        for (const side of [-1, 1]) p.box(x + side * (w / 2 - 0.38), y + 5.44, 0.59, 0.1, 0.38, 0.87, bronze);
    }
  }
}

function vestibule(f, p, x, w, count) {
  const level = (f.rise?.(x) ?? 0) + 0.43;
  const door = w / count;
  for (let j = 0; j < count; j++) {
    const at = x + (j + 0.5 - count / 2) * door;
    glazing(f, p, at, level, door - 0.39, 10.84 - level, { kind: 3, cols: 2, transom: 2.68, bar: 0.22, z: 0.42 });
    p.box(at, level - 0.43, 0.69, door, 0.43, 1.5, sill);
    if (f.fine) {
      p.box(at, level + 2.83, 0.54, door - 0.41, 0.24, 0.2, bronze);
      for (const dx of [-0.36, 0.36]) p.box(at + dx, level + 2.24, 0.72, 0.13, 2.02, 0.11, silver);
    }
  }
}

// Paired arms carry the north canopy. Only the
// nearest view needs the individual glazing bars underneath the solar strips.
function canopy(f, p, x, w, d, supports) {
  p.box(x, 11.74, d / 2, w, 0.52, d, aluminum);
  p.box(x, 12.19, d / 2, w + 0.3, 0.43, d + 0.28, silver);
  const n = Math.ceil(w / 5.3);
  for (let i = 0; i < n; i++) {
    const a = x + ((i + 0.5 - n / 2) * w) / n;
    p.box(a, 12.61, d / 2, w / n - 0.3, 0.13, d - 0.87, 0x394753);
    if (f.fine) p.box(a, 11.46, d / 2, 0.23, 0.4, d, 0x808884);
  }
  for (const a of supports) {
    const ground = Math.min(2, (f.rise?.(a, d - 1.8) ?? 0) - 0.67);
    p.column(a, ground, d - 1.8, 0.56, 3.3 - ground, silver);
    for (const k of [-1, 1]) rail(p, a, 3.1, a + 3.2 * k, 11.88, d - 1.8, 0.41, 0.48, silver);
  }
}

function south(f, p, i) {
  if (i === 0) {
    // Floor-by-floor reading of the long high wing. The narrow sashes
    // trade places with the doubles on level three.
    const pairs = [
      [17, 9],
      [60, 8],
      [74, 8],
      [92, 10],
      [109, 8],
      [129, 9],
      [149, 10],
      [166, 8],
      [179, 8],
    ];
    for (const [j, [x, w]] of pairs.entries()) {
      const sign = j % 2 ? -1 : 1;
      const shift = sign * w * 0.33;
      const base = [0, 3, 5, 7].includes(j);
      if (base) p.box(x, 15.4, 0.02, w + 0.92, 36.15, 0.14, j % 3 ? brown : gray);
      for (let floor = 1; floor <= 3; floor++) {
        const dir = floor === 2 && !base ? -1 : 1,
          y = 2.54 + floor * 13.5;
        glazing(f, p, x - dir * shift * 0.51, y, 4.58, 8.12, { cols: 2, transom: 2.1 });
        glazing(f, p, x + dir * shift, y, 2.06, 8.12, { transom: 2.1 });
      }
    }
    for (const x of [27, 39, 52, 61, 73, 84, 94, 113, 133, 145, 153, 166, 178, 185])
      glazing(f, p, x, 2.53, 4.1, 8.14, { cols: 2, transom: 2.32 });
    vestibule(f, p, 9, 7.2, 1);
    return;
  }
  if (i === 56) {
    // The meeting point of the wings is glazed through the double-height lobby.
    glazing(f, p, 8.4, 12.75, 15.49, 24.84, { cols: 5, rows: 4, z: 0.57, bar: 0.24 });
    p.box(8.4, 12.5, 0.25, 16, 13.87, 0.48, bronze);
    glazing(f, p, 8.4, 13, 15.56, 12.98, { cols: 5, rows: 3, z: 2.97, bar: 0.23 });
    p.box(8.4, 26.04, 1.42, 16.62, 0.54, 3.25, aluminum);
    for (const a of [0.45, 16.35]) p.box(a, 12.74, 1.46, 0.18, 13.4, 3, bronze);
    vestibule(f, p, 8.42, 15.97, 2);
    return;
  }
  if (i === 52) {
    const x = [4.14, 14.5, 24.9, 35.28, 45.63];
    for (const a of x) {
      if (a < 44) p.box(a + 5.22, 15.44, 0.086, 5.74, 22.61, 0.125, brown);
      bay(f, p, a, 4.56, 3, { first: false, spandrel: true });
    }
    vestibule(f, p, 10.8, 18.7, 2);
    glazing(f, p, 36.57, 0.74, 30.7, 10.4, { cols: 8, transom: 2.73 });
    mainEntry(f, p);
    if (f.dist < 320) {
      // Silver panels and clerestory in the setback behind the low parapet.
      for (let j = 0; j < 6; j++) p.box(12.31, 43.1 + j * 2.41, -12.19, 69, 0.08, 0.23, 0x737a80);
      for (let j = 0; j < 6; j++) glazing(f, p, -13.3 + 11.13 * j, 48.36, 4.38, 3.4, { z: -11.94, cols: 2 });
    }
    return;
  }
  if (i === 46) {
    for (const x of [5, 15.4, 24.6, 34.1, 44.5, 54.1])
      bay(f, p, x, x === 5 || x === 34.1 ? 2.75 : 4.22, 3, { single: x === 5 || x === 34.1 });
    p.box(20, 15.37, 0.055, 5.8, 23.1, 0.12, brown);
    p.box(39.5, 15.37, 0.055, 5.8, 23.1, 0.12, brown);
    return;
  }
  if (i === 44 || i === 42) {
    for (const a of i === 42 ? [4.7, 13.4, 24] : [4.82, 13.6, 19.61]) bay(f, p, a, 4.03, 3);
  } else if ([48, 40, 34, 36].includes(i)) bay(f, p, f.w / 2, 5.15, 3, { spandrel: true });
}

function court(f, p, i) {
  if (i === 1) {
    for (const x of [7.2, 19.4, 31.8]) {
      glazing(f, p, x, 2.53, 7.81, 8, { cols: 3 });
      for (let j = 1; j <= 3; j++) glazing(f, p, x, 13.5 * j + 5.5, 9.86, 4.82, { cols: 3 });
    }
    for (const x of [43.84, 68.3]) glazing(f, p, x, 15.24, 11.82, 36, { cols: 3, rows: 9 });
    for (const x of [42, 58.1, 69.97, 77]) glazing(f, p, x, 2.55, 5.6, 8, { cols: 2 });
    return;
  }
  if (i === 8 || i === 6) {
    // West court faces the upper classrooms. Pair the narrow lights.
    const count = i === 8 ? 8 : 4;
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * f.w) / count;
      for (const dx of [-2.63, 2.63]) bay(f, p, x + dx, 2.65, 4, { single: true });
    }
    return;
  }
  if (i === 9 || i === 27) {
    const count = i === 9 ? 7 : 9;
    for (let k = 0; k < 4; k++) {
      const w = f.w * 0.82;
      glazing(f, p, f.w / 2, 2.39 + 13.5 * k, w, 8.31, { cols: count, transom: 2.23 });
    }
    return;
  }
  if (i === 28 || i === 30) {
    if (i === 30) {
      glazing(f, p, 10.08, 0.9, 13.2, 39, { cols: 4, rows: 10 });
      for (let j = 0; j < 6; j++) p.box(10, 8.5 + 5.71 * j, 0.86, 14.2, 0.27, 2.15, bronze);
    }
    const start = i === 30 ? 19.65 : 0;
    const n = i === 30 ? 4 : 9,
      step = (f.w - start) / n;
    for (let j = 0; j < n; j++) {
      const x = start + (j + 0.5) * step;
      if (j % 3 === 1) p.box(x - 3.88, 15.27, 0.02, 6.17, 22.93, 0.19, brown);
      bay(f, p, x + 1.76, 4.31, 3, { spandrel: j % 2 === 0 });
      if (j % 3 !== 1) bay(f, p, x - 3.52, 2.36, 3, { first: false, single: true });
    }
    return;
  }
  if (i === 31 || i === 33) {
    const width = i === 31 ? 11.55 : 6.7;
    glazing(f, p, i === 31 ? f.w - 9.71 : 10.79, 15.81, width, 22.44, { cols: 3, rows: 4 });
    if (i === 31) glazing(f, p, f.w - 9.71, 2.66, 8.92, 8.1, { cols: 3 });
  }
}

function concord(f, p, i) {
  if (i === 16) {
    // Left side in this north-facing view is the entrance. The upper
    // centre of the performance hall is intentionally almost windowless.
    glazing(f, p, 13.18, 13.12, 18.41, 39.76, { cols: 5, rows: 9 });
    glazing(f, p, 30, 14.5, 9, 38.1, { cols: 2, rows: 6 });
    for (const x of [42, 49, 58.8, 72.2, 87, 98, 110.6, 121, 134]) {
      glazing(f, p, x, 15.71, x % 2 ? 3.62 : 5.03, 8.47, { cols: 2 });
      if (x < 60 || x > 119) {
        for (const k of [2, 3]) glazing(f, p, x, 2.4 + 13.5 * k, 3.5, 8.21, { transom: 2.1 });
      }
    }
    vestibule(f, p, 19.07, 15.6, 2);
    glazing(f, p, 42.08, 0.56, 28.52, 10.76, { cols: 7, transom: 2.24 });
    canopy(f, p, 29.78, 66, 15.5, [4, 48.2]);
    p.apron(
      [
        [-4, 0],
        [61, 0],
        [63, 21],
        [21, 29],
        [4, 24],
      ],
      0xeee9e3,
    );
    return;
  }
  if (i === 10) {
    glazing(f, p, 11.29, 14, 16.5, 38, { cols: 5, rows: 8 });
    for (const x of [27.6, 43.07, 61.9, 118, 130.47]) bay(f, p, x, 4.76, 3);
    for (let j = 0; j < 6; j++) p.box(86 + 3.8 * j, 1.94, 0.31, 0.45, 17.6, 0.68, aluminum);
    return;
  }
  if (i === 13 || i === 11 || i === 14 || i === 15) {
    if (i === 13) {
      p.box(14, 0.24, 0.16, 13.3, 11.42, 0.55, 0x545052);
      for (let k = 0; k < 9; k++) p.box(14, 1.2 + 1.09 * k, 0.48, 13.1, 0.082, 0.12, bronze);
      p.box(14, 12.1, 0.19, 24.15, 14.46, 0.68, 0xbaa38a);
      if (f.dist < 194)
        for (let j = 0; j < 6; j++)
          for (let k = 0; k < 6; k++)
            p.box(4 + k * 3.55 + (j % 2), 13.65 + 1.98 * j, 0.54, 1.77, 0.58, 0.15, shade);
    } else if (i === 15) glazing(f, p, 8.3, 2.44, 11.86, 48.5, { cols: 3, rows: 10 });
    else glazing(f, p, 7.5, 15.74, 7.7, 35.55, { cols: 2, rows: 7 });
    return;
  }
  if (i === 25) {
    // Clerestory is recessed behind the gym parapet. The brick diagonal
    // bridges the glass corner and the two-tone infill above it.
    glazing(f, p, 55.1, 42.36, 105.66, 9.51, { cols: 26, rows: 2, z: -2.01, tint: 0x819491 });
    glazing(f, p, 12.35, 15.61, 11, 20.97, { cols: 3, rows: 3 });
    p.box(21.46, 15.55, 0.02, 7.11, 21.05, 0.13, brown);
    p.box(71.47, 15.55, 0.12, 8.4, 21.05, 0.19, brown);
    p.box(84.1, 15.55, 0.16, 16.83, 21.05, 0.25, gray);
    glazing(f, p, f.w - 13.5, 0.57, 26.5, 35.97, { cols: 7, rows: 8, z: 0.45 });
    p.form(
      [
        [72, 15.55],
        [107, 36.65],
        [107, 26.5],
        [72, 5.4],
      ],
      0.89,
      school.tone,
    );
    rail(p, 72, 5.4, 107, 26.5, 0.92, 0.32, 0.81, bronze);
    vestibule(f, p, 36.3, 6.52, 1);
    return;
  }
  if (i === 24 || i === 26) {
    // The end of the mesh runs at a slight angle to the upper glass.
    if (i === 26) glazing(f, p, 33.7, 42.36, 59, 9.48, { cols: 14, rows: 2, z: -2.01 });
    else glazing(f, p, 29.49, 42.36, 53.8, 9.48, { cols: 13, rows: 2, z: -0.25, turn: -0.048 });
    if (i === 24) {
      glazing(f, p, f.w / 2, 1.14, f.w - 1.2, 21.65, { cols: 15, rows: 5 });
      p.box(3.02, 1.13, 0.36, 4.07, 21.8, 0.56, 0xba7f41);
    } else {
      for (const x of [41.28, 51]) bay(f, p, x, 4.46, 3, { spandrel: true });
      glazing(f, p, 13.57, 15.7, 12.77, 21.11, { cols: 4, rows: 3 });
    }
  } else if (i === 20 || i === 22) {
    glazing(f, p, f.w / 2, 15.81, f.w - 3.76, 23.27, { cols: Math.ceil(f.w / 4), rows: 5 });
  }
}

function draw(f, p) {
  const i = corner(f);
  upperSchool(f, p, i);
  if (f.w < 6) return true;
  // The metal court walls keep their finish beyond the trim cutoff.
  if (i === 9 || i === 27) {
    f.kind = "metal";
    f.tone = gray;
  }
  if (f.dist > 610) return true;
  const top = i <= 8 ? 55.5 : i <= 16 || i === 27 ? 56.875 : 42;
  bands(f, p, top);
  if (i === 0 || i >= 34) south(f, p, i);
  else if (i >= 10 && i <= 26) concord(f, p, i);
  else court(f, p, i);
  return true;
}
