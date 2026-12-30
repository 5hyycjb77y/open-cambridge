// Four doors in the rear court at 24–30 Prince Street. Feet along the
// entry wall, with the long upper ridge behind it toward the two decks.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { arcade } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";

const blue = 0x8199ad, trim = 0xeae8dc, white = 0xf5f3ec, sill = 0xcecdc2;
const slate = 0x555c60, brick = 0x9c6551, cedar = 0x937054;
const left = -0.75, right = 39.79, ridge = 17.715, shortRidge = 13.29;
const low = 18.86, high = 20.41;
const ridgeHeight = high + 0.618 * ridge;
const peak = low + 0.617 * shortRidge;
const rear = (t) => ridgeHeight - 0.639 * (t - ridge);
const flank = (t) => peak - 0.626 * (t - shortRidge);

export const prince = {
  4089: site("693-22", "24–30 Prince Street", "wood", blue, 3, 38.7, "residential", {
    sourceParcels: "[[5337,100]]", sourceDate: "2010-04-14", sourcePeak: 31.65, sourceHeight: 33.4,
    requiresTerrain: true, keepAutomatic: true, upper: true, section: true,
    minW: 2, minH: 5, displayShape: ridges, roof: 0x9a9d9a,
    courtView: [424, -6344, 409, -6373],
    address: "24–30 Prince Street",
    exteriorSource: {
      label: "City of Cambridge · 2023 and 2024 views",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote: "Four stair outlines face the court behind 18–22 Prince. City views show a higher middle roof, short windows beside the doors and paired decks at the back. The 2021 laser survey locates the ridges. The entrance under the tree at 24, sheltered windows, railings and garden details are estimates.",
  }),
};

// The survey extends a lower roof plane through the taller middle
// section. End each slope at its own ridge and split the two long wall
// edges there. Reuse the eight original floor corners and triangles.
function ridges(shape, { base }) {
  if (base !== 9.210282325744629 || signature(shape) !== 3778629549) return shape;
  const a = shape.vertices, x = a[0], y = a[1];
  const dx = a[18] - x, dy = a[19] - y;
  const u = dx / Math.hypot(dx, dy), v = dy / Math.hypot(dx, dy);
  const vertices = [], index = [];
  function add(s, t, h) {
    return vertices.push(x + s * u - t * v, y + s * v + t * u, base + h) / 3 - 1;
  }
  function original(i) {
    return vertices.push(...a.slice(3*i, 3*i+3)) / 3 - 1;
  }
  function above(i, fn) {
    const t = -(a[3*i]-x)*v + (a[3*i+1]-y)*u;
    return vertices.push(a[3*i], a[3*i+1], base + fn(t)) / 3 - 1;
  }
  function wing(s, end, back, lip, inset, reverse) {
    const A = original(end), B = original(back), C = original(lip), D = original(inset);
    const E = above(end, () => low), F = above(back, flank);
    const G = above(lip, flank), H = above(inset, flank);
    const extent = (a[3*end]-x)*u + (a[3*end+1]-y)*v;
    const top = add(extent, shortRidge, peak);
    const front = add(s,0,low), edge = add(s,0,high);
    const join = add(s,shortRidge,peak), highPoint = add(s,ridge,ridgeHeight);
    const line = add(s,25.64,flank(25.64)), eave = add(s,25.64,rear(25.64));
    function tri(i,j,k) { index.push(i,reverse ? k : j,reverse ? j : k); }
    // Outer gable, then the short return around the deck.
    tri(B,A,F); tri(A,E,F); tri(E,top,F);
    tri(G,B,F); tri(G,C,B); tri(H,C,G); tri(H,D,C);
    // Two faces of the lower roof. Leave the high gable exposed above it.
    tri(E,front,join); tri(E,join,top);
    tri(top,join,H); tri(join,line,H); tri(top,H,F); tri(H,G,F);
    tri(front,edge,join); tri(join,edge,highPoint);
    tri(eave,join,highPoint); tri(line,join,eave);
    return { A,B,C,D,E,H,front,edge,highPoint,line,eave };
  }
  const l = wing(left,17,29,27,25,false), r = wing(right,15,18,21,23,true);
  const quad = (a,b,c,d) => index.push(a,b,c, c,d,a);
  quad(l.edge,r.edge,r.highPoint,l.highPoint);
  quad(l.highPoint,r.highPoint,r.eave,l.eave);
  quad(l.front,r.front,r.edge,l.edge);
  quad(l.line,l.eave,r.eave,r.line);
  // Keep all four door sills in a common plane.
  quad(l.A,r.A,r.E,r.front);
  index.push(l.A,r.front,l.front, l.A,l.front,l.E);
  quad(r.D,l.D,l.H,l.line);
  index.push(r.D,l.line,r.line, r.D,r.line,r.H);
  quad(r.B,r.A,r.D,r.C);
  quad(l.D,l.A,l.B,l.C);
  quad(r.D,r.A,l.A,l.D);
  return { ...shape, vertices, index };
}

// Narrow sashes, short horizontal kitchen lights and square lights are
// distinct sizes. The short windows open side by side.
function sash(f, p, x, y, w, h, pair = false) {
  light(f,p,x,y,w,h,{
    frame: white, rows: !pair && h > 2 ? 2 : 1, cols: pair ? 2 : 1,
    bar: pair ? .116 : .101, z: .142, kind: 0,
  });
  for (const d of [-1,1]) {
    p.box(x+d*(w/2+.119),y-.105,.108,.24,h+.296,.232,trim);
  }
  p.box(x,y+h+.037,.142,w+.525,.242,.256,trim);
  p.box(x,y-.195,.146,w+.611,.151,.363,sill);
  if (f.fine) {
    p.box(x,y-.331,.064,w+.423,.145,.208,trim);
    p.box(x,y+h+.134,.138,w+.539,.079,.323,white);
  }
}

function storm(f,p,x,width,d,hinge,number) {
  const bottom = ground(f,x,d);
  const y = Math.max(1.169,bottom+.63);
  const run = .94, landing = d-run;
  const half = width/2;
  const span = 2.838;
  // A single full pane behind the storm door, with a white lower panel.
  p.glass(x,y+.946,.162,2.028,4.707,0);
  for (const side of [-1,1]) {
    p.box(x+side*1.236,y,.109,.472,6.369,.315,trim);
    if (f.fine) p.box(x+side*1.072,y+.22,.189,.147,5.798,.105,white);
  }
  p.box(x,y,.15,span,.966,.301,white);
  p.box(x,y+3.06,.206,2.277,.241,.159,white);
  p.box(x,y+5.576,.124,span,.88,.322,trim);
  p.box(x,y+6.292,.269,3.546,.237,.71,white);
  p.box(x,y+6.486,.21,3.618,.09,.797,slate);
  if (f.fine) {
    p.box(x,y+.213,.308,1.806,.485,.042,trim);
    p.box(x+hinge*.962,y+2.717,.317,.095,.373,.144,ink);
    p.box(x+hinge*1.943,y+4.216,.176,.276,.575,.345,ink);
    p.box(x+hinge*1.943,y+4.277,.352,.194,.361,.123,0xffebc4);
    p.box(x+hinge*1.943,y+2.67,.219,.816,.501,.379,slate);
  }
  letters(f,p,x,y+5.988,.318,.713,.369,number,ink);
  p.box(x,y-.477,.218,span+.27,.498,.547,sill);
  p.box(x,bottom-.53,landing/2,width,y-bottom+.53,landing,sill);
  p.box(x,bottom-.52,landing+run/2,width,.52+(y-bottom)/2,run,sill);
  for (const side of [-1,1]) {
    const edge = x+side*(half-.108);
    const top = y+2.908;
    const down = bottom+(y-bottom)/2+2.867;
    for (const [z,b,h] of [[.24,y,top],[landing-.206,y,top],[d-.172,bottom+(y-bottom)/2,down]]) {
      p.box(edge,b,z,.168,h-b+.093,.168,white);
      if (f.fine) p.box(edge,h+.079,z,.223,.082,.223,trim);
    }
    p.box(edge,top-.074,landing/2,.187,.148,landing-.164,trim);
    rail(pivot(p,edge,0,-Math.PI/2),landing-.206,top,d-.172,down,0,.158,.174,trim);
    if (f.fine) {
      p.box(edge,y+.249,landing/2,.136,.155,landing-.41,trim);
      for (let z=.61;z<landing-.34;z+=.385)
        p.box(edge,y+.335,z,.064,top-y-.394,.064,white);
    }
  }
}

function eaves(f,p,roof) {
  p.box(f.w/2,roof-.409,.19,f.w+.149,.409,.533,trim);
  p.box(f.w/2,roof-.116,.34,f.w+.189,.131,.475,slate);
  if (f.fine) p.box(f.w/2,roof-.373,.472,f.w+.127,.219,.166,sill);
}

// Two lights per pitch in the upper roof. The narrow metal curbs
// and glazing share the actual fall of the surface under each light.
function roofLights(f,p) {
  for (const [x,start,end] of [[6.04,3.971,6.985],[34.731,4.113,7.062],[14.481,20.27,22.971],[26.409,20.241,22.923]]) {
    const q = pivot(p,x,0,Math.PI/2);
    const h = start<ridge ? t=>high+.618*t : rear;
    for (const [pad,off,height,w,c] of [
      [0,.168,.235,2.481,slate],[.112,.259,.125,2.254,sill],[.221,.317,.093,2.042,0x435763],
    ]) {
      rail(q,start+pad,h(start+pad)+off,end-pad,h(end-pad)+off,0,height,w,c);
    }
  }
}

// Follow the four surveyed stair runs. The two end units step down
// at the cornice and reverse the order of the short and square lights.
function front(f,p) {
  if (f.front) {
    for (const x of [8.34,17.49,23.291,32.76]) sash(f,p,x,13.09,1.778,3.63);
    for (const x of [17.126,24.17]) sash(f,p,x,6.071,3.449,1.263,true);
    for (const x of [3.492,37.278]) sash(f,p,x,6.023,1.48,1.48);
    storm(f,p,7.914,3.632,4.213,-1,"26");
    storm(f,p,32.594,3.507,4.378,1,"28");
    eaves(f,p,high);
    roofLights(f,p);
    // The brick walk turns down the drive to the east of number 28.
    // Stop at parking area 127 and leave the trees in the narrow beds.
    p.apron([[-10.31,4.225],[30.64,4.225],[30.64,4.376],[37.06,4.376],
      [37.06,4.288],[49.56,4.288],[49.623,6.544],[31.041,6.564],
      [31.042,8.972],[-10.31,8.972]],brick,false,"brick");
    return;
  }
  const end = f.w>20;
  const x=end ? 6.74 : 11.626;
  const a=end ? 1 : -1;
  // The two years agree on the high sills at 30. Mirror the pattern
  // around the surveyed landing on the more obscured opposite end.
  sash(f,p,x+a*2.637,13.691,1.69,3.45);
  sash(f,p,x+a*9.644,13.694,1.681,3.497);
  sash(f,p,x-a*3.509,14.026,1.289,1.391);
  sash(f,p,x+a*9.05,6.548,3.429,1.159,true);
  storm(f,p,x,end ? 3.759 : 3.841,end ? 4.291 : 3.958,-a,end ? "30" : "24");
  if (!end) p.apron([[x-1.925,3.958],[x+1.896,3.958],[x+1.896,4.225],[x-1.925,4.225]],brick,false,"brick");
  eaves(f,p,low);
  const u = end ? .17 : f.w-.17;
  p.box(u,.614,.153,.197,low-.904,.209,slate);
  if (f.fine) for (let i=1.515;i<low-.6;i+=5.834)
    p.box(u,i,.168,.306,.124,.264,sill);
}

function slider(f,p,x,width,floor) {
  const h=6.183;
  light(f,p,x,floor+.157,width,h,{cols:2,frame:trim,bar:.13,z:.156,kind:0});
  p.box(x,floor,.182,width+.488,.157,.437,sill);
  p.box(x,floor+h+.157,.118,width+.599,.257,.298,white);
  for (const side of [-1,1]) {
    p.box(x+side*(width/2+.154),floor,.135,.219,h+.231,.299,white);
  }
  if (f.fine) p.box(x-.17,floor+2.779,.356,.065,.72,.175,ink);
}

// Each landing carries two sliders. The short centre screen starts
// between their frames and ends at the outside edge of the deck.
function deck(f,p,l,m,r,d,y) {
  const x=(l+r)/2;
  p.box(x,y-.414,d/2,r-l,.392,d,cedar);
  p.box(x,y-.627,d-.088,r-l,.611,.173,trim);
  p.box(m,y-.02,d/2,.164,4.97,d,cedar);
  for (const z of [.139,d-.089]) p.box(m,y,z,.261,5.102,.238,trim);
  p.box(m,y+4.946,d/2,.294,.197,d+.057,white);
  if (!f.fine) return;
  for (let i=.12;i<d-.071;i+=.451) {
    p.box(x,y-.042,i,r-l,.042,.404,0xb58964);
  }
  for (let i=.32;i<4.84;i+=.48)
    p.box(m,y+i,d/2,.211,.078,d-.162,0xaa825f);
  for (let a=l+.223;a<r-.1;a+=3.26)
    p.box(a,-1,d-.284,.286,y+.614,.284,cedar);
}

function back(f,p) {
  if (f.w>30) {
    for (const x of [3.082,37.624]) {
      sash(f,p,x,21.389,1.604,2.484);
      sash(f,p,x,12.887,1.604,2.511);
    }
    for (const x of [15.892,24.672]) {
      sash(f,p,x,21.372,3.708,2.781,true);
      sash(f,p,x,12.885,3.708,2.808,true);
      sash(f,p,x,4.513,3.708,2.686,true);
    }
    slider(f,p,6.712,5.439,1.023);
    slider(f,p,33.663,5.521,.911);
    deck(f,p,-8.766,.356,11.237,7.027,1.023);
    deck(f,p,29.245,39.895,49.707,6.608,.911);
    eaves(f,p,rear(25.64));
    return;
  }
  if (f.w<8) {
    const east = f.w>7;
    sash(f,p,east ? 5.136 : 3.058,12.9,1.619,2.43);
    slider(f,p,east ? 3.292 : 3.084,east ? 5.171 : 4.992,east ? 1.023 : .911);
    eaves(f,p,flank(25.64));
    return;
  }
  // The window under the shallow cantilever is further into the wall
  // than the one above it. Set the reveal and trim back with the glass.
  const east=f.w>13;
  const x=east ? 6.856 : 6.098;
  f.recess=arcade(f,9.178,[[-Infinity,Infinity,2.116]]);
  sash(f,p,x,12.183,4.162,3.211,true);
  sash(f,pivot(p,0,-2.116,0),x+(east ? .288 : -.28),4.25,3.978,2.793,true);
  p.box(f.w/2,9.138,-1.008,f.w+.088,.159,2.247,trim);
  p.box(f.w/2,9.117,.078,f.w+.11,.27,.182,white);
  eaves(f,p,flank(27.76));
}

function endWall(f,p,leftEnd) {
  const s=t=>leftEnd ? f.w-t : t;
  f.recess=arcade(f,9.178,leftEnd
    ? [[-Infinity,2.116,null],[2.116,Infinity,0]]
    : [[-Infinity,f.w-2.116,0],[f.w-2.116,Infinity,null]]);
  const x=s(19.17);
  for (const y of [4.091,12.535]) sash(f,p,x,y,1.972,3.556);
  rail(p,s(-.277),low-.17,s(shortRidge),peak,.123,.304,.398,trim);
  rail(p,s(shortRidge),peak,s(28.064),flank(28.064),.123,.304,.398,trim);
  p.box(s(.149),.72,.094,.296,low-.774,.216,white);
  p.box(s(f.w-.144),9.158,.091,.28,8.811,.225,white);
  if (leftEnd || !f.fine) return;
  // The upper service run steps around both windows at the free end.
  p.box(s(11.12),16.348,.14,10.532,.133,.211,trim);
  p.box(s(16.324),.331,.14,.14,16.125,.211,trim);
  p.box(s(14.836),.226,.173,.124,5.268,.182,sill);
}

export function drawPrince(f,p) {
  if (facing(f,38.68)) front(f,p);
  else if (facing(f,218.68)) back(f,p);
  else if (f.w>27) endWall(f,p,facing(f,128.68));
  else f.recess=arcade(f,9.178,[[-Infinity,Infinity,null]]);
}
