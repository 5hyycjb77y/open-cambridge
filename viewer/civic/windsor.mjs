// The community center and clinic share this two-level roof. A low
// passage in the south court leads up to the light block addition.
import { passage } from "./windsor-entry.mjs";
import { court } from "./windsor-court.mjs";
import { glazing } from "./glazing.mjs";
import { seamedPlane } from "./standing-seams.mjs";

const brick = 0x8b4e3d,
  deep = 0x6d4035,
  dark = 0x613c36,
  limestone = 0xb9ad98,
  cap = 0x83917e,
  lead = 0x70746b,
  metal = 0xb8b8a8,
  post = 0x869188,
  stone = 0xa99b88,
  white = 0xf2ead8,
  blue = 0x205a93;

// Median difference of the five laser roof sections is 2.93 ft. Shift
// the upper vertices together so no roof changes pitch or tears away
// from a wall. Keep all original plan coordinates and foundation vertices.
function seat(model, { base, h }) {
  const v = model.vertices;
  if (
    v.length !== 657 ||
    model.index.length !== 1008 ||
    Math.abs(h - 43.432) > 0.005 ||
    Math.abs(base - 3.7383) > 0.005
  )
    return model;
  const vertices = v.slice();
  let roof = 0,
    canopy = 0;
  for (let i = 2; i < vertices.length; i += 3) {
    const above = v[i] - base;
    if (Math.abs(above) < 0.005) continue;
    if (above < 11.61) return model;
    if (Math.abs(above - 14.681) < 0.005) canopy++;
    vertices[i] -= 2.93;
    roof++;
  }
  return roof === 195 && canopy === 5 ? { ...model, vertices } : model;
}

export const windsor = {
  name: "Windsor Street Care Center and Community Art Center",
  kind: "brick",
  tone: brick,
  roof: 0x575650,
  bearing: 105.522,
  frontWidth: 145.411,
  floors: 2,
  minH: 3.6,
  minW: 3.8,
  seams: true,
  groundSection: true,
  peak: 40.5,
  displayShape: seat,
  shapeNote:
    "The illustrated roof levels follow the 2021 laser survey. The walking boundary still includes the covered passage. The Washington Street wall uses the title of the Community Art Center mural with new lettering and colors.",
  draw,
};

