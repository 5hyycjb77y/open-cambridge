// Commercial elevations in wall-local survey feet. x is the centre of a
// fitting, y its bottom and depth positive toward the street. Reuse the
// district batches for glass, cast shadows, terrain seating and picking.
import { door, facing, ground, ink, iron, sand, white } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { archTrim, arched, roundHead, rail } from "../district-stonework.mjs";

export { facing, ink, iron, sand, white };
export const cream = 0xece1c7,
  brass = 0xcaa069,
  bronze = 0x433833,
  slate = 0x535c5f;
const reveal = 0x252527;

export function band(f, p, y, h, d, paint) {
  p.box(f.w / 2, y, d * 0.46, f.w - 0.04, h, d, paint);
}

// A common sheet behind applied sash bars gives a single reflection and
// a continuous interior. Keep the actual openings at every distance.
export function light(f, p, x, y, w, h, opt = {}) {
  const {
    frame = iron,
    cols = 1,
    rows = 1,
    kind = 1,
    seed,
    sill,
    head,
    arch = 0,
    z = 0.19,
    split = 0.5,
    bar = 0.125,
  } = opt;
  if (w < 0.55 || h < 0.65 || x - w / 2 < 0 || x + w / 2 > f.w) return;
  p.glass(x, y, z, w, h, kind, seed);
  const coarse = !f.fine && (f.mobile || f.dist > 285);
  if (arch) {
    arched(p, x, y + h, z + 0.014, w / 2, arch, y + h - 0.06, reveal);
    archTrim(p, x, y + h, z + 0.059, w / 2, arch, 0.35, head ?? frame);
    if (f.fine) roundHead(p, x, y + h, z + 0.077, w / 2, arch, 0.34, head ?? frame, frame, 11);
  }
  if (coarse) return;
  // Leave room for low sills on brick and for shopfronts backed by panels.
  p.box(x, y - 0.1, z - 0.092, w + 0.29, h + 0.22, 0.14, reveal);
  if (sill) p.box(x, y - 0.29, z + 0.045, w + 0.63, 0.29, 0.57, sill);
  if (head && !arch) p.box(x, y + h + 0.06, z, w + 0.6, 0.49, 0.46, head);
  for (let i = 1; i < cols; i++) {
    if (!f.fine && i * 2 !== cols) continue;
    p.box(x + w * (i / cols - 0.5), y, z + 0.042, bar, h, 0.105, frame);
  }
  for (let i = 1; i < rows; i++) {
    if (!f.fine && rows > 2) continue;
    p.box(x, y + h * (rows === 2 ? split : i / rows) - bar / 2, z + 0.058, w, bar, 0.14, frame);
  }
  if (!f.fine) return;
  for (const side of [-1, 1]) {
    p.box(x + side * (w / 2 + 0.052), y - 0.07, z - 0.015, 0.165, h + 0.14, 0.27, frame);
    p.box(x, y + (side === 1 ? h - 0.058 : -0.073), z + 0.019, w, 0.132, 0.218, frame);
  }
}

// Space windows inside the clear span, leaving at least half a pier at
// each end. A photo can specify individual centres in fractions of a wall.
export function row(f, p, y, h, count, width, opt = {}) {
  const { left = 0, right = f.w, gap = 0.94 } = opt;
  const span = right - left;
  if (span <= 0 || count === 0) return;
  const slots = Array.isArray(count) ? count : Array.from({ length: count }, (_, i) => (i + 0.5) / count);
  for (const [i, t] of slots.entries()) {
    const slot =
      Math.min(i ? t - slots[i - 1] : t * 2, i + 1 < slots.length ? slots[i + 1] - t : (1 - t) * 2) * span;
    light(f, p, left + span * t, y, Math.min(width, slot - gap), h, opt);
  }
}

export function cornice(f, p, paint, size = 1, brackets = false) {
  const y = f.h,
    w = f.w;
  band(f, p, y - 0.33 * size, 0.32 * size, 0.84 * size, paint);
  band(f, p, y - 0.52 * size, 0.18 * size, 0.47 * size, slate);
  if (size < 0.68 || w < 3) return;
  band(f, p, y - 1.36 * size, 0.84 * size, 0.34 * size, paint);
  band(f, p, y - 1.49 * size, 0.14 * size, 0.5 * size, paint);
  if (!f.fine || !brackets) return;
  const n = Math.max(2, Math.floor(w / (1.65 * size)));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n;
    p.box(x, y - 0.98 * size, 0.45 * size, 0.41 * size, 0.59 * size, 0.68 * size, paint);
    p.box(x, y - 1.13 * size, 0.373 * size, 0.29 * size, 0.2 * size, 0.49 * size, paint);
  }
}

