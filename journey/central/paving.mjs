// OC138 pavement(T, era, opts): T is the THREE namespace; no imports, no network.
// era 'then' = irregular warm-gray granite setts; era 'now' = fine asphalt with patches and sealed cracks.
export function pavement(T, era, opts = {}) {
  const tileM = era === 'then' ? 4 : 8;                 // texture repeat in metres
  const size = opts.size || 1024, seed = opts.seed ?? 0x0C138;
  const px = pavementPixels(era, seed, size);
  const cv = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(size, size);
  cv.width = size; cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size); img.data.set(px.rgba); ctx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const span = opts.spanM || 400;                       // box top face is 400 m square, UV 0..1
  tex.repeat.set(span / tileM, span / tileM);
  if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace; else if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
  tex.anisotropy = opts.anisotropy || 8;
  tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  const mat = new T.MeshLambertMaterial({ map: tex });
  mat.userData.oc138 = { era, seed, size, tileM, repeat: span / tileM, mmPerPx: tileM * 1000 / size };
  return mat;
}
function pavementPixels(era, seed, size) {
  if (era !== 'then' && era !== 'now') throw new Error("era must be 'then' or 'now'");
  if (!(size >= 64 && (size & (size - 1)) === 0)) throw new Error('size must be a power of two >= 64');
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const H = (x, y, k) => { let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(k + seed, 0x9e3779b9);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  // periodic value noise: lattice period divides size, so it wraps exactly
  const noise = (x, y, cell, k) => { const n = size / cell, gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), m = v => ((v % n) + n) % n;
    const a = H(m(x0), m(y0), k), b = H(m(x0 + 1), m(y0), k), c = H(m(x0), m(y0 + 1), k), d = H(m(x0 + 1), m(y0 + 1), k);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
  const rgba = new Uint8ClampedArray(size * size * 4), cls = new Uint8Array(size * size);   // cls: 0 stone/asphalt, 1 joint, 2 patch, 3 sealant
  const put = (i, r, g, b) => { rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = 255; };
  const sc = size / 1024;
  if (era === 'then') {
    // courses: block width 3.5-4.5 in, joint ~3/8 in, at 3.906 mm/px for 4 m over 1024 px
    // course pitch = face 23-29 px + joint 2-3 px, adjusted so the pitches sum to size exactly
    const nRows = 2 * Math.round(size / (2 * (26 * sc + Math.max(2, 2.5 * sc)))), rows = [];
    for (let r = 0; r < nRows; r++) rows.push({ face: Math.round((23 + rnd() * 6) * sc), j: Math.max(2, Math.round((2 + rnd()) * sc)) });
    let tot = rows.reduce((a, r) => a + r.face + r.j, 0), guard = 0;
    while (tot !== size && guard++ < 100000) { const r = rows[Math.floor(rnd() * nRows)], d = tot > size ? -1 : 1;
      if (r.face + d >= Math.round(23 * sc) && r.face + d <= Math.round(29 * sc)) { r.face += d; tot += d; } }
    if (tot !== size) throw new Error('course closure failed');
    let yAcc = 0; for (const r of rows) { r.y0 = yAcc; r.h = r.face + r.j; yAcc += r.h; }
    // blocks: 6-10 in long (39-65 px + 2 px joint), end joints at least 3 in (20 px) from those of the courses
    // above and below, including the last course against the first so the y seam behaves like any course line
    const jw0 = Math.max(2, Math.round(2 * sc)), Lmin = Math.round(39 * sc) + jw0, Lmax = Math.round(65 * sc) + jw0;
    const far = (x, list, m) => !list || list.every(p => { const d = Math.abs(x - p); return Math.min(d, size - d) >= m; });
    // exact search: pick a start joint, then a dynamic-programming pass finds whether a chain of block lengths
    // in [Lmin, Lmax] can go round the full width with every joint allowed; a random backtrack picks one chain
    const near = (x, list, w) => list.some(p => { const d = Math.abs(x - p); return Math.min(d, size - d) <= w; });
    const layCourse = (prev, next, m, nearList = null, nearW = 0) => {
      const allowed = new Uint8Array(size); for (let x = 0; x < size; x++) allowed[x] = far(x, prev, m) && far(x, next, m) && (!nearList || near(x, nearList, nearW)) ? 1 : 0;
      const starts = []; for (let x = 0; x < size; x++) if (allowed[x]) starts.push(x);
      for (let attempt = 0; attempt < 60 && starts.length; attempt++) {
        const start = starts[Math.floor(rnd() * starts.length)], reach = new Uint8Array(size + 1); reach[0] = 1;
        for (let x = Lmin; x <= size; x++) { if (x < size && !allowed[(start + x) % size]) continue;
          for (let L = Lmin; L <= Lmax && L <= x; L++) if (reach[x - L]) { reach[x] = 1; break; } }
        if (!reach[size]) continue;
        const cuts = []; let x = size;
        while (x > 0) { const opts = []; for (let L = Lmin; L <= Lmax && L <= x; L++) if (reach[x - L]) opts.push(L);
          x -= opts[Math.floor(rnd() * opts.length)]; if (x > 0) cuts.push(x); }
        const ends = [start, ...cuts.map(c => (start + c) % size)].sort((p, q) => p - q);
        return { ends, attempts: attempt + 1, minStagger: m };
      }
      return null;
    };
    // Closed tiling needs every course clear of BOTH neighbours, including course n-1 against course 0.
    // Like real running bond: even courses share one joint pattern P, odd courses are laid freely and
    // independently in P's gaps, so each odd course only has to clear P. The course count is even.
    const full = Math.round(20 * sc);
    let P = null, odd = [];
    for (let attempt = 0; attempt < 50 && !P; attempt++) {
      const cand = layCourse(null, null, full); if (!cand) continue;
      const trial = []; let okAll = true;
      for (let r = 1; r < rows.length; r += 2) { const o = layCourse(cand.ends, cand.ends, full); if (!o) { okAll = false; break; } trial.push(o); }
      if (okAll) { P = cand; odd = trial; }
    }
    if (!P) throw new Error('could not lay staggered courses');
    for (let r = 0, oi = 0; r < rows.length; r++) {
      const res = r % 2 === 0 ? P : odd[oi++];
      rows[r].ends = res.ends.slice(); rows[r].tries = res.attempts; rows[r].minStagger = res.minStagger;
    }
    const pal = [[134,129,122],[142,136,128],[124,119,112],[145,139,130],[128,123,117],[138,131,121]];
    const joint = [75, 71, 65];
    let ri = 0;
    for (let yy = 0; yy < size; yy++) {
      while (yy >= rows[ri].y0 + rows[ri].h) ri++;
      const R = rows[ri], ly = yy - R.y0, ends = R.ends, jw = Math.max(2, Math.round(2 * sc));
      for (let x = 0; x < size; x++) {
        const i = yy * size + x;
        // find block: largest end <= x (wrapping)
        let k = ends.length - 1; for (let q = 0; q < ends.length; q++) { if (ends[q] <= x) k = q; else break; }
        const bStart = ends[k], bEnd = ends[(k + 1) % ends.length], lx = ((x - bStart) % size + size) % size, len = ((bEnd - bStart) % size + size) % size || size;
        const inJoint = ly >= R.face || lx >= len - jw;
        const g = noise(x, yy, 4 * sc, 7) * 0.6 + H(x, yy, 9) * 0.4;
        if (inJoint) { cls[i] = 1; const v = 0.85 + 0.3 * g; put(i, joint[0] * v, joint[1] * v, joint[2] * v); continue; }
        const bid = ((ri * 977) ^ (bStart * 131)) >>> 0, c = pal[Math.floor(H(bid, ri, 3) * pal.length)];
        const ex = Math.min(lx, len - jw - 1 - lx), ey = Math.min(ly, R.face - 1 - ly), e = Math.min(ex, ey);
        const arris = e < 3 * sc ? 0.82 + 0.06 * e / sc : 1.0;                       // rounded, darker worn edges
        const wear = noise(x, yy, 128 * sc, 11);                                       // broad polished bands
        const crown = 1 + 0.07 * wear * Math.min(1, e / (8 * sc));                     // polished tops
        const tone = (0.93 + 0.14 * H(bid, 5, 4)) * arris * crown * (0.9 + 0.2 * g);
        put(i, c[0] * tone, c[1] * tone, c[2] * tone);
      }
    }
    return { rgba, cls, size, rows: rows.map(r => ({ y0: r.y0, h: r.h, face: r.face, ends: r.ends, tries: r.tries, minStagger: r.minStagger })) };
  }
  // now: fine asphalt 8 m per 1024 px (7.8 mm/px)
  const base = [63, 63, 65], agg = [119, 118, 111], patchC = [59, 59, 61], seal = [48, 48, 50];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, t = 0.92 + 0.16 * noise(x, y, 256 * sc, 21) + 0.06 * (noise(x, y, 16 * sc, 22) - 0.5);
    const h = H(x, y, 23); const a = h > 0.93 ? (h - 0.93) / 0.07 : 0;               // 7% light aggregate specks
    put(i, (base[0] + (agg[0] - base[0]) * a * 0.7) * t, (base[1] + (agg[1] - base[1]) * a * 0.7) * t, (base[2] + (agg[2] - base[2]) * a * 0.7) * t);
  }
  const patches = [];
  for (let p = 0; p < 7; p++) {                                                      // rectangular patches, wrapped
    const w = Math.round((60 + rnd() * 220) * sc), hgt = Math.round((40 + rnd() * 160) * sc), x0 = Math.floor(rnd() * size), y0 = Math.floor(rnd() * size);
    patches.push({ x0, y0, w, h: hgt });
    for (let dy = 0; dy < hgt; dy++) for (let dx = 0; dx < w; dx++) {
      const x = (x0 + dx) % size, y = (y0 + dy) % size, i = y * size + x, edge = dx < 2 || dy < 2 || dx >= w - 2 || dy >= hgt - 2;
      const tt = 0.95 + 0.1 * noise(x, y, 8 * sc, 31), sp = H(x, y, 32) > 0.96 ? 1.35 : 1;
      cls[i] = 2; const f = edge ? 0.93 : tt * sp; put(i, patchC[0] * f, patchC[1] * f, patchC[2] * f);
    }
  }
  const cracks = [];
  for (let c = 0; c < 9; c++) {                                                      // sealed cracks: wandering 3 px strokes, wrapped
    let x = rnd() * size, y = rnd() * size, ang = rnd() * Math.PI * 2; const n = Math.round((150 + rnd() * 450) * sc);
    cracks.push({ x: Math.round(x), y: Math.round(y), steps: n });
    for (let st = 0; st < n; st++) { ang += (rnd() - 0.5) * 0.5; x += Math.cos(ang); y += Math.sin(ang);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { if (Math.abs(ox) + Math.abs(oy) > 1) continue;
        const xi = ((Math.round(x) + ox) % size + size) % size, yi = ((Math.round(y) + oy) % size + size) % size, i = yi * size + xi;
        cls[i] = 3; const g = 0.9 + 0.2 * H(xi, yi, 41); put(i, seal[0] * g, seal[1] * g, seal[2] * g); } }
  }
  return { rgba, cls, size, patches, cracks };
}
