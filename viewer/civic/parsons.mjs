// Mount Auburn Hospital. The entrance frame starts at the fitted
// northeast corner of the three-story brick pavilion.
import roof from "./parsons-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { glazing } from "./glazing.mjs";
import { arched, archTrim, roundHead, rail } from "../district-stonework.mjs";
import { parsonsPorch } from "./parsons-porch.mjs";
import { pivot } from "../neighborhood-joinery.mjs";

export const parsons = {
  name: "Mount Auburn Hospital · Parsons Building",
  kind: "brick",
  tone: 0x834536,
  roof: 0x58575a,
  floors: 3,
  bearing: 4.566,
  frontWidth: 49.281,
  minW: 3.05,
  minH: 4.1,
  surveyBase: 24.65198,
  upper: true,
  section: true,
  groundSection: true,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [246, 435],
      [
        [27, -27.73, 13.54, 58.67],
        [48, 0, 38.96, 42.92],
        [53, -36.85, 49.99, 18.17],
        [119, -38.4, 20.59, 60.92],
        [154, -55.44, 38.96, 0],
        [158, -55.44, -11.42, 42.92],
      ],
    ),
  draw,
};

const linen = 0xe1d8be,
  ochre = 0x9c5a43,
  fired = 0x783e32,
  brownstone = 0x603c33,
  sand = 0xccbea5,
  white = 0xece4ce,
  verdigris = 0x607774,
  seam = 0x3b4441;

const span = (width, count, inset) =>
  Array.from({ length: count }, (_, i) =>
    count === 1 ? width / 2 : inset + ((width - 2 * inset) * i) / (count - 1),
  );

function sash(f, p, x, y, w, h, head = 0) {
  const detail = f.fine;
  if (head) {
    const spring = y + h;
    arched(p, x, spring, 0.155, w / 2, head, spring - 0.1, 0x3c484e);
    if (detail) {
      roundHead(p, x, spring, 0.184, w / 2 + 0.12, head + 0.11, 0.48, brownstone, fired, 11);
      archTrim(p, x, spring, 0.228, w / 2 - 0.02, head - 0.03, 0.134, linen);
      for (const dx of [-0.25, 0.25]) {
        const len = head * Math.sqrt(1 - dx * dx * 4);
        p.box(x + dx * w, spring, 0.247, 0.069, len, 0.07, linen);
      }
    }
    p.box(x, spring - 0.037, 0.25, w + 0.27, 0.133, 0.24, white);
  }
  const surround = head ? brownstone : ochre;
  glazing(f, p, x, y, w, h, { cols: 4, rows: 4, kind: 1, z: 0.25, tint: linen, bar: 0.085 });
  if (f.dist < 320) {
    p.box(x, y - 0.357, 0.245, w + 0.93, 0.256, 0.52, head ? sand : brownstone);
    if (!head) p.box(x, y + h + 0.16, 0.18, w + 1.046, 0.258, 0.39, fired);
  }
  if (!detail) return;
  for (const side of [-1, 1]) {
    const cx = x + side * (w / 2 + 0.282);
    p.box(cx, y - 0.12, 0.135, 0.358, h + 0.271, 0.214, surround);
    if (!head) p.box(cx + side * 0.07, y - 0.12, 0.249, 0.06, h + 0.211, 0.068, 0xb86950);
  }
  if (!head) {
    p.box(x, y + h + 0.42, 0.237, w + 1.229, 0.122, 0.505, ochre);
    p.box(x, y - 0.143, 0.244, w + 0.69, 0.099, 0.448, ochre);
  }
  p.box(x, y + h / 2 - 0.052, 0.387, w + 0.113, 0.154, 0.119, linen);
}

