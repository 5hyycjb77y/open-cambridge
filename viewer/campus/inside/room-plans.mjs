// Run e.g. node room-plans.mjs 50 > ../../../campus/50.svg
// All three plates share the metre coordinates used for walking.
import { morssPlan } from "./morss.mjs";
import { atriumPlan } from "./atrium.mjs";
import { poolPlan } from "./pool.mjs";
import { span } from "./study-kit.mjs";

const id = process.argv[2];
const room = {
  50: {
    name: "Walker Memorial",
    room: "Morss Hall   ·   50-140",
    floor: "FIRST FLOOR",
    plan: morssPlan,
    origin: [466, 535, 23.55],
    author: "Opened in 1917",
    measure: "Length  28.96 m     /     Width  24.99 m",
    desc: "Two colonnades separate the table groups from the long window galleries. The murals face one another across the central aisle.",
    notes: [
      ["Alma Mater", "Three paintings span the north wall.", "The smaller pair frame red doors."],
      [
        "Colonnades",
        "Fluted shafts carry deep beams.",
        "Above them, a gridded ceiling spans",
        "the 52-foot clear central space.",
      ],
      ["Window galleries", "Both side aisles continue beneath", "balconies with open lattice rails."],
      ["Dining floor", "This arrangement leaves a clear aisle", "between twelve movable tables."],
      ["Music balcony", "Look up for the clock between two", "tall murals on the south wall."],
    ],
    sources: [
      [
        "MIT room dimensions",
        "https://studentlife.mit.edu/campus-communities/events/host-an-event/cac-event-space-capacities/",
      ],
      ["MIT Science Olympiad", "https://scioly.mit.edu/archives/2023/event-info#flight"],
      ["List Visual Arts Center", "https://listart.mit.edu/art-artists/walker-memorial-mural-1923-30"],
    ],
    limits:
      "Published spans with estimated bays, furnishings and mural proportions. The galleries and adjacent rooms are outside the walk.",
  },
  46: {
    name: "Brain and Cognitive Sciences",
    room: "Atrium   ·   Level 3",
    floor: "THIRD FLOOR",
    plan: atriumPlan,
    origin: [388, 613, 22.5],
    author: "Charles Correa with Goody Clancy  ·  2005",
    measure: "Central seating area  ≈  17.1 × 21.4 m",
    desc: "The gathering space extends to two short entrance bays at its east edge. Tables and paired long seats sit beneath a stepped gallery. A staircase rises overhead.",
    notes: [
      ["Upper stair", "A yellow recess frames a stepped", "parapet over the green seats."],
      ["Café tables", "White tables and metal chairs stand", "in two rows beside the banquettes."],
      ["McGovern entrance", "The side bay angles northeast to", "the doors under the bridge."],
      ["Picower entrance", "Pass the frosted panels to the second", "short bay beneath the gallery."],
      ["Lobby overlook", "A glazed rail runs past the sofa", "at the open end of the atrium."],
    ],
    sources: [
      ["MIT Capital Projects", "https://capitalprojects.mit.edu/projects/bcs-complex-building-46"],
      ["Plan and section", "https://soad.kmutt.ac.th/wp-content/uploads/2018/10/2016IntJ3.pdf#page=6"],
      ["MIT virtual tour", "https://mcgovern.mit.edu/virtual-tour/"],
    ],
    limits:
      "Approximate scale from the public panorama. Walls, furniture and gallery edges are interpreted. The walk stays on the atrium floor.",
  },
  57: {
    name: "Alumni Pool",
    room: "Natatorium   ·   57-130",
    floor: "FIRST FLOOR",
    plan: poolPlan,
    origin: [463, 576, 19.46],
    author: "Herbert Beckwith and Laurence Anderson  ·  1939",
    measure: "Lap basin  22.86 × 13.72 m     /     Teaching length  13.72 m",
    desc: "Six lanes run east from the cross deck to the end wall. A second basin sits to the west. A grandstand overlooks the long side opposite the glazed courtyard.",
    notes: [
      ["Teaching pool", "The shorter course runs across", "the west basin near the steps."],
      ["Cross deck", "Walk between the two pools to reach", "the foot of the grandstand."],
      ["Six lap lanes", "The striped floats end in yellow.", "Flags cross each end of the course."],
      ["Grandstand", "Rows of wood benches rise toward", "a line of small high windows."],
      ["Window wall", "A grid of steel mullions faces the", "courtyard along the south deck."],
    ],
    sources: [
      ["MIT Recreation", "https://www.mitrecsports.com/visit/facilities-and-tours/"],
      ["MIT Athletics photos", "https://daper.mit.edu/location/alumni-pool-and-wang-fitness-center/"],
      ["MIT List Visual Arts Center", "https://listart.mit.edu/art-artists/mit-alumni-pool-1939"],
    ],
    limits:
      "The model combines photographs from several dates. Deck widths and teaching basin shape are estimates. Stay on the deck in the simulation.",
  },
}[id];
if (!room) throw Error("Choose a building number, 46, 50 or 57.");
const p = room.plan(),
  [cx, cy, k] = room.origin;
