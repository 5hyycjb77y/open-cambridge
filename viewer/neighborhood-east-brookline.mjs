// Three City solids at the Brookline Street court, in the 2018 survey.
// The 125 address point belongs to the fourth solid (684-26). Keep each
// of these buildings distinct, including the low link in the back pair.
import {
  skin,
  plinth,
  frame,
  entry,
  well,
  cap,
  flight,
  lights,
  ink,
  steel,
  ash,
  cream,
  rust,
  slate,
} from "./neighborhood-brookline-details.mjs";
import { facing, site } from "./neighborhood-east-joinery.mjs";
import { signature } from "./homes/roof-levels.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";

const court = {
  sourceDate: "2018-04-12",
  sourceParcels: "[[5993,100]]",
  keepAutomatic: true,
  requiresTerrain: true,
  upper: true,
  section: true,
  groundSection: "piers",
  minW: 1.16,
  minH: 2.12,
  exteriorSource: {
    label: "Cambridge GIS · 2023 and 2024 exterior views",
    url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
  },
};
export const brookline = {
  4132: site("684-8", "Brookline Street · corner house", "wood", 0x575d65, 2, 128.8, "residential", {
    courtView: [1984, -6240, 2007, -6255],
    ...court,
    sourceHeight: 27,
    sourcePeak: 27.434,
    displayShape: cornerHouse,
    frontWidth: 11.851,
    roof: 0x626470,
    exteriorNote:
      "The square bay toward the side street is separate from the smaller upper projection on Brookline. The City footprint and both aerial views locate the two stairs and three roof lights. The corner glass wraps around the garden end. The sheltered door, lower panes and yard finishes are estimates.",
  }),
  4152: site("684-14", "Brookline Street · drive entrance", "wood", 0x575b61, 2, 218.3, "residential", {
    ...court,
    sourceHeight: 28.1,
    sourcePeak: 28.183,
    displayShape: driveHouse,
    frontWidth: 20.28,
    roof: 0x60626a,
    courtView: [1993, -6244, 1972, -6225],
    exteriorNote:
      "This separate building stands at the entrance to the shared drive. The warm upper bay covers a short stair opposite the corner house. A second projecting window faces the street. The two steps on the map, roof lights and siding changes follow the 2023 and 2024 views. The back glazing, landing and handrails are estimates.",
  }),
  4172: site(
    "684-25",
    "Brookline Street · houses over the garage link",
    "wood",
    0x646973,
    2,
    128.3,
    "residential",
    {
      ...court,
      sourceHeight: 26.6,
      sourcePeak: 27.86,
      displayShape: pairedHouses,
      frontWidth: 15.218,
      roof: 0x454a51,
      courtView: [2020, -6213, 1994, -6200],
      exteriorNote:
        "Two homes share a single footprint at the low garage. The two upper roofs and the connection follow the 2021 laser survey. The light metal bay and full-height wood panel distinguish these doors from the houses across the court. The steel rails, garden doors, well depths and planting are estimates.",
    },
  ),
};

function mass(l, r, a, b, top, soffit = 0) {
  return [
    [
      [l, a],
      [r, a],
      [r, b],
      [l, b],
    ],
    typeof top === "number" ? () => top : top,
    soffit,
  ];
}

// The laser survey does not label either of the two street roofs as
// building returns. Keep the City tops. Only the boxed bays and the
// recesses under the upper floors change the silhouettes.
function cornerHouse(shape, { base }) {
  if (base !== 8.40408992767334 || signature(shape) !== 2777048072) return shape;
  const h = 27.4339;
  return courtShell(shape, base, 5, 7, [
    mass(0, 20.389, 0, 29.894, h),
    mass(0, 13.219, 29.894, 31.982, h),
    mass(13.219, 20.389, 29.894, 31.982, h, 14.996),
    mass(3.397, 8.538, -1.396, 0, 26.691, 15.298),
    mass(-2.088, 0, 4.203, 11.321, 17.723, 4.043),
  ]);
}

