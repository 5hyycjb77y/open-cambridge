// Weld Boathouse, 971 Memorial Drive: tan stucco with stepped red brick
// quoins, red doors and sash, tile roofs, copper dormers and a carved stone
// crest. The 2010 City solid gives walls and roofs. Looks follow photographs of
// December 27, 2026. Sources and estimates are in walk/weld-boathouse.md.
import { arc, disk, stroke } from "./district-stonework.mjs";

import { photoDetails, photoPen } from "./district-weld-photos.mjs";

export const studies = {
  5365: {
    id: "437-11",
    photoDetails,
    sourceDate: "2010-04-14",
    sourcePeak: 63.014,
    sourceHeight: 57.6,
    name: "Weld Boathouse",
    kind: "stucco",
    tone: 0xa89a7b,
    use: "civic",
    floors: 2,
    bearing: 351,
    frontWidth: 33.5,
    section: true,
    upper: true,
    blank: true,
    seams: true,
    minH: 5,
    roof: 0x874038,
  },
};

const stucco = 0xa89a7b,
  brick = 0x6e4038,
  brickLight = 0x7a4a40,
  red = 0x92402e,
  deep = 0x6c2e22,
  stone = 0xcbc4b3,
  shade = 0xa8a190,
  pale = 0xdad4c6,
  copper = 0x62ab92,
  copperDark = 0x4b8a76,
  pipe = 0x4c6058,
  tile = 0x874038,
  dark = 0x25292b,
  iron = 0x2a2c2e,
  blind = 0xe4e6e4;
const FLOOR = 2.4;
const near = (f) => f.dist < (f.mobile ? 150 : 260);

// Brick blocks of alternating width up one edge of a wall.
function quoins(p, x, side, from, to, wide = 4.2) {
  for (let y = from, i = 0; y < to - 0.4; y += 1.75, i++) {
    const w = i % 2 ? wide * 0.66 : wide,
      h = Math.min(1.66, to - y);
    p.box(x + (side * w) / 2, y, 0.13, w, h, 0.34, i % 2 ? brick : brickLight);
    if (h > .9) p.weld?.face("masonry", x + side*w/2, y, .312, w, h);
  }
}

function plinth(p, x, w, z = 0.12) {
  p.box(x, 0, z, w, 3.6, 0.36, brick);
  p.box(x, 0, z + 0.12, w, 1, 0.4, 0x8e897b);
}

function sash(f, p, x, y, w, h, white = false) {
  p.box(x, y - 0.2, 0.1, w + 1, h + 0.7, 0.3, red);
  if (white) p.box(x, y, 0.28, w - 0.2, h, 0.06, blind);
  else p.glass(x, y, 0.28, w - 0.2, h, 0);
  p.box(x, y + h / 2 - 0.12, 0.34, w, 0.26, 0.12, red);
  if (near(f)) {
    for (const k of [-1, 0, 1]) p.box(x + (k * w) / 4, y, 0.33, 0.1, h, 0.08, red);
    for (const k of [0.25, 0.75]) p.box(x, y + h * k, 0.33, w, 0.1, 0.08, red);
  }
  p.box(x, y - 0.75, 0.3, w + 1.7, 0.55, 0.7, stone);
}

// Flat brick lintel with a flared stone keystone.
function lintel(p, x, y, w) {
  p.form([[x - w / 2 - 0.4, y], [x + w / 2 + 0.4, y], [x + w / 2 + 1.1, y + 1.5], [x - w / 2 - 1.1, y + 1.5]], 0.22, brick, "wall");
  p.form([[x - 0.55, y - 0.1], [x + 0.55, y - 0.1], [x + 0.95, y + 2.4], [x - 0.95, y + 2.4]], 0.42, stone, "wall");
}

