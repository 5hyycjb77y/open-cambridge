// 53 Smith Place. The address point, small awning and the two service
// bays are on the short east-facing wall, across the yard from the road.
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { awning, band, entrance, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const repairs = {
  12604: {
    kind: "brick",
    tone: 0x874339,
    bearing: 99,
    frontWidth: 55.6,
    floors: 1,
    groundSection: true,
    use: "industrial",
    minH: 5,
    minW: 1.9,
    paint: autoBody,
  },
};

const blue = 0x1c4675,
  edge = 0xc8c7bc,
  slate = 0x4d5255;
const bays = [
  [4.11, 14.73, 11.69, 17.2],
  [35.89, 45.76, 12.24, 12.31],
];

function serviceBay(f, p, a, b, top, depth) {
  const x = (a + b) / 2,
    width = b - a,
    low = ground(f, x);
  surface(
    f,
    p,
    [
      [a, 0.29],
      [b, 0.29],
      [b, -depth],
      [a, -depth],
    ],
    0x777674,
  );
  p.box(x, top - 0.14, -depth / 2, width, 0.16, depth + 0.11, 0x434140);
  p.box(x, -0.53, -depth + 0.05, width, top + 0.53, 0.15, 0x322f2b);
  for (const u of [a, b]) {
    p.box(u, -0.65, -depth / 2, 0.16, top + 0.65, depth + 0.01, 0x665c51);
    p.box(u, low - 0.39, 0.06, 0.31, top - low + 0.46, 0.32, edge);
    if (!f.fine) continue;
    // The far ends of the light strips are the limit of the drawing.
    const fixture = x + 0.67 * (u - x);
    for (const d of [0.28, 0.71]) {
      p.box(fixture, top - 0.46, -d * depth, 0.39, 0.33, depth * 0.37, slate);
      p.box(fixture, top - 0.51, -d * depth, 0.25, 0.08, depth * 0.34, 0xfffbe2);
    }
    p.box(u, top - 0.52, -depth / 2, 0.24, 0.2, depth - 0.13, 0x93938b);
  }
}

function autoBody(f, p) {
  const { w, h } = f;
  // The separate 8.6 ft awning is solid to grade in the old model.
  // Keep its top as a soffit under the middle shade, with the original
  // full brick wall behind the door. All four infill faces must go.
  if (!f.base && Math.abs(h - 12.096) < 0.02 && w < 9) {
    f.omit = true;
    return true;
  }
  band(f, p, h - 0.36, 0.37, 0.52, edge);
  if (f.base || !f.front) return true;
  const cuts = [];
  let left = -Infinity;
  for (const [a, b, top, depth] of bays) {
    cuts.push([left, a, 0], [a, b, depth, top]);
    serviceBay(f, p, a, b, top, depth);
    left = b;
  }
  f.recess = arcade(f, h, [...cuts, [left, Infinity, 0]]);
  light(f, p, 20.21, 5.43, 6.58, 4.91, { cols: 2, rows: 2, frame: slate, bar: 0.22 });
  entrance(f, p, 29.94, 3.58, 10.78, slate);
  light(f, p, 32.48, 1.85, 1.11, 8.75, { frame: slate });
  p.box(20.34, 10.89, 0.16, 5.09, 2.93, 0.28, 0xe4e1d7);
  p.box(20.34, 10.95, 0.34, 5.12, 0.57, 0.12, 0x973a32);
  letters(f, p, 20.34, 12.35, 0.33, 4.84, 1.32, "AUTO REPAIR", 0x833432);
  awning(f, p, 9.29, 14.52, 13.62, blue, 3.19);
  awning(f, p, 29.96, 8.93, 12.84, blue, 3.24);
  awning(f, p, 40.76, 11.89, 13.22, blue, 3.53);
  // The text faces out from the front hems, just clear of the canvas.
  letters(f, p, 9.29, 13.37, 3.62, 11.3, 0.52, "AUTO BODY", edge);
  letters(f, p, 29.96, 12.61, 3.67, 6.23, 0.5, "53 SMITH PL", edge);
  p.apron(
    [
      [2, 0],
      [47.3, 0],
      [47.3, 20.2],
      [2, 20.2],
    ],
    0x898884,
  );
  return true;
}
