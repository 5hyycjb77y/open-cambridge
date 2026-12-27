// John F. Kennedy Park: the granite fountain with its engraved quotations, the
// planters, steps and seat walls around it, and two inscribed gate pillars. The
// City's wall lines give the plan. Heights, stone and wording follow
// photographs of December 27, 2026. What is measured and what is estimated is
// listed in walk/jfk-park.md.
import { batch, panel, paving } from "./place-kit.mjs";

// The middle of the basin. `along` runs beside the back wall to the right of
// someone who faces it, and `out` runs from that wall toward the river.
export const fountain = { x: -3003.5, y: -2562, along: [0.862, -0.507], out: [-0.507, -0.862] };
export const place = (s, t) => [
  fountain.x + fountain.along[0] * s + fountain.out[0] * t,
  fountain.y + fountain.along[1] * s + fountain.out[1] * t,
];
// Half the basin's width and depth at its rim, and the back walls behind it.
export const basin = { s: 8.3, t: 8, h: 2.7, floor: 1.9 };
export const back = { s: 10.2, near: -9, far: -15.3 };
export const pillars = [
  { name: "south", x: -2957.6, y: -2865.2, out: [-0.53, -0.848], fence: 10171 },
  { name: "west", x: -3300.4, y: -2419.5, out: [-0.45, -0.893], fence: 10113 },
];
// City wall lines that these solids replace, tenths of a foot.
export const walls = new Map([
  [2778, [-30214,-25422,-30342,-25616,-30370,-25601]],
  [3060, [-30051,-25438,-30087,-25415,-30116,-25459,-30080,-25483]],
  [3061, [-29883,-25871,-29865,-25882,-29751,-25708,-29771,-25692,-29733,-25630]],
  [3062, [-29867,-25548,-29823,-25576,-29855,-25624,-29898,-25597]],
  [4285, [-30039,-25438,-29871,-25543,-29904,-25597,-30075,-25491,-30039,-25438]],
  [4773, [-30262,-25426,-30356,-25585]],
  [6462, [-29921,-25598,-30000,-25721,-30009,-25727,-30017,-25725,-30143,-25649,-30146,-25642,-30144,-25631,-30064,-25506,-29921,-25598]],
]);
// Black metal fences in the photographs, on the City's lines.
export const fences = new Map([
  [10113, [-33012,-24182,-33151,-23918,-33470,-23331,-33480,-23306,-33476,-23290,-33456,-23263]],
  [10171, [-29546,-28670,-29254,-28864,-29070,-28975,-28699,-29181,-28627,-29151]],
]);
export const quotes = {
  front: ["When at some future date the high court of history sits in", "judgment on each one of us...our success or failure in whatever", "office we hold will be measured by the answers to four questions."],
  east: ["The enduring qualities of Massachusetts -", "the common threads woven by the Pilgrim and the Puritan,", "the fisherman and the farmer, the Yankee and the immigrant", "are an indelible part of my life, my convictions,", "my view of the past, and my hopes for the future."],
  west: ["Today the eyes of all people are truly upon us -", "and our governments, in every branch, at every level,", "national, state and local, must be as a city upon a hill -", "constructed and inhabited by men aware of their grave trust", "and their great responsibilities."],
};

const pink = 0xc9a98f,
  gold = 0xd0aa72,
  rust = 0xb57a45,
  pale = 0xbfb3a3,
  gray = 0xa3a4a1,
  bark = 0x4e4034,
  shadow = 0x33291f,
  iron = 0x1f2322;

