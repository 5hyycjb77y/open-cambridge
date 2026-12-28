// The loading court on Washington Street. These are the two City lines
// for the 14 ft screens. The existing inset in the footprint stays open.
import { pivot } from "../neighborhood-joinery.mjs";
import { disk } from "../district-stonework.mjs";

export const courtWalls = new Map([
  [5729, [41326, -47516, 41372, -47355, 41622, -47426, 41576, -47587]],
  [5753, [41269, -47324, 41223, -47488]],
]);

const red = 0x96574b,
  cap = 0x905a4a,
  gray = 0xa2978a;
function painting(f, p, w, top) {
  // An original abstract field in the mural's warm and cool colors.
  // Leave the two openings at the far ends of the Washington St wall.
  const l = -w / 2,
    r = w / 2;
  p.box(0, 0, 0.409, w, top, 0.098, 0x238d9a);
  for (const [i, c] of [0x87c9b9, 0xf9d682, 0xe8844e, 0xc85c4b].entries()) {
    const path = [
      [l, 0],
      [r, 0],
    ];
    for (let j = 12; j >= 0; j--) {
      const t = j / 12;
      path.push([l + t * w, 10.11 - i * 2.347 + 1.632 * Math.sin((t - 0.714) * 6.93 + 0.441 * i)]);
    }
    p.form(path, 0.5 + i * 0.039, c);
  }
  for (const x of [-0.396 * w, 0.396 * w]) {
    p.box(x, 0.29, 0.7, 3.52, 7.592, 0.267, 0x484040);
    p.box(x, 0.33, 0.87, 3.178, 7.29, 0.135, x < 0 ? 0x877d6a : 0x34302d);
    p.box(x, 3.96, 0.982, 0.544, 0.403, 0.14, 0xdfd1b2);
    if (f.dist < 140) {
      p.box(x, 0.47, 1, 3.25, 0.371, 0.059, gray);
      if (x < 0) for (let i = 0; i < 20; i++) p.box(x, 1.43 + 0.286 * i, 0.984, 3.126, 0.112, 0.081, 0x4f4540);
      else p.box(x - 1.014, 3.08, 0.979, 0.356, 0.165, 0.24, 0xbaa486);
    }
  }
  // Use the artists' title in ordinary sign type. No copied artwork.
  if (f.dist < 287)
    for (const [name, y, w] of [
      ["WE ARE", 7.75, 17.34],
      ["THE", 4.208, 10.695],
      ["LIGHT", 0.786, 16.677],
    ]) {
      p.sign(0.132, y - 0.162, 0.685, w, 5.331, name, null, 0x854039);
      p.sign(0, y, 0.768, w, 5.331, name, null, 0xff9a83);
    }
  for (const [x, y, size] of [
    [-9.21, 11.41, 0.622],
    [-6.57, 7.56, 0.45],
    [5.998, 6.33, 0.789],
    [7.09, 8.76, 0.532],
    [10.44, 11.19, 0.352],
  ]) {
    disk(p, x, y, 0.707, size, 0xf4d791, 12);
  }
}
export function court(f, p) {
  const top = 14.07;
  for (const [id, a] of courtWalls) {
    // Project each exact endpoint into the long Washington wall frame.
    const point = (i) => {
      const x = a[i] / 10 - f.X,
        y = a[i + 1] / 10 - f.Y;
      return [x * f.u + y * f.v, x * f.v - y * f.u];
    };
    for (let j = 2; j < a.length; j += 2) {
      const [x, z] = point(j - 2),
        [u, v] = point(j);
      const w = Math.hypot(x - u, z - v);
      const q = pivot(p, (x + u) / 2, (z + v) / 2, Math.atan2(v - z, x - u));
      q.box(0, -0.21, 0, w + 0.62, top + 0.154, 0.731, red);
      q.box(0, top - 0.174, 0, w + 0.826, 0.219, 0.937, cap);
      if (id === 5729 && j === 4) painting(f, q, w, top - 0.08);
    }
  }
  p.apron(
    [
      [80.76, 0.01],
      [80.86, -22.26],
      [142.31, -22.16],
      [142.23, 0.032],
    ],
    0x807c73,
  );
  // The paving on the south side of the opening is above sidewalk grade.
  p.box(103.137, -0.31, -19.726, 44.405, 6.225, 6.113, gray);
  p.box(119.943, -0.31, -8.534, 10.042, 6.185, 16.08, gray);
  p.box(119.979, 5.764, -8.514, 10.174, 0.225, 16.161, 0xbeb5a5);
  if (f.dist < 240) {
    for (const x of [116.99, 122.64]) p.box(x, 3.528, -0.287, 0.711, 2.04, 0.531, 0x44413b);
    for (const x of [116.05, 123.229]) p.column(x, 0.937, 0.841, 0.366, 2.982, 0xe4b14a);
  }
}