function driveHouse(shape, { base }) {
  if (base !== 9.004388809204102 || signature(shape) !== 2211865594) return shape;
  const h = 28.18333;
  return courtShell(shape, base, 3, 5, [
    mass(0, 29.043, 0, 19.7, h),
    mass(29.043, 30.595, 0, 13.166, h),
    mass(29.043, 30.595, 13.166, 19.7, h, 14.886),
    mass(30.595, 31.824, 13.166, 19.7, 27.407, 14.886),
    mass(3.66, 10.315, -2.381, 0, 17.394, 3.876),
  ]);
}

// Two independent drainage planes. Carry both across the door recess
// before connecting the much lower roof of the garage.
export const leftTop = (x, y) => 27.4932 + 0.0053 * x + 0.0013 * y;
export const rightTop = (x, y) => 28.4951 - 0.0267 * x - 0.0114 * y;
export const garageTop = (x, y) => 11.375 + 0.0142 * x + 0.0037 * y;
function pairedHouses(shape, { base }) {
  if (base !== 9.777568817138672 || signature(shape) !== 3154136967) return shape;
  return courtShell(shape, base, 16, 23, [
    mass(-28.836, -6.546, 2.317, 32.603, leftTop),
    mass(-28.836, -13.618, -0.261, 2.317, leftTop),
    mass(-13.618, -6.546, -0.261, 2.317, leftTop, 14.73),
    mass(0, 21.69, 2.458, 32.546, rightTop),
    mass(0, 7.126, 0, 2.458, rightTop, 15.114),
    mass(7.126, 21.69, 0, 2.458, rightTop),
    mass(-6.546, 0, 8.959, 27.293, garageTop),
    // The plank deck ends before the rear door. The last four feet
    // appear as a low strip in both the oblique and the roof survey.
    mass(-6.546, 0, 27.293, 31.516, 10.798),
    // The east return carries a cedar oriel. Separate returns in the
    // laser survey put its face beyond the straight City wall.
    mass(21.69, 23.073, 22.341, 29.163, 16.609, 4.209),
  ]);
}

