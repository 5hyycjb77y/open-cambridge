// 79 Garden Street. Entrance block of the old Gray Herbarium and the
// long wing with pale panels, divided lights and wall-mounted coolers.
import { centres, iron, pair, rail, white } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { corner, panel } from "./panels.mjs";

const brick = 0x984934, header = 0x843c2a, grout = 0xb2765e, shadow = 0x56291e;
const pale = 0xe0cfaa, brown = 0x76593f, trim = 0xc6af8c, sandstone = 0xbaa07a;
const ivory = 0xece3cd, granite = 0xa69b8a, scarlet = 0x641f2a;
const frame = 0xedead8, sill = 0xcac1ae, coping = 0xdddcd1, aluminum = 0xb3b0a9;
const foundation = 0x92826c, inset = 0x322b28;
const lobby = 4.23, landing = 2.43, slab = 31.41;

export const studies = {
  10624: site(10624, "Kittredge Hall", "brick", brick, 0xd4d2ca, 2, 146.4, 35.77,
    { minW: 3, minH: 7.1 }),
};

function bond(f, p, x, y, d, w, h) {
  if (!f.fine) return;
  const n = Math.ceil(w / 0.68);
  for (let j = 1; j < h / 0.255; j++) {
    panel(p, x, y + j * 0.255, d, w, 0.023, grout);
    if (f.dist > 105) continue;
    for (const u of centres(n - (j % 2), x, w / n))
      panel(p, u, y + (j - 1) * 0.255, d, 0.023, 0.251, grout);
  }
}

function headerCourse(f, p, x, y, w, key = true) {
  p.box(x, y, 0.092, w, 0.86, 0.22, header);
  if (f.fine) for (const a of centres(Math.round(w / 0.31), x, 0.31))
    panel(p, a, y, 0.216, 0.029, 0.86, grout);
  if (key) {
    p.form([[x - 0.22, y], [x + 0.22, y], [x + 0.32, y + 1.06], [x - 0.32, y + 1.06]],
      0.27, pale);
  }
}

function light(f, p, x, y, w, h, bars = 1, reveal = 0) {
  const glass = reveal + 0.26;
  if (f.dist < 389) panel(p, x, y - 0.27, reveal + 0.082, w + 0.6, h + 0.53, inset);
  p.box(x, y - 0.19, reveal + 0.128, w + 0.38, h + 0.37, 0.19, frame);
  p.glass(x, y, glass, w, h, 0);
  if (f.dist > 325) return;
  for (const a of centres(bars, x, w / (bars + 1)))
    panel(p, a, y, glass + 0.06, 0.103, h, white);
  p.box(x, y + h * 0.49, glass + 0.082, w + 0.17, 0.144, 0.139, white);
  if (f.fine) for (const a of pair)
    p.box(x + a * (w / 2 + 0.13), y - 0.09, glass, 0.182, h + 0.22, 0.18, sill);
}

function opening(f, p, x, level, hi = false) {
  const y = [8.15, 18.41, 28.68][level];
  const h = [6.03, 5.89, 4.36][level], w = hi ? 3.48 : 3.72;
  light(f, p, x, y, w, h);
  p.box(x, y - 0.54, 0.236, w + 0.87, 0.49, 0.69, pale);
  if (level < 2) headerCourse(f, p, x, y + h + 0.25, w + 0.63);
  if (level === 1)
    p.box(x, y + h + 1.71, 0.143, 4.38, 0.59, 0.39, trim);
}

function basement(f, p, x, vent) {
  p.box(x, 0.72, 0.184, 4.19, 3.12, 0.18, inset);
  if (vent) {
    if (f.dist < 291) for (const v of centres(8, 2.16, 0.345))
      p.box(x, v, 0.32, 3.74, 0.226, 0.27, aluminum);
  } else {
    light(f, p, x, 1.03, 3.62, 2.54, 1, 0.18);
    p.box(x, 0.64, 0.32, 4.31, 0.28, 0.59, granite);
  }
}

