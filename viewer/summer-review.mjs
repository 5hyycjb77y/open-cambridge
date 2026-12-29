// Review existing Walk cameras in one renderer, without keeping a second
// hidden city alive. Changing shader sets reloads the selected camera.
import { changeGraphics, graphics } from "./summer-preview.mjs";

export const stops = [
  ["street=central","Central Square"],
  ["district=harvard","Harvard Yard"],
  ["district=kiosk-plaza","Harvard Square kiosk"],
  ["street=harvard","Harvard Square"],
  ["district=brattle","Brattle Street"],
  ["district=coffee","Inman Square"],
  ["district=library","Main Library"],
  ["street=hampshire","Hampshire Street"],
  ["district=gateway","Kendall Square"],
  ["street=mit","Stata Center"],
  ["district=chapel","MIT Chapel"],
  ["district=riverside-water","Riverside Boat Club"],
  ["district=riverside","Riverside dock"],
  ["district=weld","Weld Boathouse"],
  ["district=king","Putnam Avenue"],
  ["district=registry","East Cambridge"],
  ["district=side","CambridgeSide"],
  ["district=science","Museum of Science"],
  ["district=white","Porter Square"],
  ["district=oneill","North Cambridge"],
  ["district=alewife","Alewife"],
  ["district=pond","Fresh Pond Mall"],
  ["district=formaggio","Huron Village"],
  ["district=tobin","West Cambridge"],
  ["district=collins","Collins Branch"],
  ["district=russell","Huron Avenue west"],
  ["district=longfellow","Longfellow House"],
  ["district=christ","Christ Church"],
  ["district=st-john","Society of St. John"],
  ["district=taylor-square","Taylor Square"],
  ["district=boat-club","Cambridge Boat Club"],
  ["district=skating-club","Skating Club"],
];

const css = `
body.summerReview > :not(#scene,#summerReview,#cover,#notice,#detail,#treeTip,svg,script,style) {
  display:none!important;
}
#summerReview{
  --ink:#132d2c; --aqua:#c1f0ce; color:#f9fbf5;
  position:fixed;inset:0;z-index:9;pointer-events:none;
  font:550 14px/1.3 system-ui,-apple-system,sans-serif;
}
#summerReview nav,#summerReview section,#summerReview footer{
  display:flex;align-items:center;gap:3px;position:absolute;
  background:rgba(11,32,33,.93);border:1px solid #ffffff30;
  box-shadow:0 4px 18px #1421212b;border-radius:13px;padding:5px;
  backdrop-filter:blur(12px);pointer-events:auto;
}
#summerReview nav{top:18px;left:18px}
#summerReview section{right:18px;top:18px}
#summerReview footer{bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);white-space:nowrap}
#summerReview button,#summerReview select{
  font:inherit;line-height:20px;cursor:pointer;min-height:37px;padding:7px 12px;
  border:none;background:transparent;color:inherit;box-shadow:none;border-radius:8px;margin:0;
}
#summerReview select{width:auto;appearance:auto;max-width:220px;color-scheme:dark}
#summerReview button:hover,#summerReview select:hover{background:#ffffff24}
#summerReview button:focus-visible,#summerReview select:focus-visible{outline:2px solid #ffe28b}
#summerReview .arrow{font-size:20px;padding:6px 11px}
#summerReview button[aria-pressed=true],#summerReview button#walkFull{color:var(--ink);background:var(--aqua)}
#summerReview small{font-size:12px;color:#e0e9e4;padding:0 10px}
#summerReview span{font-size:11px;letter-spacing:1.1px;color:#bde0ce;margin-left:10px;font-weight:700}
#summerReview button[hidden]{display:none}
#summerReview select[disabled]{opacity:.5}
#summerReview nav[aria-busy=true]:after{content:"";position:absolute;height:3px;background:#d7eb99;bottom:-2px;left:8%;width:84%;border-radius:3px}
@media(max-width:900px){
  #summerReview span{display:none}
  #summerReview nav{left:10px;top:10px}
  #summerReview section{right:10px;top:10px}
}
@media(max-width:665px){
  #summerReview nav,#summerReview section{right:auto;left:50%;transform:translateX(-50%)}
  #summerReview section{top:66px}
  #summerReview small{display:none}
  #summerReview button,#summerReview select{font-size:13px;padding:7px 8px}
  #summerReview select{max-width:190px}
  #summerReview select#stop{width:186px}
  #summerReview footer{bottom:max(12px,env(safe-area-inset-bottom))}
}
`;

export function review(canvas,field) {
  const display=document.querySelector("#walkGraphics");
  display.value=graphics;
  display.onchange=()=>changeGraphics(display.value);
  const params=new URLSearchParams(location.search);
  if(params.get("review")!=="1")return;
  const style=document.createElement("style");
  style.textContent=css;
  document.head.append(style);
  const menu=document.createElement("div");
  menu.id="summerReview";
  menu.innerHTML=`
    <nav aria-label="Review locations">
      <span>CAMBRIDGE</span>
      <button type="button" class="arrow" aria-label="Previous location">‹</button>
      <select id="stop" aria-label="Location"></select>
      <button type="button" class="arrow" aria-label="Next location">›</button>
    </nav>
    <section aria-label="Rendering">
      <button type="button" data-quality="full">High</button>
      <button type="button" data-quality="auto">Auto</button>
      <button type="button" data-quality="light">Light</button>
      <button type="button" data-quality="standard">Standard</button>
    </section>
    <footer><small>Drag to look · WASD to walk</small>
      <button type="button" id="bounce">Bounce on</button>
      <button type="button" id="walkFull">Full controls ↗</button>
    </footer>`;
  document.body.append(menu);
  document.body.classList.add("summerReview");
  const find=s=>menu.querySelector(s), where=find("#stop");
  const bounce=find("#bounce");
  for (const [value,label] of stops)where.add(new Option(label,value));
  function sync() {
    const place=location.hash.slice(1).split("~")[0];
    where.value=place;
    if(where.selectedIndex<0)where.add(new Option("Explore",place,false,true),0);
  }
  sync();
  addEventListener("hashchange",sync);
  function visit(k){
    where.selectedIndex=(k+where.length)%where.length;
    location.hash=where.value;
    canvas.focus();
  }
  const [prev,next]=menu.querySelectorAll(".arrow");
  prev.onclick=()=>visit(where.selectedIndex-1);
  next.onclick=()=>visit(where.selectedIndex+1);
  where.onchange=()=>visit(where.selectedIndex);
  for(const button of menu.querySelectorAll("[data-quality]")){
    const mode=button.dataset.quality;
    button.setAttribute("aria-pressed",mode===graphics);
    button.onclick=()=>changeGraphics(mode);
  }
  function state() {
    const busy=canvas.getAttribute("aria-busy")==="true";
    find("nav").setAttribute("aria-busy",busy);
    bounce.hidden=!field || canvas.dataset.summerLight!=="ready";
    bounce.textContent=field?.uniforms.useBounce.value ? "Bounce on" : "Bounce off";
  }
  bounce.onclick=()=>{field.toggle();state();canvas.focus()};
  addEventListener("keydown",e=>{if(e.key.toLowerCase()==="g")state()});
  const observer=new MutationObserver(state);
  observer.observe(canvas,{attributes:true,attributeFilter:["data-summer-light","aria-busy"]});
  state();
  find("#walkFull").onclick=()=>{
    observer.disconnect();
    document.body.classList.remove("summerReview");
    menu.remove();
    const url=new URL(location.href);
    url.searchParams.delete("review");
    history.replaceState(null,"",url);
    canvas.focus();
  };
}
