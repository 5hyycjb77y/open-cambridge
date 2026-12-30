// 145 Allston is the yellow gable behind the street house at 147.
// Use the separate address point and the short flight in the court.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { rake, stair } from "./neighborhood-east-gable-trim.mjs";
import { light } from "./shopfronts/joinery.mjs";

const yellow = 0xe4ad3b, ochre = 0xc78526, butter = 0xf7cf6a;
const putty = 0xe5d4ab, linen = 0xf7efdf, slate = 0x595558;
const hazel = 0x957e6d, zinc = 0x908f88, wood = 0x9e6748;
export const allstonCourt = {
  3841: site("713-26", "145 Allston Street", "wood", yellow, 2, 218.05, "residential", {
    sourceParcels: "[[1860,99.929],[393,0.071]]",
    sourceDate: "2010-04-14",
    sourcePeak: 32.266,
    sourceHeight: 30.9,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: cottage,
    roof: hazel,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 2.45,
    minW: 1.12,
    frontWidth: 10.43,
    address: "145 Allston Street",
    courtView: [1187, -7041, 1188, -7021],
    courtHeight: 10.55,
    exteriorSource: {
      label: "Cambridge Historical Commission · 145 Allston Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/73740",
    },
    exteriorNote:
      "The small rear house faces into the court beside 147. Two roof lights sit on the same slope above a square garden bay and a smaller one lights the low wing. The 2021 scan and City views from 2023 and 2024 guide the gable, low wing and yellow porch. The door, sheltered windows, paint and woodwork are estimates.",
  }),
};

// Projected feet in the frame of the original short back wall.
// The two measured slopes meet on a slightly skew ridge.
const west = (x, y) => 0.79208 * x - 0.00403 * y + 27.92831;
const east = (x, y) => -0.78662 * x + 0.02095 * y + 33.20069;
const ridge = (y) => (east(0, y) - west(0, y)) / 1.5787;
const low = (x, y) => -0.34511 * x + 0.00347 * y + 19.60001;
const shed = (x, y) => -0.01475 * x + 0.4252 * y + 19.97297;
const cap = (x, y) => -0.01142 * x - 0.13737 * y + 17.06125;
const garden = (x) => 0.53 * (x + 9.5) + 12.1;
const left = -7.51, right = 15.19, rear = 4.71, front = 33.74;
const end = 14.62529, wing = 23.86, wingEnd = 17.54;
const bay = 36.73, ledge = -9.476;

function cottage(shape, { base }) {
  if (base !== 10.34091567993164 || signature(shape) !== 1252377405) return shape;
  const a = ridge(rear), b = ridge(front);
  // The automatic eave crosses the neighboring trim. Keep the
  // original end in place here, with no projecting roof or trim.
  return courtShell(shape, base, 0, 3, [
    [[[0, 0], [end, 0], [end, rear], [0, rear]], shed],
    [[[left, rear], [a, rear], [b, front], [left, front]], west],
    [[[a, rear], [right, rear], [right, front], [b, front]], east],
    [[[end, 0], [wing, 0], [wing, rear], [end, rear]], low],
    [[[right, rear], [wing, rear], [wing, wingEnd], [right, wingEnd]], low],
    [[[ledge, 8.02], [left, 8.02], [left, 14.93], [ledge, 14.93]], garden],
    [[[-3.7, front], [4.76, front], [2.87, bay], [-2.2, bay]], cap],
  ]);
}

