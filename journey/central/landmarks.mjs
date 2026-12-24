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
