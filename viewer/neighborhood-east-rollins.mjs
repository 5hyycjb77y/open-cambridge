// The three townhouses across the brick court are a single City
// building. Nos. 8 and 9 share a porch. No. 7 has its own door
// in the narrower recess behind the other garage fronts.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";

const slate = 0x676c6d, frost = 0xfaf9f4, ivory = 0xe5e1d8, ash = 0xaea9a0;
const zinc = 0x85898b, dusk = 0x52575c, blue = 0x96afc8;
const red = 0x963e4b, teal = 0x4786a6, cedar = 0x87867e, mortar = 0xb48671;

export const rollins = {
  4316: site("675-16", "7, 8 and 9 Rollins Court", "wood", blue, 3, 38.82, "residential", {
    sourceParcels: "[[10453,100]]", sourceDate: "2010-04-14", sourceHeight: 40.3, sourcePeak: 36.173,
    requiresTerrain: true, keepAutomatic: true, upper: true, section: true, groundSection: "piers",
    minH: 2.6, minW: 1.75, frontWidth: 47.94, brickAxis: [-.77911,.62689],
    displayShape: bays, roof: slate, address: "7, 8 and 9 Rollins Court",
    courtView: [2071, -5946, 2084, -5930], courtHeight: 12.4,
    exteriorSource: {
      label: "9 Rollins Court · 2017 listing, MLS PIN 72178505",
      url: "https://www.redfin.com/MA/Cambridge/9-Rollins-Ct-02139/unit-9/home/116477838",
    },
    exteriorNote:
      "Follow the three gables across the brick court. The 2017 photos show 9’s red door, tall transom, projecting side window and two balconies. The other bays, end windows, roof fittings and decks follow the 2021 laser scan and 2023 and 2024 City views. Obscured openings, trim and the lower garden walls are estimates.",
  }),
};

// In feet along the garden wall, then toward the drive. The north
// slope, shallow middle and south slope intersect at the two breaks.
const middle = 36.405, rear = -.742, front = 36.282, bow = 38.317;
const backPitch = (_, y) => 28.293 + .664 * y;
const courtPitch = (_, y) => 52.163 - .66984 * y;
const bottomBreak = (middle - 28.293) / .664, topBreak = (52.163 - middle) / .66984;
const deckLevel = 8.294;
const runs = [
  // Ridge, half-width at the valley, height, half-width of the bay.
  [5.977, 5.62, 31.76, 3.565],
  [26.447, 5.637, 31.666, 3.728],
  [42.608, 5.681, 31.779, 3.635],
];
const west = runs[0][0] - runs[0][1], east = runs[2][0] + runs[2][1];

function bays(shape, { base }) {
  if (base !== 9.31042194366455 || signature(shape) !== 3187076653) return shape;
  const parts = [];
  const slab = (l, lo, r, hi, pitch, bottom) =>
    parts.push([[[l, lo], [r, lo], [r, hi], [l, hi]], pitch, bottom]);
  slab(west, rear, east, bottomBreak, backPitch);
  slab(west, bottomBreak, east, topBreak, () => middle);
  // Each valley ends at an eave. Use the exact same corners on both
  // slopes so the roof remains closed at both ends of the ridge.
  let previous;
  for (const [x, half, high, face] of runs) {
    const l = x - half, r = x + half;
    const tip = [x, (52.163 - high) / .66984];
    if (previous) {
      slab(previous, topBreak, l, 33.08, courtPitch);
      slab(previous, 33.08, l, front, courtPitch, deckLevel);
    }
    parts.push([[[l, topBreak], [x, topBreak], tip, [l, front]], courtPitch]);
    parts.push([[[x, topBreak], [r, topBreak], [r, front], tip], courtPitch]);
    const fall = (high - courtPitch(x, front)) / half;
    const gable = (s) => high - Math.abs(s - x) * fall;
    parts.push([[[l, front], tip, [x, front]], gable]);
    parts.push([[tip, [r, front], [x, front]], gable]);
    parts.push([[[l, front], [x, front], [x, bow], [x - face, bow]], gable, deckLevel]);
    parts.push([[[x, front], [r, front], [x + face, bow], [x, bow]], gable, deckLevel]);
    previous = r;
  }
  // The end window by 9 projects above a completely open planting strip.
  slab(-2.711, 12.693, west, 22.728, (x) => 20.376 + .807 * x, deckLevel);
  // At the other end the projecting window sits over a low shed.
  slab(east, 12.746, 51.871, 22.77, (x) => 20.314 - .816 * (x - east));
  const shed = (x) => 11.637 - .766 * (x - east);
  slab(51.871, 12.746, 52.774, 22.77, shed);
  slab(east, 22.77, 52.774, 35.721, shed);
  return courtShell(shape, base, 6, 7, parts);
}

