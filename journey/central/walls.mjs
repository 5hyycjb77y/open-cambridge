// OC154 bands(vertices, indices, options) — plain JS, no dependencies.
// vertices: flat [x,y,z,...] metres, Y up. indices: flat triangle list.
// Returns [[x1,z1,x2,z2,ymin,ymax], ...]: axis-aligned rectangles on each vertical wall plane.
// x1,z1 -> x2,z2 runs left to right as seen from outside (the side the triangle normal faces).
function bands(vertices, indices, options) {
  const o = Object.assign({
    verticalTol: 0.02,   // max |normal.y| for a vertical triangle
    angleTolDeg: 1,      // walls this close in direction may share a plane
    planeTol: 0.05,      // m, max offset between coplanar walls
    eps: 0.001,          // m, geometric tolerance for touching edges and equal bounds
    minWidth: 0.3,       // m, drop narrower bands
    minHeight: 0.3,      // m, drop shorter bands
    split: 'rows'        // 'rows': full-width horizontal bands first; 'columns': vertical strips first
  }, options || {});
  const V = vertices, I = indices, eps = o.eps;
  const cosTol = Math.cos(o.angleTolDeg * Math.PI / 180);
  const planes = [];
  // 1. Vertical triangles, grouped by plane (direction + offset; opposite faces stay apart).
  for (let k = 0; k + 2 < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
    const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2];
    const vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < eps * eps) continue;                       // degenerate
    nx /= len; ny /= len; nz /= len;
    if (Math.abs(ny) > o.verticalTol) continue;          // roofs, floors, slopes
    const h = Math.hypot(nx, nz); nx /= h; nz /= h;
    const d = (nx * (V[a] + V[b] + V[c]) + nz * (V[a + 2] + V[b + 2] + V[c + 2])) / 3;
    let p = planes.find((q) => q.nx * nx + q.nz * nz >= cosTol && Math.abs(q.d - d) <= o.planeTol);
    if (!p) planes.push(p = { nx, nz, d, tris: [] });
    // Wall coordinates: u along the wall (left to right from outside), y up.
    const tx = nz, tz = -nx;
    p.tris.push([a, b, c].map((i) => [V[i] * tx + V[i + 2] * tz, V[i + 1]]));
  }
  const out = [];
  for (const p of planes) {
    // 2. Adjoining = sharing a stretch of edge (handles split walls, T-junctions, duplicate vertices).
    for (const comp of components(p.tris)) {
      // 3. Cut the covered area into rectangles; never bridge gaps, holes or other planes.
      const swap = o.split === 'columns';
      const tris = swap ? comp : comp.map((t) => t.map(([u, y]) => [y, u]));
      for (const [s1, s2, t1, t2] of rects(tris)) {
        const [u1, u2, y1, y2] = swap ? [s1, s2, t1, t2] : [t1, t2, s1, s2];
        if (u2 - u1 < o.minWidth || y2 - y1 < o.minHeight) continue;
        // Back to world x,z on the plane: point = d*n + u*t.
        const tx = p.nz, tz = -p.nx, bx = p.d * p.nx, bz = p.d * p.nz;
        const r = (v) => Math.round(v * 1000) / 1000 || 0;
        out.push([r(bx + u1 * tx), r(bz + u1 * tz), r(bx + u2 * tx), r(bz + u2 * tz), r(y1), r(y2)]);
      }
    }
  }
  return out;

  function components(tris) {
    const n = tris.length, parent = tris.map((_, i) => i);
    const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const box = tris.map((t) => [Math.min(t[0][0], t[1][0], t[2][0]), Math.min(t[0][1], t[1][1], t[2][1]),
      Math.max(t[0][0], t[1][0], t[2][0]), Math.max(t[0][1], t[1][1], t[2][1])]);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const A = box[i], B = box[j];
      if (A[0] > B[2] + eps || B[0] > A[2] + eps || A[1] > B[3] + eps || B[1] > A[3] + eps) continue;
      if (find(i) !== find(j) && shareEdge(tris[i], tris[j])) parent[find(i)] = find(j);
    }
    const groups = new Map();
    tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); });
    return [...groups.values()];
  }
  function shareEdge(A, B) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const p = A[i], q = A[(i + 1) % 3], r = B[j], s = B[(j + 1) % 3];
      const ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey);
      if (L < eps) continue;
      const off = (P) => Math.abs((P[0] - p[0]) * ey - (P[1] - p[1]) * ex) / L;
      if (off(r) > eps || off(s) > eps) continue;          // not on the same line
      const at = (P) => ((P[0] - p[0]) * ex + (P[1] - p[1]) * ey) / L;
      const lo = Math.max(0, Math.min(at(r), at(s))), hi = Math.min(L, Math.max(at(r), at(s)));
      if (hi - lo > eps) return true;                       // overlapping stretch, not just a corner
    }
    return false;
  }
  // tris in (s, t) coords; slabs are cut along s at every vertex s.
  function rects(tris) {
    const cuts = [...new Set(tris.flat().map((v) => v[0]))].sort((a, b) => a - b)
      .filter((v, i, a) => i === 0 || v - a[i - 1] > eps);
    const result = [], open = [];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const s1 = cuts[k], s2 = cuts[k + 1], mid = (s1 + s2) / 2;
      const live = tris.filter((t) => Math.min(t[0][0], t[1][0], t[2][0]) <= s1 + eps && Math.max(t[0][0], t[1][0], t[2][0]) >= s2 - eps);
      // Part covered across the whole slab: intersect the cover at both ends and the middle.
      let cover = intersect(intersect(slice(live, s1), slice(live, mid)), slice(live, s2));
      cover = cover.filter(([a, b]) => b - a > eps);
      const next = [];
      for (const [t1, t2] of cover) {
        const run = open.find((r) => Math.abs(r[1] - s1) <= eps && Math.abs(r[2] - t1) <= eps && Math.abs(r[3] - t2) <= eps);
        if (run) { run[1] = s2; next.push(run); open.splice(open.indexOf(run), 1); }
        else next.push([s1, s2, t1, t2]);
      }
      result.push(...open); open.length = 0; open.push(...next);
    }
    return result.concat(open);
  }
  function slice(tris, s) {
    const iv = [];
    for (const t of tris) {
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < 3; i++) {
        const p = t[i], q = t[(i + 1) % 3];
        const a = Math.min(p[0], q[0]), b = Math.max(p[0], q[0]);
        if (s < a - eps || s > b + eps) continue;
        if (b - a < eps) { lo = Math.min(lo, p[1], q[1]); hi = Math.max(hi, p[1], q[1]); continue; }
        const f = Math.min(1, Math.max(0, (s - p[0]) / (q[0] - p[0]))), y = p[1] + f * (q[1] - p[1]);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      if (hi >= lo) iv.push([lo, hi]);
    }
    iv.sort((a, b) => a[0] - b[0]);
    const m = [];
    for (const v of iv) { const l = m[m.length - 1]; if (l && v[0] <= l[1] + eps) l[1] = Math.max(l[1], v[1]); else m.push(v.slice()); }
    return m;
  }
  function intersect(A, B) {
    const r = [];
    for (const a of A) for (const b of B) { const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]); if (hi > lo + eps) r.push([lo, hi]); }
    return r;
  }
}

