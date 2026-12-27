// Building 45 looking inward from Vassar. These are visual estimates from
// the paired photographs and the section published by SOM. See CENTRAL.md.
import { builder } from "./lobbies.mjs";
import { complete, paintTile, paving, rectangle, outline } from "./study-kit.mjs";
import { clamp } from "./navigation.mjs";
const { abs, PI, exp, cos, min, max } = Math;
const oak = 0xdeb584,
  maple = 0xf0ce9e,
  grain = 0xae794c,
  walnut = 0x825434,
  stone = 0xe2d9cb,
  iron = 0x373836;
const flights = [
  [3, 0],
  [-6, 3.4],
];
const signs = [-1, 1];
const mark = [536, 6, 480, 386],
  face = [10, 530, 1000, 488];
// Camera tracks a smooth incline across the individual model treads.
// The landing interrupts the grade between the two flights.
export function computingGrade(x, z) {
  return flights.reduce((y, [a]) => y + clamp((a - z) / 6, 0, 1) * 3.4, 0);
}
export function computingPlan() {
  const walls = [];
  outline(walls, rectangle(0, -2, 12, 28));

  outline(walls, rectangle(0, -9, 5.9, 6.04));
  // The benches occupy only the sides and back. Split the central block
  // between the lower flights into three walkable-around edges.
  walls.push(
    [-2.97, 3, -2.34, 3],
    [-2.34, 3, -2.34, -2.25],
    [-2.34, -2.25, 2.34, -2.25],
    [2.34, -2.25, 2.34, 3],
    [2.34, 3, 2.97, 3],
    [2.97, 3, 2.97, -3.04],
    [-2.97, 3, -2.97, -3.04],
    [-2.97, -3.04, 2.97, -3.04],
  );

  return { walls, start: [0.21, 10.47, -PI / 2, 0.21] };
}
function artwork(b) {
  const { ctx, random: r } = b;
  paintTile(ctx, mark, (w, h) => {
    ctx.fillStyle = "#e4c197";
    ctx.fillRect(-2, -2, w + 4, h + 4);
    ctx.fillStyle = "#222426";
    ctx.font = "600 38px Helvetica,Arial,sans-serif";
    for (const [i, t] of ["MIT Stephen A.", "Schwarzman", "College of", "Computing"].entries())
      ctx.fillText(t, 20, 139 + i * 40, w - 40);
  });
  // View through the lobby glass. This is a distant, layered elevation,
  // painted into a single texture to cap the study at the entrance.
  paintTile(ctx, face, (w, h) => {
    ctx.fillStyle = "#d4edff";
    ctx.fillRect(-2, -2, w + 4, h + 4);
    const wall = (x, y, d, col, n) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, d, h - y);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 9; j++) {
          const a = x + (i * d) / n + 3,
            c = y + 8 + j * 49;
          ctx.fillStyle = ["#a4b7be", "#7d96a5", "#a0aebb", "#bfd3dc"][Math.floor(r() * 4)];
          ctx.fillRect(a, c, d / n - 6, 34);
          ctx.fillStyle = "#deedf5";
          ctx.fillRect(a, c, 1, 35);
        }
    };
    wall(0, 1, 349, "#d2c7bf", 11);
    wall(337, 63, 197, "#b9b4ac", 6);
    wall(620, 33, 380, "#d6dbe0", 12);
    ctx.fillStyle = "#b6c3c8";
    ctx.fillRect(0, 391, w, 80);
    for (let i = 0; i < 7; i++) {
      const x = 50 + 160 * i;
      ctx.fillStyle = "#6c7271";
      ctx.fillRect(x, 215, 8, 184);
      for (let k = 0; k < 120; k++) {
        const a = r() * 6.28,
          radius = r() * 88;
        ctx.fillStyle = ["#63745f", "#889a7b", "#8caa80", "#b7c391", "#a5ae84"][Math.floor(r() * 5)];
        ctx.beginPath();
        ctx.arc(x + Math.sin(a) * radius, 228 + cos(a) * radius * 1.27, 8 + r() * 16, 0, PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#e3e9e8";
    ctx.fillRect(0, 430, w, 60);
    ctx.fillStyle = "#e8f7ff44";
    ctx.fillRect(0, 0, w, h);
  });
}
function hall(b) {
  const { box, frame, panel, slab, quad, random: r } = b;
  const ceiling = 12.1;
  paving(
    b,
    12,
    32,
    (x, z) => {
      const zone = max(0, z - 2);
      const light = 1.1 + 0.39 * clamp(zone / 5, 0, 1) - 0.41 * exp(-0.67 * max(0, 6 - abs(x)));
      return (
        light *
        (1 - 0.22 * exp(-0.7 * (abs(z - 3) + max(0, abs(x) - 3)))) *
        (0.91 + 0.14 * cos(0.65 * x - 0.8 * z) ** 24)
      );
    },
    { dx: 0.34, dz: 0.34, color: stone, joint: 0.0017 },
  );
  // Vassar end. Horizontal beams and the inner glass doors are in front of
  // the projected street, making the real foreground framing move in parallax.
  frame(0, 12, PI, 1, () => {
    panel(0, 0, 0, 12, ceiling, 0xffffff, 1.15, face);
    for (let i = -4; i <= 4; i++) box(1.48 * i, 0, 0.14, 0.071, 12, 0.25, 0xc6cbd0);
    for (let i = 1; i <= 4; i++) box(0, i * 3, 0.13, 12, 0.08, 0.19, 0xa7aeb5);
    for (const x of [-4.3, 4.3]) {
      for (const t of [-1.14, 0, 1.14]) box(x + t, 0, 0.23, 0.075, 2.53, 0.15, 0x6c7277);
      box(x, 2.5, 0.23, 2.36, 0.078, 0.15, 0x6c7277);
      box(x, 1.07, 0.29, 2.33, 0.056, 0.15, 0x676865);
    }
    box(0, 0.06, 0.32, 5, 0.43, 0.57, oak);
  });
  // Large oak sheets with separate reveals and warm pools of light.
  const colors = [0x2f74b6, 0xd85542, 0x028774, 0xdd8b29, 0x8660a5, 0xa8af29, 0xda4356];
  for (const side of signs)
    frame(6 * side, 0, (-side * PI) / 2, 1, () => {
      panel(2 * side, 0, 0, 30, ceiling, grain);
      panel(15 * side, 0, 0.019, 2, ceiling, maple, 0.74, b.grain, 0.72);
      for (let i = 0; i < 28; i++) {
        const u = i - 13.5 + side * 2,
          L = 0.825 + r() * 0.094 + 0.23 * max(0, cos(i * 1.47)) ** 6;
        panel(u, 0, 0.019, 0.991, ceiling, maple, L, b.grain, 0.72);
        for (let k = 0; k < 22; k++)
          panel(u + (r() - 0.5) * 0.94, 0, 0.021, 0.005 + r() * 0.008, ceiling, oak, L * 0.81);
      }
      for (const y of [0.07, 11.91]) box(2 * side, y, 0.05, 28, 0.06, 0.08, walnut);
      // Colored relief with original staggered shapes and palette. Retain the
      // location and visual weight of the two bands, not a copy of the artwork.
      for (let i = 0; i < 19; i++)
        for (let j = 0; j < 5; j++) {
          const q = i * 0.674 - 6.2,
            y = 6.31 + j * 0.765 + (i % 2) * 0.31;
          const u = side * (q + 2.01),
            v = 0.057 + r() * 0.036;
          const tile = (a, h, z, k, col, l) =>
            quad([a - k, h, z], [a, h - k * 1.04, z], [a + k, h, z], [a, h + k * 1.04, z], col, l);
          tile(u - 0.04, y - 0.08, 0.027, 0.44, walnut, 0.68);
          tile(
            u,
            y,
            v,
            0.434,
            colors[(i * 3 + j * 5 + (i >> 2) + side + 1) % colors.length],
            0.9 + 0.2 * r(),
          );
        }
      for (let j = 0; j < 3; j++) {
        const x = side * (7 + j * 1.52);
        box(x, 0, 0.03, 1.46, 3.09, 0.06, grain);
        panel(x, 0.09, 0.064, 1.42, 2.95, oak, 0.93, b.grain, 0.68);
        box(x + 0.47, 1.03, 0.098, 0.22, 0.038, 0.1, iron);
      }
      if (side > 0) panel(-side * 4.91, 3.42, 0.042, 2.6, 2.1, 0xffffff, 0.96, mark);
    });
  box(0, 6.55, -14, 12, 0.25, 4, oak);
  box(0, 6.8, -16, 12, 5.3, 0.04, oak);
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.34;
    box(x, 6.8, -15.92, 2.26, 3.2, 0.12, grain);
    panel(x, 6.83, -15.83, 2.18, 3.07, i % 2 ? 0x94abb3 : 0x56616a, 1, undefined, 0.74);
    box(x + 0.92, 7.55, -15.78, 0.026, 0.7, 0.055, iron);
  }
  for (let j = 0; j < 27; j++) {
    const z = -15.46 + j * 1.04;
    slab(0, ceiling, z, 12, 1.04, oak, 0.78 + r() * 0.07, b.grain);
    box(0, ceiling - 0.017, z - 0.52, 12, 0.018, 0.02, grain);
  }
  for (const q of [-5.55, -2.15, 2.15, 5.55]) {
    box(q, ceiling - 0.08, -2, 0.12, 0.07, 28, 0x836744);
    for (let j = 0; j < 17; j++) {
      box(q, ceiling - 0.11, -15 + j * 1.64, 0.083, 0.032, 1.22, 0xfff6ee, 1.9);
    }
  }
}
function stairs(b) {
  const { box, quad, slab, panel, frame, beam } = b;
  const run = 0.3,
    rise = 0.17;
  for (const [top, height] of flights) {
    const bottom = top - 6;
    for (const sign of signs) {
      for (let i = 0; i < 20; i++) {
        const z = top - i * run;
        const y = height + rise * (i + 1);
        box(4.47 * sign, y - 0.19, z - 0.15, 3.01, 0.19, 0.3, stone, 0.97 + 0.08 * cos(i * 0.33));
        box(4.47 * sign, y - 0.029, z + 0.003, 3, 0.028, 0.014, 0xf4ead9);
        slab(4.47 * sign, y + 0.001, z - 0.057, 3, 0.019, 0x817462);
      }
      frame(0, 0, PI / 2, 1, () => {
        const x = 2.966 * sign,
          a = -top,
          d = -bottom;
        quad(
          [a, height - 0.02, x],
          [d, height - 0.02, x],
          [d, height + 3.46, x],
          [a, height + 0.06, x],
          oak,
          0.85,
          b.grain,
        );
        for (let j = 0; j < 26; j++) {
          box(a + ((j + 0.5) * 6) / 26, height, x, 0.219, ((j + 1) * 3.4) / 26 + 0.06, 0.04, oak, 0.87);
        }
        for (const u of [x, 5.92 * sign]) {
          for (let j = 0; j <= 10; j++) box(a + j * 0.6, height + j * 0.34, u, 0.022, 0.98, 0.022, 0x77716a);
          for (const off of [-0.021, 0.021]) beam(a, height + 0.95, d, height + 4.35, u + off, 0.067, walnut);
          quad(
            [a, height + 0.986, u - 0.025],
            [d, height + 4.386, u - 0.025],
            [d, height + 4.386, u + 0.025],
            [a, height + 0.986, u + 0.025],
            oak,
          );
        }
      });
    }
  }
  box(0, 3.1, -4.5, 12, 0.3, 3, stone);
  box(0, 2.67, -3.36, 5.93, 0.72, 0.74, oak);
  for (let i = -24; i <= 24; i++) box(i * 0.12, 2.68, -2.981, 0.007, 0.71, 0.015, grain);
  for (let i = -4; i <= 4; i++) box(0.73 * i, 3.4, -3.06, 0.026, 1.04, 0.026, iron);
  box(0, 4.423, -3.06, 5.93, 0.048, 0.063, walnut);
  for (const y of [3.48, 3.66, 3.84, 4.02, 4.2]) box(0, y, -3.06, 5.84, 0.01, 0.01, 0xabb4b6);
  // Below the landing is the recessed, three-sided bench.
  panel(0, 0, -3, 5.95, 2.71, grain, 0.83, b.grain, 0.55);
  for (let k = -42; k <= 42; k++) box(k * 0.069, 1.18, -2.97, 0.039, 1.46, 0.07, oak, 0.71);
  box(0, 0.07, -2.61, 5.94, 0.29, 0.72, walnut);
  box(0, 0.36, -2.61, 5.94, 0.12, 0.78, maple);
  for (const s of signs) {
    box(2.65 * s, 0.08, 0.36, 0.61, 0.3, 5.29, walnut);
    box(2.65 * s, 0.38, 0.36, 0.65, 0.09, 5.31, maple);
  }
  // The eight deep, occupiable tiers between the upper flights are scenery.
  for (let j = 0; j < 8; j++) {
    const y = 3.4 + 0.425 * (j + 1),
      z = -6 - j * 0.75;
    box(0, y - 0.425, z - 0.375, 5.94, 0.425, 0.75, oak);
    slab(0, y + 0.003, z - 0.375, 5.91, 0.746, maple, 1, b.grain);
    for (const s of signs)
      box(s * (j % 2 ? 1.21 : 1.59), y + 0.004, z - 0.34, 1.56, 0.033, 0.55, j % 3 ? 0xad6455 : 0xd89d77);
  }
}
export function makeComputing(T) {
  const b = builder(T, "45 · College of Computing");
  artwork(b);
  hall(b);
  stairs(b);
  const p = computingPlan();
  const group = complete(b, p);
  group.userData.grade = (x, z) => (abs(x) < 2.97 && z > -3 ? 0 : computingGrade(x, z));
  return group;
}
