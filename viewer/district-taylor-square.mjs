// Taylor Square Firehouse, 113 Garden Street. The 2010 City solid gives the
// walls, the parapet and the corner tower with its hipped roof. A photograph
// of December 27, 2026 gives the brickwork, doors and windows. Sources and
// estimates are in walk/taylor-square-firehouse.md.
import { archTrim, arched } from "./district-stonework.mjs";
import { centres, ledge, pair, white } from "./district-harvard-stone.mjs";

export const studies = {
  11030: {
    id: "170-1",
    sourceDate: "2010-04-14",
    sourcePeak: 56.198,
    sourceHeight: 56.2,
    name: "Taylor Square Firehouse",
    kind: "brick",
    tone: 0x9a4a38,
    use: "civic",
    floors: 2,
    bearing: 133.8,
    frontWidth: 57.7,
    section: true,
    upper: true,
    blank: true,
    roof: 0x4a5254,
  },
};

const brick = 0x9a4a38,
  deep = 0x7c382b,
  proud = 0xa85440,
  tan = 0xcdb691,
  coping = 0x413b37,
  copper = 0x5f9180,
  black = 0x1f2325;
// Heights in feet above the apron. The side parapets meet the surveyed top.
export const bays = [11, 28.85, 46.7];
const spring = 8.4,
  radius = 5.2,
  sill = 19.4,
  head = 26.1,
  eave = 30.4,
  parapet = 35.2;
const near = (f) => f.dist < (f.mobile ? 200 : 380);

function diamond(p, x, y, r, z) {
  p.form([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], z, tan);
}

// A white sash with six small panes above and below its meeting rail.
function sash(f, p, x, y, w, h, out = 0) {
  p.box(x, y - 0.2, 0.1 + out, w + 0.44, h + 0.4, 0.2, white);
  p.glass(x, y, 0.23 + out, w, h);
  if (!near(f)) return;
  p.box(x, y + h * 0.49, 0.26 + out, w, 0.2, 0.1, white);
  for (const k of pair) p.box(x + (k * w) / 6, y, 0.25 + out, 0.08, h, 0.06, white);
  for (const t of [0.25, 0.74]) p.box(x, y + h * t, 0.25 + out, w, 0.08, 0.06, white);
}

function lantern(p, x, y) {
  p.box(x, y + 0.2, 0.55, 0.14, 0.14, 1.1, black);
  p.box(x, y + 0.6, 1.1, 0.62, 1.05, 0.62, 0xd8cda8);
  p.box(x, y + 0.45, 1.1, 0.74, 0.16, 0.74, black);
  p.box(x, y + 1.65, 1.1, 0.8, 0.18, 0.8, black);
  p.box(x, y + 1.83, 1.1, 0.4, 0.3, 0.4, black);
  for (const k of pair) for (const z of [0.8, 1.4]) p.box(x + k * 0.31, y + 0.6, z, 0.08, 1.05, 0.08, black);
}

// Two scrolled white brackets under the eaves.
function brackets(f, p, x, y, out = 2.2) {
  p.box(x, y + 2.5, out / 2, 2.3, 0.5, out, white);
  if (!near(f)) return;
  for (const k of pair) {
    p.box(x + k * 0.72, y + 1.5, out * 0.36, 0.5, 1, out * 0.72, white);
    p.box(x + k * 0.72, y, 0.35, 0.5, 1.5, 0.7, white);
    p.box(x + k * 0.72, y - 0.7, 0.2, 0.62, 0.7, 0.4, deep);
  }
}

function cornice(f, p, w, y = eave) {
  const x = w / 2;
  p.box(x, y, 1.35, w + 2.6, 0.65, 2.7, white);
  p.box(x, y + 0.65, 1.35, w + 2.9, 0.4, 3, coping);
  p.box(x, y - 0.75, 0.2, w, 0.75, 0.4, white);
  if (!near(f)) return;
  const n = Math.max(2, Math.round(w / 2.4));
  for (const a of centres(n, x, w / n)) p.box(a, y - 0.4, 1.1, 0.5, 0.4, 2.2, white);
}