// Fitted, sloped cloth with closed ends and a turned hem. All fabric
// stays above the sidewalk, including on the uphill end of a frontage.
export function awning(f, p, x, w, y, color, depth = 2.35, stripe) {
  if (w < 2 || f.base) return;
  const l = x - w / 2,
    r = x + w / 2;
  const hem = Math.max(y, ground(f, l, depth) + 7.85, ground(f, r, depth) + 7.85);
  const high = hem + Math.min(1.97, depth * 0.66);
  if (high > f.h - 0.22) return;
  const n = stripe ? Math.max(3, Math.round(w / 1.02) | 1) : 1;
  const tip = depth + 0.37;
  for (let i = 0; i < n; i++) {
    const a = l + (w * i) / n,
      b = l + (w * (i + 1)) / n;
    const cloth = i % 2 ? stripe : color;
    p.form(
      [
        [a, high, 0.31],
        [a, hem, tip],
        [b, hem, tip],
        [b, high, 0.31],
      ],
      0,
      cloth,
      "plan",
    );
    p.box((a + b) / 2, hem - 0.45, tip - 0.025, b - a, 0.46, 0.067, cloth);
  }
  for (const a of [l, r]) {
    p.form(
      [
        [a, hem, 0.31],
        [a, hem, tip],
        [a, high, 0.31],
      ],
      0,
      color,
      "side",
    );
    if (f.fine) p.box(a, hem - 0.056, (tip + 0.31) / 2, 0.078, 0.088, tip - 0.31, iron);
  }
  if (f.fine) p.box(x, hem - 0.46, tip, w, 0.066, 0.096, stripe ?? slate);
}

export function entrance(f, p, x, width, top, frame = ink, z = 0.24, kind = 3) {
  const sill = ground(f, x, z);
  const h = Math.min(8.36, top - sill - 0.16);
  if (h < 5.95 || width < 2.5 || f.base || x - width / 2 < 0 || x + width / 2 > f.w) return;
  door(f, p, x, width, h, frame, z, sill, kind);
  const transom = top - sill - 0.18 - h;
  if (transom > 0.6)
    light(f, p, x, top - transom + 0.11, width - 0.24, transom - 0.17, { frame, z: z + 0.12, kind: 4 });
  for (const s of [-1, 1])
    p.box(x + s * (width / 2 + 0.092), sill - 0.2, z + 0.12, 0.19, top - sill + 0.31, 0.35, frame);
  p.box(x, top, z + 0.09, width + 0.43, 0.2, 0.45, frame);
}

// Shop and lobby bays are deliberately independent of the upper windows.
// doorAt is relative to this opening, so it can sit at a left or right
// jamb or interrupt a wide display with a central pair of doors.
export function shop(f, p, left, right, top, opt = {}) {
  const {
    frame = ink,
    panel = frame,
    sill = 1.61,
    doorAt = 0.5,
    width = 3.55,
    kind = 2,
    seed = 0.61,
    pitch = 4.8,
    fabric,
    stripe,
    sign,
    cap = sand,
    depth = 2.35,
  } = opt;
  const w = right - left,
    x = (left + right) / 2;
  if (w < 3 || top < 6.9 || f.base) return;
  const dw = Math.min(width, w - 1.35);
  const at = Math.max(left + dw / 2 + 0.48, Math.min(right - dw / 2 - 0.48, left + w * doorAt));
  const hasDoor = doorAt !== null && dw >= 2.5;
  const intervals = hasDoor
    ? [
        [left, at - dw / 2 - 0.27],
        [at + dw / 2 + 0.27, right],
      ]
    : [[left, right]];
  for (const [a, b] of intervals) {
    const span = b - a,
      cx = (a + b) / 2;
    if (span < 1.15) continue;
    const y = Math.max(sill, ground(f, cx) + 0.59);
    if (y > top - 1) continue;
    const bays = Math.max(1, Math.round(span / pitch));
    light(f, p, cx, y, span - 0.39, top - y, {
      z: 0.355,
      frame,
      kind,
      seed,
      cols: bays,
      rows: top - y > 6.4 ? 2 : 1,
      split: 0.793,
      bar: 0.14,
    });
    if (panel) {
      p.box(cx, 0, 0.161, span - 0.075, y - 0.12, 0.36, panel);
      if (f.fine && y > 1.34)
        for (let i = 0; i < bays; i++) {
          const mid = a + ((i + 0.5) * span) / bays;
          p.box(mid, 0.41, 0.355, span / bays - 0.47, y - 0.76, 0.084, reveal);
          p.box(mid, 0.51, 0.405, span / bays - 0.67, y - 0.96, 0.071, panel);
        }
    }
    p.box(cx, y - 0.19, 0.325, span, 0.19, 0.59, cap);
  }
  if (hasDoor) entrance(f, p, at, dw, top, frame, 0.19, kind === 6 ? 7 : 3);
  for (const a of [left, right]) p.box(a, 0, 0.22, 0.235, top + 0.12, 0.55, frame);
  p.box(x, top - 0.025, 0.32, w + 0.15, 0.21, 0.55, frame);
  if (sign) {
    p.box(x, top + 0.24, 0.23, w + 0.24, 1.78, 0.53, sign);
    for (const y of [top + 0.18, top + 1.96]) p.box(x, y, 0.38, w + 0.37, 0.116, 0.61, cap);
  }
  if (fabric) awning(f, p, x, w + 0.1, top - 0.59, fabric, depth, stripe);
}

