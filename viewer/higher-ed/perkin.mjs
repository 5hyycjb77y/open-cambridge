// Richard Scott Perkin Laboratory for Astrophysics. Two long runs of
// projecting concrete frames, with uninterrupted glass at the short ends.
// Develop both in the south façade's axes. Millimetric changes in bearing
// between the City's adjacent vertices are not separate window bays.
import { pair, centres } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { panel, corner } from "./panels.mjs";

const concrete = 0xb6a58c, sand = 0xc9b89d, soffit = 0x8b7e69, edge = 0xe1ddd0;
const frame = 0x3c3d39, silver = 0x8b8c83, slate = 0x36414b, plinth = 0x775849;
const roof = 37.36, cap = 40.48, floor = 5.27, pitch = 10.51;

export const studies = {
  15628: site(15628, "Richard Scott Perkin Laboratory for Astrophysics", "concrete", concrete,
    0xd9d9d1, 4, 180, 43.9, { height: roof, peak: 51.66, minW: 2.5 }),
};

function parapet(p, w, height = cap, extend = 0) {
  p.box(w / 2, roof - 0.72, 0.15, w + extend, height - roof + 0.73, 4.41, concrete);
  p.box(w / 2, height - 0.23, 0.15, w + extend + 0.26, 0.29, 4.66, edge);
  p.box(w / 2, roof - 0.9, 0.41, w + extend - 0.17, 0.23, 3.56, soffit);
}

// Taper from the leading edge back into the shadow of the glazing.
// The arris is visible from below and the return closes the end in profile.
function apron(p, x, y, w) {
  const l = x - w / 2, r = x + w / 2;
  p.form([[l, y, 2.57], [r, y, 2.57], [r, y + 2.87, 0.71], [l, y + 2.87, 0.71]], 0, sand);
  p.form([[l, y, 0], [r, y, 0], [r, y, 2.58], [l, y, 2.58]], 0, soffit, "plan");
  for (const a of [l, r])
    p.form([[a, y], [a, y, 2.58], [a, y + 2.87, 0.72], [a, y + 2.87]], 0, concrete, "side");
  p.box(x, y - 0.18, 2.37, w + 0.15, 0.21, 0.58, soffit);
}

function pier(f, p, x) {
  p.box(x, -10.49, 1.36, 2.16, floor + 10.61, 3.02, plinth);
  p.box(x, floor, 1.36, 1.99, roof - floor, 3.01, concrete);
  for (let j = 0; j <= 3; j++) {
    const y = floor + pitch * j;
    p.box(x, y - 0.42, 1.59, 2.79, 2.01, 3.29, j % 2 === 0 ? concrete : 0xb1a189);
    if (f.fine) p.box(x, y - 0.49, 1.69, 2.66, 0.129, 3.07, soffit);
  }
}

function lights(f, p, x, y, w, end, narrow) {
  const top = y + pitch, height = pitch - 0.28;
  panel(p, x, y - 0.12, 0.2, w + 0.31, height + 0.37, frame);
  p.glass(x, y + 0.12, 0.31, w, height, 1);
  const divisions = narrow ? 1 : 3;
  if (end) {
    // At the ends the spandrels are flush and dark, behind the same
    // horizontal mullions as the glass directly above them.
    panel(p, x, y + 0.06, 0.42, w, 2.77, slate);
    panel(p, x, y + 2.86, 0.5, w, 0.22, frame);
    for (const s of pair) p.box(x + s * w / 2, y, 0.43, 0.25, pitch, 0.41, frame);
  } else if (!narrow) apron(p, x, y, w);
  if (narrow) p.box(x, y - 0.13, 1.08, w, 0.55, 2.17, concrete);
  const high = top - 2.38;
  p.box(x, high - 0.12, end ? 0.63 : 0.97, w + 0.17, 0.39, end ? 0.61 : 1.66, end ? frame : concrete);
  if (f.dist > (f.mobile ? 230 : 425)) return;
  panel(p, x, top - 0.24, 0.51, w, 0.27, frame);
  panel(p, x, high - 0.23, 0.535, w, 0.17, silver);
  for (let j = 1; j < divisions; j++) {
    const u = x + w * (j / divisions - 0.5);
    panel(p, u, y, 0.58, 0.28, pitch, frame);
    if (f.fine) panel(p, u + 0.076, y, 0.62, 0.083, pitch, silver);
  }
  if (f.fine && !end && !narrow) {
    for (const k of pair) {
      const a = x + k * w * 0.42;
      p.box(a, y + 2.97, 0.55, 0.18, 5.13, 0.31, silver);
    }
  }
}

