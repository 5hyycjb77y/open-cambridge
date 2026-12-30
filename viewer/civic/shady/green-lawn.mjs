// The pole and bell on the Green. The flag hangs toward the east in
// the school view. Its folds, the bell profile and fittings are estimates.
import { flag } from "../flag.mjs";

// The side view shows the iron yoke above the last gatepost.
// Fit each strip around a vertical axis, leaving the mouth open.
function bell(f, p) {
  const x = 75.13,
    z = 4.615,
    iron = 0x343936,
    paint = 0xbfb6a6;
  const face = p.object ?? p.form;
  const rings = [
    [5.214, 0.478],
    [5.253, 0.511],
    [5.309, 0.473],
    [5.351, 0.423],
    [5.476, 0.363],
    [5.777, 0.284],
    [6.086, 0.252],
    [6.164, 0.227],
    [6.222, 0.128],
    [6.243, 0.057],
  ];
  const n = f.fine ? 18 : 8;
  const rim = (i, [y, r]) => [x + r * Math.cos((i * 2 * Math.PI) / n), y, z + r * Math.sin((i * 2 * Math.PI) / n)];
  for (let i = 0; i < n; i++) {
    const angle = ((i + 0.5) * 2 * Math.PI) / n;
    const finish = Math.sin(angle) > 0.48 ? 0x657671 : Math.sin(angle) < -0.48 ? 0x515e5b : 0x596964;
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1],
        b = rings[j];
      face(
        [rim(i, a), rim(i + 1, a), rim(i + 1, b), rim(i, b)],
        0,
        j === 2 ? 0x8c896d : finish,
        Math.abs(Math.sin(angle)) > 0.707 ? "wall" : "side",
      );
    }
  }
  p.column(x, 5.012, z, 0.117, 0.711, iron);
  p.column(x, 4.983, z, 0.191, 0.173, iron);
  p.box(x, 6.203, z, 0.18, 0.27, 0.19, iron);
  p.box(x, 6.381, z, 0.227, 0.109, 1.329, iron);
  for (const side of [-1, 1]) {
    const d = z + side * 0.603;
    p.box(x, 4.834, d, 0.168, 1.607, 0.121, iron);
    p.box(x, 4.826, d, 0.393, 0.107, 0.294, iron);
    p.box(x, 6.316, d, 0.293, 0.173, 0.193, iron);
  }
  p.box(x, 4.703, z, 0.689, 0.142, 1.591, paint);
  p.box(x, 4.502, z, 0.464, 0.217, 1.249, 0xa7a191);
  p.box(x, -1.483, z, 0.469, 6.213, 0.391, paint);
  p.box(x, -1.138, 2.31, 0.207, 5.256, 4.632, 0xaba89e);
  p.box(x, 3.997, 2.31, 0.316, 0.179, 4.651, paint);
  if (f.fine) {
    for (let j = 0; j < 12; j++) p.box(x, 0.171 + j * 0.334, 2.285, 0.261, 0.052, 4.474, 0x888077);
    for (const h of [0.596, 2.264]) p.box(x - 0.155, h, z - 0.408, 0.132, 0.112, 0.791, iron);
  }
}

export function lawn(f, p) {
  bell(f, p);
  const x = 32.361,
    z = 43.912;
  const y = (f.rise?.(x, z) ?? 0) + 0.348;
  p.column(x, y - 0.669, z, 1.43, 0.844, 0xb1a792);
  p.column(x, y + 0.156, z, 0.739, 0.182, 0x969286);
  p.column(x, y + 0.289, z, 0.316, 23.483, 0xcac9c1);
  p.column(x, y + 23.761, z, 0.489, 0.483, 0xb6a273);
  flag(f, p, x, y + 23.404, z);
}
