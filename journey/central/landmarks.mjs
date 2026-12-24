export function holmes(box) {
  // Interpretive model of the Holmes Block (brick, 1886, built by grocer Joseph A. Holmes), Central Square, about 1916.
  // Metres; footprint centred on origin; ground Y=0. Front (+Z) = Massachusetts Ave facade.
  // Right (+X) = side toward Magazine St / First Baptist Church (INTERPRETATION from a ca. 1910 view looking south).
  // All dimensions, storey count, bay counts and details are ESTIMATES; no measured source was found.
  var W = 24.0, D = 18.0;              // frontage x depth (estimate)
  var G = 4.5, U = 3.8, N = 2;         // ground storey, upper storey height, upper storey count (estimate: 3 storeys)
  var H = G + U * N;                   // 12.1 m to cornice base
  var BRICK = 0x8b3a2b, STONE = 0xcbbba0, GLASS = 0x22313a, DISPLAY = 0x3d5560, FRAME = 0x4a3b2c,
      BULK = 0x5c4a36, SIGN = 0x2f3b2f, CORN = 0xa89a82, ROOF = 0x3b3b3b, DOOR = 0x3a2a1c;
  var n = 0;
  function b(x, y, z, w, h, d, c, yaw) { box(x, y, z, w, h, d, c, yaw || 0); n++; }

  b(0, H / 2, 0, W, H, D, BRICK);                                  // main mass

  // ---- Ground-floor shop display, front (+Z): 6 shop bays, each with a recessed central entry ----
  var shops = 6, sw = W / shops, fz = D / 2;
  for (var i = 0; i < shops; i++) {
    var cx = -W / 2 + sw * (i + 0.5);
    b(-W / 2 + sw * i + 0.2, G / 2, fz + 0.08, 0.4, G, 0.16, STONE);     // pier between shops
    var dw = 1.1, side = (sw - 0.4 - dw) / 2;                              // display window width each side of door
    for (var s = -1; s <= 1; s += 2) {
      var wx = cx + s * (dw / 2 + side / 2);
      b(wx, 0.35, fz + 0.04, side, 0.7, 0.08, BULK);                      // bulkhead (kick panel)
      b(wx, 0.7 + 1.35, fz - 0.05, side - 0.1, 2.7, 0.1, DISPLAY);        // plate-glass display window
      b(wx, 0.7 + 2.75, fz + 0.02, side, 0.1, 0.06, FRAME);               // window head frame
    }
    b(cx, 1.3, fz - 1.0, dw, 2.6, 0.1, DOOR);                              // recessed door, 1.0 m back
    b(cx - dw / 2, 1.5, fz - 0.5, 0.06, 3.0, 1.0, DISPLAY);               // angled-return glass (simplified as side panes)
    b(cx + dw / 2, 1.5, fz - 0.5, 0.06, 3.0, 1.0, DISPLAY);
    b(cx, 3.1, fz - 0.02, sw - 0.5, 0.5, 0.06, GLASS);                    // transom band
    b(cx, 3.75, fz + 0.1, sw - 0.5, 0.6, 0.12, SIGN);                     // blank sign board (no lettering: tenants not verified per shop)
  }
  b(W / 2 - 0.2, G / 2, fz + 0.08, 0.4, G, 0.16, STONE);
  b(0, G + 0.1, fz + 0.15, W + 0.2, 0.25, 0.3, STONE);                   // storefront cornice / belt course

  // ---- Ground floor, right side (+X): 3 display windows near the front corner, then brick ----
  var rx = W / 2;
  for (var j = 0; j < 3; j++) {
    var cz = fz - 1.6 - j * 2.6;
    b(rx + 0.04, 0.35, cz, 0.08, 0.7, 2.0, BULK);
    b(rx - 0.05, 2.05, cz, 0.1, 2.7, 1.9, DISPLAY);
    b(rx + 0.1, 3.75, cz, 0.12, 0.6, 2.2, SIGN);
  }
  b(rx + 0.15, G + 0.1, 0, 0.3, 0.25, D + 0.2, STONE);

  // ---- Upper storeys: recessed windows with stone sills and segmental-style lintels (as flat boxes) ----
  var T = 0.18, ww = 1.05, wh = 2.1, fwin = 10, swin = 7;
  for (var f = 0; f < N; f++) {
    var y0 = G + U * f, wy = y0 + 0.95 + wh / 2;
    for (var k = 0; k < fwin; k++) {
      var x = -W / 2 + (W / fwin) * (k + 0.5);
      b(x, wy, fz + 0.005 - T / 2, ww, wh, T + 0.01, GLASS);
      b(x, wy - wh / 2 - 0.07, fz + 0.06, ww + 0.25, 0.14, 0.14, STONE);
      b(x, wy + wh / 2 + 0.15, fz + 0.05, ww + 0.35, 0.3, 0.12, STONE);
    }
    for (var m = 0; m < swin; m++) {
      var z = fz - (D / swin) * (m + 0.5);
      b(rx + 0.005 - T / 2, wy, z, T + 0.01, wh, ww, GLASS);
      b(rx + 0.06, wy - wh / 2 - 0.07, z, 0.14, 0.14, ww + 0.25, STONE);
      b(rx + 0.05, wy + wh / 2 + 0.15, z, 0.12, 0.3, ww + 0.35, STONE);
    }
    b(0, y0 + 0.05, fz + 0.05, W, 0.1, 0.1, STONE);                      // sill-level string course
    b(rx + 0.05, y0 + 0.05, 0, 0.1, 0.1, D, STONE);
  }
  // Brick pilasters dividing the front into 5 bays above the storefronts
  for (var p = 0; p <= 5; p++) {
    b(-W / 2 + (W / 5) * p, G + (H - G) / 2, fz + 0.12, 0.45, H - G, 0.24, BRICK);
  }
  // Corner pilaster on the right
  b(rx + 0.12, G + (H - G) / 2, fz - 0.2, 0.24, H - G, 0.45, BRICK);

  // ---- Cornice: frieze, bracket row, crown on front and right; parapet and roof ----
  b(0, H + 0.3, fz + 0.15, W + 0.3, 0.6, 0.3, CORN);
  b(rx + 0.15, H + 0.3, 0, 0.3, 0.6, D + 0.3, CORN);
  for (var q = 0; q < 16; q++) b(-W / 2 + (W / 16) * (q + 0.5), H + 0.75, fz + 0.35, 0.22, 0.3, 0.5, CORN);
  for (var r = 0; r < 12; r++) b(rx + 0.35, H + 0.75, fz - (D / 12) * (r + 0.5), 0.5, 0.3, 0.22, CORN);
  b(0, H + 1.0, fz + 0.55, W + 1.0, 0.2, 0.9, CORN);
  b(rx + 0.55, H + 1.0, 0, 0.9, 0.2, D + 1.0, CORN);
  b(0, H + 0.6, 0, W, 1.2, D, BRICK);                                    // parapet
  b(0, H + 1.22, 0, W - 0.4, 0.04, D - 0.4, ROOF);
  return n;
}