// Speckled granite with a few dark veins.
function granite(c, w, h, base) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  let n = 7;
  for (let i = 0; i < 2600; i++) {
    n = (n * 73 + 41) % 65521;
    const x = n % w,
      y = (n * 31) % h;
    c.fillStyle = ["rgba(90,72,60,.2)", "rgba(255,236,210,.22)", "rgba(150,110,80,.2)"][n % 3];
    c.fillRect(x, y, 2 + (n % 3), 2);
  }
  c.strokeStyle = "rgba(84,72,66,.25)";
  c.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(w * (i / 6 + 0.1), 0);
    c.lineTo(w * (i / 6 - 0.08), h);
    c.stroke();
  }
}
const lettering = (lines, size, base = "#c6a184", options = {}) => (c, w, h) => {
  granite(c, w, h, base);
  if (options.stain) {
    const g = c.createLinearGradient(0, h * 0.35, 0, h);
    g.addColorStop(0, "rgba(176,110,52,0)");
    g.addColorStop(1, "rgba(176,104,44,.62)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  c.fillStyle = "#3b322c";
  c.textAlign = options.left ? "left" : "center";
  c.font = `${size}px Georgia,'Times New Roman',serif`;
  lines.forEach((line, i) => c.fillText(line, options.left ? 36 : w / 2, (options.top ?? 60) + i * size * 1.28, w - 60));
};

function slabs(c, w) {
  c.fillStyle = "#6f716f";
  c.fillRect(0, 0, w, w);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ["#a2a4a2", "#96999a", "#aeb0ad", "#9da09d"][(i * 5 + j * 3) % 4];
      c.fillRect(((i + (j % 2) * 0.5) * w) / 4 - w / 8 + 2, (j * w) / 8 + 2, w / 4 - 4, w / 8 - 4);
    }
}

function solids(b, z) {
  const q = (s, t, h) => [...place(s, t), z + h],
    ring = (s, t, S, T, h) => [q(s, t, h), q(S, t, h), q(S, T, h), q(s, T, h)],
    box = (s, t, S, T, h, H, color, cap) => b.loft(ring(s, t, S, T, h), ring(s, t, S, T, H), color, cap);
  const { s: W, t: D, h: H, floor } = basin;
  // Basin: outward-sloping stone walls below a rounded lip, with a paved floor.
  b.loft(ring(-W - 1.1, -D, W + 1.1, D + 1.1, -0.6), ring(-W, -D, W, D, floor), rust, 0x9d948a);
  for (const k of [-1, 1]) {
    b.loft([q(k * (W + 1.12), -D, -0.6), q(k * (W + 1.12), D + 1.1, -0.6), q(k * (W - 0.9), D + 1.1, -0.6), q(k * (W - 0.9), -D, -0.6)], [q(k * (W + 0.1), -D, H - 0.5), q(k * (W + 0.1), D, H - 0.5), q(k * (W - 0.7), D, H - 0.5), q(k * (W - 0.7), -D, H - 0.5)], pink);
    b.tube(q(k * (W - 0.35), -D, H - 0.5), q(k * (W - 0.35), D, H - 0.5), 0.5, gold, 0.5, 12);
  }
  b.loft([q(-W - 1.1, D + 1.1, -0.6), q(W + 1.1, D + 1.1, -0.6), q(W + 1.1, D - 1, -0.6), q(-W - 1.1, D - 1, -0.6)], [q(-W, D, H), q(W, D, H), q(W, D - 0.9, H), q(-W, D - 0.9, H)], pink);
  // Paving pattern on the basin floor: a round stone inside a crossed frame.
  const flat = (points, h, color) => b.flat(points.map(([s, t]) => q(s, t, h)), color);
  const f = floor + 0.02;
  for (let j = -7; j < 7; j++) for (let i = -7; i < 7; i++) if (Math.abs(i + 0.5) > 1.2 && Math.abs(j + 0.5) > 1.2) flat([[i + 0.06, j + 0.06], [i + 0.94, j + 0.06], [i + 0.94, j + 0.94], [i + 0.06, j + 0.94]], f, (i * 3 + j * 5 + 77) % 3 ? 0xb29c8c : 0xc0a895);
  flat(Array.from({ length: 28 }, (_, i) => [2.3 * Math.cos((i * Math.PI) / 14), 2.3 * Math.sin((i * Math.PI) / 14)]), f + 0.03, 0xaaa79f);
  flat(Array.from({ length: 28 }, (_, i) => [2.1 * Math.cos((i * Math.PI) / 14), 2.1 * Math.sin((i * Math.PI) / 14)]), f + 0.05, 0xb8b4aa);
  // Spout wall: thirteen holes, rust below them, and dark slots at its foot.
  const { s: L, near: N, far: F } = back;
  const profile = (t, T, h, top, color) => {
    // Stone with shoulders that slope down at each end.
    const side = (d) => [q(-L, d, -0.6), q(L, d, -0.6), q(L, d, h * 0.45), q(L - top, d, h), q(top - L, d, h), q(-L, d, h * 0.45)];
    b.quad(side(t), color);
    b.quad(side(T), color);
    const [A, B] = [side(t), side(T)];
    for (let i = 1; i < 6; i++) b.quad([A[i], A[(i + 1) % 6], B[(i + 1) % 6], B[i]], i === 2 || i === 4 ? 0xb29a83 : 0xd9bb8c);
  };
  // The face stands above the basin floor.
  profile(N + 0.9, N - 1.1, 4.9, 1.9, gold);
  profile(F + 1.3, F, 6.3, 2.4, 0xd6b47c);
  b.loft(ring(-L + 1.5, F + 1.3, L - 1.5, N - 1.1, 3.7), ring(-L + 1.5, F + 1.3, L - 1.5, N - 1.1, 4), 0x5d5647, 0x4b4a40);
  for (let i = -6; i <= 6; i++) {
    const s = i * 1.02,
      e = N + 0.93;
    b.quad([q(s - 0.13, e, 4.1), q(s + 0.13, e, 4.1), q(s + 0.22, e, floor + 0.7), q(s - 0.22, e, floor + 0.7)], 0xa66a3a);
    b.quad(Array.from({ length: 10 }, (_, k) => q(s + 0.15 * Math.cos((k * Math.PI) / 5), e + 0.03, 4.15 + 0.15 * Math.sin((k * Math.PI) / 5))), shadow);
  }
  b.quad([q(-7.6, N + 0.92, floor), q(7.6, N + 0.92, floor), q(7.6, N + 0.92, floor + 0.7), q(-7.6, N + 0.92, floor + 0.7)], rust);
  for (let i = -3; i <= 3; i++) b.quad([q(i * 2.1 - 0.75, N + 0.96, floor + 0.05), q(i * 2.1 + 0.75, N + 0.96, floor + 0.05), q(i * 2.1 + 0.75, N + 0.96, floor + 0.4), q(i * 2.1 - 0.75, N + 0.96, floor + 0.4)], shadow);
  for (const k of [-1, 1]) {
    const at = (a, c) => [Math.min(k * a, k * c), Math.max(k * a, k * c)];
    // Planter beside the back wall.
    let [l, r] = at(10.2, 15.2);
    box(l, -14.6, r, -9.2, -0.6, 3, pink, pale);
    box(l + 0.6, -14, r - 0.6, -9.8, 2.9, 3.05, bark);
    // Granite steps up to the landing behind the fountain.
    [l, r] = at(15.2, 25.2);
    for (let i = 0; i < 5; i++) box(l, -14.8, r, -9.6 - i * 1.05, -0.6, 0.36 * (i + 1), i % 2 ? 0x9da09f : gray, 0xb1b3b0);
    b.flat([[l, -14.8], [r, -14.8], [r, -34], [l, -34]].map(([s, t]) => q(s, t, t < -20 ? -0.2 : 1.8)), 0xbdb8aa);
    // Long seat wall that turns outward at its end.
    [l, r] = at(25.2, 26.7);
    box(l, -14.8, r, 14.4, -0.6, 2.9, pink, pale);
    [l, r] = at(25.2, 30);
    box(l, 14.4, r, 16, -0.6, 2.9, pink, pale);
    [l, r] = at(26.7, 30);
    box(l, -12, r, 14.4, -0.6, 0.9, bark, 0x5a4a3b);
  }
}

function pillar(b, { x, y, out: [u, v], name, fence }, ground, parts) {
  const z = ground(x, y),
    dir = [-v, u],
    at = (a, d, h) => [x + dir[0] * a + u * d, y + dir[1] * a + v * d, z + h];
  const foot = (w, d, h) => [[-w, d], [w, d], [w, -d], [-w, -d]].map(([a, e]) => at(a, e, h));
  b.loft(foot(1.5, 1.2, -0.6), foot(1.5, 1.2, 1.9), 0xc9ad93, 0xcdb59f);
  b.loft(foot(1.5, 1.2, 1.9), foot(1.22, 0.95, 2.2), 0xcdb59f);
  // The top slopes toward the park.
  b.loft(foot(1.22, 0.95, 2.2), [at(-1.22, 0.95, 9.9), at(1.22, 0.95, 9.9), at(1.22, -0.95, 9.4), at(-1.22, -0.95, 9.4)], 0xc6a68c, 0xa99a8c);
  const face = (d, paint, tag) => {
    const c = at(0, d * 0.98, 5.9),
      s = Math.sign(d);
    parts.push(panel(tag, c, [u * s, v * s], 2.3, 7.2, [400, 1252], paint));
  };
  const words = (lines, size, from) => (c, w, h) => {
    lettering(lines, size, "#c4a58d", { top: from, left: true })(c, w, h);
    c.strokeStyle = "rgba(80,66,58,.6)";
    c.lineWidth = 3;
    c.strokeRect(12, 12, w - 24, h - 24);
  };
  if (name === "south") {
    face(1, (c, w, h) => {
      lettering(["John", "Fitzgerald", "Kennedy", "Park"], 54, "#c9a88e", { top: 440 })(c, w, h);
      // The state shield, simplified.
      c.strokeStyle = "#5b4c42";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(w / 2, 270, 78, 0, 7);
      c.stroke();
      c.beginPath();
      c.moveTo(w / 2 - 42, 224);
      c.lineTo(w / 2 + 42, 224);
      c.lineTo(w / 2 + 38, 288);
      c.lineTo(w / 2, 324);
      c.lineTo(w / 2 - 38, 288);
      c.closePath();
      c.stroke();
      c.fillStyle = "#4a3e36";
      c.font = "30px Georgia,serif";
      ["Commonwealth", "of Massachusetts", "", "Metropolitan", "District", "Commission"].forEach((t, i) => c.fillText(t, w / 2, 980 + i * 38));
    }, "JFK Park gate pillar, name");
    face(-1, words(["The men who", "create power make an", "indispensable contri-", "bution to the Nation's", "greatness, but the men", "who question power", "make a contribution", "just as indispensable,", "especially when that", "questioning is dis-", "interested, for they", "determine whether we", "use power or power", "uses us."], 33, 250), "JFK Park gate pillar, quotation");
  } else {
    face(-1, words(["Let us once", "again awaken our", "American revolution", "until it guides the", "struggle of people", "everywhere - not", "with an imperialism", "of force or fear -", "but with the rule of", "courage and freedom", "and hope for the", "future of man."], 36, 270), "JFK Park west pillar, quotation");
    // The other side's wording is not legible enough to copy.
    face(1, (c, w, h) => {
      words([], 30, 0)(c, w, h);
      c.fillStyle = "#6b5a4e";
      for (let i = 0; i < 12; i++) c.fillRect(40, 250 + i * 44, w - 90 - ((i * 53) % 70), 7);
    }, "JFK Park west pillar, second side");
  }
  // Black pickets curve down from the pillar and follow the City's fence line.
  const line = fences.get(fence);
  for (let i = 2, gone = 0; i < line.length; i += 2) {
    const [X, Y, P, Q] = [line[i - 2] / 10, line[i - 1] / 10, line[i] / 10, line[i + 1] / 10],
      l = Math.hypot(P - X, Q - Y),
      point = (a, h) => {
        const [e, n] = [X + ((P - X) * a) / l, Y + ((Q - Y) * a) / l];
        return [e, n, ground(e, n) + h - 0.4];
      },
      dip = (a) => 1.6 * Math.min(1, (gone + a) / 4);
    for (let a = 0.35; a < l; a += 0.5) b.tube(point(a, 0), point(a, 5.2 - dip(a)), 0.045, iron, 0.045, 3);
    const n = Math.max(1, Math.round(l / 4));
    for (let k = 0; k < n; k++) for (const [h, m] of [[4.7, 1], [4.2, 1], [0.6, 0]]) b.tube(point((k * l) / n, h - m * dip((k * l) / n)), point(((k + 1) * l) / n, h - m * dip(((k + 1) * l) / n)), 0.06, iron, 0.06, 4);
    for (let a = 4; a < l; a += 8) b.tube(point(a, -0.3), point(a, 4.1), 0.14, iron, 0.14, 5);
    gone += l;
  }
}

// Drawn, and its City wall lines hidden, only within this range.
export const nearPark = (x, y) => Math.hypot(x - fountain.x, y - fountain.y) <= 900;

export function jfkPark(group, x, y, terrain) {
  if (!nearPark(x, y)) return;
  const ground = (a, b) => terrain.elevationAt(a, b) + 0.4,
    z = ground(fountain.x, fountain.y),
    b = batch(),
    parts = [];
  const rows = Array.from({ length: 11 }, (_, j) => Array.from({ length: 13 }, (_, i) => place(-25.2 + i * 4.2, -9.6 + j * 2.6)));
  parts.push(paving("JFK Park fountain terrace", rows, ground, 0.16, 9, slabs, gray));
  solids(b, z);
  const { s: W, t: D, h: H } = basin,
    slope = Math.atan2(1.1, H + 0.2);
  // Engraved quotations lie on the sloping outer faces.
  const engraved = (name, s, t, out, w, lines) => {
    const m = panel(name, [...place(s, t), z + H / 2 - 0.12], out, w, 2.75, [1600, 270], lettering(lines, lines.length > 4 ? 34 : 48, "#c49f80", { stain: true, top: lines.length > 4 ? 48 : 84 }));
    m.rotation.order = "YXZ";
    m.rotation.x = -slope;
    parts.push(m);
  };
  const { along: [u, v], out } = fountain;
  engraved("JFK Park quotation, river side", 0, D + 0.62, out, 2 * W + 0.4, quotes.front);
  engraved("JFK Park quotation, west side", -W - 0.68, 0.2, [-u, -v], 2 * D, quotes.west);
  engraved("JFK Park quotation, east side", W + 0.68, 0.2, [u, v], 2 * D, quotes.east);
  const plate = (s, t, w, h, lines, tag) => parts.push(panel(tag, [...place(s, t), z + 1.6], out, w, h, [900, 520], lettering(lines, 50, "#cbab92", { top: 110 })));
  plate(12.7, -9.15, 4.6, 2.6, ["John Fitzgerald Kennedy", "from an Address to the Massachusetts Legislature", "January 9, 1961, Eleven Days Prior", "to His Inauguration as President of the United States"], "JFK Park planter inscription, address");
  plate(-12.7, -9.15, 4.6, 2.6, ["John Fitzgerald Kennedy", "Born May 29, 1917", "35th President of the United States", "January 20, 1961 - November 22, 1963"], "JFK Park planter inscription, dates");
  for (const p of pillars) pillar(b, p, ground, parts);
  parts.push(b.mesh("JFK Park fountain and pillars"));
  group.add(...parts);
}
