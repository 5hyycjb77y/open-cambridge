// OC132 period street furniture, Central Square circa 1916. INTERPRETATION, not a survey.
// box(x, y, z, w, h, d, hex, yaw): centre in metres, Y up, numeric hex colour, Three.js yaw (radians).
// Each prop rotates its local layout by yaw about its base point (x, 0, z) and passes yaw to box.

function _placer(box, x, z, yaw) {
  var c = Math.cos(yaw), s = Math.sin(yaw);
  return function (lx, ly, lz, w, h, d, hex, localYaw) {
    // Three.js rotation about +Y: x' = x cos + z sin, z' = -x sin + z cos
    box(x + lx * c + lz * s, ly, z - lx * s + lz * c, w, h, d, hex, yaw + (localYaw || 0));
  };
}

// Ornate cast iron five-light lamp standard (four 12 in side globes, one 16 in top globe).
function furniture(box, x, z, yaw) {
  yaw = yaw || 0;
  var p = _placer(box, x, z, yaw);
  var IRON = 0x1f2620, TRIM = 0x2c352d, GLASS = 0xf1eee4, CONCRETE = 0xa9a59b;
  var IN = 0.0254, SIDE = 12 * IN, TOP = 16 * IN;
  var q = Math.PI / 4;

  p(0, 0.01, 0, 0.61, 0.02, 0.61, CONCRETE);          // foundation top at grade (2 ft square)
  p(0, 0.07, 0, 0.56, 0.10, 0.56, IRON);              // plinth tiers
  p(0, 0.295, 0, 0.48, 0.35, 0.48, IRON);
  p(0, 0.52, 0, 0.40, 0.10, 0.40, TRIM);
  p(0, 0.695, 0, 0.32, 0.25, 0.32, IRON);
  p(0, 0.55, 0, 0.44, 0.04, 0.44, TRIM, q);           // ornamental band, turned 45 deg
  p(0, 1.85, 0, 0.15, 2.06, 0.15, IRON);              // shaft core 0.82..2.88
  p(0.075, 1.85, 0, 0.03, 1.96, 0.05, TRIM);          // flutes
  p(-0.075, 1.85, 0, 0.03, 1.96, 0.05, TRIM);
  p(0, 1.85, 0.075, 0.05, 1.96, 0.03, TRIM);
  p(0, 1.85, -0.075, 0.05, 1.96, 0.03, TRIM);
  p(0, 0.95, 0, 0.23, 0.06, 0.23, IRON);              // collar rings
  p(0, 1.90, 0, 0.21, 0.05, 0.21, IRON);
  p(0, 2.85, 0, 0.23, 0.06, 0.23, IRON);
  p(0, 2.95, 0, 0.26, 0.08, 0.26, TRIM);              // capital
  p(0, 3.03, 0, 0.32, 0.06, 0.32, IRON, q);
  p(0, 3.15, 0, 1.10, 0.05, 0.05, IRON);              // crossarms
  p(0, 3.15, 0, 0.05, 0.05, 1.10, IRON);
  var ends = [[0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]];
  for (var i = 0; i < 4; i++) {
    var ex = ends[i][0], ez = ends[i][1];
    p(ex * 0.55, 3.05, ez * 0.55, 0.04, 0.15, 0.04, TRIM);       // scroll drop under arm
    p(ex, 3.2, ez, 0.12, 0.05, 0.12, TRIM);                      // globe holder
    var gy = 3.225 + SIDE / 2;
    p(ex, gy, ez, SIDE, SIDE * 0.82, SIDE * 0.7, GLASS);         // globe, two crossed boxes
    p(ex, gy, ez, SIDE * 0.7, SIDE * 0.82, SIDE, GLASS);
    p(ex, gy + SIDE * 0.41 + 0.02, ez, 0.08, 0.04, 0.08, IRON);  // globe cap
  }
  p(0, 3.25, 0, 0.08, 0.30, 0.08, IRON);              // centre stem 3.10..3.40
  p(0, 3.425, 0, 0.14, 0.05, 0.14, TRIM);             // top holder
  var ty = 3.45 + TOP / 2;
  p(0, ty, 0, TOP, TOP * 0.85, TOP * 0.7, GLASS);
  p(0, ty, 0, TOP * 0.7, TOP * 0.85, TOP, GLASS);
  p(0, ty + TOP * 0.425 + 0.06, 0, 0.06, 0.12, 0.06, IRON);   // finial
  p(0, ty + TOP * 0.425 + 0.16, 0, 0.03, 0.08, 0.03, TRIM);
}

