// Two buildings at Magazine Beach, the stone powder magazine, now a nature
// center, and the brick bathhouse beside the pool. The 2010 City solids fix
// the walls and roofs. Openings and finishes follow photographs taken on
// December 26, 2026. Sources and limits are in walk/magazine-beach.md.
export const studies = {
  3504: {
    id: "999-3395",
    name: "Powder magazine at Magazine Beach",
    kind: "stone",
    tone: 0x55534f,
    use: "civic",
    floors: 1,
    blank: true,
    // The shutter faces the lawn and Memorial Drive.
    bearing: 88,
    frontWidth: 31,
    minW: 3,
    section: true,
    upper: true,
    roof: 0x8d9192,
  },
  3619: {
    id: "721-1",
    name: "Magazine Beach bathhouse",
    kind: "brick",
    tone: 0x7f5042,
    use: "civic",
    floors: 1,
    blank: true,
    bearing: 59,
    frontWidth: 46,
    minW: 4,
    section: true,
    upper: true,
    roof: 0x6f7270,
  },
};

const near = (f) => f.dist < (f.mobile ? 340 : 480);
const facing = (f, bearing) => Math.abs(f.bearing - bearing) < 9;
const timber = 0x3f4243,
  trim = 0x7f8384,
  steel = 0xa7aaa9,
  siding = 0x73787a,
  green = 0x2c4d44,
  sill = 0x8f8b80,
  dark = 0x25292b;

// Squared rubble in uneven courses. The seed belongs to the wall, so stones
// stay put as the camera moves. Openings are [left, right, bottom, top].
function rubble(f, p, top, openings) {
  let seed = Math.round(f.bearing * 7 + f.w * 13);
  const rand = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
  const tones = [0x6c6c6e, 0x7a766e, 0x585c61, 0x736e67, 0x73706b, 0x6b635a, 0x626669];
  for (let y = 0.05; y < top - 0.3; ) {
    const h = Math.min(0.95 + rand() * 0.85, top - y);
    for (let x = 0.05; x < f.w - 0.2; ) {
      const w = Math.min(1.1 + rand() * 2.5, f.w - 0.05 - x);
      const tone = tones[Math.floor(rand() * tones.length)];
      const spans = openings.filter(([, , b, t]) => y < t && y + h > b);
      if (w > 0.35 && !spans.some(([l, r]) => x < r && x + w > l)) p.box(x + w / 2, y + 0.04, 0.05, w - 0.09, h - 0.09, 0.12 + rand() * 0.1, tone);
      x += w;
    }
    y += h;
  }
}

function eave(f, p) {
  p.box(f.w / 2, f.h - 0.45, 0.6, f.w + 1.6, 0.36, 1.4, timber);
  if (near(f)) for (let x = 0.8; x < f.w; x += 1.6) p.box(x, f.h - 0.9, 0.6, 0.3, 0.46, 1.5, timber);
}

function panes(p, x, y, w, h, count) {
  p.box(x, y - 0.18, 0.2, w + 0.4, h + 0.36, 0.26, trim);
  const pitch = w / count;
  for (let i = 0; i < count; i++) {
    const a = x + (i - (count - 1) / 2) * pitch;
    p.glass(a, y, 0.36, pitch - 0.3, h, 1);
    for (const k of [-1, 0, 1]) p.box(a + (k * pitch) / 4, y, 0.4, 0.07, h, 0.06, trim);
    p.box(a, y + h / 2, 0.4, pitch - 0.3, 0.07, 0.06, trim);
  }
}

function lawnSide(f, p) {
  const x = 13;
  // Closed roller shutter below four small-paned windows.
  p.box(x, 0, 0.16, 13.6, 7.3, 0.3, trim);
  p.box(x, 0.1, 0.3, 12.2, 6.9, 0.2, steel);
  if (near(f)) for (let y = 0.4; y < 6.9; y += 0.36) p.box(x, y, 0.42, 12.2, 0.05, 0.05, 0x7e8282);
  p.box(x, 7.3, 0.28, 14, 1.15, 0.5, trim);
  panes(p, x, 8.75, 13, 2.2, 4);
  // The park sign, without its seals and logos.
  p.box(3.4, 7.7, 0.22, 3.9, 3.2, 0.2, 0x24303b);
  [0x4c8fae, 0x7f9a45, 0x6a5a8f, 0xc99a34].forEach((c, i) => p.box(2.03 + i * 0.92, 7.75, 0.34, 0.88, 0.8, 0.06, c));
  if (near(f)) p.sign(3.4, 9.6, 0.36, 3.5, 0.8, "Magazine Beach Park", null, 0xe9e9e4);
}

