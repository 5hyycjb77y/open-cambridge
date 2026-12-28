// The way down to Riverside Boat Club's float: a short timber approach over the
// bank, the lowered drawbridge, and the float itself. Shared by the drawing and
// by Walk, which keeps the visitor on it. Study feet run x downstream along the
// river wall and z out from it; world feet are local [east, north].
const origin = [-1051.7187, -7224.016], U = [-0.16154886, -0.98686472];
export const float = { from: -32, to: 150, near: 20, far: 32, top: -3.45 };
// Middle, width, then [z, height] at the bank, the hinge and the float.
export const gangway = { x: -14, wide: 6.6, line: [[5.8, 0.5], [14.4, -2], [20.8, -3.35]] };

export const toWorld = (x, z) => [origin[0] + x * U[0] + z * U[1], origin[1] + x * U[1] - z * U[0]];
export function toStudy(east, north) {
  const a = east - origin[0], b = north - origin[1];
  return [a * U[0] + b * U[1], a * U[1] - b * U[0]];
}
const EDGE = 0.7; // Shoes stay this far inside an edge.
const onFloat = (x, z) => x > float.from + EDGE && x < float.to - EDGE && z > float.near + EDGE && z < float.far - EDGE;
const onGangway = (x, z) => Math.abs(x - gangway.x) < gangway.wide / 2 - EDGE && z > gangway.line[0][0] && z < float.near + 2;
const on = (x, z) => onFloat(x, z) || onGangway(x, z);

// Height of the boards here, or null anywhere else.
export function landingHeight(east, north) {
  const [x, z] = toStudy(east, north);
  if (onGangway(x, z)) {
    const { line } = gangway, i = z < line[1][0] ? 0 : 1, [[a, p], [b, q]] = [line[i], line[i + 1]];
    return Math.max(float.top, p + ((q - p) * (z - a)) / (b - a));
  }
  return x > float.from && x < float.to && z > float.near && z < float.far ? float.top : null;
}
// Nobody walks off the edge. A step past it slides along instead.
export function landingStep(from, to) {
  const [x, z] = toStudy(...from), [u, w] = toStudy(...to), ashore = gangway.line[0][0] + 0.3;
  if (!on(x, z) || on(u, w) || (w < ashore && z < ashore + 3)) return to;
  if (on(u, z)) return toWorld(u, z);
  if (on(x, w)) return toWorld(x, w);
  return from;
}

// The Riverside stop looks along the gangway, away from the street that
// guided walking normally rejoins. Keep forward steps inside its width.
export function dockApproach(from, yaw, feet) {
  const [x, z] = toStudy(...from);
  if (Math.abs(x - gangway.x) >= gangway.wide / 2 - EDGE || z < -7 || z > float.far - EDGE) return null;
  const facing = Math.sin(yaw) * U[1] - Math.cos(yaw) * U[0];
  const end = (float.near + float.far) / 2;
  if (facing < 0.7 || feet <= 0 || z >= end - 1e-4) return null;
  return { dir: [U[1], -U[0]], feet: Math.min(feet, end - z), arrived: z + feet >= end - 1e-4 };
}
