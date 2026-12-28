// Kilham & Hopkins, 7 Bryant Street. Work from the south gable.
// The entrance turns 48 degrees in the angle between the two wings.
import { archTrim, arched, rail, stroke } from "../district-stonework.mjs";
import { centres, pair } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const brick = 0x8a4c3e, shade = 0x62382e, red = 0x773d30, clay = 0x9e5a45;
const cream = 0xeae4cf, grey = 0xb7ae9e, stone = 0xad9d8d, granite = 0x9a948c;
const leaf = 0x465544, green = 0x304338, pine = 0x263b31, lead = 0x575a55;
const copper = 0x739186, slate = 0x66605e, iron = 0x323535, brass = 0xc4a16a;

export const studies = {
  9561: site(9561, "7 Bryant Street · Tozzer House", "brick", brick, null, 3, 167.8, 23.93, {
    minW: 0.62, minH: 2, groundSection: true, seams: true, openRoof: garden,
  }),
};

const near = (a, b) => Math.abs(a - b) < 0.04;
const low = f => !f.base && near(f.h, 8.64);
const above = f => near(f.base, 8.64);

// The 2010 solid bridges the walled garden. The footprint stops at
// the house. Match the full outline, internal edges, three outer walls
// and six faces above the setback before opening the illustrated copy.
function garden(frames, roof) {
  const front = frames.find(({ f }) => f.front)?.f;
  if (!front || !near(front.w, 23.93) || !near(front.bearing, 167.8) || !roof) return;
  const corners = [[-9.98, -2.37], [-16.28, -3.07], [-16.28, 20.2], [0, 20.2],
    [-9.98, -3.07], [0, 0], [0, -3.07], [-2.2, -2.37], [-2.2, -3.07]];
  const index = v => {
    const [x, y, d] = local(front, ...v);
    return near(y, 8.64) ? corners.findIndex(([a, b]) => near(x, a) && near(d, b)) : -1;
  };
  const panels = roof.filter(t => t.every(v => near(v[2], 8.64)));
  const keys = panels.map(t => t.map(index).sort().join("")).sort().join("/");
  if (keys !== "012/014/023/035/057/567/678") return;
  const edges = predicate => frames.filter(({ f }) => predicate(f))
    .map(({ tris }) => [...new Set(tris.flatMap(([pts]) => pts.map(index)))]
      .filter(i => i >= 0).sort().join(""))
    .sort().join("/");
  if (edges(low) === "12/23/35" && edges(above) === "04/07/14/56/68/78") return panels;
}

// Carry the upper brickwork down to grade. Retain each original
// triangle's UV frame and leave the source coordinates untouched.
const extend = face => [face.with(0, face[0].map(([x, y, z]) =>
  [x, y, near(z, 8.64) ? -0.34 : z]))];

function casements(f, p, x, bottom, count, height, unit, shutters = true, rows = 4, sash = false) {
  const width = count * unit;
  panel(p, x, bottom - 0.27, 0.047, width + 0.67, height + 0.55, shade);
  p.box(x, bottom - 0.17, 0.072, width + 0.34, height + 0.34, 0.21, cream);
  p.box(x, bottom - 0.39, 0.125, width + 0.63, 0.23, 0.51, stone);
  panel(p, x, bottom + height + 0.27, 0.036, width + 0.83, 0.69, red);
  const close = f.dist < (f.mobile ? 119 : 246);
  for (const a of centres(count, x, unit)) {
    p.glass(a, bottom, 0.223, unit - 0.166, height, 1);
    if (sash) p.box(a, bottom + height / 2 - 0.071, 0.28, unit - 0.08, 0.159, 0.127, grey);
    if (close) {
      panel(p, a, bottom, 0.294, 0.068, height, cream);
      for (let k = 1; k < rows; k++) if (!sash || k * 2 !== rows)
        panel(p, a, bottom + height * k / rows - 0.034, 0.312, unit - 0.116, 0.068, cream);
    }
  }
  if (f.fine) {
    const n = Math.round((width + 0.81) * 3.1);
    for (const a of centres(n, x, (width + 0.8) / n))
      panel(p, a, bottom + height + 0.27, 0.074, 0.043, 0.69, 0xb17a64);
  }
  if (!shutters) return;
  const sw = count > 2 ? 1.48 : 1.24;
  for (const s of pair) {
    const a = x + (width / 2 + sw / 2 + 0.29) * s;
    p.box(a, bottom - 0.24, 0.177, sw, height + 0.44, 0.21, leaf);
    if (!close) continue;
    const h = height / 2 - 0.08;
    for (const y of [bottom - 0.069, bottom + height / 2 + 0.115]) {
      panel(p, a, y, 0.313, sw - 0.25, h, green);
      if (f.fine) for (const t of [y + 0.11, y + h - 0.21])
        panel(p, a, t, 0.359, sw - 0.34, 0.097, pine);
    }
  }
}

