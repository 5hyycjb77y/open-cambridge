// Low relief sheet metal and flat painted trim. A single face keeps
// repeating mullions out of the instanced three-dimensional trim batch.
export function panel(p, x, y, z, w, h, color) {
  const l = x - w / 2, r = x + w / 2;
  p.form([[l, y], [r, y], [r, y + h], [l, y + h]], z, color);
}

// Reuse the same pen, ownership and axes for a parallel return on the
// same building. x and z are offsets from the measured reference face.
export function offset(p, x, y, z) {
  const place = method => (u, v, d, ...rest) => method(u + x, v + y, d + z, ...rest);
  return {
    rise: p.rise && ((u, d) => p.rise(x + u, z + d)),
    box: place(p.box), glass: place(p.glass), column: place(p.column), sign: place(p.sign),
    form(path, d, ...rest) {
      p.form(path.map(([u, v, t = 0]) => [u + x, v + y, t]), d + z, ...rest);
    },
  };
}

// Continue a façade around an orthogonal corner, in the same owner's
// batch. Turns are in quarter circles, positive toward the right jamb.
// The projection used to triangulate each vertical patch turns with it.
export function corner(p, x, z, turns) {
  const theta = turns * Math.PI / 2, c = Math.round(Math.cos(theta)), s = Math.round(Math.sin(theta));
  const at = (u, y, d) => [x + u * c + d * s, y, z - u * s + d * c];
  return {
    rise: p.rise && ((u, d) => p.rise(x + c * u + s * d, z - s * u + c * d)),
    box(u, y, d, w, h, t, color, tilt = 0, turn = 0) {
      p.box(...at(u, y, d), w, h, t, color, tilt, turn + theta);
    },
    glass(u, y, d, w, h, kind, seed, turn = 0) {
      p.glass(...at(u, y, d), w, h, kind, seed, turn + theta);
    },
    column(u, y, d, ...rest) {
      p.column(...at(u, y, d), ...rest);
    },
    form(path, d, color, plane = "wall") {
      if (s && plane !== "plan") plane = plane === "side" ? "wall" : "side";
      p.form(path.map(([u, y, a = 0]) => at(u, y, d + a)), 0, color, plane);
    },
  };
}
