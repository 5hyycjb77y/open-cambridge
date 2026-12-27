// Rebuild the standalone W15 drawing from the walk's floor geometry.
// Run from this folder with node chapel-plan.mjs > ../../../campus/W15.svg.
import { chapelPlan } from "./chapel.mjs";
const p = chapelPlan(),
  cx = 454,
  cy = 548,
  scale = 39.5;
const X = (x) => +(cx + x * scale).toFixed(2),
  Y = (y) => +(cy + y * scale).toFixed(2);
const xy = (x, y) => X(x) + "," + Y(y);
const path = (points) => points.map(([x, y]) => xy(x, y)).join(" ");

const ink = "#152f35",
  green = "#116e6a",
  umber = "#8f4d37";
const open = (k) => Array.from({ length: k }, (_, i) => i);
const rect = (x, y, w, h, fill, stroke = "none", sw = 1) =>
  '<rect x="' +
  X(x) +
  '" y="' +
  Y(y) +
  '" width="' +
  (w * scale).toFixed(2) +
  '" height="' +
  (h * scale).toFixed(2) +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  sw +
  '"/>';

const circle = (x, y, r, style) =>
  '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="' + (r * scale).toFixed(2) + '" ' + style + "/>";
const chairs = p.seats
  .map(
    ([x, z, a]) =>
      '<use href="#chair" transform="translate(' +
      xy(x, z) +
      ") rotate(" +
      ((a * 180) / Math.PI).toFixed(1) +
      ')"/>',
  )
  .join("\n");
