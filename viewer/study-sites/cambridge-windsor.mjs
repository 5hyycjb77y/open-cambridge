export default {
  origin: [5067.4, -1880.2],
  east: [0.98575, -0.1682],
  north: [0.25455, 0.96704],
  curb: [-62, -29],
  reach: { N: 193, E: 189, S: 214, W: 205 },
  stops: { N: 56, E: 37, S: 46, W: 51 },
  rightExit: 31,
  crossings: {
    N: [30.1, -0.042, 12.9],
    E: [23.9, -0.008, 21.3],
    S: [-33.3, -0.091, 16.4],
    W: [-24, 0.137, 24.2],
  },
  lanes: {
    N: [4.4, -5.3, 10.4, -9.5],
    E: [7.3, -4.2, 15.3, -12.4],
    S: [-6.6, 3.8, -13.2, 10.6],
    W: [-4.2, 7.3, -12.4, 15.3],
  },
  offset(d, s, inbound, bike) {
    return this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)];
  },
  phases: [[20, "NS"], [28, "clear"], [64, "EW"], [72, "clear"], [88, "walk"], [96, "clear"]],
  signals: [],
};
