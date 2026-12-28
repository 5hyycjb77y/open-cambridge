// John Merrill House. The district inventory identifies the centre
// gable and brackets. Its plate of No. 12 is a local trim reference.
// No. 9's T-plan, unequal porch, roof elevations and stacks are its own.
import { centres, pair } from "../district-harvard-stone.mjs";
import { arc, arched, archTrim, rail } from "../district-stonework.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const body = 0xcac6b4, white = 0xebe6d8, light = 0xf1eddd, grey = 0xb8b3a7;
const deep = 0x514944, stone = 0x90897d, green = 0x293c34, leaf = 0x394e43;
const lead = 0x545963, zinc = 0x808481, slate = 0x605e5f, red = 0x944d3a;
const clay = 0xb16246, iron = 0x2f3636, pane = 0x34414a, brass = 0xc8a364;

export const studies = {
  8906: site(8906, "John Merrill House · 9 Kirkland Place", "shingle", body, null,
    3, 75.82, 11.13, { seams: true, minW: 2.15, minH: 4, groundSection: true }),
};

function sill(p, x, y, w) {
  p.box(x, y - 0.58, 0.11, w + 0.46, 0.31, 0.27, grey);
  p.box(x, y - 0.39, 0.18, w + 0.95, 0.23, 0.61, light);
}

function shutters(f, p, x, y, w, h) {
  const width = w * 0.48;
  for (const s of pair) {
    const a = x + s * (w / 2 + width / 2 + 0.33);
    p.box(a, y - 0.13, 0.097, width, h + 0.24, 0.19, green);
    if (f.dist > (f.mobile ? 116 : 224)) continue;
    for (const b of [y + 0.05, y + h / 2 + 0.13])
      panel(p, a, b, 0.215, width - 0.31, h / 2 - 0.21, leaf);
    if (f.fine && f.dist < (f.mobile ? 67 : 109)) {
      const n = Math.round(h / 0.24);
      for (const b of centres(n, y + h / 2, h / n))
        panel(p, a, b, 0.252, width - 0.31, 0.06, green);
    }
  }
}

function sash(f, p, x, y, w, h, shutter = true, hood = false, panes = 3) {
  panel(p, x, y - 0.26, 0.048, w + 0.68, h + 0.62, deep);
  p.box(x, y - 0.18, 0.123, w + 0.49, h + 0.38, 0.22, white);
  p.glass(x, y, 0.27, w, h, 1);
  p.box(x, y + h / 2 - 0.08, 0.319, w + 0.11, 0.176, 0.16, white);
  if (f.dist < (f.mobile ? 152 : 285)) {
    for (let i = 1; i < panes; i++) panel(p, x + w * (i / panes - 0.5), y, 0.341, 0.066, h, light);
    if (h > 3.7) for (const t of [0.25, 0.75]) panel(p, x, y + h * t, 0.361, w, 0.069, light);
  }
  sill(p, x, y, w);
  if (shutter) shutters(f, p, x, y, w, h);
  const top = y + h + 0.29;
  p.box(x, top, 0.14, w + 0.83, 0.34, 0.49, white);
  if (hood) {
    const r = w / 2 + 0.71;
    p.form([[x - r, top + 0.34], [x, top + 1.11], [x + r, top + 0.34]], 0.285, grey);
    for (const s of pair) rail(p, x, top + 1.11, x + s * r, top + 0.31, 0.26, 0.195, 0.62, light);
  } else p.box(x, top + 0.29, 0.19, w + 1.12, 0.18, 0.55, light);
}

function attic(f, p, x, y, r, h) {
  arched(p, x, y + h, 0.085, r + 0.27, r + 0.34, y - 0.23, deep);
  arched(p, x, y + h, 0.12, r, r + 0.11, y, pane);
  archTrim(p, x, y + h, 0.242, r, r + 0.1, 0.25, white);
  for (const s of pair) {
    p.box(x + s * (r + 0.12), y, 0.147, 0.25, h, 0.27, white);
    panel(p, x + s * r / 3, y, 0.218, 0.077, h, white);
  }
  panel(p, x, y + h - 0.11, 0.251, 2 * r, 0.17, white);
  for (const [a, b] of arc(x, y + h, r, r + 0.1, 4).slice(1, -1))
    rail(p, x, y + h, a, b, 0.217, 0.075, 0.074, white);
  sill(p, x, y, r * 2);
}

