// The silhouettes and rooftop equipment already have City sources.
// These elevations stop at the coping. All measurements in wall feet.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, entrance, facing, flight, letters, light, slate } from "./joinery.mjs";
import { lamp, shutter } from "./shed-parts.mjs";

const spans = { minW: 2.2, minH: 5 };
export const concordWest = {
  12190: {
    ...spans,
    bearing: 194,
    floors: 1,
    use: "industrial",
    kind: "brick",
    tone: 0xa3543f,
    requiresTerrain: true,
    surveyBase: 8.813,
    paint: lowWing,
    exteriorNote: "The walls and roof sit at the survey elevation here, about 6 ft below the uphill sidewalk.",
  },
  12231: { ...spans, bearing: 190, floors: 2, use: "office", kind: "metal", tone: 0x312f31, paint: curtain },
  12690: {
    ...spans,
    bearing: 279,
    floors: 1,
    use: "industrial",
    kind: "brick",
    tone: 0xab5946,
    requiresTerrain: true,
    surveyBase: 5.821,
    paint: panelShop,
    exteriorNote:
      "The illustration uses the downhill mesh datum and the two mapped stair runs on the west side.",
  },
};

const aluminum = 0xd6d7d1,
  black = 0x272629,
  granite = 0x908e86;

// 665. The low roof is about 10 ft over Concord and 17 ft over the
// downhill yard. The upper wall returns behind it after just 20.7 ft.
function lowWing(f, p) {
  const { w, h } = f;
  const steel = 0x353432;
  band(f, p, h - 0.53, 0.52, 0.43, 0x6a5c53);
  if (f.base) return true;
  const sash = (x, width, cols = 2, y = 8.53, height = 5.32) =>
    light(f, p, x, y, width, height, { frame: steel, cols, rows: 2, bar: 0.18, sill: steel });
  if (f.front) {
    sash(16.58, 15.47, 4, 7.74, 5.62);
    sash(33.81, 8, 2, 7.79, 5.38);
    // The doorway is at the very edge of the exterior view. Use the
    // address point and the change in cladding for its position.
    p.box(44.49, 5.72, 0.032, 9.84, h - 6.27, 0.126, 0x819b97);
    entrance(f, p, 44.49, 5.73, 14.25, steel);
    letters(f, p, 44.49, 15.3, 0.16, 3.53, 1.05, "665", black);
    sash(59.92, 10.52, 3);
    sash(72.03, 6.95);
  } else if (facing(f, 194)) {
    if (w > 24) {
      sash(13.93, 14.43, 4, 8.7, 5.48);
      band(f, p, 3.8, 1.39, 0.22, granite);
      if (f.fine) {
        for (const x of [2.77, 4.36, 5.33]) {
          const grade = f.rise?.(x, 1.53) ?? 4.8;
          p.column(x, grade, 1.53, 0.111, 8.85 - grade, steel);
          p.box(x, 7.12, 1.53, 0.87, 1.18, 0.63, 0x656669);
        }
      }
    } else {
      // The City extrusion of this 16.5 ft strip follows the coping.
      // The returns near the glass run 1.2–1.6 ft behind that edge.
      // Keep the short end walls filled and the lintel in place.
      const a = 0.26,
        b = w - a,
        depth = 1.42,
        top = 15.86;
      f.recess = arcade(f, top, [
        [-Infinity, a, 0],
        [a, b, depth],
        [b, Infinity, 0],
      ]);
      for (const u of [a, b]) p.box(u, 0, -depth / 2, 0.13, top, depth + 0.04, 0x8c4936);
      p.box(w / 2, top - 0.13, -depth / 2, b - a, 0.15, depth + 0.08, 0x655347);
      for (const x of [3.82, 12.46])
        light(f, p, x, 8.19, 6.52, 5.52, {
          frame: steel,
          cols: 2,
          rows: 2,
          bar: 0.18,
          sill: steel,
          z: 0.18 - depth,
        });
    }
  } else if (facing(f, 284)) {
    band(f, p, 0, 5.46, 0.18, 0xb7afa1);
    if (w < 23) sash(9.83, 6.57, 2, 8.81, 5.13);
    else {
      sash(76.1, 7.42, 2, 8.21, 4.27);
      sash(58.83, 1.29, 1, 8.12, 4.11);
      p.box(91.52, 14.83, 0.15, 2.39, 1.6, 0.3, steel);
      if (f.fine) for (let j = 0; j < 6; j++) p.box(91.52, 15 + 0.25 * j, 0.32, 2.32, 0.074, 0.11, granite);
    }
  } else if (facing(f, 14) && w > 100) {
    // A surveyed path and landing lead to this part of the yard wall.
    entrance(f, p, 82.33, 3.5, 10.45, steel);
  }
  return true;
}

