import * as T from "three";
import { painted, label, objectModel } from "./dome-objects.mjs";
import { createCruiser } from "./dome-cruiser.mjs";
import { domeViews } from "./dome-hack.mjs";

const half = Math.PI / 2,
  tau = Math.PI * 2;
// Match the seated Walk mesh in memorial-landmarks.mjs, plus a small clearance.
// Local heights here and below are relative to the top of the oculus.
const slope = [
  [55.35, -32.9],
  [52.35, -28.9],
  [48.35, -24.9],
  [43.35, -19.9],
  [37.35, -14.9],
  [30.35, -9.9],
  [22.35, -4.9],
  [14.35, -1.9],
  [14.35, 0.22],
  [0, 0.22],
];
const lights = {
  green: ["#22dd74"],
  purple: ["#9349f6"],
  relay: ["#ae58f9"],
  pride: ["#f42745", "#ff8622", "#ffee57", "#25bb69", "#2d72ec", "#9743dd"],
  fourth: ["#ed3447", "#fff5da", "#305dce"],
  france: ["#1b50aa", "#fff9e6", "#d8283c"],
};
const signs = {
  letters: ["I H T F P", "#d8cdb6", "#473c30", 24, 6],
  frosh: ["SO LONG, AND THANKS FOR ALL THE FROSH", "#d6cbb3", "#36291b", 128, 6],
  panic: ["DON’T PANIC", "#241f35", "#ffde53", 68, 14],
  prom: ["PROM?", "#a91942", "#ffffff", 48, 14],
  forum: ["/g/", "#f1e4ca", "#a22431", 36, 16],
  pirate: ["YO HO HO AND A BOTTLE OF JOLT", "#221d22", "#fff9de", 90, 10],
  dreidel: ["HAPPY THANKSGIVUKKAH", "#1a3963", "#ffdc85", 78, 11],
};
const detail = {
  engine: [49, 5],
  flyer: [64, 4],
  apollo: [41, 6],
  box: [30, 5.5],
  piano: [19, 2.5],
  weight: [44, 5.5],
  medal: [208, -29, 9],
  cheese: [24, 3],
  beanie: [209, -14],
  dreidel: [40, 7],
  catapult: [61, 7],
  train: [72, -33, 60],
  letters: [65, -60, 63],
  frosh: [261, -88, 118],
  flag: [102, -104, 118],
  ten: [144, -104, 118],
  forum: [96, -82, 118],
  panic: [156, -81, 118],
  prom: [124, -81, 118],
  pirate: [340, -41, 50],
  donkey: [165, -53, 62],
};
export function galleryView(id) {
  if (id === "cruiser") return domeViews.cruiser;
  const [range, aim, z = 0] = detail[id] ?? [211, -23];
  const overhead = id === "shield" || id === "earth";
  return {
    range: overhead ? 260 : range,
    aim: overhead ? -13 : aim,
    z,
    angle: overhead ? 1.01 : range < 100 ? 0.245 : 0.21,
    yaw: domeViews.court.yaw + (z ? 0.045 : range < 100 ? 0.45 : 0.075),
  };
}
function mesh(root, geometry, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, material.isMaterial ? material : new T.MeshPhongMaterial({ color: material }));
  m.position.set(x, y, z);
  root.add(m);
  return m;
}
function wrap(group, points, material, polar = false) {
  const g = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    128,
    -Math.PI,
    tau,
  );
  const { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    if (polar) uv.setXY(i, 0.5 + p.getX(i) / 112, 0.5 - p.getZ(i) / 112);
    else uv.setY(i, (p.getY(i) - points[0][1]) / (points.at(-1)[1] - points[0][1]));
  }
  return mesh(group, g, material);
}
function polygon(c, pts, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
function star(c, x, y, r) {
  polygon(
    c,
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * i) / 5 - half,
        d = i % 2 ? r * 0.43 : r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    }),
    "#fff9ee",
  );
}
function globe(c) {
  // Hand-drawn polar projection of the Northern Hemisphere. The library half
  // is intentionally outside Walk.
  c.fillStyle = "#246fb1";
  c.fillRect(0, 0, 1024, 1024);
  const point = ([lon, lat]) => [
    512 + 5.65 * (90 - lat) * Math.sin((lon * Math.PI) / 180),
    512 + 5.65 * (90 - lat) * Math.cos((lon * Math.PI) / 180),
  ];
  for (const land of [
    [
      [-168, 66],
      [-158, 70],
      [-103, 72],
      [-91, 68],
      [-79, 72],
      [-59, 55],
      [-66, 44],
      [-80, 34],
      [-81, 25],
      [-86, 30],
      [-97, 27],
      [-90, 18],
      [-81, 9],
      [-77, 8],
      [-83, 8],
      [-105, 19],
      [-117, 33],
      [-124, 48],
      [-137, 58],
      [-160, 55],
    ],
    [
      [-73, 78],
      [-54, 82],
      [-20, 82],
      [-18, 71],
      [-44, 60],
      [-56, 71],
    ],
    [
      [-10, 36],
      [-6, 48],
      [8, 54],
      [5, 62],
      [21, 71],
      [55, 69],
      [100, 76],
      [170, 67],
      [179, 65],
      [160, 54],
      [140, 58],
      [131, 41],
      [122, 37],
      [123, 23],
      [105, 19],
      [104, 2],
      [96, 15],
      [90, 22],
      [79, 7],
      [67, 24],
      [55, 26],
      [44, 12],
      [35, 29],
      [25, 40],
      [17, 38],
      [10, 44],
    ],
    [
      [-17, 14],
      [-10, 32],
      [11, 37],
      [34, 31],
      [43, 11],
      [51, 11],
      [43, 0],
      [9, 0],
      [5, 6],
      [-9, 5],
    ],
    [
      [-81, 0],
      [-77, 10],
      [-62, 10],
      [-50, 0],
    ],
    [
      [-8, 50],
      [-5, 59],
      [1, 52],
    ],
    [
      [130, 32],
      [144, 45],
      [141, 36],
    ],
  ])
    polygon(c, land.map(point), "#84bb71");
  c.strokeStyle = "#e0ffff55";
  c.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    c.beginPath();
    c.moveTo(512, 512);
    c.lineTo(...point([i * 15, 0]));
    c.stroke();
    if (i > 0 && i <= 6) {
      c.beginPath();
      c.arc(512, 512, i * 85, 0, tau);
      c.stroke();
    }
  }
}
function surface(id, c, w, h) {
  if (id === "earth") return globe(c);
  if (id === "shield") {
    for (const [r, color] of [
      [512, "#b41e35"],
      [413, "#e6e8dc"],
      [321, "#c1223c"],
      [224, "#164484"],
    ]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(512, 512, r, 0, tau);
      c.fill();
    }
    star(c, 512, 512, 216);
    return;
  }
  if (lights[id]) {
    const l = lights[id],
      horizontal = id === "pride";
    const g = c.createLinearGradient(...(horizontal ? [0, 0, 0, h] : [w * 0.27, 0, w * 0.73, 0]));
    l.forEach((v, i) => {
      g.addColorStop((i + 0.13) / l.length, v);
      g.addColorStop((i + 0.87) / l.length, v);
    });
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i++) {
      const x = (i * w) / 32;
      const beam = c.createRadialGradient(x, h, 0, x, h, 100);
      beam.addColorStop(0, "#ffffff52");
      beam.addColorStop(1, "#ffffff00");
      c.fillStyle = beam;
      c.fillRect(x - 100, 0, 200, h);
    }
    const shade = c.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#09042399");
    shade.addColorStop(0.76, "#11002f11");
    shade.addColorStop(1, "#17032e77");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#24052a29";
    for (let y = 2; y < h; y += 11) c.fillRect(0, y, w, 1);
    return;
  }
  c.translate(w / 2, 0);
  if (id.startsWith("pumpkin")) {
    if (id === "pumpkin") {
      c.fillStyle = "#fa7216";
      c.fillRect(-w / 2, 0, w, h);
    }
    for (const s of [-1, 1])
      polygon(
        c,
        [
          [s * 165, 62],
          [s * 92, 141],
          [s * 222, 141],
        ],
        "#161420",
      );
    polygon(
      c,
      [
        [0, 130],
        [-52, 187],
        [52, 187],
      ],
      "#151221",
    );
    polygon(
      c,
      [
        [-282, 182],
        [-155, 212],
        [-146, 239],
        [-101, 239],
        [-96, 216],
        [64, 216],
        [67, 240],
        [120, 240],
        [123, 212],
        [282, 182],
        [166, 264],
        [-165, 264],
      ],
      "#171321",
    );
  } else if (id === "droid") {
    c.fillStyle = "#dce1e5";
    c.fillRect(-w / 2, 0, w, h);
    for (let i = -16; i < 16; i++) {
      c.fillStyle = i % 3 ? "#1f4485" : "#395fa4";
      c.fillRect(i * 64, 34, 53, 89);
      c.fillRect(i * 64, 161, 39, 60);
    }
    c.fillStyle = "#1f4485";
    c.fillRect(-w / 2, 240, w, 19);
  } else if (id === "baseball") {
    c.fillStyle = "#f9f1d9";
    c.fillRect(-w / 2, 0, w, h);
    c.strokeStyle = "#ba1730";
    c.lineWidth = 7;
    for (const s of [-1, 1])
      for (let y = 0; y < h; y += 14) {
        const x = s * (190 + 100 * Math.cos(y / 112));
        c.beginPath();
        c.moveTo(x - 17, y - 4);
        c.lineTo(x, y + 5);
        c.lineTo(x + 17, y - 4);
        c.stroke();
      }
    c.fillStyle = "#bd1c36";
    c.font = "bold 175px Georgia";
    c.textAlign = "center";
    c.fillText("B", 0, 235);
  } else if (id === "beanie") {
    c.fillStyle = "#de2533";
    c.fillRect(-w / 2, 201, w, 60);
  } else if (id === "scar") {
    polygon(
      c,
      [
        [-44, 24],
        [63, 24],
        [0, 117],
        [72, 117],
        [-62, 280],
        [-14, 165],
        [-93, 165],
      ],
      "#87232c",
    );
  } else if (id === "bat") {
    const wing = [
      [0, 111],
      [20, 95],
      [28, 66],
      [48, 112],
      [103, 118],
      [163, 66],
      [256, 49],
      [207, 102],
      [194, 189],
      [136, 160],
      [87, 186],
      [50, 182],
      [0, 243],
    ];
    polygon(
      c,
      [
        ...wing,
        ...wing
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
      "#10131a",
    );
  } else if (id === "triangles") {
    for (const [x, y] of [
      [0, 39],
      [-103, 143],
      [103, 143],
    ])
      polygon(
        c,
        [
          [x, y],
          [x - 98, y + 102],
          [x + 98, y + 102],
        ],
        "#ffd039",
      );
  } else if (id === "mom") {
    c.fillStyle = "#c92053";
    c.beginPath();
    c.moveTo(0, 282);
    for (const s of [-1, 1]) {
      c.bezierCurveTo(s * 480, 63, s * 90, -10, 0, 75);
      c.lineTo(0, 282);
    }
    c.fill();
    c.fillStyle = "#ffe5df";
    c.font = "900 100px Arial";
    c.textAlign = "center";
    c.fillText("MOM", 0, 177);
  }
}
function flag(id, c, w, h) {
  if (id === "pirate") {
    c.fillStyle = "#1a1e27";
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = "#f4f1df";
    c.lineWidth = 30;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(390 + s * 155, 205);
      c.lineTo(390 - s * 155, 450);
      c.stroke();
    }
    c.beginPath();
    c.arc(390, 158, 120, 0, tau);
    c.fill();
    c.fillRect(326, 225, 128, 72);
    for (const x of [342, 438]) {
      c.fillStyle = "#202334";
      c.beginPath();
      c.arc(x, 168, 30, 0, tau);
      c.fill();
    }
  } else if (id === "donkey") {
    c.fillStyle = "#fff7d8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#182953";
    c.font = "bold 84px Arial";
    c.textAlign = "center";
    c.fillText("PIN THE TAIL", 400, 110);
    polygon(
      c,
      [
        [167, 305],
        [209, 240],
        [474, 244],
        [528, 153],
        [536, 216],
        [583, 149],
        [570, 221],
        [683, 277],
        [648, 325],
        [555, 300],
        [515, 375],
        [548, 467],
        [503, 467],
        [451, 364],
        [270, 366],
        [219, 466],
        [163, 466],
        [206, 356],
      ],
      "#344a77",
    );
  } else {
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i % 2 ? "#fffaeb" : "#b9213a";
      c.fillRect(0, (i * h) / 13, w, h / 13 + 1);
    }
    c.fillStyle = "#203664";
    c.fillRect(0, 0, 340, (h * 7) / 13);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 6 - (i % 2); j++) star(c, 27 + 28 * (i % 2) + j * 56, 17 + i * 30, 12);
  }
}
function banner(group, id) {
  if (signs[id]) {
    const [text, bg, fg, w, h] = signs[id];
    const { aim, z } = galleryView(id);
    mesh(
      group,
      new T.PlaneGeometry(w, h),
      label(text, bg, fg),
      0,
      id === "pirate" ? -84 : id === "dreidel" ? -84 : aim,
      id === "letters" ? 63 : 119,
    );
  }
  if (["pirate", "flag", "ten", "donkey"].includes(id)) {
    const pirate = id === "pirate",
      w = id === "flag" ? 25 : pirate ? 23 : 41;
    if (pirate) mesh(group, new T.CylinderGeometry(0.31, 0.43, 26, 14), 0x433330, 0, 13, 0);
    const fabric = new T.PlaneGeometry(w, w * 0.64, 48, 18),
      p = fabric.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + w / 2;
      p.setZ(i, 0.7 * Math.sin(x * 0.74 + p.getY(i) * 0.14));
    }
    fabric.computeVertexNormals();
    mesh(
      group,
      fabric,
      painted((...args) => flag(id, ...args), 800, 512),
      pirate ? w / 2 : 0,
      pirate ? 18 : galleryView(id).aim,
      pirate ? 0 : id === "donkey" ? 64 : 120,
    );
  }
}
function ring(group) {
  const map = painted(
    (c, w, h) => {
      c.fillStyle = "#f6bb37";
      c.fillRect(0, 0, w, h);
      c.lineWidth = 4;
      c.strokeStyle = "#ab3516";
      for (let x = 0; x < w; x += 27) {
        c.beginPath();
        c.moveTo(x, 91);
        c.quadraticCurveTo(x + 23, 5, x + 18, 55);
        c.bezierCurveTo(x + 8, 84, x - 9, 51, x + 26, 50);
        c.stroke();
      }
    },
    2048,
    128,
  );
  wrap(
    group,
    [
      [56.5, -42],
      [56.5, -33],
    ],
    map,
  );
  for (const y of [-42, -33])
    mesh(group, new T.TorusGeometry(56.5, 0.7, 10, 128), 0xffce51, 0, y).rotation.x = half;
}
export function mountGallery(court, id) {
  const group = new T.Group();
  group.name = "Great Dome · " + id;
  group.position.y = court.geometry.boundingBox.max.y;
  court.add(group);
  let animate;
  const item = new T.Group();
  group.add(item);
  if (objectModel(id, item)) {
    if (id === "beanie") animate = (t) => (item.rotation.y = t * 1.6);
    if (id === "train") {
      item.position.set(0, -36, 60);
      for (const r of [58.6, 61.4])
        mesh(group, new T.TorusGeometry(r, 0.18, 8, 128), 0x625c54, 0, -36.12).rotation.x = half;
      animate = (t) => (group.rotation.y = 0.235 * Math.sin(t * 0.5));
    }
  }
  if (id === "medal") {
    // Drape the two strips along the stone instead of hanging them in space.
    for (const s of [-1, 1]) {
      const points = [],
        faces = [];
      for (const [r, y] of [...slope.slice(0, -1).reverse(), [57, -34], [60, -38]]) {
        const x = s * (5 + (y + 38) * 0.15);
        const n = points.length / 3;
        for (const edge of [x - 3.6, x + 3.6]) points.push(edge, y + 0.53, Math.sqrt((r + 0.95) ** 2 - edge ** 2));
        if (n) faces.push(n - 2, n, n - 1, n, n + 1, n - 1);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
      g.setIndex(faces);
      g.computeVertexNormals();
      mesh(group, g, new T.MeshPhongMaterial({ color: 0xd32e22, side: T.DoubleSide }));
    }
    const medal = mesh(group, new T.TorusGeometry(10, 4.7, 24, 72), 0xffb82f, 0, -39, 62);
    medal.material.shininess = 72;
    for (const r of [6.5, 13.3]) mesh(group, new T.TorusGeometry(r, 0.29, 8, 72), 0xffe59a, 0, -39, 65.6);
    mesh(group, new T.PlaneGeometry(20, 4), label("TORINO 2006", "#c7311c"), 0, -22, 48);
  }
  if (id === "ring" || id === "catapult") ring(group);
  if (id === "catapult") {
    // A few of the returning objects in miniature, grouped on the oculus.
    for (const [name, x, z, scale, turn] of [
      ["engine", 2, -7, 0.32, -0.31],
      ["box", -8.8, 3.4, 0.54, 0.29],
      ["car", 3.2, 7.1, 0.43, -0.25],
    ]) {
      const prop = name === "car" ? createCruiser().group : new T.Group();
      if (name !== "car") objectModel(name, prop);
      prop.position.set(x, 0.025, z);
      prop.scale.setScalar(scale);
      prop.rotation.y = turn;
      group.add(prop);
    }
  }
  if (id === "weight") {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const strip = mesh(
          group,
          new T.BoxGeometry(0.18, 0.065, 2.25),
          0x322819,
          2 * s + 0.46 * (j % 2),
          0.08,
          6.22 + j * 1.79,
        );
        strip.rotation.y = (j % 2 ? 1 : -1) * 0.27;
      }
    }
  }
  if (id === "arcade") {
    const steel = 0x56636c,
      glow = new T.MeshBasicMaterial({ color: 0xffefb0 });
    for (const y of [-42, -33, -24, -15])
      mesh(group, new T.TorusGeometry(57, 0.38, 6, 96), steel, 0, y).rotation.x = half;
    const posts = new T.InstancedMesh(
      new T.CylinderGeometry(0.31, 0.31, 28, 7),
      new T.MeshLambertMaterial({ color: steel }),
      48,
    );
    const lamps = new T.InstancedMesh(new T.SphereGeometry(1.33, 12, 8), glow, 48);
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48;
      posts.setMatrixAt(i, new T.Matrix4().makeTranslation(57 * Math.sin(a), -28, 57 * Math.cos(a)));
      lamps.setMatrixAt(i, new T.Matrix4().makeTranslation(58 * Math.sin(a), -20, 58 * Math.cos(a)));
    }
    group.add(posts, lamps);
    // Two illuminated score panels mark the ends of the pellet trail.
    for (const s of [-1, 1]) {
      const panel = painted(
        (c, w, h) => {
          c.fillStyle = "#111529";
          c.fillRect(0, 0, w, h);
          c.fillStyle = s < 0 ? "#ffe922" : "#ff5057";
          c.font = "bold 161px monospace";
          c.textAlign = "center";
          c.fillText(s < 0 ? "1UP" : "2UP", w / 2, 185);
          for (let x = 0; x < w; x += 16)
            for (let y = 0; y < h; y += 16) {
              c.fillStyle = "#15122d70";
              c.fillRect(x, y, 2, 16);
              c.fillRect(x, y, 16, 2);
            }
        },
        384,
        256,
        true,
      );
      mesh(group, new T.PlaneGeometry(14, 9), panel, s * 24, -20, 54.2).rotation.y = s * 0.43;
    }
  }
  if (signs[id] || ["flag", "ten", "donkey"].includes(id)) banner(group, id);
  if (
    lights[id] ||
    [
      "beanie",
      "earth",
      "shield",
      "pumpkin62",
      "pumpkin",
      "mom",
      "droid",
      "triangles",
      "scar",
      "bat",
      "baseball",
    ].includes(id)
  ) {
    const polar = id === "earth" || id === "shield";
    const mat = painted((...args) => surface(id, ...args), polar ? 1024 : 2048, polar ? 1024 : 300, !!lights[id]);
    wrap(group, lights[id] || id === "pumpkin" ? [[55.7, -46], [56.6, -33], ...slope] : slope, mat, polar);
  }
  if (["engine", "flyer", "apollo", "box", "weight", "piano", "dreidel", "catapult", "cheese"].includes(id)) {
    const shade = painted(
      (c, w, h) => {
        const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, "#1c162499");
        g.addColorStop(0.64, "#1c162464");
        g.addColorStop(1, "#1c162400");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      },
      128,
      128,
      true,
    );
    shade.transparent = true;
    shade.alphaTest = 0;
    shade.depthWrite = false;
    const [w, d] = { engine: [26, 13], flyer: [26, 15], piano: [11, 6], box: [10, 10], cheese: [15, 11] }[id] ?? [
      19, 17,
    ];
    mesh(group, new T.PlaneGeometry(w, d), shade, 0, 0.03).rotation.x = -half;
  }
  return {
    group,
    animate,
    dispose() {
      group.removeFromParent();
      group.traverse((o) => {
        if (o.isMesh) {
          if (o.isInstancedMesh) o.dispose();
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
    },
  };
}