function base(p, x, w) {
  p.box(x, -0.43, 0.048, w, 1.27, 0.27, granite);
  p.box(x, 0.81, 0.081, w + 0.12, 0.16, 0.36, stone);
}

function cornice(p, x, w, height) {
  p.box(x, height - 0.64, 0.07, w, 0.45, 0.51, green);
  p.box(x, height - 0.37, 0.21, w + 0.14, 0.31, 0.75, leaf);
  p.box(x, height - 0.12, 0.27, w + 0.23, 0.17, 0.86, copper);
}

// Gables are asymmetric in the survey. Follow the actual changes
// of pitch, retaining the short horizontal parapets at the corners.
function rake(p, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1], [b, t] = points[i];
    rail(p, a, y - 0.12, b, t - 0.12, 0.09, 0.37, 0.39, red);
    rail(p, a, y + 0.08, b, t + 0.08, 0.15, 0.093, 0.57, lead);
  }
}

function upper(f, p, x, width = 1.59) {
  casements(f, p, x, 25.12, 1, 3.64, width, false, 3);
}

function street(f, p) {
  base(p, 11.97, 23.93);
  rake(p, [[0, 22.51], [13.06, 34.84], [21.46, 21.84], [23.93, 21.84]]);
  casements(f, p, 12.34, 6.14, 4, 5.29, 1.91);
  casements(f, p, 12.34, 16.11, 4, 4.25, 1.88, true, 4, true);
  casements(f, p, 12.34, 1.3, 2, 2.33, 1.95, false, 2);
  upper(f, p, 12.89, 1.39);
  p.column(21.52, 0.67, 0.32, 0.29, 21.21, lead);
  const wing = offset(p, -16.28, 0, -3.07);
  base(wing, 8.14, 16.28);
  cornice(wing, 3.14, 6.32, 22.5);
  for (const y of [5.99, 16.11])
    casements(f, wing, 3.53, y, 1, y < 12 ? 5.3 : 4.28, 2.41, false, 4, true);
  base(offset(p, -6.1, 0, -2.37), 0, 7.79);
}

