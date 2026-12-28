// Local illustrated layer, cambridge-2026-12-23. See EAST.md.
// Row, city building ID, display feet, floors, architectural treatment, label.
// A common recorded maximum on a connected wing is not its cornice height.
import { plan, rect, arc } from "./west-plan.mjs";
const colors = {
  stone: 0xd5cabb,
  sandstone: 0xc5b497,
  dome: 0xe0d4be,
  tower: 0xb9b5a5,
  residence: 0x927965,
  brick: 0x9e5945,
  lab: 0x9aabae,
  grid: 0xe0ded5,
  crystal: 0x718c99,
  bronze: 0x967357,
  white: 0xe4e2d8,
  utility: 0x988979,
};
export const eastSchedule = {};
function buildings(type, values) {
  for (const [row, id, ft, floors, name] of values)
    eastSchedule[row] = [id, ft, colors[type], floors, name, type];
}
buildings("dome", [[17173, "668-10", 149.1, 5, "Building 10 · Great Dome"]]);
buildings("dome", [[17064, "668-7", 105.58, 5, "Building 7 · Rogers Building"]]);
buildings("stone", [
  [17066, "668-1", 74, 4, "Building 1"],
  [17068, "668-2", 74, 4, "Building 2"],
  [17067, "668-3", 76, 4, "Building 3"],
  [17172, "668-4", 76, 4, "Building 4"],
]);
buildings("stone", [
  [17065, "668-5", 72, 4, "Building 5"],
  [17174, "999-5043", 69, 4, "Building 7A"],
  [17063, "668-11", 70, 4, "Building 11"],
  [17062, "668-9", 76, 5, "Building 9"],
]);
buildings("stone", [
  [17170, "668-6", 74, 4, "Building 6"],
  [17071, "668-8", 76, 4, "Building 8 · Infinite Corridor"],
  [17171, "999-5042", 73, 4, "Building 6C"],
  [17931, "668-14", 71, 4, "Hayden Library · Building 14"],
]);
buildings("sandstone", [
  [17055, "668-24", 99, 6, "Building 24"],
  [17070, "668-26", 95, 6, "Building 26"],
  [17053, "668-31", 69, 4, "Building 31"],
  [17061, "668-33", 73, 4, "Building 33"],
  [17056, "668-34", 87, 5, "Building 34"],
  [17060, "668-35", 71, 4, "Building 35"],
  [17054, "668-36", 116, 8, "Building 36"],
  [17059, "668-37", 86, 5, "Building 37"],
  [17057, "668-38", 96, 6, "Building 38"],
  [17058, "668-39", 108, 7, "Building 39"],
]);
buildings("utility", [
  [4273, "667-6", 64, 3, "Central Utilities Plant · 42"],
  [17907, "666-4", 74, 4, "Building 42C"],
  [16950, "667-5", 37, 2, "Building 43"],
  [16586, "667-7", 53, 3, "Building 41"],
  [14045, "666-1", 58, 3, "Building N4"],
  [16949, "666-3", 57, 3, "Building N16"],
  [17486, "666-2", 53, 3, "Building N16A"],
]);
buildings("tower", [[4091, "668-54", 307.25, 21, "Green Building · 54"]]);
buildings("lab", [
  [17930, "668-15", 69, 3, "Building 55"],
  [4092, "668-18", 83, 5, "Dreyfus Building · 18"],
  [4182, "668-66", 75, 5, "Landau Building · 66"],
]);
buildings("lab", [
  [14028, "668-68", 108, 7, "Biology · Building 68"],
  [15496, "668-76", 157, 8, "Koch Institute · 76"],
  [16938, "668-57", 43, 2, "Building 57"],
  [17069, "668-56", 120, 7, "Building 56"],
  [17073, "668-16", 127, 8, "Building 16"],
]);
buildings("grid", [
  [15722, "668-13", 76.28, 5, "Bush Building · 13"],
  [17906, "667-3", 142, 8, "Schwarzman College of Computing · 45"],
  [14074, "667-2", 159, 8, "Brain and Cognitive Sciences · 46"],
  [14069, "667-1", 66, 4, "Building 48"],
  [17072, "668-12", 113, 6, "MIT.nano · 12"],
]);
buildings("sandstone", [
  [3970, "668-50", 86.35, 3, "Walker Memorial · 50"],
  [15723, "698-3", 25, 1, "MIT Sailing Pavilion · 51"],
]);
buildings("brick", [
  [4119, "668-62", 55, 5, "East Campus · 62"],
  [4148, "668-64", 56, 5, "East Campus · 64"],
]);
buildings("brick", [
  [3979, "696-7", 55, 4, "Building E1"],
  [4048, "696-5", 68, 5, "Building E2"],
]);
buildings("white", [
  [4207, "672-6", 106.68, 6, "Media Lab · E14"],
  [16579, "672-5", 87, 5, "Wiesner Building · E15"],
]);
buildings("lab", [
  [17022, "672-1", 86, 6, "Building E17"],
  [17176, "672-4", 90, 6, "Building E18"],
  [17023, "672-7", 98, 7, "Building E19"],
  [16848, "672-3", 77, 5, "MIT Health · E23"],
  [14055, "672-8", 95, 6, "Building E25"],
  [14051, "672-2", 87, 5, "350 Main Street"],
]);
buildings("bronze", [[15492, "674-1", 283.87, 17, "MIT Museum · 314 Main Street"]]);
buildings("brick", [[18211, "674-5", 72, 5, "MIT Welcome Center · E38"]]);
buildings("residence", [[18213, "674-11", 296, 29, "Graduate Tower at Site 4 · E37"]]);
buildings("crystal", [[17920, "674-4", 31, 1, "Kendall/MIT · Main Street"]]);
buildings("crystal", [
  [14035, "677-1", 235, 17, "238 Main Street · Site 3"],
  [15501, "643-5", 228, 16, "325 Main Street"],
  [15500, "643-4", 180, 12, "355 Main Street"],
  [17773, "643-6", 198, 13, "265–275 Main Street"],
  [15502, "643-8", 274, 26, "Kendall Square · Hotel"],
  [17473, "643-2", 274, 20, "Cambridge Center"],
  [17774, "643-7", 202, 14, "88 Ames Street"],
  [15503, "643-1", 181, 13, "80–90 Broadway"],
  [14180, "625-4", 285, 22, "73–75 Ames Street"],
  [16858, "625-7", 178, 13, "7 Cambridge Center"],
  [14206, "625-2", 178, 12, "6 Cambridge Center"],
  [14185, "625-3", 129, 9, "9 Cambridge Center"],
  [18022, "591-21", 193, 12, "55 Broadway"],
]);
buildings("lab", [
  [14172, "610-6", 89, 6, "Building NE49"],
  [14169, "610-8", 153, 10, "Building NE47"],
  [14164, "610-1", 134, 9, "Building NE45"],
  [14213, "610-4", 86, 6, "Building NE48"],
  [16869, "591-19", 113, 7, "Building NE36"],
]);
buildings("crystal", [
  [14109, "620-74", 242, 17, "One Broadway · E70"],
  [17471, "620-10", 297, 28, "165 Main Street"],
  [16857, "620-83", 259, 18, "Third Street"],
  [14179, "620-82", 251, 18, "Third Street"],
  [17027, "620-89", 199, 14, "Kendall Street"],
  [17977, "620-4", 165, 12, "315 Kendall Street"],
  [14062, "620-80", 77, 5, "137–145 Main Street"],
]);
buildings("brick", [
  [4168, "696-1", 65, 4, "Tang Center · E51"],
  [17018, "680-13", 132, 7, "Sloan Building · E52"],
  [17019, "680-7", 86, 6, "Dewey Library · E53"],
  [4246, "677-3", 69, 5, "Building E40"],
]);
buildings("crystal", [
  [14016, "680-14", 128.1, 6, "MIT Sloan · E62"],
  [16845, "680-10", 75, 5, "Building E60"],
  [4346, "680-3", 243, 15, "Building E66"],
  [14071, "620-79", 183, 13, "Building E90"],
  [18212, "696-4", 135, 9, "100 Memorial Drive"],
]);
export function eastBuilding(b) {
  const s = eastSchedule[b[4]];
  return b[2] === "BLDG" && s?.[0] === b[0] ? s : null;
}
export function eastNear(e, n) {
  const [x, z] = plan(e, n);
  return x > 1460 && x < 3450 && z > 180 && z < 1580;
}
export const domeProfiles = [
  [
    17173,
    1905.3,
    972.2,
    [
      [22.05, 28.8],
      [22.05, 30.1],
      [21.45, 30.5],
      [21.45, 32],
      [20.6, 32.2],
      [20.6, 36.4],
      [21.2, 36.8],
      [21.2, 37.3],
      [20.4, 37.8],
      [20.4, 40.2],
      [21.05, 40.32],
      [21.05, 41.2],
      [20, 41.6],
      [19.94, 42.3],
      [19.4, 44],
      [18.25, 45.8],
      [16.8, 47.1],
      [14.5, 48.9],
      [12.2, 50.5],
      [9.8, 51.7],
      [7.5, 52.52],
      [5, 53],
      [5, 53.7],
    ],
  ],
  [
    17064,
    1778,
    997,
    [
      [13.45, 27],
      [13.45, 29.8],
      [13.05, 30],
      [13.05, 31.1],
      [12.97, 31.3],
      [12.9, 31.65],
      [12.1, 33.2],
      [10.8, 34.4],
      [9.24, 35.6],
      [7.4, 36.6],
      [5.35, 37.2],
      [4, 37.5],
      [4, 38],
    ],
  ],
];
// Building 13. Plan coordinates for the outlines, feet above grade for elevations.
export const bushPlan = {
  roof: 70.37,
  headhouse: rect(1897.95, 942.67, 13.35, 3.53),
  passage: rect(1792.97, 924.28, 11.34, 3.16),
  sill: 35.68,
  top: 56.6,
};

