// Bounds include the fitted paths, both shoulders and a full terrain cell.
export const nearFreshPond = (x, y, margin = 0) =>
  x > -12100 - margin && x < -7750 + margin && y > 400 - margin && y < 4000 + margin;
