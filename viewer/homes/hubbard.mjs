// 37-A Hubbard Avenue, behind 37. The 2022 court and patio views in
// MLS PIN 72994880 show a lawn across the end of the mapped drive.
// The 2023 and 2026 City flights show the line of eight stones.
// Keep the measurements in the survey frame of building 107-20.
import { point } from "./frame.mjs";

const frame = { X: -4055.054, Y: 3960.586, u: .19092585, v: .98160446 };
const plan = points => points.map(([x, y]) => point(frame, y, x));
const slab = (x, y, width, depth) => plan([
  [x-width/2,y-depth/2], [x+width/2,y-depth/2],
  [x+width/2,y+depth/2], [x-width/2,y+depth/2],
]);
function shrub(x, y, width, height) {
  const [e, n] = point(frame, y, x);
  return [e, -n, width, height];
}

export const hubbardCourt = {
  onCourt: streets => streets.drives?.[6901]?.[0]?.join() ===
    "-40488,39275,-40475,39187,-40483,39153,-40455,39148,-40557,38699,-40708,38729,-40653,38946,-40666,39005,-40583,38986,-40574,39026,-40562,39023,-40520,39211,-40604,39230,-40577,39359,-40614,39370,-40630,39315,-40706,39332,-40693,39373,-40790,39397,-40764,39542,-40583,39506,-40590,39471,-40542,39461,-40547,39422,-40540,39385",
  // Turn back around the east corner of the street house.
  view: [-4068.593, 3943.354, -4056.667, 3952.291, -4062.46, 3850.903, { x: -4049.193, y: 3927.865 }],
  axis: [frame.u, frame.v],
  pavers: [],
  // Estimate the ends in shade. Stop short of 11963 and keep the
  // paved apron at its foundation, including the return to the street.
  lawn: plan([[-24.36,1.73], [-24.74,-2.12], [-25.91,-8.46], [-23.36,-17.12],
    [-12.4,-17.09], [-12.44,-7.45], [-9.31,-7.45], [-9.31,23.05],
    [-24.79,23.05], [-25.06,19.52], [-25.58,9.54]]),
  // Allow for 2539 at the outside corner. The earlier aerial is
  // shaded here and the patio photograph does not show that corner.
  patio: plan([[-10.14,18.57], [7.49,18.57], [7.49,29.61], [-2.37,29.61],
    [-2.37,24.45], [-10.14,24.45]]),
  stones: [
    slab(-14.87,3.08,2.85,1.53), slab(-14.59,5.69,2.58,1.47),
    slab(-14.35,8.11,2.58,1.48), slab(-14.08,10.62,2.53,1.49),
    slab(-13.6,13.04,2.54,1.49), slab(-13.15,15.65,2.56,1.54),
    slab(-12.57,18.31,2.57,1.56), slab(-11.88,20.74,2.54,1.55),
    // Square door stone and narrower continuation along the court.
    slab(-18.19,-1.16,2.83,3.96), slab(-18.26,-4.92,2.76,1.58),
    slab(-18.41,-7.35,2.71,1.5), slab(-18.48,-9.81,2.73,1.51),
  ],
  shrubs: [
    shrub(-14.15,-9.13,1.45,1.65), shrub(-14.12,-11.42,1.55,1.42),
    shrub(-14.21,-13.81,1.16,.67), shrub(-14.09,-16.26,.86,.61),
    shrub(8.9,20.77,2.14,1.55), shrub(9.02,23.02,2.51,1.89),
    shrub(9.41,25.29,2.37,1.72), shrub(9.19,28.43,2.65,1.98),
  ],
};