// OC201: roof surfaces that carry the slate texture in view.mjs. NRHP nomination (1975): grey slate with
// bands of red slate. Keys differ from SLATE / SLATE_RED by one unit in the last channel so the spire,
// cupola and clock gables (covering unverified; SAH Archipedia describes a copper-clad steeple) stay untextured.
export const CHURCH_ROOF = { grey: 0x5a6065, red: 0x7a3a33 };

export function church(box) {
  // First Baptist Church, 5 Magazine St, Cambridge MA, circa 1916 (built 1881).
  // Local metres. Footprint centred on origin. Ground y=0. Front (north) = +Z. East = -X, west = +X.
  // All dimensions are ESTIMATES unless noted.
  var BRICK = 0x8a3b2a, BRICK_D = 0x74301f, TRIM = 0xb5653f, GRANITE = 0x9a9a96,
      SLATE = 0x5b6166, SLATE_RED = 0x7a3a32, GLASS = 0x2c3e5a, DOOR = 0x4a2f1f,
      CLOCK = 0xe8e2d0, SPIRE = 0x5b6166, FIN = 0xb5653f;
  var n = 0;
  // Offsets re-centre the measured footprint on the origin (set from the bounds test).
  var OX = 0.3785, OZ = 0.6215;
  function b(x, y, z, w, h, d, c, yaw) { n++; box(x + OX, y, z + OZ, w, h, d, c, yaw || 0); }

  // ---- Plan (estimates) ----
  var NX0 = -20, NX1 = 4;          // nave east and west walls (x), 24 m wide
  var NZ0 = -11, NZ1 = 22.5;       // nave south and north (front) walls (z)
  var EX0 = -20, EX1 = 20;         // south ell, projects west beyond nave (NRHP)
  var EZ0 = -25, EZ1 = -11;        // ell depth 14 m
  var NAVE_EAVE = 12, ELL_EAVE = 9, BASE = 1.2;
  var NCX = (NX0 + NX1) / 2, NW = NX1 - NX0, ND = NZ1 - NZ0;
  var ECX = (EX0 + EX1) / 2, EW = EX1 - EX0, ED = EZ1 - EZ0;

  // Granite base course
  b(NCX, BASE / 2, (NZ0 + NZ1) / 2, NW + 0.4, BASE, ND + 0.4, GRANITE);
  b(ECX, BASE / 2, (EZ0 + EZ1) / 2, EW + 0.4, BASE, ED + 0.4, GRANITE);

  // Nave and ell masses
  b(NCX, BASE + (NAVE_EAVE - BASE) / 2, (NZ0 + NZ1) / 2, NW, NAVE_EAVE - BASE, ND, BRICK);
  b(ECX, BASE + (ELL_EAVE - BASE) / 2, (EZ0 + EZ1) / 2, EW, ELL_EAVE - BASE, ED, BRICK);

  // Decorative brick bands (NRHP: bands of patterned brick on all elevations)
  [4.2, 7.6, 10.8].forEach(function (y) {
    b(NCX, y, (NZ0 + NZ1) / 2, NW + 0.15, 0.35, ND + 0.15, BRICK_D);
  });
  [4.2, 7.6].forEach(function (y) {
    b(ECX, y, (EZ0 + EZ1) / 2, EW + 0.15, 0.35, ED + 0.15, BRICK_D);
  });

  // Gable roof approximated by stacked steps, ridge runs N-S on nave
  function gableNS(cx, z0, z1, w, eave, rise, steps, colorFn) {
    for (var i = 0; i < steps; i++) {
      var ww = w * (1 - i / steps), hh = rise / steps;
      b(cx, eave + hh * (i + 0.5), (z0 + z1) / 2, ww, hh, z1 - z0, colorFn(i));
    }
  }
  function gableEW(cz, x0, x1, d, eave, rise, steps, colorFn) {
    for (var i = 0; i < steps; i++) {
      var dd = d * (1 - i / steps), hh = rise / steps;
      b((x0 + x1) / 2, eave + hh * (i + 0.5), cz, x1 - x0, hh, dd, colorFn(i));
    }
  }
  var slateBands = function (i) { return (i % 4 === 2) ? CHURCH_ROOF.red : CHURCH_ROOF.grey; };
  gableNS(NCX, NZ0, NZ1, NW + 0.6, NAVE_EAVE, 10, 12, slateBands);
  gableEW((EZ0 + EZ1) / 2, EX0, EX1, ED + 0.6, ELL_EAVE, 7, 10, slateBands);

  // Front (north) gable wall infill, stepped triangle in brick
  for (var g = 0; g < 10; g++) {
    var gw = NW * (1 - g / 10);
    b(NCX, NAVE_EAVE + 1 * (g + 0.5), NZ1 - 0.3, gw, 1, 0.6, BRICK);
  }
  // Gable finial (terra cotta)
  b(NCX, NAVE_EAVE + 10.6, NZ1 - 0.3, 0.6, 1.2, 0.6, FIN);

  // Rose window above portico (circle approximated by stacked bars) + tracery ring
  var RC_Y = 15.2, RR = 3.0;
  for (var r = -5; r <= 5; r++) {
    var yy = RC_Y + r * (RR / 5.5);
    var half = Math.sqrt(Math.max(0, RR * RR - (yy - RC_Y) * (yy - RC_Y)));
    if (half > 0.2) b(NCX, yy, NZ1 + 0.05, half * 2, RR / 5.5, 0.2, GLASS);
  }
  b(NCX, RC_Y, NZ1 + 0.12, RR * 2 + 0.4, 0.25, 0.2, TRIM);       // horizontal tracery
  b(NCX, RC_Y, NZ1 + 0.12, 0.25, RR * 2 + 0.4, 0.2, TRIM);       // vertical tracery
  b(NCX, RC_Y + RR + 0.25, NZ1 + 0.1, 2.4, 0.4, 0.25, TRIM);     // drip mould crown

  // Lancet helper: tall window with stepped pointed head on a face
  // face: 'N' (z=const, +Z out), 'E' (x=const, -X out), 'W' (x=const, +X out), 'S'
  function lancet(face, u, wall, y0, w, h) {
    var steps = [1, 0.7, 0.4];
    var pos = function (yc, ww, hh) {
      if (face === 'N') b(u, yc, wall + 0.06, ww, hh, 0.2, GLASS);
      if (face === 'S') b(u, yc, wall - 0.06, ww, hh, 0.2, GLASS);
      if (face === 'E') b(wall - 0.06, yc, u, 0.2, hh, ww, GLASS);
      if (face === 'W') b(wall + 0.06, yc, u, 0.2, hh, ww, GLASS);
    };
    pos(y0 + h / 2, w, h);
    var top = y0 + h;
    for (var k = 1; k < steps.length; k++) {
      pos(top + 0.25 * k - 0.125, w * steps[k], 0.25);
    }
    // terra-cotta drip mould over head
    var dy = top + 0.75;
    if (face === 'N') b(u, dy, wall + 0.15, w + 0.4, 0.25, 0.3, TRIM);
    if (face === 'S') b(u, dy, wall - 0.15, w + 0.4, 0.25, 0.3, TRIM);
    if (face === 'E') b(wall - 0.15, dy, u, 0.3, 0.25, w + 0.4, TRIM);
    if (face === 'W') b(wall + 0.15, dy, u, 0.3, 0.25, w + 0.4, TRIM);
  }

  // Nave side lancets: five tall per side (NRHP), plus 18 small clerestory lights per side (NRHP)
  for (var i = 0; i < 5; i++) {
    var zc = NZ0 + 4 + i * ((ND - 10) / 4);
    lancet('E', zc, NX0, 3, 1.6, 6.2);
    lancet('W', zc, NX1, 3, 1.6, 6.2);
  }
  for (var c = 0; c < 18; c++) {
    var zc2 = NZ0 + 2 + c * ((ND - 6) / 17);
    b(NX0 - 0.06, 11.2, zc2, 0.2, 0.55, 0.45, GLASS);
    b(NX1 + 0.06, 11.2, zc2, 0.2, 0.55, 0.45, GLASS);
  }

  // Buttresses (NRHP: buttresses of varying heights encircle the building)
  for (var bi = 0; bi < 6; bi++) {
    var zb = NZ0 + 1 + bi * ((ND - 2) / 5);
    var hb = (bi % 2 === 0) ? 8 : 6;
    b(NX0 - 0.45, hb / 2, zb, 0.9, hb, 0.9, BRICK);
    b(NX1 + 0.45, hb / 2, zb, 0.9, hb, 0.9, BRICK);
  }

  // Central front portico (gabled), projects north of nave front to z=25
  var PW = 6, PD = 2.5, PH = 6.5, PZ = NZ1 + PD / 2;
  b(NCX, PH / 2, PZ, PW, PH, PD, BRICK);
  for (var p = 0; p < 5; p++) {
    b(NCX, PH + 0.5 * (p + 0.5), PZ, PW * (1 - p / 5) + 0.2, 0.5, PD + 0.2, CHURCH_ROOF.grey);
  }
  b(NCX, PH + 2.8, NZ1 + PD - 0.1, 0.4, 0.8, 0.4, FIN);
  b(NCX, 1.2 + 1.6, NZ1 + PD + 0.06, 2.2, 3.2, 0.2, DOOR);          // double door
  lancet('N', NCX, NZ1 + PD, 4.4, 1.8, 1.0);                         // tracery over door
  // Granite steps (NRHP: straight flight about 12 ft long; placed within portico depth here)
  for (var s = 0; s < 4; s++) {
    b(NCX, 0.15 + s * 0.3, NZ1 + PD - 0.2 - s * 0.0, 3.0, 0.3, 0.4, GRANITE);
  }
  // Lancets flanking portico on main facade (NRHP)
  lancet('N', NCX - 6, NZ1, 3, 1.4, 5.5);
  lancet('N', NCX + 6, NZ1, 3, 1.4, 5.5);
  lancet('N', NCX - 6.5, NZ1, 11.5, 1.0, 3);
  lancet('N', NCX + 6.5, NZ1, 11.5, 1.0, 3);

  // Northwest small angular bay (NRHP) between nave front and west wall
  b(NX1 + 1.0, 4, NZ1 - 2.5, 2.0, 8, 3.0, BRICK, Math.PI / 4);
  lancet('W', NZ1 - 2.5, NX1 + 2.0, 2.5, 0.8, 3.5);

  // Ell: lancets around, two gabled porticos (north and south)
  for (var e = 0; e < 6; e++) {
    lancet('S', EX0 + 4 + e * ((EW - 8) / 5), EZ0, 2.5, 1.2, 4.2);
  }
  for (var e2 = 0; e2 < 3; e2++) {
    lancet('N', NX1 + 3 + e2 * 4.5, EZ1, 2.5, 1.2, 4.2);
  }
  b(NX1 + 9, 2.5, EZ1 + 1, 4, 5, 2, BRICK);        // ell north portico
  b(NX1 + 9, 5.4, EZ1 + 1, 4.4, 0.8, 2.4, CHURCH_ROOF.grey);
  b(ECX, 2.5, EZ0 - 1 + 0.0, 4, 5, 2, BRICK);      // ell south portico (projects to z=-25? see bounds)
  b(ECX, 5.4, EZ0 - 1, 4.4, 0.8, 2.4, CHURCH_ROOF.grey);
  // Ell cupola near west end (NRHP: small narrow spired cupola)
  b(EX1 - 4, ELL_EAVE + 7.6, (EZ0 + EZ1) / 2, 1.6, 2.2, 1.6, SLATE);
  b(EX1 - 4, ELL_EAVE + 9.4, (EZ0 + EZ1) / 2, 1.0, 1.4, 1.0, SLATE);
  b(EX1 - 4, ELL_EAVE + 10.6, (EZ0 + EZ1) / 2, 0.4, 1.0, 0.4, SLATE);

  // Copper ventilators near ridges (NRHP)
  b(NCX, NAVE_EAVE + 9.7, (NZ0 + NZ1) / 2, 1.2, 0.9, 1.2, 0x6f8f7a);
  b(ECX + 8, ELL_EAVE + 6.7, (EZ0 + EZ1) / 2, 1.2, 0.9, 1.2, 0x6f8f7a);

  // ---- Northeast tower (NRHP: clock, bell in lancet opening, octagonal spire) ----
  var TS = 6.5, TX = NX0 + TS / 2, TZ = 25 - TS / 2;   // flush with portico front, at -X (east)
  var SHAFT = 26, BELF0 = 26, BELF1 = 33, CLK0 = 33, CLK1 = 37.5;
  b(TX, BASE / 2, TZ, TS + 0.4, BASE, TS + 0.4, GRANITE);
  b(TX, BASE + (SHAFT - BASE) / 2, TZ, TS, SHAFT - BASE, TS, BRICK);
  [6, 12, 18, 24].forEach(function (y) { b(TX, y, TZ, TS + 0.15, 0.35, TS + 0.15, BRICK_D); });
  // corner buttresses on tower
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) {
    b(TX + q[0] * (TS / 2), 9, TZ + q[1] * (TS / 2), 0.9, 18, 0.9, BRICK);
  });
  // single first-storey lancet on front, three narrow paired lancets above (NRHP)
  lancet('N', TX, 25, 2.5, 1.4, 4.5);
  lancet('N', TX - 1.4, 25, 11, 0.6, 3.2);
  lancet('N', TX, 25, 11, 0.6, 3.2);
  lancet('N', TX + 1.4, 25, 11, 0.6, 3.2);
  lancet('E', TZ, NX0, 11, 0.8, 3.2);
  // Belfry stage: corner piers with open lancet arches (bell opening)
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) {
    b(TX + q[0] * (TS / 2 - 0.6), (BELF0 + BELF1) / 2, TZ + q[1] * (TS / 2 - 0.6), 1.2, BELF1 - BELF0, 1.2, BRICK);
  });
  b(TX, BELF0 + 0.3, TZ, TS, 0.6, TS, TRIM);          // belfry sill
  b(TX, (BELF0 + BELF1) / 2, TZ, 2.6, 3.2, 2.6, 0x3b3b3b); // bell chamber void/bell shadow
  [0, 1, 2].forEach(function (k) {                    // pointed heads of openings, each face
    var w = 3.8 * (1 - k * 0.3), y = BELF1 - 1.2 + k * 0.35;
    b(TX, y, TZ + TS / 2 - 0.3, w, 0.35, 0.6, BRICK);
    b(TX, y, TZ - TS / 2 + 0.3, w, 0.35, 0.6, BRICK);
    b(TX + TS / 2 - 0.3, y, TZ, 0.6, 0.35, w, BRICK);
    b(TX - TS / 2 + 0.3, y, TZ, 0.6, 0.35, w, BRICK);
  });
  // Clock stage with gabled clock faces on four sides (Wikipedia)
  b(TX, (CLK0 + CLK1) / 2, TZ, TS - 0.6, CLK1 - CLK0, TS - 0.6, BRICK);
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (f) {
    var fx = TX + f[0] * (TS / 2 - 0.2), fz = TZ + f[1] * (TS / 2 - 0.2);
    var wx = f[0] === 0 ? 2.2 : 0.2, wz = f[0] === 0 ? 0.2 : 2.2;
    b(fx, CLK0 + 2, fz, wx, 2.2, wz, CLOCK);
    for (var gg = 0; gg < 3; gg++) {                    // small gable over each face
      var gw2 = 3.0 * (1 - gg / 3);
      b(fx, CLK1 + 0.35 * gg, fz, f[0] === 0 ? gw2 : 0.5, 0.35, f[0] === 0 ? 0.5 : gw2, SLATE);
    }
  });
  // Octagonal spire: tapered stack, alternate 0 / 45 deg yaw to approximate octagon
  var SP0 = CLK1, TOP = 58;   // TOP from NRHP OCR "about 190 ft" (unverified) => ~58 m
  var spSteps = 24;
  for (var k2 = 0; k2 < spSteps; k2++) {
    var t = k2 / spSteps, hh2 = (TOP - 1.5 - SP0) / spSteps;
    var w2 = (TS - 0.8) * (1 - t) + 0.25;
    var col = (k2 % 6 === 3) ? SLATE_RED : SPIRE;
    b(TX, SP0 + hh2 * (k2 + 0.5), TZ, w2, hh2, w2, col, 0);
    b(TX, SP0 + hh2 * (k2 + 0.5), TZ, w2, hh2, w2, col, Math.PI / 4);
  }
  b(TX, TOP - 0.75, TZ, 0.3, 1.5, 0.3, FIN);             // finial (NRHP: terra-cotta finials)

  return { boxes: n, footprint: { xMin: -20.58, xMax: 20.58, zMin: -26.58, zMax: 26.58 }, height: TOP,
           units: 'metres', estimated: true };
}