function door(f, p) {
  const x = 3.5;
  p.box(x, 1.94, 0.045, 7.01, 11.88, 0.14, lead);
  p.box(x, 2.28, 0.17, 6.66, 10.78, 0.28, leaf);
  p.box(x, 2.45, 0.32, 4.58, 7.44, 0.31, pine);
  p.box(x, 2.67, 0.49, 3.67, 7.16, 0.26, green);
  p.box(x, 2.46, 0.63, 4.84, 0.27, 1.35, stone);
  p.box(x, 12.24, 0.39, 7.26, 0.41, 0.99, pine);
  p.box(x, 13.71, 0.21, 7.31, 0.32, 0.69, copper);
  arched(p, x, 10.21, 0.61, 2.29, 1.47, 9.84, pine);
  archTrim(p, x, 10.21, 0.69, 2.05, 1.34, 0.31, green);
  archTrim(p, x, 10.21, 0.73, 2.36, 1.67, 0.13, grey);
  for (const s of pair) {
    const a = x + 2.19 * s, b = x + 2.98 * s;
    p.box(a, 2.58, 0.45, 0.42, 7.66, 0.49, leaf);
    p.box(a, 10.07, 0.59, 0.71, 0.24, 0.69, pine);
    p.box(b, 8.03, 0.51, 0.29, 1.34, 0.59, pine);
    p.column(b, 8.07, 0.89, 0.46, 0.93, 0xf2d7a2);
    for (const y of [7.98, 8.96]) p.column(b, y, 0.89, 0.53, 0.14, iron);
    for (const y of [3.31, 5.47, 7.68]) {
      panel(p, x + 0.85 * s, y, 0.65, 1.31, 1.74, pine);
      panel(p, x + 0.85 * s, y + 0.11, 0.694, 1.09, 1.52, leaf);
    }
  }
  p.column(x - 1.39, 5.49, 0.78, 0.14, 0.75, brass);
  p.box(x, 9.89, 0.65, 4.28, 0.18, 0.27, lead);
  archTrim(p, x, 10.21, 0.78, 1.93, 1.28, 0.073, grey);
  p.box(x, -0.14, 4.96, 6.98, 2.47, 10.11, red);
  p.box(x, 2.31, 4.94, 7.17, 0.19, 10.23, clay);
  p.box(x, 2.32, 9.94, 7.24, 0.19, 0.58, stone);
  if (f.fine) {
    // Stagger the joints in the brick landing behind the granite tread.
    for (let j = 0; j < 24; j++) {
      const z = 0.53 + j * 0.38;
      p.form([[0, 2.533, z], [7.03, 2.533, z], [7.03, 2.533, z + 0.031],
        [0, 2.533, z + 0.031]], 0, shade, "plan");
      for (let a = 0.33 + j % 2 * 0.39; a < 7; a += 0.78)
        p.form([[a, 2.536, z + 0.03], [a + 0.029, 2.536, z + 0.03],
          [a + 0.029, 2.536, z + 0.38], [a, 2.536, z + 0.38]], 0, shade, "plan");
    }
  }
  for (let k = 0; k < 3; k++) {
    const y = 2.12 - k * 0.441, d = 10.64 + k * 0.94;
    p.box(x, 0.11, d, 7.13, y - 0.12, 0.99, granite);
    p.box(x, y - 0.135, d + 0.059, 7.28, 0.169, 1.09, grey);
  }
}

function sidelight(f, p) {
  p.box(1.12, 2.45, 0.11, 2.23, 11.42, 0.29, leaf);
  p.box(1.12, 12.24, 0.36, 2.28, 0.41, 0.94, pine);
  p.box(1.12, 13.71, 0.21, 2.31, 0.32, 0.69, copper);
  casements(f, offset(p, 0, 0, 0.23), 1.12, 4.43, 1, 5.56, 1.41, false, 5);
  if (f.fine) {
    panel(p, 1.12, 10.93, 0.35, 1.62, 1.07, grey);
    for (const s of pair) for (const a of centres(4, 1.12, 0.322))
      stroke(p, a - 0.24 * s, 10.93, a + 0.24 * s, 12, 0.405, 0.047, green);
  }
}

// The railing over the east window has diagonal braces. Break the
// long front into four glazed panels, each with a narrow transom.
function bay(f, p, n) {
  const { w } = f;
  panel(p, w / 2, 3.79, 0.045, w, 9.89, green);
  base(p, w / 2, w);
  p.box(w / 2, 3.68, 0.12, w + 0.22, 0.29, 0.51, stone);
  for (const a of centres(n, w / 2, (w - 0.39) / n)) {
    const unit = ((w - 0.39) / n - 0.51) / 2;
    for (const [y, h, k] of [[4.99, 5.24, 4], [10.74, 1.37, 1]]) {
      const width = 2 * unit;
      p.box(a, y - 0.136, 0.11, width + 0.26, h + 0.28, 0.28, cream);
      for (const b of centres(2, a, unit)) {
        p.glass(b, y, 0.29, unit - 0.139, h, 1);
        if (f.dist > (f.mobile ? 128 : 240)) continue;
        panel(p, b, y, 0.35, 0.062, h, cream);
        for (let j = 1; j < k; j++) panel(p, b, y + h * j / k, 0.36, unit, 0.073, cream);
      }
    }
  }
  cornice(p, w / 2, w, 13.84);
  p.box(w / 2, 13.86, -0.05, w, 0.21, 0.41, iron);
  p.box(w / 2, 16.55, -0.05, w, 0.17, 0.24, iron);
  const pitch = (w - 0.41) / n;
  for (let j = 0; j <= n; j++) {
    const a = 0.205 + j * pitch;
    p.column(a, 13.95, -0.05, 0.138, 2.76, iron);
    if (j < n) for (const s of pair) {
      const b = a + pitch / 2;
      rail(p, b - s * pitch / 2, 14.06, b + s * pitch / 2, 16.57, -0.05, 0.098, 0.095, iron);
    }
  }
}