const ink = "#153135",
  green = "#0f6965",
  umber = "#a6442b",
  sand = "#fbf4df",
  bronze = "#865734";
const round = (x) => +x.toFixed(2),
  X = (x) => round(cx + x * k),
  Z = (z) => round(cy + z * k);
const pos = (x, z) => X(x) + "," + Z(z);
const line = (a, b, c, d, stroke = ink, width = 1, dash = "") =>
  '<path d="M' +
  pos(a, b) +
  "L" +
  pos(c, d) +
  '" fill="none" stroke="' +
  stroke +
  '" stroke-width="' +
  width +
  '" stroke-dasharray="' +
  dash +
  '"/>';
const rect = (x, z, w, d, fill, stroke = "none", weight = 1, extra = "") =>
  '<rect x="' +
  X(x - w / 2) +
  '" y="' +
  Z(z - d / 2) +
  '" width="' +
  round(k * w) +
  '" height="' +
  round(k * d) +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  weight +
  '" ' +
  extra +
  "/>";
const dot = (x, z, r, fill, stroke = ink, weight = 1) =>
  '<circle cx="' +
  X(x) +
  '" cy="' +
  Z(z) +
  '" r="' +
  round(k * r) +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  weight +
  '"/>';
const txt = (x, y, s, cls = "note", anchor = "start") =>
  '<text x="' + x + '" y="' + y + '" class="' + cls + '" text-anchor="' + anchor + '">' + s + "</text>";
const caption = (x, z, s) => txt(X(x), Z(z), s, "cap", "middle");
const chair = (x, z, rot, w, d, fill) =>
  '<g transform="translate(' +
  pos(x, z) +
  ") rotate(" +
  round((-rot * 180) / Math.PI) +
  ')"><rect x="' +
  round((-w * k) / 2) +
  '" y="' +
  round((-d * k) / 2) +
  '" width="' +
  round(w * k) +
  '" height="' +
  round(d * k) +
  '" rx="2.6" fill="' +
  fill +
  '" stroke="#5c5549" stroke-width=".9"/><path d="M' +
  round(-w * k * 0.442) +
  " " +
  round(d * k * 0.389) +
  "h" +
  round(w * k * 0.884) +
  '" stroke="#68503c" stroke-width="1.71"/></g>';
function tables() {
  const seats = id === "46" ? "#c0d7dc" : "#efc994";
  return p.tables
    .map(
      ({ x, z, r, places }) =>
        places.map(([u, v, a]) => chair(u, v, a, 0.455, 0.51, seats)).join("") +
        dot(x, z, r, id === "46" ? "white" : "#d19861", id === "46" ? "#66878c" : bronze, 1.09),
    )
    .join("\n");
}
const frame =
  '<polygon points="' +
  p.outer.map(([x, z]) => pos(x, z)).join(" ") +
  '" stroke="' +
  ink +
  '" stroke-linejoin="round" stroke-width="7" fill="url(#stone)"/>';
let art = [frame],
  labels = [];
