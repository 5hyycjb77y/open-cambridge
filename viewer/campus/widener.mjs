// Harvard Yard, looking south across Tercentenary Theatre. See widener.md.
// Metres. Local +X toward the west wing, +Z down the stair. North is grid north.
import * as THREE from "three";
import { skyReflect } from "../../journey/central/glass.mjs";

export const widenerSite = {
  row: 7428,
  origin: [759825.95, 2961480.15],
  yaw: Math.PI - (12.83 * Math.PI) / 180,
  width: 64.4,
  depth: 81.25,
  height: 28.59,
  front: 11.1,
};

const stone = 0xd9cdb8,
  pale = 0xe6dfd0,
  shade = 0xb6aa97,
  dark = 0x857869;
const sash = 0x282329,
  iron = 0x362d29,
  copper = 0x72928b,
  slate = 0x444647;
const sides = [-1, 1];

// Project a running bond of 200 x 66.7 mm onto the faces in metres. The
// warm mortar and brick variation are baked locally, with no external textures.
function surface(brick) {
  let seed = 1915;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const n = brick ? 768 : 256,
    data = new Uint8Array(n * n * 4);
  const firing = Array.from({ length: 48 * 32 }, () => [rand(), rand()]);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (x + y * n) * 4,
        grain = (rand() - 0.5) * 18;
      if (brick) {
        const row = Math.floor(y / 16),
          span = row % 6 === 5 ? 24 : 48;
        const u = (x + (row % 2) * 24) % n,
          [a, b] = firing[32 * row + Math.floor(u / span)];
        const m = y % 16 < 2 || u % span < 2,
          wear = (y % 16 === 2 || u % span === 2 ? -12 : 0) + grain;
        data[i] = (m ? 180 : 115 + a * 43) + wear;
        data[i + 1] = (m ? 155 : 56 + a * 19 + b * 14) + wear;
        data[i + 2] = (m ? 135 : 46 + a * 20 + b * 16) + wear;
      } else {
        const d = 239 + grain + Math.sin(((x + y) * Math.PI) / 64) * 3 + Math.sin((y * Math.PI) / 8) * 2;
        data[i] = data[i + 1] = data[i + 2] = d;
      }
      data[i + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// A faint, seeded impression of tree canopy behind the sky reflection.
// Three offsets break up the repetition of the long stack windows.
function canopy(seed) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const c = canvas.getContext("2d"),
    wash = c.createLinearGradient(0, 0, 0, 512);
  wash.addColorStop(0, "#333845");
  wash.addColorStop(0.32, "#9facc6");
  wash.addColorStop(0.79, "#f4ffff");
  wash.addColorStop(1, "#adb8b4");
  c.fillStyle = wash;
  c.fillRect(0, 0, 256, 512);
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function bough(x, y, a, len, n) {
    const u = x + Math.cos(a) * len,
      v = y + Math.sin(a) * len;
    c.strokeStyle = "rgba(27,27,23,.7)";
    c.lineWidth = 1 + n * 0.93;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
    if (n > 0) {
      for (const s of sides)
        bough(u, v, a + s * (0.2 + rand() * 0.47), len * (0.59 + rand() * 0.29), n - 1);
    } else {
      c.fillStyle = "rgba(37,53,29,.43)";
      for (let i = 0; i < 48; i++) {
        c.beginPath();
        c.ellipse(
          u + (rand() - 0.5) * 51,
          v + (rand() - 0.5) * 48,
          2 + rand() * 4,
          1 + rand() * 2,
          rand() * 3,
          0,
          2 * Math.PI,
        );
        c.fill();
      }
    }
  }
  for (let i = 0; i < 4; i++)
    bough(rand() * 295 - 15, 551, -Math.PI / 2 + rand() - 0.5, 45 + rand() * 46, 6);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}

export function createWidener() {
  const g = new THREE.Group();
  g.name = "Harry Elkins Widener Memorial Library";
  g.userData.row = widenerSite.row;
  const limestone = new THREE.MeshLambertMaterial({ map: surface(false) });
  const reflections = [1915, 1924, 1966].map((seed) =>
    skyReflect(THREE, new THREE.MeshLambertMaterial({ map: canopy(seed) }), { strength: 0.5 }),
  );
  const glass = reflections[0];
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffdc85 });
  const scroll = new THREE.TorusGeometry(0.117, 0.035, 5, 11);
  const cube = new THREE.BoxGeometry(),
    disk = new THREE.CylinderGeometry(1, 1, 1, 24);
  const leaf = new THREE.SphereGeometry(1, 6, 4),
    ball = new THREE.SphereGeometry(1, 10, 8);
  const groups = new Map(),
    matrix = new THREE.Matrix4(),
    frame = new THREE.Matrix4();
  const p = new THREE.Vector3(),
    rot = new THREE.Euler(),
    quat = new THREE.Quaternion();
  const color = new THREE.Color(),
    size = new THREE.Vector3();
  const brickFaces = { position: [], normal: [], uv: [], index: [] };
  function place(shape, x, y, z, w, h, d, c, material = limestone, rx = 0, ry = 0, rz = 0) {
    if (!groups.has(material)) groups.set(material, new Map());
    const bins = groups.get(material);
    if (!bins.has(shape)) bins.set(shape, []);
    matrix
      .compose(p.set(x, y, z), quat.setFromEuler(rot.set(rx, ry, rz, "YXZ")), size.set(w, h, d))
      .premultiply(frame);
    bins.get(shape).push([matrix.clone(), c]);
  }
  function facing(x, z, heading, fn) {
    frame.makeRotationY(heading).setPosition(x, 0, z);
    fn();
    frame.identity();
  }
  const box = (x, y, z, w, h, d, c, mat) => place(cube, x, y, z, w, h, d, c, mat);
  function masonry(x, top, z, w, d, base = 0) {
    const { position, normal, uv, index } = brickFaces,
      offset = position.length / 3;
    const a = cube.attributes;
    for (let i = 0; i < a.position.count; i++) {
      const v = p.fromBufferAttribute(a.position, i);
      v.set(x + v.x * w, (top + base) / 2 + v.y * (top - base), z + v.z * d).applyMatrix4(frame);
      position.push(v.x, v.y, v.z);
      const n = size.fromBufferAttribute(a.normal, i).transformDirection(frame);
      normal.push(n.x, n.y, n.z);
      uv.push((Math.abs(n.x) > 0.5 ? v.z : v.x) / 3.2, (Math.abs(n.y) > 0.5 ? v.z : v.y) / 3.2);
    }
    for (const i of cube.index.array) index.push(i + offset);
  }
  const medal = (x, y, z, r, d, c) => place(disk, x, y, z, r, d, r, c, limestone, Math.PI / 2);
  const rod = (x, y, z, r, h, c) => place(disk, x, y, z, r, h, r, c);
  const band = (w, y, h, z, d, c) => box(0, y, z - d / 2, w, h, d, c);

  // Cornice returns are separate from the wall. The projecting modillions
  // give the eaves their characteristic dark line even in diffuse light.
  function cornice(w, dy = 0) {
    for (const [y, h, reach, c] of [
      [15.79, 0.26, 0.07, stone],
      [16.02, 0.2, 0.16, pale],
      [16.17, 0.1, 0.23, shade],
      [16.29, 0.14, 0.3, pale],
      [16.76, 0.8, 0.23, stone],
      [17.22, 0.12, 0.34, pale],
      [17.37, 0.18, 0.28, shade],
      [17.52, 0.12, 0.4, pale],
      [17.75, 0.34, 0.24, dark],
      [17.96, 0.16, 0.82, stone],
      [18.11, 0.14, 0.9, pale],
      [18.23, 0.1, 0.94, shade],
      [18.36, 0.16, 1.01, pale],
    ])
      band(w + reach * 2, y + dy, h, reach, reach + 0.38, c);
    const count = Math.round(w / 0.66);
    for (let i = 0; i < count; i++) {
      const x = w * ((i + 0.5) / count - 0.5);
      box(x, 17.74 + dy, 0.469, 0.315, 0.34, 0.51, stone);
      box(x, 17.66 + dy, 0.49, 0.226, 0.205, 0.519, pale);
      box(x, 17.58 + dy, 0.5, 0.21, 0.09, 0.22, shade);
    }
  }
  function windowBay(x, y, z, w, h, nx, ny, trim = false, high = false) {
    const center = y + h / 2;
    // Layered brick reveal, bronze sash and individually divided lights.
    box(x, center, z + 0.023, w + 0.19, h + 0.16, 0.075, 0x382628);
    box(x, center, z + 0.064, w + 0.05, h + 0.07, 0.05, sash);
    const pick = Math.abs(Math.round(x * 7 + y * 13));
    const palette = high
      ? [0x85a9c7, 0x88aaca, 0x628297, 0x7a9cbc]
      : [0x314945, 0x415145, 0x49524a, 0x374747];
    box(x, center, z + 0.098, w - 0.09, h - 0.09, 0.039, palette[pick % 4], reflections[pick % 3]);
    for (let j = 1; j < nx; j++)
      box(x + w * (j / nx - 0.5), center, z + 0.137, nx === 2 * j ? 0.069 : 0.041, h, 0.049, sash);
    for (let j = 1; j < ny; j++)
      box(x, y + (h * j) / ny, z + 0.135, w, j % 3 === 0 ? 0.067 : 0.042, 0.044, sash);
    for (const s of sides) box(x + s * (w / 2 + 0.055), center, z + 0.1, 0.092, h + 0.14, 0.16, 0x483532);
    if (trim) {
      for (const s of sides) {
        box(x + s * (w / 2 + 0.173), center, z + 0.161, 0.215, h + 0.43, 0.277, stone);
        box(x + s * (w / 2 + 0.31), center, z + 0.2, 0.077, h + 0.5, 0.311, pale);
        box(x + s * w * 0.42, y - 0.253, z + 0.204, 0.29, 0.4, 0.39, shade);
        box(x + s * w * 0.42, y - 0.169, z + 0.248, 0.35, 0.17, 0.48, stone);
      }
      box(x, y + h + 0.18, z + 0.18, w + 0.66, 0.32, 0.34, stone);
      box(x, y + h + 0.27, z + 0.206, 0.44, 0.63, 0.41, pale);
      box(x, y - 0.073, z + 0.269, w + 0.87, 0.135, 0.55, pale);
    }
  }
  function stackFace(w, n) {
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * step;
      windowBay(x, 4.59, 0, step * 0.52, 10.94, 4, 18, false, true);
      windowBay(x, 19.05, 0, 1.28, 2.62, 3, 5);
      windowBay(x, 1.06, 0, 1.16, 2.15, 2, 4);
    }
    for (let j = 0; j <= n; j++) {
      const x = (j - n / 2) * step;
      masonry(x, 14.86, 0.102, 1.27, 0.29, 4.33);
      box(x, 4.45, 0.157, 1.49, 0.36, 0.376, stone);
      box(x, 14.92, 0.17, 1.46, 0.29, 0.46, stone);
      box(x, 15.36, 0.193, 1.69, 0.6, 0.56, shade);
      for (let k = -2; k <= 2; k++) place(leaf, x + k * 0.3, 15.39, 0.481, 0.158, 0.286, 0.134, pale);
    }
    band(w + 1.55, 4.18, 0.28, 0.485, 0.68, stone);
  }

  // Outer shells follow the principal returns on row 7428. The central
  // mass steps down below the two glazed light wells.
  masonry(0, 22.88, -19.4, 60.48, 24.8);
  masonry(0, 22.88, -72.28, 60.48, 13.04);
  masonry(0, 22.88, -80, 47.62, 2.49);
  masonry(0, 17.1, -48.73, 34, 34.06);
  for (const s of sides) {
    masonry(s * 23.23, 22.88, -48.7, 14.02, 34.3);
    masonry(s * 25.56, 22.88, -4.53, 9.36, 5.16);
    masonry(s * 20.57, 15.7, -3.43, 1.07, 7);
    box(s * 20.009, 10.16, -3.449, 0.13, 10.784, 6.931, stone);
    box(s * 20.026, 15.32, -3.449, 0.29, 0.66, 6.983, pale);
    facing(s * 30.24, -41.42, (s * Math.PI) / 2, () => {
      stackFace(42.18, 11);
      for (const t of sides) {
        const x = t * 29.54;
        masonry(x, 18.33, 0.92, 13.72, 2.06);
        for (const i of [-1, 0, 1]) {
          windowBay(x + i * 3.62, 4.91, 1.96, 1.33, 3.34, 3, 5);
          windowBay(x + i * 3.62, 10.86, 1.96, 1.95, 4.14, 4, 6, true, true);
          windowBay(x + i * 3.62, 19.23, 0, 1.1, 2.42, 3, 4);
          windowBay(x + i * 3.62, 0.94, 1.96, 1.24, 2.28, 3, 4);
        }
        box(x, 4.22, 1.064, 13.96, 0.42, 2.423, stone);
        box(x, 0.34, 1.062, 13.96, 0.699, 2.125, shade);
        box(x, 17.05, 1.019, 13.96, 2.5, 2.319, stone);
        box(x, 18.37, 2.19, 14.24, 0.315, 0.62, pale);
      }
      cornice(76.76);
      band(76.9, 22.8, 0.29, 0.34, 0.79, stone);
      band(76.96, 0.38, 0.76, 0.19, 0.52, shade);
    });
    facing(s * 25.63, -1.95, 0, () => {
      for (let j = -1; j <= 1; j++) {
        windowBay(j * 2.07, 19.05, 0, 1.19, 2.61, 3, 4);
        windowBay(j * 2.07, 1.03, 0, 1.15, 2.29, 2, 4);
      }
      windowBay(0, 4.96, 0, 1.45, 3.15, 3, 5);
      box(0, 8.29, 0.16, 0.49, 0.399, 0.33, stone);
      windowBay(0, 10.96, 0, 1.95, 4.16, 4, 6, true, true);
      band(9.57, 4.2, 0.4, 0.51, 0.8, stone);
      band(9.6, 0.372, 0.75, 0.38, 0.67, shade);
      cornice(9.22, -0.29);
      band(9.54, 22.24, 0.35, 0.39, 0.8, pale);
      for (let k = -5; k <= 5; k++) {
        medal(k * 0.823, 22.623, 0.1, k % 2 ? 0.223 : 0.304, 0.4, stone);
        medal(k * 0.823, 22.623, 0.31, k % 2 ? 0.124 : 0.236, 0.042, shade);
        medal(k * 0.823, 22.623, 0.345, k % 2 ? 0.09 : 0.154, 0.041, pale);
      }
    });
    facing(s * 26.94, -78.8, Math.PI, () => {
      windowBay(0, 5.09, 0, 1.3, 3.02, 3, 5);
      windowBay(0, 10.96, 0, 1.9, 4.09, 4, 6, true, true);
      for (const i of [-1, 0, 1]) windowBay(i * 1.78, 19.02, 0, 1.07, 2.5, 3, 5);
      cornice(6.29, -0.24);
    });
  }
  facing(0, -81.25, Math.PI, () => {
    stackFace(43.15, 11);
    cornice(47.44);
    band(47.84, 22.81, 0.33, 0.31, 0.63, pale);
    band(47.78, 0.4, 0.8, 0.2, 0.58, shade);
  });

  // Stair cheek walls, inset panels and worn centre of the granite flight.
  // City stair ring spans roughly 29.86 x 11.1 m. Count from Crimson sources.
  const level = 4.8;
  for (let j = 0; j < 30; j++) {
    const y = (level * (j + 1)) / 30,
      z = 11.1 - (j + 0.5) * 0.37;
    const half = j < 3 ? 15.63 : 14.93,
      count = 15,
      joint = ((j % 3) - 1) * 0.52;
    // Continuous stone bed under the joints in each tread.
    box(0, (y - 0.027) / 2, z, 2 * half - 0.037, y - 0.027, 0.367, 0x746c64);
    for (let k = 0; k < count; k++) {
      const lo = -half + (k * 2 * half) / count + (k === 0 ? 0 : joint);
      const hi = -half + ((k + 1) * 2 * half) / count + (k === count - 1 ? 0 : joint);
      const x = (lo + hi) / 2;
      const tint = [0xbab7b0, 0xc2bfb5, 0xb3afa9, 0xbdbab4, 0xbab5ae][(k * 13 + j * 17) % 5];
      box(
        x,
        y - 0.09,
        z,
        hi - lo - 0.009,
        0.18,
        0.38,
        new THREE.Color(tint).multiplyScalar(0.99 - 0.23 * Math.exp(-0.17 * x * x)),
      );
    }
    box(0, y - 0.019, z + 0.194, half * 2, 0.033, 0.026, 0xc4bfb7);
    box(0, y - 0.062, z + 0.191, half * 2, 0.021, 0.014, 0x817b75);
  }
  box(0, level / 2, -3.54, 42, level, 7.18, shade);
  box(0, level - 0.06, -3.49, 42.14, 0.12, 7.11, 0xc5bdb0);
  for (const s of sides) {
    const x = s * 17.974;
    box(x, 2.35, 4.92, 6.06, 4.7, 9.94, shade);
    for (let i = 0; i < 5; i++) box(x, 0.46 + i * 0.909, 9.96, 6.06, 0.9, 0.23, 0xb4a68f);
    box(x, 4.66, 4.93, 6.21, 0.27, 10.22, stone);
    box(x, 4.87, 4.91, 6.39, 0.18, 10.46, pale);
    box(x, 2.46, 10.14, 3.25, 4.88, 0.512, shade);
    box(x, 2.3, 10.43, 2.87, 2.729, 0.184, stone);
    box(x, 2.3, 10.53, 2.58, 2.47, 0.07, 0xb9ac94);
    box(x, 0.169, 10.329, 3.61, 0.359, 0.707, shade);
    for (let j = 0; j < 6; j++) {
      box(x, 4.963, 0.791 + j * 1.65, 6.332, 0.067, 1.641, j % 2 ? 0xcabfae : 0xc3b9a8);
      box(x + s * 3.035, 2.291, 0.791 + j * 1.65, 0.126, 4.427, 1.638, j % 2 ? 0xb7aa97 : 0xb1a590);
    }
    box(x, 4.16, 10.43, 3.06, 0.773, 0.167, dark);
    box(x, 4.16, 10.54, 1.77, 0.601, 0.118, stone);
    for (const t of sides) {
      medal(x + t * 1.193, 4.16, 10.56, 0.304, 0.16, stone);
      medal(x + t * 1.193, 4.16, 10.66, 0.213, 0.086, pale);
    }
    for (const [h, w, d, c] of [
      [0.54, 3.57, 0.4, shade],
      [0.81, 3.41, 0.173, stone],
      [4.66, 3.53, 0.26, pale],
      [4.97, 3.31, 0.37, stone],
    ])
      box(x, h, 10.224, w, d, 0.94, c);
  }

  // Front entrance recessed behind the portico.
  facing(0, -7, 0, () => {
    for (let i = -5; i <= 5; i++) {
      const x = i * 3.563;
      windowBay(x, 10.62, 0, 1.89, 4.97, 4, 6, false, true);
      if (Math.abs(i) > 1) {
        windowBay(x, 5.11, 0, 1.29, 3.18, 3, 5);
        box(x, 8.55, 0.131, 0.44, 0.457, 0.257, stone);
      } else {
        const y = i === 0 ? 8.688 : 8.48;
        box(x, 6.746, 0.05, 2.227, 3.91, 0.127, iron);
        box(x, 6.76, 0.139, 2, 3.9, 0.109, 0x262729, glass);
        for (const t of sides) {
          box(x + t * 1.24, 6.84, 0.202, 0.339, 4.06, 0.37, stone);
          box(x + t * 1.47, 6.86, 0.274, 0.125, 4.13, 0.414, pale);
          box(x + t * 1.043, 6.78, 0.241, 0.082, 3.96, 0.42, pale);
          box(x + t * 0.962, 6.69, 0.229, 0.125, 3.71, 0.129, iron);
        }
        box(x, y + 0.137, 0.228, 3.06, 0.368, 0.503, stone);
        box(x, y + 0.396, 0.224, 3.16, 0.152, 0.58, pale);
        box(x, 6.648, 0.247, 0.122, 3.67, 0.111, i === 0 ? 0x603721 : iron);
        box(x, 7.54, 0.236, 2.09, 0.15, 0.13, iron);
        for (let j = -3; j <= 3; j++) {
          box(x + j * 0.24, 8.02, 0.245, 0.045, 0.93, 0.107, iron);
          for (const t of sides)
            place(scroll, x + j * 0.24, 8.018 + t * 0.183, 0.288, 0.925, 1.558, 0.491, iron);
        }
        box(x, 8.02, 0.303, 2, 0.052, 0.043, iron);
        for (let k = -7; k <= 7; k++) box(x + 0.182 * k, y + 0.275, 0.52, 0.083, 0.135, 0.072, shade);
        if (i === 0) {
          for (const t of sides) {
            box(x + t * 0.896, 6.16, 0.266, 0.125, 2.66, 0.104, 0x68442d);
            box(x + t * 0.104, 5.88, 0.354, 0.049, 0.518, 0.081, 0xd1a966);
          }
          box(0, 5.04, 0.268, 1.95, 0.408, 0.123, 0x583b2b);
          box(0, 7.384, 0.275, 1.95, 0.212, 0.13, 0x573823);
          box(0, 4.847, 0.28, 2.062, 0.072, 0.388, 0xc5a767);
        } else {
          for (let j = -6; j <= 6; j++) box(x + j * 0.143, 6.17, 0.237, 0.028, 2.72, 0.054, iron);
          box(x, 7.21, 0.367, 0.242, 0.339, 0.19, 0xffffcc, lamp);
          for (const t of sides) {
            box(x, 7.21 + t * 0.19, 0.346, 0.291, 0.061, 0.248, iron);
            box(x + t * 0.121, 7.21, 0.47, 0.032, 0.357, 0.039, iron);
          }
          box(x, 7.21, 0.47, 0.019, 0.354, 0.027, iron);
          box(x, 7.464, 0.34, 0.045, 0.133, 0.043, iron);
          for (let t = -1; t <= 1; t++) box(x, 6.078 + t * 0.765, 0.301, 1.945, 0.039, 0.045, iron);
          medal(x, y + 0.313, 0.52, 0.281, 0.184, pale);
        }
      }
    }
    band(40.18, 9.32, 0.267, 0.31, 0.36, stone);
    band(40.14, 10.542, 0.172, 0.245, 0.335, pale);
    box(0, 9.94, 0.224, 3.08, 1.08, 0.56, shade);
    for (const t of sides) {
      medal(t * 1.017, 9.941, 0.533, 0.353, 0.117, stone);
      medal(t * 1.017, 9.941, 0.61, 0.19, 0.072, pale);
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5;
        place(
          leaf,
          t * 1.017 + Math.sin(a) * 0.263,
          9.941 + Math.cos(a) * 0.263,
          0.65,
          0.062,
          0.116,
          0.047,
          stone,
          limestone,
          0,
          0,
          -a,
        );
      }
    }
    box(0, 10.117, 0.542, 0.817, 0.549, 0.23, stone);
    medal(0, 9.866, 0.542, 0.399, 0.222, stone);
    for (const [x, y] of [
      [-0.176, 10.16],
      [0.176, 10.16],
      [0, 9.834],
    ]) {
      box(x, y, 0.666, 0.306, 0.214, 0.074, pale);
      box(x, y, 0.716, 0.018, 0.2, 0.034, shade);
    }
  });

  // Twelve smooth, slightly tapered shafts. Two staggered rings of leaves
  // surround each bell and the corner volutes curl out below the abacus.
  const shaft = new THREE.LatheGeometry(
    [
      [0.548, -0.5],
      [0.542, -0.25],
      [0.528, 0],
      [0.505, 0.25],
      [0.469, 0.5],
    ].map(([radius, height]) => new THREE.Vector2(radius, height)),
    32,
  );
  const bell = new THREE.CylinderGeometry(0.714, 0.467, 1, 20);

  for (let col = 0; col < 12; col++) {
    const x = (col - 5.5) * 3.553,
      z = -1.178;
    box(x, 4.951, z, 1.642, 0.314, 1.642, 0xc5bdb0);
    box(x, 5.177, z, 1.494, 0.154, 1.494, pale);
    for (const [y, r, h, c] of [
      [5.288, 0.696, 0.1, shade],
      [5.355, 0.728, 0.075, stone],
      [5.438, 0.679, 0.106, pale],
      [5.529, 0.627, 0.076, shade],
      [5.6, 0.605, 0.088, pale],
      [5.657, 0.581, 0.052, stone],
      [14.336, 0.509, 0.06, shade],
      [14.403, 0.534, 0.079, pale],
      [14.46, 0.506, 0.045, stone],
    ])
      rod(x, y, z, r, h, c);
    place(shaft, x, 10, z, 1, 8.682, 1, 0xe9e2d6);
    place(bell, x, 14.977, z, 1, 1.064, 1, shade);
    for (let tier = 0; tier < 2; tier++)
      for (let l = 0; l < 10; l++) {
        const a = (Math.PI * (l * 2 + tier)) / 10,
          r = 0.54 + tier * 0.077;
        const y = 14.71 + tier * 0.323,
          dx = Math.sin(a),
          dz = Math.cos(a);
        place(leaf, x + r * dx, y, z + r * dz, 0.152, 0.263, 0.093, stone, limestone, 0.318, a);
        place(
          leaf,
          x + (r + 0.102) * dx,
          y + 0.136,
          z + (r + 0.102) * dz,
          0.128,
          0.081,
          0.137,
          pale,
          limestone,
          -0.27,
          a,
        );
      }
    for (const a of [-0.75, 0.75, Math.PI - 0.75, Math.PI + 0.75]) {
      const dx = Math.sin(a),
        dz = Math.cos(a);
      place(scroll, x + 0.867 * dx, 15.414, z + 0.867 * dz, 1, 1, 1, pale, limestone, 0, a + Math.PI / 2);
      place(leaf, x + 0.806 * dx, 15.274, z + 0.806 * dz, 0.122, 0.271, 0.154, stone, limestone, 0.738, a);
    }
    box(x, 15.567, z, 1.45, 0.121, 1.45, stone);
    box(x, 15.665, z, 1.595, 0.082, 1.595, pale);
    medal(x, 15.562, z + 0.776, 0.104, 0.102, shade);
    box(x, 15.596, -4.294, 0.49, 0.187, 5.349, stone);
  }
  for (const s of sides) {
    box(20.181 * s, 10.059, -6.63, 1.046, 10.57, 1.227, stone);
    box(20.181 * s, 15.241, -6.63, 1.474, 0.835, 1.452, pale);
  }
  box(0, 16.983, -3.741, 42.25, 2.655, 7.24, stone);
  cornice(42.15);
  for (let i = -5; i <= 5; i++) box(i * 3.56, 16.77, 0.228, 0.019, 0.8, 0.012, shade);
  // Letter spacing is set independently of which serif face is available.
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 4096;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    const words = "THE · HARRY · ELKINS · WIDENER · MEMORIAL · LIBRARY · A · D · MCMXIV";
    ctx.font = '64px "Times New Roman", serif';
    ctx.textBaseline = "middle";
    const widths = Array.from(words, (c) => ctx.measureText(c).width);
    const gap = (canvas.width - 60 - widths.reduce((a, b) => a + b, 0)) / (widths.length - 1);
    let x = 30;
    for (let i = 0; i < words.length; i++) {
      ctx.fillStyle = "#f5edda";
      ctx.fillText(words[i], x, 53);
      ctx.fillStyle = "#75675a";
      ctx.fillText(words[i], x, 50);
      x += widths[i] + gap;
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const letters = new THREE.Mesh(
      new THREE.PlaneGeometry(38.32, 0.86),
      new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false }),
    );
    letters.position.set(0, 16.774, 0.25);
    letters.receiveShadow = true;
    letters.name = "Frieze inscription";
    g.add(letters);
  }
  masonry(0, 22.52, -3.693, 41.44, 6.852, 18.32);
  for (const s of sides)
    for (let k = 0; k < 5; k++) {
      const x = s * (5.773 + k * 3.622);
      masonry(x, 22.271, -0.207, 0.916, 0.41, 18.399);
      box(x, 22.23, -0.015, 1.036, 0.163, 0.347, stone);
    }
  band(42.04, 22.466, 0.215, 0.219, 7.525, stone);
  band(41.59, 22.819, 0.563, 0.021, 7.103, 0xcabcac);
  band(12.368, 23.14, 0.168, 0.071, 1.42, stone);

  // The light wells and central dome are visible in the oblique roof view.
  // Hip slopes use the step heights of the municipal shell as a guide.
  function slope(x, y, z, w, run, rise, angle, mat) {
    const len = Math.hypot(run, rise),
      pitch = Math.atan2(rise, run);
    place(cube, x, y, z, w, 0.195, len, mat, limestone, pitch, angle);
  }
  // Mitred copper hips, including shortened standing seams at each end.
  const hips = [];
  function hip(angle, half, outer, inner) {
    facing(0, -40.4, angle, () => {
      const run = outer - inner,
        rise = 2.252,
        slopeLength = Math.hypot(run, rise);
      const pts = [
        [-half, 22.947, outer],
        [half, 22.947, outer],
        [half - run, 25.199, inner],
        [-half + run, 25.199, inner],
      ];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const v = p.set(...pts[i]).applyMatrix4(frame);
        hips.push(v.x, v.y, v.z);
      }
      for (let i = -Math.floor(half / 0.724); i <= Math.floor(half / 0.724); i++) {
        const span = Math.min(1, (half - Math.abs(i * 0.724)) / run);
        if (span < 0.018) continue;
        place(
          cube,
          i * 0.724,
          22.966 + (span * rise) / 2,
          outer - (span * run) / 2,
          0.036,
          0.061,
          slopeLength * span,
          0x54716c,
          limestone,
          Math.atan2(rise, run),
        );
      }
    });
  }
  for (const s of sides) {
    hip((s * Math.PI) / 2, 37.96, 30.46, 22);
    hip(s < 0 ? Math.PI : 0, 30.46, 37.96, 29.5);
    box(s * 25.78, 22.792, -41.151, 9.198, 0.31, 75.668, 0x4a5354);
    box(0, 22.757, -40.4 + s * 36.721, 49.45, 0.349, 2.484, slate);
    slope(0, 22.261, -40.71 + s * 28.63, 41.36, 2.266, 6.453, s > 0 ? Math.PI : 0, slate);
    box(19.178 * s, 24, -40.8, 5.987, 2.354, 59.95, slate);
    box(s * 21.884, 25.218, -41.195, 0.222, 0.25, 60.578, 0x485551);
    for (const z of [-11.92, -70.99]) {
      facing(s * 32.13, z, (s * Math.PI) / 2, () => {
        for (const t of sides) {
          place(cube, t * 3.502, 19.883, -0.937, 7.751, 0.177, 2.696, stone, limestone, 0, 0, -t * 0.396);
          place(cube, t * 3.557, 19.675, -0.96, 7.628, 0.266, 2.35, shade, limestone, 0, 0, -t * 0.396);
        }
        for (let i = -12; i <= 12; i++) {
          const h = (1 - Math.abs(i) / 13) * 2.719;
          box(i * 0.538, 18.48 + h / 2, -0.884, 0.548, h, 2.104, stone);
        }
        medal(0, 19.576, 0.188, 0.622, 0.139, shade);
        medal(0, 19.576, 0.283, 0.516, 0.098, pale);
      });
    }
    // Segmented glass vault above each reading room.
    const ribs = 23;
    for (let k = 0; k < 6; k++) {
      const a0 = (k * Math.PI) / 18,
        a1 = ((k + 1) * Math.PI) / 18;
      const x0 = 16.3 - Math.sin(a0) * 11.7,
        x1 = 16.3 - Math.sin(a1) * 11.7;
      const y0 = 25.1 - (1 - Math.cos(a0)) * 12.14,
        y1 = 25.1 - (1 - Math.cos(a1)) * 12.14;
      const tilt = Math.atan2(y1 - y0, x1 - x0),
        len = Math.hypot(x1 - x0, y1 - y0);
      const x = (s * (x0 + x1)) / 2,
        y = (y0 + y1) / 2;
      place(cube, x, y, -49.74, len + 0.017, 0.117, 28.91, 0x739592, limestone, 0, 0, s * tilt);
      for (let i = 0; i <= ribs; i++)
        place(
          cube,
          x,
          y + 0.087,
          -64.17 + (i * 28.91) / ribs,
          len + 0.038,
          0.134,
          0.077,
          0xb1c3b7,
          limestone,
          0,
          0,
          s * tilt,
        );
    }
    box(s * 6.225, 18.113, -49.741, 0.308, 2.098, 29.432, shade);
    box(s * 11.198, 21.196, -35.073, 10.392, 8.276, 0.388, 0xb1ab97);
    for (let i = 0; i < 6; i++) {
      box(s * (7.185 + i * 1.584), 21.779, -34.852, 0.824, 1.87, 0.12, 0x515451);
      box(s * (7.185 + i * 1.584), 22.562, -34.813, 1.055, 0.104, 0.191, shade);
    }
    box(s * 11.04, 21.431, -64.736, 10.387, 8.516, 1.29, 0x8d9488);
  }
  const hipGeo = new THREE.BufferGeometry();
  hipGeo.setAttribute("position", new THREE.Float32BufferAttribute(hips, 3));
  hipGeo.computeVertexNormals();
  const roof = new THREE.Mesh(
    hipGeo,
    new THREE.MeshLambertMaterial({ color: copper, side: THREE.DoubleSide }),
  );
  roof.castShadow = roof.receiveShadow = true;
  roof.name = "Standing seam roof";
  g.add(roof);
  box(0, 24.035, -22.68, 34.48, 2.286, 20.22, slate);
  box(0, 26.41, -21.47, 21.9, 2.445, 5.47, 0xafa89a);
  box(0, 26.82, -26.353, 10.71, 3.54, 3.637, 0xd7d7c9);
  for (let i = -3; i <= 3; i++) {
    box(i * 2.91, 26.4, -18.68, 2.438, 1.734, 0.271, 0x565855);
    for (let k = -4; k <= 4; k++) box(i * 2.91, 26.4 + k * 0.191, -18.498, 2.41, 0.057, 0.213, 0x858279);
  }
  for (const s of sides) {
    // Service-room parapets and occluded sections of the inner roof.
    box(15.023 * s, 25.53, -20.227, 2.621, 0.789, 4.307, 0x9a9a92);
    box(15.023 * s, 25.963, -20.227, 2.799, 0.117, 4.411, 0xc4c4bf);
    box(15.864 * s, 25.433, -26.033, 0.533, 0.371, 9.982, 0x908b77);
    box(13.198 * s, 25.451, -30.887, 5.883, 0.401, 0.382, 0x937956);
    for (let j = 0; j < 3; j++) {
      rod(18.853 * s, 25.47, -19.951 - j * 2.819, 0.521, 0.51, 0xb9b7ae);
      rod(18.853 * s, 25.728, -19.951 - j * 2.819, 0.412, 0.057, 0x686e6a);
    }
  }
  box(0, 23.983, -68.324, 34.48, 2.356, 7.33, slate);
  for (const z of [-37.29, -56.81]) {
    box(0, 18.098, z, 8.594, 1.989, 7.346, shade);
    for (const s of sides) {
      place(cube, s * 2.043, 19.776, z, 4.489, 0.105, 7.452, 0x789c9d, limestone, 0, 0, -s * 0.336);
      for (let i = 0; i <= 9; i++)
        place(
          cube,
          s * 2.043,
          19.873,
          z - 3.73 + i * 0.827,
          4.517,
          0.094,
          0.083,
          pale,
          limestone,
          0,
          0,
          -s * 0.336,
        );
    }
  }
  rod(0, 18.702, -47.548, 5.603, 2.991, shade);
  place(ball, 0, 19.834, -47.548, 5.989, 3.875, 5.989, copper);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    place(
      cube,
      4.863 * Math.sin(a),
      21.606,
      -47.548 + 4.863 * Math.cos(a),
      0.794,
      1.286,
      1.14,
      0x526f68,
      limestone,
      0,
      a,
    );
  }
  rod(0, 23.633, -47.548, 1.107, 1.378, 0x4b5756);
  rod(0, 24.327, -47.548, 1.339, 0.266, copper);
  place(ball, 0, 24.387, -47.548, 1.133, 0.751, 1.133, 0x90aaa0);

  // One projected masonry mesh. Batch the remaining repeated shapes per
  // material so the capitals, windows and stair joints stay inexpensive.
  const geo = new THREE.BufferGeometry();
  for (const key of ["position", "normal", "uv"])
    geo.setAttribute(key, new THREE.Float32BufferAttribute(brickFaces[key], key === "uv" ? 2 : 3));
  geo.setIndex(brickFaces.index);
  const walls = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: surface(true) }));
  walls.castShadow = walls.receiveShadow = true;
  walls.name = "Brick envelope";
  g.add(walls);
  for (const [material, bins] of groups)
    for (const [shape, instances] of bins) {
      const mesh = new THREE.InstancedMesh(shape, material, instances.length);
      instances.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, color.set(c));
      });
      mesh.name = shape === shaft ? "Portico shafts" : shape.type;
      mesh.castShadow = material === limestone;
      mesh.receiveShadow = material !== lamp;
      g.add(mesh);
    }
  return g;
}
