// Edward Alden Park beside the Baldwin School: the raised terrace, the ball
// court, the climbers, swings and slide, the pergola, fences and small things,
// built from photographs of December 29, 2026. The shapes come from
// walk/alden-park/build.py. What is measured and what is estimated is listed
// in walk/alden-park.md.
import * as T from "three";
import park from "../walk/alden-park.json" with { type: "json" };
import { canvasOf } from "./place-kit.mjs";
import { chain } from "./chain-link.mjs";
import { pavingGrain } from "./paving-grain.mjs";

const [X, Y] = park.middle;
// The City's lawn is drawn 0.31 ft over the terrain. Keep the paving above it.
const SEAT = 0.55;
export const middle = park.middle;
// City lines that these fences and the terrace replace, tenths of a foot.
export const walls = new Map([
  [2839, [-11872,17672,-11879,17610,-11876,17602,-11866,17585,-11848,17566,-11832,17556,-11810,17550,-11802,17549,-11760,17569,-11727,17599,-11707,17631,-11700,17635,-11646,17623]],
]);
export const fences = new Map([
  [9993, [-12293,18541,-11579,18522,-11590,18341,-11637,17747,-11654,17491,-11614,17486,-11655,16985,-11662,16950,-11688,16924,-11723,16911,-11765,16913,-11764,16950,-11984,16955,-11986,16916,-12143,16916,-12143,16958,-12188,16958,-12191,16915,-12282,16918,-12296,17845,-12293,18541]],
]);
const within = (x, y, reach) => Math.hypot(x - X, y - Y) < reach;

