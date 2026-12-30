// The timber route, the stone field, and the bridge share the axes
// of the original north face of 514. Positive x runs towards Shop.
import { chair } from "./chair.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";

export const courtRails = new Map([
  [16786, [-71357, -23255, -70859, -23134]],
  [16787, [-71457, -23580, -71513, -23360, -70955, -23223]],
]);

const deck = 0xae765b,
  side = 0x83513e,
  dark = 0x704433,
  iron = 0x534f49;
const sat = (t) => Math.min(1, Math.max(0, t));
const mix = (a, b, t) => a + (b - a) * sat(t);
const X = 1.034,
  Z = 0.766;
const minX = -67.63,
  maxX = 101.92,
  exit = 78.63;
const left = 26.52,
  right = 78.39,
  back = 6.622,
  front = 36.295;
const edge = (x) => 21.796 - 0.0068 * x,
  north = (x) => 28.303 - 0.0047 * x;
// Short shoulders stop at the two outside corners of Grade VIII
// and Music. Never send a board across either wall.
const eighth = (x) => 23.918 + (x + 56.21) * 0.0184;
const music = (x) => 27.212 + (x + 16.36) * 0.0006;
const inner = (z) => 0.906 + 0.01533 * (z + 0.92);

// The 2021 deck slopes down to the east. The City terrain is coarser
// than the court and sometimes higher than the deck. Bring the two
// together smoothly, including when terrain is switched off.
export function courtHeight(x, z, ground) {
  let y = x < 16 ? 1.61 + (x - 16) * 0.0158 : 1.61 + 0.016 * Math.max(0, x - 76);
  if (x > left && x < right && z > back && z < front) {
    const dip = (a, b) => Math.max(0, 1 - Math.hypot((x - a) / 17.37, (z - b) / 13.25));
    y -= 0.192 * Math.max(dip(38.82, 19.95), dip(65.4, 20.624));
  }
  if (z > 37) y += 0.095 * sat((z - 37) / 11);
  const skin = ground + 0.399;
  const surface = (skin + y + Math.hypot(skin - y, 0.112)) * 0.5;
  const t = Math.min((x - minX) / 8.45, (exit - z) / 13, (maxX - x) / 5.25);
  return mix(skin, surface, t);
}

function aboard(x, z) {
  if (x < minX || x > maxX || z < -0.812 || z > exit) return false;
  if (x < 1.287 && x < inner(z))
    return z >= (x < -56.21 ? eighth(x) : edge(x)) && z <= (x > -16.36 ? music(x) : north(x));
  if (z < 6.422) return true;
  if (x > 81.282) return false;
  if (x < 23.226) return z < 27.38;
  if (z <= 40.784) return true;
  return x <= 33.213;
}

