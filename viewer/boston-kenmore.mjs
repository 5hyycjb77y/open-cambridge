// Kenmore Square, in Walk feet. Boston's 3D models supply the roof sections.
// Finishes, the signs' lettering, and the framing members are illustrative.
import { front } from "./boston-fronts.mjs";
import { site } from "./boston-site.mjs";

const slate = 0x414954, steel = 0x6d7781, silver = 0xb3babc, stone = 0xd8c9ae;
const plain = { windows:false, roof:0x87888a };
const glass = { style:front.blue, glass:true, bay:5, floor:14 };

// The sign's three facets have different directions of LED strips. Paint
// the tubing once into the shared texture so it filters down with distance.
function citgo(c) {
  const tubes = (base, highlight, spacing, angle, width) => {
    c.save();
    c.fillStyle = base;
    c.fill("evenodd");
    c.clip("evenodd");
    c.translate(30,30);
    c.rotate(angle);
    c.fillStyle = highlight;
    for (let y=-42; y<42; y+=spacing) c.fillRect(-44,y,88,width);
    c.restore();
  };
  c.beginPath();
  c.roundRect(0,0,60,60,5.5);
  c.fillStyle = "#282e39";
  c.fill();
  c.beginPath();
  c.roundRect(.58,.58,58.84,58.84,5);
  tubes("#fbfdff","#bdc7dc",1.5,0,.17);
  const triangle = (x,y,u,v,paint,light,angle) => {
    c.beginPath();
    c.moveTo(30,29);
    c.lineTo(x,y);
    c.lineTo(u,v);
    c.closePath();
    tubes(paint,light,.68,angle,.29);
    c.strokeStyle = "#ce2120";
    c.lineWidth = .28;
    c.stroke();
  };
  triangle(6.4,43.3,30,1.9,"#e24817","#ff9763",-Math.PI/3);
  triangle(30,1.9,53.6,43.3,"#d71020","#fc4551",Math.PI/3);
  triangle(53.6,43.3,6.4,43.3,"#ae1724","#ff7760",0);

  // Broad, squared letters with rounded bowls and narrow blue tubes.
  c.beginPath();
  for (const x of [7,30.5]) {
    c.moveTo(x+9,45.9);
    c.bezierCurveTo(x+4,44.3,x,46.2,x,51.1);
    c.bezierCurveTo(x,56,x+4,57.9,x+9,56.3);
    c.lineTo(x+9,53.8);
    c.bezierCurveTo(x+4.7,55.4,x+2.8,54.1,x+2.8,51.1);
    c.bezierCurveTo(x+2.8,48.1,x+4.7,46.8,x+9,48.4);
    c.closePath();
  }
  c.rect(17.4,45.7,2.8,10.9);
  c.moveTo(39.5,56.3);
  c.quadraticCurveTo(41.6,55,41.3,50.5);
  c.lineTo(36,50.5);
  c.lineTo(36,52.6);
  c.lineTo(38.6,52.6);
  c.quadraticCurveTo(38.4,53.6,37.3,54.2);
  c.lineTo(39.5,53.8);
  c.closePath();
  c.roundRect(42.1,45.5,10.9,11.3,5);
  c.roundRect(44.8,48,5.5,6.3,2.5);
  tubes("#09477c","#359fe0",.51,Math.PI/2,.22);
  c.beginPath();
  c.rect(21.4,45.7,8,2.5);
  c.rect(24,48.2,2.8,8.4);
  tubes("#09477c","#359fe0",.51,0,.22);
}

