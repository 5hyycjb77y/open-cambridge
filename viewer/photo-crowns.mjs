// Measured obstructions beside Illustrated buildings. See faceClearance
// in green.js. East and north give the unit normal from the trunk toward
// the wall. Gap and clearance height are in feet. Allow for the wide
// leaf cards that straddle an eave when viewed across a block.
// Keep the source crowns, trunks and their growth seeds intact.
import index from "../walk/house-details/index.json" with { type: "json" };
import { current } from "./homes/identity.mjs";

const inventoryHash = "0cfbbc322cefc060990d77c5947163be7d0ecd800b48795983d8e5ea664c8ba8";
const yardHash = "2d68e102b99acd794d4cb5a285e85762b402e0dcb2945a878fc9001f4a3b3123";

// Model row, City ID, packed version, then each tree's inventory index,
// surveyed or estimated position, seed, original profile and wall limits.
const faces = [
  // 543 Putnam Ave
  [3658, "731-12", "c3e85611c03e", [
    [1209, 10262, -74560, 1635, "231,48,14,43,40,37,47,48,50,76,76,20,17,20,14,12,9", "43,40,37,47,48,50,76,76,0,38,38,0,0,0,0,0",
      [[-0.374112, -0.927383, 8.63, 37.0]]],
    [52661, 9734, -75198, -52662, "286,63,9,53,43,65,54,57,57,64,71,20,17,18,17,16,13", "",
      [[0.708828, 0.705382, 15.21, 36.4]]],
  ]],
  // 124 Hamilton St
  [3858, "713-22", "7dc4aa924a57", [
    [53164, 12785, -70325, -53165, "352,74,20,48,42,79,58,63,61,72,87,20,12,13,15,12,11", "",
      [[0.22242, 0.974951, 34.65, 25.3]]],
    [53169, 12917, -69527, -53170, "80,28,10,16,26,27,12,12,27,19,13,19,20,13,15,12,7", "",
      [[0.783262, -0.621692, 5.91, 26.1]]],
  ]],
  // 21 Lee St has a second plane where the porch meets the side wall.
  [5260, "490-22", "f3e52f8e9a75", [
    [3898, 13997, -33533, 5418, "371,79,30,39,86,98,68,70,72,55,32,16,20,19,16,13,11", "39,86,98,68,70,72,55,32,85,0,0,0,0,0,0,85",
      [[-0.65484, 0.755767, 23.85, 36.3]]],
    [53347, 13878, -33233, -53348, "212,76,23,19,11,24,31,34,37,22,19,17,20,19,17,17,15", "",
      [[-0.821761, 0.569833, 1.23, 46], [-0.569833, -0.821761, 2.14, 46]]],
    [53350, 13554, -32634, -53351, "320,64,7,68,60,81,76,65,56,64,68,17,20,16,14,14,11", "",
      [[-0.477066, -0.878867, 16.7, 37.3]]],
  ]],
  // 336 Windsor St
  [5371, "503-11", "a5e085d038d2", [
    [5364, 47568, -30820, 7477, "251,49,21,50,51,46,62,49,55,58,52,19,19,20,19,18,14", "50,51,46,62,49,55,57,52,0,0,0,41,41,43,43,0",
      [[0.965685, -0.259715, 13.8, 29.5]]],
  ]],
  // 67 Inman St
  [5939, "368-8", "3d9b862cdf92", [
    [6255, 25677, -26358, 8755, "240,52,22,31,43,45,36,49,54,53,39,17,17,20,20,19,14", "",
      [[-0.870396, -0.492352, 22.25, 38.9]]],
    [54842, 25071, -26682, -54843, "159,50,6,39,24,34,37,30,16,14,36,16,10,19,20,19,16", "",
      [[0.456458, 0.889745, 10.65, 38.0]]],
    [54846, 24956, -26163, -54847, "279,63,19,59,66,58,43,58,77,49,49,10,20,14,16,13,15", "",
      [[-0.35541, -0.93471, 3.85, 33.5]]],
  ]],
  // 12 Murdock St
  [6234, "427-13", "448031284446", [
    [55585, 35791, -23923, -55586, "67,27,7,13,15,12,18,13,16,11,19,20,18,17,16,15,13", "",
      [[-0.458199, -0.88885, 4.24, 19.3]]],
  ]],
  // 3 Murdock St
  [6491, "415-6", "d2e0929f7405", [
    [754, 36061, -22038, 1022, "182,45,7,27,30,34,46,50,36,24,37,20,16,19,20,20,18", "",
      [[0.109917, -0.993941, 13.72, 15.2]]],
    [755, 36266, -22263, 1023, "59,19,13", "",
      [[-0.739979, -0.67263, 4.14, 12.2]]],
    [55590, 35829, -22414, -55591, "247,56,9,41,53,68,59,54,43,54,41,20,8,12,10,9,9", "",
      [[0.882605, -0.470115, 9.43, 32.7]]],
  ]],
  // 329 Norfolk St
  [6799, "381-16", "2e08db644930", [
    [7360, 41244, -20286, 10221, "205,43,37", "",
      [[-0.955224, 0.295883, 9.44, 25.8]]],
    [55911, 41113, -20121, -55912, "121,36,7,29,29,33,33,24,21,42,25,20,16,20,13,16,12", "",
      [[-0.408457, -0.912778, 2.67, 25.6]]],
    [55912, 40739, -20062, -55913, "233,66,7,45,48,47,27,21,32,62,22,20,12,11,13,11,9", "",
      [[0.912778, -0.408457, 1.04, 38]]],
  ]],
  // 226 Brattle St
  [8108, "316-3", "e9dfd441d4a3", [
    [37878, -79173, -8386, -37879, "322,62,13,80,69,72,65,76,80,59,79,20,19,19,17,16,12", "",
      [[-0.66122, 0.750192, 10.5, 24.2]]],
  ]],
];
export function photoCrowns(inventory, yards, source) {
  if (!current || inventory?.sha256 !== inventoryHash || yards?.sha256 !== yardHash) return source;
  const fitted = new Map();
  for (const [row, id, version, trees] of faces) {
    const model = index.rows[row];
    if (model?.id !== id || model.file !== row + ".bin?v=" + version) continue;
    for (const [i, x, y, seed, profile, near, facade] of trees) {
      const record = inventory.records?.[i], shape = source(i);
      if (!record || record[0] !== x || record[1] !== y || record[5] !== seed ||
          !!record[6]?.yard !== (seed < 0) || shape?.seed !== seed ||
          shape.row?.join() !== profile || (shape.near?.join() ?? "") !== near ||
          shape.lean || shape.facade) continue;
      const tree = { ...shape, facade };
      if (row === 3658 && i === 1209) {
        // The 2021 scan leaves the eight feet across the Putnam
        // entrance clear below 16 ft. The wide sprays otherwise hang
        // at head height. Retain the survey profile on the original.
        tree.row = shape.row.slice();
        tree.row[2] = 19;
        tree.variant = "putnam";
      }
      fitted.set(i, tree);
    }
  }
  return fitted.size ? i => fitted.get(i) ?? source(i) : source;
}
