// Painted signs at the Riverside Boat Club. The shields and crossed oars are
// simplified drawings of the boards as they hang on the building. Each design
// belongs to its club or school. See walk/DISTRICT-RIVERSIDE.md.
const ink = 0x1c2230,
  blue = 0x27468a,
  white = 0xf7f8f6,
  maroon = 0x7a2230,
  gold = 0xd2a23c;

const half = (t) => (t < 0.42 ? 0.5 - 0.03 * t : 0.487 * Math.sqrt(Math.max(0, 1 - ((t - 0.42) / 0.58) ** 2)) ** 1.25);
// A shield w feet wide and h feet tall with its point at y.
const outline = (x, y, w, h) => {
  const side = Array.from({ length: 15 }, (_, i) => i / 14);
  return [
    ...side.map((t) => [x + w * half(t), y + h * (1 - t)]),
    ...side.slice(0, -1).reverse().map((t) => [x - w * half(t), y + h * (1 - t)]),
    [x, y + h * 1.025],
  ];
};

// The club's blue shield has the year above offset blue and white bars.
export function shield(p, x, y, z, w, { bars = true, year = true } = {}) {
  const h = w * 1.7;
  p.form(outline(x, y, w, h), z, blue);
  if (bars) {
    const from = 0.25,
      row = 0.062,
      inner = 0.2;
    for (let i = 0; i < 10; i++) {
      const a = from + i * row,
        b = a + row,
        edge = (t) => Math.max(0, half(t) - 0.035);
      const strip = (l, r, l2, r2) =>
        p.form([[x + w * l, y + h * (1 - a)], [x + w * r, y + h * (1 - a)], [x + w * r2, y + h * (1 - b)], [x + w * l2, y + h * (1 - b)]], z + 0.02, white);
      if (i % 2) strip(-Math.min(inner, edge(a)), Math.min(inner, edge(a)), -Math.min(inner, edge(b)), Math.min(inner, edge(b)));
      else if (edge(b) > inner + 0.03) {
        strip(inner, edge(a), inner, edge(b));
        strip(-edge(a), -inner, -edge(b), -inner);
      }
    }
    // A small cross stands in the point.
    p.box(x, y + h * 0.03, z + 0.01, w * 0.05, h * 0.1, 0.03, white);
    p.box(x, y + h * 0.085, z + 0.01, w * 0.2, h * 0.022, 0.03, white);
  }
  if (year) p.sign(x, y + h * 0.745, z + 0.03, w * 1.05, w * 0.6, "1869", null, white, 0, false, 0);
}

function crossedOars(p, x, y, z, size, shaft, blade, tip) {
  for (const s of [-1, 1]) {
    const a = s * 0.82,
      at = (d) => [x + s * d * Math.cos(0.82), y + d * Math.sin(0.82)];
    p.box(x, y - 0.02, z, size * 1.3, 0.04, 0.02, shaft, a);
    const [bx, by] = at(size * 0.56),
      [tx, ty] = at(size * 0.66);
    p.box(bx, by - 0.075, z + 0.01, size * 0.26, 0.15, 0.02, blade, a);
    p.box(tx, ty - 0.075, z + 0.02, size * 0.07, 0.15, 0.02, tip, a);
  }
}

const serif = (p, x, y, z, w, h, text, color) => p.sign(x, y, z, w, h, text, null, color, 0, false, 0);

// The arched board over the front door. Its flat edge sits at y.
export function archedBoard(p, x, y, z, detail) {
  if (!detail.fine) return;
  // Letters follow an arc. The numbers are letter centers along the line.
  const letters = [..."RIVERSIDE"],
    centers = [0.37, 0.96, 1.54, 2.24, 2.94, 3.57, 4.05, 4.66, 5.38];
  letters.forEach((letter, i) => {
    const a = ((centers[i] - 2.875) / 2.505) * 0.96;
    p.sign(x + 2.66 * Math.sin(a), y + 0.14 + 2.66 * Math.cos(a) - 0.85, z, 1.6, 1.7, letter, null, ink, 0, false, -a);
  });
  serif(p, x - 1.77, y - 0.24, z, 2.5, 1.5, "BOAT", ink);
  serif(p, x + 1.8, y - 0.24, z, 2.5, 1.5, "CLUB", ink);
  shield(p, x, y + 0.36, z, 1.04, { bars: detail.near });
}

// Framed boards for the two school crews that row from the club.
export function schoolBoards(p, x, y, detail) {
  for (const s of [-1, 1]) {
    p.box(x + s * 5.75, y, 0.34, 3.35, 1.62, 0.16, white);
    if (!detail.fine) continue;
    for (const k of [0, 1.54]) p.box(x + s * 5.75, y + k, 0.43, 3.35, 0.08, 0.06, 0xd9dbd8);
    for (const k of [-1, 1]) p.box(x + s * 5.75 + k * 1.635, y, 0.43, 0.08, 1.62, 0.06, 0xd9dbd8);
  }
  if (!detail.fine) return;
  const z = 0.44,
    left = x - 5.75,
    right = x + 5.75;
  serif(p, left + 0.62, y + 0.62, z, 1.75, 0.72, "BC High", maroon);
  serif(p, left + 0.62, y + 0.2, z, 1.75, 0.72, "Rowing", maroon);
  serif(p, right + 0.62, y + 0.9, z, 1.55, 0.5, "SIMMONS", blue);
  serif(p, right + 0.62, y + 0.6, z, 1.55, 0.5, "COLLEGE", blue);
  serif(p, right + 0.62, y + 0.3, z, 1.05, 0.5, "CREW", blue);
  p.box(right + 0.62, y + 0.28, z, 1.15, 0.03, 0.02, blue);
  if (!detail.near) return;
  crossedOars(p, left - 0.78, y + 0.8, z, 1, 0x7a5a36, white, maroon);
  p.form(outline(left - 0.78, y + 0.42, 0.62, 0.72), z + 0.05, maroon);
  p.box(left - 0.78, y + 0.94, z + 0.05, 0.58, 0.18, 0.02, 0x2d3f66);
  for (const s of [-1, 1]) p.box(left - 0.78 + s * 0.15, y + 0.97, z + 0.07, 0.13, 0.12, 0.02, 0xd9e0e4);
  p.box(left - 0.78, y + 1.16, z + 0.05, 0.04, 0.26, 0.02, gold);
  p.box(left - 0.78, y + 1.28, z + 0.05, 0.16, 0.04, 0.02, gold);
  for (const s of [-1, 1]) p.box(left - 0.78 + s * 0.34, y + 0.42, z + 0.04, 0.3, 0.1, 0.02, gold, s * 0.5);
  crossedOars(p, right - 0.8, y + 0.8, z, 1, blue, blue, blue);
  serif(p, right - 0.8, y + 0.02, z + 0.05, 1.5, 1.6, "S", gold);
}

// The club's name between the two center posts of the upper porch.
export function porchBoard(p, x, y, z, detail) {
  p.box(x, y, z, 8.5, 2.6, 0.14, white);
  if (!detail.fine) return;
  const face = z + 0.1;
  serif(p, x, y + 0.98, face, 6.4, 1.86, "RIVERSIDE", ink);
  serif(p, x, y - 0.22, face, 6.4, 1.6, "BOAT CLUB", ink);
  p.box(x, y + 1.24, face, 5.6, 0.04, 0.02, ink);
  for (const s of [-1, 1]) shield(p, x + s * 3.62, y + 0.42, face, 1, { bars: detail.near });
}
