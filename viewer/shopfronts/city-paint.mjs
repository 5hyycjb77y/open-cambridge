// The City lists the lot at 1147. Its door at 1149 opens between two
// long displays and the shorter showcase that wraps onto Norfolk.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { band, clapboards, facing, letters, light } from "./joinery.mjs";
import { roofAt } from "./shed-parts.mjs";

const shell = 0x664941,
  walnut = 0x583d35,
  shadow = 0x372925,
  white = 0xf0ede5,
  gray = 0xaca799,
  red = 0xb93331,
  blue = 0x253656,
  bronze = 0x302d2a;
export const cityPaint = {
  7282: {
    address: "1149 Cambridge St",
    bearing: 189.25,
    frontWidth: 42.06,
    kind: "wood",
    tone: shell,
    floors: 1,
    seams: true,
    paint: exterior,
    exteriorNote:
      "A September 2024 view shows the inset entrance at 1149, the short showcase on Norfolk, a rack of ladders and a hanging sign. The large front roof unit follows the 2021 laser heights and two City aerials. Interior displays, recess depth and screened upper windows are estimates.",
  },
};

// The fascia ends above the first stretch of clapboard along Norfolk.
// The cornice and the row of small brackets continue past it.
function cornice(f, p, length) {
  const y = f.h;
  p.box(length / 2, 9.37, 0.156, length, 5.716, 0.37, white);
  p.box(length / 2, 9.254, 0.158, length, 0.141, 0.461, walnut);
  band(f, p, y - 2.27, 0.316, 0.554, gray);
  band(f, p, y - 1.98, 1.19, 0.665, white);
  band(f, p, y - 1.17, 0.32, 1.005, gray);
  band(f, p, y - 0.87, 0.714, 1.283, white);
  band(f, p, y - 0.205, 0.224, 1.389, 0x989385);
  if (!f.fine) return;
  const n = Math.round(f.w / 2.92);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * f.w) / n;
    p.box(x, y - 1.961, 0.73, 0.49, 0.872, 0.396, white);
    p.box(x, y - 1.633, 0.932, 0.296, 0.526, 0.33, white);
  }
}

function windowCase(f, p, left, right, cols, kind) {
  const x = (left + right) / 2,
    w = right - left;
  p.box(x, -0.116, 0.083, w, 2.826, 0.243, walnut);
  light(f, p, x, 2.735, w - 0.211, 6.435, { frame: gray, cols, kind, bar: 0.133, z: 0.235, seed: 0.154 });
  p.box(x, 2.395, 0.184, w, 0.292, 0.491, walnut);
  if (!f.fine) return;
  for (let i = 0; i < cols; i++) {
    const u = left + ((i + 0.5) * w) / cols;
    p.box(u, 0.65, 0.201, w / cols - 0.324, 1.54, 0.104, shadow);
    p.box(u, 0.781, 0.266, w / cols - 0.52, 1.29, 0.064, shell);
  }
}

function signage(f, p, x, y, z, w, h, stack) {
  const q = stack ? 0.58 : 1;
  p.box(x, y - 0.102, z - 0.107, w + 0.222, h + 0.204, 0.211, white);
  const width = stack ? w : w * 0.57;
  const a = x - (w - width) / 2;
  p.box(a, y + h * (1 - q), z, width, h * q, 0.089, red);
  letters(f, p, a, y + h * (1 - 0.73 * q), z + 0.063, width * 0.89, h * q * 0.461, "Benjamin Moore", white);
  if (stack) {
    p.box(x, y, z, w, h * (1 - q), 0.091, blue);
    letters(f, p, x, y + h * 0.138, z + 0.064, w * 0.9, h * 0.173, "City Paint & Supply", white);
  } else {
    const b = x + 0.5 * width;
    p.box(b, y, z, w - width, h, 0.091, blue);
    letters(f, p, b, y + h * 0.523, z + 0.065, (w - width) * 0.84, h * 0.332, "City Paint", white);
    letters(f, p, b, y + h * 0.131, z + 0.065, (w - width) * 0.84, h * 0.316, "& Supply", white);
  }
}

function hanging(f, p) {
  const x = 26.47;
  p.box(x, 14.16, 0.16, 0.235, 6.374, 0.28, bronze);
  p.box(x, 20.34, 2.71, 0.14, 0.159, 5.83, bronze);
  const side = pivot(p, x, 0, -Math.PI / 2);
  rail(side, -3.4, 16.81, 0, 20.431, 0, 0.132, 0.149, bronze);
  for (const d of [1.03, 5.14]) p.box(x, 19.327, d, 0.121, 1.016, 0.101, bronze);
  p.box(x, 15.544, 3.073, 0.462, 3.917, 5.12, gray);
  for (const k of [-1, 1])
    signage(f, pivot(p, x, 3.073, (k * Math.PI) / 2), 0, 15.746, 0.312, 4.95, 3.54, true);
}

// Three small display ladders, in descending height. The rails run up
// from the sidewalk on both sides of the top cap.
function ladder(f, p, x, h, finish) {
  const d = 1.07,
    base = ground(f, x, d),
    n = Math.floor(h / 0.86);
  for (const k of [-1, 1]) {
    const q = pivot(p, x + k * 0.718, d, -Math.PI / 2);
    for (const s of [-1, 1]) rail(q, s * 0.829, base, s * 0.119, base + h, 0, 0.091, 0.104, 0xafb0ab);
  }
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    p.box(x, base + t * h, d + 0.829 - t * 0.71, 1.5, 0.124, 0.258, gray);
  }
  p.box(x, base + h - 0.1, d, 1.69, 0.238, 0.57, finish);
}

