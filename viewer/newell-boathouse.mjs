// Newell Boathouse, on the Boston bank above the Anderson Memorial Bridge.
// Cambridge's building data stops at the river, so the walls and roofs follow
// 2021 USGS lidar. Red slate, green roofs, windows, porch and finials follow
// photographs taken on December 27, 2026. See walk/NEWELL-BOATHOUSE.md.
//
// Local feet: s runs along the river front's normal toward the water, t runs
// upstream, and h is a NAVD88 height.
import * as T from "three";

const TURN = (25.5 * Math.PI) / 180,
  U = [Math.cos(TURN), Math.sin(TURN)],
  ORIGIN = [-3738.4, -3131.6];
export const place = (s, t) => [ORIGIN[0] + U[0] * s - U[1] * t, ORIGIN[1] + U[1] * s + U[0] * t];
export const station = (x, y) => {
  const a = x - ORIGIN[0],
    b = y - ORIGIN[1];
  return [a * U[0] + b * U[1], b * U[0] - a * U[1]];
};
export const name = "Newell Boathouse";
export const near = (x, y, r) => {
  const [s, t] = station(x, y);
  return Math.hypot(s - 55, t - 70) < r;
};
// Open ground around the building, kept clear of the generic bank planting.
export const clearing = (x, y, r = 0) => {
  const [s, t] = station(x, y);
  return s > -95 - r && s < 240 + r && t > -30 - r && t < 172 + r;
};

// Lidar sizes. Towers are squares given by center.
export const FLOOR = 9.6;
export const towers = [
  { s: 16.5, t: 98.5, west: true, north: true },
  { s: 18.5, t: 34, west: true, south: true },
  { s: 93.5, t: 100, east: true, north: true },
  { s: 93.5, t: 36, east: true, south: true },
];
export const HALF = 10.5,
  EAVE = 35.8,
  PEAK = 47.2,
  RIDGE = 45.4;
export const wings = [
  { t0: 111, t1: 146, s0: 28, s1: 105, high: 28.6, low: 19.6 }, // upstream
  { t0: 21.5, t1: -2.5, s0: 31, s1: 107, high: 28.4, low: 19.8 }, // downstream
];
export const FLOAT = -3.26;

const slate = 0x925f51, // red wall slates
  slateDark = 0x734840,
  roof = 0x6d7d75,
  roofLight = 0x7f8f86,
  copper = 0x5fa587,
  trim = 0x633630,
  paint = 0x824a40,
  soffit = 0x33211e,
  glassDark = 0x414b52,
  glassLight = 0x9aa7ab,
  concrete = 0xb9b5a8,
  iron = 0x26292a,
  gold = 0xd0a53a;

// Eight feet of staggered slates, tinted by vertex color.
function slates() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d");
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = 11,
    h = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const n = 10,
      w = 512 / n,
      shift = r % 2 ? w / 2 : 0;
    for (let i = 0; i <= n; i++) {
      const v = 214 + Math.floor(rand() * 41);
      for (const x of i === n ? [n * w - shift] : [i * w - shift]) {
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fillRect(x, r * h, w, h);
        c.fillStyle = "rgba(0,0,0,.3)";
        c.fillRect(x, r * h, 2, h);
      }
    }
    c.fillStyle = "rgba(0,0,0,.42)";
    c.fillRect(0, (r + 1) * h - 5, 512, 5);
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

// Triangles with vertex colors, and slate coordinates measured in feet.
function batch(material, label) {
  const p = [],
    c = [],
    uv = [],
    tint = new T.Color();
  function tri(points, color, coords) {
    tint.setHex(color);
    points.forEach(([s, t, h], i) => {
      const [x, y] = place(s, t);
      p.push(x, h, -y);
      c.push(tint.r, tint.g, tint.b);
      uv.push(...(coords?.[i] ?? [0, 0]));
    });
  }
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function poly(points, color) {
    // Project on the first edge and its perpendicular in the same plane.
    const [a, b] = points,
      n = gap(a, b) || 1,
      e = [0, 1, 2].map((i) => (b[i] - a[i]) / n);
    const q = points.map((v) => {
      const d = [0, 1, 2].map((i) => v[i] - a[i]),
        along = d[0] * e[0] + d[1] * e[1] + d[2] * e[2];
      return [along / 8, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along * along)) / 8];
    });
    for (let i = 2; i < points.length; i++) tri([a, points[i - 1], points[i]], color, [q[0], q[i - 1], q[i]]);
  }
  function finish(group) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    mesh.name = label;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return { poly, finish };
}

