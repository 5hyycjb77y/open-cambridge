// Street faces of both garages. The east deck is low toward the
// river. The higher west ramps are tucked between Parsons and Clark.
import { rail } from "../district-stonework.mjs";
import { arcade, wallSections } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";

const brick = 0x98513f,
  tan = 0xb69a76,
  ivory = 0xd6d2c7,
  concrete = 0xada797,
  warm = 0x8a8271,
  shade = 0x494a44,
  dark = 0x272c2e,
  steel = 0x77817e,
  yellow = 0xd2a149;

function parapet(f, p, extra, depth, bottom, material) {
  const a = f.left + extra,
    b = f.right + extra;
  const fall = (x) => a + ((b - a) * x) / f.w;
  const size = Math.ceil(f.w / 14.372);
  for (let i = 0; i < size; i++) {
    const x = (i * f.w) / size,
      u = ((i + 1) * f.w) / size;
    rail(p, x, fall(x) - bottom / 2, u, fall(u) - bottom / 2, -depth / 2 + 0.168, bottom, depth, material);
    if (f.dist < 300) p.box(x + 0.073, fall(x) - bottom, 0.202, 0.09, bottom, 0.101, warm);
  }
  rail(p, -0.037, a, f.w + 0.037, b, -0.151, 0.343, depth + 0.32, ivory);
}
function opening(f, p, x, y, w, h, z, frame, columns = 2, recessed = false) {
  if (recessed) {
    // Keep the openings set back behind the uprights. Clip only this
    // band's share of the wall and close all four inside edges.
    const l = x - w / 2,
      r = x + w / 2,
      d = -4.18;
    for (const i of [l, r])
      p.form(
        [
          [i, y, d],
          [i, y, z],
          [i, y + h, z],
          [i, y + h, d],
        ],
        0,
        shade,
        "side",
      );
    for (const a of [y, y + h])
      p.form(
        [
          [l, a, d],
          [r, a, d],
          [r, a, z],
          [l, a, z],
        ],
        0,
        a === y ? warm : shade,
        "plan",
      );
    p.form(
      [
        [l, y],
        [r, y],
        [r, y + h],
        [l, y + h],
      ],
      d,
      dark,
    );
    p.form(
      [
        [l, y + 0.711],
        [r, y + 0.711],
        [r, y + 1.27],
        [l, y + 1.27],
      ],
      d + 0.149,
      shade,
    );
    p.box(x, y + h - 0.796, d + 1.735, 3.753, 0.156, 0.792, 0xbdb392);
  } else p.box(x, y, z - 0.064, w, h, 0.173, dark);
  p.box(x, y, z + 0.216, w + 0.111, 0.218, 0.695, frame);
  p.box(x, y + h - 0.229, z + 0.108, w + 0.152, 0.271, 0.527, shade);
  if (f.dist < 316) {
    p.box(x, y + 0.697, z + 0.138, w - 0.29, 0.106, 0.152, steel);
    for (let j = 1; j < columns; j++)
      p.box(x + w * (j / columns - 0.5), y, z + 0.265, 0.538, h + 0.03, 0.794, frame);
  }
}

function eastRim(f, p, bays) {
  f.tone = 0xb89878;
  f.kind = "concrete";
  const height = (x) => f.left + ((f.right - f.left) * x) / f.w;
  parapet(f, p, 3.672, 0.718, 4.881, concrete);
  const step = f.w / bays;
  for (let j = 0; j < bays; j++) {
    const x = (j + 0.5) * step,
      h = height(x);
    const sill = Math.max(4.242, (f.rise?.(x) ?? 0) + 1.884);
    opening(f, p, x, sill, step - 1.645, h - sill - 1.353, 0.231, concrete, 3);
    p.box(x - step / 2, 0, 0.478, 1.686, h - 1.226, 1.192, concrete);
  }
  rail(p, 0, f.left - 1.466, f.w, f.right - 1.466, 0.301, 0.493, 1.013, ivory);
}

function eastLower(f, p, n) {
  f.kind = "concrete";
  f.tone = concrete;
  parapet(f, p, 3.437, 0.822, 4.863, 0xae9c87);
  for (let i = 0; i < n; i++) {
    const d = f.w / n,
      x = (i + 0.5) * d;
    const ground = Math.max(0, (f.rise?.(x) ?? 0) + 0.482);
    if (ground + 1.917 < f.h - 1.37)
      opening(f, p, x, ground + 0.76, d - 1.673, f.h - 2.201 - ground, 0.192, concrete);
  }
}