function plinth(f, p) {
  const mid = f.w / 2;
  p.box(mid, 0.13, 0.038, f.w + 0.115, 5.82, 0.142, 0x8b7e72);
  p.box(mid, 5.946, 0.107, f.w + 0.211, 0.294, 0.274, brownstone);
  for (const y of [7.82, 10.45, 13.28, 16.695]) {
    p.box(mid, y, 0.04, f.w + 0.157, 0.55, 0.122, brownstone);
    if (f.fine)
      for (let x = 0.421; x < f.w; x += 1.51) {
        const width = Math.min(1.47, f.w - x + 0.41);
        p.box(x + width / 2 - 0.41, y + 0.015, 0.111, width, 0.518, 0.036, Math.floor(x) % 3 ? 0x784337 : 0x61392f);
      }
  }
  for (const [y, h, d, c] of [
    [17.36, 0.547, 0.13, fired],
    [17.88, 0.27, 0.32, brownstone],
    [18.15, 0.168, 0.373, ochre],
    [29.29, 0.284, 0.165, fired],
    [38.973, 0.3, 0.247, fired],
  ]) {
    p.box(mid, y, 0.019, 2 * d + f.w, h, d * 2, c);
  }
  if (f.fine) {
    for (let x = 0.44; x < f.w - 0.21; x += 0.77) p.box(x, 38.616, 0.171, 0.382, 0.384, 0.27, ochre);
    for (const y of [2.38, 3.594, 4.77]) {
      p.box(mid, y, 0.118, f.w, 0.055, 0.033, brownstone);
      for (let x = y > 3 && y < 4 ? 1.34 : 2.94; x < f.w; x += 3.287)
        p.box(x, y, 0.118, 0.046, 1.159, 0.052, brownstone);
    }
  }
}

function cornice(f, p, w, depth, y0, y1, n) {
  const at = (x) => y0 + ((y1 - y0) * x) / w;
  const end = depth - 0.157;
  // Deep bracketed fascia. The west eave is lower than the east eave.
  rail(p, 0, y0 - 0.335, w, y1 - 0.335, depth * 0.47, 0.397, depth + 0.252, linen);
  rail(p, 0, y0 - 0.235, w, y1 - 0.235, end, 0.557, 0.28, white);
  rail(p, 0, y0 + 0.023, w, y1 + 0.023, end + 0.07, 0.156, 0.264, verdigris);
  rail(p, 0, y0 + 0.152, w, y1 + 0.152, end + 0.06, 0.084, 0.276, seam);
  if (f.dist > 340) return;
  for (const x of span(w, n, 2.51)) {
    const y = at(x);
    p.box(x, y - 0.94, depth * 0.453, 0.432, 0.537, depth * 0.91, white);
    if (!f.fine) continue;
    const k = pivot(p, x + 0.039, 0, -Math.PI / 2);
    for (const d of [-0.163, 0.163]) {
      k.form(
        [
          [0.02, y - 1.667],
          [0.712, y - 1.633],
          [0.951, y - 1.115],
          [depth - 0.74, y - 0.919],
          [depth - 0.727, y - 0.77],
          [0.02, y - 0.77],
        ],
        d,
        linen,
      );
    }
    p.box(x, y - 1.627, 0.464, 0.441, 0.757, 0.821, linen);
    p.box(x, y - 1.215, depth - 0.759, 0.481, 0.35, 0.526, sand);
  }
}

