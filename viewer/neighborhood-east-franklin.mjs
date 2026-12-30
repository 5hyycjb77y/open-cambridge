// The blue gable between the apartment block and the round building.
// On this parcel the assessor's usual photograph is of the neighbor.
// See walk/NEIGHBORHOOD-EAST.md for the two Commission views of this end.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ink, brass } from "./neighborhood-east-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, flight } from "./shopfronts/joinery.mjs";

const white = 0xf1f0e9, cloud = 0xd4d9da, slate = 0x50575d, stone = 0x888375, teak = 0x81614b;

export const franklin = {
  4878: site("594-2", "340 Franklin Street", "wood", 0x99acbd, 2, 37.58, "residential", {
    sourceParcels: "[[10980,100]]", sourceDate: "2010-04-14", sourcePeak: 34.829, sourceHeight: 33.7,
    frontWidth: 28.04, minW: 4, minH: 6, groundSection: "piers", requiresTerrain: true,
    roof: 0xc0a083, displayShape: gable, streetView: [1243, -4394, 1191, -4418, 14.5],
    exteriorNote: "A Historical Commission inventory and a May 2019 street photo guide the gable, porch and pale siding. City steps, the 2021 scan and aerial views guide the exterior stairs, roof lights and rear wing. Sash divisions follow the older record. Doors, hidden openings, railings and colors are estimates.",
  }),
};

// Refit only the local illustration. The long slope at the left and the
// return around the back cover an open porch, not enclosed rooms. Both
// are drawn below along with the posts, leaving a continuous wall behind.
// Coordinates in feet along and behind the original street gable.
function gable(shape, { base }) {
  if (base !== 9.590487480163574 || signature(shape) !== 2555445689) return shape;
  const v = shape.vertices;
  const angle = Math.atan2(v[13] - v[10], v[12] - v[9]);
  const u = Math.cos(angle), w = Math.sin(angle);
  const vertices = [], index = [];
  function point(x, y, z) {
    const i = vertices.length / 3;
    vertices.push(v[9] + u * x - w * y, v[10] + w * x + u * y, base + z);
    return i;
  }
  function quad(i, j, k, l) {
    index.push(i, j, k, i, k, l);
  }
  const floor = v[11] - base, pitch = x => 26.16 - 0.0478 * x;
  const l = 0.08, r = 28.12, front = -1.04, rear = 39.28;
  const start = 35.55, end = 74.46, left = 8.19, right = 34.39;
  // The wider flat wing begins under the side eave. Split the shared
  // edge there so that the small exposed strip above its roof closes.
  const a = point(l, front, floor), b = point(r, front, floor);
  const c = point(r, start, floor), d = point(right, start, floor);
  const e = point(right, end, floor), f = point(left, end, floor);
  const g = point(left, rear, floor), h = point(l, rear, floor);
  const A = point(l, front, 25.81), B = point(r, front, 25.54);
  const C = point(r, start, pitch(r)), D = point(right, start, pitch(right));
  const E = point(right, end, pitch(right)), F = point(left, end, pitch(left));
  const G = point(left, rear, pitch(left)), H = point(l, rear, 25.81);
  const I = point(r, rear, pitch(r)), J = point(r, rear, 25.54);
  const tip = point(13.87, front, 34.41), ridge = point(13.87, rear, 34.41);
  quad(a,b,B,A);
  index.push(A,B,tip);
  quad(b,c,C,B);
  quad(B,C,I,J);
  quad(c,d,D,C);
  quad(d,e,E,D);
  quad(e,f,F,E);
  quad(f,g,G,F);
  quad(g,h,H,G);
  index.push(I,G,ridge, G,H,ridge, J,I,ridge);
  quad(h,a,A,H);
  quad(A,tip,ridge,H);
  quad(tip,B,J,ridge);
  quad(C,D,E,I);
  quad(I,E,F,G);
  index.push(a,g,b, a,h,g, g,c,b, g,e,c, c,e,d, g,f,e);
  return { ...shape, vertices: new Float32Array(vertices), index: new Uint32Array(index) };
}

