// Reusable measured-space helpers for the two standalone halls. The same
// polygons describe the furniture clearance in the drawings and the walk.
const { sin, cos, PI, min, abs, exp } = Math;
const sides = [-1, 1];
export const span = (n) => Array.from({ length: n }, (_, i) => i);
export function outline(walls, points) {
  points.forEach((p, i) => walls.push([...p, ...points[(i + 1) % points.length]]));
}
export const rectangle = (x, z, w, d) => [
  [x - w / 2, z - d / 2],
  [x + w / 2, z - d / 2],
  [x + w / 2, z + d / 2],
  [x - w / 2, z + d / 2],
];
export const circle = (x, z, r, n = 16) =>
  span(n).map((i) => [x + r * cos((2 * PI * i) / n), z + r * sin((2 * PI * i) / n)]);

// A clipped piece of the builder atlas. Leave a thin, painted bleed
// around the tile so downsampled artwork meets its frame cleanly.
export function paintTile(c, [x, y, w, h], paint) {
  if (!c) return;
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(-3, -3, w + 6, h + 6);
  c.clip();
  paint(w, h);
  c.restore();
}

export function table(walls, x, z, r, chairs, angle = 0) {
  const places = span(chairs).map((i) => {
    const a = angle + (2 * PI * i) / chairs;
    return [x + sin(a) * (r + 0.19), z + cos(a) * (r + 0.19), a];
  });
  outline(walls, circle(x, z, r));
  for (const [u, v, a] of places)
    outline(
      walls,
      rectangle(0, 0, 0.46, 0.5).map(([dx, dz]) => [
        u + dx * cos(a) + dz * sin(a),
        v - dx * sin(a) + dz * cos(a),
      ]),
    );
  return { x, z, r, places };
}

export function drawTable(b, { x, z, r, places }, cafe = false) {
  const { frame, shaft, box } = b;
  const metal = cafe ? 0xb8c3c7 : 0x5e5244,
    wood = cafe ? 0xfbfdfb : 0xd7a975;
  const leg = cafe ? 0.023 : 0.033;
  shaft(
    x,
    0.69,
    z,
    [
      [0, 0.01],
      [0, r, 0.41],
      [0.032, r, 0.53],
      [0.045, r - 0.014, 1.08],
    ],
    wood,
    28,
  );
  for (let i = 0; i < 28; i++) {
    const point = (j) => [
      x + sin((2 * PI * j) / 28) * (r - 0.014),
      0.735,
      z + cos((2 * PI * j) / 28) * (r - 0.014),
      1 - 0.133 * sin((2 * PI * j) / 28),
    ];
    b.quad([x, 0.735, z], point(i), point(i + 1), [x, 0.735, z], wood, 0.96);
  }
  if (cafe)
    shaft(
      x,
      0,
      z,
      [
        [0, 0.26],
        [0.035, 0.26],
        [0.092, 0.1],
        [0.13, 0.055],
        [0.69, 0.055],
      ],
      wood,
    );
  else
    for (const sign of sides) {
      box(x + sign * 0.48, 0.56, z, 0.032, 0.067, 0.88, metal);
      for (const s of sides) box(x + sign * 0.48, 0, z + s * 0.38, 0.038, 0.69, 0.038, metal);
    }
  for (const [u, v, a] of places)
    frame(u, v, a, 1, () => {
      const chair = cafe ? metal : 0xeac086;
      for (const s of sides)
        for (const sign of sides) box(0.2 * s, 0, 0.18 * sign, leg, sign < 0 ? 0.44 : 0.79, leg, chair, 0.84);
      if (cafe) {
        for (let i = -4; i <= 4; i++) box(0, 0.42, i * 0.046, 0.423, 0.012, 0.037, chair);
        for (let i = 0; i < 5; i++) box(0, 0.55 + i * 0.056, 0.195, 0.433, 0.031, 0.016, chair, 1.15);
      } else {
        box(0, 0.42, 0, 0.45, 0.039, 0.42, chair);
        box(0, 0.604, 0.2, 0.458, 0.19, 0.023, chair);
        box(0, 0.79, 0.2, 0.46, 0.012, 0.026, 0xf7dba3);
        for (const s of sides) box(0.186 * s, 0.679, 0.213, 0.014, 0.014, 0.007, metal);
      }
    });
}

// Soft occlusion below chairs and larger pools below tabletops.
// Precompute the sample points once for the baked floor lighting.
export function furnishings(tables, extra = []) {
  const points = [...extra];
  for (const { x, z, r, places } of tables) {
    points.push([x + 0.09, z + 0.12, r * 1.3, 0.58]);
    for (const [u, v] of places) points.push([u, v, 0.392, 0.53]);
  }
  return (x, z) => {
    let k = 1;
    for (const [u, v, r, amount] of points) {
      if (abs(x - u) > 2.5 * r || abs(z - v) > 2.5 * r) continue;
      k *= 1 - amount * exp(-(((x - u) ** 2 + (z - v) ** 2) / (r * r)));
    }
    return k;
  };
}

// Vertex-lit grid for window reflections, shade and the skylight's shadow.
// Use an extra floor plane for the mortar when the tiles have joints.
export function paving(b, w, d, light, { color = 0xe2d2ba, dx = 0.33, dz = 0.33, joint = 0 } = {}) {
  const nx = Math.ceil(w / dx),
    nz = Math.ceil(d / dz),
    width = w / nx,
    length = d / nz;
  if (joint) b.slab(0, -0.001, 0, w, d, 0x876e52);
  const p = (x, z) => [x, 0, z, light(x, z)];
  for (let j = 0; j < nz; j++) {
    const z = -d / 2 + length * j,
      Z = z + length - joint,
      shift = joint * (j % 2) ? width / 2 : 0;
    for (let i = 0; i < (shift ? nx + 1 : nx); i++) {
      const X = min(w / 2, -w / 2 + (i + 1) * width - shift) - joint,
        x = Math.max(-w / 2, -w / 2 + i * width - shift);
      b.quad(p(x, Z), p(X, Z), p(X, z), p(x, z), color, 0.981 + b.random() * 0.038);
    }
  }
}

export function complete(b, { walls, start }) {
  const group = b.finish();
  group.userData = { walls, start };
  return group;
}
