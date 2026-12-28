// The flat 2010 object ends at the high school parapet. The 2021 laser
// sections distinguish three heights within it. Use the central deck on
// the display copy, then restore the perimeter and the east plant room.
const deck = 61.06;
export function highRoof(shape, { base }) {
  const { vertices: v, index } = shape;
  if (v.length !== 24 || index.length !== 36) return shape;
  const vertices = v.slice();
  let seen = 0;
  for (let i = 0; i < v.length; i += 3) {
    if (Math.abs(v[i + 2] - base - 64.535) > 0.01) continue;
    const east = v[i] - 3158.0947,
      north = v[i + 1] + 3710.1506;
    const x = -0.9078 * east + 0.4194 * north,
      z = 0.4194 * east + 0.9078 * north;
    if (Math.min(Math.abs(x), Math.abs(x - 112.14)) > 0.03 || Math.min(Math.abs(z), Math.abs(z + 65.53)) > 0.03)
      return shape;
    seen |= 1 << ((x > 56 ? 1 : 0) + (z < -32 ? 2 : 0));
    vertices[i + 2] = base + deck;
  }
  return seen === 15 ? { ...shape, vertices } : shape;
}
const trim = 0x9aa1a1,
  pale = 0xc4c4b9,
  wall = 0x949493,
  black = 0x413f3c;
export function roofEquipment(f, p) {
  const { w } = f;
  p.box(w / 2, deck - 0.14, -0.66, w, 64.18 - deck + 0.14, 1.37, 0x934b41);
  p.box(w / 2, 64.18, -0.47, w + 0.21, 0.35, 2.03, trim);
  if (!f.front) return;
  p.box(20.68, deck - 0.18, -32.72, 24.42, 72.69 - deck + 0.18, 13.56, wall);
  p.box(20.68, 72.69, -32.72, 24.78, 0.21, 13.89, pale);
  p.box(23.44, deck - 0.14, -44.34, 8.89, 69.37 - deck + 0.14, 9.76, trim);
  for (const [a, b] of [
    [35.72, -40.13],
    [35.72, -26.58],
  ]) {
    p.box(a, deck - 0.08, b, 4.17, 71.23 - deck + 0.08, 8.53, pale);
    p.box(32.79, 67.52, b, 2.79, 3.27, 4.34, wall);
  }
  if (f.dist > (f.mobile ? 242 : 445)) return;
  for (let j = 1; j <= 11; j++) p.box(8.38 + 2.05 * j, 72.86, -32.72, 0.083, 0.09, 13.7, trim);
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const x = 23.44 + s * 2.09,
        z = -44.34 + i * 2.79;
      p.box(x, 69.36, z, 2.83, 0.15, 2.4, black);
      for (const e of [-1, 0, 1]) p.box(x + e * 0.78, 69.49, z, 0.09, 0.1, 2.41, pale);
    }
    for (let j = 0; j < 9; j++) p.box(20.67, 62.6 + j * 0.84, -32.72 + s * 6.81, 24.42, 0.1, 0.16, trim);
  }
  for (const x of [32.88, 48.42, 63.92, 79.07])
    for (const z of [-2.28, -62.81]) p.box(x, deck - 0.08, z, 2.39, 1.09, 2.33, trim);
  for (const [x, z, a, b] of [
    [65.47, -54.5, 6, 5.14],
    [93.7, -39, 3.01, 4.09],
    [80, -10, 1.31, 10.2],
  ]) {
    p.box(x, deck - 0.08, z, a, 2.51, b, wall);
    p.box(x, deck + 2.38, z, a + 0.24, 0.16, b + 0.21, pale);
  }
}