function portal(f, p, x) {
  // The photographed surround continues up to the second-floor window.
  const wood = 0x592128;
  p.box(x, lobby, 0.21, 7.43, 11.82, 0.49, inset);
  p.box(x, lobby, 0.47, 5.99, 8.69, 0.23, wood);
  p.glass(x, 13.08, 0.54, 5.57, 2.42, 3);
  p.box(x, 12.68, 0.57, 6.12, 0.34, 0.23, brown);
  p.box(x, 15.64, 0.49, 6.71, 1.49, 0.84, sandstone);
  p.box(x, 17.07, 0.58, 7.87, 0.37, 1.17, brown);
  p.box(x, 17.49, 0.62, 10.88, 0.43, 1.38, trim);
  p.box(x, 17.9, 0.55, 9.21, 0.46, 1.21, pale);
  if (f.dist < 248) {
    p.sign(x, 15.86, 0.947, 5.74, 0.91, "KITTREDGE HALL", sandstone, 0x412e23);
    for (const a of centres(18, x, 0.43))
      p.box(a, 17.18, 1.06, 0.245, 0.31, 0.36, pale);
  }
  for (const [a, width] of [[x - 0.64, 3.96], [x + 2.21, 1.27]]) {
    p.box(a, lobby + 0.14, 0.628, width, 8.17, 0.14, scarlet);
    for (const [y, h] of [[4.61, 3.19], [8.94, 2.87]])
      p.glass(a, y, 0.73, width - 0.59, h, 3);
  }
  p.box(x + 1.07, 7.66, 0.87, 0.125, 1.28, 0.21, 0xb69860);
  for (const s of pair) {
    const a = x + s * 3.91;
    p.box(a, lobby, 0.42, 1.53, 12.22, 0.88, sandstone);
    p.box(a, lobby - 0.13, 0.46, 1.75, 1.09, 1, trim);
    p.box(a, 16.34, 0.56, 1.78, 0.45, 1.06, trim);
    p.box(a, 16.83, 0.52, 2.13, 0.59, 1.26, pale);
    p.box(x + s * 2.67, 18.23, 0.25, 0.98, 7.26, 0.57, sandstone);
    p.form([[x + s * 2.91, 18.19], [x + s * 4.16, 18.19],
      [x + s * 3.47, 19.14], [x + s * 3.11, 20.49], [x + s * 2.91, 23.53]],
      0.39, sandstone);
    if (f.fine) {
      for (const u of centres(4, a, 0.31))
        panel(p, u, 5.72, 0.884, 0.074, 10.39, brown);
      p.box(a, 16.54, 1.18, 1.02, 0.48, 0.13, sandstone);
    }
  }
  p.box(x, 24.69, 0.45, 6.4, 0.74, 0.55, trim);
  p.box(x, 25.41, 0.36, 6.14, 0.32, 0.66, pale);
  p.box(x - 4.19, 8.84, 0.94, 0.46, 0.86, 0.2, scarlet);
  light(f, p, x, 18.63, 3.65, 5.81, 1, 0.16);
}

