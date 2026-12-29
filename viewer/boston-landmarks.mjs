// Boston landmarks drawn by hand. Places and heights come from the 2021 laser scan where it saw
// them, and from the sources in boston/README.md where they are newer. Details are simplified.
import * as T from "three";
import earcut from "earcut";
import { batch, hazy } from "./boston.mjs";
import { front } from "./boston-fronts.mjs";
import { graphics } from "./summer-preview.mjs";
import { kenmoreFrame, stadiumBay, stadiumField } from "./summer-river-landmarks.mjs";

const BLUE = 0x6f93a8, STEEL = 0xa7abac, WHITE = 0xe9e6de, LIME = 0xc7bda9, RUST = 0x8a4a38, GOLD = 0xe0aa32;

// A point inside each measured roof that a drawing below replaces.
export const REPLACED = [
  [4100, -10450], [4150, -10440], [4180, -10440], [4210, -10440], // WHOOP's corner of Kenmore Square
  [4354, -10410], [4385, -10400], [4420, -10390], // the building under the moved Citgo sign
  [8028, -11180], // Prudential Tower
  [10520, -10200], // the old John Hancock building
  [2440, -10170], // BU's stacked tower, half built when the scan was flown
  [12990, -7010], // State House
  [-3951, -4200], // Harvard Stadium
  [15166, -8268], // Winthrop Center, still rising when the scan was flown
];

const tau = 2 * Math.PI;

export function kit(b) {
  const quad = (p, normal, hex, glass, uv) => {
    for (const i of [0, 1, 2, 0, 2, 3]) b.add(...p[i], normal, hex, glass, ...(uv ? uv[i] : [0, 0]));
  };
  const face = (p, hex) => {
    const [a, c, d] = p.map((q) => new T.Vector3(...q)), n = c.clone().sub(a).cross(d.clone().sub(a)).normalize().toArray();
    quad(p.length === 3 ? [...p, p[2]] : p, n, hex, false);
  };
  // An upright block over any outline: [x, y, x, y ...] counterclockwise, from height a to height c.
  const prism = (ring, a, c, hex, { glass = false, windows = true, roof = 0x8d8c88, bay = 8.5, floor = 12.5, style = 0 } = {}) => {
    b.profile?.(style, Math.abs(Math.sin(ring[0] + ring[1])));
    const n = ring.length / 2;
    let area = 0;
    for (let i = 0; i < n; i++) area += ring[2 * i] * ring[2 * ((i + 1) % n) + 1] - ring[2 * ((i + 1) % n)] * ring[2 * i + 1];
    if (area < 0) ring = Array.from({ length: n }, (_, i) => [ring[2 * (n - 1 - i)], ring[2 * (n - 1 - i) + 1]]).flat();
    for (let i = 0; i < n; i++) {
      const x = ring[2 * i], y = ring[2 * i + 1], u = ring[2 * ((i + 1) % n)], v = ring[2 * ((i + 1) % n) + 1], l = Math.hypot(u - x, v - y);
      if (l < 0.1) continue;
      const w = Math.max(1, Math.round(l / bay)), h = Math.max(1, Math.round((c - a) / floor));
      quad([[x, a, -y], [u, a, -v], [u, c, -v], [x, c, -y]], [(v - y) / l, 0, (u - x) / l], hex, glass, windows ? [[0, 0], [w, 0], [w, h], [0, h]] : null);
    }
    const ix = earcut(ring);
    for (let i = 0; i < ix.length; i += 3) {
      const [p, q, r] = [ix[i], ix[i + 1], ix[i + 2]].map((k) => [ring[2 * k], c, -ring[2 * k + 1]]);
      const left = (q[0] - p[0]) * (p[2] - r[2]) - (r[0] - p[0]) * (p[2] - q[2]) > 0;
      for (const k of left ? [p, q, r] : [p, r, q]) b.add(...k, [0, 1, 0], roof, false, 0, 0);
    }
  };
  // A rectangle turned by `turn` radians from east.
  const rect = (x, y, w, d, turn = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    return [[-w, -d], [w, -d], [w, d], [-w, d]].flatMap(([a, e]) => [x + (a * c - e * s) / 2, y + (a * s + e * c) / 2]);
  };
  const round = (x, y, r, n = 16) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(tau * i / n), y + r * Math.sin(tau * i / n)]).flat();
  // A solid of revolution from [radius, height] pairs, bottom to top.
  const turned = (x, y, line, hex, n = 16) => {
    for (let i = 0; i + 1 < line.length; i++)
      for (let k = 0; k < n; k++) {
        const [r, h] = line[i], [s, g] = line[i + 1], a = tau * k / n, c = tau * (k + 1) / n;
        face([[x + r * Math.cos(a), h, -y - r * Math.sin(a)], [x + r * Math.cos(c), h, -y - r * Math.sin(c)],
          [x + s * Math.cos(c), g, -y - s * Math.sin(c)], [x + s * Math.cos(a), g, -y - s * Math.sin(a)]].filter((p, j, q) => j < 2 || s > 0.01 || j === 2), hex);
      }
  };
  // A straight bar between two points, for cables and frames.
  const bar = (p, q, w, hex) => {
    const a = new T.Vector3(...p), c = new T.Vector3(...q), along = c.clone().sub(a).normalize();
    const side = new T.Vector3(0, 1, 0).cross(along).lengthSq() > 0.01 ? new T.Vector3(0, 1, 0).cross(along).normalize() : new T.Vector3(1, 0, 0), lift = along.clone().cross(side);
    const ends = [a, c].map((e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => e.clone().addScaledVector(side, s * w / 2).addScaledVector(lift, t * w / 2).toArray()));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, m = side.clone().multiplyScalar([0, 1, 0, -1][i]).addScaledVector(lift, [-1, 0, 1, 0][i]);
      quad([ends[0][i], ends[0][j], ends[1][j], ends[1][i]], m.toArray(), hex, false);
    }
  };
  return { prism, rect, round, turned, face, bar };
}