function fins(f, p, w, count, highSide = false) {
  parapet(p, w);
  const delta = w / count, main = delta * 0.656, narrow = delta - main;
  p.box(w / 2, -10.72, 0.08, w, floor + 10.73, 0.41, plinth);
  for (let i = 0; i < count; i++) {
    const a = delta * (i + 0.5), b = a + delta / 2;
    for (const s of pair) pier(f, p, a + main / 2 * s);
    for (let j = 0; j < 3; j++) {
      const y = floor + j * pitch;
      lights(f, p, a, y, main - 1.41, false, false);
      if (i < count - 1) lights(f, p, b, y, narrow - 1.52, false, true);
      else lights(f, p, w - narrow / 4, y, narrow / 2 - 0.19, false, true);
      if (i === 0) lights(f, p, narrow / 4, y, narrow / 2 - 0.19, false, true);
    }
    if (!highSide) {
      const lower = (a, w, y) => p.rise ?
        Math.max(y, p.rise(a - w / 2, 1.36) + 0.71, p.rise(a + w / 2, 1.36) + 0.71) : y;
      const sill = lower(a, main - 2.07, i >= count - 2 ? 2.21 : -0.84);
      if (sill > floor - 0.93) continue;
      p.glass(a, sill, 0.38, main - 2.07, floor - sill - 0.21, 1);
      const low = lower(b, narrow - 2.16, -2.74);
      if (i < count - 1 && low < floor - 1)
        p.glass(b, low, 0.38, narrow - 2.16, floor - low - 0.21, 1);
      for (const s of pair) panel(p, a + s * (main - 2.07) / 6, sill, 0.44, 0.24, floor - sill, frame);
      if (f.fine) {
        const bars = Math.floor((main - 2.36) / 0.49);
        for (const u of centres(bars, a, 0.49))
          panel(p, u, -8.81, 0.33, 0.083, sill + 8.8, 0x5e473d);
      }
    }
  }
}

function curtain(f, p, w, door = false) {
  const x = w / 2;
  parapet(p, w, cap, 4.73);
  p.box(x, -10.22, 0.18, w, 15.57, 0.65, plinth);
  for (let i = 0; i < 3; i++) {
    const y = floor + i * pitch;
    lights(f, p, x, y, w - 0.91, true, false);
    p.box(x, y - 0.22, 0.41, w, 0.34, 1.41, silver);
    for (const s of pair) {
      const u = x + s * (w / 2 - 0.22);
      p.box(u, y - 0.21, 0.35, 0.86, 3.08, 1.51, concrete);
    }
  }
  p.box(x, 3.76, 0.52, w, 1.23, 1.67, soffit);
  if (!door && f.dist < 274) {
    for (const a of centres(24, x, w / 24))
      panel(p, a, -9.85, 0.57, 0.124, 13.57, 0x553f37);
  }
  if (door) {
    p.box(x + 2.62, -3.68, 0.51, 7.49, 7.53, 0.47, frame);
    p.glass(x + 2.62, 2.08, 0.81, 7.04, 1.49, 4);
    p.box(x + 2.62, -3.84, 0.82, 0.18, 7.71, 0.17, silver);
    for (const a of pair) p.box(x + 2.62 + a * 0.41, 0.15, 0.93, 0.086, 1.19, 0.14, edge);
    const width = (x - 3.21) / 2;
    for (const a of [0.5, 1.5]) p.glass(1.26 + a * width, -0.48, 0.67, width - 0.16, 4.15, 1);
  }
}