if (id === "50") {
  const { w, d, jamb, inner, door, bays, pitch, base } = p;
  for (const s of [-1, 1]) {
    const x = s * jamb;
    art.push(rect((s * (jamb + w / 2)) / 2, 0, w / 2 - jamb, d - 0.2, "#d9ddc6", "none", 0, 'opacity=".54"'));
    art.push(line(x, -d / 2, x, d / 2, ink, 1.47, "7 4"));
    for (let i = 0; i < bays; i++) {
      const v = -d / 2 + (i + 0.5) * pitch;
      art.push(
        line((s * w) / 2, v - 0.876, (s * w) / 2, v + 0.876, "#80c6cd", 7),
        line((s * w) / 2, v - 0.86, (s * w) / 2, v + 0.86, "#215363", 1),
      );
      for (const t of [-1, 0, 1])
        art.push(line((s * w) / 2 - 0.14, v + t * 0.441, (s * w) / 2 + 0.14, v + t * 0.441, ink, 1.38));
    }
    for (const z of [-d / 2, d / 2])
      for (const a of [jamb, inner])
        art.push(rect(s * a, z - Math.sign(z) * 0.21, 0.851, 0.389, "#927a52", ink));
    for (const c of [-1, 1]) {
      const z = (c * d) / 2,
        u = s * (c < 0 ? door : 2.62);
      art.push(line(u - 0.862, z, u + 0.862, z, "#b86649", 7), line(u, z - 0.133, u, z + 0.133, ink, 1.42));
    }
    art.push(line(s * door - 1.31, d / 2, s * door + 1.31, d / 2, "#324d7f", 8));
    art.push(line(s * door - 1.27, -d / 2 - 0.241, s * door + 1.27, -d / 2 - 0.241, "#ba8e48", 4.9));
  }
  art.push(
    line(-4.571, -d / 2, 4.571, -d / 2, "#ae8747", 9),
    rect(0, d / 2 - 0.77, 3.234, 1.33, "#ddc999", "#8f7446", 1.2, 'stroke-dasharray="4 3"'),
  );
  for (const [x, z] of p.columns)
    art.push(dot(x, z, base, "#d7be8b", ink, 1.671), dot(x, z, base * 0.697, "#fbf6e8", "#947441", 1.07));
  art.push(tables(), caption(0, -12.932, "NORTH WALL"), caption(0, 11.916, "SOUTH WALL"));
  labels = [
    [0, -14.57],
    [-8.526, -5.81],
    [10.465, 1.5],
    [-3.625, 3.82],
    [0.039, 13.542],
  ];
}
if (id === "46") {
  art.push(rect(-6.193, 0, 4.533, 21.278, "#dbdfd5", "none", 0, 'opacity=".58"'));
  art.push(rect(0, 0, 13.68, 19.572, "none", "#9a9d82", 1.5, 'stroke-dasharray="7 7"'));
  art.push(rect(0.044, -10.41, 5.816, 0.411, "#f5bd2d", "#956900"));
  art.push(line(8.55, -7.1, 8.55, -1.54, "#6fabb5", 7), line(-5.936, 10.7, 6.301, 10.7, "#6fabb5", 7));
  art.push(line(4.95, -17.5, 14.11, -17.5, "#b45b30", 7), line(13.84, 6.041, 13.84, 10.54, "#b45b30", 7));
  for (const [x, z, r] of p.posts) art.push(dot(x, z, 0.273, "#849597", ink, 1.2));
  for (const [x, z, width, a, color] of p.seats)
    art.push(chair(x, z, a, width, 0.865, "#" + color.toString(16).padStart(6, "0")));
  for (const [x, z] of p.planters) art.push(dot(x, z, 0.347, "#759768", "#3e6339", 1.37));
  art.push(tables(), caption(9.492, -18.214, "MCGOVERN"), caption(10.74, 8.824, "PICOWER"));
  labels = [
    [0.031, -11.834],
    [-3.98, 1.53],
    [5.469, -13.529],
    [9.957, 6.631],
    [0.95, 11.89],
  ];
}
if (id === "57") {
  const {
    w,
    d,
    width,
    lane,
    lap: [a, b],
    teaching: [u, v],
  } = p;
  art.push(rect(0, -d / 2 - 3.716, w, 7.312, "#ded6c9", ink, 2.221));
  for (let j = 0; j < 7; j++) {
    const z = -d / 2 - 1.428 - 0.826 * j;
    art.push(line(-w / 2, z, w / 2, z, "#afa590", 1.375));
    for (const x of [-13.894, -4.625, 4.625, 13.894])
      art.push(rect(x, z + 0.12, 8.51, 0.29, "#a87252", "#734c35", 0.74));
  }
  art.push(line(-14.9, d / 2, 14.9, d / 2, "#79bcc1", 7));
  for (let j = -8; j <= 8; j++)
    art.push(line((j * 29.8) / 16, d / 2 - 0.17, (j * 29.8) / 16, d / 2 + 0.17, ink, 1.5));
  for (const [m, n] of [
    [a, b],
    [u, v],
  ]) {
    art.push(rect((m + n) / 2, 0, n - m + 0.813, width + 0.824, "#546972"));
    art.push(rect((m + n) / 2, 0, n - m, width, "url(#water)", "#284e59", 2.19));
  }
  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * lane;
    art.push(line(a + 1.115, z, b - 1.115, z, "#638891", 1.652));
    for (const x of [a + 1.115, b - 1.115]) art.push(line(x, z - 0.334, x, z + 0.334, "#638891", 1.712));
    if (i < 5) {
      const y = z + lane / 2;
      art.push(line(a, y, b, y, "#fff", 3.8), line(a, y, b, y, "#91374d", 3.5, "8 6"));
      art.push(line(a, y, a + 4.211, y, "#deb544", 3.5), line(b - 4.211, y, b, y, "#deb544", 3.5));
    }
  }
  for (const x of [a + 4.572, b - 4.572]) art.push(line(x, -7.126, x, 7.126, umber, 1.4, "4 4"));
  for (const [x, z, W, D] of p.obstacles) art.push(rect(x, z, W, D, "#d5dadd", ink, 1.02));
  art.push(
    caption((a + b) / 2, 8.394, "SOUTH DECK"),
    caption((u + v) / 2, -7.891, "TEACHING"),
    caption(5, -7.891, "LAP POOL"),
  );
  labels = [
    [(u + v) / 2, 0],
    [(v + a) / 2, -2.294],
    [6.032, 0.092],
    [1.02, -12.464],
    [0.016, 9.45],
  ];
}
const [x, z, yaw] = p.start;
art.push(
  '<g transform="translate(' +
    pos(x, z) +
    ") rotate(" +
    round((180 * yaw) / Math.PI) +
    ')"><path d="M0 0L32 -11L32 11Z" fill="' +
    green +
    '" opacity=".31"/><circle r="7.5" fill="' +
    green +
    '" stroke="white" stroke-width="2"/><path d="M11 0H34M25 -6L34 0L25 6" stroke="' +
    green +
    '" stroke-width="2.7" fill="none"/></g>',
);
const number = (n, u, v) =>
  '<circle cx="' +
  u +
  '" cy="' +
  v +
  '" r="14.5" stroke="#faf9f4" stroke-width="2" fill="' +
  umber +
  '"/>' +
  txt(u, v + 5.1, n + 1, "number", "middle");
