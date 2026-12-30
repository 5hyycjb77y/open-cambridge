// The block garage west of Oak Avenue on the cemetery parcel. The City
// master plan photographs the yard looking across the service entrance.
import roof from "./oak-yard-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { weave } from "./wire.mjs";

export const oakYard = {
  name: "Cambridge Cemetery · Maintenance garage",
  kind: "painted block",
  tone: 0xc1c4c3,
  roof: 0x373739,
  floors: 1,
  bearing: 348.8294,
  frontWidth: 69.8293,
  surveyBase: 12.996077,
  minW: 3,
  minH: 3,
  seams: true,
  courtView: [-7628.61, -3460.46, -7638.89, -3491.03],
  shapeNote:
    "The 2020 yard plan places the garage off Oak Avenue. The 2024 master plan shows the paired service door, metal shutters and slatted wire. The spacing behind the fence and the partly raised doors are estimates. The three roof pitches follow the scan.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [29, 51],
      [
        [0, 0, 0, -0.014],
        [1, 0, 0, 14.112],
        [2, 0, -24.451, 14.112],
        [5, 69.832, -0.003, -0.014],
        [7, 69.832, -24.454, 14.112],
        [10, 68.979, -24.454, 11.542],
        [12, 68.973, -29.53, 9.447],
        [16, 71.155, -29.531, -0.014],
        [17, 71.155, -34.123, 8.305],
        [21, 78.059, -0.003, 9.447],
        [24, 78.058, -19.735, -0.014],
        [27, 78.992, -29.53, 9.447],
        [28, 78.992, -29.53, -0.014],
      ],
    ),
  draw,
};

const trim = 0x72716d,
  angle = 0x424441,
  concrete = 0x8a8883,
  shadow = 0x211f1a;
const grade = (f, x, z = 0) => (f.rise?.(x, z) ?? 0) + 0.375;

function lamp(p, x, y) {
  p.box(x, y - 0.279, 0.119, 0.714, 0.756, 0.316, angle);
  p.box(x, y + 0.213, 0.395, 0.83, 0.247, 0.609, trim);
  p.box(x, y - 0.038, 0.465, 0.718, 0.252, 0.451, 0xe4e3d2);
}

