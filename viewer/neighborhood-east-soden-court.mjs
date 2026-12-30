// 28 and 30 are in the same rear house. Local measurements are in feet
// from the inner corner of its bay, along the entrance wall toward 32.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { cafeTable } from "./neighborhood-patio.mjs";
import { climbers } from "./civic/service-yard.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail, arc, disk, archTrim } from "./district-stonework.mjs";
import { finishes } from "./district-wall.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";

const wall = 0xcac5bd, white = 0xfaf7ee, frame = 0xeee6da;
const mortar = 0xb6937d, rust = 0x955340, shadow = 0xa69b91;
const tread = 0x332f31, nosing = 0x4a4140, zinc = 0x85898b;
const charcoal = 0x403e40, garden = 0x344638;

export const sodenCourt = {
  4917: site("572-4", "28 and 30 Soden Street", "wood", wall, 3, 84.1, "residential", {
    sourceParcels: "[[12414,100]]", sourceDate: "2010-04-14", sourceHeight: 40.4, sourcePeak: 35.47,
    requiresTerrain: true, keepAutomatic: true,
    upper: true, section: true, groundSection: "piers", frontWidth: 9.83,
    brickAxis: [-.1026,.99472], minW: 1.95, minH: 3, displayShape: bay, roof: 0x3f4349,
    address: "28 and 30 Soden Street",
    courtView: [962, -4287, 938, -4286], courtHeight: 10.3,
    exteriorSource: {
      label: "30 Soden Street · 2019 listing, MLS PIN 72552058",
      url: "https://www.redfin.com/MA/Cambridge/30-Soden-St-02139/unit-2/home/190693071",
    },
    exteriorNote:
      "Look down the courtyard between 26 and 32. The 2019 photographs show 28 and 30 on the posts of a single arched porch. The angled bay, three rear window stacks and windows above the porch are visible again in the 2023 and 2024 City views. The side windows use the second-floor plan. Obscured openings, step heights, carved patterns and planting are estimates.",
  }),
};

// The roof projects beyond the clapboards on all seven sides. Its
// shallow fall toward the middle is clearest on the north and west halves.
const lower = [[.48, .15], [10.31, .15], [10.31, 38.87], [-12.25, 38.87],
  [-12.25, .53], [-8.55, -2.91], [-2.33, -2.91]];
const eaves = [[1.1, -1.55], [11.26, -1.55], [11.26, 40.05], [-13.2, 40.05],
  [-13.2, -.12], [-8.6, -4.53], [-1.87, -4.53]];
const soffit = 32.84;
const felt = (x, y) => 33.162 + .0329 * Math.abs(x + 1) + .0142 * Math.abs(y - 18.5);

function bay(shape, { base }) {
  if (base !== 8.859692573547363 || signature(shape) !== 3127133094) return shape;
  const parts = [], drain = [-1, 18.5];
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    parts.push([[drain, lower[i], lower[j]], felt]);
    parts.push([[eaves[i], eaves[j], lower[j], lower[i]], felt, soffit]);
  }
  return courtShell(shape, base, 0, 1, parts);
}

function foundation(f) {
  // Continue the brick around the two short angled cheeks on the same mesh.
  f.recess = (face) => {
    const art = face[2].district;
    if (!art) return [face];
    const footing = {
      ...art, color: art.color.clone().setHex(rust),
      uv: art.uv.map(([, t]) => [finishes.indexOf("brick"), t]),
    };
    return wallSections(f, [
      [-Infinity, Infinity, -Infinity, 2.76, 0, footing],
      [-Infinity, Infinity, 2.76, Infinity, 0],
    ])(face);
  };
}

// Thin, pierced brackets sit between the curved head and the square posts.
// Keep the centre lamp clear of both panes even at street distance.
function scrolls(p, x, y, d) {
  archTrim(p, x, y, d, 3.66, 2.824, .273, frame);
  archTrim(p, x, y, d + .044, 3.675, 2.866, .075, white);
  for (const side of [-1, 1]) {
    const at = (u) => x + side * u;
    const curl = (u, v, r, angle) => {
      const edge = (k) => Array.from({ length: 15 }, (_, i) => {
        const a = angle + i * .403, scale = r * (1 - i * .053) + k;
        return [at(u + scale * Math.cos(a)), y + v + scale * Math.sin(a)];
      });
      p.form([...edge(.064), ...edge(-.057).reverse()], d + .008, frame);
    };
    curl(3.23, 2.441, .463, Math.PI);
    curl(3.451, 1.914, .402, Math.PI / 2);
    curl(2.49, 2.803, .384, -.56);
    p.form([[at(3.86), y + 1.26], [at(2.05), y + 3.022],
      [at(2.424), y + 3.155], [at(3.315), y + 2.488], [at(3.888), y + 1.663]], d, frame);
    p.box(at(3.757), y - .211, d - .045, .513, .332, .378, white);
    p.box(at(3.757), y - .312, d - .052, .392, .114, .335, frame);
  }
  for (const [u, v] of arc(x, y, 3.833, 2.965, 16).filter((_, i) => i % 2)) disk(p, u, v, d + .026, .057, shadow, 8);
  p.column(x, y + 2.454, d, .105, .625, shadow);
  p.column(x, y + 2.408, d, .207, .179, frame);
  p.column(x, y + 2.185, d, .126, .229, white);
}