// Uninterrupted glass between white casings. Set the paired lights in
// one surround with a single central mullion, including on the two ends.
function sash(f, p, x, sill, w, h, gap = 0, over = 0, jamb = .436) {
  const span = gap + w, y = sill - f.base;
  const pane = (u, level, width, height) => p.glass(u, level, .178, width, height, 0);
  for (const u of gap ? [x - gap / 2, x + gap / 2] : [x]) pane(u, y, w, h);
  if (over) pane(x, y + h + .461, span, over);
  const height = h + (over ? .461 + over : 0);
  if (gap) p.box(x, y - .044, .089, gap - w + .022, h + .105, .246, frost);
  if (over) p.box(x, y + h - .024, .114, span + .026, .515, .201, frost);
  for (const s of [-1, 1]) {
    const a = x + s * ((span + jamb) / 2 - .011);
    p.box(a, y - .334, .071, jamb, height + .773, .282, frost);
    if (f.fine) p.box(a - s * (jamb / 2 - .05), y - .061, .225, .084, height + .144, .066, ivory);
  }
  p.box(x, y + height - .013, .078, span, .45, .252, frost);
  p.box(x, y - .34, .082, span + .004, .352, .242, frost);
  if (f.fine) {
    p.box(x, y - .386, .166, span + 2 * jamb + .064, .099, .386, ivory);
    p.box(x, y + height + .044, .221, span + .114, .069, .069, ivory);
  }
}

function gable(f, p, i) {
  const x = f.w / 2;
  // The transom occurs on the floor above the garage. It is not
  // repeated above the upper pair or on either of the narrow returns.
  const [sill, height, sashWidth] = [[11.562, 4.011, 1.503], [11.679, 3.928, 1.43], [11.794, 3.839, 1.455]][i];
  sash(f, p, x, sill, sashWidth, height, 1.894, i === 0 ? 1.665 : 1.558);
  sash(f, p, x, i === 0 ? 22.605 : 22.71, 1.355, 3.138, 1.85);
  sash(f, p, x, 27.242, 1.437, 1.518);
  const [, half, high] = runs[i];
  const peak = high - f.base;
  for (const s of [-1, 1]) {
    const end = x + s * (x + .24);
    const y = peak - (x + .24) / half * (high - courtPitch(0, front));
    rail(p, end, y - .196, x, peak - .196, .169, .738, .912, frost);
    rail(p, end, y + .17, x, peak + .17, .177, .115, 1.032, dusk);
    p.box(x + s * (x - .205), 0, .068, .415, y - .285, .229, ivory);
  }
}

function cheek(f, p) {
  const x = f.w / 2;
  sash(f, p, x, 11.668, 1.86, 3.932);
  sash(f, p, x, 22.648, 1.849, 3.141);
  for (const u of [.139, f.w - .139]) p.box(u, 0, .049, .282, f.h, .212, frost);
  rail(p, -.198, f.left - .237, f.w + .198, f.right - .237, .139, .691, .894, ivory);
  rail(p, -.26, f.left + .138, f.w + .26, f.right + .138, .185, .124, .924, dusk);
}

