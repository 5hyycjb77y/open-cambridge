// Eliot Bridge between Gerry's Landing and Soldiers Field Road. Station s runs
// from the Boston bank toward Cambridge, and negative offsets face upstream,
// toward Cambridge Boat Club. Deck heights and edges follow 2021 USGS lidar.
// Brickwork, arches, lamps and tablets follow photographs taken on
// December 27, 2026. See walk/ELIOT-BRIDGE.md.
import { addBarrier } from "./bridge-barriers.mjs";
import * as T from "three";
import { summerPreview } from "./summer-preview.mjs";
import { photoTexture } from "./summer-photos.mjs";
import { crossing, run, vaults, wall } from "./river-spans.mjs";

const RIGHT = -24.5,
  LEFT = 57.5;
const spec = {
  name: "Eliot Bridge",
  course: "Eliot",
  start: [-5434.2, -2152.6],
  axis: [-0.84968444, -0.52729152],
  right: RIGHT,
  left: LEFT,
  open: [58, 440],
  // Median deck return every 25 ft.
  level: {
    from: -50,
    step: 25,
    heights: [
      10.9, 11.4, 12.1, 13.1, 14.4, 15.7, 16.8, 17.7, 18.6, 19.5, 20.2, 20.7, 20.8, 20.7, 20.2,
      19.5, 18.6, 17.7, 16.8, 15.7, 14.6, 13.4, 12.2, 11.1, 10.3,
    ],
  },
};
export const eliot = crossing(spec);

// Three river spans. Their ends are the shore stations; the piers are by eye.
export const arches = [
  { a: 121, b: 198, foot: 2.4, crown: 14.6 },
  { a: 210, b: 292, foot: 2.4, crown: 16.4 },
  { a: 304, b: 381, foot: 2.4, crown: 14.6 },
];
// A river path passes under each approach. The lidar ground there is near 3 ft.
export const tunnels = [
  { a: 72, b: 88, foot: 8.4, crown: 12.6 },
  { a: 419, b: 435, foot: 8.2, crown: 12.2 },
];
// True for a mapped path that runs through one of them, in tenths of a foot.
export function eliotUnderpass(poly) {
  const ring = Array.isArray(poly[0]) ? poly[0] : poly;
  for (let i = 0; i < ring.length; i += 2) {
    const j = (i + 2) % ring.length;
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const [s, o] = eliot.station(
        (ring[i] + (ring[j] - ring[i]) * t) / 10,
        (ring[i + 1] + (ring[j + 1] - ring[i + 1]) * t) / 10,
      );
      if (o > RIGHT && o < LEFT && tunnels.some(({ a, b }) => s > a && s < b)) return true;
    }
  }
  return false;
}

const brick = 0x90584a,
  brickDark = 0x7c4a3e,
  stone = 0xc9c0ae,
  stoneDark = 0xb5ab98,
  cap = 0xbcae93,
  concrete = 0xb9b7b0,
  timber = 0x8f8a80,
  granite = 0x8f9391,
  green = 0x33413c;

