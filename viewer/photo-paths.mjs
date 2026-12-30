// Short connections between a measured stair and an identified edge of
// the City's pavement, in Walk feet. Approach and gate widths are estimates.
// house-details checks the footprint, snapshot and close model version.
function edge(layer, id, offset, line) {
  return streets => {
    const ring = streets[layer]?.[id]?.[0];
    return !!ring && line.every((v, i) => ring[offset + i] === v);
  };
}

export const photoPaths = [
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
