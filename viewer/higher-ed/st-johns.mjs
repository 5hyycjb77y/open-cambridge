// St. John's Road. The two houses share their lattice porches, sash
// details and red brick, but have different eaves, roofs and bay plans.
import {
  pair, centres, white, iron, limestone, rail, doorway, ledge,
} from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { slateRoof } from "./roof.mjs";
import { corner, offset, panel } from "./panels.mjs";

const stone = 0xafa798, trim = 0xe6e1d0, lintel = 0x874833, dark = 0x51463e;
const jamb = 0xd4cdb9, light = 0xf0ebdf, grey = 0x686965, copper = 0x705951;
const options = {
  minW: 2.6, minH: 2.91, seams: true, groundSection: true,
  crown: [20.7, 0xd5ccba, "wood"],
};

export const studies = {
  8635: site(8635, "Kidder House", "brick", 0x933f31, 0x9d988a, 2, 19, 28.53, options),
  8615: site(8615, "Rousmaniere House", "brick", 0x914334, 0x8d8b83, 2, 19.8, 10.7, options),
};

function lattice(f, p, w, y, top) {
  p.box(w / 2, y, 0, w, 1.46, 0.27, jamb);
  p.box(w / 2, y + 1.38, 0, w, 0.22, 0.41, trim);
  if (f.fine) for (const u of centres(4, w / 2, w / 4))
    p.box(u, y + 0.12, 0.18, 0.116, 1.27, 0.15, trim);
  const n = f.fine ? 6 : 4;
  for (const u of centres(n, w / 2, w / n))
    p.box(u, y + 1.52, 0, 0.218, top - y - 1.52, 0.17, trim);
  const m = Math.max(3, Math.round((top - y - 1.52) / 0.86));
  for (const v of centres(m, (top + y + 1.52) / 2, (top - y - 1.52) / m))
    p.box(w / 2, v, 0.083, w, 0.24, 0.12, white);
}