// The corner building has stairs at opposite ends. Both cedar boxes are
// part of the envelope, at different heights and with separate soffits.
function corner(f, p) {
  const { w, h, base } = f;
  if (f.front) {
    plinth(p, w, 3.812);
    skin(f, p, 0, w, 3.792, h, cream, "siding");
    cap(p, -8.538, w, h);
    frame(f, p, 1.961, 18.476, 1.612, 6.142);
    frame(f, p, 5.848, 9.416, 3.65, 3.613, { side: 1.839 });
    lights(
      p,
      [
        [10.267, -19.95, 2.017, 3.312],
        [10.28, -24.072, 2.038, 4.014],
        [10.287, -28.743, 2.052, 4.172],
      ],
      () => h,
    );
    return;
  }
  if (base && (base < 5 || (base > 15 && base < 16))) {
    skin(f, p, 0, w, 0, h, rust, "wood");
    cap(p, 0, w, h);
    if (facing(f, 128.8) && w > 4) frame(f, p, 1.936, 3.196, 2.284, 5.982, { split: 1.791 });
    if (facing(f, 218.8) && w > 6) frame(f, p, 3.681, 4.514, 6.291, 6.469, { side: 2.047 });
    return;
  }
  if (facing(f, 128.8)) {
    plinth(p, w, 3.731);
    if (w < 5) return;
    // The slider steps down to an enclosed patio. Leave the wall along
    // Brookline intact, including the line in front of these stairs.
    p.apron(
      [
        [-3.37, 0.14],
        [1.626, 0.14],
        [1.626, 7.25],
        [-3.37, 7.25],
      ],
      0x735946,
      true,
      "bed",
    );
    p.apron(
      [
        [1.649, 6.89],
        [5.658, 6.89],
        [5.658, 9.81],
        [1.649, 9.81],
      ],
      0x797979,
      true,
    );
    frame(f, p, 2.625, 4.378, 4.713, 8.323, { post: true });
    p.box(2.418, 7.639, 0.414, 0.081, 1.092, 0.173, steel);
    flight(f, p, 3.572, 3.757, 4.152, 2.135, 4.963, 6, { wood: true, landing: 5.317, shift: -0.849 });
    return;
  }
  if (facing(f, 218.8)) {
    if (base) {
      cap(p, 0, w, h);
      return;
    }
    plinth(p, w, Math.min(3.997, h - 0.12));
    if (w > 18) {
      skin(f, p, 0, 14.441, 14.957, h, cream, "siding");
      skin(f, p, 0, 14.441, 3.86, 14.957, slate);
      skin(f, p, 2.301, 12.773, 6.583, 14.96, rust, "wood");
      frame(f, p, 12.256, 18.416, 1.621, 5.728);
      frame(f, p, 1.031, 6.287, 1.854, 8.224, { split: 2.043, head: 6.5, side: 1.028 });
      frame(f, p, 15.066, 6.72, 2.082, 8.094, { split: 1.843 });
      frame(f, p, 16.081, 0.814, 4.995, 2.903, { post: true });
      well(p, 16.081, 6.261, 2.927, 0.687);
    } else if (w < 5) frame(f, p, 2.261, 18.441, 1.58, 5.81);
    if (h > 23) cap(p, 0, w, h);
    return;
  }
  if (facing(f, 308.8)) {
    if (base) {
      frame(f, p, 4.1, 4.982, 1.327, 4.263);
      cap(p, 0, w, h);
    } else if (w > 10) {
      plinth(p, w, 3.24);
      skin(f, p, 0, 4.579, 3.19, h, rust, "wood");
      skin(f, p, 4.579, w, 3.21, 15.033, slate);
      skin(f, p, 4.579, w, 14.98, h, cream, "siding");
      frame(f, p, 6.137, 17.977, 2.704, 6.042, { split: 1.618 });
      frame(f, p, 11.267, 17.94, 1.361, 6.083, { split: 1.64 });
      frame(f, p, 8.769, 5.841, 8.071, 8.746, { side: 6.112, head: -6.656, split: 1.916 });
      frame(f, p, 2.537, 0.642, 4.283, 2.391, { post: true });
      well(p, 2.537, 5.002, 2.528, 0.605);
      // Fit around the basement well, inside the L of retaining wall 4061.
      p.apron(
        [
          [0.13, 2.693],
          [5.254, 2.693],
          [5.254, 0.135],
          [11.372, 0.135],
          [11.372, 13.038],
          [0.13, 13.038],
        ],
        0x8a9197,
      );
      p.apron(
        [
          [-0.157, 13.728],
          [11.203, 13.728],
          [11.203, 16.183],
          [-0.157, 16.183],
        ],
        0x604738,
        true,
        "bed",
      );
      cap(p, 0, w, h);
    } else {
      plinth(p, w, 3.22);
      entry(f, p, 3.813, 4.087, false, 14.812);
      flight(f, p, 4.715, 3.716, 4.087, 2.485, 3.913, 6, { landing: 5.673, shift: -0.864 });
      p.apron(
        [
          [2.74, 6.276],
          [6.683, 6.276],
          [6.683, 18.805],
          [2.74, 18.805],
        ],
        0xc9c5b9,
        true,
      );
    }
    return;
  }
  if (w > 20) {
    plinth(p, w, 3.73);
    cap(p, 0, 31.982, h);
    // A single low opening in the slot between the two street houses.
    frame(f, p, 6.983, 8.108, 2.086, 3.476);
  }
}