function stair(f, p, x) {
  const lower = f.rise?.(x, 24.68) ?? -3.92;
  const bottom = lower - 0.81;
  const flight = (d, top, end, foot, count, width) => {
    const tread = (end - d) / count, rise = (top - foot) / count;
    for (let i = 0; i < count; i++) {
      const nose = d + (i + 1) * tread, y = top - i * rise;
      p.box(x, bottom, nose - tread / 2, width, y - bottom, tread + 0.023, i % 2 ? trim : granite);
      if (f.fine) p.box(x, y - 0.13, nose, width + 0.04, 0.12, 0.08, pale);
    }
    for (const s of pair) {
      const q = corner(p, x + s * (width / 2 - 0.25), 0, -1);
      rail(q, d, top + 2.99, end, foot + 2.99, 0, 0.129, 0.145, iron);
      for (const t of [0.031, 0.56, 0.976])
        q.box(d + (end - d) * t, top - (top - foot) * t - 0.18,
          0, 0.131, 3.21, 0.139, iron);
    }
  };
  p.box(x, bottom, 1.45, 9.91, lobby - bottom, 2.96, header);
  p.box(x, lobby - 0.23, 1.45, 10.11, 0.23, 3.12, trim);
  flight(2.97, lobby, 6.61, landing, 3, 9.91);
  p.box(x, bottom, 10.37, 12.47, landing - bottom, 7.57, brick);
  p.box(x, landing - 0.19, 10.37, 12.49, 0.19, 7.6, brick);
  flight(14.13, landing, 24.66, lower, 11, 8.15);
  for (const s of pair) {
    const a = x + s * 5.38;
    const q = corner({ ...p, form: p.object ?? p.form }, a, 0, -1);
    // Cheek walls taper toward the existing free-standing brick returns.
    const d = 23.71;
    const top = landing + 2.03, low = lower + 2.63;
    q.box(9.74, bottom, 0, 9.27, top - bottom, 2.31, brick);
    q.box(9.74, top - 0.03, 0, 9.41, 0.27, 2.44, sandstone);
    q.box(14.13, bottom, 0, 2.07, top - bottom, 2.44, header);
    q.box(14.14, top - 0.12, 0, 2.41, 0.48, 2.54, trim);
    q.box(d, bottom, 0, 1.85, low - bottom, 2.41, header);
    q.box(d, low - 0.29, 0, 2, 0.36, 2.62, trim);
    for (const v of pair)
      q.form([[14.39, bottom], [d, bottom], [d, low], [14.39, top]], v * 1.12, brick);
    rail(q, 14.4, top + 0.04, d, low + 0.12, 0, 0.32, 2.37, sandstone);
    if (f.fine) {
      // Keep these marks at the height of the steps on the slope.
      const face = -s;
      const side = face * 1.139;
      for (let i = 0; i < 22; i++) {
        const y = top - 0.14 - i * 0.34, end = Math.min(22.79, 14.39 + i * 0.53);
        panel(q, (end + 15.16) / 2, y, side, Math.max(0.09, end - 15.16), 0.042, grout);
        panel(q, 9.17, y, face * 1.174, 8.14, 0.042, grout);
        if (f.dist < (f.mobile ? 39 : 89)) {
          for (let z = 5.23 + (i % 2) * 0.42; z < end - 0.17; z += 0.86)
            panel(q, z, y, z < 13.28 ? face * 1.176 : side, 0.035, 0.32, grout);
        }
      }
    }
    if (s < 0) {
      p.column(a, top + 0.28, 13.97, 0.228, 4.67, iron);
      for (const [lift, dia, height] of [[4.68, 0.51, 0.23], [4.88, 0.79, 0.24],
        [5.06, 0.92, 0.46], [5.52, 0.66, 0.17]])
        p.column(a, top + lift, 13.97, dia, height, ivory);
    }
  }
}

function cornice(f, p, y, paleBand, teeth) {
  const { w } = f, x = w / 2;
  p.box(x, y - 0.31, 0.36, w + 0.73, 0.36, 0.95, brown);
  p.box(x, y, 0.46, w + 1.14, 0.66, 1.11, paleBand ? trim : aluminum);
  p.box(x, y + 0.61, 0.54, w + 1.46, 0.31, 1.45, paleBand ? pale : frame);
  p.box(x, y + 0.88, 0.51, w + 1.58, 0.14, 1.58, paleBand ? brown : 0x63756c);
  const a = teeth ? y - 0.87 : y - 2.62;
  p.box(x, a, 0.14, w + 0.45, 0.48, 0.55, teeth ? shadow : header);
  if (f.fine) {
    const pitch = teeth ? 0.619 : 0.55;
    for (const t of centres(Math.round(w / pitch), x, pitch))
      p.box(t, a, 0.41, pitch * 0.56, teeth ? 0.62 : 0.39,
        teeth ? 0.45 : 0.34, teeth ? pale : brick);
  }
}

