// Shady Hill 507, standing between the playing field and the brick court.
// Two stairs run east on the west end, one turning before its door.
// The broad stair in early field photographs was gone by the 2018 flight.
import { paleRoofs } from "./shallow-roofs.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";
import { sectionShell } from "../survey-section.mjs";
import { fieldLevel, upperLevel, stairs } from "./seventh-steps.mjs";
import fitted from "./seventh-roof.json" with { type: "json" };

const sand = 0xbfb9ae,
  stone = 0xaca698,
  trim = 0xccc4b6,
  shadow = 0x8d887f,
  rim = 0xaba9a2,
  slate = 0x686766,
  zinc = 0xb3b5b4;

export const seventh = {
  name: "Shady Hill School · Grade VII",
  kind: "wood",
  tone: sand,
  roof: slate,
  floors: 1,
  bearing: 166.906,
  frontWidth: 14.6229,
  groundSection: true,
  minH: 3.471,
  minW: 2.05,
  seams: true,
  surveyBase: 4.6653,
  peak: 22.133,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [76, 134],
      [
        [0, 0, 9.474, 12.392],
        [1, -13.312, -2.827, 18.458],
        [6, 35.319, -22.033, 18.458],
        [11, 2.72, -2.525, 17.108],
        [23, -29.857, -25.23, 22.133],
        [29, 20.144, -31.921, 19.133],
        [41, -2.511, 0, 13.536],
        [68, -25.706, -9.394, 12.392],
      ],
    ),
  shapeNote:
    "The illustration adjusts the hip pitches and the small roof monitor facing the field against laser sections. Geometry keeps the original 2010 shell.",
  draw,
};

function slab(f, p, y = 3.724) {
  const { w, h } = f;
  p.box(w / 2, -0.55, 0.069, w + 0.038, y + 0.55, 0.206, stone);
  p.box(w / 2, y - 0.068, 0.188, w + 0.076, 0.227, 0.277, trim);
  if (f.fine) for (let i = 1; i < w / 10; i++) p.box(i * 10, 0.084, 0.183, 0.032, y - 0.257, 0.029, shadow);
  p.box(w / 2, h - 1.27, 0.067, w, 0.942, 0.178, 0xb7afa2);
  for (let j = 0, n = Math.round(w / 3.14); j < n; j++)
    p.box(((j + 0.5) * w) / n, h - 1.329, 0.196, 0.055, 1.113, 0.08, shadow);
}

function fascia(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.506, 0.482, w + 2.23, 0.353, 1.423, rim);
  p.box(w / 2, h - 0.294, 1.22, w + 2.25, 0.283, 0.327, slate);
  p.box(w / 2, h - 0.367, 1.367, w + 2.27, 0.12, 0.113, trim);
}

function panes(f, p, x, count, y = 6.231, h = 5.448, z = 0.33, drop = 0, pitch = 2.881) {
  const w = count * pitch;
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * pitch;
    glazing(f, p, u, y, pitch - 0.322, h, { z, kind: 1, rows: 2, tint: trim, bar: 0.139 });
    if (i < drop) glazing(f, p, u, y - 1.777, pitch - 0.322, 1.553, { z, tint: trim, kind: 4 });
  }
  p.box(x, y + h + 0.181, z - 0.057, w + 0.17, 0.151, 0.226, rim);
  p.box(x, y - 0.247, z - 0.019, w + 0.247, 0.183, 0.337, trim);
}

function door(f, p, x, y, z) {
  p.box(x, y - 0.107, z - 0.17, 3.583, 7.668, 0.305, 0x85837d);
  glazing(f, p, x, y + 0.635, 2.716, 6.301, { tint: trim, z: z + 0.072, kind: 3, bar: 0.201 });
  p.box(x, y + 3.117, z + 0.288, 3.126, 0.119, 0.177, rim);
  p.box(x + 1.248, y + 2.178, z + 0.304, 0.116, 1.761, 0.153, slate);
}

// The rail of the northwest stair disappears beneath the long hip.
// Recess only the width of its landing, up to the soffit.
function inset(f, p) {
  const { w } = f;
  const depth = 3.84,
    y = upperLevel(f);
  f.recess = arcade(f, 11.861, [
    [-Infinity, 2.933, 0],
    [2.933, 8.55, depth],
    [8.55, Infinity, 0],
  ]);
  for (const x of [2.86, 8.614]) p.box(x, 0.016, -depth / 2, 0.212, 11.852, depth + 0.15, sand);
  p.box(5.743, 11.705, -depth / 2, 5.783, 0.216, depth + 0.329, trim);
  door(f, p, 5.723, y, -depth + 0.213);
  p.box(5.734, 0.098, -depth + 0.173, 5.594, y - 0.157, 0.332, stone);
  p.box((w + 8.55) / 2, -0.55, 0.084, w - 8.55, 4.22, 0.18, stone);
  for (const x of [14.83, 21.415]) panes(f, p, x, 2);
}