function mainBlock(f, p) {
  const east = f.bearing < 180;
  const trim = [4.814, 16.852, 28.882];
  plinth(f, p);
  const low = f.front ? [7.06, 42.357] : east ? trim.map((x) => f.w - x) : trim;
  const second = f.front ? [7.06, 19.24, 30.46, 42.357] : low;
  const top = f.front ? [7.06, 19.24, 24.85, 30.46, 42.357] : low;
  for (const x of low) sash(f, p, x, 9.038, 3.784, 4.59, 1.858);
  for (const x of second) sash(f, p, x, 20.365, 3.73, 6.501);
  for (const x of top) sash(f, p, x, 31.797, 3.522, 5.752);
  const x = f.front ? f.w - 0.217 : east ? f.w - 0.541 : 0.537;
  p.column(x, 0.33, 0.296, 0.222, 40.627, verdigris);
  if (!f.front) return;
  const w = f.w,
    a = -2.317,
    b = w + 3.845,
    left = 43.318,
    right = 41.839,
    back = -47.575,
    reach = 2.807;
  cornice(f, pivot(p, a, 0, 0), b - a, reach, left, right, 11);
  cornice(f, pivot(p, b, back, Math.PI), b - a, 1.03, right, left, 10);
  cornice(f, pivot(p, 0, back, -Math.PI / 2), reach - back, -a, left, left, 10);
  cornice(f, pivot(p, w, reach, Math.PI / 2), reach - back, b - w, right, right, 10);
  if (f.fine) {
    // One small air conditioner sits under the east sash of the western pair.
    p.box(30.46, 31.691, 0.871, 2.469, 1.482, 1.592, 0xcac7af);
    p.box(30.46, 31.846, 1.67, 2.209, 1.135, 0.061, seam);
    for (let i = 0; i < 8; i++) p.box(30.46, 31.902 + i * 0.138, 1.714, 2.216, 0.044, 0.061, sand);
  }
  parsonsPorch(f, p);
}

// Former covered passages. Cast columns alternate with brick
// piers. Several glazed openings were already infilled in the
// historical commission's oblique views of the north court.
function passage(f, p, n, closed = [], piers = [], rear = false) {
  const w = f.w,
    pitch = w / n,
    spring = 15.198,
    sill = 8.941,
    rise = 0.894;
  p.box(w / 2, 0.059, 0.017, w, 0.935, 0.183, brownstone);
  p.box(w / 2, sill - 0.444, 0.132, w + 0.415, 0.374, 0.432, sand);
  p.box(w / 2, f.h - 0.67, 0.376, w + 1.167, 0.447, 1.379, linen);
  p.box(w / 2, f.h - 0.248, 0.865, w + 1.279, 0.235, 0.483, verdigris);
  p.box(w / 2, 16.716, 0.269, w + 0.531, 0.342, 0.762, linen);
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5),
      l = x - pitch / 2 + (piers.includes(i) ? 0.862 : 0.387),
      r = x + pitch / 2 - (piers.includes(i + 1) ? 0.862 : 0.387),
      mid = (l + r) / 2,
      d = r - l;
    if (closed.includes(i)) {
      p.box(mid, sill, 0.104, d + 0.132, spring - sill, 0.227, 0xccc3a9);
      if (f.fine) p.box(mid, sill, 0.235, 0.061, spring - sill, 0.085, sand);
    } else {
      glazing(f, p, mid, sill, d, spring - sill, { z: 0.227, tint: linen, bar: 0.09, cols: 5, rows: 5 });
    }
    const head = closed.includes(i) ? 0xccc3a9 : 0x485351;
    arched(p, mid, spring, 0.183, d / 2 + 0.072, rise, spring - 0.053, head);
    archTrim(p, mid, spring, 0.307, d / 2 + 0.048, rise, 0.154, linen);
    if (f.fine) {
      for (const dx of [-0.3, -0.1, 0.1, 0.3]) {
        const length = rise * Math.sqrt(1 - dx * dx * 4);
        if (!closed.includes(i)) p.box(mid + dx * d, spring, 0.347, 0.064, length, 0.053, linen);
      }
      if (!rear)
        for (let j = 0; j < 5; j++) {
          const pos = (j + 0.5) / 5 - 0.5;
          p.box(x + pos * pitch, 16.077 - 0.519 * Math.abs(2 * pos) ** 2, 0.35, 0.164, 0.231, 0.228, white);
        }
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = i * pitch;
    if (piers.includes(i)) {
      p.box(x, 7.991, 0.137, 1.422, 8.709, 0.47, fired);
      p.box(x, 16.254, 0.146, 1.746, 0.466, 0.622, brownstone);
    } else {
      p.column(x, 8.842, 0.316, 0.543, 6.756, ochre);
      p.box(x, 15.51, 0.289, 0.834, 1.287, 0.647, linen);
      if (f.fine)
        for (const y of [8.896, 9.159, 15.365, 15.602]) {
          p.column(x, y, 0.316, 0.787, 0.204, brownstone);
        }
    }
    if (f.fine) p.box(x, 17.255, 0.662, 0.268, 1.139, 0.739, linen);
  }
}