function crest(f, p) {
  const w = f.w, x = w / 2;
  // Front edge returns rise to 39.5, 40.8 and 41.7. The City roof
  // sets its 39.45 ft break slightly back. Cover the slope at the wall.
  for (const [a, y, b] of [[w, 36.83, 39.49], [16.74, 39.44, 40.61], [12.11, 40.54, 41.73]]) {
    p.box(x, y, -0.63, a, b - y, 1.44, brick);
    bond(f, p, x, y, 0.102, a, b - y - 0.36);
    p.box(x, b - 0.38, -0.63, a + 0.31, 0.41, 1.92, coping);
  }
  p.box(x, 38.21, 0.12, 7.25, 1.81, 0.36, trim);
  p.box(x, 38.47, 0.35, 6.64, 1.37, 0.13, sandstone);
}

function mainWall(f, p) {
  const { w } = f, x = w / 2;
  cornice(f, p, 35.72, true, true);
  crest(f, p);
  p.box(x, 27.55, 0.29, w + 0.15, 0.87, 0.63, trim);
  p.box(x, 28.33, 0.31, w + 0.37, 0.14, 0.76, pale);
  for (const a of centres(3, x, 9.9)) {
    opening(f, p, a, 2, true);
    if (a === x) continue;
    for (const i of [0, 1]) opening(f, p, a, i, true);
    basement(f, p, a, true);
  }
  portal(f, p, x);
  stair(f, p, x);
}

function cooler(f, p, x, y) {
  if (f.dist > 294) return;
  p.box(x, y, 0.85, 2.19, 1.52, 1.59, aluminum);
  p.box(x, y + 0.17, 1.67, 1.69, 1.19, 0.15, 0x554f43);
  if (f.fine) for (const u of centres(6, x, 0.26))
    panel(p, u, y + 0.24, 1.76, 0.065, 1.02, 0x8f8b7e);
}

function tallBay(f, p, x, i, overDoor = false) {
  const y = overDoor ? 9.43 : 5.91, w = 3.98;
  p.box(x, y - 0.49, 0.235, w + 0.82, 0.59, 0.69, pale);
  p.box(x, y, 0.13, w + 0.58, 25.58 - y, 0.21, 0x71645b);
  for (const v of [y, 17.89]) {
    const h = v === y && overDoor ? 3.94 : 7.46;
    light(f, p, x, v, w, h, 1, 0.15);
    if (h < 4) continue;
    if (f.dist < 283) panel(p, x, v + 5.56, 0.507, w + 0.12, 0.121, white);
    if (v > 12 ? i !== 3 : i > 0) cooler(f, p, x + (i % 2 ? -0.51 : 0.45), v + 5.86);
  }
  p.box(x, 13.56, 0.27, w + 0.35, 4.09, 0.24, 0xd7d4c5);
  if (f.fine) {
    for (const a of centres(5, x, 0.93))
      p.box(a, 13.53, 0.39, 0.152, 4.19, 0.17, frame);
    for (const v of [13.51, 17.23]) p.box(x, v, 0.37, w + 0.39, 0.37, 0.27, frame);
  }
}

function rearDoor(f, p) {
  // Short canopy over the mapped entrance on the 48.7-foot end.
  const x = 34.35, y = 2.27;
  p.box(x, 7.89, 3.21, 11.25, 0.49, 6.54, 0x66635e);
  p.box(x, 8.33, 3.31, 11.43, 0.16, 6.64, coping);
  p.box(x, y, 0.32, 7.83, 5.69, 0.35, inset);
  for (const a of pair) {
    p.glass(x + a * 1.61, y + 0.52, 0.54, 2.98, 4.82, 3);
    p.box(x + a * 5.17, 1.44, 6.09, 0.23, 6.59, 0.23, iron);
  }
  p.box(x, -0.41, 2.66, 10.94, 2.68, 5.38, granite);
  p.box(x, -0.41, 5.86, 10.94, 2.32, 1.15, sandstone);
  p.box(x + 6.59, 5.24, 0.41, 1.93, 1.71, 0.19, scarlet);
}

