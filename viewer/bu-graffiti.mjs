// Paint on the Grand Junction rail bridge. The layers and colors follow the
// photographs, but every tag is invented here: no artist's work is traced.
// Three plain words are legible in the photos and are set in simple letters.
import * as T from "three";
import { clearer } from "./bu-bridge.mjs";

const W = 2048,
  H = 1024,
  ROW = 128;
const inks = ["#e9e6e2", "#d9a9c4", "#3d6fb3", "#1c1c20", "#a5242b", "#79b6cf", "#e0c14a", "#5c9a55", "#8a62a8"];
const ribs = [0xd8d3cf, 0xc99db4, 0x74412f, 0x4a6f9f, 0x74412f, 0xc9c4bd, 0x8b3431];
const words = ["RIVR", "OAR", "BASN", "SKULL", "EDDY", "WAKE", "TIDE", "HERON", "FLOE", "GEESE", "RUST", "DRIFT"];

function random(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
function plain(c, text, x, y, size, step, color) {
  c.font = `700 ${size}px "Arial Narrow", Arial, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  [...text].forEach((l, i) => {
    c.save();
    c.translate(x + i * step, y + ((i * 7) % 5) - 2);
    c.rotate((((i * 13) % 7) - 3) * 0.012);
    c.fillText(l, 0, 0);
    c.restore();
  });
}
function tag(c, r, x, y, w, h) {
  const text = words[Math.floor(r() * words.length)],
    ink = inks[Math.floor(r() * inks.length)],
    edge = r() > 0.5 ? "#17171a" : "#efece6";
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.transform(1, (r() - 0.5) * 0.14, (r() - 0.5) * 0.5, 1, 0, 0);
  c.font = `900 italic ${h * 0.95}px "Arial Black", Impact, sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.lineWidth = h * 0.24;
  c.strokeStyle = edge;
  c.strokeText(text, 0, 0, w);
  c.lineWidth = h * 0.1;
  c.strokeStyle = inks[Math.floor(r() * inks.length)];
  c.strokeText(text, 0, 0, w);
  c.fillStyle = ink;
  c.fillText(text, 0, 0, w);
  c.restore();
}
function scrawl(c, r, x, y, w, h) {
  c.strokeStyle = inks[Math.floor(r() * inks.length)];
  c.lineWidth = 2 + r() * 4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y + h * r());
  for (let i = 1; i <= 6; i++)
    c.quadraticCurveTo(x + (w * (i - 0.5)) / 6, y + h * (r() * 1.4 - 0.2), x + (w * i) / 6, y + h * r());
  c.stroke();
}
function weather(c, r, y, amount) {
  // Sun and rust have dulled the older layers.
  c.fillStyle = "rgba(104,82,68,.24)";
  c.fillRect(0, y, W, ROW);
  for (let i = 0; i < amount; i++) {
    c.fillStyle = `rgba(${95 + r() * 50},${48 + r() * 30},${32 + r() * 20},${0.1 + r() * 0.35})`;
    c.fillRect(r() * W, y + r() * ROW * 0.6, 1 + r() * 5, 10 + r() * ROW);
  }
}
function wall(c, row, seed) {
  const r = random(seed),
    y = row * ROW;
  c.save();
  c.beginPath();
  c.rect(0, y, W, ROW);
  c.clip();
  c.fillStyle = "#74412f";
  c.fillRect(0, y, W, ROW);
  for (let x = 0; x < W; ) {
    const w = 50 + r() * 260;
    if (r() > 0.22) {
      c.fillStyle = inks[Math.floor(r() * inks.length)];
      c.globalAlpha = 0.75 + r() * 0.25;
      c.fillRect(x, y + r() * 24, w, ROW - r() * 30);
      c.globalAlpha = 1;
    }
    x += w * 0.85;
  }
  for (let x = -20; x < W; x += 130 + r() * 90) tag(c, r, x, y + 12 + r() * 20, 150 + r() * 130, 64 + r() * 34);
  for (let i = 0; i < 26; i++) scrawl(c, r, r() * W, y + r() * 60, 50 + r() * 90, 30 + r() * 50);
  weather(c, r, y, 260);
  c.restore();
}
function panel(c, slot, back, write, seed) {
  const x = (slot % 3) * 682,
    y = 6 * ROW + Math.floor(slot / 3) * ROW,
    r = random(seed);
  c.save();
  c.beginPath();
  c.rect(x, y, 682, ROW);
  c.clip();
  c.fillStyle = "#9b907d";
  c.fillRect(x, y, 682, ROW);
  if (back) {
    c.fillStyle = back;
    c.fillRect(x + 6, y + 12, 670, ROW - 34);
    c.strokeStyle = "#e4e2db";
    c.lineWidth = 5;
    c.strokeRect(x + 6, y + 12, 670, ROW - 34);
  }
  write(x, y, r);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(150,138,118,${0.15 + r() * 0.5})`;
    c.fillRect(x + r() * 682, y + ROW * (0.55 + r() * 0.45), 2 + r() * 16, 1 + r() * 6);
  }
  c.fillStyle = "rgba(62,52,42,.55)";
  c.fillRect(x, y + ROW - 15, 682, 15);
  c.restore();
}
function atlas() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return null;
  for (let i = 0; i < 5; i++) wall(c, i, 71 + i * 977);
  // Row 5: white words on a black band.
  wall(c, 5, 9001);
  c.fillStyle = "#121316";
  c.fillRect(380, 5 * ROW + 4, 1230, ROW - 8);
  plain(c, "CALLING", 690, 5.5 * ROW, 104, 104, "#e8e8e4");
  const blue = "#1f5aa6";
  panel(c, 0, blue, (x, y) => plain(c, "KURMAKOV", x + 372, y + 58, 62, 40, "#e6c63f"), 5);
  panel(c, 1, null, (x, y, r) => {
    plain(c, "MRC", x + 520, y + 60, 80, 56, "#2b4f9c");
    tag(c, r, x + 40, y + 24, 250, 64);
  }, 6);
  panel(c, 2, blue, (x, y, r) => tag(c, r, x + 420, y + 26, 220, 60), 7);
  panel(c, 3, null, (x, y, r) => {
    for (let i = 0; i < 3; i++) tag(c, r, x + 20 + i * 210, y + 22 + r() * 14, 190, 62);
  }, 8);
  panel(c, 4, "#24406e", () => {}, 9);
  panel(c, 5, null, (x, y, r) => scrawl(c, r, x + 100, y + 20, 300, 70), 10);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export function graffiti(parent) {
  const pos = [],
    uv = [];
  // Corners run left to right along the bottom, then the top, as read.
  const add = (a, b, c, d, [u, v, x, y]) => {
    for (const [p, s, t] of [[a, u, y], [b, x, y], [c, x, v], [a, u, y], [c, x, v], [d, u, v]]) {
      pos.push(p[0], p[1], -p[2]);
      uv.push(s / W, 1 - t / H);
    }
  };
  return {
    rib: (i, k, side) => ribs[(i * 5 + k * 3 + (side > 0 ? 2 : 0)) % ribs.length],
    girder(i, a, b, low, high, d, side, outer) {
      // Readers face the girder, so text on the upstream side runs back.
      const [l, r] = side > 0 ? [b, a] : [a, b];
      const row = outer && side > 0 && i === 3 ? 5 : (i * 2 + (side > 0 ? 1 : 0) + (outer ? 0 : 3)) % 5;
      add([l, low, d], [r, low, d], [r, high, d], [l, high, d], [0, row * ROW + 2, W, (row + 1) * ROW - 2]);
    },
    pier(i, p, from, to, low, high, off, e) {
      const n = [e[1], -e[0]];
      const toward = (t, h, k) => {
        const q = p(t, h);
        return [q[0] + n[0] * k, h, q[2] + n[1] * k];
      };
      const crop = (slot) => {
        const x = (slot % 3) * 682,
          y = 6 * ROW + Math.floor(slot / 3) * ROW;
        return [x + 2, y + 2, x + 680, y + ROW - 2];
      };
      const [front, back] = { 1: [3, 5], 2: [1, 3], 3: [0, 4], 4: [2, 4], 5: [5, 3] }[i];
      // n points toward Cambridge or Boston depending on the skew's sign.
      const boston = n[0] < 0 ? off : -off;
      add(toward(from, low, boston), toward(to, low, boston), toward(to, high, boston), toward(from, high, boston), crop(front));
      add(toward(to, low, -boston), toward(from, low, -boston), toward(from, high, -boston), toward(to, high, -boston), crop(back));
    },
    finish() {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geometry.computeVertexNormals();
      const map = atlas();
      const mesh = new T.Mesh(geometry, clearer(new T.MeshLambertMaterial({ map, color: map ? 0xffffff : 0x74412f, side: T.DoubleSide })));
      mesh.name = "Rail bridge graffiti";
      mesh.receiveShadow = true;
      parent.add(mesh);
    },
  };
}