// Three aligned windows and a warmer triangle above the second floor.
// The central and right lights cross the wall split above the lower bay.
function gable(f, p) {
  const high = ridge(front), peak = west(high, front), span = right - left;
  const whole = { ...f, w: span };
  const level = 21.82;
  p.form([[0.16, level], [right - high, peak - 0.27], [span - 0.13, level]], 0.038, 0xcc883e);
  p.box(span / 2, level - 0.173, 0.108, span, 0.174, 0.252, butter);
  for (const x of [9.823, 3.824, -1.963])
    casing(whole, p, right - x, 15.78, 2.234, 4.35, slate, putty, 2, true);
  casing(whole, p, right - 3.798, 24.042, 2.295, 4.121, slate, putty);
  if (f.fine) {
    const x = right - 3.798;
    p.box(x, 22.28, 0.142, 0.71, 0.71, 0.194, wood, Math.PI / 4);
    p.box(x, 22.439, 0.268, 0.417, 0.417, 0.106, 0x743a29);
  }
  // Rakes carried to the edge of the eaves. The skylights have a
  // sloping outer curb, flashing and two different panes of glass.
  const a = right - high, l = east(right, front), r = west(left, front);
  rake(p, span, a, l, peak, r, putty, yellow, 0.828, 0.573);
  for (const [x, h, dx] of [[0, l, -0.84], [span, r, 0.84]]) {
    rail(p, x + dx, h - 0.623, a, peak + 0.017, 0.502, 0.179, 1.06, hazel);
    rail(p, x + dx, h - 0.824, a, peak - 0.184, 0.96, 0.376, 0.151, butter);
    rail(p, x + dx, h - 0.592, a, peak + 0.048, 1.034, 0.104, 0.196, putty);
    p.box(x - dx * 0.22, h - 1.218, 0.207, 1.51, 0.393, 0.804, ochre);
    p.box(x - dx * 0.22, h - 0.946, 0.302, 1.69, 0.206, 0.893, butter);
    p.box(x - dx * 0.29, 2.214, 0.109, 0.416, h - 3.13, 0.239, butter);
  }
  for (const [x, y, glass] of [[-0.016, 26.842, 0x7797a6], [-0.392, 11.09, 0x4f6876]]) {
    for (const [inset, lift, h, color] of [
      [0, 0.126, 0.214, zinc], [0.108, 0.237, 0.146, ink],
      [0.185, 0.327, 0.121, linen], [0.279, 0.398, 0.113, glass],
    ]) {
      const u = x + 1.43 - inset, v = x - 1.43 + inset;
      rail(p, right - u, west(u, y) + lift, right - v, west(v, y) + lift, y - front, h, 3.464 - inset * 2, color);
    }
  }
}