// The door of the second house faces the court. The side-street
// elevation is a long return, with the warm bay near its far end.
function drive(f, p) {
  const { w, h, base } = f;
  if (f.front) {
    plinth(p, w, 3.233);
    skin(f, p, 4.437, w, 14.911, h, 0xb6c3c9, "siding");
    skin(f, p, 6.51, 18.693, 6.114, 14.945, rust, "wood");
    frame(f, p, 5.407, 6.241, 2.016, 8.171, { split: 1.93 });
    frame(f, p, 19.228, 6.386, 1.703, 8.163, { split: 1.83 });
    frame(f, p, 8.105, 20.153, 1.67, 4.224);
    frame(f, p, 4.672, 0.747, 5.008, 2.467, { post: true });
    well(p, 4.672, 8.087, 3.27, 0.698);
    cap(p, 0, w, h);
    lights(
      p,
      [
        [8.011, -18.163, 3.22, 2.06],
        [12.123, -18.163, 4.016, 2.057],
        [16.683, -18.164, 4.213, 2.061],
      ],
      () => h,
    );
    // The 2023 and 2026 flights show separated stones rather than a
    // second drive across the lawn.
    const stones = [
      [-7.33, 5.292],
      [-3.747, 5.416],
      [0.15, 5.482],
      [3.814, 5.65],
      [7.507, 5.659],
      [11.186, 5.661],
      [15.016, 5.512],
      [18.441, 4.852],
      [21.625, 4.782],
      [24.336, 3.118],
    ];
    for (const [x, d] of stones)
      p.apron(
        [
          [x - 0.801, d - 0.998],
          [x + 0.801, d - 0.998],
          [x + 0.801, d + 0.998],
          [x - 0.801, d + 0.998],
        ],
        0xbab3a4,
      );
    return;
  }
  if (base > 0 && base < 7) {
    skin(f, p, 0, w, 0, h, rust, "wood");
    cap(p, 0, w, h);
    if (w > 5) frame(f, p, 3.366, 4.298, 5.607, 6.545, { side: 3.615 });
    return;
  }
  if (facing(f, 218.3)) {
    if (base > 17) cap(p, 0, w, h);
    else if (!base) {
      plinth(p, w, 3.216);
      if (h > 23) {
        frame(f, p, 1.701, 18.23, 1.511, 6.045, { split: 1.619 });
        cap(p, 0, w, h);
      }
    }
    return;
  }
  if (facing(f, 128.3)) {
    if (base > 0) {
      skin(f, p, 0, w, 0, h, rust, "wood");
      frame(f, p, 2.726, 5.147, 1.482, 4.089);
      cap(p, 0, w, h);
      return;
    }
    if (w > 10) {
      plinth(p, w, 3.641);
      skin(f, p, 0, w, 3.491, h, cream, "siding");
      skin(f, p, 0, 7.825, 3.475, 6.475, slate);
      skin(f, p, 1.951, 9.512, 18.063, 24.654, 0x768088);
      frame(f, p, 1.478, 18.149, 1.503, 6.21, { split: 1.638 });
      frame(f, p, 9.63, 18.124, 2.616, 6.177, { split: 1.619 });
      frame(f, p, 4.071, 6.742, 7.174, 7.944, { split: 1.819, side: 1.806, head: 6.088 });
      frame(f, p, 5.451, 0.681, 5.362, 2.689, { post: true });
      cap(p, 0, 19.7, h);
      // The well already has three sides in retaining wall 4060.
      p.apron(
        [
          [11.261, 0.165],
          [12.994, 0.165],
          [12.994, 7.688],
          [11.261, 7.688],
        ],
        0x634e37,
        true,
        "bed",
      );
      p.apron(
        [
          [0.482, 0.219],
          [10.945, 0.219],
          [10.944, 5.207],
          [0.456, 5.024],
        ],
        0xa9a49c,
        true,
      );
    } else {
      plinth(p, w, 3.654);
      entry(f, p, 3.193, 4.471, true, 14.639);
      flight(f, p, 2.214, 3.891, 4.471, 2.802, 4.553, 7, { landing: 5.72, shift: 0.976 });
      p.apron(
        [
          [0.287, 7.303],
          [4.285, 7.303],
          [4.285, 12.303],
          [0.287, 12.303],
        ],
        0xd1caba,
        true,
      );
    }
    return;
  }
  if (facing(f, 308.3)) {
    plinth(p, w, 3.655);
    cap(p, 0, w, h);
    frame(f, p, 5.626, 9.222, 4.203, 3.812, { post: true });
    frame(f, p, 5.625, 0.794, 4.872, 2.937, { post: true });
    frame(f, p, 14.316, 4.928, 7.118, 8.469, { side: 3.21 });
    p.box(13.772, 7.863, 0.413, 0.082, 1.125, 0.173, steel);
    flight(f, p, 13.113, 3.199, 4.709, 3.269, 4.93, 7, { wood: true, landing: 7.625, shift: 1.181 });
    frame(f, p, 10.151, 18.27, 2.682, 6.151, { split: 1.67 });
    well(p, 5.625, 6.161, 3.021, 0.731);
    p.apron(
      [
        [0.156, 3.276],
        [18.91, 3.276],
        [18.91, 13.257],
        [0.156, 13.257],
      ],
      0x81878f,
    );
    p.apron(
      [
        [17.476, 11.972],
        [18.955, 11.972],
        [18.955, 3.326],
        [17.476, 3.326],
      ],
      0x746147,
      true,
      "bed",
    );
    return;
  }
  if (base > 0) {
    skin(f, p, 0, w, 0, h, rust, "wood");
  } else if (w > 20) {
    plinth(p, w, 3.707);
    cap(p, -1.552, w, h);
    frame(f, p, 7.371, 8.643, 1.935, 3.658);
  }
}
// Two separate stairs face the drive. The canopy above the left door
// is folded metal. At the other end the cedar runs up to the parapet.
function paired(f, p) {
  const { w, h, base } = f;
  if (base > 4 && base < 5) {
    skin(f, p, 0, w, 0, h, rust, "wood");
    cap(p, 0, w, h);
    if (w > 6) frame(f, p, 3.517, 3.804, 5.995, 6.173, { side: 3.958, head: -4.529 });
    return;
  }
  if (facing(f, 128.3)) {
    if (base) {
      const left = w < 7.1;
      skin(f, p, 0, w, 0, h, left ? 0xd8d7c6 : 0x71747a, left ? "vertical" : "siding");
      if (left) cap(p, 0, w, h);
      else cap(p, 0, w, rightTop(0, 0) - base, rightTop(7.126, 0) - base);
      frame(f, p, left ? 2.599 : 3.974, left ? 5.444 : 5.311, left ? 1.569 : 1.475, left ? 4.454 : 4.274);
    } else if (f.front) {
      plinth(p, w, 3.242);
      skin(f, p, 0, w, 3.227, h, 0x767e86, "siding");
      skin(f, p, 2.917, 9.318, 18.064, 24.867, rust, "wood");
      frame(f, p, 2.096, 18.231, 1.473, 6.428, { split: 1.742 });
      frame(f, p, 10.668, 18.191, 2.733, 6.457, { split: 1.694 });
      frame(f, p, 4.857, 6.27, 8.074, 8.201, { split: 1.985, side: 1.923, head: 6.448 });
      frame(f, p, 6.593, 0.576, 5.322, 2.414, { post: true });
      p.apron(
        [
          [1.5, 0],
          [11.661, 0],
          [11.684, 3.478],
          [1.554, 3.182],
        ],
        0x716b60,
        true,
      );
      cap(p, 0, w, h, leftTop(-13.618, -0.261));
      roofStrip(p, -28.836, -0.261, leftTop, -9.812, -18.856);
    } else if (w > 12) {
      plinth(p, w, 3.776);
      skin(f, p, 0, w, 3.73, h, cream, "siding");
      skin(f, p, 0, 5.51, 3.671, rightTop(5.51 + 7.126, 0), rust, "wood");
      skin(f, p, 5.521, w, 3.725, 6.62, slate);
      frame(f, p, 6.992, 18.409, 2.461, 6.241, { split: 1.746 });
      frame(f, p, 12.602, 18.382, 1.35, 6.275, { split: 1.739 });
      frame(f, p, 10.003, 6.752, 7.632, 7.861, { split: 1.877, side: 5.806, head: -6.237 });
      frame(f, p, 8.665, 0.683, 5.458, 2.816, { post: true });
      well(p, 9.045, 9.984, 4.02, 0.744);
      cap(p, 0, w, rightTop(7.126, 0), h);
      roofStrip(p, 7.126, 0, rightTop, 3.209, 12.359);
    } else if (w > 7) {
      const left = w < 7.1;
      const level = left ? 4.636 : 5.125;
      plinth(p, w, level - 0.074);
      entry(f, p, left ? 3.33 : 3.765, level, left, h - 0.24);
      if (left) {
        flight(f, p, 0.779, 3.747, level, 3.223, 3.58, 7, { landing: 6.063, shift: 2.465, overhang: 0.592 });
        p.apron(
          [
            [3.254, 3.024],
            [6.029, 3.024],
            [6.029, 6.473],
            [3.254, 6.473],
          ],
          0x7a5938,
          true,
          "bed",
        );
        p.apron(
          [
            [-1.144, 6.703],
            [2.731, 6.703],
            [2.731, 18.35],
            [-1.144, 18.35],
          ],
          0xbeb8a8,
          true,
        );
      } else {
        flight(f, p, 4.752, 3.806, level, 2.89, 4.616, 8, { landing: 5.898, shift: -0.945 });
        for (const x of [1.588, 8.326])
          p.apron(
            [
              [x - 1.024, 2.612],
              [x + 1.024, 2.612],
              [x + 1.024, 6.071],
              [x - 1.024, 6.071],
            ],
            0x795139,
            true,
            "bed",
          );
        p.apron(
          [
            [2.745, 7.376],
            [6.773, 7.376],
            [6.773, 16.214],
            [2.745, 16.214],
          ],
          0xbfb8ae,
          true,
        );
      }
    } else garage(f, p);
    return;
  }
  if (facing(f, 308.3)) {
    if (w < 7) {
      p.box(w / 2, 0.08, 0.112, 5.594, 8.917, 0.23, ink);
      for (let s = 0; s < 2; s++) p.box(1.961 + s * 2.63, 0.345, 0.217, 2.546, 8.413, 0.092, 0x424143);
      cap(p, 0, w, h);
      return;
    }
    const left = w > 22;
    plinth(p, w, left ? 3.822 : 4.164);
    cap(p, 0, w, h, left ? leftTop(-28.836, 32.603) : rightTop(0, 32.546));
    const x = left ? 7.274 : 15.053;
    frame(f, p, left ? 11.676 : 10.637, left ? 18.508 : 18.761, 2.731, 6.663, { split: 1.833 });
    frame(f, p, x, left ? 9.067 : 9.424, 4.219, 3.546, { post: true });
    frame(f, p, x, left ? 0.75 : 0.918, 4.746, 2.786, { post: true });
    frame(f, p, left ? 16.424 : 5.677, left ? 4.925 : 5.377, 7.628, 8.474, { side: left ? 3.325 : 4.303 });
    p.box(left ? 16.131 : 5.988, left ? 7.859 : 8.318, 0.414, 0.076, 1.186, 0.171, steel);
    if (left) flight(f, p, 14.99, 3.659, 4.709, 3.187, 4.648, 7, { wood: true, landing: 7.984, shift: 1.41 });
    else flight(f, p, 6.673, 3.369, 5.141, 3.04, 4.771, 8, { wood: true, landing: 8.054, shift: -0.995 });
    well(p, x, 5.995, 3.497, 0.864);
    const end = left ? 14.854 : 14.755;
    p.apron(
      [
        [0.269, 3.799],
        [w - 0.363, 3.799],
        [w - 0.363, end],
        [0.269, end],
      ],
      left ? 0x88929d : 0x9ca2a2,
    );
    return;
  }
  if (facing(f, 218.3) && w > 30) {
    plinth(p, w, 3.346);
    skin(f, p, w - 12.868, w - 2.054, 6.315, 14.612, rust, "wood");
    frame(f, p, w - 1.086, 6.323, 1.707, 8.124, { split: 1.906 });
    frame(f, p, w - 10.136, 20.553, 1.536, 4.201);
    cap(p, 0, w, leftTop(-28.836, 32.603), h);
    return;
  }
  if (facing(f, 38.3) && w > 21) {
    plinth(p, w, 3.774);
    skin(f, p, 0, w, 3.714, h, cream, "siding");
    skin(f, p, 1.919, 16.716, 6.512, 14.768, rust, "wood");
    frame(f, p, 1.026, 6.778, 1.607, 7.829, { split: 1.88 });
    frame(f, p, 17.858, 6.427, 2.086, 8.068, { split: 1.707, side: 0.941, head: 6.072 });
    frame(f, p, 14.328, 20.532, 1.463, 4.303);
    cap(p, 0, 32.546, rightTop(21.69, 0), rightTop(21.69, 32.546));
    return;
  }
  if (facing(f, 38.3) && w < 3.5 && w > 3.1 && !base) {
    plinth(p, w, 3.774);
    frame(f, p, 2.131, 18.446, 1.314, 6.285);
    return;
  }
  if (base > 11 && base < 12) {
    // One access leaf on each side of the narrow link.
    const left = facing(f, 38.3);
    frame(f, p, left ? 9.224 : 8.869, 0.532, 3.212, 7.766);
    cap(p, 0, w, h);
  } else if (h > 24) {
    plinth(p, w, 3.53);
    cap(p, 0, w, h);
  }
}