// Chestnut utility pole, two 10-pin crossarms with locust pins and glass pony insulators.
function pole(box, x, z, yaw) {
  yaw = yaw || 0;
  var p = _placer(box, x, z, yaw);
  var WOOD = 0x5b4a3a, ARM = 0x6e5a44, PIN = 0x8a7350, GLASS = 0x8fc7c0;
  var IN = 0.0254;
  var H = 8.84;                    // above ground: 35 ft pole less 6 ft setting (interpretation)
  var BUTT = 0.30, TOPD = 7 * IN;  // butt width interpretation; 7 in top
  var SEGS = 5, segH = H / SEGS;
  for (var i = 0; i < SEGS; i++) {
    var t = (i + 0.5) / SEGS, wdt = BUTT + (TOPD - BUTT) * t;
    p(0, segH * (i + 0.5), 0, wdt, segH, wdt, WOOD);
  }
  p(0, H + 0.03, 0, TOPD * 0.8, 0.06, TOPD * 0.8, WOOD, Math.PI / 4);  // weathered top
  var ARM_L = 102 * IN, ARM_W = 2.625 * IN, ARM_H = 3.625 * IN;      // 10-pin arm, 2 5/8 x 3 5/8 in
  // Pin offsets from arm centre: 16 in centre gap, then 9 in spacing (partly legible in source).
  var offs = [8, 17, 26, 35, 44];
  var PIN_UP = 0.06, PIN_W = 1.75 * IN;
  var INS_H = 3.75 * IN, INS_D = 2.25 * IN;
  var armYs = [H - 0.30, H - 0.90];  // arm heights: interpretation
  for (var a = 0; a < 2; a++) {
    var ay = armYs[a];
    p(0, ay, TOPD / 2 + ARM_W / 2, ARM_L, ARM_H, ARM_W, ARM);  // arm on the pole face (local +Z)
    for (var k = 0; k < 10; k++) {
      var lx = (k < 5 ? -1 : 1) * offs[k % 5] * IN;
      var lz = TOPD / 2 + ARM_W / 2;
      var pinY = ay + ARM_H / 2 + PIN_UP / 2;
      p(lx, pinY, lz, PIN_W, PIN_UP, PIN_W, PIN);
      p(lx, ay + ARM_H / 2 + PIN_UP + INS_H / 2, lz, INS_D, INS_H, INS_D, GLASS);
    }
  }
}
// OC189 drop-in for shop() in journey/central/props.mjs. Period shopfront kit (Central Square,
// c. 1916). Plain JS, no imports, no text, no tenant names.
// shop(box, width, seed, lite): same frame as before: centre x=0, ground y=0, wall plane z=0,
// facade faces +Z. box(x, y, z, w, h, d, hex, yaw). Returns the number of boxes emitted.
// Envelope kept inside the old one: |x| <= W/2, 0 <= y <= 3.8, -1.7 <= z <= 1.65.
// Glass is 0x9fb8c0 so view.mjs draws it transparent. Budget: at most 110 boxes, or 64 with lite.
// All layouts, colours and goods are illustrative; they do not record real shops.
function shop(box, width, seed, lite) {
  var W = Math.min(9, Math.max(4, Number(width) || 4));
  var H = 3.8, half = W / 2, CAP = lite ? 64 : 110;
  var s = (Math.floor(Number(seed) || 0) ^ 0x9e3779b9) >>> 0;
  function rnd() { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length) % a.length]; }
  var n = 0;
  function b(x, y, z, w, h, d, c, yaw) { if (n >= CAP) return; n++; box(x, y, z, w, h, d, c, yaw || 0); }
  function room() { return CAP - n; }

  var frame = pick([0x1f3a2e, 0x2a2a2a, 0x3b2418, 0x23324a, 0x4a1f1f]);
  var metal = pick([0x8c6a2f, 0x5b5b5b, 0x3a3a3a]);
  var canvasA = pick([0x1d5a3a, 0x7a1f1f, 0x1f3f6e, 0x6b4a1f]), canvasB = 0xe8e0c8;
  var GLASS = 0x9fb8c0, prism = 0xc8d8d0, sill = 0x6e6a60;
  var back = pick([0x2a211b, 0x1c2023, 0x3a2a22]);            // back partition, wood or paint
  var drape = pick([0x5a1e22, 0x24344a, 0x3e3a26, 0x6a5a44]);   // display curtain
  var shelfC = pick([0x6a4c30, 0x8a7a64, 0x3a3a3a]);
  var goodsC = [0x8a2b2b, 0x2b5a8a, 0xc9b27a, 0x3d6b3d, 0xd9d2c0, 0x6b3d6b, 0xb07a3a, 0x5a5a5a];

  var pier = 0.28, pierD = 0.34, bulkTop = 0.55 + rnd() * 0.15, glassTop = 2.62, transTop = 3.22;
  var recessD = 0.8 + rnd() * 0.4, caseD = Math.min(1.15, recessD + 0.05);
  var pair = W >= 6.5 && rnd() < 0.5, doorW = pair ? 1.3 : 0.95, entryW = doorW + 0.6 + rnd() * 0.2;
  var inner = W - 2 * pier;
  var slot = pick([-1, 0, 0, 1]);
  var ex = slot * (inner / 2 - entryW / 2), eL = ex - entryW / 2, eR = ex + entryW / 2;

  // Piers, caps, blank sign band and cornice.
  b(-half + pier / 2, H / 2 - 0.15, 0, pier, H - 0.3, pierD, frame);
  b(half - pier / 2, H / 2 - 0.15, 0, pier, H - 0.3, pierD, frame);
  b(-half + pier / 2, H - 0.36, 0.02, pier, 0.12, pierD + 0.04, metal);
  b(half - pier / 2, H - 0.36, 0.02, pier, 0.12, pierD + 0.04, metal);
  b(0, (transTop + H - 0.22) / 2, 0.02, W, H - 0.22 - transTop, 0.12, frame);
  b(0, H - 0.11, 0.06, W, 0.22, 0.28, metal);
  // Shop interior seen past the displays: floor and a dim back room.
  b(0, 0.02, -1.35, inner, 0.04, 0.7, 0x4a3c30);
  b(0, 1.6, -1.6, inner, 3.0, 0.2, 0x141414);

  // Recessed entry: two-tone tiled floor, splayed glazed returns, soffit, door(s), transoms.
  b(ex, 0.03, -recessD / 2, entryW, 0.06, recessD, 0x7d7a72);
  b(ex, 0.065, -recessD / 2, entryW * 0.6, 0.01, recessD * 0.6, pick([0xd8d0c0, 0x2e2e2e, 0x8a3a2a]));
  var ang = Math.atan2((entryW - doorW) / 2, recessD), sideLen = Math.hypot((entryW - doorW) / 2, recessD);
  for (var sd = -1; sd <= 1; sd += 2) {
    var sx = ex + sd * (entryW + doorW) / 4;
    b(sx, bulkTop / 2, -recessD / 2, 0.1, bulkTop, sideLen, frame, sd * ang);
    b(sx, (bulkTop + glassTop) / 2, -recessD / 2, 0.02, glassTop - bulkTop, sideLen, GLASS, sd * ang);
  }
  b(ex, glassTop + 0.01, -recessD / 2, entryW - 0.05, 0.03, recessD - 0.05, 0xd8cdb8);   // soffit
  var leaves = pair ? 2 : 1, lw = doorW / leaves;
  for (var l = 0; l < leaves; l++) {
    var lx = ex - doorW / 2 + lw * (l + 0.5);
    b(lx, 1.1, -recessD, lw - 0.02, 2.2, 0.06, frame);
    b(lx, 1.38, -recessD + 0.035, lw - 0.2, 1.15, 0.01, GLASS);
    b(lx, 0.45, -recessD + 0.035, lw - 0.2, 0.4, 0.012, metal);      // lower panel
    b(lx + (leaves === 2 ? (l ? -1 : 1) : (slot >= 0 ? -1 : 1)) * (lw / 2 - 0.12), 1.0, -recessD + 0.07, 0.04, 0.22, 0.04, metal);
  }
  b(ex, (2.2 + transTop) / 2, -recessD, doorW, transTop - 2.25, 0.03, pick([prism, GLASS]));
  b(ex, (glassTop + transTop) / 2, 0.02, entryW, transTop - glassTop - 0.04, 0.012, prism);
  b(ex, glassTop, 0.03, entryW, 0.05, 0.08, metal);

  // Awning: striped, plain, or rolled up (varied fittings, no lettering).
  var kind = pick(['striped', 'striped', 'plain', 'rolled']);
  var aTop = transTop + 0.12, aW = W - 0.1;
  b(0, aTop + 0.06, 0.1, aW, 0.12, 0.16, metal);
  if (kind === 'rolled') b(0, aTop - 0.06, 0.22, aW, 0.14, 0.14, canvasA);
  else {
  var proj = 1.2 + rnd() * 0.4, aDrop = 0.45, tiers = lite ? 2 : 3;
  var stripeW = 0.5 + rnd() * 0.2, stripes = Math.floor(aW / stripeW); stripeW = aW / stripes;
  var plain = kind === 'plain' || !!lite;
  for (var ti = 0; ti < tiers; ti++) {
    var z0 = 0.18 + (proj - 0.18) * ti / tiers, z1 = 0.18 + (proj - 0.18) * (ti + 1) / tiers, ty = aTop - aDrop * (ti + 0.5) / tiers;
    b(0, ty, (z0 + z1) / 2, aW, 0.02, z1 - z0, plain ? canvasA : canvasB);
    if (!plain && room() > stripes / 2 + 6) for (var k2 = 0; k2 < stripes; k2 += 2) b(-aW / 2 + stripeW * (k2 + 0.5), ty + 0.006, (z0 + z1) / 2, stripeW, 0.02, z1 - z0 + 0.004, canvasA);
  }
  var valH = 0.25 + rnd() * 0.1;
  b(0, aTop - aDrop - valH / 2, proj - 0.025, aW, valH, 0.02, plain ? canvasA : canvasB);
  b(0, aTop - aDrop, proj - 0.02, aW, 0.03, 0.03, metal);
  b(-aW / 2 + 0.03, aTop - aDrop / 2, proj / 2 + 0.09, 0.03, 0.03, proj - 0.18, metal);
  b(aW / 2 - 0.03, aTop - aDrop / 2, proj / 2 + 0.09, 0.03, 0.03, proj - 0.18, metal);
  }

  var bays = [];
  if (eL - (-half + pier) > 0.6) bays.push([-half + pier, eL]);
  if ((half - pier) - eR > 0.6) bays.push([eR, half - pier]);
  var style = pick(['tiers', 'shelves', 'stands']);
  for (var i = 0; i < bays.length; i++) {
    var x0 = bays[i][0], x1 = bays[i][1], bw = x1 - x0, cx = (x0 + x1) / 2;
    // Front layer: bulkhead, panel, sill, plate glass, prism transom, transom bar, mullions.
    b(cx, bulkTop / 2, 0.04, bw, bulkTop, 0.12, frame);
    b(cx, bulkTop / 2, 0.105, bw - 0.24, bulkTop - 0.2, 0.01, metal);
    b(cx, bulkTop + 0.03, 0.08, bw, 0.06, 0.2, sill);
    b(cx, (bulkTop + glassTop) / 2 + 0.03, 0.02, bw, glassTop - bulkTop - 0.06, 0.012, GLASS);
    b(cx, (glassTop + transTop) / 2, 0.02, bw, transTop - glassTop - 0.04, 0.012, prism);
    b(cx, glassTop, 0.03, bw, 0.05, 0.08, metal);
    var mull = Math.max(2, 1 + Math.floor(bw / 1.8));
    for (var m = 1; m < mull; m++) b(x0 + bw * m / mull, (bulkTop + transTop) / 2, 0.035, 0.05, transTop - bulkTop, 0.06, metal);
    // Display case: floor, side wall at the entry, ceiling with a light rail, back partition.
    b(cx, bulkTop - 0.02, -caseD / 2, bw - 0.04, 0.06, caseD - 0.04, 0x5a4632);
    b(cx, glassTop - 0.03, -caseD / 2, bw - 0.04, 0.04, caseD - 0.04, 0xd8cdb8);
    b(cx, glassTop - 0.09, -0.12, bw - 0.3, 0.04, 0.04, 0xfff0cf);
    var openSide = Math.abs(x0 - eR) < 1e-6 ? x0 : x1;
    b(openSide, (bulkTop + glassTop) / 2, -caseD / 2, 0.04, glassTop - bulkTop, caseD - 0.04, back);
    var dr = rnd() < 0.5;
    b(cx, (bulkTop + glassTop) / 2, -caseD + 0.03, bw - 0.04, glassTop - bulkTop, 0.04, dr ? drape : back);
    if (dr && !lite) for (var p = 0; p < 3; p++) b(x0 + bw * (p + 0.5) / 3, (bulkTop + glassTop) / 2, -caseD + 0.08, 0.06, glassTop - bulkTop - 0.1, 0.04, drape); // folds
    // Middle and front layers vary by style; each stops when the budget for this bay runs out.
    var bayCap = n + Math.floor((room() - (bays.length - i - 1) * 24) / (bays.length - i));
    if (style === 'tiers') {
      for (var t = 0; t < 3 && n < bayCap; t++) {
        var tz = -0.25 - t * (caseD - 0.35) / 3, th = 0.12 + t * 0.22;
        b(cx, bulkTop + th / 2, tz, bw - 0.2, th, 0.24, shelfC);
        goods(x0 + 0.15, x1 - 0.15, bulkTop + th, tz, 0.18, 2 + Math.floor(rnd() * 3), bayCap);
      }
    } else if (style === 'shelves') {
      for (var k = 0; k < 3 && n < bayCap; k++) {
        var sy = bulkTop + 0.45 + k * 0.55, sz = -caseD + 0.25;
        b(cx, sy, sz, bw - 0.2, 0.03, 0.3, shelfC);
        goods(x0 + 0.15, x1 - 0.15, sy + 0.015, sz, 0.2, 2 + Math.floor(rnd() * 3), bayCap);
      }
      if (n < bayCap) goods(x0 + 0.2, x1 - 0.2, bulkTop + 0.01, -0.3, 0.2, 2, bayCap);
    } else {
      var ns = Math.max(1, Math.min(3, Math.floor(bw / 0.9)));
      for (var q = 0; q < ns && n < bayCap; q++) {
        var qx = x0 + bw * (q + 0.5) / ns, qh = 0.5 + rnd() * 0.8, qz = -0.35 - rnd() * (caseD - 0.6);
        b(qx, bulkTop + 0.02, qz, 0.34, 0.04, 0.34, metal);            // stand foot
        b(qx, bulkTop + qh / 2, qz, 0.04, qh, 0.04, metal);            // stem
        b(qx, bulkTop + qh, qz, 0.32, 0.03, 0.32, shelfC);             // top
        goods(qx - 0.12, qx + 0.12, bulkTop + qh + 0.015, qz, 0.1, 1, bayCap);
      }
      // Hanging rod with goods on hooks.
      if (n + 4 < bayCap) {
        var ry = glassTop - 0.35, rz = -caseD / 2;
        b(cx, ry, rz, bw - 0.3, 0.025, 0.025, metal);
        for (var h = 0; h < 3; h++) b(x0 + 0.3 + (bw - 0.6) * (h + 0.5) / 3, ry - 0.22, rz, 0.16, 0.38, 0.05, pick(goodsC));
      }
    }
  }

  function goods(a0, a1, y, z, spread, count, limit) {
    for (var g = 0; g < count && n < limit; g++) {
      var gw = 0.12 + rnd() * 0.22, gh = 0.1 + rnd() * 0.4, gd = 0.1 + rnd() * 0.15;
      var gx = a0 + gw / 2 + rnd() * Math.max(0, a1 - a0 - gw);
      b(gx, y + gh / 2, z + (rnd() - 0.5) * spread * 0.5, gw, gh, gd, pick(goodsC), (rnd() - 0.5) * 0.5);
    }
  }

  return n;
}
function grant(box) {
  // Interpretive model of the Grant Building (1873-1967), Central Square, as it may have looked about 1916.
  // Local metres, footprint centred on origin, ground at Y=0. Front (+Z) = Massachusetts Ave facade;
  // right (+X) = Prospect St facade (interpretation: Grant Building on the NW corner, Prospect St to its east).
  // All dimensions are ESTIMATES; no measured drawings or dimensions were found.
  var W = 18.0, D = 14.0;            // footprint estimate (Mass Ave frontage x Prospect St depth)
  var G = 4.2, U = 3.6, N = 3;       // ground storey height, upper storey height, upper storey count (estimates)
  var H = G + U * N;                 // wall height to cornice base = 15.0
  var BRICK = 0x8a3b2a, STONE = 0xc9b79c, GLASS = 0x1e2a33, SHOP = 0x2b3a40, TRIM = 0x5a4632, CORN = 0xb8a98f, ROOF = 0x3a3a3a;
  var T = 0.15;                      // window recess depth
  var n = 0;
  function b(x, y, z, w, h, d, c, yaw) { box(x, y, z, w, h, d, c, yaw || 0); n++; }

  // Main brick mass
  b(0, H / 2, 0, W, H, D, BRICK);
  // Ground-floor storefront band (slightly projecting stone piers + recessed glazing) on the two street faces
  var bays = 5, bw = W / bays;
  for (var i = 0; i < bays; i++) {
    var cx = -W / 2 + bw * (i + 0.5);
    b(cx, G * 0.55, D / 2 + 0.01 - T / 2, bw * 0.78, G * 0.8, T + 0.02, SHOP);          // recessed shop glass
    b(-W / 2 + bw * i + 0.15, G / 2, D / 2 + 0.06, 0.3, G, 0.12, STONE);               // pier
  }
  b(W / 2 - 0.15, G / 2, D / 2 + 0.06, 0.3, G, 0.12, STONE);
  var sbays = 4, sbw = D / sbays;
  for (var j = 0; j < sbays; j++) {
    var cz = D / 2 - sbw * (j + 0.5);
    b(W / 2 + 0.01 - T / 2, G * 0.55, cz, T + 0.02, G * 0.8, sbw * 0.7, SHOP);
    b(W / 2 + 0.06, G / 2, D / 2 - sbw * j - 0.15, 0.12, G, 0.3, STONE);
  }
  // Sign / belt course above storefronts
  b(0, G + 0.15, D / 2 + 0.1, W + 0.2, 0.3, 0.2, STONE);
  b(W / 2 + 0.1, G + 0.15, 0, 0.2, 0.3, D + 0.2, STONE);

  // Upper-storey windows: recessed glass, stone sill and lintel; string course each floor
  var fwin = 6, swin = 5, ww = 1.0, wh = 2.0;
  for (var f = 0; f < N; f++) {
    var y0 = G + U * f, wy = y0 + 0.9 + wh / 2;
    for (var k = 0; k < fwin; k++) {
      var x = -W / 2 + (W / fwin) * (k + 0.5);
      b(x, wy, D / 2 + 0.005 - T / 2, ww, wh, T + 0.01, GLASS);
      b(x, wy - wh / 2 - 0.06, D / 2 + 0.05, ww + 0.2, 0.12, 0.12, STONE);   // sill
      b(x, wy + wh / 2 + 0.12, D / 2 + 0.04, ww + 0.3, 0.24, 0.1, STONE);    // lintel
    }
    for (var m = 0; m < swin; m++) {
      var z = D / 2 - (D / swin) * (m + 0.5);
      b(W / 2 + 0.005 - T / 2, wy, z, T + 0.01, wh, ww, GLASS);
      b(W / 2 + 0.05, wy - wh / 2 - 0.06, z, 0.12, 0.12, ww + 0.2, STONE);
      b(W / 2 + 0.04, wy + wh / 2 + 0.12, z, 0.1, 0.24, ww + 0.3, STONE);
    }
    if (f > 0) {
      b(0, y0, D / 2 + 0.04, W, 0.12, 0.08, TRIM);
      b(W / 2 + 0.04, y0, 0, 0.08, 0.12, D, TRIM);
    }
  }
  // Corner quoin strip at the Mass Ave / Prospect St corner
  b(W / 2 - 0.2, G + (H - G) / 2, D / 2 - 0.2, 0.5, H - G, 0.5, BRICK);

  // Cornice: frieze, bracket row, projecting crown (two street faces), wrapping slightly on rear/left
  b(0, H + 0.25, D / 2 + 0.15, W + 0.3, 0.5, 0.3, CORN);
  b(W / 2 + 0.15, H + 0.25, 0, 0.3, 0.5, D + 0.3, CORN);
  var nb = 12;
  for (var q = 0; q < nb; q++) {
    b(-W / 2 + (W / nb) * (q + 0.5), H + 0.65, D / 2 + 0.3, 0.2, 0.3, 0.45, CORN);
  }
  for (var r = 0; r < 9; r++) {
    b(W / 2 + 0.3, H + 0.65, D / 2 - (D / 9) * (r + 0.5), 0.45, 0.3, 0.2, CORN);
  }
  b(0, H + 0.9, D / 2 + 0.5, W + 1.0, 0.2, 0.8, CORN);
  b(W / 2 + 0.5, H + 0.9, 0, 0.8, 0.2, D + 1.0, CORN);
  // Low parapet and flat roof
  b(0, H + 0.5, 0, W, 1.0, D, BRICK);
  b(0, H + 1.02, 0, W - 0.4, 0.04, D - 0.4, ROOF);
  return n;
}
function tram(box) {
  // Proxy: Brill 15-bench open car (Hagerstown & Frederick 103, 1904) per hfrhs.org.
  // Units metres. Footprint centred at origin, ground y=0, front +Z, right +X.
  var FT = 0.3048;
  var L = 41.8333 * FT;      // 41'10" over bumpers (source)
  var W = 9.0 * FT;          // 9'0" width (source)
  var PLAT = (3 + 5/12) * FT;// 3'5" rail to platform (source)
  var ROOF = (12 + 8/12) * FT; // 12'8" rail to roof (source)
  var BODY = 33.0 * FT;      // 33'0" over posts (source)
  var WHEEL = 34/12 * FT;    // 34" wheel diameter (source)
  var WB = 4.0 * FT;         // 4'0" truck wheelbase (source)
  var GAUGE = 1.435;         // standard gauge (interpretation)
  var red = "#7a1f1a", cream = "#e8dcb5", wood = "#8b5a2b", dark = "#222222", metal = "#555555", roofc = "#3b3b3b";
  var hz = L / 2, hb = BODY / 2;
  var floorT = 0.12;
  // Underframe / floor deck spanning body and platforms
  box(0, PLAT - floorT/2, 0, W - 0.1, floorT, L - 0.3, wood, 0);
  // Side sills (red) along body
  box(-(W/2 - 0.06), PLAT - 0.25, 0, 0.12, 0.3, BODY, red, 0);
  box( (W/2 - 0.06), PLAT - 0.25, 0, 0.12, 0.3, BODY, red, 0);
  // Bumpers at each end
  box(0, PLAT - 0.15, hz - 0.1, W - 0.4, 0.2, 0.2, dark, 0);
  box(0, PLAT - 0.15, -hz + 0.1, W - 0.4, 0.2, 0.2, dark, 0);
  // Running boards (steps) both sides, two levels (2 steps per source)
  var rbY1 = PLAT - 0.55, rbY2 = PLAT - 0.95;
  box(-(W/2 + 0.12), rbY1, 0, 0.24, 0.05, BODY, wood, 0);
  box( (W/2 + 0.12), rbY1, 0, 0.24, 0.05, BODY, wood, 0);
  box(-(W/2 + 0.30), rbY2, 0, 0.18, 0.05, BODY * 0.9, wood, 0);
  box( (W/2 + 0.30), rbY2, 0, 0.18, 0.05, BODY * 0.9, wood, 0);
  // Step hangers
  for (var s = -3; s <= 3; s++) {
    var zz = s * BODY / 7;
    box(-(W/2 + 0.2), PLAT - 0.6, zz, 0.04, 0.7, 0.04, metal, 0);
    box( (W/2 + 0.2), PLAT - 0.6, zz, 0.04, 0.7, 0.04, metal, 0);
  }
  // Benches: 15 cross benches across body (source bench count)
  var N = 15, pitch = BODY / N;
  var postH = ROOF - PLAT - 0.25;
  for (var i = 0; i < N; i++) {
    var z = -hb + pitch * (i + 0.5);
    box(0, PLAT + 0.42, z, W - 0.3, 0.05, 0.42, wood, 0);          // seat
    box(0, PLAT + 0.2, z, W - 0.4, 0.4, 0.06, wood, 0);            // seat front/legs panel
    box(0, PLAT + 0.75, z - 0.2, W - 0.3, 0.5, 0.04, wood, 0);     // reversible back
    box(-(W/2 - 0.12), PLAT + 0.55, z, 0.06, 0.3, 0.42, wood, 0);   // end arm L
    box( (W/2 - 0.12), PLAT + 0.55, z, 0.06, 0.3, 0.42, wood, 0);   // end arm R
  }
  // Corner/side posts (N+1 per side)
  for (var p = 0; p <= N; p++) {
    var zp = -hb + pitch * p;
    box(-(W/2 - 0.05), PLAT + postH/2, zp, 0.08, postH, 0.08, red, 0);
    box( (W/2 - 0.05), PLAT + postH/2, zp, 0.08, postH, 0.08, red, 0);
  }
  // Canvas curtain rolls under eaves (interpretation)
  box(-(W/2 - 0.05), ROOF - 0.42, 0, 0.12, 0.12, BODY, cream, 0);
  box( (W/2 - 0.05), ROOF - 0.42, 0, 0.12, 0.12, BODY, cream, 0);
  // Letterboard / eave
  box(-(W/2 - 0.05), ROOF - 0.3, 0, 0.1, 0.18, BODY, red, 0);
  box( (W/2 - 0.05), ROOF - 0.3, 0, 0.1, 0.18, BODY, red, 0);
  // Roof: lower deck + raised monitor (clerestory)
  box(0, ROOF - 0.2, 0, W, 0.1, L - 0.6, roofc, 0);
  box(0, ROOF - 0.08, 0, W * 0.5, 0.16, BODY, cream, 0);
  box(0, ROOF - 0.0 - 0.02, 0, W * 0.55, 0.04, BODY, roofc, 0);
  // Platform dashes at each end (front/back) with headlamp
  [1, -1].forEach(function (sg) {
    var zd = sg * (hz - 0.45);
    box(0, PLAT + 0.55, zd, W - 0.3, 1.0, 0.06, red, 0);
    box(0, PLAT + 0.85, zd + sg * 0.06, 0.25, 0.25, 0.12, "#f2e6a0", 0); // headlamp
    box(0, PLAT + 0.7, sg * (hz - 0.95), 0.15, 1.1, 0.15, metal, 0);     // controller stand
    box(-(W/2 - 0.08), PLAT + postH/2, sg * (hz - 0.45), 0.08, postH, 0.08, red, 0);
    box( (W/2 - 0.08), PLAT + postH/2, sg * (hz - 0.45), 0.08, postH, 0.08, red, 0);
    // fender / cowcatcher
    box(0, 0.25, sg * (hz - 0.16), W - 0.8, 0.1, 0.3, dark, 0);
  });
  // Trucks: two Brill-type trucks, centres inferred at +/- 0.32*L
  var tc = 0.32 * L;
  [tc, -tc].forEach(function (zt) {
    box(0, WHEEL * 0.9, zt, GAUGE + 0.3, 0.25, WB + 0.7, dark, 0);       // truck frame
    box(0, PLAT - 0.35, zt, 1.0, 0.2, 1.0, metal, 0);                     // bolster
    [-WB/2, WB/2].forEach(function (dz) {
      box(0, WHEEL/2, zt + dz, GAUGE, 0.1, 0.1, metal, 0);               // axle
      [-1, 1].forEach(function (sx) {
        var x = sx * GAUGE / 2;
        // wheel approximated by 3 rotated slabs (yaw 0 only on a vertical disc => stack)
        box(x, WHEEL/2, zt + dz, 0.12, WHEEL, WHEEL * 0.42, dark, 0);
        box(x, WHEEL/2, zt + dz, 0.12, WHEEL * 0.42, WHEEL, dark, 0);
        box(x, WHEEL/2, zt + dz, 0.12, WHEEL * 0.8, WHEEL * 0.8, dark, 0);
        box(x + sx * 0.08, WHEEL/2, zt + dz, 0.04, 0.12, 0.12, metal, 0); // hub
      });
    });
  });
  // Trolley base on roof near rear, pole trailing to rear rising (stepped approximation)
  var baseZ = -0.15 * L;
  box(0, ROOF + 0.1, baseZ, 0.5, 0.15, 0.5, metal, 0);
  box(0, ROOF + 0.25, baseZ, 0.25, 0.2, 0.25, dark, 0);
  var poleLen = 4.6, segs = 16, ang = 22 * Math.PI / 180; // interpretation
  var dzS = poleLen * Math.cos(ang) / segs, dyS = poleLen * Math.sin(ang) / segs;
  for (var k = 0; k < segs; k++) {
    box(0, ROOF + 0.35 + dyS * (k + 0.5), baseZ - dzS * (k + 0.5), 0.06, dyS + 0.04, dzS + 0.02, dark, 0);
  }
  var tipY = ROOF + 0.35 + dyS * segs, tipZ = baseZ - dzS * segs;
  box(0, tipY + 0.03, tipZ, 0.12, 0.1, 0.12, metal, 0); // trolley wheel/harp
  // Retriever rope down to rear dash (interpretation)
  box(0, (tipY + PLAT + 1.0)/2, -(hz - 0.4), 0.02, tipY - PLAT - 1.0, 0.02, cream, 0);
}export {grant,tram,shop,furniture,pole}