// Both tablets carry the same inscription.
export const inscription = [
  ["THIS BRIDGE COMMEMORATES", 30, 118],
  ["CHARLES WILLIAM ELIOT", 62, 182],
  ["1834 — 1926", 32, 232],
  ["PRESIDENT OF HARVARD UNIVERSITY", 26, 272],
  ["RESOLUTE AND TRUSTED LEADER IN THE LIFE OF", 26, 306],
  ["COLLEGE COMMUNITY AND COMMONWEALTH", 26, 340],
  ["AND HIS SON", 26, 384],
  ["CHARLES ELIOT", 58, 436],
  ["1859 — 1897", 32, 486],
  ["PERSUASIVE ADVOCATE AND DESIGNER OF THE", 26, 526],
  ["METROPOLITAN PARK SYSTEM", 26, 560],
  ["LOVER OF BEAUTY AND FAR SIGHTED SERVANT", 26, 594],
  ["OF THE COMMON GOOD", 26, 628],
];
function shield(c, x, y, w) {
  c.beginPath();
  c.moveTo(x - w / 2, y - w * 0.55);
  c.lineTo(x + w / 2, y - w * 0.55);
  c.lineTo(x + w / 2, y + w * 0.1);
  c.quadraticCurveTo(x + w * 0.42, y + w * 0.5, x, y + w * 0.68);
  c.quadraticCurveTo(x - w * 0.42, y + w * 0.5, x - w / 2, y + w * 0.1);
  c.closePath();
  c.stroke();
}
function tabletMap() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 704;
  const c = canvas.getContext("2d");
  c.fillStyle = "#75625b";
  c.fillRect(0, 0, 1024, 704);
  for (let i = 0; i < 5200; i++) {
    c.fillStyle = i % 2 ? "rgba(48,38,36,.16)" : "rgba(168,150,142,.14)";
    c.fillRect((i * 397) % 1024, (i * 211 + ((i * 17) % 13)) % 704, 2, 2);
  }
  c.strokeStyle = c.fillStyle = "#231c1b";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (const [text, size, y] of inscription) {
    c.font = `600 ${size}px Palatino, "Palatino Linotype", Georgia, serif`;
    c.fillText(text, 512, y, 900);
  }
  // State arms on the left, Harvard's three books on the right.
  c.lineWidth = 4;
  shield(c, 92, 86, 62);
  c.lineWidth = 3;
  c.strokeRect(84, 58, 16, 46);
  c.lineWidth = 4;
  shield(c, 926, 92, 92);
  c.font = "600 20px Georgia, serif";
  for (const [text, x, y] of [["VE", 904, 74], ["RI", 948, 74], ["TAS", 926, 112]]) {
    c.lineWidth = 2;
    c.strokeRect(x - 18, y - 14, 36, 28);
    c.fillText(text, x, y + 1);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
const TABLETS = [
  { s: 448, o: LEFT - 1.5, face: -1 }, // Cambridge end, downstream walk
  { s: 52, o: RIGHT + 1.5, face: 1 }, // Boston end, upstream walk
];
function tablet({ group, solid: { block }, skin, g }, { s, o, face }, map) {
  const h = g(s);
  // Stepped granite on a low brick base, with a shallow gable above.
  block(s, o, h - 1, h + 1.7, 15, 2.2, brick);
  block(s, o, h + 1.7, h + 4, 14.6, 2, granite);
  block(s, o, h + 4, h + 6.2, 10.6, 2, granite);
  block(s, o, h + 6.2, h + 7, 11, 2.3, 0x9da19e);
  for (const z of [o - 1.15, o + 1.15])
    skin.quad([s - 5.5, h + 7, z], [s + 5.5, h + 7, z], [s, h + 8.2, z], [s, h + 8.2, z], 0x9da19e);
  for (const end of [-5.5, 5.5]) skin.quad([s + end, h + 7, o - 1.15], [s + end, h + 7, o + 1.15], [s, h + 8.2, o + 1.15], [s, h + 8.2, o - 1.15], 0xa6aaa7);
  const plate = new T.Mesh(
    new T.PlaneGeometry(6.2, 4.26),
    new T.MeshLambertMaterial(map ? { map } : { color: 0x75625b }),
  );
  plate.name = "Eliot Bridge tablet";
  plate.position.set(s, h + 4, -(o + face * 1.06));
  plate.rotation.y = face > 0 ? Math.PI : 0;
  group.add(plate);
}

// A red paw print stencilled on the upstream coping: a broad pad, four toes
// and the letters BEAR arched over them.
export const pawMarks = [
  { x: 124, y: 178, w: 48, h: 29, turn: -0.12 }, // Pad
  { x: 60, y: 146, w: 19, h: 13, turn: 0.4 },
  { x: 92, y: 118, w: 14, h: 17, turn: -0.4 },
  { x: 143, y: 111, w: 14, h: 18, turn: 0 },
  { x: 184, y: 130, w: 12, h: 19, turn: 0.25 },
];
// mterwiesch, 2026-12-27, CC BY 4.0. The record and original are at
// evidence/records/eliot-bridge-paw.json and evidence/photos/eliot-bridge-paw.jpg.
// Isolate the contributor's paint by chroma and rotate into coping coordinates.
// The unpainted right side supplies the surrounding granite. The scale and
// location along the coping remain estimates, as in walk/ELIOT-BRIDGE.md.
export function pawSurface(g, fallback, photograph) {
  const finish = new T.MeshLambertMaterial({ map: fallback, transparent: true, depthWrite: false });
  const width = photograph ? 16 : 0.95, depth = photograph ? 1.88 : 0.95;
  const plane = new T.PlaneGeometry(width, depth);
  const mark = new T.Mesh(plane, finish);
  mark.name = "Eliot Bridge paw print";
  mark.position.set(236, g(236) + (photograph ? 3.506 : 3.53), -(RIGHT + (photograph ? 0.7 : 0.6)));
  mark.rotation.set(-Math.PI / 2, 0, Math.PI);
  if (!photograph) return mark;
  // Follow the slight rise toward station 250. Keep the whole stone patch
  // just above the surveyed top, on the existing two triangles.
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, g(236 - pos.getX(i)) - g(236));
  plane.computeVertexNormals();
  mark.receiveShadow = true;
  mark.userData.credit = "Eliot Bridge paw · mterwiesch · CC BY 4.0 · cropped, rotated and masked";
  finish.customProgramCacheKey = () => "eliot-bear-1";
  finish.onBeforeCompile = shader => {
    shader.uniforms.bearPhoto = { value: photograph };
    shader.fragmentShader = "uniform sampler2D bearPhoto;\n" +
      shader.fragmentShader.replace("#include <map_fragment>", `
        vec2 coping = (vMapUv - .5) * vec2(16.,1.88);
        vec2 pawFt = coping - vec2(0.,.1);
        if (textureSize(bearPhoto,0).x < 2) {
          // The prior illustration remains available while loading.
          diffuseColor *= texture2D(map,clamp(pawFt/.95+.5,vec2(0.),vec2(1.)));
        } else {
          // Pixel coordinates on an 850 px wide copy of the original.
          vec2 px = vec2(291.,332.) + mat2(.93,-.368,-.368,-.93) * (pawFt * vec2(349.,382.));
          vec3 paint = texture2D(bearPhoto,vec2(px.x/850.,1.-px.y/824.5)).rgb;
          float ink = smoothstep(.016,.067,paint.r-1.68*paint.g);
          ink *= 1.-smoothstep(.37,.45,length(pawFt));
          vec2 stone = abs(fract(coping*vec2(.55,.28)+vec2(.21,.28))-.5)*2.;
          vec3 grain = texture2D(bearPhoto,vec2(.625,.07)+stone*vec2(.35,.83)).rgb;
          vec2 chips = mat2(.75,-.66,.66,.75)*coping;
          chips = abs(fract(chips*vec2(.72,.32)+vec2(.31,.34))-.5)*2.;
          grain = mix(grain,texture2D(bearPhoto,vec2(.61,.14)+chips*vec2(.33,.78)).rgb,.38);
          diffuseColor.rgb *= mix(grain*vec3(.90,.86,.79),paint,ink);
          diffuseColor.a *= 1.-smoothstep(5.,8.,abs(coping.x));
        }
      `);
  };
  return mark;
}

