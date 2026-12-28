// Three photographic studies. Metres, +X along the Infinite toward 8, +Z toward Killian.
// No photographs or font assets are embedded. See the source notes for estimates.
const tau = 2 * Math.PI,
  { cos, sin, min, max, abs } = Math;
const stone = 0xe2d4bd,
  shade = 0xa5927a,
  lip = 0xf4ead3,
  bronze = 0x365049;
const bronzeLight = 0x638479,
  iron = 0x232f32,
  wood = 0x673e2b,
  brass = 0xcba369;
const signs = [-1, 1];
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
function randomSeries() {
  let seed = 41;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Batch flat and curved faces together. A small painted atlas carries lettering,
// stone, latticework and the colored glass. Pure geometry also works under Node.
export function builder(T, name) {
  const root = new T.Group();
  root.name = name;
  const blockers = (root.userData.blockers = []);
  const position = [],
    color = [],
    uv = [],
    index = [];
  const paint = typeof document === "undefined" ? null : document.createElement("canvas");
  if (paint) paint.width = paint.height = 1024;
  const ctx = paint?.getContext("2d");
  const random = randomSeries();
  let c = 1,
    s = 0,
    ox = 0,
    oz = 0,
    tint = 1;
  function frame(x, z, rotation, brightness, fn) {
    const old = [c, s, ox, oz, tint];
    ox += c * x + s * z;
    oz += -s * x + c * z;
    const angle = Math.atan2(s, c) + rotation;
    c = cos(angle);
    s = sin(angle);
    tint *= brightness;
    fn();
    [c, s, ox, oz, tint] = old;
  }
  function blocker(x, z, w, d) {
    blockers.push({
      x: ox + c * x + s * z,
      z: oz - s * x + c * z,
      width: abs(c * w) + abs(s * d),
      length: abs(c * d) + abs(s * w),
    });
  }
  const colors = new Map();
  const solid = [16, 16, 16, 16];
  const grain = [72, 8, 436, 500];
  function quad(a, b, d, e, hex, light = 1, tile = solid) {
    if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
    const { r, g, b: blue } = colors.get(hex);
    const i = position.length / 3;
    const vert = (p, u, v) => {
      const k = (p[3] ?? 1) * light * tint;
      position.push(ox + c * p[0] + s * p[2], p[1], oz - s * p[0] + c * p[2]);
      color.push(k * r, k * g, k * blue);
      uv.push(u / 1024, 1 - v / 1024);
    };
    const [u, v, w, h] = tile;
    vert(a, u, v + h);
    vert(b, u + w, v + h);
    vert(d, u + w, v);
    vert(e, u, v);
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  if (ctx) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 3900; i++) {
      ctx.fillStyle = "rgba(66,43,18," + random() * 0.17 + ")";
      ctx.fillRect(70 + random() * 406, random() * 513, random() * 32, random() * 1.5);
    }
  }
  function panel(x, y, z, w, h, hex, light = 1, tile = solid, bottom = 1) {
    quad(
      [x - w / 2, y, z, bottom],
      [x + w / 2, y, z, bottom],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
      hex,
      light,
      tile,
    );
  }
  function slab(x, y, z, w, d, hex, light = 1, tile = solid) {
    quad(
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x + w / 2, y, z - d / 2],
      [x - w / 2, y, z - d / 2],
      hex,
      light,
      tile,
    );
  }
  function box(x, y, z, w, h, d, hex, light = 1) {
    const a = x - w / 2,
      b = x + w / 2,
      j = z - d / 2,
      k = z + d / 2,
      top = y + h;
    panel(x, y, k, w, h, hex, light, solid, 0.89);
    panel(x, y, j, w, h, hex, 0.81 * light, solid, 0.92);
    for (const i of [a, b])
      quad([i, y, j], [i, y, k], [i, top, k], [i, top, j], hex, (i === a ? 0.87 : 0.72) * light);
    slab(x, y, z, w, d, hex, 0.62 * light);
    slab(x, top, z, w, d, hex, 1.13 * light);
  }
  // Ring sweep in elevation. Alternating outer radii catch the portico flutes.
  function shaft(x, y, z, radii, hex, n = 16, fluted = false) {
    const point = (i, j) => {
      const a = (i * tau) / n,
        [h, r, k = 1] = radii[j],
        notch = fluted && i % 2;
      const t = r * (notch ? 0.979 : 1);
      return [x + cos(a) * t, y + h, z + sin(a) * t, k * (0.85 - 0.26 * cos(a + 0.58)) * (notch ? 0.7 : 1)];
    };
    for (let j = 1; j < radii.length; j++)
      for (let i = 0; i < n; i++)
        quad(point(i, j - 1), point(i + 1, j - 1), point(i + 1, j), point(i, j), hex);
  }
  function beam(x, y, X, Y, z, w, hex, light = 1) {
    const k = w / (2 * Math.hypot(x - X, y - Y)),
      a = (Y - y) * k,
      b = (x - X) * k;
    quad([x - a, y - b, z], [X - a, Y - b, z], [X + a, Y + b, z], [x + a, y + b, z], hex, light);
  }
  function text(label, row, size = 39) {
    const tile = [9, 529 + row * 61, 1005, 50];
    if (ctx) {
      const [u, v, w, h] = tile;
      ctx.save();
      ctx.font = size + "px Georgia, serif";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      for (let i = 0; i < label.length; i++) {
        const x = u + (w * (i + 0.5)) / label.length,
          y = v + h / 2;
        ctx.fillStyle = "#605241";
        ctx.fillText(label[i], x, y, w / label.length);
      }
      ctx.restore();
    }
    return tile;
  }
  function finish() {
    // Bake contact shadows against column bases, benches and plinths once.
    for (let i = 0; i < position.length; i += 3) {
      const x = position[i],
        y = position[i + 1],
        z = position[i + 2];
      if (y < -0.01 || y > 1.8 || abs(z) > 11 || x < -15.6) continue;
      let distance = 1.6;
      for (const object of blockers) {
        const dx = max(abs(x - object.x) - object.width / 2, 0);
        const dz = max(abs(z - object.z) - object.length / 2, 0);
        distance = min(distance, dx + dz);
      }
      const shadow = 1 - 0.55 * clamp(1 - distance / 1.6) * clamp(1 - y / 1.8);
      for (let j = 0; j < 3; j++) color[i + j] *= shadow;
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    g.setIndex(index);
    const mat = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true, toneMapped: false });
    if (ctx) {
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      mat.map = new T.CanvasTexture(paint);
      mat.map.colorSpace = T.SRGBColorSpace;
      mat.map.anisotropy = 4;
    }
    const mesh = new T.Mesh(g, mat);
    mesh.name = name + " • stone and metalwork";
    root.add(mesh);
    return root;
  }
  return { frame, blocker, quad, panel, slab, box, shaft, beam, text, finish, ctx, grain, random };
}

