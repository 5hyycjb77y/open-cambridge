// Projecting upper floor and the diagonal return over the courtyard.
// The actual artwork is linked from the card. These colored tile shapes
// mark its location and scale, without tracing the community mosaic.
import { glazing } from "./glazing.mjs";
import { arcade } from "../shopfronts/arcade.mjs";

export const red = 0xb8322a,
  stone = 0xb8ad99,
  light = 0xd1cabc,
  warm = 0xad7557,
  ink = 0x414442;
const soffit = 15.89;

export function redWindow(f, p, x, y, w, h, z = 0.341) {
  glazing(f, p, x, y, w, h, { tint: red, z, bar: 0.258, kind: 1 });
  const edge = Math.min(2.331, w * 0.191);
  for (const s of [-1, 1]) {
    p.box(x + s * (w / 2 - edge), y, z + 0.148, 0.241, h, 0.268, red);
    p.box(x + s * (w / 2 - edge / 2), y + h * 0.518, z + 0.168, edge, 0.284, 0.241, red);
  }
  for (const t of [y + 1.258, y + h - 1.493]) p.box(x, t, z + 0.14, w, 0.286, 0.303, red);
  p.box(x, y - 0.481, z + 0.017, w + 0.733, 0.311, 0.954, light);
}

const hues = [0x42638a, 0xe2a94e, 0x6aa29b, 0xbd5950, 0x844367, 0x8aafc3, 0x477585, 0xe1cd99];
function frieze(f, p, label) {
  const { w } = f;
  const y = 16.797;
  p.box(w / 2, soffit - 0.04, 0.11, w + 0.16, 2.018, 0.679, stone);
  p.box(w / 2, y - 0.667, 0.491, w + 0.027, 1.333, 0.137, 0xaaafb5);
  for (const h of [y - 0.743, y + 0.663]) p.box(w / 2, h, 0.58, w + 0.079, 0.087, 0.223, 0x65898d);
  const n = label ? 12 : 42,
    pitch = w / n;
  if (f.dist < (f.mobile ? 168 : 266))
    for (let i = 0; i < n; i++) {
      if (label && i >= 3 && i < 9) continue;
      const x = (i + 0.5) * pitch,
        h = pitch * 0.469;
      const colors = [hues[(i * 3) % 8], hues[(i + 3) % 8], hues[(i * 5 + 2) % 8], hues[(i + 4) % 8]];
      const corners = [
        [x - h, y - 0.618],
        [x + h, y - 0.618],
        [x + h, y + 0.618],
        [x - h, y + 0.618],
      ];
      const mid = [x + (i % 2 ? 0.089 : -0.089), y + ((i % 3) - 0.83) * 0.18];
      for (let k = 0; k < 4; k++) p.form([mid, corners[k], corners[(k + 1) % 4]], 0.598, colors[k]);
    }
  if (label) {
    p.box(w / 2, y - 0.662, 0.554, 4.508, 1.319, 0.121, 0xcfdfd4);
    p.sign(w / 2, y - 0.541, 0.678, 4.306, 1.049, "MOSES", null, 0x903b22);
  }
}
function inner(f, p, left, right, d) {
  const y = 5.982,
    h = 9.118;
  redWindow(f, p, (left + right) / 2, y + 0.68, right - left - 0.551, h - 0.34, d);
  p.box((left + right) / 2, 5.45, d - 0.183, right - left + 0.045, 0.993, 0.434, warm);
}
export function longBay(f, p) {
  const { w } = f;
  f.tone = 0x928f83;
  f.kind = "stone";
  f.recess = arcade(f, soffit, [[-Infinity, Infinity, 4.83]]);
  const n = 2,
    pitch = w / n;
  for (let i = 0; i < n; i++) {
    const a = i * pitch,
      b = a + pitch;
    inner(f, p, a, b, -4.522);
    redWindow(f, p, (a + b) / 2, 18.524, pitch - 0.492, 8.914);
  }
  p.box(0, 5.36, -2.367, 0.629, 10.832, 5.43, stone);
  p.box(w / 2, soffit - 0.324, -2.21, w + 0.223, 0.41, 5.573, stone);
  p.box(w / 2, 27.823, 0.611, w + 0.45, 0.718, 1.56, light);
  p.box(w / 2, 28.613, 0.818, w + 0.286, 0.494, 1.89, ink);
  frieze(f, p, false);
}
export function door(f, p) {
  const { w } = f;
  f.tone = 0x99938a;
  f.kind = "stone";
  const d = -4.61;
  f.recess = arcade(f, soffit, [[-Infinity, Infinity, 4.97]]);
  // The neighbouring glass is set back on a different axis. Return the
  // inner wall past the corner to meet it behind the supporting pier.
  inner(f, p, -3.689, 0.343, d);
  p.box(-1.41, 5.54, d - 0.199, 4.88, 10.271, 0.316, stone);
  p.box(-2.002, 5.52, -4.949, 0.797, 10.61, 2.942, stone);
  p.box(w / 2, 5.51, d - 0.194, w + 0.27, 10.38, 0.23, red);
  const x = w / 2 - 0.964;
  glazing(f, p, x, 6.037, 5.717, 8.938, { z: d + 0.283, cols: 2, tint: red, bar: 0.246, kind: 3, transom: 1.67 });
  for (const s of [-1, 1]) {
    const a = x + s * 1.409;
    p.box(a, 5.772, d + 0.423, 2.814, 1.043, 0.196, red);
    p.box(a, 8.56, d + 0.378, 2.806, 0.417, 0.297, red);
    p.box(x + s * 0.332, 8.626, d + 0.609, 0.124, 1.37, 0.198, light);
  }
  redWindow(f, p, w - 1.142, 6.479, 1.783, 8.667, d + 0.262);
  p.box(w, 5.38, -2.394, 0.596, 10.732, 5.134, stone);
  p.box(w / 2 - 1.09, soffit - 0.354, -2.336, w + 2.434, 0.482, 5.66, light);
  p.box(x, soffit - 0.539, -3.217, 5.73, 0.189, 0.342, ink);
  p.box(x, soffit - 0.57, -3.21, 4.81, 0.078, 0.29, 0xf3dfb2);
  redWindow(f, p, w / 2, 18.514, w - 0.692, 8.781);
  p.box(w / 2, 27.824, 0.605, w + 0.43, 0.751, 1.61, light);
  p.box(w / 2, 28.553, 0.796, w + 0.35, 0.462, 1.93, ink);
  frieze(f, p, true);
  p.box(x, 5.696, d + 0.43, 5.926, 0.086, 0.687, light);
}
