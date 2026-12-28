// Former Cambridge School, now 34 Concord. The reference frame starts
// just right of the entry on the quad. Positive x runs to the south-west.
// The little stairs in the old solid stop well above the current walk.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const boards = 0xbcb7aa, ivory = 0xe8e6d7, white = 0xf4f2e8, shade = 0xb5b3a7;
const brick = 0x864739, brown = 0x673228, wood = 0x895039, lead = 0x56565c;
const roof = 0x68696d, zinc = 0x949592, iron = 0x303137, brass = 0xbb9a64;

export const studies = {
  9511: site(9511, "34 Concord Avenue · Bunting Quadrangle", "wood", boards, roof,
    3, 306.11, 19.58, { seams: true, minW: 1.7, minH: 2.95, groundSection: true, openRoof: entrance }),
};

const near = (x, y) => Math.abs(x - y) < 0.048;
const atDoor = f => f.base < 6 && f.h + f.base < 16;

// Match the gabled wedge and ramp in the original mesh. Both must
// be present, along with their walls, before drawing an open landing.
function entrance(frames, roofPanels) {
  const front = frames.find(({ f }) => f.front)?.f;
  if (!front || !near(front.w, 19.58) || !near(front.bearing, 306.11) || !roofPanels) return;
  const low = frames.map(({ f }) => f).filter(atDoor);
  if (low.length !== 8 || low.filter(f => f.h < 4).length !== 3
    || !low.some(f => near(f.base, 5.74) && near(f.w, 6.75))) return;
  const corners = [[-11.75, 12.94, 0], [-11.79, 12.94, 1.96], [-6.02, 15.34, 1.92],
    [-6.06, 15.34, 0], [0, 12.94, 0], [0.03, 12.94, 1.88],
    [-9.45, 5.74, 1.94], [-9.58, 3.34, 9.42], [-2.84, 3.34, 9.37], [-2.7, 5.74, 1.89]];
  const index = p => {
    const a = local(front, ...p);
    return corners.findIndex(q => q.every((v, i) => near(a[i], v)));
  };
  const found = roofPanels.filter(t => t.every(p => p[2] < 16));
  if (found.map(t => t.map(index).sort().join("")).sort().join("/") === "012/023/234/245/678/689")
    return found;
}

function sash(f, p, x, y, w, h, tallerLowerLights = false) {
  p.box(x, y - 0.206, 0.096, w + 0.844, h + 0.547, 0.229, ivory);
  panel(p, x, y - 0.134, 0.234, w + 0.292, h + 0.326, iron);
  p.glass(x, y, 0.267, w, h, 0);
  p.box(x, y + h / 2 - 0.071, 0.309, w + 0.211, 0.143, 0.117, iron);
  p.box(x, y - 0.358, 0.178, w + 1.038, 0.229, 0.501, white);
  if (f.dist > (f.mobile ? 161 : 267)) return;
  panel(p, x, y, 0.341, 0.089, h, iron);
  panel(p, x, y + h * 0.75, 0.353, w, 0.079, iron);
  if (!tallerLowerLights) panel(p, x, y + h * 0.25, 0.353, w, 0.079, iron);
}

function foundation(f, p, w) {
  p.box(w / 2, -1.746, 0.024, w, 5.264, 0.243, brick);
  p.box(w / 2, 3.365, 0.063, w + 0.246, 0.587, 0.373, ivory);
  p.box(w / 2, 3.925, 0.115, w + 0.376, 0.146, 0.463, white);
  p.box(w / 2, -1.821, 0.087, w + 0.185, 2.019, 0.301, 0x674b39);
  if (f.fine) for (let y = 3.26; y > 0.229; y -= 0.257)
    panel(p, w / 2, y, 0.181, w, 0.031, 0xa36b59);
}

function eave(p, w, y) {
  p.box(w / 2, y - 1.781, 0.094, w + 0.393, 1.445, 0.416, ivory);
  p.box(w / 2, y - 0.526, 0.506, w + 1.571, 0.343, 1.826, shade);
  p.box(w / 2, y - 0.326, 0.796, w + 2.876, 0.383, 1.525, white);
  p.box(w / 2, y - 0.01, 1.231, w + 3.217, 0.173, 0.929, lead);
}