export function dowse(box) {
  // Thomas Dowse house, Mass Ave at Prospect St, Cambridge, c.1916 reconstruction.
  // ALL DIMENSIONS ARE ESTIMATES (no measured source opened). Metres, footprint centered,
  // ground Y=0, front (+Z) = Massachusetts Ave elevation, Prospect St elevation = -X (interpretation).
  var W = 12.0, D = 12.0;            // est. footprint X by Z
  var G = 3.6, U = 3.0;              // est. ground and upper storey heights
  var H = G + 2 * U;                 // est. eave line 9.6
  var PL = 0.45;                     // est. foundation/plinth height
  var WALL = '#e8e2d0', TRIM = '#f7f5ee', GLASS = '#2b3440', ROOF = '#4a4a48', STONE = '#8c8a84', DOOR = '#5a3a24';
  var n = 0;
  function b(x, y, z, w, h, d, c) { box(x, y, z, w, h, d, c, 0); n++; }
  var hx = W / 2, hz = D / 2;
  // plinth and main wall block
  b(0, PL / 2, 0, W + 0.1, PL, D + 0.1, STONE);
  b(0, PL + (H - PL) / 2, 0, W, H - PL, D, WALL);
  // corner boards (all four corners)
  var cs = [[hx, hz], [-hx, hz], [hx, -hz], [-hx, -hz]];
  for (var i = 0; i < 4; i++) b(cs[i][0], PL + (H - PL) / 2, cs[i][1], 0.22, H - PL, 0.22, TRIM);
  // water table and floor bands on the two street elevations
  var bands = [PL + 0.1, G, G + U];
  for (i = 0; i < bands.length; i++) {
    b(0, bands[i], hz + 0.04, W, 0.18, 0.08, TRIM);
    b(-hx - 0.04, bands[i], 0, 0.08, 0.18, D, TRIM);
  }
  // frieze and cornice on the two street elevations, flat roof (current roll says tar-gravel)
  b(0, H - 0.3, hz + 0.05, W + 0.1, 0.45, 0.1, TRIM);
  b(-hx - 0.05, H - 0.3, 0, 0.1, 0.45, D + 0.1, TRIM);
  b(0, H + 0.12, 0, W + 0.7, 0.24, D + 0.7, TRIM);   // cornice overhang
  b(0, H + 0.3, 0, W, 0.12, D, ROOF);                // roof deck
  // window: casing projects 0.08 from wall, glass set 0.075 behind casing face (window depth)
  function winZ(x, y0, wd, ht) { // on +Z face
    var f = hz;
    b(x, y0 + ht / 2, f + 0.005, wd, ht, 0.01, GLASS);
    b(x - wd / 2 - 0.06, y0 + ht / 2, f + 0.04, 0.12, ht + 0.12, 0.08, TRIM);
    b(x + wd / 2 + 0.06, y0 + ht / 2, f + 0.04, 0.12, ht + 0.12, 0.08, TRIM);
    b(x, y0 + ht + 0.11, f + 0.05, wd + 0.36, 0.2, 0.1, TRIM);   // head
    b(x, y0 - 0.04, f + 0.06, wd + 0.3, 0.08, 0.12, TRIM);       // sill
  }
  function winX(z, y0, wd, ht) { // on -X face
    var f = -hx;
    b(f - 0.005, y0 + ht / 2, z, 0.01, ht, wd, GLASS);
    b(f - 0.04, y0 + ht / 2, z - wd / 2 - 0.06, 0.08, ht + 0.12, 0.12, TRIM);
    b(f - 0.04, y0 + ht / 2, z + wd / 2 + 0.06, 0.08, ht + 0.12, 0.12, TRIM);
    b(f - 0.05, y0 + ht + 0.11, z, 0.1, 0.2, wd + 0.36, TRIM);
    b(f - 0.06, y0 - 0.04, z, 0.12, 0.08, wd + 0.3, TRIM);
  }
  // bay counts are interpretations: 5 bays on Mass Ave, 4 on Prospect
  var fx = [-4.6, -2.3, 0, 2.3, 4.6], sz = [-4.2, -1.4, 1.4, 4.2];
  for (var f = 0; f < 2; f++) {
    var y0 = G + f * U + 0.75;
    for (i = 0; i < fx.length; i++) winZ(fx[i], y0, 0.95, 1.65);
    for (i = 0; i < sz.length; i++) winX(sz[i], y0, 0.95, 1.65);
  }
  // ground floor: entrance at centre of Mass Ave front, windows elsewhere (interpretation; no storefront evidence read)
  for (i = 0; i < fx.length; i++) {
    if (fx[i] === 0) {
      b(0, PL + 1.2, hz + 0.005, 1.1, 2.4, 0.01, DOOR);
      b(-0.67, PL + 1.25, hz + 0.04, 0.14, 2.5, 0.08, TRIM);
      b(0.67, PL + 1.25, hz + 0.04, 0.14, 2.5, 0.08, TRIM);
      b(0, PL + 2.6, hz + 0.06, 1.7, 0.3, 0.12, TRIM);
      b(0, PL / 2 - 0.05, hz + 0.45, 1.6, PL - 0.1, 0.8, STONE); // step
    } else winZ(fx[i], PL + 0.9, 0.95, 1.8);
  }
  for (i = 0; i < sz.length; i++) winX(sz[i], PL + 0.9, 0.95, 1.8);
  return n;
}