function portico(f, p) {
  const x = 5.02, end = 3.12, width = 7.67;
  const deck = 2.976, sill = deck + .184, spring = sill + 4.917;
  const head = spring + 3.12;
  // The two full-view storm doors have dark frames and metal kick plates.
  p.box(x, deck - .216, .062, 8.448, head - deck + .31, .162, frame);
  for (const side of [-1, 1]) {
    const middle = x + side * 2.006;
    p.box(middle, sill, .218, 2.839, 6.887, .196, ink);
    p.glass(middle, sill + 1.261, .339, 1.838, 5.012, 0);
    p.box(middle, sill + .129, .32, 2.651, .842, .052, zinc);
    p.box(middle, sill + 6.894, .231, 3.19, .183, .311, white);
    if (f.fine) {
      const lock = middle - side * 1.24;
      p.box(lock, sill + 2.907, .431, .108, .541, .19, zinc);
      p.box(lock + side * .13, sill + 3.093, .594, .367, .088, .166, zinc);
      p.box(middle, deck + .002, 1.02, 2.669, .037, 1.115, 0x987044);
      p.box(middle, deck + .04, 1.02, 2.466, .006, .932, 0xb89164);
    }
  }
  p.box(x, deck, .409, width, .214, .624, tread);
  p.box(x, 0, end / 2, width, deck, end, tread);
  for (const side of [-1, 1]) {
    const u = x + side * 4.056;
    p.box(u, .23, end / 2, .441, deck - .23, end, rust);
    p.box(u, deck, 1.412, .299, head - deck, 2.823, frame);
    p.box(u, deck - .035, end - .156, .536, head - deck + .087, .437, white);
    p.box(u, head - .246, end - .091, .663, .361, .593, frame);
    p.box(u, head - .127, end / 2, .587, .267, end + .2, white);
    if (f.fine) {
      const digits = side < 0 ? "28" : "30";
      for (let i = 0; i < 2; i++) p.sign(u, spring + 1.02 - i * .38, end + .08, .274, .357, digits[i], null, ink, 0, false, 0);
      // One tapered scroll bracket on each post holds up the
      // projecting end of the canopy. Its curve returns to the post.
      const cheek = pivot(p, u, 0, -Math.PI / 2);
      const tip = end + 1.041;
      const curve = arc(tip, head - 1.023, 1.009, 1.304, 12, Math.PI, Math.PI / 2);
      cheek.form([...curve, [tip, head + .423], [end - .202, head + .423],
        [end - .202, head - 1.034]], 0, white);
      cheek.box(end + .412, head + .257, 0, 1.253, .172, .316, frame);
      cheek.box(end - .061, head - 1.049, 0, .283, .227, .327, frame);
      for (const d of [-.008, .008]) {
        disk(cheek, end + .311, head - .03, d, .164, shadow, 16);
        disk(cheek, end + .311, head - .03, 2 * d, .084, white, 12);
      }
      const wall = pivot(p, u + .228, 0, -Math.PI / 2);
      if (side < 0) {
        wall.box(1.64, sill + 2.822, 0, 1.749, .978, .316, charcoal);
        for (let j = 0; j < 3; j++) wall.box(1.104 + j * .554, sill + 3.521, -.169, .33, .087, .039, zinc);
      }
    }
  }
  p.box(x, head, end - .21, 8.49, .546, .549, frame);
  p.box(x, head + .421, 2.076, 9.415, .265, 4.238, white);
  p.box(x, head + .654, 2.102, 9.692, .331, 4.371, frame);
  p.box(x, head + .938, 2.117, 9.89, .138, 4.532, charcoal);
  if (f.fine) scrolls(p, x, spring, end - .05);
  else archTrim(p, x, spring, end, 3.66, 2.824, .273, frame);
  const run = 3.08;
  const rise = (deck - ground(f, x, end + run)) / 4;
  for (let j = 0; j < 3; j++) {
    const z = end + run * (j + .5) / 3, h = deck - (j + 1) * rise;
    p.box(x, h - rise - .39, z, width, rise + .36, run / 3 + .008, tread);
    p.box(x, h - .106, z + .034, width + .043, .106, run / 3 + .069, nosing);
  }
  for (const side of [-1, 1]) {
    const along = pivot(p, x + side * 3.684, 0, -Math.PI / 2);
    rail(along, end - .083, deck + 2.783, end + run, deck + 2.783 - 3 * rise, 0, .115, .161, ink);
    along.box(end + run - .036, deck - 4 * rise - .147, 0, .129, 2.953 + rise, .123, ink);
    along.box(end, deck - .056, 0, .136, 2.882, .133, ink);
  }
}

