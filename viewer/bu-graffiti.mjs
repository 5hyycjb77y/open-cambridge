// Paint on the Grand Junction rail bridge. Colors, panel order and the plain
// block letters follow the photographs, span by span. The bubble-letter tags
// between them are invented: no artist's work is traced.
import * as T from "three";
import { clearer } from "./bu-bridge.mjs";

const W = 4096,
  H = 1536,
  ROW = 192,
  SPAN = W / 2,
  PANELS = 20,
  PW = SPAN / PANELS,
  PIER = Math.floor(W / 3);
const inks = ["#e9e6e2", "#d9a9c4", "#3d78b8", "#1c1c20", "#a5242b", "#86c3d6", "#e0c14a", "#5c9a55", "#8a62a8", "#e08a3c"];
const words = ["RIVR", "OAR", "BASN", "SKUL", "EDDY", "WAKE", "TIDE", "HERN", "FLOE", "GEES", "RUST", "DRFT"];
const block = '"Arial Narrow", "Helvetica Neue", Arial, sans-serif',
  fat = '"Arial Black", Impact, sans-serif';

function random(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];

// One hand-painted capital, a little uneven.
function letter(c, l, x, y, size, color, tilt = 0, wide = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(wide, 1);
  c.font = `700 ${size}px ${block}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(l, 0, 0);
  c.restore();
}
function plain(c, text, x, y, size, step, color, wide = 1) {
  [...text].forEach((l, i) => letter(c, l, x + i * step, y + ((i * 7) % 5) - 2, size, color, (((i * 13) % 7) - 3) * 0.014, wide));
}
// A rounded two-tone tag with a shadow, an outline and highlights.
function tag(c, r, x, y, w, h, text = pick(r, words)) {
  const fill = pick(r, inks),
    glow = pick(r, inks),
    dark = r() > 0.3 ? "#17171b" : "#f0ede7",
    step = w / text.length;
  const grade = c.createLinearGradient(0, -h / 2, 0, h / 2);
  grade.addColorStop(0, fill);
  grade.addColorStop(1, r() > 0.5 ? fill : glow);
  c.save();
  c.translate(x + step / 2, y + h / 2);
  c.font = `900 ${h}px ${fat}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = c.lineCap = "round";
  const at = [...text].map((l, i) => [l, i * step, (r() - 0.5) * h * 0.16, (r() - 0.5) * 0.3, step / (h * 0.66) + 0.12]);
  const each = (draw) => at.forEach(([l, dx, dy, tilt, wide]) => {
    c.save();
    c.translate(dx, dy);
    c.rotate(tilt);
    c.scale(Math.min(1.5, wide), 1);
    draw(l);
    c.restore();
  });
  c.strokeStyle = glow;
  c.lineWidth = h * 0.34;
  each((l) => c.strokeText(l, 0, 0));
  c.strokeStyle = dark;
  c.lineWidth = h * 0.22;
  each((l) => c.strokeText(l, h * 0.05, h * 0.05));
  for (const one of at) {
    const [l, dx, dy, tilt, wide] = one;
    c.save();
    c.translate(dx, dy);
    c.rotate(tilt);
    c.scale(Math.min(1.5, wide), 1);
    c.strokeStyle = dark;
    c.lineWidth = h * 0.17;
    c.strokeText(l, 0, 0);
    c.strokeStyle = c.fillStyle = grade;
    c.lineWidth = h * 0.07;
    c.strokeText(l, 0, 0);
    c.fillText(l, 0, 0);
    c.fillStyle = "rgba(255,255,255,.75)";
    c.beginPath();
    c.ellipse(-h * 0.16, -h * 0.27, h * 0.07, h * 0.03, -0.5, 0, 7);
    c.fill();
    c.restore();
  }
  c.restore();
}
// Quick marker handwriting: connected loops that spell nothing.
function scrawl(c, r, x, y, w, h, color = pick(r, inks)) {
  c.strokeStyle = color;
  c.lineWidth = 2.5 + r() * 4;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x, y + h * r());
  const n = 5 + Math.floor(r() * 4);
  for (let i = 1; i <= n; i++) {
    const p = x + (w * i) / n;
    c.bezierCurveTo(p - w / n, y - h * 0.2 * r(), p + w * 0.08, y + h * (0.9 + r() * 0.3), p, y + h * (0.2 + r() * 0.6));
  }
  c.stroke();
}
function drips(c, r, x, y, w, color, count) {
  c.fillStyle = color;
  for (let i = 0; i < count; i++) c.fillRect(x + r() * w, y, 1.5 + r() * 2.5, 8 + r() * 46);
}
// Brushed paint: uneven bands instead of a flat rectangle.
function brush(c, r, x, y, w, h, color, wear = 0.12) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
  for (let i = 0; i < w * 0.22; i++) {
    c.fillStyle = r() > 0.5 ? "rgba(255,255,255,.09)" : "rgba(30,20,24,.09)";
    c.fillRect(x + r() * w, y + r() * h * 0.5, 1 + r() * 4, h * (0.2 + r() * 0.5));
  }
  for (let i = 0; i < w * h * 0.02 * wear; i++) {
    c.fillStyle = `rgba(112,66,48,${0.15 + r() * 0.5})`;
    c.fillRect(x + r() * w, y + r() * h, 1 + r() * 2, 1 + r() * 5);
  }
}
function steelwork(c, r, x, w = SPAN) {
  // Rust bleeds from both flanges, and rivets line each stiffener.
  const top = c.createLinearGradient(0, 0, 0, ROW);
  top.addColorStop(0, "rgba(92,48,34,.75)");
  top.addColorStop(0.1, "rgba(92,48,34,.1)");
  top.addColorStop(0.78, "rgba(92,48,34,.06)");
  top.addColorStop(1, "rgba(84,42,28,.8)");
  c.fillStyle = top;
  c.fillRect(x, 0, w, ROW);
  for (let i = 0; i < 150; i++) {
    c.fillStyle = `rgba(${105 + r() * 60},${52 + r() * 34},${30 + r() * 20},${0.12 + r() * 0.35})`;
    c.fillRect(x + r() * w, r() > 0.5 ? 0 : ROW * (0.5 + r() * 0.4), 1 + r() * 4, 10 + r() * ROW * 0.45);
  }
  for (let k = 0; k <= PANELS; k++)
    for (let y = 10; y < ROW; y += 13) {
      c.fillStyle = "rgba(35,20,16,.4)";
      for (const o of [-13, 13]) c.fillRect(x + k * PW + o, y, 3, 3);
    }
}