// Irregular flags like the ones around the tree. Clip each stone
// against the bisectors of its neighbours and leave a narrow joint.
let flags;
function stones() {
  if (flags) return flags;
  const count = 19,
    rows = 11,
    w = (right - left) / count,
    d = (front - back) / rows;
  let seed = 514;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const centers = Array.from({ length: rows }, (_, j) =>
    Array.from({ length: count }, (_, i) => [
      left + (i + 0.15 + rand() * 0.7) * w,
      back + (j + 0.15 + rand() * 0.7) * d,
    ]),
  );
  const result = [];
  const colors = [0xbab7aa, 0xb6b5af, 0xc6bda8, 0xbebdb3, 0xaba99e, 0xb1b1a8, 0xc7bba4, 0xb1afa3];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const [x, z] = centers[j][i];
      let poly = [
        [left, back],
        [right, back],
        [right, front],
        [left, front],
      ];
      for (let b = Math.max(j - 2, 0); b <= Math.min(j + 2, rows - 1); b++)
        for (let a = Math.max(i - 2, 0); a <= Math.min(i + 2, count - 1); a++) {
          if (a === i && b === j) continue;
          const [u, v] = centers[b][a];
          const test = ([l, r]) => (l - (x + u) / 2) * (u - x) + (r - (z + v) / 2) * (v - z);
          const next = [];
          for (let k = 0; k < poly.length; k++) {
            const p = poly[k],
              q = poly[(k + 1) % poly.length],
              s = test(p),
              t = test(q);
            if (s <= 0) next.push(p);
            if (s <= 0 !== t <= 0) next.push([mix(p[0], q[0], s / (s - t)), mix(p[1], q[1], s / (s - t))]);
          }
          poly = next;
        }
      // The real flags have broken corners and uneven seams. Work
      // inside each cell so no two raised faces can overlap.
      const flake = [];
      for (let k = 0; k < poly.length; k++) {
        const [a, b] = poly[k],
          [u, v] = poly[(k + 1) % poly.length];
        const size = Math.hypot(u - a, v - b);
        const point = (t, cut) => {
          const l = mix(a, u, t),
            r = mix(b, v, t);
          flake.push([mix(l, x, cut), mix(r, z, cut)]);
        };
        if (size < 0.27) point(0.5, 0.019);
        else {
          point(Math.min(0.224, (0.041 + rand() * 0.163) / size), 0.013);
          if (size > 1.228) point(0.284 + rand() * 0.421, 0.013 + rand() * 0.041);
          point(1 - Math.min(0.224, (0.041 + rand() * 0.161) / size), 0.013);
        }
      }
      result.push([flake, colors[Math.floor(rand() * colors.length)]]);
    }
  flags = result;
  return result;
}