function column(b, x, z, h, r, fluted = false) {
  const { shaft, box, blocker, quad } = b;
  if (h > 5) blocker(x, z, r * 2.48, r * 2.48);
  box(x, 0, z, r * 2.55, 0.25 * r, r * 2.55, stone);
  const k = h - 1.13 * r;
  shaft(
    x,
    0,
    z,
    [
      [0.25 * r, 1.24 * r],
      [0.42 * r, 1.25 * r],
      [0.51 * r, 1.15 * r, 0.74],
      [0.6 * r, 1.15 * r],
      [0.76 * r, r],
    ],
    stone,
    24,
  );
  shaft(
    x,
    0,
    z,
    [
      [0.76 * r, r, 0.72],
      [h * 0.34, r],
      [k, r * 0.87, 0.84],
    ],
    stone,
    fluted ? 48 : 24,
    fluted,
  );
  shaft(
    x,
    0,
    z,
    [
      [k, 0.9 * r],
      [k + 0.16 * r, 0.95 * r],
      [k + 0.27 * r, 0.89 * r, 0.58],
      [k + 0.55 * r, 1.1 * r],
    ],
    lip,
    24,
  );
  box(x, k + 0.54 * r, z, r * 2.32, 0.4 * r, r * 2.32, stone);
  box(x, h - 0.2 * r, z, r * 2.62, 0.2 * r, r * 2.6, lip);
  // Paired volutes, both sides of the abacus.
  for (const dx of signs)
    for (const dz of signs) {
      const point = (i, t, d = 0) => [
        x + dx * (1.02 * r + t * r * cos((tau * i) / 16)),
        h - r * (0.53 + t * sin((tau * i) / 16)),
        z + dz * (1.19 + d) * r,
      ];
      for (let i = 0; i < 16; i++) {
        quad(point(i, 0), point(i, 0.41), point(i + 1, 0.41), point(i + 1, 0), shade);
        for (const a of [0.24, 0.44])
          quad(
            point(i, a - 0.087, 0.035),
            point(i, a, 0.035),
            point(i + 1, a, 0.035),
            point(i + 1, a - 0.087, 0.035),
            lip,
            1 + 0.21 * sin((i * tau) / 16),
          );
      }
    }
}

// Reveal edges and continuous warm floor bands cross the grout, with a pale pool
// of skylight in the rotunda and five window reflections in Memorial Lobby.
function pavement(b, w, l, rotunda) {
  const { quad, grain, random } = b;
  const nx = rotunda ? 14 : 20,
    nz = rotunda ? 14 : 8;
  const dx = w / nx,
    dz = l / nz;
  function corner(x, z) {
    const falloff = rotunda
      ? Math.exp(-((x + 2) ** 2 + z * z) / 55)
      : (0.5 + 0.5 * cos((tau * x * 5) / w)) * (0.5 + z / l);
    const edge = min(w / 2 - abs(x), l / 2 - abs(z));
    return [x, 0, z, (0.6 + 0.65 * falloff) * (0.66 + 0.34 * clamp(edge))];
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = i * dx - w / 2,
        d = j * dz - l / 2;
      const xs = [a, a + dx * 0.12, a + dx],
        zs = [d, d + dz * 0.12, d + dz];
      for (let m = 0; m < 2; m++)
        for (let n = 0; n < 2; n++) {
          const x = xs[m],
            X = xs[m + 1],
            z = zs[n],
            Z = zs[n + 1];
          quad(
            corner(x, Z),
            corner(X, Z),
            corner(X, z),
            corner(x, z),
            m && n ? (rotunda ? 0xe1d3c6 : 0xe1d6d4) : rotunda ? 0xc69e84 : 0xd9bdae,
            0.962 + 0.08 * random(),
            grain,
          );
        }
    }
}

function reveal(b, offset, gap, height) {
  const { box } = b;
  const w = gap / 2;
  for (const d of signs) {
    box(offset + d * (w + 0.12), 0, 0.05, 0.24, height + 0.2, 0.16, stone);
    box(offset + d * (w + 0.225), 0, 0.127, 0.047, height + 0.23, 0.068, lip);
  }
  box(offset, height, 0.08, gap + 0.46, 0.28, 0.23, stone);
  box(offset, height + 0.27, 0.08, gap + 0.65, 0.09, 0.35, lip);
}

// Use a real opening in the wall mesh. The Infinite crosses Memorial Lobby
// toward the back wall, off-center relative to the doors to Killian Court.
function wall(b, span, offset, gap, h = 4.2) {
  const { panel, box, grain } = b;
  function section(a, z) {
    if (z <= a) return;
    const x = (a + z) / 2,
      w = z - a;
    for (let j = 0; j < 5; j++) panel(x, (j * h) / 5, 0, w, h / 5, stone, 0.91 + j * 0.02, grain, 0.96);
    box(x, 0, 0.026, w, 0.19, 0.066, shade);
    box(x, 1.17, 0.033, w, 0.055, 0.096, lip);
  }
  if (gap) {
    section(-span / 2, offset - gap / 2);
    section(offset + gap / 2, span / 2);
    reveal(b, offset, gap, h);
  } else section(-span / 2, span / 2);
}

function ceiling7(b, r, h) {
  const { quad, slab, ctx } = b;
  // Four rising courses of octagonal coffers on each of four vault surfaces.
  const a = r - 0.54;
  function point(side, t, u, d = 0) {
    const f = (side * tau) / 4,
      width = a * (1 - 0.775 * t);
    const x = width * u * 0.87,
      z = width;
    return [x * cos(f) - z * sin(f), h + 4.4 * sin(t * 1.42) - d, x * sin(f) + z * cos(f), 0.82 + 0.23 * t];
  }
  for (const d of signs)
    for (const f of signs) slab(d * 0.9 * a, h, f * 0.9 * a, 0.2 * a, 0.2 * a, stone, 0.78);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const k = (i + 1) % 4,
        lo = j / 4,
        hi = (j + 1) / 4;
      quad(point(i, lo, -1), point(i, lo, 1), point(i, hi, 1), point(i, hi, -1), stone);
      quad(point(i, lo, -1), point(k, lo, 1), point(k, hi, 1), point(i, hi, -1), stone, 0.92);
      const n = 7 - j;
      for (let m = 0; m < n; m++) {
        const p = (i0, radius, depth) => {
          const f = (tau * (i0 + 0.5)) / 8,
            u = (m + 0.5 + radius * cos(f)) / n;
          return point(i, (j + 0.5 + radius * sin(f)) / 4, u * 2 - 1, depth);
        };
        const profile = [
          [0.5, 0.12],
          [0.44, 0.18],
          [0.37, 0.15],
          [0.33, 0.2],
          [0.28, 0.17],
          [0, 0.17],
        ];
        for (let q = 1; q < profile.length; q++)
          for (let t = 0; t < 8; t++) {
            const e = profile[q - 1],
              v = profile[q];
            quad(
              p(t, ...e),
              p(t + 1, ...e),
              p(t + 1, ...v),
              p(t, ...v),
              stone,
              q === 5 ? 0.84 : 0.93 + (q % 2 ? 1 : -1) * 0.28 * sin(((t + 1) * tau) / 8),
            );
          }
      }
    }
  const tile = [529, 9, 484, 484];
  if (ctx) {
    ctx.save();
    ctx.translate(771, 251);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#665936";
    ctx.fillStyle = "#ffe5a1";
    ctx.fillRect(-242, -242, 484, 484);
    for (const [r, color] of [
      [207, "#b8f0ff"],
      [86, "#fff3a7"],
      [55, "#d8fdff"],
    ]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      ctx.rotate(tau / 24);
      ctx.beginPath();
      ctx.moveTo(42, 0);
      ctx.lineTo(207, 0);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.rotate(tau / 4);
      ctx.strokeRect(-226, -226, 452, 452);
      ctx.beginPath();
      ctx.moveTo(-226, -226);
      ctx.lineTo(-146, -146);
      ctx.stroke();
    }
    ctx.restore();
  }
  slab(0, h + 4.36, 0, a * 0.46, a * 0.46, 0xd3f3ff, 1, tile);
}

