// The long brick garden wall in front of the Longy building, with the ring
// racks and signal cabinet beside it. The wall's line is traced from the City's
// 2026 aerial. Heights are estimates. See walk/concord-avenue.md.
import { batch, paving } from "./place-kit.mjs";

export const wall = [[-3139.4, 150.7], [-3130.5, 137], [-3120.6, 124.4], [-3106, 111.5], [-3089.4, 103.1], [-3079, 104.6], [-3069, 108.5], [-3044, 118.8]];
export const racks = [[-3113.5, 112.2], [-3107, 107.4], [-3100.5, 103.8]];
export const cabinet = [-3095.5, 101.2];

function courses(c, w) {
  c.fillStyle = "#9b8b73";
  c.fillRect(0, 0, w, w);
  for (let j = 0; j < 24; j++)
    for (let i = -1; i < 8; i++) {
      c.fillStyle = ["#c29a68", "#b5875a", "#cfae7d", "#a87850", "#c8a170", "#9a6d4c", "#bd9361"][Math.floor(Math.abs(Math.sin(((i + 8) % 7) * 12.9 + j * 78.2)) * 997) % 7];
      c.fillRect((i + (j % 2) / 2) * 73.1 + 1.5, j * 21.33 + 1.5, 70, 18.3);
    }
}

export function longyWall(group, x, y, terrain) {
  if (Math.hypot(x - wall[4][0], y - wall[4][1]) > 900) return;
  const ground = (a, b) => terrain.elevationAt(a, b) + 0.5,
    b = batch(),
    tall = 3.9;
  const sides = [-0.55, 0.55].map((o) =>
    wall.map((q, i) => {
      const [a, c] = [wall[Math.max(0, i - 1)], wall[Math.min(wall.length - 1, i + 1)]],
        l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      return [q[0] - ((c[1] - a[1]) * o) / l, q[1] + ((c[0] - a[0]) * o) / l];
    }),
  );
  const cap = Math.max(...wall.map((q) => ground(...q))) + tall;
  let run = 0;
  const lengths = wall.map((q, i) => (run += i ? Math.hypot(q[0] - wall[i - 1][0], q[1] - wall[i - 1][1]) : 0));
  for (const s of sides) {
    // One vertical sheet per side: paving() lays the strips, then they stand up.
    const m = paving("Longy garden wall", [s, s], () => 0, 0, 1, courses, 0xba9060),
      p = m.geometry.attributes.position,
      uv = m.geometry.attributes.uv;
    for (let k = 0; k < 2; k++)
      s.forEach((q, i) => {
        const h = k ? cap : ground(...q) - 1.2;
        p.setXYZ(k * s.length + i, q[0], h, -q[1]);
        uv.setXY(k * s.length + i, lengths[i] / 5.6, h / 5.4);
      });
    m.geometry.computeVertexNormals();
    group.add(m);
  }
  for (let i = 1; i < wall.length; i++) {
    const [p, q] = [wall[i - 1], wall[i]],
      l = lengths[i] - lengths[i - 1],
      d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      n = Math.max(1, Math.round(l / 4));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      b.block([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, cap], d, l / n + (k === n - 1 ? 0.5 : -0.05), 1.6, 0.42, 0x5f4b40, 0x6c574a);
    }
  }
  for (const i of [0, wall.length - 1]) b.block([...wall[i], ground(...wall[i]) - 1], [0.8, 0.6], 1.2, 1.2, cap - ground(...wall[i]) + 1, 0xb58a5c);
  for (const [X, Y] of racks) {
    const z = ground(X, Y),
      at = (t) => [X + 0.6 * Math.cos(t), Y + 0.45 * Math.cos(t), z + 1.9 + 0.75 * Math.sin(t)];
    b.tube([X, Y, z - 0.2], [X, Y, z + 3.1], 0.1, 0xaeb3b5, 0.1, 6);
    for (let i = 0; i < 12; i++) b.tube(at((i * Math.PI) / 6), at(((i + 1) * Math.PI) / 6), 0.07, 0xaeb3b5, 0.07, 5);
  }
  const z = ground(...cabinet);
  b.block([...cabinet, z - 0.3], [0.88, -0.47], 3, 2.4, 0.6, 0xa9a89f);
  b.block([...cabinet, z + 0.3], [0.88, -0.47], 2.5, 1.9, 4.5, 0xbfc5c4, 0xcdd2d1);
  group.add(b.mesh("Longy garden wall coping, racks and cabinet"));
}