function garage(f, p, i) {
  const x = f.w / 2 + [.342, -.074, -.426][i], w = [8.355, 8.536, 8.466][i];
  const y = ground(f, x, .18), h = 7.282 - y;
  p.box(x, y - .193, .07, w + .218, h + .253, .204, ash);
  p.box(x, y - .101, .175, w, h + .097, .094, ivory);
  if (f.fine) {
    // The sectional doors have four inset panels per lift.
    for (let j = 0; j < 4; j++) for (let col = 0; col < 4; col++) {
      const a = x + (col - 1.5) * w / 4, level = y + j * h / 4;
      p.box(a, level + .197, .229, w / 4 - .27, h / 4 - .382, .054, 0xc6c2ba);
      p.box(a, level + .269, .26, w / 4 - .388, h / 4 - .548, .054, 0xe1ddd5);
    }
    for (let j = 1; j < 4; j++) p.box(x, y + j * h / 4, .224, w, .028, .041, ash);
  }
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 + .318), y - .28, .161, .521, h + .41, .532, frost);
    p.box(f.w / 2 + s * (f.w / 2 - .158), y - .203, .063, .315, deckLevel - y + .209, .22, ivory);
  }
  p.box(x, y + h, .154, w + 1.165, .44, .546, frost);
  p.box(f.w / 2, deckLevel - .211, .097, f.w, .238, .271, ivory);
}

function passage(f, p) {
  const pair = f.w > 6;
  const run = front - 33.08;
  const deck = .864;
  p.box(f.w / 2, .067, run / 2, f.w, deck - .067, run, 0xc2b7a6);
  p.box(f.w / 2, deckLevel - .307, run / 2, f.w, .301, run, ivory);
  // City points 16790 and 16793 are behind the opening of this passage.
  // The view from 9 places the blue leaf to the left of the red one.
  for (const [unit, x, paint] of pair ? [["8", 2.381, teal], ["9", 6.826, red]] : [["7", 2.384, teal]]) {
    const bottom = deck + .101;
    p.box(x, bottom, .076, 2.973, 6.623, .157, paint);
    p.box(x, bottom - .086, .215, 3.378, .103, .453, ash);
    p.glass(x, bottom + 3.317, .205, 2.096, 2.913, 0);
    for (const s of [-1, 1]) {
      p.box(x + s * 1.662, deck, .099, .344, 6.719, .281, frost);
      p.box(x + s * 1.082, bottom + 3.245, .192, .081, 3.113, .104, ivory);
      if (f.fine) {
        p.box(x + s * .571, bottom + .485, .172, 1.013, 2.293, .06, paint === red ? 0x721f35 : 0x2e5f78);
        p.box(x + s * .571, bottom + .566, .212, .866, 2.139, .035, paint);
      }
    }
    p.box(x, bottom + 6.614, .114, 3.683, .463, .272, frost);
    p.box(x, bottom + 3.237, .223, 2.198, .094, .124, ivory);
    if (f.fine) {
      p.sign(x, bottom + 6.821, .304, .498, .402, unit, null, ink);
      p.box(x - 1.274, bottom + 2.748, .208, .143, .426, .155, brass);
    }
  }
  if (pair) {
    p.box(f.w / 2, deck, run - .158, .408, deckLevel - deck, .416, frost);
    p.box(f.w / 2, deckLevel - .535, run - .158, .563, .277, .556, ivory);
  }
}

function court(f, p) {
  if (!f.base) {
    const i = runs.findIndex(([, half]) => Math.abs(f.w - 2 * half) < .01);
    if (i >= 0) {
      garage(f, p, i);
      // The three garage bays face the same brick apron. Stop before
      // the opposite row, whose entrance treatment is independent.
      if (i === 2) p.apron([[0,0],[east-west,0],[east-west,16.12],[0,16.12]], mortar, false, "brick");
    } else if (f.w > 4.7) passage(f, p);
    return;
  }
  const i = runs.findIndex(([, , , face]) => Math.abs(f.w - 2 * face) < .01);
  if (i >= 0) return gable(f, p, i);
  if (f.w > 4.7) {
    p.box(f.w / 2, 0, .063, f.w, .233, .225, frost);
    p.box(f.w / 2, f.h - .623, .213, f.w + .148, .656, .839, ivory);
    p.box(f.w / 2, f.h - .12, .287, f.w + .244, .145, .951, slate);
    if (f.fine) p.column(f.w / 2, .076, .252, .195, f.h - .523, ivory);
  }
}