function porch(f, p, single) {
  // Only move the closed porch face of the district copy. Two short
  // side walls are opened separately. Keep the original gable pitches.
  const { w, h } = f, x = w / 2, peak = single ? 14.01 : 13.08;
  const ridge = single ? 5.95 : 5.04;
  const depth = single ? 3.82 : f.X > -3600 ? 3.21 : 3.42;
  const y = single ? 1.57 : 0.43, lintel = h - 0.58;
  f.recess = depth;
  const q = offset(p, 0, 0, -depth), doorH = single ? 6.58 : 7.81;
  q.box(x, y - 0.25, 0.14, 6.68, doorH + 0.42, 0.33, dark);
  doorway(offset(q, 0, 0, 0.2), f, x, y, 3.46, doorH, single ? trim : 0x513822, jamb);
  for (const s of pair) {
    const post = x + s * (w / 2 - 0.92);
    const side = x + s * 2.62;
    q.box(side, y, 0.29, 1.39, doorH + 0.17, 0.32, trim);
    q.glass(side, y + 2.09, 0.51, 0.98, doorH - 2.34, 4);
    if (f.fine) for (let j = 1; j < 4; j++)
      panel(q, side, y + 2.06 + j * (doorH - 2.26) / 4, 0.56, 1.03, 0.091, trim);
    for (const z of [0.09, 0.34 - depth]) {
      p.box(post, y, z, 0.64, lintel - y + 0.28, 0.61, trim);
      p.box(post, y - 0.12, z, 0.83, 0.61, 0.88, white);
      p.box(post, lintel - 0.41, z, 0.89, 0.51, 0.85, light);
    }
    const screen = corner(p, post, s < 0 ? 0.17 - depth : -0.09, s);
    lattice(f, screen, depth - 0.3, y, lintel - 0.18);
    p.box(post, h - 0.52, -depth / 2, 0.85, 0.59, depth + 1.22, trim);
    const eave = x + s * (w / 2 + 0.37);
    rail(p, eave, h - 0.23, ridge, peak, 0.16, 0.62, 0.91, trim);
    rail(p, eave, h + 0.09, ridge, peak + 0.31, 0.23, 0.145, 1.02, grey);
    rail(p, x, h - 0.11, x + s * 2.36, h + (peak - h) * 0.51, 0.13, 0.3, 0.45, light);
    if (f.fine) {
      for (let j = 0; j < 3; j++)
        p.box(post - s * (j + 1) * 0.16, lintel - 0.62 + j * 0.21, 0.16,
          0.25, 0.25, 0.86, jamb);
    }
  }
  p.box(x, lintel, -0.19, w + 0.53, 0.59, 1.19, trim);
  if (f.dist < 174) {
    const number = single ? "6" : f.X > -3600 ? "2" : "4";
    p.sign(0.93, lintel - 1.42, 0.68, 0.83, 1.12, number, trim, 0x20453d);
    p.box(0.94, lintel - 3.98, 0.45, 0.69, 1.76, 0.13, 0x34554e);
  }
  p.box(ridge, h, 0.07, 0.41, peak - h, 0.49, trim);
  if (f.fine) for (const a of centres(10, x, 0.89))
    p.box(a, lintel - 0.22, 0.28, 0.38, 0.25, 0.49, light);
  p.box(x, lintel - 0.24, -depth / 2, 0.38, 0.37, 0.41, 0x604d31);
  p.box(x, lintel - 0.51, -depth / 2, 0.31, 0.32, 0.29, 0xffefc5);
  p.box(x, -0.94, -depth / 2, w + 0.15, y + 0.94, depth + 1.74, stone);
  if (single) {
    for (let i = 0; i < 3; i++) p.box(x, -0.92, 1.42 + i * 1.16, 6.58, y + 0.45 - 0.49 * i, 1.17, stone);
    for (const s of pair) {
      const side = corner(p, x + s * 3.11, 0, -1);
      rail(side, 0.26, 4.53, 4.51, 3.01, 0, 0.14, 0.14, iron);
      for (const a of [0.42, 4.22]) side.box(a, -0.45, 0, 0.16, 4.9 - a * 0.35, 0.16, iron);
    }
  }
}

function stack(f, p, x, z, base, top, w, d, count) {
  const fired = 0x8b4b39;
  p.box(x, base, z, w, top - base - 0.59, d, fired);
  p.box(x, top - 0.92, z, w + 0.29, 0.48, d + 0.32, 0x713e31);
  p.box(x, top - 0.49, z, w + 0.39, 0.51, d + 0.43, 0xab6a51);
  if (f.fine) {
    for (let y = Math.max(base, top - 10); y < top - 1; y += 0.56)
      p.box(x, y, z, w + 0.035, 0.054, d + 0.036, 0x9f6a52);
  }
  for (const a of centres(count, x, w / count)) {
    p.box(a, top, z, 0.97, 0.11, 1.09, 0xab7956);
    p.box(a, top + 0.09, z, 0.81, 0.08, 0.94, dark);
  }
}

function rooflight(p, x, y, z, w, d, slope) {
  const point = (u, v, lift) => [x + u, y + v * slope + lift, z + v];
  for (const [rim, lift, color] of [[0.29, 0.2, grey], [0, 0.26, 0x485356]]) {
    const a = w / 2 + rim, b = d / 2 + rim;
    p.form([point(-a, -b, lift), point(a, -b, lift), point(a, b, lift), point(-a, b, lift)],
      0, color, "plan");
  }
}