// A flat sign from a canvas drawing. It keeps its own light after dark.
function sign(name, width, height, paint, { ppf = 8, glow = 1 } = {}) {
  let map = null;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * ppf);
    canvas.height = Math.round(height * ppf);
    const ctx = canvas.getContext("2d");
    ctx.scale(ppf, ppf);
    paint(ctx);
    map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
  }
  const mat = hazy(new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.3, color: new T.Color(glow, glow, glow) }), "sign");
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), mat);
  mesh.name = name;
  return mesh;
}
// Put a sign at x, y with its middle at height h, facing the compass direction (dx, dy).
function hang(group, mesh, x, y, h, dx, dy) {
  mesh.position.set(x, h, -y);
  mesh.rotation.y = Math.atan2(dx, -dy);
  group.add(mesh);
  return mesh;
}

function citgo(ctx) {
  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(0, 0, 60, 60);
  // The folded triangle: one bright face and one dark.
  ctx.fillStyle = "#e4232b";
  ctx.beginPath();
  ctx.moveTo(30, 4);
  ctx.lineTo(52, 41);
  ctx.lineTo(8, 41);
  ctx.fill();
  ctx.fillStyle = "#f36f2c";
  ctx.beginPath();
  ctx.moveTo(30, 4);
  ctx.lineTo(30, 28);
  ctx.lineTo(8, 41);
  ctx.fill();
  ctx.fillStyle = "#a81822";
  ctx.beginPath();
  ctx.moveTo(30, 28);
  ctx.lineTo(52, 41);
  ctx.lineTo(8, 41);
  ctx.fill();
  ctx.fillStyle = "#1c3f94";
  ctx.font = "900 15px Arial, Helvetica, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CITGO", 30, 56, 53);
}
const letters = (text, color, size, width, weight = 700) => (ctx) => {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, size * 0.62, width);
};