// Walk through the center pair of the three timber doors. The bronze gridded
// screen has different interior/exterior glazing values to suggest transmission.
function entryScreen(b, span, gap, height) {
  const { box, panel, beam } = b;
  const pitch = span * 0.23;
  for (let j = -1; j <= 1; j++) {
    const x = j * pitch,
      w = j === 0 && gap ? gap : 2.28;
    for (const sign of signs) {
      box(x + sign * (w / 2 + 0.09), 0, 0, 0.18, 3.28, 0.44, bronze);
      if (j || !gap) {
        box(x + (sign * w) / 4, 0, 0, w / 2 - 0.015, 2.83, 0.21, wood);
        for (const dz of signs)
          panel(x + (sign * w) / 4, 0.64, dz * 0.115, w / 2 - 0.22, 1.93, dz < 0 ? 0x846b49 : 0xd5e8e6);
      }
      box(x + sign * (w / 2 + 0.18), 0, 0, (pitch - w) * 0.07, 3.22, 0.37, bronzeLight);
      const side = (pitch - w) / 2;
      box(x + sign * (w / 2 + side / 2), 0, 0, side, 3.04, 0.15, iron);
      panel(x + sign * (w / 2 + side / 2), 0.47, 0.092, side - 0.16, 2.4, 0xd9e2d8);
    }
    for (const d of signs) {
      if (j || !gap) {
        for (const face of signs) {
          box(x + d * 0.13, 1, face * 0.155, 0.053, 0.445, 0.08, brass);
          panel(x + (d * w) / 4, 0.1, face * 0.124, w / 2 - 0.24, 0.42, 0x543628);
          panel(x + (d * w) / 4, 0.15, face * 0.13, w / 2 - 0.31, 0.32, 0x764631);
        }
      }
      // Diagonal leaded-glass sidelights and bronze door surrounds.
      const cx = x + (d * (w + pitch)) / 4;
      panel(cx, 0.4, -0.132, (pitch - w) / 2 - 0.22, 2.39, 0x46585e, 1, undefined, 0.5);
      for (let i = 0; i < 3; i++)
        for (const side of signs)
          beam(cx - 0.397 * side, 0.4 + i * 0.79, cx + 0.397 * side, 1.19 + i * 0.79, -0.14, 0.039, bronze);
      box(x + d * (w / 2 + 0.073), 0, 0, 0.072, 3.17, 0.49, bronzeLight);
    }
    // The centre leaves swing out onto the landing. Keep their free edges
    // clear of the route, with glass, kick plates and pulls on both faces.
    if (!j && gap) {
      const width = gap / 2 - 0.02;
      for (const d of signs) {
        b.frame(d * gap / 2, -0.24, -d * 78 * tau / 360, 1, () => {
          const mid = -d * width / 2;
          box(mid, 0.025, 0, width, 2.78, 0.082, wood);
          b.blocker(mid, 0, width, 0.082);
          for (const face of signs) {
            panel(mid, 0.61, face * 0.044, width - 0.21, 2.04, bronze);
            panel(mid, 0.665, face * 0.046, width - 0.3, 1.92, 0xa2beb7, 1, undefined, 0.46);
            panel(mid, 0.045, face * 0.044, width - 0.06, 0.26, brass, 0.76);
            const pull = -d * (width - 0.09);
            box(pull, 0.94, face * 0.112, 0.036, 0.51, 0.038, brass);
            for (const y of [0.95, 1.41]) box(pull, y, face * 0.076, 0.035, 0.035, 0.072, brass);
          }
        });
      }
    }
    box(x, 2.83, 0, w, 0.45, 0.3, bronze);
    box(x, 3.2, 0, w + 0.68, 0.09, 0.54, bronzeLight);
    for (const d of signs) {
      panel(x, 3.04, d * 0.03, pitch, height - 3.04, d < 0 ? 0x526170 : 0xe2f9ff, 1, undefined, 0.69);
      if (d < 0)
        for (let k = 0; k < 5; k++)
          panel(x, 3.06 + k * 1.06, -0.055, pitch, 1.055, 0x657576, 1, undefined, 0.6);
    }
    for (let i = 0; i <= 4; i++) {
      const left = x - pitch / 2 + (pitch * i) / 4;
      box(left, 3, 0, 0.068, height - 3, 0.16, iron);
      if (i === 4) break;
      for (let k = 0; k < 11; k++) {
        const y = 3.05 + ((height - 3.05) * k) / 11,
          top = y + (height - 3.05) / 11;
        for (const d of signs) {
          beam(left, y, left + pitch / 4, top, 0.09 * d, 0.032, bronze);
          beam(left, top, left + pitch / 4, y, 0.09 * d, 0.032, bronze);
        }
      }
    }
  }
  for (let i = 0; i < 11; i++) box(0, 3.05 + ((height - 3.05) * i) / 11, 0, pitch * 3, 0.068, 0.155, iron);
  for (const d of signs) {
    const w = span / 2 - 1.5 * pitch;
    box(d * (1.5 * pitch + w / 2), 0, 0, w, height, 0.22, stone);
  }
}

