import fs from 'node:fs';
import {evaluate} from './core.mjs';
const data=JSON.parse(fs.readFileSync(new URL('./crossing.json',import.meta.url)));
const path=rings=>rings.map(r=>'M'+r.map(([x,y])=>`${x},${-y}`).join('L')+'Z').join('');
const col={mapped:'#38bca0',unknown:'#e6aa27',hypothetical:'#8798f7',blocked:'#e7645b'};
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1350" height="660" viewBox="0 0 1350 660"><rect width="1350" height="660" fill="#112120"/><g font-family="sans-serif" fill="#e8f2e9"><text x="32" y="42" font-size="15" fill="#86e5c7" font-weight="bold">OPEN CAMBRIDGE · STREET EVIDENCE LAB 01</text><text x="32" y="97" font-size="45" font-weight="bold">The Walkable City</text><text x="32" y="130" font-size="18" fill="#b9c9bd">May &amp; Lawn · same 11.56 m test line, different evidence receipts. Not navigation or accessibility approval.</text>';
const modes=[['record','Public record'],['hypothetical-verified','Assume connector*'],['hypothetical-closure','Crossing closed*']];
for(let i=0;i<modes.length;i++){
 const [mode,title]=modes[i],v=evaluate(data,mode),x=32+i*438;
 s+=`<rect x="${x}" y="156" width="410" height="436" rx="15" fill="#20362f"/><text x="${x+16}" y="185" font-size="19" font-weight="bold">${title}</text><svg x="${x+8}" y="199" width="394" height="310" viewBox="-17 -25 34 31"><rect x="-17" y="-25" width="34" height="31" fill="#dce4ce"/>`;
 for(const r of data.roads)s+=`<path d="${path(r.rings)}" fill="#77847f" fill-rule="evenodd"/>`;
 for(const f of data.surfaceFeatures)s+=`<path d="${path(f.rings)}" fill="${f.type==='TREE-WELL'?'#657d50':'#cbd2c5'}" fill-rule="evenodd" stroke="#849487" stroke-width=".05"/>`;
 for(const c of data.curbs)s+=`<polyline points="${c.points.map(([x,y])=>`${x},${-y}`).join(' ')}" fill="none" stroke="#455b51" stroke-width=".08"/>`;
 for(const m of data.markings)s+=`<path d="${path(m.rings)}" fill="#fff9df" fill-rule="evenodd"/>`;
 for(const r of data.ramps)s+=`<circle cx="${r.point[0]}" cy="${-r.point[1]}" r=".34" fill="#8b3fa0" stroke="#fff8e0" stroke-width=".1"/>`;
 for(const p of v.pieces){const [a,b]=[p.start,p.end];s+=`<line x1="${a[0]}" y1="${-a[1]}" x2="${b[0]}" y2="${-b[1]}" stroke="#183c32" stroke-width=".55"/><line x1="${a[0]}" y1="${-a[1]}" x2="${b[0]}" y2="${-b[1]}" stroke="${col[p.state]}" stroke-width=".32" ${p.state==='unknown'?'stroke-dasharray=".45 .22"':''}/>`}
 s+='</svg>';
 const keys=Object.keys(v.totals).filter(k=>v.totals[k]>0);
 s+=keys.map((k,j)=>`<text x="${x+16}" y="${530+j*22}" font-size="15" font-weight="bold" fill="${col[k]}">${k.toUpperCase()}  ${v.totals[k].toFixed(2)} m</text>`).join('');
}
s+='<text x="32" y="630" font-size="15" fill="#b9c9bd">Purple dots: City ramp points, position only. * Synthetic controls. Current accessibility: not assessed in every mode. No field or vertical measurements.</text></g></svg>';
fs.writeFileSync(new URL('./evidence.svg',import.meta.url),s);