// Only the two outer end walls carry this sequence. The central pair
// flanking the high window have stepped sills, with two small vents.
function endWall(f, p, atNine) {
  if (f.base > 19) {
    const x = f.w / 2 + (atNine ? .28 : -.312);
    sash(f, p, x, atNine ? 31.307 : 31.164, 1.486, 3.566, 2.012);
    for (const sign of [-1, 1]) {
      // Slim jambs keep the two separate surrounds from crossing.
      const spacing = atNine ? 4.006 : 3.829;
      sash(f, p, x + sign * spacing, 22.476, 1.346, atNine ? 3.312 : 3.018, 0, 0, .265);
      sash(f, p, x + sign * (spacing - 1.975), atNine ? 24.026 : 23.609, 1.29, 1.817, 0, 0, .265);
      if (f.fine) {
        p.box(x + sign * 1.644, 27.336 - f.base, .106, .466, .417, .346, frost);
        p.box(x + sign * 1.644, 27.342 - f.base, .29, .398, .12, .166, ash);
      }
    }
    return;
  }
  if (f.w > 9.8 && f.w < 10.2 && f.base) {
    // Three adjoining panes on the projecting oriel.
    const center = f.w / 2, x = center + (atNine ? .171 : -.557);
    const sill = (atNine ? 14.114 : 14.14) - f.base, h = atNine ? 3.181 : 2.757;
    for (const shift of [-2.471, 0, 2.471]) p.glass(x + shift, sill, .178, 2.08, h, 0);
    for (const shift of [-3.706, -1.236, 1.236, 3.706])
      p.box(x + shift, sill - .278, .131, .412, h + .522, .271, frost);
    p.box(x, sill - .377, .158, 7.814, .411, .337, frost);
    p.box(x, sill + h - .033, .074, 7.819, .451, .207, ivory);
    for (const u of [.182, f.w - .182]) p.box(u, 0, .044, .37, f.h, .162, ivory);
    const fascia = atNine ? .624 : .381;
    p.box(center, f.h - fascia, .115, f.w + .538, fascia + .013, .685, frost);
    p.box(center, f.h - .11, .213, f.w + .63, .171, .739, dusk);
    p.box(center, -.039, .031, f.w + .093, .216, .242, ivory);
    return;
  }
  if (f.w > 20) {
    const x = f.w / 2;
    p.box(x, f.h - .482, .16, f.w, .51, .596, frost);
    p.box(x, f.h - .053, .21, f.w, .127, .73, slate);
    for (let j = 0; j <= 3; j++) p.box(.211 + j * (f.w - .422) / 3, 0, .088, .274, f.h - .411, .225, ivory);
    return;
  }
  if (f.w < 12 || f.h + f.base < 25) return;
  const byStreet = atNine ? f.w > 13.5 : f.base > 9;
  const cx = atNine ? (byStreet ? 6.92 : 7.22) : (byStreet ? 6.524 : 6.047);
  sash(f, p, cx, byStreet ? 23.94 : 23.849, 1.409, 1.86, 1.974);
  // Carry the verge right across the return, including the short
  // flat above the high window. The angle changes at both breaks.
  const wallStart = atNine ? front : rear;
  if (f.base || atNine && !byStreet) return;
  const end = front - rear;
  const a = atNine ? front - topBreak : bottomBreak - rear;
  const b = atNine ? front - bottomBreak : topBreak - rear;
  const rake = [[-.35, 27.582], [a, middle], [b, middle], [end + .35, 27.622]];
  for (let j = 1; j < rake.length; j++) {
    const [l, y] = rake[j - 1], [r, z] = rake[j];
    rail(p, l, y - .355, r, z - .355, .092, .746, .87, frost);
    rail(p, l, y + .081, r, z + .081, .149, .129, .95, dusk);
  }
  for (const u of [.184, end - .184])
    p.box(u, .126, .042, .371, 27.365, .235, frost);
  if (atNine) {
    // The grade is open under the projecting window at number 9.
    const a = wallStart - 22.728;
    p.apron([[0,0],[end,0],[end,3.206],[0,2.404]], 0x837662, false, "bed");
    p.box(end / 2, .132, 2.871, end, .37, .247, ash, 0, -.022);
    if (f.fine) {
      p.column(a - .197, .235, .316, .214, 17.116, ivory);
      const side = pivot(p, a - .191, 0, -Math.PI/2);
      rail(side, .3, 17.308, 3.192, 17.96, 0, .235, .218, ivory);
    }
  }
}