function rotunda(b, w, l, openings) {
  const { frame, panel, box, slab, blocker, beam, text, grain } = b;
  const h = 15.6,
    r = min(w, l) * 0.35;
  pavement(b, w, l, true);
  // Gallery pendants appear behind the columns at the top of each bay.
  for (let i = 0; i < 3; i++)
    frame(0, 0, (-i * tau) / 4, 1, () => {
      for (const x of [-4.5, 0, 4.5]) {
        box(x, h - 0.62, -8.32, 0.043, 0.62, 0.043, iron);
        b.shaft(
          x,
          h - 0.91,
          -8.32,
          [
            [0, 0],
            [0.13, 0.34],
            [0.28, 0.35],
            [0.32, 0.08],
          ],
          brass,
          12,
        );
        slab(x, h - 0.935, -8.32, 0.32, 0.32, 0xffe19b, 1.7);
      }
    });
  for (const x of signs)
    for (const z of signs) {
      const a = x * (r - 0.27),
        d = z * (r - 0.27);
      box(a, 0, d, 2.2, 1.4, 2.2, stone);
      box(a, 1.4, d, 2.32, 0.12, 2.32, lip);
      blocker(a, d, 2.32, 2.32);
      const u = x * (r + 1.56),
        v = z * (r + 1.56);
      box(u, 0, v, 3.22, h + 1.6, 3.22, stone);
      blocker(u, v, 3.22, 3.22);
      for (let i = 1; i < 15; i++) box(u, i, v, 3.23, 0.018, 3.23, shade);
    }
  const words = [
    "DEVELOPMENT OF SCIENCE",
    "ESTABLISHED FOR ADVANCEMENT",
    "AGRICVLTVRE AND COMMERCE",
    "APPLICATION TO INDVSTRY · THE ARTS",
  ];
  ["north", "east", "south", "west"].forEach((wallName, i) => {
    const length = i % 2 ? l : w,
      depth = (i % 2 ? w : l) / 2;
    frame(0, 0, (-i * tau) / 4, 1, () =>
      frame(0, -depth, 0, 1, () => {
        const edge = depth - r,
          gap = openings[wallName] || 0;
        if (i === 3) entryScreen(b, length, gap, h);
        else {
          wall(b, length, 0, gap);
          for (let j = 0; j < 2; j++) {
            const y = j * 5.08 + 4.2;
            panel(0, y, 0, length, 5.08, stone, 0.73, grain, 0.75);
            box(0, y + 0.3, edge / 2, length, 0.54, edge + 0.1, bronze);
            slab(0, y + 0.017, edge / 2, 2 * r, edge, 0xbfa98a);
            slab(0, y + 0.01, 0.4, 2 * r, 0.42, 0xffe4a6, 1.4);
            box(0, y + 0.53, edge, 2 * r, 0.063, 0.14, bronzeLight);
            box(0, y + 0.17, edge / 2, length, 0.063, edge + 0.2, bronzeLight);
            box(0, y + 0.67, 0.04, length, 0.089, 0.1, 0xffe2a2);
            panel(0, y + 0.72, 0.05, length, 0.67, stone, 0.79, grain, 1.67);
            for (let m = -1; m <= 1; m++) {
              box(m * 4.62, y + 0.82, 0.12, 1.8, 3.48, 0.21, shade);
              panel(m * 4.62, y + 0.89, 0.23, 1.53, 3.17, 0x6c6255);
            }
            box(0, y + 1.69, edge - 0.05, 2 * r, 0.092, 0.16, bronzeLight);
            for (let m = 0; m <= 60; m++) {
              const x = -r + (2 * r * m) / 60;
              if (m % 5 === 0) box(x, y + 0.76, edge - 0.04, 0.064, 0.97, 0.094, bronze);
              for (const sign of signs)
                if (abs(x + sign * 0.56) < r)
                  beam(x, y + 0.76, x + sign * 0.56, y + 1.69, edge - 0.04, 0.037, bronze);
            }
          }
          panel(0, 14.36, 0, length, h - 14.36, stone, 0.67, grain);
          for (const d of signs) {
            box(d * 4.7, 0, 0.04, 1.94, 3.41, 0.15, bronze);
            panel(d * 4.7, 0.14, 0.13, 1.56, 2.9, 0x585653);
            panel(d * 4.7, 1, 0.15, 1.32, 1.85, 0x82887e, 1, undefined, 0.42);
            for (const sign of signs)
              for (let m = -1; m < 2; m++)
                beam(
                  d * 4.7 + 0.4 * m - 0.17 * sign,
                  2.95,
                  d * 4.7 + 0.4 * m + 0.17 * sign,
                  3.33,
                  0.15,
                  0.036,
                  bronzeLight,
                );
            box(d * 4.7, 1.04, 0.155, 0.035, 1.9, 0.06, bronze);
            box(d * 4.7, 1.08, 0.18, 1.34, 0.057, 0.038, brass);
          }
        }
        for (const d of signs) column(b, d * 2.32, edge, h, 0.74);
        slab(0, h, edge / 2, length, edge, shade);
        box(0, h, edge / 2, length, 1.62, edge, stone);
        panel(0, h + 0.32, edge + 0.032, r * 1.73, 0.74, stone, 0.98, text(words[i], i, 29));
        for (const y of [0.12, 1.12, 1.49]) box(0, h + y, edge, length, 0.114, 0.43, lip);
        for (let j = -20; j <= 20; j++) box((j * r) / 21, h + 1.24, edge + 0.134, 0.178, 0.23, 0.23, stone);
        box(0, h + 1.56, edge, length, 0.12, 1.11, stone);
      }),
    );
  });
  ceiling7(b, r, h + 1.66);
  slab(-w / 2 + 1.37, 0.008, 0, 2.74, 11.3, 0x57493e, 0.9);
}

