// 1035 Cambridge. The two office wings meet inside the parking court.
// Neither the longest wall nor the wall parallel to Cambridge Street
// carries the main entrance. Keep the glazed lobby on its own 14.84 ft face.
import { pivot } from "../neighborhood-joinery.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { band, facing, flight, light } from "./joinery.mjs";
import { roofAt, roofLight } from "./shed-parts.mjs";

export const cambridgeAtrium = {
  7536: {
    bearing: 204.91,
    frontWidth: 14.84,
    minW: 2.25,
    minH: 5,
    floors: 2,
    seams: true,
    kind: "stucco",
    tone: 0xd4b9a7,
    paint: exterior,
    exteriorNote:
      "The pink office wings, blue entrance tower, glazed gable and green awning follow a January 2016 view into the parking court. The 2026 City aerial shows eight rows of four roof lights over the lobby. Stair rises, side and rear openings, service doors and colors are estimates.",
  },
};

const blue = 0x204455,
  deep = 0x172e39,
  tile = 0x1c5264,
  glass = 0x344956,
  ash = 0x595957,
  zinc = 0xabaeab,
  pallor = 0xe0dfd5,
  black = 0x292727,
  umber = 0x64453e,
  flagstone = 0x9b9386;
const joinery = 0x665953,
  green = 0x0e4e52,
  burgundy = 0x78483c;

function atriumRoof(f, p) {
  if (!f.roof?.length) return;
  const at = roofAt(f);
  // The actual ridge lies left of centre. A rectangle that crosses
  // that line would float at the eave or cut through the pitched roof.
  for (const [lo, hi] of [
    [-0.55, 7.79],
    [8.11, 17.03],
  ]) {
    const w = (hi - lo) / 2;
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 2; i++)
        roofLight(f, p, at, lo + (i + 0.5) * w, 4.02 + (j + 0.5) * 5.07, w - 0.028, 5.04, glass);
  }
  p.box(7.94, 40.66, -24.33, 0.41, 0.34, 41.23, pallor);
}

function cap(f, p) {
  f.kind = "metal";
  f.tone = deep;
  const mid = 8.11,
    end = 17.49;
  light(f, p, 7.56, 0.36, 14.45, 18.32, { frame: zinc, kind: 4, rows: 5, bar: 0.134, z: 0.179 });
  p.form(
    [
      [-0.64, 18.91],
      [mid, 22.86],
      [end, 18.91],
    ],
    0.148,
    glass,
  );
  for (const x of [-0.6, end]) rail(p, x, 18.95, mid, 22.92, 0.219, 0.297, 0.421, pallor);
  for (const x of [0.24, 4.15, mid, 12.1, 14.79]) {
    const h = 22.9 - (x < mid ? (mid - x) / 8.75 : (x - mid) / 9.38) * 3.95;
    p.box(x, 0.12, 0.278, 0.18, h - 0.17, 0.21, zinc);
  }
  for (const y of [0.11, 18.79]) p.box(7.51, y, 0.22, 14.83, 0.177, 0.29, zinc);
}