function porch(f, p) {
  const x = right - 10.746, length = 37.66 - front;
  const landing = 3.068, width = 5.723, run = 0.898;
  const foot = ground(f, x, length + 3 * run);
  p.box(x, 0, length / 2, width, landing - 0.137, length, wood);
  p.box(x, landing - 0.137, length / 2, width + 0.158, 0.137, length + 0.083, 0xb5784e);
  const rise = stair(p, x, length, width - 0.244, run, landing, foot, 4, wood, 0xb87a50);
  // The pale pad stops inside the return of the wall across the
  // court. The mapped stairs and adjoining walks are unchanged.
  const edgeZ = length + run * 3;
  p.apron([[1.22, edgeZ], [7.43, edgeZ], [7.528, 11.459], [1.235, 11.389]], 0xcac3b5);
  const depth = length + run * 2.77;
  for (const side of [-1, 1]) {
    const u = x + side * 2.662;
    const edge = pivot(p, u, 0, -Math.PI / 2);
    p.box(u, landing, length - 0.174, 0.34, 8.206, 0.39, yellow);
    p.box(u, landing - 3 * rise - 0.081, depth, 0.337, 3.104, 0.34, yellow);
    p.box(u, landing + 3.023 - 3 * rise, depth, 0.452, 0.145, 0.465, butter);
    for (const height of [0.29, 2.792]) {
      const z = landing + height;
      p.box(u, z, length / 2, 0.246, 0.173, length, butter);
      rail(edge, length - 0.112, z + 0.074, depth, z - 3 * rise + 0.074, 0, 0.213, 0.245, butter);
    }
    if (!f.fine) continue;
    p.box(u, landing + 7.279, length - 0.174, 0.525, 0.183, 0.532, butter);
    p.box(u, landing, length - 0.174, 0.508, 0.63, 0.542, ochre);
    for (let j = 1; j < 8; j++)
      p.box(u, landing + 0.41, j * length / 8, 0.115, 2.426, 0.112, yellow);
    for (let j = 1; j < 6; j++)
      p.box(u, landing + 0.357 - (3 * rise * j) / 6, length - 0.11 + (depth - length + 0.11) * j / 6, 0.126, 2.513, 0.122, yellow);
    rail(edge, length - 1.071, 10.977, length - 0.154, 10.131, 0, 0.218, 0.212, ochre);
  }
  const cover = pivot(p, x, 0, -Math.PI / 2);
  rail(cover, 0, 12.49, 4.501, 11.463, 0, 0.56, 6.751, ochre);
  rail(cover, 0, 12.633, 4.638, 11.574, 0, 0.158, 7.102, zinc);
  p.box(x, 10.983, 4.45, 6.89, 0.452, 0.241, butter);
  p.box(x, 11.322, 4.608, 7.113, 0.142, 0.183, putty);
  // No view through the porch. Keep the darker door a simple estimate.
  p.box(x, landing, 0.092, 3.61, 7.493, 0.246, butter);
  p.box(x, landing + 0.047, 0.213, 3.141, 7.183, 0.078, 0x6a392c);
  light(f, p, x, landing + 3.316, 2.46, 3.485, {frame: wood, z: 0.349, cols: 2, rows: 2, kind: 0});
  p.box(x, landing, 0.185, 3.348, 0.146, 0.489, zinc);
  if (!f.fine) return;
  for (const d of [-0.665, 0.665]) {
    p.box(x + d, landing + 0.468, 0.249, 1.105, 2.36, 0.077, wood);
    p.box(x + d, landing + 0.527, 0.317, 0.908, 2.211, 0.032, 0x834633);
  }
  p.column(x + 1.271, landing + 2.789, 0.37, 0.154, 0.158, brass);
  for (let z = 0.371; z < length; z += 0.367)
    p.box(x, landing - 0.01, z, width, 0.017, 0.025, wood);
}

// A white unit sits below each sash by the planting bed.
function cooler(f, p, x, y) {
  p.box(x, y - 0.065, 0.394, 1.641, 0.863, 0.854, linen);
  p.box(x, y + 0.064, 0.838, 1.453, 0.585, 0.076, zinc);
  if (f.fine) {
    for (let i = 0; i < 5; i++)
      p.box(x, y + 0.087 + i * 0.117, 0.899, 1.436, 0.049, 0.063, putty);
  }
}

function yard(f, p) {
  const x = front - 27.711;
  for (const y of [6.353, 15.759]) {
    casing(f, p, x, y, 2.228, 4.398, slate, putty);
    cooler(f, p, x, y);
  }
  p.column(1.201, 1.056, 0.263, 0.254, 20.234, ochre);
  p.box(0.184, 1.695, 0.059, 0.497, 19.71, 0.197, butter);
  const length = front - rear;
  rail(p, -0.872, west(left, front) - 0.302, length + 0.588, west(left, rear) - 0.302, 0.423, 0.595, 0.921, butter);
  rail(p, -0.968, west(left, front) - 0.131, length + 0.645, west(left, rear) - 0.131, 0.772, 0.237, 0.374, putty);
  // A narrow strip with two round pots separates the projecting bay
  // from the corner. Keep the earth clear of the base of the siding.
  const l = 2.296, r = 18.533;
  p.apron([[l, 0], [r, 0], [r, 2.158], [l, 2.158]], 0x876247, false, "bed");
  for (const [u, dia] of [[12.235, 1.277], [15.824, 1.518]]) {
    const base = ground(f, u, 1.275);
    p.column(u, base - 0.19, 1.275, dia * 0.878, 0.882, 0x986042);
    p.column(u, base + 0.656, 1.275, dia, 0.215, 0xb1754d);
    p.column(u, base + 0.861, 1.275, dia * 0.811, 0.031, 0x564237);
  }
}

