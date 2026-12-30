// The former store has its own door on the short end of this wedge.
// Keep the house and approach farther up Webster on their existing model.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const pearl = 0xd7dbcd, milk = 0xf8f4e6, trim = 0xe7e4d5;
const copper = 0x88948c, wood = 0x934e33, inset = 0x773f2c;
const ash = 0xaca89f, lead = 0x545559, charcoal = 0x3b4041;

export const websterCorner = {
  5693: site("463-6", "147 Webster Avenue", "wood", pearl, 1, 167.2, "residential", {
    sourceParcels: "[[11003,89.3532]]",
    sourceDate: "2010-04-14",
    sourceHeight: 13.6,
    sourcePeak: 13.705,
    requiresTerrain: true,
    upper: true, section: true,
    minH: 3, frontWidth: 14.41, displayShape: wedge, roof: lead,
    address: "147 Webster Avenue",
    streetView: [5084, -2856, 5066, -2831, 11.87],
    exteriorSource: {
      label: "Cambridge Board of Zoning Appeal · Case 10435",
      url: "https://www.cambridgema.gov/~/media/files/inspectionalservicesdepartment/bza/bza815131.pdf#page=21",
    },
    exteriorNote:
      "The former store at 147 stands at the corner. The Board heard its conversion in 2013 under the shared lot address, 155 Webster, and the City recorded one additional home in 2014. The tall windows, transom, low lights and angled return follow the 2023 and 2024 City views. The gate is shown open as in the 2023 aerial. The swing, paving, sheltered side, door panels and small fittings are estimates.",
  }),
};

// Drain toward the yard. The high course continues around the long,
// diagonal street edge. Heights include Walk's existing terrain seat.
const roof = (x, y) => 12.608 + .02657 * x + .00106 * y;
function wedge(shape, { base }) {
  if (base !== 9.496504783630371 || signature(shape) !== 1290668714) return shape;
  return courtShell(shape, base, 6, 3, [
    [[[0, 0], [20.51, 0], [20.65, 14.41], [.13, 29.31]], roof],
  ]);
}

function longLight(f, p, x, w, sill, h, cols = 1) {
  light(f, p, x, sill, w, h, {
    z: .168, frame: charcoal, rows: 2, split: .781, cols, kind: 0, bar: .096,
  });
  const cap = sill + h;
  for (const side of [-1, 1]) {
    const jamb = x + side * (w / 2 + .19);
    p.box(jamb, sill - .173, .112, .219, h + .432, .215, milk);
    if (f.fine) p.box(jamb - side * .118, sill - .074, .237, .047, h + .136, .073, trim);
  }
  p.box(x, cap + .176, .126, w + .62, .267, .33, trim);
  p.box(x, sill - .295, .143, w + .766, .205, .531, milk);
  if (!f.fine) return;
  p.box(x, cap + .343, .16, w + .76, .088, .437, milk);
  p.box(x, sill - .515, .093, w + .437, .228, .211, trim);
}

// The leaf is swung toward the foot of the step in the 2023 view.
// Its hinge is 58.9% down the first run of mapped fence 14284.
function gate(f, p) {
  const x = 10.934, d = 5.576;
  const hinge = pivot(p, x, d, Math.PI - .345);
  const y = ground(f, x, d), width = 4.517;
  for (const h of [.96, 2.94])
    hinge.box(width / 2, y + h - .062, 0, width, .124, .142, ink);
  for (const u of [.154, width - .065])
    hinge.box(u, y + .412, 0, .134, 2.807, .139, ink);
  if (!f.fine) return;
  for (let j = 1; j <= 7; j++)
    hinge.box(.154 + j * (width - .219) / 8, y + .625, 0, .068, 2.625, .07, ink);
  for (const h of [1.182, 2.775]) p.column(x - .064, y + h, d, .221, .196, charcoal);
  hinge.box(width - .087, y + 2.547, .097, .297, .211, .147, charcoal);
}