function portico(b, w, l) {
  const { frame, box, panel, beam, slab, blocker, text, random, grain, shaft } = b;
  const h = 15.6,
    floor = -2.88;
  // Looking east from the sidewalk, local horizontal coordinates are along the facade.
  frame(-w / 2, 0, -tau / 4, 1, () => {
    box(0, -3.1, 2.81, l + 0.5, 3.1, 5.58, stone);
    for (let m = -5; m < 5; m++)
      for (let n = 0; n < 4; n++)
        slab((m + 0.5) * 2, 0.006, (n + 0.5) * 1.4, 1.986, 1.38, 0xb1a28d, 0.72 + 0.12 * n, grain);
    // Diffuse shadows under the portico lead toward the sunlit landing.
    for (let m = -3; m <= 3; m++)
      for (let n = 0; n < 3; n++) {
        const x = m * 2.54;
        slab(x, h - 0.02, n * 1.74 + 0.94, 2.48, 1.65, 0xaf9878);
        slab(x, h - 0.044, n * 1.74 + 0.94, 2.22, 1.42, 0x957e64);
      }
    for (let i = 0; i < 16; i++) {
      const y = -i * 0.18,
        z = 5.8 + i * 0.4;
      box(0, -3, z, l, 3 + y, 0.4, 0xc7c0b4, 0.91 + random() * 0.07);
      box(0, y - 0.047, z + 0.18, l, 0.043, 0.068, lip);
    }
    for (const x of [-9.78, 0, 9.78]) {
      for (let i = 0; i <= 4; i++) box(x, -i * 0.72 - 0.025, 5.6 + i * 1.6, 0.053, 0.99, 0.061, iron);
    }
    // The sloped iron stair rails run perpendicular to the screen.
    for (const x of [-9.78, 0, 9.78]) {
      frame(x, 5.6, -tau / 4, 1, () => {
        for (const d of signs)
          for (const a of [0, 0.26]) beam(0, 0.97 - a, 6.4, 0.97 - a - 2.88, d * 0.027, 0.052, iron);
      });
      blocker(x, 8.8, 0.14, 6.54);
    }
    for (const m of [-1.5, -0.5, 0.5, 1.5]) column(b, m * l * 0.23, 4.24, h, 0.89, true);
    for (const d of signs) {
      box(d * 10.86, -2.88, 6.1, 1.74, 3.08, 11.8, stone);
      box(d * 10.86, 0, 3, 1.74, h, 6, stone);
      for (let i = 0; i < 14; i++)
        panel(d * 10.86, (i * h) / 14, 6.006, 1.74, h / 14 - 0.02, stone, 0.87 + 0.14 * random(), grain);
      for (const k of signs) box(d * 10.86 + k * 0.75, 0, 6, 0.11, h, 0.18, lip);
      box(d * 10.86, 0, 5.9, 1.92, 0.49, 0.38, lip);
      box(d * 8.6, 0.2, 0.23, 2.02, h - 1.46, 0.25, iron);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 12; j++) {
          if (j !== 10)
            panel(
              d * 8.6 + (i - 1) * 0.64,
              0.37 + j * 1.15,
              0.37,
              0.586,
              1.09,
              0x73858a,
              0.86,
              undefined,
              0.58,
            );
        }
      box(d * 8.6, 11.86, 0.22, 2.1, 1.13, 0.57, stone);
    }
    box(0, h, 2.8, 23.8, 3.82, 6.3, stone);
    for (let i = -33; i <= 33; i++) box(i * 0.35, h + 1.67, 6, 0.202, 0.26, 0.32, shade);
    for (const y of [0.15, 0.54, 1.42, 1.97, 3.74]) box(0, h + y, 5.91, 24, 0.144, 0.78, lip);
    panel(0, h + 0.61, 5.96, 20.8, 0.72, stone, 1, text("WILLIAM BARTON ROGERS   FOVNDER", 4, 40));
    panel(0, h + 2.33, 5.96, 22, 1.04, stone, 1, text("MASSACHVSETTS INSTITVTE OF TECHNOLOGY", 5, 38));
    for (const d of signs) {
      box(d * 28.88, floor, -0.91, 34.4, 21.8, 4.15, stone);
      for (const y of [-0.32, 14.7, 15.25, 17.85]) box(d * 28.88, y, 1.36, 34.4, 0.29, 0.88, lip);
      for (let i = 0; i < 7; i++) {
        const x = d * (14.3 + 4.83 * i);
        panel(x, 0.16, 1.178, 2.75, 13.92, shade, 0.83, grain);
        for (let a = -1; a <= 1; a++)
          for (let j = 0; j < 13; j++)
            if (j !== 10)
              panel(
                x + a * 0.817,
                0.35 + j * 1.04,
                1.19,
                0.73,
                0.951,
                0x71909d,
                0.74 + random() * 0.23,
                undefined,
                0.64,
              );
        box(x, -0.086, 1.47, 3.13, 0.32, 0.7, lip);
      }
    }
    // Avenue and a short, deliberately schematic backdrop beyond the threshold.
    slab(0, floor - 0.042, 24, 136, 88, 0x787878);
    for (let i = -11; i <= 11; i++) {
      slab(4 * i, floor - 0.012, 9.96, 3.986, 16.5, 0xb3a99c, 0.95 + 0.08 * random());
      slab(4 * i, floor - 0.012, 37.8, 3.986, 8.4, 0xb3a99c, 0.95 + 0.08 * random());
      if (abs(i) < 3) slab(i * 1.23, floor - 0.024, 26, 0.69, 14.6, 0xe6e1cd);
    }
    // Leave a sightline between the two schematic street blocks.
    for (const side of signs) box(side * 33.5, floor, 48, 61, 17, 5, 0x877e74);
    for (let i = -10; i <= 10; i++)
      for (let j = 0; j < 4; j++)
        if (i) panel(i * 5.7, floor + j * 4 + 0.7, 45.47, 5.28, 2.02, 0x405155, 0.92, undefined, 0.64);
    for (const d of signs)
      for (let i = 0; i < 8; i++) {
        const x = d * (5 + i * 5.1),
          z = i % 2 ? 16 : 35;
        shaft(
          x,
          floor,
          z,
          [
            [0, 0.27],
            [3, 0.2],
            [7, 0.09],
          ],
          0x5a4937,
          9,
        );
        for (let a = 0; a < 10; a++) {
          const r = 1.65 + random() * 1.28,
            y = 1.61 + random() * 4.3;
          shaft(
            x + random() * 4 - 2,
            y,
            z + random() * 3 - 1.5,
            [
              [0, 0, 0.48],
              [r * 0.56, r, 0.76],
              [r * 1.17, r * 0.81],
              [r * 1.72, 0, 1.36],
            ],
            a % 2 ? 0x728553 : 0x819765,
            7,
          );
        }
      }
  });
}

function bench(b, x) {
  const { box, blocker } = b,
    oak = 0x77674b;
  box(x, 0, 0.125, 3.25, 0.93, 0.139, oak);
  box(x, 0.37, 0.37, 3.26, 0.093, 0.53, oak);
  for (const d of signs) {
    box(x + 1.59 * d, 0, 0.37, 0.126, 0.707, 0.61, oak);
    box(x + 1.59 * d, 0.707, 0.37, 0.14, 0.052, 0.62, 0xad936e);
    box(x + 0.81 * d, 0, 0.36, 0.081, 0.38, 0.41, oak);
  }
  blocker(x, 0.34, 3.38, 0.68);
}

function chandelier(b, x, h) {
  const { shaft, frame, box, beam } = b,
    y = h - 3.15;
  frame(x, 0, 0, 1, () => {
    box(0, y, 0, 0.047, h - y, 0.047, iron);
    shaft(
      0,
      y,
      0,
      [
        [0, 0.01],
        [0.06, 0.18],
        [0.19, 0.26],
        [0.36, 0.67],
        [0.47, 0.78],
        [0.53, 0.75],
        [0.57, 0.01],
      ],
      bronze,
      28,
    );
    for (let i = 0; i < 20; i++)
      frame(0, 0, (tau * i) / 20, 1, () => {
        box(0.76, y + 0.42, 0, 0.1, 0.28, 0.1, brass);
        shaft(
          0.76,
          y + 0.69,
          0,
          [
            [0, 0.023],
            [0.05, 0.104],
            [0.202, 0.1],
            [0.26, 0.001],
          ],
          0xffefbd,
          8,
        );
        if (i % 5 === 0) beam(0.68, y + 0.44, 0, y + 1.78, 0, 0.026, brass);
      });
  });
}