// Plain returns and upper wings. Vary the number of bays with the actual
// span. Never stretch shop glazing or entrances around a hidden corner.
export function secondary(f, p, s) {
  const { w, h } = f;
  if (w < 3.8 || h < 6.9) return;
  const wood = s.kind === "wood",
    factory = s.use === "industrial";
  const trim = s.trim ?? (wood ? white : iron);
  cornice(f, p, wood ? trim : slate, 0.48);
  if (s.blind?.some((a) => facing(f, a, 12))) return;
  // Each party wall is [bearing, length, start, end, top] in local feet.
  // Some neighbors cover a short return, or only the ground floor.
  const party = s.party?.filter(([angle, length]) => facing(f, angle, 2) && Math.abs(w - length) < 0.08);
  const rise = factory ? 15 : 10.85;
  const floors = Math.min(s.floors, Math.max(1, Math.round(h / rise)));
  const step = (h - 0.57) / floors;
  const count = Math.floor(w / (factory ? 13.5 : 8.6));
  if (step < 6.8 || !count) return;
  for (let i = 0; i < floors; i++) {
    const y = 0.27 + step * i + Math.min(3.26, step * 0.25);
    const width = factory ? 7.45 : 3.15;
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * w) / count;
      const trimEdge = width / 2 + 0.38;
      if (
        party?.some(
          ([, , left = 0, right = w, top = Infinity]) =>
            y + f.base < top + 0.38 && x - trimEdge < right && x + trimEdge > left,
        )
      )
        continue;
      light(f, p, x, y, width, Math.min(factory ? 7 : 5.3, step * 0.53), {
        frame: trim,
        sill: wood ? trim : sand,
        rows: 2,
        cols: factory ? 4 : 1,
        kind: s.use === "office" ? 1 : 0,
      });
    }
  }
}

// On a clapboard house with a masonry shop, let the existing brick shader
// work at the pavement. Project the lighter siding above it. One tilted
// quad and one shadow lip per course are enough at street distance.
export function sidingAbove(f, p, edge, wood, masonry, trim = cream) {
  if (edge >= f.h || f.base) return;
  f.kind = "brick";
  f.tone = masonry;
  clapboards(f, p, edge, wood, trim);
}

export function clapboards(f, p, edge, wood, trim) {
  const { w, h } = f;
  if (edge >= h) return;
  if (f.fine) {
    const n = Math.ceil((h - edge) / 0.41);
    for (let i = 0; i < n; i++) {
      const y = edge + ((h - edge) * i) / n,
        top = edge + ((h - edge) * (i + 1)) / n;
      p.form(
        [
          [0, y, 0.083],
          [w, y, 0.083],
          [w, top - 0.037, 0.021],
          [0, top - 0.037, 0.021],
        ],
        0,
        wood,
      );
      p.form(
        [
          [0, top - 0.037, 0.021],
          [w, top - 0.037, 0.021],
          [w, top, 0.083],
          [0, top, 0.083],
        ],
        0,
        wood,
      );
    }
  } else band(f, p, edge, h - edge, 0.063, wood);
  for (const x of [0.117, w - 0.117]) p.box(x, edge, 0.058, 0.23, h - edge, 0.16, trim);
  band(f, p, edge - 0.12, 0.24, 0.41, trim);
}

export function letters(f, p, x, y, z, width, height, text, ink = cream, bg = null) {
  if (f.dist < (f.mobile ? 164 : 254)) p.sign(x, y, z, width, height, text, bg, ink);
}

