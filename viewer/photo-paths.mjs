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
  // A narrow strip between the Webster steps and the sidewalk.
  [5746, {
    street: [5020.956, -2774.976, 5048.526, -2779.31, 15],
    onCourt: edge("walks", 2337, 8, [50346, -27316, 50524, -28027], 1),
    axis: [0.97002, 0.24301],
    pavers: [],
    patio: [[5047.036, -2777.642], [5045.374, -2771.007], [5044.384, -2771.255], [5046.046, -2777.89]],
  }],
  // The stone flight at 71 Tremont ends just short of the walk.
  [6854, {
    // Face the shuttered windows from Tremont. At the parcel-centre
    // angle a pedestrian can stay in front of the door in reduced motion.
    street: [3925.690, -1983.297, 3897.5, -1980.5, 15],
    onCourt: edge("walks", 2252, 46, [38842, -20263, 39338, -19179]),
    axis: [-0.91419, 0.40528],
    pavers: [],
    patio: [[3908.787, -1971.556], [3905.986, -1977.873], [3906.425, -1978.067], [3909.29, -1971.779]],
  }],
  // At Inman the hedge obscures the last few feet below the arched porch.
  [5788, {
    street: [2551.558, -2699.934, 2573.465, -2736.384, 16],
    onCourt: edge("walks", 473, 30, [25825, -26840, 24971, -28470]),
    axis: [0.88495, -0.46569],
    pavers: [],
    patio: [[2559.705, -2733.392], [2563.016, -2727.1], [2560.459, -2725.754], [2557.165, -2732.055]],
  }],
  // Turn from the Otis sidewalk toward the side entrance behind the tree.
  [6247, {
    street: [6887.676, -2448.962, 6899.686, -2428.029, 11],
    onCourt: edge("walks", 3311, 8, [69061, -24384, 69182, -24406], 1),
    axis: [0.14368, 0.98962],
    pavers: [],
    patio: [[6912.145, -2422.532], [6908.721, -2422.034], [6906.985, -2432.736],
      [6905.987, -2438.502], [6909.737, -2439.188]],
  }],
  // The pale apron under the paired Windsor doors meets the angled walk.
  [6442, {
    street: [4968.585, -2244.654, 4998.155, -2263.239, 13],
    onCourt: edge("walks", 2338, 96, [50182, -21533, 49850, -22795]),
    axis: [0.91659, -0.39983],
    pavers: [],
    patio: [[4992.872, -2262.167], [4996.135, -2254.688], [4991.864, -2252.825], [4989.783, -2260.82]],
  }],
  // At 84 Amory the red door and steps are beside the driveway.
  [6273, {
    street: [3036.867, -2391.912, 3078.888, -2392.255, 12],
    onCourt: edge("drives", 1840, 4, [30606, -23896, 31022, -24115]),
    axis: [0.88811, -0.45963],
    pavers: [],
    patio: [[3079.054, -2399.637], [3081.076, -2395.729], [3078.572, -2394.433], [3076.572, -2398.297]],
  }],
  // Continue the brick apron into the recess below the Sciarappa oriel.
  [5694, {
    street: [8192.381, -2806.377, 8221.351, -2814.12, 12],
    onCourt: edge("walks", 3681, 90, [82173, -28039, 82072, -28700]),
    axis: [0.98688, -0.16147],
    pavers: [[[8217.04, -2813.343], [8217.687, -2809.386], [8216.355, -2809.168], [8215.757, -2813.133]]],
  }],
  // The low sill at 98 Winter faces the walk below a shed hood.
  [6973, {
    street: [7943.574, -1847.709, 7945.568, -1878.81, 12],
    onCourt: edge("walks", 5570, 90, [79468, -18704, 79415, -18695], 2),
    axis: [-0.16222, -0.98675],
    pavers: [],
    patio: [[7941.808, -1872.831], [7944.887, -1873.337], [7945.432, -1870.021], [7942.357, -1869.495]],
  }],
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