function casing(f, p, x, y, w, h, head = 0.28) {
  for (const sign of [-1, 1])
    p.box(x + sign * (w / 2 + 0.135), y - 0.12, 0.1, 0.281, h + 0.26, 0.261, white);
  p.box(x, y + h, 0.12, w + 0.61, head, 0.297, white);
  p.box(x, y - 0.231, 0.137, w + 0.72, 0.231, 0.347, cloud);
  if (f.fine) p.box(x, y - 0.106, 0.238, w + 0.78, 0.123, 0.34, white);
}

function sash(f, p, x, y, h = 4.94, w = 2.61, divided = false) {
  casing(f, p, x, y, w, h);
  light(f, p, x, y, w, h, {
    frame: white, rows: divided ? 4 : 2, cols: divided ? 3 : 1, bar: divided ? 0.057 : 0.116, kind: 0,
  });
  if (f.fine && divided) p.box(x, y + h / 2 - 0.057, 0.265, w, 0.127, 0.155, white);
}

function entry(f, p, x, sill, wide = false) {
  p.box(x, sill, 0.204, 3.45, 0.12, 0.462, stone);
  const y = sill + 0.12;
  p.box(x, y, 0.095, 3.14, 7.25, 0.235, 0x354b60);
  for (const k of [-1, 1]) {
    const a = x + k * (wide ? 2.05 : 1.72);
    // The inventory describes boxed-in sidelights at the side entrance.
    p.box(a, y, 0.106, wide ? 1.013 : 0.35, 7.43, 0.336, white);
    if (wide && f.fine) {
      p.box(a, y + 0.26, 0.272, 0.62, 6.91, 0.068, cloud);
      p.box(a, y + 0.36, 0.297, 0.48, 6.71, 0.079, white);
    }
  }
  light(f, p, x, y + 3.19, 2.38, 3.54, { frame: slate, rows: 3, cols: 3, kind: 0, z: 0.328, bar: 0.09 });
  p.box(x, y + 7.22, 0.15, wide ? 5.21 : 3.79, 0.44, 0.463, white);
  p.box(x, y + 7.66, 0.24, wide ? 5.55 : 4.04, 0.162, 0.651, white);
  if (!f.fine) return;
  for (const dx of [-0.636, 0.636]) {
    p.box(x + dx, y + 0.542, 0.22, 1.112, 2.24, 0.045, ink);
    p.box(x + dx, y + 0.631, 0.259, 0.97, 2.062, 0.073, 0x425973);
  }
  p.box(x + 1.193, y + 2.63, 0.295, 0.181, 0.548, 0.184, brass);
}

function boards(f, p) {
  p.box(f.w / 2, -0.29, 0.02, f.w, 3.57, 0.1, stone);
  p.box(f.w / 2, 3.13, 0.076, f.w, 0.266, 0.204, white);
  for (const x of [0.128, f.w - 0.128]) p.box(x, 3.12, 0.089, 0.41, f.h - 3.4, 0.219, white);
}

function fascia(p, x, y, width, depth) {
  p.box(x, y - 0.61, depth / 2 - 0.021, width, 0.59, depth + 0.114, white);
  p.box(x, y - 0.23, depth - 0.083, width + 0.113, 0.275, 0.37, cloud);
}

// Narrow returned trim across the street gable. Use the taller openings
// downstairs, where the two rows in the photograph have different heads.
function front(f, p) {
  boards(f, p);
  for (const [x, upper] of [[7.67, 8.03], [19.62, 19.84]]) {
    sash(f, p, x, 4.63, 6.27, 2.49, true);
    sash(f, p, upper, 16.73, 4.89, 2.57, true);
    light(f, p, x, 1.16, 2.38, 1.47, { cols: 3, frame: slate, kind: 0, z: 0.183 });
  }
  sash(f, p, 13.94, 26.61, 4.13, 2.32);
  p.box(f.w / 2, 22.64, 0.12, f.w, 0.43, 0.318, white);
  for (const [x, y] of [[-0.866, 25.03], [f.w + 0.916, 24.76]]) {
    const left = x < 0;
    rail(p, x, y, 13.79, 34.16, 0.262, 0.627, 0.681, white);
    rail(p, x, y + 0.301, 13.79, 34.48, 0.345, 0.13, 0.888, cloud);
    p.box(left ? 2.67 : f.w - 2.67, 3.22, 0.157, 0.225, 19.67, 0.18, white);
    fascia(p, left ? 0.13 : f.w - 0.13, y - 0.075, 1.91, 0.66);
  }
  roofLights(p);
  backRoof(f, p);
}