function balconyRail(f, p, x, y, z, width) {
  p.box(x, y + .411, z, width, .212, .133, cedar);
  p.box(x, y + 2.751, z, width, .186, .162, cedar);
  p.box(x, y + 2.913, z, width + .088, .129, .277, 0xaba69a);
  for (const s of [-1, 1]) p.box(x + s * (width / 2 - .112), y, z, .206, 3.039, .223, cedar);
  const count = Math.round(width / 1.179);
  for (let j = 0; j < count; j++) {
    const center = x + width * ((j + .5) / count - .5);
    // Alternating wide boards and slim pickets leave the doors visible.
    p.box(center - .214, y + .186, z + .141, .493, 2.728, .133, 0x95928b);
    if (f.fine) p.box(center + .348, y + .252, z + .14, .129, 2.667, .138, 0x726f68);
  }
}

function balconies(f, p, mid, width, depth, height, facingLeft) {
  const x = mid - west, left = x - width/2, right = x + width/2;
  for (const level of [9.586, height]) {
    p.box(x, level - .224, depth/2, width, .224, depth, 0x988f81);
    p.box(x, level - .476, depth - .079, width, .387, .167, cedar);
    if (f.fine) for (let j = 0; j <= 7; j++)
      p.box(left + .088 + j * (width - .176) / 7, level - .537, depth/2, .144, .344, depth, ivory);
    balconyRail(f, p, x, level, depth - .149, width);
    for (const u of [left + .096, right - .096]) {
      const side = pivot(p, u, 0, -Math.PI/2);
      balconyRail(f, side, depth / 2, level, 0, depth - .198);
    }
  }
  for (const u of [left + .183, right - .183])
    p.box(u, -.04, depth - .197, .266, height - .308, .261, cedar);
  // The two upper sliders reverse with the adjoining lower passage.
  const d = facingLeft ? -1 : 1;
  const top = x + d * 1.462;
  const slider = (u, floor, h) => {
    sash(f, p, u, floor + .354, 2.095, h, 2.416);
    if (f.fine) p.box(u + d * .316, floor + 2.98, .264, .097, .727, .172, ash);
  };
  // The guards hide the sills. Estimate them from the two deck levels.
  slider(top, .39, 6.061);
  slider(top, height, 7.139);
  const door = x - d * .453;
  sash(f, p, door, 9.914, 2.486, 5.947);
  sash(f, p, door + d * 3.426, 13.99, 1.289, 1.935, 1.72);
  sash(f, p, door - d * 3.089, 14.028, 1.269, 1.896);
}

// Both the 2023 and 2026 flights show paving from the sliders to the
// back fence. The end yard at 7 has a much coarser two-tone pattern.
// Leave a margin at the two mapped dividers and the back of each yard.
function patios(p) {
  function slab(left, right, run, color) {
    p.apron([[left, 0], [right, 0], [right, run], [left, run]], color, false, "stripe");
  }
  slab(.368, 15.471, 12.86, 0xc4b39e);
  slab(16.41, 31.023, 12.816, 0xa9a394);
  // Slab sizes and the order of the contrasting stones are estimates.
  const tints = [0xc8bba7, 0xada294, 0xb7ac9e, 0xd0c4b2];
  const rows = ["1210231", "0332110", "2102031", "1013202", "2310130", "1022312"];
  for (let j = 0; j < rows.length; j++) {
    const y = j * 2.128;
    for (let i = 0; i < rows[j].length; i++) {
      const x = 32.231 + i * 2.234;
      const color = tints[rows[j][i]];
      p.apron([[x, y], [x + 2.234, y], [x + 2.234, y + 2.128], [x, y + 2.128]], color, false, "stripe");
    }
  }
}