function garage(f, p) {
  p.box(3.273, 0.034, 0.1, 6.512, 9.314, 0.194, slate);
  p.box(3.271, 0.09, 0.201, 6.034, 8.842, 0.111, cream);
  for (let k = 1; k < 6; k++) p.box(3.271, 0.09 + k * 1.454, 0.272, 5.92, 0.06, 0.083, 0x9b9790);
  cap(p, 0, f.w, garageTop(-6.546, 8.959), garageTop(0, 8.959));
  // The link is decked. The planks step along the shallow fall, with a
  // metal rail across the drive and a separate return at the garden.
  if (f.fine)
    for (let k = 0; k < 36; k++) {
      const y = ((k + 0.5) * 18.334) / 36;
      p.box(3.273, garageTop(-3.273, 8.959 + y), -y, 6.408, 0.136, 0.488, k % 3 ? 0x96735a : 0x86664f);
    }
  for (const y of [0.187, 18.147]) {
    const top = garageTop(-3.273, 8.959 + y);
    for (const x of [0.218, 3.273, 6.328]) p.box(x, top, -y, 0.145, 3.425, 0.145, ink);
    for (let k = 0; k < 6; k++)
      p.box(3.273, top + 0.524 + k * 0.567, -y, 6.297, k === 5 ? 0.116 : 0.044, 0.097, ink);
  }
}

function roofStrip(p, x0, y0, surface, x, vent) {
  const top = (u, d) => surface(x0 + u, y0 - d);
  lights(
    p,
    [
      [x - x0, y0 - 5.36, 2.071, 4.061],
      [x - x0, y0 - 10.01, 2.055, 4.082],
      [x - x0, y0 - 14.18, 2.087, 3.224],
    ],
    top,
  );
  for (const y of [8.997, 24.862]) {
    const a = vent - x0,
      b = y0 - y,
      h = top(a, b);
    p.box(a, h - 0.123, b, 1.899, 0.327, 1.915, steel);
    p.box(a, h + 0.171, b, 1.162, 0.193, 1.179, slate);
    p.box(a, h + 0.329, b, 0.516, 0.176, 0.549, ash);
  }
}

export function drawBrookline(f, p) {
  if (f.row === 4132) corner(f, p);
  if (f.row === 4152) drive(f, p);
  if (f.row === 4172) paired(f, p);
  return true;
}
