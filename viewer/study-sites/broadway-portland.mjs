export default {
  origin: [5408.9, -4412.5],
  east: [0.88482, -0.46594],
  north: [0.387, 0.92208],
  curb: [-88, -27.5],
  aerial: { yaw: 3.67, pitch: 55, range: 162 },
  phases: [[35, "EW"], [41, "clear"], [70, "NS"], [76, "clear"], [84, "walk"], [90, "clear"]],
  reach: { N: 157, E: 207, S: 222, W: 156 },
  stops: { N: 41, E: 40, S: 51, W: 45.5 },
  rightExit: 53,
  crossings: {
    N: [31.6, 0.025, 18.5],
    E: [26.3, -0.096, 26],
    S: [-39.2, 0.109, 17.75],
    W: [-32.8, -0.285, 23.25],
  },
  lanes: {
    N: [8.4, -10, 14.9, -15],
    E: [3.9, -9.4, 19.7, -19.3],
    S: [-8.8, 8.6, -15.5, 14],
    W: [-5.25, 6.1, -14.65, 12.2],
  },
  offset(d, s, inbound, bike) {
    if (d === "N" && !inbound && !bike) {
      const shift = Math.max(0, Math.min(1, (s - 67) / 67));
      return -10 + 7.5 * shift * shift * (3 - 2 * shift);
    }
    return this.lanes[d][(bike ? 2 : 0) + (inbound ? 0 : 1)];
  },
  signals: [
    ["signal", 53864, -43954, [17, 53948, -43779], 80],
    ["signal", 53923, -44411, [17, 53796, -44353], 81],
    ["signal", 54277, -43813, [17, 54404, -43866], 221],
    ["signal", 54336, -44323, [17, 54250, -44487], 222],
  ],
};
