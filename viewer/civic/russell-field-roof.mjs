// Hipped roofs in the 2010 City model. The lower hip crosses the
// south eave and the field-side dormer starts well above grade.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { seamedPlane } from "./standing-seams.mjs";

const grey = 0x85888a,
  lead = 0x393e43,
  zinc = 0xb5b9b3;
function finish({ dx, dz }) {
  const sunny = dz < -0.6 || dx < -0.5;
  return { spacing: 0.571, courses: true, tone: sunny ? 0x666b69 : 0x606362, seam: sunny ? 0x464b48 : 0x484c49 };
}

export function fieldRoof(f, p) {
  if (f.roof?.length !== 32) return;
  const { X, Y, u, v } = f;
  const tris = f.roof.map((tri) =>
    tri.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]),
  );
  for (const tri of tris) {
    const top = Math.max(...tri.map((t) => t[2]));
    const dormer = top > 30.7 && top < 30.9;
    const palette = dormer ? () => ({ tone: 0x5e6361, spacing: 0.544, seam: 0x414746, courses: true }) : finish;
    seamedPlane(f, p, tri, palette);
    // Ridge caps on the front hips, from the same three measured
    // vertices as the full end planes, including their slope.
    if (tri.length !== 3 || (!dormer && Math.abs(top - 26.19) > 0.18)) continue;
    const end = tri.filter((q) => q[2] < top - 0.3);
    if (end.length !== 2 || Math.abs(end[0][1] - end[1][1]) > 0.04 || Math.abs(end[0][0] - end[1][0]) < 20)
      continue;
    const [a, b, y] = tri.find((q) => q[2] === top);
    for (const [x, z, h] of end) {
      const q = pivot(p, x, z, Math.atan2(z - b, a - x));
      rail(q, 0, h + 0.163, Math.hypot(a - x, b - z), y + 0.163, 0, 0.186, 0.429, 0x494d4e);
    }
  }
  p.box(7.31, 35.784, -22.48, 104.47, 0.435, 0.86, lead);
  p.box(47.314, 26.016, 10.59, 0.628, 0.49, 46.27, lead);
  if (f.dist > 291) return;
  // Return the highest roof crossing each point, including the dormer
  // over the lower roof. Units and collars start on the actual pitch.
  function surface(x, z) {
    let high = 0;
    for (const [[a, b, t], [c, d, s], [e, g, h]] of tris) {
      const area = (c - a) * (g - b) - (d - b) * (e - a);
      if (Math.abs(area) < 0.001) continue;
      const l = ((x - a) * (g - b) - (z - b) * (e - a)) / area,
        r = ((z - b) * (c - a) - (x - a) * (d - b)) / area;
      if (l > -0.001 && r > -0.001 && l + r < 1.001) high = Math.max(high, t + l * (s - t) + r * (h - t));
    }
    return high;
  }
  for (const [x, z, size, lift] of [
    [-38.88, -33.92, 1.262, 2.096],
    [41.12, -34.27, 1.783, 4.674],
    [53.62, -12.71, 2.162, 7.749],
    [39.73, 2.47, 1.582, 4.13],
    [42, 5.88, 0.518, 3.21],
    [39.96, 6.74, 0.531, 3.15],
    [39.91, 13.57, 1.57, 4.28],
    [39.52, 19.18, 1.377, 3.43],
    [43.77, 13.89, 0.43, 2.27],
    [38.96, 21.91, 0.72, 2.16],
  ]) {
    const y = surface(x, z);
    if (!y) continue;
    p.column(x, y - size * 0.61, z, size, lift + size * 0.61, zinc);
    p.column(x, y + lift - 0.31, z, size * 1.19, 0.268, lead);
    p.column(x, y + lift - 0.08, z, size * 1.251, 0.406, grey);
    p.column(x, y + lift + 0.323, z, size * 1.174, 0.115, zinc);
  }
  for (const [x, z] of [
    [12.35, -37.12],
    [16.42, -37.12],
    [12.35, -33.01],
    [16.42, -33.01],
    [58.43, 11.71],
    [58.43, 17.74],
    [58.43, 23.73],
  ]) {
    const y = surface(x, z);
    if (!y) continue;
    p.box(x, y - 1.419, z, 3.51, 2.944, 3.528, grey);
    p.box(x, y + 1.539, z, 3.679, 0.142, 3.662, zinc);
    p.column(x, y + 1.633, z, 3.071, 0.147, lead);
    p.column(x, y + 1.687, z, 0.79, 0.237, grey);
  }
}
