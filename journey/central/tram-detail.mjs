// OC180 additive interior detail for tram() in props.mjs (Brill 15-bench open car proxy).
// Uses the same local frame as tram(): metres, footprint centred, ground y=0, front +Z, right +X.
// Dimensions below are copied from tram() (sourced there from hfrhs.org car 103) so the detail
// stays inside the existing frame. Shapes of seat backs, controller and lens are INTERPRETATION:
// the source page lists a K28B controller but gives no seat-back, controller-form or glass detail.
// No lettering, numbers, route signs or other markings are drawn.
export function tramDetail(box, opts) {
  var o = opts || {};
  var FT = 0.3048;
  var L = 41.8333 * FT, W = 9.0 * FT, PLAT = (3 + 5 / 12) * FT, BODY = 33.0 * FT;
  var N = 15, pitch = BODY / N, hz = L / 2, hb = BODY / 2;
  var wood = "#8b5a2b", woodDark = "#6e4520", metal = "#555555", brass = "#9c7a3c",
      dark = "#222222", lens = "#d9e4e8";
  var n = 0;
  function b(x, y, z, w, h, d, c) { n++; box(x, y, z, w, h, d, c, 0); }

  // Seat backs: existing back is one 0.5 m x 0.04 m panel at z-0.2, centre y PLAT+0.75.
  // Add a top rail, a bottom rail and three upright slats on its face, plus a grab rail end cap.
  if (o.seatBacks !== false) {
    for (var i = 0; i < N; i++) {
      var z = -hb + pitch * (i + 0.5), zb = z - 0.2;
      var bw = W - 0.3;
      b(0, PLAT + 1.02, zb, bw, 0.05, 0.07, woodDark);        // top rail
      b(0, PLAT + 0.52, zb, bw, 0.04, 0.06, woodDark);        // bottom rail
      for (var s = -1; s <= 1; s++) {
        b(s * bw / 4, PLAT + 0.77, zb + 0.025, 0.05, 0.46, 0.012, woodDark); // slats
      }
      b(-(bw / 2 - 0.03), PLAT + 1.02, zb, 0.05, 0.07, 0.09, brass); // rail end caps
      b((bw / 2 - 0.03), PLAT + 1.02, zb, 0.05, 0.07, 0.09, brass);
    }
  }

  // Controller: existing stand is 0.15 x 1.1 x 0.15 m at z = sg*(hz-0.95), centre y PLAT+0.7.
  // Add a cylindrical-style case (stack of two yawless boxes), top plate, power handle and
  // a separate reverse key. Form is interpretation; K28B is the only sourced fact.
  if (o.controller !== false) {
    [1, -1].forEach(function (sg) {
      var zc = sg * (hz - 0.95);
      b(0.25, PLAT + 0.62, zc, 0.30, 0.95, 0.24, dark);           // case beside stand (right of centre)
      b(0.25, PLAT + 0.62, zc, 0.24, 0.95, 0.30, dark);           // second box rounds the plan
      b(0.25, PLAT + 1.11, zc, 0.32, 0.03, 0.32, metal);          // top plate
      b(0.25, PLAT + 1.15, zc, 0.05, 0.06, 0.05, metal);          // spindle
      b(0.25, PLAT + 1.19, zc + sg * 0.1, 0.05, 0.03, 0.22, metal); // power handle arm
      b(0.25, PLAT + 1.23, zc + sg * 0.2, 0.04, 0.07, 0.04, dark);  // handle knob
      b(0.33, PLAT + 1.15, zc - sg * 0.08, 0.03, 0.05, 0.08, brass); // reverse key
    });
  }

  // Glazing: no window glass is documented for car 103 and the existing frame is an open
  // car with no side sash, so no window panes are added. The only glass added is a lens on
  // the existing headlamp (0.25 x 0.25 x 0.12 m at z = sg*(hz-0.45)+sg*0.06, y PLAT+0.85).
  if (o.glazing !== false) {
    [1, -1].forEach(function (sg) {
      var zl = sg * (hz - 0.45) + sg * 0.06 + sg * 0.065;
      b(0, PLAT + 0.85, zl, 0.19, 0.19, 0.01, lens);
      b(0, PLAT + 0.85, zl + sg * 0.004, 0.23, 0.03, 0.01, brass);  // rim top/bottom bar
    });
  }
  return n;
}
