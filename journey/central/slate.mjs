// OC201 lightweight historical slate roof texture for the 1916 Central Square landmarks.
// No imports; pass the THREE namespace as T. Deterministic for a given seed.
//
// Evidence (see README "Slate roof texture"):
// - NRHP nomination, First Baptist Church, Cambridge (prepared 1975-02-13): roof of grey slate with
//   bands of red slate. Colour comes from the instance colour (landmarks.mjs CHURCH_ROOF); this map
//   only adds courses, joints and per-slate tone.
// - NPS Preservation Brief 29 (Levine, 1993): standard slates ran about 10 x 6 in to 24 x 14 in, laid in
//   horizontal courses from the eaves with staggered joints; exposure = (length - headlap) / 2, with
//   headlap typically about 3 in.
// The slate size here (20 x 10 in, 3 in headlap, so 8.5 in exposure) is an ASSUMPTION inside that range,
// not a measurement of this roof.
//
// slateLayout(size): pure geometry shared by the pixels and the tests.
// slatePixels(opts): grey multiplier pixels (RGBA, alpha 255), seamless in U and V.
// slate(T, opts): CanvasTexture with userData.tileMetres = { u, v } for world-metre UVs.

export const SLATE_INCHES = { length: 20, width: 10, headlap: 3 };
const IN = 0.0254;
export const EXPOSURE_M = (SLATE_INCHES.length - SLATE_INCHES.headlap) / 2 * IN; // 0.2159 m
export const SLATE_WIDTH_M = SLATE_INCHES.width * IN;                              // 0.254 m
export const COLUMNS = 8, COURSES = 10;                                            // slates across, courses up per tile
export const TILE_METRES = { u: COLUMNS * SLATE_WIDTH_M, v: COURSES * EXPOSURE_M }; // 2.032 m x 2.159 m
export const MIN_SIZE = 80, MAX_SIZE = 320;                                        // multiples of 80: whole-pixel courses and half-slate offsets

export function slateLayout(size) {
  const N = size | 0;
  if (N !== size || N < MIN_SIZE || N > MAX_SIZE || N % 80) {
    throw new RangeError('size must be a multiple of 80 between ' + MIN_SIZE + ' and ' + MAX_SIZE);
  }
  const rowPx = N / COURSES, colPx = N / COLUMNS;
  const joint = Math.max(1, Math.round(N / 160));
  // Course c counted from the bottom of the tile (eaves side, v = 0 is the bottom row in UV space).
  // Canvas row 0 is the top, so course index is taken from the flipped row.
  function courseOf(y) { const yy = ((y % N) + N) % N; return Math.floor((N - 1 - yy) / rowPx); }
  function slateOf(x, y) {
    const c = courseOf(y), off = (c % 2) * (colPx / 2);
    const xx = ((x - off) % N + N) % N;
    return { course: c, column: Math.floor(xx / colPx), fx: xx % colPx, fy: (N - 1 - (((y % N) + N) % N)) % rowPx };
  }
  function isJoint(x, y) { const s = slateOf(x, y); return s.fx < joint || s.fy < joint; }
  return { size: N, rowPx, colPx, joint, courseOf, slateOf, isJoint };
}

export function slatePixels(opts = {}) {
  const L = slateLayout(opts.size || 128);
  const N = L.size, seed = (opts.seed == null ? 201 : opts.seed) >>> 0;
  const vary = opts.variation == null ? 0.06 : opts.variation; // +-6% tone per slate (assumed)
  function hash(a, b, c) {
    let h = (seed ^ Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15 | 0, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1 | 0, 0x27d4eb2f)) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const data = new Uint8ClampedArray(N * N * 4);
  let sum = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const s = L.slateOf(x, y);
      let v;
      if (s.fx < L.joint || s.fy < L.joint) {
        v = 0.62; // joint and butt shadow
      } else {
        v = 0.9 + (hash(s.course, s.column, 1) - 0.5) * 2 * vary;
        // Slightly darker just above the butt of the slate in the course above (overlap shadow).
        if (s.fy >= L.rowPx - L.joint - 1) v -= 0.04;
        v += (hash(x, y, 2) - 0.5) * 0.02; // fine grain
      }
      const b = Math.round(Math.min(1, Math.max(0, v)) * 255), o = (y * N + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = b; data[o + 3] = 255;
      sum += b;
    }
  }
  return { data, width: N, height: N, mean: sum / (N * N * 255), layout: L };
}

export function slate(T, opts = {}) {
  const res = slatePixels(opts);
  let canvas;
  if (typeof document !== 'undefined' && document.createElement) {
    canvas = document.createElement('canvas'); canvas.width = res.width; canvas.height = res.height;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(res.width, res.height);
  } else {
    throw new Error('slate needs a DOM canvas or OffscreenCanvas');
  }
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(res.width, res.height);
  img.data.set(res.data);
  ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  if (T.SRGBColorSpace !== undefined) tex.colorSpace = T.SRGBColorSpace;
  if (opts.anisotropy) tex.anisotropy = opts.anisotropy;
  tex.userData = Object.assign(tex.userData || {}, { tileMetres: TILE_METRES, oc201: true });
  tex.needsUpdate = true;
  return tex;
}
