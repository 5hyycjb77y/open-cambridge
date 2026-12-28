// The 2010 roof model supplies the levels and the larger penthouses.
// The later arrays are traced separately against the 2026 City aerial.
// Each rectangle records left, right, back, front in the north wall frame.
const classroom = [
  [3.3, 16.9, -138.8, -49.15],
  [17.15, 24.07, -77.1, -60.17],
  [17.15, 24.07, -121.76, -104.12],
  [17.15, 52.12, -138.95, -122.15],
  [10.04, 52.14, -144.41, -139.21],
  [52.42, 59.27, -138.97, -128.34],
  [60.41, 87.94, -138.98, -127.84],
  [88.04, 130.5, -138.98, -122.21],
  [116.73, 130.48, -144.4, -139.22],
  [110.29, 116.98, -121.97, -118.38],
  [117.16, 130.48, -121.97, -94.8],
  [109.87, 116.91, -116.21, -94.8],
  [116.88, 124.07, -94.53, -89.91],
  [113.85, 127.46, -81.03, -76.03],
  [113.85, 134.49, -75.88, -64.64],
  [120.66, 134.49, -64.43, -59.54],
  [113.85, 134.49, -59.3, -31.18],
  [100.17, 134.49, -30.97, -26.03],
  [92.87, 134.49, -25.86, -14.66],
  [92.87, 127.35, -14.45, -9.22],
];
const middle = [
  [179.6, 192.9, -152.23, -146.89],
  [179.6, 199.84, -146.59, -113.94],
  [172.21, 199.84, -113.65, -91.07],
  [179.55, 199.84, -90.84, -85.69],
  [215.91, 229.44, -146.51, -141.02],
  [201.98, 229.44, -140.76, -113.92],
  [201.98, 236.57, -113.68, -85.69],
];
function bank(f, p, rect, h) {
  const [l, r, b, t] = rect;
  const panel = (x0, x1, z0, z1, y, tint) =>
    p.form(
      [
        [x0, y, z0],
        [x1, y, z0],
        [x1, y, z1],
        [x0, y, z1],
      ],
      0,
      tint,
      "plan",
    );
  panel(l - 0.08, r + 0.08, b - 0.08, t + 0.08, h + 0.159, 0x7f8992);
  panel(l, r, b, t, h + 0.357, 0x2c384d);
  if (f.dist > (f.mobile ? 222 : 477)) return;
  const across = Math.max(1, Math.round((r - l) / 3.48)),
    down = Math.max(1, Math.round((t - b) / 5.52));
  for (let j = 1; j < across; j++) {
    const x = l + ((r - l) * j) / across;
    panel(x - 0.044, x + 0.044, b, t, h + 0.41, 0xb0b6b6);
  }
  for (let j = 1; j < down; j++) {
    const z = b + ((t - b) * j) / down;
    panel(l, r, z - 0.058, z + 0.058, h + 0.421, 0x909aa6);
  }
}
export function roof(f, p) {
  for (const rect of classroom) bank(f, p, rect, 36.82);
  for (const rect of middle) bank(f, p, rect, 28.72);
  for (const rect of [
    [169.26, 203.47, -58.61, -42],
    [205.81, 247.54, -58.61, -42],
  ])
    bank(f, p, rect, 25.53);
  bank(f, p, [358.74, 365.72, -101.56, -29.86], 46.18);
  // Continuous shallow barrel light over the link. White ribs separate
  // the translucent panels shown in the facilities report, photo AE-48.
  const left = 174.55,
    right = 236.84,
    center = -75.83;
  const band = (a, b, c, d, tint, lift) => {
    const point = (x, theta) => [
      x,
      26.14 + Math.sin(theta) * (1.85 + lift),
      center + (2.53 + lift) * Math.cos(theta),
    ];
    p.form([point(a, c), point(b, c), point(b, d), point(a, d)], 0, tint, "plan");
  };
  p.box((right + left) / 2, 25.46, center, right - left, 0.71, 5.23, 0x717677);
  for (let j = 0; j < 8; j++) {
    const c = (Math.PI * j) / 8,
      d = c + Math.PI / 8;
    band(left, right, c, d, 0x8da6a6, 0);
    if (f.dist < 326)
      for (let i = 0; i <= 17; i++) {
        const x = left + (i * (right - left)) / 17;
        band(x - 0.09, x + 0.09, c, d, 0x687579, 0.09);
      }
  }
}