function entrance(f, p) {
  p.apron([[.481, .039], [14.561, .039], [8.178, 9.397], [6.46, 11.044],
    [4.252,12.179], [2.468, 12.395], [.432, 11.82]], 0xc2a18b);
  gate(f, p);
  const x = 7.08, sill = 1.96;
  longLight(f, p, 2.68, 2.35, 5.21, 6.491);
  longLight(f, p, 11.51, 2.28, 5.25, 6.388);
  // Two shallow foundation lights lie either side of the entry steps.
  for (const u of [2.725, 11.563]) {
    light(f, p, u, .629, 2.38, .719, { z: .169, frame: lead, cols: 2, kind: 0 });
    p.box(u, 1.436, .153, 2.96, .177, .463, ash);
    if (f.fine) {
      for (const a of [-1, 1]) p.box(u + a * 1.345, .456, .137, .182, .948, .316, ash);
      p.box(u, .435, .201, 2.855, .131, .513, lead);
    }
  }
  const rise = (sill - ground(f, x, 3.38)) / 3;
  for (let i = 0; i < 3; i++) {
    const depth = 1.7 + i * .892, width = 4.625 + i * .124;
    const level = sill - i * rise;
    p.box(x, level - rise - .368, depth / 2, width, rise + .318, depth, ash);
    p.box(x, level - .096, depth / 2 + .032, width + .069, .096, depth + .061, 0xc7bfb2);
  }
  // Set the door behind a pair of broad pilasters. Carry the existing
  // shop transom across both jambs, above the timber leaf.
  p.box(x, sill, .051, 4.746, 8.941, .182, ink);
  p.box(x, sill + .073, .186, 3.428, 8.329, .135, wood);
  for (const side of [-1, 1]) {
    const a = x + side * 2.182;
    p.box(a, sill, .327, .563, 8.982, .74, trim);
    p.box(a, 10.083, .39, .752, .297, .848, milk);
    if (f.fine) {
      p.box(a, sill, .381, .628, .484, .832, milk);
      p.box(a, 2.47, .726, .31, 7.59, .067, milk);
      p.box(x + side * 1.815, sill, .228, .181, 8.552, .21, wood);
      for (const [y, h] of [[2.737, 2.105], [5.297, 4.572]]) {
        const u = x + side * .787;
        p.box(u, y, .271, 1.275, h, .056, inset);
        p.box(u, y + .108, .313, 1.069, h - .214, .069, wood);
      }
    }
  }
  p.box(x, 10.364, .369, 5.081, .483, .846, milk);
  light(f, p, x, 10.908, 4.54, 1.644, { z: .361, cols: 3, kind: 0, frame: charcoal });
  p.box(x, 12.649, .282, 5.318, .245, .646, milk);
  for (const side of [-1, 1]) p.box(x + side * 2.472, 10.786, .198, .267, 1.929, .517, milk);
  if (f.fine) {
    p.sign(x, 10.604, .806, 1.422, .361, "147", null, ink);
    p.box(x + 1.42, 4.518, .309, .169, .645, .101, brass);
    p.box(x + 1.404, 4.656, .471, .166, .233, .263, brass);
    p.box(x, sill + .021, .353, 3.62, .065, .739, brass);
  }
}

export function drawWebsterCorner(f, p) {
  if (f.front) entrance(f, p);
  else if (facing(f, 112)) longLight(f, p, 5.418, 4.527, 5.338, 6.639, 2);
  else if (facing(f, 257)) longLight(f, p, 5.018, 1.362, 5.084, 6.666);
  else if (facing(f, 347)) longLight(f, p, f.w - 11.05, 1.673, 5.247, 5.657);
  else return;

  const left = facing(f, 257) || facing(f, 347);
  const right = facing(f, 112) || facing(f, 347);
  const first = left ? 12.739 : 13.209, last = right ? 12.739 : 13.209;
  rail(p, -.061, first, f.w + .061, last, .009, .618, .557, trim);
  rail(p, -.072, first + .308, f.w + .072, last + .308, .008, .137, .661, lead);
  if (f.fine) rail(p, -.05, first - .208, f.w + .05, last - .208, .302, .082, .138, milk);
  p.box(f.w / 2, -.43, .003, f.w - .04, .962, .184, ash);
  for (const [u, h] of [[.164, first], [f.w - .164, last]]) {
    p.box(u, .438, .061, .364, h - .61, .197, milk);
  }
  if (facing(f,347)) {
    p.box(f.w - .79, .283, .223, .252, 12.155, .235, copper);
    p.box(f.w / 2, 12.369, .315, f.w, .253, .278, copper);
  }
}
