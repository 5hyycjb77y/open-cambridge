// The Web is the steel climbing frame outside 522. The point cloud
// separates the three rings, even in the areas under the high ropes.
// The ropes sag between the fitted steel members. Their weave is an
// illustration based on the school photographs.
import { disk, rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";

const aluminum = 0xbdc0bc,
  rope = 0xa99e8a,
  green = 0x166451,
  joint = 0xd2d2c8;

export function rod(p, [x, y, z], [a, b, c], d = 0.137, t = aluminum) {
  const span = Math.hypot(a - x, c - z);
  p.box(
    (x + a) / 2,
    (y + b - d) / 2,
    (z + c) / 2,
    Math.hypot(span, b - y),
    d,
    d,
    t,
    Math.atan2(b - y, span),
    Math.atan2(z - c, a - x),
  );
}
function ball(p, [x, y, z], large, near) {
  const r = large ? 0.418 : 0.342;
  if (!near) return p.column(x, y - 0.87 * r, z, 2 * r, 1.74 * r, joint);
  const facet = p.object ?? p.form;
  const rings = [-1, -0.809, -0.309, 0.309, 0.809, 1].map((h) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4,
        d = r * Math.sqrt(1 - h * h);
      return [x + d * Math.cos(a), y + r * h, z + d * Math.sin(a)];
    }),
  );
  for (let j = 1; j < rings.length; j++) {
    const low = rings[j - 1],
      high = rings[j];
    for (let i = 0; i < 8; i++) {
      const n = (i + 1) % 8;
      const side = Math.abs(low[i][0] - low[n][0]) < Math.abs(low[i][2] - low[n][2]);
      facet([low[i], low[n], high[n], high[i]], 0, j > 2 ? joint : aluminum, side ? "side" : "wall");
    }
  }
}
function middle(a, b, t) {
  return a.map((v, i) => v * (1 - t) + t * b[i]);
}
// A rope panel starts and ends on tubes, with a shallow depression
// across its middle. All of the crossings share the same surface.
function net(p, left, right, topLeft, topRight, n, m, sag) {
  const point = (u, v) => {
    const a = middle(left, right, u),
      b = middle(topLeft, topRight, u);
    const q = middle(a, b, v);
    q[1] -= 16 * sag * u * (1 - u) * v * (1 - v);
    return q;
  };
  for (let i = 1; i < n; i++) {
    const u = i / n;
    for (let j = 0; j < 2; j++) rod(p, point(u, j / 2), point(u, (j + 1) / 2), 0.052, rope);
  }
  for (let i = 1; i < m; i++) {
    const v = i / m;
    for (let j = 0; j < 4; j++) rod(p, point(j / 4, v), point((j + 1) / 4, v), 0.054, j % 2 ? 0xbcb4a2 : rope);
  }
}
function web(f, p) {
  const x = -38.77,
    z = -85.71,
    h = (f.rise?.(x, z) ?? 0) + 0.565;
  const r = 4.182,
    t = 2 * r;
  const near = f.fine || f.dist < (f.mobile ? 124 : 238);
  const top = [x, h + 20.514, z];
  ball(p, top, false, near);
  for (let i = 0; i < 4; i++) {
    const q = pivot(p, x, z, (i * Math.PI) / 2);
    const point = (u, y, v) => {
      const [a, b] = q.point(u, v);
      return [a, y === null ? (f.rise?.(a, b) ?? 0) + 0.475 : h + y, b];
    };
    const a = point(-r, null, r),
      b = point(r, null, r);
    const l = point(-t, 5.928, t),
      c = point(0, 5.928, t),
      d = point(t, 5.928, t);
    const j = point(-r, 11.62, r),
      k = point(r, 11.62, r);
    const u = point(-r, 15.109, r),
      v = point(r, 15.109, r);
    for (const [start, end] of [
      [a, b],
      [a, l],
      [a, c],
      [b, c],
      [l, c],
      [c, d],
      [l, j],
      [c, j],
      [c, k],
      [j, k],
      [j, u],
      [u, v],
      [u, top],
    ])
      rod(p, start, end);
    for (const edge of [a, l, c, j, u]) ball(p, edge, edge === l || edge === c, near);
    if (near) {
      for (const u of [-t, 0]) disk(q, u, h + 5.928, t + 0.406, 0.201, 0x373c43, 10);
      net(p, a, b, l, d, 10, 6, 0.303);
      net(p, l, d, j, k, 11, 6, 0.394);
      // Eight green panels with narrow slots between them.
      for (let n = 0; n < 8; n++) {
        const offset = (n - 3.5) * 0.961;
        q.box(offset, h + 11.921, r, 0.748, 2.879, 0.132, green);
        for (const y of [11.628, 14.771]) q.box(offset, h + y, r, 0.108, 0.395, 0.108, aluminum);
      }
      for (const y of [11.941, 14.578]) q.box(0, h + y, r, 7.674, 0.221, 0.142, green);
      // Short suspending lines from the top to the corners of the sling.
      rod(p, middle(u, top, 0.577), middle(u, v, 0.341), 0.049, rope);
      rod(p, middle(v, top, 0.577), middle(u, v, 0.659), 0.049, rope);
    } else q.box(0, h + 11.86, r, 7.81, 2.994, 0.144, green);
  }
  if (near) {
    const y = h + 11.62;
    net(p, [x - r, y, z - r], [x + r, y, z - r], [x - r, y, z + r], [x + r, y, z + r], 10, 10, 0.781);
  }
}

// The spring aerial fixes the octagon west of the Web. The two
// colored cap rails meet at each post of the timber pit.
function gaga(f, p) {
  const x = -71.43,
    z = -78.688,
    r = 10.351,
    s = r * Math.tan(Math.PI / 8);
  const floor = [];
  for (let i = 0; i < 8; i++) {
    const q = pivot(p, x, z, (i * Math.PI) / 4);
    const start = q.point(-s, r);
    floor.push(start);
    const foot = (f.rise?.(...start) ?? 0) + 0.389;
    q.box(-s, foot - 0.389, r, 0.431, 3.25, 0.431, 0x947962);
    q.box(-s, foot + 2.729, r, 0.486, 0.191, 0.498, green);
    for (const [l, a] of i === 0
      ? [
          [-s, -1.756],
          [1.756, s],
        ]
      : [[-s, s]]) {
      const seat = (u) => (f.rise?.(...q.point(u, r)) ?? 0) + 0.381;
      const left = seat(l),
        right = seat(a);
      for (let n = 0; n < 5; n++) {
        const h = n * 0.582 - 0.085;
        rail(q, l, left + h, a, right + h, r, 0.571, 0.168, n % 2 ? 0x927760 : 0x9e856d);
      }
      rail(q, l, left + 2.573, a, right + 2.573, r, 0.176, 0.29, green);
      if (!i) {
        const edge = Math.sign(a + l) * 1.762;
        q.box(edge, seat(edge) - 0.22, r, 0.399, 2.905, 0.379, green);
      }
    }
  }
  p.apron(floor, 0x635b50, true, "asphalt");
}
export function playground(f, p) {
  if (f.dist > 315) return;
  p.apron(
    [
      [-88.755, -97.979],
      [-24.671, -101.914],
      [-12.829, -99.412],
      [-8.237, -94.261],
      [-7.321, -75.871],
      [-10.785, -68.991],
      [-24.712, -68.745],
      [-39.277, -70.315],
      [-53.453, -74.426],
      [-54.178, -55.023],
      [-88.309, -55.164],
    ],
    0xf2d7ae,
    false,
    "bed",
  );
  web(f, p);
  gaga(f, p);
}
