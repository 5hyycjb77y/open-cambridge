// Sacramento Field: the ball court, the oval path and worn grass, the seats,
// the toddler area, the slide hill with its log climber, the garden and the
// path to Sacramento Street, built from photographs of December 29, 2026. The
// shapes come from walk/sacramento-field/build.py. What is measured and what
// is estimated is listed in walk/SACRAMENTO-FIELD.md.
import * as T from "three";
import field from "../walk/sacramento-field.json" with { type: "json" };
import { canvasOf } from "./place-kit.mjs";
import { chain } from "./chain-link.mjs";
import { pavingGrain } from "./paving-grain.mjs";

const [X, Y] = field.middle;
export const middle = field.middle;
// City lines that these fences replace, tenths of a foot.
export const fences = new Map([
  [9409, [-17165,19035,-16857,19034,-16699,19037,-16707,18491]],
  [9414, [-16710,18460,-16709,18383,-16764,18320,-17162,18337]],
  [11343, [-16764,18320,-16769,18005]],
  [11991, [-16641,18517,-16634,18765,-16625,18931,-16597,19026,-16571,19078,-16529,19146,-16506,19170,-16444,19213,-16335,19259,-16237,19278,-15703,19282,-15426,19292,-15108,19320,-15014,19322,-14962,19320,-14898,19309,-14801,19283,-14767,19271,-14714,19245,-14665,19205,-14632,19161,-14611,19111,-14589,19031,-14564,18883,-14560,18820,-14559,18610,-14566,18434,-14571,18386,-14580,18340,-14589,18304,-14603,18284,-14639,18242,-14670,18216,-14746,18178,-14788,18165,-14850,18160,-15442,18204,-15597,18230,-15745,18276,-15792,18286,-15947,18299,-16013,18296,-16213,18275,-16309,18262,-16389,18257,-16427,18261,-16485,18282,-16525,18309,-16565,18348,-16589,18381,-16622,18442,-16641,18517]],
  [13548, [-14614,16933,-14592,17748,-14584,17958,-14444,17935,-14341,17937,-13575,17928,-13574,17817]],
  [13602, [-16653,19547,-17169,19580,-17170,19354,-17163,18880,-17162,18343,-17156,18201,-17170,18119,-17170,18074,-17162,18010]],
  [16062, [-17158,17562,-17164,17738,-17162,18010,-16587,18002,-16121,17986,-15780,17988,-15584,17977,-15552,18042,-15540,18052,-15502,18066,-14820,18051,-14717,18017,-14670,17930,-14684,17303,-14694,17053,-14715,16992,-14775,16919,-15593,16922,-15607,17616,-15584,17977]],
  [17650, [-14442,19445,-15085,19452,-16014,19505,-16406,19535]],
  [9392, [-14454,17937,-14384,18811,-14361,19440]],
]);
const within = (x, y, reach) => Math.hypot(x - X, y - Y) < reach;