// 701. The corner is a full-height white post. The two visible faces
// divide into 27 and 23 bays. A separate four-bay vestibule interrupts
// only the lower ribbon. Keep the dark infill between stories opaque.
function curtain(f, p) {
  const { w, h } = f;
  if (f.base || w < 14 || h < 27) {
    band(f, p, h - 0.46, 0.45, 0.36, aluminum);
    return true;
  }
  const n = Math.round((w - 2) / 4);
  const at = (i) => 1 + ((w - 2) * i) / n;
  const stiles = f.front ? [13, 17] : null;
  const y = 4.96;
  band(f, p, 0, 0.87, 0.2, granite);
  band(f, p, 0.87, y - 0.87, 0.13, 0x342d2b);
  band(f, p, h - 0.49, 0.48, 0.72, aluminum);
  // A single reflection behind each uninterrupted run. The projecting
  // fins stay visible as the camera backs away down the car park.
  const ribbon = (a, b, bottom, height) => {
    const x = (at(a) + at(b)) / 2,
      width = at(b) - at(a);
    p.glass(x, bottom, 0.172, width, height, 1, 0.46);
    for (const v of [bottom, bottom + height]) p.box(x, v - 0.058, 0.203, width, 0.116, 0.112, aluminum);
    if (f.fine) p.box(x, bottom + 1.44, 0.21, width, 0.092, 0.108, aluminum);
  };
  ribbon(0, n, 17.22, 7.24);
  if (stiles) {
    ribbon(0, stiles[0], y, 6.37);
    ribbon(stiles[1], n, y, 6.37);
    vestibule(f, p, at(13), at(17));
  } else ribbon(0, n, y, 6.37);
  for (let i = 0; i <= n; i++) {
    const start = stiles && i > stiles[0] && i < stiles[1] ? 14.24 : y;
    const edge = !i || i === n;
    p.box(
      at(i) + (edge ? (i ? 0.36 : -0.36) : 0),
      start,
      0.27,
      edge ? 0.93 : 0.295,
      h - start - 0.49,
      0.54,
      aluminum,
    );
  }
  return true;
}

function vestibule(f, p, left, right) {
  // The mapped porch runs 53.5–70.7. Returns above it reach 14.2 ft
  // high and extend a little over six feet out over the stair.
  const x = left + 10,
    floor = 3.13,
    landing = 3.55,
    width = right - left;
  const middle = (left + right) / 2;
  p.box(middle, -0.4, landing / 2, width, floor + 0.4, landing, granite);
  flight(f, p, middle, width, floor, 7.65, 4, granite, landing, [left + 0.5, x - 4.45, right - 0.5]);
  door(f, p, x, 6.58, 7.65, black, 0.26, floor + 0.14);
  light(f, p, left + 3.05, floor + 0.39, 5.56, 7.53, { frame: aluminum, cols: 2 });
  light(f, p, right - 1.36, floor + 0.39, 2, 7.53, { frame: aluminum });
  light(f, p, middle, 11.39, width - 0.53, 1.75, { frame: aluminum, cols: 4 });
  p.box(63.38, 13.38, 3.13, 19.8, 0.85, 6.26, black);
  p.box(63.38, 13.29, 3.14, 19.62, 0.09, 6.12, 0x93948e);
  letters(f, p, 63.38, 13.78, 6.31, 3.87, 0.72, "701", aluminum);
}

const porcelain = 0xeeeae1,
  cobalt = 0x30588a,
  sheet = 0xbac1c7;