function foot(p, x, w, h = 3.21) {
  p.box(x, -0.41, 0.047, w, h + 0.32, 0.29, stone);
  p.box(x, h - 0.16, 0.12, w + 0.12, 0.26, 0.41, grey);
  p.box(x, h + 0.03, 0.123, w + 0.05, 0.26, 0.36, white);
  for (let y = h - 1.06; y > 0.09; y -= 0.91) panel(p, x, y, 0.214, w, 0.036, 0x797569);
}

function corbel(f, p, x, top) {
  const y = top - 0.29;
  p.box(x, y - 1.81, 0.231, 0.43, 1.81, 0.53, white);
  p.box(x, y - 0.48, 0.52, 0.47, 0.36, 1.27, light);
  p.box(x, y - 0.82, 0.434, 0.29, 0.39, 0.84, grey);
  if (!f.fine) return;
  for (const s of pair) {
    const a = x + s * 0.18;
    p.form([[a, y - 1.85, 0.31], [a, y - 1.71, 0.56], [a, y - 1.12, 0.64],
      [a, y - 0.81, 0.83], [a, y - 0.62, 1.06], [a, y - 0.31, 1.12],
      [a, y - 0.31, 0.25]], 0, light, "side");
  }
}

function eave(f, p, a, b, top, n) {
  const x = (a + b) / 2, w = b - a;
  p.box(x, top - 1.22, 0.12, w, 0.85, 0.37, white);
  p.box(x, top - 0.59, 0.39, w + 0.18, 0.38, 1.34, grey);
  p.box(x, top - 0.33, 0.49, w + 0.58, 0.31, 1.58, light);
  p.box(x, top - 0.04, 0.53, w + 0.79, 0.16, 1.69, lead);
  if (n >= 2) for (const c of centres(n, x, (w - 1.6) / (n - 1))) corbel(f, p, c, top);
}

function gable(f, p, a, y, x, peak, b, t) {
  for (const [u, v] of [[a, y], [b, t]]) {
    rail(p, u, v - 0.61, x, peak - 0.61, 0.27, 0.87, 0.78, white);
    rail(p, u, v - 0.16, x, peak - 0.16, 0.54, 0.32, 1.27, grey);
    rail(p, u, v + 0.064, x, peak + 0.064, 0.56, 0.17, 1.34, slate);
    corbel(f, p, u + Math.sign(x - u) * 0.79, v + 0.11);
  }
  corbel(f, p, x, peak - 0.46);
}

function porch(f, p) {
  // The backs of the two visible right and left returns are 5.89 ft
  // behind the hipped porch. Pull only this one illustrated wall back.
  const x = f.w / 2;
  f.recess = 5.89;
  p.box(x, -0.38, -2.43, 11.19, 3.58, 6.99, stone);
  p.box(x, 3.1, -2.41, 11.37, 0.29, 7.16, grey);
  for (let j = 0; j < 5; j++) {
    const y = 2.81 - 0.574 * j, d = 1.47 + j * 0.692;
    p.box(x, -0.39, d, 10.11, y + 0.31, 0.72, stone);
    p.box(x, y - 0.14, d + 0.041, 10.24, 0.16, 0.79, 0xb5aea1);
  }
  p.box(x, 13.68, -2.86, 11.24, 1.24, 6.18, white);
  p.box(x, 14.31, -2.71, 11.65, 0.51, 6.57, grey);
  p.box(x, 14.87, -2.74, 11.89, 0.34, 6.76, light);
  p.box(x, 15.14, -2.71, 12.07, 0.18, 6.95, lead);
  for (const s of pair) {
    const a = x + s * 4.74;
    p.box(a, 3.36, -0.32, 1.26, 0.31, 1.3, light);
    p.box(a, 3.66, -0.32, 1.08, 1.91, 1.09, white);
    p.box(a, 5.51, -0.32, 1.23, 0.23, 1.24, grey);
    p.box(a, 5.71, -0.32, 0.79, 7.36, 0.79, white);
    panel(p, a, 6.19, 0.098, 0.46, 6.3, grey);
    panel(p, a, 6.29, 0.135, 0.31, 6.1, white);
    p.box(a, 12.99, -0.32, 1.04, 0.47, 1.09, grey);
    p.box(a, 13.42, -0.32, 1.34, 0.32, 1.39, light);
    p.box(a, 3.36, -5.73, 0.89, 10.33, 0.53, white);
    const side = corner(p, a - s * 0.28, 0, -1);
    for (const d of [0.71, 3.83]) {
      const low = d < 1 ? 2.79 : 0.45;
      side.column(d, low, 0, 0.104, 3.32, iron);
    }
    rail(side, 0.62, 6.13, 3.83, 3.71, 0, 0.147, 0.157, iron);
    side.box(0.06, 6.06, 0, 1.22, 0.16, 0.18, iron);
  }
  const back = offset(p, x, 0, -5.89);
  back.box(0, 3.29, 0.084, 7.39, 9.87, 0.21, deep);
  back.box(0, 3.38, 0.19, 7.12, 9.59, 0.32, white);
  back.box(0, 3.39, 0.364, 4.12, 8.16, 0.27, green);
  for (const s of pair) {
    back.glass(2.73 * s, 5.25, 0.425, 0.82, 5.93, 1);
    back.glass(s * 0.89, 6.55, 0.542, 1.37, 4.26, 1);
    panel(back, s * 0.89, 3.94, 0.52, 1.39, 2.13, leaf);
    if (f.fine) for (const y of [6.42, 7.66, 8.9, 10.14])
      panel(back, s * 2.73, y, 0.498, 1, 0.091, light);
  }
  back.column(1.68, 6.01, 0.61, 0.156, 0.59, brass);
  back.glass(0, 11.76, 0.41, 6.31, 0.96, 1);
  for (const a of centres(3, 0, 1.58)) panel(back, a, 11.71, 0.481, 0.094, 1.05, white);
}