// The 2011 model (28475) places the top of the old 60-foot square sign at
// (4283.45,-10448.95,186.58). Estimate the 2026 move along Beacon Street,
// 120 feet east and 30 feet up. Retain the measured orientation and depth.
function beaconSign(context) {
  const { k, tops, group, sign, hang } = context;
  const angle = .349, nx = Math.cos(angle), ny = Math.sin(angle);
  const h = site(context,4283.45+120*nx,-10448.95+120*ny,angle);
  const mid = 186.6, depth = 5.55;
  const board = sign("Citgo sign",60,60,citgo,{ ppf:12 });
  for (const side of [-1,1]) {
    hang(group,side===1 ? board : board.clone(),...h.xy(side*depth,0),mid,side*nx,side*ny);
  }
  // The post-relocation photographs show this plate below the east face.
  const plate = sign("Kenmore Square",21,3.4,c => {
    c.fillStyle = "#e6e4df";
    c.fillRect(0,0,21,3.4);
    c.fillStyle = "#333b47";
    c.font = "bold 2.25px Arial, Helvetica, sans-serif";
    c.textAlign = "center";
    c.fillText("Kenmore Square",10.5,2.48,19.8);
  },{ ppf:16, glow:.64 });
  hang(group,plate,...h.xy(5,-9),152.6,nx,ny);
  // A narrow lighting rail stands just above each face.
  tops.push([h.rect(0,0,depth*2,60),218.6]);

  // Wrap the paired faces with a rounded metal edge. Four short chords
  // per bend follow the corner radius painted into the two boards.
  const rim = [];
  for (const i of [0,1,2,3]) {
    const u = i===0 || i===3 ? 24.5 : -24.5, v = i<2 ? 24.5 : -24.5;
    for (let j=0; j<=4; j++) {
      const a = (4*i+j)*Math.PI/8;
      rim.push([u+5.5*Math.cos(a),mid+v+5.5*Math.sin(a)]);
    }
  }
  for (let i=0; i<rim.length; i++) {
    const p = rim[i], q = rim[(i+1)%rim.length];
    h.surface([[-depth,...p],[-depth,...q],[depth,...q],[depth,...p]],slate);
  }

  // Two planes of open steel on a level transfer frame. The feet span
  // the change in height between the upper floor and its roof equipment.
  const bar = (a,b,w,color=slate) => k.bar(h.at(...a),h.at(...b),w,color);
  for (const x of [-5,5]) {
    bar([x,-29,218.4],[x,29,218.4],.4,silver);
    for (let y=-24; y<=24; y+=12) bar([x,y,216.4],[x,y,218.4],.37,steel);
  }
  // The web between the two frames is visible edge-on from the Charles.
  for (const y of [-30,30]) {
    for (const x of [-5.2,5.2]) bar([x,y,162],[x,y,211],.5,steel);
    for (let i=0; i<12; i++) {
      const x=i%2 ? -5.2 : 5.2, z=162.6+i*4;
      bar([x,y,z],[-x,y,z+4],.34,steel);
    }
  }
  for (const x of [-4.2,4.2]) {
    for (const y of [-24,-12,0,12,24])
      bar([x,y,y<0 ? 108.5 : 122.5],[x,y,156.6],.89);
    for (const z of [123,139.5,155.8])
      bar([x,-26,z],[x,26,z],1,steel);
    for (const z of [123,139.5]) for (let y=-24; y<24; y+=12) {
      bar([x,y,z],[x,y+12,z+16.5],.39,steel);
      bar([x,y+12,z],[x,y,z+16.5],.39,steel);
    }
  }
  for (const y of [-24,24]) {
    for (const z of [123,139.5,155.8]) bar([-4.2,y,z],[4.2,y,z],1);
    for (const z of [123,139.5]) bar([-4.2,y,z],[4.2,y,z+16.5],.83,steel);
  }
  // The open maintenance deck and handrails run beneath the panels.
  h.trim(0,0,13,55,133.5,134.6,steel);
  for (const x of [-6,6]) {
    bar([x,-27,137.6],[x,27,137.6],.48,silver);
    for (let y=-27; y<=27; y+=9) bar([x,y,134.6],[x,y,137.6],.42,silver);
  }
}

// A strip on the outside of a counterclockwise edge, in local feet.
function frontage(h,[x,y],[u,v]) {
  const span = Math.hypot(u-x,v-y), c = (u-x)/span, s = (v-y)/span;
  const point = (a,d) => [x+c*a+s*d,y+s*a-c*d];
  const strip = (a,b,lo,hi,paint,d=.35) => h.strip(point(a,d),point(b,d),lo,hi,paint);
  return { span, point, strip };
}

