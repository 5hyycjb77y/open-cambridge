export function brick(T, opts) {
  // Seeded neutral brick facade texture, tiles every 3.2 m x 3.2 m. Multiply with a wall colour (map on a coloured material).
  // opts: { seed: int, size: px (multiple of 96; 1152 default, 576 for mobile), streaks: int, pixelsOnly: bool }
  opts = opts || {};
  var N = opts.size || 1152, seed = (opts.seed == null ? 152 : opts.seed) >>> 0;
  if (N % 96) throw new Error('size must be a multiple of 96 so every course and brick lands on whole pixels');
  var COURSES = 48, STRETCHERS = 16, HEADER_EVERY = 6;     // 48 x 66.7 mm courses, 16 x 200 mm stretchers per 3.2 m
  var ch = N / COURSES, sw = N / STRETCHERS, hw = sw / 2;
  var pxPerM = N / 3.2, jw = Math.max(1, Math.round(0.0095 * pxPerM)); // 3/8 in joint
  function hash(a, b, c) {                                  // integer hash -> [0,1)
    var h = (seed ^ Math.imul(a + 0x9e3779b9 | 0, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15 | 0, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1 | 0, 0x27d4eb2f)) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  var nStreak = opts.streaks == null ? 10 : opts.streaks, streaks = [];
  for (var s = 0; s < nStreak; s++) streaks.push({
    x: hash(s, 1, 99) * N, w: (0.02 + hash(s, 2, 99) * 0.07) * pxPerM, top: hash(s, 3, 99) * N,
    len: (0.5 + hash(s, 4, 99) * 1.4) * pxPerM, k: 0.04 + hash(s, 5, 99) * 0.08 });
  var data = new Uint8ClampedArray(N * N * 4);
  for (var y = 0; y < N; y++) {
    var c = Math.floor(y / ch), fy = y - c * ch, header = (c % HEADER_EVERY) === HEADER_EVERY - 1;
    var uw = header ? hw : sw, off = header ? 0 : (c % 2) * hw;
    for (var x = 0; x < N; x++) {
      var xs = (x - off + N) % N, u = Math.floor(xs / uw), fx = xs - u * uw, v;
      var mortar = fy < jw || fx < jw;
      if (mortar) v = 0.975 + (hash(x, y, 7) - 0.5) * 0.03;
      else {
        var base = 0.86 + hash(c, u, header ? 3 : 2) * 0.10 - (header ? 0.025 : 0);
        var edge = Math.min(fy - jw, ch - 1 - fy, fx - jw, uw - 1 - fx);
        v = base - (edge < 1 ? 0.025 : 0) + (hash(x, y, 5) - 0.5) * 0.035;
      }
      for (var i = 0; i < streaks.length; i++) {
        var st = streaks[i], dx = ((x - st.x) % N + N + N / 2) % N - N / 2, dy = ((y - st.top) % N + N) % N;
        if (Math.abs(dx) < st.w && dy < st.len) {
          var p = 1 - Math.abs(dx) / st.w; v -= st.k * p * p * (1 - dy / st.len);
        }
      }
      var b = Math.round(Math.min(1, Math.max(0, v)) * 255), o = (y * N + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = b; data[o + 3] = 255;
    }
  }
  if (opts.pixelsOnly) return { size: N, data: data, jointPx: jw };
  var canvas = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(N, N);
  canvas.width = N; canvas.height = N;
  canvas.getContext('2d').putImageData(new ImageData(data, N, N), 0, 0);
  var tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.userData.tileMetres = [3.2, 3.2];   // repeat = wallWidth/3.2, wallHeight/3.2
  tex.needsUpdate = true;
  return tex;
}

// OC159 granite curb texture for Three.js, Central Square circa 1916. INTERPRETATION.
// Deterministic, no imports. One texture = one 1.2 m curb segment (U) by a 0.30 m profile (V):
//   V 0.000-0.025 m  road-side arris (bevel, worn lighter)
//   V 0.025-0.150 m  dressed top face (6 in)
//   V 0.150-0.300 m  exposed vertical face, rougher, grime rising from the gutter
// Joints sit on the U borders, half on each edge, so repeated segments meet inside the joint.
// Seamless along U. Along V the profile bands do not repeat, so wrapT is ClampToEdgeWrapping.
// No tactile paving: none existed in 1916.

function granitePixels(width, seed, opts) {
  opts = opts || {};
  var W = width | 0;
  if (W < 64 || W % 4 !== 0) throw new RangeError('width must be a multiple of 4, at least 64');
  var H = W / 4;
  seed = (seed >>> 0) || 1;
  var segM = opts.segmentMetres || 1.2, profM = segM / 4;
  var pxPerM = W / segM;
  var jointW = opts.joints === false ? 0 : 2 * Math.max(1, Math.round((opts.jointMetres || 0.0127) * pxPerM / 2));
  var bevelRows = Math.max(2, Math.round(0.025 * pxPerM));
  var topEnd = Math.round(0.150 * pxPerM);
  var base = opts.base || [160, 154, 146]; // neutral warm grey

  function hash(a, b, c) {
    var h = (a * 374761393 + b * 668265263 + c * 2246822519 + seed * 3266489917) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  var lattices = {};
  function lattice(P, Q, oct) {
    var key = P + ':' + Q + ':' + oct, L = lattices[key];
    if (!L) {
      L = new Float32Array(P * Q);
      for (var j = 0; j < Q; j++) for (var i = 0; i < P; i++) L[j * P + i] = hash(i, j, oct);
      lattices[key] = L;
    }
    return L;
  }
  // Value noise periodic in both U and V (P cells across W, Q cells across H).
  function vnoise(x, y, P, Q, oct) {
    var L = lattice(P, Q, oct);
    var fx = x / W * P, fy = y / H * Q;
    var i0 = Math.floor(fx), j0 = Math.floor(fy), tx = fx - i0, ty = fy - j0;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    var i1 = (i0 + 1) % P, j1 = (j0 + 1) % Q;
    i0 %= P; j0 %= Q;
    var a = L[j0 * P + i0], b = L[j0 * P + i1], c = L[j1 * P + i0], d = L[j1 * P + i1];
    var top = a + (b - a) * tx;
    return top + ((c + (d - c) * tx) - top) * ty;
  }
  // Crystal-sized cells: one random mineral per cell, cells wrap in U and V.
  var cell = Math.max(2, Math.round(0.004 * pxPerM)); // about 4 mm grains
  var CX = Math.floor(W / cell), CY = Math.floor(H / cell);
  function grain(x, y) {
    var cx = Math.floor(x / W * CX) % CX, cy = Math.floor(y / H * CY) % CY;
    return hash(cx, cy, 5);
  }

  var px = new Uint8ClampedArray(W * H * 4);
  for (var y = 0; y < H; y++) {
    var band = y < bevelRows ? 0 : (y < topEnd ? 1 : 2);
    for (var x = 0; x < W; x++) {
      var m = (vnoise(x, y, 4, 1, 1) - 0.5) * 14 + (vnoise(x, y, 24, 6, 2) - 0.5) * 8;
      var r = base[0] + m, g = base[1] + m, b = base[2] + m;
      // Mineral flecks (proportions are an artistic choice, not measured).
      var gr = grain(x, y), fine = hash(x, y, 9);
      if (gr < 0.10) { r -= 70; g -= 70; b -= 66; }               // biotite / hornblende, dark
      else if (gr < 0.32) { r += 24; g += 22; b += 20; }          // plagioclase, white-grey
      else if (gr < 0.44) { r += 18; g += 6; b += 2; }            // alkali feldspar, faint pink
      else if (gr < 0.70) { r -= 6; g -= 4; b -= 1; }             // quartz, cool grey
      var tex = (fine - 0.5) * (band === 2 ? 26 : 14);            // face is rougher than the dressed top
      r += tex; g += tex; b += tex;
      // Profile bands.
      if (band === 0) { var k = 14 * (1 - y / bevelRows); r += 10 + k; g += 10 + k; b += 9 + k; }  // worn arris
      else if (band === 1) { r += 4; g += 4; b += 4; }
      else {
        var depth = (y - topEnd) / (H - topEnd);                    // 0 at top of face, 1 at gutter
        if (y === topEnd || y === topEnd + 1) { r -= 22; g -= 22; b -= 20; } // shadow under the arris line
        var grime = 10 + 34 * depth * depth * (0.6 + 0.8 * vnoise(x, y, 16, 3, 4));
        r -= grime; g -= grime * 1.02; b -= grime * 1.08;           // brownish street grime
      }
      // General grime blotches, periodic so they wrap.
      var blot = vnoise(x, y, 8, 2, 6);
      if (blot > 0.62) { var f = (blot - 0.62) * 45; r -= f; g -= f; b -= f * 1.1; }
      // Joints on the U borders: mortar line, grime halo, small chips at the arris.
      if (jointW > 0) {
        var dj = Math.min(x + 0.5, W - x - 0.5);
        if (dj < jointW / 2) { r = 92 + (fine - 0.5) * 10; g = 86 + (fine - 0.5) * 10; b = 78 + (fine - 0.5) * 10; }
        else if (dj < jointW / 2 + 6) { var hal = (jointW / 2 + 6 - dj) * 3; r -= hal; g -= hal; b -= hal * 1.1; }
        if (band === 0 && dj >= jointW / 2 && dj < jointW / 2 + 4 && hash(x, y, 13) < 0.5) { r -= 28; g -= 28; b -= 26; }
      }
      var o = (y * W + x) * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return { data: px, width: W, height: H, grainCells: CX, bevelRows: bevelRows, topEndRow: topEnd, jointPx: jointW, metresPerPixel: 1 / pxPerM };
}

export function granite(T, opts) {
  opts = opts || {};
  var width = opts.width || 512; // 512 x 128: power of two, 256 KiB RGBA, about 2.3 mm per pixel
  var res = granitePixels(width, opts.seed == null ? 1 : opts.seed, opts);
  var canvas;
  if (typeof document !== 'undefined' && document.createElement) {
    canvas = document.createElement('canvas');
    canvas.width = res.width; canvas.height = res.height;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(res.width, res.height);
  } else {
    throw new Error('granite needs a DOM canvas or OffscreenCanvas');
  }
  var ctx = canvas.getContext('2d');
  var img = ctx.createImageData(res.width, res.height);
  img.data.set(res.data);
  ctx.putImageData(img, 0, 0);
  var tex = new T.CanvasTexture(canvas);
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.ClampToEdgeWrapping;
  if (T.SRGBColorSpace !== undefined) tex.colorSpace = T.SRGBColorSpace;
  if (opts.anisotropy) tex.anisotropy = opts.anisotropy;
  tex.userData = tex.userData || {};
  tex.userData.segmentMetres = opts.segmentMetres || 1.2;
  tex.userData.profileMetres = (opts.segmentMetres || 1.2) / 4;
  tex.userData.bands = { arrisEndV: res.bevelRows / res.height, topFaceEndV: res.topEndRow / res.height };
  tex.needsUpdate = true;
  return tex;
}
