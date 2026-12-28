// Harvard Legal Aid Bureau, 23 Everett Street. Survey feet from the
// left end of the porch. The east side and the later west extension
// have different openings, trim and eave heights.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { arched, archTrim } from "../district-stonework.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { local, slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const boards = 0xe3c185, cream = 0xeee6d0, white = 0xf9f5e9, shadow = 0xc5b79b;
const black = 0x242527, leaf = 0x333538, louver = 0x3d3e40, brick = 0x905046;
const granite = 0xaea699, metal = 0x817e76, slate = 0x737477;

export const studies = {
  9648: site(9648, "Harvard Legal Aid Bureau · 23 Everett Street", "wood", boards,
    slate, 3, 182.468, 16.34, {
      minW: 1.35, minH: 2.59, groundSection: true, seams: true, openRoof: stairs,
    }),
};

const near = (a, b) => Math.abs(a - b) < 0.051;
const enclosed = f => near(f.h + f.base, 16.43) || f.h + f.base < 6.04;

// The porch and stairs are solid to grade in the 2010 model. Unmask
// the porch only with the two treads and two sloping faces identified.
function stairs(frames, roof) {
  const front = frames.find(({ f }) => f.front)?.f;
  if (!front || !near(front.w, 16.34) || !near(front.bearing, 182.468) || !roof) return;
  const low = frames.map(({ f }) => f).filter(enclosed);
  if (low.length !== 9 || low.filter(f => near(f.h + f.base, 16.43)).length !== 5
    || !low.some(f => near(f.w, 7.77) && near(f.h, 3.05))) return;
  const corners = [[16.34, 5.96, 0], [24.27, 5.96, 0], [16.34, 5.96, 1.62],
    [24.27, 5.96, 1.62], [16.5, 3.05, 9.03], [24.27, 3.05, 9.03]];
  function index(v) {
    const point = local(front, ...v);
    return corners.findIndex(q => q.every((a, i) => near(a, point[i])));
  }
  const caps = roof.filter(t => t.every(v => v[2] < 7));
  if (caps.map(t => t.map(index).sort().join("")).sort().join("/") === "012/123/234/345") return caps;
}

function light(f, p, x, y, w, h, shutters = false, head = false, casing = cream) {
  p.box(x, y - 0.182, 0.132, w + 0.76, h + 0.487, 0.377, casing);
  panel(p, x, y - 0.082, 0.349, w + 0.279, h + 0.228, black);
  p.glass(x, y, 0.397, w, h, 0);
  panel(p, x, y + h / 2 - 0.088, 0.454, w + 0.097, 0.172, black);
  p.box(x, y - 0.306, 0.245, w + 0.931, 0.215, 0.621, white);
  if (head) {
    p.box(x, y + h + 0.253, 0.201, w + 0.893, 0.843, 0.453, cream);
    p.box(x, y + h + 0.914, 0.251, w + 1.384, 0.272, 0.711, white);
    p.box(x, y + h + 1.185, 0.341, w + 1.887, 0.156, 0.91, metal);
  }
  if (shutters) for (const s of pair) {
    const u = x + s * (0.745 * w + 0.147);
    p.box(u, y - 0.113, 0.319, w * 0.463, h + 0.281, 0.277, black);
    if (f.fine) for (let a = y + 0.195; a < y + h - 0.073; a += 0.285)
      if (Math.abs(y + h / 2 - a) > 0.116) panel(p, u, a, 0.485, w * 0.364, 0.079, louver);
  }
  if (f.dist > (f.mobile ? 153 : 223)) return;
  for (const a of pair) panel(p, x + a * w / 6, y, 0.457, 0.076, h, black);
  for (const k of [0.25, 0.75]) panel(p, x, y + h * k, 0.483, w, 0.086, black);
}

function eaves(p, w, h) {
  p.box(w / 2, h - 1.754, 0.106, w + 0.326, 1.363, 0.449, cream);
  p.box(w / 2, h - 0.655, 0.411, w + 1.799, 0.385, 1.348, shadow);
  p.box(w / 2, h - 0.431, 0.566, w + 2.658, 0.47, 1.641, white);
  p.box(w / 2, h - 0.018, 1.154, w + 2.938, 0.214, 0.777, cream);
}

function pilaster(p, x, y, h) {
  p.box(x, y, 0.213, 1.029, h - y - 1.19, 0.559, cream);
  p.box(x, h - 2.335, 0.342, 1.314, 0.216, 0.608, white);
  p.box(x, h - 1.932, 0.419, 1.539, 0.306, 0.923, cream);
}

