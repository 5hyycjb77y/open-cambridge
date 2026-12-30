// Small rounded structure between the two City WALL records at 25
// Charlestown Avenue. Only the middle part has a surveyed footprint.
// The two end screens are open to the sky, with quite different falls.
import earcut from "earcut";
import { insideRing } from "../footprint.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import snapshot from "./snapshot.json" with { type: "json" };
import profile from "./prison-point-roof.json" with { type: "json" };

const bed = [
  115050, -27401, 115366, -27009, 115384, -27010, 115424, -27046, 115426, -27053, 115422, -27059, 115103, -27450,
  115098, -27453, 115086, -27450, 115045, -27414, 115044, -27409, 115050, -27401,
];
const walls = new Map([
  [6958, ["WALL", profile.end.path]],
  [7139, ["WALL", profile.tower.path]],
  [1879, ["RETWALL", bed]],
]);
export function prisonWall(id, kind, path) {
  const entry = walls.get(id);
  if (!entry || entry[0] !== kind) return false;
  const wall = entry[1];
  return path.length === wall.length && wall.every((x, i) => x === path[i]);
}
const aggregate = 0x9d9386,
  sand = 0xb69c7e,
  dark = 0x393b40,
  coping = 0x595858;

export const prisonPoint = {
  name: "Prison Point · Rounded service building",
  kind: "exposed aggregate",
  tone: aggregate,
  roof: 0x43474a,
  sourcePeak: null,
  sourceDate: null,
  terrace: true,
  screenFinish: true,
  floors: 1,
  bearing: 39.901,
  frontWidth: 23.0723,
  surveyBase: profile.base,
  minW: 3,
  minH: 3,
  // Look across the drive from the path beside the perimeter fence.
  courtView: [11523.84, -2827.36, 11538.35, -2694.79],
  shapeNote:
    "The recessed entrance and curved screens follow a City photograph on file by July 2018. Roof and screen heights are estimated from first laser returns, many classified as vegetation. The doorway details and paved approach are approximate.",
  displayShape,
  draw,
};

const [X, Y, u, v] = profile.wall;
const contour = snapshot[5866][6][0][0];
const local = (p) => {
  const result = [];
  for (let i = 0; i < p.length; i += 2) {
    const a = p[i] / 10 - X,
      b = p[i + 1] / 10 - Y;
    result.push([u * a + v * b, v * a - u * b]);
  }
  return result;
};
const [low, high] = profile.channel;
function deck(z) {
  const [level, front, back] = profile.roof;
  return level + front * Math.max(low - z, 0) + back * Math.max(z - high, 0);
}

// Interpolate just the four new points where the two edges of the
// drainage channel meet the existing sides. Keep the entrance recess.
function roofRing() {
  const q = local(contour);
  function cut(i, z) {
    const [x, a] = q[i],
      [y, b] = q[i + 1];
    return [x + ((z - a) * (y - x)) / (b - a), z];
  }
  return [
    ...q.slice(0, 12),
    cut(11, low),
    cut(11, high),
    ...q.slice(12, 17),
    cut(16, high),
    q[17],
    cut(17, low),
    ...q.slice(18),
  ];
}
const ring = roofRing();
function displayShape(shape, { base }) {
  const old = shape.vertices;
  if (old.length !== 345 || shape.index.length !== 201 || base !== 0) return shape;
  for (let i = 0; i < 23; i++) {
    const j = (i + 1) % 23;
    for (const [at, k, y] of [
      [4 * i, i, 0],
      [4 * i + 1, j, 0],
      [4 * i + 2, j, 14.7],
      [4 * i + 3, i, 14.7],
      [92 + i, i, 14.7],
    ]) {
      if (
        old[3 * at] !== contour[2 * k] / 10 ||
        old[3 * at + 1] !== contour[2 * k + 1] / 10 ||
        old[3 * at + 2] !== y
      )
        return shape;
    }
  }
  const vertices = [],
    index = [],
    norm = u * u + v * v;
  const zones = [[], [], []];
  // The original ring is clockwise in east/north. Pair a floor and a
  // roof point at each turn, then close the floor under each roof band.
  for (let i = 0; i < ring.length; i++) {
    const [s, z] = ring[i],
      x = X + (u * s + v * z) / norm,
      y = Y + (v * s - u * z) / norm;
    vertices.push(x, y, 0, x, y, deck(z));
    const a = 2 * i,
      b = 2 * ((i + 1) % ring.length);
    index.push(b, a, a + 1, a + 1, b + 1, b);
    if (z <= low) zones[0].push(i);
    if (z >= low && z <= high) zones[1].push(i);
    if (z >= high) zones[2].push(i);
  }
  for (const band of zones) {
    const t = earcut(band.flatMap((i) => [vertices[6 * i], vertices[6 * i + 1]]));
    for (let i = 0; i < t.length; i += 3) {
      const a = 2 * band[t[i]],
        b = 2 * band[t[i + 1]],
        c = 2 * band[t[i + 2]];
      index.push(a + 1, b + 1, c + 1, c, b, a);
    }
  }
  return { ...shape, vertices, index };
}