function memorial(b, w, l, openings, corridorZ) {
  const { frame, box, slab, panel, beam, grain, text, random, ctx } = b,
    h = 8.8;
  pavement(b, w, l, false);
  // Memorial panels suggest rows of inscriptions without fabricating names.
  const ledger = [547, 18, 455, 455];
  if (ctx) {
    for (let col = 0; col < 4; col++)
      for (let line = 0; line < 32; line++) {
        for (let j = 0; j < 6; j++) {
          ctx.fillStyle = "rgba(111,87,41," + (0.27 + random() * 0.42) + ")";
          ctx.fillRect(550 + col * 113 + j * 15, 24 + line * 14, 5 + random() * 10, 3);
        }
      }
  }
  const title = text("IN MEMORY OF THOSE WHO GAVE THEIR LIVES", 0, 34);
  // A diffuse view through the five tall windows. Keep the view painterly,
  // without suggesting another modeled route beyond the door glass.
  const park = [39, 610, 942, 396];
  if (ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(...park);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 610, 0, 1006);
    sky.addColorStop(0, "#c4e2f2");
    sky.addColorStop(0.68, "#fffce5");
    sky.addColorStop(0.96, "#b4c797");
    sky.addColorStop(1, "#89b55c");
    ctx.fillStyle = sky;
    ctx.fillRect(...park);
    for (let i = 0; i < 11; i++) {
      const x = 40 + random() * 930,
        y = 735 + random() * 172;
      ctx.fillStyle = "#756e5b";
      ctx.fillRect(x, y, 4, 965 - y);
      for (let k = 0; k < 47; k++) {
        ctx.fillStyle = k % 2 ? "rgba(113,157,85,.34)" : "rgba(50,114,56,.17)";
        ctx.beginPath();
        ctx.arc(x + (random() - 0.5) * 95, y + (random() - 0.6) * 135, 4 + random() * 28, 0, tau);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ["north", "east", "south", "west"].forEach((side, i) => {
    const span = i % 2 ? l : w,
      depth = (i % 2 ? w : l) / 2;
    const offset = i === 1 ? corridorZ : i === 3 ? -corridorZ : 0,
      gap = openings[side] || 0;
    frame(0, 0, (-i * tau) / 4, 1, () =>
      frame(0, -depth, 0, 1, () => {
        if (i === 2) {
          const pitch = w / 5;
          for (let j = -2; j <= 2; j++) {
            const x = j * pitch;
            panel(x, 0, 0, pitch, h, 0xffffff, 1.18, [park[0] + (j + 2) * 187, park[1], 187, park[3]], 0.76);
            for (let k = -2; k <= 2; k++) box(x + (k * pitch) / 6, 0, 0.06, 0.044, h, 0.078, iron);
            for (let k = 1; k < 5; k++) box(x, (h * k) / 5, 0.074, pitch, 0.077, 0.111, iron);
            for (const d of signs) box(x + d * (pitch / 2 - 0.3), 0, 0.055, 0.603, h, 0.49, stone);
            if (abs(j) < 2) {
              slab(x, 0.008, 1.28, 2.95, 2.52, 0x4a3630);
              box(x, 0, 0.16, 2.54, 3.24, 0.23, bronze);
              for (const d of signs) {
                box(x + d * 0.537, 0, 0.25, 1.04, 2.92, 0.18, wood);
                panel(x + d * 0.537, 0.6, 0.35, 0.78, 2.08, 0xeef9ff, 1, [
                  park[0] + (j + 2) * 187 + 92 + d * 24,
                  832,
                  37,
                  121,
                ]);
                box(x + d * 0.122, 1, 0.42, 0.04, 0.44, 0.12, brass);
                for (let a = 0; a < 3; a++)
                  box(x + d * (1.16 - a * 0.47), 3.29, 0.18, 0.127, 0.21 + 0.13 * a, 0.143, bronze);
              }
              box(x, 3.21, 0.18, 2.83, 0.11, 0.38, iron);
            } else box(x, 0, 0.14, pitch - 0.7, 0.62, 0.23, bronze);
          }
        } else {
          wall(b, span, offset, gap);
          panel(0, 4.2, 0, span, h - 4.2, stone, 1, grain);
          box(0, 4.73, 0.086, span, 0.255, 0.28, stone);
          for (const y of [4.57, 4.89, 5.06]) box(0, y, 0.13, span, 0.073, 0.26, lip);
          for (const x of i === 0 ? [-w * 0.28, w * 0.28] : [i === 1 ? 1.82 : -1.82]) {
            const size = i === 0 ? w * 0.34 : 4.17;
            panel(x, 1.73, 0.027, size, 1.68, stone, 1, ledger);
            panel(x, 3.52, 0.026, size, 0.242, 0xe2c388, 1, title);
            bench(b, x);
          }
          for (const x of i === 0 ? [-8, -4, 0, 4, 8] : [offset]) {
            panel(x, 5.21, 0.024, 3.34, 3.16, 0x6e5a48, 0.92, undefined, 0.51);
            for (const sign of signs)
              frame(x + sign * 1.49, 0.2, 0, 1, () => {
                box(0, 5.16, 0, 0.46, 0.19, 0.46, lip);
                b.shaft(
                  0,
                  5.35,
                  0,
                  [
                    [0, 0.218],
                    [2.8, 0.18],
                    [2.88, 0.25],
                  ],
                  stone,
                  12,
                );
                box(0, 8.22, 0, 0.52, 0.13, 0.48, lip);
              });
            for (let k = -2; k <= 2; k++)
              for (const sign of signs)
                beam(
                  x + 0.49 * k - 0.236,
                  5.62 + sign * 0.33,
                  x + 0.49 * k + 0.236,
                  5.62 - sign * 0.33,
                  0.27,
                  0.069,
                  bronze,
                );
            for (const y of [5.19, 5.98]) box(x, y, 0.26, 2.66, 0.11, 0.16, bronze);
          }
        }
        box(0, h - 0.24, 0.14, span, 0.23, 0.34, lip);
        for (let k = 0.18; k < span; k += 0.28) box(k - span / 2, h - 0.38, 0.22, 0.136, 0.18, 0.16, stone);
      }),
    );
  });
  slab(0, h + 0.02, 0, w, l, stone);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 3; j++) {
      const x = w * ((i + 0.5) / 8 - 0.5),
        z = l * ((j + 0.5) / 3 - 0.5);
      for (const [inset, hex] of [
        [0.15, shade],
        [0.28, lip],
        [0.39, stone],
        [0.49, 0xb9a88c],
      ])
        slab(x, h - inset * 0.087, z, w / 8 - inset, l / 3 - inset, hex);
    }
  for (const x of [-w * 0.31, 0, w * 0.31]) chandelier(b, x, h);
}

// The Student Street study combines several photographed bays in a single span.
// The skewed bridge, gallery and curved stair are scenery above the public floor.
function studentStreet(b, w, l, openings) {
  const { panel, beam, box, slab, quad, frame, blocker, shaft, random, ctx, grain } = b;
  const concrete = 0xa7a59e,
    amber = 0xffb820,
    blue = 0x17539d,
    tomato = 0xe34939;
  const steel = 0x788791,
    aqua = 0x54b5c1,
    white = 0xf4f4ef,
    maple = 0xc08853;
  const half = w / 2,
    depth = l / 2,
    h = 9.8;
  // Individually drawn notices and a chalkboard. The exhibits change over time.
  const board = [523, 8, 490, 484],
    chalk = [10, 526, 1004, 486];
  if (ctx) {
    ctx.fillStyle = "#b08762";
    ctx.fillRect(...board);
    const inks = ["#143c61", "#cc4834", "#ebc247", "#507f7a", "#394852", "#efdde9", "#f7f7de"];
    for (let j = 0; j < 36; j++) {
      ctx.save();
      ctx.translate(569 + (j % 6) * 80, 53 + Math.floor(j / 6) * 79);
      ctx.rotate((random() - 0.5) * 0.24);
      ctx.fillStyle = inks[(j * 3) % 7];
      ctx.fillRect(-35, -39, 70, 78);
      ctx.fillStyle = j % 7 === 0 || j % 7 === 1 || j % 7 === 3 ? "#fffffa" : "#233b47";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(["MIT", "LAB", "FILM", "OPEN", "ART"][j % 5], -28, -20);
      if (j % 2) ctx.fillRect(-25, -15, 42, 27);
      else {
        ctx.beginPath();
        ctx.arc(0, 1, 13, 0, tau);
        ctx.fill();
      }
      for (let k = 0; k < 3; k++) ctx.fillRect(-24, 19 + k * 5, 22 + random() * 26, 2);
      ctx.restore();
    }
    ctx.fillStyle = "#263031";
    ctx.fillRect(...chalk);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.strokeStyle = inks[i + 2];
      ctx.lineWidth = 3;
      for (let px = 0; px < 850; px++)
        ctx.lineTo(80 + px, 802 + 102 * sin((px * (i + 3)) / 250) * cos(px / 320) + random() * 2);
      ctx.stroke();
    }
    ctx.font = "italic 54px Georgia, serif";
    ctx.fillStyle = "#d5ddd4";
    ctx.fillText("f (x)  =  sin (x) cos (2x)", 98, 637);
  }
  // Matte concrete with expansion joints, softly lit from bands overhead.
  slab(0, -0.007, 0, w, l, 0x838080);
  const nx = 26,
    nz = 6;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = ((i + 0.5) * w) / nx - half,
        z = ((j + 0.5) * l) / nz - depth;
      const daylight = 0.83 + 0.16 * cos(x * 0.74 - z * 0.2) + 0.18 * cos(z * 0.64) + 0.03 * random();
      slab(x, 0, z, w / nx - 0.009, l / nz - 0.009, 0xb6b1ae, daylight, grain);
    }
  // Faceted roof spanning alternating white, turquoise and glass ceiling panels.
  slab(0, h, 0, w, l, 0xc6e6fe, 1.09);
  for (let j = -4; j <= 4; j++) box(0, h - 0.13, j * 1.31, w, 0.14, 0.081, steel);
  for (let j = 0; j < 24; j++) box((j * w) / 24 - half, h - 0.38, 0, 0.133, 0.31, l, steel);
  for (let i = 0; i < 4; i++) {
    const side = ["north", "east", "south", "west"][i],
      span = i % 2 ? l : w,
      d = i % 2 ? half : depth;
    const gap = openings[side] || 0;
    frame(0, 0, (-i * tau) / 4, 1, () =>
      frame(0, -d, 0, 1, () => {
        for (const dir of signs) {
          const center = ((span + gap) * dir) / 4,
            width = (span - gap) / 2;
          panel(center, 0, 0, width, 4.2, i % 2 ? blue : dir === 1 ? tomato : amber, 1, undefined, 0.54);
          box(center, 0, 0.024, width, 0.133, 0.069, maple);
        }
        panel(0, 4.2, 0, span, h - 4.2, i % 2 ? white : 0xc2cece, 0.88, grain, 0.7);
        if (i % 2) {
          box(0, 4.2, 0.2, span, 0.39, 0.51, steel);
          for (let j = -3; j <= 3; j++) panel(j * 1.43, 5, 0.036, 1.35, 2.29, 0x8ba1aa, 1, undefined, 0.4);
          return;
        }
        for (let j = 0; j < 7; j++) {
          const x = span * ((j + 0.5) / 7 - 0.5),
            a = x - span / 14,
            u = x + span / 14;
          const f = 2.2 + sin(j * 2.03 + i),
            g = 2.2 + sin((j + 1) * 2.03 + i);
          const y = 7.42 + cos(j * 1.03 + i),
            Y = 7.42 + cos((j + 1) * 1.03 + i);
          const tint = [aqua, white, 0x475967, white, 0xb2b6b4, aqua, white][(j + i) % 7];
          quad([a, y, 0, 0.68], [u, Y, 0, 0.68], [u, Y, g], [a, y, f], tint);
          quad([a, y, f], [u, Y, g], [u, h, g, 0.56], [a, h, f, 0.56], tint);
          box(x, min(y, Y) - 0.39, 1.09, 0.09, abs(y - Y) + 0.45, 0.107, steel);
          box(x, min(y, Y) - 0.44, 1.09, 0.16, 0.067, 0.17, white, 1.22);
        }
      }),
    );
  }
  // Unpainted concrete piers support a skewed brick-clad volume.
  for (const d of signs) {
    const z = d * 3.32,
      x = -11.8 + d;
    const at = (u, y, v) => [x + u + y * 0.201, y, z + v, 0.6 + 0.3 * abs(y - 2)];
    for (const t of signs) {
      quad(
        at(-0.71, 0, t * 0.54),
        at(0.71, 0, t * 0.54),
        at(0.71, 4.64, t * 0.54),
        at(-0.71, 4.64, t * 0.54),
        concrete,
        0.94,
        grain,
      );
      quad(
        at(0.71 * t, 0, -0.54),
        at(0.71 * t, 0, 0.54),
        at(0.71 * t, 4.64, 0.54),
        at(0.71 * t, 4.64, -0.54),
        concrete,
        0.76,
        grain,
      );
    }
    blocker(x + 0.24, z, 1.96, 1.11);
    box(x + 0.18, 0, z + 1.08 * d, 2.3, 0.39, 0.73, maple);
    box(x + 0.18, 0.39, z + 1.08 * d, 2.35, 0.074, 0.84, 0xd8ab73);
    blocker(x + 0.18, z + 1.08 * d, 2.35, 0.84);
  }
  function face(dir, z, y) {
    return [-10.91 + dir * 1.73 + z * 0.29 + (y - 4.4) * 0.29, y, z, 1 - (y - 4.4) * 0.068];
  }
  for (const dir of signs) {
    quad(
      face(dir, -depth, 4.4),
      face(dir, depth, 4.4),
      face(dir, depth, h),
      face(dir, -depth, h),
      0xae7458,
      0.91,
      grain,
    );
    for (let i = 0; i < 26; i++) {
      const y = 4.41 + i * 0.204;
      quad(
        face(dir * 1.005, -depth, y),
        face(dir * 1.005, depth, y),
        face(dir * 1.005, depth, y + 0.015),
        face(dir * 1.005, -depth, y + 0.015),
        0x885944,
      );
    }
  }
  quad(face(-1, -depth, 4.4), face(1, -depth, 4.4), face(1, depth, 4.4), face(-1, depth, 4.4), 0x525a62);
  // A side arc of stairs curls around the white drum, clear of both routes.
  const stairCenter = 1.5;
  const p = (i, r, y) => [stairCenter - r * cos(i * 0.096), y, -2.27 - r * sin(i * 0.096)];
  for (let i = 0; i < 24; i++) {
    const y = (i + 1) * 0.184;
    quad(p(i, 1, y), p(i, 3.06, y), p(i + 1, 3.06, y), p(i + 1, 1, y), concrete);
    quad(p(i, 1, y - 0.19), p(i, 3.06, y - 0.19), p(i, 3.06, y), p(i, 1, y), 0x827970);
    quad(p(i, 1, y - 0.57), p(i, 3.06, y - 0.57), p(i + 1, 3.06, y - 0.39), p(i + 1, 1, y - 0.39), 0x716c65);
    for (const r of [1, 3.06]) {
      quad(p(i, r, y - 0.57), p(i + 1, r, y - 0.39), p(i + 1, r, y), p(i, r, y), concrete, 0.75);
      quad(p(i, r, y + 0.79), p(i + 1, r, y + 0.974), p(i + 1, r, y + 1.04), p(i, r, y + 0.856), steel);
      const [x, , z] = p(i, r, y);
      box(x, y, z, 0.034, 0.84, 0.034, steel);
      if (r > 2) {
        const [u, , v] = p(i + 0.5, r, y);
        box(u, y, v, 0.025, 0.94, 0.025, steel);
      }
    }
  }
  shaft(
    stairCenter,
    0,
    -2.27,
    [
      [0, 0.81],
      [0.3, 0.81],
      [0.31, 0.77],
      [h, 0.77],
    ],
    white,
    22,
  );
  blocker(stairCenter, -2.27, 1.64, 1.64);
  blocker(0.98, -3.88, 5.08, 3.22);
  box(5.66, 4.15, -4.03, 7.68, 0.267, 2.95, white);
  for (let i = 0; i <= 46; i++) box(1.82 + i * 0.166, 4.42, -2.61, 0.036, 0.93, 0.043, steel);
  for (const y of [4.59, 5.32]) box(5.66, y, -2.61, 7.68, 0.063, 0.05, steel);

  const mirrored = ([u, v, w, h]) => [u + w, v, -w, h];
  // The seating, noticeboards, chalk surfaces and wood benches are interpretive.
  for (const d of signs) {
    const z = d * (depth - 0.043);
    panel(-19.13, 0.1, z, 7.24, 4.41, blue, 1, undefined, 0.57);
    panel(-19.27, 0.24, z - d * 0.037, 3.89, 3.33, white, 0.93, d === 1 ? mirrored(chalk) : board);
    panel(7.25, 0, z, 8.41, 4.32, blue);
    panel(7.27, 0.35, z - d * 0.02, 4.65, 3.11, white, 0.98, d === 1 ? mirrored(board) : chalk);
    for (let k = 0; k < 6; k++)
      panel(7.2 + (k - 2.5) * 1.24, 4.33, z, 1.18, 2.67, 0x52707d, 1, undefined, 0.5);
    for (const x of [-17.64, -6.1, 15, 20]) {
      const k = d * 3.64;
      shaft(
        x,
        0,
        k,
        [
          [0, 0.28],
          [0.064, 0.27],
          [0.08, 0.07],
          [0.77, 0.07],
        ],
        steel,
        12,
      );
      shaft(
        x,
        0,
        k,
        [
          [0.769, 0.07],
          [0.78, 0.59],
          [0.848, 0.59],
          [0.851, 0],
        ],
        x === -6.1 ? maple : tomato,
        18,
      );
      blocker(x, k, 2.19, 1.95);
      for (const a of [-1, 1, 0])
        frame(x, k, (-a * tau) / 4 + (d === 1 ? 0 : tau / 2), 1, () => {
          box(0, 0.417, 0.776, 0.427, 0.047, 0.426, white);
          box(0, 0.449, 0.969, 0.42, 0.423, 0.051, 0xdeebed);
          for (const t of signs)
            for (const u of signs) box(t * 0.178, 0, 0.751 + u * 0.173, 0.026, 0.421, 0.033, steel);
        });
    }
  }
  // Color-blocked teaching frontage and glazed cafe counter.
  for (const [x, dir] of [
    [-7.91, -1],
    [-14, 1],
    [3.62, 1],
    [12.35, -1],
  ]) {
    frame(x, dir * depth, dir === 1 ? tau / 2 : 0, 1, () => {
      box(0, 0, 0.085, 2.05, 2.56, 0.17, steel);
      for (const d of signs) {
        panel(d * 0.478, 0.02, 0.19, 0.93, 2.44, maple, 1, grain, 0.76);
        panel(d * 0.478, 0.78, 0.2, 0.38, 1.39, iron);
        panel(d * 0.478, 0.83, 0.21, 0.33, 1.3, 0x7998a5, 1, undefined, 0.44);
        box(d * 0.118, 0.85, 0.247, 0.04, 0.49, 0.06, 0xd2dbde);
      }
      box(1.26, 1.26, 0.135, 0.34, 0.17, 0.07, steel);
      panel(1.26, 1.35, 0.18, 0.24, 0.019, white);
    });
  }
  frame(17.07, -depth, 0, 1, () => {
    box(0, 0.77, 0.122, 8.08, 2.22, 0.17, 0x663224);
    for (let j = -3; j <= 3; j++) {
      const x = j * 1.1;
      panel(x, 0.85, 0.22, 1.06, 2.06, 0xeca778, 0.79, undefined, 0.45);
      for (let k = 0; k < 5; k++) panel(x, 1.38 + 0.1 * k, 0.24, 0.56 + 0.4 * random(), 0.039, 0x784731);
      panel(x, 2.46, 0.25, 0.78, 0.074, 0xffefdc);
    }
    box(0, 0.84, 0.25, 8.3, 0.11, 0.46, white);
    box(0, 3, 0.35, 8.4, 0.38, 0.71, tomato);
    for (let j = -3; j <= 3; j++) slab(j * 1.1, 2.99, 0.43, 0.35, 0.22, 0xffefce, 1.18);
  });
  for (let i = 0; i < 3; i++) {
    const x = 5.26 + i * 2.17;
    box(x, 0, 4.4, 0.72, 0.42, 1.95, maple);
    box(x, 0.42, 4.4, 0.83, 0.07, 2.02, 0xd9aa76);
    blocker(x, 4.4, 0.83, 2.02);
  }
}

export function makeLobby(THREE, building, options = {}) {
  if (String(building) === "32") {
    const { width = 46, length = 11, openings = { east: 3.6, west: 3.6, north: 0, south: 3.6 } } = options;
    const b = builder(THREE, "Stata • Charles Vest Student Street");
    studentStreet(b, width, length, openings);
    return b.finish();
  }
  const seven = String(building) === "7";
  const {
    width = seven ? 20 : 24,
    length = seven ? 20 : 9,
    corridorZ = seven ? 0 : -2.1,
    openings = { north: 3.6, east: 3.6, south: seven ? 3.6 : 0, west: seven ? 3.4 : 3.6 },
  } = options;
  const b = builder(THREE, seven ? "Rogers • Lobby 7" : "Memorial • Lobby 10");
  if (seven) {
    rotunda(b, width, length, openings);
    if (openings.west) portico(b, width, length);
  } else memorial(b, width, length, openings, corridorZ);
  return b.finish();
}