function east(f, p) {
  const q = corner(p, 23.93, 0, 1);
  rake(q, [[0, 21.84], [3.07, 21.84], [11.36, 34.84], [23.72, 21.84]]);
  base(q, 11.86, 23.72);
  for (const x of [5.58, 17.32]) {
    casements(f, q, x, 6.14, 2, 5.29, 1.78);
    casements(f, q, x, 16.11, 2, 4.25, 1.75, true, 4, true);
    casements(f, q, x, 1.32, 1, 2.11, 2.19, false, 2);
  }
  const r = corner(p, 21.46, -23.71, 1);
  cornice(r, 7.28, 14.56, 21.84);
  casements(f, r, 3.22, 8.74, 1, 7.19, 2.46, false, 6);
  casements(f, r, 10.41, 15.64, 2, 4.72, 1.92, false);
  sidelight(f, offset(p, 21.46, 0, -32));
  const t = offset(p, 28.39, 0, -38.27);
  cornice(t, 4.39, 8.78, 21.84);
  casements(f, t, 4.45, 15.17, 1, 4.96, 2.98, true, 4, true);
  casements(f, t, 4.45, 6.11, 1, 4.86, 2.94, false, 4, true);
  t.column(8.46, 0.89, 0.26, 0.29, 20.81, lead);
  const end = corner(p, 37.17, -38.27, 1);
  rake(end, [[0, 21.84], [13.12, 34.84], [25.11, 22.51]]);
  upper(f, end, 13.02, 2.25);
  casements(f, end, 12.71, 15.26, 2, 5.84, 2.16);
  p.box(39.62, 13.92, -50.42, 5.05, 0.106, 15.87, lead);
}

function terrace(f, p) {
  // Three separate wall planes back the long west deck. The northern
  // end of the deck is half a foot higher in the laser returns.
  const west = corner(p, -17.53, -55.69, -1);
  for (const [a, b, ridge, left, right] of [[0, 8.44, 4.3, 30.42, 30.95], [35.41, 44.33, 39.69, 30.21, 30.41]]) {
    const x = (a + b) / 2;
    rake(west, [[a, left], [ridge, 34.84], [b, right]]);
    casements(f, west, x, 5.57, 3, 5.91, 1.86, false);
    casements(f, west, x, 16.27, 3, 4.56, 1.86, false, 4, true);
    upper(f, west, x);
  }
  cornice(west, 22.11, 17.6, 22.49);
  for (const x of [17.59, 26.51]) {
    casements(f, west, x, 3.24, 2, 7.94, 2.16, false, 6);
    casements(f, west, x, 16.11, 2, 4.25, 1.75, true, 4, true);
  }
  for (const [x, width, h] of [[4.91, 10.25, 3.12], [27.17, 34.4, 2.57]]) {
    west.box(x, 0.11, 4.48, width, h - 0.29, 10.52, red);
    west.box(x, h - 0.21, 4.47, width + 0.11, 0.21, 10.65, clay);
    west.box(x, h - 0.08, 9.72, width, 0.18, 0.44, stone);
    if (f.fine) for (let y = h - 0.41; y > 0.36; y -= 0.23)
      panel(west, x, y, 9.754, width, 0.031, 0xba8068);
  }
  const back = corner(p, 37.17, -63.38, 2);
  cornice(back, 26.72, 53.45, 22.5);
  for (const x of [5.66, 14.37, 23.65, 32.14, 41.38, 48.25]) {
    casements(f, back, x, 6.14, 2, 5.29, 1.71);
    casements(f, back, x, 16.11, 2, 4.25, 1.69, true, 4, true);
  }
  for (const x of [1.34, 52.22]) back.column(x, 0.31, 0.29, 0.27, 22.06, lead);
  const dormer = offset(back, 27.86, 0, -2.9);
  dormer.box(0, 25.5, 0.06, 13.72, 5.4, 0.27, copper);
  dormer.box(0, 30.81, 0.12, 14.01, 0.28, 0.48, copper);
  for (const x of [-4.39, 0, 4.39])
    casements(f, offset(dormer, 0, 0, 0.164), x, 26.31, 2, 3.65, 1.74, false, 3);
}

