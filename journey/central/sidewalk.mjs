// OC147 seamless concrete sidewalk texture for Three.js. Deterministic, no imports.
// One texture = one 2 m x 2 m panel. The expansion joint lies on the texture border,
// half on each side, so tiles meet in the middle of the joint and the seam hides there.
// Use: const tex = sidewalk(THREE, { seed: 3 }); tex.repeat.set(lengthM / 2, widthM / 2);

function sidewalkPixels(size, seed, opts) {
  opts = opts || {};
  var N = size | 0;
  if (N < 16) throw new RangeError('size must be at least 16');
  seed = (seed >>> 0) || 1;
  var tileM = opts.tileMetres || 2;
  // Joint width in pixels, always even so each tile edge carries exactly half; at least 2 px.
  var jointW = opts.joint === false ? 0 : 2 * Math.max(1, Math.round(N * (opts.jointMetres || 0.008) / tileM / 2));
  var chipsOn = opts.chips !== false && jointW > 0;
  var stainsOn = opts.stains !== false;
  var base = opts.base || [168, 165, 158];

  function hash(a, b, c) {
    var h = (a * 374761393 + b * 668265263 + c * 2246822519 + seed * 3266489917) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  var rs = seed;
  function rand() { // mulberry32
    rs = (rs + 0x6D2B79F5) >>> 0;
    var t = rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // Periodic value noise: P lattice cells across the tile, lattice indices wrap, so it tiles.
  // Lattice values are cached per octave so each sample is 4 array reads.
  var lattices = {};
  function lattice(P, oct) {
    var key = P + ':' + oct, L = lattices[key];
    if (!L) {
      L = new Float32Array(P * P);
      for (var j = 0; j < P; j++) for (var i = 0; i < P; i++) L[j * P + i] = hash(i, j, oct);
      lattices[key] = L;
    }
    return L;
  }
  function vnoise(x, y, P, oct) {
    var L = lattice(P, oct);
    var fx = x / N * P, fy = y / N * P;
    var i0 = Math.floor(fx), j0 = Math.floor(fy);
    var tx = fx - i0, ty = fy - j0;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    var i1 = (i0 + 1) % P, j1 = (j0 + 1) % P;
    i0 %= P; j0 %= P;
    var a = L[j0 * P + i0], b = L[j0 * P + i1], c = L[j1 * P + i0], d = L[j1 * P + i1];
    var top = a + (b - a) * tx;
    return top + ((c + (d - c) * tx) - top) * ty; // 0..1
  }
  function wrapD(a, b) { var d = Math.abs(a - b) % N; return Math.min(d, N - d); }

  // Stains: soft blobs with noisy edges, distances measured on the torus so they wrap.
  var stains = [];
  if (stainsOn) {
    var ns = 4 + Math.floor(rand() * 5);
    for (var s = 0; s < ns; s++) {
      stains.push({ x: rand() * N, y: rand() * N, r: N * (0.04 + rand() * 0.14), k: 5 + rand() * 14, warm: rand() < 0.4 });
    }
  }
  // Edge chips along the two joint lines (x = 0 and y = 0, which wrap to x = N and y = N).
  var chips = [];
  if (chipsOn) {
    var nc = Math.max(4, Math.round(N / 40));
    for (var c = 0; c < nc; c++) {
      chips.push({
        axis: rand() < 0.5 ? 0 : 1,              // 0: joint along x = 0 (vertical line), 1: along y = 0
        at: rand() * N,                           // position along the joint
        len: N * (0.008 + rand() * 0.022),        // chip length
        depth: jointW / 2 + 1 + rand() * N * 0.009,
        side: rand() < 0.5 ? -1 : 1
      });
    }
  }
  var speckle = N * N / 70;
  var px = new Uint8ClampedArray(N * N * 4);
  var maxChipDepth = 0;
  for (c = 0; c < chips.length; c++) maxChipDepth = Math.max(maxChipDepth, chips[c].depth);

  for (var y = 0; y < N; y++) {
    for (var x = 0; x < N; x++) {
      // Large and mid scale mottling, fine aggregate grain.
      var v = (vnoise(x, y, 3, 1) - 0.5) * 18 + (vnoise(x, y, 12, 2) - 0.5) * 10 + (vnoise(x, y, 48, 3) - 0.5) * 6;
      var g = (hash(x, y, 7) - 0.5) * 14;
      var r = base[0] + v + g, gg = base[1] + v + g, b = base[2] + v + g;
      var hs = hash(x, y, 11);
      if (hs < speckle / (N * N) * 0.5) { r -= 38; gg -= 38; b -= 36; }        // dark stone
      else if (hs > 1 - speckle / (N * N) * 0.5) { r += 26; gg += 26; b += 24; } // light stone
      for (s = 0; s < stains.length; s++) {
        var st = stains[s];
        var ex = wrapD(x, st.x), ey = wrapD(y, st.y), lim2 = st.r * 1.4;
        if (ex > lim2 || ey > lim2) continue;
        var dd = Math.sqrt(ex * ex + ey * ey) / st.r;
        if (dd < 1.4) {
          var edge = dd + (vnoise(x, y, 24, 20 + s) - 0.5) * 0.6;
          if (edge < 1) {
            var f = st.k * (1 - edge * edge);
            r -= f * (st.warm ? 0.8 : 1); gg -= f * (st.warm ? 0.95 : 1); b -= f * (st.warm ? 1.2 : 1);
          }
        }
      }
      // Distance from pixel centre to the nearest joint line (tile border), in pixels.
      var dx = Math.min(x + 0.5, N - x - 0.5), dy = Math.min(y + 0.5, N - y - 0.5);
      if (jointW > 0) {
        var dj = Math.min(dx, dy);
        if (dj < jointW / 2) { r -= 62; gg -= 62; b -= 58; }
        else if (dj < jointW / 2 + 1.5) { r -= 18; gg -= 18; b -= 17; }   // shadowed arris
        else if (dj < jointW / 2 + 3) { r += 6; gg += 6; b += 6; }        // worn edge highlight
      }
      if (chipsOn && Math.min(dx, dy) >= jointW / 2 && Math.min(dx, dy) < maxChipDepth + 1) { // chips break the slab edge, not the joint core
        for (c = 0; c < chips.length; c++) {
          var ch = chips[c];
          var along = ch.axis === 0 ? y : x;
          var across = ch.axis === 0 ? x : y; // 0..N, joint at 0 == N
          var dAlong = wrapD(along, ch.at);
          if (dAlong > ch.len / 2) continue;
          var signed = across + 0.5 <= N / 2 ? across + 0.5 : across + 0.5 - N; // + right of joint, - left
          if (signed * ch.side <= 0) continue;
          var t = dAlong / (ch.len / 2);
          var lim = ch.depth * (1 - t * t) * (0.75 + 0.25 * hash(x, y, 31));
          if (Math.abs(signed) < lim) { r -= 30; gg -= 30; b -= 27; break; }
        }
      }
      var o = (y * N + x) * 4;
      px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return px;
}

export function sidewalk(T, opts) {
  opts = opts || {};
  var size = opts.size || 512; // about 3.9 mm per pixel for a 2 m panel; mobile friendly
  var canvas;
  if (typeof document !== 'undefined' && document.createElement) {
    canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(size, size);
  } else {
    throw new Error('sidewalk needs a DOM canvas or OffscreenCanvas');
  }
  var ctx = canvas.getContext('2d');
  var img = ctx.createImageData(size, size);
  img.data.set(sidewalkPixels(size, opts.seed == null ? 1 : opts.seed, opts));
  ctx.putImageData(img, 0, 0);
  var tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  if (T.SRGBColorSpace !== undefined) tex.colorSpace = T.SRGBColorSpace;
  if (opts.anisotropy) tex.anisotropy = opts.anisotropy;
  tex.userData = tex.userData || {};
  tex.userData.metresPerRepeat = opts.tileMetres || 2;
  tex.needsUpdate = true;
  return tex;
}
