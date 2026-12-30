// Repeatable views for checking a junction on foot, in Geometry and above.
// In local feet, heading clockwise from north and pitch in radians.
const corners = new Map([
  ["ash", [-3372, -829, .20, -.11]],
  ["prospect", [3537.3, -2135.9, .58, -.32]],
  ["antrim", [2274.5, -2681.3, -2.54, -.09]],
  ["berkshire", [5996, -2103, .5, -.07]],
  ["central", [2193.87, -4456.16, 2.276, -.38]],
  ["cambridge", [5228, -1896, 1.91, -.21]],
  ["norfolk", [3913, -2505, 2.40, -.32]],
]);
export function crossingView(id) {
  const view = corners.get(id);
  if (!view) return;
  const [x, y, yaw, tilt] = view;
  return { x, y, yaw, tilt, focus: [x+35*Math.sin(yaw), y+35*Math.cos(yaw)] };
}