function curtain(box, width, height, seed) {
  // OC182 replacement. 1960s stick-built glass and metal curtain wall.
  // Frame unchanged: x centred on 0 across width (left to right seen from outside),
  // y from 0 (face base) to height, outward +Z, metres. Every box keeps z >= 0 so
  // nothing sits inside the building mesh behind the face plane.
  // Depth order, front to back: fins and covers, rails and sills, glass (0x9fb8c0,
  // drawn transparent by view.mjs), blinds, dark interior backing at the wall plane.
  // All sizes and colors are interpretation, not survey.
  var FLOOR = 4.1;    // interpretation: city roofline 53.25 m / 13 stories
  var MODULE = 1.524; // interpretation: 5 ft mullion module, typical for the era
  var W = width, H = height;
  var nF = Math.max(1, Math.round(H / FLOOR)), fh = H / nF;
  var nB = Math.max(1, Math.round(W / MODULE)), bw = W / nB;
  var s = (seed >>> 0) || 1;
  function rnd() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function B(x, y, z, w, h, d, c) { box(x, y, z, w, h, d, c, 0); }
  var GLASS = 0x9fb8c0, METAL = 0xa7acb0, COVER = 0x7d8388, RAIL = 0x4a5157, SPANDREL = 0x33424a;
  var ROOMS = [0x1c2226, 0x222a2f, 0x2a3136];            // interior backing tones, varied by floor
  var BLINDS = [0xd8d2c4, 0xcbc5b7, 0xe4dfd3, 0xbfb9ab];
  var STONE = 0x9a958d, SOFFIT = 0xd9d6d0;
  var zBack = 0.01, zBlind = 0.06, zGlass = 0.13, zRail = 0.19, zFin = 0.17;
  var finW = 0.07, finD = 0.34, coverW = 0.22, coverD = 0.46, railH = 0.07, sillD = 0.30;

  // ---- Ground storey: piers, plinth, set-back glass and a canopy band (interpretation) ----
  var g0 = nF > 1 ? fh : 0;
  if (g0) {
    var step = Math.max(2, Math.min(4, Math.round(5 / bw)));  // pier every 2-4 modules
    var nP = Math.max(1, Math.floor(nB / step));
    var pw = W / nP, door = Math.floor(nP / 2);
    B(0, 0.15, 0.06, W, 0.3, 0.12, STONE);                      // low stone plinth
    B(0, g0 / 2 + 0.15, zBack, W, g0 - 0.3, 0.02, ROOMS[0]);    // dark lobby behind the glass
    for (var p = 0; p <= nP; p++) {
      var px = Math.min(W / 2 - 0.25, Math.max(-W / 2 + 0.25, -W / 2 + p * pw));
      B(px, g0 / 2, 0.24, 0.5, g0, 0.48, STONE);               // pier, 0.48 m relief
    }
    for (var q = 0; q < nP; q++) {
      var cx = -W / 2 + pw * (q + 0.5), gw = pw - 0.5;
      if (q === door) {
        var dw = Math.min(2.0, gw - 0.4), dh = 2.4;
        B(cx, (dh + g0 - 0.9) / 2 + 0.15, zGlass, gw, g0 - 0.9 - dh - 0.3, 0.02, GLASS);   // transom
        for (var sx = -1; sx <= 1; sx += 2) {
          B(cx + sx * dw / 4, dh / 2 + 0.05, zGlass - 0.05, dw / 2 - 0.06, dh - 0.1, 0.02, GLASS);
          B(cx + sx * (dw / 2), dh / 2, zGlass, 0.06, dh, 0.08, RAIL);
          B(cx + sx * (gw / 2 + dw / 2) / 2, (g0 - 0.9) / 2 + 0.15, zGlass, (gw - dw) / 2, g0 - 1.2, 0.02, GLASS);
        }
        B(cx, dh + 0.03, zGlass, gw, 0.06, 0.08, RAIL);
        B(cx, 0.32, 0.3, dw + 0.4, 0.04, 0.6, STONE);           // threshold step
      } else {
        B(cx, (g0 - 0.9) / 2 + 0.3, zGlass, gw, g0 - 1.2, 0.02, GLASS);
        B(cx, 0.55, zGlass + 0.02, gw, 0.5, 0.06, RAIL);        // low bulkhead
        for (var m = 1; m < 3; m++) B(cx - gw / 2 + gw * m / 3, (g0 - 0.9) / 2 + 0.3, zGlass + 0.02, 0.05, g0 - 1.2, 0.06, RAIL);
      }
    }
    B(0, g0 - 0.45, 0.35, W, 0.6, 0.7, SPANDREL);               // canopy band, plain, no lettering
    B(0, g0 - 0.77, 0.36, W - 0.1, 0.04, 0.66, SOFFIT);         // lit soffit
  }

  // ---- Typical floors ----
  var spH = Math.min(1.0, fh * 0.26);
  for (var f = g0 ? 1 : 0; f < nF; f++) {
    var y0 = f * fh, gy0 = y0 + spH + railH, gh = fh - spH - 2 * railH;
    B(0, gy0 + gh / 2, zBack, W, gh, 0.02, ROOMS[(f + (seed >>> 0)) % 3]);  // interior backing
    B(0, y0 + spH / 2, 0.06, W, spH, 0.12, SPANDREL);                        // spandrel across the slab
    B(0, gy0 - railH / 2, sillD / 2, W, railH, sillD, RAIL);                   // sill rail, 0 to 0.30 m out
    B(0, y0 + fh - railH / 2, zRail - 0.06, W, railH, 0.14, RAIL);            // head rail
    B(0, gy0 + gh / 2, zGlass, W, gh, 0.02, GLASS);                           // vision glass, one pane per floor
    // Blinds come in runs of 2-6 bays with one setting: up, part down, or fully down.
    var b = 0;
    while (b < nB) {
      var run = Math.min(nB - b, 2 + Math.floor(rnd() * 5)), r = rnd();
      var frac = r < 0.25 ? 0 : r < 0.8 ? 0.2 + 0.55 * rnd() : 0.96;
      if (frac > 0) {
        var bh = gh * frac, rx = -W / 2 + bw * (b + run / 2);
        B(rx, gy0 + gh - bh / 2, zBlind, bw * run - 0.04, bh, 0.02, BLINDS[Math.floor(rnd() * BLINDS.length)]);
      }
      b += run;
    }
    // Mullion fins every module; deeper column covers every fourth line.
    for (var k = 0; k <= nB; k++) {
      var fx = Math.min(W / 2 - coverW / 2, Math.max(-W / 2 + coverW / 2, -W / 2 + k * bw));
      if (k % 4 === 0 || k === nB) B(fx, y0 + fh / 2, coverD / 2, coverW, fh, coverD, COVER);
      else B(fx, y0 + fh / 2, zFin, finW, fh, finD, METAL);
    }
  }
}
function dowseNow(box, width, height) {
  // Modern-day front of 655 Massachusetts Ave (surviving Dowse building), front facade only.
  // Local metres: x centred (-width/2..width/2), y from 0 to height, facade plane at z=0, outward +Z.
  // SOURCED (CDD memo + Urban Design report, 2024-01-04): 3 storeys; highly glazed storefronts;
  //   dark/black bulkheads, piers and mullions; traditional painted sign band (black, gold letters);
  //   gooseneck lights; frame building (2010 history page). Wood shingle/shake walls (assessment 2027).
  // GUESSED (flagged): all dimensions, bay counts, door positions, trim colours, window sizes, cornice form.
  var W = Math.max(4, width), H = Math.max(6, height);
  var SHINGLE = 0x7d6a55, TRIM = 0xe8e2d6, DARK = 0x2a2724, GLASS = 0x2e4550, GOLDBAND = 0x1c1b1a, LAMP = 0x3a3a3a, SILL = 0xd9d2c3;
  function b(x, y, z, w, h, d, c) { box(x, y, z, w, h, d, c, 0); }
  var G = Math.min(4.2, Math.max(3.2, H * 0.36));     // GUESS: storefront storey height
  var U = (H - G - 0.6) / 2;                         // two upper storeys (sourced: 3 storeys); 0.6 m eave/cornice (guess)
  // Wall plane (shingle) behind everything
  b(0, H / 2, -0.1, W, H, 0.2, SHINGLE);
  // Corner boards (GUESS: painted trim)
  b(-W / 2 + 0.1, G + (H - G) / 2, 0.03, 0.2, H - G, 0.06, TRIM);
  b(W / 2 - 0.1, G + (H - G) / 2, 0.03, 0.2, H - G, 0.06, TRIM);
  // ---- Storefront: highly glazed bays (sourced), black piers/bulkheads/mullions (sourced) ----
  var nb = Math.max(2, Math.round(W / 4));          // GUESS: storefront bay count
  var bw = W / nb;
  for (var i = 0; i <= nb; i++) {
    var px = -W / 2 + bw * i; px = Math.min(W / 2 - 0.15, Math.max(-W / 2 + 0.15, px));
    b(px, G / 2, 0.08, 0.3, G, 0.16, DARK);                     // pier
  }
  var glassTop = G - 0.9;                                       // below sign band
  for (var k = 0; k < nb; k++) {
    var cx = -W / 2 + bw * (k + 0.5), inner = bw - 0.3;
    var hasDoor = (k === nb - 1);                               // GUESS: entry in the corner-most bay (+X side)
    var dw = hasDoor ? 1.0 : 0;
    var gw = inner - dw;
    var gx = cx - dw / 2;
    b(gx, 0.3, 0.05, gw, 0.6, 0.1, DARK);                       // bulkhead
    b(gx, 0.6 + (glassTop - 0.6) / 2, 0.02, gw - 0.05, glassTop - 0.6, 0.04, GLASS);
    b(gx, 0.6 + (glassTop - 0.6) / 2, 0.06, 0.06, glassTop - 0.6, 0.06, DARK);   // centre mullion
    if (hasDoor) {
      var dx = cx + inner / 2 - dw / 2;
      b(dx, (glassTop) / 2, -0.04, dw - 0.1, glassTop, 0.04, GLASS);            // glazed door, set in slightly (guess)
      b(dx - dw / 2 + 0.03, glassTop / 2, 0.04, 0.06, glassTop, 0.08, DARK);
      b(dx + dw / 2 - 0.03, glassTop / 2, 0.04, 0.06, glassTop, 0.08, DARK);
    }
    b(cx, glassTop + 0.15, 0.04, inner, 0.3, 0.06, GLASS);      // transom strip (GUESS)
    b(cx, glassTop + 0.02, 0.06, inner, 0.05, 0.06, DARK);      // transom bar
  }
  // Sign band: traditional painted band, black (sourced); letters omitted
  b(0, G - 0.35, 0.09, W - 0.2, 0.6, 0.06, GOLDBAND);
  b(0, G - 0.02, 0.12, W, 0.06, 0.16, TRIM);                    // cap moulding (GUESS)
  // Gooseneck lights (sourced), one per bay (count GUESS)
  for (var g = 0; g < nb; g++) {
    var lx = -W / 2 + bw * (g + 0.5);
    b(lx, G + 0.25, 0.15, 0.06, 0.5, 0.06, LAMP);
    b(lx, G + 0.5, 0.35, 0.06, 0.06, 0.4, LAMP);
    b(lx, G + 0.45, 0.55, 0.25, 0.08, 0.2, LAMP);
  }
  // ---- Upper storeys: double-hung windows with trim (bay count, size GUESS) ----
  var nw = Math.max(3, Math.round(W / 2.6));
  var ww = Math.min(1.0, (W / nw) * 0.5), wh = Math.min(1.6, U * 0.55);
  for (var f = 0; f < 2; f++) {
    var y0 = G + U * f, wy = y0 + U * 0.5;
    if (f > 0) b(0, y0, 0.03, W - 0.4, 0.12, 0.06, TRIM);       // floor-line band (GUESS)
    for (var m = 0; m < nw; m++) {
      var x = -W / 2 + (W / nw) * (m + 0.5);
      b(x, wy, 0.01, ww, wh, 0.02, GLASS);
      b(x, wy, 0.03, ww, 0.05, 0.04, TRIM);                     // meeting rail
      b(x - ww / 2 - 0.06, wy, 0.04, 0.12, wh + 0.2, 0.08, TRIM); // side casings
      b(x + ww / 2 + 0.06, wy, 0.04, 0.12, wh + 0.2, 0.08, TRIM);
      b(x, wy + wh / 2 + 0.12, 0.05, ww + 0.4, 0.16, 0.1, TRIM); // head
      b(x, wy - wh / 2 - 0.05, 0.06, ww + 0.3, 0.08, 0.12, SILL); // sill
    }
  }
  // Eave / cornice trim at the top (GUESS: simple boxed eave)
  b(0, H - 0.45, 0.05, W, 0.3, 0.1, TRIM);
  b(0, H - 0.15, 0.2, W, 0.3, 0.4, TRIM);
}

export {bands,curtain,dowseNow}
