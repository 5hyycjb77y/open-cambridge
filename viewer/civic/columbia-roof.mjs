// The survey read the shallow aisle and steep nave as one roof.
// Derivation, coverage and out-of-sample check in docs/audit/columbia_roof.py.
import section from "./columbia-section.json" with { type: "json" };

export const peak = Math.max(...section.vertices.map((p) => p[3]));

export function columbiaShell(shape, { base }) {
  const { vertices: old, index: faces } = shape;
  if (old.length !== 177 || faces.length !== 324) return shape;
  const [X, Y, u, v] = section.wall,
    d = u * u + v * v;
  for (const [i, x, z, h] of [
    [18, 10.6, 0, 24.92],
    [24, 24.75, -9.61, 38.82],
    [37, 41.62, -77.07, 33.39],
    [42, 24.75, -87.48, 38.82],
  ]) {
    const a = old[i * 3] - X,
      b = old[i * 3 + 1] - Y;
    if (
      Math.abs(a * u + b * v - x) > 0.02 ||
      Math.abs(a * v - b * u - z) > 0.02 ||
      Math.abs(old[i * 3 + 2] - base - h) > 0.02
    )
      return shape;
  }
  const vertices = Array.from(old),
    index = [];
  for (const [i, x, z, h] of section.vertices) {
    const a = 3 * i;
    if (x !== null || z !== null) {
      const A = x ?? (old[a] - X) * u + (old[a + 1] - Y) * v;
      const B = z ?? (old[a] - X) * v - (old[a + 1] - Y) * u;
      vertices[a] = X + (A * u + B * v) / d;
      vertices[a + 1] = Y + (A * v - B * u) / d;
    }
    vertices[a + 2] = base + h;
  }
  for (let j = 0; j < faces.length; j += 3) {
    if (!section.remove.includes(j / 3)) index.push(faces[j], faces[j + 1], faces[j + 2]);
  }
  for (const t of section.add) index.push(...t);
  return { ...shape, vertices, index };
}