export function car(box) {
  // Ford Model T touring car as seen on a 1916 street (1914-15 brass-trim style). Metres; Y up; front +Z; right +X; ground Y=0.
  var BLACK = 0x161514, SATIN = 0x222120, SEAM = 0x070707, BRASS = 0xb5893a, LENS = 0xf2e8c8,
      GLASS = 0xaebfc4, TIRE = 0xbdb6a8, WOOD = 0x2b2420, LEATHER = 0x1c1917, RED = 0x8a1f17, CORE = 0x2e2c29;
  var R = 0.381, FZ = 1.278, RZ = FZ - 2.54, TX = 0.711;
  function wheel(cx, cz, tw) {
    var i, a, s, c;
    for (i = 0; i < 20; i++) { a = i * Math.PI / 10; s = Math.sin(a); c = Math.cos(a);
      box(cx, R + 0.335 * s, cz + 0.335 * c, tw, 0.085, 0.085, TIRE, 0); }
    for (i = 0; i < 12; i++) { a = (i + 0.5) * Math.PI / 6;
      box(cx, R + 0.275 * Math.sin(a), cz + 0.275 * Math.cos(a), tw * 0.8, 0.06, 0.06, WOOD, 0); }
    box(cx, R, cz, 0.045, 0.52, 0.04, WOOD, 0);
    box(cx, R, cz, 0.045, 0.04, 0.52, WOOD, 0);
    for (i = 0; i < 12; i++) { if (i % 3 === 0) continue; a = i * Math.PI / 6;
      for (var k = 0; k < 3; k++) { var r = 0.11 + k * 0.065;
        box(cx, R + r * Math.sin(a), cz + r * Math.cos(a), 0.045, 0.05, 0.05, WOOD, 0); } }
    box(cx, R, cz, 0.11, 0.152, 0.152, BLACK, 0);
    box(cx + (cx > 0 ? 0.07 : -0.07), R, cz, 0.04, 0.08, 0.08, BRASS, 0);
  }
  wheel(TX, FZ, 0.076); wheel(-TX, FZ, 0.076); wheel(TX, RZ, 0.089); wheel(-TX, RZ, 0.089);
  // chassis and axles
  box(0.33, 0.50, 0, 0.05, 0.08, 2.9, BLACK, 0); box(-0.33, 0.50, 0, 0.05, 0.08, 2.9, BLACK, 0);
  box(0, R, FZ, 1.30, 0.05, 0.05, BLACK, 0); box(0, R, RZ, 1.30, 0.07, 0.07, BLACK, 0);
  [1, -1].forEach(function (sd) {
    var fx = sd * 0.72;
    // front fender: tip, crown, rear sweep to running board
    box(fx, 0.70, FZ + 0.28, 0.17, 0.02, 0.14, BLACK, 0);
    box(fx, 0.77, FZ + 0.16, 0.17, 0.02, 0.14, BLACK, 0);
    box(fx, 0.81, FZ - 0.01, 0.17, 0.02, 0.22, BLACK, 0);
    box(fx, 0.74, FZ - 0.20, 0.17, 0.02, 0.18, BLACK, 0);
    box(fx, 0.58, FZ - 0.36, 0.17, 0.02, 0.18, BLACK, 0);
    // running board
    box(sd * 0.73, 0.44, (FZ - 0.45 + RZ + 0.45) / 2, 0.19, 0.03, (FZ - 0.45) - (RZ + 0.45), SATIN, 0);
    // rear fender following the wheel
    box(fx, 0.55, RZ + 0.42, 0.18, 0.02, 0.12, BLACK, 0);
    box(fx, 0.74, RZ + 0.30, 0.18, 0.02, 0.16, BLACK, 0);
    box(fx, 0.84, RZ, 0.18, 0.02, 0.30, BLACK, 0);
    box(fx, 0.74, RZ - 0.30, 0.18, 0.02, 0.16, BLACK, 0);
    box(fx, 0.57, RZ - 0.395, 0.18, 0.02, 0.10, BLACK, 0);
    // headlamp: bracket, black steel shell, brass rim, lens, brass vent cap
    box(sd * 0.40, 0.76, 1.55, 0.03, 0.30, 0.03, BLACK, 0);
    box(sd * 0.40, 0.95, 1.60, 0.20, 0.20, 0.18, BLACK, 0);
    box(sd * 0.40, 0.95, 1.695, 0.23, 0.23, 0.02, BRASS, 0);
    box(sd * 0.40, 0.95, 1.704, 0.17, 0.17, 0.008, LENS, 0);
    box(sd * 0.40, 1.07, 1.59, 0.06, 0.04, 0.06, BRASS, 0);
    // cowl side lamp: shell, brass top, front lens
    box(sd * 0.51, 0.99, 0.74, 0.12, 0.16, 0.12, BLACK, 0);
    box(sd * 0.51, 1.085, 0.74, 0.14, 0.03, 0.14, BRASS, 0);
    box(sd * 0.51, 0.99, 0.803, 0.07, 0.07, 0.006, LENS, 0);
    // body sides and windshield post
    box(sd * 0.50, 0.81, -0.34, 0.03, 0.58, 1.92, BLACK, 0);
    box(sd * 0.47, 1.39, 0.64, 0.03, 0.62, 0.03, BLACK, 0);
    box(sd * 0.47, 1.11, 0.70, 0.02, 0.02, 0.12, BLACK, 0);
    // door seams (right front door, two rear doors; left front shown as outline only)
    box(sd * 0.517, 0.82, 0.30, 0.006, 0.50, 0.012, SEAM, 0);
    box(sd * 0.517, 0.82, -0.18, 0.006, 0.50, 0.012, SEAM, 0);
    box(sd * 0.517, 0.82, -0.40, 0.006, 0.50, 0.012, SEAM, 0);
    box(sd * 0.517, 0.82, -0.90, 0.006, 0.50, 0.012, SEAM, 0);
    // top irons from folded top down to body
    box(sd * 0.50, 1.18, -1.33, 0.03, 0.16, 0.03, BLACK, 0);
  });
  // hood, radiator (brass shell, dark core, brass filler), crank
  box(0, 0.82, 1.11, 0.60, 0.40, 0.58, BLACK, 0);
  box(0, 0.835, 1.44, 0.52, 0.57, 0.08, BRASS, 0);
  box(0, 0.83, 1.483, 0.40, 0.44, 0.008, CORE, 0);
  box(0, 1.14, 1.43, 0.07, 0.05, 0.07, BRASS, 0);
  box(0, 0.47, 1.56, 0.03, 0.03, 0.14, BLACK, 0);
  // cowl, floor, body rear, firewall
  box(0, 0.85, 0.72, 0.94, 0.46, 0.20, BLACK, 0);
  box(0, 0.535, -0.34, 0.97, 0.03, 1.92, SATIN, 0);
  box(0, 0.81, -1.29, 1.03, 0.58, 0.04, BLACK, 0);
  // front seat: cushion, back, top roll, 5 vertical pleats
  box(0, 0.71, 0.05, 0.94, 0.18, 0.40, LEATHER, 0);
  box(0, 1.02, -0.20, 0.94, 0.44, 0.10, LEATHER, 0);
  box(0, 1.25, -0.20, 0.96, 0.05, 0.12, LEATHER, 0);
  for (var p = 0; p < 5; p++) box(-0.36 + p * 0.18, 1.01, -0.145, 0.03, 0.36, 0.012, BLACK, 0);
  // rear seat
  box(0, 0.73, -0.85, 0.94, 0.20, 0.42, LEATHER, 0);
  box(0, 1.06, -1.16, 0.94, 0.46, 0.10, LEATHER, 0);
  box(0, 1.30, -1.16, 0.96, 0.05, 0.12, LEATHER, 0);
  for (var q = 0; q < 5; q++) box(-0.36 + q * 0.18, 1.05, -1.105, 0.03, 0.38, 0.012, BLACK, 0);
  // steering column (stepped) and wheel, left-hand drive
  var SX = -0.28;
  box(SX, 0.70, 0.52, 0.04, 0.16, 0.06, BLACK, 0);
  box(SX, 0.86, 0.44, 0.04, 0.16, 0.06, BLACK, 0);
  box(SX, 1.02, 0.35, 0.04, 0.16, 0.06, BLACK, 0);
  box(SX, 1.15, 0.27, 0.04, 0.12, 0.06, BLACK, 0);
  for (var w = 0; w < 8; w++) { var ang = w * Math.PI / 4;
    box(SX + 0.175 * Math.sin(ang), 1.22, 0.22 + 0.175 * Math.cos(ang), 0.145, 0.03, 0.03, WOOD, ang + Math.PI / 2); }
  box(SX, 1.22, 0.22, 0.34, 0.02, 0.025, BLACK, 0);
  box(SX, 1.22, 0.22, 0.025, 0.02, 0.34, BLACK, 0);
  box(SX, 1.23, 0.22, 0.06, 0.03, 0.06, BLACK, 0);
  // hand brake lever
  box(-0.45, 0.85, 0.30, 0.03, 0.34, 0.03, BLACK, 0);
  // windshield: bars and two panes (upright, upper pane folds)
  box(0, 1.09, 0.64, 0.97, 0.03, 0.03, BLACK, 0);
  box(0, 1.405, 0.64, 0.97, 0.025, 0.03, BLACK, 0);
  box(0, 1.70, 0.64, 0.97, 0.03, 0.03, BLACK, 0);
  box(0, 1.25, 0.64, 0.91, 0.29, 0.008, GLASS, 0);
  box(0, 1.55, 0.64, 0.91, 0.27, 0.008, GLASS, 0);
  // folded top
  box(0, 1.26, -1.42, 1.04, 0.18, 0.30, BLACK, 0);
  // tail lamp on left rear: shell, brass cap, red lens
  box(-0.62, 0.78, -1.62, 0.10, 0.13, 0.10, BLACK, 0);
  box(-0.62, 0.86, -1.62, 0.12, 0.03, 0.12, BRASS, 0);
  box(-0.62, 0.78, -1.6705, 0.06, 0.06, 0.003, RED, 0);
  return { lengthM: 3.416, widthM: 1.651, heightM: 1.715, note: "top folded; 76 in height in source is with top raised" };
}