// Glazed double doors under a fanlight, in a toothed brick arch.
export function archDoor(f, p, x, y, w, spring, { solid = 0.32, sill = true, z = 0 } = {}) {
  const r = w / 2,
    s = y + spring;
  for (let k = y, i = 0; k < s; k += 1.7, i++) {
    const t = i % 2 ? 1 : 1.9;
    for (const e of [-1, 1]) p.box(x + e * (r + t / 2), k, z + 0.13, t, Math.min(1.62, s - k), 0.34, i % 2 ? brick : brickLight);
  }
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = (Math.PI * i) / N,
      b = (Math.PI * (i + 1)) / N,
      t = i % 2 ? 1.1 : 1.9;
    const q = (g, m) => [x + m * Math.cos(g), s + m * Math.sin(g)];
    p.form([q(a, r), q(a, r + t), q(b, r + t), q(b, r)], z + 0.32, i % 2 ? brick : brickLight, "wall");
  }
  p.form([...arc(x, s, r, r, 16), [x - r, y], [x + r, y]], z + 0.24, red, "wall");
  p.form(arc(x, s + 0.15, r - 0.55, r - 0.55, 14), z + 0.31, dark, "wall");
  const g = spring * (1 - solid) - 0.5;
  for (const e of [-1, 1]) p.glass(x + (e * (r - 0.35)) / 2, y + spring * solid, z + 0.34, r - 0.95, g, 0);
  p.box(x, s - 0.35, z + 0.34, w - 0.3, 0.5, 0.2, red);
  if (near(f)) {
    for (let i = 1; i < 6; i++) {
      const a = (Math.PI * i) / 6;
      stroke(p, x, s + 0.15, x + (r - 0.5) * Math.cos(a), s + 0.15 + (r - 0.5) * Math.sin(a), z + 0.36, 0.1, red);
    }
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 8,
        b = (Math.PI * (i + 1)) / 8,
        m = (r - 0.55) * 0.55;
      stroke(p, x + m * Math.cos(a), s + 0.15 + m * Math.sin(a), x + m * Math.cos(b), s + 0.15 + m * Math.sin(b), z + 0.36, 0.1, red);
    }
    for (const e of [-1, 1]) {
      p.box(x + (e * (r - 0.35)) / 2, y + spring * solid, z + 0.4, 0.1, g, 0.08, red);
      for (const k of [0.34, 0.67]) p.box(x + (e * (r - 0.35)) / 2, y + spring * solid + g * k, z + 0.4, r - 0.95, 0.1, 0.08, red);
    }
    p.box(x, y, z + 0.4, 0.22, spring - 0.3, 0.14, deep);
  }
  p.form([[x - 0.5, s + r - 0.3], [x + 0.5, s + r - 0.3], [x + 0.95, s + r + 2.3], [x - 0.95, s + r + 2.3]], z + 0.5, stone, "wall");
  if (p.weld) {
    p.weld.face("key", x, s+r-.3, z+.515, 1, 2.6, 1.9);
    if (solid > .2) {
      // Keep the animated panes, rails and centre stile in front of the wood.
      p.weld.face("panels", x, y, z+.29, w-.15, spring*solid-.02);
      for (const e of [-1,1]) p.weld.face("frame", x+e*(r-.15), y, z+.325, .28, spring-.36);
    }
  }
  if (sill) p.box(x, y - 0.6, z + 0.5, w + 1.6, 0.6, 1.3, stone);
}

// Plaster frieze, dark gutter and the shadow line of the tiles.
function eaves(p, x, w, h) {
  p.box(x, h - 2.7, 0.1, w, 0.35, 0.36, shade);
  p.box(x, h - 0.9, 0.6, w + 1.2, 0.55, 1.3, 0x4a3532);
  p.box(x, h - 0.4, 0.85, w + 1.7, 0.45, 1.8, 0x5a3531);
}

function downspout(f, p, x, h) {
  p.box(x, h - 4.6, 0.6, 1.5, 1.4, 0.9, copper);
  p.box(x, h - 4.9, 0.6, 1.1, 0.4, 0.7, copperDark);
  p.box(x, 1, 0.55, 0.42, h - 5.6, 0.42, pipe);
  for (const y of [6, 13, 20]) if (y < h - 7) p.box(x, y, 0.5, 0.9, 0.5, 0.5, copper);
  if (f.fine && f.dist < 90) p.sign(x, h - 3.9, 1.08, 1.2, 0.8, "1906", null, 0x2d5547);
}

