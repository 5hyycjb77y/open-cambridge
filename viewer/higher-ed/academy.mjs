// House of the Academy, Norton’s Woods. The City modeled both lifted
// roofs, but closed the lawn colonnade and entrance trellis like rooms.
import { centres, pair } from "../district-harvard-stone.mjs";
import { site } from "./site.mjs";
import { local, standingSeams } from "./roof.mjs";

const clay = 0x894936, tile = 0x824638, cap = 0xbda483, mahogany = 0x85472b,
  timber = 0x562d1f, shade = 0x31251f, copper = 0x759c8e, drip = 0x466c62;

export const studies = {
  9885: site(9885, "House of the Academy · Norton’s Woods", "brick", clay, copper, 2, 272, 92.2,
    { seams: true, minH: 3.6, minW: 2, groundSection: true }),
};

function lattice(f, p, x, y, z, w, h, cols, rows) {
  p.box(x, y - 0.2, z - 0.13, w + 0.42, h + 0.4, 0.22, timber);
  p.glass(x, y, z, w, h, rows > 4 ? 1 : 4);
  if (f.dist > 355) return;
  for (let i = 1; i < cols; i++)
    p.box(x + w * (i / cols - 0.5), y, z + 0.073, i === cols / 2 ? 0.21 : 0.14, h, 0.16, mahogany);
  for (let i = 1; i < rows; i++)
    p.box(x, y + h * i / rows - 0.08, z + 0.052, w, 0.15, 0.12, mahogany);
}

// Wide copper hems with closely spaced projecting joists over the lawn.
function eave(f, p, depth, spread) {
  const { w, h } = f;
  p.box(w / 2, h - 0.54, depth / 2, w + spread, 0.44, depth + 0.05, timber);
  p.box(w / 2, h - 0.26, depth / 2, w + spread + 0.1, 0.28, depth + 0.24, drip);
  if (f.fine && f.dist < (f.mobile ? 88 : 154)) {
    const n = Math.max(2, Math.round(w / 1.9));
    for (const x of centres(n, w / 2, w / n))
      p.box(x, h - 0.92, depth / 2, 0.25, 0.43, depth + 0.16, mahogany);
  }
}

// The top band is a louvre, the lower one a glazed walk with forked braces.
function lantern(f, p) {
  const { w, h } = f;
  const high = f.base > 36, n = Math.max(1, Math.round(w / 10));
  const span = w / n;
  p.box(w / 2, 0, 0.18, w, h, 0.38, shade);
  p.box(w / 2, 0, 0.67, w + 0.6, 0.44, 1.4, drip);
  p.box(w / 2, h - 0.38, 1.72, w + 6.9, 0.42, 3.5, copper);
  p.box(w / 2, h - 0.59, 1.6, w + 6.5, 0.23, 3.36, timber);
  if (high) {
    for (let i = 1; i <= 5; i++) p.box(w / 2, i * (h - 0.6) / 6, 0.57, w, 0.17, 0.47, mahogany);
  } else {
    for (const x of centres(n, w / 2, span))
      lattice(f, p, x, 0.68, 0.65, span - 0.76, h - 1.44, 3, 1);
  }
  for (let i = 0; i <= n; i++) {
    const x = i * span;
    p.box(x, 0, 0.86, 0.54, h - 0.34, 0.86, mahogany);
    if (!high && f.dist < 325) {
      // The braces lean out normal to the wall, under the broad eave.
      p.box(x, h - 2.3, 2.09, 4.09, 0.48, 0.51, mahogany, 0.87, -Math.PI / 2);
      if (i === 0 || i === n) {
        const s = i === 0 ? -1 : 1;
        p.box(x + s * 1.2, h - 2.34, 1, 4.06, 0.54, 0.56, mahogany, s * 0.84);
      }
      p.box(x, h - 0.87, 1.85, 0.46, 0.32, 3.18, mahogany);
    }
  }
}

function colonnade(f, p, n) {
  const { w, h } = f, back = 4.4, step = (w - 2.5) / n;
  f.recess = back;
  const z = -back + 0.47;
  p.box(w / 2, -0.65, -1.7, w, 1.23, 5.9, tile);
  p.box(w / 2, 0.29, -1.64, w + 0.15, 0.31, 6.12, cap);
  p.box(w / 2, h - 1.38, -1.5, w, 0.97, 6.15, shade);
  for (let i = 0; i <= n; i++) {
    const x = 1.25 + step * i;
    p.box(x, 0.5, -0.26, 2.45, h - 2.19, 2.5, i % 2 ? clay : 0x92503d);
    p.box(x, h - 1.8, -0.26, 2.83, 0.45, 2.91, cap);
    p.box(x, 0.52, -0.26, 2.7, 0.41, 2.77, tile);
    // Slight variations in just a few courses break up the flat piers.
    if (f.fine && f.dist < (f.mobile ? 65 : 110)) {
      for (let j = 0; j < 30; j++) {
        const y = 1.26 + j * 0.55, left = x - 1.2 + ((i * 11 + j * 19) % 5) * 0.38;
        p.form([[left, y], [left + 0.8, y], [left + 0.8, y + 0.19], [left, y + 0.19]],
          1.015, j % 3 ? 0x79402e : 0xa76349);
      }
    }
    if (i === 0 || i === n) p.box(x, 0.52, -2.65, 2.3, h - 1.64, 3.65, tile);
    if (i < n) {
      const cx = x + step / 2;
      lattice(f, p, cx, 1.27, z, step - 0.52, h - 3.15, 5, 8);
      p.box(cx, 0.54, z, step, 0.86, 0.24, mahogany);
    }
  }
  eave(f, p, 2.32, 4.55);
}

