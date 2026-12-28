// The entrance occupies the eastern end of the low brick wing. Door
// centres follow the two returns of footpath 306 at the wall.
import { glazing } from "./glazing.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

const bone = 0xd9d9d1,
  cold = 0x959b9d,
  dark = 0x434746,
  ash = 0x9b968c,
  pine = 0x125357,
  shade = 0x164348,
  chalk = 0xf1f0e7;

function awning(f, p, x, y) {
  const w = 7.25;
  const q = pivot({ ...p, form: p.object ?? p.form }, x, 0, Math.PI / 2, y);
  const r = 1.828;
  const a = [
    [0.018, 7.726],
    [2.105, 7.726],
  ];
  for (let i = 0, n = f.dist > 177 ? 3 : 8; i <= n; i++) {
    const phi = ((i / n) * Math.PI) / 2;
    a.push([0.277 + r * Math.cos(phi), 8.184 + r * Math.sin(phi)]);
  }
  a.push([0.018, 10.012]);
  const profile = a.map(([z, h]) => [-z, h]);
  for (const d of [-1, 1]) q.form(profile, (d * w) / 2, pine);
  for (let i = 1; i < a.length; i++) {
    const [z, h] = a[i - 1],
      [v, t] = a[i];
    rail(q, -z, h, -v, t, 0, 0.087, w, i === 1 ? shade : pine);
  }
  p.sign(x, y + 7.819, 2.182, 5.79, 0.662, "SIMONI SKATING RINK", null, chalk);
  if (f.fine) {
    for (const d of [-1, 1]) {
      p.box(x + d * 3.223, y + 7.935, 2.154, 0.249, 0.25, 0.054, 0xb9d6ce, Math.PI / 4);
    }
  }
}
function door(f, p, x) {
  const y = (f.rise?.(x, 1) ?? 0) + 0.371;
  p.box(x, y - 0.16, 0.195, 6.46, 0.168, 1.033, ash);
  p.box(x, y - 0.041, 0.081, 6.497, 7.953, 0.215, dark);
  for (const d of [-1, 1]) {
    const a = x + d * 1.522;
    glazing(f, p, a, y + 0.27, 2.725, 6.802, { z: 0.325, tint: bone, kind: 3, bar: 0.179 });
    p.box(a, y + 0.017, 0.489, 3.023, 0.765, 0.213, bone);
    p.box(a, y + 3.385, 0.504, 3.014, 0.462, 0.229, bone);
    if (f.dist < 160) {
      p.box(x + d * 0.343, y + 2.882, 0.767, 0.099, 1.271, 0.174, bone);
      for (const t of [2.916, 4.107]) p.box(x + d * 0.346, y + t, 0.69, 0.101, 0.077, 0.347, cold);
    }
  }
  for (const a of [x - 3.004, x, x + 3.004]) p.box(a, y + 0.086, 0.467, 0.223, 7.119, 0.266, bone);
  p.box(x, y + 7.03, 0.469, 6.195, 0.292, 0.256, bone);
  awning(f, p, x, y);
  if (f.dist < 211) {
    p.box(x - 3.789, y + 3.53, 0.361, 0.614, 1.919, 0.64, dark);
    p.box(x - 3.786, y + 4.09, 0.651, 0.511, 0.42, 0.09, cold);
  }
}