function pavilion(f, p, river) {
  const { w, h } = f,
    x = w / 2;
  if (!river) plinth(p, x, w);
  else p.box(x, 0, 0.12, w, 1.6, 0.36, stone);
  const y = river ? 1.2 : FLOOR;
  for (const k of [-1, 1]) quoins(p, x - (k * w) / 2, k, river ? 1.6 : 3.6, h - 2.8, 5);
  archDoor(f, p, x, y, 6.2, 7.7);
  sash(f, p, x, 20.2, 4.9, 8.2, !river);
  eaves(p, x, w, h);
}

function wing(f, p, river) {
  const { w, h } = f,
    x = w / 2,
    outer = river === (f.X < -2720) ? 0 : w;
  if (!river) plinth(p, x, w);
  else p.box(x, 0, 0.12, w, 1.6, 0.36, stone);
  quoins(p, outer, outer ? -1 : 1, river ? 1.6 : 3.6, h - 2.8, 5);
  for (const k of [-1, 1]) archDoor(f, p, x + k * w * 0.235, river ? 1.2 : FLOOR, 6.2, 7.7);
  eaves(p, x, w, h);
}

// Three arched windows between pairs of quoins, with a smaller window under a
// brick panel at each end.
function flank(f, p) {
  const { w, h } = f,
    x = w / 2;
  plinth(p, x, w);
  for (const k of [-1, 1]) {
    quoins(p, x - (k * w) / 2, k, 3.6, h - 2.8, 5);
    quoins(p, x + k * 22.5, -k, 3.6, h - 2.8, 3.4);
    const a = x + k * 29.8;
    sash(f, p, a, 5, 3.6, 7.2);
    lintel(p, a, 12.7, 4);
    for (const [q, r, m, n] of [[0, 15.4, 5.4, 0.55], [0, 17.8, 5.4, 0.55], [-2.45, 15.4, 0.55, 2.9], [2.45, 15.4, 0.55, 2.9]]) p.box(a + q, r, 0.14, m, n, 0.32, brick);
  }
  for (const k of [-1, 0, 1]) archDoor(f, p, x + k * 13.6, 4.2, 6, 5.9, { solid: 0.08 });
  eaves(p, x, w, h);
}