// Coarse details that remain legible from the basin. Each uses the
// existing survey position and roof height. Trim sizes are illustrative.
function prudential(k, x, y, turn, ground) {
  const c=Math.cos(turn), s=Math.sin(turn);
  const at=(a,d,h)=>[x+c*a-s*d,ground+h,-y-s*a-c*d];
  const band=(w,d,h,t,color)=>k.prism(k.rect(x,y,w,d,turn),ground+h,ground+h+t,color,
    { windows:false, roof:color });
  // Keep a dark reveal behind the existing lettering, and a pale line
  // above the observation deck to separate it from the service floors.
  band(180,176,667,25,0x353e45);
  band(184,180,697,4,0xd9d8d0);
  for (const a of [-87,87]) for (const d of [-85,85])
    k.bar(at(a,d,0),at(a,d,640),5,0xb8b9b4);
  for (const a of [-63,-32,0,32,63]) for (const side of [-1,1]) {
    k.bar(at(a,86*side,0),at(a,86*side,640),2,0x808686);
    k.bar(at(88*side,a,0),at(88*side,a,640),2,0x808686);
  }
  // Dark service bands interrupt the silver office-floor stripes.
  for (const h of [187, 359, 531]) {
    band(178,174,h,11,0x2b3236);
    band(179,175,h+11,2,0xb2b1a8);
  }
  // The main mast remains the highest point.
  for (const a of [-19,19]) {
    k.bar(at(a,0,749),at(0,0,821),3,STEEL);
    k.bar(at(a*2,19,749),at(a*2,19,783),2.5,STEEL);
  }
  for (const h of [766,794,820]) band(15,15,h,4,0x707676);
}

function clockHouse(k,x,y) {
  // A cornice, four dials and the ribs of the existing pyramidal cap.
  k.prism(k.rect(x,y,94,94),406,444,0xbab39f,{windows:false,roof:0x9c978a});
  k.prism(k.rect(x,y,96,96),444,453,0xc9c2ac,{windows:false,roof:0x9c978a});
  for (let i=0;i<4;i++) {
    const a=i*Math.PI/2, dx=Math.cos(a), dy=Math.sin(a);
    k.bar([x+46*dx,449,-y-46*dy],[x,512,-y],2,0xc8bd9e);
    const point=(u,v,d)=>[x+dx*d-dy*u,426+v,-y-dy*d-dx*u];
    const dial=(j,r)=>point(r*Math.cos(j*tau/16),r*Math.sin(j*tau/16),49);
    for (let j=0;j<16;j++) {
      k.face([dial(j,15),dial(j+1,15),dial(j+1,12),dial(j,12)],0x666565);
      k.face([point(0,0,49),dial(j,12),dial(j+1,12)],0xe8dfc7);
    }
    k.bar(point(-6,4,50),point(0,0,50),1.6,0x403d36);
    k.bar(point(0,0,50),point(5,8,50),1.6,0x403d36);
  }
}

