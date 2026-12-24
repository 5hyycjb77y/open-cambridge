// OC143 horse and covered delivery wagon, Central Square circa 1916. INTERPRETATION.
// wagon(box): box(x, y, z, w, h, d, color, yaw) centre in metres, Y up, numeric hex, Three.js yaw.
// Ground at Y = 0, horse facing +Z, whole model centred on X and Z.
export function wagon(box) {
  var L = [];
  function B(x, y, z, w, h, d, c, yaw) { L.push([x, y, z, w, h, d, c, yaw || 0]); }
  // Span helper: from y0..y1 and z0..z1.
  function S(x, w, y0, y1, z0, z1, c) { B(x, (y0 + y1) / 2, (z0 + z1) / 2, w, y1 - y0, z1 - z0, c); }

  var COAT = 0x6b3f22, DARK = 0x1c1612, HOOF = 0x2e2a26, LEATHER = 0x2a1a10, BRASS = 0xb08d3c;
  var BODY = 0x2f4a36, ROOF = 0x1e1e1e, GEAR = 0xb33a2a, TYRE = 0x2b2b2b, HUB = 0x3a3a3a;
  var CRATE = 0x9c7a4f, BARREL = 0x7a5a36, SACK = 0xc8b48a, SEAT = 0x4a3020, TRIM = 0xc9a64a;

  // ---------------- Horse (withers 1.57 m = 15.2 hands) ----------------
  S(0, 0.56, 0.92, 1.50, 2.20, 3.35, COAT);   // barrel
  S(0, 0.50, 0.95, 1.45, 3.30, 3.62, COAT);   // chest and shoulder
  S(0, 0.54, 0.90, 1.55, 2.00, 2.55, COAT);   // hindquarters and croup
  S(0, 0.25, 1.50, 1.57, 3.15, 3.40, COAT);   // withers
  B(0, 1.45, 3.50, 0.34, 0.40, 0.35, COAT);   // neck, stepped up and forward
  B(0, 1.60, 3.70, 0.30, 0.36, 0.30, COAT);
  B(0, 1.75, 3.88, 0.26, 0.32, 0.26, COAT);
  B(0, 1.88, 4.02, 0.22, 0.26, 0.22, COAT);
  B(0, 1.86, 4.15, 0.22, 0.24, 0.22, COAT);   // head: poll, face, muzzle, cheek
  B(0, 1.72, 4.32, 0.20, 0.22, 0.20, COAT);
  B(0, 1.60, 4.47, 0.17, 0.18, 0.18, COAT);
  B(0, 1.73, 4.18, 0.24, 0.14, 0.16, COAT);
  B(0.06, 2.02, 4.12, 0.04, 0.10, 0.05, COAT); // ears
  B(-0.06, 2.02, 4.12, 0.04, 0.10, 0.05, COAT);
  B(0, 1.67, 3.55, 0.05, 0.10, 0.30, DARK);   // mane
  B(0, 1.82, 3.74, 0.05, 0.10, 0.26, DARK);
  B(0, 1.96, 3.92, 0.05, 0.08, 0.22, DARK);
  B(0, 1.42, 1.98, 0.10, 0.12, 0.12, DARK);   // tail dock and hair
  B(0, 1.15, 1.95, 0.12, 0.42, 0.10, DARK);
  B(0, 0.80, 1.97, 0.10, 0.30, 0.08, DARK);
  // Legs: each a touching stack from hoof to body. Pastern and hoof step forward for the 50-55 deg slope.
  function foreLeg(x) {
    S(x, 0.14, 0.62, 0.98, 3.37, 3.53, COAT);  // forearm (reaches into chest)
    S(x, 0.12, 0.48, 0.62, 3.385, 3.515, COAT); // knee
    S(x, 0.08, 0.22, 0.48, 3.405, 3.495, COAT); // cannon
    S(x, 0.10, 0.14, 0.22, 3.395, 3.505, COAT); // fetlock
    S(x, 0.08, 0.07, 0.14, 3.42, 3.52, COAT);   // pastern, forward
    S(x, 0.12, 0.00, 0.07, 3.43, 3.57, HOOF);   // hoof
  }
  function hindLeg(x) {
    S(x, 0.15, 0.74, 0.95, 2.28, 2.46, COAT);   // gaskin upper, sloping back toward the hock
    S(x, 0.13, 0.62, 0.74, 2.19, 2.35, COAT);   // gaskin lower
    S(x, 0.11, 0.52, 0.62, 2.15, 2.29, COAT);   // hock, a little above the knee
    S(x, 0.08, 0.22, 0.52, 2.17, 2.26, COAT);   // cannon
    S(x, 0.10, 0.14, 0.22, 2.16, 2.27, COAT);   // fetlock
    S(x, 0.08, 0.07, 0.14, 2.19, 2.29, COAT);   // pastern
    S(x, 0.12, 0.00, 0.07, 2.20, 2.34, HOOF);   // hoof
  }
  foreLeg(0.15); foreLeg(-0.15); hindLeg(0.16); hindLeg(-0.16);

  // ---------------- Harness ----------------
  B(0, 1.72, 3.55, 0.26, 0.08, 0.10, LEATHER);  // collar ring
  B(0, 1.18, 3.55, 0.26, 0.08, 0.10, LEATHER);
  B(0.19, 1.45, 3.55, 0.08, 0.55, 0.10, LEATHER);
  B(-0.19, 1.45, 3.55, 0.08, 0.55, 0.10, LEATHER);
  B(0.235, 1.45, 3.55, 0.03, 0.60, 0.04, BRASS); // hames
  B(-0.235, 1.45, 3.55, 0.03, 0.60, 0.04, BRASS);
  var sx = [0.25, -0.25];
  for (var i = 0; i < 2; i++) {
    S(sx[i], 0.04, 1.20, 1.23, 2.55, 3.55, LEATHER); // trace, two steps down toward singletree
    S(sx[i], 0.04, 1.03, 1.06, 1.55, 2.55, LEATHER);
  }
  B(0, 1.55, 3.05, 0.38, 0.05, 0.25, LEATHER);  // back pad
  B(0.30, 1.12, 3.05, 0.06, 0.08, 0.10, LEATHER); // shaft tugs
  B(-0.30, 1.12, 3.05, 0.06, 0.08, 0.10, LEATHER);
  B(0.29, 1.15, 3.12, 0.03, 0.46, 0.06, LEATHER); // girth
  B(-0.29, 1.15, 3.12, 0.03, 0.46, 0.06, LEATHER);
  B(0, 0.905, 3.12, 0.58, 0.03, 0.06, LEATHER);
  B(0.29, 1.10, 2.30, 0.03, 0.06, 0.50, LEATHER); // breeching
  B(-0.29, 1.10, 2.30, 0.03, 0.06, 0.50, LEATHER);
  B(0, 1.10, 1.985, 0.58, 0.06, 0.03, LEATHER);
  B(0, 1.565, 2.30, 0.58, 0.03, 0.05, LEATHER);  // hip strap over croup
  B(0, 1.565, 2.65, 0.04, 0.02, 0.80, LEATHER);  // crupper
  B(0, 1.98, 4.12, 0.24, 0.03, 0.04, LEATHER);   // crown and browband
  B(0.115, 1.80, 4.22, 0.02, 0.20, 0.04, LEATHER); // cheekpieces
  B(-0.115, 1.80, 4.22, 0.02, 0.20, 0.04, LEATHER);
  B(0.125, 1.86, 4.25, 0.02, 0.08, 0.09, LEATHER); // blinkers
  B(-0.125, 1.86, 4.25, 0.02, 0.08, 0.09, LEATHER);
  B(0, 1.63, 4.42, 0.19, 0.03, 0.05, LEATHER);    // noseband
  B(0.10, 1.56, 4.47, 0.02, 0.04, 0.04, BRASS);   // bit rings
  B(-0.10, 1.56, 4.47, 0.02, 0.04, 0.04, BRASS);
  var rx = [0.09, -0.09];
  for (i = 0; i < 2; i++) {
    S(rx[i], 0.015, 1.59, 1.61, 3.05, 4.45, LEATHER); // reins, bit to pad terret
    S(rx[i], 0.015, 1.61, 1.63, 1.50, 3.05, LEATHER); // pad to driver's seat
  }

  // ---------------- Wagon body and running gear ----------------
  S(0, 1.25, 0.95, 1.05, -1.20, 1.20, BODY);     // floor
  S(0.62, 0.04, 1.05, 2.35, -1.20, 1.20, BODY);  // side panels
  S(-0.62, 0.04, 1.05, 2.35, -1.20, 1.20, BODY);
  S(0, 1.25, 1.05, 2.35, -1.22, -1.18, BODY);    // rear doors
  S(0.645, 0.02, 1.725, 1.775, -1.20, 1.20, TRIM); // belt moulding
  S(-0.645, 0.02, 1.725, 1.775, -1.20, 1.20, TRIM);
  S(0, 1.40, 2.35, 2.45, -1.30, 1.40, ROOF);     // roof with front overhang
  S(0, 1.00, 2.45, 2.62, -1.25, 1.35, ROOF);     // roof crown
  S(0.60, 0.04, 1.05, 2.35, 1.28, 1.32, BODY);   // front roof posts
  S(-0.60, 0.04, 1.05, 2.35, 1.28, 1.32, BODY);
  S(0, 1.10, 1.41, 1.49, 0.80, 1.20, SEAT);      // seat
  S(0, 1.10, 1.49, 1.84, 0.775, 0.825, SEAT);    // seat back
  S(0, 1.15, 1.08, 1.12, 1.20, 1.50, BODY);      // footboard
  S(0, 1.10, 1.12, 1.52, 1.485, 1.515, BODY);    // dash
  S(0, 1.76, 0.52, 0.60, -0.89, -0.81, GEAR);    // rear axle bed
  S(0, 1.76, 0.42, 0.50, 0.81, 0.89, GEAR);      // front axle bed
  S(0.50, 0.06, 0.60, 0.95, -1.20, -0.50, GEAR); // rear side springs
  S(-0.50, 0.06, 0.60, 0.95, -1.20, -0.50, GEAR);
  S(0, 1.00, 0.72, 0.84, 0.81, 0.89, GEAR);      // front cross spring
  S(0, 0.50, 0.84, 0.95, 0.70, 1.00, GEAR);      // fifth wheel block
  S(0, 0.08, 0.52, 0.58, -0.85, 0.85, GEAR);     // reach
  var hx = [0.34, -0.34];
  for (i = 0; i < 2; i++) {
    S(hx[i], 0.05, 0.62, 0.68, 0.89, 1.80, GEAR);  // shaft, low rear part
    S(hx[i], 0.05, 1.05, 1.11, 1.80, 3.60, GEAR);  // shaft, along the horse to the tugs
    S(hx[i], 0.05, 0.68, 1.05, 1.76, 1.84, GEAR);  // shaft bend
  }
  S(0, 0.72, 0.72, 0.78, 1.72, 1.78, GEAR);      // shaft crossbar
  S(0, 0.70, 0.93, 0.98, 1.53, 1.57, GEAR);      // singletree

  // ---------------- Cargo ----------------
  S(0.30, 0.45, 1.05, 1.50, -1.15, -0.70, CRATE);
  S(-0.30, 0.45, 1.05, 1.50, -1.15, -0.70, CRATE);
  S(0.30, 0.45, 1.50, 1.95, -1.15, -0.70, CRATE);
  S(0.30, 0.47, 1.25, 1.29, -1.155, -0.695, LEATHER); // crate band
  S(-0.30, 0.47, 1.25, 1.29, -1.155, -0.695, LEATHER);
  B(-0.30, 1.65, -0.45, 0.34, 0.60, 0.34, BARREL);    // barrel, two boxes 45 deg apart
  B(-0.30, 1.65, -0.45, 0.34, 0.60, 0.34, BARREL, Math.PI / 4);
  S(0.28, 0.40, 1.05, 1.30, -0.65, -0.20, SACK);      // sacks
  S(0.28, 0.36, 1.30, 1.50, -0.60, -0.25, SACK);
  S(-0.30, 0.30, 1.05, 1.30, -0.20, 0.10, CRATE);     // small parcel crate
  S(0.30, 0.30, 1.49, 1.63, 1.00, 1.18, SACK);        // parcel on the seat

  // ---------------- Wheels (spokes and rims in the Y-Z plane, built from axis-aligned steps) ----------------
  function wheel(xc, zc, R, rimN) {
    var t = 0.05, tread = 0.05, hubR = 0.09, sp = 0.035;
    var c = 2 * R * Math.sin(Math.PI / rimN);
    for (var k = 0; k < rimN; k++) {
      var th = 2 * Math.PI * k / rimN - Math.PI / 2;
      var ct = Math.abs(Math.cos(th)), st = Math.abs(Math.sin(th));
      var rr = R - t / 2;
      B(xc, R + rr * Math.sin(th), zc + rr * Math.cos(th), tread, c * ct + t * st, c * st + t * ct, TYRE);
    }
    B(xc, R, zc, 0.18, 0.18, 0.18, HUB);
    var L0 = R - t - hubR;
    for (k = 0; k < 12; k++) {
      var a = 2 * Math.PI * k / 12, ca = Math.cos(a), sa = Math.sin(a);
      if (k % 3 === 0) {
        var mid = hubR + L0 / 2;
        B(xc, R + mid * sa, zc + mid * ca, sp, Math.abs(sa) * L0 + Math.abs(ca) * sp, Math.abs(ca) * L0 + Math.abs(sa) * sp, GEAR);
      } else {
        for (var j = 0; j < 2; j++) {
          var r = hubR + L0 * (j + 0.5) / 2, half = L0 / 2;
          B(xc, R + r * sa, zc + r * ca, sp, Math.abs(sa) * half + sp, Math.abs(ca) * half + sp, GEAR);
        }
      }
    }
  }
  wheel(0.90, -0.85, 0.56, 16); wheel(-0.90, -0.85, 0.56, 16);
  wheel(0.90, 0.85, 0.46, 12); wheel(-0.90, 0.85, 0.46, 12);

  // ---------------- Centre on X and Z, then emit ----------------
  var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (i = 0; i < L.length; i++) {
    var q = L[i], cy = Math.abs(Math.cos(q[7])), sy = Math.abs(Math.sin(q[7]));
    var hx2 = (q[3] * cy + q[5] * sy) / 2, hz2 = (q[3] * sy + q[5] * cy) / 2;
    minX = Math.min(minX, q[0] - hx2); maxX = Math.max(maxX, q[0] + hx2);
    minZ = Math.min(minZ, q[2] - hz2); maxZ = Math.max(maxZ, q[2] + hz2);
  }
  var ox = (minX + maxX) / 2, oz = (minZ + maxZ) / 2;
  for (i = 0; i < L.length; i++) {
    q = L[i];
    box(q[0] - ox, q[1], q[2] - oz, q[3], q[4], q[5], q[6], q[7]);
  }
  return L.length;
}