function wing(f, p) {
  const { w, bearing } = f, x = w / 2;
  const parking = w > 100;
  const end = w > 48 && w < 49 && bearing > 320;
  const inside = w > 51 && w < 52;
  const lightBand = !parking && !end && !inside;
  cornice(f, p, 28.09, lightBand, false);
  p.box(x, slab - 0.28, 0, w + 0.31, 0.39, 0.9, coping);
  if (w < 8) return;
  if (parking) {
    for (let i = 0; i < 6; i++) tallBay(f, p, 7.28 + i * 9.38, i);
    for (const a of centres(4, 84.27, 9.67)) {
      for (const y of [5.91, 17.89]) {
        light(f, p, a, y, 3.58, 6.93);
        p.box(a, y - 0.49, 0.24, 4.08, 0.43, 0.73, pale);
        headerCourse(f, p, a, y + 7.04, 4.11);
      }
      p.box(a, 27.33, 0.27, 4.47, 0.57, 0.5, trim);
    }
    for (const a of [69.76, 88.9]) cooler(f, p, a, 23.35);
    p.box(63.69, 1.13, 0.32, 0.185, 23.72, 0.19, 0x4f352c);
    p.box(84.99, 24.84, 0.31, 42.65, 0.18, 0.21, 0x4f352c);
    return;
  }
  if (end || inside) {
    for (const [i, a] of centres(5, x, (w - 11.56) / 4).entries()) tallBay(f, p, a, i, end && i === 3);
    if (end) rearDoor(f, p);
    return;
  }
  const n = Math.max(1, Math.round(w / 9.73));
  for (const [i, a] of centres(n, x, w / n).entries()) {
    for (const v of [0, 1]) opening(f, p, a, v);
    if (w < 35 || i % 2 === 0) basement(f, p, a, false);
  }
}

function roof(f, p) {
  // Small measured plant room and two fan banks, referred to the
  // 35.77 foot central face. Keep the white roof and all its steps.
  p.box(28.29, 44.98, -35.69, 5.65, 0.39, 8.64, coping);
  p.box(17.97, 40.91, -39.36, 14.86, 0.17, 19.16, 0xbfbeb8);
  for (const [x, y, d, w, depth, h] of [
    [68.77, slab, -50.23, 9.57, 6.49, 4.71],
    [-13.74, slab, -41.22, 7.36, 6.82, 1.27],
  ]) {
    p.box(x, y - 0.11, d, w, h, depth, aluminum);
    p.box(x, y + h - 0.2, d, w + 0.31, 0.25, depth + 0.34, coping);
    for (const u of pair) {
      const a = x + u * w / 4;
      p.column(a, y + h + 0.05, d, 3.34, 0.21, 0x6d7072);
      p.column(a, y + h + 0.23, d, 2.86, 0.12, 0x43474a);
      if (f.fine) p.column(a, y + h + 0.29, d, 0.58, 0.11, 0x878789);
    }
  }
  for (const [x, z, y] of [[-19.23, -37.11, slab], [-11, -47.7, slab], [-8.32, -37, slab],
    [-7.19, -66, slab], [45.36, -29.13, slab], [74.51, -43.29, slab], [65.86, -36.69, slab]]) {
    p.box(x, y - 0.12, z, 2.83, 0.71, 2.67, 0x757574);
    p.box(x, y + 0.54, z, 3.04, 0.15, 2.88, coping);
  }
}

export function draw(f, p) {
  const { w, h } = f;
  if (f.base) return true;
  const tall = h > 34;
  const top = f.bearing < 320 && f.bearing > 100 && w < 60 ? 4.89 : 2.83;
  p.box(w / 2, -3.98, 0.01, w + 0.16, top + 3.98, 0.24, foundation);
  p.box(w / 2, top, 0.02, w + 0.22, 0.26, 0.46, header);
  if (f.front) {
    mainWall(f, p);
    roof(f, p);
  } else if (tall) {
    cornice(f, p, 35.72, true, true);
    if (w > 16) for (const a of centres(2, w / 2, 10.87))
      for (const i of [0, 1, 2]) opening(f, p, a, i, true);
  } else wing(f, p);
  return true;
}