export function* landmarks({ walls, groundAt, detailed = graphics === "full" }) {
  const group = new T.Group(), b = batch(detailed), k = kit(b), tops = [];
  group.name = "Boston landmarks";
  const block = (ring, a, c, hex, more) => {
    k.prism(ring, a, c, hex, more);
    tops.push([ring, c]);
  };

  // Kenmore Square. WHOOP fills the new eight-floor corner of Commonwealth Avenue and Deerfield Street.
  {
    const g = groundAt(4150, -10440), corner = [4062, -10419, 4082, -10474, 4090, -10492, 4110, -10505, 4172, -10507, 4225, -10501, 4261, -10497, 4218, -10382, 4157, -10390, 4096, -10404];
    block(corner, g - 6, g + 16, 0x33383b, { glass: true, bay: 16, floor: 22 });
    block(corner, g + 16, g + 108, 0xb9a992, { bay: 11, floor: 13, roof: 0x77787a });
    block(k.rect(4160, -10440, 90, 46, -0.05), g + 108, g + 122, 0x5d6265, { windows: false });
    const name = () => sign("WHOOP", 62, 14, letters("WHOOP", "#ffffff", 13, 62, 900));
    hang(group, name(), 4141, -10508.6, g + 101, 0, -1);
    hang(group, name(), 4069, -10443, g + 101, -0.94, -0.34);
    // The river side, where Cambridge can read it.
    hang(group, sign("WHOOP", 54, 13, letters("WHOOP", "#ffffff", 12, 54, 900)), 4188, -10385.2, g + 100, -0.13, 0.99);
    const next = [4337, -10361, 4375, -10465, 4439, -10441, 4401, -10338];
    block(next, g - 6, g + 90, 0xa88d76, { bay: 10, roof: 0x77787a });
    // The Citgo sign: 60 ft square on both faces. In 2026 it moved 120 ft east and 30 ft up.
    const x = 4390, y = -10402, base = 150, nx = 0.951, ny = 0.309;
    const board = sign("Citgo sign", 60, 60, citgo, { ppf: 10 });
    for (const s of [1, -1]) hang(group, s===1 ? board : board.clone(), x + 2.2 * s * nx, y + 2.2 * s * ny, base + 32, s * nx, s * ny);
    for (let i = -3; i <= 3; i++) {
      const px = x - ny * i * 9.5, py = y + nx * i * 9.5;
      k.bar([px, g + 88, -py], [px, base + 62, -py], 1.3, STEEL);
      if (i < 3) k.bar([px, g + 90, -py], [px - ny * 9.5, base, -(py + nx * 9.5)], 0.8, STEEL);
    }
    if (detailed) kenmoreFrame(k, x, y, nx, ny, base, g + 90);
    tops.push([k.rect(x, y, 10, 62, 0.314), base + 64]);
  }
  yield;

  // BU's Center for Computing & Data Sciences: 305 ft of stacked, shifted boxes in rust red.
  {
    const g = groundAt(2440, -10170), box = (x, y, w, d, a, c) => block(k.rect(x, y, w, d, -0.12), g + a, g + c, RUST, { bay: 6, roof: 0x9a958c, style: front.bronze });
    block(k.rect(2436, -10172, 176, 104, -0.12), g - 6, g + 18, 0x4b5559, { glass: true, bay: 14, floor: 18 });
    box(2424, -10168, 184, 112, 18, 76);
    box(2452, -10178, 128, 92, 76, 118);
    box(2434, -10166, 132, 104, 118, 160);
    box(2456, -10176, 112, 84, 160, 202);
    box(2438, -10168, 108, 92, 202, 244);
    box(2450, -10174, 98, 78, 244, 286);
    block(k.rect(2446, -10172, 60, 44, -0.12), g + 286, g + 305, 0x6d6f70, { windows: false });
  }

  // Back Bay's tall three. The new Hancock keeps its measured outline and only takes a clearer glass.
  {
    const g = 15, turn = 0.245, x = 8023, y = -11187;
    block(k.rect(x, y, 176, 172, turn), g, g + 712, detailed ? 0x677b83 : 0x9aa6a8,
      { bay: 5.5, floor: 13.5, glass: detailed, style: front.pru });
    if (detailed) prudential(k, x, y, turn, g);
    block(k.rect(x, y, 182, 178, turn), g + 640, g + 652, 0xc9c9c2, { windows: false });
    block(k.rect(x, y, 182, 178, turn), g + 700, g + 716, 0xc9c9c2, { windows: false });
    block(k.rect(x, y, 128, 124, turn), g + 716, g + 749, 0x7f898b, { bay: 9 });
    k.bar([x, g + 749, -y], [x, g + 905, -y], 4, STEEL);
    for (const [dx, dy] of [[-Math.sin(turn), Math.cos(turn)], [Math.cos(turn), Math.sin(turn)], [-Math.cos(turn), -Math.sin(turn)]])
      hang(group, sign("Prudential", 104, 15, letters("Prudential", "#f4f7f8", 15, 104), { ppf: 5 }), x + 92 * dx, y + 92 * dy, g + 681, dx, dy);
  }
  {
    // The old Hancock steps in to a pyramid and a weather beacon.
    const g = 13, x = 10560, y = -10200, turn = 0.3, step = (w, a, c) => block(k.rect(x, y, w, w * 0.94, turn), g + a, g + c, LIME, { bay: 9 });
    step(232, -6, 106);
    step(178, 106, 290);
    step(142, 290, 372);
    step(104, 372, 412);
    k.turned(x, y, [[70, g + 412], [9, g + 478]], 0x6f7f83, 4);
    k.turned(x, y, [[7, g + 478], [7, g + 492], [0, g + 497]], 0xc33a35, 8);
  }
  yield;

  // Beacon Hill: the State House and its gilded dome.
  {
    const g = 84, x = 13050, y = -7090, turn = -0.42, c = Math.cos(turn), s = Math.sin(turn), to = (a, d) => [x + a * c - d * s, y + a * s + d * c];
    block(k.rect(...to(0, 210), 210, 330, turn), g - 14, g + 74, 0xc4b27f, { bay: 12 });
    for (const e of [-1, 1]) block(k.rect(...to(165 * e, 20), 150, 92, turn), g - 14, g + 66, WHITE, { bay: 12 });
    block(k.rect(...to(0, 0), 176, 78, turn), g - 14, g + 62, 0x9d5142, { bay: 12 });
    for (let i = 0; i < 12; i++) k.turned(...to(-44 + i * 8, -44), [[1.8, g + 20], [1.6, g + 50]], WHITE, 6);
    k.prism(k.rect(...to(0, -42), 98, 12, turn), g + 50, g + 58, WHITE, { windows: false });
    k.turned(...to(0, 0), [[31, g + 62], [31, g + 82], [30, g + 84]], WHITE, 24);
    k.turned(...to(0, 0), [[29, g + 82], [28.4, g + 92], [25, g + 103], [18, g + 112], [9, g + 117], [5, g + 118]], GOLD, 24);
    k.turned(...to(0, 0), [[4.5, g + 117], [4.5, g + 130], [0, g + 141]], WHITE, 10);
    tops.push([k.round(...to(0, 0), 31, 12), g + 141]);
  }
  // The Custom House's pointed crown stands on its measured tower.
  k.turned(15828, -6815, [[46, 448], [0.02, 512]], detailed ? 0x536964 : 0x8d938e, 4);
  if (detailed) clockHouse(k,15828,-6815);

  // Harvard Stadium: a concrete horseshoe, open toward the river.
  {
    const g = 7, spine = [], x = -3951, y = -4128, turn = 1.19, c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i <= 6; i++) spine.push([270 - i * 57, 146, 0, 1]);
    for (let i = 1; i < 14; i++) spine.push([-72 - 146 * Math.sin(Math.PI * i / 14), 146 * Math.cos(Math.PI * i / 14), -Math.sin(Math.PI * i / 14), Math.cos(Math.PI * i / 14)]);
    for (let i = 6; i >= 0; i--) spine.push([270 - i * 57, -146, 0, -1]);
    const put = ([a, d, u, v], out, h) => { const p = a + u * out, q = d + v * out; return [x + p * c - q * s, g + h, -(y + p * s + q * c)]; };
    for (let i = 0; i + 1 < spine.length; i++) {
      const p = spine[i], q = spine[i + 1];
      if (detailed) {
        stadiumBay(k, put, p, q, i === 0, i + 2 === spine.length);
        continue;
      }
      for (let r = 0; r < 6; r++) k.face([put(p, r * 14, 6 + r * 7), put(p, r * 14 + 14, 13 + r * 7), put(q, r * 14 + 14, 13 + r * 7), put(q, r * 14, 6 + r * 7)], r % 2 ? 0xb3ada0 : 0xc2bcae);
      k.face([put(p, 84, 0), put(q, 84, 0), put(q, 84, 48), put(p, 84, 48)].reverse(), 0xa9a294);
      k.face([put(p, 0, 0), put(q, 0, 0), put(q, 0, 6), put(p, 0, 6)], 0xa9a294);
      k.face([put(p, 70, 48), put(q, 70, 48), put(q, 86, 54), put(p, 86, 54)], 0x8d8a80);
      k.face([put(p, 86, 54), put(q, 86, 54), put(q, 70, 48), put(p, 70, 48)], 0x8d8a80);
    }
    const f = (a, d) => [x + a * c - d * s, g + 1.2, -(y + a * s + d * c)];
    if (detailed) stadiumField(k, f);
    else {
      k.face([f(-180, -84), f(180, -84), f(180, 84), f(-180, 84)], 0x5f8a45);
      for (let i = -5; i <= 5; i++) k.face([f(i * 30 - 0.8, -80), f(i * 30 + 0.8, -80), f(i * 30 + 0.8, 80), f(i * 30 - 0.8, 80)].map((p) => [p[0], p[1] + 0.4, p[2]]), WHITE);
    }
  }
  // Baker Library's white cupola, the middle of the Business School's river front.
  k.prism(k.rect(-2745, -4705, 30, 30, 0.2), 60, 92, WHITE, { windows: false });
  k.turned(-2745, -4705, [[13, 92], [13, 112], [12, 114], [9, 123], [3, 128], [1.2, 129], [0.4, 150]], 0xd9d4c6, 12);
  yield;

  // The Zakim Bridge: two split towers, 745 ft apart, with cables down to the I-93 deck.
  {
    const x = 13010, y = -3215, ux = 0.652, uy = -0.758, at = (a, d, h) => [x + ux * a - uy * d, h, -(y + uy * a + ux * d)];
    for (let a = -900; a < 900; a += 100) {
      const rise = (e) => 62 - 26 * (e / 900) ** 2;
      k.face([at(a, -92, rise(a)), at(a + 100, -92, rise(a + 100)), at(a + 100, 92, rise(a + 100)), at(a, 92, rise(a))].reverse(), 0x6f7173);
      k.face([at(a, -92, rise(a)), at(a + 100, -92, rise(a + 100)), at(a + 100, 92, rise(a + 100)), at(a, 92, rise(a))], 0x6f7173);
      for (const e of [-92, 92]) k.bar(at(a, e, rise(a) - 3), at(a + 100, e, rise(a + 100) - 3), 8, 0xb9bab5);
    }
    for (const t of [-372, 372]) {
      for (const e of [-1, 1]) {
        k.bar(at(t, 62 * e, -6), at(t, 84 * e, 62), 14, WHITE);
        k.bar(at(t, 84 * e, 60), at(t, 6 * e, 214), 13, WHITE);
      }
      k.bar(at(t, 0, 206), at(t, 0, 300), 15, WHITE);
      k.bar(at(t, 0, 300), at(t, 0, 326), 6, WHITE);
      k.bar(at(t, -84, 58), at(t, 84, 58), 9, WHITE);
      for (let i = 1; i <= 14; i++) {
        const h = 200 + i * 6.6;
        for (const e of [-78, 78]) k.bar(at(t, 0, h), at(t + Math.sign(-t) * i * 25.5, e, 62), 0.9, 0xf2f2ee);
        k.bar(at(t, 0, h), at(t + Math.sign(t) * i * 24, 0, 58), 1.2, 0xf2f2ee);
      }
    }
  }
  // Newer than the scan: Winthrop Center, South Station Tower and Raffles, as plain glass.
  const tower = (x, y, w, d, turn, base, height, hex) => block(k.rect(x, y, w, d, turn), base - 6, base + height, hex, { glass: true, bay: 10, style: front.fins });
  tower(15188, -8290, 118, 210, -0.38, 15, 691, 0x7694a4);
  tower(15425, -9560, 118, 190, -0.35, 14, 677, 0x86a0ab);
  tower(10010, -10735, 76, 112, 0.3, 14, 430, 0x7f97a0);
  // The Hatch Shell's stage opens toward the lawn.
  {
    const x = 10392, y = -7478, g = 6;
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 12; i++) {
        const p = (j, e) => { const a = Math.PI * j / 12, rad = 50 - e * 6; return [x + 0.9 * (e * 8) + 0.43 * rad * Math.cos(a), g + 8 + rad * 0.86 * Math.sin(a), -(y + 0.43 * e * 8 - 0.9 * rad * Math.cos(a))]; };
        k.face([p(i, r), p(i + 1, r), p(i + 1, r + 1), p(i, r + 1)], 0xd8ccb2);
        k.face([p(i, r + 1), p(i + 1, r + 1), p(i + 1, r), p(i, r)], 0xc9bb9d);
      }
  }
  const mesh = b.mesh(walls);
  mesh.name = "Landmark buildings";
  group.add(mesh);
  group.userData.topAt = (x, y) => {
    let top = -Infinity;
    for (const [ring, height] of tops) {
      let hit = false;
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
        if (ring[i + 1] > y !== ring[j + 1] > y && x < ring[i] + (y - ring[i + 1]) * (ring[j] - ring[i]) / (ring[j + 1] - ring[i + 1])) hit = !hit;
      if (hit) top = Math.max(top, height);
    }
    return top;
  };
  return group;
}
