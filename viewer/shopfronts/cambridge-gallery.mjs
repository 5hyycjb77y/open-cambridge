// 723–725 Cambridge. Only the narrow three-bay building. The
// four-bay neighbor at 731 has its own entrance and study (6817).
import { ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade, wallSections } from "./arcade.mjs";
import { band, facing, light } from "./joinery.mjs";

const iron = 0x302e30,
  stone = 0xe6dfcd,
  ash = 0x847876,
  dark = 0x442f2e,
  red = 0x954335,
  steel = 0x493c38,
  rust = 0x834538;
const curb = 10.61,
  gallery = 8.42;

export const cambridgeGallery = {
  16715: {
    bearing: 190.18,
    frontWidth: 21.31,
    kind: "brick",
    tone: 0xa95f4e,
    floors: 3,
    paint: building,
    exteriorNote:
      "The older photograph and the City’s 2024 filing agree on the six windows upstairs. The filing shows the blank signboard, high entry, barred side door and two open rear landings below the pitched roof. The stair run, sash behind the rails and door depths are estimates. The proposed extra stories are omitted.",
  },
};

function entry(f, p, a, b, top, d, high) {
  const x = (a + b) / 2,
    y = ground(f, x),
    w = b - a,
    z = -d + 0.12;
  for (const side of [a, b]) p.box(side, -0.2, 0.064 - d / 2, 0.149, top + 0.3, d + 0.21, dark);
  p.box(x, top, -d / 2, w, 0.16, d + 0.24, dark);
  p.box(x, -0.14, -d / 2 + 0.17, w, y + 0.28, d + 0.49, ash);
  p.box(x, y + 0.13, z, w - 0.17, top - y - 0.13, 0.18, dark);
  light(f, p, x, y + 0.57, w - 0.78, 5.84, { kind: 3, z: z + 0.138, frame: iron });
  if (high) light(f, p, x, 7.38, w - 0.43, 2.22, { kind: 4, z: z + 0.13, frame: iron });
  if (!f.fine) return;
  const height = high ? 8.78 : 7.26,
    front = high ? -1.82 : -0.18;
  for (let j = 0; j <= 9; j++) {
    const at = a + 0.14 + ((w - 0.28) * j) / 9;
    p.box(at, y + 0.15, front, j === 0 || j === 9 ? 0.13 : 0.068, height, 0.102, iron);
  }
  for (const r of [0.35, 2.8, height]) p.box(x, y + r, front + 0.028, w - 0.11, 0.129, 0.151, iron);
}

function street(f, p) {
  // The blank fascia ends at the seam with 731.
  // The low window and service door stayed after the fabric hoods came off.
  f.recess = arcade(f, 12.75, [
    [-Infinity, 0.86, 0],
    [0.86, 4.71, 2.77],
    [4.71, 16.51, 0],
    [16.51, 19.9, 0.81, 8.49],
    [19.9, Infinity, 0],
  ]);
  entry(f, p, 0.86, 4.71, 12.75, 2.77, true);
  entry(f, p, 16.51, 19.9, 8.49, 0.81, false);
  light(f, p, 11.04, 4.39, 5.56, 4.19, { kind: 2, frame: iron, sill: ash, z: 0.221 });
  for (const [l, r] of [
    [0.02, 0.86],
    [4.71, 8.02],
    [14.12, 16.51],
    [19.9, f.w - 0.02],
  ]) {
    const x = (l + r) / 2;
    p.box(x, -0.021, 0.043, r - l, 12.97, 0.178, red);
    p.box(x, 6.31, 0.091, r - l, 0.614, 0.176, stone);
  }
  band(f, p, 12.76, 2.07, 0.437, stone);
  band(f, p, 12.61, 0.17, 0.53, dark);
  band(f, p, 14.82, 0.155, 0.495, ash);
  for (const y of [15.64, 25.35])
    for (const x of [4.29, 10.54, 16.71]) {
      light(f, p, x, y, 2.56, 5.73, { kind: 0, frame: iron, rows: 2, sill: stone, head: stone, z: 0.169 });
      if (f.fine) {
        p.box(x, y + 5.94, 0.23, 3.5, 0.295, 0.312, stone);
        if ((x === 4.29 && y < 20) || (x === 10.54 && y > 20)) {
          p.box(x, y + 0.02, 0.471, 1.611, 1.197, 0.864, stone);
          p.box(x, y + 0.15, 0.914, 1.36, 0.924, 0.054, iron);
          for (let i = 0; i < 5; i++) p.box(x, y + 0.22 + 0.17 * i, 0.947, 1.313, 0.073, 0.054, ash);
        }
      }
    }
  band(f, p, 33.86, 0.52, 0.744, steel);
  band(f, p, 34.37, 0.23, 0.967, iron);
  if (f.fine)
    for (let i = 0; i < 41; i++) p.box(0.416 + i * 0.511, 33.49, 0.065, 0.221, 0.396, 0.218, 0xcd9277);
}