// Carved stone: a galley's prow in a scallop shell, with scrolls and dolphins.
export function crest(p, x, y) {
  p.box(x, y, 0.5, 17, 0.7, 2.6, stone);
  p.box(x, y + 0.7, 0.4, 15.6, 1.9, 2, stone);
  for (let i = -7; i <= 7; i++) p.column(x + i * 0.98, y + 0.9 - (i % 2 ? 0.1 : 0.45), 1.45, 0.62, 1.5, i % 2 ? pale : shade);
  // Shell with a scalloped rim.
  const rim = [];
  for (let i = 0; i <= 44; i++) {
    const a = -0.35 + ((Math.PI + 0.7) * i) / 44,
      r = 4 + 0.24 * Math.abs(Math.sin((a + 0.35) * 4.6 * 1.25));
    rim.push([x + r * Math.cos(a), y + 6.8 + r * 0.98 * Math.sin(a)]);
  }
  p.form(rim, 0.55, pale, "wall");
  p.form(rim.map(([a, b]) => [x + (a - x) * 0.86, y + 6.8 + (b - y - 6.8) * 0.86]), 0.62, 0x918b7d, "wall");
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 10;
    stroke(p, x, y + 5, x + 3.3 * Math.cos(a), y + 6.8 + 3.3 * Math.sin(a), 0.7, 0.16, stone);
  }
  // Hull seen from the bow, with planks that meet at the stem.
  const hull = [[x - 3.1, y + 3.4], [x - 2.2, y + 2.6], [x + 2.2, y + 2.6], [x + 3.1, y + 3.4], [x + 2.4, y + 5.6], [x + 1.1, y + 7.5], [x + 0.7, y + 8.8], [x - 0.7, y + 8.8], [x - 1.1, y + 7.5], [x - 2.4, y + 5.6]];
  p.form(hull, 1.25, pale, "wall");
  for (let i = -4; i <= 4; i++) {
    if (!i) continue;
    stroke(p, x + i * 0.14, y + 8.6, x + i * 0.46, y + 5.7, 1.33, 0.1, 0x8d8779);
    stroke(p, x + i * 0.46, y + 5.7, x + i * 0.6, y + 2.8, 1.33, 0.1, 0x8d8779);
  }
  p.box(x, y + 2.6, 1.5, 0.42, 6.6, 0.5, stone);
  disk(p, x, y + 9.1, 1.7, 0.72, stone, 16);
  disk(p, x, y + 9.1, 1.78, 0.36, 0x8d8779, 12);
  for (const k of [-1, 1]) {
    // Oars reach down to each side of the hull.
    for (const o of [0, 0.7]) stroke(p, x + k * (1.6 + o), y + 6.4, x + k * (4.6 + o), y + 2.9, 1.1, 0.34, stone);
    // Upper scrolls, garlands and lower volutes.
    for (const [a, b, r, z] of [[4.5, 10, 1.35, 0.9], [6.6, 4.1, 1.45, 0.9]]) {
      disk(p, x + k * a, y + b, z, r, stone, 20);
      disk(p, x + k * a, y + b, z + 0.1, r * 0.72, shade, 16);
      disk(p, x + k * a, y + b, z + 0.18, r * 0.46, pale, 14);
      disk(p, x + k * a, y + b, z + 0.26, r * 0.2, 0x8d8779, 8);
    }
    p.form([[x + k * 4.2, y + 3], [x + k * 6.6, y + 3], [x + k * 5.6, y + 6.2], [x + k * 5.7, y + 9.4], [x + k * 3.8, y + 9.2]], 0.7, stone, "wall");
    for (let i = 0; i < 5; i++) disk(p, x + k * (4.75 + 0.18 * (i % 2)), y + 4.4 + i * 1, 1, 0.62 - i * 0.03, i % 2 ? shade : pale, 10);
    // Dolphin.
    disk(p, x + k * 1.9, y + 3.2, 1.55, 0.85, stone, 14);
    p.form([[x + k * 2.2, y + 3.9], [x + k * 2.4, y + 2.6], [x + k * 4.3, y + 3]], 1.5, stone, "wall");
  }
  // Acorn finial.
  p.box(x, y + 10.4, 0.5, 3.4, 0.8, 1.6, stone);
  p.column(x, y + 11.2, 0.5, 2.1, 1.2, stone);
  for (const [o, r] of [[12.4, 1.5], [12.8, 1.85], [13.3, 1.95], [13.8, 1.7], [14.2, 1.1]]) p.column(x, y + o, 0.5, r, 0.5, pale);
}

function doorcase(f, p, x) {
  const y = FLOOR;
  p.box(x, y, 0.3, 7.4, 10.4, 0.5, stone);
  p.box(x, y, 0.5, 4.3, 9.5, 0.3, red);
  p.glass(x, y + 7.9, 0.68, 3.7, 1.3, 0);
  p.glass(x, y + 4, 0.68, 2.6, 2.9, 0);
  p.weld?.face("entry", x, y, .665, 4.28, 3.99);
  p.weld?.face("fanlight", x, y+7.9, .695, 3.7, 1.3);
  p.weld?.face("pediment", x, y+9.96, 2.08, 10.76, 5.32);
  for (const k of [-1, 1]) {
    p.box(x + k * 3.6, y, 1.1, 1.8, 0.8, 1.7, stone);
    p.column(x + k * 3.6, y + 0.8, 1.1, 1.25, 8.1, pale);
    if (f.fine) for (let i = 1; i < 6; i++) p.column(x + k * 3.6, y + 0.8 + i * 1.35, 1.1, 1.29, 0.08, shade);
    p.box(x + k * 3.6, y + 8.9, 1.1, 1.6, 1.1, 1.6, stone);
    p.weld?.face("capital", x+k*3.6, y+8.54, 1.92, 1.32, 1.43, 1.78);
    // Globe lamps on black brackets.
    p.box(x + k * 5.6, y + 5.8, 0.9, 0.24, 2.6, 0.24, iron);
    p.box(x + k * 5.6, y + 7, 0.5, 0.2, 0.2, 1, iron);
    for (const [o, r] of [[8.3, 0.7], [8.55, 1.1], [8.85, 1.2], [9.15, 1.1], [9.4, 0.7]]) p.column(x + k * 5.6, y + o, 0.9, r, 0.3, 0xf6f3ea);
  }
  p.box(x, y + 10, 0.9, 9.4, 1.3, 2, stone);
  p.box(x, y + 11.3, 1.1, 10.6, 0.5, 2.6, pale);
  const top = arc(x, y + 11.4, 5.4, 3.5, 18, 0.12, Math.PI - 0.12);
  p.form(top, 0.9, shade, "wall");
  for (let i = 1; i < top.length; i++) stroke(p, ...top[i - 1], ...top[i], 1.7, 0.6, pale);
  // Shield between carved fruit.
  p.form([[x - 1.1, y + 15], [x + 1.1, y + 15], [x + 1.3, y + 13], [x, y + 11.6], [x - 1.3, y + 13]], 1.8, pale, "wall");
  p.form([[x - 0.7, y + 14.5], [x + 0.7, y + 14.5], [x + 0.8, y + 13.1], [x, y + 12.3], [x - 0.8, y + 13.1]], 1.86, shade, "wall");
  if (near(f))
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) disk(p, x + k * (1.7 + i * 0.45), y + 12.3 + (i % 3) * 0.42, 1.3, 0.38, i % 2 ? pale : stone, 9);
}

