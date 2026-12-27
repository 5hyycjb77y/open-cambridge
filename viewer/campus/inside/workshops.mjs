import * as T from "three";
// Treat these as views out of the pedestrian space. The visitor boundary
// remains at the glass, while workbenches, vessels and greenery have parallax.
const ivory = 0xf2eada,
  smoke = 0x4a4c48,
  silver = 0xbfc3ba,
  dark = 0x292e2e;
const colors = [0xffb238, 0x168baf, 0xe26032, 0x58bb9b, 0x8467bb, 0x288181, 0xffeee3, 0xca3956];
const length = 17;
export const vitrines = (z) => (z < 0 ? [140, 140 + length] : [135, 135 + length]);
export const courtWindows = [-30.5, -13.5];
export function glassCeiling(g, light) {
  const { face, frame, box } = g;
  frame([137, 0], [154, 0]);
  for (let j = 0; j < 8; j++) {
    const a = (j * length) / 8,
      b = ((j + 1) * length) / 8;
    light(137 + (a + b) * 0.5, 0, 3.25, true, 0.75);
    const h = 2.585;
    face([a, h, -1.477], [b, h, -1.477], [b, h, 1.477], [a, h, 1.477], 0xfffae1, 43, 1.39);
    box(a - 0.015, a + 0.015, h - 0.06, h + 0.14, -1.48, 1.48, 0x5e5446);
    for (const z of [-1.44, 1.44]) box(a, b, h - 0.05, h + 0.03, z - 0.06, z + 0.06, 0x62584c);
    for (const z of [-0.631, 0.631]) box(a, b, h - 0.02, h + 0.02, z - 0.013, z + 0.013, 0x443d33);
  }
}
function casework(g, a, y, wide, id) {
  const { box, turn, panel } = g;
  const end = a + wide;
  box(a, end, 0, y, -0.91, -0.12, 0x685343, 36, 1.15);
  for (const x of [a + 0.013, end - 0.013]) box(x - 0.018, x + 0.018, y, 2.16, -0.89, -0.13, dark);
  box(a, end, 2.11, 2.24, -0.87, -0.12, smoke);
  box(a, end, 2.06, 2.11, -0.83, -0.16, 0xffffe8, 15, 1.85);
  panel(a, end, y, 2.065, -0.79, 0x49463b, 15, 0.8, 1.2);
  for (let j = 0; j < 3; j++) {
    const base = y + j * 0.45;
    box(a, end, base - 0.02, base, -0.85, -0.16, 0xe4dcc5);
    for (let i = 0; i < 5; i++) {
      const n = i + 5 * j + id,
        r = 0.069 + 0.028 * (n % 3),
        h = 0.24 + 0.028 * (n % 4);
      const profile =
        n % 3 === 1
          ? [
              [0, 0.061],
              [0.014, 0.059],
              [h * 0.43, r * 1.27],
              [h * 0.81, r * 0.51],
              [h, r * 0.56],
              [h + 0.008, 0.04],
            ]
          : n % 3 === 2
            ? [
                [0, 0.047],
                [h * 0.18, 0.031],
                [h * 0.27, r * 0.55],
                [h * 0.68, r],
                [h, r * 0.94],
                [h + 0.013, r * 0.73],
              ]
            : [
                [0, 0.05],
                [0.025, r * 0.48],
                [h * 0.44, r],
                [h * 0.68, r * 0.74],
                [h * 0.83, r * 0.3],
                [h, r * 0.4],
              ];
      const x = a + (wide * (i + 0.5)) / 5;
      turn(
        x,
        -0.42,
        profile.map(([t, d]) => [base + t, d]),
        colors[n % colors.length],
        12,
        true,
      );
      panel(x - 0.052, x + 0.052, base + 0.002, base + 0.037, -0.182, ivory);
    }
  }
}
export function workshop(g, isGlass) {
  const { face, frame, box, panel, turn, stem, tube } = g;
  // The windows of the Glass Lab face the MIT.nano side of the corridor.
  const z = isGlass ? -1.474 : 1.485;
  const [lo, hi] = vitrines(z);
  frame([isGlass ? lo : hi, z], [isGlass ? hi : lo, z]);
  const w = length;
  box(-0.025, w + 0.025, -0.16, 0.002, -6.35, 0.004, 0x8e877a);
  box(-0.025, w + 0.025, 2.88, 3.16, -6.35, 0.004, 0x91877a);
  panel(0, w, -0.01, 2.96, -6.31, ivory, 1, 0.6, 1.25);
  for (const x of [0, w]) box(x - 0.024, x + 0.024, -0.08, 3.09, -6.35, 0.001, 0x958c78);
  // Lintels, recessed frames, sill and a warm edge strip.
  box(0, w, 2.335, 3.085, -0.08, 0, 0xcac4b7);
  box(0, w, 2.307, 2.345, -0.04, 0.038, 0x524d40);
  box(0, w, 2.29, 2.307, -0.057, 0.018, 0xfff5d1, 15, 2.2);
  box(0, w, 0.01, 0.135, -0.22, 0.022, smoke);
  for (let j = 0; j <= 12; j++) {
    const x = (w * j) / 12;
    box(x - 0.034, x + 0.034, 0.11, 2.32, -0.082, 0.036, 0x545958);
    box(x - 0.018, x - 0.009, 0.15, 2.29, 0.035, 0.039, 0xb6c4bc);
  }
  for (const h of [0.82, 0.864, 2.19]) box(0, w, h, h + 0.017, -0.03, 0.045, 0x929f97);
  for (let j = 0; j < 4; j++) {
    const x = 2 + j * 4.15;
    box(x - 1.49, x + 1.49, 2.573, 2.66, -3.33, -3.03, 0xfbffe8, 15, 1.7);
    for (const q of [-1, 1]) stem(x + q * 0.93, -3.18, 2.61, 2.9, 0.013, dark);
    if (isGlass) {
      panel(x - 1.78, x + 1.78, 1.23, 2.61, -6.22, 0xe8fdff, 9, 2.7);
      for (const q of [-1, 0, 1]) box(x + q - 0.02, x + q + 0.02, 1.21, 2.72, -6.24, -6.21, smoke);
    } else {
      panel(x - 1.68, x + 1.68, 0.22, 2.36, -6.22, 0xb8956a, 6);
      for (let k = 0; k < 10; k++) {
        const u = x - 1.42 + k * 0.31;
        stem(u, -6.04, 1.09 + 0.06 * (k % 3), 1.83, 0.028, k % 2 ? 0x8c5130 : dark);
        box(u - 0.086, u + 0.086, 1.75, 1.84, -6.09, -5.99, silver);
      }
    }
  }
  for (let k = 0; k < 3; k++) tube(0, w, 2.65, -5.07 + k * 0.26, 0.085, k % 2 ? 0x995943 : silver);
  if (isGlass) {
    // A distant orange core behind the door rings and overhead hoods.
    for (const x of [1.9, 5.35, 9.3, 13.55]) {
      box(x - 0.67, x + 0.67, 0.22, 1.69, -4.83, -3.78, 0x82766b);
      box(x - 0.75, x + 0.75, 0.15, 0.33, -4.95, -3.64, smoke);
      for (const q of [-1, 1]) box(x + q * 0.46 - 0.055, x + q * 0.46 + 0.055, 0, 0.29, -4.64, -3.86, dark);
      box(x - 0.608, x + 0.608, 0.6, 1.63, -3.86, -3.714, 0x363b3b);
      panel(x - 0.528, x + 0.528, 0.653, 1.54, -3.7, 0xfff6cb, 12, 1.63);
      for (let k = 0; k < 18; k++) {
        const arc = (i, r) => [
          x + r * Math.cos((i * Math.PI) / 9),
          1.1 + r * Math.sin((i * Math.PI) / 9),
          -3.676,
        ];
        face(arc(k, 0.486), arc(k + 1, 0.486), arc(k + 1, 0.345), arc(k, 0.345), k % 3 ? 0x886049 : 0xab7d59);
      }
      box(x - 0.87, x + 0.87, 1.78, 1.98, -4.97, -3.24, smoke);
      turn(
        x,
        -4.14,
        [
          [1.97, 0.92],
          [2.32, 0.31],
          [2.94, 0.31],
        ],
        silver,
        10,
      );
      box(x - 1, x + 1, 0.712, 0.76, -3.73, -3.15, 0xad6845);
      for (const q of [-0.87, 0.87]) stem(x + q, -3.2, 0.012, 0.738, 0.033, smoke);
      for (const q of [-0.46, 0.46]) box(x + q - 0.065, x + q + 0.065, 0.017, 0.25, -4.64, -3.82, dark);
      // Recessed work mats and narrow shelf rails break up the long view.
      face(
        [x - 1.18, 0.013, -3.75],
        [x + 1.18, 0.013, -3.75],
        [x + 1.18, 0.013, -2.58],
        [x - 1.18, 0.013, -2.58],
        0x51433a,
        39,
      );
      stem(x + 0.68, -4.13, 0.74, 2.56, 0.047, 0x9e6843);
      box(x + 0.82, x + 1.13, 0.37, 1.56, -4.59, -4.05, 0x5f726e);
      panel(x + 0.86, x + 1.09, 1.24, 1.39, -4.045, 0x263233);
    }
  } else {
    for (const x of [2, 8, 13.2]) {
      box(x - 1.44, x + 1.44, 0.05, 0.89, -4.95, -3.51, 0x3f5556);
      box(x - 1.57, x + 1.57, 0.87, 0.97, -5, -3.43, 0xbeb3a1);
      for (let j = 0; j < 7; j++) box(x - 1.4 + j * 0.4, x - 1.39 + j * 0.4, 0, 0.78, -3.53, -3.49, 0x273030);
      box(x - 1.43, x + 1.43, 1.99, 2.16, -5, -3.4, smoke);
      turn(
        x,
        -4.18,
        [
          [2.14, 1.09],
          [2.49, 0.29],
          [2.91, 0.29],
        ],
        0xb2aa9a,
        8,
      );
      for (const n of [-1, 0, 1])
        turn(
          x + n * 0.82,
          -3.85,
          [
            [0.98, 0.15],
            [1.16, 0.2],
            [1.35, 0.093],
            [1.36, 0.09],
          ],
          n ? 0x976844 : silver,
          10,
        );
    }
  }
  // Tables with aprons, racks and turned pieces seen behind the glass.
  for (const x of [2.22, 7.29, 12.13]) {
    box(x - 0.99, x + 0.99, 0.83, 0.92, -2.33, -1.51, isGlass ? 0xa19e93 : 0x805634);
    for (const a of [x - 0.84, x + 0.84]) for (const d of [-2.2, -1.67]) stem(a, d, 0, 0.86, 0.039, dark);
    for (let i = 0; i < 5; i++) {
      const q = x - 0.69 + i * 0.29;
      if (isGlass)
        turn(
          q,
          -1.88,
          [
            [0.92, 0.073],
            [1.09, 0.09],
            [1.14, 0.065],
            [1.23, 0.075],
          ],
          colors[2 + i],
          9,
          true,
        );
      else box(q - 0.06, q + 0.06, 0.92, 1.01, -2.24, -1.62, i % 2 ? 0x303739 : silver);
    }
    if (!isGlass) {
      box(x - 0.16, x + 0.12, 0.27, 0.83, -1.37, -0.93, dark);
      box(x - 0.3, x + 0.34, 0.67, 0.86, -1.27, -0.91, smoke);
    }
  }
  casework(g, (w * 8) / 12, 0.73, (w * 2) / 12, isGlass ? 1 : 3);
  const label = (w * 3) / 12;
  panel(label - 0.58, label + 0.58, 2.343, 2.538, 0.029, ivory, isGlass ? 44 : 45, 1.32);
}

