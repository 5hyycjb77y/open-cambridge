// Pavement over two separately sloping garages. The sectioned model
// supplies the grade. Neither the striping nor the parapets alter it.
import { pivot } from "../neighborhood-joinery.mjs";
import { clipRect } from "../shopfronts/clip.mjs";
import roof from "./auburn-roof.json" with { type: "json" };

const white = 0xe6decb,
  gold = 0xd4a94f,
  curb = 0xb4aa99,
  gray = 0x545758,
  light = 0xacaa9e;

export function decks(f, p) {
  if (!f.roof) return;
  const [X, Y, u, v] = roof.wall;
  const dx = X - f.X,
    dy = Y - f.Y;
  const q = pivot(p, dx * f.u + dy * f.v, dx * f.v - dy * f.u, Math.atan2(v * f.u - u * f.v, u * f.u + v * f.v));
  const layers = [[], [], []];
  for (const face of f.roof) {
    const tri = face.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]);
    const [a, b, c] = tri;
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.128) continue;
    // The stall rows stop at the stair enclosure. Omit thin parapets,
    // the sunken lane behind the office and the river-facing additions.
    const k = tri.every(([x, z, h]) => x < -237.8 && z >= -230.57 && z <= -56.73 && h >= 14.84 && h <= 15.62)
      ? 0
      : tri.every(
            ([x, z, h]) =>
              x > -0.08 &&
              z > -129.1 &&
              z < 0.16 &&
              (Math.abs(h - 28.524) < 0.01 || Math.abs(h - 35.658) < 0.01 || Math.abs(h - 39.267) < 0.01),
          )
        ? 1
        : tri.every(([x, z, h]) => x < -261.13 && z >= -41 && Math.abs(h - 7.66) < 0.05)
          ? 2
          : -1;
    if (k < 0) continue;
    const height = (x, z) =>
      a[2] +
      ((x - a[0]) * ((b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1])) +
        (z - a[1]) * ((c[2] - a[2]) * (b[0] - a[0]) - (b[2] - a[2]) * (c[0] - a[0]))) /
        area;
    layers[k].push({
      tri,
      height,
      left: Math.min(a[0], b[0], c[0]),
      right: Math.max(a[0], b[0], c[0]),
      bottom: Math.min(a[1], b[1], c[1]),
      top: Math.max(a[1], b[1], c[1]),
    });
    q.form(
      tri.map(([x, z, h]) => [x, h + 0.052, z]),
      0,
      [0x9d9c94, 0xaaa499, 0x747471][k],
      "plan",
    );
  }
  function paint(layer) {
    return (x, z, w, d, color = white) => {
      for (const { tri, height, left, right, bottom, top } of layers[layer]) {
        if (x >= right || x + w <= left || z >= top || z + d <= bottom) continue;
        const polygon = clipRect(tri, x, x + w, z, z + d);
        if (polygon.length > 2)
          q.form(
            polygon.map(([a, b]) => [a, height(a, b) + 0.108, b]),
            0,
            color,
            "plan",
          );
      }
    };
  }
  const east = paint(0),
    west = paint(1),
    front = paint(2);
  // Parallel white dividers. Keep the unstriped rectangle at the
  // center of the east roof clear, as in the later flight.
  const spaces = (mark, x, z, pitch, n, d = 16.84, far = false) => {
    for (let j = 0; j <= n; j++) mark(x + j * pitch - 0.162, z, 0.324, d);
    mark(x - 0.164, z + (far ? d - 0.323 : 0), pitch * n + 0.326, 0.323);
  };
  spaces(east, -409.85, -227.497, 9.526, 15);
  spaces(east, -432.83, -167.576, 9.775, 7);
  spaces(east, -432.83, -149.262, 9.775, 7, 16.46, true);
  spaces(east, -413.509, -106.719, 9.376, 14);
  spaces(east, -399.312, -78.354, 9.434, 12, 16.858, true);
  for (const x of [-362.945, -284.686]) east(x, -171.853, 0.445, 64.287, gold);
  for (const z of [-172.07, -107.772]) east(-362.91, z, 78.24, 0.496, gold);
  for (const x of [-413.11, -355.591, -299.42, -265.864]) east(x, -132.463, 2.329, 2.36, gray);
  east(-274.843, -83.418, 11.855, 0.431, gold);
  east(-263.41, -83.413, 0.429, 22.861, gold);

  spaces(west, 26.472, -18.766, 8.86, 17, 17.074, true);
  spaces(west, 51.53, -63.382, 8.984, 15);
  spaces(west, 44.01, -84.164, 8.927, 16, 16.883, true);
  spaces(west, 58, -125.988, 8.885, 14);
  for (let i = 0; i <= 3; i++) west(2.514, -62.62 + 8.987 * i, 17.29, 0.326);
  for (let i = 0; i < 4; i++) west(198.119, -54.213 + 12.56 * i, 0.282, 6.911, gold);
  for (const z of [-101.553, -95.793]) west(84.067, z, 23.984, 0.257, gold);
  spaces(front, -386.612, 50.852, 8.981, 13, 17.981, true);
  front(-263.602, 20.204, 0.257, 48.993, gold);
  if (f.dist < 374) {
    // A light barrier around the small enclosure on the East Garage.
    // Its top follows the same two breaks as the pavement.
    const rim = (x, z, a, b, count) => {
      const grade = (t) =>
        t < -164
          ? 14.956 + 0.00886 * (-164 - t)
          : t < -140
            ? 14.956 + 0.00546 * (t + 164)
            : t < -112
              ? 15.087 - 0.00586 * (t + 140)
              : 14.923 + 0.00902 * (t + 112);
      const r = pivot(q, x, z, Math.atan2(z - b, a - x)),
        len = Math.hypot(a - x, b - z);
      for (let j = 0; j < count; j++) {
        const y0 = grade(z + ((b - z) * j) / count),
          y1 = grade(z + ((b - z) * (j + 1)) / count);
        const s = (len * j) / count,
          t = (len * (j + 1)) / count;
        r.box(s, y0 - 0.146, 0, 0.177, 3.824, 0.182, gray);
        for (const h of [0.507, 3.482])
          r.form(
            [
              [s, y0 + h],
              [t, y1 + h],
              [t, y1 + h + 0.131],
              [s, y0 + h + 0.131],
            ],
            0,
            light,
          );
        if (f.dist < 250)
          for (let i = 1; i <= 3; i++) {
            const u = i / 4,
              w = s + (t - s) * u,
              Y = y0 + (y1 - y0) * u;
            r.form(
              [
                [w - 0.044, Y + 0.603],
                [w + 0.044, Y + 0.603],
                [w + 0.044, Y + 3.543],
                [w - 0.044, Y + 3.543],
              ],
              0,
              curb,
            );
          }
      }
    };
    rim(-361.23, -170.68, -286.42, -170.68, 10);
    rim(-286.42, -170.68, -286.42, -109.85, 8);
    rim(-286.42, -109.85, -361.23, -109.85, 10);
    rim(-361.23, -109.85, -361.23, -170.68, 8);
  }
}