// Each girder face is a list of twenty panels between stiffeners.
const each = (from, to, draw) => {
  for (let k = from; k < to; k++) draw(k, k * PW);
};
const faces = [
  // 0 Lilac and black stripes with big outlined capitals.
  (c, r) => {
    brush(c, r, 0, 6, SPAN, ROW - 12, "#d8cbd9", 0.18);
    each(0, PANELS, (k, x) => {
      if (k > 16) return;
      c.fillStyle = "#18161b";
      c.fillRect(x + PW * 0.62, 16, PW * (k < 9 && k > 3 ? 0.2 : 0.34), ROW - 34);
      c.fillStyle = "rgba(206,120,150,.5)";
      c.fillRect(x + PW * 0.58, 14, 4, ROW - 30);
    });
    c.fillStyle = "#c3222c";
    c.fillRect(PW * 1.05, 22, PW * 0.42, ROW - 48);
    [..."DDCER"].forEach((l, i) => {
      const x = PW * (5.3 + i * 1.55);
      c.save();
      c.translate(x, ROW * 0.52);
      c.scale(0.92, 1.12);
      c.font = `900 ${ROW * 0.78}px ${block}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineJoin = "round";
      c.strokeStyle = "#141217";
      c.lineWidth = 20;
      c.strokeText(l, 0, 0);
      c.fillStyle = "#dcd0de";
      c.fillText(l, 0, 0);
      c.restore();
    });
    c.fillStyle = "#3e8d4c";
    c.fillRect(PW * 2.6, 0, PW * 2.2, 15);
    scrawl(c, r, PW * 0.2, 30, PW * 0.6, 110, "#6d6673");
    each(17, PANELS, (k, x) => {
      brush(c, r, x, 6, PW, ROW - 12, pick(r, ["#dcd3d9", "#cbb8cb", "#e6e0df"]), 0.3);
      scrawl(c, r, x + 12, 22, PW - 26, 70, "#1c1a22");
      scrawl(c, r, x + 12, 100, PW - 26, 50, pick(r, ["#a5242b", "#3d78b8", "#1c1a22"]));
    });
  },
  // 1 Red, black and white, a blue strip, then white with worn red letters.
  (c, r) => {
    each(0, 9, (k, x) => {
      brush(c, r, x, 6, PW, ROW - 12, ["#9c1f2a", "#241a1d", "#8f1c26", "#a8242e", "#1f181b"][k % 5], 0.2);
      c.strokeStyle = "#ece8e3";
      c.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        c.lineWidth = 5 + r() * 9;
        c.beginPath();
        c.moveTo(x + r() * PW, 14 + r() * 60);
        c.lineTo(x + r() * PW, 70 + r() * 100);
        c.stroke();
      }
    });
    tag(c, r, 10, 60, PW * 2 - 20, 74);
    brush(c, r, PW * 7, 10, PW * 0.8, ROW - 26, "#2d5ea8", 0.1);
    [..."TIDE"].forEach((l, i) => letter(c, l, PW * 7.4, 36 + i * 38, 36, "#eef0f3"));
    each(9, PANELS, (k, x) => {
      brush(c, r, x, 6, PW, ROW - 12, k % 4 === 3 ? "#d9d2ca" : "#ebe7e3", 0.35);
      if (k % 2) {
        c.strokeStyle = "#b3262f";
        c.lineWidth = 15;
        c.beginPath();
        c.arc(x + PW * 0.45, ROW * (0.35 + r() * 0.25), 26 + r() * 16, r() * 3, 3.6 + r() * 3);
        c.stroke();
      } else drips(c, r, x, 20 + r() * 40, PW * 0.8, "#b3262f", 6);
    });
  },
  // 2 White hand-painted capitals on black, one to a panel.
  (c, r) => {
    each(0, 7, (k, x) => brush(c, r, x, 6, PW, ROW - 12, k === 2 ? "#a9a09a" : ["#3b8fc6", "#2f7fb8", "#4a9ccd"][k % 3], 0.3));
    tag(c, r, PW * 0.3, 56, PW * 1.7, 80);
    tag(c, r, PW * 3.2, 50, PW * 2.2, 88);
    c.fillStyle = "#121316";
    c.fillRect(PW * 6.4, 4, SPAN, ROW - 8);
    for (const [text, from] of [["NEYS", 7], ["CALLING", 13]])
      [...text].forEach((l, i) => {
        const x = (from + i + 0.5) * PW,
          tilt = [0, 0.05, -0.02, 0.02, 0.01, 0.05, -0.03][i];
        letter(c, l, x, ROW * 0.5 + (i % 3) * 3, 132, "#eceae6", tilt, 1.1);
        drips(c, r, x - 24, ROW * 0.72, 48, "rgba(236,234,230,.75)", l === "A" || l === "L" ? 4 : 1);
      });
    // Red marks over the S and the two panels after it.
    c.strokeStyle = "#8f2630";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(PW * 10.65, 18);
    c.lineTo(PW * 10.4, ROW - 26);
    c.stroke();
    brush(c, r, PW * 11, 8, PW * 0.35, ROW - 16, "#6d2a28", 0.3);
    for (let i = 0; i < 4; i++) letter(c, "X", PW * 12.3, 34 + i * 40, 42, "#6b2329", 0.1);
  },
  // 3 Painted panels, then old brown steel with faint handwriting.
  (c, r) => {
    each(0, PANELS, (k, x) => brush(c, r, x, 4, PW, ROW - 8, ["#5f4337", "#694a3b", "#57402f"][k % 3], 0.7));
    brush(c, r, 6, 10, PW - 10, ROW - 24, "#9c1f2a", 0.2);
    scrawl(c, r, 14, 30, PW - 34, 110, "#e8c74b");
    scrawl(c, r, 14, 50, PW - 34, 100, "#efece6");
    brush(c, r, PW + 6, 10, PW - 10, ROW - 24, "#e9e5e2", 0.15);
    [..."NUWR"].forEach((l, i) => letter(c, l, PW * 1.5, 36 + i * 40, 42, "#b4242e"));
    brush(c, r, PW * 2 + 6, 10, PW - 10, ROW - 24, "#27518f", 0.2);
    tag(c, r, PW * 2.12, 40, PW * 0.76, 52, "EB");
    tag(c, r, PW * 2.12, 108, PW * 0.76, 40, "OK");
    brush(c, r, PW * 3 + 6, 10, PW * 1.5, ROW - 24, "#a52a33", 0.2);
    tag(c, r, PW * 3.2, 48, PW * 1.2, 88, "OAR");
    tag(c, r, PW * 5, 44, PW, 86, "E2");
    tag(c, r, PW * 6.3, 50, PW * 1.3, 66, "WAK");
    each(8, PANELS, (k, x) => scrawl(c, r, x + 14, 50 + r() * 40, PW - 28, 50, k % 3 ? "rgba(28,20,18,.75)" : "rgba(225,215,205,.6)"));
  },
  // 4 Blue ground with white letters.
  (c, r) => {
    each(0, PANELS, (k, x) => brush(c, r, x, 6, PW, ROW - 12, k % 7 === 5 ? "#8a7468" : ["#3b8fc6", "#3486bd", "#4b9fd0"][k % 3], 0.35));
    for (let k = 0; k < 6; k++) tag(c, r, PW * (0.4 + k * 3.3), 42 + r() * 20, PW * 2.5, 90);
  },
  // 5 Pale tags that end in bright green.
  (c, r) => {
    each(0, PANELS, (k, x) => brush(c, r, x, 6, PW, ROW - 12, k > 16 ? "#7fc04a" : pick(r, ["#d7cdc6", "#c9b6b0", "#a9c4cf", "#cfa7b8"]), 0.4));
    for (let k = 0; k < 5; k++) tag(c, r, PW * (0.3 + k * 3.35), 40 + r() * 24, PW * 2.8, 96);
    [17, 18, 19].forEach((k) => scrawl(c, r, k * PW + 10, 24, PW - 24, 120, k % 2 ? "#17171b" : "#c3222c"));
  },
  ...[11, 23].map(() => (c, r) => {
    // 6, 7 Older layers over rust.
    each(0, PANELS, (k, x) => brush(c, r, x, 4, PW, ROW - 8, r() > 0.45 ? pick(r, inks) : "#74412f", 0.6));
    for (let k = 0; k < 7; k++) tag(c, r, PW * (0.2 + k * 2.85) + r() * 20, 36 + r() * 40, PW * (1.8 + r() * 0.8), 70 + r() * 30);
    for (let k = 0; k < 14; k++) scrawl(c, r, r() * (SPAN - 120), 10 + r() * 110, 60 + r() * 60, 50);
  }),
  ...[8, 9].map((n) => (c, r) => {
    // 8, 9 Cream steel with a narrow tall piece in most panels.
    each(0, PANELS, (k, x) => {
      brush(c, r, x, 4, PW, ROW - 8, pick(r, ["#b3a28f", "#a8947f", "#c0b2a0"]), 0.6);
      if ((k + n) % 5 === 4) return;
      const tint = pick(r, ["#8fc0d3", "#d99ab4", "#b9b3d6", "#a9d6c4", "#5d86b8", "#e3dedb"]);
      brush(c, r, x + 20, 10, PW - 40, 60 + r() * 100, tint, 0.3);
      tag(c, r, x + 18, 20 + r() * 40, PW - 36, 44 + r() * 14, pick(r, ["ED", "OR", "SK", "UP", "GO", "RB"]));
      scrawl(c, r, x + 18, 86 + r() * 30, PW - 36, 56, pick(r, ["#17171b", "#17171b", "#3d5fa8", "#b4242e"]));
      if (r() > 0.6) {
        c.fillStyle = pick(r, ["#e0c14a", "#d8453e", "#59b6c4"]);
        c.beginPath();
        c.ellipse(x + PW / 2, 120, 16, 26, r(), 0, 7);
        c.fill();
      }
    });
    c.fillStyle = "rgba(140,84,46,.32)";
    c.fillRect(0, ROW * 0.62, SPAN, ROW * 0.38);
  }),
  ...[10, 11].map((n) => (c, r) => {
    // 10, 11 Rust with one small painted rectangle to a panel.
    each(0, PANELS, (k, x) => {
      brush(c, r, x, 4, PW, ROW - 8, ["#6d402e", "#7b4a33", "#62392a"][k % 3], 0.9);
      const y = 34 + r() * 20,
        h = 78 + r() * 24;
      brush(c, r, x + 18, y, PW - 36, h, n === 10 ? pick(r, ["#e2d3bd", "#c9773a", "#d98a45", "#e8dfd2", "#b85a35"]) : pick(r, inks), 0.5);
      if (r() > 0.35) scrawl(c, r, x + 24, y + 14, PW - 48, h * 0.6, pick(r, ["#17171b", "#8f2a20", "#efece6"]));
      else tag(c, r, x + 20, y + 22, PW - 40, 42, pick(r, ["KH", "JA", "SO", "XU"]));
    });
  }),
];

const blue = "#1e5fae";
const stone = (c, r) => {
  brush(c, r, 0, 0, PIER, ROW, "#a4957e", 0);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(${r() > 0.5 ? "214,205,190" : "104,86,66"},${0.1 + r() * 0.3})`;
    c.fillRect(r() * PIER, r() * ROW, 3 + r() * 26, 2 + r() * 16);
  }
};
const flakes = (c, r, y, count) => {
  for (let i = 0; i < count; i++) {
    c.fillStyle = `rgba(196,200,204,${0.25 + r() * 0.5})`;
    c.fillRect(r() * PIER, y + (r() - 0.5) * 34, 2 + r() * 12, 2 + r() * 9);
  }
};
const field = (c, r, color) => {
  c.fillStyle = "#e8e6df";
  c.fillRect(10, 4, PIER - 20, ROW * 0.72);
  brush(c, r, 16, 12, PIER - 32, ROW * 0.64, color, 0);
};
const stones = [
  // 0 Yellow name on blue, with a later black S and pink spray.
  (c, r) => {
    field(c, r, blue);
    plain(c, "KURMAKOV", PIER * 0.4, 72, 104, 100, "#e8be35", 1.02);
    flakes(c, r, 116, 60);
    c.fillStyle = "rgba(222,86,152,.55)";
    for (let i = 0; i < 90; i++) {
      c.beginPath();
      c.arc(PIER - 56 + (r() - 0.5) * 80, 30 + (r() - 0.5) * 44, 2 + r() * 8, 0, 7);
      c.fill();
    }
    const x = PIER * 0.4 + 716;
    c.strokeStyle = "#1a1c22";
    c.lineWidth = 13;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x + 34, 20);
    c.bezierCurveTo(x - 60, 10, x - 66, 74, x - 8, 88);
    c.bezierCurveTo(x + 56, 104, x + 40, 172, x - 34, 160);
    c.stroke();
  },
  // 1 Three broad blue letters over a black D on bare stone.
  (c, r) => {
    c.strokeStyle = "#24242a";
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(PIER * 0.66, 34);
    c.lineTo(PIER * 0.66, 160);
    c.bezierCurveTo(PIER * 0.86, 172, PIER * 0.86, 20, PIER * 0.655, 34);
    c.stroke();
    plain(c, "MRC", PIER * 0.735, 82, 118, 122, "#2c4784", 1.25);
    plain(c, "MRC", PIER * 0.735 + 4, 84, 118, 122, "#2c4784", 1.25);
    tag(c, r, 60, 30, 420, 96);
  },
  (c, r) => {
    field(c, r, blue);
    tag(c, r, PIER * 0.55, 30, 380, 84);
    flakes(c, r, 116, 50);
  },
  (c, r) => {
    for (let i = 0; i < 4; i++) tag(c, r, 40 + i * 335, 26 + r() * 20, 280, 90);
  },
  // 4 Navy, with one small red square of letters at the nose.
  (c, r) => {
    brush(c, r, 0, 0, PIER, ROW * 0.84, "#243f6d", 0);
    [["AO", 40], ["EK", 74], ["TA", 108]].forEach(([t, y]) => plain(c, t, 60, y, 38, 34, "#c22c3a"));
    flakes(c, r, 150, 50);
  },
  (c, r) => {
    scrawl(c, r, 200, 24, 420, 100, "#24242a");
    scrawl(c, r, 760, 40, 320, 90, "#8f2a30");
  },
];

function atlas() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const cell = (x, y, w, draw) => {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.rect(0, 0, w, ROW);
    c.clip();
    draw();
    c.restore();
  };
  faces.forEach((draw, i) => {
    const r = random(71 + i * 977);
    cell((i % 2) * SPAN, Math.floor(i / 2) * ROW, SPAN, () => {
      draw(c, r);
      steelwork(c, r, 0);
    });
  });
  stones.forEach((draw, i) => {
    const r = random(5 + i * 331);
    cell((i % 3) * PIER, (6 + Math.floor(i / 3)) * ROW, PIER, () => {
      stone(c, r);
      draw(c, r);
      // Waterline stain.
      c.fillStyle = "rgba(58,44,32,.6)";
      c.fillRect(0, ROW - 20, PIER, 20);
    });
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

// Which face each span carries, counted from the Boston pier outward.
const downstream = [6, 5, 0, 1, 7, 6],
  upstream = [7, 11, 3, 2, 4, 6];
const slot = (i, side, outer) => (outer ? (side > 0 ? upstream : downstream)[i] : (side > 0 ? 10 : 8) + (i % 2));
const ribs = [
  (k) => (k > 16 ? 0xcfc4cb : 0xd6c9d6),
  (k) => (k < 9 ? [0x8f1f29, 0x9c2530, 0x5a1c22][k % 3] : 0xd9d2cc),
  (k) => (k < 7 ? 0x3b7fab : 0x39251f),
  () => 0x5a3527,
  () => 0x37789f,
  (k) => (k > 16 ? 0x6fa544 : 0xb7a79c),
  (k) => [0x74412f, 0xa88f86, 0x5d3427][k % 3],
  (k) => [0x74412f, 0x6d7f94, 0x5d3427][k % 3],
  () => 0x94806c,
  () => 0x94806c,
  () => 0x66392a,
  () => 0x66392a,
];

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
    // Stiffeners share the paint of the panels beside them.
    rib: (i, k, side, outer) => ribs[slot(i, side, outer)](side > 0 ? PANELS - k : k),
    girder(i, a, b, low, high, d, side, outer) {
      // Readers face the girder, so text on the upstream side runs back.
      const [l, r] = side > 0 ? [b, a] : [a, b],
        n = slot(i, side, outer),
        x = (n % 2) * SPAN,
        y = Math.floor(n / 2) * ROW;
      add([l, low, d], [r, low, d], [r, high, d], [l, high, d], [x + 2, y + 2, x + SPAN - 2, y + ROW - 2]);
    },
    pier(i, p, from, to, low, high, off, e) {
      const n = [e[1], -e[0]];
      const toward = (t, h, k) => {
        const q = p(t, h);
        return [q[0] + n[0] * k, h, q[2] + n[1] * k];
      };
      const crop = (s) => {
        const x = (s % 3) * PIER,
          y = (6 + Math.floor(s / 3)) * ROW;
        return [x + 2, y + 2, x + PIER - 2, y + ROW - 2];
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
