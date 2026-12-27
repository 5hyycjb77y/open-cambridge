import * as T from "three";
import { cell } from "./tunnel-art.mjs";
import { tunnelGrade } from "./grade.mjs";

// Coordinates for each frame run from start to end along a wall or centerline.
// The third ordinate measures depth into the passage. Wall rings face inward.
const white = 0xffffff,
  plain = cell(15);
const tiles = Array.from({ length: 64 }, (_, i) => cell(i, 0.0011));
export function construction(plan, material) {
  const grade = tunnelGrade(plan.ramp);
  const cells = new Map(),
    palette = new Map(),
    group = new T.Group();
  let x, z, c, s, current;
  function frame([ax, az], [bx, bz]) {
    x = ax;
    z = az;
    const len = Math.hypot(bx - x, bz - z) || 0.0001;
    c = (bx - x) / len;
    s = (bz - z) / len;
    const key = Math.floor((x + bx) / 70) * 100 + Math.floor((z + bz) / 70);
    current = cells.get(key);
    if (!current) {
      current = { positions: [], colors: [], uv: [], index: [] };
      cells.set(key, current);
    }
    return len;
  }
  const world = (u, d = 0) => [x + c * u - s * d, z + s * u + c * d];
  const point = ([u, y, v]) => {
    const px = x + c * u - s * v,
      pz = z + s * u + c * v;
    return [px, y + grade(px, pz), pz];
  };
  function tone(hex, light) {
    let col = palette.get(hex);
    if (!col) {
      col = new T.Color(hex);
      palette.set(hex, col);
    }
    return [col.r * light, col.g * light, col.b * light];
  }
  // Correctly drape long pipe, wall and railing faces across the two changes
  // in pitch. Short crosswise faces are already planar at the model scale.
  function face(a, b, d, e, color = white, tile = 15, light = 1, end = light) {
    const [u, v, w, t] = Array.isArray(tile) ? tile : tiles[tile] || plain;
    if (x > 448 && x < 514 && z < -20 && z > -70 && Math.abs(a[0] - b[0]) > 1.75) {
      const halfway = (p, q) => [(p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5, (p[2] + q[2]) * 0.5];
      const mid = halfway(a, b),
        up = halfway(e, d);
      face(a, mid, up, e, color, [u, v, (u + w) * 0.5, t], light, end);
      face(mid, b, d, up, color, [(u + w) * 0.5, v, w, t], light, end);
      return;
    }
    const { positions, colors, index, uv } = current;
    const n = positions.length / 3;
    for (const p of [a, b, d, e]) positions.push(...point(p));
    const base = tone(color, light),
      top = end === light ? base : tone(color, end);
    colors.push(...base, ...base, ...top, ...top);
    uv.push(u, v, w, v, w, t, u, t);
    index.push(n, n + 1, n + 2, n + 2, n + 3, n);
  }
  function panel(a, b, y, h, v, color, tile = 15, lo = 1, hi = lo) {
    face([a, y, v], [b, y, v], [b, h, v], [a, h, v], color, tile, lo, hi);
  }
  function box(a, b, y, h, v, r, col, tile = 15, brightness = 1) {
    if (r < v) [r, v] = [v, r];
    panel(a, b, y, h, r, col, tile, 0.78 * brightness, brightness);
    if (v < -0.1 || r - v > 0.13) panel(b, a, y, h, v, col, tile, 0.76 * brightness, brightness);
    for (const q of [a, b])
      face([q, y, v], [q, y, r], [q, h, r], [q, h, v], col, 15, 0.46 * brightness, 0.69 * brightness);
    if (h < 2.6) face([a, h, v], [b, h, v], [b, h, r], [a, h, r], col, 15, brightness * 1.16);
    if (y > 0.06) face([a, y, v], [b, y, v], [b, y, r], [a, y, r], col, 15, 0.47 * brightness);
  }
  function tube(a, b, y, d, r, col, n = 8, highlight = 1) {
    const p = (u, i) => [u, y + Math.cos((i * 2 * Math.PI) / n) * r, d + Math.sin((i * 2 * Math.PI) / n) * r];
    const metal = (j) =>
      highlight *
      (0.3 +
        0.32 * (1 - Math.cos(((j + 0.5) * 2 * Math.PI) / n)) +
        0.24 * Math.sin(((j + 0.5) * 4 * Math.PI) / n));
    for (let j = 0; j < n; j++) face(p(a, j), p(b, j), p(b, j + 1), p(a, j + 1), col, 15, metal(j));
  }
  function stem(u, v, y0, y1, r, col, n = 8) {
    const p = (h, i) => [u + Math.cos((i * 2 * Math.PI) / n) * r, h, v + Math.sin((i * 2 * Math.PI) / n) * r];
    for (let j = 0; j < n; j++)
      face(
        p(y0, j),
        p(y0, j + 1),
        p(y1, j + 1),
        p(y1, j),
        col,
        15,
        0.7 + 0.32 * Math.sin(((j + 0.5) * 2 * Math.PI) / n),
      );
  }
  function turn(u, v, profile, color, n = 14, glass = false) {
    // A surface of revolution. Small alternating light and dark reflections
    // suggest clear glass around the colored bodies of the display pieces.
    for (let j = 0; j < n; j++) {
      const p = ([h, r], i) => [
        u + Math.cos((i * 2 * Math.PI) / n) * r,
        h,
        v + Math.sin((i * 2 * Math.PI) / n) * r,
      ];
      const col = glass && j % 7 === 2 ? 0xfffaee : color;
      const k = 0.73 + 0.39 * Math.sin(((j + 0.5) * 2 * Math.PI) / n);
      for (let i = 1; i < profile.length; i++) {
        const a = profile[i - 1],
          b = profile[i];
        face(p(a, j), p(a, j + 1), p(b, j + 1), p(b, j), col, 15, k * (b[1] < a[1] ? 1.1 : 0.9), k);
      }
    }
  }
  function finish() {
    for (const { positions, colors, uv, index } of cells.values()) {
      if (!index.length) continue;
      const geometry = new T.BufferGeometry();
      for (const [key, data, size] of [
        ["position", positions, 3],
        ["color", colors, 3],
        ["uv", uv, 2],
      ])
        geometry.setAttribute(key, new T.Float32BufferAttribute(data, size));
      geometry.setIndex(index);
      geometry.computeBoundingSphere();
      group.add(new T.Mesh(geometry, material));
    }
    cells.clear();
    current = null;
    return group;
  }
  return { frame, world, point, face, panel, box, tube, stem, turn, finish };
}

// Store the light pool, contact shadow and warmer lamp contributions in RGB.
// One static light map is shared by terrazzo and the wall/ceiling shader.
export function passageLight(plan) {
  const canvas = document.createElement("canvas");
  const walls = plan.levels.lower.walls;
  const x0 = Math.floor(Math.min(...walls.map((w) => w[0]))) - 9,
    z0 = Math.floor(Math.min(...walls.map((w) => w[1]))) - 9;
  const scale = 4;
  canvas.width = (Math.ceil(Math.max(...walls.map((w) => w[0]))) + 9 - x0) * scale;
  canvas.height = (Math.ceil(Math.max(...walls.map((w) => w[1]))) + 9 - z0) * scale;
  const c = canvas.getContext("2d");
  c.setTransform(scale, 0, 0, scale, -x0 * scale, -z0 * scale);
  c.fillStyle = "black";
  c.fillRect(x0, z0, canvas.width / scale, canvas.height / scale);
  c.globalCompositeOperation = "lighter";
  function light(x, z, r, warm = false, b = 1) {
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, "rgba(248,0," + (warm ? 240 : 8) + "," + Math.min(1, b) + ")");
    g.addColorStop(0.53, "rgba(122,0," + (warm ? 130 : 5) + "," + Math.min(1, b) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x - r, z - r, r * 2, r * 2);
  }
  function bake() {
    c.beginPath();
    for (const [x, z, u, v] of walls) {
      c.moveTo(x, z);
      c.lineTo(u, v);
    }
    for (const [r, b] of [
      [2.6, 32],
      [1.35, 33],
      [0.68, 68],
      [0.26, 124],
    ]) {
      c.strokeStyle = "rgb(0," + b + ",0)";
      c.lineWidth = r;
      c.stroke();
    }
    const map = new T.CanvasTexture(canvas);
    map.flipY = false;
    map.generateMipmaps = false;
    map.minFilter = T.LinearFilter;
    map.magFilter = T.LinearFilter;
    return map;
  }
  const origin = new T.Vector4(x0, z0, scale / canvas.width, scale / canvas.height);
  return { light, bake, origin };
}
export function shadeShell(material, map, origin) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.floorLight = { value: map };
    shader.uniforms.lightTransform = { value: origin };
    shader.vertexShader =
      "varying vec3 hallPoint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n hallPoint=position;");
    shader.fragmentShader =
      "varying vec3 hallPoint; uniform sampler2D floorLight; uniform vec4 lightTransform;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
       #include <color_fragment>
       vec3 tint=texture2D(floorLight,(hallPoint.xz-lightTransform.xy)*lightTransform.zw).rgb;
       float shade=.29+.86*tint.r;
       float h=hallPoint.y;
       vec2 d=hallPoint.xz-vec2(457.62,-63.3);
       float longitudinal=dot(d,vec2(.86794,.49667));
       float along=dot(d,vec2(-.49667,.86794));
       if(longitudinal>0.&&longitudinal<59.&&along>-3.&&along<10.) {
         h+=clamp(min((longitudinal-2.5)/13.,(55.424-longitudinal)/15.),0.,1.)*1.02;
         shade*=.86;
       }
       float toe=smoothstep(.02,.66,h);
       shade*=.48+.52*toe;
       shade*=1.-smoothstep(2.27,3.04,h)*.39;
       // Small penumbra along the foot of partition walls.
       shade*=1.-.19*tint.g;
       vec3 warm=mix(vec3(.97,.99,1.02),vec3(1.10,.965,.73),tint.b);
       // Preserve white luminaires and the luminous workshop openings.
       float lamp=smoothstep(1.,1.29,diffuseColor.r);
       diffuseColor.rgb*=mix(warm*shade,vec3(1.14,1.08,1.),lamp);
       // Reflected light from the individual ovens and the display case.
       float x=hallPoint.x;
       if(x>136.9&&x<154.1&&hallPoint.z< -1.47&&hallPoint.z> -7.85){
         float d=abs(mod(x-136.88,3.9)-1.95);
         float rad=length(vec3(d,h-1.1,hallPoint.z+5.1));
         diffuseColor.rgb*=1.+vec3(2.,.68,.17)*exp(-rad*rad*.62);
         diffuseColor.rgb+=vec3(.31,.076,.006)*exp(-rad*rad*1.35);
       }
       if(longitudinal>0.&&longitudinal<59.&&along>-3.&&along<10.){
         float bulb=longitudinal>15.3?abs(mod(longitudinal-15.53,2.893)-1.44):abs(mod(longitudinal-1.,3.13)-1.56);
         float v=longitudinal>15.3?7.57:longitudinal*.39+1.51;
         float dist2=dot(vec3(bulb,h-2.,along-v),vec3(bulb,h-2.,along-v));
         diffuseColor.rgb+=vec3(.55,.4,.19)*exp(-dist2*2.35);
       }
       float dist=distance(cameraPosition.xz,hallPoint.xz);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.175,.155),.58*smoothstep(14.,74.,dist));
    `,
      );
  };
}
