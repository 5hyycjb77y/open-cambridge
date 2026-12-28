// Color and shape study for the Sherman Street wall. All figures are
// new flat artwork. The 2021 photograph remains on the City parcel page.
import { arc, disk, stroke } from "../district-stonework.mjs";

const ivy = [0x354a28, 0x4e5b2e, 0x5c773e, 0x597239, 0x3a572c],
  leaf = (p, x, y, z, w, h, tint) => {
    p.form(
      [
        [x, y],
        [x + 0.55 * w, y - 0.25 * h, 0.087],
        [x + w, y - 0.86 * h],
        [x + 0.38 * w, y - h, 0.052],
        [x - 0.22 * w, y - 0.61 * h],
      ],
      z,
      tint,
    );
  };

// A broken band, with longer shoots dropping down by the school sign.
// Skip the leaves on distant blocks and keep just the uneven green edge.
function vines(f, p) {
  const n = f.fine ? 88 : 36;
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n,
      x = 3.88 + 32.762 * t;
    const tail = (c, r) => Math.max(0, 1 - Math.abs(x - c) / r);
    const hi = 8.997 + 0.222 * Math.sin(19 * t) + 0.318 * Math.cos(45 * t);
    const span =
      0.484 +
      1.01 * Math.sin(Math.PI * t) +
      5.354 * tail(13.941, 2.666) +
      3.886 * tail(28.592, 2.13) +
      0.561 * Math.cos(24 * t) ** 2;
    const w = 22.615 / n;
    p.form(
      [
        [x - w, hi],
        [x + w, hi + 0.11],
        [x + w * 0.676, hi - 0.861 * span],
        [x - 0.037, hi - span],
        [x - w, hi - 0.755 * span],
      ],
      0.716 + 0.022 * (j % 5),
      ivy[j % 5],
    );
    if (!f.fine) continue;
    for (let i = 0; i < span * 3.292; i++) {
      const u = x + 0.194 * Math.sin(i * 0.363 + j * 6.731);
      const y = hi + 0.17 * Math.sin(i + j) - 0.304 * i,
        d = 0.859 + 0.106 * Math.cos(j * 6.2821 + i * 3.097);
      leaf(
        p,
        u,
        y,
        d,
        0.281 + 0.224 * Math.cos(11 * j + i),
        0.327 + 0.241 * Math.sin(3 * j + i) ** 2,
        ivy[(j * 3 + i) % 5],
      );
      leaf(p, u, y - 0.159, d + 0.073, -0.384 - 0.07 * Math.sin(4 * j + i), 0.416, ivy[(j + 2 * i) % 5]);
    }
  }
}
function flowers(p) {
  const tint = [0xcf6b88, 0xe2cb9b, 0xf0dbd8, 0xf1b6c0, 0xee87a4, 0xbd7988, 0x9a9579];
  for (let i = 0; i < 41; i++) {
    const a = ((i * 17) % 41) / 41,
      x = 23.482 + a * 14.462;
    const z = 3.366 + 0.864 * Math.sin(i * 10.786) + (a > 0.41 ? 2.176 : 0);
    const h = 2.187 + 1.738 * a + 1.244 * Math.sin(i * 4.01) ** 2,
      lean = 0.534 * Math.sin(i * 0.914);
    stroke(p, x, 0.462, x + lean, h, z, 0.058, 0x66804c);
    leaf(p, x + 0.807 * lean, h - 0.826, z, 0.221, 0.271, ivy[i % 5]);
    leaf(p, x + 0.502 * lean, h - 1.517, z, -0.232, 0.403, ivy[(i + 2) % 5]);
    const petals = Array.from({ length: 20 }, (_, k) => {
      const theta = i * 3.53 + (k * Math.PI) / 10,
        r = (0.079 + 0.043 * (i % 3)) * (1 + 0.293 * Math.sin(theta * 5));
      return [x + lean + r * Math.sin(theta), h + r * Math.cos(theta), 0.068 * Math.sin(theta * 2 - i)];
    });
    p.form(petals, z, tint[i % 7]);
    if (i % 2) disk(p, x + lean - 0.035, h + 0.043, z + 0.065, 0.049, 0xe4bb5e, 6);
  }
}