// Two long roof lights on the northwest slope and a single small one across
// the ridge. Their high edges sit uphill of the low ones on both slopes.
function roofLights(p) {
  for (const [x, back, half, sign] of [[18.91, 9.91, 2.16, 1], [18.91, 32.77, 2.16, 1], [10.31, 21.6, 0.891, -1]]) {
    const slope = sign > 0 ? -8.87 / 14.25 : 8.6 / 13.79;
    const h = 34.41 + slope * (x - 13.79);
    const angle = Math.atan(slope);
    p.box(x, h - 0.072, -back, (half * 2 + 0.11) / Math.cos(angle), 0.38, 2.06, slate, angle);
    const l = x - half, r = x + half, z = h + 0.386;
    p.form([[l,z - slope * half,-back - 0.87], [r,z + slope * half,-back - 0.87],
      [r,z + slope * half,-back + 0.87], [l,z - slope * half,-back + 0.87]], 0, 0x384754, "plan");
    if (half > 2) p.box(x, z - 0.022, -back, 0.104, 0.13, 1.94, slate, angle);
  }
  for (const [x, d, r] of [[15.74, 24.4, 0.72], [14.9, 20.02, 0.29], [22.86, 19.36, 0.317]]) {
    const y = 34.41 - 0.622 * (x - 13.79);
    p.column(x, y - 0.39, -d, r, 1.15, slate);
    p.column(x, y + 0.75, -d, r + 0.182, 0.101, cloud);
  }
}

// The fall of the dark membrane is independent of the tan gable.
// Distances are from the front corner, 0.08 ft along and 1.04 ft
// forward of the fitted roof origin. Keep the short return at the stair.
function backRoof(f, p) {
  const angle = Math.atan(-0.0478);
  for (const [x, d, w, length] of [[21.21, 57.91, 26.2, 35.18], [31.175, 38.455, 6.27, 3.73]]) {
    const h = 26.16 - 0.0478 * (x + 0.08);
    p.box(x, h - 0.075, -d, w / Math.cos(angle), 0.182, length, 0x63676b, angle);
  }
  p.box(21.21, 24.79, -55.93, 3.71, 3.55, 4.91, cloud);
  p.box(21.21, 28.33, -55.93, 3.96, 0.139, 5.12, white);
  p.column(21.21, 28.45, -56.91, 1.64, 0.115, slate);
  for (const x of [19.35, 23.07])
    for (let h = 25.71; h < 27.88; h += 0.38)
      p.box(x, h, -55.93, 0.086, 0.17, 4.167, slate);
  // High returns follow three edges of the pale rectangle at the
  // back of the gable. The return pattern suggests an open railing.
  p.box(16.68, 24.93, -44.68, 14.72, 0.9, 8.58, 0xbabbb9);
  p.box(16.68, 25.82, -44.68, 15.03, 0.14, 8.76, white);
  guard(f, p, 9.28, 24.08, 25.96, -48.94, 3.02);
  for (const x of [9.28, 24.08]) guard(f, pivot(p, x, 0, -Math.PI / 2), -48.94, -40.42, 25.96, 0, 3.02);
}

function guard(f, p, x0, x1, y, d, h = 3.11) {
  const n = f.fine ? Math.ceil((x1 - x0) / 0.421) : 3;
  for (const [z, height] of [[0.19, 0.144], [h - 0.17, 0.17]])
    p.box((x1 + x0) / 2, y + z, d, x1 - x0, height, 0.229, white);
  for (let i = 0; i <= n; i++) {
    const end = !i || i === n;
    p.box(x0 + (x1 - x0) * i / n, y, d, end ? 0.235 : 0.081, h, end ? 0.248 : 0.098, white);
  }
}