function roof(f, p) {
  for (const tri of f.roof ?? []) {
    const t = tri.map(([x, y, h]) => [(x - f.X) * f.u + (y - f.Y) * f.v, (x - f.X) * f.v - (y - f.Y) * f.u, h]);
    const x = t.reduce((a, b) => a + b[0] / 3, 0),
      z = t.reduce((a, b) => a + b[1] / 3, 0);
    if (t.every(([u, , h]) => u < -9 && Math.abs(h - 11.751) < 0.004)) {
      p.form(
        t.map(([u, v, h]) => [u, h + 0.066, v]),
        0,
        0x8b9486,
        "plan",
      );
    } else if (z < -138 && x < 64 && x > 0) {
      seamedPlane(f, p, t, () => ({ tone: 0xe3e0d5, spacing: 8.42, seam: 0xb3b2a8, lip: 0xe0dacb }));
    } else if (x > 124 && z > -81) {
      seamedPlane(f, p, t, () => ({ tone: 0x8a908e, spacing: 4.268, seam: 0x6c7069, lip: 0x929891 }));
    } else if (x >= 0 && x < 13 && z < -78 && z > -101) {
      seamedPlane(f, p, t, () => ({ tone: 0x6a7e81, spacing: 2.779, seam: 0xc2c5b8, lip: 0xd4d6ce }));
    }
  }
  if (f.dist > 381) return;
  for (const x of [35.81, 50.79, 60.18, 79.74, 96.78, 110.01]) {
    p.box(x, 33.177, -22.166, 3.914, 1.14, 10.24, x === 60.18 ? 0xb8b9b0 : 0x855746);
    p.box(x, 34.151, -22.166, 4.16, 0.212, 10.472, lead);
    if (f.fine) for (let i = 0; i < 6; i++) p.box(x, 34.339, -25.9 + i * 1.47, 3.711, 0.131, 0.256, 0x464743);
  }
  for (let j = 0; j < 8; j++) {
    const x = 83.555 + j * 2.921;
    p.column(x, 33.079, -82.732, 2.49, 1.788, lead);
    p.column(x, 34.852, -82.732, 2.76, 0.31, metal);
    p.column(x, 35.111, -82.732, 1.77, 0.107, dark);
  }
}
function cornice(f, p, factory = true) {
  const { w, h } = f;
  p.box(w / 2, h - 0.508, 0.191, w + 0.275, 0.511, 0.503, cap);
  if (!factory) return;
  p.box(w / 2, h - 1.044, 0.153, w + 0.06, 0.401, 0.317, deep);
  p.box(w / 2, 21.569, 0.248, w + 0.272, 0.354, 0.531, limestone);
  p.box(w / 2, 21.316, 0.176, w, 0.241, 0.393, deep);
  p.box(w / 2, -0.53, 0.156, w, 2.19, 0.347, stone);
}
function bank(f, p, x, w, n, base = true, low = true) {
  const mid = f.dist < (f.mobile ? 157 : 282);
  // Deep spandrel above the metal basement windows. A high horizontal
  // course divides the upper windows from the taller first-floor lights.
  if (base) {
    glazing(f, p, x, 1.853, w, 4.191, { z: 0.31, kind: 4, tint: lead, bar: 0.182, cols: n, rows: 2 });
    p.box(x, 6.204, 0.157, w + 0.626, 1.121, 0.449, cap);
    if (mid)
      for (let j = 0; j < n; j++) p.box(x + ((j + 0.5 - n / 2) * w) / n, 6.641, 0.414, 0.174, 0.176, 0.087, lead);
  }
  if (low) {
    p.box(x, 8.811, 0.149, w + 0.612, 0.779, 0.495, limestone);
    glazing(f, p, x, 9.782, w, 10.091, { cols: n, rows: 5, tint: metal, z: 0.27, bar: 0.154 });
    if (mid) {
      for (let i = 1; i < n; i += 3) {
        const a = x + ((i + 0.5 - n / 2) * w) / n;
        p.box(a, 9.798, 0.389, w / n - 0.244, 1.972, 0.062, post);
        p.glass(a, 10.071, 0.444, w / n - 0.724, 1.532, 4);
      }
    }
  }
  glazing(f, p, x, 22.194, w, 7.621, { z: 0.276, cols: n, rows: 3, tint: metal, bar: 0.168 });
  p.box(x, 29.969, 0.177, w + 0.711, 0.683, 0.389, limestone);
  p.box(x, 30.775, 0.163, w + 0.712, 0.273, 0.337, deep);
  if (!mid) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.226), low ? 8.733 : 21.911, 0.171, 0.234, low ? 22.656 : 9.478, 0.382, deep);
    if (low) p.box(x + side * (w / 2 + 0.471), 1.331, 0.104, 0.349, 30.719, 0.237, brick);
  }
  if (n === 6) {
    p.box(x, 21.989, 0.428, 0.305, 8.134, 0.202, post);
    if (low) p.box(x, 9.739, 0.438, 0.294, 10.262, 0.201, post);
  }
}
function street(f, p) {
  cornice(f, p);
  bank(f, p, 14.71, 8.102, 3);
  for (let i = 0; i < 6; i++) bank(f, p, 30.522 + i * 19.949, 15.991, 6);
  // At the corner a bricked-in recess and plaque sit under the banner.
  p.box(5.017, 1.327, 0.132, 4.568, 8.091, 0.35, deep);
  p.box(5.017, 1.565, 0.318, 4.197, 7.615, 0.157, brick);
  p.box(5.011, 9.16, 0.212, 4.756, 0.858, 0.424, deep);
  p.box(1.967, 4.526, 0.364, 1.689, 2.21, 0.19, 0x363532);
  p.box(3.703, 12.612, 1.416, 0.216, 8.566, 0.214, metal);
  for (const y of [12.799, 20.738]) p.box(3.714, y, 1.229, 0.226, 0.189, 2.28, lead);
  p.box(3.709, 13.004, 2.346, 0.102, 7.499, 2.826, blue);
  for (const side of [-1, 1])
    for (const [i, line] of ["CHA", "Windsor", "Street", "Care Center"].entries()) {
      p.sign(
        3.709 + side * 0.095,
        19.214 - i * 1.757,
        2.347,
        line === "CHA" ? 1.67 : 2.431,
        0.646,
        line,
        null,
        white,
        (side * Math.PI) / 2,
      );
    }
  roof(f, p);
}
function lowBlock(f, p, n) {
  const { w, h } = f;
  cornice(f, p, false);
  f.kind = "stone";
  f.tone = 0xd2c4aa;
  const step = w / n;
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * step;
    for (const y of [3.381, 13.168]) {
      glazing(f, p, x, y, step - 2.21, 7.842, { z: 0.233, tint: post, bar: 0.189, cols: 3, transom: 1.722 });
      p.box(x, y - 0.456, 0.201, step - 1.718, 0.313, 0.581, limestone);
    }
    for (const y of [11.944, h - 2.5]) p.box(x, y, 0.136, step, 0.665, 0.308, 0xad9281);
  }
}
function upper(f, p) {
  const { w, h, base } = f;
  if (base < 14) {
    f.tone = stone;
    p.box(w / 2, h - 0.38, 0.129, w, 0.395, 0.281, cap);
    glazing(f, p, w / 2, 1.712, w - 2.75, 7.446, { cols: 3, tint: post });
    return;
  }
  if (w > 100) {
    p.box(w / 2, h - 0.523, 0.141, w, 0.413, 0.367, cap);
    return;
  }
  f.kind = "metal";
  f.tone = 0x817f74;
  if (w > 4.47 && h > 3.63) {
    p.box(w / 2, 0.811, 0.11, w - 1.69, h - 1.59, 0.268, 0x505559);
    if (f.dist < 264)
      for (let y = 0.996; y < h - 0.83; y += 0.529) p.box(w / 2, y, 0.259, w - 1.77, 0.156, 0.177, 0xaba89c);
  }
}
function draw(f, p) {
  const { w, h, bearing: a } = f;
  if (f.front) {
    street(f, p);
    return;
  }
  if (f.base > 3) {
    upper(f, p);
    return;
  }
  if (h < 12.1) {
    if (w > 62 && w < 64) {
      f.omit = true;
      return;
    }
    if (w > 10.7 && w < 11.1 && a > 105 && a < 107) {
      passage(f, p);
      return;
    }
    cornice(f, p, false);
    return;
  }
  if (h > 30) {
    cornice(f, p);
    if (a < 20 && w > 80) {
      for (let i = 0; i < 4; i++) bank(f, p, 10.229 + 20.117 * i, 15.492, 6);
      court(f, p);
    } else if (a > 190 && a < 200) {
      for (let i = 0; i < 3; i++) bank(f, p, 9.867 + 19.211 * i, 15.635, 6, false);
      p.box(w - 0.446, 0.649, 0.4, 0.441, 32.19, 0.327, lead);
    } else if (a < 20) {
      bank(f, p, 7.521, 10.981, 6, false, false);
      bank(f, p, 27.72, 12.55, 6, false, false);
      for (const x of [8.31, 28.567]) p.box(x, 5.818, 0.359, 8.223, 10.332, 0.664, lead);
    } else if (w > 16) bank(f, p, w / 2, 15.045, 6, false);
    else glazing(f, p, w / 2, 21.824, w - 3, 7.688, { cols: 3, tint: metal });
  } else if (a > 190 && a < 200 && w > 40 && w < 43) lowBlock(f, p, 5);
  else if (a > 104 && a < 107 && w > 22) lowBlock(f, p, 3);
  else {
    cornice(f, p, false);
    if (w < 11) return;
    const n = Math.max(1, Math.round(w / 15.201)),
      step = w / n;
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * step;
      for (const y of [5.423, 15.311]) {
        const span = Math.min(step - 2.99, 10.823);
        glazing(f, p, x, y, span, 6.879, { cols: 4, rows: 3, tint: metal, bar: 0.174 });
        p.box(x, y - 0.541, 0.221, span + 0.615, 0.387, 0.571, stone);
      }
    }
  }
}