// The published plan shows two different side walls. On the long run
// facing 26 a short, high sash separates three tall windows from the end one.
function longSide(f, p) {
  for (const [y, small] of [[6.17, 10.51], [15.78, 20.02], [25.33, 29.47]]) {
    for (const [a, w] of [[32.68, 1.784], [19.39, 2.147], [14.33, 2.306], [7.38, 2.29]])
      casing(f, p, 38.87 - a, y, w, 4.329, white, frame);
    casing(f, p, 38.87 - 27.051, small, 1.816, .955, white, frame, 1);
  }
}

function gardenSide(f, p) {
  // Doorway and side table sit on the brick in the same courtyard.
  p.apron([[0, 0], [24.4, 0], [24.4, 5.4], [13.2, 5.4], [12.6, 7.16], [0, 7.16]],
    mortar, false, "brick");
  cafeTable(f, p, 7.56, 2.36, garden);
  climbers(f, p, [[1.72, 1.53, 11.8], [12.44, 1.746, 8.33]]);
  for (const y of [6.154, 15.812, 25.317]) casing(f, p, 27.572, y, 2.243, 4.296, white, frame);
  // The stair lights are offset from the principal floors.
  for (const y of [3.99, 12.68, 22.089]) casing(f, p, 16.37, y, 1.367, 2.312, white, frame);
  // Light well and the pitched cover in the yard photograph.
  const x = 20.214;
  p.box(x, .31, .637, 3.437, .326, 1.343, shadow);
  const side = pivot(p, x, 0, -Math.PI/2);
  rail(side, .06, 1.989, 1.443, .631, 0, .087, 3.328, zinc);
  rail(side, .05, 2.04, 1.433, .679, 0, .074, 3.031, 0x465154);
  if (f.fine) rail(side, .08, 2.07, 1.468, .683, 0, .075, .057, white);
}

function upper(f, p) {
  const top = (x, y) => felt(x, y) - .27;
  // Components on the roof use the entrance wall frame. The stack
  // penetrates the surface and the small rear hatch has a raised lip.
  const chimney = top(-4.69, 12.52);
  p.box(-5.17, chimney, -12.37, 1.782, 36.18 - chimney, 1.429, rust);
  p.box(-5.17, 36.112, -12.37, 1.978, .157, 1.655, shadow);
  p.column(-5.166, 36.27, -12.357, .709, .352, zinc);
  p.column(-5.166, 36.574, -12.357, .884, .127, charcoal);
  const hatch = top(3.54, 33.77);
  p.box(3.06, hatch, -33.62, 3.63, .566, 3.44, charcoal);
  p.box(3.06, hatch + .519, -33.62, 3.773, .155, 3.567, zinc);
  for (const [x, y, d, h] of [[-7.62,30.09,.327,1.035], [8.42,18.73,.283,1.112], [2.8,18.26,1.24,.874]]) {
    const z = top(x, y);
    p.column(x - .48, z, .15 - y, d, h, zinc);
    p.column(x - .48, z + h, .15 - y, d + .119, .135, d > 1 ? frame : charcoal);
  }
}

export function drawSodenCourt(f, p) {
  foundation(f);
  const w = f.w;
  p.box(w/2, 2.653, .084, w, .164, .246, frame);
  p.box(w/2, soffit - .418, .096, w, .463, .271, frame);
  if (f.fine) p.box(w/2, soffit - .474, .19, w, .132, .316, white);
  for (const x of [.143, w - .143]) p.box(x, 2.723, .068, .286, soffit - 2.93, .19, frame);
  if (f.front) {
    portico(f, p);
    upper(f, p);
    p.apron([[-5.81,3.481],[.667,3.481],[.667,.119],[9.83,.119],[9.83,0],[16.99,0],
      [16.99,6.23],[10.18,7.404],[.14,7.404],[.14,17.447],[-4.172,17.447],
      [-4.172,7.654],[-5.81,7.654]], mortar, false, "brick");
    for (const [u, y, wide, h] of [[5.24,15.607,2.276,4.215],[5.266,25.301,2.292,4.218]])
      casing(f, p, u, y, wide, h, white, frame);
    return;
  }
  if (facing(f, 354)) return gardenSide(f, p);
  if (facing(f, 174)) return longSide(f, p);
  if (facing(f, 264)) {
    for (const y of [6.572, 15.901, 25.491]) {
      casing(f, p, 8.513, y + .455, 1.075, 3.758, white, frame);
      casing(f, p, 12.955, y, 1.836, 4.224, white, frame);
      casing(f, p, 18.184, y, 1.939, 4.283, white, frame);
    }
    return;
  }
  const center = facing(f, 84), a = facing(f, 127);
  if (!center && !a && !facing(f, 37)) return;
  const x = center ? 3.151 : a ? 2.908 : 2.239;
  for (const [sill, w, h] of [[5.957, 2.603, 4.743], [15.476, 2.373, 4.361], [25.224, 2.354, 4.172]])
    casing(f, p, x, sill, center ? w : 1.801, h, white, frame);
  if (f.fine) {
    // Short brackets in the angles directly below the overhanging eaves.
    for (const x of [.46, f.w - .46]) {
      const side = pivot(p, x, 0, -Math.PI/2);
      rail(side, .138, 31.719, .965, 32.721, 0, .243, .287, frame);
      p.box(x, 32.594, .57, .36, .249, 1.113, white);
    }
  }
}