let loaded, waiting;
export function readField(raw) {
  const n = field.vertices, m = field.triangles;
  if (raw.byteLength !== n * 7 + m * 12) throw Error("Incomplete field");
  const shape = new Int16Array(raw.slice(0, n * 6)),
    index = new Uint32Array(raw.slice(n * 6, n * 6 + m * 12)),
    paint = new Uint8Array(raw, n * 6 + m * 12, n);
  const position = new Float32Array(n * 3), color = new Float32Array(n * 3), worn = new Float32Array(n);
  const tones = field.colors.map((c) => new T.Color(c).toArray());
  for (let i = 0; i < n; i++) {
    position[3 * i] = X + shape[3 * i] / 100;
    position[3 * i + 1] = shape[3 * i + 2] / 100;
    position[3 * i + 2] = -(Y + shape[3 * i + 1] / 100);
    color.set(tones[paint[i]], 3 * i);
    worn[i] = field.wear[paint[i]];
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(position, 3));
  g.setIndex(new T.BufferAttribute(index, 1));
  g.computeVertexNormals();
  return { position, color, worn, normal: g.attributes.normal.array, index };
}
async function load() {
  const res = await fetch(`walk/${field.file}?v=${field.version}`, { signal: AbortSignal.timeout?.(8000) });
  if (!res.ok) throw Error("Sacramento Field is unavailable");
  const packed = new Blob([await res.arrayBuffer()]).stream();
  loaded = readField(await new Response(packed.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
// A failed request leaves the City's fence lines, and is tried again with the
// next block.
export function fieldFiles(x, y) {
  if (!within(x, y, 1100)) return [];
  waiting ??= load().catch((error) => {
    waiting = undefined;
    throw error;
  });
  return [waiting];
}
export const nearField = (x, y) => !!loaded && within(x, y, 950);

// Climb the slide hill, which Walk's smooth terrain leaves out.
export function fieldLift(x, y) {
  if (!loaded) return 0;
  const { west, south, step, rows } = field.hill;
  const u = (x - X - west) / step, v = (y - Y - south) / step;
  if (u < 0 || v < 0 || u > rows[0].length - 1 || v > rows.length - 1) return 0;
  const i = Math.min(Math.floor(u), rows[0].length - 2), j = Math.min(Math.floor(v), rows.length - 2), s = u - i, t = v - j;
  return (rows[j][i] * (1 - s) + rows[j][i + 1] * s) * (1 - t) + (rows[j + 1][i] * (1 - s) + rows[j + 1][i + 1] * s) * t;
}

// Loose stone and slow patches of wear from the shared paving tile, fitted to
// feet. Bare soil thins out into the grass, and the path to the street has a
// herringbone of 4 by 8 inch pavers.
const pavers = `
  vec2 cell = floor(ground * 3.);
  float turn = mod(cell.x - cell.y, 4.);
  vec2 at = fract(ground * 3.), brick = cell;
  if (turn < 1.) at.x *= .5;
  else if (turn < 2.) { at.x = at.x * .5 + .5; brick.x -= 1.; }
  else if (turn < 3.) { at.y = at.y * .5 + .5; brick.y -= 1.; }
  else at.y *= .5;
  vec2 size = turn < 2. ? vec2(.667, .333) : vec2(.333, .667);
  vec2 rim = min(at, 1. - at) * size, soft = fwidth(ground) + .004;
  float joint = 1. - min(smoothstep(.01, .01 + soft.x, rim.x), smoothstep(.01, .01 + soft.y, rim.y));
  float shade = fract(sin(dot(brick, vec2(12.99, 78.23))) * 43758.5);
  diffuseColor.rgb *= (.88 + .2 * shade) * mix(1., .5, joint * (1. - smoothstep(.1, .3, max(soft.x, soft.y))));`;
function finish(m, laid) {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.fieldBed = { value: pavingGrain() };
    shader.vertexShader = "attribute float worn;\nvarying float vWorn;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vWorn = worn;");
    shader.fragmentShader = "uniform sampler2D fieldBed;\nvarying float vWorn;\n" + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 ground = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
      float slow = texture2D(fieldBed, ground * .021).b, stones = texture2D(fieldBed, ground * .31).r;
      if (vWorn < .99 && vWorn + .5 * (texture2D(fieldBed, ground * .06).b - .5) + .5 * (texture2D(fieldBed, ground * .23).b - .5) < .5) discard;
      ${laid ? pavers : ""}
      diffuseColor.rgb *= .5 + .52 * stones + .14 * texture2D(fieldBed, ground * 1.3).r + .32 * slow;
    `);
  };
  m.customProgramCacheKey = () => "sacramento-field-" + (laid ? "pavers" : "ground");
}
function solid(name, from, count, shadow) {
  const g = new T.BufferGeometry();
  for (const [key, size] of [["position", 3], ["normal", 3], ["color", 3], ["worn", 1]])
    g.setAttribute(key, new T.BufferAttribute(loaded[key], size));
  g.setIndex(new T.BufferAttribute(loaded.index.subarray(from * 3, (from + count) * 3), 1));
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: shadow, side: T.DoubleSide }));
  m.name = name;
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

function wire() {
  const p = [], uv = [], ix = [];
  for (const [a, b, h] of field.mesh) {
    const n = p.length / 3, l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4;
    for (const [q, u] of [[a, 0], [b, l]])
      for (const up of [0, h]) {
        p.push(X + q[0], q[2] + up, -(Y + q[1]));
        uv.push(u, up / 0.4);
      }
    ix.push(n, n + 2, n + 3, n, n + 3, n + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const link = new T.MeshLambertMaterial({ map: chain(128), transparent: true, depthWrite: false, side: T.DoubleSide });
  link.userData.sharedMap = true;
  const m = new T.Mesh(g, link);
  m.name = "Sacramento Field chain link";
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
  m.name = "Sacramento Field " + name;
  return m;
}

export function sacramentoField(group, x, y, terrain) {
  if (!nearField(x, y)) return;
  const level = terrain.elevationAt(X, Y);
  // Each mesh joins the block itself, where the lawn looks for paving.
  const add = (...meshes) => {
    for (const m of meshes) m.position.y += level;
    group.add(...meshes);
  };
  let from = 0;
  const [ground, thin, laid, things] = ["Sacramento Field ground", "Sacramento Field thin grass", "Sacramento Field pavers", "Sacramento Field"]
    .map((name, i) => {
      const m = solid(name, from, field.parts[i], i === 3);
      from += field.parts[i];
      return m;
    });
  finish(ground.material);
  finish(thin.material);
  finish(laid.material, true);
  add(ground, thin, laid, things, wire());
  if (within(x, y, 550)) for (const words of field.words) add(lettering(words));
}