// The white metal flights are parallel in plan, with different widths,
// lengths and sidewalk heights. Seat the bottom of each independently.
function stair(f, p, x, width, top, depth, landing, count, label) {
  const rails = [x - width / 2 + 0.17, x + width / 2 - 0.17];
  const leaf = label === "D" ? x + 1.31 : x;
  p.box(x, top - 0.48, landing / 2, width, 0.48, landing, porcelain);
  door(f, p, leaf, 3.56, 7.38, aluminum, 0.28, top + 0.13);
  light(f, p, leaf, top + 7.89, 3.49, 1.73, { frame: aluminum });
  flight(f, p, x, width, top, depth, count, porcelain, landing);
  const foot = ground(f, x, depth) - 0.033;
  const step = (top - foot) / (count + 1);
  const run = (depth - landing) / count;
  for (const u of rails) {
    p.box(u, top + 2.91, landing / 2, 0.14, 0.13, landing, porcelain);
    const toe = depth - run / 2;
    const drop = step * count;
    const rake = Math.atan2(drop, toe - landing);
    // Rotate a rail in the vertical plane perpendicular to the wall.
    p.box(
      u,
      top + 2.91 - drop / 2,
      (toe + landing) / 2,
      Math.hypot(drop, toe - landing),
      0.13,
      0.14,
      porcelain,
      -rake,
      -Math.PI / 2,
    );
    for (const d of [0.15, landing - 0.14]) {
      const y = ground(f, u, d) - 0.34;
      p.box(u, y, d, 0.18, top - y + 2.96, 0.18, porcelain);
    }
    for (let i = 0; i < count; i++) {
      const d = landing + (i + 0.5) * run,
        y = top - (i + 1) * step;
      const high = top + 3.01 - (drop * (d - landing)) / (toe - landing);
      p.box(u, y - 0.11, d, 0.094, high - y + 0.11, 0.094, porcelain);
    }
    if (f.fine) for (let i = 1; i < 8; i++) p.box(u, top, (landing * i) / 8, 0.071, 2.98, 0.071, porcelain);
  }
  p.box(leaf - 2.82, top + 4.1, 0.27, 1.51, 1.96, 0.23, cobalt);
  letters(f, p, leaf - 2.82, top + 5.02, 0.416, 1.12, 1.12, label, porcelain);
}

function panelShop(f, p) {
  const { w, h } = f;
  if (f.base) return true;
  band(f, p, h - 0.36, 0.38, 0.49, aluminum);
  if (!facing(f, 279)) {
    if (facing(f, 189) && w > 50) {
      band(f, p, 0, 5.24, 0.23, porcelain);
      for (let j = 0; j < 8; j++) p.box(17.97, 12.56 + 0.45 * j, 0.24, 20.3, 0.25, 0.55, slate);
    }
    return true;
  }
  const sash = (x, width = 3.52, y = 8.44) =>
    light(f, p, x, y, width, 5.17, { frame: slate, bar: 0.173, cols: width > 6 ? 2 : 1, rows: 4, kind: 4 });
  if (h < 19) {
    f.kind = "metal";
    f.tone = porcelain;
    band(f, p, 16.47, 0.92, 1.25, cobalt);
    p.box(w / 2, 16.28, 1.12, w, 0.21, 2.41, aluminum);
    for (const x of [10.74, 23.64, 32.31, 49.24]) sash(x, 3.44, 7.37);
    stair(f, p, 38.96, 8.03, 4.63, 13.78, 5.07, 7, "D");
    return true;
  }
  const facingStrip = (a, b, y, height, color) => {
    p.box((a + b) / 2, y, 0.051, b - a, height, 0.169, color);
    if (f.fine) for (let u = a + 6.13; u < b - 0.3; u += 6.13) p.box(u, y, 0.14, 0.043, height, 0.043, granite);
  };
  facingStrip(0, w, 13.71, 3.09, sheet);
  if (f.front) {
    facingStrip(0, 63.2, 0, 5.16, porcelain);
    facingStrip(74.97, 97.08, 0, 5.16, porcelain);
    facingStrip(113.69, w, 0, 5.16, porcelain);
    for (const [a, b] of [
      [0, 63.2],
      [74.97, 97.08],
      [113.69, w],
    ])
      facingStrip(a, b, 5.17, 3.12, sheet);
    for (const x of [9.34, 24.16, 41.91, 54.67, 84.49, 119.61]) sash(x, 7.69);
    entrance(f, p, 69.59, 4.43, 11.54, slate);
    stair(f, p, 100.19, 5.33, 5.27, 15.51, 6.91, 7, "E");
    p.box(100.19, 15.59, 1.24, 10.41, 0.68, 2.71, cobalt);
    shutter(f, p, 109.03, 8.71, ground(f, 109.03), 13.35, aluminum, granite);
    for (const x of [54.3, 96.61]) lamp(f, p, x, 18.33);
  } else {
    facingStrip(0, w, 0, 5.16, porcelain);
    facingStrip(0, w, 5.17, 3.12, sheet);
    for (const x of [4.66, 13.69, 22.7]) sash(x);
    sash(34.07, 7.07);
    letters(f, p, 4.97, 19.32, 0.17, 5.2, 1.97, "763", porcelain);
    lamp(f, p, 18.08, 18.34);
  }
  return true;
}
