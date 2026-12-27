// 625 Mt Auburn, parcel label 629. Both entrances are on the narrow
// link between the wings. They meet two different floors. The 2021
// scan puts the front walk at 12.5–12.9 ft above the City mesh base.
import { rail } from "../district-stonework.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, flight, letters, light } from "./joinery.mjs";
import { lamp, shrub } from "./shed-parts.mjs";

export const auburnOffice = {
  8198: {
    address: "625 Mt Auburn St",
    kind: "concrete",
    tone: 0xddd9cd,
    use: "office",
    bearing: 173,
    frontWidth: 124.1,
    floors: 3,
    minW: 2.2,
    minH: 7.5,
    requiresTerrain: true,
    surveyBase: 16.938,
    paint: office,
    exteriorNote:
      "625 has two approaches. The higher walk slopes to meet Walk’s street grade. The lower entrance opens to the parking lot. The bridge, canopies and side bays are illustrations. The long sides are partly inferred.",
  },
};

const iron = 0x2c3536,
  mullion = 0x303e40,
  cream = 0xeae7df,
  cap = 0x757d7e,
  gray = 0xc1c3c1,
  concrete = 0xb5ada1;
const landing = 12.89;

// The dark-framed units have short panes above and below a larger
// center light. Small windows form a separate course at parking level.
function bay(f, p, x, low = true, w = 9.24) {
  for (const y of [14.07, 26.48]) {
    light(f, p, x, y, w, 8.54, { cols: 3, frame: mullion, bar: 0.151 });
    if (f.fine) for (const h of [2.92, 6.18]) p.box(x, y + h, 0.258, w, 0.149, 0.12, mullion);
  }
  if (!low) return;
  for (const u of [x - 2.73, x + 2.73]) {
    const sill = Math.max(4.57, ground(f, u) + 0.73);
    if (sill < 6.94) light(f, p, u, sill, 3.74, 8.43 - sill, { frame: mullion });
  }
}

// Two-storey curtain wall. The broad white cross member divides
// the floors, with narrow dark bars continuing to each return.
function screen(f, p, a, b, n, tint = mullion, sill = 12.49) {
  const x = (a + b) / 2,
    w = b - a;
  for (const [y, top] of [
    [sill, 23.21],
    [23.82, 36.06],
  ]) {
    light(f, p, x, y, w, top - y, { frame: tint, cols: n, rows: n > 3 ? 4 : 3, bar: 0.137, kind: 4, z: 0.274 });
  }
  p.box(x, 23.29, 0.164, w + 0.32, 0.45, 0.39, cream);
  for (const u of [a - 0.19, b + 0.19]) p.box(u, sill - 0.35, 0.184, 0.25, 36.6 - sill, 0.38, cream);
}

function coping(f, p) {
  band(f, p, f.h - 0.16, 0.2, 0.36, cap);
  band(f, p, f.h - 1.91, 1.73, 0.15, gray);
  band(f, p, 10.66, 0.36, 0.36, gray);
  if (f.fine) band(f, p, 10.83, 0.23, 0.52, cream);
}

function post(f, p, x, y, d, h) {
  const w = h * 0.45;
  p.box(x, y - 0.29, d, w + 0.09, 0.58, 0.94, iron);
  p.box(x, y + 0.26, d, w, h, 0.79, cream);
  letters(f, p, x, y + h * 0.74, d + 0.434, w * 0.82, h * 0.19, "625", iron);
  if (f.fine)
    for (let i = 0; i < 3; i++)
      p.box(x, y + h * (0.47 - i * 0.086), d + 0.41, w * (0.62 - i * 0.098), 0.053, 0.034, cap);
}