function roofscape(f, p, single) {
  slateRoof(f, p, 0.58, 0x706b61, 0xbfb9a8, 7.01);
  if (single) {
    stack(f, p, 2.41, -34.06, 25.09, 34.35, 3.21, 3.59, 1);
    // The small flat top has a dark membrane between the four hips.
    p.box(5.71, 31.45, -25.31, 8.87, 0.177, 9.79, 0x535153);
    return;
  }
  stack(f, p, 13.48, -15.29, 27.84, 33.36, 4.75, 3.43, 2);
  stack(f, p, -36.54, -8.12, 1, 24.47, 1.55, 1.82, 1);
  p.box(14.12, 30.39, -15.54, 70.39, 0.23, 0.66, 0xa4b6a5);
  for (const a of [35.91, -8.27])
    rooflight(p, a, 24.85, -23.39, 2.75, 2.38, 0.739);
  rooflight(corner(p, 0, -15.43, 1), 0, 24.37, 57.54, 4.53, 2.17, -0.738);
  rooflight(corner(p, 0, -15.43, -1), 0, 24.03, 29.81, 2.79, 1.92, -0.738);
}

function eaves(f, p) {
  const { w, h } = f, x = w / 2;
  p.box(x, h - 0.62, 0.22, w + 0.17, 0.36, 0.89, jamb);
  p.box(x, h - 0.35, 0.69, w + 0.43, 0.38, 1.59, white);
  p.box(x, h - 0.14, 0.71, w + 0.72, 0.18, 1.78, grey);
  p.box(x, h - 0.31, 1.54, w + 0.84, 0.29, 0.34, copper);
  if (f.dist < (f.mobile ? 158 : 271)) {
    const n = Math.max(2, Math.round(w / 1.85));
    for (const a of centres(n, x, w / n))
      p.box(a, h - 0.75, 0.81, 0.28, 0.41, 0.84, light);
  }
}

function dormer(f, p) {
  const { h, w } = f, x = w / 2, width = w > 9.6 ? 2.45 : 2.15;
  f.kind = "wood";
  f.tone = 0xd5ccba;
  p.box(x, -0.09, 0.14, w + 0.32, 0.45, 0.71, copper);
  p.box(x, h - 0.3, 0.51, w + 0.94, 0.33, 1.24, trim);
  p.box(x, h - 0.09, 0.61, w + 1.19, 0.19, 1.36, grey);
  for (const a of pair) {
    const q = x + a * (width / 2 + 0.22);
    p.box(q, 0.32, 0.17, width + 0.34, h - 0.58, 0.27, white);
    p.glass(q, 0.49, 0.32, width, h - 1.02, 0);
    if (f.dist < 240) {
      panel(p, q, h / 2, 0.41, width, 0.13, trim);
      panel(p, q, h / 2, 0.42, 0.094, h / 2 - 0.46, trim);
    }
  }
}

function doubleHung(f, p, x, y, width, h, count = 1) {
  const spacing = width + 0.43, w = spacing * count;
  p.box(x, y + h + 0.22, 0.14, w + 0.44, 0.61, 0.23, lintel);
  if (f.fine) {
    const n = Math.round(w / 0.36);
    for (const a of centres(n, x, w / n))
      panel(p, a, y + h + 0.23, 0.294, 0.044, 0.56, 0xc38369);
  }
  p.box(x, y - 0.2, 0.085, w + 0.13, h + 0.43, 0.19, trim);
  for (const a of centres(count, x, spacing)) {
    p.glass(a, y, 0.23, width, h, 0);
    if (f.dist > 385) continue;
    panel(p, a, y + h * 0.49, 0.32, width + 0.07, 0.143, trim);
    if (f.fine) {
      for (const u of pair) {
        panel(p, a + u * width / 6, y + h / 2, 0.29, 0.061, h / 2, light);
        p.box(a + u * (width / 2 + 0.11), y - 0.12, 0.24, 0.14, h + 0.25, 0.14, jamb);
      }
      panel(p, a, y + 0.76 * h, 0.31, width, 0.065, light);
    }
  }
  ledge(p, x, y - 0.49, w + 0.43, 0.34, limestone);
}

function rainPipe(p, x, h) {
  p.box(x, -0.16, 0.37, 0.23, h - 1.49, 0.28, 0x4c3e35);
  p.box(x, h - 1.23, 0.97, 1.74, 0.27, 0.27, 0x4c3e35, -0.79, Math.PI / 2);
  for (const y of [3.41, 11.23]) p.box(x, y, 0.39, 0.39, 0.12, 0.31, copper);
}