function surface(f, p, height) {
  const top = (pts, tint, lift = 0) =>
    p.form(
      pts.map(([x, z]) => [x, height(x, z) + lift, z]),
      0,
      tint,
      "plan",
    );
  const plate = (x, z, a, b, tint, lift) =>
    top(
      [
        [x, z],
        [a, z],
        [a, b],
        [x, b],
      ],
      tint,
      lift,
    );
  // Do not let grass come through the joints, even with the survey
  // terrain hidden. The lower slab also follows the path at each end.
  const pad = (l, d, r, b) =>
    p.apron(
      [
        [l, d],
        [r, d],
        [r, b],
        [l, b],
      ],
      0x846957,
    );
  // The Illustrated Shop walls sit 2–2.5 ft back from the footprint.
  // Return the board ends to the visible walls on all four sides.
  // Keep the original footprint clearances for walking.
  const passage = 35.367,
    wing = 83.719,
    end = 43.095,
    gable = 8.331;
  pad(1.056, -0.754, wing, 27.38);
  pad(23.194, 27.38, wing, end);
  pad(23.194, end, passage, exit);
  pad(wing, -0.754, maxX, gable);
  // Short strips also follow the curved transition into the footpath.
  function boards(l, d, r, b, across = false) {
    const n = Math.ceil((across ? b - d : r - l) / (f.fine ? 0.458 : 2.591));
    const colors = [deck, 0xb37c63, 0xb47b62, 0xaf775c, 0xae765e, 0xb17b64, 0xb78267];
    for (let j = 0; j < n; j++) {
      const a = j / n,
        k = (j + 1) / n,
        paint = f.fine ? colors[j % colors.length] : deck;
      const x = across ? l : mix(l, r, a),
        v = across ? r : mix(l, r, k),
        z = across ? mix(d, b, a) : d,
        c = across ? mix(d, b, k) : b;
      const gap = f.fine ? 0.021 : 0;
      plate(x, z, across ? v : v - gap, across ? c - gap : c, paint, 0);
      if (f.fine) plate(across ? x : v - gap, across ? c - gap : z, v, c, side, 0);
    }
  }
  boards(1.112, -0.812, 11.52, 6.422);
  boards(11.52, -0.812, 34.211, 6.422);
  boards(34.211, -0.812, 63.131, 6.422);
  boards(63.131, -0.812, maxX, 6.422);
  boards(wing, 6.422, maxX, gable, true);
  boards(1.122, 6.422, left, 17.366);
  boards(1.122, 17.366, left, 27.236);
  boards(23.194, 27.236, left, front, true);
  boards(left, 6.422, right, back, true);
  boards(right, 6.422, wing, front, true);
  boards(23.194, front, wing, end);
  boards(23.194, end, passage, exit, true);
  const rim = [
    [1.39, -0.8],
    [inner(-0.8), -0.8],
    [inner(21.809), 21.809],
    [1.39, 21.809],
  ];
  top(rim, side);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      plate(
        mix(left, right, i / 4),
        mix(back, front, j / 3),
        mix(left, right, (i + 1) / 4),
        mix(back, front, (j + 1) / 3),
        f.fine ? 0x797267 : 0xbcb8aa,
        f.fine ? -0.138 : 0,
      );
    }
  if (f.fine) for (const [pts, tint] of stones()) top(pts, tint, 0.019);
  // The narrow walk behind Music is open again by the parking lot.
  const strip = (l, z, r, d, depth) => {
    const a = height(l, z),
      b = height(r, d);
    p.form(
      [
        [l, a, z],
        [r, b, d],
        [r, b - depth, d],
        [l, a - depth, z],
      ],
      0,
      side,
      Math.abs(l - r) > Math.abs(z - d) ? "wall" : "side",
    );
  };
  for (const [l, r] of [
    [1.1, 7.44],
    [7.44, 15.336],
    [15.336, 23.253],
  ])
    strip(l, 27.232, r, 27.232, 2.35);
  function span(l, r, near, far) {
    const segments = Math.ceil((r - l) / (f.fine ? 0.431 : 2.816));
    for (let j = 0; j < segments; j++) {
      const x = mix(l, r, j / segments),
        a = mix(l, r, (j + 1) / segments),
        s = f.fine ? a - 0.024 : a;
      top(
        [
          [x, near(x)],
          [s, near(s)],
          [s, far(s)],
          [x, far(x)],
        ],
        j % 4 === 0 ? 0x9e694d : 0xa77657,
      );
      if (f.fine)
        top(
          [
            [s, near(s)],
            [a, near(a)],
            [a, far(a)],
            [s, far(s)],
          ],
          dark,
        );
      if (!f.fine || j % 4 === 0) {
        const end = mix(l, r, (j + (f.fine ? 4 : 1)) / segments);
        strip(x, near(x), end, near(end), 1.81);
        strip(x, far(x), end, far(end), 1.81);
      }
    }
  }
  span(minX, -56.21, eighth, north);
  span(-56.21, -16.36, edge, north);
  span(-16.36, 1.13, edge, music);
  strip(-56.21, edge(-56.21), -56.21, eighth(-56.21), 1.81);
  strip(-16.36, music(-16.36), -16.36, north(-16.36), 1.81);
}
// Each span has a rising handrail and one diagonal. The lower boards
// follow the deck rather than the ground below the bridge.
function guards(f, p, height) {
  for (const [x, z, a, d, bays] of [
    [-67.6, 28.62, -16.35, 28.38, 9],
    [-56.21, 22.18, 1.25, 21.78, 10],
    [1.25, 21.78, 0.906, -0.81, 4],
  ]) {
    const length = Math.hypot(a - x, d - z),
      q = pivot(p, x, z, Math.atan2(z - d, a - x)),
      run = length / bays;
    for (let i = 0; i <= bays; i++) {
      const s = i * run,
        t = s + run,
        y = height(...q.point(s, 0));
      q.box(s, y - 0.674, 0, 0.258, 4.037, 0.311, side);
      if (i === bays) continue;
      const h = height(...q.point(t, 0));
      rail(q, s, y + 3.278, t, h + 3.278, 0, 0.336, 0.413, dark);
      rail(q, s, y + 3.48, t, h + 3.48, 0, 0.143, 0.52, 0x915036);
      rail(q, s, y + 0.268, t, h + 0.268, 0, 0.32, 0.261, side);
      if (f.fine) {
        rail(q, s + 0.086, y + 0.317, t - 0.052, h + 3.24, 0, 0.194, 0.184, side);
        for (let k = 1; k < 9; k++) {
          const v = 0.329 + k * 0.319;
          rail(q, s, y + v, t, h + v, -0.114, 0.026, 0.029, iron);
        }
        for (let k = 1; k <= 12; k++) {
          q.box(mix(s, t, k / 13), mix(y, h, k / 13) + 0.428, -0.116, 0.026, 2.713, 0.027, iron);
        }
      }
    }
  }
}

