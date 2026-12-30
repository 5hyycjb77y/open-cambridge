// Survey runs can continue across a gate. Only open them for the same
// close model and stair as the one used to locate each entrance.
import stairs from "./photo-stairs.json" with { type: "json" };
import details from "../walk/house-details/index.json" with { type: "json" };
import { current } from "./homes/identity.mjs";
import { sixthGate, sixthVersion } from "./homes/sixth.mjs";
import { decaturGate, decaturPair } from "./homes/valentine.mjs";
import { gateOpenings, gates as districtGates } from "./neighborhood-gates.mjs";

// 134 and 136 Gore each show a separate gate in photo-1.
// The City's continuous run crosses the two short metal gates. Estimate
// their clear spans at the feet of the photographed entrance flights.
const gore = [74240, -20854, 74727, -20943, 75029, -20994, 75329, -21054, 75421, -20575, 74351, -20393];
// The short perpendicular return and the first part of the run at
// 71 Tremont cross the edge of the stone steps. Estimate the end post
// beside the bottom tread. Photo-0 shows the fence ending to its left.
const tremont = [39052, -19768, 39063, -19774, 38928, -20079, 38840, -20262];
const tremontPair = [33618, -31653, 34110, -30721, 34516, -30934, 34591, -30785];
// At 46 Pleasant the iron entry returns at the stone stair. The three
// short sides beyond it outline the platform lift in the restoration photos.
const pleasantGate = [9744, -51955, 9852, -51835, 9898, -51875];
const pleasantLift = [9866, -51935, 9842, -51962, 9876, -51990, 9899, -51964];
// The same straight run serves 64 Otis and the paired porch at 66–68.
// The new gap spans the two short flights above the shared walk.
const otis = { row: 5777, id: 2891, path: [85202, -27481, 84307, -27338],
  segment: 0, from: .6815, to: .823 };