function surgery(f, p) {
  const { w, h } = f,
    mid = w / 2;
  const east = f.bearing > 85 && f.bearing < 110;
  p.box(mid, 0.096, 0.02, w + 0.15, 2.06, 0.19, 0x807067);
  p.box(mid, 7.913, 0.132, w + 0.354, 0.833, 0.423, 0x533e33);
  p.box(mid, 8.726, 0.209, w + 0.494, 0.241, 0.542, ochre);
  p.box(mid, h - 2.358, 0.152, w + 0.286, 0.268, 0.349, ochre);
  p.box(mid, h - 2.068, 0.108, w + 0.327, 0.126, 0.393, brownstone);
  p.box(mid, h - 1.171, 0.131, w + 1.026, 0.832, 0.778, white);
  p.box(mid, h - 0.372, 0.37, w + 1.264, 0.322, 0.67, verdigris);
  if (w > 18 && w < 21) {
    // The tall projecting light has three low vents below three
    // continuous panes. Separate basement sashes sit just above grade.
    const width = 9.344;
    p.box(mid, 8.801, 0.661, width + 1.25, 14.611, 1.631, fired);
    p.box(mid, 9.141, 1.51, width + 1.667, 0.283, 0.476, brownstone);
    for (const x of [mid - 3.127, mid, mid + 3.127]) {
      glazing(f, p, x, 3.559, 1.697, 4.106, { tint: linen, kind: 4 });
      glazing(f, p, x, 9.541, 2.98, 13.271, { z: 1.548, tint: white, kind: 5, bar: 0.137, transom: 10.828 });
      if (f.fine) {
        p.box(x, 11.803, 1.878, 3.012, 0.122, 0.799, linen);
        p.box(x, 9.59, 1.689, 0.083, 2.123, 0.083, brownstone);
      }
    }
    p.box(mid, 22.822, 0.946, width + 2.408, 0.788, 1.959, linen);
    p.box(mid, 23.481, 0.982, width + 2.624, 0.276, 2.15, verdigris);
    for (const x of [mid - 5.45, mid + 5.45]) {
      p.box(x, 8.641, 0.563, 1.352, 14.09, 1.418, fired);
      p.box(x, 8.635, 0.667, 1.564, 0.376, 1.902, ochre);
      p.box(x, 22.386, 0.491, 1.757, 0.428, 1.805, ochre);
    }
    return;
  }
  if (w > 25) {
    for (const x of span(w, 4, 4.447)) {
      sash(f, p, x, 11.282, 2.748, 6.628);
      if (!east || x > w * 0.44) glazing(f, p, x, 3.141, 2.269, 4.51, { cols: 2, rows: 2, tint: linen });
    }
    p.column(w - 0.412, 0.173, 0.372, 0.232, h - 0.83, verdigris);
  } else if (w > 8.8) sash(f, p, mid, 11.174, 2.798, 6.656);
}

function ward(f, p) {
  const { w, h } = f;
  const mid = w / 2;
  p.box(mid, h - 1.517, 0.375, w + 0.933, 0.51, 0.638, linen);
  p.box(mid, h - 1.032, 0.36, w + 1.601, 0.489, 1.11, sand);
  p.box(mid, h - 0.551, 0.338, w + 1.852, 0.457, 1.245, white);
  p.box(mid, h - 0.122, 0.871, w + 1.922, 0.177, 0.408, verdigris);
  p.box(mid, 7.384, 0.147, w + 0.277, 0.271, 0.309, brownstone);
  p.box(mid, 8.791, 0.199, w + 0.638, 0.263, 0.501, ochre);
  if (h > 26) {
    for (const x of [mid - 2.522, mid + 2.522]) {
      glazing(f, p, x, 22.181, 4.119, 4.864, { cols: 3, rows: 4, tint: white });
      glazing(f, p, x, 10.747, 3.922, 7.136, { cols: 3, rows: 4, tint: linen });
    }
  } else {
    const bays = w > 19 ? 3 : 2;
    for (const x of span(w, bays, w / (2 * bays))) {
      sash(f, p, x, 10.411, 3.393, 7.344);
      glazing(f, p, x, 5.39, 2.843, 2.184, { cols: 3, rows: 2, tint: linen });
    }
  }
}