function terrace(f, p, x) {
  const W = 58;
  p.box(x, -2, 8, W, 2 + FLOOR - 0.5, 14.6, 0x94907f);
  for (const k of [-1, 1]) p.box(x + k * 17.5, FLOOR - 0.5, 8, 23, 0.14, 14, 0x9a5140);
  p.box(x, FLOOR - 0.5, 8, 12, 0.13, 14.6, 0x8d8a80);
  for (let i = 0; i < 4; i++) p.box(x, -2, 15.6 + i * 1.15, W - 8, 2 + FLOOR - 0.5 - (i + 1) * 0.5, 1.2, i % 2 ? 0xa39f8e : 0x9b9786);
  for (const k of [-1, 1]) {
    const a = x + k * (W / 2 - 1.8);
    p.box(a, -2, 17.4, 4.6, 6.1, 4.6, 0xaaa491);
    p.box(a, 4.1, 17.4, 5.2, 0.6, 5.2, stone);
    p.box(a, -2, 9, 1.6, 5.4, 12.4, 0xaaa491);
    p.box(a, 3.4, 9, 2, 0.5, 12.4, stone);
    for (const [y, r, h] of [[4.7, 1.9, 0.3], [5, 0.9, 0.8], [5.8, 1.6, 0.5], [6.3, 2.5, 0.6], [6.9, 2.9, 2], [8.9, 3.6, 0.3]]) p.column(a, y, 17.4, r, h, 0xeae7dc);
    for (let i = 0; i < 6; i++) p.column(a, 9.2 + i * 0.75, 17.4, 2.6 - i * 0.42, 0.78, i % 2 ? 0x2f5a35 : 0x376a3e);
    // Black handrails down the steps.
    const b = x + k * 6.5;
    for (const [z, y] of [[14.6, FLOOR - 0.5], [19.8, 0]]) p.box(b, y, z, 0.16, 2.9, 0.16, iron);
    p.form([[b, 4.6, 14.6], [b, 4.8, 14.6], [b, 2.9, 19.8], [b, 2.7, 19.8]], 0, iron, "side");
  }
}

