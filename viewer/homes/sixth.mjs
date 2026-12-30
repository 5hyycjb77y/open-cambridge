// 61-A and 61-B Sixth Street. Both City oblique views show brick
// alongside the street house, bending around the circular bed. The
// last stretch under the canopy is uncertain. Stop at the open lawn.
import { point } from "./frame.mjs";

const frame = { X: 7154.953, Y: -2904.123256, u: -.98303135, v: .18343763 };
const plan = pairs => pairs.map(([x, y]) => point(frame, y, x));

// The parcel photo shows the white gate and pull. Estimate its width
// at the brick walk. Keep the long return and the entire adjoining lot.
export const sixthGate = {
  row: 5571, id: 168, path: [72289, -29249, 72186, -29876, 71692, -29797],
  segment: 0, from: .091, to: .148,
};
export const sixthVersion = "392f385332fe";
const bed = "1882,RETWALL,0.8,71804,-29273,71825,-29261,71849,-29258,71867,-29262,71888,-29275,71905,-29299,71910,-29323,71905,-29346,71891,-29365,71868,-29380,71842,-29384,71817,-29377,71800,-29365,71786,-29343,71782,-29318,71789,-29292,71804,-29273";

export const sixthCourt = {
  onCourt: streets => streets.walks?.[3306]?.[0]?.slice(-6).join() === "72189,-29883,72291,-29283,72373,-29297" &&
    streets.perimeters?.walls?.[1871]?.join() === bed &&
    streets.perimeters?.fences?.[167]?.join() === "168,FENCE,0," + sixthGate.path.join(),
  // Turn beside the low retaining wall to reach the gate through
  // the 3.8 ft pinch between the bed and the street house.
  view: [7156.022, -2921.713, 7151.717, -2909.95, 7245.533, -2936.6, { x: 7190.1, y: -2924.293 }],
  axis: [frame.u, frame.v],
  pavers: [plan([
    [-77.36712,12.86], [-65.28,12.61], [-49.14,12.24], [-40.5,11.98], [-34,11.97],
    [-28,12.66], [-18.31,13.98], [-18.85,17.08], [-28.34,15.82], [-31.23,15.46],
    [-33.83,15.14], [-36.85,15.22], [-41.71,15.43], [-65.28,15.86], [-77.4183,16.04],
  ])],
};
