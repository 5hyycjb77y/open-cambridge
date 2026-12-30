// The four pairs on the same lot have distinct survey frames. Local x runs
// along the Valentine lane or out toward Decatur. Use feet throughout.
import { Color } from "three";
import { point } from "./frame.mjs";
import { pathHeight } from "./grade.mjs";

// 15 Valentine. Anchor the west entry at the local height used in
// valentine_grade. All four flights share this base, including the
// garden stairs on the far side of each building.
export const valentine = [
  [4105, "33bf1b2b7bb9", [[1681.296, -6373.468, .94], [1678.584, -6371.316, .94]], .31, true],
  [4125, "e206176165c3", [[1718.748, -6327.154, 1.14], [1715.976, -6324.982, 1.14]], .31, true],
  [4144, "01e556737971", [[1755.675, -6280.741, .85], [1752.997, -6278.594, .85]], .31, true],
];
// The two independent flights at the ends of the Decatur balcony.
export const decaturPair = [4150, "5cc05bcffb7e", [[1864.136, -6230.533, 1.74], [1861.168, -6228.189, 1.74],
  [1844.263, -6214.76, 1.87], [1841.481, -6212.564, 1.87]], pathHeight, true];
export const valentineDrive = "18115,-62488,18144,-62449,18409,-62662,18293,-62816,18015,-62605,18037,-62580,18000,-62572,17963,-62578,17933,-62560,17255,-63408,17274,-63426,17208,-63512,17180,-63494,16812,-63954,16726,-63886,16851,-63734,16861,-63711,16862,-63673,17072,-63408,17100,-63427,17241,-63232,17240,-63204,17356,-63056,17409,-63033,17435,-63006,17563,-62850,17605,-62778,17611,-62741,17737,-62583,17789,-62556,17946,-62372,17979,-62321,17981,-62284,18113,-62117,18154,-62106,18194,-62068,18285,-61955,18374,-62024,18069,-62397,18090,-62417,18101,-62473";

// CHC 92011 shows the opening beside the south stair. At the north
// stair, the City already leaves a gap between 5174 and 5175.
export const decaturGate = {
  row: decaturPair[0], id: 5174, path: [18473, -62107, 18727, -62305],
  segment: 0, from: .672, to: .793,
};

const first = { X: 1678.295055, Y: -6349.369890, u: .62169051, v: .78326299 };
const middle = { X: 1715.997326, Y: -6302.421175, u: .61686238, v: .78707103 };
const last = { X: 1753.548192, Y: -6255.584062, u: .62538958, v: .78031267 };
const end = { X: 1838.161033, Y: -6239.417506, u: .61968355, v: .78485177 };
const plan = (f, pairs) => pairs.map(([x, y]) => point(f, y, x));
const bed = (f, plants) => plants.map(([x, y, width, height]) => {
  const [e, n] = point(f, y, x);
  return [e, -n, width, height];
});
const lane = streets => streets.drives?.[349]?.[0]?.join() === valentineDrive;

