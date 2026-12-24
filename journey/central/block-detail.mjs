// OC168 period commercial side wall, Central Square circa 1916. INTERPRETATION.
// side(box, width, height, seed): wall face on z = 0, relief toward +Z, x centred on 0, y from 0 to height.
// box(x, y, z, w, h, d, color, yaw): centre, metres, Y up, numeric hex, Three.js yaw (all 0 here).
// Width is clamped to 12..30 m. Up to 5 storeys are laid out; extra height becomes plain wall
// under the cornice. Returns the number of boxes emitted.
export function side(box, width, height, seed) {
  var W = Math.min(30, Math.max(12, +width || 12));
  var H = Math.max(5.5, +height || 10);
  var s = (seed >>> 0) || 1;
  function rand() { // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  var n = 0;
  function B(x, y, z, w, h, d, c) { if (w > 1e-6 && h > 1e-6 && d > 1e-6) { box(x, y, z, w, h, d, c, 0); n++; } }
  // Span helper: x0..x1, y0..y1, z0..z1.
  function S(x0, x1, y0, y1, z0, z1, c) { B((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c); }

  var BRICK = 0x8a3b2a, BRICK_D = 0x7a3122, STONE = 0xbdb19c, GLASS = 0x1d2328;
  var IRON = 0x1b1b1b, CONDUIT = 0x3c3d3a, DOOR = 0x3d2a1a, TIN = 0x55585a;
  var T = 0.30;                 // wall thickness behind the face
  var X0 = -W / 2, X1 = W / 2;
  var CORNICE = 0.9;            // top band reserved for cornice and parapet
  var GROUND = 4.2, UPPER = 3.3;
  var floors = 1 + Math.max(0, Math.min(4, Math.floor((H - CORNICE - GROUND) / UPPER)));
  var bays = Math.max(2, Math.min(5, Math.round(W / 5)));
  var endPier = 0.9, winW = 1.0;
  var pitch = (W - 2 * endPier) / bays;
  var bayX = [];
  for (var i = 0; i < bays; i++) bayX.push(X0 + endPier + pitch * (i + 0.5));
  var doorBay = rand() < 0.5 ? 0 : bays - 1;

  // One storey: solid bands below and above the openings, piers between open bays,
  // recessed glass, projecting sill and soldier-course lintel for each window.
  var openings = []; // {x, y0, y1, floor}
  function storey(f, yBase, storeyH, sillH, openH) {
    var open = [];
    for (var b = 0; b < bays; b++) {
      var isDoor = f === 0 && b === doorBay;
      if (isDoor || rand() > 0.22) open.push({ x: bayX[b], door: isDoor });
    }
    var yTop = yBase + storeyH;
    var y0 = yBase + sillH, y1 = y0 + openH;
    // band below the openings (split around the door)
    var doorItem = null;
    for (var k = 0; k < open.length; k++) if (open[k].door) doorItem = open[k];
    if (doorItem) {
      S(X0, doorItem.x - 0.55, yBase, y0, -T, 0, BRICK);
      S(doorItem.x + 0.55, X1, yBase, y0, -T, 0, BRICK);
    } else {
      S(X0, X1, yBase, y0, -T, 0, BRICK);
    }
    var doorTop = yBase + 2.1;
    // piers between openings (closed bays merge into the pier)
    var left = X0;
    for (k = 0; k < open.length; k++) {
      var o = open[k], hw = o.door ? 0.55 : winW / 2;
      S(left, o.x - hw, y0, y1, -T, 0, BRICK);
      left = o.x + hw;
    }
    S(left, X1, y0, y1, -T, 0, BRICK);
    S(X0, X1, y1, yTop, -T, 0, BRICK); // band above the openings
    for (k = 0; k < open.length; k++) {
      o = open[k];
      if (o.door) {
        // small alley door: wall fills the opening above the door head, leaf recessed, stone step
        S(o.x - 0.55, o.x + 0.55, doorTop, y1, -T, 0, BRICK);
        S(o.x - 0.45, o.x + 0.45, 0, doorTop, -0.16, -0.10, DOOR);
        S(o.x - 0.62, o.x + 0.62, doorTop, doorTop + 0.22, 0, 0.04, BRICK_D); // lintel
        S(o.x - 0.60, o.x + 0.60, 0, 0.18, 0, 0.30, STONE);                   // step
        openings.push({ x: o.x, y0: 0, y1: doorTop, floor: f, door: true });
        continue;
      }
      S(o.x - 0.5, o.x + 0.5, y0, y1, -0.14, -0.12, GLASS);                 // inset sash and glass
      S(o.x - 0.62, o.x + 0.62, y0 - 0.09, y0, -0.02, 0.07, STONE);          // sill
      S(o.x - 0.62, o.x + 0.62, y1, y1 + 0.25, 0, 0.035, BRICK_D);           // soldier lintel
      openings.push({ x: o.x, y0: y0, y1: y1, floor: f, door: false });
    }
  }
  var y = 0;
  storey(0, 0, GROUND, 1.5, 1.6);   // ground floor side windows sit high
  y = GROUND;
  for (var f = 1; f < floors; f++) { storey(f, y, UPPER, 0.85, 1.9); y += UPPER; }
  var bodyTop = y;
  var wallTop = H;
  S(X0, X1, bodyTop, wallTop, -T, 0, BRICK);                  // plain wall up to the cornice zone
  // Brick relief
  var dX = bayX[doorBay];
  S(X0, dX - 0.55, 0, 0.45, 0, 0.04, BRICK_D);                // water table, split at the door
  S(dX + 0.55, X1, 0, 0.45, 0, 0.04, BRICK_D);
  for (f = 1; f < floors; f++) S(X0, X1, GROUND + (f - 1) * UPPER - 0.08, GROUND + (f - 1) * UPPER + 0.08, 0, 0.05, STONE); // belt courses
  S(X0, X0 + 0.45, 0.45, wallTop - CORNICE, 0, 0.04, BRICK);  // end pilasters
  S(X1 - 0.45, X1, 0.45, wallTop - CORNICE, 0, 0.04, BRICK);
  var c0 = wallTop - CORNICE;
  S(X0, X1, c0, c0 + 0.12, 0, 0.06, BRICK_D);                 // corbel steps
  S(X0, X1, c0 + 0.12, c0 + 0.24, 0, 0.12, BRICK_D);
  S(X0, X1, c0 + 0.36, c0 + 0.50, 0, 0.20, BRICK_D);
  var dent = 8;
  for (i = 0; i < dent; i++) {                                // corbelled brick dentils
    var dx = X0 + 0.6 + (W - 1.2) * (i + 0.5) / dent;
    S(dx - 0.12, dx + 0.12, c0 + 0.24, c0 + 0.36, 0, 0.12, BRICK_D);
  }
  S(X0, X1, wallTop - 0.10, wallTop, -T, 0.08, STONE);        // parapet coping
  // Utility conduit: vertical run on the pier nearest x = 0, two junction boxes, one branch.
  var px = X0 + endPier + pitch * Math.max(1, Math.floor(bays / 2));
  S(px - 0.025, px + 0.025, 0.5, c0 - 0.1, 0.03, 0.08, CONDUIT);
  S(px - 0.12, px + 0.12, 2.6, 2.95, 0.03, 0.13, CONDUIT);
  S(px - 0.12, px + 0.12, c0 - 0.6, c0 - 0.25, 0.03, 0.13, CONDUIT);
  S(px, px + 1.2, c0 - 0.45, c0 - 0.40, 0.03, 0.08, CONDUIT);
  // Tin downspout at the end away from the door.
  var dsx = doorBay === 0 ? X1 - 0.25 : X0 + 0.25;
  S(dsx - 0.05, dsx + 0.05, 0.05, c0 - 0.3, 0.06, 0.16, TIN);
  S(dsx - 0.15, dsx + 0.15, c0 - 0.3, c0, 0.04, 0.24, TIN);   // leader head
  S(dsx - 0.10, dsx + 0.10, 0, 0.12, 0.06, 0.30, TIN);        // shoe
  // Iron balconies: up to two, at upper-floor windows chosen by seed.
  var cands = [];
  for (i = 0; i < openings.length; i++) if (openings[i].floor >= 1 && !openings[i].door) cands.push(openings[i]);
  var nb = Math.min(2, cands.length);
  for (i = 0; i < nb; i++) {
    var pick = cands.splice(Math.floor(rand() * cands.length), 1)[0];
    var by = pick.y0 - 0.02, bx = pick.x, half = 0.8, depth = 0.9;
    S(bx - half, bx + half, by - 0.05, by, 0, depth, IRON);                       // grated platform
    S(bx - half, bx + half, by + 0.95, by + 1.0, depth - 0.04, depth, IRON);      // top rail
    S(bx - half, bx + half, by + 0.12, by + 0.16, depth - 0.04, depth, IRON);     // bottom rail
    S(bx - half, bx - half + 0.04, by + 0.16, by + 0.95, 0.06, depth, IRON);      // side panels
    S(bx + half - 0.04, bx + half, by + 0.16, by + 0.95, 0.06, depth, IRON);
    S(bx - half, bx - half + 0.04, by, by + 0.95, depth - 0.04, depth, IRON);     // corner posts
    S(bx + half - 0.04, bx + half, by, by + 0.95, depth - 0.04, depth, IRON);
    S(bx - half + 0.1, bx - half + 0.16, by - 0.55, by - 0.05, 0, 0.55, IRON);    // brackets
    S(bx + half - 0.16, bx + half - 0.1, by - 0.55, by - 0.05, 0, 0.55, IRON);
  }
  return n;
}

// OC215 bounded chimney top: shaft, one corbel course, stone or concrete cap, and per pot a mortar
// flaunching pad, a terra-cotta pot and a rim band. Every box stays within the shaft plan plus
// CHIMNEY_OVERHANG on each side and below h + CHIMNEY_TOP_ABOVE_SHAFT. Pots sit 0.4 m apart along the
// chimney depth when there are two. Sources (see README): USDA Farmers' Bulletin 1230 (1921) caps brick
// chimneys with stone, concrete or cast iron; SPAB Technical Advice Note on flues and chimneys describes
// flaunching around pot bases. The corbel course, rim band and all dimensions are interpretive.
export const CHIMNEY_OVERHANG = 0.06, CHIMNEY_TOP_ABOVE_SHAFT = 0.55;
export function chimneyBoxes(pots) { return 3 + 3 * Math.max(1, Math.min(2, pots | 0)); }
export function chimneyTop(b, cx, cz, w, d, h, pots, brickColor, capColor) {
  pots = Math.max(1, Math.min(2, pots | 0));
  var POT = 0x8a5a40, MORTAR = 0x9c958a;
  b(cx, h / 2, cz, w, h, d, brickColor);                                       // shaft
  b(cx, h - 0.2, cz, w + 0.08, 0.075, d + 0.08, brickColor);                   // corbel course, one brick high
  b(cx, h + 0.05, cz, w + 2 * CHIMNEY_OVERHANG, 0.1, d + 2 * CHIMNEY_OVERHANG, capColor); // cap
  for (var p = 0; p < pots; p++) {
    var pz = cz + (pots === 1 ? 0 : (p ? 0.2 : -0.2));
    b(cx, h + 0.13, pz, 0.32, 0.06, 0.32, MORTAR);                             // flaunching pad
    b(cx, h + 0.1 + 0.2, pz, 0.22, 0.4, 0.22, POT);                            // pot, 0.4 m
    b(cx, h + 0.1 + 0.425, pz, 0.26, 0.05, 0.26, POT);                         // rim band
  }
}

// roofs(box, width, depth, seed): flat roof kit for a c. 1916 commercial block.
// Local frame: roof deck centre at the origin, Y up, metres; the parapet runs along the
// footprint edges x = +/-width/2, z = +/-depth/2. width and depth are clamped to 15..30 m.
// box(x, y, z, w, h, d, color, yaw): centre, full sizes, numeric hex colour, yaw radians (Three.js rotation.y).
// No imports, no text. Returns the number of boxes emitted (at most 100).
export function roofs(box, width, depth, seed) {
  var W = Math.min(30, Math.max(15, Number(width) || 15));
  var D = Math.min(30, Math.max(15, Number(depth) || 15));
  var s = (Math.floor(Number(seed) || 0) ^ 0x85ebca6b) >>> 0;
  function rnd() { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length) % a.length]; }
  var n = 0;
  function b(x, y, z, w, h, d, c, yaw) { if (n >= 100) return; n++; box(x, y, z, w, h, d, c, yaw || 0); }
  var hw = W / 2, hd = D / 2;

  var tar = 0x2e2c2a, brick = pick([0x8a4a36, 0x7a3f2e, 0x9a5a42]), coping = pick([0xb8b0a0, 0x6f6f6a, 0xa89f8c]);
  var steel = 0x3a3836, cedar = pick([0x8a6a4a, 0x7a5c40, 0x9a7a58]), hoop = 0x2a2a2a, iron = 0x4a4a48, cap = 0x5a5550;

  // deck and parapet with coping trim (outer faces on the footprint edge)
  var pt = 0.3, ph = 0.9 + rnd() * 0.3, ct = 0.06, cw = pt + 0.08;
  b(0, -0.05, 0, W - 2 * pt, 0.1, D - 2 * pt, tar);
  b(0, (ph - 0.1) / 2, hd - pt / 2, W, ph + 0.1, pt, brick);
  b(0, (ph - 0.1) / 2, -hd + pt / 2, W, ph + 0.1, pt, brick);
  b(hw - pt / 2, (ph - 0.1) / 2, 0, pt, ph + 0.1, D - 2 * pt, brick);
  b(-hw + pt / 2, (ph - 0.1) / 2, 0, pt, ph + 0.1, D - 2 * pt, brick);
  b(0, ph + ct / 2, hd - cw / 2, W, ct, cw, coping);
  b(0, ph + ct / 2, -hd + cw / 2, W, ct, cw, coping);
  b(hw - cw / 2, ph + ct / 2, 0, cw, ct, D - 2 * cw, coping);
  b(-hw + cw / 2, ph + ct / 2, 0, cw, ct, D - 2 * cw, coping);

  // usable roof area inside the parapet, kept clear of it
  var m = pt + 0.6, x0 = -hw + m, x1 = hw - m, z0 = -hd + m, z1 = hd - m;
  var used = [];
  function free(cx, cz, rx, rz) {
    if (cx - rx < x0 || cx + rx > x1 || cz - rz < z0 || cz + rz > z1) return false;
    for (var i = 0; i < used.length; i++) { var u = used[i]; if (Math.abs(cx - u[0]) < rx + u[2] + 0.4 && Math.abs(cz - u[1]) < rz + u[3] + 0.4) return false; }
    used.push([cx, cz, rx, rz]); return true;
  }
  function place(rx, rz, fx, fz) { // try a seeded spot, then scan
    for (var k = 0; k < 40; k++) {
      var cx = fx != null && k < 8 ? fx : x0 + rx + rnd() * Math.max(0, x1 - x0 - 2 * rx);
      var cz = fz != null && k < 8 ? fz + (rnd() - 0.5) * 2 : z0 + rz + rnd() * Math.max(0, z1 - z0 - 2 * rz);
      if (free(cx, cz, rx, rz)) return [cx, cz];
    }
    return null;
  }

  // water tank (10-12 ft cedar tank per NYC sources) on a braced steel frame, toward the rear
  var tD = 3.05 + rnd() * 0.6, tH = 3.05 + rnd() * 0.6, fH = 3.0 + rnd() * 1.5, side = tD * 0.95, half = side / 2;
  var tp = place(half + 0.1, half + 0.1, (rnd() < 0.5 ? -1 : 1) * (W / 4), -D / 4);
  if (tp) {
    var tx = tp[0], tz = tp[1], lg = 0.2;
    for (var i = 0; i < 4; i++) {
      var lx = tx + (i % 2 ? half : -half) - (i % 2 ? lg / 2 : -lg / 2), lz = tz + (i < 2 ? half : -half) - (i < 2 ? lg / 2 : -lg / 2);
      b(lx, fH / 2, lz, lg, fH, lg, steel);                                   // legs
    }
    for (var f = 0; f < 4; f++) {                                            // mid girts and braces, per face
      var alongX = f < 2, sgn = f % 2 ? 1 : -1;
      var fx = alongX ? tx : tx + sgn * (half - lg / 2), fz = alongX ? tz + sgn * (half - lg / 2) : tz;
      b(fx, fH * 0.5, fz, alongX ? side : 0.12, 0.12, alongX ? 0.12 : side, steel);
      for (var q = 0; q < 4; q++) {                                          // stepped diagonal brace (boxes cannot pitch)
        var t = (q + 0.5) / 4, off = (t - 0.5) * (side - lg) * (f % 3 ? 1 : -1);
        b(alongX ? tx + off : fx, fH * (0.08 + 0.84 * t), alongX ? fz : tz + off, alongX ? (side - lg) / 4 : 0.07, 0.07 + fH * 0.21, alongX ? 0.07 : (side - lg) / 4, steel);
      }
    }
    b(tx, fH + 0.1, tz, side, 0.2, side, steel);                             // dunnage platform
    for (var r = 0; r < 2; r++) b(tx, fH + 0.2 + tH / 2, tz, tD * 0.83, tH, tD * 0.83, cedar, r * Math.PI / 4); // octagonal tank body
    for (var h = 0; h < 3; h++) for (var r2 = 0; r2 < 2; r2++)
      b(tx, fH + 0.2 + tH * (0.18 + 0.32 * h), tz, tD * 0.83 + 0.04, 0.05, tD * 0.83 + 0.04, hoop, r2 * Math.PI / 4); // hoops
    var ry = fH + 0.2 + tH;
    for (var c = 0; c < 3; c++) for (var r3 = 0; r3 < 2; r3++) {             // stepped conical roof
      var sz = tD * 0.83 * (1 - c * 0.3);
      b(tx, ry + 0.15 + c * 0.3, tz, sz, 0.3, sz, cedar, r3 * Math.PI / 4);
    }
    b(tx, ry + 1.05, tz, 0.12, 0.3, 0.12, iron);                            // finial vent
  }

  // stair bulkhead with metal-clad roof
  var bh = place(1.3, 1.5, null, null);
  if (bh) { var bht = 2.4 + rnd() * 0.3; b(bh[0], bht / 2, bh[1], 2.4, bht, 2.8, brick); b(bh[0], bht + 0.05, bh[1], 2.6, 0.1, 3.0, iron); }

  // chimneys along the side (party) walls; the reservation includes the cap overhang (CHIMNEY_OVERHANG)
  var nc = 1 + Math.floor(rnd() * 2);
  for (var k = 0; k < nc; k++) {
    var cwid = 0.6 + rnd() * 0.3, cdep = 0.9 + rnd() * 0.5, chh = 1.3 + rnd() * 1.0;
    var cs = rnd() < 0.5 ? -1 : 1;
    var cp = place(cwid / 2 + CHIMNEY_OVERHANG, cdep / 2 + CHIMNEY_OVERHANG, cs * (x1 - cwid / 2 - CHIMNEY_OVERHANG), (rnd() - 0.5) * (z1 - z0) * 0.7);
    if (!cp) continue;
    var pots = 1 + Math.floor(rnd() * 2);
    if (n + chimneyBoxes(pots) > 100) continue;                             // never emit a partial chimney
    chimneyTop(b, cp[0], cp[1], cwid, cdep, chh, pots, brick, coping);
  }

  // cast-iron soil and ventilation stacks with caps; count grows with roof area
  var nv = 3 + Math.floor(rnd() * 2) + Math.floor((W * D - 225) / 300);
  for (var v = 0; v < nv; v++) {
    var vh = 0.6 + rnd() * 0.6, vd = 0.1 + rnd() * 0.05;
    var vp = place(0.12, 0.12, null, null);
    if (!vp) continue;
    b(vp[0], vh / 2, vp[1], vd, vh, vd, iron);
    b(vp[0], vh + 0.05, vp[1], vd + 0.1, 0.1, vd + 0.1, cap);
  }
  return n;
}
