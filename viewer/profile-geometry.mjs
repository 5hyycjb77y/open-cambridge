export function lanes(d, s, inbound, bike) {
  const path = this.lanes[d];
  const index = (inbound ? 0 : 1) + (bike ? 2 : 0);
  if (!Array.isArray(path[0])) return path[index];
  const r = Math.abs(s), column = index + 1;
  let a = path[0];
  if (r <= a[0]) return a[column];
  for (let i = 1; i < path.length; i++) {
    const b = path[i];
    if (r <= b[0]) return a[column] + (b[column] - a[column]) * (r - a[0]) / (b[0] - a[0]);
    a = b;
  }
  return a[column];
}