// The survey drive stops outside the stairs. Continue the apron only
// into the covered bay of each pair. CHC 127485 shows a brick walk behind
// the low planter. Estimate its edges and the two shorter inboard walks
// from the 2023 and 2026 flights, keeping the City's wall 6588 at 15-6.
export const valentineCourts = [
  [4105, {
    onCourt: s => lane(s) && s.walks?.[2896]?.[0]?.slice(0, 4).join() === "15628,-63023,16238,-63510",
    axis: [first.u, first.v],
    pavers: [
      plan(first, [[-34.38,-17.56], [-16.79,-17.56], [-16.79,-13.806], [-34.46,-13.84]]),
      plan(first, [[18.28,-17.45], [22.26,-17.45], [22.26,-13.82], [18.28,-13.82]]),
    ],
    courses: streetCourt,
    shrubs: bed(first, [
      [-27.32,-3.13,3.26,3.67], [-29.41,-5.83,2.76,2.41], [-26.96,-8.28,2.36,2.98],
      [-29.22,-10.79,3.01,2.42], [-27.00,-12.23,2.44,2.26], [-23.84,-15.49,2.16,2.71],
      [-24.06,-18.55,1.71,2.06], [-21.90,-18.55,1.75,2.43], [-20.14,-18.54,1.62,2.96],
      [-18.32,-18.48,1.73,2.74], [-16.13,-18.40,1.66,3.62],
    ]),
  }],
  [4125, {
    onCourt: lane, axis: [middle.u, middle.v],
    pavers: [
      plan(middle, [[-21.96,-19.65], [-17.56,-19.47], [-17.56,-13.865], [-21.96,-13.865]]),
      plan(middle, [[18.33,-20.55], [22.57,-20.65], [22.57,-13.86], [18.33,-13.86]]),
    ],
    patio: plan(middle, [[-10.04,-18.19], [-9.09,-17.5], [9.47,-17.5], [10.34,-18.04], [10.34,-10.25], [-10.04,-10.25]]),
    shrubs: bed(middle, [[-24.04,-16.22,2.66,2.82], [-14.97,-18.58,1.49,2.47], [16.55,-18.84,2.04,3.78]]),
  }],
  [4144, {
    onCourt: lane, axis: [last.u, last.v],
    pavers: [
      plan(last, [[-22.19,-20.6], [-18.11,-20.19], [-18.11,-13.92], [-22.19,-13.92]]),
      // Round the end of the existing wall before joining the drive.
      plan(last, [[18.14,-17.56], [24.96,-17.56], [24.96,-20.18], [28.26,-20.24],
        [28.26,-13.91], [18.14,-13.91]]),
    ],
    patio: plan(last, [[-10.31,-17.97], [-9.61,-17.56], [10.35,-17.56], [10.35,-10.33], [-10.31,-10.33]]),
    shrubs: bed(last, [[-15.68,-18.64,1.56,3.34], [-23.91,-16.32,2.18,2.25]]),
  }],
  [4150, {
    onCourt: s => s.walks?.[2897]?.[0]?.slice(0, 4).join() === "16183,-60246,16208,-60231" &&
      s.perimeters?.fences?.[5173]?.join() === "5174,FENCE,0," + decaturGate.path.join() &&
      s.perimeters?.fences?.[5174]?.join() === "5175,FENCE,0,18428,-62072,18447,-62087",
    axis: [end.u, end.v],
    pavers: [
      plan(end, [[22.92,-14.89], [28.71,-14.74], [28.7,-11.29], [22.92,-11.08]]),
      plan(end, [[22.98,10.47], [28.53,10.76], [28.50,13.76], [22.98,14.06]]),
    ],
  }],
];

// At 15-1 the curb in the photo rises toward the driveway opening.
// Approximate the low courses and the light coping on Walk's flatter
// surface. Draw just the dark bed beneath the shrubs beside the house.
function streetCourt(paving, height, concrete) {
  function surface(kind, pairs, tint) {
    paving.kind = kind;
    paving.plane([plan(first, pairs).flat().map(x => x * 10)], height, tint, [first.u, first.v]);
  }
  surface(1, [[-10.02,-18.1], [-9.08,-17.43], [10.47,-17.43], [10.47,-10.25], [-10.02,-10.25]], concrete);
  const earth = new Color(0x795d44);
  surface(4, [[-32,-13.81], [-25.01,-13.81], [-25.01,-.29], [-32,-.29]], earth);
  surface(4, [[-28.24,-19.38], [-14.09,-19.38], [-12.12,-18.49], [-11.12,-17.71], [-28.24,-17.71]], earth);
  const curb = [[-28.26,-19.77], [-14.39,-19.83], [-12.27,-19.27], [-10.46,-18.01]];
  const heights = [.63, 1.23, 1.36, 1.51];
  const edge = (d, t) => curb.map(([x, y], i) =>
    [...point(first, y + d, x), .29 + heights[i] * t]);
  paving.kind = -1;
  const block = new Color(0x928b80), joint = new Color(0x696358), cap = new Color(0xc6bbae);
  for (const [bottom, top, depth, tint] of [
    [0,.42,.34,block], [.42,.46,.34,joint], [.46,.86,.34,block], [.86,1,.45,cap],
  ]) {
    const a = edge(-depth, bottom), b = edge(-depth, top);
    const c = edge(depth, bottom), d = edge(depth, top);
    for (let i = 1; i < a.length; i++) {
      paving.quad(a[i-1], a[i], b[i], b[i-1], tint);
      paving.quad(c[i], c[i-1], d[i-1], d[i], tint);
      if (top === 1) paving.quad(b[i-1], b[i], d[i], d[i-1], tint);
    }
    paving.quad(c[0], a[0], b[0], d[0], tint);
    paving.quad(a.at(-1), c.at(-1), d.at(-1), b.at(-1), tint);
  }
}