// Parallel polylines with shared, mitred joints. Wall paths are center
// lines. The coping on the building instead turns inward from its edge.
function offset(path, d, loop) {
  const normals = [];
  for (let i = 0; i < path.length - (loop ? 0 : 1); i++) {
    const [x, z] = path[i],
      [a, b] = path[(i + 1) % path.length],
      w = Math.hypot(a - x, b - z);
    normals.push([(b - z) / w, (x - a) / w]);
  }
  return path.map(([x, z], i) => {
    const [a, b] = normals[i - 1] ?? (loop ? normals.at(-1) : normals[0]);
    const [c, e] = normals[i] ?? normals.at(-1);
    const k = d / (1 + a * c + b * e);
    return [x + k * (a + c), z + k * (b + e)];
  });
}
const point = ([x, z], y) => [x, y, z];
function side(face, a, b, ya, yb, topA, topB, tint) {
  face(
    [point(a, ya), point(b, yb), point(b, topB), point(a, topA)],
    0,
    tint,
    Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? "wall" : "side",
  );
}

function screen(p, path, loop, top, tone, building = false) {
  const skin = p.screen ?? p.form;
  const outer = offset(path, building ? 0.021 : 0.5, loop),
    inner = offset(path, building ? -0.49 : -0.5, loop);
  const cap = building ? 0.158 : 0.087,
    shade = building ? coping : sand;
  const bottom = ([, z]) => (building ? deck(z) - 0.06 : -1.91);
  for (let i = 0; i < path.length; i++) {
    const j = (i + 1) % path.length;
    const a = top(...path[i]),
      b = top(...path[j]);
    if (!loop && (i === 0 || j === 0)) side(skin, outer[i], inner[i], bottom(path[i]), bottom(path[i]), a, a, tone);
    if (!loop && j === 0) break;
    // The terrain here falls below the paved court. Continue the same
    // finish to grade around the exposed base of the middle structure.
    if (building) side(skin, outer[i], outer[j], -1.91, -1.91, 0.11, 0.11, tone);
    for (const edge of [outer, inner]) {
      side(skin, edge[i], edge[j], bottom(path[i]), bottom(path[j]), a - cap, b - cap, tone);
      side(p.form, edge[i], edge[j], a - cap, b - cap, a, b, shade);
    }
    p.form([point(outer[i], a), point(outer[j], b), point(inner[j], b), point(inner[i], a)], 0, shade, "plan");
  }
}
function entrances(f, p, tower) {
  // The silver head and dark projecting light in the recess show above
  // the planting. The bottom of that door is hidden in the street view.
  const q = pivot(p, 12.409, -8.224, Math.PI + 0.0085);
  const jamb = 0x777c7a,
    steel = 0x9daba9;
  q.box(0, 1.694, 0.077, 3.537, 7.131, 0.141, dark);
  q.box(0, 1.763, 0.155, 3.17, 6.91, 0.099, 0x53635f);
  for (const x of [-1.674, 1.674]) q.box(x, 1.71, 0.203, 0.164, 7.234, 0.28, jamb);
  q.box(0, 8.756, 0.206, 3.566, 0.188, 0.292, steel);
  q.box(0, 8.952, 0.326, 3.603, 0.082, 0.551, 0xc9cecb);
  q.box(0, 8.891, 0.59, 3.608, 0.126, 0.054, 0x919a93);
  q.box(0, 1.69, 0.292, 3.47, 0.099, 0.497, jamb);
  q.box(0.22, 10.283, 0.09, 0.48, 0.61, 0.161, dark);
  q.box(0.22, 10.633, 0.439, 0.239, 0.163, 0.795, jamb);
  q.box(0.22, 10.108, 0.81, 0.734, 0.698, 0.436, 0x5e3832);
  q.box(0.22, 10.03, 0.847, 0.58, 0.102, 0.319, 0xc7a675);
  if (f.dist < 155) {
    q.box(0, 1.82, 0.229, 3.076, 1.03, 0.066, jamb);
    q.box(-1.317, 4.82, 0.249, 0.24, 0.74, 0.073, dark);
    q.box(-1.194, 5.05, 0.389, 0.443, 0.101, 0.096, steel);
    q.box(-1.316, 5, 0.307, 0.084, 0.135, 0.181, jamb);
    for (const y of [1.99, 4.99, 8.08]) q.box(1.563, y, 0.229, 0.123, 0.412, 0.165, jamb);
  }
  if (!tower) return;
  // A separate dark rectangle reaches the lawn at the end of the high
  // screen. Set it on the one straight segment, not across the curve.
  const a = local(profile.tower.path),
    [x, z] = a[8],
    [e, d] = a[9];
  const r = pivot(p, (x + e) / 2, (z + d) / 2, Math.atan2(d - z, x - e));
  const y = (f.rise?.(x - 0.6, (z + d) / 2) ?? -0.36) + 0.3;
  r.box(0, y - 0.168, 0.551, 3.461, 7.07, 0.168, 0x413e3e);
  r.box(0, y, 0.639, 3.174, 6.694, 0.085, 0x574d46);
  r.box(0, y + 6.774, 0.635, 3.506, 0.143, 0.249, 0x3d3939);
  r.box(0, y - 0.068, 0.748, 3.487, 0.158, 0.546, 0x898070);
  if (f.dist < 180) {
    r.box(1.231, y + 2.887, 0.694, 0.277, 0.57, 0.081, dark);
    r.box(1.139, y + 3.114, 0.806, 0.494, 0.092, 0.132, jamb);
    r.box(0, y + 0.136, 0.694, 3.096, 0.749, 0.036, 0x655f55);
    for (const v of [0.39, 3.37, 5.8]) r.box(-1.567, y + v, 0.703, 0.138, 0.417, 0.109, 0x4a4643);
  }
}
function draw(f, p) {
  if (!f.front) return true;
  const [a, b] = profile.end.top,
    [m, k] = profile.tower.top;
  screen(p, ring, true, (x, z) => Math.max(deck(z) + 0.21, a * z + b + 0.042), aggregate, true);
  // If a wall moves, let the new survey through and retire its drawing
  // too. The entrance in the building remains independent of the tower.
  const active = (id) =>
    !f.screenWalls || f.screenWalls.some(([n, type, , path]) => n === id && prisonWall(id, type, path));
  const tower = active(7139);
  if (active(6958)) screen(p, local(profile.end.path), false, (x, z) => a * z + b, aggregate);
  if (tower) screen(p, local(profile.tower.path).slice(0, -1), true, (x) => m * x + k, aggregate);
  entrances(f, p, tower);
  if (active(1879)) court(f, p);
  return true;
}
// The light borders between these large panels appear in four flights.
// The middle of the court is about 1.7 feet above the adjacent lawn.
const paving = [0xab9c8a, 0xb0a08c, 0xb3a290, 0xb6a896, 0xa89887, 0xbaab98];
// Lay the panels in openings in the light surround. Even a fraction
// of an inch above the court can cast a dashed line at walking height.
// This plan is fixed by the footprint and retaining wall signatures.
const border = 0xc7b69d;
let inlay;
function courtPanels(plan) {
  const outlines = plan.slice(),
    holes = [],
    panels = [];
  for (let j = 0; j < 10; j++) {
    for (let i = 0; i < (j < 8 ? 8 : 7); i++) {
      const l = 9.07 + i * 5.13,
        r = l + 4.58,
        t = -13.89 - 5.17 * j,
        b = t - 4.615;
      const slab = [
        [l, t],
        [r, t],
        [r, b],
        [l, b],
      ];
      holes.push(outlines.length);
      outlines.push(...slab);
      panels.push([slab, paving[(i * 13 + j * j * 7 + j * i * 3) % paving.length]]);
    }
  }
  const tiles = earcut(outlines.flat(), holes);
  for (let i = 0; i < tiles.length; i += 3) {
    panels.push([tiles.slice(i, i + 3).map((k) => outlines[k]), border]);
  }
  return panels;
}

