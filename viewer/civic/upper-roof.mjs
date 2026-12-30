// The 2026 aerial shows a white strip turning the corner behind the
// ribbed hall. Its edge cuts across some of the school's 2010 triangles.
// Work in the frame of the brick wing. Do not lighten the dark court,
// two upper arcs, lab roofs or equipment already represented in the mesh.
import { clipRect } from "../shopfronts/clip.mjs";
import { pivot } from "../neighborhood-joinery.mjs";

const white = 0xdddcd1,
  zinc = 0x989e99,
  iron = 0x585d5d;
function patch(p, tri, y, left, right, b, m) {
  // Shear to put the break along the lower edge of a rectangle.
  const shape = clipRect(
    tri.map(([x, z]) => [x, z - m * x]),
    left,
    right,
    b,
    Infinity,
  );
  if (shape.length < 3) return;
  p.form(
    shape.map(([x, t]) => [x, y + 0.096, t + m * x]),
    0,
    white,
    "plan",
  );
}

export function schoolRoof(f, p) {
  if (!f.roof?.length) return;
  for (const face of f.roof) {
    const y = face[0][2];
    if (!face.every(([, , h]) => Math.abs(h - y) < 0.02)) continue;
    const tri = face.map(([x, y]) => [(x - f.X) * f.u + (y - f.Y) * f.v, (x - f.X) * f.v - (y - f.Y) * f.u]);
    if (Math.abs(y - 24.38) < 0.05) {
      patch(p, tri, y, -Infinity, -118, -141.42, -0.225);
      patch(p, tri, y, -118, -57, -41.43, 0.303);
      patch(p, tri, y, -57, Infinity, -Infinity, 0);
    } else if (Math.abs(y - 22.6) < 0.08) {
      patch(p, tri, y, -Infinity, Infinity, -141.42, -0.225);
    }
  }
  // Four square upstands along the higher dark roof, including the
  // offset western light. Heights guided by the first returns here.
  for (const [x, z, y] of [
    [-191, -43, 35.18],
    [-180, -54, 35.24],
    [-163, -57, 35.46],
    [-152, -60, 35.72],
  ]) {
    p.box(x, 33.5, z, 5.64, y - 33.66, 5.64, zinc, 0, 0.211);
    p.box(x, y - 0.16, z, 5.39, 0.18, 5.39, 0xe1e0ce, 0, 0.211);
  }
  const unit = pivot(p, -35, -69, -0.359);
  unit.box(0, 24.43, 0, 7.12, 4.26, 6.21, zinc);
  unit.box(0, 28.62, 0, 7.33, 0.23, 6.44, 0xc9cabc);
  unit.column(-1.08, 28.81, 0, 3.08, 0.094, iron);
  if (f.dist > 288) return;
  const path = pivot(p, -136, -79, -Math.atan(1 / 3));
  for (const s of [-0.58, 0.58]) path.box(64, 24.91, s, 128, 0.196, 0.251, iron);
  for (let i = 0; i < 14; i++) path.box(1.1 + i * 9.64, 24.45, 0, 0.51, 0.48, 2.05, zinc);
}