function bayFrame(f, p, sill, w, h) {
  casing(f, p, f.w / 2, sill, w, h, slate, putty);
  p.box(f.w / 2, 1.821, 0.096, f.w + 0.147, 0.337, 0.269, butter);
  p.box(f.w / 2, 11.331, 0.129, f.w + 0.153, 0.379, 0.312, ochre);
  p.box(f.w / 2, 11.667, 0.198, f.w + 0.212, 0.159, 0.463, putty);
  for (const x of [0.094, f.w - 0.094]) p.box(x, 2.076, 0.113, 0.207, 9.292, 0.242, butter);
}

export function drawAllstonCourt(f, p) {
  if (!f.base && (f.front || (facing(f, 128.05) && f.w > 6) || (facing(f, 218.05) && f.w > 3)))
    p.box(f.w / 2, -1.073, 0.051, f.w, 3.11, 0.139, 0x988676);
  if (f.front) {
    gable(f, p);
    porch(f, p);
  } else if (facing(f, 218.05)) {
    if (f.base > 0) return true;
    if (f.w > 8) {
      // The wing lies under a dense tree. Only its height, roof
      // and outline are measured. Leave its entrance unassigned.
      casing(f, p, 3.261, 4.264, 2.388, 4.314, slate, putty);
      for (const x of [0.231, f.w - 0.246])
        p.box(x, 2.012, 0.066, 0.367, low(wing - x, wingEnd) - 2.332, 0.208, butter);
      rail(p, -0.122, low(wing, wingEnd) - 0.08, f.w, low(right, wingEnd) - 0.08, 0.195, 0.318, 0.489, putty);
    } else if (f.w > 4) bayFrame(f, p, 5.141, 3.434, 5.321);
    else if (f.w < 2.1) casing(f, p, 0.952, 6.012, 1.16, 4.358, slate, putty);
  } else if (facing(f, 275.76) || facing(f, 154.69)) bayFrame(f, p, 5.141, 1.982, 5.321);
  else if (facing(f, 128.05)) {
    if (f.base > 0) casing(f, p, 3.304, 15.714 - f.base, 2.179, 4.379, slate, putty);
    else if (f.w > 18) yard(f, p);
    else if (f.w > 6) bayFrame(f, p, 6.016, 2.873, 4.412);
  } else if (facing(f, 308.05) && f.w > 10) {
    if (f.base) casing(f, p, 6.483, 15.852 - f.base, 2.261, 4.272, slate, putty);
    else if (f.w > 17) {
      p.box(8.96, 10.939, 0.083, 17.801, 0.306, 0.383, putty);
      casing(f, p, 11.345, 9.037, 2.195, 1.539, slate, putty, 1);
      // Short projection below the light, visible between the two
      // crowns. The points here are sparse. Keep the outside blank.
      p.box(12.122, -0.535, 1.271, 6.364, 7.021, 2.579, yellow);
      p.box(12.122, 6.47, 1.312, 6.545, 0.173, 2.751, butter);
      p.box(12.122, 6.621, 1.35, 6.684, 0.145, 2.789, slate);
      const side = pivot(p, 0, 0, -Math.PI / 2);
      for (const [inset, lift, h, color] of [
        [0, 0.119, 0.162, zinc], [0.103, 0.211, 0.135, ink],
        [0.156, 0.289, 0.081, linen], [0.246, 0.336, 0.056, 0xa6bfcb],
      ]) {
        const a = 20.56 + inset, b = 22.665 - inset;
        rail(side, a - wing, low(a, 5.73) + lift, b - wing, low(b, 5.73) + lift, -5.73, h, 2.147 - inset * 2, color);
      }
    } else {
      casing(f, p, 10.555, 15.781, 2.189, 4.312, slate, putty);
      p.box(f.w - 0.247, 2.06, 0.096, 0.491, 19.454, 0.214, butter);
      rail(p, 0.028, east(right, wingEnd) - 0.292, f.w + 0.744, east(right, front) - 0.292, 0.394, 0.581, 0.873, butter);
    }
  }
  return true;
}