function main(f, p) {
  const q = offset(p, 0, 0, -5.89);
  for (const [x, w] of [[-8.03, 15.98], [19.32, 16.47]]) {
    foot(q, x, w);
    sash(f, q, x, 5.82, 3.39, 6.76, true, true);
    sash(f, q, x, 17.62, 3.31, 5.91);
    panel(q, x, 0.71, 0.24, 2.86, 1.72, deep);
    q.glass(x, 0.87, 0.27, 2.51, 1.39, 1);
  }
  sash(f, q, 5.92, 17.74, 3.21, 5.78);
  attic(f, q, 6.35, 26.19, 1.33, 2.46);
  eave(f, q, -16.03, -2.15, 27.47, 4);
  eave(f, q, 13.53, 27.62, 27.47, 4);
  gable(f, q, -2.15, 27.47, 6.35, 32.81, 13.53, 27.47);
  for (const x of [-15.71, 27.28]) q.box(x, 3.12, 0.109, 0.72, 23.74, 0.351, white);
}

function stack(f, p, x, z, w, d, low, h) {
  p.box(x, low, z, w, h - low - 0.59, d, red);
  p.box(x, h - 0.98, z, w + 0.24, 0.43, d + 0.23, clay);
  p.box(x, h - 0.56, z, w + 0.43, 0.44, d + 0.39, red);
  p.box(x, h - 0.14, z, w + 0.5, 0.18, d + 0.47, grey);
  p.box(x, h + 0.048, z, w - 0.42, 0.071, d - 0.39, deep);
  if (f.fine) for (let y = low + 0.27; y < h - 1; y += 0.29)
    panel(p, x, y, z + d / 2 + 0.03, w, 0.041, 0xbe866f);
}

function rooftop(f, p) {
  slateRoof(f, p, 0.49, slate, zinc, 10);
  // Sparse returns tagged as vegetation align with stack shadows
  // in three orthophotos. No height override on the recorded solid.
  stack(f, p, 0.24, -19.18, 2.69, 1.88, 33.3, 41.29);
  stack(f, p, 10.87, -19.18, 2.95, 1.95, 33.29, 42.29);
  stack(f, p, 6.39, -39.55, 3.28, 1.88, 33.21, 41.72);
  stack(f, p, 5.04, -63.68, 2.23, 2.27, 13.22, 23.42);
  if (f.dist > (f.mobile ? 199 : 362)) return;
  // Follow the south slope of the return to its single small rooflight.
  for (const [w, h, lift, color] of [[3.02, 2.72, 0.32, lead], [2.54, 2.37, 0.41, pane]]) {
    const pt = (s, t) => {
      const x = 1.94 + s * w / 2;
      return [x, 35.04 - (6.36 - x) * 0.572 + lift, -27.56 + t * h / 2];
    };
    p.form([pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)], 0, color, "plan");
  }
}

