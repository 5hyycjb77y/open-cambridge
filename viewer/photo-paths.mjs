// Short connections between a measured stair and an identified edge of
// the City's pavement, in Walk feet. Approach and gate widths are estimates.
// house-details checks the footprint, snapshot and close model version.
function edge(layer, id, offset, line, ringIndex = 0) {
  return streets => {
    const ring = streets[layer]?.[id]?.[ringIndex];
    return !!ring && line.every((v, i) => ring[offset + i] === v);
  };
}

export const photoPaths = [
  // The 2015 photo shows brick between the two low walls. Keep both runs.
  [6086, {
    onCourt: edge("walks", 3700, 4, [-183, -24840, -345, -25157, -1616, -27734]),
    axis: [0.89904, -0.43786],
    pavers: [[[-27.575, -2524.351], [-21.515, -2511.908], [-23.063, -2511.843],
      [-30.606, -2507.691], [-34.611, -2515.64], [-36.81, -2520.086], [-28.915, -2524.065]]],
  }],
  // Two stone flights end on a pale apron above the Harvard Street pavers.
  [5907, {
    onCourt: edge("walks", 4769, 8, [8029, -26882, 6860, -26434]),
    axis: [-0.3604, -0.9328],
    pavers: [],
    patio: [[693.457, -2648.156], [705.881, -2652.956], [706.595, -2651.109], [694.156, -2646.346]],
  }],
  // Turn from the side stair through the break in the Merrill hedge.
  [6309, {
    onCourt: edge("walks", 504, 124, [12221, -23316, 11930, -23873]),
    axis: [0.87679, -0.48087],
    pavers: [[[1217.309, -2352.809], [1221.062, -2354.867], [1223.096, -2351.158],
      [1214.152, -2346.253], [1212.18, -2349.996]]],
  }],
  // The pale walk turns towards Hancock at the iron gate.
  [5498, {
    onCourt: edge("walks", 4765, 36, [13972, -29098, 13368, -29848]),
    axis: [0.76856, -0.63978],
    pavers: [],
    patio: [[1347.018, -2973.596], [1350.131, -2976.187], [1347.61, -2979.215],
      [1343.683, -2975.946], [1346.142, -2972.867]],
  }],
  // At Seventh, follow the inner notch of the walk up to both recessed flights.
  [6736, {
    onCourt: edge("walks", 5595, 14, [72227, -20640, 72150, -20791], 1),
    axis: [0.89658, -0.44287],
    pavers: [],
    patio: [[7217.642, -2079.559], [7223.984, -2066.72], [7221.68, -2065.581], [7215.149, -2078.328]],
  }],
  // Close the half-foot gap from the paired Willow doors to the sidewalk.
  [6578, {
    onCourt: edge("walks", 2342, 22, [53201, -22384, 53907, -20687], 1),
    axis: [-0.92605, 0.3774],
    pavers: [],
    patio: [[5344.62, -2177.676], [5342.257, -2183.473], [5343.035, -2183.79], [5345.444, -2178.012]],
  }],
  // At Windsor, the flight beside the iron rail turns towards the sidewalk.
  [6395, {
    onCourt: edge("walks", 2338, 98, [49850, -22795, 49594, -23726]),
    axis: [0.92486, -0.3803],
    pavers: [],
    patio: [[4977.149, -2310.806], [4980.303, -2312.103], [4979.098, -2315.035],
      [4975.454, -2313.537], [4976.289, -2310.453]],
  }],
  // Pale walk from the Putnam Avenue fence opening into the recessed arch.
  [3731, {
    onCourt: edge("walks", 51, 24, [8784, -73001, 9857, -73813]),
    axis: [0.60509, 0.79616],
    pavers: [],
    patio: [[934.286, -7323.793], [931.102, -7321.373], [928.252, -7325.123],
      [921.538, -7332.982], [924.993, -7335.608], [931.436, -7327.543]],
  }],
  // Acorn. The concrete flight in photo-0 comes almost to the sidewalk.
  [3696, {
    onCourt: edge("walks", 45, 68, [7942, -74383, 8147, -74108]),
    axis: [-.79778, .60295],
    pavers: [],
    patio: [[813.323,-7410.245], [807.993,-7417.297], [809.27,-7418.262], [814.552,-7411.174]],
  }],
  // Lee. Follow the red brick visible in the 2024 City view between
  // the two existing fence ends, narrowing beyond the concrete steps.
  [5191, {
    onCourt: edge("walks", 2467, 20, [12321, -35809, 12804, -35131]),
    axis: [-.81924, .57345],
    pavers: [
      [[1240.74,-3522.053], [1235.418,-3529.656], [1236.442,-3530.372], [1238.599,-3530.43],
        [1258.384,-3544.279], [1262.736,-3538.183], [1242.894,-3524.294], [1241.764,-3522.77]],
    ],
  }],
  // Clinton. The later City views show a straight flight over the brick
  // walk. Aim at the opening in photo-gates, clear of the drive on the right.
  [5259, {
    onCourt: edge("walks", 4759, 2, [16985, -33504, 17199, -33209, 17439, -32859]),
    axis: [-.82465, .56564],
    pavers: [
      [[1714.013,-3313.508], [1710.133,-3319.165], [1712.829,-3321.014], [1716.92,-3322.547],
        [1718.231,-3323.446], [1720.987,-3319.552], [1719.618,-3318.613], [1716.71,-3315.357]],
    ],
  }],
  // Spring at Seventh. The pale path in photo-0 runs along the inside
  // of fence 535 and reaches the driveway. Keep the whole run in place.
  [5565, {
    onCourt: edge("drives", 1510, 4, [70655, -29443, 71061, -29509]),
    axis: [.16115, .98693],
    pavers: [],
    patio: [[7075.651,-2909.966], [7072.7,-2909.484], [7066.533,-2944.518], [7069.919,-2945.071]],
  }],
];
