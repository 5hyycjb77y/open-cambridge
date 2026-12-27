// 57-130 · Alumni Pool. +X follows the long lanes from the teaching pool.
// The walk ends at the waterline, bleacher wall, doors and glazing.
import { builder } from "./lobbies.mjs";
import { span, rectangle, outline, paintTile, complete } from "./study-kit.mjs";
const { PI, sin, cos, abs, min, exp } = Math;
const w = 38.9,
  d = 18.9,
  h = 10.92;
const yard = 0.9144,
  width = 15 * yard,
  length = 25 * yard,
  lane = width / 6;
const east = 16.83,
  west = east - length,
  split = 1.88;
const teaching = [-east, west - split],
  lap = [west, east];
const white = 0xebeef1,
  steel = 0x838e95,
  stone = 0x9e9995,
  red = 0xa22239,
  blue = 0x53606b;
const dark = 0x2f333c,
  metal = 0xb7c5cd,
  wood = 0x855330,
  ink = 0x232d36;
const sides = [-1, 1],
  grid = 29.8 / 16;
const mesh = [522, 5, 490, 496],
  tile = [10, 531, 486, 481],
  glass = [524, 529, 489, 481];

export function poolPlan() {
  const walls = [],
    outer = rectangle(0, 0, w, d),
    start = [-16.3, 8.098, -0.482, 0.009];
  outline(walls, outer);
  // A narrow continuous lip surrounds each pool. The teaching steps sit
  // within that boundary. Ladders only add short projections onto the deck.
  for (const [a, b] of [teaching, lap]) outline(walls, rectangle((a + b) / 2, 0, b - a, width));
  const ladders = [
    [-16.21, 1],
    [-8.67, 1],
    [-5.22, 1],
    [15.98, 1],
    [-5.22, -1],
    [15.98, -1],
  ];
  const obstacles = [
    [-6.96, -8.23, 0.63, 0.65],
    [3.35, -9.17, 2.61, 0.49],
    [18.76, 0, 1.21, 1.62],
    [18.98, -3.91, 0.82, 3.024],
    [18.98, 3.91, 0.82, 3.024],
    ...ladders.map(([x, s]) => [x, s * (width / 2 + 0.178), 0.92, 0.355]),
  ];
  for (const [x, z, u, v] of obstacles) outline(walls, rectangle(x, z, u, v));
  return { w, d, h, width, lane, teaching, lap, outer, walls, ladders, obstacles, start };
}

function atlas({ ctx: c, random }) {
  if (!c) return;
  paintTile(c, mesh, (w, h) => {
    c.fillStyle = "#727b85";
    c.fillRect(-5, -5, w + 10, h + 10);
    for (let j = 0; j < 21; j++)
      for (let i = 0; i < 21; i++) {
        c.fillStyle = "rgba(24,29,39," + (0.48 + random() * 0.22) + ")";
        c.fillRect((i * w) / 21, (j * h) / 21, w / 21 - 1.7, h / 21 - 1.7);
      }
  });
  paintTile(c, tile, (w, h) => {
    c.fillStyle = "#c7c5bf";
    c.fillRect(-5, -5, w + 10, h + 10);
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 14; i++) {
        c.fillStyle = "rgba(255,249,239," + (0.5 + random() * 0.4) + ")";
        c.fillRect((i * w) / 14, (j * h) / 14, w / 14 - 1.78, h / 14 - 1.78);
      }
  });
  // A courtyard seen through diffuse panes, with filtered silhouettes.
  paintTile(c, glass, (w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#b9e0fd");
    g.addColorStop(0.44, "#fffdfa");
    g.addColorStop(1, "#d7d6b5");
    c.fillStyle = g;
    c.fillRect(-5, -5, w + 10, h + 10);
    c.fillStyle = "#ccbaa7";
    c.fillRect(-3, 196, w + 6, 218);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = "#9fb5bd";
        c.fillRect(i * 49, 212 + j * 51, 34, 28);
        c.fillStyle = "#fff8eb83";
        c.fillRect(i * 49, 212 + j * 51, 12, 28);
      }
    for (let i = 0; i < 5; i++) {
      const x = i * 127 + random() * 41,
        y = 168 + random() * 173;
      c.fillStyle = "#89867180";
      c.fillRect(x - 4, y, 9, h - y);
      for (let j = 0; j < 172; j++) {
        c.fillStyle = random() < 0.73 ? "#7b964826" : "#dab03839";
        c.beginPath();
        c.arc(x + (random() - 0.5) * 113, y + (random() - 0.5) * 125, 6 + random() * 26, 0, PI * 2);
        c.fill();
      }
    }
  });
}

