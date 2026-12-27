export const eastWest = (d) => d === "E" || d === "W";
export const sign = (d) => (d === "E" || d === "N" ? 1 : -1);
export const axis = (site, d) => site.arms?.[d]?.axis ?? (eastWest(d) ? site.east : site.north);
export function point(site, d, s, t) {
  const [x, y] = axis(site, d);
  const [u, v] = site.arms?.[d]?.origin ?? site.origin;
  return [u + x * s - y * t, v + y * s + x * t];
}

function smooth(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export const hampshire = {
  origin: [3531.8, -2085.4],
  east: [0.674, -0.739],
  north: [0.461, 0.887],
  curb: [-87, -24.38],
  phases: [[32, "NS"], [40, "clear"], [72, "EW"], [80, "clear"], [94, "walk"], [102, "clear"]],
  reach: { N: 209, E: 274, S: 209, W: 274 },
  stops: { N: 48, E: 50, S: 47, W: 47 },
  bikeStop: 47,
  rightPocket: "S",
  crossings: {
    N: [31, 0.3, 18.95, 1.35, 1.6],
    S: [-33.7, 0.32, 18.95],
    E: [33.6, -0.38, 23.5],
    W: [-32.3, -0.095, 23.5, 1.6, 2.65],
  },
  offset(d, s, inbound, bike, right) {
    const forward = sign(d) * (inbound ? -1 : 1) > 0;
    if (eastWest(d)) {
      if (bike) return forward ? -19 : 19;
      if (forward)
        return -1.7 - 1.3 * smooth(-145, -80, s) - 1.2 * smooth(-80, 40, s) + 2.4 * smooth(105, 153, s);
      return 9.5 - 2.1 * smooth(-57, 45, s) + 2.1 * smooth(108, 151, s);
    }
    if (bike) return forward ? (inbound ? -16 : -7.6) : 14.55;
    return forward ? (right ? -10.65 : -1.1) : 9.05;
  },
};

export const cambridge = {
  origin: [3755.5, -1655.2],
  east: [0.9858, -0.1684],
  north: [0.456, 0.89],
  curb: [-82, -27.4],
  aerial: { yaw: 2.39, pitch: 48, range: 164 },
  phases: [[38, "NS"], [46, "clear"], [76, "EW"], [84, "clear"], [100, "walk"], [108, "clear"]],
  reach: { N: 175, E: 235, S: 209, W: 235 },
  stops: { N: 44, E: 49, S: 60, W: 51 },
  rightExit: 27,
  crossings: {
    N: [33, -0.53, 16],
    S: [-36.5, -0.15, 17],
    E: [29.6, 0.245, 24],
    W: [-28.6, 0.505, 23],
  },
  lanes: {
    N: [8, -4.2, 14.05, -13.2],
    S: [-3.4, 8.25, -13.8, 14.65],
    E: [5.7, -5.4, 13.8, -13],
    W: [-11.3, 0.7, -20, 12],
  },
  offset(d, s, inbound, bike) {
    return this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)];
  },
  signals: [
    ["signal", 37358, -16384, [83, 37368, -16318], 55],
    ["signal", 37851, -16079, [83, 37973, -16144], 56],
    ["signal", 37341, -16495, [83, 37368, -16318], 241],
    ["signal", 37780, -16610, [83, 37744, -16849], 242],
    ["signal", 37745, -16734, [83, 37744, -16849], 243],
    ["signal", 37335, -16876, [83, 37205, -16834], 244],
  ],
};