function furniture(f, p, height) {
  const disk = (x, z, r, y, color, steps) => {
    const vertices = Array.from({ length: steps }, (_, j) => {
      const a = x + r * Math.cos((2 * Math.PI * j) / steps),
        b = z + r * Math.sin((2 * Math.PI * j) / steps);
      return [a, height(a, b) + y, b];
    });
    // A fan bends with the court, including at the centre of the drain.
    for (let i = 0; i < steps; i++)
      p.form([[x, height(x, z) + y, z], vertices[i], vertices[(i + 1) % steps]], 0, color, "plan");
  };
  disk(44.575, 24.59, 3.704, 0.066, 0x584639, 32);
  if (f.fine) {
    // The bed is up on the court, too high for a draped soil patch.
    disk(44.575, 24.59, 3.601, 0.081, 0x705541, 32);
    const bark = [0x806048, 0x624935, 0x906c4e, 0x594332, 0x74513a];
    for (let i = 1; i <= 146; i++) {
      const angle = i * 2.399963,
        r = 3.376 * Math.sqrt(i / 146);
      const x = 44.575 + r * Math.sin(angle),
        z = 24.59 + r * Math.cos(angle);
      const d = 0.099 + 0.072 * Math.sin(i * 41);
      const l = d * Math.sin(i * 89),
        b = d * Math.cos(i * 89);
      const chip = (a, c) => [a, height(a, c) + 0.11, c];
      p.form(
        [
          chip(x - l, z - b),
          chip(x + 0.32 * b, z - 0.32 * l),
          chip(x + l, z + b),
          chip(x - 0.403 * b, z + 0.403 * l),
        ],
        0,
        bark[i % bark.length],
        "plan",
      );
    }
  }
  for (const [x, z, r] of [
    [29.812, 9.054, 0.654],
    [73.66, 9.064, 0.654],
    [76.99, 34.476, 0.647],
    [38.822, 19.95, 0.578],
    [65.4, 20.624, 0.568],
  ]) {
    disk(x, z, r, 0.121, 0x71695e, 12);
    disk(x, z, r - 0.09, 0.136, 0x393837, 12);
    if (f.fine)
      for (let i = -2; i <= 2; i++) {
        const a = x + i * 0.162;
        p.box(a, height(a, z) + 0.135, z, 0.062, 0.026, 2 * Math.sqrt((r - 0.083) ** 2 - (a - x) ** 2), 0x8c7966);
      }
  }
  for (const [x, z, turn, palette] of [
    [4.584, 5.71, 1.444, [0x6187a6, 0x405e76, 0x5c8099]],
    [4.381, 13.389, 1.771, [0x9173a4, 0x625075, 0x866c9c]],
  ])
    chair(pivot(p, x, z, turn, height(x, z)), ...palette);
}

export function artsCourt(f, pen) {
  const p = pivot({ ...pen, form: pen.object ?? pen.form }, X, Z, 0),
    ground = (x, z) => f.rise?.(x + X, z + Z) ?? 0,
    height = (x, z) => courtHeight(x, z, ground(x, z));
  surface(f, p, height);
  guards(f, p, height);
  furniture(f, p, height);
  f.walkLevel = (a, b) => {
    const x = a - X,
      z = b - Z;
    if (aboard(x, z)) return height(x, z);
  };
}