function landing(f, p) {
  // City stairs form a single bent flight with three faces. The
  // entry-level return cluster is about 3.5 ft above the Walk base.
  const top = 3.53;
  const inner = [
      [0.08, 0.12],
      [0.52, 7.62],
      [7.24, 13],
      [15.21, 12.68],
    ],
    outer = [
      [-3.48, 0.11],
      [-3.13, 9.21],
      [5.54, 16.78],
      [15.37, 16.4],
    ];
  const point = (j, i) => {
    const [a, b] = inner[j],
      [c, d] = outer[j];
    const t = i / 4;
    const low = ground(f, c, d) - 0.033;
    return [a + (c - a) * t, top + (low - top) * t, b + (d - b) * t];
  };
  // Full-width slab at the threshold. Fan the paving and treads
  // beyond it to meet the survey at both corners of the flight.
  p.box(7.73, top - 0.53, 3.76, 15.24, 0.53, 7.59, burgundy);
  p.form([point(1, 0), point(2, 0), point(3, 0), [15.31, top, 7.55]], 0, burgundy, "plan");
  for (let j = 0; j < 3; j++) {
    const plane = j === 0 ? "side" : "wall";
    for (let i = 0; i < 4; i++) {
      const a = point(j, i),
        b = point(j + 1, i),
        c = point(j + 1, i + 1),
        d = point(j, i + 1);
      const foot = [a[0], d[1], a[2]],
        toe = [b[0], c[1], b[2]];
      p.form([a, b, toe, foot], 0, umber, plane);
      p.form([foot, toe, c, d], 0, flagstone, "plan");
      if (j === 2) p.form([b, c, [c[0], 0.6, c[2]], [b[0], 0.6, b[2]]], 0, umber, "side");
    }
  }
  for (const j of [0, 1, 2, 3]) {
    const [a, h, b] = point(j, 0),
      [x, y, z] = point(j, 4),
      length = Math.hypot(x - a, z - b);
    const local = pivot(p, a, b, -Math.atan2(z - b, x - a));
    rail(local, 0, h + 2.88, length, y + 2.88, 0, 0.107, 0.134, black);
    for (const i of [0, 2, 4]) {
      const [x, bottom, z] = point(j, i);
      p.box(x, bottom - 0.48, z, 0.111, 3.37, 0.113, black);
    }
  }
  p.box(15.24, 0.67, 6.4, 0.19, top - 0.68, 12.76, umber);
  // The mapped drive ends on a diagonal, leaving grass under the
  // steps. The aerial shows a sidewalk along the left wing, which
  // broadens to fill this gap. Keep the existing tree island clear.
  p.apron(
    [
      [-73.48, 1.51],
      [-73.48, 8.17],
      [-18.67, 6.65],
      [-18.67, -0.33],
    ],
    0xc7bfb4,
  );
  p.apron(
    [
      [-18.67, -0.33],
      [-18.67, 6.65],
      [15.03, 38.12],
      [16.86, 7.19],
      [16.45, -0.08],
      [0, 0],
      [-0.05, -0.96],
    ],
    0xbeb6aa,
  );
  p.apron(
    [
      [15.03, 38.12],
      [15.3, 44.41],
      [20.39, 79.16],
      [37.27, 79.16],
      [28.15, 6.57],
      [16.86, 7.19],
    ],
    0x86817a,
  );
  if (f.fine)
    for (const d of [59.04, 67.33, 75.55])
      p.apron(
        [
          [-24.24, d],
          [-5.65, d - 0.61],
          [-5.65, d - 0.3],
          [-24.24, d + 0.31],
        ],
        0xd7d3ca,
        true,
      );
  return top;
}

function lobby(f, p) {
  f.kind = "metal";
  f.tone = blue;
  const deck = landing(f, p);
  door(f, p, 7.57, 5.68, 7.05, zinc, 0.193, deck + 0.135);
  for (const x of [2.49, 12.54])
    light(f, p, x, deck + 0.42, 3.93, 6.91, { frame: zinc, z: 0.23, kind: 4, cols: 2, bar: 0.158 });
  for (const x of [1.32, 3.61, 11.35, 13.68]) p.box(x, deck + 3.28, 0.32, 1.92, 0.097, 0.122, pallor);
  p.box(7.46, 10.97, 0.11, 14.96, 0.39, 0.46, black);
  const width = 15.13;
  p.box(7.48, 11.29, 2.71, width, 3.47, 0.245, deep);
  p.form(
    [
      [-0.08, 17.87, -0.14],
      [15.05, 17.87, -0.14],
      [15.05, 14.74, 2.81],
      [-0.08, 14.74, 2.81],
    ],
    0,
    green,
    "plan",
  );
  for (const u of [-0.08, 15.05])
    p.form(
      [
        [u, 17.87, -0.14],
        [u, 14.74, 2.81],
        [u, 11.29, 2.81],
        [u, 11.29, -0.14],
      ],
      0,
      green,
      "side",
    );
  p.box(7.48, 11.25, 1.33, width, 0.19, 2.79, deep);
  if (f.dist < (f.mobile ? 164 : 254))
    for (const [word, y, w] of [
      ["1035", 12.63, 4.61],
      ["Cambridge Street", 11.07, 12.11],
    ])
      p.sign(7.48, y, 2.89, w, 2.22, word, null, pallor, 0, false, 0);
  atriumRoof(f, p);
}

function unit(f, p, x, y, w, h, seed) {
  light(f, p, x, y, w, h, { frame: joinery, z: 0.172, kind: 1, seed });
  if (f.fine) {
    p.box(x, y - 0.12, 0.16, w + 0.34, 0.124, 0.373, joinery);
    p.box(x, y + 1.42, 0.231, w, 0.152, 0.107, black);
  }
}