function pane(f, p, x, label) {
  const sill = 3.894,
    w = 3.084;
  glazing(f, p, x, sill, w, 4.964, { z: 0.238, kind: 1, tint: cold, bar: 0.143 });
  p.box(x, sill - 0.578, 0.423, w + 0.489, 0.469, 0.877, ash);
  p.box(x, sill + 5.061, 0.193, w + 0.615, 0.323, 0.435, dark);
  if (f.dist < (f.mobile ? 85 : 148)) {
    p.box(x, sill + 4.088, 0.278, w - 0.013, 0.844, 0.104, 0xb6c9cb);
    p.sign(x, sill + 4.176, 0.365, w - 0.13, 0.646, label, null, 0x263c47);
  }
}
function brackets(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.439, 0.968, w + 1.213, 0.329, 3.312, dark);
  p.box(w / 2, h - 0.254, 2.579, w + 1.312, 0.347, 0.328, bone);
  if (f.dist > 303) return;
  const steps = Math.round(w / 4.04);
  for (let i = 0; i < steps; i++) {
    const x = ((i + 0.5) * w) / steps;
    const q = pivot({ ...p, form: p.object ?? p.form }, x, 0, Math.PI / 2);
    // The cantilever is tapered on its exposed face.
    for (const d of [-0.366, 0.366])
      q.form(
        [
          [0.06, h - 0.398],
          [-2.464, h - 0.398],
          [-1.726, h - 3.394],
          [0.06, h - 3.394],
        ],
        d,
        ash,
      );
    rail(q, -2.431, h - 0.409, -1.721, h - 3.382, 0, 0.126, 0.771, ash);
    q.box(-0.829, h - 3.442, 0, 1.839, 0.121, 0.751, ash);
  }
}
function flood(p, x) {
  p.box(x, 10.974, 0.304, 0.404, 1.057, 0.717, dark);
  p.box(x, 10.928, 0.912, 0.926, 0.595, 0.527, dark);
  p.box(x, 11.015, 1.174, 0.763, 0.377, 0.086, chalk);
}
export function lobby(f, p) {
  brackets(f, p);
  for (const x of [80.247, 107.286]) door(f, p, x);
  for (const [x, text] of [
    [85.863, "OPEN HOCKEY"],
    [90.154, "PUBLIC SKATING"],
    [97.083, "LEARN TO SKATE"],
    [101.324, "BIRTHDAY PARTIES"],
  ])
    pane(f, p, x, text);
  for (const x of [80.625, 94.448, 108.843]) flood(p, x);
  if (f.dist < 218) bed(f, p);
}
// The path splits around a narrow strip between the two doors. Align
// the curb stones and plant bases to the grade along its length.
function bed(f, p) {
  const object = p.object ?? p.form;
  const tones = [0x6c7d41, 0x4c6840, 0x808c48, 0x516c37, 0x728d50];
  for (let i = 0; i < 12; i++) {
    const x = 85.111 + i * 1.541;
    const level = (f.rise?.(x, 1) ?? 0) + 0.367;
    const d = i === 0 ? 0.57 : i === 11 ? 0.91 : i === 1 ? 1.109 : 1.459;
    p.box(x, level - 0.32, d / 2, 1.556, 0.449, d, 0x675742);
    p.box(x, level - 0.162, d, 1.518, 0.419 + (i % 3) * 0.017, 0.32, ash);
    if (i === 0 || i === 10 || f.dist > (f.mobile ? 105 : 149)) continue;
    for (let j = 0; j < 3; j++) {
      const n = 3 * i + j;
      const a = x + (j - 1) * 0.47,
        z = d * (0.39 + 0.218 * Math.sin(n * 16.53)) + 0.091;
      const height = 0.38 + Math.abs(Math.sin(n * 0.52)) * 0.71 + (i === 4 || i === 5 ? 0.522 : 0);
      for (let t = 0; t < 7; t++) {
        const angle = t * 2.399 + n,
          length = (0.38 + 0.038 * t) * height;
        const dx = Math.cos(angle) * length,
          dz = Math.sin(angle) * length;
        const h = height * (1 - t * 0.101),
          w = 0.089;
        const base = [a, level + 0.068, z];
        const tip = [a + dx, level + h + 0.166, z + dz];
        const side = Math.abs(dx) > Math.abs(dz) ? "wall" : "side";
        for (const dir of [-1, 1]) {
          const wing = [
            a + dx * 0.32 + dir * w * Math.sin(angle),
            level + h * 0.898 + 0.119,
            z + dz * 0.32 - dir * w * Math.cos(angle),
          ];
          object([base, wing, tip], 0, tones[(t + n + dir + 1) % tones.length], side);
        }
      }
    }
  }
}
export function lowReturn(f, p) {
  brackets(f, p);
  const { w } = f;
  if (f.bearing < 140 || w > 30) flood(p, w * 0.64);
}
