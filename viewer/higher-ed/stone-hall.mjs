// Old Quincy. The 2010 envelope has all three levels of slate roofs.
// The renewed openings are read from the 2013 and 2016 photographs.
import { archTrim, arched, rail, roundHead, stroke } from "../district-stonework.mjs";
import { centres, ledge, pair, white, granite, iron, limestone, slate } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { site } from "./site.mjs";
import { panel, offset } from "./panels.mjs";

const brick = 0x964e3c, header = 0x7a4032, dark = 0x392922, chalk = 0xede7d7,
  bronze = 0x574938, pine = 0x79291b, gilding = 0xd0ab62;

export const studies = {
  5969: site(5969, "Stone Hall · Old Quincy", "brick", brick, slate, 4, 294, 84.2,
    { frontBase: 1, minH: 3.6, minW: 2.78, groundSection: true }),
};

// Multi-pane upper sashes and separate side lights in the wider bays.
// A narrow dark reveal separates the warm white casing from the brick.
function opening(f, p, x, y, w, h, wide = false, dormer = false) {
  const near = f.fine && f.dist < (f.mobile ? 70 : 132);
  if (!dormer && f.fine) panel(p, x, y - 0.31, 0.043, w + 0.67, h + 0.6, dark);
  if (f.dist < 392) panel(p, x, y - 0.2, 0.115, w + 0.42, h + 0.41, white);
  p.glass(x, y, 0.185, w, h, 0);
  if (f.dist > 322) return;
  if (wide) for (const s of pair)
    panel(p, x + s * w * 0.294, y, 0.27, 0.21, h, white);
  panel(p, x, y + h * 0.5, 0.254, w, 0.148, white);
  if (!f.fine) return;
  p.box(x, y - 0.39, 0.17, w + 0.78, 0.2, 0.63, limestone);
  if (!dormer) {
    panel(p, x, y + h + 0.31, 0.059, w + 0.65, 0.54, header);
    if (near && f.dist < (f.mobile ? 42 : 90)) {
      const n = Math.round(w / 0.34);
      for (const a of centres(n, x, w / n))
        panel(p, a, y + h + 0.33, 0.101, 0.052, 0.49, 0xae7356);
    }
  }
  for (const a of centres(near ? 3 : 1, x, w * (wide ? 0.142 : 0.25)))
    panel(p, a, y, 0.281, 0.064, h, chalk);
  if (near) {
    const n = h > 6 ? 8 : h < 4 ? 4 : 6;
    for (let i = 1; i < n; i++) if (i !== n / 2)
      panel(p, x, y + h * i / n, 0.274, w, 0.059, chalk);
  }
}

function lantern(p, x, y, z) {
  p.box(x, y + 1.48, z / 2, 0.135, 0.15, z + 0.3, iron);
  p.box(x, y, z, 0.83, 1.25, 0.83, iron);
  for (const a of pair) {
    p.box(x + a * 0.188, y + 0.14, z + 0.425, 0.275, 0.92, 0.063, 0xffe3ae);
    rail(p, x, y + 1.65, x + a * 0.69, y + 1.16, z, 0.16, 1.19, iron);
  }
  p.column(x, y - 0.37, z, 0.19, 0.46, iron);
}

function leaf(f, p, x, y) {
  const w = 3.66;
  p.box(x, y - 0.42, 0.11, w + 0.81, 8.94, 0.39, white);
  p.box(x, y, 0.31, w, 6.82, 0.29, pine);
  arched(p, x, y + 6.89, 0.37, w / 2, 1.31, y + 6.84, 0x2b3131);
  for (let i = 1; i < 6; i++) {
    const a = Math.PI * i / 6;
    stroke(p, x, y + 6.85, x + w / 2 * Math.cos(a), y + 6.88 + 1.38 * Math.sin(a), 0.47, 0.097, chalk);
  }
  archTrim(p, x, y + 6.89, 0.52, w / 2, 1.31, 0.21, white);
  for (const s of pair) {
    p.box(x + s * 0.91, y + 0.43, 0.49, 1.31, 5.92, 0.12, 0x6c241b);
    p.box(x + s * 0.91, y + 2.81, 0.58, 1.4, 0.28, 0.113, pine);
  }
  p.box(x + 1.44, y + 2.91, 0.68, 0.15, 0.7, 0.27, gilding);
  p.box(x, y - 0.63, 0.8, 5.4, 0.65, 2.29, granite);
  if (f.fine) lantern(p, x, y + 8.77, 1.25);
}