// The middle of the street side: a brick-edged bay with the door and crest.
function centre(f, p) {
  const { w, h } = f,
    x = w / 2;
  plinth(p, x, w);
  for (const k of [-1, 1]) {
    const a = x + k * 12.3;
    sash(f, p, a, 5.4, 4.8, 7.8, true);
    lintel(p, a, 13.6, 5.4);
    disk(p, a, 17, 0.18, 2.2, 0xc3b9a3, 24);
    disk(p, a, 17, 0.24, 1.75, 0xb2a78f, 22);
    disk(p, a, 16.6, 0.4, 0.75, pale, 12);
    sash(f, p, a, 20.6, 4.9, 8.2, true);
    downspout(f, p, x + k * 16, h);
    quoins(p, x + k * 7.8, -k, 3.6, h - 4.6, 4);
    p.box(x + k * 5.6, h - 6.6, 0.5, 1.8, 2, 0.5, stone);
    disk(p, x + k * 5.6, h - 5.6, 0.8, 0.62, shade, 14);
    disk(p, x + k * 5.6, h - 5.6, 0.86, 0.36, stone, 12);
  }
  sash(f, p, x, 20.6, 4.6, 7.8, true);
  doorcase(f, p, x);
  p.box(x, h - 4.4, 0.5, 16.4, 1.5, 1.2, stone);
  for (let i = -5; i <= 5; i++) p.box(x + i * 1.45, h - 2.9, 1.2, 0.7, 0.8, 1.6, shade);
  p.box(x, h - 2.1, 1.1, 18, 1.2, 2.8, stone);
  p.box(x, h - 0.9, 1.3, 19, 0.6, 3.4, pale);
  for (const k of [-1, 1]) p.box(x + k * 13.2, h - 0.8, 0.8, 7.2, 0.8, 1.7, 0x5a3531);
  crest(p, x, h - 0.3);
  p.weld?.face("relief", x, h-.15, 1.81, 17.6, 14.8);
  p.box(x - 8.6, 7.1, 0.2, 1.75, 3, 0.4, iron);
  p.sign(x - 8.6, 8.1, 0.5, 1.6, 0.7, "WELD", iron, 0xf2efe6);
  p.sign(x - 8.6, 7.5, 0.5, 1.6, 0.45, "BOATHOUSE", iron, 0xf2efe6);
  p.sign(x + 8.6, 9, 0.16, 1.4, 0.8, "971", null, 0x2e2a26);
  p.sign(x + 8.6, 8.3, 0.16, 1.7, 0.45, "MEMORIAL DRIVE", null, 0x2e2a26);
  terrace(f, p, x);
  gables(f, p);
  finials(f, p);
}

// Local feet to this frame: x along the wall, z out from it.
const local = (f, X, Y, y) => [(X - f.X) * f.u + (Y - f.Y) * f.v, y, (X - f.X) * f.v - (Y - f.Y) * f.u];

// Half-round windows in the two end gables. The City solid slopes these faces
// back 10 ft to the ridge. The photographs show upright walls, so each gable
// stands at the foot of that slope with its roof carried out to meet it.
export const gableEnds = [
  { at: [-2779.8, -3139.6], out: [-0.9877, -0.1564] },
  { at: [-2658.4, -3120.4], out: [0.9877, 0.1564] },
];
function gables(f, p) {
  for (const { at: [X, Y], out: [m, n] } of gableEnds) {
    const point = (o, y, d) => local(f, X - n * o + m * d, Y + m * o + n * d, y);
    const y = 30,
      half = 20,
      peak = 50.2;
    for (const k of [-1, 1]) p.form([point(k * half, y, 0), point(0, peak, 0.4), point(0, peak, -11)], 0, tile, "wall");
    p.form([point(-half, y, 0), point(half, y, 0), point(0, peak, 0)], 0, stucco, "side");
    const ring = (r, d, color) => p.form(Array.from({ length: 21 }, (_, i) => point(r * Math.cos((Math.PI * i) / 20), y + 1.7 + r * Math.sin((Math.PI * i) / 20), d)), 0, color, "side");
    ring(7.4, 0.1, brick);
    ring(6.4, 0.18, red);
    ring(5.7, 0.24, dark);
    ring(2, 0.34, red);
    ring(1.4, 0.4, dark);
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10,
        c = Math.cos(a),
        s = Math.sin(a),
        t = i % 2 ? 0.12 : 0.24;
      const q = (r, k) => point(r * c - k * t * s, y + 1.7 + r * s + k * t * c, 0.36);
      p.form([q(1.8, -1), q(6, -1), q(6, 1), q(1.8, 1)], 0, red, "side");
    }
    p.form([point(-0.5, y + 7.9, 0.44), point(0.5, y + 7.9, 0.44), point(0.95, y + 10.4, 0.44), point(-0.95, y + 10.4, 0.44)], 0, stone, "side");
    for (const k of [-1, 1]) p.form([point(k * (half + 0.4), y, 0.5), point(0, peak + 0.4, 0.5), point(0, peak - 0.9, 0.5), point(k * (half - 1.4), y, 0.5)], 0, stone, "side");
  }
}