export function theater(box) {
  // Central Theater flatiron, Mass Ave / Western Ave, Cambridge, c.1916 - SCHEMATIC.
  // ALL DIMENSIONS, STOREY COUNT, BAY COUNTS AND DETAILS ARE ESTIMATES (no measured source read).
  // Metres; footprint centred; ground Y=0; narrow end faces +Z; right +X.
  var FW = 3.0, BW = 18.0, DZ = 24.0;          // est. narrow-end width, back width, depth
  var G = 4.5, U = 3.2, NU = 2;                // est. storefront storey + 2 upper storeys
  var H = G + NU * U;                          // est. eave 10.9
  var WALL = '#9a5a3c', TRIM = '#d9cfb8', GLASS = '#26303a', STONE = '#8f8b82', ROOF = '#444442', SIGN = '#3d4a3a', DOOR = '#4b3322';
  var n = 0;
  function b(x, y, z, w, h, d, c, yaw) { box(x, y, z, w, h, d, c, yaw || 0); n++; }
  var zf = DZ / 2, zb = -DZ / 2, hf = FW / 2, hb = BW / 2;
  function halfW(z) { return hf + (hb - hf) * (zf - z) / DZ; }
  // core massing as Z slices (each at its narrower width so corners stay inside the angled walls)
  var NS = 12, sd = DZ / NS;
  for (var i = 0; i < NS; i++) {
    var z1 = zf - i * sd, z2 = z1 - sd, wN = 2 * halfW(z1) - 0.3;
    b(0, H / 2, (z1 + z2) / 2, wN, H, sd, WALL);
    b(0, H + 0.08, (z1 + z2) / 2, wN, 0.16, sd, ROOF);        // flat roof (interpretation)
  }
  // angled side walls: side = +1 (right) or -1 (left)
  var dx = hb - hf, L = Math.sqrt(dx * dx + DZ * DZ);
  function wallFrame(side) {
    var th = side > 0 ? Math.atan2(DZ, dx) : -Math.atan2(DZ, dx);
    var ux = Math.cos(th), uz = -Math.sin(th);                // local +X in world (x,z)
    var nx = Math.sin(th), nz = Math.cos(th);                 // local +Z (outward) in world
    var mx = side * (hf + hb) / 2, mz = 0;
    return function (s, y, o, w, h, d, c) {                   // s along wall, o outward offset of box centre
      b(mx + s * ux + o * nx, y, mz + s * uz + o * nz, w, h, d, c, th);
    };
  }
  for (var sd2 = -1; sd2 <= 1; sd2 += 2) {
    var P = wallFrame(sd2);
    P(0, H / 2, -0.15, L, H, 0.3, WALL);                       // wall skin, outer face on the wall line
    P(0, 0.2, 0.05, L, 0.4, 0.1, STONE);                       // base course
    // storefront bays (interpretation: 5 per side, piers between)
    var nb = 5, bayW = (L - 1.2) / nb;
    for (var k = 0; k <= nb; k++) P(-L / 2 + 0.6 + k * bayW, G / 2, 0.08, 0.5, G, 0.16, TRIM);
    for (k = 0; k < nb; k++) {
      var s0 = -L / 2 + 0.6 + (k + 0.5) * bayW, gw = bayW - 0.6;
      P(s0, 0.3, 0.06, gw, 0.6, 0.12, STONE);                  // kickplate
      P(s0, 1.95, -0.12, gw, 2.7, 0.04, GLASS);                // display glass set back 0.12 (recess)
      P(s0, 3.55, -0.04, gw, 0.5, 0.04, GLASS);                // transom
      P(s0, 3.3, 0.04, gw, 0.1, 0.12, TRIM);                   // transom bar
    }
    P(0, G - 0.35, 0.1, L, 0.5, 0.2, SIGN);                    // sign band above storefronts
    // upper windows: 7 per floor per side, recessed 0.12 behind trim face
    var nw = 7, sp = (L - 3.0) / (nw - 1);
    for (var f = 0; f < NU; f++) {
      var y0 = G + f * U + 0.8, wh = 1.7, ww = 1.0;
      P(0, G + f * U + 0.05, 0.06, L, 0.15, 0.12, TRIM);       // belt course
      for (k = 0; k < nw; k++) {
        var s = -L / 2 + 1.5 + k * sp;
        P(s, y0 + wh / 2, -0.12, ww, wh, 0.04, GLASS);
        P(s - ww / 2 - 0.08, y0 + wh / 2, 0.0, 0.16, wh + 0.1, 0.12, TRIM);
        P(s + ww / 2 + 0.08, y0 + wh / 2, 0.0, 0.16, wh + 0.1, 0.12, TRIM);
        P(s, y0 + wh + 0.12, 0.03, ww + 0.4, 0.24, 0.18, TRIM);   // lintel
        P(s, y0 - 0.05, 0.05, ww + 0.3, 0.1, 0.22, STONE);       // sill
      }
    }
    P(0, H - 0.35, 0.05, L, 0.5, 0.1, TRIM);                   // frieze
    P(0, H + 0.1, 0.3, L + 0.4, 0.3, 0.6, TRIM);               // cornice overhang
    P(0, H + 0.45, -0.05, L, 0.4, 0.2, WALL);                  // parapet
  }
  // narrow +Z end: entrance (interpretation: theatre entrance at the point)
  b(0, H / 2, zf - 0.15, FW, H, 0.3, WALL);
  b(0, 1.4, zf + 0.01, 1.8, 2.8, 0.02, DOOR);
  b(-1.1, G / 2, zf + 0.08, 0.4, G, 0.16, TRIM);
  b(1.1, G / 2, zf + 0.08, 0.4, G, 0.16, TRIM);
  b(0, 3.4, zf - 0.04, 1.8, 0.9, 0.04, GLASS);
  b(0, G - 0.35, zf + 0.1, FW, 0.5, 0.2, SIGN);
  for (f = 0; f < NU; f++) {
    var y1 = G + f * U + 0.8;
    b(0, y1 + 0.85, zf - 0.12, 1.0, 1.7, 0.04, GLASS);
    b(-0.58, y1 + 0.85, zf, 0.16, 1.8, 0.12, TRIM);
    b(0.58, y1 + 0.85, zf, 0.16, 1.8, 0.12, TRIM);
    b(0, y1 + 1.82, zf + 0.03, 1.4, 0.24, 0.18, TRIM);
    b(0, y1 - 0.05, zf + 0.05, 1.3, 0.1, 0.22, STONE);
  }
  b(0, H - 0.35, zf + 0.05, FW, 0.5, 0.1, TRIM);
  b(0, H + 0.1, zf + 0.3, FW + 0.4, 0.3, 0.6, TRIM);
  // back (-Z) wall, plain
  b(0, H / 2, zb + 0.15, BW, H, 0.3, WALL);
  return n;
}
export function ymca(box) {
  // "Central Building", Central Square, Cambridge - SCHEMATIC GUESS, c.1916.
  // EVERY DIMENSION, STOREY COUNT, BAY COUNT, MATERIAL AND DETAIL IS A GUESS.
  // Metres; footprint centred; ground Y=0; street facade outward +Z; visible side on -X.
  var W = 18.0, D = 24.0;                    // guess: facade width, depth
  var G = 4.2, U = 3.6, NU = 3;              // guess: storefront storey + 3 upper storeys
  var H = G + NU * U;                        // 15.0 to top of wall below cornice
  var BRICK = '#8e4b34', STONE = '#b9ad94', GRAN = '#7d7b76', GLASS = '#222a33', CORN = '#5e3a2a', ROOF = '#3f3f3d', SIGN = '#2f3a31', DOOR = '#4a3122';
  var n = 0;
  function b(x, y, z, w, h, d, c) { box(x, y, z, w, h, d, c, 0); n++; }
  var hx = W / 2, hz = D / 2;
  b(0, H / 2, 0, W, H, D, BRICK);                                  // main mass
  b(0, H + 0.1, 0, W - 0.4, 0.2, D - 0.4, ROOF);                     // flat roof (guess)
  // generic face helpers: front (+Z) uses x as along-coordinate; side (-X) uses z
  function F(a, y, o, w, h, d, c) { b(a, y, hz + (o < 0 && y < H ? .23 + o : o), w, h, d, c); }       // o = outward offset of centre
  function S(a, y, o, w, h, d, c) { b(-hx - (o < 0 && y < H ? .23 + o : o), y, a, d, h, w, c); }       // w along wall, d outward
  var faces = [{P: F, L: W, nb: 5}, {P: S, L: D, nb: 7}];
  for (var fi = 0; fi < 2; fi++) {
    var P = faces[fi].P, L = faces[fi].L, nb = faces[fi].nb, bay = L / nb;
    // ground storey: granite piers + recessed shop glass (front) / windows (side)
    for (var k = 0; k <= nb; k++) P(-L / 2 + k * bay, G / 2, 0.1, 0.6, G, 0.2, GRAN);
    for (k = 0; k < nb; k++) {
      var a = -L / 2 + (k + 0.5) * bay, gw = bay - 0.8;
      if (fi === 0 && k === 2) {                                   // centre entrance (guess)
        P(a, 1.4, 0.01, 1.6, 2.8, 0.02, DOOR);
        P(a, 3.4, -0.15, gw, 1.0, 0.04, GLASS);
        continue;
      }
      P(a, 0.35, 0.06, gw, 0.7, 0.12, GRAN);                     // stall riser
      P(a, 2.1, -0.2, gw, 2.8, 0.04, GLASS);                     // display glass, 0.2 m recess
      P(a, 3.7, -0.12, gw, 0.6, 0.04, GLASS);                    // transom
      P(a, 3.4, 0.03, gw, 0.08, 0.1, STONE);
    }
    P(0, G - 0.25, 0.12, L, 0.5, 0.24, SIGN);                    // sign band / storefront cornice
    P(0, G + 0.08, 0.15, L + 0.1, 0.16, 0.3, STONE);             // belt course
    // upper windows, recessed 0.18 m, stone sills and lintels
    for (var f = 0; f < NU; f++) {
      var y0 = G + f * U + 0.9, wh = 2.0 - f * 0.15, ww = 1.1;
      if (f > 0) P(0, G + f * U + 0.05, 0.05, L, 0.12, 0.1, STONE); // sill course
      for (k = 0; k < nb; k++) {
        a = -L / 2 + (k + 0.5) * bay;
        P(a, y0 + wh / 2, -0.18, ww, wh, 0.04, GLASS);
        P(a, y0 + wh / 2, -0.1, 0.06, wh, 0.06, STONE);           // mullion (guess: 2-pane)
        P(a, y0 + wh + 0.15, 0.06, ww + 0.4, 0.3, 0.12, STONE);   // lintel
        P(a, y0 - 0.06, 0.08, ww + 0.3, 0.12, 0.16, STONE);       // sill
      }
      // brick pilasters between bays on upper floors
      for (k = 0; k <= nb; k++) P(-L / 2 + k * bay, G + f * U + U / 2, 0.06, 0.5, U, 0.12, BRICK);
    }
    // corbelled cornice and parapet
    P(0, H - 0.6, 0.08, L, 0.3, 0.16, STONE);
    for (k = 0; k < nb * 4; k++) P(-L / 2 + (k + 0.5) * (L / (nb * 4)), H - 0.25, 0.14, 0.2, 0.3, 0.28, CORN); // corbels
    P(0, H + 0.1, 0.3, L + 0.6, 0.3, 0.6, CORN);                 // cornice cap
    P(0, H + 0.55, -0.1, L, 0.6, 0.25, BRICK);                   // parapet
    P(0, H + 0.9, -0.1, L + 0.1, 0.1, 0.35, STONE);              // coping
  }
  // nameplate panel centred on parapet (guess; no lettering)
  F(0, H + 0.6, 0.06, 4.0, 0.5, 0.06, STONE);
  return n;
}
