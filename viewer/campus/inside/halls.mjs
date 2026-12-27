import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import earcut from "earcut";
import { makeLobby } from "./lobbies.mjs";
import { surfaceAtlas, signAtlas } from "./surfaces.mjs";
import { distance, direction, lobbyWalls, barrierField, mural } from "./navigation.mjs";

// One indexed batch per atlas. +u along a side and +v toward the interior.
function batch(material) {
  const pos = [],
    colors = [],
    uv = [],
    indices = [];
  const paint = new T.Color();
  let x, z, c, s;
  function frame(a, b) {
    [x, z] = a;
    const theta = direction(a, b);
    c = Math.cos(theta);
    s = Math.sin(theta);
    return distance(a, b);
  }
  function face(a, b, d, e, color, tile = 15) {
    const n = pos.length / 3;
    paint.set(color);
    for (const [u, y, v] of [a, b, d, e]) {
      pos.push(x + c * u - s * v, y, z + s * u + c * v);
      colors.push(paint.r, paint.g, paint.b);
    }
    const l = (tile % 4) * 0.25 + 0.002,
      h = 1 - Math.floor(tile / 4) * 0.25 - 0.002;
    const [u, v, w, t] = Array.isArray(tile) ? tile : [l, h - 0.246, l + 0.246, h];
    uv.push(u, v, w, v, w, t, u, t);
    indices.push(n, n + 1, n + 2, n + 2, n + 3, n);
  }
  function panel(u1, u2, y1, y2, v, col, tile) {
    face([u1, y1, v], [u2, y1, v], [u2, y2, v], [u1, y2, v], col, tile);
  }
  function rail(u1, u2, y1, y2, v, w, col, edge) {
    panel(u1, u2, y1, y2, w, col);
    panel(u2, u1, y1, y2, v, edge);
    for (const y of [y1, y2]) face([u1, y, v], [u2, y, v], [u2, y, w], [u1, y, w], y === y1 ? edge : col);
    for (const u of [u1, u2]) face([u, y1, v], [u, y1, w], [u, y2, w], [u, y2, v], edge);
  }
  function mesh() {
    const g = new T.BufferGeometry();
    for (const [k, v, size] of [
      ["position", pos, 3],
      ["color", colors, 3],
      ["uv", uv, 2],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(v, size));
    g.setIndex(indices);
    return new T.Mesh(g, material);
  }
  return { frame, face, panel, rail, mesh };
}

function paving(slabs, low, reflect) {
  const positions = [],
    index = [];
  for (const slab of slabs) {
    const xy = [],
      holes = [],
      offset = positions.length / 3;
    for (const ring of slab) {
      if (xy.length) holes.push(xy.length / 2);
      for (const [x, z] of ring) {
        xy.push(x, -z);
        positions.push(x, -z, 0);
      }
    }
    for (const i of earcut(xy, holes)) index.push(i + offset);
  }
  const geom = new T.BufferGeometry();
  geom.setIndex(index);
  geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const roof = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({ color: low ? 0x97958b : 0xd1c9b8, side: T.DoubleSide }),
  );
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = low ? 3.05 : 4.2;
  const color = low ? 0x887f72 : 0x9c876e;
  // Rough terrazzo with view-dependent reflected lights. Use a plain diffuse
  // slab on GPUs without renderable floating point textures.
  const shader = {
    uniforms: Reflector.ReflectorShader.uniforms,
    vertexShader: `
      uniform mat4 textureMatrix;
      varying vec4 projected;
      varying vec2 xy;
      void main(){
        xy=position.xy;
        projected=textureMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform sampler2D tDiffuse;
      varying vec4 projected;
      varying vec2 xy;
      float chip(vec2 p) {
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      void main(){
        vec2 tile=abs(fract(xy/1.45+.5)-.5);
        float joint=1.-smoothstep(.001,.004+fwidth(xy.x)*.1,min(tile.x,tile.y));
        float fleck=chip(floor(xy*225.))-.5;
        float grain=chip(floor(xy*89.))-.5;
        float rough=1.-smoothstep(.012,.045,length(fwidth(xy)));
        vec3 base=color*(1.+rough*(.62*fleck+.32*grain)-.26*joint*rough);
        vec2 st=projected.xy/projected.w+vec2(grain*.01,fleck*.024);
        vec3 lit=texture2D(tDiffuse,st).rgb;
        gl_FragColor=vec4(mix(base,lit,${low ? ".12" : ".27"})+max(lit-.88,0.)*1.4,1.);
        #include <colorspace_fragment>
      }`,
  };
  const floor = reflect
    ? new Reflector(geom, { color, shader, textureWidth: 576, textureHeight: 384, multisample: 0 })
    : new T.Mesh(geom, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
  floor.rotation.x = -Math.PI / 2;
  return { floor, roof };
}

function walls(batch, network, walls, level) {
  const { frame, rail, panel } = batch,
    low = level === "lower",
    H = low ? 3.05 : 4.2;
  const dark = 0x332e2b,
    shade = 0x201e1d,
    white = 0xffffff;
  const end = low ? 0x475457 : dark;
  let ordinal = 0;
  for (const [x, z, u, v] of walls) {
    const len = frame([x, z], [u, v]);
    const mid = [(x + u) / 2, (z + v) / 2, level],
      { a, b, building } = network.nearest(mid);
    const art = mural.has(a) && mural.has(b) && u > x;
    const modern = ["12", "16", "32", "56", "68", "76", "E17", "E18", "E19"].includes(building);
    const infinite = !low && Math.abs(mid[1]) < 2 && mid[0] >= 10 && mid[0] < 226;
    const n = Math.max(1, Math.round(len / (art ? 3.2 : 4.7))),
      span = len / n;
    const tile = low ? (modern ? 1 : 2) : modern ? 3 : 0;
    for (let i = 0; i < n; i++) {
      const start = i * span,
        stop = start + span,
        m = (start + stop) / 2,
        k = ++ordinal;
      panel(start, stop, -0.012, H + 0.012, 0, white, tile);
      if (span < 1.7) continue;
      if (
        low &&
        Math.abs(mid[1]) < 2.6 &&
        x + Math.sign(u - x) * m >= 132 &&
        x + Math.sign(u - x) * m < 150
      ) {
        // Interpret the glass-fronted teaching spaces as a shallow display.
        rail(start, stop, 0.13, 2.4, 0.003, 0.045, 0x302e2d, 0x171715);
        panel(start + 0.04, stop - 0.04, 0.19, 2.34, 0.049, white, 11);
        rail(start, stop, 0.85, 0.91, 0.055, 0.095, 0x38464c, 0x223039);
        for (const t of [-1, 0, 1])
          rail(
            m + t * span * 0.31 - 0.018,
            m + t * span * 0.31 + 0.018,
            0.16,
            2.36,
            0.052,
            0.08,
            0x41484b,
            0x1e2b2f,
          );
        continue;
      }
      if (art) {
        panel(start, stop, 0.12, 2.52, 0.014, white, 12 + (k % 3));
        continue;
      }
      const door = k % 3 === 1 || k % 11 === 2;
      if (door) {
        const t = low ? 2.15 : 2.34;
        rail(m - 0.61, m + 0.61, 0.01, t + 0.06, 0.005, 0.064, end, shade);
        panel(m - 0.52, m + 0.52, 0.045, t, 0.066, white, low ? 1 : 10);
        panel(m - 0.38, m + 0.38, 1.01, t - 0.14, 0.07, shade);
        panel(m - 0.342, m + 0.342, 1.06, t - 0.18, 0.073, low ? 0x818780 : 0xe4ede9, 8);
        rail(m + 0.34, m + 0.53, 0.9, 0.94, 0.077, 0.145, 0xd2b987, 0x947a58);
        panel(m - 0.51, m + 0.51, 0.04, 0.22, 0.08, 0x938875);
        if (!low) {
          panel(m - 0.61, m + 0.61, t + 0.06, 3.61, 0.021, dark);
          panel(m - 0.53, m + 0.53, t + 0.13, 3.53, 0.023, 0xdae4f3, 9);
        }
        if (span > 2.1) {
          panel(m - 0.97, m - 0.71, 1.5, 1.67, 0.025, 0x363937);
          panel(m - 0.95, m - 0.73, 1.56, 1.6, 0.026, 0xdcd7cc);
        }
      } else if (!low || k % 5 === 0 || building === "13") {
        const win = low ? building === "13" : modern || (!infinite && k % 3 === 0);
        const w = Math.min(span * 0.395, win ? 1.9 : 1.54),
          ymin = win ? 0.8 : 0.87,
          ymax = win ? (low ? 2.41 : 3.34) : 2.12;
        rail(m - w, m + w, ymin, ymax, 0.001, 0.073, win ? 0x526369 : dark, shade);
        panel(m - w + 0.055, m + w - 0.055, ymin + 0.055, ymax - 0.055, 0.077, white, win ? 9 : 4 + (k % 4));
        if (win) {
          for (const t of [-0.38, 0.38])
            rail(m + t * w - 0.024, m + t * w + 0.024, ymin, ymax, 0.078, 0.09, 0x394648, shade);
          panel(m - w, m + w, ymax - 0.43, ymax - 0.39, 0.094, 0x455356);
        } else panel(m - 0.018, m + 0.018, ymin, ymax, 0.081, dark);
        rail(m - w, m + w, ymin - 0.035, ymin, 0.01, 0.104, 0x736a5a, shade);
      }
      if (!low && i > 0)
        rail(start - 0.03, start + 0.03, 0, 3.62, 0.001, 0.044, modern ? 0x6a797c : dark, shade);
    }
    rail(0, len, 0, 0.125, 0, 0.034, low ? 0x534940 : 0x837565, 0x4b453d);
    if (low) {
      if (!art) panel(0, len, 2.45, 2.54, 0.012, modern ? 0x5c9397 : 0x803d32);
    } else {
      for (const y of [2.37, 3.58]) rail(0, len, y, y + 0.075, 0, 0.05, modern ? 0x677777 : dark, shade);
      rail(0, len, H - 0.09, H, 0, 0.077, 0xe5dac7, 0x9f9688);
    }
  }
}

function overhead(batch, signs, uv, plan, network, level) {
  const low = level === "lower",
    H = low ? 3.05 : 4.2,
    r = low ? 1.475 : 1.8;
  const { nodes, rooms } = plan;
  const { face, frame, rail } = batch;
  const cut = (key, dx, dz) => {
    if (!rooms[key]) return 0;
    const room = rooms[key];
    return Math.abs(dx) > Math.abs(dz) ? room.width / 2 : room.length / 2 - Math.sign(dz) * room.corridorZ;
  };
  for (const [a, b] of network.pairs[level]) {
    if ([a, b].includes("m7door")) continue;
    const p = nodes[a],
      q = nodes[b],
      L = frame(p, q),
      dx = q[0] - p[0],
      dz = q[1] - p[1];
    const start = cut(a, dx, dz),
      stop = L - cut(b, -dx, -dz);
    if (stop <= start) continue;
    const glass = a === "t10e" && b === "t4";
    if (glass) {
      // The 2018 photo essay establishes stained glass, not its precise
      // extents or pattern. This original mosaic fills the first few bays.
      const palette = [0x71bec9, 0x4398bc, 0xefd679, 0xc56b4f, 0x9fc3a0, 0x7c99b7, 0xf8ecd6];
      for (let row = 0; row < 17; row++)
        for (let j = 0; j < 6; j++) {
          const x = 1.6 + row * 0.77,
            z = -1.46 + j * 0.488,
            y = 2.41;
          const k = (row * 5 + j * j + Math.floor(row / 4)) % palette.length;
          face([x, y, z], [x + 0.752, y, z], [x + 0.752, y, z + 0.472], [x, y, z + 0.472], palette[k]);
        }
    }
    const count = Math.max(1, Math.round((stop - start) / 4.75)),
      span = (stop - start) / count;
    // The pipes are decorative. Break each run at a junction.
    for (const [offset, size, tint] of low
      ? [
          [-0.93, 0.14, 0xb5afa1],
          [-0.59, 0.065, 0x9f5644],
          [0.57, 0.05, 0x777975],
          [0.79, 0.085, 0xc5c3b5],
          [1.1, 0.13, 0xd2cfc1],
        ]
      : [
          [1.38, 0.045, 0xe6ded0],
          [1.6, 0.072, 0xded4c4],
        ]) {
      const cy = H - (low ? 0.32 : 0.42);
      for (let j = 0; j < 8; j++) {
        const pt = (u, t) => [u, cy + size * Math.cos(t * 0.785398), offset + size * Math.sin(t * 0.785398)];
        const col = new T.Color(tint).multiplyScalar(0.65 + 0.28 * Math.sin(j * 0.785398)).getHex();
        face(pt(start, j), pt(stop, j), pt(stop, j + 1), pt(start, j + 1), col);
      }
    }
    for (let i = 0; i < count; i++) {
      const u = start + (i + 0.5) * span,
        d = low ? 0.49 : 0.71,
        s = Math.min(0.85, span * 0.3);
      if (glass && u < 15) continue;
      if (!low) {
        rail(u - 0.063, u + 0.063, H - 0.23, H, -r, r, 0xcabfaf, 0xb8ae9e);
      } else rail(u - 0.04, u + 0.04, H - 0.51, H - 0.465, -r, r, 0x7d807e, 0x687072);
      for (const k of [u - s * 0.83, u + s * 0.83])
        rail(k - 0.009, k + 0.009, H - d, H - 0.08, -0.013, 0.013, 0x736a62, 0x554e48);
      rail(u - s, u + s, H - d - 0.042, H - d + 0.04, -0.115, 0.115, 0xfffcea, 0xe8e3cd);
      face(
        [u - s, H - d - 0.046, -0.115],
        [u + s, H - d - 0.046, -0.115],
        [u + s, H - d - 0.046, 0.115],
        [u - s, H - d - 0.046, 0.115],
        0xffffff,
      );
    }
    if (stop - start < 10) continue;
    for (const side of [-1, 1]) {
      const id = side === 1 ? a : b,
        key = nodes[id][3];
      if (!uv.has(key) || plan.stops[key]?.[level] !== id) continue;
      const u = side === 1 ? start + 4.4 : stop - 4.4;
      const top = low ? 2.54 : 3.11;
      rail(u - 0.03, u + 0.03, top - 0.4, top, -0.61, 0.61, 0x303430, 0x282925);
      for (const z of [-0.53, 0.53])
        rail(u - 0.01, u + 0.01, top, H, z - 0.012, z + 0.012, 0x777773, 0x5f5e59);
      // Print both faces. On the incoming side the number identifies the
      // building reached. On the other it identifies the junction just left.
      for (const sign of [1, -1]) {
        const t = u + 0.035 * sign,
          w = 0.6 * sign;
        signs.frame(p, q);
        signs.face([t, top - 0.4, w], [t, top - 0.4, -w], [t, top, -w], [t, top, w], 0xffffff, uv.get(key));
      }
    }
  }
}

export function interior(plan, network, renderer) {
  const atlas = surfaceAtlas(),
    signs = signAtlas(Object.keys(plan.stops));
  const reflect = renderer.extensions.has("EXT_color_buffer_float");
  function draw(level) {
    const group = new T.Group(),
      { walls: segments, slabs } = plan.levels[level];
    const { roof, floor } = paving(slabs, level === "lower", reflect);
    const shell = batch(atlas),
      lettering = batch(signs.material);
    walls(shell, network, segments, level);
    overhead(shell, lettering, signs.uv, plan, network, level);
    group.add(roof, floor, shell.mesh(), lettering.mesh());
    const blockers = {};
    if (level === "main")
      for (const [id, params] of Object.entries(plan.rooms)) {
        const [x, z, , building] = plan.nodes[id];
        const lobby = makeLobby(T, building, params);
        lobby.position.set(x, 0, z - params.corridorZ);
        blockers[id] = lobby.userData.blockers;
        group.add(lobby);
      }
    const barriers = level === "main" ? segments.concat(lobbyWalls(plan, blockers)) : segments;
    const move = barrierField(barriers);
    function dispose() {
      group.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        if (o === floor && reflect) floor.dispose();
        else if (o.material !== atlas && o.material !== signs.material) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
    }
    return { group, move, dispose };
  }
  return draw;
}