let loaded, waiting;
export function readPark(raw) {
  const n = park.vertices, m = park.triangles;
  if (raw.byteLength !== n * 7 + m * 12) throw Error("Incomplete park");
  const shape = new Int16Array(raw.slice(0, n * 6)),
    index = new Uint32Array(raw.slice(n * 6, n * 6 + m * 12)),
    paint = new Uint8Array(raw, n * 6 + m * 12, n);
  const position = new Float32Array(n * 3), color = new Float32Array(n * 3);
  const tones = park.colors.map((c) => new T.Color(c).toArray());
  for (let i = 0; i < n; i++) {
    position[3 * i] = X + shape[3 * i] / 100;
    position[3 * i + 1] = shape[3 * i + 2] / 100;
    position[3 * i + 2] = -(Y + shape[3 * i + 1] / 100);
    color.set(tones[paint[i]], 3 * i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(position, 3));
  g.setIndex(new T.BufferAttribute(index, 1));
  g.computeVertexNormals();
  return { position, color, normal: g.attributes.normal.array, index };
}
async function load() {
  const res = await fetch(`walk/${park.file}?v=${park.version}`, { signal: AbortSignal.timeout?.(8000) });
  if (!res.ok) throw Error("Edward Alden Park is unavailable");
  const packed = new Blob([await res.arrayBuffer()]).stream();
  loaded = readPark(await new Response(packed.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
// A failed request leaves the City's fence and wall lines, and is tried again
// with the next block.
export function parkFiles(x, y) {
  if (!within(x, y, 1050)) return [];
  waiting ??= load().catch((error) => {
    waiting = undefined;
    throw error;
  });
  return [waiting];
}
export const nearAlden = (x, y) => !!loaded && within(x, y, 900);

const seat = (terrain) => terrain.elevationAt(X + park.court[0], Y + park.court[1]) + SEAT;
const ring = park.raised.outline;
function onTerrace(x, y) {
  const e = x - X, n = y - Y;
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
    if (ring[i + 1] > n !== ring[j + 1] > n &&
        e < ((ring[j] - ring[i]) * (n - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i]) inside = !inside;
  return inside;
}
// Stand on the terrace, not on the smooth terrain below it. As in terraceLift,
// a walker's feet already ride 0.36 ft over the ground.
export function aldenLift(x, y, terrain, ground) {
  if (!loaded || !within(x, y, 130) || !onTerrace(x, y)) return 0;
  return Math.max(0, seat(terrain) + park.raised.rise - ground - 0.36);
}

// Loose stone and slow patches of wear from the shared paving tile, fitted to
// feet. The binder channel holds up at a distance, where the stones blur out.
// The entry adds a running bond of 8 by 4 inch bricks beside the sidewalk.
function finish(m, brick) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.parkBed = { value: pavingGrain() };
    shader.fragmentShader = "uniform sampler2D parkBed;\n" + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 parkFeet = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
      ${brick ? `vec2 laid = parkFeet * vec2(3., 1.5);
      laid.y += .5 * mod(floor(laid.x), 2.);
      vec2 rim = min(fract(laid), 1. - fract(laid)) / vec2(3., 1.5), soft = fwidth(parkFeet) + .004;
      float joint = 1. - min(smoothstep(vec2(.012), vec2(.012) + soft, rim).x, smoothstep(vec2(.012), vec2(.012) + soft, rim).y);
      float shade = fract(sin(dot(floor(laid), vec2(12.99, 78.23))) * 43758.5);
      diffuseColor.rgb *= (.8 + .4 * shade) * mix(1., .55, joint * (1. - smoothstep(.1, .3, max(soft.x, soft.y))));` : ""}
      diffuseColor.rgb *= .72 + .34 * texture2D(parkBed, parkFeet * .31).r + .26 * texture2D(parkBed, parkFeet * .021).b;
    `);
  };
  m.customProgramCacheKey = () => "alden-park-" + (brick ? "brick" : "paving");
}
function solid(name, from, count, shadow) {
  const g = new T.BufferGeometry();
  for (const key of ["position", "normal", "color"]) g.setAttribute(key, new T.BufferAttribute(loaded[key], 3));
  g.setIndex(new T.BufferAttribute(loaded.index.subarray(from * 3, (from + count) * 3), 1));
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }));
  m.name = name;
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

// White garden lattice, two diagonal strips to a repeat.
function lattice(c, w, h) {
  c.clearRect(0, 0, w, h);
  c.strokeStyle = "#e6e7e3";
  c.lineWidth = w * 0.17;
  c.beginPath();
  for (const k of [-1, 0, 1]) {
    c.moveTo(k * w, 0);
    c.lineTo((k + 1) * w, h);
    c.moveTo((k + 1) * w, 0);
    c.lineTo(k * w, h);
  }
  c.stroke();
}
function sheets(kind, repeat, material) {
  const p = [], uv = [], ix = [];
  for (const [k, a, b, h] of park.mesh) {
    if (k !== kind) continue;
    const n = p.length / 3, l = Math.hypot(b[0] - a[0], b[1] - a[1]) / repeat;
    for (const [q, u] of [[a, 0], [b, l]])
      for (const up of [0, h]) {
        p.push(X + q[0], q[2] + up, -(Y + q[1]));
        uv.push(u, up / repeat);
      }
    ix.push(n, n + 2, n + 3, n, n + 3, n + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new T.Mesh(g, material);
  m.name = "Edward Alden Park " + kind;
  return m;
}

// Each notice is one clear sheet a little in front of its board.
function lettering({ name, lines, at, along, color }) {
  const wide = Math.max(...lines.map(([t, h]) => t.length * h * 0.75 + h * 0.5));
  const above = lines[0][1] * 1.2, below = lines.at(-1)[2] + lines.at(-1)[1] * 0.4, tall = above + below;
  const scale = Math.min(200, 512 / Math.max(wide, tall));
  const map = canvasOf(Math.ceil(wide * scale), Math.ceil(tall * scale), (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    for (const [text, size, drop] of lines) {
      c.font = `600 ${(size * scale) / 0.72}px Arial, sans-serif`;
      c.fillText(text, w / 2, (above + drop) * scale, w);
    }
  });
  const m = new T.Mesh(new T.PlaneGeometry(wide, tall), new T.MeshLambertMaterial({
    ...(map ? { map } : { visible: false }), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  m.position.set(X + at[0], at[2] + (above - below) / 2, -(Y + at[1]));
  m.rotation.y = Math.atan2(along[1], along[0]);
  m.name = "Edward Alden Park " + name;
  return m;
}

export function aldenPark(group, x, y, terrain) {
  if (!nearAlden(x, y)) return;
  const flat = park.ground_triangles, level = seat(terrain);
  // Each mesh joins the block itself, where the lawn looks for paving.
  const add = (...meshes) => {
    for (const m of meshes) m.position.y += level;
    group.add(...meshes);
  };
  const bricks = park.brick_triangles;
  const paving = solid("Edward Alden Park paving", bricks, flat - bricks, false),
    entry = solid("Edward Alden Park brick", 0, bricks, false);
  finish(paving.material);
  finish(entry.material, true);
  add(paving, entry, solid("Edward Alden Park", flat, park.triangles - flat, true));
  const link = new T.MeshLambertMaterial({ map: chain(128), transparent: true, depthWrite: false, side: T.DoubleSide });
  link.userData.sharedMap = true;
  add(sheets("chain", 0.4, link));
  const strips = canvasOf(64, 64, lattice);
  if (strips) strips.wrapS = strips.wrapT = T.RepeatWrapping;
  add(sheets("lattice", 0.42, new T.MeshLambertMaterial({ ...(strips ? { map: strips } : { color: 0xe6e7e3 }), alphaTest: 0.4, side: T.DoubleSide })));
  if (within(x, y, 500)) for (const words of park.words) add(lettering(words));
}