const cuts = [
  // Eighth. The 2023 and 2024 views show the passage to the stair.
  // Estimate a walk-through opening where the drive meets the frontage.
  { row: 5658, id: 106, path: [68728, -28587, 68711, -28677],
    segment: 0, from: .237, to: .704 },
  // Use the opening between the Lincoln pickets in photo-1.
  { row: 6239, id: 1088, path: [47216, -24371, 47442, -24463],
    segment: 0, from: .645, to: .834 },
  // The Norfolk gate in the shared photograph faces the side awning
  // of 341. The street steps are already between 625 and 14165.
  { row: 6945, id: 625, path: [41609, -19359, 41721, -19134, 41705, -19128],
    segment: 0, from: .322, to: .49 },
  // 11 Magazine. The mapped return ends in the side stringer.
  // Stop the illustrated timber post about six inches short of it.
  { row: 4682, id: 15009, path: [17778, -49721, 17826, -49755, 17921, -49637],
    segment: 1, from: .968, to: 1 },
  // The planters flank the entrance at 348 Franklin. Leave the
  // center of the brick walk open in this segment of the retaining wall.
  { row: 4897, id: 795, kind: "RETWALL", segment: 18, from: .174, to: .526,
    path: [11047, -44073, 11080, -44098, 11109, -44114, 11211, -44148, 11265, -44152, 11337, -44148,
      11396, -44133, 11461, -44104, 11523, -44062, 11560, -44030, 11592, -43990, 11619, -43943,
      11643, -43890, 11655, -43838, 11661, -43766, 11654, -43688, 11634, -43635, 11601, -43595,
      11563, -43558, 11362, -43412, 11326, -43399, 11221, -43403, 11169, -43411, 11093, -43448,
      11037, -43482, 11011, -43503, 10981, -43536, 10959, -43567, 10931, -43626, 10902, -43734,
      10909, -43853, 10921, -43894] },
  // 370–372 Windsor. Leave the garden run in place on both sides of
  // the common flight. Estimate a little room outside its iron rails.
  { row: 5699, id: 14092, segment: 5, from: .4255, to: .5295,
    path: [48822, -28575, 49244, -28682, 49239, -28461, 49253, -28159, 48946, -28083, 48422, -27941, 48283, -28427] },
  otis,
  // At 120–126 Webster the right return ends at the newel. The last
  // foot of the mapped run would otherwise go through the bottom step.
  { row: 5420, id: 14108, path: [50572, -30401, 50580, -30436],
    segment: 0, from: .69, to: 1 },
  // Stop the end of the pickets beside the short walk at 14 Callender.
  { row: 4806, id: 4829, path: [1743, -46810, 1669, -46249, 1751, -46242],
    segment: 1, from: .9272, to: 1 },
  // On Soden the continuous fence crosses the approach to the blue house.
  { row: 4846, id: 3574, path: [10683, -45264, 10644, -44939, 11393, -44869, 11427, -45153],
    segment: 0, from: .5457, to: .6833 },
  { row: 4593, id: 5559, path: pleasantGate, segment: 0, from: .24275, to: 1 },
  { row: 4593, id: 5559, path: pleasantGate, segment: 1, from: 0, to: 1 },
  ...[0, 1, 2].map(segment => ({ row: 4593, id: 14931, path: pleasantLift, segment, from: 0, to: 1 })),
  // The paired Pleasant entrances share one flight.
  { row: 4544, id: 3471, path: [7447, -53922, 7492, -53947, 7980, -53372, 7819, -53230, 7482, -52960],
    segment: 1, from: .56457, to: .76085 },
  // Auburn. Leave the side run by the driveway intact.
  { row: 4657, id: 4199, path: [15676, -49870, 15434, -49675],
    segment: 0, from: .74458, to: .88937 },
  // Trim the end beside the steps at 45–47 William.
  { row: 4661, id: 18157, path: [13402, -50212, 13504, -50298, 13541, -50256],
    segment: 0, from: 0, to: .05905 },
  // On Decatur the front path crosses the continuous survey line.
  // Allow for the width of the concrete flight and its two returns.
  { row: 4166, id: 12823, path: [18958, -61966, 19108, -62085, 19222, -62182, 19239, -62189, 19313, -62088, 19591, -61739, 19850, -61407],
    segment: 0, from: .566, to: .842 },
  // At 543 Putnam the line runs through the blue porch stair in
  // photo-0. Allow for the newels and keep both garden returns.
  { row: 3658, id: 17087, path: [9628, -75152, 9795, -74944, 10126, -74548, 10354, -74733, 10310, -74785],
    segment: 2, from: .61, to: .84 },
  // 30 Chalk. Estimate the gate under the veranda. Preserve both
  // sides of the surveyed line and the passage beyond the house.
  { row: 4349, id: 5582, path: [5547, -58236, 5768, -58415], segment: 0, from: .093, to: .30 },
  // At 124–126 Hamilton center the board gate between the two doors.
  { row: 3858, id: 14625, path: [13014, -69499, 12982, -69478, 13054, -69390, 13290, -69575, 13207, -69682, 13192, -69670],
    segment: 2, from: .695, to: .834 },
  // 12 Murdock. Leave the high post beside the walk and the return.
  { row: 6234, id: 14191, path: [35659, -24086, 35607, -24177, 35613, -24183, 35572, -24266],
    segment: 0, from: 0, to: .337 },
  // The broad middle gate at 8 Tremont and the single gate at 6
  // share a line. Each only opens for its own close-up drawing.
  { row: 5346, id: 1172, path: tremontPair, segment: 0, from: .566, to: .627 },
  { row: 6854, id: 14188, path: tremont, segment: 0, from: 0, to: 1 },
  { row: 6854, id: 14188, path: tremont, segment: 1, from: 0, to: .025 },
  // At 134–136 Hancock the stair points along the fence. Allow a turn
  // onto the brick sidewalk at its foot, keeping the corner return.
  { row: 5498, id: 17860, path: [13428, -29841, 13397, -29816, 13623, -29538, 13761, -29387,
    14059, -29620, 14393, -29847, 14559, -29940], segment: 1, from: .186, to: .309 },
  { row: 6732, id: 2647, path: gore, segment: 4, from: .042, to: .078 },
  { row: 6741, id: 2647, path: gore, segment: 4, from: .317, to: .353 },
  // The steps at 99 Thorndike sit on the left, behind the tree in
  // photo-1. Estimate the gate span from the door and posts in photo-0.
  { row: 5711, id: 2523, path: [79802, -28596, 79797, -28629, 79684, -28609, 79548, -28594, 79556, -28554],
    segment: 2, from: .465, to: .785 },
  // 19 Trowbridge. Estimate the clearance beside the photographed
  // flight. The short return would otherwise grow through its right edge.
  { row: 6096, id: 20016, kind: "HEDGE", path: [-1031, -25559, -1006, -25575, -1111, -25766, -1157, -25747],
    segment: 0, from: 0, to: 1 },
  { row: 6096, id: 20016, kind: "HEDGE", path: [-1031, -25559, -1006, -25575, -1111, -25766, -1157, -25747],
    segment: 1, from: 0, to: .045 },
  { row: 6096, id: 20181, kind: "HEDGE", path: [-919, -25301, -882, -25325, -961, -25494],
    segment: 1, from: .94, to: 1 },
  // 6 Tremont. The iron gate between the two posts in photo-0
  // is about as wide as the steps. Keep the long run on either side.
  { row: 5303, id: 1172, path: tremontPair,
    segment: 0, from: .139, to: .185 },
  // Acorn. End the side rail beside the column as in photo-0.
  // The extra 1.8 feet would pass through the porch floor.
  { row: 3696, id: 14661, path: [8095, -74070, 8146, -74108, 8280, -73942, 7820, -73596,
    8087, -73260, 8228, -73077, 8677, -73425, 8462, -73710, 8301, -73914],
    segment: 0, from: 0, to: .28 },
  // Clinton. Estimate the pedestrian opening from the later brick walk
  // and stair axis, keeping the separate driveway end of the run.
  { row: 5259, id: 18190, path: [17297, -32935, 17355, -32975, 17050, -33404, 16638, -33107],
    segment: 1, from: .495, to: .599 },
  sixthGate,
  decaturGate,
];
const versions = new Map(stairs.map(([row, version]) => [row, version]));
// The gate at 12 Murdock serves a low sill rather than a stair.
versions.set(6234, "448031284446");
versions.set(sixthGate.row, sixthVersion);
versions.set(decaturGate.row, decaturPair[1]);
const rows = new Set(cuts.map(cut => cut.row));
// 65–67 Howard. The front screen is solid. The stairs run down
// beside it. Keep the open railing along the side of the porch.
const howardScreen = [2765, -43089, 2754, -43006];
const howardRail = [2755, -43014, 2713, -43020];
const howardDetail = "4911.bin?v=" + versions.get(4911);
// 369 Franklin. Three lengths around the raised court are solid with
// an open strip at the top. Leave the divider inside the court as is.
const franklin = [11171, -42574, 11119, -42640, 10839, -42421, 10891, -42354];
const franklinDetail = "4944.bin?v=" + versions.get(4944);

export function photoGates(active, other) {
  if (!current) return other;
  const near = new Set();
  for (const row of rows)
    if (details.rows[row]?.file === row + ".bin?v=" + versions.get(row) && active(row)) near.add(row);
  // Both openings must use distances along the original survey.
  // Include the first only if the neighboring illustration is active.
  let activeCuts = cuts;
  if (near.has(otis.row) && other?.(otis.id, "FENCE", otis.path)) {
    near.add(5764);
    activeCuts = cuts.concat(districtGates.filter(g => g.row === 5764 && g.id === otis.id));
  }
  const gates = gateOpenings(near, activeCuts);
  const boards = details.rows[4944]?.file === franklinDetail && active(4944);
  const howard = details.rows[4911]?.file === howardDetail && active(4911);
  if (!gates && !boards && !howard) return other;
  return (id, kind, path) => {
    if (kind === "FENCE") {
      const run = boards && id === 15026 ? franklin
        : howard && id === 4877 ? howardScreen
        : howard && id === 4876 ? howardRail : null;
      if (run && path.length === run.length && path.every((v, i) => v === run[i]))
        return [Object.assign(path.slice(), { courtScreen: id })];
    }
    return gates?.(id, kind, path) ?? other?.(id, kind, path);
  };
}
