// 102-R Inman, behind the tall red house on Inman Street.
// The neighboring building at 102-2 touches two sides of the high end.
// Coordinates are local feet from the left jamb end of the west wall.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light } from "./shopfronts/joinery.mjs";

const honey = 0xe3bf7d, butter = 0xe6d6ae, chalk = 0xeee6d7, putty = 0xb9ac95;
const bronze = 0x453932, charcoal = 0x322d2c, sill = 0x827369, pewter = 0xafa9a2;
const membrane = 0x746f6b, curb = 0x665d5a, pitch = 0.0803;
const height = y => 13.335 - pitch * y;

export const rear = {
  778: site("374-49", "102-R Inman Street", "wood", honey, 1, 298.81, "residential", {
    sourceParcels: "[[10974,100]]", sourceDate: "2010-04-14", sourcePeak: 14.291, sourceHeight: 15,
    requiresTerrain: true, frontWidth: 22.955, minW: 2, minH: 3, section: true, groundSection: "piers",
    upper: true, displayShape: leanTo, roof: membrane,
    address: "102-R Inman Street", courtView: [2931, -2241, 2935, -2228],
    exteriorSource: {
      label: "City of Cambridge · 2023 and 2024 courtyard views",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "The small rear house at 102-R shares a corner with 102-2. City views show yellow boards, two pairs of dark windows and tall glazing in the side court. A 2021 laser scan and three aerials guide the roof slope and three skylights. The planting, lamps, door panels, trim and partly hidden end window are estimates.",
  }),
};

// Change only the top heights of this survey. All ten edges, including
// both shared runs, keep their original plan, connectivity and low points.
function leanTo(shape, { base }) {
  if (base !== 10.542847633361816 || signature(shape) !== 1771582585) return shape;
  const vertices = shape.vertices.slice();
  for (const [y, ids] of [[-4.505, [17, 19]], [0, [13, 15]], [27.83, [2, 3, 9, 11]], [36.26, [5, 7]]]) {
    for (const i of ids) vertices[i * 3 + 2] = base + height(y);
  }
  return { ...shape, vertices };
}

// The three curbs and the shallow crowns follow the same 1 in 12.45
// pitch. A separate light beyond the high edge belongs to 102-2.
function skylight(p, x, y) {
  const q = pivot(p, x, -y, -Math.PI / 2);
  const h = height(y), tilt = Math.atan(pitch);
  q.box(0, h - 0.065, 0, 4.21, 0.443, 4.19, curb, tilt);
  q.box(0, h + 0.343, 0, 4.31, 0.137, 4.27, chalk, tilt);
  function rim(d, rise) {
    return [[-d, -d], [d, -d], [d, d], [-d, d]].map(([u, v]) => [x + u, height(y - v) + rise, v - y]);
  }
  const outer = rim(1.927, 0.485), inner = rim(1.39, 0.72);
  for (const [i, tint] of [0x50646a, 0x708388, 0x95a7a8, 0x61757d].entries()) {
    const j = (i + 1) % 4;
    p.form([outer[i], outer[j], inner[j], inner[i]], 0, tint, "plan");
  }
  p.form(inner, 0, 0x7c9298, "plan");
}

function rooftop(p) {
  skylight(p, 17.4, 8.9);
  skylight(p, 25.45, 20.1);
  skylight(p, 33.7, 20.1);
  // Low metal vent set slightly uphill of the seam beside the lone light.
  const x = 12.4, y = 9.75, h = height(y);
  p.box(x, h - 0.08, -y, 1.12, 0.176, 1.13, curb);
  p.column(x, h + 0.061, -y, 0.574, 0.37, pewter);
  p.column(x, h + 0.395, -y, 0.732, 0.119, charcoal);
  // Strip laps disappear under the flashing instead of crossing the glass.
  for (const y of [9.94, 19.99]) p.box(19.97, height(y) - 0.015, -y, 39.87, 0.049, 0.159, 0x877f78);
}

function sash(f, p, x, y, w, h, cols = 1, split = 0.53) {
  light(f, p, x, y, w, h, { frame: bronze, z: 0.171, kind: 0, cols, rows: 2, split, bar: 0.113 });
  if (!f.fine && f.dist > 235) return;
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 + 0.183), y - 0.143, 0.064, 0.157, h + 0.296, 0.183, chalk);
  }
  p.box(x, y + h + 0.079, 0.103, w + 0.54, 0.154, 0.242, chalk);
  p.box(x, y - 0.22, 0.146, w + 0.627, 0.16, 0.393, sill);
  p.box(x, y - 0.365, 0.054, w + 0.464, 0.148, 0.18, chalk);
}

function sconce(p, x, h) {
  p.box(x, h - 0.42, 0.065, 0.354, 0.812, 0.166, bronze);
  p.box(x, h - 0.23, 0.272, 0.297, 0.48, 0.248, 0xf8e6bf);
  for (const a of [-0.35, 0.217]) p.box(x, h + a, 0.241, 0.41, 0.146, 0.409, charcoal);
}