// Projecting staff and folded crimson textile. The small gilt motifs
// suggest the banners at normal Walk scale. No sign atlas or image.
function flag(p, x, y) {
  p.box(x, y - 0.32, 0.15, 0.56, 0.67, 0.44, iron);
  p.box(x, y + 2.71, 3.15, 8.56, 0.127, 0.129, iron, 0.75, -Math.PI / 2);
  p.column(x, y + 5.67, 6.27, 0.25, 0.28, gilding);
  const points = [[0, 2.43], [0.32, 3.54], [0.27, 4.28], [-0.18, 5.14], [-0.23, 6]];
  for (let i = 0; i < points.length - 1; i++) {
    const point = (j, t) => {
      const [dx, z] = points[j];
      return [x + dx + t * 0.27, y + z * 0.921 - 0.09 - t * (5.56 + z * 0.15), z];
    };
    p.form([point(i, 0), point(i + 1, 0), point(i + 1, 1), point(i, 1)], 0, i === 2 ? 0xa31326 : 0xbd1631, "side");
    if (i === 1 || i === 2) {
      for (const s of pair) {
        const at = (j, t) => {
          const [u, v, z] = point(j, t);
          return [u + s * 0.055, v, z];
        };
        p.form([at(i, 0.41), at(i + 1, 0.41), at(i + 1, i === 1 ? 0.71 : 0.55),
          at(i, i === 1 ? 0.55 : 0.71)], 0, gilding, "side");
      }
    }
  }
}

function passage(f, p, court) {
  const x = f.w / 2, radius = 4.13, spring = 8.81, rise = 2.35, z = court ? -3.65 : -1.13;
  f.recess = arcade(f, f.base + spring, [
    [-Infinity, x - radius, 0], [x - radius, x + radius, Math.abs(z) + 0.6], [x + radius, Infinity, 0],
  ]);
  arched(p, x, spring, 0.069, radius, rise, spring - 0.28, 0x2b1e18);
  panel(p, x, -0.28, z, radius * 2, spring + 0.36, 0x201d19);
  roundHead(p, x, spring, 0.145, radius, rise, 0.72, header, 0x954c3c, 21);
  p.box(x, -0.33, -0.68, radius * 2, 0.52, 6.78, granite);
  p.box(x, spring - 0.29, z / 2, radius * 2, 0.29, -z, 0x422c22);
  for (const s of pair) {
    p.box(x + s * radius, -0.29, z / 2, 0.26, spring + 0.32, -z + 0.32, header);
    if (f.dist < 305) flag(p, x + s * 5.96, 24.33);
    if (!court && f.fine) {
      p.box(x + s * 2.37, spring + 3.37, 1.31, 4.84, 0.16, 0.25, iron);
      rail(p, x, spring + 4.56, x + s * 2.77, spring + 3.36, 1.29, 0.123, 0.16, iron);
    }
  }
  if (court) return;
  lantern(p, x, spring + 3.29, 1.44);
  panel(p, x - 5.48, 5.28, 0.19, 1.98, 2.21, white);
  p.form([[x - 6.11, 6.96], [x - 4.85, 6.96], [x - 5.04, 6.22], [x - 5.48, 5.92], [x - 5.92, 6.22]], 0.27, bronze);
  for (let i = -10; i <= 10; i++) {
    const a = radius * i / 10.7, height = 9.92 - 1.36 * Math.abs(i / 10);
    p.box(x + a, 0.2, -0.31, i % 5 ? 0.089 : 0.165, spring - 0.48, 0.11, iron);
    if (i === 0 || Math.abs(i) < 9)
      panel(p, x + a, spring - 0.22, 0.16, 0.107, height - spring + 0.51, iron);
  }
  for (const b of [0.45, 2.33, 2.84, 7.47, 7.95, 8.42])
    p.box(x, b, -0.32, radius * 2, 0.11, 0.19, iron);
  for (const s of pair) {
    rail(p, x, spring + 1.22, x + 3.5 * s, spring - 0.08, 0.154, 0.15, 0.16, iron);
    if (f.fine) for (const a of centres(4, x + s * 1.84, 0.87))
      for (const b of [2.47, 7.69])
        archTrim(p, a, b, -0.205, 0.32, 0.26, 0.074, 0x55514b);
  }
}