export function garden(g, light) {
  const { frame, panel, face, box, stem, turn } = g;
  const [a, b] = courtWindows;
  frame([93.971, b], [93.984, a]);
  const w = b - a;
  box(0, w, -0.04, 0.79, -0.1, 0, 0xd1cdbf, 1);
  box(0, w, 2.46, 3.1, -0.1, 0.02, ivory);
  box(0, w, 0.765, 0.826, -0.16, 0.123, 0xb1a99c);
  box(0, w, 0.06, 0.275, -9, -0.15, 0x828061);
  for (const x of [0, w]) box(x - 0.04, x + 0.04, 0.22, 4, -9, 0, ivory, 1);
  for (let i = 0; i < 4; i++) {
    const x = (i * w) / 4;
    panel(x, x + w / 4, 0.23, 3.52, -8.88, 0xe6f9ff, 9, 2.8);
    light(95.1, b - x - 1.8, 4, false, 0.86);
  }
  box(0, w, 3.3, 3.36, -9, 0, 0xeafeff, 15, 1.52);
  for (let i = 0; i < 12; i++) {
    const x = (i * w) / 12;
    box(x + 0.017, x + 1.38, 0.28, 0.31, -3.61, -2, 0xc7ba9f);
    for (const u of [x, x + 0.71]) box(u - 0.024, u + 0.027, 0.79, 2.48, -0.035, 0.044, dark);
    panel(x, x + 1.39, 1.99, 2.037, 0.041, dark);
  }
  let seed = 41;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const [x, v] of [
    [1, -5.9],
    [5, -3.8],
    [11, -4.47],
    [16, -6.7],
  ]) {
    stem(x, v, 0.2, 3.45, 0.154, 0x615240);
    for (let i = 0; i < 26; i++) {
      const t = x + (rnd() - 0.5) * 3,
        d = v + rnd() - 0.5,
        y = 1.92 + rnd() * 1.44;
      face([x - 0.05, 1.12, v], [x + 0.06, 1.12, v], [t + 0.02, y, d], [t - 0.02, y, d], 0x514736);
      turn(
        t,
        d,
        [
          [y - 0.55, 0.1],
          [y - 0.13, 0.65],
          [y + 0.32, 0.4],
          [y + 0.49, 0.02],
        ],
        i % 2 ? 0x799d38 : 0xaabc43,
        6,
      );
    }
  }
  for (let i = 0; i < 180; i++) {
    const x = rnd() * w,
      z = rnd() * 0.92 - 1.58,
      y = 0.42 + rnd() * 0.52;
    turn(
      x,
      z,
      [
        [0.25, 0.06],
        [y * 0.8, 0.24],
        [y, 0.046],
      ],
      [0x348459, 0x4a7644, 0x789832, 0x9aa146][i % 4],
      5,
    );
    if (i % 3 === 0)
      turn(
        x,
        z,
        [
          [y - 0.08, 0.006],
          [y, 0.068],
          [y + 0.03, 0.04],
        ],
        i % 2 ? 0xe86768 : 0xf8bf53,
        6,
      );
  }
}

