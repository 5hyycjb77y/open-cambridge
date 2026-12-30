// The equipment cluster sits inside the tall screen south of building 511.
// The measurements here follow the 2021 returns and 2026 spring aerial.
// The smaller units, panel joints and vents are illustrative.
import { pivot } from "../../neighborhood-joinery.mjs";
export const beehiveFence = [-67584, -24891, -67549, -25047, -67795, -25101, -67833, -24946, -67827, -24944];

const iron = 0x484c4c,
  rim = 0x85837d,
  casing = 0xbab7ac,
  duct = 0xc5c6c5;
function screen(f, p) {
  const edge = [];
  for (let j = 0; j < 8; j += 2) {
    const a = beehiveFence[j] / 10 - f.X,
      b = beehiveFence[j + 1] / 10 - f.Y;
    edge.push([a * f.u + b * f.v, a * f.v - b * f.u]);
  }
  for (let i = 1; i < edge.length; i++) {
    const [x, z] = edge[i - 1],
      [u, v] = edge[i];
    const span = Math.hypot(u - x, v - z),
      n = Math.ceil(span / 6.61);
    const q = pivot(p, x, z, Math.atan2(z - v, u - x));
    q.box(span / 2, -1.649, 0, span, 9.652, 0.151, 0x686863);
    q.box(span / 2, 7.994, 0, span + 0.216, 0.172, 0.297, iron);
    q.box(span / 2, 0.627, 0, span, 0.123, 0.205, iron);
    for (let j = 0; j <= n; j++) {
      if (j === 0 && i > 1) continue;
      const a = (j * span) / n;
      q.box(a, -0.83, 0, 0.253, 9.064, 0.236, iron);
      q.box(a, 8.162, 0, 0.321, 0.133, 0.317, rim);
    }
    if (f.fine) {
      const boards = Math.round(span / 0.481);
      for (let j = 1; j < boards; j++) q.box((j * span) / boards, 0.704, 0, 0.051, 7.311, 0.212, 0x555854);
    }
  }
}
function plant(f, p) {
  p.apron(
    [
      [96.6, 0.12],
      [121.97, 0.12],
      [122.005, 15.935],
      [96.937, 15.935],
    ],
    0xb3b1ac,
  );
  screen(f, p);
  // The long box and the raised return duct show up in all three
  // flights since 2018. Keep their service clearance at the wall.
  p.box(106.378, -0.66, 6.234, 13.085, 1.849, 8.562, rim);
  p.box(106.378, 1.104, 6.234, 12.849, 5.866, 8.211, casing);
  p.box(106.378, 6.912, 6.234, 13.137, 0.227, 8.476, 0xc4c0b6);
  p.box(108.039, 1.173, 10.921, 5.921, 5.539, 2.483, 0xa3a49e);
  p.box(108.038, 6.654, 10.921, 6.082, 0.264, 2.704, casing);
  p.box(119.342, 0.528, 5.211, 3.374, 7.933, 10.901, duct);
  p.box(119.342, 8.311, 5.211, 3.748, 0.279, 10.967, 0xd0d0cf);
  p.box(119.342, 2.853, 11.143, 3.431, 3.521, 4.755, duct);
  p.box(114.218, 2.849, 12.819, 9.772, 3.181, 2.643, duct);
  for (const z of [2.241, 5.888, 9.582]) p.box(119.342, 8.571, z, 3.682, 0.122, 0.103, rim);
  for (const x of [111.554, 114.864, 117.814]) p.box(x, 2.738, 12.819, 0.113, 3.382, 2.888, rim);
  if (f.fine) {
    for (let j = 1; j < 6; j++) p.box(99.792 + 2.197 * j, 6.997, 6.234, 0.081, 0.206, 8.483, 0xa1a29f);
    for (let j = 0; j < 13; j++) p.box(103.263, 7.155, 3.476 + 0.45 * j, 4.595, 0.073, 0.237, 0x797c7a);
  }
}

export function yard(f, p) {
  plant(f, p);
  // The hard court was partly covered by a tent in the 2021 flight.
  // Retain the mapped perimeter. Do not restore the older line paint.
  p.apron(
    [
      [-4.81, 15.925],
      [37.51, 16.114],
      [37.187, 75.67],
      [-5.087, 75.416],
    ],
    0xc5c4bd,
    false,
    "asphalt",
  );
  // Narrow the mapped concrete around the island on the east walk.
  p.apron(
    [
      [104.986, -88.614],
      [135.73, -88.477],
      [135.869, -61.483],
      [131.528, -66.698],
      [124.937, -70.307],
      [111.175, -73.843],
      [107.145, -76.634],
      [104.682, -81.683],
    ],
    0xb2a077,
    true,
    "bed",
  );
  p.apron(
    [
      [104.753, -100.16],
      [135.563, -100.395],
      [135.73, -88.477],
      [104.986, -88.614],
    ],
    0xd5ba94,
    true,
    "asphalt",
  );
}