function court(f, p) {
  const stone = p.screen ?? p.form;
  const pavement = p.pavement ?? stone;
  const planter = local(bed).slice(0, -1);
  const inner = offset(planter, -0.4, true),
    outer = offset(planter, 0.4, true);
  const back = 1.706,
    soil = 3.21;
  // Four transverse edges are visible in the 2018–26 flights. The
  // first returns show the overall descent but blend adjacent treads.
  const head = 46.74,
    run = 1.269,
    far = -71.28,
    near = -57.41;
  const foot = head + 3 * run;
  const street = (f.rise?.(foot, (far + near) / 2) ?? -0.39) + 0.39;
  const level = (i) => back + ((street - back) * i) / 4;
  const tread = (x) => Math.min(4, 1 + Math.floor((x - head) / run));
  const plan = [
    ...local(contour).slice(0, 12),
    [23.015, -10.84],
    [31.3, -10.81],
    [32.41, -11.91],
    [50.42, -11.91],
    [50.42, -56.39],
    [head, -56.39],
    [head, far],
    [-0.22, far],
    outer[8],
    outer[9],
    outer[10],
    outer[0],
    outer[1],
    outer[2],
    outer[3],
    [0.32, -10.792],
  ];
  const edge = plan.flat(),
    bedEdge = outer.flat();
  f.walkLevel = (x, z) => {
    if (x >= head && x < foot && z >= far && z <= near) return level(tread(x));
    return insideRing(edge, x, z) ? back : insideRing(bedEdge, x, z) ? soil : null;
  };
  if (f.dist < 345) {
    inlay ??= courtPanels(plan);
    for (const [path, tone] of inlay)
      pavement(
        path.map((a) => point(a, back)),
        0,
        tone,
        "plan",
      );
  } else {
    pavement(
      plan.map((a) => point(a, back)),
      0,
      border,
      "plan",
    );
  }
  // Only the outer edges need a riser. The rest meet the entrance,
  // the ramped screen and the long planter side.
  for (const i of [12, 13, 14, 15, 16, 18, 19, plan.length - 2]) {
    side(stone, plan[i], plan[i + 1], -1.86, -1.86, back, back, 0x9d907f);
  }
  side(stone, [head, -56.39], [head, near], -1.86, -1.86, back, back, 0x9d907f);
  for (let i = 0; i < 4; i++) {
    const x = head + i * run,
      y = level(i),
      l = level(i + 1);
    side(p.form, [x, near], [x, far], l - 0.018, l - 0.018, y, y, 0x837668);
    if (i === 3) break;
    pavement(
      [
        [x, l, near],
        [x + run, l, near],
        [x + run, l, far],
        [x, l, far],
      ],
      0,
      0xc0b097,
      "plan",
    );
    for (const z of [near, far]) side(stone, [x, z], [x + run, z], -1.86, -1.86, l, l, 0x9d907f);
  }
  p.apron(
    [
      [foot - 0.04, far],
      [60.75, far],
      [60.75, near],
      [foot - 0.04, near],
    ],
    0xc5b79e,
  );
  for (let j = 0; j < planter.length; j++) {
    const k = (j + 1) % planter.length;
    const a = outer[j],
      b = outer[k],
      c = inner[k],
      d = inner[j];
    side(stone, a, b, -1.83, -1.83, 3.325, 3.325, 0x867b6b);
    side(p.form, d, c, soil - 0.02, soil - 0.02, 3.325, 3.325, 0x63584e);
    p.form(
      [a, b, c, d].map((q) => point(q, 3.325)),
      0,
      0xada28c,
      "plan",
    );
  }
  p.form(
    inner.map((q) => point(q, soil)),
    0,
    0x625941,
    "plan",
  );
}
