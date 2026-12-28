import { screenedGlass } from "../screened-glass.mjs";

// Edge-to-edge panes on the City's actual turns, including the
// semicircular notch in the long Broadway elevation.
const foil = 0xc2c9c7,
  zinc = 0x818c8c,
  bead = 0x383f42;
export function pavilion(f, p) {
  const { w, h } = f,
    k = w > 29 ? 15 : w > 19 ? 10 : w > 15 ? 8 : Math.max(1, Math.round(w / 2.11));
  f.tone = 0x506061;
  f.kind = "metal";
  p.box(w / 2, 0.026, 0.09, w + 0.112, 0.259, 0.264, foil);
  p.box(w / 2, h - 0.571, 0.126, w + 0.115, 0.591, 0.288, foil);
  p.box(w / 2, h - 0.595, 0.195, w + 0.118, 0.097, 0.153, bead);
  for (let j = 0; j < k; j++) {
    const a = (j * w) / k,
      b = ((j + 1) * w) / k,
      x = (a + b) / 2;
    const op = k === 15 ? j === 1 || j === 5 || j === 9 : k > 5 && j % 4 === 2;
    p.glass(x, 0.245, 0.093, b - a + 0.011, h - 0.79, screenedGlass);
    p.box(a, 0.192, 0.105, op ? 0.164 : 0.093, h - 0.715, 0.189, op ? foil : bead);
    if (op) {
      p.box(b, 0.192, 0.159, 0.184, h - 0.715, 0.166, foil);
      for (const y of [1.228, 7.361]) p.box(x, y, 0.186, b - a, 0.164, 0.216, foil);
      if (f.fine) p.box(b - 0.166, 4.077, 0.279, 0.071, 0.638, 0.071, zinc);
    }
  }
  p.box(w - 0.017, 0.221, 0.097, 0.097, h - 0.681, 0.172, bead);
}

// Local feet. The orthophoto shows seven courses split into ten strips,
// including two interruptions on the back and the isolated short panel.
const strips = [
  [40.85, 58.32, -9.459, 3],
  [17.73, 58.29, -13.461, 7],
  [17.7, 58.25, -17.46, 7],
  [23.38, 40.91, -21.467, 3],
  [52.56, 58.51, -23.515, 1],
  [23.4, 40.94, -25.49, 3],
  [29.26, 46.78, -29.505, 3],
  [48.36, 54, -29.178, 1],
  [29.14, 46.82, -33.51, 3],
  [48.32, 54.15, -33.18, 1],
];
export function swissPanels(f, p, high) {
  const c = Math.cos(0.041),
    s = Math.sin(0.041);
  for (const [left, right, mid, count] of strips) {
    const w = (right - left) / count;
    for (let i = 0; i < count; i++) {
      const center = left + w * (i + 0.5);
      function panel(x1, x2, z1, z2, lift, tint) {
        p.form(
          [
            [x1, z1],
            [x2, z1],
            [x2, z2],
            [x1, z2],
          ].map(([x, z]) => {
            const a = center + x,
              d = mid + z;
            return [c * a + s * d, high + 0.449 + z * 0.172 + lift, c * d - s * a];
          }),
          0,
          tint,
          "plan",
        );
      }
      const half = w / 2;
      p.box(c * center + s * mid, high + 0.031, c * mid - s * center, w - 0.077, 0.134, 3.197, bead, 0, 0.041);
      panel(-half + 0.012, half - 0.012, -1.66, 1.66, 0, foil);
      panel(-half + 0.117, half - 0.117, -1.582, 1.582, 0.043, 0x283043);
      if (f.dist > (f.mobile ? 204 : 360)) continue;
      for (const x of [-1.4, 0, 1.4]) panel(x - 0.017, x + 0.017, -1.587, 1.587, 0.073, 0x566175);
      panel(-half + 0.087, half - 0.087, -0.034, 0.034, 0.084, 0x636c74);
      const z = mid + 1.42;
      p.box(c * center + s * z, high + 0.082, c * z - s * center, w - 0.396, 0.616, 0.114, zinc, 0, 0.041);
    }
  }
  p.box(43.207, high + 0.087, -27.311, 3.53, 0.711, 2.213, zinc);
  p.box(43.207, high + 0.766, -27.311, 3.876, 0.145, 2.462, foil);
  for (const x of [41.96, 46.19]) p.column(x, high, -26.071, 1.29, 0.712, bead);
}