function post(f, p, x, d, top, y = 3.61) {
  p.box(x, y, d, 0.416, top - y, 0.436, white);
  if (f.fine) {
    p.box(x, y, d, 0.572, 1.11, 0.569, cloud);
    p.box(x, y + 1.11, d, 0.615, 0.149, 0.617, white);
    p.box(x, top - 0.55, d, 0.582, 0.47, 0.571, cloud);
    p.box(x, top - 0.117, d, 0.733, 0.125, 0.708, white);
  }
}

// On this side x grows towards Franklin Street. The hipped corner
// meets the return over the short wall behind the street gable.
function porch(f, p) {
  const start = -5.22, end = 38.49, y = 3.61;
  const cap = [[end,16.18,0], [end,14.23,5.36], [start,14.23,5.36], [0,16.18,0]];
  const turn = [[start,14.23,5.36], [start,14.23,-8.11], [0,16.18,-8.11], [0,16.18,0]];
  for (const rim of [cap, turn]) {
    p.form(rim, 0, 0x86735c, "plan");
    p.form(rim.map(([x, h, d]) => [x, h - 0.25, d]), 0, cloud, "plan");
  }
  const length = end - start, mid = (start + end) / 2;
  p.box(mid, 12.95, 4.51, length, 1.047, 0.79, cloud);
  for (const [h, size] of [[12.88, 0.22], [13.92, 0.296]]) {
    p.box(mid, h, 4.61, length + 0.1, size, 1.558, white);
    p.box(start + 0.114, h, -1.822, 0.482, size, 13.478, white);
  }
  p.box(start + 0.122, 12.95, -1.823, 0.419, 0.96, 12.579, cloud);
  const side = pivot(p, end, 0, -Math.PI / 2);
  rail(side, 0, 15.95, 5.39, 14.02, 0, 0.478, 0.372, white);
  p.form([[end,13.04,0], [end,15.92,0], [end,14.03,5.13], [end,13.04,5.13]], 0, cloud, "side");
  p.box(mid, -0.17, 2.211, length, y - 0.17, 4.44, stone);
  p.box(mid, y - 0.34, 2.24, length, 0.34, 4.64, white);
  p.box(start / 2, 0.08, -4.08, -start, y - 0.42, 8.24, stone);
  p.box(start / 2 - 0.048, y - 0.34, -4.03, 5.22, 0.34, 8.18, white);
  const bays = [-4.85, 5.83, 16.45, 27.11, 38.08];
  for (const [i, x] of bays.entries()) {
    post(f, p, x, 4.14, 12.96);
    if (!i) continue;
    guard(f, p, bays[i - 1], x, y, 4.14);
    const center = (bays[i - 1] + x) / 2;
    p.box(center, 1.09, 4.45, 2.34, 1.7, 0.121, slate);
    if (f.fine) for (let j = 0; j < 5; j++)
      p.box(center, 1.24 + j * 0.298, 4.52, 2.177, 0.062, 0.068, stone);
  }
  for (const a of [-7.62, -1.8]) post(f, p, -4.85, a, 12.96);
  guard(f, pivot(p, -4.85, 0, -Math.PI / 2), -7.62, 4.14, y, 0);
  const rise = (x, d) => f.rise?.(end + d, 4.43 - x) ?? 0;
  flight({ rise }, pivot(p, end, 4.43, Math.PI / 2), 2.31, 4.06, y, 4.09, 5, stone, 0, [0.37, 4.2]);
  p.apron([[42.5,0.04], [42.5,4.17], [47.08,4.16], [47.08,0.035]]);
}

