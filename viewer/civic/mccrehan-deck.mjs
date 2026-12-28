// Pool edge, summer equipment and the paving on the other side of
// the partition fence. Measured outline and estimated details are
// separate, so the coping never becomes a second source of positions.
import { pivot } from "../neighborhood-joinery.mjs";
import { arc, rail } from "../district-stonework.mjs";
import { basinLevel, basinRing } from "./mccrehan-water.mjs";

const silver = 0xced3cd,
  steel = 0x929d9a,
  ivory = 0xe7e1cf;
const tau = 2 * Math.PI;
function apron(p) {
  // The service lane and perimeter path already have surface geometry.
  p.apron(
    [
      [-8.3, -41.4],
      [-1, -41.4],
      [-0.9, -45.4],
      [74.6, -45.4],
      [74.6, -6.3],
      [82.67, -6.3],
      [82.7, -168],
      [81.8, -176.1],
      [79.7, -178.45],
      [66.3, -182.44],
      [51.78, -185.8],
      [36.4, -187.3],
      [22.86, -187.89],
      [8.7, -187.23],
      [-6.6, -185.6],
      [-25.1, -180.55],
      [-29.67, -177.64],
      [-31, -172.04],
      [-31, -110.5],
      [-32.42, -98.06],
      [-31.18, -84.6],
      [-29.34, -76.13],
      [-25.69, -69.63],
      [-22.96, -62.2],
    ],
    0xd6c6ae,
  );
  p.apron(
    [
      [-98, -55.1],
      [-100.6, -64.2],
      [-100.1, -72.5],
      [-97.8, -81.1],
      [-92.51, -87.5],
      [-84, -95.95],
      [-64.1, -114.6],
      [-7.8, -41.56],
      [-0.3, -43.05],
      [-0.23, -3.91],
      [-12.64, -8.85],
      [-16.4, -23],
      [-18.72, -30.6],
      [-23, -36.45],
      [-30.61, -39.49],
      [-40.63, -39.77],
      [-73, -38.63],
      [-84.39, -40.35],
      [-90.82, -44.88],
    ],
    ivory,
  );
  // Outer asphalt reaches the north fence and the post line on
  // both sides of the shade. Leave the strip of lawn at the bend.
  p.apron(
    [
      [-64.1, -118.94],
      [-63.93, -195.6],
      [-54.29, -201.52],
      [-37.76, -207.95],
      [-22.17, -212.62],
      [-10.24, -215.22],
      [3.107, -217.45],
      [18.05, -218.6],
      [30.94, -218.7],
      [42.71, -217.73],
      [58.24, -215.84],
      [68.23, -213.73],
      [78.27, -210.78],
      [92.66, -205.53],
      [96.82, -202.4],
      [96.82, -170.23],
      [82.7, -168],
      [81.8, -176.1],
      [79.7, -178.45],
      [66.3, -182.44],
      [51.78, -185.8],
      [36.4, -187.3],
      [22.86, -187.89],
      [8.7, -187.23],
      [-6.6, -185.6],
      [-25.1, -180.55],
      [-29.67, -177.64],
      [-31, -172.04],
      [-31, -110.5],
      [-32.42, -98.06],
      [-31.18, -84.6],
      [-29.34, -76.13],
      [-25.69, -69.63],
      [-22.96, -62.2],
      [-44.8, -91.19],
      [-50.24, -87.94],
      [-63.87, -106.73],
    ],
    0xa39e94,
  );
  // Former wading pool. This tapered outline is the dark surface of
  // the later spray deck, traced from the aerial.
  p.apron(
    [
      [-93.45, -58],
      [-95.37, -67.96],
      [-94, -76.71],
      [-90.27, -83.26],
      [-84, -90],
      [-77.46, -94.53],
      [-71.26, -96.49],
      [-64.1, -96.18],
      [-57.71, -93.07],
      [-52.11, -87.21],
      [-30, -58.51],
      [-28.7, -54.5],
      [-29.65, -51.15],
      [-33.1, -47.96],
      [-39.08, -46.16],
      [-67.68, -43.45],
      [-79.55, -44.33],
      [-86.31, -47.58],
      [-90.44, -52],
    ],
    0x8e9291,
    true,
  );
}