// Vertical concrete uprights on dark infill between red brick piers.
// Leave the projecting ends of the sloping wall on their City lines.
function west(f, p, n, sills, ramp = false) {
  f.tone = brick;
  const width = f.w / n;
  const zones = [];
  const top = (x) => f.left + ((f.right - f.left) * x) / f.w;
  const height = (x) => (ramp ? 7.134 * Math.max(0, Math.min(1, (x - 51.94) / 144.18)) : 0);
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * width;
    const left = x - width / 2 + 1.339,
      right = x + width / 2 - 1.339;
    let foot = -Infinity;
    zones.push(
      [i === 0 ? -Infinity : i * width, left, -Infinity, Infinity, 0],
      [right, i === n - 1 ? Infinity : (i + 1) * width, -Infinity, Infinity, 0],
    );
    for (const [lo, hi] of sills) {
      const a = Math.max(lo + height(x), (f.rise?.(x) ?? 0) + 2.853),
        b = Math.min(top(x) - 3.216, hi + height(x));
      if (b - a < 2.22) continue;
      zones.push([left, right, foot, a, 0]);
      foot = b;
      opening(f, p, x, a, width - 2.678, b - a, 0.217, steel, 3, true);
      for (const u of [left, right]) p.box(u, a - 0.34, 0.452, 0.48, b - a + 1.081, 0.961, ivory);
      p.box(x, b, 0.477, width - 2.681, 0.436, 0.921, ivory);
      p.box(x, a - 0.403, 0.319, width - 2.683, 0.516, 0.774, concrete);
      if (f.dist < 228)
        for (const u of [x - width / 6, x + width / 6]) {
          p.box(u, a - 0.273, 0.591, 0.569, b - a + 0.83, 0.492, ivory);
          p.box(u - 0.298, a - 0.241, 0.625, 0.104, b - a + 0.587, 0.362, steel);
        }
    }
    zones.push([left, right, foot, Infinity, 0]);
  }
  f.recess = wallSections(f, zones);
  if (!ramp) rail(p, 0, f.left - 0.167, f.w, f.right - 0.167, 0.119, 0.348, 0.559, ivory);
}

// End of the drive by the Stanton drop-off. The roof/parapet step
// in the City section gives the minimum clearance above the opening.
function eastEnd(f, p) {
  f.tone = brick;
  const g = f.rise ? 15.767 : 0.58;
  const left = 18.293,
    right = 55.319,
    head = 26.981;
  f.recess = arcade(f, head, [
    [-Infinity, left, 0],
    [left, right, 9.52],
    [right, Infinity, 0],
  ]);
  p.box((left + right) / 2, g - 0.772, -9.501, right - left, head - g + 0.826, 0.26, dark);
  p.box((left + right) / 2, head - 0.039, -4.651, right - left, 0.314, 9.719, shade);
  p.box((left + right) / 2, g - 0.357, -4.533, right - left, 0.42, 9.996, warm);
  for (const x of [left, right]) {
    p.box(x, 0, -4.591, 0.347, head + 0.31, 9.687, warm);
    p.box(x, g - 0.363, 0.237, 0.631, head - g + 0.935, 0.821, ivory);
  }
  p.box(36.944, g, -6.274, 1.145, head - g, 0.828, concrete);
  p.box(36.771, head, 0.222, 37.728, 0.598, 0.783, ivory);
  for (const x of [19.908, 34.94, 38.675, 53.757]) p.column(x, g - 0.185, -0.907, 0.56, 3.263, yellow);
  for (const x of [27.283, 46.596]) {
    p.box(x, head - 0.182, -3.116, 4.172, 0.198, 1.248, ivory);
    p.box(x, head - 1.307, -0.703, 12.88, 0.543, 0.384, yellow);
    if (f.fine)
      for (let j = 0; j < 7; j++)
        p.box(x + (j - 3) * 1.716, head - 1.357, -0.485, 0.473, 0.644, 0.101, dark, -0.36);
  }
  p.sign(36.86, head + 0.984, 0.272, 17.958, 2.231, "WEST GARAGE", null, ivory);
  glazing(f, p, 8.981, g + 0.731, 11.425, 7.315, { kind: 4, cols: 3, transom: 1.316, tint: steel });
  p.box(8.996, g + 8.162, 0.983, 12.095, 0.401, 2.393, ivory);
}

export function garages(f, p, at) {
  if (at(-423.25, 71.44, 5)) eastLower(f, p, 8);
  else if (at(-423.22, 19.09, 95)) eastLower(f, p, 3);
  else if (at(-423.36, -40.71, 94)) eastLower(f, p, 3);
  else if (at(-261.55, 71.49, 272)) parapet(f, p, 3.533, 0.773, 4.856, concrete);
  else if (at(-469.2, -162, 74)) eastRim(f, p, 5);
  else if (at(-412.62, -230.21, 134)) eastRim(f, p, 4);
  else if (at(-360.2, -230.21, 185)) eastRim(f, p, 2);
  else if (at(-431.35, -63.7, 75)) eastRim(f, p, 1);
  else if (at(0, -59.58, 95)) eastEnd(f, p);
  else if (at(0, 0, 5)) west(f, p, 11, [[19.177, 26.265]], true);
  else if (at(196.12, -128.66, 185))
    west(f, p, 7, [
      [16.291, 22.617],
      [28.567, 36.017],
    ]);
  else if (at(230.57, 0, 275))
    west(f, p, 5, [
      [12.317, 20.842],
      [24.084, 33.885],
    ]);
  else if (at(217.41, -128.66, 185))
    west(f, p, 1, [
      [13.721, 21.105],
      [24.033, 32.24],
    ]);
  else if (at(230.57, -105.304, 275) || at(230.57, -128.66, 185) || at(217.41, -128.66, 95)) {
    f.kind = "concrete";
    f.tone = tan;
    for (const y of [16.43, 26.68, 36.37])
      if (y + 4.832 < f.h)
        glazing(f, p, f.w / 2, y, Math.min(9.372, f.w - 3.216), 4.73, { cols: 3, kind: 4, tint: steel });
    p.box(f.w / 2, f.h - 0.261, 0.133, f.w, 0.326, 0.547, ivory);
  } else return false;
  return true;
}
