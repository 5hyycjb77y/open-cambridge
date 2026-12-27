import { arc, disk, archTrim, stroke } from "../district-stonework.mjs";

// A color study of the north mural, not a facsimile of the artwork.
// Deliberately abstract the figures. The arches, canopy, foliage and
// street colors keep the long wall distinct from the brick gym above.
const black = 0x293d48,
  cream = 0xffe2ae,
  blue = 0x416995,
  jade = 0x468788,
  coral = 0xc35b51,
  green = 0x286650,
  sage = 0x789b7a,
  purple = 0x715074,
  gold = 0xd28a37,
  sky = 0x96bccd;
function paintedWall(f, p) {
  const width = f.w;
  const rect = (x, y, w, h, z, t) =>
    p.form(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      z,
      t,
    );
  rect(0, 0, width, f.h, 0.077, sky);
  const band = [coral, green, blue, purple, cream, jade, coral, cream];
  for (let i = 0; i < 8; i++) {
    const l = (i * width) / 8,
      r = l + width / 8;
    p.form(
      [
        [l, 0],
        [r, 0],
        [r, 6.1 + ((i * 5) % 7)],
        [l, 13.7 - (i % 5)],
      ],
      0.101,
      band[i],
    );
  }
  if (f.dist > 284) return;
  for (const [x, y, d] of [
    [11, 10, 7],
    [22, 8, 4],
    [63, 11, 6],
  ]) {
    const r = d * 0.5;
    stroke(p, x - 0.33, 0.4, x, y, 0.13, 0.78, black);
    for (const t of [-1, 0, 1]) {
      stroke(p, x - 0.18, y * 0.58, x + t * r * 1.23, y + 0.43, 0.16, 0.29, green);
      disk(p, x + t * r, y - Math.abs(t) * 1.97, 0.178 + 0.012 * t, r, t ? green : sage, 12);
    }
  }
  for (let j = 0; j < 6; j++) archTrim(p, 33, 4.38, 0.204, 2.97 + j * 1.16, 3.34 + j * 1.16, 1.19, band[j]);
  for (const s of [-1, 1]) {
    const x = 33 + 7.94 * s;
    p.form(
      [
        [x - 2.5, 8.1],
        [x + 2.5, 8.1],
        [x, 10.38],
      ],
      0.24,
      coral,
    );
    rect(x - 1.95, 3.1, 3.91, 5, 0.25, s === 1 ? gold : cream);
    for (let i = -1; i < 2; i++) rect(x + i * 1.1 - 0.31, 4.62, 0.65, 2.64, 0.28, blue);
  }
  p.form(
    [
      [0, 0],
      [width, 0],
      [width, 3.56],
      [64, 6.2],
      [50, 2.94],
      [31, 5.39],
      [14, 2.13],
      [0, 6.19],
    ],
    0.28,
    jade,
  );
  if (f.fine) {
    for (let j = 0; j < 22; j++) {
      const x = 2.04 + j * 3.34,
        y = 2.01 + ((j * 7) % 4);
      const t = band[(j + 5) % 8];
      p.form(
        [
          [x - 1.03, y - 1.3],
          [x, y + 1.63],
          [x + 1.1, y - 1.4],
        ],
        0.34,
        t,
      );
      disk(p, x, y + 1.95, 0.374, 0.69, band[(j + 2) % 8], 10);
    }
    for (let j = 0; j < 8; j++) stroke(p, 0, 1.36 + j * 0.45, 12.1, 1.17 + j * 0.35, 0.391, 0.22, cream);
  }
}
function stripe(p, a, b, c, d) {
  const w = Math.hypot(c - a, d - b),
    u = ((d - b) * 0.116) / w,
    v = ((a - c) * 0.116) / w;
  p.apron(
    [
      [a + u, b + v],
      [c + u, d + v],
      [c - u, d - v],
      [a - u, b - v],
    ],
    0xe8dcc0,
    true,
  );
}
export function schoolCourt(f, p) {
  paintedWall(f, p);
  p.box(f.w / 2, f.h - 0.21, 0.16, f.w, 0.29, 0.83, 0xa3a299);
  p.box(f.w - 4.56, 0.32, 0.41, 7.98, 10.18, 0.34, black);
  p.box(f.w - 4.56, 10.46, 0.93, 8.4, 0.29, 2.63, 0xbfb6a6);
  p.box(f.w - 4.56, 0.46, 0.63, 0.19, 9.91, 0.13, sky);
  if (f.dist > 282) return;
  const x = 40;
  p.apron(
    [
      [-1.21, 0],
      [x - 25, 0],
      ...arc(x, 20, 25, 25, 24).reverse(),
      [x + 25, 0],
      [84.71, 0],
      [86.12, 75],
      [-1.28, 73.9],
    ],
    0x995e54,
  );
  // Cut the half court out of the red field. The court lines are the
  // second, slightly higher paint batch.
  p.apron([[x - 25, 0], [x + 25, 0], ...arc(x, 20, 25, 25, 24)], 0x73766d);
  const line = (a, b, c, d) => stripe(p, a, b, c, d);
  line(x - 6, 0, x - 6, 18);
  line(x + 6, 0, x + 6, 18);
  line(x - 6, 18, x + 6, 18);
  for (const [y, r] of [
    [18, 6],
    [4, 23.5],
    [41, 5],
  ]) {
    const edges = arc(x, y, r, r, 24, 0, y === 41 ? -Math.PI : Math.PI);
    for (let i = 1; i < edges.length; i++) line(...edges[i - 1], ...edges[i]);
  }
  const back = f.rise?.(x, 2.89) ?? 0;
  p.box(x, back + 9.21, 2.11, 6.31, 3.85, 0.33, black);
  p.box(x, back + 9.31, 2.18, 6.09, 3.64, 0.36, cream);
  for (const side of [-1, 1]) p.box(x + side * 1.06, back + 10.25, 2.41, 0.127, 1.56, 0.06, coral);
  p.box(x, back + 11.75, 2.41, 2.24, 0.13, 0.06, coral);
  for (const a of [x - 2, x + 2]) p.box(a, back + 10.73, 1.16, 0.23, 0.31, 2.31, black);
  p.box(x, back + 10.21, 2.58, 1.81, 0.24, 0.77, coral);
  const ring = arc(0, 0, 0.81, 0.81, 14, 0, 2 * Math.PI);
  for (let i = 0; i < 14; i++) {
    const [u, v] = ring[i],
      [a, b] = ring[i + 1];
    if (f.fine) {
      p.box(x + 0.82 * u, back + 8.93, 3.45 + 0.82 * v, 0.034, 1.37, 0.034, cream, 0.22, Math.atan2(-v, u));
    }
    p.box(x + (u + a) / 2, back + 10.27, 3.45 + (v + b) / 2, 0.39, 0.08, 0.11, coral, 0, Math.atan2(v - b, a - u));
  }
  for (let j = 0; j < 8; j++) {
    const a = 22 + 5.47 * j,
      z = 49.26 + (j % 2) * 2.45;
    p.column(a, (f.rise?.(a, z) ?? 0) + 0.18, z, 1.62, 1.83, 0xa8503e);
  }
}