// Six-pointed star, points up and down, as pairs around its middle.
export const star = (x, h, r) =>
  Array.from({ length: 12 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 6,
      m = i % 2 ? r / Math.sqrt(3) : r;
    return [x + m * Math.cos(a), h + m * Math.sin(a)];
  });

function lettering(lines, w, h, back, tone) {
  if (typeof document === "undefined") return new T.MeshLambertMaterial({ color: back });
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round((512 * h) / w);
  const c = canvas.getContext("2d"),
    css = (n) => "#" + n.toString(16).padStart(6, "0");
  c.fillStyle = css(back);
  c.fillRect(0, 0, 512, canvas.height);
  c.fillStyle = css(tone);
  c.textAlign = "center";
  c.textBaseline = "middle";
  const pitch = canvas.height / lines.length;
  lines.forEach((text, i) => {
    c.font = `600 ${Math.floor(pitch * 0.72)}px Palatino, Georgia, serif`;
    c.fillText(text, 256, pitch * (i + 0.54), 480);
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshLambertMaterial({ map });
}

// Match the haze of the trees on either side, and keep the building in view
// from the Cambridge bank.
function hazy(material) {
  material.customProgramCacheKey = () => "newell-haze-" + !!material.map;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <fog_fragment>",
      `
      #ifdef USE_FOG
        float haze = .54*smoothstep(130.,1800.,vFogDepth) + .37*smoothstep(1010.,3500.,vFogDepth);
        gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,haze);
      #endif`,
    );
  };
  return material;
}