// A fire escape is fitted to its own elevation. Stop the ladder at the
// lowest landing. The surveyed wall remains the collision boundary.
export function balcony(f, p, x, y, w, depth = 1.86, color = ink, count = 1) {
  if (f.dist > 290) return;
  p.box(x, y - 0.22, depth / 2, w, 0.22, depth, color);
  p.box(x, y + 2.85, depth, w, 0.125, 0.145, color);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 - 0.053), y + 2.85, depth / 2, 0.106, 0.13, depth, color);
  const n = f.fine ? Math.ceil(w / 0.43) : count + 1;
  for (let i = 0; i <= n; i++)
    p.box(x - (w - 0.12) * (0.5 - i / n), y, depth, i && i < n ? 0.068 : 0.105, 2.85, 0.088, color);
  if (f.fine)
    for (const s of [-1, 1])
      for (let i = 0.4; i < depth - 0.2; i += 0.42)
        p.box(x + s * (w / 2 - 0.053), y, i, 0.085, 2.85, 0.082, color);
}

// End each tread at the next riser, and outside any existing landing.
// Leave a small nosing. Stacking a full set of boxes would produce
// coplanar sides and fill the steps closest to the landing.
export function flight(f, p, x, w, top, depth, count, paint, landing = 0, handrail, paved = true) {
  const granite = 0x888480;
  const rise = f.rise ?? (() => 0);
  // Street stairs end at the top of the paving. A yard may be grass.
  const grade = rise(x, depth) + (paved ? 0.357 : 0);
  if (top <= grade || depth <= landing) return;
  const run = (depth - landing) / count,
    step = (top - grade) / (count + (landing ? 1 : 0));
  for (let i = 0; i < count; i++) {
    const d = depth - run * i,
      y = grade + (i + 1) * step;
    const base = Math.min(rise(x - w / 2, d), rise(x + w / 2, d), grade) - 0.18;
    p.box(x, base, d - run / 2, w, y - base - 0.12, run, paint);
    p.box(x, y - 0.12, d - run / 2 + 0.037, w + 0.1, 0.12, run + 0.074, granite);
  }
  if (handrail === undefined) return;
  const start = landing || run * 0.52,
    end = depth - run * 0.22;
  const head = top + 2.67,
    foot = grade + step + 2.67;
  for (const u of Array.isArray(handrail) ? handrail : [handrail]) {
    const side = pivot(p, u, 0, -Math.PI / 2);
    rail(side, start, head, end, foot, 0, 0.117, 0.125, iron);
    for (let i = 0; i <= count; i++) {
      const z = start + ((end - start) * i) / count,
        y = head + ((foot - head) * i) / count;
      p.box(u, y - 3.08, z, 0.079, 3.08, 0.085, iron);
    }
  }
}

export function garage(f, p, x, width, top, kind, frame = white) {
  const lead = 0x686a64;
  const grade = ground(f, x, 0.3) - 0.36;
  const bottom = Math.max(0.08, grade);
  const h = top - bottom;
  p.box(x, bottom - 0.17, 0.133, width + 0.21, h + 0.32, 0.311, ink);
  p.box(x, bottom - 0.19, 0.298, width + 0.08, h + 0.121, 0.138, frame);
  for (const a of [x - width / 2, x + width / 2]) {
    p.box(a, bottom - 0.36, 0.341, 0.23, h + 0.58, 0.54, sand);
    p.box(a, bottom - 0.29, 0.411, 0.33, 0.71, 0.5, lead);
  }
  const clear = width - 0.49;
  if (kind === "shadow") {
    light(f, p, x, bottom + 0.11, clear, h - 0.36, { kind: 4, frame: ink, z: 0.443 });
    if (f.fine)
      for (let j = 0; j < 3; j++) p.box(x, top - 1.08 + j * 0.404, 0.474, width - 0.24, 0.13, 0.283, iron);
  } else {
    const fullyGlazed = kind === "glass";
    const y = bottom + h * (fullyGlazed ? 0.25 : 0.44);
    const height = h * (fullyGlazed ? 0.685 : 0.377);
    light(f, p, x, y, clear, height, {
      kind: 4,
      frame,
      z: 0.445,
      cols: fullyGlazed ? 3 : 4,
      rows: fullyGlazed ? 3 : 2,
      bar: 0.15,
    });
    if (!fullyGlazed) for (const u of [0.198, 0.841]) p.box(x, bottom + u * h, 0.384, clear, 0.079, 0.072, sand);
  }
  p.box(x, top, 0.31, width + 0.49, 0.253, 0.53, lead);
  p.box(x, bottom - 0.264, 0.431, width + 0.12, 0.28, 0.824, 0x898680);
}