function cornice(f, p, main) {
  const { h, w } = f, x = w / 2, eave = main ? 33.36 : h - 1.41;
  ledge(p, x, eave - 0.4, w + 0.91, 0.46, limestone, 1.13);
  ledge(p, x, eave + 0.48, w + 2.33, 0.74, chalk, 2.26);
  p.box(x, eave + 0.05, 0.49, w + 1.2, 0.45, 0.99, 0x817666);
  if (f.fine) {
    const n = Math.ceil(w / (f.mobile ? 1.8 : 1.16));
    for (const a of centres(n, x, w / n)) p.box(a, eave, 0.91, 0.48, 0.53, 0.65, white);
  }
  if (!main) return;
  ledge(p, x, h - 0.93, w + 2.1, 1.07, white, 2.25);
  p.box(x, h, 0.052, w + 0.59, 0.36, 1.73, limestone);
  p.box(x, h + 2.02, 0.09, w + 1.05, 0.37, 1.68, white);
  const count = w > 80 ? 9 : 2;
  for (let i = 0; i <= count; i++) {
    const a = 0.64 + (w - 1.28) * i / count;
    p.box(a, h + 0.26, 0.08, 1.54, 1.85, 1.41, limestone);
    if (i === count) continue;
    const dx = (w - 1.28) / count, n = f.fine ? 7 : 5;
    for (const u of centres(n, a + dx / 2, (dx - 1.38) / n)) {
      p.box(u, h + 0.27, 0.073, 0.33, 1.86, 0.51, white);
      if (f.fine) p.box(u, h + 0.64, 0.07, 0.56, 0.66, 0.6, white);
    }
  }
}

function attic(f, p) {
  const { h, w, base } = f, x = w / 2, peak = h + base;
  if (peak > 56) {
    // Three different chimney heights. Do not turn the short stacks
    // on the returns into dormer windows.
    p.box(x, h - 1.04, 0.11, w + 0.55, 0.43, 0.61, header);
    p.box(x, h - 0.54, 0.17, w + 0.89, 0.42, 0.86, 0x824531);
    p.box(x, h - 0.19, 0.203, w + 1.11, 0.22, 1.03, granite);
    return;
  }
  const gable = peak > 50;
  f.kind = "wood";
  f.tone = gable ? chalk : 0xd7d0c2;
  const height = Math.min(h - 0.96, gable ? 4.83 : 4.39);
  if (w >= 3.2) {
    opening(f, p, x, h - height - 0.52, Math.min(3.51, w - 1.12), height, false, true);
    ledge(p, x, h - 0.24, w + 0.76, 0.36, white, 0.86);
  }
  if (gable) {
    p.form([[-0.32, h], [x, h + 1.74], [w + 0.32, h]], 0.11, limestone);
    for (const s of pair) {
      rail(p, x, h + 1.78, x + s * (x + 0.36), h - 0.03, 0.22, 0.24, 0.7, white);
      rail(p, x, h + 1.99, x + s * (x + 0.51), h + 0.18, 0.22, 0.17, 0.96, slate);
    }
  }
}

function facade(f, p) {
  const { w, h, bearing } = f, main = h > 40, centre = w > 80;
  const court = bearing > 100 && bearing < 130, lawn = bearing > 196 && bearing < 210 && w > 50;
  const n = centre ? 9 : w > 72 ? 9 : w > 53 ? 6 : w > 33 ? 4 : w > 28 ? 3 : 1;
  const pitch = centre ? 9.47 : (w - 1.85) / n, mid = w / 2;
  cornice(f, p, main);
  p.box(mid, -0.83, 0.1, w + 0.52, 1.76, 0.49, 0x765443);
  ledge(p, mid, 0.81, w + 0.47, 0.29, granite);
  for (const y of [11.85, 22.69]) {
    p.box(mid, y, 0.076, w + 0.35, 0.27, 0.36, header);
    if (f.fine) p.box(mid, y + 0.21, 0.132, w + 0.51, 0.114, 0.43, 0xa86449);
  }
  for (let k = 0; k < (main ? 4 : 3); k++) {
    const y = [3.07, 14.17, 24.87, 36.02][k], height = [6.64, 6.42, 6.27, 6.06][k];
    for (const [j, x] of centres(n, mid, pitch).entries()) {
      if (!k && centre && j === 4) passage(f, p, court);
      else if (!k && (centre && court && (j === 1 || j === 7) ||
        n === 6 && (lawn && j === 3 || bearing < 20 && j === 2) ||
        court && w > 35 && w < 37 && (w < 36 ? j === 2 : j === 1))) leaf(f, p, x, 1.26);
      else {
        const wide = centre && j % 2 === 0 || n === 4 && j === 1;
        opening(f, p, x, y, wide ? 5.63 : 3.59, height, wide);
      }
    }
  }
}

export function draw(f, p) {
  if (f.base > 30) attic(f, p);
  else if (f.h > 25 && f.w >= 10) {
    facade(f, p);
    if (f.w > 80 && f.bearing < 120) {
      // The NE court return is 36.87 ft long. One corner stands 0.08 ft
      // proud of the other three, so the two triangles do not coalesce
      // into a districtFrame. Extend just this elevation to its next turn.
      facade({ ...f, w: 36.87, h: 35.04 }, offset(p, f.w, 0, -0.015));
    }
  }
  return true;
}