function draw(group, ground) {
  const side = T.DoubleSide;
  const shell = batch(hazy(new T.MeshLambertMaterial({ vertexColors: true, side, map: slates() })), "Newell slates"),
    solid = batch(hazy(new T.MeshLambertMaterial({ vertexColors: true, side })), "Newell trim"),
    panes = batch(hazy(new T.MeshStandardMaterial({ vertexColors: true, side, roughness: 0.24, metalness: 0.1 })), "Newell windows");
  const earth = (s, t) => ground(...place(s, t));
  const block = (s0, s1, t0, t1, h0, h1, color, to = solid) => {
    to.poly([[s0, t0, h1], [s1, t0, h1], [s1, t1, h1], [s0, t1, h1]], color);
    to.poly([[s0, t0, h0], [s1, t0, h0], [s1, t1, h0], [s0, t1, h0]], color);
    for (const [a, b, c, d] of [[s0, t0, s1, t0], [s1, t0, s1, t1], [s1, t1, s0, t1], [s0, t1, s0, t0]]) to.poly([[a, b, h0], [c, d, h0], [c, d, h1], [a, b, h1]], color);
  };
  const rod = (a, b, r, color, n = 6) => {
    const d = [0, 1, 2].map((i) => b[i] - a[i]),
      l = Math.hypot(...d),
      w = d.map((v) => v / l),
      e = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    const u = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]],
      m = Math.hypot(...u),
      v = u.map((k) => k / m),
      q = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]];
    const at = (o, i) => o.map((k, j) => k + r * (v[j] * Math.cos((i * 2 * Math.PI) / n) + q[j] * Math.sin((i * 2 * Math.PI) / n)));
    for (let i = 0; i < n; i++) solid.poly([at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)], color);
  };
  const turned = (s, t, rings, color, n = 10) => {
    for (let j = 1; j < rings.length; j++) {
      const at = ([r, h], i) => [s + r * Math.cos((i * 2 * Math.PI) / n), t + r * Math.sin((i * 2 * Math.PI) / n), h];
      for (let i = 0; i < n; i++) solid.poly([at(rings[j - 1], i), at(rings[j - 1], i + 1), at(rings[j], i + 1), at(rings[j], i)], color);
    }
  };

  // One wall seen from outside: x runs left to right from A to B.
  function wall(A, B) {
    const w = Math.hypot(B[0] - A[0], B[1] - A[1]),
      e = [(B[0] - A[0]) / w, (B[1] - A[1]) / w],
      n = [e[1], -e[0]];
    const at = (x, h, out = 0) => [A[0] + e[0] * x + n[0] * out, A[1] + e[1] * x + n[1] * out, h];
    const form = (points, out, color, to = solid) => to.poly(points.map(([x, h]) => at(x, h, out)), color);
    const slab = (x, h, wide, tall, out, color, back = 0) => {
      const l = x - wide / 2,
        r = x + wide / 2,
        k = h + tall;
      form([[l, h], [r, h], [r, k], [l, k]], out, color);
      for (const [a, b, c, d] of [[l, h, l, k], [r, h, r, k], [l, h, r, h], [l, k, r, k]]) solid.poly([at(a, b, back), at(c, d, back), at(c, d, out), at(a, b, out)], color);
    };
    // Small panes in dark red sash. `arch` adds a round head.
    const sash = (x, h, wide, tall, cols, rows, arch = false, bright = false) => {
      const r = wide / 2,
        head = (k, grow = 0) => Array.from({ length: 13 }, (_, i) => [x + (r + grow) * Math.cos((Math.PI * i) / 12), h + tall + (r + grow) * k * Math.sin((Math.PI * i) / 12)]);
      slab(x, h - 0.5, wide + 1.3, 0.5, 0.55, trim);
      if (arch) {
        form([[x - r - 0.5, h], [x + r + 0.5, h], ...head(0.86, 0.5)], 0.14, trim);
        form([[x - r, h], [x + r, h], ...head(0.86)], 0.2, bright ? glassLight : glassDark, panes);
        for (let i = 1; i < 6; i++) {
          const a = (Math.PI * i) / 6,
            p = [x + r * Math.cos(a), h + tall + r * 0.86 * Math.sin(a)],
            q = [x + r * 0.3 * Math.cos(a), h + tall + r * 0.26 * Math.sin(a)];
          rod(at(...q, 0.26), at(...p, 0.26), 0.06, trim, 4);
        }
        slab(x, h + tall - 0.1, wide, 0.2, 0.32, trim);
      } else {
        form([[x - r - 0.45, h], [x + r + 0.45, h], [x + r + 0.45, h + tall + 0.5], [x - r - 0.45, h + tall + 0.5]], 0.14, trim);
        form([[x - r, h], [x + r, h], [x + r, h + tall], [x - r, h + tall]], 0.2, bright ? glassLight : glassDark, panes);
      }
      for (let i = 1; i < cols; i++) slab(x - r + (wide * i) / cols, h, 0.11, tall, 0.27, trim, 0.2);
      for (let i = 1; i < rows; i++) slab(x, h + (tall * i) / rows - 0.05, wide, i * 2 === rows ? 0.26 : 0.11, 0.28, trim, 0.2);
    };
    // Paneled boat or entrance doors.
    const doors = (x, h, wide, tall) => {
      slab(x, h, wide + 1, tall + 0.6, 0.16, trim);
      for (const k of [-1, 1]) {
        slab(x + (k * wide) / 4, h, wide / 2 - 0.16, tall, 0.3, paint);
        for (let i = 0; i < 4; i++) slab(x + (k * wide) / 4, h + 0.5 + (i * (tall - 0.4)) / 4, wide / 2 - 1.1, (tall - 0.4) / 4 - 0.45, 0.38, slateDark);
      }
    };
    return { w, at, form, slab, sash, doors, shell: (points, color = slate) => form(points, 0, color, shell) };
  }
  // Pale green slate star, cut on a slant into three pieces.
  const ornament = (q, x, h, r, out) => {
    const tips = star(x, h, r);
    for (let i = 1; i < 12; i += 2) q.form([tips[i], tips[(i + 1) % 12], tips[(i + 2) % 12]], out, i % 4 === 1 ? 0xa3b5a6 : 0x98ab9d);
    q.form(tips.filter((_, i) => i % 2), out, 0x9db0a2);
    for (const [a, b] of [[tips[1], tips[7]], [tips[3], tips[5]], [tips[11], tips[9]]]) rod(q.at(...a, out), q.at(...b, out), 0.035, 0x3d4740, 4);
  };
  const plain = (A, B, lo, hi, color) => {
    const q = wall(A, B);
    q.shell([[0, lo], [q.w, lo], [q.w, hi], [0, hi]], color);
    return q;
  };
  // Red skirting boards above short brick piers.
  const skirt = (q) => {
    for (let i = 0; i < 4; i++) q.slab(q.w / 2, 6.4 + i * 0.75, q.w + 0.2, 0.62, 0.22, i % 2 ? 0x74342d : trim);
    q.form([[0, -3], [q.w, -3], [q.w, FLOOR + 0.1], [0, FLOOR + 0.1]], 0.02, 0x5a3a33);
    for (const x of [1.4, q.w - 1.4]) q.slab(x, 0, 2.6, 8.9, 0.34, 0x8f6552);
  };
  // Dark rafter tails under the eaves.
  const tails = (A, B, h, reach) => {
    const q = wall(A, B),
      n = Math.max(2, Math.round(q.w / 2.2));
    for (let i = 0; i <= n; i++) {
      const x = (q.w * i) / n;
      solid.poly([q.at(x, h, 0), q.at(x, h - 0.75, 0), q.at(x, h - 0.4, reach), q.at(x, h, reach)], soffit);
    }
  };

  // Corner towers with flared pyramid roofs.
  for (const { s, t, west, east, north, south } of towers) {
    const c = [[s - HALF, t - HALF], [s + HALF, t - HALF], [s + HALF, t + HALF], [s - HALF, t + HALF]];
    const faces = [[0, 1, south], [1, 2, east], [2, 3, north], [3, 0, west]];
    for (const [i, j, outer] of faces) {
      const q = plain(c[i], c[j], FLOOR, EAVE, slate);
      skirt(q);
      tails(c[i], c[j], EAVE - 0.1, 2.7);
      q.slab(q.w / 2, 23.4, q.w + 0.1, 0.4, 0.16, slateDark);
      if (!outer) continue;
      if (i === 3) {
        // A tall arched stair window beside a smaller one, over a wide sash.
        const flip = north ? 1 : -1;
        q.sash(q.w / 2 + flip * 4.9, 25.8, 4.6, 4.6, 5, 4, true, true);
        q.sash(q.w / 2 - flip * 4.4, 21.4, 5, 9, 5, 8, true);
        q.sash(q.w / 2 + flip * 3.4, 12.6, 6, 6.2, 6, 4, false, true);
      } else if (west) {
        for (const k of [-1, 0, 1]) {
          q.sash(q.w / 2 + k * 6, 25.4, 3.3, 5, 4, 4, true, k > 0);
          q.sash(q.w / 2 + k * 6, 13, 3.3, 5.8, 4, 4, false, k < 0);
        }
      } else {
        // The two river towers have a glazed band under the roof.
        q.slab(q.w / 2, 26, q.w - 2.4, 0.6, 0.7, trim);
        for (let k = 0; k < 5; k++) q.sash(q.w / 2 + (k - 2) * 3.6, 27, 2.9, 6.2, 3, 4, false, k % 2 > 0);
        for (const k of [-1, 1]) q.sash(q.w / 2 + k * 4.6, 13, 3.6, 6, 4, 4);
      }
    }
    const ring = (r, h) => [[s - r, t - r, h], [s + r, t - r, h], [s + r, t + r, h], [s - r, t + r, h]];
    const rings = [ring(HALF + 2.9, EAVE), ring(HALF - 0.6, 38.4), ring(5, 43), ring(0.9, PEAK - 0.4)];
    solid.poly(ring(HALF + 2.9, EAVE - 0.05), soffit);
    for (let k = 1; k < rings.length; k++)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        shell.poly([rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k][i]], k === 2 ? roofLight : roof);
        rod(rings[k - 1][i], rings[k][i], 0.32, copper);
      }
    for (let i = 0; i < 4; i++) rod(rings[0][i], rings[0][(i + 1) % 4], 0.22, copper);
    // Copper finial: a bell, gold ball, and wrought iron scrolls.
    turned(s, t, [[1.3, PEAK - 0.6], [1, PEAK + 0.5], [0.5, PEAK + 1.6], [0.62, PEAK + 1.9], [0.3, PEAK + 2.2]], copper);
    turned(s, t, [[0.1, PEAK + 2.1], [0.45, PEAK + 2.3], [0.55, PEAK + 2.6], [0.45, PEAK + 2.9], [0.1, PEAK + 3.1]], gold);
    rod([s, t, PEAK + 3], [s, t, PEAK + 7.6], 0.09, iron);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4,
        m = Math.cos(a),
        n = Math.sin(a);
      const curl = [[0, 3.4], [0.6, 3.8], [0.72, 4.5], [0.4, 5], [0.12, 5.1], [0.45, 5.5], [0.4, 6], [0, 6.5]];
      for (let k = 1; k < curl.length; k++) rod([s + m * curl[k - 1][0], t + n * curl[k - 1][0], PEAK + curl[k - 1][1]], [s + m * curl[k][0], t + n * curl[k][0], PEAK + curl[k][1]], 0.07, iron, 4);
    }
  }

  // The hall between the towers.
  const top = [[30, 48], [90, 48], [90, 90], [30, 90]],
    sides = [[[28, 22], [84, 22]], [[104, 45], [104, 91]], [[84, 111.5], [26, 111.5]], [[8, 89.5], [8, 43]]];
  sides.forEach(([a, b], i) => {
    plain(a, b, -3, 27, slate);
    plain(a, b, 27, 36.3, roof);
    // Short returns meet the towers.
    for (const p of [a, b]) plain(p, i % 2 ? [p[0] + (i === 1 ? -4 : 4), p[1]] : [p[0], p[1] + (i ? -4 : 4)], 27, 36.3, roof);
    shell.poly([[...a, 36.3], [...b, 36.3], [...top[(i + 1) % 4], RIDGE], [...top[i], RIDGE]], roof);
  });
  shell.poly(top.map((p) => [...p, RIDGE]), roofLight);
  for (let i = 0; i < 4; i++) rod([...top[i], RIDGE], [...top[(i + 1) % 4], RIDGE], 0.3, copper);
  for (const [s, t, h] of [[38, 84, 6], [52, 52, 4.4]]) block(s - 1.6, s + 1.6, t - 2.4, t + 2.4, RIDGE - 1, RIDGE + h, 0x8a5444);
  // Curved galvanized vents.
  for (const s of [58, 70]) turned(s, 78, [[1.3, RIDGE - 0.4], [1.3, RIDGE + 2.6], [2.1, RIDGE + 3.4], [2.1, RIDGE + 4.6], [0.2, RIDGE + 5.4]], 0x6e7472, 12);

  // Steep slate gables light the hall on both long sides.
  for (const [t, dir, centers] of [[111.5, 1, [39.5, 54.5, 69.5]], [22, -1, [44, 59.5, 74.5]]])
    for (const s of centers) {
      const w = 5.2,
        q = wall([s + dir * w, t + dir * 0.7], [s - dir * w, t + dir * 0.7]);
      q.shell([[0, 28], [2 * w, 28], [2 * w, 34.6], [w, 42], [0, 34.6]], roof);
      q.sash(w, 29.4, 4.6, 6, 4, 4);
      const back = t - dir * 14;
      for (const k of [-1, 1]) {
        shell.poly([[s, t + dir * 2, 42.4], [s, back, 42.4], [s + k * (w + 1.1), back, 33.9], [s + k * (w + 1.1), t + dir * 2, 33.9]], roofLight);
        shell.poly([[s + k * w, t + dir * 0.7, 28], [s + k * w, back, 28], [s + k * w, back, 34.6], [s + k * w, t + dir * 0.7, 34.6]], roof);
        rod([s + k * (w + 1.1), t + dir * 2, 33.9], [s, t + dir * 2, 42.4], 0.24, trim);
      }
      rod([s, t + dir * 2, 42.5], [s, back, 42.5], 0.24, copper);
    }
  // Small pavilion dormers stand over the porch and the river side.
  for (const [s, dir] of [[10.5, -1], [101.5, 1]])
    for (const t of [54, 66, 78]) {
      const h = 38.6,
        w = 3.9;
      const c = [[s - w, t - w], [s + w, t - w], [s + w, t + w], [s - w, t + w]];
      for (let i = 0; i < 4; i++) {
        const q = plain(c[i], c[(i + 1) % 4], 34, h, roof);
        if (i === (dir > 0 ? 1 : 3)) for (const k of [-1, 1]) q.sash(w + k * 1.7, 35, 2.9, 3, 3, 2, false, k > 0);
      }
      const eave = c.map(([a, b]) => [a + Math.sign(a - s) * 1.4, b + Math.sign(b - t) * 1.4, h]);
      solid.poly(eave.map(([a, b, z]) => [a, b, z - 0.05]), soffit);
      for (let i = 0; i < 4; i++) {
        shell.poly([eave[i], eave[(i + 1) % 4], [s, t, h + 4]], roofLight);
        rod(eave[i], [s, t, h + 4], 0.2, copper);
      }
      turned(s, t, [[0.4, h + 3.8], [0.3, h + 4.6], [0.05, h + 5]], copper, 6);
    }

  // Low wings under long sloping roofs.
  for (const { t0, t1, s0, s1, high, low } of wings) {
    const dir = Math.sign(t1 - t0),
      wallTop = (t) => low - 0.6 + ((high - low) * (t1 - t)) / (t1 - t0);
    const lo = t1 + dir * 2.4,
      drop = low - ((high - low) * 2.4) / Math.abs(t1 - t0);
    const front = dir > 0 ? plain([s1, t1], [s0, t1], FLOOR, low - 0.4, slate) : plain([s0, t1], [s1, t1], FLOOR, low - 0.4, slate);
    skirt(front);
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) front.sash(front.w * ((i + 0.5) / 6) + k * 2.1, 12.6, 3.5, 4.4, 4, 3, false, (i + k) % 3 === 0);
    if (dir > 0) tails([s1, t1], [s0, t1], drop + 0.3, 2.4);
    else tails([s0, t1], [s1, t1], drop + 0.3, 2.4);
    for (const [s, k] of [[s0, -1], [s1, 1]]) {
      const [a, b] = k * dir > 0 ? [t0, t1] : [t1, t0],
        q = wall([s, a], [s, b]);
      skirt(q);
      // An eyebrow gable breaks the roof edge above two low windows.
      const x = q.w * (a === t0 ? 0.56 : 0.44),
        base = wallTop(a + (b - a) * (x / q.w)) - 5,
        arch = (r, h) => Array.from({ length: 15 }, (_, i) => [x + r * Math.cos((Math.PI * i) / 14), base + h * Math.sin((Math.PI * i) / 14)]);
      // Red wall below the eaves. Green slate wraps around the arch above.
      q.shell([[0, FLOOR], [q.w, FLOOR], [q.w, base], [0, base]]);
      q.shell([[0, base], [q.w, base], [q.w, wallTop(b)], [0, wallTop(a)]], roofLight);
      q.form(arch(5.4, 5), 0.12, slate, shell);
      q.slab(x, base - 0.5, 11.6, 0.35, 0.5, trim);
      for (const e of [-1, 1]) q.sash(x + e * 2.5, base - 3.6, 4, 2.8, 4, 2);
      const edge = arch(6, 5.7);
      for (let i = 1; i < edge.length; i++) {
        solid.poly([q.at(...edge[i - 1], -9), q.at(...edge[i], -9), q.at(...edge[i], 1.3), q.at(...edge[i - 1], 1.3)], roof);
        rod(q.at(...edge[i - 1], 1.2), q.at(...edge[i], 1.2), 0.26, soffit, 4);
      }
      ornament(q, x, base + 2.35, 1.35, 0.2);
    }
    const a = s0 - 1.6,
      b = s1 + 1.6;
    shell.poly([[a, lo, drop], [b, lo, drop], [b, t0, high], [a, t0, high]], roof);
    solid.poly([[a, lo, drop - 0.25], [b, lo, drop - 0.25], [b, t0, high - 0.3], [a, t0, high - 0.3]], soffit);
    rod([a, lo, drop], [b, lo, drop], 0.24, trim);
    for (const s of [a, b]) rod([s, lo, drop], [s, t0, high], 0.26, trim);
  }

  // The land-side porch: paired columns, a central gable, and two doors.
  const p0 = 31,
    p1 = 93.5,
    mid = 66,
    eave = -5.4,
    low = 19.6;
  const face = wall([7.8, p1], [7.8, p0]);
  face.shell([[0, FLOOR], [face.w, FLOOR], [face.w, 28.4], [0, 28.4]]);
  for (const x of [17, 38]) face.doors(x, FLOOR + 0.6, 9, 8.6);
  for (const x of [9, 27.5, 48]) face.sash(x, 12.4, 3.2, 5.6, 4, 4);
  shell.poly([[eave, p0, low], [eave, p1, low], [8, p1, 29.4], [8, p0, 29.4]], roof);
  solid.poly([[eave, p0, low - 0.25], [eave, p1, low - 0.25], [8, p1, 29.1], [8, p0, 29.1]], 0x5b2b26);
  rod([eave, p0, low], [eave, p1, low], 0.25, trim);
  for (let t = p0 + 1; t < p1; t += 2) solid.poly([[eave, t, low - 0.1], [eave, t, low - 0.55], [-1, t, low + 2.1], [-1, t, low + 2.9]], paint);
  block(-4, -2.6, p0 + 0.6, p1 - 0.6, 17.9, 18.9, paint);
  for (const t of [34, 47, mid - 6.6, mid + 6.6, 85, 91])
    for (const k of t === mid - 6.6 || t === mid + 6.6 || t === 47 || t === 85 ? [-1.1, 1.1] : [0]) {
      turned(-3.3, t + k, [[0.95, FLOOR + 0.4], [0.95, FLOOR + 0.9], [0.72, FLOOR + 1], [0.62, 16.9], [0.92, 17.3], [0.92, 17.9]], paint, 12);
    }
  const brow = wall([-6, mid + 8.4], [-6, mid - 8.4]);
  brow.shell([[1.2, 19.2], [15.6, 19.2], [8.4, 26.6]]);
  brow.slab(8.4, 17.9, 14.6, 1.3, 0.5, paint);
  for (const x of [1.9, 14.9]) for (const o of [-0.7, 0.7]) brow.slab(x + o, 18.9, 1, 0.9, 0.7, trim);
  ornament(brow, 8.4, 22.3, 1.4, 0.1);
  // Turned pendant under the peak, and carved rosettes on the beam ends.
  const [ps, pt] = brow.at(8.4, 0, 1);
  turned(ps, pt, [[0.3, 26.8], [0.3, 25.6], [0.55, 25.4], [0.6, 25], [0.4, 24.6], [0.16, 24.3], [0.05, 24]], trim, 10);
  for (const x of [1.9, 14.9]) {
    rod(brow.at(x, 18.5, 0.45), brow.at(x, 18.5, 0.6), 0.52, trim, 12);
    rod(brow.at(x, 18.5, 0.45), brow.at(x, 18.5, 0.7), 0.17, slate, 8);
  }
  for (const k of [-1, 1]) {
    shell.poly([[-7.6, mid, 28], [5.6, mid, 28], [-5.4, mid + k * 9.2, 19], [-7.6, mid + k * 9.2, 19]], roofLight);
    solid.poly([[-7.5, mid, 27.7], [-1, mid, 27.7], [-5.3, mid + k * 9.1, 18.75], [-7.5, mid + k * 9.1, 18.75]], soffit);
    rod([-7.6, mid, 28], [-7.6, mid + k * 9.2, 19], 0.34, trim);
  }
  rod([-7.6, mid, 28.1], [5.6, mid, 28.1], 0.24, copper);
  // Red wooden steps on a concrete base.
  for (let i = 0; i < 3; i++) block(-4.8 - i * 1.3, 8, p0 + 1, p1 - 1, FLOOR + 0.2 - (i + 1) * 0.62, FLOOR + 0.4 - i * 0.62, i % 2 ? 0x95504a : 0x84403a);
  block(-9.2, 8, p0, p1, 2, FLOOR - 1.6, concrete);
  for (let i = 0; i < 4; i++) block(-10.4 - i * 1.2, -9, p0, p1, 2, FLOOR - 2.2 - i * 0.6, concrete);
  for (const t of [44, 60, 72, 88]) {
    rod([-4.4, t, FLOOR + 0.3], [-4.4, t, FLOOR + 3.3], 0.09, iron);
    rod([-4.4, t, FLOOR + 3.3], [-13.4, t, FLOOR - 1.4], 0.09, iron);
    rod([-13.4, t, FLOOR - 1.4], [-13.4, t, 5.6], 0.09, iron);
  }
  const sign = (q, x, h, w, tall, out, lines, back, tone) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, tall), lettering(lines, w, tall, back, tone)),
      [s, t, z] = q.at(x, h, out),
      [X, Y] = place(s, t);
    mesh.position.set(X, z, -Y);
    // The two signs face away from the river.
    mesh.rotation.y = TURN - Math.PI / 2;
    mesh.name = "Newell sign";
    group.add(mesh);
  };
  sign(brow, 8.4, 18.55, 2.6, 0.95, 0.54, ["801"], paint, 0x1f1b19);
  sign(face, 27.5, 21, 5.2, 2.6, 0.4, ["NEWELL", "BOATHOUSE"], 0x2c4038, 0xe9e4d2);

  // The river side was not photographed. Boat doors open under a narrow roof.
  const water = wall([104.2, 47], [104.2, 89.5]);
  water.shell([[0, FLOOR], [water.w, FLOOR], [water.w, 26], [0, 26]]);
  for (let i = 0; i < 3; i++) water.doors(7.4 + i * 13.9, FLOOR, 10.6, 9.6);
  shell.poly([[111.5, 47, 23.6], [111.5, 89.5, 23.6], [104, 89.5, 28.4], [104, 47, 28.4]], roof);
  solid.poly([[111.4, 47, 23.4], [111.4, 89.5, 23.4], [104, 89.5, 28.1], [104, 47, 28.1]], soffit);
  rod([111.5, 47, 23.6], [111.5, 89.5, 23.6], 0.24, trim);

  // Plank apron and slip down to a long float.
  const plank = 0x9a978c,
    seam = 0x7d7a70,
    shoreEnd = 134,
    floatAt = 186;
  block(104, shoreEnd, 40, 96, 3, FLOOR - 0.15, 0x8c8578);
  for (const [a, b] of [[44, 62], [74, 92]]) {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const s = (k) => shoreEnd + ((floatAt - shoreEnd) * k) / n,
        h = (k) => FLOOR - 0.15 + ((FLOAT + 0.1 - FLOOR + 0.15) * k) / n;
      solid.poly([[s(i), a, h(i)], [s(i), b, h(i)], [s(i + 1), b, h(i + 1)], [s(i + 1), a, h(i + 1)]], i % 4 ? plank : seam);
      if (i % 5 === 2) for (const t of [a + 0.6, b - 0.6]) block(s(i) - 0.5, s(i) + 0.5, t - 0.5, t + 0.5, -10, h(i) - 0.2, 0x6a5743);
    }
  }
  block(floatAt - 2, floatAt + 16, 0, 136, -5, FLOAT, plank);
  for (let t = 4; t < 136; t += 8) solid.poly([[floatAt - 2, t, FLOAT + 0.03], [floatAt + 16, t, FLOAT + 0.03], [floatAt + 16, t + 0.4, FLOAT + 0.03], [floatAt - 2, t + 0.4, FLOAT + 0.03]], seam);

  // A concrete walk and lawn-edge bicycle loops upstream of the porch.
  const pad = (s0, s1, t0, t1, color, lift) => {
    for (let s = s0; s < s1; s += 8)
      for (let t = t0; t < t1; t += 8) {
        const a = Math.min(s1, s + 8),
          b = Math.min(t1, t + 8),
          v = (m, n) => [m, n, earth(m, n) + lift];
        solid.poly([v(s, t), v(a, t), v(a, b), v(s, b)], color);
      }
  };
  pad(-38, -12, 24, 150, 0xa9a698, 0.6);
  pad(-12, 27, 111, 150, 0xa9a698, 0.6);
  pad(-90, -42, 0, 160, 0x4c4d4c, 0.55);
  for (let t = 6; t < 158; t += 9) pad(-90, -72, t, t + 0.4, 0xd9d8d0, 0.62);
  for (let i = 0; i < 6; i++) {
    const s = 21,
      t = 114 + i * 4.6,
      h = earth(s, t) + 0.6;
    for (let k = 0; k < 12; k++) {
      const v = (m) => [s + 1.8 * Math.cos((m * Math.PI) / 6), t, h + 1.75 + 1.75 * Math.sin((m * Math.PI) / 6)];
      rod(v(k), v(k + 1), 0.09, 0xa9aeb0, 5);
    }
  }
  for (const b of [shell, solid, panes]) b.finish(group);
}

export function newellBoathouse(scene, terrain) {
  const group = new T.Group();
  group.name = name;
  draw(group, (x, y) => (terrain?.enabled === false ? 0 : terrain.elevationAt(x, y)));
  scene.add(group);
  return group;
}