function door(f, p, x) {
  // Raised brick rings, stepped at the outer edge.
  archTrim(p, x, spring, 0.3, radius, radius, 1.5, brick);
  archTrim(p, x, spring, 0.42, radius + 1.5, radius + 1.5, 0.55, proud);
  if (near(f) && !f.mobile)
    for (let i = 0; i <= 26; i++) {
      const a = (Math.PI * i) / 26,
        r = radius + 2.4;
      p.box(x + r * Math.cos(a), spring + r * Math.sin(a) - 0.22, 0.3, 0.45, 0.45, 0.6, i % 2 ? deep : proud, a);
    }
  for (const k of pair) {
    const s = x + k * (radius + 1.78);
    p.box(s, 5.6, 0.24, 0.55, spring - 5.6, 0.48, proud);
    p.box(s, 5, 0.18, 1.3, 0.6, 0.36, deep);
    p.box(x + k * (radius + 0.12), 0, 0.3, 0.36, spring, 0.34, white);
  }
  archTrim(p, x, spring, 0.47, radius, radius, 0.3, white);
  arched(p, x, spring, 0.12, radius, radius, 0, 0x252b2d);
  p.glass(x, 0.15, 0.2, radius * 2 - 0.3, spring - 0.2, 4);
  // The glazed overhead door: five panes across and seven rows.
  const at = (y) => (y <= spring ? radius : Math.sqrt(Math.max(0, radius ** 2 - (y - spring) ** 2)));
  for (let i = 0; i < 7; i++) {
    const y = i * 1.93;
    p.box(x, y, 0.3, 2 * at(y + 0.1), i ? 0.17 : 0.5, 0.16, white);
  }
  for (const s of [-3.12, -1.04, 1.04, 3.12])
    p.box(x + s, 0, 0.29, 0.15, spring + Math.sqrt(radius ** 2 - s * s) - 0.1, 0.14, white);
  p.box(x, 14, 0.8, 0.9, 0.6, 1.3, 0x8d8980);
}

function front(f, p) {
  const { w } = f,
    x = w / 2;
  p.box(x, 0, 0.12, w, 1.1, 0.3, tan);
  // A pale base remains only between the doors.
  for (const b of bays) door(f, p, b);
  for (const [i, s] of [2.1, 19.92, 37.78, w - 2.1].entries()) {
    p.box(s, 1.1, 0.12, 3.1, eave - 1.8, 0.24, brick);
    for (const k of pair) p.box(s + k * 1.55, 15.6, 0.2, 0.22, 13.6, 0.4, deep);
    brackets(f, p, s, 27.6);
    lantern(p, s, 9.6);
    if (i === 1 || i === 2) {
      sash(f, p, s, sill, 1.45, head - sill, 0.14);
      p.box(s, sill - 0.75, 0.3, 2, 0.5, 0.6, tan);
    }
    if (near(f)) p.box(s, 16.5, 0.3, 1.5, 1, 0.12, deep);
  }
  for (const b of bays) {
    for (const s of centres(3, b, 3.25)) sash(f, p, s, sill, 2.8, head - sill);
    p.box(b, sill - 0.85, 0.42, 12, 0.65, 0.85, tan);
    p.box(b, head + 0.25, 0.14, 10.6, 1.05, 0.28, deep);
    for (const k of pair) p.box(b + k * 5.25, head + 0.2, 0.22, 1.05, 1.15, 0.44, tan);
    if (near(f)) for (const s of centres(8, b, 1.62)) diamond(p, s, 17.6, 0.55, 0.16);
  }
  cornice(f, p, w);
  // Brick parapet with a raised centre over the middle bay.
  const half = 10.9,
    top = parapet + 3.4;
  p.box(x, parapet, -0.5, half * 2, 3.4, 1.4, brick);
  p.box(x, top, -0.5, half * 2 + 0.5, 0.45, 1.9, coping);
  for (const k of pair) {
    const side = x + k * (half + (x - half) / 2);
    p.box(side, parapet, -0.4, x - half, 0.4, 1.7, coping);
    p.form(Array.from({ length: 9 }, (_, i) => [x + k * (half - 2) + 1.1 * Math.cos((i * Math.PI) / 8), top + 0.3 + 0.95 * Math.sin((i * Math.PI) / 8)]), 0.3, coping);
    p.form([[x + k * 8.8 - 0.95, top - 0.75], [x + k * 8.8 + 0.95, top - 0.75], [x + k * 8.8, top - 2.9]], 0.24, tan);
  }
  if (!near(f)) return;
  for (const y of [top - 2.6, top - 0.85]) p.box(x, y, 0.24, 13.4, 0.16, 0.12, deep);
  for (const s of centres(7, x, 1.75)) diamond(p, s, top - 1.65, 0.62, 0.25);
  for (const k of pair) for (const y of [top - 2.5, top - 1.3]) p.box(x + k * 6.6, y, 0.24, 0.5, 0.5, 0.12, tan);
}

