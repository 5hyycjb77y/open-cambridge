// Cloth points are local feet. The attachment sits on the side of the pole.
const cream = 0xe3ded1,
  blue = 0x283755,
  red = 0x9d3734;

export function flag(f, p, x, y, z) {
  const face = p.object ?? p.form;
  // s measured out along the cloth, t down from the upper hem.
  const cloth = (s, t) => {
    const fold = Math.sin(s * 15 + t * 2.5) * s;
    return [
      x + 0.156 + s * (3.373 - 0.793 * t) + 0.075 * fold,
      y - 2.958 * t - 4.046 * s ** 1.535 + 0.186 * fold,
      z - 0.175 * s + 0.436 * fold,
    ];
  };
  const n = f.fine ? 15 : 5;
  for (let j = 0; j < n; j++) {
    const s = j / n,
      u = (j + 1) / n;
    const canton = j < n * 0.4;
    const band = (t, b, color) => face([cloth(s, t), cloth(u, t), cloth(u, b), cloth(s, b)], 0, color);
    if (canton) band(0, 7 / 13, blue);
    for (let i = canton ? 7 : 0; i < 13; i++) band(i / 13, (i + 1) / 13, i % 2 ? cream : red);
  }
  if (!f.fine) return;
  // Nine staggered rows. Both sides of the little field are visible.
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < (j % 2 ? 5 : 6); i++) {
      const s = ((i + (j % 2 ? 1 : 0.5)) * 0.4) / 6;
      const [a, h, d] = cloth(s, ((j + 1) * 0.7) / 13);
      for (const side of [-1, 1])
        face(
          [
            [a, h + 0.039],
            [a + 0.034, h],
            [a, h - 0.039],
            [a - 0.034, h],
          ],
          d + side * 0.041,
          cream,
        );
    }
  }
}