function end(f, p) {
  const ridge = f.bearing > 100 && f.bearing < 200 ? 12.88 : 13.18;
  const x = f.w / 2;
  foot(p, x, f.w);
  for (const a of [0.33, f.w - 0.33])
    p.box(a, 3.17, 0.105, 0.72, 23.72, 0.34, white);
  for (const a of [6.39, 19.52]) {
    sash(f, p, a, 5.84, 3.27, 6.72);
    sash(f, p, a, 17.62, 3.26, 5.91);
  }
  gable(f, p, 0, 27.47, ridge, 35.04, f.w, 27.47);
  attic(f, p, ridge, 26.96, 1.47, 3.17);
}

function deck(f, p) {
  const w = f.w, x = w / 2;
  foot(p, x, w, 2.96);
  for (const a of [3.57, 12.94]) sash(f, p, a, 5.76, 2.79, 5.61, false);
  p.box(x, 14.53, 0.11, w, 1.31, 0.45, white);
  p.box(x, 15.71, 0.29, w + 0.61, 0.41, 0.91, grey);
  p.box(x, 16.08, -1.22, w + 0.39, 0.13, 3.36, lead);
  // The upper rail returns to the taller wall behind the deck.
  p.box(x, 18.07, 0.15, w + 0.39, 0.18, 0.31, light);
  p.box(x, 16.42, 0.15, w + 0.07, 0.14, 0.19, white);
  for (const a of [0, x, w]) p.box(a, 16.05, 0.15, 0.33, 2.44, 0.33, white);
  p.box(w, 18.06, -1.25, 0.26, 0.19, 2.89, light);
  if (f.dist < (f.mobile ? 194 : 320)) for (const a of centres(29, x, w / 29))
    p.box(a, 16.51, 0.15, 0.123, 1.59, 0.121, white);
}

function ell(f, p) {
  const w = f.w, x = w / 2;
  if (!f.base && w < 3.5 && f.h > 25) {
    eave(f, p, 0, w, f.h, 2);
    p.box(w - 0.29, 0.12, 0.16, 0.58, 25.19, 0.36, white);
    foot(p, x, w);
  } else if (f.base > 16 && w > 15) {
    for (const a of [4.08, 12.46]) sash(f, p, a, 1.05, 2.95, 5.25, false);
    eave(f, p, 0, w, f.h, 4);
  } else if (!f.base && w > 19 && f.h > 24) {
    foot(p, x, w);
    for (const a of [4.81, 15.09]) {
      sash(f, p, a, 5.69, 3.03, 6.14);
      sash(f, p, a, 17.23, 3.01, 5.35);
    }
    eave(f, p, 0, w, f.h, 5);
  } else if (!f.base && w > 8 && f.h < 13) {
    foot(p, x, w, 1.34);
    const n = w > 20 ? 3 : w > 12 ? 2 : 1;
    for (const a of centres(n, x, w / n)) sash(f, p, a, 3.49, 2.62, 4.26, false, false, 2);
    eave(f, p, 0, w, f.h, 0);
  } else if (!f.base && f.h > 25 && w > 9) {
    sash(f, p, x, 6.11, 2.98, 5.74, false);
    sash(f, p, x, 17.25, 2.92, 4.98, false);
  }
}

export function draw(f, p) {
  const { base, w, h } = f;
  if (f.front) {
    porch(f, p);
    main(f, p);
    rooftop(f, p);
  } else if (!base && w > 5.8 && w < 6 && Math.abs(h - 15.17) < 0.06) f.omit = true;
  else if (!base && w > 26 && h > 26) end(f, p);
  else if (!base && Math.abs(h - 16.12) < 0.04 && w > 16) deck(f, p);
  else if (!(f.bearing > 70 && f.bearing < 80)) {
    ell(f, p);
    if (!base && w > 9.4 && w < 9.8 && f.bearing > 250) {
      // The 32 ft rear gable is split over four wall frames by the low wing.
      gable(f, p, -22.54, 25.93, -6.36, 35.04, w, 25.93);
      p.box(-6.36, 26.67, 0.037, 2.58, 3.79, 0.22, white);
      panel(p, -6.36, 26.93, 0.18, 2.09, 3.28, lead);
      for (let j = 0; j < 11; j++)
        p.box(-6.36, 26.97 + j * 0.29, 0.217, 2.15, 0.14, 0.19, grey);
    }
  }
  return true;
}
