import {evaluate} from './core.mjs';
import {contractNote,inventoryRows,rawDimension} from './ramp-inventory.mjs';
const data=await fetch('./crossing.json').then(r=>{if(!r.ok)throw Error('Missing pilot data');return r.json()});
const map=document.querySelector('#map'), ns='http://www.w3.org/2000/svg';
const node=(tag,attrs,parent=map)=>{const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);parent.append(x);return x};
const poly=rings=>rings.map(r=>'M'+r.map(([x,y])=>`${x},${-y}`).join('L')+'Z').join('');
const label=(x,y,text,attrs={})=>{const t=node('text',{x,y,'font-size':.9,'font-family':'system-ui','font-weight':700,fill:'#283f34','paint-order':'stroke',stroke:'#e0e5cd','stroke-width':.15,...attrs});t.textContent=text;return t};
const color={mapped:'#2db69a',unknown:'#dd9c18',hypothetical:'#667ee5',blocked:'#d44e47'};
let mode='record';
function render(){
 const receipt=evaluate(data,mode);map.replaceChildren();
 node('rect',{x:-17,y:-25,width:34,height:31,fill:'#e0e5cd'});
 for(const road of data.roads)node('path',{d:poly(road.rings),fill:'#77847f','fill-rule':'evenodd',stroke:'#52665b','stroke-width':.10});
 for(const f of data.surfaceFeatures)node('path',{d:poly(f.rings),fill:f.type==='TREE-WELL'?'#6e935f':'#cbd2c5','fill-rule':'evenodd',stroke:'#849487','stroke-width':.055});
 for(const c of data.curbs)node('polyline',{points:c.points.map(([x,y])=>`${x},${-y}`).join(' '),fill:'none',stroke:'#455b51','stroke-width':.065});
 for(const f of data.markings)node('path',{d:poly(f.rings),fill:'#fff9df','fill-rule':'evenodd','fill-opacity':.9});
 label(1.6,-17.4,'May Street',{transform:'rotate(-82 1.6 -17.4)'});label(-14,-.9,'Lawn Street');label(13,-23,'N ↑');
 const ax=-14.8,ay=3.8;node('line',{x1:ax,y1:ay,x2:ax+5,y2:ay,stroke:'#263c34','stroke-width':.14});label(ax,ay-.45,'5 m',{'font-size':.7});
 for(const p of receipt.pieces){
  const [a,b]=[p.start,p.end];
  const attrs={x1:a[0],y1:-a[1],x2:b[0],y2:-b[1],'stroke-linecap':'round'};
  node('line',{...attrs,stroke:'#15332d','stroke-width':.43,'stroke-opacity':.8});
  node('line',{...attrs,stroke:color[p.state],'stroke-width':.28,...(p.state==='unknown'?{'stroke-dasharray':'.45 .25'}:{})});
 }
 for(const [i,p] of data.route.entries())node('circle',{cx:p[0],cy:-p[1],r:i===0||i===3?.22:.15,fill:'#fff8e0',stroke:'#263c34','stroke-width':.09});
 label(-13.7,-15.4,'WEST APPROACH',{'font-size':.68});label(6.1,-14.9,'EAST APPROACH',{'font-size':.68});label(-2.1,-8.4,'8.56 m paved span',{'font-size':.81});
 for(const r of data.ramps)node('circle',{cx:r.point[0],cy:-r.point[1],r:.34,fill:'#8b3fa0',stroke:'#fff8e0','stroke-width':.1});
 for(const s of Object.keys(color))document.querySelector('#'+s).textContent=receipt.totals[s].toFixed(2)+' m';
 const strip=document.querySelector('#strip');strip.replaceChildren();for(const p of receipt.pieces){const s=document.createElement('span');s.style.flexGrow=String(p.metres);s.style.background=color[p.state];strip.append(s)}
 const list=document.querySelector('#pieces');list.replaceChildren();
 for(const p of receipt.pieces){
  const li=document.createElement('li'), desc=document.createElement('div'), t=document.createElement('span'), small=document.createElement('small'),num=document.createElement('strong');
  t.textContent=p.kind==='crossing'?(mode==='record'?'Marked crossing, ramp condition unknown':mode==='hypothetical-verified'?'Hypothetical ramp survey':'Hypothetical closed crossing'):p.state==='mapped'?'Mapped sidewalk':'Approach not established';
  small.textContent=p.supports.length?p.kind==='crossing'?'City ramp points '+p.ramps.map(r=>`${r.id.slice(5)} (${r.distanceM.toFixed(1)} m from ${r.end} edge)`).join(', ')+' · Marking records '+p.supports.join(', '):p.supports.join(', '):p.kind==='crossing'?'Invented for this view. No City record cited':'No supporting polygon at this line segment';
  num.textContent=p.metres.toFixed(2)+' m';num.className={mapped:'m',unknown:'u',hypothetical:'h',blocked:'b'}[p.state];
  desc.append(t,small);li.append(desc,num);list.append(li)
 }
 document.querySelector('#verdict').textContent=mode==='record'?'Current accessibility: not assessed. The City lists a ramp point near each end. A point does not give slope, width, lip or current condition.':mode==='hypothetical-verified'?'Study scenario only: it imagines a survey of both ramps. It does not establish current accessibility.':'Study scenario only: closure is invented for the test. Actual crossing status remains unknown.';
 for(const b of document.querySelectorAll('button[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
}
for(const b of document.querySelectorAll('button[data-mode]'))b.addEventListener('click',()=>{mode=b.dataset.mode;render()});
render();

async function renderInventory(){
 const panel=document.querySelector('#ramp-inventory');
 try{
  const inventory=await fetch('./ramp-inventory.json').then(r=>{if(!r.ok)throw Error('Missing inventory');return r.json()});
  const rows=inventoryRows(data,inventory);
  if(!rows.length)return;
  const make=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x};
  const table=make('table'), head=make('tr');
  for(const text of ['City field',...rows.map(r=>`Ramp ${r.id.slice(5)}, ${r.end} side`)]){const th=make('th',text);th.scope='col';head.append(th)}
  table.append(make('thead'),make('tbody'));table.tHead.append(head);
  const says=k=>r=>r.raw[k]||'Blank', size=k=>r=>rawDimension(r.raw[k]);
  for(const [label,read] of [
   ['Distance from the paved edge',r=>`${r.distanceM.toFixed(2)} m`],
   ['SLOPE_COMP',says('SLOPE_COMP')],['CONDITION',says('CONDITION')],['PUDDLING',says('PUDDLING')],
   ['SW_WIDTH',size('SW_WIDTH')],['TOTAL_RAMP',size('TOTAL_RAMP')],['OPENING_WI',size('OPENING_WI')],['LIP',size('LIP')],
   ['DATE',says('DATE')],['CONTRACT',says('CONTRACT')],
  ]){const tr=make('tr'), th=make('th',label);th.scope='row';tr.append(th,...rows.map(r=>make('td',read(r))));table.tBodies[0].append(tr)}
  const note=contractNote(inventory);
  panel.replaceChildren(table,...(note?[make('p',note)]:[]));
 }catch{/* Original line test remains usable; unavailable evidence remains labelled unknown. */}
}
renderInventory();