// A narrow solid in the 2010 mesh marks the covered approach. Remove only
// its three *display* faces. Close the back at the actual east wall.
function portico(f, p) {
  const x = f.w / 2, depth = 24.7;
  f.omit = true;
  p.box(x, 0, -depth, f.w + 0.24, f.h, 0.58, timber);
  p.box(x, f.h - 0.99, -depth / 2, 22.6, 1.06, depth + 1.3, shade);
  p.box(x, f.h - 0.22, -depth / 2, 23.1, 0.28, depth + 1.65, 0x474441);
  p.box(x, -0.3, -depth / 2, 12, 0.65, depth + 0.7, cap);
  lattice(f, p, x, 9.8, -23.94, 6.7, 3.86, 4, 2);
  for (const s of pair) {
    p.glass(x + s * 1.59, 1.1, -23.95, 2.79, 8.09, 3);
    p.box(x + s * 0.37, 3.2, -23.82, 0.1, 2.43, 0.18, cap);
    p.box(x + s * 6.5, 13.12, -12.1, 0.64, 1.1, 24.9, mahogany);
    for (const t of [2.1, 10.9, 19.7]) {
      for (const a of pair) p.box(x + s * (6.5 + a * 0.55), -1.1, -t, 0.46, 14.34, 0.56, timber);
      p.box(x + s * 6.5, 9.84, -t, 1.55, 0.43, 0.49, mahogany);
      p.box(x + s * 6.5, 12.2, -t, 1.55, 0.66, 0.68, mahogany);
    }
  }
  for (let t = 0.7; t < depth; t += 2.18)
    p.box(x, 13.68, -t, 22.62, 0.72, 0.48, mahogany);
}

function top(f, p) {
  standingSeams(f, p, 1.86, 0x365e59);
  // 2021 class 6 returns above 81 ft NAVD88, relative to the tile base.
  const [x, , z] = local(f, 457.3, 978, 0);
  p.box(x, 35, z, 6.95, 24.83, 7.4, clay);
  p.box(x, 59.72, z, 7.26, 0.57, 7.81, cap);
  for (const s of pair) {
    p.box(x + s * 1.32, 56.29, z + s * 3.72, 1.79, 2.7, 0.18, shade);
    p.box(x - s * 1.32, 56.29, z + s * 3.72, 1.79, 2.7, 0.18, shade);
    for (const k of pair) p.box(x + s * 3.5, 56.29, z + k * 1.32, 0.18, 2.7, 1.79, shade);
  }
  // The aerial also shows two long dark curbs on the west hip.
  const west = (a, b, dy) => local(f, a, b, 44 + (a - 423.2 - (b - 1018) * 0.032) * 0.39 + dy);
  for (const b of [1013, 1023]) {
    const cover = (l, r, w, dy, color) => p.form([
      west(l, b - w, dy), west(l, b + w, dy), west(r, b + w, dy), west(r, b - w, dy),
    ], 0, color, "plan");
    cover(429, 447, 3.3, 0.37, 0x283637);
    cover(432, 442, 1.97, 0.56, 0x88948d);
    cover(433, 441, 1.54, 0.71, 0x485451);
  }
  // Glazed roof light on the eastern slope, between the hips.
  const surface = (a, b, rise) => local(f, a, b, 56.9 - 0.386 * (a - 477.1 - (b - 1017) * 0.032) + rise);
  const pane = (l, r, b, t, dy, color) =>
    p.form([surface(l, b, dy), surface(l, t, dy), surface(r, t, dy), surface(r, b, dy)], 0, color, "plan");
  pane(487, 507, 1008, 1026, 0.42, 0x395362);
  for (let i = 0; i <= 4; i++) pane(486.8 + 5 * i, 487.2 + 5 * i, 1008, 1026, 0.59, 0x94a19b);
  for (let i = 0; i <= 6; i++) pane(487, 507, 1007.84 + 3 * i, 1008.16 + 3 * i, 0.61, 0x94a19b);
}

export function draw(f, p) {
  const { w, h, base, bearing } = f, mid = w / 2;
  if (f.front) top(f, p);
  if (base >= 24) lantern(f, p);
  else if (base) f.tone = timber;
  else if (f.X > 539 && Math.abs(h - 15.2) < 0.2) {
    if (w < 9) portico(f, p);
    else f.omit = true;
  } else if (h > 20 && (bearing > 260 || Math.abs(bearing - 182) < 2) && w >= 19) {
    colonnade(f, p, Math.round((w - 2) / 10));
  } else {
    eave(f, p, 1.35, 2.6);
    if (w > 30 && h < 13 && bearing > 260) {
      p.box(mid, h - 0.37, 0.38, w + 2.9, 0.4, 2.35, 0x414246);
      p.box(w - 7, 0.52, 0.2, 6.4, 8.16, 0.5, shade);
      for (let i = 0; i < 14; i++) p.box(w - 7, 0.74 + 0.55 * i, 0.5, 6.2, 0.24, 0.19, timber);
    } else if (w > 16 && h > 13) {
      const wing = h < 15;
      const bays = Math.max(1, Math.round(w / 18));
      const y = wing ? 3.22 : h - 6.9;
      for (const x of centres(bays, mid, (w - 4) / bays)) {
        const width = (w - 4) / bays - (wing ? 1.6 : 3.6);
        lattice(f, p, x, y, 0.35, width, h - y - 1.48, Math.round(width / 2), wing ? 5 : 2);
        p.box(x, y - 0.52, 0.32, width + 1.52, 0.4, 0.87, tile);
      }
    }
  }
  return true;
}
