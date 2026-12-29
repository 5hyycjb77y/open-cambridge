// Shady Hill 511, between the field and the Beginners building.
// The two long paths approach from the north. The Beehive sign is
// visible above the eastern doors in the school's campus photograph.
import fitted from "./beehive-roof.json" with { type: "json" };
import { sectionShell } from "../survey-section.mjs";
import { glazing } from "../glazing.mjs";
import { shingles } from "./shallow-roofs.mjs";
import { northDoors } from "./beehive-entry.mjs";
import { yard } from "./beehive-yard.mjs";
import { bank, field, roofLights } from "./beehive-field.mjs";
import { rail } from "../../district-stonework.mjs";
export const beehive = {
  name: "Shady Hill School · The Beehive",
  kind: "vertical siding",
  tone: 0xa0a5a9,
  roof: 0x5d605c,
  bearing: 167.9906,
  frontWidth: 61.1055,
  floors: 2,
  minW: 3.74,
  minH: 3.04,
  surveyBase: 5.315,
  peak: 36.998,
  terrace: true,
  seams: true,
  groundSection: "piers",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [64, 122],
      [
        [0, 83.864, -37.377, 34.244],
        [5, 83.864, -30.983, 36.608],
        [9, 92.756, -78.741, 18.943],
        [19, 27.783, -71.443, 21.644],
        [20, 27.782, -50.52, 20.884],
        [21, 27.782, -37.378, 34.244],
        [27, 0.001, -37.379, 34.244],
        [29, 0, 0, 20.443],
        [32, 61.105, -12.647, 20.443],
        [35, 121.061, -12.645, 20.443],
        [44, 4.876, -58.799, 18.043],
        [47, 15.892, -50.521, 20.884],
        [50, 121.061, -0.53, 9.793],
        [57, 115.134, -59.496, 17.745],
        [63, 127.007, -38.106, -0.002],
      ],
    ),
  shapeNote:
    "Walk fits the steps over the field and the two north wings to the 2021 laser survey. Geometry keeps the City model from 2010.",
  draw,
};

const flashing = 0x656868,
  chalk = 0xb2b5b5,
  iron = 0x555b60;
function corner(f, p, x) {
  const y = (f.rise?.(x, 0) ?? 0) + 0.338;
  p.box(x, y - 0.718, 0.222, 0.195, f.h - y + 0.388, 0.245, flashing);
  p.box(x, f.h - 1.027, 0.316, 0.269, 0.536, 0.39, chalk);
  for (const a of [1.871, 9.411, 16.614]) if (a < f.h - 0.97) p.box(x, a, 0.187, 0.253, 0.086, 0.374, iron);
}
function eaves(f, p, sloped) {
  const { w, h, left, right } = f;
  if (sloped && Math.abs(left - right) > 0.34) {
    rail(p, -0.186, left - 0.228, w + 0.186, right - 0.228, 0.297, 0.316, 0.802, chalk);
    rail(p, -0.186, left - 0.02, w + 0.186, right - 0.02, 0.64, 0.106, 0.238, iron);
  } else {
    p.box(w / 2, h - 0.385, 0.364, w + 1.168, 0.364, 1.063, flashing);
    p.box(w / 2, h - 0.239, 0.821, w + 1.281, 0.217, 0.219, chalk);
  }
}

function north(f, p, x) {
  const { w } = f;
  if (w > 34) {
    // Four panes above the west end, the long lower bank under it,
    // and a partly obscured strip next to the higher eastern return.
    bank(f, p, 27.694, 13.876, 4, 2.96, 5.036);
    bank(f, p, 21.732, 4.388, 9, 2.558, 4.264);
    bank(f, p, 4.443, 4.388, 3, 2.773, 4.264);
    corner(f, p, 12.664);
  } else if (w > 28) {
    f.tone = 0xa3abae;
    bank(f, p, 6.942, 4.498, 4, 2.788, 4.108);
    for (const k of [7.076, 20.901]) {
      bank(f, p, k, 12.938, 4, 3.147, 4.994);
      if (f.fine)
        for (let i = -1.5; i < 2; i++) {
          const a = k + i * 3.147;
          p.box(a, 12.989, 0.306, 2.917, 2.334, 0.103, 0x727a7b);
          p.box(a, 15.274, 0.379, 3.039, 0.094, 0.104, chalk);
        }
    }
    corner(f, p, 0.215);
    corner(f, p, 27.978);
  } else if (w > 11.6 && x > 120) {
    for (const y of [4.081, 13.684]) bank(f, p, w / 2, y, 4, 2.511, 4.393);
  } else if (w > 10 && x > 100) {
    // The narrow projection immediately left of the sign is blind.
    p.box(w - 0.922, 8.794, 0.366, 0.441, 0.442, 0.411, 0xdbdbd5);
    corner(f, p, 0.073);
  } else if (w > 10) {
    corner(f, p, w - 0.137);
  } else if (w < 6) {
    p.box(w - 0.322, 0.587, 0.106, 0.233, 33.431, 0.211, flashing);
  }
}