function rake(p, left, low, x, y, right, end) {
  for (const [a, b] of [[left, low], [right, end]]) {
    const s = Math.sign(a - x), fall = 0.749 * (y - b) / Math.abs(x - a);
    rail(p, x, y - 0.558, a + s * 0.749, b - 0.558 - fall, 0.25, 0.971, 0.826, ivory);
    rail(p, x, y - 0.175, a + s * 0.749, b - 0.175 - fall, 0.451, 0.513, 1.198, white);
    rail(p, x, y + 0.105, a + s * 0.749, b + 0.105 - fall, 0.482, 0.212, 1.267, roof);
  }
}

function gutter(p, x, top) {
  p.column(x, -0.418, 0.338, 0.317, top - 1.998, shade);
  p.box(x, top - 2.613, 0.753, 0.316, 0.369, 1.194, shade);
  p.box(x, top - 2.377, 1.307, 0.317, 2.348, 0.361, shade);
  for (const y of [6.47, 16.355]) p.box(x, y, 0.353, 0.384, 0.093, 0.302, lead);
}

function lantern(p, x, y) {
  p.box(x, y, 0.266, 0.437, 1.113, 0.332, iron);
  p.box(x, y + 0.34, 0.793, 0.125, 0.148, 1.092, iron);
  p.column(x, y + 0.34, 1.235, 0.148, 0.612, iron);
  p.box(x, y + 0.877, 1.235, 0.846, 0.174, 0.786, iron);
  p.box(x, y + 1.022, 1.235, 0.609, 1.333, 0.605, 0xdac798);
  for (const a of pair) for (const b of pair)
    p.box(x + 0.322 * a, y + 1.013, 1.235 + 0.322 * b, 0.084, 1.363, 0.089, iron);
  p.box(x, y + 2.314, 1.235, 1.023, 0.159, 1.037, iron);
  p.box(x, y + 2.455, 1.235, 0.698, 0.197, 0.694, iron);
  p.column(x, y + 2.609, 1.235, 0.21, 0.377, iron);
}

function hood(f, p) {
  const x = -5.784, a = offset(p, x, 0, 0);
  a.box(0, 4.718, 0.137, 7.799, 10.268, 0.411, ivory);
  panel(a, 0, 4.764, 0.372, 6.35, 7.938, iron);
  for (const s of pair) {
    const b = s * 1.505;
    a.box(b, 4.837, 0.432, 2.984, 7.643, 0.194, brown);
    for (const [y, h] of [[5.41, 2.454], [8.55, 3.488]]) {
      panel(a, b, y, 0.566, 2.353, h, 0x4f241c);
      panel(a, b, y + 0.138, 0.61, 2.129, h - 0.29, 0x71372d);
    }
    a.box(0.387 * s, 7.426, 0.663, 0.132, 0.844, 0.158, brass);
    a.box(s * 3.558, 4.859, 0.368, 0.593, 9.942, 0.338, white);
    const brace = corner(a, s * 4.607, 0, -1);
    brace.box(0.307, 9.74, 0, 0.651, 5.328, 0.629, white);
    rail(brace, 0.338, 10.953, 3.188, 14.75, 0, 0.461, 0.502, white);
    brace.box(1.637, 14.707, 0, 3.648, 0.62, 0.707, ivory);
    a.form([[s * 5.816, 15.543, -0.054], [s * 5.816, 15.543, 3.809],
      [0, 19.457, 3.809], [0, 19.457, -0.054]], 0, lead, "plan");
    rail(a, 0, 19.198, s * 5.783, 15.339, 3.659, 0.361, 0.254, white);
    a.box(s * 5.471, 15.071, 1.769, 0.393, 0.585, 3.828, white);
  }
  a.box(0, 12.487, 0.381, 6.956, 0.346, 0.31, white);
  a.box(0, 15.01, 1.754, 10.926, 0.432, 3.647, ivory);
  a.form([[-5.581, 15.352], [0, 19.189], [5.581, 15.352]], 3.49, boards);
  a.box(0, 15.152, 3.562, 11.542, 0.481, 0.325, white);
  if (f.fine) for (let y = 15.771; y < 18.84; y += 0.394)
    panel(a, 0, y, 3.546, (18.93 - y) * 2.769, 0.054, 0x918f85);
  if (f.dist < 225) a.sign(0, 13.706, 0.41, 1.791, 1.298, "34", null, iron);
  lantern(p, -22.473, 10.736);
}

