import { covers } from "./walk-parcel.mjs";

// Campus grounds in Walk's current parcel snapshot. Deliberately omit nearby
// commercial properties and public streets. Use parcel rings, including holes,
// rather than the much larger region used to preload MIT architecture.
const campus = new Set(
  (
    "52A-21 52A-19 52A-22 52A-31 53-60 53-61 53-63 53-71 " +
    "56-4 57-169 57-173 58-74 58-95 58-109 58-120 58-157 58-158 58-161 58-163 " +
    "59-32 59-34 59-35 59-37 59-39 59-40 60-6 61-14 62-18 62-34 62-41 62-42 " +
    "54-29 55-16 55-27 48-129 48-157 48-159 47-83 47-88"
  ).split(" "),
);

export function campusGate(parcels) {
  const lots = parcels.filter(
    (p) => campus.has(p[1]) && ["Higher Education", "Education Residential"].includes(p[7]),
  );
  let east, north, inside;
  return (walking, x, y) => {
    if (!walking) return false;
    if (east !== x || north !== y) {
      east = x;
      north = y;
      inside = lots.some((p) => covers(p, x * 10, y * 10));
    }
    return inside;
  };
}

// A transient costume. Never feed it to the wardrobe's serializer.
const fur = 0x87442a,
  dark = 0x422622,
  tan = 0xeab775,
  red = 0xab153a,
  ivory = 0xfff7df;
export const beaver = Object.freeze({
  body: "nonbinary",
  skin: fur,
  bottom: "trousers",
  bottomColor: fur,
  top: "sweater",
  topColor: red,
  shoes: dark,
  hairColor: dark,
});

export function sweater({ form, stitch }) {
  form(
    red,
    [
      [-0.18, 0.53, 0.43],
      [0.12, 0.62, 0.49],
      [0.83, 0.58, 0.45],
      [1.36, 0.62, 0.39],
      [1.6, 0.39, 0.33],
    ],
    20,
  );
  for (const y of [0, 0.1, 1.5]) {
    const w = y ? (y > 1 ? 0.51 : 0.63) : 0.6;
    form(
      ivory,
      [
        [y, w, 0.49],
        [y + 0.047, w, 0.5],
      ],
      20,
    );
  }
  // Stitched varsity letters, also readable in follow view.
  for (const side of [-1, 1]) {
    // The rear spells TIM. Looking from the front, the same initials reverse to MIT.
    const point = (x, y) => [-x, y, side * (0.49 - 0.046 * y) * Math.sqrt(1 - (x / 0.6) ** 2)];
    const line = (x, y, u, v) => stitch(ivory, point(x, y), point(u, v), 0.035, 8);
    line(-0.37, 0.61, -0.37, 1.05);
    line(-0.37, 1.05, -0.23, 0.82);
    line(-0.23, 0.82, -0.1, 1.05);
    line(-0.1, 1.05, -0.1, 0.61);
    line(0.04, 1.05, 0.04, 0.61);
    line(0.17, 1.05, 0.3, 1.05);
    line(0.3, 1.05, 0.43, 1.05);
    line(0.3, 1.05, 0.3, 0.61);
  }
  // Broad paddle with a raised diamond texture down the back.
  form(
    dark,
    [
      [-1.72, 0.16, 0.07, -1.12],
      [-1.56, 0.37, 0.11, -1.06],
      [-0.93, 0.42, 0.13, -0.84],
      [-0.42, 0.31, 0.11, -0.65],
      [0.08, 0.16, 0.12, -0.36],
    ],
    16,
  );
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const y = -1.49 + i * 0.19;
      stitch(0x6b4031, [-0.24 * s, y, -0.61 + 0.36 * y], [0.24 * s, y + 0.29, -0.61 + 0.36 * (y + 0.29)], 0.021);
    }
}

export function beaverHead({ form, bead, stitch }) {
  form(
    fur,
    [
      [-0.55, 0.32, 0.32],
      [-0.36, 0.64, 0.49],
      [0.03, 0.75, 0.59],
      [0.46, 0.62, 0.5],
      [0.67, 0.38, 0.33],
      [0.72, 0.18, 0.16],
    ],
    24,
  );
  for (const s of [-1, 1]) {
    const dot = (color, x, y, z, w, h, d) => {
      const rings = Array.from({ length: 9 }, (_, i) => {
        const a = (i - 4) * 0.38;
        return [y + h * Math.sin(a), w * Math.cos(a), d * Math.cos(a), z, 1 + 0.12 * Math.sin(a)];
      });
      form(color, rings, 14, s * x);
    };
    dot(fur, 0.57, 0.52, 0, 0.21, 0.22, 0.14);
    dot(tan, 0.57, 0.52, 0.1, 0.13, 0.13, 0.07);
    dot(ivory, 0.24, 0.15, 0.52, 0.169, 0.207, 0.095);
    dot(0x201a22, 0.22, 0.13, 0.606, 0.088, 0.122, 0.058);
    dot(0xffffff, 0.2, 0.175, 0.658, 0.03, 0.038, 0.021);
    dot(tan, 0.24, -0.17, 0.54, 0.32, 0.235, 0.21);
    form(
      ivory,
      [
        [-0.52, 0.077, 0.04, 0.654],
        [-0.26, 0.089, 0.05, 0.65],
      ],
      8,
      s * 0.094,
    );
    stitch(dark, [s * 0.11, 0.42, 0.48], [s * 0.34, 0.39, 0.45], 0.042);
    for (const y of [-0.23, -0.13]) stitch(dark, [s * 0.41, y, 0.68], [s * 0.76, y + 0.03, 0.56], 0.012);
  }
  bead(0x291c20, 0, -0.032, 0.717, 0.177, 0.114, 0.11, 16);
}

// The walking skeleton supplies the pivot points and foot contacts.
export function paw({ form, bead }, side) {
  form(
    red,
    [
      [-0.79, 0.16, 0.16],
      [-0.55, 0.18, 0.19],
      [0.06, 0.175, 0.18],
    ],
    14,
  );
  for (const y of [-0.74, -0.62])
    form(
      ivory,
      [
        [y, 0.179, 0.189],
        [y + 0.046, 0.182, 0.191],
      ],
      14,
    );
  bead(fur, 0, -0.94, 0, 0.166, 0.249, 0.21, 14);
  bead(tan, -side * 0.088, -0.89, 0.145, 0.085, 0.128, 0.089, 10);
}

export function boot({ form, bead }) {
  form(
    dark,
    [
      [-0.23, 0.209, 0.4, 0.16],
      [-0.17, 0.235, 0.46, 0.16],
      [-0.04, 0.21, 0.41, 0.16],
      [0.104, 0.163, 0.18, 0],
    ],
    16,
  );
  for (const x of [-0.132, 0, 0.132]) bead(fur, x, -0.1, 0.474 - Math.abs(x) * 0.36, 0.084, 0.1, 0.167, 10);
}