export function coping(f, p) {
  const ring = basinRing(f),
    n = ring.length;
  const normals = ring.map(([x, z], i) => {
    const [a, b] = ring[(i + 1) % n],
      d = Math.hypot(a - x, b - z);
    return [(b - z) / d, (x - a) / d];
  });
  const offset = (width) =>
    ring.map(([x, z], i) => {
      const [u, v] = normals[(i + n - 1) % n],
        [a, b] = normals[i];
      const span = width / Math.max(0.7, 1 + u * a + v * b);
      return [x + span * (u + a), z + span * (v + b)];
    });
  const outer = offset(1.19),
    slope = offset(3.674);
  const face = p.object ?? p.form,
    top = basinLevel + 0.15;
  const foot = ([x, z]) => [x, (f.rise?.(x, z) ?? 0) + 0.334, z];
  const at = ([x, z], height) => [x, height, z];
  function edge(a, b, g, h, tint) {
    const base = ([x, z]) => g ?? (f.rise?.(x, z) ?? 0) + 0.231;
    face(
      [at(a, base(a)), at(b, base(b)), at(b, h), at(a, h)],
      0,
      tint,
      Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? "wall" : "side",
    );
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    face(
      [at(ring[i], top), at(ring[j], top), at(outer[j], top), at(outer[i], top)],
      0,
      i % 4 === 1 ? 0xdad6c9 : ivory,
      "plan",
    );
    edge(ring[i], ring[j], basinLevel - 0.053, top, 0x5598b3);
    // Turn down across the first two feet of deck instead of exposing
    // a curb above the low side of Walk's coarse grade lattice.
    edge(outer[i], outer[j], null, top, 0xc7bda9);
    face(
      [at(outer[i], top - 0.039), at(outer[j], top - 0.039), foot(slope[j]), foot(slope[i])],
      0,
      0xd2c3ab,
      "plan",
    );
  }
}

function shade(f, p) {
  // The yellow shade is on the spray deck, against the diagonal fence.
  const x = -56.03,
    z = -105.92,
    h = (f.rise?.(x, z) ?? 0) + 8.8;
  const q = pivot(p, x, z, -0.944);
  const L = 15.03,
    D = 9.32,
    peak = h + 3.163;
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const a = s * (L - 0.72),
        b = k * (D - 0.72),
        [i, j] = q.point(a, b);
      const low = (f.rise?.(i, j) ?? 0) + 0.3;
      q.column(a, low, b, 0.393, h - low + 0.386, 0x324040);
      q.column(a, low, b, 0.452, 2.61, 0x272936);
      q.column(a, low + 2.61, b, 0.46, 0.293, 0xedbf38);
    }
    q.box(0, h - 0.16, s * (D - 0.68), 2 * L, 0.27, 0.216, 0x303e3d);
    q.box(s * (L - 0.68), h - 0.16, 0, 0.216, 0.27, 2 * D, 0x303e3d);
    q.form(
      [
        [-L, h, s * D],
        [L, h, s * D],
        [5.79, peak, 0],
        [-5.79, peak, 0],
      ],
      0,
      s > 0 ? 0xf3bc28 : 0xf4c134,
      "plan",
    );
    q.form(
      [
        [s * L, h, -D],
        [s * L, h, D],
        [s * 5.79, peak, 0],
      ],
      0,
      0xe9b01a,
      "plan",
    );
    q.box(0, h - 0.21, s * D, 2 * L, 0.241, 0.095, 0xe8ad0f);
    q.box(s * L, h - 0.21, 0, 0.095, 0.241, 2 * D, 0xe8ad0f);
  }
}

