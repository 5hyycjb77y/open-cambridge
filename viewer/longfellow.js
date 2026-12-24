// Brattle Street elevation of the Longfellow House. See the NPS park brochure,
// image description. Wall positions and pediment come from the municipal mesh.
// The trim profiles, colors, spacing and dimensions are approximate.
export function longfellowFront({ width: w, end, nx, ny, box, pane, style, east }) {
  if (ny > -0.9 || nx > -0.23 || nx < -0.4 || end < 27 || end > 29 || w < 18 || w > 21) return null;
  const central = w > 20,
    trim = style.trim,
    shutter = style.accent;
  function windowAt(a, z) {
    const W = 3.65,
      H = 6.65;
    box(a, z, 0.11, W + 0.58, H + 0.58, 0.25, trim);
    for (const dir of [-1, 1]) {
      const u = a + dir * 2.89;
      box(u, z, 0.13, 1.54, H + 0.28, 0.28, shutter);
      for (let i = -12; i <= 12; i++) box(u, z + i * 0.242, 0.285, 1.22, 0.066, 0.076, "#38584a");
      pane(a, z + (dir * H) / 4, 0.26, W, H / 2, "#294450");
      box(a + (dir * W) / 6, z, 0.3, 0.066, H, 0.11, trim);
    }
    for (let i = -1; i <= 1; i++) box(a, z + (i * H) / 4, 0.32, W, i === 0 ? 0.17 : 0.074, 0.105, trim);
    box(a, z - H / 2 - 0.26, 0.34, W + 0.89, 0.25, 0.75, trim);
    box(a, z + H / 2 + 0.26, 0.35, W + 0.85, 0.22, 0.68, trim);
  }
  const height = end - 1.65;
  for (const sign of [-1, 1]) {
    if (!central && Math.sign(east) !== sign) continue;
    const a = sign * (w * 0.5 - 1.11);
    box(a, height / 2, 0.34, 1.58, height, 0.57, trim);
    for (const dz of [0.22, 0.62, height - 1, height - 0.52]) box(a, dz, 0.46, 2.1, 0.27, 0.86, trim);
    for (let j = -2; j <= 2; j++)
      box(a + j * 0.257, height / 2, 0.635, 0.055, height - 2.2, 0.062, "#d7d2bc");
  }
  for (const dz of [height - 1.1, height - 0.53, height - 0.16])
    box(0, dz, 0.41, w + 0.28, 0.29, 0.94, trim);
  for (let i = -9; i <= 9; i++) box((i * w) / 19, height - 0.82, 0.55, 0.38, 0.4, 0.76, trim);
  if (!central) {
    for (const z of [6.1, 18.2]) for (const i of [-1, 1]) windowAt(i * 4.32 - Math.sign(east) * 0.5, z);
    return 4;
  }
  windowAt(0, 18.2);
  box(0, 5.15, 0.18, 6.7, 10.3, 0.52, "#b3af99");
  box(0, 4.77, 0.52, 5, 9.54, 0.41, trim);
  for (const sign of [-1, 1]) {
    box(sign * 3.15, 4.85, 0.76, 0.8, 9.65, 1.12, trim);
    for (const z of [1.95, 5.02, 8]) {
      box(sign * 1.19, z, 0.76, 1.76, 2.38, 0.11, "#cccbbd");
      box(sign * 1.19, z, 0.829, 1.49, 2.12, 0.06, trim);
    }
  }
  box(1.89, 4.32, 0.91, 0.24, 0.48, 0.21, "#806238");
  for (const [k, width] of [7.46, 8.06, 8.32].entries())
    box(0, 9.8 + k * 0.42, 0.7, width, 0.44, 1.45, trim);
  for (let i = 0; i < 4; i++)
    box(0, -1.62 + 0.22 * i, 2.17 - i * 0.45, 7.9, 0.45 * (i + 1), 4.3 - i * 0.91, "#a59a8a");
  return 1;
}
