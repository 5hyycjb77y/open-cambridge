// Arched stone fronts on the BU Bridge towers, and the bronze state arms and
// name tablet on the downstream tower at the Boston end. Sizes are by eye.
import * as T from "three";
import { clearer } from "./bu-bridge.mjs";

const W = 1536,
  H = 1024,
  PLATE = [1024, 640],
  ARMS = [512, 576];
// Feet: tablet 5.4 x 3.4, arms 3.6 x 4.05.
const plate = [5.4, 3.4],
  arms = [3.6, 4.05];
const serif = 'Palatino, "Palatino Linotype", Georgia, serif';

function raised(c, text, x, y, size, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.font = `600 ${size}px ${serif}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#1f1811";
  c.fillText(text, 2, 2.5);
  c.fillStyle = "#a58c69";
  c.fillText(text, 0, 0);
  c.restore();
}
function tablet(c) {
  const [w, h] = PLATE;
  const tone = c.createLinearGradient(0, 0, w, h);
  tone.addColorStop(0, "#6a5139");
  tone.addColorStop(0.5, "#533f2d");
  tone.addColorStop(1, "#46362a");
  c.fillStyle = tone;
  c.fillRect(0, 0, w, h);
  // Low clouds or water around the spire on the left.
  c.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = 20 + ((i * 97) % 210),
      y = 150 + ((i * 61) % 450),
      l = 16 + ((i * 29) % 40);
    for (const [o, color] of [[3, "rgba(24,18,12,.55)"], [0, "rgba(156,130,98,.45)"]]) {
      c.strokeStyle = color;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x, y + o);
      c.quadraticCurveTo(x + l / 2, y - 12 + o, x + l, y + o + 3);
      c.stroke();
    }
  }
  // Gothic tower in relief; its spire rises above the plate.
  c.fillStyle = "#4b3526";
  c.fillRect(82, 0, 92, 250);
  c.fillRect(62, 200, 132, 130);
  c.fillStyle = "#7c6147";
  c.fillRect(88, 0, 8, 250);
  c.fillRect(68, 206, 7, 120);
  c.fillStyle = "#1f1712";
  c.beginPath();
  c.moveTo(112, 170);
  c.lineTo(112, 60);
  c.quadraticCurveTo(128, 22, 144, 60);
  c.lineTo(144, 170);
  c.fill();
  c.strokeStyle = "#7c6147";
  c.lineWidth = 2;
  for (let y = 60; y < 170; y += 13) {
    c.beginPath();
    c.moveTo(112, y);
    c.lineTo(144, y + 13);
    c.moveTo(144, y);
    c.lineTo(112, y + 13);
    c.stroke();
  }
  raised(c, "BOSTON UNIVERSITY", 590, 66, 58);
  raised(c, "BRIDGE", 590, 128, 58);
  [
    "BY UNANIMOUS VOTE OF THE LEGISLATURE",
    "AND WITH THE GOVERNOR’S APPROVAL",
    "THIS BRIDGE BEARS THE NAME OF",
    "BOSTON UNIVERSITY",
    "IN PERMANENT RECOGNITION OF",
    "THE INESTIMABLE SERVICE RENDERED BY THAT INSTITUTION",
    "TO THE COMMONWEALTH AND THE NATION.",
  ].forEach((line, i) => raised(c, line, 590, 212 + i * 44, i === 3 ? 38 : line.length > 45 ? 24 : 29));
  raised(c, "PAUL A. DEVER", 850, 532, 25);
  raised(c, "GOVERNOR", 850, 562, 25);
  raised(c, "A.D. 1949", 330, 580, 32);
  // Slender staff along the right edge.
  c.fillStyle = "#1f1712";
  c.fillRect(984, 0, 9, 590);
  c.fillStyle = "#8a6d50";
  c.fillRect(982, 0, 3, 590);
  c.strokeStyle = "#2a2018";
  c.lineWidth = 9;
  c.strokeRect(4, 4, w - 8, h - 8);
}
// Arms are painted in the same coordinates as their relief shapes.
const ring = (a, k = 1) => [1.42 * k * Math.cos(a), 0.12 + 1.62 * k * Math.sin(a)];
function shieldArt(c) {
  const [w, h] = ARMS,
    X = (x) => (x / arms[0] + 0.5) * w,
    Y = (y) => (0.5 - y / arms[1]) * h;
  c.fillStyle = "#4d5a4b";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#4a3b2b";
  c.beginPath();
  shieldPath().forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](X(x * 1.02), Y(y * 1.02)));
  c.fill();
  c.strokeStyle = "#77634a";
  c.lineWidth = 7;
  c.stroke();
  // Star, standing figure, bow and arrow.
  const star = (x, y, r) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        k = i % 2 ? r * 0.42 : r;
      c.lineTo(X(x) + k * Math.cos(a), Y(y) + k * Math.sin(a));
    }
    c.fill();
  };
  for (const [o, color] of [[4, "#1c150f"], [0, "#735d44"]]) {
    c.save();
    c.translate(o, o);
    c.fillStyle = c.strokeStyle = color;
    star(-0.66, 1.0, 17);
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.ellipse(X(0.02), Y(0.84), 12, 16, 0, 0, 7);
    c.fill();
    c.beginPath();
    for (const [x, y] of [[-0.2, 0.68], [0.24, 0.68], [0.17, 0.2], [0.27, -0.12], [-0.23, -0.12], [-0.13, 0.2]]) c.lineTo(X(x), Y(y));
    c.fill();
    const line = (width, ...points) => {
      c.lineWidth = width;
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(X(x), Y(y)));
      c.stroke();
    };
    line(17, [-0.12, -0.12], [-0.13, -0.5], [-0.16, -0.86], [-0.27, -0.9]);
    line(17, [0.14, -0.12], [0.18, -0.5], [0.24, -0.86], [0.36, -0.9]);
    line(11, [-0.18, 0.62], [-0.4, 0.42], [-0.52, 0.55]);
    line(11, [0.22, 0.62], [0.42, 0.34], [0.36, 0.06]);
    line(5, [0.36, 0.3], [0.38, -0.42]);
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(X(-0.42), Y(1.02));
    c.quadraticCurveTo(X(-0.86), Y(0.3), X(-0.3), Y(-0.6));
    c.stroke();
    line(2, [-0.42, 1.02], [-0.3, -0.6]);
    c.restore();
  }
  // Motto along the ribbon, read left to right around the bottom.
  // with a gap for the knot at its foot.
  for (const [motto, from, to] of [["ENSE PETIT PLACIDAM", 0.945, 1.445], ["SUB LIBERTATE QUIETEM", 1.56, 2.055]])
  [...motto].forEach((l, i) => {
    const a = Math.PI * (from + ((to - from) * (i + 0.5)) / motto.length),
      [x, y] = ring(a, 0.985),
      [p, q] = ring(a - 0.01),
      [s, t] = ring(a + 0.01);
    raised(c, l, X(x), Y(y), 27, Math.atan2(-(t - q) / arms[1] * h, ((s - p) / arms[0]) * w));
  });
}
function shieldPath() {
  const half = [[1.06, 1.36], [1.1, 0.7], [1.05, 0.1], [0.88, -0.42], [0.6, -0.86], [0.3, -1.16], [0, -1.36]];
  return [...half.slice(0, -1).map(([x, y]) => [-x, y]), half.at(-1), ...half.slice(0, -1).reverse()];
}
function art() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.fillStyle = "#4a3b2c";
  c.fillRect(0, 0, W, H);
  tablet(c);
  c.save();
  c.translate(PLATE[0], 0);
  c.beginPath();
  c.rect(0, 0, ...ARMS);
  c.clip();
  shieldArt(c);
  c.restore();
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
const shapeOf = (points) => new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
const slab = (points, depth) => new T.ExtrudeGeometry(shapeOf(points), { depth, bevelEnabled: false, curveSegments: 1 });

// Height of the arched cornice above its shoulders.
const rise = (x) => 1.9 * Math.max(0, 1 - (Math.abs(x) / 4.2) ** 2.6);
const steps = Array.from({ length: 29 }, (_, i) => -5.3 + (10.6 * i) / 28);
const band = (low, high, x = 1) => [
  ...steps.map((s) => [s * x, rise(s) + low]),
  ...steps.toReversed().map((s) => [s * x, rise(s) + high]),
];

export function towerFronts(parent, { block, rod, ball }, towers, g, { granite, coping }) {
  const FACE = 3.3; // half the shaft's depth
  const stone = (points, depth, color, both = true) => {
    const mesh = new T.InstancedMesh(slab(points, depth), clearer(new T.MeshLambertMaterial({ color })), towers.length * (both ? 4 : 2));
    const m = new T.Matrix4(),
      t = new T.Matrix4();
    let n = 0;
    for (const s of towers)
      for (const side of [-1, 1])
        for (const front of both ? [-1, 1] : [1]) {
          // Local z runs opposite to the offset.
          const z = -side * 34 + front * FACE;
          m.makeTranslation(s, g(s), both ? z - front * 0.05 : -side * 34 - FACE);
          if (front < 0) m.multiply(t.makeRotationY(Math.PI));
          mesh.setMatrixAt(n++, m);
        }
    mesh.name = "BU Bridge tower front";
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  };
  // Curved head of the shaft, a rolled molding and its cap.
  stone([[-4.7, 13.3], [4.7, 13.3], ...steps.toReversed().map((s) => [s * 0.886, rise(s) + 13.6])], FACE * 2, granite, false);
  stone(band(13.3, 14.0, 0.95), 0.4, granite);
  stone(band(13.95, 14.75), 0.95, coping);
  // Central panel with a waved foot.
  const foot = Array.from({ length: 17 }, (_, i) => {
    const x = -2.2 + (4.4 * i) / 16;
    return [x, 7.75 - 0.42 * Math.cos((x / 2.2) * Math.PI * 1.15)];
  });
  stone([...foot, [2.2, 14.6], [-2.2, 14.6]], 0.75, 0xb3aea2);
  // The other road faces carry an emblem too far off to read in the
  // photographs, so they get a plain shield.
  const plainShield = slab(shieldPath(), 0.32),
    bare = clearer(new T.MeshLambertMaterial({ color: 0x4a3f30 }));
  for (const s of towers)
    for (const side of [-1, 1]) {
      if (s === towers[1] && side > 0) continue;
      const mesh = new T.Mesh(plainShield, bare);
      mesh.position.set(s, g(s) + 10.9, -side * (34 - FACE) + side * 0.72);
      if (side < 0) mesh.rotation.y = Math.PI;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = "BU Bridge plain shield";
      parent.add(mesh);
    }
  for (const s of towers)
    for (const side of [-1, 1])
      for (const front of [-1, 1]) {
        const d = g(s),
          o = side * 34 + front * (FACE + 0.12);
        // Carved husks hang beside the panel.
        for (const w of [-1, 1]) {
          const x = s + w * 2.62;
          block(x, o, d + 8.3, d + 11.6, 0.86, 0.3, granite);
          for (const h of [8.8, 10.2]) {
            for (const k of [-0.19, 0.19]) rod([x + k, d + h + 0.15, o + front * 0.2], [x + k, d + h + 1.1, o + front * 0.2], 0.36, coping);
            for (const k of [-0.24, 0, 0.24]) ball(x + k, d + h - 0.02, o + front * 0.25, 0.26, coping);
          }
        }
        // Joints between the stone courses.
        for (const h of [7.2, 10.4])
          for (const w of [-1, 1]) block(s + w * 3.6, side * 34 + front * FACE, d + h, d + h + 0.07, 2.1, 0.05, 0x756f64);
      }
}

// The arms and tablet, seen from the sidewalk.
export function bronze(parent, s, level) {
  const map = art();
  const group = new T.Group();
  group.name = "BU Bridge tablet and state arms";
  group.position.set(s, level, -34 + 3.3);
  const material = clearer(new T.MeshLambertMaterial({ map, color: map ? 0xffffff : 0x4a3b2c })),
    dark = clearer(new T.MeshLambertMaterial({ color: 0x4f3c2b })),
    patina = clearer(new T.MeshLambertMaterial({ color: 0x55624f }));
  const add = (geometry, mat, x, y, z) => {
    const mesh = new T.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  const wrap = (geometry, [px, py, pw, ph], [w, h]) => {
    const p = geometry.attributes.position,
      uv = geometry.attributes.uv;
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, (px + (p.getX(i) / w + 0.5) * pw) / W, 1 - (py + (0.5 - p.getY(i) / h) * ph) / H);
    return geometry;
  };
  // Tablet, with its spire, fan and round boss.
  const y = 5.25;
  add(new T.BoxGeometry(plate[0], plate[1], 0.22), dark, 0, y, 0.11);
  add(wrap(new T.PlaneGeometry(...plate), [0, 0, ...PLATE], plate), material, 0, y, 0.235);
  const spire = plate[0] * (128 / 1024 - 0.5);
  add(slab([[-0.26, 0], [0.26, 0], [0.2, 0.16], [0, 1.0], [-0.2, 0.16]], 0.16), dark, spire, y + plate[1] / 2, 0.12);
  add(slab([[-0.07, 0], [0.07, 0], [0.25, 0.3], [0.16, 0.5], [0, 0.56], [-0.16, 0.5], [-0.25, 0.3]], 0.12), dark, plate[0] * (988 / 1024 - 0.5), y + plate[1] / 2, 0.12);
  // The university seal is only a plain boss here.
  const disc = (r, z) => new T.CylinderGeometry(r, r, z, 28).rotateX(Math.PI / 2);
  add(disc(0.5, 0.2), dark, 0.95, y - plate[1] / 2 + 0.06, 0.3);
  add(new T.TorusGeometry(0.42, 0.045, 6, 28), dark, 0.95, y - plate[1] / 2 + 0.06, 0.41);
  add(new T.TorusGeometry(0.27, 0.04, 6, 24), dark, 0.95, y - plate[1] / 2 + 0.06, 0.41);

  // Ribbon, shield and the raised arm above it.
  const front = 0.72,
    up = 10.9,
    box = [PLATE[0], 0, ...ARMS];
  const sweep = Array.from({ length: 41 }, (_, i) => Math.PI * (0.92 + (1.16 * i) / 40));
  add(wrap(slab([...sweep.map((a) => ring(a, 1.13)), ...sweep.toReversed().map((a) => ring(a, 0.86))], 0.16), box, arms), material, 0, up, front);
  add(wrap(slab(shieldPath(), 0.32), box, arms), material, 0, up, front);
  for (const w of [-1, 1]) add(new T.CylinderGeometry(0.13, 0.13, 0.4, 10), patina, w * 1.62, up + 0.62, front + 0.12);
  add(new T.BoxGeometry(0.42, 0.34, 0.24), patina, 0, up - 1.56, front + 0.16);
  add(new T.CylinderGeometry(0.42, 0.42, 0.14, 12).rotateZ(Math.PI / 2).scale(1, 0.35, 1), dark, 0, up + 1.42, front + 0.15);
  add(new T.CapsuleGeometry(0.13, 0.36, 3, 8).rotateZ(0.7), dark, -0.12, up + 1.66, front + 0.16);
  add(new T.SphereGeometry(0.15, 10, 8), dark, -0.28, up + 1.86, front + 0.16);
  add(new T.BoxGeometry(1.0, 0.07, 0.07).rotateZ(-0.5), dark, 0.2, up + 1.72, front + 0.2);
  parent.add(group);
}
