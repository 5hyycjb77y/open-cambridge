// OC184 drop-in replacement for car() in props.mjs: Ford Model T touring car, 1916 model year
// (August 1, 1915 to July 31, 1916), top folded. INTERPRETATION built from boxes.
// car(box[, opts]): box(x, y, z, w, h, d, color, yaw); metres; Y up; front +Z; right +X;
// ground Y = 0; same frame, wheel centres and overall envelope as the props.mjs car().
// Sourced: 100 in wheelbase, 56 in track, 30 in tyres (30x3 front, 30x3.5 rear), wooden artillery
// wheels, black paint and fenders, steel hood with side louvers, headlamps painted black from
// 1916 models, black radiator only from August 1916 (1917 models). Everything else, including
// the 12 spokes, curve radii, lamp sizes and cabin depth, is estimated. No script, badges,
// plates or other markings are drawn.
export function car(box, opts) {
  var o = opts || {};
  var BLACK = 0x161514, SATIN = 0x222120, SEAM = 0x070707, BRASS = 0xb5893a, LENS = 0xf2e8c8,
      GLASS = 0xaebfc4, TIRE = 0xbdb6a8, WOOD = 0x2b2420, LEATHER = 0x1c1917, RED = 0x8a1f17,
      CORE = 0x2e2c29, FIN = 0x3a3733, FLOOR = 0x3a2c22;
  var SHELL = o.blackRadiator ? BLACK : BRASS;   // brass for 1916 model year (default)
  var R = 0.381, FZ = 1.278, RZ = FZ - 2.54, TX = 0.711;
  var n = 0;
  function b(x, y, z, w, h, d, c, r) { n++; box(x, y, z, w, h, d, c, r || 0); }

  // ---- wheels: 32-piece tyre, 24-piece felloe, 12 tapered spokes, hub and cap ----
  function wheel(cx, cz, tw) {
    var i, k, a;
    for (i = 0; i < 32; i++) { a = i * Math.PI / 16;
      b(cx, R + 0.340 * Math.sin(a), cz + 0.340 * Math.cos(a), tw, 0.075, 0.075, TIRE); }
    for (i = 0; i < 24; i++) { a = (i + 0.5) * Math.PI / 12;
      b(cx, R + 0.290 * Math.sin(a), cz + 0.290 * Math.cos(a), tw * 0.7, 0.05, 0.05, WOOD); }
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6;
      for (k = 0; k < 5; k++) { var r = 0.095 + k * 0.042, s = 0.050 - k * 0.004;
        b(cx, R + r * Math.sin(a), cz + r * Math.cos(a), 0.04, s, s, WOOD); } }
    var out = cx > 0 ? 1 : -1;
    b(cx, R, cz, 0.10, 0.15, 0.10, BLACK); b(cx, R, cz, 0.10, 0.10, 0.15, BLACK);   // hub, rounded plan
    b(cx + out * 0.065, R, cz, 0.03, 0.075, 0.075, BRASS);                           // hub cap
  }
  wheel(TX, FZ, 0.076); wheel(-TX, FZ, 0.076); wheel(TX, RZ, 0.089); wheel(-TX, RZ, 0.089);

  // ---- chassis and axles (as before) ----
  b(0.33, 0.50, 0, 0.05, 0.08, 2.9, BLACK); b(-0.33, 0.50, 0, 0.05, 0.08, 2.9, BLACK);
  b(0, R, FZ, 1.30, 0.05, 0.05, BLACK); b(0, R, RZ, 1.30, 0.07, 0.07, BLACK);

  // ---- rounded fenders: arc of short axis-aligned chords about the wheel centre ----
  // phi measured from +Z (forward) toward +Y (up); each chord is boxed by its z and y extent.
  function arc(x, w, cz, rf, p0, p1, steps) {
    var dp = (p1 - p0) / steps;
    for (var i = 0; i < steps; i++) {
      var pa = p0 + i * dp, pb = pa + dp;
      var za = cz + rf * Math.cos(pa), zb = cz + rf * Math.cos(pb);
      var ya = R + rf * Math.sin(pa), yb = R + rf * Math.sin(pb);
      b(x, (ya + yb) / 2, (za + zb) / 2, w, Math.abs(yb - ya) + 0.02, Math.abs(zb - za) + 0.02, BLACK);
      b(x + (x > 0 ? 1 : -1) * (w / 2 - 0.006), (ya + yb) / 2 - 0.012, (za + zb) / 2,
        0.012, Math.abs(yb - ya) + 0.035, Math.abs(zb - za) + 0.02, BLACK);           // outer lip
    }
  }
  function sweep(x, w, z0, y0, z1, y1, steps) {
    for (var i = 0; i < steps; i++) {
      var za = z0 + (z1 - z0) * i / steps, zb = z0 + (z1 - z0) * (i + 1) / steps;
      var ya = y0 + (y1 - y0) * i / steps, yb = y0 + (y1 - y0) * (i + 1) / steps;
      b(x, (ya + yb) / 2, (za + zb) / 2, w, Math.abs(yb - ya) + 0.02, Math.abs(zb - za) + 0.02, BLACK);
    }
  }
  [1, -1].forEach(function (sd) {
    var fx = sd * 0.72, rf = 0.43, rr = 0.43;
    // front fender: from just below horizontal ahead of the wheel, over the top, down the back
    arc(fx, 0.17, FZ, rf, 0.15, 2.25, 14);
    var fe = 2.25, fz = FZ + rf * Math.cos(fe), fy = R + rf * Math.sin(fe);
    sweep(fx, 0.17, fz, fy, FZ - 0.50, 0.455, 5);           // sweep down to running board
    // running board and splash apron (apron between board and body)
    b(sd * 0.73, 0.44, (FZ - 0.45 + RZ + 0.45) / 2, 0.19, 0.03, (FZ - 0.45) - (RZ + 0.45), SATIN);
    b(sd * 0.60, 0.48, (FZ - 0.45 + RZ + 0.45) / 2, 0.10, 0.06, (FZ - 0.45) - (RZ + 0.45), BLACK);
    // rear fender: full crown over the wheel
    sweep(fx, 0.18, RZ + 0.50, 0.455, RZ + rr * Math.cos(0.85), R + rr * Math.sin(0.85), 3);
    arc(fx, 0.18, RZ, rr, 0.85, 3.05, 13);

    // headlamp (1916: black shell and rim): fork bracket, rounded drum, rim ring, lens
    var hx = sd * 0.40, hy = 0.95, hz = 1.60;
    b(hx, 0.76, 1.55, 0.03, 0.30, 0.03, BLACK);
    b(hx - 0.11, 0.93, 1.60, 0.02, 0.08, 0.03, BLACK); b(hx + 0.11, 0.93, 1.60, 0.02, 0.08, 0.03, BLACK);
    [[0.20, 0.10], [0.17, 0.16], [0.10, 0.20]].forEach(function (s) { b(hx, hy, hz, s[0], s[1], 0.17, BLACK); });
    b(hx, hy, hz - 0.11, 0.12, 0.12, 0.05, BLACK);              // tapered back
    for (var j = 0; j < 12; j++) { var ang = j * Math.PI / 6;
      b(hx + 0.105 * Math.cos(ang), hy + 0.105 * Math.sin(ang), hz + 0.095, 0.05, 0.05, 0.02, BLACK); }
    [[0.17, 0.08], [0.14, 0.14], [0.08, 0.17]].forEach(function (s) { b(hx, hy, hz + 0.104, s[0], s[1], 0.008, LENS); });
    b(hx, hy + 0.12, hz - 0.01, 0.05, 0.04, 0.05, BLACK);       // vent cap

    // cowl side lamp: rounded shell, black top (brass trim dropped for 1916), lens
    b(sd * 0.51, 0.99, 0.74, 0.12, 0.16, 0.10, BLACK); b(sd * 0.51, 0.99, 0.74, 0.10, 0.16, 0.12, BLACK);
    b(sd * 0.51, 1.085, 0.74, 0.13, 0.03, 0.13, BLACK);
    b(sd * 0.51, 0.99, 0.803, 0.07, 0.07, 0.006, LENS);

    // body tub: outer side, inner liner, padded top roll, windshield post, top irons
    b(sd * 0.50, 0.81, -0.34, 0.03, 0.58, 1.92, BLACK);
    b(sd * 0.455, 0.84, -0.34, 0.02, 0.50, 1.86, LEATHER);
    b(sd * 0.478, 1.115, -0.34, 0.07, 0.05, 1.92, LEATHER);
    b(sd * 0.47, 1.39, 0.64, 0.03, 0.62, 0.03, BLACK);
    b(sd * 0.47, 1.11, 0.70, 0.02, 0.02, 0.12, BLACK);
    b(sd * 0.50, 1.18, -1.33, 0.03, 0.16, 0.03, BLACK);
    // door seams (as before), with handles
    [0.30, -0.18, -0.40, -0.90].forEach(function (z) { b(sd * 0.517, 0.82, z, 0.006, 0.50, 0.012, SEAM); });
    b(sd * 0.522, 1.00, 0.22, 0.01, 0.02, 0.07, BLACK); b(sd * 0.522, 1.00, -0.48, 0.01, 0.02, 0.07, BLACK);
    // hood side panel with louvers (1916 hood has louvers on the side panels)
    for (var L = 0; L < 8; L++) b(sd * 0.302, 0.78, 0.92 + L * 0.045, 0.006, 0.17, 0.012, SEAM);
    // rear body corner rounding
    b(sd * 0.485, 0.81, -1.285, 0.05, 0.58, 0.05, BLACK);
  });

  // ---- hood with rounded shoulders, radiator shell, core, filler, apron, crank ----
  b(0, 0.80, 1.11, 0.60, 0.36, 0.58, BLACK);
  b(0, 1.00, 1.11, 0.52, 0.04, 0.58, BLACK);
  b(0, 1.03, 1.11, 0.30, 0.02, 0.58, BLACK);
  b(0, 1.018, 1.11, 0.012, 0.014, 0.58, SEAM);                     // hood hinge line
  var RZF = 1.44;
  b(-0.235, 0.80, RZF, 0.05, 0.50, 0.08, SHELL); b(0.235, 0.80, RZF, 0.05, 0.50, 0.08, SHELL);
  b(0, 0.56, RZF, 0.52, 0.05, 0.08, SHELL);
  b(0, 1.07, RZF, 0.50, 0.06, 0.08, SHELL); b(0, 1.10, RZF, 0.40, 0.03, 0.08, SHELL); b(0, 1.115, RZF, 0.24, 0.02, 0.08, SHELL);
  b(0, 0.81, RZF + 0.035, 0.42, 0.46, 0.008, CORE);
  for (var f = 0; f < 11; f++) b(0, 0.605 + f * 0.04, RZF + 0.04, 0.42, 0.006, 0.004, FIN);
  b(0, 1.15, RZF - 0.01, 0.07, 0.05, 0.07, SHELL);
  b(0, 0.52, RZF - 0.05, 0.50, 0.05, 0.10, BLACK);                // radiator apron
  b(0, 0.47, 1.56, 0.03, 0.03, 0.14, BLACK);

  // ---- cabin: cowl, wood instrument board, floorboards, toe board, pedals, firewall ----
  b(0, 0.85, 0.72, 0.94, 0.46, 0.20, BLACK);
  b(0, 0.98, 0.61, 0.86, 0.22, 0.03, WOOD);                       // instrument board
  b(0.18, 0.95, 0.585, 0.22, 0.13, 0.05, BLACK);                   // box on board (shape only)
  b(0, 0.535, -0.34, 0.97, 0.03, 1.92, SATIN);
  b(0, 0.555, 0.32, 0.86, 0.01, 0.40, FLOOR);                      // front floorboards
  b(0, 0.555, -0.55, 0.86, 0.01, 0.30, FLOOR);                     // rear floor
  for (var t = 0; t < 3; t++) b(0, 0.59 + t * 0.06, 0.53 + t * 0.03, 0.86, 0.06, 0.04, FLOOR); // toe board
  [-0.36, -0.28, -0.20].forEach(function (x) { b(x, 0.66, 0.50, 0.05, 0.10, 0.03, BLACK); });   // pedals
  b(0, 0.81, -1.29, 1.03, 0.58, 0.04, BLACK);
  // front seat: cushion, back, top roll, pleats, side panels
  b(0, 0.71, 0.05, 0.88, 0.18, 0.40, LEATHER);
  b(0, 1.02, -0.20, 0.88, 0.44, 0.10, LEATHER);
  b(0, 1.25, -0.20, 0.90, 0.05, 0.12, LEATHER);
  for (var p = 0; p < 5; p++) b(-0.36 + p * 0.18, 1.01, -0.145, 0.03, 0.36, 0.012, BLACK);
  // rear seat
  b(0, 0.73, -0.85, 0.88, 0.20, 0.42, LEATHER);
  b(0, 1.06, -1.16, 0.88, 0.46, 0.10, LEATHER);
  b(0, 1.30, -1.16, 0.90, 0.05, 0.12, LEATHER);
  for (var q = 0; q < 5; q++) b(-0.36 + q * 0.18, 1.05, -1.105, 0.03, 0.38, 0.012, BLACK);
  // steering column and wheel, left-hand drive (as before)
  var SX = -0.28;
  b(SX, 0.70, 0.52, 0.04, 0.16, 0.06, BLACK); b(SX, 0.86, 0.44, 0.04, 0.16, 0.06, BLACK);
  b(SX, 1.02, 0.35, 0.04, 0.16, 0.06, BLACK); b(SX, 1.15, 0.27, 0.04, 0.12, 0.06, BLACK);
  for (var w = 0; w < 8; w++) { var an = w * Math.PI / 4;
    b(SX + 0.175 * Math.sin(an), 1.22, 0.22 + 0.175 * Math.cos(an), 0.145, 0.03, 0.03, WOOD, an + Math.PI / 2); }
  b(SX, 1.22, 0.22, 0.34, 0.02, 0.025, BLACK); b(SX, 1.22, 0.22, 0.025, 0.02, 0.34, BLACK);
  b(SX, 1.23, 0.22, 0.06, 0.03, 0.06, BLACK);
  b(-0.45, 0.85, 0.30, 0.03, 0.34, 0.03, BLACK);                   // hand brake lever
  // windshield (as before)
  b(0, 1.09, 0.64, 0.97, 0.03, 0.03, BLACK); b(0, 1.405, 0.64, 0.97, 0.025, 0.03, BLACK);
  b(0, 1.70, 0.64, 0.97, 0.03, 0.03, BLACK);
  b(0, 1.25, 0.64, 0.91, 0.29, 0.008, GLASS); b(0, 1.55, 0.64, 0.91, 0.27, 0.008, GLASS);
  // folded top
  b(0, 1.26, -1.42, 1.04, 0.18, 0.30, BLACK);
  b(0, 1.35, -1.42, 0.98, 0.04, 0.24, BLACK);
  // tail lamp on left rear: shell, black cap, red lens
  b(-0.62, 0.78, -1.62, 0.10, 0.13, 0.10, BLACK);
  b(-0.62, 0.86, -1.62, 0.12, 0.03, 0.12, BLACK);
  b(-0.62, 0.78, -1.6705, 0.06, 0.06, 0.003, RED);
  return { lengthM: 3.416, widthM: 1.651, heightM: 1.715, boxes: n,
    note: "top folded; 76 in height in source is with top raised; 1916 model year detail, interpretive" };
}