function deck(b, p) {
  const { box, slab, panel, quad } = b;
  // Cut both basins out of a single course of pale ceramic deck tiles.
  function strip(x, X, z, Z) {
    const nx = Math.ceil((X - x) / 0.814),
      nz = Math.ceil((Z - z) / 0.814);
    const point = (i, j) => {
      const a = x + ((X - x) * i) / nx,
        v = z + ((Z - z) * j) / nz;
      const edge = min(d / 2 - abs(v), w / 2 - abs(a));
      const k = 0.811 + (0.32 * v) / (d / 2) - 0.391 * exp(-edge / 0.39);
      return [a, 0, v, k + 0.037 * cos(a * 2.43)];
    };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        quad(point(i, j + 1), point(i + 1, j + 1), point(i + 1, j), point(i, j), 0xefe7e3, 0.9, tile);
  }
  const rim = 0.462,
    half = width / 2;
  strip(-w / 2, -east - rim, -d / 2, d / 2);
  strip(east + rim, w / 2, -d / 2, d / 2);
  strip(-east - rim, east + rim, half + rim, d / 2);
  strip(-east - rim, east + rim, -d / 2, -half - rim);
  const edge = (x, z, W, D) => {
    const nx = Math.ceil(W / 0.792),
      nz = Math.ceil(D / 0.792);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        slab(
          x + W * ((i + 0.5) / nx - 0.5),
          0,
          z + D * ((j + 0.5) / nz - 0.5),
          W / nx,
          D / nz,
          white,
          0.865,
          mesh,
        );
  };
  for (const s of sides) {
    edge(0, s * (half + rim / 2), east * 2 + 2 * rim, rim);
    edge(s * (east + rim / 2), 0, rim, width);
  }
  for (let i = 0; i <= 6; i++) slab(west - split / 2, 0.004, -half + i * lane, split, 0.028, white, 0.73);
  edge(west - split / 2, 0, split, width);
  for (const [a, b] of [teaching, lap]) {
    for (const s of sides) panel((a + b) / 2, -0.294, s * half, b - a, 0.294, 0x488487, 0.969, mesh, 0.68);
    for (const x of [a, b])
      quad([x, -0.294, -half], [x, -0.294, half], [x, 0, half], [x, 0, -half], 0x4c777c, 0.924, mesh);
  }
  // Stainless rails at the ladders and the wider steps into the teaching basin.
  for (const [x, s] of p.ladders)
    for (const side of sides) {
      const xx = x + side * 0.319;
      b.frame(xx, s * half, (-PI * s) / 2, 1, () => {
        const color = x < -15 ? white : metal;
        for (let i = 0; i < 16; i++) {
          const a = (i * PI) / 16,
            B = ((i + 1) * PI) / 16;
          b.beam(
            0.274 * cos(a),
            0.279 + 0.371 * sin(a),
            0.274 * cos(B),
            0.279 + 0.371 * sin(B),
            0,
            0.043,
            color,
          );
          b.beam(
            0.274 * cos(a),
            0.28 + 0.371 * sin(a),
            0.274 * cos(B),
            0.28 + 0.371 * sin(B),
            0.001,
            0.013,
            0xffffff,
          );
        }
        box(0.274, -0.008, 0, 0.044, 0.302, 0.045, color);
        box(-0.274, -0.178, 0, 0.044, 0.462, 0.045, color);
        box(0.274, 0.003, 0, 0.128, 0.028, 0.123, blue);
      });
    }
  for (let i = 0; i < 3; i++) slab(-16.221, -0.049 * i - 0.029, half - 0.112 - 0.21 * i, 0.726, 0.211, blue);
}