// The detached-looking cap on the other end of this wall belongs to a
// smaller mapped porch. The left stair and 2021 heights locate it.
function kitchen(f, p) {
  const x = 13.09, y = 3.76;
  entry(f, p, x, y);
  p.box(x, 0.5, 2.66, 9.06, y - 0.83, 5.38, stone);
  p.box(x, y - 0.33, 2.75, 9.27, 0.33, 5.67, white);
  const side = pivot(p, x, 0, -Math.PI / 2);
  rail(side, 0, 15.78, 6.03, 13.47, 0, 0.42, 10.22, 0xad9476);
  p.box(x, 12.77, 5.55, 10.25, 0.61, 1.05, white);
  for (const sign of [-1, 1]) {
    const a = x + sign * 4.32;
    post(f, p, a, 5.18, 12.84, y);
    guard(f, pivot(p, a, 0, -Math.PI / 2), 0.1, 5.18, y, 0);
    rail(side, 0, 15.49, 5.95, 13.2, 4.95 * sign, 0.5, 0.389, white);
    guard(f, p, a < x ? a : x + 2.22, a < x ? x - 2.22 : a, y, 5.18);
  }
  flight(f, p, x, 4.4, y, 7.74, 4, stone, 5.58, [x - 2.09, x + 2.09]);
  p.apron([[x - 2.25, 7.65], [x + 2.25, 7.65], [x + 2.25, 10.97], [x - 2.25, 10.97]]);
}

// Local rise between the mapped landings, including the two separate
// starts beside the gable. Keep the stringers open underneath.
function run(f, p, a, b, z, w, foot, top, count, both = false) {
  const length = (b - a) / count, rise = (top - foot) / count;
  for (let i = 0; i < count; i++) {
    const x = a + length * (i + 0.5), h = foot + rise * (i + 1);
    p.box(x, h - 0.119, z, length + 0.094, 0.119, w, teak);
  }
  for (const d of [z - w / 2 + 0.072, z + w / 2 - 0.072]) {
    rail(p, a, foot - 0.135, b, top - 0.13, d, 0.46, 0.149, slate);
    if (d < z && !both) continue;
    rail(p, a, foot + 3.52, b, top + 3.52, d, 0.157, 0.23, white);
    const points = f.fine ? count * 2 : 3;
    for (let i = 0; i <= points; i++) {
      const x = a + (b - a) * i / points;
      const s = i === 0 || i === points ? 0.165 : 0.061;
      p.box(x, foot - 0.071 + (top - foot) * i / points, d, s, 3.581, s, white);
    }
  }
}

function deck(f, p, a, b, left, right, y) {
  p.box((a + b) / 2, y - 0.39, (left + right) / 2, b - a, 0.39, right - left, teak);
  p.box((a + b) / 2, y - 0.467, right - 0.048, b - a, 0.47, 0.183, cloud);
  for (const x of [a + 0.158, b - 0.158]) {
    const z = right - 0.198, h = (f.rise?.(x, z) ?? 0) - 0.11;
    p.box(x, h, z, 0.292, y - h - 0.39, 0.313, slate);
  }
}

// The scanner resolves treads on the wide outer flight, a lower door
// landing tucked behind it, and the near-horizontal gallery above both.
function stairs(f, p) {
  const grade = (x, z) => (f.rise?.(x, z) ?? 0) + 0.351;
  entry(f, p, 14.42, 3.68);
  run(f, p, 7.77, 12.32, 1.34, 2.62, grade(7.77, 1.34), 3.68, 6);
  deck(f, p, 12.32, 16.19, 0, 2.69, 3.68);
  guard(f, p, 12.32, 16.19, 3.68, 2.56, 3.52);
  run(f, p, 16.19, 18.52, 1.34, 2.62, 3.68, 5.52, 3);
  run(f, p, 10.69, 18.52, 4.25, 3.047, grade(10.69, 4.25), 5.52, 9);
  deck(f, p, 18.52, 20.99, 0, 5.78, 5.52);
  guard(f, p, 18.52, 20.99, 5.52, 5.702, 3.52);
  guard(f, pivot(p, 20.98, 0, -Math.PI / 2), 0.16, 2.73, 5.52, 0, 3.52);
  run(f, p, 20.99, 34.16, 4.25, 3.042, 5.52, 14.61, 15, true);
  deck(f, p, 22.91, 34.16, 0, 2.692, 14.61);
  guard(f, p, 22.91, 34.16, 14.61, 2.55, 3.57);
  guard(f, pivot(p, 22.91, 0, -Math.PI / 2), 0.13, 2.56, 14.61, 0, 3.57);
  entry(f, p, 27.73, 14.61);
  deck(f, p, 34.16, 36.59, 0, 8.47, 14.61);
  guard(f, p, 34.16, 36.59, 14.61, 8.36, 3.54);
  guard(f, pivot(p, 34.16, 0, -Math.PI / 2), 5.72, 8.37, 14.61, 0, 3.54);
  // The two upper landings are carried by the same line of posts.
  for (const x of [27.17, 34.32]) {
    const h = grade(x, 2.42) - 0.51;
    p.box(x, h, 2.42, 0.219, 14.23 - h, 0.227, slate);
  }
}

