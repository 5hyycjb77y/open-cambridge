const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {webcrypto}=require('node:crypto');
if(!process.argv[2])throw Error('Pass joined neutral payload with exact tile_text and index_text');
let template=fs.readFileSync(process.argv[3]??__dirname+'/demo-template.html','utf8');
if(process.argv[3]){const start=template.indexOf('<script id="payload" type="application/json">')+'<script id="payload" type="application/json">'.length;const end=template.indexOf('</script>',start);template=template.slice(0,start)+'__DATA__'+template.slice(end);}
const orig=JSON.parse(fs.readFileSync(process.argv[2]??__dirname+'/fixture-original-payload.json','utf8'));
// Legacy frozen UI fixture lacks new pins. Inject generator declarations as a test control only.

const goodKey=Object.keys(orig.results).find(k=>orig.checks?.[k]?.display_results===true&&orig.results[k].overall==='blocked_in_mapped_plan');
assert(goodKey,"Need a positive projected obstacle fixture");
async function dom(transform=()=>{},cryptoAvailable=true){
 const data=structuredClone(orig);transform(data);
 // Strict offline DOM: no subresource loading, throw if script tries fetch.
 const {window}=new JSDOM(template.replace('__DATA__',JSON.stringify(data).replaceAll('</','<\\/')),{url:'file:///Civic-Engineering-Desk.html',runScripts:'dangerously',beforeParse(w){w.TextEncoder=TextEncoder;Object.defineProperty(w.crypto,'subtle',{value:cryptoAvailable?webcrypto.subtle:undefined});w.fetch=()=>{throw Error('Unexpected fetch')};w.URL.createObjectURL=()=>{w.downloads=(w.downloads??0)+1;return 'blob:dummy'};w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){};}});
 const d=window.document,el=id=>d.getElementById(id);
 for(let i=0;i<200&&!d.documentElement.dataset.digestCheckComplete;i++)await new Promise(r=>setTimeout(r,5));
 assert.equal(d.documentElement.dataset.digestCheckComplete,'true');
 d.querySelector('[data-case="'+goodKey+'"]').click();
 return {window,d,el};
}
(async()=>{
let {window,d,el}=await dom();
assert.equal(d.querySelectorAll('svg .building').length,128);assert.equal(d.querySelectorAll('svg .building.unknown').length,2);
assert.equal(d.querySelectorAll('svg .cell').length,1);assert.equal(d.querySelector('svg .cell').getAttribute('x'),'-128');
assert.equal(d.querySelectorAll('#footprints button').length,128);
assert(el('main-result').textContent.includes('Blocked'));assert.equal(el('result').disabled,false);
assert.equal(el('result').disabled,false);assert(d.querySelectorAll('svg .route').length===1);
const row=orig.results[goodKey].checks.plan.obstacle_rows[0];
const bt=d.querySelector('#footprints [data-row="'+row+'"]');bt.focus();bt.click();
assert.equal(d.activeElement,bt);assert.equal(bt.getAttribute('aria-current'),'true');assert(d.querySelector('svg [data-row="'+row+'"]').classList.contains('selected-row'));
assert(el('row-detail').textContent.includes('Source row '+row));assert(el('row-detail').textContent.includes('layer revision'));
el('row-search').value='not-an-id';el('row-search').dispatchEvent(new window.Event('input'));assert.equal(d.querySelectorAll('#footprints button').length,0);
d.querySelector('svg [data-row="'+row+'"]').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
assert.equal(el('row-search').value,'');assert.equal(d.activeElement.dataset.row,String(row));assert.equal(d.querySelectorAll('#footprints button').length,128);
el('whole-map').click();assert.equal(el('plan').getAttribute('viewBox'),'-165 -165 330 330');
el('route-map').click();assert.notEqual(el('plan').getAttribute('viewBox'),'-165 -165 330 330');
el('result').click();el('evidence').click();assert.equal(window.downloads,2);
el('stale').click();assert.equal(el('main-result').textContent,'Receipt withheld');assert(!d.querySelector('svg .route'));assert(!d.querySelector('svg .hit'));
for(const id of ['result','request','evidence','route-map'])assert.equal(el(id).disabled,true,id);
el('result').dispatchEvent(new window.MouseEvent('click'));assert.equal(window.downloads,2,'event guard required');
el('stale').click();assert(!el('result').disabled);assert(d.querySelector('svg .route'));
assert(template.includes('button:disabled'));assert(d.body.textContent.includes('not legal boundaries'));
for(const key of Object.keys(orig.results)){
 const scenario=[...d.querySelectorAll('#scenarios button')].find(b=>b.dataset.case===key);
 assert(scenario,'Missing scenario '+key);scenario.click();
 const permit=orig.checks?.[key], allowed=permit?.display_results===true&&permit?.projection_verified===true&&permit?.receipt_pin_matched===true&&permit?.evidence_pin_matched===true;
 assert.equal(el('result').disabled,!allowed,'Scenario '+key);
 if(!allowed){if(orig.withheld_reasons?.[key])assert(el('binding').textContent.includes(orig.withheld_reasons[key]));assert.equal(el('main-result').textContent,'Receipt withheld');assert.equal(d.querySelectorAll('svg .route,svg .hit,svg .envelope').length,0)}
 else {const hit=orig.results[key].checks.plan.obstacle_rows;assert.equal(d.querySelectorAll('svg .hit').length,hit.length);assert(d.querySelector('svg .route'));assert.notEqual(el('main-result').textContent,'Receipt withheld');if(key==='45.4705')assert(el('plan-facts').textContent.includes('0.283 mm²'))}
}

assert.equal(d.querySelectorAll('script[src],link[rel=stylesheet],img[src]').length,0);
for(const mutate of [
 x=>delete x.checks,
 x=>x.checks[goodKey].display_results=false,
 x=>x.checks[goodKey].projection_verified=false,
 x=>x.checks[goodKey].binding='transport_bytes_only',
 x=>x.checks[goodKey].overall='not_proven',
 x=>x.checks[goodKey].display_results=1,
 x=>x.checks[goodKey].evidence_pin_matched=false,
 x=>x.checks[goodKey].receipt_pin_matched=false,
 x=>x.checks[goodKey].issuer_authentication="authenticated",
 x=>x.receipt_hashes[goodKey]="0".repeat(64),
 x=>{if(x.evidence_texts)x.evidence_texts[goodKey]+=" ";else x.evidence_text+=" ";},
 x=>x.request_text+=" ",
 x=>x.result_texts[goodKey]='null',
 x=>delete x.receipt_hashes[goodKey],
 x=>{delete x.evidence_texts;delete x.evidence_text},
 x=>{x.results[goodKey].checks.plan.obstacle_rows=[99999999];x.result_texts[goodKey]=JSON.stringify(x.results[goodKey]);}
]){
 const {d,el,window}=await dom(mutate);
 assert.equal(el('main-result').textContent,'Receipt withheld');
 assert.equal(el('binding').textContent.startsWith('UNVERIFIED'),true);
 assert.equal(d.querySelectorAll('svg .route,svg .hit,svg .envelope').length,0);
 assert.equal(el('result').disabled,true);assert.equal(el('request').disabled,true);assert.equal(el('evidence').disabled,true);
 assert.equal(el('sha').textContent,'Not displayed for an unverified receipt');
 el('result').dispatchEvent(new window.MouseEvent('click'));assert.equal(window.downloads,undefined);
 assert.equal(d.querySelectorAll('#footprints button').length,128);
}
for(const mutate of [
 x=>x.tile.buildings.find(b=>b.source_row===617).parts[0][0][0][0]+=1,
 x=>x.tile.buildings.find(b=>b.source_row===617).source_row=1000001,
 x=>x.tile.lots={},
 x=>delete x.tile_text,
 x=>x.tile_text+=" ",
 x=>{const t=JSON.parse(x.tile_text);t.buildings[0].parts[0][0][0][0]+=1;x.tile=t;x.tile_text=JSON.stringify(t)},
 x=>delete x.index_text,
 x=>x.index_text+=" ",
 x=>x.request.source.tile=[8,3],
 x=>x.request.frame.crs="EPSG:3857"
]){
 const {d,el}=await dom(mutate);
 assert.equal(el('main-result').textContent,'Receipt withheld');
 assert(el('map-status').textContent.includes('Unverified source'));
 assert.equal(d.querySelectorAll('svg .building,svg .lot,svg .route,svg .hit,svg .envelope').length,0);
 assert.equal(d.querySelectorAll('#footprints button').length,0);
 for(const id of ['request','result','evidence','row-search','route-map','whole-map'])assert.equal(el(id).disabled,true,id);
}
const noCrypto=await dom(()=>{},false);assert.equal(noCrypto.el('main-result').textContent,'Receipt withheld');assert.equal(noCrypto.el('result').disabled,true);assert.equal(noCrypto.d.querySelectorAll('svg .building').length,0);

console.log('PASS actual HTML/jsdom: normal/selected published fixture, 16 mutated permit/receipt fields + 10 source/geometry mutations withheld, stale/restore, disabled and event-guarded downloads, row list/map focus/filter and cell border, no resource requests, no-WebCrypto refusal. Not browser/phone rendering.');
})().catch(err=>{console.error(err);process.exitCode=1});