// The ordinary terrain follows the sunken windows below the bridge.
// Keep the surveyed landing level, then ease the ramp down to Walk's
// sidewalk. It is drawn entirely inside the parcel.
function bridge(f, p) {
  const a = -18.94,
    b = -1.88,
    end = 18.42,
    start = -24.62,
    back = -37.56;
  const point = (x, d) => [
    x,
    landing - 0.035 + (ground(f, x, end) - landing + 0.035) * Math.max(0, (d - start) / (end - start)),
    d,
  ];
  const draw = p.object ?? p.form;
  for (const [l, r] of [
    [back, start],
    [start, end],
  ]) {
    const A = point(a, l),
      B = point(b, l),
      C = point(b, r),
      D = point(a, r);
    draw([A, B, C, D], 0, 0xc3bbae, "plan");
    for (const [u, v] of [
      [A, D],
      [B, C],
    ]) {
      draw([u, v, [v[0], v[1] - 1, v[2]], [u[0], u[1] - 1, u[2]]], 0, concrete, "side");
    }
  }
  for (const x of [a + 0.24, b - 0.24]) {
    const side = pivot(p, x, 0, -Math.PI / 2);
    const toe = 11.7;
    for (const [l, r] of [
      [-33.63, start],
      [start, toe],
    ]) {
      const high = (d) => point(x, d)[1];
      for (const [dy, t, c] of [
        [0.14, 0.25, cap],
        [3.33, 0.14, iron],
      ])
        rail(side, l, high(l) + dy, r, high(r) + dy, 0, t, t, c);
      const m = Math.ceil((r - l) / (f.fine ? 0.57 : 4.3));
      for (let j = 0; j < m; j++) {
        const d = l + ((r - l) * j) / m;
        p.box(x, high(d) - 0.07, d, 0.079, 3.41, 0.089, iron);
      }
    }
    for (const d of [-28.3, -12.8, 2.23]) {
      const h = ground(f, x, d) - 0.5;
      p.box(x, h, d, 0.51, point(x, d)[1] - h - 0.26, 1.96, concrete);
    }
  }
  p.apron([
    [-29.36, 11.84],
    [a, 11.84],
    [a, end],
    [b, end],
    [b, 11.84],
    [11.21, 11.84],
    [11.21, 22.41],
    [-29.36, 22.41],
  ]);
  post(f, p, -25.6, ground(f, -25.6, 19.96), 19.96, 6.33);
}

// The two lettered piers and the opening are set back behind the
// projecting diagonal hood. The landing backs both leaves to the jamb.
function frontDoor(f, p) {
  const x = f.w / 2,
    d = 1.83,
    top = 21.27;
  f.recess = arcade(f, top, [[-Infinity, Infinity, d]]);
  p.box(x, landing - 0.88, 0.14, 11.37, 0.88, 4.96, concrete);
  const inner = pivot(p, 0, -d, 0);
  door(f, inner, x, 6.25, 7.22, iron, 0.218, landing + 0.12);
  for (const u of [0.07, f.w - 0.07]) {
    p.box(u, landing - 0.15, -d / 2, 0.19, top - landing + 0.18, d + 0.05, cream);
    lamp(f, inner, u < 1 ? 2.04 : f.w - 1.99, 20.68);
  }
  inner.box(1.59, 14.89, 0.096, 1.87, 4.34, 0.21, cap);
  if (f.fine) for (let i = 0; i < 7; i++) inner.box(1.59, 15.12 + i * 0.547, 0.21, 1.73, 0.48, 0.064, gray);
  const a = -0.62,
    b = f.w + 0.53;
  p.form(
    [
      [a, top, 1.12],
      [b, top, 1.12],
      [b, 24.15, 1.12],
      [a, 25.53, 1.12],
    ],
    0,
    cream,
  );
  p.form(
    [
      [a, 25.53, 1.12],
      [b, 24.15, 1.12],
      [b, 24.15, -0.71],
      [a, 25.53, -0.71],
    ],
    0,
    gray,
    "plan",
  );
  p.form(
    [
      [a, top, 1.12],
      [b, top, 1.12],
      [b, top, -d],
      [a, top, -d],
    ],
    0,
    gray,
    "plan",
  );
  for (const [u, y] of [
    [a, 25.53],
    [b, 24.15],
  ])
    p.box(u, top, 0.22, 0.073, y - top, 1.81, cream);
}