function north(f, p, single) {
  const { w, h } = f, x = w / 2;
  if (!f.base && w > 10 && w < 11 && h < 11) {
    porch(f, p, single);
    return;
  }
  if (f.base > 12) {
    eaves(f, p);
    doubleHung(f, p, x, single ? 0.58 : 0.27, 2.74, h - (single ? 1.85 : 1.61));
    return;
  }
  if (w < 8 || h < 11) return;
  eaves(f, p);
  const n = single ? 2 : w > 28 ? 4 : 3;
  for (const a of centres(n, x, w / n))
    doubleHung(f, p, a, single ? 13.49 : 12.24, 2.79, single ? 4.34 : 5.09);
  if (n === 4) {
    rainPipe(p, x, h);
    for (const a of pair) {
      doubleHung(f, p, x + a * 10.44, 3.59, 2.92, 5.56);
      doubleHung(f, p, x + a * 4.56, 3.59, 2.34, 5.56, 2);
    }
  } else {
    for (const a of centres(n, x, w / n))
      doubleHung(f, p, a, 3.51, 2.95, single ? 5.18 : 5.68);
    if (!single) rainPipe(p, f.X > -3600 ? 0.93 : w - 0.93, h);
  }
}

function secondary(f, p, single) {
  const { bearing, w, h } = f, x = w / 2;
  const east = bearing > 100 && bearing < 116;
  const rear = bearing > 189 && bearing < 205;
  if (h < 12 && f.base === 0) {
    if (w < 4.3 && h < 10.4 && !rear && (east || bearing > 275)) {
      f.omit = true;
      return;
    }
    if (w < 5.61) return;
    if (!single && w > 11 && w < 12.1 && east) {
      // The shallow east vestibule and its adjoining flight, at the
      // mapped end of the walk in the 2016 photographs.
      p.box(x, 0.35, 0.26, w, 9.17, 0.6, brickRed);
      doorway(offset(p, 0, 0, 0.56), f, x + 1.08, 1.07, 3.87, 7.46, trim, jamb);
      p.glass(x + 1.08, 6.59, 1.02, 2.92, 1.58, 0);
      p.box(x + 1.08, -0.48, 0.91, 5.78, 1.55, 2.1, stone);
      p.box(x + 1.08, -0.48, 2.68, 5.78, 0.96, 1.66, limestone);
    } else if (rear && w < 8) {
      doorway(p, f, x, 0.49, 3.33, 7.58, jamb);
    } else if (w > 7.6) doubleHung(f, p, x, 2.31, 2.04, 3.91, w > 10.9 ? 3 : 2);
    ledge(p, x, h - 0.42, w + 1.17, 0.47, trim, 1.62);
    return;
  }
  if (w < 5.79) {
    if (h > 18) eaves(f, p);
    return;
  }
  eaves(f, p);
  if (f.base > 5) {
    doubleHung(f, p, x, Math.max(0.49, h - 6.54), 2.79, 4.87);
    return;
  }
  const count = Math.max(1, Math.round(w / (rear ? 8.39 : 9.67)));
  for (const [i, a] of centres(count, x, w / count).entries()) {
    doubleHung(f, p, a, 12.51, 2.75, 4.74);
    if (rear && w > 46 && (i === 2 || i === 3)) {
      if (i === 2) doubleHung(f, p, x, 3.62, 2.47, 5.57, 3);
    } else doubleHung(f, p, a, 3.7, 2.87, 5.51);
  }
  if (w > 28) rainPipe(p, w - 0.97, h);
}

const brickRed = 0x904635;

export function draw(f, p) {
  const single = f.row === 8615;
  if (f.front) roofscape(f, p, single);
  if (f.base > 20) dormer(f, p);
  else if (f.bearing > 12 && f.bearing < 24) north(f, p, single);
  else secondary(f, p, single);
  return true;
}
