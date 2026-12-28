// Static detail is batched using the cruiser builder. Dimensions in Walk feet,
// local +Z faces Killian Court. Dimensions other than documented spans are estimates.
import * as T from "three";
import { parts } from "./dome-cruiser.mjs";

const red = 0xc72a28,
  cream = 0xfff1ca,
  dark = 0x172336,
  steel = 0x9faeb5,
  gold = 0xffba36,
  glass = 0x254966,
  wood = 0x854421;
const both = [-1, 1],
  half = Math.PI / 2;
export function painted(draw, w = 1024, h = 256, lit = false) {
  if (typeof document === "undefined") return new T.MeshBasicMaterial();
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const Material = lit ? T.MeshBasicMaterial : T.MeshLambertMaterial;
  return new Material({ map, side: T.DoubleSide, alphaTest: 0.35 });
}
export function label(text, bg = "#232531", fg = "#fff0cd") {
  return painted((c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fg;
    c.font = "900 180px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, w / 2, h * 0.54, w * 0.94);
  });
}
function tools(group) {
  const kit = parts(group);
  function disk(color, x, y, z, r, h, rx = 0) {
    kit.add(new T.CylinderGeometry(r, r, h, 32), color, x, y, z, rx);
  }
  function sign(text, x, y, z, w, h, bg, fg) {
    kit.add(new T.PlaneGeometry(w, h), label(text, bg, fg), x, y, z);
  }
  return { ...kit, disk, sign };
}
function engine({ add, box, rod, disk, sign }) {
  box(dark, 0, 1.65, 0, 24, 0.86, 6.3, 0.14);
  box(red, -8, 5.25, 0, 8.3, 7.4, 7.7, 0.43);
  box(red, 4.2, 4.64, 0, 15.8, 5.85, 7.55, 0.16);
  box(cream, -8, 8.52, 0, 8.31, 1.35, 7.85, 0.23);
  for (const s of both) {
    box(steel, s * 12, 1.72, 0, 1, 0.88, 8, 0.11);
    box(glass, -12.16, 6.86, s * 1.76, 0.15, 2.53, 3.26, 0.07);
    box(cream, -12.24, 4, s * 2.8, 0.18, 0.71, 1.28, 0.1);
    box(red, -10, 9.61, s * 2.8, 1.78, 0.83, 1.41, 0.15);
    for (const x of [-10.14, -6.18]) box(glass, x, 6.7, s * 3.85, 3.26, 2.55, 0.135, 0.12);
    box(cream, -0.1, 5.13, s * 3.88, 23.79, 0.31, 0.085);
    box(steel, -1.71, 1.81, s * 3.99, 8.35, 0.21, 0.62);
    for (const x of [-5.88, -1.6, 2.04, 6.16, 10.34]) box(0x6e181a, x, 4.98, s * 3.862, 0.067, 5.05, 0.058);
    for (const x of [-10.14, -6.18]) {
      box(steel, x + 0.92, 4.92, s * 3.95, 0.62, 0.13, 0.104, 0.04);
      box(steel, x, 6.69, s * 3.95, 0.075, 2.53, 0.068);
    }
    rod(steel, [-11.9, 6.12, 3.72 * s], [-12.3, 6.56, 4.42 * s], 0.068);
    box(dark, -12.31, 6.86, s * 4.43, 0.23, 1.06, 0.56, 0.083);
    for (const x of [-8.15, 4.51, 8.46])
      add(new T.TorusGeometry(1.83, 0.1, 8, 24, Math.PI), steel, x, 1.69, s * 3.97);
    for (const x of [-8.15, 4.51, 8.46]) {
      disk(0x1a2025, x, 1.69, s * 3.69, 1.69, 1.13, half);
      disk(steel, x, 1.69, s * 4.29, 1.01, 0.1, half);
      disk(red, x, 1.69, s * 4.36, 0.56, 0.12, half);
      for (let i = 0; i < 8; i++)
        disk(
          dark,
          x + 0.76 * Math.cos((i * Math.PI) / 4),
          1.69 + 0.76 * Math.sin((i * Math.PI) / 4),
          s * 4.37,
          0.079,
          0.08,
          half,
        );
    }
    for (const x of [-2.48, 1.51, 5.5, 9.49]) {
      box(steel, x, 4.26, s * 3.82, 3.66, 1.12, 0.15);
      box(dark, x, 4.26, s * 3.92, 0.86, 0.14, 0.06);
    }
    for (let j = 0; j < 4; j++) rod(steel, [-10, 9.6 + j * 0.45, s * 1.62], [12, 9.6 + j * 0.45, s * 1.62], 0.105);
    for (let i = 0; i < 21; i++) rod(steel, [i - 10, 9.58, s * 1.62], [i - 9, 10.95, s * 1.62], 0.073);
    box(steel, s * 8, 9.28, 0, 0.45, 0.7, 4.2);
    for (let i = 0; i < 4; i++) box(0xc99a65, 3.7, 7.91 + i * 0.39, s * 2.64, 14, 0.32, 1.05, 0.1);
  }
  for (let i = 0; i <= 18; i++) rod(steel, [i * 1.18 - 9.7, 9.6, -1.62], [i * 1.18 - 9.7, 9.6, 1.62], 0.11);
  for (let i = 0; i < 11; i++) box(steel, -12.26, 3.74, i * 0.32 - 1.6, 0.12, 2.12, 0.16);
  sign("MIT FIRE DEPT.", 4.05, 6.37, 3.86, 13.4, 1.83, "#ba252a");
  sign("MEMINIMUS", -8, 3.97, 3.9, 5.2, 1.09, "#ba252a");
}
function lander({ add, box, rod, disk, sign }) {
  // Four splayed legs and foil descent stage, cabin, windows, antenna and ladder.
  for (const s of both)
    for (const t of both) {
      const foot = [6 * s, 0.2, 6 * t];
      disk(gold, foot[0], 0.14, foot[2], 0.96, 0.28);
      rod(steel, [s * 2.3, 5.85, 2.3 * t], foot, 0.19);
      rod(dark, [s * 0.9, 3.1, 3 * t], [s * 5, 1.65, 5 * t], 0.109);
      rod(dark, [s * 3, 3.1, 0.9 * t], [s * 5, 1.65, 5 * t], 0.109);
    }
  add(new T.CylinderGeometry(4.49, 4.42, 3.65, 8), 0xd69026, 0, 4.62, 0, 0, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    add(
      new T.BoxGeometry(2.99, 3.19, 0.23),
      i % 2 ? 0xffc747 : 0xe4a135,
      4.14 * Math.sin(a),
      4.62,
      4.14 * Math.cos(a),
      0,
      a,
    );
  }
  add(new T.CylinderGeometry(1.12, 1.73, 1.78, 14), dark, 0, 1.97, 0);
  box(0xc4c9c7, 0, 8.74, -0.53, 6.36, 4.57, 5.63, 0.46);
  box(dark, 0, 8.31, 2.34, 5.88, 3.61, 1.42, 0.27);
  box(steel, 0, 7.9, 3.12, 1.91, 2.43, 0.21, 0.17);
  for (const s of both) {
    box(cream, s * 2, 9.1, 3.12, 1.64, 1.41, 0.14, 0.11, -s * 0.25);
    box(glass, s * 2, 9.1, 3.25, 1.41, 1.16, 0.12, 0.08, -s * 0.25);
    add(new T.CylinderGeometry(1.37, 1.37, 4.1, 10), steel, 3.3 * s, 8.5, -0.63, half);
    rod(steel, [s * 0.63, 0.35, 6.3], [s * 0.63, 6.5, 4.75], 0.073);
    rod(steel, [s * 1.8, 11, 0], [s * 2.51, 12.7, 0.45], 0.085);
  }
  for (let i = 0; i < 12; i++)
    rod(cream, [-0.63, 0.65 + i * 0.5, 6.23 - i * 0.126], [0.63, 0.65 + i * 0.5, 6.23 - i * 0.126], 0.058);
  add(
    new T.SphereGeometry(1.53, 24, 12, 0, 2 * Math.PI, 0, 1.22),
    new T.MeshPhongMaterial({ color: cream, side: T.DoubleSide }),
    2.6,
    13,
    0.6,
    -0.9,
  );
  rod(dark, [2.6, 13, 0.6], [2.6, 12.07, 2.24], 0.07);
  sign("USA", -2.38, 4.75, 4.32, 2, 1, "#ede9db", "#202744");
}
function flyer({ box, rod, add }) {
  const linen = 0xe8d2a1;
  for (const y of [2.1, 6.2]) {
    box(linen, 0, y, 0, 32, 0.21, 5.37, 0.1);
    for (let i = -15; i <= 15; i++) box(0xc19b6d, i, y + 0.11, 0, 0.057, 0.043, 5.31);
    for (const s of both) rod(wood, [-16, y, s * 2.58], [16, y, s * 2.58], 0.082);
  }
  for (const t of both) {
    for (let x = -15; x <= 15; x += 3) {
      rod(wood, [x, 2, t * 2.36], [x, 6.2, t * 2.36], 0.065);
      if (x < 15) for (const k of [0, 3]) rod(dark, [x + k, 2, t * 2.36], [x + 3 - k, 6.2, t * 2.36], 0.022);
    }
    rod(wood, [t * 2.5, 0.16, -4], [t * 2.5, 0.16, 6], 0.157);
    for (const z of [-2, 2]) rod(wood, [2.5 * t, 0.16, z], [2.5 * t, 2, z], 0.125);
    for (const y of [2, 6]) rod(wood, [2.45 * t, y, 2], [2.45 * t, 3.1, 8], 0.08);
    box(linen, 0, 3 + t * 0.69, 8, 10, 0.16, 1.97);
    box(wood, t * 5, 4, -3.22, 0.43, 5, 0.17, 0.05, t * 0.76);
    box(linen, t * 0.9, 4, -7, 0.14, 3, 2.81);
    rod(wood, [t * 0.9, 4, -7], [t * 3, 2, -1], 0.1);
  }
  box(dark, 0, 2.59, 0, 3.5, 0.9, 2.21, 0.12);
}
function policeBox({ box, sign, disk }) {
  const blue = 0x1a4478;
  box(blue, 0, 4.5, 0, 5.1, 9, 5.1);
  for (let i = 0; i < 3; i++) box(blue, 0, 9.2 + i * 0.24, 0, 5.99 - i * 0.56, 0.24, 5.99 - i * 0.56);
  box(blue, 0, 0.19, 0, 5.86, 0.38, 5.86);
  for (const s of both) {
    for (const t of both) box(blue, s * 2.49, 4.62, t * 2.49, 0.47, 9.12, 0.47);
    for (const x of [-1.08, 1.08]) {
      for (let j = 0; j < 4; j++) {
        const y = 1.41 + 1.83 * j,
          fill = j === 3 ? cream : 0x11345b;
        box(fill, x, y, s * 2.57, 1.74, 1.56, 0.075);
        box(fill, s * 2.57, y, x, 0.075, 1.56, 1.74);
      }
      for (const dx of [-0.3, 0.3]) {
        box(blue, x + dx, 6.9, s * 2.65, 0.08, 1.57, 0.12);
        box(blue, s * 2.65, 6.9, x + dx, 0.12, 1.57, 0.08);
      }
      box(blue, x, 6.91, s * 2.65, 1.76, 0.1, 0.13);
      box(blue, s * 2.65, 6.91, x, 0.13, 0.1, 1.76);
    }
    box(dark, 0, 8.52, s * 2.69, 5.64, 0.92, 0.26);
    box(dark, s * 2.69, 8.52, 0, 0.26, 0.92, 5.64);
  }
  sign("POLICE BOX", 0, 8.52, 2.84, 4.84, 0.8);
  box(cream, -1.06, 5.05, 2.62, 1.22, 1.35, 0.09);
  disk(cream, 0, 10.45, 0, 0.36, 1.06);
  disk(blue, 0, 11, 0, 0.51, 0.22);
}
function subway({ box, disk, sign }) {
  box(steel, 0, 2.76, 0, 15, 4.46, 4.14, 0.54);
  box(red, 0, 1.48, 0, 15.12, 0.76, 4.21, 0.12);
  box(dark, 0, 5.06, 0, 11, 0.22, 3.76);
  for (let i = 0; i < 9; i++) box(0x25578e, i * 1.17 - 4.68, 5.21, 0, 1.1, 0.11, 3.52);
  for (const s of both) {
    for (let i = 0; i < 10; i++) {
      const x = i * 1.4 - 6.3;
      if (i === 2 || i === 7) box(0x8896a4, x, 2.56, 2.14 * s, 1.4, 3.78, 0.11);
      box(glass, x, 3.46, 2.23 * s, 1.17, 1.41, 0.12, 0.13);
    }
    for (const x of [-5, -3.4, 3.4, 5]) disk(dark, x, 0.57, s * 1.63, 0.56, 0.37, half);
    box(glass, 7.48 * s, 3.27, 0, 0.13, 1.83, 3.38);
    for (const t of both) box(cream, 7.57 * s, 1.89, t * 1.4, 0.21, 0.32, 0.34);
  }
  sign("MIT", 0, 2.11, 2.2, 2, 0.57);
}
function piano({ box, rod }) {
  const oak = 0x452421;
  box(oak, 0, 2.5, -0.79, 7, 4.92, 1.75, 0.11);
  box(0x24191a, 0, 5, -0.82, 7.29, 0.19, 2.08, 0.05);
  box(wood, 0, 3.92, 0.09, 6.47, 1.41, 0.16, 0.06);
  box(oak, 0, 2.52, 0.82, 7, 0.34, 1.68, 0.08);
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * 0.121;
    box(cream, x, 2.75, 0.89, 0.113, 0.14, 1.21);
    if (![1, 4].includes(i % 7)) box(dark, x + 0.06, 2.91, 0.64, 0.071, 0.16, 0.72);
  }
  for (const s of both) {
    rod(oak, [s * 3.23, 0, 1.4], [s * 3.23, 2.5, 1.4], 0.14);
    box(oak, s * 3.28, 2.94, 0.86, 0.35, 0.52, 1.72, 0.08);
    box(gold, s * 0.22, 0.3, 0.24, 0.23, 0.12, 0.66, 0.05);
  }
}
function catapult({ box, rod, disk }) {
  for (const s of both) {
    box(wood, 0, 1.4, s * 3, 14, 0.76, 0.6);
    for (const t of both) {
      rod(wood, [5 * t, 1.45, 3 * s], [0, 8, 3 * s], 0.36);
      disk(0x563424, t * 5, 1.38, s * 3.56, 1.38, 0.57, half);
      disk(gold, t * 5, 1.38, s * 3.91, 0.41, 0.17, half);
    }
  }
  rod(steel, [0, 7.7, -4], [0, 7.7, 4], 0.32);
  rod(wood, [-5, 2, 0], [6, 14.54, 0], 0.41);
  box(dark, -5, 2, 0, 2.4, 2.4, 3, 0.17);
  disk(wood, 6, 14.4, 0, 2.1, 0.54);
}
export function objectModel(id, group) {
  const kit = tools(group);
  const { add, box, disk, rod, sign } = kit;
  const draw = { engine, apollo: lander, flyer, box: policeBox, piano, train: subway, catapult }[id];
  if (draw) draw(kit);
  else if (id === "cheese") {
    box(0xffb121, 0, 3, 0, 10, 6, 7, 0.26);
    for (const s of both)
      for (let i = 0; i < 7; i++) {
        const r = 0.31 + (i % 3) * 0.17;
        add(
          new T.CircleGeometry(r, 24),
          0xcd7111,
          5.01 * s,
          1 + (i % 3) * 1.73,
          2.4 * Math.sin(i * 4),
          0,
          s * half,
        );
      }
    for (let i = 0; i < 13; i++) {
      const x = 3.9 * Math.cos(i * 7),
        y = 3 + 2.05 * Math.sin(i * 5);
      disk(0xce6912, x, y, 3.52, 0.22 + 0.32 * (i % 3), 0.07, half);
      disk(0xe48211, x, y, 3.56, 0.17 + 0.22 * (i % 3), 0.03, half);
    }
    for (let i = -1; i <= 1; i++) disk(0xd77c0d, i * 2.94, 6.03, i % 2, 0.78, 0.07);
  } else if (id === "weight") {
    add(new T.CylinderGeometry(5.2, 9.4, 9, 4), 0x313644, 0, 4.5, 0, 0, Math.PI / 4);
    add(new T.TorusGeometry(1.84, 0.55, 10, 40), dark, 0, 10.52, 0);
    add(new T.PlaneGeometry(7, 3.84), label("48 UNITS", "#212431"), 0, 4.5, 5.28, -0.32);
    add(new T.PlaneGeometry(4, 1.32), label("ACME", "#232637"), 0, 7.51, 4.36, -0.32);
  } else if (id === "beanie") {
    disk(red, 0, 1.7, 0, 1.13, 3.4);
    for (const s of both) box(red, 11 * s, 3.58, 0, 22, 0.53, 3.34, 0.24);
    disk(gold, 0, 4, 0, 1.41, 1.22);
  } else if (id === "dreidel") {
    add(new T.CylinderGeometry(5, 0, 4.2, 4), gold, 0, 2.1, 0, 0, Math.PI / 4);
    box(0x164479, 0, 7.79, 0, 7.1, 7.2, 7.1, 0.15);
    disk(gold, 0, 13, 0, 0.84, 3.52);
    for (let i = 0; i < 4; i++) {
      const a = i * half;
      add(
        new T.PlaneGeometry(5.74, 6.24),
        painted(
          (c) => {
            c.fillStyle = "#ffcf63";
            c.font = "bold 378px Arial";
            c.textAlign = "center";
            c.fillText("נ ג ה ש".split(" ")[i], 256, 362);
          },
          512,
          512,
        ),
        3.59 * Math.sin(a),
        7.74,
        3.59 * Math.cos(a),
        0,
        a,
      );
    }
  } else return false;
  kit.finish();
  return true;
}
