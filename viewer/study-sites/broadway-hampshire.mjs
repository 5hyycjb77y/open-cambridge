export default {
  origin: [5662, -4539.1],
  east: [0.90995, -0.41473],
  north: [0.472, 0.8816],
  curb: [-103, -29],
  aerial: { yaw: 0.75, pitch: 50, range: 194 },
  phases: [[32, "EW"], [38, "clear"], [62, "NS"], [68, "clear"], [84, "walk"], [90, "clear"]],
  reach: { N: 108, E: 179, S: 173, W: 208 },
  stops: { N: 49, E: 67, S: 50, W: 58 },
  rightPocket: "E",
  rightExit: 36,
  crossings: {
    N: [38.6, -0.24, 37.5],
    E: [54.95, 0.142, 33.5],
    S: [-40.3, -0.01, 28.5],
    W: [-48.35, 0.015, 26.25],
  },
  offset(d, s, inbound, bike, right) {
    if (d === "N") {
      if (inbound) {
        const bend = Math.max(0, s - 50);
        return bike
          ? 19 + 0.019 * bend ** 2 + 0.65 * Math.max(0, s - 67)
          : 8.5 + 0.023 * bend ** 2;
      }
      const bend = s < 64 ? (s - 24) ** 2 / 80 : s - 44;
      return (bike ? -26 : -16) + 0.57 * bend;
    }
    if (d === "S") {
      const bend = 0.205 * (s + 61 - Math.hypot(s + 61, 7));
      if (bike) return bend + (inbound ? -10.5 : 20);
      return bend + (inbound ? -3.5 : 13.5);
    }
    if (d === "E") {
      const taper = -0.048 * (s - 67);
      if (bike) return taper + (inbound ? 24.5 : -28.5);
      return taper + (inbound ? (right ? 12.5 : 2.5) : -17.5);
    }
    const taper = -0.056 * (s + 58);
    if (bike) return taper + (inbound ? -20 : 15);
    return taper + (inbound ? -11.5 : 5);
  },
  signals: [
    ["signal", 57006, -45052, [13, 57140, -45023], 214],
    ["signal", 56884, -45715, [13, 56837, -45850], 215],
    ["signal", 56939, -45621, [13, 56837, -45850], 216],
    ["signal", 56959, -45585, [13, 56837, -45850], 217],
    ["signal", 56430, -45716, [13, 56567, -45891], 218],
    ["signal", 56318, -45143, [13, 56338, -45022], 219],
    ["signal", 56274, -45221, [13, 56338, -45022], 220],
  ],
};