function garden(f, p) {
  patios(p);
  // Ordered from the open side at 9. Surveyed decks fix the upper
  // rail positions. The lower deck heights follow a second laser band.
  balconies(f, p, 8.7, 10.96, 3.08, 18.6, true);
  balconies(f, p, 24.48, 10.526, 3.207, 18.6, false);
  balconies(f, p, 40.43, 10.666, 2.892, 18.7, false);
  p.box(f.w / 2, 27.173, .247, f.w + .713, .66, .877, ivory);
  p.box(f.w / 2, 27.481, .318, f.w + .894, .179, 1.111, zinc);
  for (const x of [.19, f.w - .19]) p.box(x, .26, .052, .38, 27.472, .245, frost);
  for (const x of [16.218, 32.25]) p.column(x - west, .287, .178, .255, 27.288, ivory);
}

function equipment(f, p) {
  // The middle roof has three large raised lights and two small ones.
  function hatch(x, y, w, length, height, lens) {
    const u = x - west, d = rear - y;
    p.box(u, middle - .08, d, w, height + .08, length, dusk);
    p.box(u, middle + height - .034, d, w + .08, .195, length + .08, zinc);
    p.box(u, middle + height + .145, d, w - .422, .09, length - .422, lens);
    if (f.fine) p.box(u, middle + height + .228, d + length / 2 - .272, w - .49, .04, .061, ivory);
  }
  hatch(5.97, 17.319, 4.204, 4.379, 1.145, 0x506266);
  hatch(26.486, 17.482, 4.317, 4.526, 1.366, 0x94bdc5);
  hatch(42.905, 17.346, 4.173, 4.232, 1.193, 0x4c5f67);
  for (const y of [14.772, 21.534]) hatch(30.789, y, 2.588, 2.657, .691, 0x586369);
  // Each rear slope light follows the pitch down toward the decks.
  for (const x of [6.422, 26.825, 42.477]) {
    const side = pivot(p, x - west, rear - 6.181, -Math.PI/2);
    const y = backPitch(x, 6.181), pitch = -Math.atan(.664);
    side.box(0, y - .057, 0, 4.116, .274, 3.736, dusk, pitch);
    side.box(0, y + .191, 0, 3.761, .163, 3.362, 0x526973, pitch);
  }
  for (const [x, y, width, cap] of [
    [16.523, 30.914, 4.293, 36.27], [33.59, 30.588, 2.338, 36.29],
    [16.353, 6.544, 4.136, 36.24], [33.694, 6.689, 2.429, 36.191],
  ]) {
    const u = x - west, d = rear - y, floor = y > 20 ? courtPitch(x, y) : backPitch(x, y);
    p.box(u, floor - 1.02, d, width, cap - floor + 1.02, 2.009, blue);
    p.box(u, cap - .13, d, width + .098, .185, 2.173, frost);
    if (f.fine) for (const s of [-1, 1]) for (const t of [-1, 1])
      p.box(u + s * (width/2 - .074), floor - .817, d + t, .149, cap - floor + .81, .158, frost);
    for (const dx of width > 3 ? [-.964, .964] : [0]) {
      p.column(u + dx, cap + .031, d, 1.073, .369, dusk);
      p.column(u + dx, cap + .361, d, 1.221, .179, ink);
    }
  }
  for (const [x, y, w, h] of [[12.243,16.69,2.846,2.86],[21.797,17.604,2.39,2.64]]) {
    p.column(x - west, middle - .043, rear - y, w, h, zinc);
    p.column(x - west, middle + h - .152, rear - y, w + .228, .233, ash);
  }
  // A short light-colored duct crosses toward the small east housing.
  p.box(36.835 - west, middle - .09, rear - 16.678, 3.91, 1.58, 2.286, ivory);
  p.box(35.406 - west, middle - .1, rear - 15.245, 1.648, 2.957, 1.694, zinc);
  p.box(35.457 - west, middle + 2.78, rear - 15.193, 1.809, .211, 1.818, frost);
  p.box(37.528 - west, middle + .107, rear - 12.83, 5.032, .503, .595, ivory);
  p.box(35.26 - west, middle + .108, rear - 13.971, .531, .504, 2.253, ivory);
}

export function drawRollins(f, p) {
  if (f.front) {
    garden(f, p);
    equipment(f, p);
    return;
  }
  if (facing(f, 219)) return court(f, p);
  if (facing(f, 129) || facing(f, 309)) return endWall(f, p, facing(f, 129));
  if (f.base && (facing(f, 265) || facing(f, 173))) cheek(f, p);
}
