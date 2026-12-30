// Small shapes for outdoor places drawn from site photographs: coloured solids
// in one mesh, brick or stone paving laid over the terrain, and lettered panels.
// Points are [east, north, height] in local feet, as in magazine-beach.mjs.
import * as T from "three";

export function batch() {
  const p = [],
    c = [],
    ix = [],
    tone = new T.Color();
  function quad(points, color) {
    const n = p.length / 3;
    tone.set(color);
    for (const [x, y, h] of points) {
      p.push(x, h, -y);
      c.push(tone.r, tone.g, tone.b);
    }
    for (let i = 2; i < points.length; i++) ix.push(n, n + i - 1, n + i);
  }
  // A solid with a ring of points at the foot and a matching ring at the top.
  function loft(foot, top, color, cap = color) {
    foot.forEach((q, i) => {
      const k = (i + 1) % foot.length;
      quad([q, foot[k], top[k], top[i]], color);
    });
    quad(top, cap);
  }
  // A level or gently sloping patch with any outline.
  function flat(points, color) {
    const n = p.length / 3;
    quad(points, color);
    ix.length -= (points.length - 2) * 3;
    for (const t of T.ShapeUtils.triangulateShape(points.map(([x, y]) => new T.Vector2(x, y)), [])) ix.push(...t.map((i) => n + i));
  }
  // A block turned so that its width runs along `dir`.
  function block([x, y, h], [u, v], w, d, t, color, cap = color) {
    const ring = (z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * u * w - b * v * d) / 2, y + (a * v * w + b * u * d) / 2, z]);
    loft(ring(h), ring(h + t), color, cap);
  }
  // A round or tapering bar between any two points.
  function tube(a, b, r, color, R = r, sides = 7) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(...d) || 1,
      n = d.map((q) => q / l),
      s = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1],
      cross = (q, w) => [q[1] * w[2] - q[2] * w[1], q[2] * w[0] - q[0] * w[2], q[0] * w[1] - q[1] * w[0]],
      e = cross(n, s),
      k = Math.hypot(...e),
      f = e.map((q) => q / k),
      g = cross(n, f);
    const ring = (o, m) => Array.from({ length: sides }, (_, i) => {
      const t = (i * 2 * Math.PI) / sides;
      return o.map((q, j) => q + m * (f[j] * Math.cos(t) + g[j] * Math.sin(t)));
    });
    loft(ring(a, r), ring(b, R), color);
  }
  function mesh(name, shadow = true) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    m.name = name;
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  }
  return { quad, flat, loft, block, tube, mesh };
}

// Straight granite posts carrying rails, set along a surveyed fence line.
export function postAndRail(b, line, ground, { gap = 8, post, rail, heights, size = 0.75, tall = 3, bar = 0.17 }) {
  for (let i = 2; i < line.length; i += 2) {
    const [x, y, X, Y] = [line[i - 2] / 10, line[i - 1] / 10, line[i] / 10, line[i + 1] / 10],
      l = Math.hypot(X - x, Y - y);
    if (l < 0.5) continue;
    const n = Math.max(1, Math.round(l / gap)),
      dir = [(X - x) / l, (Y - y) / l],
      at = (k) => [x + ((X - x) * k) / n, y + ((Y - y) * k) / n];
    for (let k = i > 2 ? 1 : 0; k <= n; k++) b.block([...at(k), ground(...at(k)) - 0.4], dir, size, size, tall + 0.4, post);
    for (let k = 0; k < n; k++)
      for (const h of heights) b.tube([...at(k), ground(...at(k)) + h], [...at(k + 1), ground(...at(k + 1)) + h], bar, rail, bar, 6);
  }
}

export function canvasOf(w, h, paint) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d"), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// A flat panel facing `out`, centred on [x, y, h], painted by the caller.
export function panel(name, [x, y, h], [u, v], w, t, [pw, ph], paint, options = {}) {
  const map = canvasOf(pw, ph, paint);
  const m = new T.Mesh(new T.PlaneGeometry(w, t), new T.MeshLambertMaterial({ ...(map ? { map } : { color: 0x888888 }), ...options }));
  m.position.set(x, h, -y);
  m.rotation.y = Math.atan2(u, -v);
  m.name = name;
  m.receiveShadow = true;
  return m;
}

// Paving that follows the ground. `rows` are strips of points of equal length.
export function paving(name, rows, ground, lift, scale, paint, plain) {
  const p = [],
    uv = [],
    ix = [],
    n = rows[0].length;
  rows.forEach((row, j) =>
    row.forEach(([x, y], i) => {
      p.push(x, ground(x, y) + lift, -y);
      uv.push(x / scale, y / scale);
      if (!j || !i) return;
      const k = j * n + i;
      ix.push(k - n - 1, k - 1, k, k - n - 1, k, k - n);
    }),
  );
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const map = paint && canvasOf(512, 512, paint);
  if (map) map.wrapS = map.wrapT = T.RepeatWrapping;
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ ...(map ? { map } : { color: plain }), side: T.DoubleSide }));
  m.name = name;
  m.receiveShadow = true;
  return m;
}

// Red brick laid in a herringbone, eight inches by four.
export function herringbone(c, w) {
  const u = w / 16,
    tones = ["#93584a", "#9b6352", "#885043", "#a06c5a", "#7d5046", "#665049", "#965c4c"];
  c.fillStyle = "#73594e";
  c.fillRect(0, 0, w, w);
  let n = 3;
  const brick = (x, y, a, b) => {
    n = (n * 17 + 5) % 101;
    c.fillStyle = tones[n % tones.length];
    for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) c.fillRect(x + dx + 1.5, y + dy + 1.5, a - 3, b - 3);
  };
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 4; i++) {
      const x = (((i * 4 + j) % 16) + 16) % 16;
      brick(x * u, j * u, 2 * u, u);
      brick(((x + 2) % 16) * u, j * u, u, 2 * u);
    }
}