// One open wordmark over the rounded corner. Width and height are inferred
// from the two upper stories in Related Beal's photographs.
function whoop(c) {
  c.beginPath();
  const line = (x,y,a,b) => { c.moveTo(x,y); c.lineTo(a,b); };
  line(1.1,1,4.1,10);
  line(4.1,13,8.8,1);
  line(8.8,6.4,10.4,10.3);
  line(11.2,13,15.6,1);
  line(18.1,1,18.1,13);
  line(20,7,25.1,7);
  line(27,1,27,13);
  for (const x of [35.6,49.3]) {
    c.moveTo(x+5.6,7);
    c.ellipse(x,7,5.6,5.72,0,0,Math.PI*2);
  }
  line(58,1,58,13);
  c.moveTo(59.8,1.8);
  c.lineTo(63,1.8);
  c.bezierCurveTo(68,1.8,68,8.5,63,8.5);
  c.lineTo(59.8,8.5);
  c.lineWidth = 2.18;
  c.strokeStyle = "#263241";
  c.stroke();
  c.lineWidth = 1.72;
  c.strokeStyle = "#ffffff";
  c.stroke();
}

function cornerSign({ group, sign }, h) {
  // The end letters lie on the tangents either side of the arc.
  const mesh = sign("WHOOP",68,14,whoop,{ ppf:14, segments:32 });
  const pos = mesh.geometry.attributes.position;
  const corner = d => {
    const u = Math.max(-21,Math.min(21,d)), a = -2.2+u/32;
    return [-27+32*Math.cos(a)-(d-u)*Math.sin(a),
      -25+32*Math.sin(a)+(d-u)*Math.cos(a)];
  };
  for (let i=0; i<pos.count; i++) {
    const [x,y] = corner(pos.getX(i));
    pos.setXYZ(i,x,pos.getY(i),-y);
  }
  mesh.geometry.computeVertexNormals();
  mesh.position.set(...h.at(0,0,115.6));
  group.add(mesh);
  for (let d=-34; d<34; d+=4) {
    const a=corner(d);
    h.k.bar(h.at(...a,108.7),h.at(...corner(d+4),108.7),.62,silver);
    if ((d+34)%12===0 || d===30)
      h.k.bar(h.at(...a,108.7),h.at(.77*a[0],.77*a[1],108.3),.6,steel);
  }
}

