// Run node viewer/bake-crowns.mjs from a checkout to rebuild the optional
// Walk crown atlas. Uses only the project's existing branching rules and
// Node 24. Generated silhouettes are illustrations, never a survey update.
import { writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
import { growTree, random } from "./tree-growth.mjs";

// Azimuth advances across a row. Within each species the four rows are
// 0, 30, 60 and 90 degrees above the horizon, from the SAME branch model.
const forms = ["Acer", "Ulmus", "Quercus", "Conifer", "Gleditsia", "Prunus"];
const cell = 80, scale = 2, side = cell * scale;
const width = 8 * cell, height = 4 * forms.length * cell;
const sheet = Buffer.alloc((width + 1) * height);
const tau = 2 * Math.PI;

// A crown spans two local units. The renderer restores its inventory
// height, constrained sector reach, individual tint and compass heading.
function tree(habit, seed) {
  const randomValue = random(seed);
  const size = { height:44, base:12, spread:Array.from({length:8},()=>14+3*randomValue()),
    dbh:18, profile:null, rough:seed };
  const {x,y,z,parent,r,tips,shoots} = growTree(size,habit,seed);
  const points = [];
  for (let i=1; i<x.length; i++) {
    const p = parent[i];
    if (y[i]<11 || r[i]<.047) continue;
    const n = Math.ceil(Math.hypot(x[i]-x[p],y[i]-y[p],z[i]-z[p])/.18);
    for (let k=0; k<n; k++) {
      const f = k/n;
      const h = y[p]+(y[i]-y[p])*f;
      if (h<11) continue;
      points.push([x[p]+(x[i]-x[p])*f,h-28,z[p]+(z[i]-z[p])*f,Math.max(.13,r[i]),.25]);
    }
  }
  // Correlated shoots rather than independent screen-space noise. Small
  // voids between twigs let the sky through even near the horizon.
  for (const i of [...tips,...shoots]) {
    const p = parent[i];
    const shade = .36+.43*randomValue()+.23*(y[i]-12)/32;
    const spread = habit==="Conifer" ? 1.48 : 2.15;
    const count = habit==="Gleditsia" ? 9 : 20;
    for (let k=0; k<count; k++) {
      const along = randomValue()*.64;
      const a = randomValue()*tau, b = randomValue()*2-1;
      const d = spread*Math.pow(randomValue(),.59);
      const off = d*Math.sqrt(1-b*b);
      const h = y[i]+(y[p]-y[i])*along+b*d*.75;
      if (h<10.5) continue;
      points.push([x[i]+(x[p]-x[i])*along+off*Math.cos(a),h-28,
        z[i]+(z[p]-z[i])*along+off*Math.sin(a),.19+.4*randomValue(),
        shade*(.72+.52*randomValue())+.1*b]);
    }
  }
  return points;
}

function project(points, angle, elevation, col, row) {
  const s = Math.sin(angle), c = Math.cos(angle);
  const h = Math.sin(elevation), v = Math.cos(elevation);
  const k = side/(2*16*1.29), half = side/2;
  const depth = new Float32Array(side*side).fill(-Infinity);
  const tone = new Float32Array(side*side);
  for (const [x,y,z,r,light] of points) {
    const f = x*s+z*c;
    const X = half+(c*x-s*z)*k, Y = half-(v*y-h*f)*k;
    const D = h*y+v*f, radius = k*r;
    for (let b=Math.max(6,Math.ceil(Y-radius)); b<=Math.min(side-7,Y+radius); b++)
      for (let a=Math.max(6,Math.ceil(X-radius)); a<=Math.min(side-7,X+radius); a++) {
        const d = radius*radius - (X-a)**2 - (Y-b)**2;
        if (d<0) continue;
        const index = b*side+a;
        const relief = Math.sqrt(d)/k;
        if (depth[index]>D+relief) continue;
        depth[index] = D+relief;
        tone[index] = light*(.81+.24*relief/r);
      }
  }
  for (let j=0; j<cell; j++) for (let i=0; i<cell; i++) {
    let coverage = 0, value = 0;
    for (let y=0; y<scale; y++) for (let x=0; x<scale; x++) {
      const id = (j*scale+y)*side+i*scale+x;
      if (!tone[id]) continue;
      coverage++;
      // Deeply recessed tufts pick up less skylight.
      let shade = 0;
      for (const off of [5,-5,side*5,-side*5]) if (depth[id+off]>depth[id]+1.4) shade++;
      value += tone[id]*(1-.085*shade);
    }
    // Quantize luminance and coverage separately. A middle tint in the
    // transparent border prevents black fringes when smaller mipmaps blur.
    const grey = coverage ? Math.min(31,Math.round(value/coverage*28)) : 15;
    sheet[(row*cell+j)*(width+1)+col*cell+i+1] = coverage*32+grey;
  }
}

for (const [kind,habit] of forms.entries()) {
  const points = tree(habit,3277+kind*873);
  for (let tilt=0; tilt<4; tilt++)
    for (let view=0; view<8; view++) project(points,view*tau/8,tilt*tau/12,view,kind*4+tilt);
}

// Palette PNG, one unfiltered row at a time. No image codecs required.
function chunk(type, bytes) {
  const data = Buffer.concat([Buffer.from(type),bytes]);
  const result = Buffer.alloc(8+data.length);
  result.writeUInt32BE(bytes.length);
  data.copy(result,4);
  result.writeUInt32BE(crc32(data),4+data.length);
  return result;
}
const header = Buffer.alloc(13);
header.writeUInt32BE(width);
header.writeUInt32BE(height,4);
header[8]=8; header[9]=3;
const palette = Buffer.alloc(480), alpha = Buffer.alloc(160);
for (let i=0; i<160; i++) {
  const t = (i%32)/31;
  palette.set([32+222*t,39+213*t,64+178*t],3*i);
  alpha[i] = Math.round(255*Math.floor(i/32)/4);
}
writeFileSync(new URL("../walk/summer-crowns.png",import.meta.url),Buffer.concat([
  Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",header),chunk("PLTE",palette),
  chunk("tRNS",alpha),chunk("IDAT",deflateSync(sheet,{level:9})),chunk("IEND",Buffer.alloc(0)),
]));