// The measured rear canopy projects into the court. Its short front
// and end faces are oriented inward by the footprint test. Open both
// below the fascia. Turn the door back onto the line of the upper wall.
const soffit = 10.64;
function backDoor(f, p) {
  f.recess = arcade(f, soffit, [[-Infinity, Infinity, null]]);
  const angle = Math.PI - 0.16688;
  const inner = pivot(p, 11.041, 7.62, angle);
  const x = 6.02;
  const y = ground(f, 11.041 + x * Math.cos(angle), 7.62 - x * Math.sin(angle));
  inner.box(6.625, y - 2.2, -0.15, 13.25, soffit - y + 2.21, 0.32, iron);
  door(f, inner, x, 5.85, 6.91, 0x515a5d, 0.17, y);
  inner.box(12.69, y - 1.83, 2.85, 1.23, soffit - y + 1.83, 5.77, cream);
  inner.box(1.51, y + 2.75, 0.081, 0.74, 1.16, 0.23, gray);
  lamp(f, inner, x, 9.91, 1.4);
  p.form(
    [
      [0, soffit, 0],
      [f.w, soffit, 0],
      [11.041, soffit, 7.62],
      [-2.027, soffit, 5.42],
    ],
    0,
    gray,
    "plan",
  );
  p.form(
    [
      [-0.16, soffit, -0.13],
      [f.w + 0.13, soffit, -0.13],
      [f.w + 0.13, 14.39, -0.13],
      [-0.16, 12.61, -0.13],
    ],
    0,
    cream,
  );
  p.form(
    [
      [-0.16, 12.61, -0.13],
      [f.w + 0.13, 14.39, -0.13],
      [f.w, 14.39, 0.77],
      [0, 12.61, 0.77],
    ],
    0,
    gray,
    "plan",
  );
  const outside = pivot(p, 0.17, -2.27, Math.PI);
  post(f, outside, 0, ground(f, 0.17, -2.27), 0, 4.31);
}

// In the 2023 and 2026 overhead views the sidewalk passes the service
// bay, widens around the entrance and curves out to the parking edge.
// Keep the planting strips along both wings. Leave existing asphalt
// visible beyond the last pair of curb points.
function court(p) {
  p.apron([
    [0, 0],
    [21.44, 0],
    [17.28, 21.54],
    [15.73, 28.98],
    [32.31, 32.8],
    [27.79, 34.93],
    [24.48, 37.82],
    [17.26, 46],
    [4.68, 46],
    [0.24, 45.44],
    [-8.56, 43.76],
    [-6.74, 34.47],
    [-2.89, 35.21],
    [3.18, 4.13],
    [-0.75, 3.87],
  ]);
}

function terrace(f, p, a, b, y) {
  if (f.dist > 270) return;
  p.box((a + b) / 2, y + 3.05, -0.67, b - a, 0.15, 0.16, iron);
  const m = Math.ceil((b - a) / (f.fine ? 0.55 : 3.22));
  for (let j = 0; j <= m; j++) p.box(a + (j * (b - a)) / m, y, -0.67, 0.069, 3.13, 0.078, iron);
}

function upper(f, p) {
  const { base, w } = f;
  if (Math.abs(base - 12.512) < 0.02 && w > 13) {
    light(f, p, 6.53, 0.35, 12.76, 5.68, { cols: 4, rows: 2, frame: cream });
    terrace(f, p, 0.07, w, 8.1);
  } else if (Math.abs(base - 24.06) < 0.03) {
    light(f, p, w / 2, 0.21, w - 0.38, 11.12, { cols: 4, rows: 4, frame: cream, kind: 4 });
  } else if (Math.abs(base - 25.56) < 0.03 && facing(f, 353)) {
    light(f, p, w / 2, 0.61, w - 2.2, 7.64, { cols: 5, rows: 2, frame: iron });
  }
}

function sideSteps(f, p, x, w, d) {
  const top = ground(f, x, d) + 1.02;
  const depth = 2.35;
  flight(f, p, x, w, top, d, d > 4 ? 2 : 1, concrete, depth, [x - w / 2 + 0.08, x + w / 2 - 0.08]);
  p.box(x, top - 1.67, depth / 2, w, 1.67, depth, concrete);
  door(f, p, x, w > 5 ? 3.79 : 3.04, 7.05, iron, 0.19, top + 0.12);
}