// Membrane over the centre, weathered copper on the shed, two skylights
// on the flat and two inset in the western pitch.
function top(f, p) {
  const point = v => local(f, ...v);
  for (const tri of f.roof ?? []) {
    const a = tri.map(point);
    const level = a.every(([, y]) => near(y, 34.84));
    const shed = a.every(([x, y, d]) => d < -54 && x >= 2 && x < 16.5 && y >= 30.88);
    if (level || shed)
      p.form(a.map(([x, y, d]) => [x, y + 0.082, d]), 0, shed ? copper : 0x46454a, "plan");
  }
  slateRoof(f, p, 0.67, slate, copper, 20);
  for (const [x, y, z, w, h] of [[-5.76, 37.94, -4.32, 3.81, 2.16],
    [22.82, 38.14, -11.02, 2.29, 4.06], [17.36, 39.34, -49.1, 4.57, 3.48]]) {
    p.box(x, y - 0.81, z, w + 0.19, 0.25, h + 0.2, red);
    p.box(x, y - 0.26, z, w + 0.25, 0.36, h + 0.28, clay);
    p.box(x, y + 0.11, z, w - 0.56, 0.08, h - 0.58, lead);
  }
  if (f.dist > (f.mobile ? 199 : 338)) return;
  for (const [x, z, w, d] of [[2.17, -20.54, 2.61, 4.83], [0.12, -45.01, 4.94, 4.16]]) {
    p.box(x, 34.9, z, w + 0.53, 0.57, d + 0.55, lead);
    p.box(x, 35.43, z, w, 0.09, d, 0x4f5d63);
    p.box(x, 35.5, z, w + 0.06, 0.12, 0.12, grey);
  }
  p.column(2.03, 34.87, -32.42, 1.24, 0.73, copper);
  for (const z of [-26.89, -36.67]) {
    // The oblique pane follows its slope rather than projecting above it.
    for (const [w, d, lift, tint] of [[2.7, 4.29, 0.29, lead], [2.24, 3.84, 0.39, 0x53626a]]) {
      const path = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = -8.19 + a * w / 2;
        path.push([x, 34.84 + (x + 3.18) * 0.87 + lift, z + b * d / 2]);
      }
      p.form(path, 0, tint, "plan");
    }
  }
}

export function draw(f, p) {
  if (low(f)) f.omit = true;
  else if (above(f)) f.recess = extend;
  else if (f.front) {
    street(f, p);
    east(f, p);
    terrace(f, p);
    top(f, p);
  } else if (!f.base && near(f.h, 13.94)) {
    if (near(f.w, 7.01)) door(f, p);
    else if (near(f.w, 4.9) || near(f.w, 15.69)) bay(f, p, f.w < 5 ? 1 : 4);
    else if (near(f.w, 1.06)) {
      f.kind = "wood";
      f.tone = leaf;
      panel(p, 0.52, 4.39, 0.104, 0.78, 6.2, cream);
      p.glass(0.52, 4.61, 0.153, 0.56, 5.75, 1);
    }
  }
  return true;
}
