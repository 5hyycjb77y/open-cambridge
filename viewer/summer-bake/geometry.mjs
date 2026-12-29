import { districtStudy } from '../districts.mjs';
// Stream the same tiled shells used in Walk to the offline city light solver.
// Files are kept in the caller's scratch directory, never in the survey layers.
import { readFileSync, createWriteStream, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { readCity } from '../context.js';
import { ensureTiles, shellInputs, hasModel } from '../houses.js';
import { dimensions, fallback } from '../building-geometry.mjs';
import { buildingSite, createTerrain } from '../terrain.js';
import { cityFallback } from '../summer-fallback.mjs';
const dir = process.argv[2];
globalThis.fetch = async url => new Response(readFileSync(url.split('?')[0]));
const { B, water, streets } = await readCity();
const terrain = createTerrain(JSON.parse(readFileSync('data/terrain.json')), water);
const source = B.filter(b => ['BLDG','OUTBLDG','MOBILE','CONSTRUCT'].includes(b[2]));
for (let y = -9300; y <= 10800; y += 1800)
  for (let x = -13600; x < 14400; x += 1800)
    if (await ensureTiles(x,y)) throw Error('Missing tile at '+[x,y]);
const models = new Map(shellInputs(source,1e6,1e6).houses.map(h=>[h.row,h.model]));
const out = createWriteStream(dir+'/shells.f32');
const report = { primary:0, inferred:0, cityMesh:0, customOrCity:0, other:0, triangles:0 };
const counts = new Map();
for (const b of source) {
  const row = b[4];
  const inferred = !models.get(row) && b[2] === 'BLDG' && cityFallback(b, districtStudy(b));
  const model = models.get(row) ?? (inferred || fallback(b));
  const { vertices, index } = model;
  const shift = buildingSite(b,terrain,streets).base - dimensions(model).base;
  if (b[2] === 'BLDG') {
    report.primary++;
    if (inferred) report.inferred++;
    if (hasModel(row)) report.cityMesh++;
    if (models.get(row)) report.customOrCity++;
    const cell = Math.floor((b.box[0]+14336)/3072)+','+Math.floor((b.box[1]+9600)/3072);
    counts.set(cell,1+(counts.get(cell)??0));
  } else report.other++;
  // Coarse albedo classes for reflected light, never a statement of cladding.
  const kind = b[7]?.[0], tint = kind==='brick'?1:b.housing?2:kind==='glass'?3:0;
  const batch = new Float32Array(index.length/3*10);
  let o=0;
  for (let k=0; k<index.length; k+=3) {
    for (let c=0;c<3;c++){
      const i=3*index[k+c];
      batch[o++]=vertices[i]; batch[o++]=vertices[i+1]; batch[o++]=vertices[i+2]+shift;
    }
    batch[o++]=tint;
  }
  if (!batch.every(Number.isFinite)) throw Error('Bad vertex '+row);
  if (!out.write(Buffer.from(batch.buffer))) await once(out,'drain');
  report.triangles+=index.length/3;
}
out.end();
await once(out,'finish');
const land = new Float32Array(922*717);
for(let j=0;j<717;j++)for(let i=0;i<922;i++)
  land[j*922+i]=terrain.elevationAt(-14336+i*30,-9600+j*30);
writeFileSync(dir+'/land.f32',land);
writeFileSync(dir+'/coverage.json',JSON.stringify({...report,cells:Object.fromEntries([...counts].sort())},null,2)+'\n');
console.log(report);
