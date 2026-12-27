// The memorial circle on Cambridge Common: brick and granite paving, the
// Washington stone, the Prince Hall stones, the flagpole, cobbled squares and
// the granite fence on Garden Street. Positions come from the City's 2026
// aerial. Looks follow photographs of December 27, 2026. What is measured and
// what is estimated is listed in walk/cambridge-common.md.
import { batch, herringbone, panel, paving, postAndRail } from "./place-kit.mjs";

export const circle = { x: -2513.5, y: -586.5, brick: 30.8, ring: [22.4, 25.6] };
export const stone = { x: -2519.1, y: -577.4, w: 5.2, d: 2.4, h: 8.2, along: [0.82, -0.57] };
export const pole = { x: -2523, y: -589, h: 35 };
export const hall = { x: -2501.6, y: -578.8, r: 4, w: 2.7, d: 0.55, h: 6.4 };
// Corners of the cobbled squares, and of the brick bays that hold a bench.
export const cobbles = [
  [[-2513.9, -597.3], [-2508.8, -596.8], [-2508, -604], [-2513.2, -604.6]],
  [[-2523.2, -592.5], [-2519, -595.8], [-2523.6, -601.4], [-2526.6, -598.6]],
];
export const lamps = [[-2497.5, -629.2], [-2485, -569]];
// City fence lines on Garden Street, tenths of a foot.
export const fences = [
  [-26952,-5283,-26867,-5381,-26798,-5455,-26713,-5532,-26628,-5601,-26555,-5651,-26371,-5766,-26036,-5959,-25866,-6064,-25769,-6119],
  [-25696,-6167,-25329,-6373,-25100,-6513,-24483,-6876,-24083,-7118,-23965,-7185],
];
// Words cut into the stones, spelling "Your Friend & Brother Prince Hall".
export const words = ["Your", "Friend &", "Brother", "Prince", "Hall"];

const granite = 0xaaa69b,
  rough = 0x99958a,
  black = 0x1b1d20,
  bronze = 0x4c3f33;

function setts(c, w) {
  c.fillStyle = "#77705f";
  c.fillRect(0, 0, w, w);
  for (let j = 0; j < 10; j++)
    for (let i = -1; i < 8; i++) {
      const n = (i * 31 + j * 57 + 99) % 7;
      c.fillStyle = ["#b8ae95", "#a99f88", "#c3b9a2", "#9d9482", "#b1a48a", "#bdb6a5", "#a39a88"][n];
      c.fillRect((i + (j % 2) / 2) * 73 + 5, j * 51.2 + 5, 64, 42);
    }
}
function blocks(c, w) {
  c.fillStyle = "#8d9294";
  c.fillRect(0, 0, w, w);
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 10; i++) {
      c.fillStyle = ["#b4b8b9", "#c0c3c3", "#a9aeb0", "#babdbc"][(i * 7 + j * 3) % 4];
      c.fillRect(i * 51.2 + 3, j * 51.2 + 3, 46, 46);
    }
}

const ringAt = (r, n = 72) => Array.from({ length: n + 1 }, (_, i) => [circle.x + r * Math.cos((i * 2 * Math.PI) / n), circle.y + r * Math.sin((i * 2 * Math.PI) / n)]);
const patch = ([a, b, c, d], n = 4) =>
  Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => {
    const [u, v] = [i / n, j / n];
    return [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v);
  }));

// The Washington stone's bronze relief, simplified: a rider beside an elm with
// a line of soldiers. Its small lettering is shown only as lines.
function relief(c, w, h) {
  c.fillStyle = "#3b3129";
  c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#74644f");
  g.addColorStop(1, "#4c4035");
  c.fillStyle = g;
  c.fillRect(16, 16, w - 32, h - 150);
  c.fillStyle = "#54463a";
  c.fillRect(16, h - 118, w - 32, 102);
  c.fillStyle = "#3f342b";
  for (let i = 0; i < 46; i++) {
    c.beginPath();
    c.arc(w * 0.68 + Math.cos(i * 2.4) * 11 * Math.sqrt(i), 130 + Math.sin(i * 2.4) * 8 * Math.sqrt(i), 22, 0, 7);
    c.fill();
  }
  c.fillRect(w * 0.83, 130, 24, 330);
  c.fillStyle = "#8b7960";
  for (let i = 0; i < 9; i++) {
    const x = 34 + i * 17,
      s = 1 - i * 0.07;
    c.fillRect(x, 470 - 120 * s, 11, 120 * s);
    c.beginPath();
    c.arc(x + 5, 463 - 120 * s, 7, 0, 7);
    c.fill();
    c.fillRect(x + 11, 440 - 120 * s, 2, 90 * s);
  }
  c.fillStyle = "#9a866a";
  c.beginPath();
  c.ellipse(292, 396, 66, 27, 0, 0, 7);
  c.fill();
  c.beginPath();
  c.moveTo(238, 392);
  c.lineTo(206, 330);
  c.lineTo(182, 346);
  c.lineTo(192, 360);
  c.lineTo(212, 362);
  c.lineTo(236, 412);
  c.fill();
  for (const x of [240, 258, 326, 344]) c.fillRect(x, 408, 9, 82);
  c.fillRect(278, 318, 28, 62);
  c.fillRect(220, 326, 62, 8);
  c.beginPath();
  c.arc(292, 306, 13, 0, 7);
  c.fill();
  c.fillRect(276, 293, 32, 6);
  c.fillStyle = "#9b8a6e";
  for (let i = 0; i < 5; i++) c.fillRect(90 + (i % 2) * 22, h - 102 + i * 17, w - 180 - (i % 2) * 44, 6);
}