function bleachers(b) {
  const { frame, panel, box, beam, shaft, slab } = b;
  frame(0, -d / 2, 0, 1, () => {
    for (let j = -12; j <= 12; j++)
      panel((w * j) / 25, 0, 0, w / 25, 2.472, 0x787071, 0.914, undefined, 0.442);
    box(0, 2.426, -0.104, w, 0.071, 0.312, metal, 0.808);
    panel(0, 2.43, -7.32, w, h - 2.43, 0xaaadb1, 0.726, undefined, 0.472);
    for (const s of sides) box(s * (w / 2 - 0.06), 2.46, -3.68, 0.123, h - 2.46, 7.366, 0x888d92);
    box(0, 2.427, -0.481, w, 0.102, 0.965, stone);
    // Continuous concrete risers with breaks for the narrower aisle steps.
    for (let j = 0; j < 7; j++) {
      const z = -1.41 - 0.826 * j,
        y = 2.513 + 0.496 * j;
      box(0, y, z, w, 0.498, 0.829, stone, 0.623);
      for (const u of [-13.894, -4.625, 4.625, 13.894]) {
        box(u, y + 0.749, z + 0.092, 8.513, 0.092, 0.323, wood, 0.941);
        box(u, y + 0.842, z + 0.092, 8.513, 0.013, 0.32, wood, 1.24);
        for (let i = -4; i <= 4; i++) {
          box(u + i * 0.982, y + 0.49, z + 0.068, 0.038, 0.284, 0.045, dark);
          beam(u + i * 0.982 - 0.132, y + 0.51, u + i * 0.982, y + 0.72, z + 0.13, 0.032, dark);
        }
      }
      for (const u of [-18.55, -9.273, 0, 9.273, 18.55])
        box(u, y, z + 0.584, 0.695, 0.249, 0.368, stone, 0.806);
    }
    box(0, 5.983, -7.012, w, 0.101, 0.868, stone);
    for (let j = -10; j <= 10; j++) {
      const x = 1.58 * j;
      box(x, 6.92, -7.213, 0.88, 1.574, 0.089, dark);
      panel(x, 7.001, -7.162, 0.755, 1.383, 0xfaffff, 1.108);
      if (j % 4 === 0) {
        for (let i = 0; i < 6; i++) {
          const a = (PI * i) / 3;
          beam(x, 7.685, x + 0.347 * cos(a), 7.685 + 0.347 * sin(a), -7.143, 0.081, blue);
        }
      }
    }
    for (const s of sides) {
      box(s * 17.956, 6.092, -7.223, 1.704, 2.515, 0.121, metal);
      panel(s * 17.956, 6.132, -7.151, 1.492, 2.23, 0xfff7df, 1.029);
      box(s * 17.956, 6.118, -7.123, 0.076, 2.288, 0.048, steel);
      box(s * 17.956, 8.571, -7.114, 0.424, 0.176, 0.038, red);
    }
    for (let i = -8; i <= 8; i++) {
      box(i * 2.083, 5.996, -6.183, 0.049, 0.937, 0.051, dark);
      box(i * 2.083, 2.515, -0.849, 0.049, 0.813, 0.051, dark);
    }
    for (const [y, z] of [
      [6.932, -6.18],
      [6.487, -6.18],
      [3.326, -0.849],
    ])
      box(0, y, z, 34.51, 0.049, 0.046, dark);
    for (let j = -2; j <= 2; j++)
      shaft(
        j * 7.438,
        5.615,
        -5.929,
        [
          [0, 0.173, 0.577],
          [0.719, 0.164, 0.84],
          [4.688, 0.164, 0.78],
          [4.813, 0.201, 0.64],
        ],
        red,
      );
    for (let j = -10; j <= 10; j++) {
      box(j * 1.744, 10.193, -3.029, 0.928, 0.218, 0.191, steel);
      slab(j * 1.744, 10.188, -3.029, 0.821, 0.163, 0xffffed, 1.14);
    }
    slab(0, 10.397, -3.63, w, 7.567, 0x909499);
    // Small ring buoys and one bench along the wall below the seating.
    for (const x of [-10.919, 0.1, 11.291])
      for (let i = 0; i < 28; i++) {
        const a = (PI * i) / 14,
          B = ((i + 1) * PI) / 14;
        beam(
          x + 0.281 * cos(a),
          1.138 + 0.281 * sin(a),
          x + 0.281 * cos(B),
          1.138 + 0.281 * sin(B),
          0.078,
          0.107,
          i % 7 < 2 ? white : 0xe85a27,
        );
      }
  });
  box(3.35, 0.426, -9.17, 2.61, 0.086, 0.49, wood);
  for (const s of sides) box(3.35 + s * 0.966, 0, -9.17, 0.073, 0.446, 0.429, dark);
}