// The open hose tower: brick corners, paired white columns, dark inside.
function tower(f, p) {
  const { w, h } = f,
    x = w / 2,
    // Heights count from the foot of this piece of wall.
    at = (y) => y - f.base,
    low = at(37.5),
    top = h - 1.2;
  if (top - low < 5) return;
  p.box(x, low, 0.02, w - 3.6, top - low, 0.16, 0x1b1f21);
  p.box(x, low - 0.5, 0.25, w - 3, 0.5, 0.8, white);
  for (const k of pair) {
    p.column(x + k * (w / 2 - 2.5), low, 0.3, 0.85, top - low, white);
    p.box(x + k * (w / 2 - 2.5), top - 0.5, 0.3, 1.2, 0.5, 1.1, white);
    brackets(f, p, x + k * (w / 2 - 0.9), top - 1.9, 1.7);
  }
  p.box(x, top, 0.3, w, 0.6, 0.8, white);
  p.box(x, h - 0.6, 1, w + 4, 0.6, 2.4, white);
}

function finial(f, p) {
  // Centre of the surveyed tower, measured from its street face.
  const x = f.w / 2,
    z = -7.2,
    y = 54.7;
  p.column(x, y, z, 1.5, 0.6, copper);
  p.column(x, y + 0.6, z, 0.6, 0.8, copper);
  p.column(x, y + 1.4, z, 1.1, 0.9, copper);
  p.column(x, y + 2.3, z, 0.4, 1.6, copper);
  p.column(x, y + 3.9, z, 0.12, 2.6, copper);
}

// Flags hang still. The dark one carries no emblem here.
function flagpole(p, x, z) {
  p.column(x, 0, z, 1.3, 0.7, 0xb9b8b1);
  p.column(x, 0, z, 0.62, 46, 0xd9dbda);
  p.column(x, 46, z, 0.95, 0.9, 0xb18d3f);
  for (let i = 0; i < 9; i++) p.box(x + 0.75, 34.6 + i * 0.72, z, 1.1, 0.72, 0.18, i % 2 ? 0xe9e4da : 0xa8323a);
  p.box(x + 0.7, 41.1, z, 1, 2.6, 0.2, 0x2a3a62);
  p.box(x + 0.7, 28.4, z, 1, 5.6, 0.18, 0x20262b);
}

function side(f, p) {
  const { w, h, base } = f,
    x = w / 2;
  if (h > 34 && !base) {
    cornice(f, p, w);
    p.box(x, parapet - 0.1, -0.3, w, 0.4, 1.6, coping);
    if (w < 8) return;
    const n = Math.max(1, Math.round(w / 11));
    for (const a of centres(n, x, w / n)) {
      sash(f, p, a, sill, 3, head - sill);
      p.box(a, sill - 0.6, 0.3, 4, 0.5, 0.6, tan);
      sash(f, p, a, 3.6, 3, 6.4);
      p.box(a, 3, 0.3, 4, 0.5, 0.6, tan);
    }
    return;
  }
  if (h < 12 || w < 8) return;
  if (!base) {
    const n = Math.max(1, Math.round(w / 9));
    for (const a of centres(n, x, w / n)) sash(f, p, a, 4, 2.8, 6);
    ledge(p, x, h - 0.7, w, 0.7, white, 1.1);
  }
}

export function draw(f, p) {
  if (f.row !== 11030) return false;
  if (f.front) {
    front(f, p);
    flagpole(p, -7, 24);
  } else if (f.base + f.h > 48) {
    tower(f, p);
    if (!f.base && Math.abs(f.bearing - 134) < 3) finial(f, p);
  } else side(f, p);
  return true;
}