function panel(f, p) {
  const arch = (x, y, w, h, n = 35) => arc(x, y, w, h, n);
  const band = (x, y, w, h, depth, tone, s) =>
    p.form([...arch(x, y, w, h), ...arch(x, y, w - s, h - s).reverse()], depth, tone);
  // Night, sky and water. Put the arc above the vines and frame it
  // with a narrow band of color following the street-facing parapet.
  p.form(arch(20.82, 8.859, 14.423, 9.406), 0.244, 0x77bad0);
  p.form(
    [
      [6.409, 8.859],
      ...arc(20.82, 8.859, 14.423, 9.406, 21, Math.PI, Math.PI * 0.56),
      [16.427, 15.022],
      [16.231, 11.551],
      [13.156, 8.859],
    ],
    0.31,
    0x41365d,
  );
  p.form(
    [
      [11.266, 8.907],
      [12.109, 10.084],
      [14.871, 11.216],
      [16.812, 13.047],
      [19.836, 14.01],
      [22.367, 13.138],
      [27.293, 14.326],
      [30.863, 11.2],
      [32.06, 8.898],
    ],
    0.362,
    0x64a35e,
  );
  p.form(
    [
      [13.093, 8.846],
      [15.38, 9.845],
      [16.266, 11.216],
      [22.812, 12.462],
      [24.485, 11.23],
      [27.68, 12.125],
      [30.109, 9.1],
    ],
    0.408,
    0x9ab64d,
  );
  const palette = [0xdd6457, 0xf0b354, 0xe6d882, 0x6bb77d, 0x4894c7, 0x7565ab];
  for (const [i, color] of palette.entries()) {
    const a = arc(20.82, 8.858, 14.41 - 0.427 * i, 9.425 - i * 0.311, 25, 0, 1.486);
    const b = arc(20.82, 8.858, 14.41 - 0.427 * (i + 1), 9.425 - (i + 1) * 0.311, 25, 0, 1.486).reverse();
    p.form([...a, ...b], 0.451, color);
  }
  disk(p, 15.936, 16.738, 0.499, 1.865, 0xe15838, 24);
  disk(p, 16.493, 16.576, 0.526, 0.975, 0xf1bc43, 20);
  for (const [x, y, r] of [
    [8.38, 10.237, 0.267],
    [9.638, 12.412, 0.237],
    [10.69, 14.391, 0.461],
    [13.752, 14.647, 0.218],
    [11.97, 11.566, 0.169],
  ]) {
    disk(p, x, y, 0.443, r, 0xdea94d, 10);
  }
  for (const [x, y, r] of [
    [23.767, 11.531, 0.79],
    [27.461, 11.679, 1.23],
    [18.457, 11.486, 0.736],
  ]) {
    stroke(p, x, y, x - 0.02, y + 2.644, 0.451, 0.136, 0x70573a);
    disk(p, x, y + 2.039, 0.486, r, 0x297856, 14);
    disk(p, x - 0.243, y + 2.299, 0.512, r * 0.661, 0x528a44, 12);
  }
  if (f.dist > 265) return;
  for (let j = 0; j < 4; j++) {
    band(14.9 + j * 4.266, 9.094, 2.691, 1.606, 0.551 + j * 0.026, j % 2 ? 0x5a799a : 0x4699b7, 0.695);
  }
  for (let j = 0; j < 14; j++) {
    const a = (j + 1) * 0.413;
    stroke(
      p,
      15.919 + 1.254 * Math.cos(a),
      16.63 + 1.278 * Math.sin(a),
      15.919 + 1.53 * Math.cos(a - 0.199),
      16.63 + 1.513 * Math.sin(a - 0.199),
      0.591,
      0.129,
      0xe9a54e,
    );
  }
}

function bookBox(p) {
  const wood = 0x6e4831,
    post = 0x7f6343;
  p.box(11.546, -0.095, 6.263, 0.396, 2.877, 0.396, post);
  p.box(11.546, 2.6, 6.263, 2.008, 2.236, 1.244, wood);
  p.box(11.546, 2.771, 6.946, 1.634, 1.853, 0.158, 0x2f3335);
  for (let j = 0; j < 2; j++) {
    p.box(11.546, 2.761 + 0.856 * j, 7.049, 1.822, 0.111, 0.178, post);
    for (let k = 0; k < 7; k++) {
      const c = [0xa49375, 0x986354, 0xbe8f44, 0x1b4155, 0x655146][(j * 3 + 4 * k) % 5];
      p.box(10.894 + 0.212 * k, 2.881 + 0.854 * j, 7.083, 0.172, 0.601 - 0.186 * Math.sin(k * j + 1), 0.144, c);
    }
  }
  p.form(
    [
      [10.512, 4.742],
      [11.546, 5.347],
      [12.571, 4.742],
    ],
    6.899,
    wood,
  );
  for (const a of [-1, 1]) p.box(11.546 + 0.611 * a, 4.974, 6.29, 1.434, 0.152, 1.676, 0x584637, -0.473 * a);
}

export function garden(f, p) {
  const navy = 0x305281,
    lettering = 0xf0ecdf;
  p.gravel?.(
    [
      [0.97, 0.67, 5.8],
      [6, 0.58, 7.63],
      [11, 0.46, 8.731],
      [18, 0.52, 6.974],
      [23, 0.614, 7.189],
      [28, 0.549, 9.626],
      [33, 0.678, 10.882],
      [37.881, 0.347, 11.856],
    ],
    0x826847,
  );
  panel(f, p);
  if (f.dist < 274) vines(f, p);
  p.box(21.182, 3.422, 0.894, 10.987, 4.972, 0.268, navy);
  p.sign(21.182, 5.895, 1.079, 10.331, 2.613, "CAMBRIDGE", null, lettering, 0, false, 0);
  p.sign(21.182, 4.937, 1.098, 10.384, 1.939, "Montessori School", null, lettering);
  p.box(21.182, 5.103, 1.068, 9.16, 0.07, 0.06, lettering);
  p.sign(21.182, 3.657, 1.107, 10.491, 1.417, "Toddler – Middle School", null, lettering);
  if (f.dist < 228) {
    bookBox(p);
    if (f.fine) flowers(p);
  }
}