// Two ropes of individually angled pennants. The lane ropes have yellow
// terminal sections and alternating dark and pale floats in the middle.
function raceCourse(b) {
  const { quad, frame, shaft, box } = b;
  for (let j = 1; j < 6; j++) {
    const z = -width / 2 + lane * j;
    for (let i = 0; i < 126; i++) {
      const x = west + ((i + 0.5) * length) / 126;
      const color = i < 24 || i >= 102 ? 0xfad243 : i % 4 < 2 ? 0xf1f2e9 : 0x87384d;
      box(x, -0.168, z, length / 126 - 0.004, 0.094, 0.106, color, 1.138);
    }
  }
  for (const x of [west + 4.572, east - 4.572])
    frame(x, 0, PI / 2, 1, () => {
      for (let j = 0; j < 50; j++) {
        const u = d * (j / 50 - 0.5),
          v = d * ((j + 1) / 50 - 0.5);
        const y = 2.685 + 0.23 * (u / (d / 2)) ** 2,
          Y = 2.685 + 0.23 * (v / (d / 2)) ** 2;
        b.beam(u, y, v, Y, 0, 0.024, white);
        const tip = [(u + v) / 2, y - 0.41, 0.048 * sin(j * 2.77)];
        quad([u + 0.016, y, 0], [(u + v) / 2, (y + Y) / 2, 0.037], tip, tip, j % 2 ? red : white, 1.063);
        quad([(u + v) / 2, (y + Y) / 2, 0.037], [v - 0.016, Y, 0], tip, tip, j % 2 ? red : white, 0.762);
      }
    });
  // Lift arm beside the diverging ladder rails.
  frame(-6.96, -8.23, PI / 2, 1, () => {
    shaft(
      0,
      0,
      0,
      [
        [0, 0.303],
        [0.38, 0.294],
        [0.45, 0.138],
        [1.433, 0.077],
      ],
      blue,
    );
    b.beam(0, 1.43, -1.242, 2.151, 0, 0.094, white);
    b.beam(-1.242, 2.151, -1.381, 1.14, 0, 0.08, white);
    box(-1.365, 1.095, 0, 0.362, 0.082, 0.442, white);
  });
}