// IC7VE. Five floors of broad windows in red tile over the glazed ground
// floor. Three pairs of bays step out toward Commonwealth Avenue.
function commonwealth(context) {
  const h = site(context,4150,-10440);
  const clay = 0xb86b55, red = 0x9f5949;
  const base = [[-81.6,22.3],[-62.7,-40.8],[-57.4,-49.7],[-49.1,-58.3],
    [-40.6,-62.1],[-27.8,-65.7],[-26.2,-60.2],[16.8,-67.2],[18.2,-60.2],
    [61.4,-64.5],[62.1,-57.6],[107.5,-59.4],[65.3,60.1],[-74.2,26.6],
    [-73.6,24.5]];
  const terrace = [[-74.2,26.6],[-57.7,-32.6],[-53.3,-42.6],[-40,-53.1],
    [-27,-58.4],[-24.8,-50.7],[16.5,-58],[18.1,-50],[60.6,-54.5],[61,-49.1],
    [104.6,-50.9],[65.3,60.1]];
  const eighth = [[-70.5,27.5],[-54.6,-23.5],[-49.7,-32.9],[-41.5,-41.4],
    [-32.9,-46.2],[-26,-46.3],[-3.4,-45.6],[12.8,-41.9],[28.8,-36.8],
    [43.8,-29.7],[56.8,-23],[67.9,-15.4],[86,1.7],[65.3,60.1]];
  const volume = (ring,lo,hi,tint,options) => context.block(h.ring(ring),lo,hi,tint,options);
  volume(base,4,25.5,0x4d6172,{ ...glass, bay:6, floor:22 });
  volume(base,25.5,96.3,0x57758e,{ ...glass, bay:4.5 });
  volume(terrace,96.3,108.6,0x496b80,glass);
  volume(eighth,108.6,123.4,0x47677a,glass);
  volume([[-25,-22.5],[-5,-17.5],[-16,11.6],[-36,7.3]],123.4,133.7,0x86837d,plain);
  volume([[-5,-17.5],[5,-14.9],[-6,13.7],[-16,11.6]],123.4,130.8,silver,plain);

  for (let i=0; i<base.length; i++) {
    const { span, strip } = frontage(h,base[i],base[(i+1)%base.length]);
    const count = Math.max(1,Math.round(span/21.5));
    const tone = i<5 ? clay : red;
    strip(0,span,24,25.5,slate);
    strip(0,span,21.2,21.7,steel);
    strip(0,span,11.5,12.3,slate);
    // The short returns of the sawtooth read as solid red fins.
    if (span<9) {
      strip(0,span,25.5,96.3,red);
      continue;
    }
    for (let j=0; j<=5; j++) {
      const z=25.5+j*14.16;
      strip(0,span,Math.max(25.5,z-1.94),Math.min(96.3,z+1.94),tone);
    }
    // Carry the curved windows past the intermediate facets of the bend.
    for (let j=0; j<=count; j++) {
      if ((!j && (i===2 || i===4)) || (j===count && (i===1 || i===3))) continue;
      const x=span*j/count;
      strip(Math.max(0,x-2.48),Math.min(span,x+2.48),25.5,96.3,tone);
      strip(Math.max(0,x-.65),Math.min(span,x+.65),8,24,slate);
    }
    // Set the narrow metal mullions between the glass and the tile.
    const panes=Math.max(2,Math.round(span/4.5));
    for (let j=1; j<panes; j++) {
      const x=j*span/panes;
      strip(x-.13,x+.13,25.5,96,0x73818a,.19);
      strip(x-.15,x+.15,8,24,0x64727b,.22);
    }
    strip(0,span,96,96.4,silver,.44);
    // The terrace railing follows the projecting corners below.
    if (i<12) {
      strip(0,span,99.35,99.75,silver);
      for (let j=0; j<count*2; j++) {
        const x = j*span/(count*2);
        strip(x,x+.34,96.3,99.4,steel);
      }
    }
  }
  for (const [outline,z] of [[terrace,108.6],[eighth,123.4]]) {
    for (let i=0; i<outline.length; i++) {
      const { span, strip } = frontage(h,outline[i],outline[(i+1)%outline.length]);
      strip(0,span,z-1,z,steel);
      strip(0,span,z-3.7,z-3.4,slate);
    }
  }
  cornerSign(context,h);
}

// Three wide, shallow arches and a stone cornice on the retained portion
// of 660 Beacon (J3ZCV). The old sign stood above the red side elevation.
function historicBeacon(context,h) {
  const footprint = [[-127,-51],[-123,-51],[-123,-53],[-37,-57],[-35,56],
    [-124,65.6],[-123,-29],[-127,-29]];
  const bronze = 0x514b43, brick = 0x995847;
  context.block(h.ring(footprint),4,36,bronze,{ ...glass, floor:16, style:front.dalton });
  context.block(h.ring(footprint),36,93.7,brick,{ style:front.brick, bay:9.4, floor:14,
    sides:[0,0,front.dalton,0,0,0,0,0], roof:0x827b75 });
  const { span, point, strip } = frontage(h,footprint[2],footprint[3]);
  // Set continuous windows behind the stone arches in both modes.
  const glazing = [point(0,.18),point(span,.18),point(span,0),point(0,0)];
  h.k.prism(h.ring(glazing),36,93,0x637d86,{ ...glass, bay:9.45, floor:14.25 });
  for (const z of [36,49,62,75]) strip(0,span,z-1.6,z+1.6,bronze);
  strip(0,span,21.8,24,bronze,.92);
  strip(0,span,22.2,22.6,steel,.98);
  strip(0,span,35,38.5,stone,.7);
  strip(0,span,87.4,93.7,stone);
  strip(0,span,91.8,92.7,0x9a8a75,.65);
  strip(0,span,92.8,93.7,0xe3d9c7,.9);
  for (let i=0; i<3; i++) {
    const mid = (i+.5)*span/3;
    for (const s of [-1,1]) {
      const edge=mid+s*(span/6-1.6);
      strip(edge-1.6,edge+1.6,6,24,bronze,.66);
      strip(edge-1.6,edge+1.6,24,90,stone,.66);
      strip(edge-.65,edge+.65,38,89,0xc9b192,.8);
      strip(edge-1.65,edge+1.65,86.7,88.6,stone,1);
      const post=mid+s*3.6;
      strip(post-.34,post+.34,37,87,bronze,.55);
    }
    // Segmental lintel over the uppermost row of metal sashes.
    const arch = t => [...point(mid+t*(span/6-3.2),.48),87.5-1.8*t*t];
    const cap = ([x,y]) => [x,y,88.5];
    for (let j=-2; j<2; j++) {
      const a=arch(j/2), b=arch((j+1)/2);
      h.surface([a,b,cap(b),cap(a)],stone);
    }
  }
  for (let j=0; j<30; j++) {
    const x = (j+.5)*span/30;
    strip(x-.6,x+.6,90.1,91.4,0xb7a48a,.78);
  }
  for (const i of [0,4,5,6,7]) {
    const wall=frontage(h,footprint[i],footprint[(i+1)%footprint.length]);
    wall.strip(0,wall.span,91.8,93.7,stone);
    wall.strip(0,wall.span,34,36,stone);
    if (i===7) {
      wall.strip(0,wall.span,36,92,stone);
      wall.strip(4,wall.span-4,38,87,bronze,.6);
      for (const z of [49,62,75]) wall.strip(4,wall.span-4,z-1,z+1,0x73695a,.72);
    }
  }
}