function lattice(f, p, x, w) {
  p.box(x, -0.432, 0.051, w, 4.798, 0.222, 0x544436);
  for (let i = 0; i < 2; i++) p.box(x, i * 3.598 + 0.127, 0.212, w, 0.525, 0.418, cream);
  for (const u of centres(3, x, (w - 0.521) / 2)) p.box(u, 0.31, 0.194, 0.541, 3.982, 0.429, white);
  if (f.dist >= (f.mobile ? 182 : 291)) {
    panel(p, x, 0.612, 0.212, w - 0.83, 3.131, 0xb69a70);
    return;
  }
  for (let u = x - w / 2 + 0.553; u < x + w / 2 - 0.379; u += 0.403)
    panel(p, u, 0.596, 0.233, 0.176, 3.225, boards);
  for (let y = 0.693; y < 3.72; y += 0.375)
    panel(p, x, y, 0.253, w, 0.169, boards);
}

function balustrade(f, p, x, y, a, b, z, painted = true) {
  const tint = painted ? white : black;
  const n = Math.round((a - x) / (painted ? 0.321 : 0.409));
  for (const h of [0.251, 3.247]) rail(p, x, y + h, a, b + h, z,
    painted ? 0.244 : 0.105, painted ? 0.434 : 0.123, tint);
  for (const [u, v] of [[x, y], [a, b]]) {
    const w = painted ? 0.49 : 0.211;
    p.box(u, v - 0.451, z, w, 4.081, w, tint);
    if (painted) p.box(u, v + 3.572, z, 0.659, 0.141, 0.659, cream);
  }
  for (let j = 1; j < n; j++) {
    const u = x + (a - x) * j / n, v = y + (b - y) * j / n;
    if (f.dist < (f.mobile ? 154 : 254))
      p.box(u, v + 0.204, z, painted ? 0.134 : 0.076, 3.021, 0.134, tint);
    else panel(p, u, v + 0.181, z + 0.042, painted ? 0.153 : 0.098, 3.078, tint);
  }
}

function porch(f, p) {
  // Back the newly visible wall with siding and a separate door frame.
  p.box(19.951, -0.487, -8.495, 40.278, 17.117, 0.482, boards);
  const q = offset(p, 0, 0, -8.213);
  if (f.fine) for (let j = 0; j < 23; j++) panel(q, 20, 4.676 + j * 0.439, 0.053, 39.95, 0.066, 0xc2a66f);
  for (const u of [8.213, 32.686]) light(f, q, u, 6.895, 3.209, 6.704, true, true);
  const a = offset(q, 20.359, 0, 0);
  a.box(0, 4.672, 0.223, 8.84, 9.505, 0.812, cream);
  a.box(0, 4.788, 0.609, 6.084, 8.391, 0.314, black);
  for (const s of pair) {
    const x = s * 1.477;
    a.box(x, 4.718, 0.833, 2.827, 8.413, 0.229, leaf);
    a.glass(x, 7.075, 0.992, 2.211, 5.291, 1);
    panel(a, x, 5.158, 1.001, 2.017, 1.321, black);
    panel(a, x, 5.325, 1.058, 1.714, 0.987, louver);
    a.box(s * 0.367, 7.069, 1.104, 0.115, 0.922, 0.216, 0xc8ab70);
    a.box(s * 3.646, 4.668, 0.529, 0.606, 8.932, 0.639, white);
  }
  a.box(0, 13.578, 0.693, 9.432, 0.443, 0.927, white);
  a.box(0, 13.938, 0.845, 10.357, 0.277, 1.231, cream);
  if (f.fine) a.sign(0, 13.257, 0.912, 1.032, 0.559, "23", null, black);

  p.box(19.957, 4.151, -4.032, 40.056, 0.579, 8.692, cream);
  p.box(19.957, 4.634, -4.067, 40.173, 0.152, 8.842, shadow);
  p.box(19.957, 14.476, -4.122, 40.5, 1.963, 8.985, cream);
  eaves(p, 39.92, 16.425);
  for (const u of [0.312, 15.853, 24.921, 39.612]) {
    p.column(u, 4.893, -0.173, 0.611, 9.203, white);
    p.box(u, 4.711, -0.173, 0.901, 0.613, 0.906, cream);
    p.box(u, 13.89, -0.173, 0.914, 0.606, 0.916, cream);
    p.column(u, 13.66, -0.173, 0.841, 0.299, white);
  }
  for (const [u, v] of [[0.322, 15.718], [25.062, 39.603]]) {
    balustrade(f, p, u, 4.761, v, 4.761, -0.138);
    lattice(f, p, (u + v) / 2, v - u + 0.83);
  }
  for (const s of pair) {
    const t = corner(p, s > 0 ? 39.92 : 0, -4.121, s);
    lattice(f, t, 0, 8.497);
    if (s > 0) balustrade(f, t, -3.921, 4.774, 3.873, 4.774, -0.274);
    eaves(offset(t, -4.179, 0, 0), 8.362, 16.429);
  }
}

