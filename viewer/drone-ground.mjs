// Ground for the view from the air. Walk draws pavement and lawns about 900 ft out, which is as far
// as anyone on the street can see. From above, the same mapped streets, paths, parking, water and
// trees continue here as flat drawings laid over the hills: a sharper one that follows the drone,
// and one of the whole city beneath it.
import * as T from "three";
import { runSlices } from "./slices.mjs";
import { METRO } from "./region.mjs";
import { graphics } from "./summer-preview.mjs";
import { aerialFinish } from "./aerial-surface.mjs";
import { joinAerial, lowerBanks } from "./shoreline.mjs";
export { aerialFinish };

const MOVE = 420;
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

function sheet(terrain, across, down, size, under, cell, summer, buildings, water) {
  const canvas = document.createElement("canvas"), k = size / Math.max(across, down);
  canvas.width = Math.round(across * k);
  canvas.height = Math.round(down * k);
  const ctx = canvas.getContext("2d"), map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const geometry = new T.PlaneGeometry(across, down, Math.round(across / cell), Math.round(down / cell)).rotateX(-Math.PI / 2);
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ map }));
  if (graphics === "full") {
    mesh.material.onBeforeCompile = shader => aerialFinish(shader);
    mesh.material.customProgramCacheKey = () => "summer-drone-lawn";
  }
  mesh.frustumCulled = mesh.visible = false;
  function* draw(layers, trees, x, y, backdrop) {
    const X = x * 10, Y = y * 10, w = across * 5, h = down * 5;
    let count = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#6c8450";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Fill gaps outside the mapped streets with the same regional texture
    // visible farther out, instead of painting an abrupt rectangular lawn.
    if (backdrop) {
      const scale = backdrop.width / (2 * METRO);
      ctx.drawImage(backdrop, (METRO + x - across/2)*scale, (METRO - y - down/2)*scale,
        across*scale, down*scale, 0, 0, canvas.width, canvas.height);
    }
    ctx.setTransform(k / 10, 0, 0, -k / 10, canvas.width / 2 - (k * X) / 10, canvas.height / 2 + (k * Y) / 10);
    for (const [shapes, color] of layers) {
      for (const [b, poly] of shapes) {
        if (b[0] > X + w || b[2] < X - w || b[1] > Y + h || b[3] < Y - h) continue;
        if (++count % 100 === 0) yield;
        ctx.fillStyle = color;
        ctx.beginPath(); // One at a time, so shapes that overlap do not cut holes in each other
        for (const ring of poly) {
          ctx.moveTo(ring[0], ring[1]);
          for (let i = 2; i < ring.length; i += 2) ctx.lineTo(ring[i], ring[i + 1]);
          ctx.closePath();
        }
        ctx.fill("evenodd");
      }
    }
    // Continue the existing street contact shade at the edges of mapped
    // footprints, directly in the two aerial canvases. No added sampler.
    if (graphics === "full") {
      ctx.lineJoin = "round";
      ctx.lineWidth = 145; // 14.5 survey feet in tenths
      ctx.strokeStyle = "rgba(19,27,31,.34)";
      for (const b of buildings) {
        const [l,s,r,n] = b.box;
        if (b[2] !== "BLDG" || l>x+across/2 || r<x-across/2 || s>y+down/2 || n<y-down/2) continue;
        if (++count%100===0) yield;
        ctx.beginPath();
        for (const poly of b[3]) for (const ring of poly) {
          ctx.moveTo(ring[0],ring[1]);
          for (let i=2; i<ring.length; i+=2) ctx.lineTo(ring[i],ring[i+1]);
          ctx.closePath();
        }
        ctx.stroke();
      }
    }
    ctx.fillStyle = summer ? "rgba(24,40,28,.41)" : "#55753c";
    for (const [a, b, r] of trees) {
      if (Math.abs(a - X) > w || Math.abs(b - Y) > h) continue;
      if (++count % 400 === 0) yield;
      ctx.beginPath();
      if (summer) {
        // Contact shade under the three-dimensional crown. Avoid a
        // second, opaque green circle on the pavement below it.
        const spread = Math.min(24, Math.max(5, r || 11))*8;
        ctx.ellipse(a,b,spread,spread*.8,(a+b)*.001,0,2*Math.PI);
      } else ctx.arc(a, b, Math.min(24, r || 11) * 9, 0, 2 * Math.PI);
      ctx.fill();
    }
    const p = geometry.attributes.position, level = terrain.waterAt ?? terrain.elevationAt, heights = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      if (i % 2000 === 1999) yield;
      heights[i] = level.call(terrain, x + p.getX(i), y - p.getZ(i)) - under;
    }
    lowerBanks(heights, geometry, x, y, water, terrain, under);
    // Publish the picture, its heights and its place together.
    for (let i = 0; i < p.count; i++) p.setY(i, heights[i]);
    p.needsUpdate = true;
    geometry.computeVertexNormals();
    map.needsUpdate = true;
    mesh.position.set(x, 0, -y);
    mesh.visible = true;
  }
  return { mesh, draw };
}

export function farGround(streets, water, terrain, compact = false, summer = false, buildings = []) {
  // Measure every shape once, then skip whatever is outside the picture.
  const layers = [...LAYERS.map(([key, color]) => [streets[key] ?? [], color]), [water, "#5b8599"]]
    .map(([shapes, color]) => [shapes.map((poly) => [bounds(poly[0]), poly]), color]);
  const trees = streets.trees ?? [], group = new T.Group();
  const [west, south, east, north] = [-15500, -11500, 14500, 11500];
  let elevation = terrain.enabled;
  const under = 5.6;
  const near = sheet(terrain, 4800, 4800, 2048, under, 60, summer, buildings, water);
  const all = sheet(terrain, east - west, north - south, compact ? 2048 : 4096, 9, 150, summer, buildings, water);
  const join = joinAerial(near.mesh, all.mesh, terrain, water, under);
  group.name = "Ground from the air";
  group.add(near.mesh, all.mesh);
  let at = null, busy = false, whole = false, backdrop = null;
  return {
    group,
    backdrop(image) {
      if (backdrop === image) return;
      backdrop = image;
      at = null;
      whole = false;
    },
    async update(x, y) {
      if (busy) return;
      // A parked drone can switch between measured and level terrain.
      // Retire the old heights even if the camera hasn't moved.
      if (elevation !== terrain.enabled) {
        elevation = terrain.enabled;
        at = null;
        whole = false;
      }
      if (at && whole && Math.hypot(x - at[0], y - at[1]) <= MOVE) return;
      busy = true;
      const image = backdrop;
      const close = !at || Math.hypot(x - at[0], y - at[1]) > MOVE;
      try {
        if (close) {
          await runSlices(near.draw(layers, trees, x, y, image), () => true);
          at = [x, y];
        } else {
          await runSlices(all.draw(layers, trees, (west + east) / 2, (south + north) / 2, image), () => true);
          whole = true;
        }
        if (whole) join();
      } finally {
        if (image !== backdrop) { at = null; whole = false; }
        busy = false;
      }
    },
  };
}