// A low green pair at the near corner, then four tall overhead doors.
// The last two piers are obscured at grade. The tops remain visible.
function loading(f, p) {
  const head = 12.407;
  // Recesses model the visible jambs and short shadow returns only.
  // The depth behind the raised shutters is illustrative.
  const doors = [
    [1.61, 7.82, 8.29, 3.314],
    [22.22, 32.51, head, 5.272],
    [33.88, 43.93, head, 4.849],
    [45.266, 55.16, head, 0.716],
    [56.54, 66.71, head, 0.716],
  ];
  const runs = [];
  let prev = -Infinity;
  for (const [l, r, y, depth] of doors) {
    runs.push([prev, l, 0], [l, r, depth, y]);
    prev = r;
  }
  runs.push([prev, Infinity, 0]);
  f.recess = arcade(f, head, runs);
  for (const [i, [l, r, y, depth]] of doors.entries()) {
    const x = (l + r) / 2,
      w = r - l,
      b = grade(f, x),
      h = y - b;
    p.box(x, b - 0.426, 0.091 - depth, w + 0.086, h + 0.42, 0.157, shadow);
    for (const s of [l, r]) p.box(s, b - 0.337, -0.283, 0.183, h + 0.407, 0.948, angle);
    p.box(x, y - 0.141, -0.216, w + 0.335, 0.23, 1.043, trim);
    p.box(x, b - 0.309, -0.154, w + 0.205, 0.344, 1.05, concrete);
    if (depth > 1) {
      const mid = -(depth + 0.502) / 2;
      p.box(x, b - 0.291, mid, w + 0.068, 0.304, depth - 0.514, 0x686459);
      p.box(x, y - 0.09, mid, w, 0.169, depth - 0.492, 0x363830);
      for (const edge of [l, r]) {
        p.box(edge, b - 0.123, mid, 0.136, h + 0.086, depth - 0.49, 0x433f34);
        if (f.fine && i) p.box(edge, b + 0.087, -0.987, 0.252, h - 0.194, 0.119, angle);
      }
    }
    if (!i) {
      p.box(x - w * 0.24, b, -0.334, w * 0.501, h - 0.131, 0.167, 0x37413c);
      const ajar = pivot(p, r - 0.076, -0.237, -0.952);
      ajar.box(-w * 0.221, b, 0, w * 0.442, h - 0.197, 0.128, 0x454a40);
      if (f.fine) {
        p.box(x - 0.238, b + 2.623, -0.178, 0.087, 0.739, 0.219, 0xaaa796);
        p.box(l - 0.617, b + 3.816, 0.092, 0.766, 0.578, 0.105, 0xd1cdc0);
        p.box(l - 0.617, b + 4.178, 0.16, 0.683, 0.112, 0.046, 0x86473a);
        p.box(x, y + 0.043, 0.228, w + 0.626, 0.194, 0.623, 0x8c8d85);
      }
      continue;
    }
    // Straight rolled sections with the bottom rail visible when lifted.
    const bottom = b + [0, 6.92, 5.941, 0.033, 0.038][i];
    p.box(x, bottom, -0.356, w - 0.18, y - bottom - 0.253, 0.144, i === 3 ? 0x8f9289 : 0x828780);
    p.box(x, bottom - 0.097, -0.318, w - 0.117, 0.155, 0.216, 0x2d302a);
    p.box(x, y - 0.279, -0.245, w - 0.058, 0.165, 0.294, 0x32342f);
    if (!f.fine) continue;
    for (let v = y - 1.297; v > bottom + 0.219; v -= 1.266) {
      p.box(x, v, -0.27, w - 0.259, 0.054, 0.058, 0x535651);
      p.box(x, v + 0.064, -0.256, w - 0.257, 0.044, 0.076, 0xa3a69c);
    }
    for (const edge of [l + 0.187, r - 0.187]) {
      p.box(edge, b, -0.145, 0.117, h - 0.277, 0.182, 0x5d625f);
      if (i > 2) p.box(edge, b + 0.735, -0.047, 0.268, 0.183, 0.138, angle);
    }
  }
  for (const x of [21.556, 33.195, 44.606, 55.823, 67.451]) {
    p.box(x, grade(f, x) - 0.32, 0.127, 1.104, 15.026 - grade(f, x), 0.426, 0xbfc2c1);
    p.box(x, 14.599, 0.109, 1.171, 0.227, 0.5, 0xa7a7a2);
  }
  lamp(p, 25.823, 13.716);
  lamp(p, 42.461, 13.653);
  if (f.fine) {
    lamp(p, 2.565, 14.049);
    p.box(18.693, 12.685, 0.093, 5.776, 0.081, 0.113, trim);
    p.box(16.527, 12.418, 0.143, 0.295, 0.491, 0.255, angle);
  }
}
// Only the three runs between the opening and the far yard corner have
// the privacy strips. The rest follows the normal cemetery perimeter.
function privacy(f, p) {
  const trace = [
    [-7.148, 25.855],
    [-6.407, 31.913],
    [38.373, 33.822],
    [81.228, 34.638],
  ];
  for (let i = 1; i < trace.length; i++) {
    const [x, z] = trace[i - 1],
      [X, Z] = trace[i],
      length = Math.hypot(X - x, Z - z),
      q = pivot(p, x, z, -Math.atan2(Z - z, X - x)),
      n = Math.round(length / 7.84),
      span = length / n;
    for (let j = 0; j <= n; j++) {
      const a = j * span,
        y = grade(f, ...q.point(a, 0));
      if (j || i === 1) {
        q.column(a, y - 0.655, 0, j === 0 || j === n ? 0.277 : 0.184, 7.523, 0x292a27);
        if (f.fine) q.column(a, y + 6.829, 0, 0.246, 0.13, angle);
      }
      if (j === n) continue;
      const b = a + span,
        Y = grade(f, ...q.point(b, 0));
      for (const dy of [0.301, 6.768]) rail(q, a, y + dy, b, Y + dy, 0, 0.123, 0.16, 0x222524);
      const base = Math.max(y, Y) + 0.313,
        h = 6.415 - Math.abs(y - Y);
      q.box((a + b) / 2, base, -0.017, span - 0.108, h, 0.083, 0x272a29);
      if (f.fine && f.dist < 141) {
        weave(q, a + 0.078, span - 0.156, base, h, 0.054, angle, [0x303330, 0x3e4140], 0.418);
        weave(q, a + 0.078, span - 0.156, base, h, -0.103, angle, [0x343633, 0x434542], 0.467);
      }
    }
  }
}
function sheds(f, p) {
  for (const tri of f.roof ?? []) {
    const pts = tri.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      h + 0.054,
      (x - f.X) * f.v - (y - f.Y) * f.u,
    ]);
    if (pts.some(([, h]) => h > 12.1)) continue;
    p.form(pts, 0, pts.every(([x]) => x > 68.91) ? 0x666566 : 0x878784, "plan");
  }
}
function draw(f, p) {
  if (f.base > 1) return true;
  const w = f.w;
  rail(p, 0, f.left - 0.147, w, f.right - 0.147, 0.091, 0.332, 0.343, trim);
  if (f.fine) rail(p, 0, f.left - 0.336, w, f.right - 0.336, 0.048, 0.079, 0.193, 0x45443d);
  if (f.front) {
    loading(f, p);
    sheds(f, p);
    privacy(f, p);
    // The parking polygon stops a little short of both walls.
    p.apron(
      [
        [-0.85, -7.812],
        [0, -7.812],
        [0, 0],
        [77.55, 0],
        [77.55, 0.644],
        [-0.55, 0.122],
      ],
      0x787573,
      false,
      "asphalt",
    );
    p.apron(
      [
        [-0.92, -32.94],
        [0, -32.94],
        [0, -28.567],
        [-0.92, -28.567],
      ],
      0x787573,
      false,
      "asphalt",
    );
    p.apron(
      [
        [-12.36, -28.567],
        [0, -28.567],
        [0, -7.812],
        [-12.042, -8.619],
      ],
      0xb4ac9d,
    );
  } else if (f.bearing > 78 && f.bearing < 79 && w > 23) {
    // High louver above the equipment on the Oak Avenue side.
    p.box(9.572, 6.126, 0.069, 3.331, 4.493, 0.322, angle);
    p.box(9.572, 6.269, 0.243, 2.974, 4.142, 0.103, 0x696b61);
    if (f.fine) for (let y = 6.436; y < 10.457; y += 0.371) p.box(9.572, y, 0.325, 2.942, 0.117, 0.169, 0x42453e);
    p.box(9.572, 10.514, 0.241, 3.597, 0.174, 0.629, 0xa5a8a1);
    p.box(23.912, 0.918, 0.152, 0.284, 12.5, 0.342, 0xa1a09b);
    lamp(p, 22.468, 13.074);
  }
  return true;
}