function staircase(f, p) {
  const x = 20.386, w = 8.675;
  p.box(x, -0.481, 0.771, w, 5.147, 1.678, cream);
  for (let i = 0; i < 9; i++) {
    const y = 4.665 - (i + 1) * 0.494;
    p.box(x, -0.458, 2.047 + i * 0.985, w, y + 0.45, 1.048, cream);
    p.box(x, y - 0.052, 2.127 + i * 0.985, w + 0.126, 0.164, 1.109, 0xd8cdb7);
  }
  const a = corner(p, 0, 0, -1);
  for (const s of pair) {
    const d = -x + s * 4.229;
    rail(a, 1.293, 4.213, 10.412, -0.349, d, 0.977, 0.397, white);
    balustrade(f, a, 1.142, 4.708, 10.121, 0.21, d);
    rail(a, 0.058, 7.997, 1.226, 7.997, d, 0.244, 0.431, cream);
  }
}

function ramp(f, p) {
  // The separate City deck is L-shaped. Follow it back along the west wall.
  p.box(-6.096, 0.076, -6.631, 12.502, 4.526, 5.028, cream);
  p.box(-6.096, 4.53, -6.631, 12.828, 0.241, 5.317, granite);
  balustrade(f, p, -12.224, 4.71, -0.066, 4.71, -4.059, false);
  const a = corner(p, -10.124, 0, -1);
  rail(a, -28.597, 3.282, -9.021, 4.589, 0, 0.341, 4.91, granite);
  a.form([[-28.579, -0.131], [-9.017, -0.131], [-9.017, 4.537], [-28.579, 3.144]], 2.276, cream);
  p.box(-10.137, -0.357, -28.42, 4.635, 3.614, 0.228, cream);
  balustrade(f, a, -28.417, 3.442, -9.067, 4.703, 2.304, false);
  balustrade(f, a, -9.067, 4.703, -4.124, 4.703, 2.304, false);
  for (const u of [-12.109, -6.385, -0.079])
    p.box(u, 0.157, -3.939, 0.644, 4.297, 0.483, white);
}

function gable(p, w, x, y, rise) {
  const small = w < 7;
  for (const u of [0, w]) {
    const end = u + Math.sign(u - x) * 0.927;
    const low = y - rise * 0.927 / Math.abs(x - u);
    const t = small ? 0.495 : 1.019;
    rail(p, x, y + rise - t / 2, end, low - t / 2, 0.362, t, 1.051, cream);
    rail(p, x, y + rise - 0.161, end, low - 0.161, 0.621, 0.417, 1.161, white);
    rail(p, x, y + rise + 0.101, end, low + 0.101, 0.593, 0.161, 1.334, slate);
  }
}

function east(f, p) {
  const w = f.w;
  for (const u of [4.782, 16.131, 27.921]) {
    light(f, p, u, 6.831, 3.546, 6.789, true);
    if (u === 16.131) {
      // The middle opening at the upper storey is boarded in.
      for (const s of pair) {
        p.box(u + 1.818 * s, 18.022, 0.119, 0.272, 6.883, 0.275, cream);
        p.box(u, 21.318 + 3.248 * s, 0.119, 3.913, 0.292, 0.276, cream);
      }
    } else light(f, p, u, 18.217, 3.379, 6.354, true);
    p.glass(u, 0.542, 0.271, 2.797, 1.983, 1);
  }
  for (const x of [13.185, 19.584]) {
    arched(p, x, 32.01, 0.227, 1.942, 0.759, 27.047, cream);
    arched(p, x, 32.01, 0.277, 1.587, 0.398, 27.402, black);
    archTrim(p, x, 32.01, 0.32, 1.656, 0.474, 0.224, white);
    p.glass(x, 27.571, 0.334, 2.846, 4.408, 0);
    panel(p, x, 29.849, 0.416, 2.929, 0.147, black);
    p.box(x, 26.931, 0.168, 4.093, 0.247, 0.537, white);
  }
  gable(p, w, 16.871, 27.771, 9.603);
  for (const x of [0.52, w - 0.52]) {
    pilaster(p, x, 3.222, 27.77);
    eaves(offset(p, x - 0.937, 0, 0), 1.874, 27.779);
  }
}