function newel(p, x, y, d) {
  p.box(x, y - 0.334, d, 0.479, 3.948, 0.478, ivory);
  p.box(x, y + 3.539, d, 0.584, 0.165, 0.584, white);
  p.box(x, y + 3.696, d, 0.635, 0.084, 0.631, lead);
  for (const s of pair) {
    p.form([[x + s * 0.315, y + 3.767, d - 0.315], [x + s * 0.315, y + 3.767, d + 0.315],
      [x, y + 3.909, d]], 0, lead, "plan");
    p.form([[x - 0.315, y + 3.767, d + s * 0.315], [x + 0.315, y + 3.767, d + s * 0.315],
      [x, y + 3.909, d]], 0, lead, "plan");
  }
}

function landing(f, p) {
  const x = -5.49, top = 4.851;
  const foot = Math.min(0.276, (p.rise?.(x, 10.82) ?? -0.77) + 0.206);
  const rise = (top - foot) / 8;
  p.box(-11.399, top - 0.568, 1.512, 23.147, 0.591, 3.359, wood);
  p.box(-11.399, top - 0.132, 1.511, 23.346, 0.153, 3.443, brown);
  for (const a of [-20.69, -15.19, -9.02, -1.967, 0]) {
    p.box(a, -1.332, 2.688, 0.473, 5.673, 0.469, wood);
    newel(p, a, top, 3.01);
  }
  for (const [a, b] of [[-20.69, -9.023], [-1.974, 0]]) {
    p.box((a + b) / 2, top + 3.102, 3.01, b - a, 0.227, 0.312, white);
    p.box((a + b) / 2, top + 0.144, 3.01, b - a, 0.183, 0.224, ivory);
    const n = Math.round((b - a) / (f.fine ? 0.415 : 0.811));
    for (const q of centres(n, (a + b) / 2, (b - a) / n))
      p.box(q, top + 0.226, 3.01, 0.127, 2.901, 0.133, white);
  }
  // Return the two short rails onto the end of the deck, keeping
  // their feet on the upper landing. Leave the existing walk alone.
  for (const d of [0.524, 2.671]) p.box(-22.683, -1.373, d, 0.467, 5.716, 0.458, wood);
  for (const d of [0.495, 2.998]) {
    for (const a of [-22.786, -20.69]) p.box(a, top - 0.053, d, 0.127, 3.1, 0.135, iron);
    p.box(-21.739, top + 2.921, d, 2.287, 0.132, 0.139, iron);
  }
  p.box(0, top + 3.103, 1.581, 0.31, 0.231, 2.928, white);
  for (const d of centres(7, 1.581, 0.406)) p.box(0, top, d, 0.15, 3.17, 0.143, ivory);

  for (let j = 1; j < 8; j++) {
    const z = 2.665 + j * 1.078, y = top - j * rise;
    p.box(x, y - 0.177, z, 7.337, 0.194, 1.196, wood);
    p.box(x, y - rise - 0.159, z + 0.478, 7.288, rise + 0.031, 0.153, ivory);
  }
  for (const s of pair) {
    const q = corner(p, x + 3.529 * s, 3.01, -1);
    newel(q, 7.312, foot + rise, 0);
    rail(q, 0.016, top - 0.249, 7.787, foot - 0.276, 0, 0.731, 0.318, white);
    rail(q, 0.071, top + 3.191, 7.287, foot + rise + 3.191, 0, 0.218, 0.333, ivory);
    const n = f.fine ? 17 : 7;
    for (let j = 1; j < n; j++)
      q.box(7.335 * j / n, top - j * 7 * rise / n - 0.398, 0, 0.126, 3.585, 0.138, white);
    const z = s * 0.33;
    rail(q, -0.061, top + 3.142, 7.892, foot + 3.268, z, 0.145, 0.139, iron);
    q.box(8.321, foot + 3.175, z, 1.048, 0.153, 0.142, iron);
    q.box(8.78, foot + 2.968, z / 2, 0.126, 0.261, 0.417, iron);
    q.box(7.355, foot + 3.16, z / 2, 0.119, 0.129, 0.383, iron);
  }
}

// Project onto the uppermost triangle beneath the fitting. Both the
// main hip and a dormer may be present at the same plan coordinate.
function envelope(f) {
  const planes = [];
  for (const t of f.roof) {
    const [[x, y, z], [a, b, c], [d, e, g]] = t.map(v => local(f, ...v));
    const det = (a - x) * (g - z) - (c - z) * (d - x);
    if (Math.min(y, b, e) < 27 || Math.abs(det) < 0.047) continue;
    planes.push((s, q) => {
      const u = ((s - x) * (g - z) - (q - z) * (d - x)) / det;
      const v = ((q - z) * (a - x) - (s - x) * (c - z)) / det;
      return Math.min(u, v, 1 - u - v) < -0.0001 ? 0 : y + (b - y) * u + (e - y) * v;
    });
  }
  return (x, z) => Math.max(0, ...planes.map(fn => fn(x, z)));
}