// Louvers and ventilators occupy the individual measured curbs.
// Keep the unbroken brick faces of the four smaller flues.
function high(f, p) {
  const { w, h, base } = f;
  if (base < 24 && h > 19) {
    if (w > 40) {
      for (const x of span(w, 5, 6.27)) sash(f, p, x, 31.86 - base, 3.462, 5.873);
      for (const x of span(w, 3, 6.27)) sash(f, p, x, 22.47 - base, 3.523, 4.987);
    } else {
      sash(f, p, w / 2, 31.842 - base, 3.466, 5.68);
      sash(f, p, w / 2, 22.47 - base, 3.282, 4.981);
    }
  } else if (w > 12 && base < 22) {
    p.box(w / 2, h - 1.134, 0.246, w + 1.672, 0.914, 0.886, linen);
    p.box(w / 2, h - 0.318, 0.726, w + 1.831, 0.22, 0.421, verdigris);
    for (const x of [w / 2 - 2.48, w / 2 + 2.48])
      glazing(f, p, x, 1.498, 4.223, 5.065, { cols: 3, rows: 4, tint: linen });
  } else if (base > 28) {
    const edge = w / 2;
    if (w > 5 && h < 5) {
      glazing(f, p, edge, 0.673, w - 0.755, h - 1.28, { cols: 4, rows: 3, tint: linen });
      p.box(edge, h - 0.32, 0.072, w + 0.708, 0.23, 0.541, verdigris);
      return;
    }
    const flue = w < 4.59 && base > 40;
    const exhaust = base < 40 || w > 4.62;
    p.box(edge, h - 0.369, 0.174, w + 0.673, 0.32, 0.312, flue ? brownstone : seam);
    if (!exhaust) return;
    p.box(edge, h - 2.201, 0.105, w - 0.65, 1.795, 0.23, seam);
    for (let i = 0; i < 6; i++) p.box(edge, h - 2.13 + i * 0.287, 0.222, w - 0.767, 0.083, 0.183, 0x596458);
    for (const x of span(w, Math.ceil(w / 2), 0.419)) p.box(x, h - 2.194, 0.288, 0.153, 1.904, 0.169, brownstone);
  }
}

function draw(f, p) {
  const { w, h, bearing } = f;
  if (f.base) return high(f, p);
  if (h > 37) return mainBlock(f, p);
  if (h > 21) {
    // The surgery is rotated just over half a degree from the two wards.
    if (Math.abs((bearing % 90) - 5.14) < 0.16) return surgery(f, p);
    return ward(f, p);
  }
  if (bearing < 10) {
    if (w > 55) return passage(f, p, 10, [2, 7], [0, 3, 5, 7, 10]);
    if (w > 42) return passage(f, p, 8, [1, 5, 6], [0, 2, 4, 7, 8]);
    if (w > 15) return passage(f, p, 3, [], [0, 3]);
  }
  if (w > 82) return passage(f, p, 14, [0, 4, 9], [0, 3, 6, 9, 12, 14], true);
  if (w > 34) return passage(f, p, 6, [2], [0, 3, 6], true);
  p.box(w / 2, h - 0.877, 0.194, w + 0.579, 0.703, 0.633, linen);
  for (const x of span(w, Math.max(1, Math.floor(w / 7)), 4.301)) sash(f, p, x, 9.339, 3.459, 5.77);
}