function sides(f, p, east) {
  const { w, h } = f;
  if (!east && w > 35) return field(f, p, true);
  if (east && w > 27) {
    f.tone = 0x999da0;
    for (const y of [4.713, 12.736]) {
      bank(f, p, 4.498, y, 3, 2.123, 4.184);
      bank(f, p, 22.956, y, 3, 2.681, 4.248);
    }
    corner(f, p, w - 0.284);
    p.box(w - 1.488, 11.162, 0.242, 0.611, 0.783, 0.531, 0xaaa9a5);
    p.box(w - 1.488, 10.931, 0.273, 0.898, 0.259, 0.663, iron);
    for (const u of [1.058, 2.807, 4.581, 6.355]) p.box(u, 8.719, 0.157, 0.124, 3.953, 0.294, flashing);
  } else if (east && w > 22) {
    for (const y of [4.037, 12.759]) {
      bank(f, p, 5.725, y, 3, 2.881, 4.772);
      bank(f, p, 17.528, y, 4, 2.891, 4.772);
    }
    corner(f, p, 0.202);
  } else if (!east && w > 21) {
    p.box(5.669, 1.24, 0.143, 4.716, 3.77, 0.228, 0x899683);
    p.box(5.747, 1.849, 0.298, 2.162, 1.048, 0.103, 0xa0a89c);
  } else if (!east && w > 20) {
    // The west entrance has a short line of side windows as well.
    for (const y of [4.022, 13.156]) bank(f, p, w - 5.285, y, 3, 2.61, 4.528);
  } else if (h > 16 && w > 11) {
    for (const y of [3.943, 13.257]) bank(f, p, w * 0.51, y, 3, 3.04, 4.373);
  } else if (w > 7 && h > 16) {
    if (east) bank(f, p, w / 2, 4.258, 2, 2.785, 4.311);
    if (east || w < 7.8) bank(f, p, w / 2, 12.607, 2, 2.821, 4.244);
  } else if (w > 9) {
    for (const a of [1.121, w - 1.121]) p.box(a, 0.132, 0.179, 0.132, h - 0.508, 0.255, flashing);
  }
}
function service(f, p) {
  const { w } = f;
  if (w > 30) {
    bank(f, p, 8.21, 3.523, 4, 3.344, 4.211);
    for (const x of [9.127, 25.989]) bank(f, p, x, 13.28, 4, 3.127, 4.728);
    for (const s of [-1, 1]) {
      const x = 25.439 + s * 1.608;
      p.box(x, 1.161, 0.197, 3.201, 7.092, 0.226, 0x5f6667);
      glazing(f, p, x, 4.234, 2.072, 2.297, { kind: 3, z: 0.37, tint: iron });
      p.box(x - s * 1.327, 4.049, 0.422, 0.139, 0.419, 0.187, 0xbfbcb2);
    }
    p.box(25.419, 0.516, 0.319, 6.719, 0.688, 1.721, 0x9b9992);
    p.box(25.454, 8.341, 0.689, 6.82, 0.213, 1.862, iron);
  } else {
    for (const x of [3.816, 11.947, 20.228]) {
      p.box(x, 2.968, 0.147, 5.747, 3.814, 0.181, 0x676f70);
      if (f.fine) for (let j = 0; j < 12; j++) p.box(x, 3.161 + j * 0.287, 0.242, 5.419, 0.112, 0.242, 0x4c5355);
    }
    corner(f, p, w - 0.257);
  }
}
function draw(f, p) {
  const { w, h, bearing: a } = f;
  // Use the position as well as the width. The two recessed doors
  // and the short face behind the east return are nearly equal.
  const x = (f.X - fitted.wall[0]) * fitted.wall[2] + (f.Y - fitted.wall[1]) * fitted.wall[3];
  if (f.base) {
    if (a > 160 && a < 170) {
      bank(f, p, w / 2, 1.657, 6, 2.963, 3.059);
      p.box(w / 2, h - 0.227, 0.305, w + 0.215, 0.212, 0.829, flashing);
    }
    return;
  }
  const east = a < 100,
    west = a > 250 && a < 270,
    n = a > 340;
  if (n && w > 11.6 && w < 12.2 && x < 118) return northDoors(f, p, x > 80);
  if (!n || w > 10) eaves(f, p, east || west);
  const bottom = (f.rise?.(w / 2, 0.207) ?? 0) + 0.955;
  p.box(w / 2, -1.427, 0.094, w, 1.427 + bottom, 0.289, 0x9e9b91);
  p.box(w / 2, bottom - 0.096, 0.13, w, 0.102, 0.31, iron);
  for (const u of [0.107, w - 0.107]) p.box(u, bottom, 0.147, 0.172, h - bottom - 0.205, 0.185, 0x777e82);
  if (f.front) {
    field(f, p, false);
    shingles(f, p);
    roofLights(f, p);
    yard(f, p);
  } else if (n) north(f, p, x);
  else if (east || west) sides(f, p, east);
  else service(f, p);
}