function railing(f, p, x, y, X, Y, z) {
  rail(p, x, y + 3.07, X, Y + 3.07, z, 0.137, 0.15, iron);
  rail(p, x, y + 0.29, X, Y + 0.29, z, 0.088, 0.105, iron);
  const count = Math.ceil((X - x) / (f.fine ? 0.465 : 1.89));
  for (let j = 0; j <= count; j++) {
    const t = j / count,
      width = j % count ? 0.069 : 0.146;
    p.box(x + (X - x) * t, y + (Y - y) * t, z, width, 3.13, 0.112, iron);
  }
}

// The roof above the parking wall has its own pitch. Cut the stairwell
// out of the upper landing and leave a passage behind it along the rooms.
function decks(f, p) {
  const left = 0.34,
    right = f.w - 0.25,
    cx = (left + right) / 2,
    span = right - left;
  const low = 13.01,
    high = 23.07,
    toe = 6.72,
    head = 16.93,
    edge = -0.61;
  p.box(cx, curb - 0.13, -gallery / 2, span, 0.13, gallery, ash);
  const floor = (a, b, y, l, r) => p.box((a + b) / 2, y - 0.41, (l + r) / 2, b - a, 0.41, r - l, steel);
  floor(left, right, low, -gallery, edge);
  floor(left, right, high, -gallery, -4.07);
  floor(left, toe, high, -4.07, edge);
  floor(head, right, high, -4.07, edge);
  for (const x of [0.58, 10.76, right - 0.19]) {
    p.box(x, curb, -0.43, 0.225, 29.79 - curb, 0.239, iron);
    p.box(x, curb, -6.63, 0.184, low - curb, 0.185, steel);
  }
  for (const y of [low, high]) {
    p.box(cx, y - 0.67, edge - 0.04, span, 0.59, 0.265, rust);
    railing(f, p, left, y, right, y, edge + 0.055);
    const d = gallery + edge;
    p.box(left, y + 3.02, -gallery + d / 2, 0.146, 0.137, d, iron);
    for (let i = 0; i <= 10; i++) p.box(left, y, edge - (i * d) / 10, 0.079, 3.04, 0.11, iron);
  }
  const count = 15,
    step = (head - toe) / count,
    rise = (high - low) / count;
  for (let j = 0; j < count; j++)
    p.box(toe + (j + 0.5) * step, low + (j + 1) * rise - 0.135, -2.49, step + 0.028, 0.135, 3.11, ash);
  for (const d of [-0.947, -4.013]) rail(p, toe, low - 0.05, head, high - 0.05, d, 0.39, 0.194, rust);
  railing(f, p, toe, low + 0.17, head, high + 0.17, -0.98);
  railing(f, p, toe, high, head, high, -4.05);
  // The flight arrives at the right. Close the left end of the stairwell.
  p.box(toe, high + 3, -2.38, 0.13, 0.14, 3.46, iron);
  for (let i = 0; i < 8; i++) p.box(toe, high, -0.75 - i * 0.46, 0.084, 3.1, 0.086, iron);
}

function back(f, p) {
  const w = f.w;
  const split = wallSections(f, [
    [-Infinity, Infinity, -Infinity, curb, 0],
    [-Infinity, Infinity, curb, Infinity, gallery],
  ]);
  // The setback moves the wall uphill under the existing roof.
  // Follow its 4.88 ft rise over 9.25 ft, only on the new top edge.
  f.recess = (face) =>
    split(face).map((section) =>
      section.with(
        0,
        section[0].map(([x, y, z]) => [x, y, z > f.h - 0.01 ? f.h + (gallery * 4.8845) / 9.25 : z]),
      ),
    );
  if (f.fine)
    for (let i = 0; i < 7; i++) {
      const x = 0.56 + i * 3.47;
      p.form(
        [
          [x, 29.33, 0],
          [x, 29.73, 0],
          [x, 34.17, -gallery],
          [x, 33.76, -gallery],
        ],
        0,
        steel,
        "side",
      );
    }
  p.box(w / 2, 29.37, -0.166, w + 0.19, 0.358, 0.914, iron);
  p.box(w / 2, curb - 0.261, 0.068, w, 0.262, 0.336, ash);
  for (const y of [13.01, 23.07]) {
    const z = -gallery + 0.178;
    p.box(3.51, y, z - 0.109, 3.27, 6.54, 0.14, steel);
    light(f, p, 3.51, y + 2.67, 2.55, 3.42, { kind: 0, z, frame: iron });
    for (const x of [10.62, 17.64]) light(f, p, x, y + 1.81, 2.63, 4.34, { kind: 0, z, rows: 2, frame: iron });
  }
  decks(f, p);
  p.box(2.88, 7.46, 0.37, 1.54, 1.07, 0.87, ash);
  if (f.fine) p.box(2.88, 7.54, 0.815, 1.276, 0.724, 0.081, iron);
}

function building(f, p) {
  if (f.front) street(f, p);
  else if (facing(f, 8.26, 1)) back(f, p);
  else if (facing(f, 99.76, 1)) {
    // The east elevation is blank, except for the open end of the gallery.
    f.recess = wallSections(f, [
      [-Infinity, f.w - gallery, -Infinity, Infinity, 0],
      [f.w - gallery, Infinity, -Infinity, curb, 0],
    ]);
    p.box(f.w - 8.44, curb, -0.077, 0.26, 23.52, 0.289, red);
  }
  // Both west walls abut 731. No glass or cornice through the join.
  return true;
}