function plant(f, p) {
  // The open outline in the orthophoto is a frame, not a solid
  // 40 by 24 ft rooftop box. The darker unit sits inside its rails.
  const x = 131.57, z = -162.39;
  p.box(x, roof, z, 23.9, 0.24, 39.76, 0x706e67);
  p.box(x + 0.94, roof, z - 5.77, 10.19, 12.48, 21.02, silver);
  p.box(x + 0.94, roof + 12.41, z - 5.77, 10.36, 0.31, 21.21, 0x66675f);
  p.box(x + 0.1, roof, z + 9.94, 14.54, 6.87, 6.64, 0xb3afa3);
  for (const s of pair) {
    const a = x + s * 11.57;
    p.box(a, 50.88, z, 0.84, 0.78, 40.55, silver);
    p.box(x, 50.88, z + s * 19.92, 23.84, 0.78, 0.81, silver);
    for (const u of [z - 19.82, z - 1.01, z + 19.82])
      p.box(a, roof, u, 0.79, 13.86, 0.82, silver);
    if (f.dist < 318) {
      for (let j = 0; j < 9; j++)
        p.box(x + 0.94 + s * 5.12, roof + 1.86 + j * 0.97, z - 5.77, 0.21, 0.54, 19.32, slate);
      for (const d of pair)
        p.box(a - s * 3.04, 50.99, z + d * 16.75, 8.86, 0.48, 0.53, silver, 0, s * d * Math.PI / 4);
    }
  }
  p.box(72.26, roof + 0.04, -21.32, 104, 0.14, 2.84, 0xb2aea3);
  p.box(123.91, roof + 0.04, -45.48, 2.87, 0.14, 50.87, 0xb2aea3);
  p.box(150.29, roof + 0.04, -145.29, 3.01, 0.14, 124.91, 0xb2aea3);
  p.box(31.83, roof - 0.17, -60.46, 14.13, 8.42, 3.46, concrete);
  if (f.dist < 320) for (const t of pair) {
    p.box(16.45, roof + 0.17, -22.41 + t * 6.42, 13.2, 1.16, 1.74, silver, 0, t * 0.45);
    p.box(7.02, roof + 0.16, -22.4 + t * 10.91, 8.55, 1.07, 1.71, silver);
  }
}

function lab(f, p) {
  // The top of the eastern bays lies at the same level as the south
  // ones. The fourth level emerges on the downhill sides only.
  fins(f, p, 156.47, 5);
  curtain(f, corner(p, 156.58, -0.05, 1), 41.87);
  curtain(f, corner(p, -0.06, -42, -1), 41.98);
  fins(f, corner(p, 156.55, -79.21, 1), 141.11, 4);
  curtain(f, corner(p, 156.46, -220.29, 2), 41.85, true);
  fins(f, corner(p, 114.71, -220.28, -1), 26.46, 1, true);
  fins(f, corner(p, 114.89, -181.75, -1), 95.39, 3, true);
  fins(f, corner(p, 117.6, -42.09, 2), 78.76, 3, true);
  fins(f, corner(p, 156.56, -42.04, 2), 25.83, 1);
  fins(f, corner(p, 25.18, -42.07, 2), 25.24, 1, true);
  // The stair and lift cores interrupt the glass on both sides of
  // the crossover. Their walls have higher parapets than the long bars.
  for (const [a, b, w, z] of [[110.41, -86.33, 9.18, 30.49], [155.7, -79.32, 8.44, 11.61]]) {
    p.box(a + w / 2, roof - 0.21, b + z / 2, w, 5.98, z, plinth);
    p.box(a + w / 2, roof + 5.71, b + z / 2, w + 0.17, 0.32, z + 0.42, edge);
  }
  const facade = corner(p, 157.13, -55.61, 1);
  parapet(facade, 11.97, 43.24);
  for (let j = 0; j < 3; j++) lights(f, facade, 5.56, floor + j * pitch, 10.34, true, false);
  for (const [u, v, w, facing] of [[130.74, -55.69, 26.34, 0],
    [110.43, -55.82, 7.47, 0], [119.67, -86.33, 9.31, 2]]) {
    const q = corner(p, u, v, facing);
    parapet(q, w, 43.24);
  }
  for (const [x, z, d] of [[25.19, -62.04, 20.03], [117.55, -55.74, 13.6]]) {
    for (const s of pair) {
      const u = s < 0 ? x : x + 13.38;
      const side = corner(p, u, s < 0 ? z : z + d, s);
      parapet(side, d);
      for (let j = 0; j < 3; j++)
        lights(f, side, d / 2, floor + j * pitch, d - 1.75, true, false);
    }
  }
  plant(f, p);
}

export function draw(f, p) {
  if (f.front) lab(f, { ...p, rise: f.rise });
  if ((f.Y > 1143 && f.Y < 1175 && (f.X < -4258 || f.X > -4220)) ||
    (f.Y > 1305 && f.X < -4248)) f.tone = plinth;
  return true;
}
