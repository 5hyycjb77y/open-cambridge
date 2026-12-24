'use strict';
const river='https://www.cambridgema.gov/CDD/Projects/Transportation/~/media/590E86942F144DF4927C4B3B2AABD6AD.ashx';
const report='https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/landmark_reports/l_kendall_prelimreport.pdf';
const kiosk='https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/chcmeetingfiles/l121_kiosk_final_report_113017.pdf';
const places={
  central:{
    title:'Central Square',
    alt:'A brick church and a hardware store with striped awnings face an intersection shared by a streetcar, an automobile and a horse.',
    summary:'Look past the open streetcar to the horse and wagon. Across the tracks, striped awnings shade the windows of Central Square Hardware.',
    known:'A street photograph from about 1915 shows the open streetcar, spire and striped awnings. The 1916 Cambridge Directory lists Central Square Hardware Co. at 670–676 Massachusetts Avenue. A 1916 view from above shows how the streets met beside the church.',
    limits:'The colors, lettering, car number and people are reconstructed. A single view cannot tell us which vehicles were parked or how much curb space drivers usually occupied.',
    links:[['Street photograph · about 1915, page 56',river+'#page=56'],['View from above · 1916, page 22',river+'#page=22'],['Cambridge Directory · 1916, page 414','https://ldsgenealogy.com/MA/books/The-Cambridge-Directory-1916-part-38.htm']],
    marks:[[.39,.53,'The church','The rose window sits beside the tall spire. In the 1916 view from above, the church fills the narrow end of the block.'],[.27,.713,'An open car','The photograph shows passengers on open benches. The car number and the shade of red are illustrative.'],[.8,.65,'The hardware store','Look for the long sign above the striped awnings. The 1916 directory lists the shop at 670–676 Massachusetts Avenue.']]
  },
  harvard:{
    title:'Harvard Square',
    alt:'A small sign between the columns of the curved brick subway entrance directs riders to Boston trains and suburban streetcars. Two streetcars approach under a web of wires.',
    summary:'Streetcars passed on both sides of the subway entrance. The curved brick wall hid approaching traffic from people crossing the square.',
    known:'The Cambridge Historical Commission dates this view to 1912. The photo shows a small sign between the columns, lamps along the roof and tracks curving around the entrance.',
    limits:'The photo catalog gives a wider range of about 1912–1920. The sign lettering, colors, vehicles and people are interpretations for 1916.',
    later:'The copper-roofed kiosk replaced the brick entrance in January 1928. It reopened as a visitor and cultural space on May 30, 2025. The City still listed work on the plaza for December 2026.',
    links:[['Original photograph · Detroit Publishing Co., Library of Congress','https://commons.wikimedia.org/wiki/File:Entrance_to_subway,_Harvard_Square,_Cambridge,_Mass.jpg'],['Original entrance · City study, page 10',kiosk+'#page=10'],['Kiosk replacement · City study, pages 11–14',kiosk+'#page=11'],['Kiosk reopening · May 2025','https://cambridgekiosk.org/events/cambridge-kiosk-opening-celebration/'],['Plaza construction · City updates','https://www.cambridgema.gov/departments/publicworks/cityprojects/2021/harvardsquarekioskandplaza']],
    marks:[[.185,.55,'Subway entrance','A photo the City dates to 1912 shows a sign between the columns for Boston trains and suburban streetcars. See the original under Sources.'],[.53,.32,'Overhead wires','Look at the intersections where cross wires hold the trolley wire up. The reference preserves this web, though individual fittings vary in the reconstruction.'],[.735,.71,'Surface cars','Streetcars still ran across the square after the subway opened. Here the tracks bend around the entrance.']]
  },
  kendall:{
    title:'Kendall Square',
    alt:'The red brick J. L. Hammett factory viewed from the corner of Main and Hayward streets, with large paired windows and a raised first floor.',
    summary:'At Main and Hayward, workers made school furniture and blackboards behind these windows. A whole floor of the Hammett factory went to making composition books.',
    known:'The Cambridge Chronicle printed an architect’s drawing of 264 Main Street on May 13, 1916. The Bromley atlas puts the building west of Hayward. The historical commission describes the brick arches, granite sills and raised first floor. The nearby clock tower did not go up until 1925.',
    limits:'The drawing is a design view. The street surface, wires, vehicles, frame colors and people are interpretations. The separate 3D study models the two street façades. It estimates dimensions and surrounding scenery.',
    links:[['Architect’s drawing · May 13, 1916, page 15',report+'#page=15'],['Factory history · page 16',report+'#page=16'],['History Cambridge · J. L. Hammett Company','https://historycambridge.org/industry/jlhammett.html'],['Clock tower chronology · page 12',report+'#page=12']],
    marks:[[.56,.19,'Main Street entrance','A small stepped parapet above the third window bay marks the main door. Try the 3D view to inspect the brick arches.'],[.455,.705,'A raised floor','Those small windows light a half-basement. The first floor was about four feet above street level.'],[.105,.65,'Hayward Street','The 1916 drawing shows loading openings at the far end of this side wall. The vehicle and crates suggest how workers might have used them.']]
  }
};
const $=id=>document.getElementById(id);
const plate=$('plate'), scene=$('scene'), links=[...document.querySelectorAll('nav a')];
const keys=Object.keys(places);
let key, zoom=1, tx=0, ty=0, base=1, shown=false, w=0, h=0;
const clamp=(v,m)=>Math.max(-m,Math.min(v,m));
const points=new Map();
function draw(){
  const iw=scene.naturalWidth*base*zoom, ih=scene.naturalHeight*base*zoom;
  tx=clamp(tx,Math.max(0,(iw-w)/2));ty=clamp(ty,Math.max(0,(ih-h)/2));
  const x=(w-iw)/2+tx,y=(h-ih)/2+ty;
  // Keep the editable sign in the same coordinate system as the street image.
  for (const layer of [scene,$('directionSign')]) {
    layer.style.width=iw+'px';layer.style.height=ih+'px';
    layer.style.transform='translate('+x+'px,'+y+'px)';
  }
  plate.style.cursor=iw>w+.1||ih>h+.1?'grab':'zoom-in';
  [...$('markers').children].forEach((b,i)=>{
    const [u,v]=places[key].marks[i];
    b.style.left=(x+u*iw)+'px';b.style.top=(y+v*ih)+'px';
  });
}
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
function details(visible){
  if(visible)scale(1);
  shown=visible;$('markers').hidden=!visible;$('tip').hidden=true;
  $('details').textContent=visible?'Hide details':'Show details';
  $('details').setAttribute('aria-pressed',visible);
}
function load(){
  let k=location.hash.slice(1);
  if(['thorndike','berkshire','evening'].includes(k)){location.replace('comparisons.html#'+k);return;}
  key=Object.hasOwn(places,k)?k:'central';
  const s=places[key];
  details(false);
  document.title=s.title+' in 1916 · Open Cambridge';
  $('place').textContent=s.title;$('description').textContent=s.summary;
  $('evidence').textContent=s.title;$('known').textContent=s.known;$('limits').textContent=s.limits;
  $('later').hidden=!s.later;$('laterText').textContent=s.later||'';
  $('directionSign').style.display='none';
  $('scene').alt=s.alt;
  scene.onload=layout;
  const file='journey/'+key+'-1916.webp';
  if(scene.getAttribute('src')!==file)scene.src=file;
  plate.style.setProperty('--back','url("'+new URL(file,document.baseURI).href+'")');
  if(scene.complete)layout();
  for(const a of links) if(a.hash==='#'+key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  $('links').replaceChildren();
  for(const [label,url] of [...s.links,['1916 Bromley atlas · Cambridge GIS','baseline.html#place='+key+'&year=1916'],['Compare the 1947 and 2026 aerials','baseline.html#place='+key+'&year=1947']]){
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    if(key==='harvard'&&url===s.links[0][1]){
      const photo=document.createElement('img');photo.src='journey/harvard-archive.jpg';
      photo.alt='Detroit Publishing Co. photograph of the Harvard Square subway entrance, Library of Congress LC-DIG-det-4a24400';
      a.append(photo);
    }
    a.append(label+' ↗');$('links').append(a);
  }
  $('markers').replaceChildren();
  s.marks.forEach(([, ,name,description],i)=>{
    const button=document.createElement('button');button.textContent=i+1;button.setAttribute('aria-label',name);
    button.onclick=()=>{$('tipName').textContent=name;$('tipText').textContent=description;$('tip').hidden=false;};
    $('markers').append(button);
  });
  if(scene.complete)draw();
  if(window.scrollY>0)window.scrollTo(0,0);
}
$('sources').onclick=()=>{$('notes').showModal();$('notes').scrollTop=0;};
$('notes').onclick=e=>{const r=$('notes').getBoundingClientRect();if(e.target===$('notes')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('notes').close();};
$('details').onclick=()=>details(!shown);
$('dismiss').onclick=()=>{$('tip').hidden=true;};
$('plus').onclick=()=>scale(zoom*1.35);
$('minus').onclick=()=>scale(zoom/1.35);
$('fit').onclick=()=>scale(1);
$('expand').onclick=()=>{
  const big=plate.classList.toggle('expand');
  $('expand').setAttribute('aria-pressed',big);$('expand').setAttribute('aria-label',big?'Exit expanded scene':'Expand scene');
  document.body.style.overflow=big?'hidden':'';
  if(!big)window.scrollTo(0,0);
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
  if($('notes').open||e.altKey||e.ctrlKey||e.metaKey)return;
  switch(e.key){
    case 'ArrowLeft':case 'ArrowRight':location.hash=keys[(keys.indexOf(key)+(e.key==='ArrowLeft'?-1:1)+keys.length)%keys.length];break;
    case '+':case '=':$('plus').click();break;
    case '-':$('minus').click();break;
    case '0':$('fit').click();break;
    case 'f':case 'F':$('expand').click();break;
    case 'Escape':if(!$('tip').hidden)$('tip').hidden=true;else if(plate.classList.contains('expand'))$('expand').click();else details(false);break;
    default:return;
  }
  e.preventDefault();
};
new ResizeObserver(layout).observe(plate);
window.onhashchange=load;
load();