function rooftop(f, p) {
  slateRoof(f, p, 0.449, lead, zinc, 22);
  if (!f.roof) return;
  const surface = envelope(f);
  // Each bank has its own run and setback in the aerial. Use a single
  // dark perimeter and subdivide it only in the nearer views.
  const rack = (left, right, start, end, n, across = false, light = false) => {
    const pts = [[left, -start], [right, -start], [right, -end], [left, -end]]
      .map(([x, z]) => [x, surface(x, z), z]);
    const [a, b, c, d] = pts.map(pt => pt[1]);
    if (Math.min(a, b, c, d) < 27 || Math.abs(a + c - b - d) > 0.174) return;
    const patch = (l, r, u, v, h, color) => {
      const at = (s, t) => [left + s * (right - left), a + s * (b - a) + t * (d - a) + h,
        -start - (end - start) * t];
      p.form([at(l, u), at(r, u), at(r, v), at(l, v)], 0, color, "plan");
    };
    patch(0, 1, 0, 1, 0.271, light ? zinc : 0x444954);
    if (light) patch(0.081, 0.919, 0.082, 0.918, 0.394, 0x628591);
    else {
      const count = f.dist > (f.mobile ? 156 : 259) ? 1 : n;
      for (let j = 0; j < count; j++) {
        const u = (j + 0.019) / count, v = (j + 0.981) / count;
        if (across) patch(u, v, 0.019, 0.981, 0.359, 0x252d3a);
        else patch(0.021, 0.979, u, v, 0.359, 0x252d3a);
      }
    }
  };
  rack(-1.75, 2.13, 4.251, 13.139, 3);
  rack(-1.577, 2.018, 70.127, 79.056, 3);
  for (const bank of [
    [-1.794, 1.656, 29.31, 34.514, 2], [2.554, 6.271, 20.046, 23.179, 1],
    [6.425, 10.427, 16.703, 26.09, 3], [10.569, 14.641, 13.644, 23.219, 3],
    [14.786, 18.818, 7.025, 25.393, 6], [-1.602, 2.184, 45.34, 57.797, 4],
    [2.321, 6.267, 49.182, 61.208, 4], [6.412, 10.433, 54.517, 64.013, 3],
    [10.582, 14.608, 54.726, 70.42, 5], [14.75, 18.753, 54.87, 73.692, 6],
    [6.052, 18.237, 42.227, 45.843, 4, true], [12.513, 24.331, 48.32, 52.087, 4, true],
  ]) rack(...bank);
  for (const a of [[-14.719, -11.211, 18.676, 22.013], [-21.299, -17.975, 24.613, 28.365],
    [-15.441, -13.231, 30.936, 33.023], [0.727, 3.683, 24.542, 27.213],
    [-10.327, -7.09, 55.261, 58.443]]) rack(...a, 1, false, true);
  p.box(-13.19, 47.599, -43.544, 11.15, 0.258, 8.19, lead);
  p.column(-15.907, 47.732, -45.541, 1.042, 1.439, iron);
  p.column(-15.907, 49.082, -45.541, 1.298, 0.271, zinc);
}

function front(f, p) {
  // Reconnect the three stretches of the same wall behind the hood.
  p.box(-5.86, -1.624, -0.19, 11.807, 17.134, 0.377, boards);
  const q = offset(p, -25.373, 0, 0);
  foundation(f, q, 44.956);
  eave(q, 44.956, 29);
  for (const x of [-25.088, 19.292]) p.box(x, 3.849, 0.137, 0.721, 23.75, 0.344, white);
  for (const x of [-19.339, -5.758, 3.515, 12.728]) {
    if (x !== -5.758) sash(f, p, x, 7.248, 3.583, 7.453, true);
    sash(f, p, x, 19.879, 3.486, 6.572, true);
  }
  for (const x of [-12.043, 0.129]) gutter(p, x, 29);
  landing(f, p);
  hood(f, p);
  rooftop(f, p);
}