// Separate measurements for the two runs in the court. The opening
// pairs next to the lobby are interrupted on each wing in a different bay.
function leftWing(f, p) {
  band(f, p, -0.21, 6.15, 0.171, umber);
  for (const x of [3.92, 8.72, 15.76, 20.48, 28.41, 33.02, 41.09, 45.83, 55.74, 70.65]) {
    const t = x / f.w;
    unit(f, p, x, 6.17 + 0.23 * t, 3.42, 5.37, 0.34);
    unit(f, p, x, 19.22 + 1.69 * t, 3.46, 5.18, 0.74);
  }
  for (const x of [10.52, 23.97, 36.9, 49.97, 63.2]) p.box(x, 5.95, 0.021, 0.053, 24.58, 0.078, 0x9b8072);
  if (f.fine)
    for (const x of [9, 37.55, 63.96]) {
      p.box(x, 3.18, 0.139, 1.41, 2.1, 0.13, pallor);
      p.box(x, 4.16, 0.221, 1.37, 0.77, 0.056, 0x803935);
    }
}

function rightWing(f, p) {
  band(f, p, -0.31, 7.53, 0.188, umber);
  for (const x of [4.09, 10.23, 19.12, 25.18, 33.44, 42.47, 48.62, 56.57, 62.54, 69.93]) {
    const t = x / f.w,
      w = 4.08 - 0.38 * t;
    unit(f, p, x, 7.44 + 0.33 * t, w, 6.12, 0.04);
    unit(f, p, x, 18.96 - 0.66 * t, w, 5.93, 0.86);
  }
  for (const x of [14.76, 29.15, 38.05, 52.55, 66.37]) p.box(x, 7.21, 0.027, 0.064, 23.24, 0.086, 0x9b8072);
}

function sideEntry(f, p) {
  const h = 3.07;
  p.box(3.44, h - 0.39, 1.7, 4.87, 0.39, 3.53, flagstone);
  door(f, p, 3.47, 3.56, 7.21, deep, 0.24, h + 0.131);
  flight(f, p, 3.44, 4.74, h, 8.08, 3, umber, 3.42, [1.23, 5.65]);
  p.box(3.47, 10.92, 0.84, 5.19, 0.32, 1.98, zinc);
}

function exterior(f, p) {
  const { w, h, base } = f;
  if (f.front) lobby(f, p);
  else if (base) {
    if (facing(f, 205.03, 0.05) && Math.abs(w - 14.9) < 0.03) cap(f, p);
    else {
      f.kind = "metal";
      f.tone = h > 7 ? 0x8d8a7f : zinc;
      band(f, p, h - 0.28, 0.32, 0.33, ash);
      if (h > 7 && w > 20)
        for (let i = 3.83; i < w - 3; i += 7.41) {
          p.box(i, 1.53, 0.091, 4.75, 3.93, 0.313, joinery);
          if (f.fine) for (let k = 0; k < 8; k++) p.box(i, 1.74 + k * 0.469, 0.269, 4.61, 0.118, 0.124, zinc);
        }
    }
  } else if (h > 34 && w < 11) {
    f.kind = "metal";
    f.tone = tile;
    band(f, p, h - 0.38, 0.41, 0.34, zinc);
    if (f.fine) for (let y = 1.4; y < h - 0.54; y += 1.15) band(f, p, y, 0.026, 0.068, blue);
  } else {
    band(f, p, h - 0.27, 0.28, 0.316, joinery);
    if (facing(f, 202.93, 0.1) && w > 70) leftWing(f, p);
    else if (facing(f, 287.75, 0.11) && w > 70) rightWing(f, p);
    else if (w > 9.8) {
      const main = facing(f, 189.84, 0.1) && w > 99;
      if (main) sideEntry(f, p);
      if (h < 22) {
        band(f, p, 0.08, 3.57, 0.144, umber);
        return true;
      }
      band(f, p, -0.24, main ? 3.11 : 4.91, 0.119, umber);
      const bays = Math.max(1, Math.round(w / 14.91)),
        step = w / bays;
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * step;
        for (const u of [x - 2.86, x + 2.86]) {
          if (u < 2.08 || u > w - 2.08) continue;
          unit(f, p, u, h - 11.21, 3.68, 5.73, (i % 4) * 0.241);
          if (!(main && u < 8.2)) unit(f, p, u, 5.56, 3.68, 5.87, (i % 3) * 0.244);
        }
      }
    }
  }
  return true;
}
