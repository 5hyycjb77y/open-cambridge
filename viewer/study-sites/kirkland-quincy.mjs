export default {
  origin: [-560.8, -491.5],
  east: [0.9526, 0.30423],
  north: [0.163, 0.98663],
  curb: [-117, -21.5],
  aerial: { yaw: 4, pitch: 47, range: 172 },
  phases: [[30, "EW"], [36, "clear"], [56, "NS"], [62, "clear"], [76, "walk"], [82, "clear"]],
  reach: { E: 192, S: 192, W: 166 },
  stops: { E: 102, S: 89, W: 62 },
  rightPocket: "S",
  rightExit: 30,
  crossings: {
    E: [36.8, 0.214, 21],
    S: [-31.7, -0.42, 31.25],
    W: [-33.65, 0.447, 31.25],
  },
  lanes: {
    E: [8.7, -4.5, 16.3, -12.5],
    S: [-2.2, 6.45, -17, 11.8],
    W: [-4.7, 7.5, -12.8, 14.4],
  },
  offset(d, s, inbound, bike, right) {
    if (d === "S" && inbound && !bike && right) return -11.4;
    const shift = d === "S" ? 0 : -0.026 * s;
    return this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)] + shift;
  },
  signals: [
    ["signal", -5928, -4924, [497, -5968, -4787], 668],
    ["signal", -5356, -4826, [497, -5415, -4627], 669],
    ["signal", -5506, -4667, [497, -5510, -4654], 670],
  ],
};
