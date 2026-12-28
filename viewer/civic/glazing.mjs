import { pivot } from "../neighborhood-joinery.mjs";

// Thin exterior surrounds, bars and transoms on the shared window batch.
// Positions are a horizontal centre, a sill above the floor and a face depth.
export function glazing(
  f,
  p,
  x,
  y,
  w,
  h,
  { z = 0.24, tint = 0x424845, cols = 1, rows = 1, kind = 1, bar = 0.14, transom, turn = 0 } = {},
) {
  if (turn) {
    p = pivot(p, x, z, turn);
    x = z = 0;
  }
  const close = f.fine && f.dist < 160,
    middle = f.dist < (f.mobile ? 190 : 325);
  // Use flat faces for the thin painted bars. Keep solid reveals close to
  // the viewer and a single slightly inset backing face farther away.
  const pane = (cx, bottom, d, width, height) => {
    const l = cx - width / 2,
      r = cx + width / 2,
      top = bottom + height;
    p.form(
      [
        [l, bottom],
        [r, bottom],
        [r, top],
        [l, top],
      ],
      d,
      tint,
    );
  };
  if (close) p.box(x, y - bar, z - 0.14, w + bar * 2, h + bar * 2, 0.22, tint);
  else if (middle) pane(x, y - bar, z - 0.04, w + bar * 2, h + bar * 2);
  p.glass(x, y, z, w, h, kind);
  if (!middle) return;
  if (cols > 1 && (close || w > 7)) {
    for (let i = 1; i < cols; i++) pane(x + (i / cols - 0.5) * w, y, z + 0.109, bar, h);
  }
  if (transom && (close || w > 7)) pane(x, y + h - transom, z + 0.118, w, bar);
  if (rows > 1 && (close || h > 9)) {
    for (let i = 1; i < rows; i++) pane(x, y + (i * h) / rows, z + 0.134, w, bar);
  }
}