function washington(b, ground, parts) {
  const { x, y, w, d, h, along: [u, v] } = stone,
    z = ground(x, y) + 0.1,
    at = (a, c, t) => [x + u * a - v * c, y + v * a + u * c, z + t],
    out = [v, -u];
  // Dressed faces front and back, broken rock on the two ends.
  b.block([x, y, z - 0.6], [u, v], w - 0.35, d, h + 0.6, granite, 0xb6b2a6);
  for (const k of [-1, 1])
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 4; j++) {
        const n = ((i * 37 + j * 53 + (k + 1) * 11) % 19) / 19;
        b.block(at(k * (w / 2 - 0.2 + n * 0.12), (j - 1.5) * (d / 4), i * (h / 13)), [u, v], 0.35 + n * 0.3, d / 4, h / 13, n > 0.5 ? rough : 0x8b877c);
      }
  const face = at(0, -d / 2 - 0.06, 5.05);
  b.block(at(0, -d / 2 - 0.02, 2.35), [u, v], 3.75, 0.16, 5.3, bronze);
  parts.push(panel("Bronze relief on the Washington stone", [face[0] + out[0] * 0.06, face[1] + out[1] * 0.06, face[2]], out, 3.6, 5.2, [512, 740], relief));
}

function princeHall(b, ground, parts) {
  const { x, y, r, w, d, h } = hall;
  // Five slabs form an open circle. Leave the sixth position open.
  for (const [i, word] of words.entries()) {
    const t = ((i * 60 + 35) * Math.PI) / 180,
      out = [Math.cos(t), Math.sin(t)],
      dir = [-out[1], out[0]],
      [X, Y] = [x + out[0] * r, y + out[1] * r],
      z = ground(X, Y) + 0.1;
    // A gently waved top, polished faces and a paler sawn edge.
    const n = 8,
      edge = (k) => h + 0.16 * Math.sin((k / n) * Math.PI * 2 + i),
      at = (k, s, q) => [X + dir[0] * (k / n - 0.5) * w + out[0] * s * d / 2, Y + dir[1] * (k / n - 0.5) * w + out[1] * s * d / 2, z + q];
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) b.quad([at(k, s, -0.4), at(k + 1, s, -0.4), at(k + 1, s, edge(k + 1)), at(k, s, edge(k))], black);
    for (let k = 0; k < n; k++) b.quad([at(k, -1, edge(k)), at(k + 1, -1, edge(k + 1)), at(k + 1, 1, edge(k + 1)), at(k, 1, edge(k))], 0x3a3e43);
    for (const k of [0, n]) b.quad([at(k, -1, -0.4), at(k, 1, -0.4), at(k, 1, edge(k)), at(k, -1, edge(k))], 0x777c80);
    const inward = [-out[0], -out[1]];
    parts.push(panel(`Prince Hall stone: ${word}`, [X + inward[0] * (d / 2 + 0.03), Y + inward[1] * (d / 2 + 0.03), z + h / 2 - 0.1], inward, w - 0.15, h - 0.5, [384, 900], (c, W, H) => {
      c.fillStyle = "#1c1e21";
      c.fillRect(0, 0, W, H);
      c.fillStyle = "#d9dbd8";
      c.textAlign = "center";
      c.font = "italic 78px 'Snell Roundhand','Segoe Script','Brush Script MT',cursive";
      c.fillText(word, W / 2, 350, W - 40);
      // The quotations around each word are shown as lines, not transcribed.
      c.fillStyle = "#8f9493";
      for (const [from, count] of [[110, 4], [470, 6], [690, 5]])
        for (let j = 0; j < count; j++) {
          const l = 230 + ((i * 41 + j * 67) % 80);
          c.fillRect((W - l) / 2, from + j * 25, l, 4);
        }
    }));
  }
}