function upper(f, p) {
  const a = offset(p, 0, 0, -8.312);
  eaves(offset(a, -1.17, 0, 0), 43.708, 27.765);
  for (const u of [8.334, 32.339]) light(f, a, u, 18.366, 3.642, 6.23, true, true);
  for (const u of [-0.765, 42.017]) pilaster(a, u, 3.101, 27.767);
  for (const x of [0.761, 39.218]) {
    a.column(x, 16.123, 0.317, 0.291, 9.914, cream);
    rail(corner(a, x, 0, -1), 0.327, 25.948, 1.391, 27.554, 0, 0.263, 0.304, cream);
  }
  const q = offset(p, 20.911, 0, -4.832);
  q.box(0, 17.051, 0.159, 10.602, 7.82, 0.579, cream);
  for (const x of [-2.185, 2.185]) light(f, offset(q, 0, 0, 0.366), x, 17.792, 3.731, 6.194);
  for (const s of pair) {
    const t = corner(q, 5.257 * s, -1.693, s);
    light(f, t, 0, 17.798, 2.119, 6.178);
    t.box(0, 24.569, 0.144, 4.683, 0.586, 0.883, white);
  }
  q.box(0, 24.382, 0.237, 11.328, 0.644, 1.126, white);
  q.box(0, 24.893, 0.498, 11.876, 0.234, 1.384, metal);
  for (const [x, z] of [[10.213, -10.176], [24.154, -9.902]]) {
    const t = offset(p, x, 0, z);
    light(f, t, 3.382, 28.943, 3.267, 3.163);
    gable(t, 6.561, 3.49, 31.546, 4.082);
  }
  p.box(9.745, 34.597, -24.471, 3.162, 6.578, 3.259, brick);
  p.box(9.745, 40.847, -24.471, 3.457, 0.413, 3.566, 0x7e453a);
  p.box(9.745, 41.212, -24.471, 3.526, 0.394, 3.631, brick);
  p.box(9.745, 41.59, -24.471, 3.604, 0.184, 3.733, metal);
}

function wing(f, p) {
  const w = f.w, y = f.h;
  if (f.base > 0) {
    if (near(f.base, 19.05) && w > 20) {
      for (const u of centres(4, w / 2, 6.983)) light(f, p, u, 0.503, 3.15, 6.264);
      eaves(p, w, y);
    } else if ((near(f.base, 30.37) || near(f.base, 30.39)) && w > 20) {
      for (const u of centres(3, w / 2, w / 3.25))
        for (const x of centres(2, u, 3.157)) light(f, p, x, 0.577, 2.468, 4.631);
      p.box(w / 2, y - 0.419, 0.331, w + 1.98, 0.53, 1.312, cream);
    } else if (near(f.base, 29.55) && w > 35) {
      for (const u of centres(5, w / 2, 7.328)) light(f, p, u, 1.712, 3.042, 5.758);
      eaves(p, w, y);
    } else if (f.base > 39 || f.h + f.base > 43) {
      f.kind = "metal";
      f.tone = metal;
    }
    return;
  }
  if (w < 4.012) return;
  p.box(w / 2, -0.531, 0.068, w, 4.16, 0.267, brick);
  p.box(w / 2, 3.334, 0.184, w + 0.296, 0.462, 0.535, cream);
  if (near(w, 33.47) && near(y, 27.77)) {
    east(f, p);
    return;
  }
  eaves(p, w, y);
  for (const x of [0.45, w - 0.45]) pilaster(p, x, 3.734, y);
  if (near(y, 25.45) && w < 8) {
    light(f, p, w / 2, 9.084, 3.156, 3.103, false, true);
    light(f, p, w / 2, 17.584, 2.925, 5.868);
  } else if (near(y, 25.45)) {
    for (const x of [8.413, 22.779]) {
      for (const u of centres(2, x, 3.628)) {
        light(f, p, u, 6.014, 2.984, 5.723, false, true);
        light(f, p, u, 17.219, 2.984, 5.732);
      }
      for (const u of [x - 4.133, x + 4.133]) p.box(u, 17.123, 0.279, 0.768, 5.905, 0.388, black);
    }
  } else if (w > 7.461) {
    const n = w > 45 ? 6 : w > 28 ? 3 : 1;
    for (const x of centres(n, w / 2, w / n)) {
      const group = w > 28 && w < 39 && near(y, 29.08);
      for (const u of group ? centres(2, x, 3.899) : [x]) {
        light(f, p, u, 6.728, 3.123, 6.376);
        if (y > 21) light(f, p, u, 18.288, 3.123, 6.255);
      }
      p.glass(x, 0.497, 0.292, 2.834, 1.955, 1);
    }
  }
}

export function draw(f, p) {
  if (enclosed(f)) f.omit = true;
  if (f.front) {
    porch(f, p);
    staircase(f, p);
    ramp(f, p);
    upper(f, p);
    slateRoof(f, p, 0.481, 0x5a595c, 0x888786, 26.583);
  } else if (!enclosed(f)) wing(f, p);
  return true;
}