function hall(b) {
  const { frame, panel, box, slab, beam } = b;
  // Recessed lights over the water. Muted blue reflected light above them.
  for (let i = -6; i <= 6; i++)
    for (let j = -2; j <= 2; j++) {
      const a = 2.91 * i,
        v = 3.723 * j;
      const corner = (j) => [
        a + (j % 4 < 2 ? 1.458 : -1.458),
        h,
        v + (j % 4 === 1 || j % 4 === 2 ? 1.865 : -1.865),
        0.664,
      ];
      const center = [a, h, v, 1.116];
      for (let k = 0; k < 4; k++) b.quad(center, center, corner(k), corner(k + 1), 0xabc2c9);
    }
  slab(0, h + 0.008, 0, w, d, 0x9abac2, 0.709);
  box(0, 10.389, -d / 2, w, 0.54, 0.265, 0x84989e);
  for (let i = -6; i <= 6; i++)
    for (let j = -2; j <= 2; j++) {
      const x = 2.908 * i,
        z = 3.721 * j;
      slab(x, h - 0.01, z, 0.31, 0.302, 0x596b73);
      slab(x, h - 0.022, z, 0.229, 0.216, 0xfffee4, 1.194);
    }
  for (const sign of sides)
    frame((sign * w) / 2, 0, (-sign * PI) / 2, 1, () => {
      for (let i = -2; i <= 2; i++)
        for (const s of sides) {
          const x = (d * i) / 5,
            X = x + (s * d) / 10;
          b.quad([x, 0, 0, 0.52], [X, 0, 0, 0.52], [X, h, 0, 0.63], [x, h, 0, 0.866], 0xbfc2c2);
        }
      panel(0, 0, 0.007, d, 2.49, 0x7c777a, 1.002, undefined, 0.55);
      box(0, 6.596, 0.037, d, 0.043, 0.048, steel, 0.741);
      if (sign < 0) {
        for (let i = -4; i < 5; i++)
          panel(i * 0.881, 0, 0.084, 0.837, 2.544, 0x42545e, 1.098, undefined, 0.719);
        box(0, 2.544, 0.118, 8.104, 0.119, 0.181, metal);
        for (const s of sides) box(s * 0.439, 0.796, 0.113, 0.046, 0.682, 0.076, metal);
      } else {
        box(-6.981, 0, 0.082, 1.626, 2.479, 0.16, ink);
        panel(-6.981, 0.1, 0.171, 1.457, 2.226, 0x725948);
        box(-6.981, 2.604, 0.101, 0.417, 0.17, 0.102, red);
        for (const s of sides) {
          const u = s * 3.91;
          box(u, 0, 0.272, 3.037, 1.086, 0.096, red, 0.637);
          for (let i = -6; i <= 6; i++) beam(u + i * 0.244, 0.012, u + i * 0.244, 1.09, 0.373, 0.021, metal);
          for (let j = 1; j <= 5; j++) beam(u - 1.513, j * 0.176, u + 1.513, j * 0.176, 0.373, 0.023, metal);
          for (const t of sides) box(u + t * 1.48, 0, 0.721, 0.068, 1.123, 0.216, white);
          box(u, 1.054, 0.753, 3.062, 0.086, 0.11, white);
        }
        box(0, 0, 0.691, 0.367, 3.829, 0.643, white);
        box(0, 0.31, 1.111, 0.694, 0.373, 0.428, white);
        for (const s of sides) {
          box(s * 0.73, 3.244, 1.247, 0.06, 1.079, 0.07, white);
          box(0, 3.774 + s * 0.517, 1.241, 1.481, 0.041, 0.064, white);
        }
        box(0, 3.051, 1.328, 1.661, 0.198, 0.191, red);
        box(0, 3.216, 1.241, 0.041, 1.11, 0.063, white);
      }
    });
  frame(0, d / 2, PI, 1, () => {
    panel(0, 0, 0, w, h, 0xb9b6a9, 0.924, undefined, 0.656);
    panel(0, 0.487, 0.048, 29.8, h - 0.731, white, 1.121, glass, 0.88);
    for (let j = -8; j <= 8; j++) {
      const x = grid * j,
        major = j % 4 === 0;
      box(
        x,
        0.448,
        0.109,
        major ? 0.156 : 0.083,
        h - 0.633,
        major ? 0.207 : 0.139,
        major ? 0x465c69 : 0x84999f,
      );
      box(x, 0.448, major ? 0.224 : 0.192, 0.03, h - 0.633, 0.031, metal);
    }
    for (let i = 0; i <= 5; i++) box(0, 0.442 + (i * (h - 0.633)) / 5, 0.118, 29.917, 0.077, 0.139, 0x69808b);
    box(0, 0.296, 0.114, 30.07, 0.15, 0.23, metal);
  });
}

