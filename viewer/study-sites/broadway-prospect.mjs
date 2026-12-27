export default {
  origin: [2983.7, -3139.4],
  east: [0.8849, -0.4658],
  north: [0.4616, 0.8871],
  curb: [-100, -27.25],
  reverseCurb: [84, 27.25],
  phases: [[32, "NS"], [40, "clear"], [72, "EW"], [80, "clear"], [94, "walk"], [102, "clear"]],
  reach: { N: 210, E: 148, S: 207, W: 264 },
  stops: { N: 52, E: 55.5, S: 57.5, W: 41 },
  rightExit: 28,
  crossings: {
    N: [32.8, -0.01, 17],
    E: [28.5, 0.05, 21.8],
    S: [-35.6, 0, 17],
    W: [-29.6, 0.01, 22],
  },
  lanes: {
    N: [8.7, -8.8, 14.3, -14.4],
    E: [10.5, -12.3, 18.1, -18.7],
    S: [-9.2, 8, -15, 13.6],
    W: [-11.7, 11.1, -19.4, 18.3],
  },
  offset(d, s, inbound, bike) {
    const lane = this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)];
    if (d !== "E" && d !== "W") return lane;
    const t = Math.min(1, Math.max(0, (Math.abs(s) - 85) / 65));
    const outer = Math.sign(lane) * (bike ? 12.7 : 6);
    return lane + (outer - lane) * t * t * (3 - 2 * t);
  },
  signals: [
    ["signal", 30128, -31600, [31, 30040, -31763], 135],
    ["signal", 29638, -31250, [31, 29727, -31082], 136],
    ["signal", 29601, -31666, [31, 29519, -31623], 137],
    ["signal", 30019, -31233, [31, 30120, -31258], 240],
  ],
};
