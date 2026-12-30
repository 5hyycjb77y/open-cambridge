// Amory's two rear houses face the paved courts on opposite sides of
// the street. Keep the walk, stair feet and plantings in survey feet.
import { Color } from "three";
import { point } from "./frame.mjs";

const yard = { X: 3238.826765, Y: -2203.013362, u: .8781848, v: -.4783214 };
const drive = { X: 3087.391282, Y: -2057.114512, u: -.8844916, v: .466556 };
const plan = (frame, pairs) => pairs.map(([x, y]) => point(frame, y, x));

// Both outer corners of each first tread. The court stones at 118
// extend under the lattice to the lower door. At 123 and 125 the
// surveyed heights differ slightly across the common asphalt drive.
export const amoryYard = [782, "8cec026a01e9", [
  [...point(yard, -12.749, -15.407), -.427], [...point(yard, -12.749, -11.643), -.427],
]];
export const amoryDrive = [825, "2a4933f04932", [
  [...point(drive, -18.697, -11.834), .046], [...point(drive, -14.473, -11.834), .046],
  [...point(drive, 13.967, -9.641), .121], [...point(drive, 18.486, -9.641), .121],
]];

// Project the stone edges and the circle under the table in the 2024
// view of 118 (MLS PIN 73206474) onto the court. Estimate the unseen
// end of the path where it meets the mapped drive beside 116.
export const latticeCourt = {
  onCourt: streets => streets.drives?.[1936]?.[0]?.join() ===
    "31987,-22035,31755,-21913,31761,-21902,31674,-21858,31748,-21716,31794,-21749,32067,-21894",
  view: [3201.002, -2196.867, 3226.607, -2203.873, 3156.285, -2170.581],
  pavers: [],
  patio: plan(yard, [
    [-34.785,-7.032], [-18.52,-7.032], [-18.52,-16.86], [-11.38,-16.86],
    [-11.38,6.15], [-18.52,6.15], [-18.52,-3.643], [-34.73,-3.643],
  ]),
  courses: amoryPavers,
};

// Run the existing paving texture along each course, so the joints
// curve with the terrace. The number and spacing of stones behind
// the table are estimates. There is no overlapping slab under them.
function amoryPavers(paving, height, concrete) {
  function band(a, b, c, d, tint, u, span, v) {
    const start = paving.uv.length;
    paving.quad([...a, height], [...b, height], [...c, height], [...d, height], tint);
    paving.uv.splice(start, 8, u,v, u+span,v, u+span,v+1, u,v+1);
  }
  const [a, b, c, d, e, f, g, h] = latticeCourt.patio;
  const along = ([x, y], [u, v], t) => [x + (u - x) * t, y + (v - y) * t];
  function rows(left, right, end, back, count, length) {
    let p = left, q = right;
    for (let i = 1; i <= count; i++) {
      const r = along(right, end, i / count), s = along(left, back, i / count);
      band(p, q, r, s, concrete, i % 2 / 2, length, i);
      p = s;
      q = r;
    }
  }
  paving.kind = 1;
  rows(a, b, g, h, 7, 18);
  rows(c, d, e, f, 47, 8);

  // The round pad is slightly warmer than the light gray approach.
  paving.kind = -1;
  const shades = [0xbbae9e, 0xa29384, 0xada698, 0xb59983].map(c => new Color(c));
  const ring = radius => Array.from({ length: 32 }, (_, i) => {
    const theta = i * Math.PI / 16;
    return point(yard, -11.748 + radius * Math.sin(theta), -23.25 + radius * Math.cos(theta));
  });
  let inner = ring(.39);
  paving.plane([inner.flat().map(x => x * 10)], height, shades[1], [yard.u, yard.v]);
  for (let i = 1; i <= 8; i++) {
    const outer = ring(.39 + .54 * i);
    // Neighbouring rings use the same 32 corners so there are no
    // gaps. Fewer, wider wedges near the centre span several edges.
    const span = i === 1 ? .125 : i < 4 ? .25 : i < 6 ? .5 : 1;
    for (let j = 0; j < 32; j++) {
      const next = (j + 1) % 32;
      const u = (j + i % 2) * span, stone = Math.floor(u);
      const tint = shades[(stone + i * 3 + Math.floor(stone / 5)) % 4];
      band(outer[j], outer[next], inner[next], inner[j], tint, u, span, i);
    }
    inner = outer;
  }
}

// The 2023 and 2024 City views show a narrow planted strip ending at
// the two stairs. Estimate the clumps, keeping the basement vents open.
export const galleryCourt = {
  onCourt: streets => streets.drives?.[7442]?.[0]?.join() ===
    "31662,-20984,31691,-20976,31623,-21106,31183,-20867,31161,-20908,31123,-20887,31009,-21099,30994,-21090,30990,-21097,30761,-20976,30893,-20735,30906,-20740,31064,-20461,31165,-20596,31138,-20644,31182,-20721",
  // Looking toward the gable keeps the covered steps in a portrait
  // frame without losing the open galleries in the wider street view.
  view: [3110.735, -2082.091, 3090.207, -2069.352, 3180.388, -2112.297],
  pavers: [],
  shrubs: [
    [-9.94,-10.86,1.84,1.23], [-9.98,-8.57,1.76,1.61], [-10.01,-5.81,1.42,.78],
    [-10.19,-3.71,2.01,1.58], [-9.86,-2.13,1.56,1.08], [-9.98,.04,1.87,1.74],
    [-9.86,2.05,1.51,1.35], [-9.79,4.59,1.37,.84], [-9.85,6.62,1.45,.79],
    [-9.79,8.53,1.48,1.42], [-9.77,10.69,1.58,1.14], [-9.79,12.05,1.29,.84],
  ].map(([x, y, width, height]) => {
    const [east, north] = point(drive, y, x);
    return [east, -north, width, height];
  }),
};