function flagpole(b, ground) {
  const { x, y, h } = pole,
    z = ground(x, y);
  b.tube([x, y, z - 0.5], [x, y, z + h], 0.34, 0xe6e3da, 0.17, 10);
  b.tube([x, y, z + h], [x, y, z + h + 0.55], 0.3, 0xb08a35, 0.3, 9);
  // Two flags hanging almost straight down: the national colours, then black.
  const drop = (top, l, colours) => {
    for (let i = 0; i < 6; i++) {
      const a = (k) => [x + 0.2 + k * 0.32, y - 0.1 + 0.16 * Math.sin(k * 2.1), 0],
        [p, q] = [a(i), a(i + 1)],
        s = (k) => z + top - k * 0.45;
      b.quad([[p[0], p[1], s(i)], [q[0], q[1], s(i + 1)], [q[0], q[1], s(i + 1) - l], [p[0], p[1], s(i) - l]], colours[i % colours.length]);
    }
  };
  drop(h - 0.8, 3.4, [0x2b3560, 0x2b3560, 0xb23a3e, 0xe9e6de, 0xb23a3e, 0xe9e6de]);
  drop(h - 5.2, 2.9, [0x16181b, 0x202327]);
}

function lamp(b, [x, y], ground) {
  const z = ground(x, y);
  b.tube([x, y, z - 0.3], [x, y, z + 0.9], 0.42, 0x2d3238, 0.32, 9);
  b.tube([x, y, z + 0.9], [x, y, z + 12.2], 0.2, 0x2d3238, 0.15, 8);
  b.tube([x, y, z + 12.2], [x, y, z + 13.5], 0.18, 0xd9dcd4, 0.68, 10);
  b.tube([x, y, z + 13.5], [x, y, z + 13.75], 0.85, 0x2d3238, 0.8, 10);
}

function rack(b, [x, y], [u, v], ground) {
  const z = ground(x, y),
    steel = 0xaeb3b5,
    at = (t) => [x + u * 0.85 * Math.cos(t), y + v * 0.85 * Math.cos(t), z + 2.35 + 0.85 * Math.sin(t)];
  b.tube([x, y, z - 0.2], [x, y, z + 3.4], 0.1, steel, 0.1, 6);
  for (let i = 0; i < 14; i++) b.tube(at((i * Math.PI) / 7), at(((i + 1) * Math.PI) / 7), 0.07, steel, 0.07, 5);
}

// Drawn, and its City fences hidden, only within this range.
export const nearCircle = (x, y) => Math.hypot(x - circle.x, y - circle.y) <= 900;

export function cambridgeCommon(group, x, y, terrain) {
  if (!nearCircle(x, y)) return;
  // Walk's paved surfaces stand half a foot above the bare terrain.
  const ground = (a, b) => terrain.elevationAt(a, b) + 0.52,
    b = batch(),
    parts = [];
  const discs = [0, 4, 8, 12, 16, 20, 24, 28, circle.brick].map((r) => ringAt(Math.max(r, 0.01)));
  parts.push(paving("Common memorial circle, brick", discs, ground, 0.16, 5.3, herringbone, 0xa8533f));
  parts.push(paving("Common memorial circle, granite band", [circle.ring[0], 24, circle.ring[1]].map((r) => ringAt(r)), ground, 0.2, 4, blocks, 0xb4b8b9));
  cobbles.forEach((c) => parts.push(paving("Common cobbled square", patch(c), ground, 0.21, 5, setts, 0xb1a48a)));
  const edge = ringAt(circle.brick + 0.2);
  for (let i = 1; i < edge.length; i++) b.tube([...edge[i - 1], ground(...edge[i - 1]) + 0.05], [...edge[i], ground(...edge[i]) + 0.05], 0.22, granite, 0.22, 4);
  washington(b, ground, parts);
  princeHall(b, ground, parts);
  flagpole(b, ground);
  for (const p of lamps) lamp(b, p, ground);
  for (const line of fences) postAndRail(b, line, ground, { gap: 8, post: 0x8d887c, rail: 0x3f4143, heights: [1.2, 2.3], tall: 2.9 });
  for (let i = 0; i < 3; i++) rack(b, [-2574 + i * 2.8, -605.5 - i * 1.7], [0.5, 0.86], ground);
  parts.push(b.mesh("Cambridge Common memorials"));
  group.add(...parts);
}
