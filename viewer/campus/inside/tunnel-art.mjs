// Shared painted surfaces. The gallery is a series of original illustrations
// on bare concrete, not scans or reproductions of the changing student work.
import * as T from "three";

export const cell = (id, bleed = 0.003) => {
  const left = (id % 8) / 8,
    top = 1 - Math.floor(id / 8) / 8;
  return [left + bleed, top - 0.125 + bleed, left + 0.125 - bleed, top - bleed];
};
export function tunnelArt() {
  const canvas = document.createElement("canvas"),
    px = innerWidth < 800 ? 224 : 384;
  canvas.width = canvas.height = 8 * px;
  const c = canvas.getContext("2d");
  c.scale(px / 384, px / 384);
  let seed = 701;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(x, y, w, h, ink) {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
  }
  function wash(...inks) {
    const g = c.createLinearGradient(0, 0, 0, 384);
    for (let i = 0; i < inks.length; i++) g.addColorStop(i / (inks.length - 1), inks[i]);
    rect(0, 0, 384, 384, g);
  }
  function circle(x, y, r, col, ry = r) {
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  function path(ink, width, points, fill = false) {
    c.beginPath();
    for (const p of points) c.lineTo(...p);
    if (fill) {
      c.fillStyle = ink;
      c.fill();
    } else {
      c.lineWidth = width;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  function light(x, y, r, col) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, col);
    glow.addColorStop(1, col.slice(0, 7) + "00");
    rect(x - r, y - r, 2 * r, 2 * r, glow);
  }
  function print(t, x, y, size, color, max = 354) {
    c.fillStyle = color;
    c.font = "bold " + size + "px Helvetica,Arial,sans-serif";
    c.fillText(t, x, y, max);
  }
  function ellipse(x, y, aspect, rotation, r, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    circle(0, 0, r, color, r * aspect);
    c.restore();
  }
  const bone = "#eeeee0",
    prussian = "#162f46",
    blue = "#2762a1",
    aqua = "#34a5a2",
    orange = "#ec8046",
    ink = "#182627",
    rose = "#d4414b",
    clay = "#a73629",
    pink = "#eb9aac",
    mint = "#85cfae",
    gold = "#e9b83d",
    paper = "#fffae8";
  const palette = [blue, orange, rose, aqua, gold, ink, mint, pink];
  function paintWall(i) {
    wash("#847e72", "#e2dbc9", "#f0ebd8", "#dad4be", "#aea591");
    for (let p = 0; p < 1900; p++)
      circle(R() * 384, R() * 384, 0.25 + R() ** 6 * 2, p % 2 ? "#78634322" : "#4f463415");
    for (let p = 0; p < 20; p++) rect(R() * 384, R() * 384, R() * 1.5, R() * 47, "#6f53300d");
    if (i === 1 || i === 3) {
      for (let k = 0; k < 15; k++) {
        const y = k * 25.6;
        rect(0, y, 385, 1.4, "#463f363b");
        rect(0, y + 1, 385, 1, "#fff9e540");
        for (let x = (k % 2) * 32; x < 384; x += 64) {
          rect(x, y, 1.2, 25, "#493d313c");
          rect(x + 1, y, 1, 25, "#fffdf027");
          if (R() > 0.5) rect(x, y + 2, 64, 23, "#836f5310");
        }
      }
    }
    if (i === 2 || i === 3) {
      rect(0, 257, 384, 127, "#42697880");
      rect(0, 254, 384, 3, "#324e56cc");
      rect(0, 251, 384, 2, "#e7e2cf");
    }
    if (i === 4) {
      rect(0, 0, 384, 384, "#eff6ff30");
      rect(2, 0, 1.5, 384, "#55443247");
    }
    if (i === 5) {
      rect(0, 0, 384, 384, "#f7deb046");
      rect(4, 0, 1.5, 384, "#7757323e");
    }
  }
  function gallery(k) {
    paintWall(6);
    c.save();
    c.translate(192, 177);
    // The common horizontal band aligns the characters over the lower rail.
    c.scale(0.93, 0.81);
    switch (k) {
      case 0: {
        for (let j = 0; j < 7; j++)
          circle(0, 0, 144 - j * 15, j % 2 ? bone : [orange, blue, rose, gold][j / 2]);
        c.rotate(-0.12);
        rect(-206, -32, 412, 70, ink);
        print("BORDERLINE", -175, 21, 54, paper, 350);
        break;
      }
      case 1:
      case 12: {
        for (let j = 0; j < 13; j++) {
          const x = 205 * (R() - 0.5) * 1.6,
            y = 220 * (R() - 0.5),
            r = 23 + R() * 38;
          path("#25524c", 3, [
            [x, y],
            [x * 0.75, 100],
            [x * 0.5, 137],
          ]);
          for (let i = 0; i < 9; i++) {
            const a = (i * Math.PI * 2) / 9;
            ellipse(
              x + r * 0.63 * Math.cos(a),
              y + r * 0.63 * Math.sin(a),
              0.43,
              a,
              r * 0.6,
              (k === 1 ? [orange, gold, rose] : [pink, blue, aqua])[j % 3],
            );
          }
          circle(x, y, r * 0.32, prussian);
          for (let n = 0; n < 15; n++)
            circle(x + (R() - 0.5) * r * 0.48, y + (R() - 0.5) * r * 0.48, 1.1, gold);
        }
        break;
      }
      case 2:
      case 11: {
        for (const [x, y, r] of [
          [-85, -34, 74],
          [45, 0, 34],
          [116, -74, 49],
          [-140, 76, 24],
        ]) {
          circle(x, y, r, k === 2 ? blue : prussian, r * 0.7);
          for (let j = -2; j <= 2; j++) {
            const points = [];
            for (let i = 0; i < 52; i++)
              points.push([x + (j * r) / 3 + Math.cos(i / 5 + j) * i * 0.33, y + (r * i) / 24]);
            path(k === 2 ? blue : prussian, 3, points);
          }
          for (let m = 0; m < 5; m++)
            ellipse(
              x + (m - 2) * r * 0.32,
              y,
              0.24,
              Math.PI * 0.5,
              r * 0.48,
              k === 2 ? "#457cbc" : "#3eb4b1",
            );
        }
        break;
      }
      case 3:
      case 9:
      case 16: {
        circle(-45, -36, 95, [gold, orange, rose][k % 3]);
        const tones =
          k === 3
            ? [mint, aqua, "#246889", prussian]
            : k === 9
              ? [pink, rose, clay, "#51243b"]
              : ["#bbaeda", "#768acc", blue, prussian];
        for (let j = 0; j < 4; j++) {
          let p = [[-178, 132]];
          for (let x = -178; x <= 178; x += 8)
            p.push([
              x,
              10 + j * 30 + Math.cos(x / 51 + j * 1.7) * 29 + 18 * Math.sin(x / 13) * R() - R() * 25,
            ]);
          p.push([178, 132]);
          path(tones[j], 0, p, true);
        }
        for (let h = 0; h < 8; h++) {
          let x = 30 + R() * 132,
            y = -148 + R() * 68;
          path(ink, 3, [
            [x - 12, y],
            [x, y + 6],
            [x + 10, y - 2],
          ]);
        }
        break;
      }
      case 4:
      case 13: {
        c.rotate(0.24);
        for (let i = 0; i < 29; i++) {
          const a = i * 2.39996,
            x = 29 * Math.sqrt(i) * Math.cos(a),
            y = 29 * Math.sqrt(i) * Math.sin(a);
          c.save();
          c.translate(x, y);
          c.rotate(Math.cos(a) * 0.65);
          const p = k === 4 ? [clay, rose, orange, gold] : [aqua, blue, mint, prussian];
          path(
            p[i % 4],
            0,
            [
              [-15, 0],
              [-41, 21],
              [-38, -19],
            ],
            true,
          );
          circle(1, 0, 29, p[i % 4], 17);
          circle(15, -3, 6, paper);
          circle(16, -3, 3, ink);
          for (let j = 0; j < 3; j++) rect(-14 + j * 5, -9, 2, 18, "#ffffff50");
          c.restore();
        }
        break;
      }
      case 5:
      case 15: {
        circle(0, 0, 162, prussian);
        for (let j = 0; j < 220; j++) {
          let a = R() * 7,
            r = R() * 158;
          circle(Math.cos(a) * r, Math.sin(a) * r, R() * 2, "#fff3bb");
        }
        circle(-35, -6, 77, k === 5 ? pink : mint);
        for (let t = -68; t < 73; t += 9) {
          const w = Math.sqrt(77 ** 2 - t * t);
          rect(-35 - w, t - 6, w * 2, R() * 8, k === 5 ? "#b43e5a" : "#2e8284");
        }
        c.rotate(-0.34);
        c.beginPath();
        c.ellipse(-31, -17, 174, 25, 0, 0.23, 3.28);
        c.lineWidth = 9;
        c.strokeStyle = gold;
        c.stroke();
        circle(94, -61, 21, orange);
        break;
      }
      case 6:
      case 14: {
        const p = k === 6 ? [aqua, mint, blue, prussian] : [clay, orange, gold, prussian];
        for (let i = 0; i < 13; i++) {
          const x = i * 26 - 164,
            y = R() * 158 - 89;
          rect(x, y, 28, 128 - y, p[i % 4]);
          for (let l = 0; l < 3; l++)
            for (let j = y + 7; j < 118; j += 13) if (R() > 0.25) rect(x + l * 8 + 4, j, 4, 7, paper);
        }
        path(ink, 4, [
          [-196, 85],
          [0, -12],
          [196, 85],
        ]);
        for (let i = -6; i <= 6; i++) rect(i * 31, Math.abs(i) * 15 - 10, 3, 130 - Math.abs(i) * 15, ink);
        rect(-187, 117, 374, 11, ink);
        rect(-4, -107, 9, 223, ink);
        break;
      }
      case 7:
      case 17: {
        for (let i = 0; i < 37; i++) {
          c.rotate(0.17);
          const q = k === 7 ? [ink, aqua, prussian, blue] : [rose, orange, clay, pink];
          const len = R() * 40 + 124;
          path(q[i % 4], 4, [
            [0, 0],
            [len, 0],
            [len + 18, 11],
          ]);
          circle(len + 18, 11, 6, q[i % 4]);
        }
        circle(0, 0, 81, paper);
        for (let i = 0; i < 7; i++)
          circle(0, 0, 72 - 10 * i, [blue, rose, prussian, mint, gold, clay, bone][i]);
        break;
      }
      case 8:
      case 18: {
        for (let i = 0; i < 6; i++) {
          const col =
            k === 8 ? [aqua, mint, prussian, orange, rose, clay] : [ink, blue, "#674c77", gold, rose, aqua];
          for (let j = 0; j < 6; j++) {
            const x = i * 54 - 162,
              y = j * 48 - 145,
              dir = R() > 0.5 ? 0 : 1;
            path(
              col[(i + j) % 6],
              0,
              [
                [x, y],
                [x + 54, y + 48],
                [x + dir * 54, y + (1 - dir) * 48],
              ],
              true,
            );
            if ((i + j) % 3 === 0) circle(x + 28, y + 24, 15, paper);
          }
        }
        break;
      }
      case 10: {
        for (let j = 0; j < 5; j++)
          for (let t = 0; t < 19; t++) {
            const points = [];
            for (let x = -197; x < 199; x += 2)
              points.push([x, Math.sin(x / 37 + j) * 28 + Math.cos(x / 17 + j) * 9 + 45 * j - 127 + t * 3]);
            path([orange, pink, blue, prussian, aqua][j], 2.25, points);
          }
        break;
      }
      default: {
        const shape = [
          [0, 0],
          [105, -148],
          [176, -140],
          [158, -71],
          [62, -1],
          [158, 63],
          [125, 111],
          [46, 103],
        ];
        for (let n = 0; n < 2; n++) {
          c.scale(-1, 1);
          path(prussian, 0, shape, true);
          for (let i = 0; i < 37; i++) {
            const x = R() * 107 + 20,
              y = -x * 0.61 - 13 + R() * 45;
            ellipse(x, y, 0.43, -0.6, 22, palette[i % 6]);
            ellipse(x * 0.77, y * -0.9, 0.34, 0.62, 15, [orange, gold, aqua][i % 3]);
          }
        }
        ellipse(0, 0, 0.14, 1.57, 93, ink);
        path(ink, 4, [
          [-42, -132],
          [0, -59],
          [46, -137],
        ]);
      }
    }
    c.restore();
  }
  function finish(id) {
    if (id < 6) paintWall(id);
    else if (id === 6) {
      wash("#56452d", "#b2834e", "#b1824e", "#825333");
      for (let j = 0; j < 600; j++)
        rect(R() * 384, R() * 384, R() * 106, 1, j % 3 ? "#ffd29024" : "#1e130c21");
    } else if (id === 7) {
      wash("#373e3c", "#0c1110", "#637679", "#2c3332");
      for (let x = 0; x < 390; x += 14) rect(x, 0, 3, 384, "#b9d8d22e");
    } else if (id === 8) {
      wash("#576967", "#e4e5d8", "#b0b8b1", "#54605c");
      for (let j = 0; j < 300; j++) rect(R() * 384, R() * 384, 1, R() * 90, "#ffffff12");
    } else if (id === 9) {
      wash("#798c93", "#fffeec", "#aacca0", "#43573a");
      for (let j = 0; j < 360; j++) {
        const x = R() * 384,
          y = R() * 154 + 224;
        circle(x, y, R() * 28, ["#9c9d59", "#919150", "#9eb971", "#617242", "#46654a"][j % 5], R() * 13);
      }
    } else if (id === 10) {
      wash("#212a2c", "#3c5258", "#758685", "#35484b");
      for (let y = 6; y < 384; y += 15) {
        rect(0, y, 384, 3, "#afc6c9");
        rect(0, y + 5, 384, 6, "#252d2f");
      }
    } else if (id === 11) {
      wash("#e3f3f1", "#fffeee", "#a4ad98", "#768c8a");
      for (let i = 0; i < 92; i++) rect(i * 4, 0, 2, 384, "#f9fffb6f");
    } else if (id === 12) {
      wash("#59372e", "#6c4839", "#331e19");
      light(191, 191, 191, "#da3100");
      light(191, 191, 131, "#f89300");
      circle(191, 191, 102, "#ffcc34");
      light(192, 192, 118, "#fffffc");
    } else if (id === 13) {
      wash("#182529", "#3f494a", "#1b2628");
      for (let j = -384; j < 384; j += 36) {
        path("#cdd3c8", 2, [
          [j, 0],
          [j + 384, 384],
        ]);
        path("#98a09b", 2, [
          [j, 384],
          [j + 384, 0],
        ]);
      }
    } else if (id === 14) {
      wash("#645e55", "#564a42", "#54463a");
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(52 + i * 93, 64 + j * 128);
          c.rotate((R() - 0.5) * 0.16);
          const col = palette[Math.floor(R() * 8)];
          rect(-44, -58, 88, 116, j % 2 ? col : paper);
          rect(-37, -46, 63, 6, j % 2 ? paper : col);
          circle(0, 1, 24, j % 2 ? paper : col);
          for (let y = 32; y < 54; y += 5) rect(-35, y, R() * 22 + 46, 2, j % 2 ? paper : col);
          c.restore();
        }
    } else if (id === 15) {
      rect(0, 0, 384, 384, "white");
    } else if (id < 36) {
      gallery(id - 16);
    } else if (id === 36) {
      wash("#785039", "#5e3824", "#4b2c1f");
      for (let i = 0; i < 520; i++)
        rect(R() * 384, R() * 384, 2, R() * 320, i % 3 ? "#eeaf5b0f" : "#170f091d");
    } else if (id === 37) {
      wash("#d9d4bf", "#eae5ce", "#dbd1ae");
      for (let i = 0; i < 26; i++) {
        let col = palette[Math.floor(R() * 7)];
        circle(R() * 374, R() * 377, 15 + R() * 69, col);
      }
    } else if (id === 38) {
      wash("#696a66", "#56574f", "#494d4b");
      for (let y = 0; y <= 384; y += 11) {
        rect(0, y, 384, 6, "#101716");
        rect(0, y + 7, 384, 2, "#a19f91");
      }
    } else if (id === 39) {
      wash("#1f272b", "#4c6264", "#262a2a");
      for (let y = 0; y < 384; y += 32) rect(0, y, 384, 1, "#a9c2c583");
      for (let x = 0; x < 384; x += 32) rect(x, 0, 1, 384, "#a9c2c580");
    } else if (id === 40) {
      rect(0, 0, 384, 384, "#ededdb");
      for (let i = 0; i < 14; i++) {
        const col = palette[i % 8],
          x = R() * 384,
          y = R() * 384;
        for (let j = 0; j < 16; j++) circle(x + (R() - 0.5) * 73, y + R() * 86, 2 + R() * 3, col);
      }
      for (let j = 0; j < 7; j++) rect(0, 70 - j * 5, 384, j === 0 ? 11 : 2, j === 0 ? ink : "#5f7881");
    } else if (id === 41) {
      wash("#fbf6df", "#ffffff", "#e2dcca");
      rect(0, 0, 384, 24, clay);
      rect(15, 38, 180, 12, ink);
      for (let x = 0; x < 3; x++)
        for (let j = 0; j < 26; j++) rect(18 + x * 122, 70 + j * 11, 33 + R() * 66, 3, "#665f52");
      rect(141, 90, 89, 102, "#edb963");
      rect(261, 216, 91, 69, "#548ea1");
      for (let i = 0; i < 5; i++) circle(145 + R() * 73, 112 + R() * 70, 15, [ink, paper, rose][i % 3]);
    } else if (id === 42) {
      rect(0, 0, 384, 384, "#674532");
      light(196, 192, 290, "#fbe9b8");
      for (let j = 0; j < 630; j++) rect(R() * 384, R() * 384, 3, 1, "#2e1f1375");
    } else if (id === 43) {
      // A mosaic of small elongated panes with dark leading.
      wash("#47413b", "#756f63", "#36322d");
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 7; i++) {
          let x = i * 55 + 2,
            y = j * 55 + 2;
          let color = [
            "#f6e7ac",
            "#ffda69",
            "#dc692c",
            "#e3923e",
            "#ecc479",
            "#b9e0e9",
            "#7fb8ce",
            "#6ca594",
            "#bb4b30",
            "#f6eed3",
          ][Math.floor(R() * 10)];
          rect(x, y, 51, 51, color);
          path(
            "#fffcea70",
            0,
            [
              [x, y + 2],
              [x + 47, y + 1],
              [x + 2, y + 50],
            ],
            true,
          );
          rect(x, y, 2, 45, "#ffffdfac");
        }
    }
  }
  for (let id = 0; id < 44; id++) {
    c.save();
    c.translate((id % 8) * 384, Math.floor(id / 8) * 384);
    c.beginPath();
    c.rect(0, 0, 384, 384);
    c.clip();
    finish(id);
    c.restore();
  }
  // Labels are drawn at a wide aspect and used on small wall plaques.
  const labels = [
    "GLASS LAB",
    "FORGE   /   FOUNDRY",
    "STUDENT WORK",
    "MATERIALS",
    "BUILDING  13",
    "THE BORDERLINE",
    "STUDENT STREET",
    "MAIN CAMPUS",
    "THE INFINITE",
    "C A M B R I D G E",
    "RESEARCH",
    "BUILDING  66",
    "BENEATH STATA",
    "A M E S   S T",
  ];
  for (const [k, t] of labels.entries()) {
    const i = k + 44;
    c.save();
    c.translate((i % 8) * 384, Math.floor(i / 8) * 384);
    c.scale(1, 5);
    rect(0, 0, 384, 77, "#273335");
    rect(9, 8, 8, 61, "#b9443c");
    print(t, 35, 50, 37, paper, 328);
    c.restore();
  }

  // Original illustration series in the exhibit cases. A title, illustration
  // and swatches replace the repeated treatment on adjacent panels.
  const topics = [
    "Standing waves",
    "The river bend",
    "Lattices",
    "Tiled surfaces",
    "Light and color",
    "Concentric orbits",
  ];
  topics.forEach((title, i) => {
    const k = i + 58,
      col = [prussian, blue, rose, ink, clay, aqua][i];
    c.save();
    c.translate((k % 8) * 384, Math.floor(k / 8) * 384);
    c.beginPath();
    c.rect(0, 0, 384, 384);
    c.clip();
    rect(0, 0, 384, 384, i % 2 ? paper : bone);
    rect(0, 0, 384, 10, col);
    print("S T U D I E S    /    0" + (i + 1), 19, 42, 15, col);
    print(title, 18, 84, 39, ink);
    rect(17, 99, 350, 222, i % 2 ? bone : col);
    if (i === 0)
      for (let j = 0; j < 15; j++)
        path(
          palette[(j >> 1) % 8],
          3,
          Array.from({ length: 78 }, (_, n) => [
            24 + n * 4.33,
            211 + 82 * Math.sin(n * 0.163) * Math.sin(0.22 * j + n * 0.09),
          ]),
        );
    if (i === 1)
      for (let j = 0; j < 23; j++)
        path(
          j === 9 ? blue : ink,
          j === 9 ? 19 : 1.5,
          Array.from({ length: 65 }, (_, n) => [
            22 + 5.25 * n,
            128 + j * 7 + 18 * Math.sin(n * 0.156 + j * 0.085) + 9 * Math.cos(n * 0.268 + j * 0.123),
          ]),
        );
    if (i === 2)
      for (let j = 0; j < 8; j++)
        for (let q = 0; q < 12; q++) {
          const x = 36 + 27 * q + (j % 2) * 14,
            y = 126 + 24 * j;
          if (q < 11)
            path(paper, 1.5, [
              [x, y],
              [x + 27, y],
            ]);
          if (j < 7)
            path(paper, 1.5, [
              [x - 14, y + 24],
              [x, y],
              [x + 14, y + 24],
            ]);
          circle(x, y, ((q * 3 + j * 5) % 7) + 3, j % 3 ? gold : prussian);
        }
    if (i === 3)
      for (let j = 0; j < 7; j++)
        for (let q = 0; q < 11; q++) {
          c.save();
          c.translate(44 + 30 * q, 122 + 29 * j);
          c.rotate(((j + q) % 4) * Math.PI * 0.5);
          path(
            palette[(j * 3 + q) % 8],
            0,
            [
              [-14, -14],
              [14, -14],
              [14, 14],
            ],
            true,
          );
          c.restore();
        }
    if (i === 4) {
      path(paper, 3, [
        [96, 286],
        [190, 122],
        [282, 286],
        [96, 286],
      ]);
      path(paper, 8, [
        [29, 236],
        [162, 175],
        [214, 191],
      ]);
      palette.forEach((color, j) =>
        path(color, 6, [
          [212, 191 + j],
          [351, 197 + j * 12],
        ]),
      );
    }
    if (i === 5) {
      for (let j = 1; j < 11; j++) {
        c.save();
        c.translate(192, 209);
        c.rotate(j * 0.237);
        c.strokeStyle = palette[j % 8];
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, 0, 100, 40 + j * 4, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      circle(192, 210, 19, gold);
    }
    for (let j = 0; j < 6; j++) rect(19 + j * 20, 341, 18, 15, palette[(i + j) % 8]);
    print("FORM     /     " + String.fromCharCode(65 + i), 237, 356, 18, col, 127);
    c.restore();
  });
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let p = 0; p < pixels.data.length; p += 4) {
    if (pixels.data[p] === 255 && pixels.data[p + 2] === 255) continue;
    const q = (R() - 0.5) * 11;
    for (let j = 0; j < 3; j++) pixels.data[p + j] += q;
  }
  c.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide });
}
