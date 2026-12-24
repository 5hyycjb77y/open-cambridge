import * as T from "three";

// Sheet 2, 2026.06 Hampshire_Prospect Rollplan. Approximate feet from the
// intersection, with stations increasing toward Kendall Square or north on Prospect.
// The plan is schematic. Align the movement boxes with the mapped crosswalks and
// keep the existing Hampshire green bands and centerline shifts in intersection.js.
const H = (s, t) => [0.674 * s + 0.739 * t, -0.739 * s + 0.674 * t];
const P = (s, t) => [0.461 * s - 0.887 * t, 0.887 * s + 0.461 * t];
const white = 0xfaf9ef,
  yellow = 0xf4c425,
  black = 0x252626,
  green = 0x15865c;
const point = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);

export function proposedMarkings() {
  const group = new T.Group();
  group.name = "Hampshire & Prospect | 2026 concepts";
  group.position.set(3531.8, 0, 2085.4);
  const blocks = [],
    rounds = [];
  // For segments in the street plane, the Three.js vertical axis is Y and north is -Z.
  function strip(a, b, width = 0.56, paint = white, height = 0.068, thickness = 0.009) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const [x, y] = point(a, b, 0.5);
    blocks.push([x, height, -y, Math.hypot(dx, dy), thickness, width, Math.atan2(dy, dx), paint]);
  }
  function disc([x, y], diameter, h, z, color) {
    rounds.push([x, z, -y, diameter, h, diameter, 0, color]);
  }
  function path(pts, w, color = white, h = 0.068) {
    for (let i = 1; i < pts.length; i++) strip(pts[i - 1], pts[i], w, color, h);
  }
  function closed(pts, w) {
    path([...pts, pts[0]], w);
    for (const p of pts) disc(p, w, 0.009, 0.068, white);
  }
  function crossed(a, b, c, d) {
    closed([a, b, c, d], 0.88);
    strip(a, c, 0.82);
    strip(b, d, 0.82);
  }
  // The main X sits inside both bike accommodations. The other sits in
  // northbound Prospect between its southern crossing and upstream stop bar.
  crossed(H(-20, 12.15), H(9.6, 12.4), H(21, -12.5), H(-9.2, -12.75));
  crossed(P(-45.4, 1.65), P(-45.4, -16.0), P(-74.9, -16.25), P(-74.9, 2.5));

  function hardening(a, b, count) {
    // Low, rounded modules with alternating bands, spaced as on the roll plan.
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const width = 0.92,
      cap = (width * 0.5) / len;
    for (let i = 0; i < count; i++) {
      const u = point(a, b, i / count + cap),
        v = point(a, b, (i + 1) / count - cap);
      strip(u, v, width, yellow, 0.135, 0.14);
      disc(u, width, 0.14, 0.135, yellow);
      disc(v, width, 0.14, 0.135, yellow);
      for (let j = 1; j < 7; j += 2)
        strip(point(u, v, j / 7), point(u, v, (j + 1) / 7), width + 0.01, black, 0.14, 0.15);
    }
  }
  hardening(P(38.2, 4.0), P(48.3, 4.0), 2);
  hardening(P(-41.2, 4.0), P(-57.5, 4.0), 3);
  hardening(H(-56.4, 14.45), H(-39.8, 14.45), 3);
  closed([H(-58, 13.3), H(-39.3, 13.3), H(-39.3, 16.05), H(-58, 16.05)], 0.43);

  // The two curved, hatched corners inside the crossings. Post bases use the
  // same scale and reflective bands as the rest of the Hampshire Street scene.
  function post(p) {
    disc(p, 0.79, 0.14, 0.095, 0x343839);
    disc(p, 0.26, 2.88, 1.56, 0xfcfcf4);
    for (const h of [2.31, 2.72]) disc(p, 0.275, 0.18, h, 0xb7c6c9);
  }
  function arc(a, b, c) {
    return Array.from({ length: 13 }, (_, i) => {
      const f = i / 12;
      return point(point(a, b, f), point(b, c, f), f);
    });
  }
  closed([H(-20.65, -14.7), ...arc(H(-20.65, -7.4), H(-14.9, -8.2), H(-12.7, -14.7))], 0.47);
  strip(H(-20.65, -14.6), H(-15.7, -10.1), 0.44);
  closed([H(23.4, 14.3), ...arc(H(25.6, 6.25), H(10.3, 5.95), H(10.4, 14.3))], 0.47);
  strip(H(11.8, 10.3), H(15.4, 14.3), 0.43);
  strip(H(19.55, 6.63), H(23.35, 14.3), 0.43);
  for (const [s, t] of [
    [-19.1, -10],
    [-17.3, -11.45],
    [-15.6, -13.5],
    [12.3, 13.1],
    [14.6, 11.2],
    [17.9, 9.65],
    [22.5, 8.85],
  ])
    post(H(s, t));

  // Two-stage waiting area west of the crossing. Complete the green rectangle
  // only where the existing band (s >= -19, t = -21.6 to -16.8) leaves a gap.
  strip(H(-24.5, -18.3), H(-19, -18.3), 6.6, green, 0.019);
  strip(H(-19, -15.9), H(-13.6, -15.9), 1.8, green, 0.019);
  path([H(-24.5, -21.6), H(-24.5, -15), H(-13.6, -15)], 0.42);
  strip(H(-13.6, -21.6), H(-13.6, -14.8), 1.07);
  // Bicycle stencil with a bent arrow aligned to the turning movement.
  for (const t of [-18.15, -16.45]) {
    const ring = Array.from({ length: 21 }, (_, i) =>
      H(-19.8 + 0.56 * Math.cos((i * Math.PI) / 10), t + 0.56 * Math.sin((i * Math.PI) / 10)),
    );
    path(ring, 0.16, white, 0.079);
  }
  path([H(-19.8, -18.15), H(-18.9, -17.68), H(-19.8, -17.17), H(-19.8, -18.15)], 0.18, white, 0.079);
  path([H(-19.8, -17.17), H(-18.8, -16.87), H(-19.8, -16.45)], 0.18, white, 0.079);
  strip(H(-18.9, -17.68), H(-18.8, -16.87), 0.19, white, 0.079);
  strip(H(-18.65, -17.88), H(-18.65, -17.47), 0.22, white, 0.079);
  disc(H(-18.21, -17.25), 0.5, 0.014, 0.083, white);
  path(
    [H(-22.7, -19), H(-22.7, -19.65), H(-22.4, -20.1), H(-21.9, -20.28), H(-20.2, -20.28)],
    0.45,
    white,
    0.079,
  );
  path([H(-21.05, -21.09), H(-20.2, -20.28), H(-21.05, -19.47)], 0.41, white, 0.079);

  function batch(geometry, parts, shadow) {
    const m = new T.InstancedMesh(geometry, new T.MeshLambertMaterial(), parts.length);
    const matrix = new T.Matrix4(),
      c = new T.Color();
    parts.forEach(([x, y, z, w, h, d, r, col], i) => {
      matrix
        .makeRotationY(r)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z);
      m.setMatrixAt(i, matrix);
      m.setColorAt(i, c.setHex(col));
    });
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
  }
  // The roll plan uses a large floating icon. Place a schematic sign at the
  // western curb facing approaching southbound traffic, clear of the roadway.
  const pole = P(47, 19.65);
  disc(pole, 0.21, 10.45, 5.47, 0x758187);
  batch(new T.BoxGeometry(), blocks, false);
  batch(new T.CylinderGeometry(0.5, 0.5, 1, 14), rounds, true);
  const sign = new T.Group();
  sign.name = "No left turn | southbound Prospect";
  sign.position.set(pole[0], 9.45, -pole[1]);
  sign.rotation.y = Math.atan2(0.461, -0.887);
  function face(geometry, color, z, x = 0, y = 0, angle = 0) {
    const m = new T.Mesh(geometry, new T.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.rotation.z = angle;
    sign.add(m);
  }
  face(new T.BoxGeometry(2.86, 2.86, 0.095), 0x747d7e, 0.15);
  face(new T.PlaneGeometry(2.77, 2.77), white, 0.206);
  const red = 0xd9162a;
  face(new T.RingGeometry(1.035, 1.25, 56), red, 0.213);
  face(new T.PlaneGeometry(0.25, 1.13), black, 0.218, 0.25, -0.18);
  face(new T.PlaneGeometry(0.85, 0.25), black, 0.219, -0.055, 0.26);
  const tip = new T.Shape();
  tip.moveTo(-0.91, 0.26);
  tip.lineTo(-0.28, 0.78);
  tip.lineTo(-0.28, -0.26);
  tip.closePath();
  face(new T.ShapeGeometry(tip), black, 0.22);
  face(new T.PlaneGeometry(2.33, 0.216), red, 0.232, 0, 0, Math.PI / 4);
  group.add(sign);
  return group;
}