// HNZB1. The new portion has a white frame of single and paired panes,
// a glazed setback facing Beacon Street and a screened plant enclosure.
function beacon(context) {
  const h = site(context,4390,-10402,.3655);
  historicBeacon(context,h);
  const outline=[[-37,-57],[-34,-56],[65,-56],[65,56.5],[-35,56]];
  const chalk=0xebe8df, charcoal=0x393b3c;
  context.block(h.ring(outline),4,37.5,charcoal,{ ...glass, floor:16, style:front.dalton });
  context.block(h.ring(outline),37.5,94.5,0x698092,
    { ...glass, bay:7.7, floor:14.25 });
  const upper = [[-34.3,-40.1],[65.5,-42.2],[65.4,56.6],[-32.9,56.7]];
  context.block(h.ring(upper),94.5,108.5,0x3d5260,glass);
  h.slab(15.5,17.5,80,57,108.5,122.5,0x92989b,plain);
  h.trim(16,-42,92,6,106.5,107.5,slate,steel);
  h.trim(15.5,17.5,80.4,57.4,121.4,122.5,silver,0x787e80);
  for (const i of [1,2,3]) {
    const { span, strip } = frontage(h,outline[i],outline[i+1]);
    strip(0,span,21,24.5,charcoal);
    strip(0,span,34,37.6,charcoal);
    for (let j=1; j<12; j++) {
      const x = j*span/12;
      strip(x-.23,x+.23,7,93,0x465461,.2);
    }
    for (let j=0; j<=4; j++) {
      const z=37.5+j*14.25;
      strip(0,span,Math.max(37.5,z-1.34),Math.min(94.5,z+1.34),chalk);
    }
    strip(0,span,92,94.5,chalk);
    for (let j=0; j<3; j++) {
      const u=j*span/3;
      for (const portion of [0,.25,.75]) {
        const x=u+portion*span/3;
        strip(Math.max(0,x-1.26),x+1.26,37.5,94.5,chalk);
      }
      strip(u,u+2.1,10,37.5,charcoal);
    }
    strip(span-1.5,span,37.5,94.5,chalk);
    strip(span-1.5,span,10,37.5,charcoal);
  }
  for (let i=0; i<13; i++) {
    const x=-23+i*6.4;
    h.strip([x,-11.4],[x+.6,-11.4],109,121.4,steel);
    h.strip([x+.6,46.4],[x,46.4],109,121.4,steel);
  }
}

export function kenmore(context) {
  commonwealth(context);
  beacon(context);
  beaconSign(context);
}
