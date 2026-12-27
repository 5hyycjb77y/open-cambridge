// Use all four real roof faces of each pyramidal skylight. Each apex
// below is relative to the exterior plane facing Haskell Street.
const peaks = [
  [9.93, -88.39, 17.29],
  [33.34, -88.65, 17.29],
  [80, -73.3, 20.2],
  [13.6, -117.91, 17.29],
  [29.14, -118.13, 17.29],
  [45.4, -118.03, 17.29],
  [61.3, -117.9, 16.7],
  [84.8, -117.9, 32.4],
  [101.4, -117.6, 32.4],
];
export function pyramids(f, p) {
  const groups = peaks.map(() => []);
  for (const t of f.roof ?? []) {
    const [tip, a, b] = t
      .map(([x, y, h]) => [(x - f.X) * f.u + (y - f.Y) * f.v, h, (x - f.X) * f.v - (y - f.Y) * f.u])
      .sort((a, b) => b[1] - a[1]);
    if (tip[1] - a[1] < 1.78 || tip[1] - b[1] > 3.74 || Math.abs(a[1] - b[1]) > 0.092) continue;
    const key = peaks.findIndex(([x, z, y]) => Math.hypot(x - tip[0], y - tip[1], z - tip[2]) < 0.115);
    if (key >= 0) groups[key].push([tip, a, b]);
  }
  for (const faces of groups) {
    if (faces.length !== 4) continue;
    const points = faces.flatMap(([, a, b]) => [a.join(","), b.join(",")]);
    if (new Set(points).size !== 4 || points.some((x) => points.filter((y) => y === x).length !== 2)) continue;
    for (const face of faces) {
      const glass = face.map(([x, h, d]) => [x, h + 0.087, d]);
      p.form(glass, 0, 0x839597, "plan");
      const center = glass[0].map((_, i) => (glass[0][i] + glass[1][i] + glass[2][i]) / 3);
      const inset = glass.map((pt) => pt.map((n, i) => n + (center[i] - n) * 0.083 + (i === 1 ? 0.048 : 0)));
      p.form(inset, 0, 0x25525d, "plan");
      if (f.dist < 259) {
        const [u, a, b] = inset,
          mid = (t) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? 0.053 : 0));
        p.form([u.map((v, i) => v + (i === 1 ? 0.057 : 0)), mid(0.486), mid(0.514)], 0, 0x809494, "plan");
      }
    }
  }
}
