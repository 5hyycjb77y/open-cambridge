// 204 Prospect Street, Islamic Society of Boston. The recessed doorway,
// long panel and raised square are in the saved measured building. Photo-0
// (September 2016) shows a star lattice, larger rosette, alternating border
// and three small arches. Approximate those motifs. Leave the inscription
// on its own plain band. No photographs or lettering in the texture.
import * as T from "three";
import { shadeArchitecture } from "./architecture.js";
import { current } from "./homes/identity.mjs";
import details from "../walk/house-details/index.json" with { type: "json" };

const width = 768, height = 512, scale = 22.5;
const grout = "#ded7bc", blue = "#465968", teal = "#62989a", red = "#905445";

function pattern(c) {
  c.fillStyle = grout;
  c.fillRect(0, 0, width, height);
  c.translate(4, 5);
  c.scale(scale, scale);
  function line(color, weight) {
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke();
  }
  function star(x, y, points, radius, inner, color) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = Math.PI * i / points, r = i % 2 ? inner : radius;
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function field(w, h) {
    for (const [inset, weight, ink] of [[.08, .14, blue], [.25, .07, teal], [1.08, .08, teal], [1.24, .11, blue]]) {
      c.beginPath();
      c.rect(inset, inset, w - 2 * inset, h - 2 * inset);
      line(ink, weight);
    }
    c.save();
    for (const length of [w, h, w, h]) {
      const n = 2 * Math.round((length - 1.3) / 2.2);
      for (let i = 0; i < n; i++) {
        const u = .65 + (length - 1.3) * i / n;
        for (const [dx, dy] of [[-.27, 0], [.27, 0], [0, -.19], [0, .19]])
          star(u + dx, .65 + dy, 4, .186, .102, i % 2 ? teal : red);
        star(u, .65, 4, .089, .067, blue);
      }
      c.translate(length, 0);
      c.rotate(Math.PI / 2);
    }
    c.restore();
    const nx = Math.round(w - 2.7);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= 5; j++) {
      const x = 1.8 + (w - 3.6) * i / nx, y = 1.8 + (h - 3.6) * j / 5;
      star(x, y, 8, .49, .28, blue);
      star(x, y, 8, .34, .155, grout);
      star(x, y, 4, .17, .115, red);
      if (i < nx && j < 5) star(x + (w - 3.6) / nx / 2, y + (h - 3.6) / 10, 4, .33, .155, teal);
    }
  }
  field(33.8, 8.4);
  c.translate(0, 200 / scale);
  c.beginPath();
  c.moveTo(.1, 1.5);
  c.lineTo(8.7, .15);
  c.lineTo(8.7, 1.5);
  c.closePath();
  line(blue, .14);
  c.translate(0, 1.6);
  field(8.8, 8.8);
  for (const [r, color] of [[2.6, grout], [2.39, blue], [2.08, grout], [1.8, red], [1.53, grout], [1.24, teal], [.97, grout], [.72, blue]])
    star(4.4, 4.4, 12, r, r * .62, color);
  for (let i = 0; i < 3; i++) {
    const x = (i + .5) * 8.8 / 3;
    c.beginPath();
    c.moveTo(x - .97, 11.32);
    c.lineTo(x - .97, 10);
    c.quadraticCurveTo(x - .97, 9.6, x, 9.02);
    c.quadraticCurveTo(x + .97, 9.6, x + .97, 10);
    c.lineTo(x + .97, 11.32);
    c.closePath();
    line(blue, .36);
    line(grout, .12);
    star(x, 10, 8, .53, .28, teal);
    star(x, 10, 4, .25, .11, red);
  }
}

let material;
function ceramic() {
  if (material) return material;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  pattern(canvas.getContext("2d"));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  material = shadeArchitecture(new T.MeshLambertMaterial({ map, side: T.DoubleSide, vertexColors: true }));
  material.name = "Prospect Street tilework";
  material.userData.shared = true;
  return material;
}

// The three fronts share two colors with their returns and the sign.
// Project only the original six triangles, in the survey's own axes.
function project(tri) {
  const [X, Y] = details.rows[5748].origin;
  const c = .888831066, s = -.458235023;
  const local = tri.map(([x, y, z]) => [(x-X)*c + (y-Y)*s, (y-Y)*c - (x-X)*s, z]);
  for (const [face, left, top, start] of [[-29.42, 8, 10.7, 5], [-28.3, 24.7, 13.4, 205], [-28.38, 24.7, 13.4, 205]]) {
    if (local.every(([x]) => Math.abs(x - face) < .01))
      return local.map(([, y, z]) => [(4 + (left - y) * scale) / width, 1 - (start + (top - z) * scale) / height]);
  }
}

export function prospectTiles(b, entry = details.rows[5748]) {
  if (current && b[4] === 5748 && b[0] === "462-15" && entry?.id === b[0] && entry.file === "5748.bin?v=c2b3260c3a48")
    return { material: ceramic, paints: ["#a9a697", "#717f89"], project };
}