function paw({ group, g }) {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  c.fillStyle = "#7d2f2c";
  for (const { x, y, w, h, turn } of pawMarks) {
    c.beginPath();
    c.ellipse(x, y, w, h, turn, 0, 7);
    c.fill();
  }
  c.font = "900 50px Arial, sans-serif";
  c.textAlign = "center";
  "BEAR".split("").forEach((letter, i) => {
    c.save();
    c.translate(124, 178);
    c.rotate((i - 1.5) * 0.46);
    c.fillText(letter, 0, -94);
    c.restore();
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const photo = summerPreview ? photoTexture("../../evidence/photos/eliot-bridge-paw.jpg") : null;
  group.add(pawSurface(g, map, photo));
}

// Tall green posts in the median with one flat bar carrying two lamps.
function lamp({ rod, beam }, g, s) {
  const o = 16.5,
    h = g(s) + 1;
  rod([s, h, o], [s, h + 3, o], 1, green);
  rod([s, h + 3, o], [s, h + 27, o], 0.5, green);
  beam([s, h + 26.4, o - 9], [s, h + 26.4, o + 9], 0.35, 0.35, green);
  beam([s, h + 22, o - 2], [s, h + 22, o + 2], 0.2, 0.2, green);
  for (const side of [-1, 1]) beam([s, h + 26.1, o + side * 6.8], [s, h + 26.1, o + side * 9.4], 0.95, 0.35, 0x59655f);
}

function draw(kit) {
  const { solid, skin, paint, g, ground } = kit,
    { from, to } = eliot;
  const up = (h) => (s) => g(s) + h;
  const faces = [RIGHT, LEFT];
  // Roadways, median and walks.
  skin.strip(from, to, RIGHT, LEFT, up(-0.05), up(-0.05), 0x4c4e51);
  for (const [a, b] of [[RIGHT + 1.4, -13], [49.5, LEFT - 1.4]]) {
    skin.strip(from, to, a, b, up(0.5), up(0.5), 0xaaa9a4);
    const curb = a < 0 ? b : a;
    skin.strip(from, to, curb, curb, up(-0.05), up(0.5), 0x8d8c87);
  }
  run(solid, g, from + 10, to - 60, 16.5, 0, 2.7, 1.5, concrete);
  const line = (o, color, w = 0.35) => paint.strip(from, to, o - w / 2, o + w / 2, up(0.03), up(0.03), color, 12);
  for (const o of [-10.5, 13.2, 19.8, 47]) line(o, o === 13.2 || o === 19.8 ? 0xc99a3c : 0xe4e2da);
  for (const o of [1.4, 33.4])
    for (let s = from; s < to - 10; s += 40) paint.strip(s, s + 10, o - 0.17, o + 0.17, up(0.03), up(0.03), 0xe4e2da);

  const all = [...arches, ...tunnels];
  vaults(skin, { g, arches, faces, ring: 2, wall: brick, stones: [stone, stone, stoneDark], under: 0x3d3a37, top: 1.6 });
  vaults(skin, { g, arches: tunnels, faces, ring: 1.4, wall: brick, stones: [brickDark, brick], under: 0x5b5751, top: 1.6 });
  // Upright sides of the path tunnel, in pale concrete.
  for (const { a, b, foot } of tunnels)
    for (const s of [a, b]) skin.quad([s, 1, RIGHT], [s, foot, RIGHT], [s, foot, LEFT], [s, 1, LEFT], 0xa9a69c);
  const stops = [from, ...all.sort((p, q) => p.a - q.a).flatMap(({ a, b }) => [a, b]), to];
  for (const o of faces) {
    const out = o < 0 ? -1 : 1;
    for (let i = 0; i < stops.length; i += 2) {
      const wet = stops[i] > 100 && stops[i + 1] < 395;
      wall(skin, g, stops[i], stops[i + 1], o, wet ? () => -4 : (s, p) => ground(s, p + out * 3) - 2, brick, 1.6);
    }
    // Pale footing along the approaches, then belt, parapet and coping.
    for (const [a, b] of [[20, 72], [88, 121], [381, 419], [435, 470]])
      wall(skin, (s) => Math.min(g(s) - 1, ground(s, o + out * 4) + 3.2), a, b, o + out * 0.25, () => -3, concrete);
    run(solid, g, from, to, o, -0.3, 0.2, 1.7, brickDark);
    run(solid, g, from, to, o - out * 0.7, 0, 2.5, 1.4, brick);
    run(solid, g, from, to, o - out * 0.7, 2.5, 3.5, 1.9, cap, 8);
    // Weathered timber rail bracketed over the coping.
    addBarrier(kit.group, [[from, o - out * 0.8], [to, o - out * 0.8]], 2.4, 4.34, g);
    run(solid, g, from + 6, to - 6, o - out * 1.75, 3.35, 3.75, 0.45, timber, 12);
    for (let s = from + 6; s < to - 6; s += 9) {
      const h = g(s);
      solid.block(s, o - out * 1.75, h + 2.2, h + 3.7, 0.45, 0.35, timber);
      solid.beam([s, h + 3.62, o - out * 1.75], [s, h + 3.62, o + out * 0.4], 0.35, 0.3, timber);
      solid.block(s, o + out * 0.35, h + 3.5, h + 4.6, 0.4, 0.4, timber);
      solid.rod([s, h + 4.3, o + out * 0.35], [Math.min(to, s + 9), g(s + 9) + 4.3, o + out * 0.35], 0.08, 0x6d4634);
    }
    // Piers project a little and carry a tall pale panel.
    for (const s of [204, 298]) {
      const h = g(s);
      solid.block(s, o + out * 0.7, -4, 3.4, 12.6, 2.6, stone);
      solid.block(s, o + out * 0.5, 3.4, h + 1, 8, 1.6, brick);
      solid.block(s, o + out * 1.36, h - 8.4, h - 1.6, 2.7, 0.3, stone);
      solid.block(s, o + out * 0.5, h + 1, h + 1.6, 9, 2, brickDark);
    }
    for (const s of [116, 386]) {
      solid.block(s, o + out * 0.5, -4, 3.4, 10, 2.2, stone);
      solid.block(s, o + out * 0.4, 3.4, g(s) + 1, 7, 1.4, brick);
    }
  }
  // Ribs across each river vault, seen from the bank and from boats.
  for (const { a, b, foot, crown } of arches)
    for (let o = RIGHT + 7; o < LEFT - 4; o += 9)
      for (let i = 0; i < 16; i++) {
        const at = (k) => {
          const t = (Math.PI * k) / 16;
          return [(a + b) / 2 - ((b - a) / 2) * Math.cos(t), foot + (crown - foot) * Math.sin(t) - 0.4, o];
        };
        solid.beam(at(i), at(i + 1), 1, 0.9, 0x2f2c2a);
      }
  for (const s of [20, 130, 250, 370, 480]) lamp(solid, g, s);
  const map = tabletMap();
  paw(kit);
  for (const t of TABLETS) tablet(kit, t, map);
}

export const eliotBridge = (scene, terrain) => eliot.build(scene, terrain, draw);