function office(f, p) {
  const { w, h } = f;
  if (f.base) {
    upper(f, p);
    return true;
  }
  if (h < 14) {
    if (w > 13) backDoor(f, p);
    else f.recess = arcade(f, soffit, [[-Infinity, Infinity, null]]);
  } else if (h < 22) {
    court(p);
    light(f, p, 3.77, ground(f, 3.77) + 0.23, 6.5, 16.12, { cols: 2, rows: 5, frame: cream, kind: 4 });
    terrace(f, p, 5.1, w, 20.61);
  } else if (h < 26) {
    if (w > 11) frontDoor(f, p);
  } else if (h > 44) {
    band(f, p, h - 0.63, 0.64, 0.31, gray);
    if (w > 21) {
      sideSteps(f, p, 16.55, 6.11, 4.31);
      for (const y of [15.39, 27.47, 39.5]) light(f, p, 5.04, y, 4.48, 4.64, { cols: 2, frame: iron });
    }
  } else if (h < 37) {
    // The glazing across the two floors of the street lobby is paler
    // than the dark-framed windows on either wing.
    if (w > 22) {
      screen(f, p, 0.42, 19.07, 6, 0xb9cfc0, 11.78);
      screen(f, p, 19.72, w - 0.2, 1, 0xb9cfc0, 11.78);
    } else screen(f, p, 0.21, w - 0.19, 1, 0xb9cfc0, 12.09);
  } else {
    coping(f, p);
    if (f.front) {
      bridge(f, p);
      sideSteps(f, p, 19.7, 3.54, 3.08);
      p.apron([
        [17.93, 3.08],
        [21.47, 3.08],
        [21.47, 23.96],
        [17.93, 23.96],
      ]);
      for (const x of [10.73, 33.28, 51.78, 71.57, 91.03, 110.44]) bay(f, p, x, false);
    } else if (facing(f, 341)) {
      p.apron([
        [0, 3.61],
        [w, 3.61],
        [w, 8.65],
        [0, 8.88],
      ]);
      for (const x of [7.67, 21.85, 36.04, 50.26, 64.45]) bay(f, p, x);
      screen(f, p, 75.41, w - 0.21, 3);
      for (const x of [75.92, 81.48]) light(f, p, x, 4.57, 3.81, 3.86);
      if (f.fine) for (const x of [46, 54, 62, 70, 79]) shrub(f, p, x, 2.48, 3.1);
    } else if (facing(f, 251)) {
      p.apron([
        [0, 3.61],
        [w, 3.61],
        [w, 8.84],
        [0, 8.65],
      ]);
      screen(f, p, 0.17, 3.72, 1);
      for (const x of [15.49, 29.71, 44.03]) bay(f, p, x);
    } else if (w > 91 && w < 94) {
      p.apron([
        [0, 3.61],
        [48.02, 3.61],
        [48.02, 8.84],
        [0, 8.84],
      ]);
      for (const x of [7.61, 21.78, 35.92, 50.11, 64.25, 78.39]) bay(f, p, x, x !== 50.11);
      p.box(50.11, ground(f, 50.11) - 0.25, 0.081, 10.18, 8.11, 0.2, 0x593f35);
      door(f, p, 47.07, 3.16, 7.21, iron, 0.265);
    } else if (w > 83 && w < 84) {
      const rear = facing(f, 354);
      for (const x of [31.13, 50.71, 70.21]) bay(f, p, rear ? x : w - x, rear);
      if (rear) {
        p.apron([
          [0, 3.52],
          [w, 1.47],
          [w, 5.3],
          [54.35, 7.11],
          [23.64, 7.48],
          [17, 8],
          [0, 7.59],
        ]);
        screen(f, p, 0.24, 11.52, 3);
        screen(f, p, 12.14, 19.52, 2);
        for (const x of [9.07, 14.46]) light(f, p, x, 4.57, 3.75, 3.86);
        if (f.fine) for (const x of [13, 18, 30, 56, 60]) shrub(f, p, x, 2.31, 2.55);
      } else {
        screen(f, p, 60.36, 69.14, 2);
        screen(f, p, 69.69, w - 0.24, 3);
      }
    } else if (w > 40 && w < 41) {
      screen(f, p, 0.21, 1.92, 1);
      for (const x of [10.42, 30.2]) bay(f, p, x, false);
    } else if (w > 40) {
      // Unseen returns follow the spacing on the nearer wing. Stop
      // the low course as the ground rises toward Mt Auburn.
      const n = Math.floor(w / (h < 39 ? 18 : 14));
      for (let j = 0; j < n; j++) bay(f, p, ((j + 0.5) * w) / n);
    } else if (w > 14) bay(f, p, w / 2, false);
  }
  return true;
}