function streetWing(f, p) {
  // The upper ribbon wraps a projection on the Concord Avenue side.
  const w = f.w, x = w / 2;
  p.box(x, 3.926, 0.157, w + 0.243, 0.283, 0.588, white);
  for (const a of centres(3, x, 4.334)) sash(f, p, a, 7.071, 3.546, 7.654, true);
  p.box(x, 6.467, 0.267, 13.698, 0.388, 0.527, ivory);
  p.box(x, 20.077, 0.186, w - 0.753, 5.841, 0.29, white);
  for (const a of centres(4, x, 3.86)) {
    panel(p, a, 20.365, 0.371, 3.664, 5.332, iron);
    p.glass(a, 20.527, 0.405, 3.272, 4.973, 0);
    panel(p, a, 22.531, 0.473, 3.363, 0.165, iron);
  }
  p.box(x, 19.964, 0.176, w + 0.026, 0.321, 0.771, white);
  p.box(x, 25.936, 0.125, w + 0.224, 1.431, 0.448, ivory);
  rake(p, 0, 30.34, 8.19, 33.833, w, 27.938);
  p.box(x, 26.429, 0.711, w + 1.513, 0.568, 1.815, ivory);
  if (f.fine) for (const a of centres(9, x, 1.769)) p.box(a, 26.98, 0.086, 1.366, 0.303, 0.276, white);
}

function returnWall(f, p) {
  const w = f.w, x = w / 2;
  const street = f.bearing < 60, east = f.bearing > 100 && f.bearing < 160;
  const south = f.bearing > 190 && f.bearing < 240;
  const cross = f.h > 35;
  foundation(f, p, w);
  for (const u of [0.234, w - 0.234]) p.box(u, 3.877, 0.103, 0.611, f.h - 4.103, 0.31, ivory);
  if (street && near(w, 16.50)) {
    streetWing(f, p);
    return;
  }
  if (!cross || w < 11) eave(p, w, f.h);
  if (w < 8) return;
  if (street && cross) {
    rake(p, 0, 36.219, 14.33, 47.143, 28.04, 36.219);
    for (const a of [12.1, 16.455]) sash(f, p, a, 31.394, 3.129, 6.917);
  } else if (east && cross) {
    rake(p, 0, 36.219, 7.94, 44.736, w, 36.219);
    for (const a of centres(2, 8.281, 4.423)) sash(f, p, a, 30.429, 3.062, 6.602);
  } else if (south && near(w, 15.22)) {
    rake(p, 0, 36.219, 7.89, 41.852, w, 36.219);
    for (const a of centres(2, 7.795, 4.19)) sash(f, p, a, 30.266, 2.944, 5.881);
  } else if (south && cross) {
    rail(p, 0, 35.728, w, 46.735, 0.359, 0.769, 1.015, ivory);
    sash(f, p, 8.283, 30.471, 3.031, 6.636);
  } else if (f.bearing > 260 && w < 10 && !cross) {
    // The side of the bank of windows, seen on the approach to the quad.
    sash(f, p, x - 1.002, 7.119, 3.147, 7.468, true);
    for (const u of centres(2, x, 3.67)) sash(f, p, u, 20.555, 2.987, 4.847, true);
    return;
  }
  const axes = street && w > 30 ? [6.94, 19.107, 23.683]
    : street && !cross ? [6.899]
    : w > 21 ? [5.05, x, w - 4.838]
    : w > 12 ? centres(2, x, w * 0.359) : [x];
  for (const a of axes) {
    sash(f, p, a, 7.163, 3.305, 7.453, true);
    sash(f, p, a, 19.291, 3.166, 6.368);
    if (w > 21 || cross) {
      p.box(a, 0.404, 0.163, 3.068, 2.221, 0.295, shade);
      p.glass(a, 0.588, 0.339, 2.694, 1.883, 1);
      panel(p, a, 0.589, 0.404, 0.153, 1.89, iron);
    }
  }
  if (w > 23) gutter(p, 1.117, f.h);
}

export function draw(f, p) {
  if (atDoor(f)) f.omit = true;
  else if (f.front) front(f, p);
  else if (near(f.base, 30) && f.w > 17) {
    for (const a of centres(2, 8.867, 4.319)) sash(f, p, a, 0.879, 3.302, 6.298);
    for (const a of [0.248, f.w - 0.248]) p.box(a, -0.059, 0.099, 0.57, 6.936, 0.364, white);
    rake(p, 0, 6.935, 8.809, 14.14, f.w, 6.935);
  } else if (f.base > 42) {
    f.kind = "metal";
    f.tone = lead;
    p.box(f.w / 2, f.h - 0.402, 0.181, f.w + 0.369, 0.444, 0.603, zinc);
  } else if (!f.base && !(f.bearing > 260 && near(f.h, 29))) returnWall(f, p);
  return true;
}
