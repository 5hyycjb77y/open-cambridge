// Ground for the view from the air. Walk draws pavement and lawns about 900 ft out, which is as far
// as anyone on the street can see. From above, the same mapped streets, paths, parking, water and
// trees continue here as one flat drawing laid over the hills, just under the detailed block.
import * as T from "three";

const SPAN = 4800, CELLS = 80, SIZE = 2048, MOVE = 420, UNDER = 5.6;
const LAYERS = [["parking", "#7d7f80"], ["drives", "#85868a"], ["roads", "#717477"], ["footpaths", "#a9a69c"], ["walks", "#a9a69c"], ["islands", "#a9a69c"]];

export function bounds(ring) {
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < ring.length; i += 2) {
    w = Math.min(w, ring[i]);
    e = Math.max(e, ring[i]);
    s = Math.min(s, ring[i + 1]);
    n = Math.max(n, ring[i + 1]);
  }
  return [w, s, e, n];
}

export function farGround(streets, water, terrain) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d"), map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const geometry = new T.PlaneGeometry(SPAN, SPAN, CELLS, CELLS).rotateX(-Math.PI / 2);
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ map }));
  mesh.name = "Ground from the air";
  mesh.frustumCulled = false;
  // Measure every shape once, then skip whatever is outside the picture.
  const layers = [...LAYERS.map(([key, color]) => [streets[key] ?? [], color]), [water, "#5b8599"]]
    .map(([shapes, color]) => [shapes.map((poly) => [bounds(poly[0]), poly]), color]);
  let at = null;
  function draw(x, y) {
    const k = SIZE / SPAN / 10, half = SPAN * 5, X = x * 10, Y = y * 10;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#74904f";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.setTransform(k, 0, 0, -k, SIZE / 2 - k * X, SIZE / 2 + k * Y);
    for (const [shapes, color] of layers) {
      ctx.fillStyle = color;
      for (const [b, poly] of shapes) {
        if (b[0] > X + half || b[2] < X - half || b[1] > Y + half || b[3] < Y - half) continue;
        ctx.beginPath(); // One at a time, so shapes that overlap do not cut holes in each other
        for (const ring of poly) {
          ctx.moveTo(ring[0], ring[1]);
          for (let i = 2; i < ring.length; i += 2) ctx.lineTo(ring[i], ring[i + 1]);
          ctx.closePath();
        }
        ctx.fill("evenodd");
      }
    }
    ctx.fillStyle = "#55753c";
    ctx.beginPath();
    for (const [a, b, r] of streets.trees ?? []) {
      if (Math.abs(a - X) > half || Math.abs(b - Y) > half) continue;
      const wide = (r || 11) * 9;
      ctx.moveTo(a + wide, b);
      ctx.arc(a, b, wide, 0, 2 * Math.PI);
    }
    ctx.fill();
    map.needsUpdate = true;
    const p = geometry.attributes.position, level = terrain.waterAt ?? terrain.elevationAt;
    for (let i = 0; i < p.count; i++) p.setY(i, level.call(terrain, x + p.getX(i), y - p.getZ(i)) - UNDER);
    p.needsUpdate = true;
    geometry.computeVertexNormals();
    mesh.position.set(x, 0, -y);
    at = [x, y];
  }
  return {
    mesh,
    update(x, y) {
      if (!at || Math.hypot(x - at[0], y - at[1]) > MOVE) draw(x, y);
    },
  };
}