// The ground is hidden in the oblique images. Set the threshold from
// the grade here instead of taking the bottom of the shadow for a step.
function court(f, p) {
  const x = 11.76, bottom = ground(f, x, 0.72) + 0.13;
  p.box(x, bottom - 0.543, 0.365, 5.303, 0.543, 0.844, sill);
  p.box(x, bottom, 0.079, 4.958, 10.25 - bottom, 0.218, bronze);
  for (const s of [-1, 1]) {
    const u = x + s * 1.21;
    light(f, p, u, bottom + 1.15, 2.136, 8.9 - bottom, {
      frame: charcoal, kind: 0, rows: 2, split: 0.771, z: 0.321,
    });
    p.box(u, bottom + 0.147, 0.199, 2.089, 0.802, 0.041, 0x705039);
    p.box(u, bottom + 0.249, 0.225, 1.813, 0.587, 0.056, bronze);
    p.box(x + s * 2.518, bottom, 0.114, 0.148, 10.34 - bottom, 0.313, chalk);
    if (f.fine) {
      const handle = x + s * 0.212;
      p.box(handle, bottom + 2.72, 0.47, 0.065, 0.941, 0.082, 0xc29a63);
      for (const h of [2.75, 3.54]) p.box(handle, bottom + h, 0.348, 0.097, 0.081, 0.287, bronze);
    }
  }
  p.box(x, 10.238, 0.125, 5.261, 0.195, 0.39, chalk);
  sash(f, p, 8.24, 4.16, 1.503, 5.866, 1, 0.678);
  sash(f, p, 15.27, 4.14, 1.548, 5.972, 1, 0.671);
  sash(f, p, 18.27, 5.64, 2.143, 5.41, 1, 0.433);
  sconce(p, 23.04, 7.56);
  sash(f, p, 28.71, 5.34, 4.24, 4.409, 2, 0.582);
}

// Corner boards, rake trim and a shallow cap. The exposed face starts
// well clear of the 6.22 ft return shared with the building next door.
function finish(f, p, y0, y1, start = 0) {
  const { w } = f;
  const top = x => height(y0 + (y1 - y0) * x / w);
  const end = w - 0.015;
  rail(p, start, top(start) - 0.238, end, top(end) - 0.238, 0.086, 0.45, 0.26, chalk);
  rail(p, start, top(start) - 0.008, end, top(end) - 0.008, 0.071, 0.091, 0.358, pewter);
  for (const x of start ? [w - 0.232] : [0.232, w - 0.232]) {
    p.box(x, 0.106, 0.024, 0.462, top(x) - 0.497, 0.174, chalk);
  }
  p.box((start + end) / 2, -0.07, 0.034, end - start, 0.746, 0.125, putty);
}

// The returns below the rear edge fall faster than the main roof.
// They run about two feet beyond the old wall over the sunken steps.
function eave(f, p, y, run, fall) {
  const q = pivot(p, f.w / 2, 0, -Math.PI / 2);
  const h = height(y) - 0.039, width = f.w - 0.126;
  rail(q, 0, h - 0.144, run, h - fall - 0.144, 0, 0.292, width, membrane);
  p.box(f.w / 2, h - fall - 0.451, run, width + 0.056, 0.463, 0.108, chalk);
  p.box(f.w / 2, h - fall - 0.025, run, width + 0.06, 0.066, 0.23, pewter);
  if (f.fine) {
    for (const z of [-1, 1]) rail(q, 0, h - 0.25, run, h - fall - 0.25, z * (width / 2 - 0.024), 0.443, 0.106, chalk);
  }
}

export function drawRear(f, p) {
  if (f.front) {
    finish(f, p, 0, 0);
    sash(f, p, 3.31, 6.07, 4.55, 6.06, 2);
    sash(f, p, 17.62, 5.6, 4.48, 6.52, 2);
    sconce(p, 13.45, 8.48);
    rooftop(p);
  } else if (facing(f, 208.81)) {
    f.tone = butter;
    if (f.w > 30) {
      finish(f, p, -4.505, 27.83, 7.15);
      court(f, p);
    } else {
      finish(f, p, 27.83, 36.26);
      sash(f, p, 4.41, 4.71, 5.26, 4.27, 2);
    }
  } else if (facing(f, 28.81)) {
    if (f.w < 5) {
      // The glazed return over a short skirt of vertical boards.
      f.tone = chalk;
      finish(f, p, 0, -4.505);
      sash(f, p, 2.28, 5.26, 3.12, 6.84, 1, 0.648);
      if (f.fine) for (let i = 0; i < 8; i++) {
        p.box(0.759 + 0.432 * i, 0.63, 0.078, 0.082, 4.31, 0.105, putty);
      }
    } else if (f.w > 20) finish(f, p, 27.83, 0);
    else finish(f, p, 36.26, 27.83);
  } else if (facing(f, 118.81)) {
    const y = f.w > 10 && f.w < 16 ? 36.26 : 27.83;
    finish(f, p, y, y);
    if (f.w > 20) eave(f, p, y, 2.14, 0.713);
    else if (f.w > 10) eave(f, p, y, 1.79, 0.72);
  }
  return true;
}