function wing(f, p) {
  deck(f, p, 0, 11.93, 0, 2.2, 14.61);
  guard(f, p, 0, 11.93, 14.61, 2.09, 3.51);
  guard(f, pivot(p, 11.88, 0, -Math.PI / 2), 0.17, 2.11, 14.61, 0, 3.51);
  entry(f, p, 7.21, 14.61);
  deck(f, p, 16.64, 22.47, 0, 2.438, 3.79);
  run(f, p, 11.93, 16.64, 1.18, 2.29, (f.rise?.(11.93, 1.18) ?? 0) + 0.35, 3.79, 5);
  guard(f, p, 16.64, 22.47, 3.79, 2.31);
  guard(f, pivot(p, 22.38, 0, -Math.PI / 2), 0.18, 2.31, 3.79, 0);
  entry(f, p, 19.37, 3.79);
  const side = pivot(p, 19.46, 0, -Math.PI / 2);
  rail(side, 0, 13.16, 3.11, 12.38, 0, 0.34, 6.53, slate);
  for (const z of [-2.67, 2.67]) rail(side, 0, 10.87, 2.31, 12.35, z, 0.187, 0.19, white);
  p.box(19.46, 12.03, 2.975, 6.59, 0.37, 0.26, cloud);
}

export function drawFranklin(f, p) {
  if (f.front) {
    front(f, p);
    return true;
  }
  boards(f, p);
  if (facing(f, 128) && f.w > 39) {
    fascia(p, f.w / 2, 25.54, f.w + 1.54, 0.86);
    for (const x of [9.36, 21.63, 33.13]) sash(f, p, x, 16.81, 5.11);
    for (const x of [12.11, 16.67, 24.84]) sash(f, p, x, 5.28, 5.67, 2.63, true);
    entry(f, p, 33.02, 3.61, true);
    porch(f, p);
  } else if (facing(f, 308) && f.w < 38) {
    fascia(p, f.w / 2, 25.19, f.w + 0.97, 0.828);
    for (const x of [6.14, 14.43, 20.08, 32.41]) sash(f, p, x, 16.79);
    sash(f, p, 5.14, 5.31, 5.82);
    sash(f, p, 27.61, 5.44);
    stairs(f, p);
  } else if (facing(f, 128)) {
    fascia(p, f.w / 2, f.h, f.w, 0.325);
    for (const x of [4.23, 12.79, 21.71, 29.42]) sash(f, p, x, 16.81, 4.97);
    sash(f, p, 4.23, 6.02);
    sash(f, p, 21.71, 5.89);
    kitchen(f, p);
  } else if (facing(f, 308)) {
    fascia(p, f.w / 2, f.h, f.w, 0.329);
    wing(f, p);
    for (const x of [3.45, 14.08, 26.97, 34.59]) sash(f, p, x, 5.78);
    for (const x of [14.16, 20.59, 26.97, 34.59]) sash(f, p, x, 16.63);
  } else if (facing(f, 218) && f.w > 20) {
    rail(p, 0, 24.35, f.w, 25.59, 0.112, 0.56, 0.327, white);
    for (const x of [5.28, 13.07, 20.98]) {
      sash(f, p, x, 5.96);
      sash(f, p, x, 16.59);
    }
  } else if (facing(f, 38)) {
    sash(f, p, 3.16, 6.04);
    sash(f, p, 3.16, 16.67);
  }
  return true;
}