function front(f, p) {
  const y = ground(f, 30.61),
    d = 3.861;
  // The glass beside the ladders turns into the entry. The photo places
  // its back jamb just left of the off-centre door at 1149.
  f.recess = arcade(f, 9.34, [
    [-Infinity, 28.43, 0],
    [28.43, 33.92, d],
    [33.92, Infinity, 0],
  ]);
  for (const a of [28.43, 33.92]) p.box(a, -0.109, 0.102 - d / 2, 0.144, 9.5, d + 0.332, walnut);
  p.box(31.175, 9.299, 0.022 - d / 2, 5.656, 0.154, d + 0.303, white);
  p.box(31.175, -0.108, 0.103 - d / 2, 5.586, y + 0.132, d + 0.439, gray);
  const inner = pivot(p, 0, -d, 0);
  inner.box(31.175, y, 0.066, 5.45, 9.289 - y, 0.074, white);
  door(f, inner, 30.73, 3.087, 6.94, white, 0.186, y);
  letters(f, inner, 30.73, 8.053, 0.283, 2.57, 0.884, "1149", bronze);
  const inset = d - 0.144;
  const side = pivot(p, 28.43, 0, Math.atan2(inset, 0.302));
  const length = Math.hypot(inset, 0.302);
  side.box(length / 2, y, -0.11, length, 9.36 - y, 0.288, walnut);
  windowCase(f, side, 0.078, length, 1, 2);
  windowCase(f, p, 0.32, 19.84, 5, 2);
  windowCase(f, p, 20.94, 28.23, 2, 2);
  windowCase(f, p, 34.12, f.w - 0.052, 2, 2);
  p.box(20.402, -0.11, 0.172, 1.16, 9.552, 0.43, walnut);
  for (const a of [0.178, 19.753, 20.942, 28.352, 34.05, f.w - 0.12])
    p.box(a, 0.218, 0.216, 0.224, 9.177, 0.242, walnut);
  cornice(f, p, f.w);
  signage(f, p, 19.879, 10.836, 0.522, 17.047, 2.616, false);
  hanging(f, p);
  if (f.fine) {
    for (const x of [3.39, 7.38, 11.29, 15.18, 19.06, 23.09, 27.1, 31.15, 35.27, 39.3]) {
      p.box(x, 16.613, 1.43, 0.074, 0.074, 1.64, bronze);
      p.column(x, 16.359, 2.195, 0.101, 0.315, bronze);
      p.column(x, 16.238, 2.195, 0.372, 0.19, bronze);
    }
    // Swatches and cans in the left display. Keep the intermediate shelf
    // behind the mullions and leave the view through the upper glass open.
    for (const x of [6.155, 10.09, 13.98, 17.803]) {
      p.box(x, 4.461, 0.269, 3.53, 0.132, 0.113, gray);
      for (let j = 0; j < 4; j++) {
        const u = x + (j - 1.5) * 0.845;
        p.box(u, 4.62, 0.255, 0.662, 0.851, 0.079, white);
        p.box(u, 4.795, 0.316, 0.665, 0.506, 0.051, [red, blue, 0xe6bf4b, 0x4b7064][j]);
      }
    }
    for (const [x, h] of [
      [27.25, 5.63],
      [25.27, 4.63],
      [23.28, 3.68],
    ])
      ladder(f, p, x, h, 0xdea637);
  }
  plant(f, p);
}

// 42 high laser returns over the pale rectangle near the sidewalk give
// a top at 20 feet. The front roof falls toward the back of the shop.
function plant(f, p) {
  const at = roofAt(f),
    h = at(18.93, 13.06),
    low = at(18.93, 17.27),
    high = at(18.93, 8.91);
  if (![low, high, h].every(Number.isFinite) || Math.abs(h - 16) > 0.77 || high >= 19.6) return;
  p.box(18.93, low - 0.08, -13.06, 4.56, high - low + 0.53, 7.77, bronze);
  p.box(18.93, high + 0.39, -13.06, 5.25, 19.91 - high - 0.39, 8.48, 0xbebdb4);
  p.box(18.93, 19.836, -13.06, 5.346, 0.204, 8.594, white);
  p.column(18.57, 20.024, -10.72, 2.559, 0.133, bronze);
  if (f.fine) {
    for (let j = -4; j <= 4; j++)
      p.box(18.57, 20.151, -10.72 + j * 0.244, 2.31 - 0.064 * j * j, 0.061, 0.083, gray);
    p.column(18.57, 20.191, -10.72, 0.612, 0.141, 0x858883);
  }
}

function exterior(f, p) {
  if (f.front) front(f, p);
  else if (facing(f, 114, 1.5)) {
    clapboards(f, p, 0, shell, walnut);
    cornice(f, p, 15.46);
    windowCase(f, p, 0.081, 4.65, 2, 2);
    signage(f, p, 9.56, 10.067, 0.555, 7.56, 3.85, true);
  } else if (f.base > 15 && facing(f, 192)) {
    for (const x of [6.31, 14.66, 24.39, 32.776])
      light(f, p, x, 2.36, 2.81, 4.902, { frame: white, kind: 0, rows: 2, sill: gray });
    band(f, p, f.h - 0.38, 0.487, 0.721, bronze);
  } else if (facing(f, 102) && f.h > 25) {
    for (const x of [6.12, 14.512])
      light(f, p, x, 18.517, 2.91, 5.037, { frame: white, kind: 0, rows: 2, sill: gray });
    band(f, p, f.h - 0.39, 0.441, 0.713, bronze);
  }
  return true;
}
