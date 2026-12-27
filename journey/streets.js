'use strict';
const river='https://www.cambridgema.gov/CDD/Projects/Transportation/~/media/590E86942F144DF4927C4B3B2AABD6AD.ashx';
const report='https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/landmark_reports/l_kendall_prelimreport.pdf';
const kiosk='https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l121_kiosk_final_report_113017.pdf';
const places={
  central:{
    title:'Central Square',
    alt:'A brick church and a hardware store with striped awnings face an intersection shared by a streetcar, an automobile and a horse.',
    known:'The 1916 Bromley map shows how the streets meet at the church. A photo from around 1915 shows the streetcar and striped awnings. The city directory places Central Square Hardware at 670–676 Massachusetts Avenue.',
    links:[['Street photograph · about 1915, page 56',river+'#page=56'],['View from above · 1916, page 22',river+'#page=22'],['Cambridge Directory · 1916, page 414','https://archive.org/details/cambridgedirecto1916unse/page/n424'],['Hardware store ad · 1916, page 1206','https://archive.org/details/cambridgedirecto1916unse/page/n1154']],
  },
  harvard:{
    title:'Harvard Square',
    alt:'A small sign between the columns of the curved brick subway entrance directs riders to Boston trains and suburban streetcars. Two streetcars approach under a web of wires.',
    known:'The Historical Commission dates this photo to 1912. The original brick entrance still stood in 1916. The copper-roofed kiosk replaced it in 1928. Look for the curve of the streetcar tracks.',
    links:[['Original photograph · Detroit Publishing Co., Library of Congress','https://commons.wikimedia.org/wiki/File:Entrance_to_subway,_Harvard_Square,_Cambridge,_Mass.jpg'],['Original entrance · City study, page 10',kiosk+'#page=10'],['Kiosk replacement · City study, pages 11–14',kiosk+'#page=11'],['Kiosk reopening · May 2025','https://cambridgekiosk.org/events/cambridge-kiosk-opening-celebration/'],['Plaza construction · City updates','https://www.cambridgema.gov/departments/publicworks/cityprojects/2021/harvardsquarekioskandplaza']],
  },
  kendall:{
    title:'Kendall Square',
    alt:'The red brick J. L. Hammett factory viewed from the corner of Main and Hayward streets, with large paired windows and a raised first floor.',
    known:'The 1916 Bromley map places the Hammett factory just west of Hayward Street. The architect’s drawing, published in the Cambridge Chronicle on May 13, 1916, shows the raised first floor and arched windows.',
    links:[['Architect’s drawing · May 13, 1916, page 15',report+'#page=15'],['Factory history · page 16',report+'#page=16'],['History Cambridge · J. L. Hammett Company','https://historycambridge.org/industry/jlhammett.html'],['Clock tower chronology · page 12',report+'#page=12']],
  }
};
const $=id=>document.getElementById(id);
const plate=$('plate'), scene=$('scene'), links=[...document.querySelectorAll('nav a')];
const keys=Object.keys(places);
let key, zoom=1, tx=0, ty=0, base=1, w=0, h=0;
const clamp=(v,m)=>Math.max(-m,Math.min(v,m));
const points=new Map();
function draw(){
  const iw=scene.naturalWidth*base*zoom, ih=scene.naturalHeight*base*zoom;
  tx=clamp(tx,Math.max(0,(iw-w)/2));ty=clamp(ty,Math.max(0,(ih-h)/2));
  const x=(w-iw)/2+tx,y=(h-ih)/2+ty;
  // Keep the editable sign in the same coordinate system as the street image.
  for (const layer of [scene,$('directionSign'),$('frame')]) {
    layer.style.width=iw+'px';layer.style.height=ih+'px';
    layer.style.transform='translate('+x+'px,'+y+'px)';
  }
  plate.style.cursor=iw>w+.1||ih>h+.1?'grab':'zoom-in';
  compare();
}
function compare(){
  const v=$('slider').valueAsNumber;
  plate.style.setProperty('--cut',v+'%');
  $('original').hidden=v<15;
  $('label').hidden=v>85;
  $('slider').setAttribute('aria-valuetext',v+'% original, '+(100-v)+'% AI reconstruction');
}
$('slider').oninput=compare;
function layout(){
  if(!scene.naturalWidth)return;
  $('directionSign').style.display=key==='harvard'?'block':'none';
  w=plate.clientWidth;h=plate.clientHeight;
  base=Math.min(w/scene.naturalWidth,h/scene.naturalHeight);
  // On a phone open close enough to see the people. Fit restores the full frame.
  zoom=w/h<1.03?Math.min(2.25,h/(base*scene.naturalHeight)):1;
  const center={central:.39,harvard:.37,kendall:.50}[key];
  tx=(.5-center)*base*scene.naturalWidth*zoom;
  ty=0;draw();
}
function scale(to,x=w/2,y=h/2){
  const next=Math.min(5,Math.max(1,to));
  tx=(tx+w/2-x)*next/zoom+x-w/2;
  ty=(ty+h/2-y)*next/zoom+y-h/2;
  zoom=next;draw();
}
function load(){
  let k=location.hash.slice(1);
  if(['thorndike','berkshire','evening'].includes(k)){location.replace('comparisons.html#'+k);return;}
  key=Object.hasOwn(places,k)?k:'central';
  const s=places[key];
  const [source,bounds]={
    central:['Photo · c. 1915','762800,2958250,763600,2958750'],
    harvard:['Photo · c. 1912','758740,2961180,759540,2961680'],
    kendall:['Drawing · 1916','767650,2957100,768650,2957700']
  }[key];
  document.title=s.title+' in 1916 · Open Cambridge';
  $('place').textContent=s.title;
  $('known').textContent=s.known;
  $('original').textContent=source;
  $('archive').src='journey/'+key+'-archive.jpg';
  $('archive').alt=s.title+' · '+source;
  plate.dataset.scene=key;
  $('slider').value=40;
  $('model').hidden=key!=='kendall';
  $('map').href='baseline.html#place='+key+'&year=1916';
  $('atlas').hidden=false;
  $('atlas').onerror=()=>{$('atlas').hidden=true};
  $('atlas').src='https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Bromley_1916/MapServer/export?bbox='+bounds+'&bboxSR=2249&imageSR=2249&size=800,500&format=jpg&f=image';
  $('notes').scrollTop=0;
  $('directionSign').style.display='none';
  $('scene').alt=s.alt;
  scene.onload=layout;
  const file='journey/'+key+'-1916.webp';
  if(scene.getAttribute('src')!==file)scene.src=file;
  plate.style.setProperty('--back','url("'+new URL(file,document.baseURI).href+'")');
  if(scene.complete)layout();
  for(const a of links) if(a.hash==='#'+key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  $('links').replaceChildren();
  for(const [label,url] of [...s.links,['Compare the 1947 and 2026 aerials','baseline.html#place='+key+'&year=1947']]){
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    a.append(label+' ↗');$('links').append(a);
  }
  if(scene.complete)draw();
  window.scrollTo(0,0);
}
$('plus').onclick=()=>scale(zoom*1.35);
$('minus').onclick=()=>scale(zoom/1.35);
$('fit').onclick=()=>scale(1);
$('expand').onclick=()=>{
  const big=plate.classList.toggle('expand');
  $('expand').setAttribute('aria-expanded',!big);
  $('expand').textContent=big?'Show sources':'Full view';
  $('notes').hidden=big;
  layout();
};
plate.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;
  if(!plate.classList.contains('expand')&&document.documentElement.scrollHeight>innerHeight+4&&zoom===1&&e.deltaY>0)return;
  e.preventDefault();const r=plate.getBoundingClientRect();
  scale(zoom*Math.pow(1.0018,-e.deltaY),e.clientX-r.left,e.clientY-r.top);
},{passive:false});
function span(){
  const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)||1;
}
plate.onpointerdown=e=>{
  if(e.target!==plate||e.button!==0)return;
  plate.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
plate.onpointermove=e=>{
  const p=points.get(e.pointerId);if(!p)return;
  const before=points.size===2?span():0;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(before){scale(zoom*span()/before);return;}
  tx+=dx;ty+=dy;draw();
};
plate.onlostpointercapture=e=>points.delete(e.pointerId);
plate.ondblclick=e=>{if(e.target!==plate)return;const r=plate.getBoundingClientRect();scale(zoom>1.05?1:2,e.clientX-r.left,e.clientY-r.top);};
window.onkeydown=e=>{
  if((e.target===$('slider')&&e.key.startsWith('Arrow'))||e.altKey||e.ctrlKey||e.metaKey)return;
  switch(e.key){
    case 'ArrowLeft':case 'ArrowRight':location.hash=keys[(keys.indexOf(key)+(e.key==='ArrowLeft'?-1:1)+keys.length)%keys.length];break;
    case '+':case '=':$('plus').click();break;
    case '-':$('minus').click();break;
    case '0':$('fit').click();break;
    case 'f':case 'F':$('expand').click();break;
    case 'Escape':if(plate.classList.contains('expand'))$('expand').click();break;
    default:return;
  }
  e.preventDefault();
};
new ResizeObserver(layout).observe(plate);
window.onhashchange=load;
load();