function watch(f, p, x, z, angle, cover) {
  const low = (f.rise?.(x, z) ?? 0) + 0.36;
  const q = pivot(p, x, z, angle);
  const deck = 4.72;
  q.box(0, deck - 0.19, 0, 3.25, 0.19, 3.9, steel);
  for (let i = 0; i < 6; i++)
    q.box(0, low + 0.135 + ((deck - low) * i) / 6, 3.17 - (1.32 * i) / 6, 2.11, 0.138, 0.479, silver);
  for (const s of [-1, 1]) {
    const r = pivot(q, 1.109 * s, 0, -Math.PI / 2);
    rail(r, 3.17, low, 1.8, deck, 0, 0.161, 0.161, silver);
    rail(r, -1.918, low, -1.33, deck, 0, 0.161, 0.161, silver);
    r.column(1.793, deck, 0, 0.133, 1.92, silver);
    r.column(-1.33, deck, 0, 0.133, 1.92, silver);
    r.box(0.23, deck + 1.87, 0, 3.23, 0.126, 0.126, silver);
    q.column(s * 1.02, deck, 1.06, 0.117, 4.45, silver);
    q.box(s * 1.2, deck + 4.44, 0, 0.115, 0.115, 3.6, silver);
    q.box(0, deck + 4.44, s * 1.8, 2.4, 0.115, 0.115, silver);
  }
  q.column(0, deck, 0, 0.31, 1.36, steel);
  q.box(0, deck + 1.36, 0, 1.71, 0.19, 1.58, ivory);
  q.box(0, deck + 1.5, 0.73, 1.69, 1.45, 0.195, ivory);
  if (!cover) return;
  // Alternating fabric panels on a summer sunshade.
  const peak = deck + 5.59;
  q.column(0, deck + 2, 1.095, 0.115, 3.6, ivory);
  for (let i = 0; i < 12; i++) {
    const point = (k) => [Math.sin((k * tau) / 12) * 2.763, peak - 1.078, 0.356 + Math.cos((k * tau) / 12) * 2.763];
    q.form([point(i), point(i + 1), [0, peak, 0.356]], 0, i % 2 ? 0xb34338 : ivory, "plan");
  }
}

function ladder(p, x, z, angle, width) {
  const q = pivot(p, x, z, angle);
  for (const s of [-1, 1]) {
    const r = pivot(q, width * 0.5 * s, 0, -Math.PI / 2);
    r.column(-0.785, 0.357, 0, 0.137, 2.4, silver);
    r.column(1.423, 0.161, 0, 0.137, 2.596, silver);
    const a = arc(0.319, 2.739, 1.104, 0.882, 8);
    for (let i = 1; i < a.length; i++) rail(r, ...a[i - 1], ...a[i], 0, 0.144, 0.144, silver);
    r.column(1.423, 0.595, 0, 0.331, 0.08, steel);
  }
}

function chairLift(p) {
  const q = pivot(p, 19.15, -110.69, 0.118);
  q.column(0, 0, 0, 0.88, 0.52, steel);
  q.column(0, 0.51, 0, 0.528, 3.651, ivory);
  for (const y of [2.47, 2.91]) rail(q, 0, y, -1.455, y + 0.85, 0, 0.232, 0.236, ivory);
  q.column(-1.455, 1.483, 0, 0.266, 2.484, ivory);
  q.box(-1.53, 1.512, -0.86, 1.615, 0.216, 1.723, 0xf1bf1d);
  q.box(-1.53, 1.681, -0.055, 1.615, 1.549, 0.215, 0xeab636);
  q.box(-1.53, 0.807, -2.16, 1.424, 0.143, 0.837, 0xeab636);
  for (const s of [-1, 1]) {
    q.box(-1.53 + s * 0.728, 2.342, -0.716, 0.106, 0.164, 1.397, ivory);
    q.column(-1.53 + s * 0.557, 0.812, -1.833, 0.115, 0.827, silver);
  }
}

export function deck(f, p) {
  apron(p);
  coping(f, p);
  if (f.dist > 361) return;
  shade(f, p);
  watch(f, p, -25.57, -121.19, -Math.PI / 2, true);
  watch(f, p, 12.87, -181.91, Math.PI - 0.1, false);
  watch(f, p, 29.23, -116.45, -Math.PI / 2, false);
  watch(f, p, 78.27, -133.41, Math.PI / 2, true);
  chairLift(p);
  for (const args of [
    [-21.38, -73.96, -0.723, 3.46],
    [13.96, -73.82, 0.671, 3.46],
    [-24.01, -159.24, -Math.PI / 2, 2.07],
    [76.15, -155.52, Math.PI / 2, 2.07],
    [50.08, -179, Math.PI + 0.15, 2.07],
    [50.12, -92.52, -0.063, 2.07],
  ])
    ladder(p, ...args);
}