// Slightly raking reflections make the plane of the glazing visible as
// the visitor moves. Every visible object behind it has its own geometry.
export function windows() {
  const corners = [],
    triangles = [];
  function window(a, b, bottom, top) {
    const n = corners.length / 3;
    for (const [x, z, y] of [
      [...a, bottom],
      [...b, bottom],
      [...b, top],
      [...a, top],
    ])
      corners.push(x, y, z);
    triangles.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  for (const v of [-1.467, 1.47]) {
    const [lo, hi] = vitrines(v);
    window([lo, v], [hi, v], 0.11, 2.32);
  }
  window([93.999, -30.5], [93.982, -13.5], 0.795, 2.458);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(corners, 3));
  geometry.setIndex(triangles);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
   varying vec3 point;
   void main(){
    point=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   varying vec3 point;
   void main(){
     bool court=point.x<100.;
     vec3 normal=court?vec3(1.,0.,0.):vec3(0.,0.,1.);
     vec3 view=normalize(cameraPosition-point);
     float f=abs(dot(view,normal));
     vec3 reflected=reflect(view,normal);
     float t=(2.55-point.y)/max(.0001,-reflected.y);
     vec3 p=point-reflected*t;
     float stripe=abs(fract((court?p.z:p.x)/2.12)-.5);
     float lamp=(1.-smoothstep(.34,.42,stripe))*(1.-smoothstep(.4,.81,abs(court?p.x-95.:p.z)))*step(.01,-reflected.y);
     gl_FragColor=vec4(mix(vec3(.41,.57,.57),vec3(1.,.95,.74),lamp),.062+.2*pow(1.-f,3.)+.255*lamp);
     #include <colorspace_fragment>
   }`,
  });
  return new T.Mesh(geometry, material);
}