export const site4 = [
  [2615, 936],
  [2631, 946],
  [2593, 1016],
  [2573, 1006],
];
export function paintEast(add) {
  const lawn = 0x7ea361,
    walk = 0xd2c7b1;
  const box = (x, z, w, d, c = walk, l = 5) => add(rect(x, z, w, d), c, l);
  box(1841.5, 1010, 128, 207, lawn, 1);
  for (const x of [1785, 1993]) box(x, 1134, 33, 53, 0x799560, 1);
  for (const x of [1842.8, 1964.4]) box(x, 1014, 3.6, 169);
  for (const z of [1017, 1124, 1180]) box(1841, z, 128, z === 1180 ? 4 : 2.9);
  box(1874, 1011, 62, 5.8);
  box(1901.6, 1178, 7.7, 39);
  for (const x of [1864, 1945]) box(x, 1184, 3.2, 33);
  box(1752, 980, 8, 35);
  box(1748, 992.6, 5, 9);
  for (const [x, z, r] of [
    [2178, 1064, 27],
    [2255, 880, 28],
  ]) {
    add(arc(x, z, r).slice(0, -1), walk, 4);
    add(arc(x, z, r - 3.2).slice(0, -1), lawn, 6);
  }
  box(2241, 998, 38, 108, lawn, 1);
  box(2258.6, 998, 3, 108);
  for (const z of [1017, 1055, 1090]) box(2239, z, 43, 3.2);
  box(2244, 1141, 71, 59, lawn, 1);
  add(
    [
      [2554, 897],
      [2577, 910],
      [2556, 947],
      [2548, 985],
      [2508, 964],
    ],
    walk,
    4,
  );
  box(2500, 1016, 116, 55, 0xcbbda7, 4);
  box(2507, 1024, 54, 39, 0x88a965, 6);
  box(2568, 1024, 35, 35, lawn, 6);
  box(2503, 1042, 58, 3, walk, 7);
}
