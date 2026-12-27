export default {
  origin: [625.1, -1898.4],
  east: [0.8846, -0.4664],
  north: [0.45284, 0.89159],
  curb: [-92, -27],
  phases: [[22, "NS"], [30, "clear"], [72, "EW"], [80, "clear"], [94, "walk"], [102, "clear"]],
  reach: { N: 210, E: 142, S: 198, W: 204 },
  stops: { N: 39, E: 34, S: 36, W: 35 },
  rightExit: 28,
  crossings: {
    N: [30.8, 0.035, 12.5],
    E: [21, -0.13, 18.7],
    S: [-24.4, -0.02, 13.5],
    W: [-21.5, 0.015, 17.5],
  },
  lanes: {
    N: [4.7, -1.4, 9.8, -4.1],
    E: [7.5, -4.5, 14, -10.9],
    S: [-6.3, 0.5, -10.6, 6.4],
    W: [-4.6, 7.4, -11.1, 14],
  },
  offset(d, s, inbound, bike) {
    const lane = this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)];
    if (d !== "N" && d !== "S") return lane;
    const flare = d === "N" && !inbound ? Math.min(1, Math.max(0, (s - 44) / 32)) : 0;
    return lane - 0.014 * (Math.abs(s) - 44) - flare * (bike ? 5.5 : 1.5);
  },
  signals: [],
};