function annex(f, p) {
  const top = Math.max(f.left, f.right);
  for (let y = 6.4; y < top - 0.1; y += 0.55) {
    const h = Math.min(0.5, top - y),
      from = f.right > f.left + 0.1 && y + h > f.left ? (f.w * (y + h - f.left)) / (f.right - f.left) : 0;
    if (f.w - from > 0.6) p.box((from + f.w) / 2, y, 0.12, f.w - from, h, 0.2, siding);
  }
  p.box(f.w / 2, 6.2, 0.18, f.w, 0.22, 0.34, trim);
}

function magazine(f, p) {
  if (f.base > 5) return;
  const wing = facing(f, 358) && f.w > 20,
    end = facing(f, 268) && f.w < 20;
  if (near(f)) rubble(f, p, wing || end ? 6.2 : f.h - 0.5, facing(f, 88) ? [[6, 20, 0, 11.2], [1.4, 5.4, 7.6, 11]] : []);
  if (wing || end) annex(f, p);
  else if (f.w > 6) eave(f, p);
  if (facing(f, 88)) lawnSide(f, p);
  if (wing) panes(p, 9.5, 7.6, 12, 2.6, 4);
}

function window(p, x, y, w, h, count) {
  p.box(x, y - 0.42, 0.2, w + 0.5, 0.3, 0.5, sill);
  p.box(x, y - 0.12, 0.1, w + 0.24, h + 0.24, 0.24, green);
  const pitch = w / count;
  for (let i = 0; i < count; i++) p.glass(x + (i - (count - 1) / 2) * pitch, y, 0.25, pitch - 0.22, h, 1);
}

function bathhouse(f, p) {
  const { w, h } = f,
    street = facing(f, 59),
    crown = street && w < 50;
  if (crown) {
    // Parapet, chimney stacks and the recessed entrance in its pale frame.
    p.box(w / 2, h, -0.5, w, 0.9, 1, 0x7a4c3f);
    p.box(w / 2, h + 0.9, -0.5, w + 0.3, 0.28, 1.4, sill);
    p.box(w - 5, h, -3.2, 6.4, 4.6, 5, 0x7a4c3f);
    p.box(w - 5, h + 4.6, -3.2, 6.9, 0.35, 5.5, sill);
    p.box(w / 2 + 3, 0, 0.14, 7, 9.4, 0.36, 0xa9a69b);
    p.box(w / 2 + 3, 0, 0.3, 5.4, 8.5, 0.12, dark);
    p.box(w / 2 + 3, 0.1, 0.4, 5, 7.2, 0.12, 0x34443f);
    for (const x of [6, 13, w - 12, w - 6]) window(p, x, 4.6, 2.2, 5.6, 1);
    return;
  }
  // Deep green metal edge on every other wall.
  if (w > 6) {
    p.box(w / 2, h - 1.35, 0.35, w + 0.7, 1.35, 0.7, green);
    p.box(w / 2, h - 0.5, 0.45, w + 0.8, 0.5, 0.95, 0x36594f);
  }
  if (street) {
    // Both wings count away from the entrance.
    const at = (x) => (f.X < -820 ? x : w - x);
    window(p, at(5.5), 8.2, 4, 4.6, 2);
    window(p, at(13), 8.2, 5, 4.6, 2);
    for (let x = 25; x < w - 6; x += 14.6) {
      window(p, at(x), 8.2, 10.4, 4.6, 3);
      if (near(f)) p.box(at(x), 9.5, 0.36, 10.3, 0.18, 0.12, green);
    }
  } else if (w > 100) {
    // Pool side: the same high windows, with plain doors to the deck.
    for (let x = 10; x < w - 5; x += 15) window(p, x, 8.2, 8.6, 4.6, 3);
    for (const x of [47.5, 77.5, 107.5, 152.5]) {
      p.box(x, 0, 0.16, 4, 7.6, 0.3, green);
      p.box(x, 0.1, 0.32, 3.3, 7, 0.1, 0x3d5c52);
    }
  } else if (w > 20 && facing(f, 329)) {
    p.box(w * 0.55, 0, 0.12, 9.6, 9, 0.26, 0x6f6a62);
    p.box(w * 0.55, 0, 0.26, 8.8, 8.5, 0.12, dark);
  } else if (w > 20 && facing(f, 149)) {
    p.box(w - 6, 8.4, 0.12, 5, 4.4, 0.22, dark);
    if (near(f)) for (let y = 8.6; y < 12.6; y += 0.45) p.box(w - 6, y, 0.26, 4.7, 0.16, 0.14, 0x43494a);
  }
}

export function draw(f, p, study) {
  if (f.w < study.minW) return false;
  if (f.row === 3619) bathhouse(f, p);
  else magazine(f, p);
  return true;
}