labels.forEach(([x, z], i) => art.push(number(i, X(x), Z(z))));
const notes = room.notes
  .map(([name, ...body], i) => {
    const y = 225 + i * 134;
    return (
      number(i, 899, y - 6) +
      txt(926, y, name, "label") +
      body.map((s, j) => txt(926, y + 30 + 25 * j, s)).join("\n")
    );
  })
  .join("\n");
const source = room.sources
  .map(([label, url], i) => '<a href="' + url + '">' + txt(201 + i * 285, 1000, label, "link") + "</a>")
  .join("\n");
console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080" role="img" aria-labelledby="title desc">
<title id="title">${id} · ${room.name} · ${room.room}</title>
<desc id="desc">${room.desc} Drawn to the scale of the model.</desc>
<defs>
 <style>
 text{font-family:"Helvetica Neue",Arial,sans-serif;fill:${ink}}
 .title{font-family:Georgia,"Times New Roman",serif;font-size:49px}
 .kicker{fill:${green};font-size:15px;font-weight:bold;letter-spacing:2px}
 .cap{fill:${green};font-size:12px;font-weight:bold;letter-spacing:1.4px}
 .label{font-size:22px;font-weight:600}
 .note{font-size:19px;fill:#40585c}
 .small{font-size:16px;fill:#455e62}
 .number{font-size:15px;fill:white;font-weight:bold}
 .link{font-size:16px;fill:${green};text-decoration:underline}
 </style>
 <pattern id="stone" width="24" height="12" patternUnits="userSpaceOnUse">
  <rect width="24" height="12" fill="${sand}"/>
  <path d="M0 12V0H24" stroke="#e8ddc6" stroke-width=".72" fill="none"/>
 </pattern>
 <pattern id="water" width="22" height="16" patternUnits="userSpaceOnUse">
  <rect width="22" height="16" fill="#bfe1df"/>
  <path d="M0 5h7m5 7h6" stroke="#82bcbe" stroke-width=".94"/>
 </pattern>
</defs>
<rect width="1440" height="1080" fill="#fbfaf5"/>
${txt(55, 49, "OPEN CAMBRIDGE   /   MIT INTERIORS   /   " + id, "kicker")}
${txt(54, 108, room.name, "title")}
${txt(1385, 49, room.floor + "   /   ARCHITECTURAL STUDY", "kicker", "end")}
${txt(1385, 103, room.author, "note", "end")}
<path d="M55 130H1385M55 958H1385M858 171V914" stroke="#8ca29d" fill="none"/>
${txt(885, 174, room.room.toUpperCase(), "kicker")}
${art.join("\n")}
${notes}
<path d="M72 916v-8h${5 * k}v8z" stroke="${ink}" fill="${ink}"/>
<path d="M${72 + 5 * k} 916v-8h${5 * k}v8z" stroke="${ink}" fill="none"/>
${txt(72, 936, 0, "small")}${txt(72 + 5 * k, 936, 5, "small", "middle")}${txt(72 + 10 * k, 936, "10 m", "small", "middle")}
${txt(827, 922, room.measure, "small", "end")}
<circle cx="896" cy="906" r="7" fill="${green}"/>
<path d="M909 906h21m-7 -5l7 5l-7 5" stroke="${green}" stroke-width="2" fill="none"/>
${txt(945, 912, "Start and initial view", "small")}
${txt(56, 1000, "SOURCES", "kicker")}${source}
${txt(1385, 1000, "MODEL SCALE", "kicker", "end")}
${txt(56, 1043, room.limits, "small")}
</svg>`);