// Two clipped patches in one draw call. The waves are stationary so the main
// viewer can sleep between inputs. As the eye moves, reflected rays meet the
// window wall, bleachers and ceiling at different angles. No extra render pass.
function water(T) {
  const vertices = [],
    indices = [];
  for (const [a, b] of [teaching, lap]) {
    const n = vertices.length / 3;
    for (const [x, z] of rectangle((a + b) / 2, 0, b - a, width)) vertices.push(x, -0.146, z);
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    toneMapped: false,
    uniforms: {
      hall: { value: new T.Vector3(w / 2, h, d / 2) },
      course: { value: new T.Vector3(west, east, lane) },
    },
    vertexShader: `
   varying vec3 point;
   void main(){
    point=(modelMatrix*vec4(position,1.0)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.0);
   }
  `,
    fragmentShader: `
   varying vec3 point;
   uniform vec3 hall;
   uniform vec3 course;
   float stripe(float x, float spacing, float halfWidth){
    float d=abs(mod(x+.5*spacing,spacing)-.5*spacing);
    return 1.-smoothstep(halfWidth,halfWidth+.026,d);
   }
   void main(){
    vec2 p=point.xz;
    vec3 incident=normalize(point-cameraPosition);

    float ripple=sin(dot(p,vec2(4.39,3.8))+sin(2.31*p.y));
    vec2 wave=vec2(sin(9.4*p.y+ripple)+.42*cos(22.1*p.x-13.0*p.y),sin(p.x*15.27-ripple)+.61*sin(23.04*p.y+7.*p.x));
    vec3 r=reflect(incident,normalize(vec3(wave.x*.031,1.,wave.y*.04)));
    vec3 t=(mix(-hall,hall,step(vec3(0.),r))-point)/(max(abs(r),vec3(.000001))*mix(vec3(-1.),vec3(1.),step(vec3(0.),r)));
    float dy=hall.y/max(r.y,.001);
    float contact=min(dy,min(t.x,t.z));
    vec3 hit=point+r*contact;
    vec3 sheen=vec3(.31,.453,.463);
    if(contact==t.z&&r.z>0.&&abs(hit.x)<14.89&&hit.y>.44){
     float bar=max(stripe(hit.x,1.8625,.041),stripe(hit.y-.44,2.058,.034));
     sheen=mix(vec3(1.04,1.23,1.36),vec3(.19,.33,.38),bar);
    }else if(contact==dy){
     sheen+=smoothstep(.89,1.,stripe(hit.x,2.908,.126)*stripe(hit.z,3.721,.122))*2.4;
    }else if(contact==t.z&&r.z<0.){
     sheen=vec3(.16,.18,.205);
     if(hit.y>6.8&&hit.y<8.3)sheen+=vec3(stripe(hit.x,1.58,.257));
    }
    vec2 q=p+.042*wave;
    float depthBand=stripe(q.y+course.z*.5,course.z,.081);
    bool racing=p.x>course.x;
    float endGap=min(q.x-course.x,course.y-q.x);
    float mark=depthBand*smoothstep(1.01,1.12,endGap);
    mark=max(mark,stripe(endGap-1.14,34.,.072)*stripe(q.y+course.z*.5,course.z,.455));
    vec3 color=racing?mix(vec3(.078,.513,.666),vec3(.033,.175,.289),mark):vec3(.238,.684,.752);
    color+=vec3(.043,.072,.096)*ripple;
    float poolShade=smoothstep(.03,.61,course.z*3.-abs(p.y));
    color*=.733+.267*poolShade;
    float sun=1.-smoothstep(.32,1.94,abs(q.y+2.53+.172*q.x));
    color+=sun*.295*(1.-stripe(q.x,1.8625,.068));
    float fresnel=.073+.576*pow(1.-clamp(-incident.y,0.,1.),4.);
    vec3 finalColor=mix(color,sheen,fresnel);
    gl_FragColor=vec4(finalColor,1.);
    #include <colorspace_fragment>
   }
  `,
  });
  const surface = new T.Mesh(g, material);
  surface.name = "57 · Window reflections";
  return surface;
}

export function makePool(T) {
  const b = builder(T, "57 · Alumni Pool"),
    p = poolPlan();
  atlas(b);
  deck(b, p);
  bleachers(b);
  raceCourse(b);
  hall(b);
  const group = complete(b, p);
  group.add(water(T));
  return group;
}