// Clay finials where the pavilion roofs peak.
function finials(f, p) {
  for (const [X, Y] of [[-2752.4, -3104.2], [-2691.9, -3094.6], [-2744.2, -3155.9], [-2683.7, -3146.3]]) {
    const [x, , z] = local(f, X, Y, 0);
    for (const [o, r, h] of [[52.4, 1, 0.7], [53.1, 0.6, 1], [54.1, 0.9, 0.6], [54.7, 0.5, 0.7]]) p.column(x, o, z, r, h, 0x9a5145);
  }
}

// Above the river balcony the upper rooms step back.
function overlook(f, p) {
  const { w } = f,
    x = w / 2;
  for (const k of [-1, 0, 1]) sash(f, p, x + k * 10.4, 0.7, k ? 4.6 : 5, k ? 7.6 : 8);
  eaves(p, x, w, f.h);
}

// The lower story between the river pavilions, with its balcony.
function riverfront(f, p) {
  const a = f.w,
    w = 34,
    x = a + w / 2;
  p.box(x, 0, 0.1, w, 21.4, 0.5, stucco);
  p.box(x, 0, 0.2, w, 1.6, 0.6, stone);
  for (const k of [-1.5, -0.5, 0.5, 1.5]) archDoor(f, p, x + k * 8.2, 1.2, 4.9, 8.2, { z: 0.34 });
  p.box(x, 20.6, 1.6, w + 1, 0.9, 4.4, 0x3b3a38);
  for (const y of [22.4, 24.6]) p.box(x, y, 3.6, w, 0.16, 0.16, iron);
  for (let i = 0; i <= 8; i++) p.box(x + (i / 8 - 0.5) * w, 21.4, 3.6, 0.24, 3.4, 0.24, iron);
  if (near(f)) for (let s = 0.4; s < w; s += 0.42) p.box(a + s, 21.6, 3.6, 0.07, 3, 0.07, iron);
}

function chimney(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, h - 2.6, 0.1, w + 0.5, 0.5, 0.5, brick);
  p.box(x, h - 2.1, 0.16, w + 0.9, 1.3, 0.6, brickLight);
  p.box(x, h - 0.8, 0.26, w + 1.3, 0.6, 0.8, brick);
  p.box(x, h - 0.2, 0.2, w + 0.8, 0.25, 0.7, shade);
}

function dormer(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, 0, 0.1, w + 0.2, h - 1.2, 0.3, copper);
  p.box(x, 0.6, 0.24, w - 1.3, h - 2.4, 0.2, red);
  p.glass(x, 0.9, 0.36, w - 1.9, h - 3, 0);
  if (f.fine) for (const k of [-1, 1]) p.box(x + k * (w - 1.9) / 6, 0.9, 0.42, 0.1, h - 3, 0.08, red);
  p.box(x, h / 2, 0.42, w - 2.4, 0.18, 0.1, red);
  p.box(x, h - 1.5, 0.4, w + 1, 0.5, 0.9, copper);
  p.form(arc(x, h - 1.1, w / 2 + 0.6, 2.1, 14), 0.4, copperDark, "wall");
  const top = arc(x, h - 1.1, w / 2 + 0.5, 2.2, 14);
  for (let i = 1; i < top.length; i++) stroke(p, ...top[i - 1], ...top[i], 0.7, 0.5, copper);
}

const faces = (f, bearing) => Math.abs(f.bearing - bearing) < 4;
export function draw(f, p) {
  if (f.row !== 5365) return false;
  const weld = photoPen(f);
  if (weld) p = { ...p, weld };
  const { w, h, base } = f,
    street = faces(f, 351),
    river = faces(f, 171);
  if (!base) {
    if (f.front) centre(f, p);
    else if (h > 30 && (street || river)) {
      pavilion(f, p, river);
      if (river && f.X < -2740) riverfront(f, p);
    } else if (street || river) wing(f, p, river);
    else flank(f, p);
  } else if (base > 47) chimney(f, p);
  else if (base > 34 && street && w > 7) return true; // The crest covers this block.
  else if (base > 34) dormer(f, p);
  else if (base > 20 && base < 23 && river) overlook(f, p);
  else if (w > 6) eaves(p, w / 2, w, h);
  weld?.finish();
  return true;
}