// The field photo shows five lights across each of the two projecting
// classrooms, and a different, higher bank in between.
function field(f, p) {
  const { w, h } = f;
  slab(f, p);
  if (f.front) {
    panes(f, p, w / 2, 5, 6.452, 5.706, 0.343, 0, 2.498);
    for (const x of [0.525, w - 0.525]) p.box(x, 3.462, 0.207, 0.146, h - 4.537, 0.255, shadow);
    stairs(f, p);
    paleRoofs(f, p);
    // A three-light monitor. Its lower edge is the surveyed hip, not
    // the top of this wall. Hold the flashing just above that edge.
    p.box(7.491, 14.792, -2.481, 9.769, 3.084, 0.218, zinc);
    for (const x of [4.54, 7.491, 10.442])
      glazing(f, p, x, 15.089, 2.455, 2.277, { z: -2.201, tint: rim, kind: 4 });
    p.box(7.493, 17.781, -2.45, 10.27, 0.286, 0.877, zinc);
  } else if (w > 23) {
    panes(f, p, 15.118, 5);
    panes(f, p, 4.482, 1);
    for (const x of [1.26, 7.171, 23.57]) p.box(x, 3.653, 0.204, 0.125, h - 4.573, 0.189, shadow);
  } else if (w > 18) {
    panes(f, p, w / 2, 5, 6.22, 5.531);
    for (const x of [1.452, w - 1.452]) p.box(x, 3.639, 0.182, 0.115, h - 4.372, 0.182, shadow);
  } else if (w > 12) panes(f, p, w * 0.5, 3, 6.119, 5.123);
  else {
    panes(f, p, 2.541, 1);
    door(f, p, w - 1.744, fieldLevel(f), 0.305);
  }
}

function court(f, p) {
  const y = (f.rise?.(17, 1) ?? 0) + 0.382;
  const a = 1.603,
    b = 30.994,
    depth = 4.28;
  f.recess = arcade(f, 11.61, [
    [-Infinity, a, 0],
    [a, b, depth],
    [b, Infinity, 0],
  ]);
  for (const u of [a, b]) {
    p.box(u - 0.034, -0.4, -depth / 2, 0.239, 12.134, depth + 0.076, sand);
    p.box(u, 1.496, 0.193, 0.467, 10.37, 0.483, shadow);
  }
  p.box((a + b) / 2, 11.529, -1.967, b - a, 0.281, 4.662, shadow);
  p.apron(
    [
      [a, -depth],
      [b, -depth],
      [b, 0.01],
      [35.03, 0.01],
      [35.03, 5.672],
      [32.231, 5.638],
      [31.022, 5.411],
      [14.996, 4.782],
      [a, 4.84],
    ],
    0xbeb6ad,
  );
  for (const x of [2.274, 11.071, 20.832, 30.348]) p.box(x, -0.072, 0.125, 0.298, 11.834, 0.35, trim);
  panes(f, p, 6.953, 2, y + 2.726, 4.778, -depth + 0.282, 2);
  panes(f, p, 25.327, 3, y + 2.692, 4.726, -depth + 0.282, 3);
  for (const x of [14.352, 17.865]) door(f, p, x, y, -depth + 0.268);
  p.box(16.131, y - 0.296, -3.632, 7.289, 0.331, 1.466, rim);
}

function draw(f, p) {
  const { base, w, h, bearing: a } = f;
  if (base) {
    f.kind = "metal";
    f.tone = zinc;
    if (base > 15 && w < 3) {
      f.tone = slate;
      if (Math.abs(a - 166.91) < 1) {
        p.box(w / 2, h - 0.13, -1.028, w + 0.165, 0.211, 2.306, slate);
        for (const x of [0.544, w - 0.544]) p.column(x, h, -1.051, 0.397, 0.94, 0xe3e0d3);
      }
    }
    if (w > 14) {
      const pitch = (w - 0.863) / 5;
      for (let j = 0; j < 5; j++)
        glazing(f, p, 0.433 + pitch * (j + 0.5), 0.438, pitch - 0.349, h - 1.152, {
          tint: zinc,
          kind: 4,
          z: 0.237,
        });
      p.box(w / 2, h - 0.144, 0.201, w + 0.6, 0.257, 0.673, trim);
    }
    return;
  }
  fascia(f, p);
  if (Math.abs(a - 166.91) < 2) return field(f, p);
  if (Math.abs(a - 346.91) < 2 && w > 30 && w < 38) return court(f, p);
  if (Math.abs(a - 256.91) < 2 && w > 24) return inset(f, p);
  slab(f, p);
  if (w > 40) {
    for (const x of [6.946, 23.293, 37.779]) panes(f, p, x, 4, 5.852, 5.504, 0.328, 2);
  } else if (w > 24) {
    for (const x of [6.685, 19.54]) panes(f, p, x, 3, 6.186, 5.338, 0.329, 1);
  } else if (w > 13) panes(f, p, w / 2, 3, 6.093, 5.311, 0.321, 1);
  else if (w > 5.2) panes(f, p, w / 2, 1, 5.782, 5.519, 0.329, 1);
}
