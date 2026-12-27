// Model metres. Project onto the long leg of the pedestrian passage.
// Keep the profile local, including around the bend by the mural wall.
export function tunnelGrade({ start: [ox, oz], axis: [c, s], folds: [a, b, u, v], offset }) {
  return (x, z) => {
    const t = (x - ox) * c + (z - oz) * s;
    if (t <= a || t >= v) return 0;
    const w = (z - oz) * c - (x - ox) * s;
    if (w < -3 || w > 10) return 0;
    return offset * Math.min(1, (t - a) / (b - a), (v - t) / (v - u));
  };
}