const output = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080" role="img" aria-labelledby="title desc">
<title id="title">MIT Chapel, W15 — Ground floor study</title>
<desc id="desc">The narrow stained-glass entry opens into a round sanctuary. Two banks of curved seating face three circular steps and the altar. The pipe organ hangs over the entry. Drawn to the scale of the virtual walk using estimated dimensions.</desc>
<defs>
 <style>
  text{font-family:"Helvetica Neue",Arial,sans-serif;fill:${ink}}
  .serif{font-family:Georgia,"Times New Roman",serif}
  .kicker{font-size:15px;font-weight:700;letter-spacing:2.4px;fill:${green}}
  .small{font-size:16px;fill:#466066}
  .note{font-size:18px;fill:#364f54}
  .label{font-size:20px;font-weight:600}
  .leader{stroke:#406363;stroke-width:1.5;fill:none;stroke-linejoin:round}
  .small-caps{font-size:13px;font-weight:700;letter-spacing:1.4px;fill:${green}}
 </style>
 <pattern id="tile" width="29" height="29" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="29" height="29" fill="#fff9ea"/>
  <path d="M0 29V0H29" stroke="#e9dfc9" stroke-width="1" fill="none"/>
 </pattern>
 <pattern id="water" width="13" height="11" patternUnits="userSpaceOnUse">
  <rect width="13" height="11" fill="#c7e1da"/>
  <path d="M1 5h5m3 4h3" stroke="#84b6ac" opacity=".68" fill="none"/>
 </pattern>
 <pattern id="brick" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
  <rect width="7" height="7" fill="#b86f50"/>
  <path d="M0 0h7" stroke="#754333" stroke-width="1.8"/>
 </pattern>
 <g id="chair">
   <rect x="-8.5" y="-8.1" width="16.5" height="16.2" rx="2.6" fill="#edc586" stroke="#865b36" stroke-width="1.1"/>
   <path d="M6.1 -8.8Q10 0 6.1 8.8" stroke="#643d20" stroke-width="2.7" fill="none"/>
 </g>
</defs>
<rect width="1440" height="1080" fill="#fbfaf5"/>
<text x="56" y="49" class="kicker">OPEN CAMBRIDGE   /   MIT INTERIORS</text>
<text x="54" y="111" font-size="55" class="serif">MIT Chapel</text>
<text x="395" y="109" font-size="30" class="serif" fill="${green}">W15</text>
<text x="1378" y="55" text-anchor="end" class="kicker">GROUND FLOOR   /   ARCHITECTURAL STUDY</text>
<text x="1378" y="103" text-anchor="end" font-size="22">Eero Saarinen  ·  1955</text>
<path d="M55 125H1385" stroke="#829a96"/>
${circle(0, 0, 10.22, 'fill="url(#water)" stroke="#689f94" stroke-width="1.2"')}
${circle(0, 0, 8.26, 'fill="url(#brick)" stroke="#7e4531" stroke-width="2.1"')}
<polygon points="${path(p.outline)}" fill="url(#tile)" stroke="#542f26" stroke-width="2.8"/>
${rect(p.entry, -p.halfWidth, p.glassEnd - p.entry, p.halfWidth * 2, "url(#tile)")}
${[-1, 1]
  .map((sign) => {
    const z = sign * p.halfWidth;
    return (
      `<path d="M${xy(p.entry, z)}H${X(p.glassEnd)}" stroke="#3a7476" stroke-width="6"/>` +
      open(28)
        .map((i) => rect(p.entry + ((p.glassEnd - p.entry) * i) / 27 - 0.035, z - 0.13, 0.07, 0.26, ink))
        .join("")
    );
  })
  .join("")}
<path d="M${xy(p.glassEnd, -p.halfWidth)}V${Y(p.halfWidth)}" stroke="${ink}" stroke-width="4"/>
<path d="M${xy(p.glassEnd, -0.75)}a30 30 0 0 0-30 30h30M${xy(p.glassEnd, 0.75)}a30 30 0 0 1-30-30h30" stroke="#4a7072" fill="none"/>
${open(3)
  .map((i) =>
    circle(p.altar, 0, p.platform - i * 0.267, 'fill="#f6ede0" stroke="#887663" stroke-width="1.4"'),
  )
  .join("")}
${circle(p.altar - 0.37, 0, 1.53, 'fill="#ecce7e" fill-opacity=".49" stroke="#ae7b19" stroke-dasharray="5 5" stroke-width="2"')}
${rect(p.altar - 0.335, -0.685, 0.67, 1.37, "#fff", "#8a673b", 1.9)}
${p.lecterns.map(([x, z]) => rect(x - 0.28, z - 0.37, 0.56, 0.74, "#ae633f", "#80452d")).join("")}
${open(17)
  .map((i) =>
    circle(p.altar - 0.79 - 0.18 * Math.cos((i - 8) * 0.34), (i - 8) * 0.148, 0.034, 'fill="#8b5a16"'),
  )
  .join("")}
${chairs}
<path d="M${xy(5.37, -2.74)}H${X(7.09)}V${Y(2.74)}H${X(5.37)}Z" stroke="#8d593b" fill="#ecb981" fill-opacity=".14" stroke-dasharray="7 5" stroke-width="1.8"/>
<g fill="${green}">
 <path d="M${xy(20.1, 0)}H${X(-1.62)}" stroke="${green}" stroke-width="2.1" stroke-dasharray="10 6"/>
 <path d="M${xy(-1.93, 0)}l16 -7v14Z"/>
 ${circle(4.52, 0, 0.138, 'stroke="#fff9ea" stroke-width="2"')}
</g>
<text x="890" y="538" class="small-caps">NARTHEX</text>
<text x="891" y="578" class="small">Glazed entry passage</text>
<text x="1321" y="556" font-size="17">Entry</text>
<g class="leader">
 <path d="M${xy(-4.4, 0)}H99L58 507V394"/>
 <path d="M${xy(-4.79, -1.53)}L126 305H57"/>
 <path d="M${xy(2, -7.02)}L732 267H863"/>
 <path d="M${xy(5.5, -2.74)}L782 385H863"/>
 <path d="M${xy(-6.54, 6.68)}L118 884H57"/>
 <path d="M${xy(2.55, 3.36)}L722 717H863"/>
</g>
<g fill="#406363">${[
  [-4.4, 0],
  [-4.79, -1.53],
  [2, -7.02],
  [5.5, -2.74],
  [-6.54, 6.68],
  [2.55, 3.36],
]
  .map(([x, y]) => circle(x, y, 0.071, ""))
  .join("")}</g>
<text x="57" y="296" class="label">Skylight</text>
<text x="57" y="387" class="label">Altar</text>
<text x="57" y="911" class="label">Moat</text>
<text x="881" y="253" class="label">Undulating brick wall</text>
<text x="881" y="281" class="note">Light from the water reaches the wall from below.</text>
<text x="881" y="371" class="label">Organ loft above the entrance</text>
<text x="881" y="399" class="note">Dashed lines show details overhead.</text>
<text x="881" y="703" class="label">Curved rows of movable chairs</text>
<text x="881" y="731" class="note">The central aisle leads to three circular steps.</text>
<g transform="translate(885 825)">
 <text x="0" y="-21" class="small-caps">MODEL SCALE</text>
 <rect width="197.5" height="10" fill="none" stroke="${ink}"/>
 <path d="M0 5h39.5m39.5 0h39.5m39.5 0h39.5" stroke="${ink}" stroke-width="10"/>
 <text x="0" y="33" class="small">0</text>
 <text x="39.5" y="33" class="small" text-anchor="middle">1</text>
 <text x="197.5" y="33" class="small" text-anchor="middle">5 m</text>
</g>
<g transform="translate(1167 827)">
 <path d="M0 3H64" stroke="${green}" stroke-width="2.1" stroke-dasharray="10 6"/>
 <text x="80" y="9" class="small">Walkable aisle</text>
</g>
<path d="M55 967H1385" stroke="#829a96"/>
<text x="55" y="996" font-size="19" font-weight="600">Illustrative reconstruction</text>
<text x="307" y="996" class="note">The city outline sets the scale. Interior dimensions and chair positions are estimated.</text>
<text x="55" y="1034" class="small">References</text>
<a href="https://www.knoll.com/knollnewsdetail/wire-and-curve"><text x="152" y="1034" class="small" text-decoration="underline">MIT Libraries plan via Knoll</text></a>
<a href="https://listart.mit.edu/art-artists/mit-chapel-1954"><text x="393" y="1034" class="small" text-decoration="underline">MIT List Visual Arts Center</text></a>
<text x="635" y="1034" class="small">Cambridge footprint 3798 · 708-12</text>
<text x="1382" y="1034" class="small" text-anchor="end">Entry at right  ·  Page rotated to aisle</text>
</svg>`;
console.log(output);
