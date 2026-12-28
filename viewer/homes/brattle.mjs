// 182 Brattle. The two openings share a back wall but the upper
// opening is narrower and has an elliptical head. CHC 162390 shows
// the stair behind a fence. Its depth and the porch returns are estimates.
import { recess, roundRecess, supported } from "./frame.mjs";
import { stairRun } from "./entrance.mjs";
import { column, door, rail, sideLights, stairs, windowGroup } from "./joinery.mjs";

const umber=0x5b4b41, shade=0x423b36, trim=0xb6a288, cream=0xe2d5bc;

function architrave(p,{x,radius,rise,spring,depth}) {
  // Match the chords of roundRecess. A solid soffit follows the
  // underside all the way to the back, even in an oblique view.
  let u=x-radius, v=spring;
  for (let j=1;j<=16;j++) {
    const angle=j*Math.PI/16;
    const r=x-radius*Math.cos(angle), h=spring+rise*Math.sin(angle);
    const w=Math.hypot(r-u,h-v), t=Math.atan2(h-v,r-u);
    const segment=(z,span,y,color)=>p.radial((u+r)/2,(v+h)/2,z,w+.081,y,span,t,color);
    segment(-depth*.5,depth+.03,.25,shade);
    segment(.136,.27,.438,trim);
    if (p.fine) segment(.297,.094,.118,cream);
    u=r;
    v=h;
  }
}

export function brattle(b,ctx,f,arch,garden) {
  const {x,radius,rise,spring,depth}=arch;
  const {faces,floors:[base,upper],streets}=ctx;
  const left=.79, right=19.76, soffit=11.29;
  if (Math.abs(f.width-34.65)>.06 || Math.abs(f.reg.cut-24.35)>.07 ||
      x-radius<left+1 || x+radius>right-1 || !(radius>6 && radius<7) ||
      !(depth>4.6 && depth<6.8 && spring>upper+4 && rise>3) ||
      !supported(f,(left+right)/2,right-left+.59,.55,spring+rise+.51)) return;
  const p=ctx.brush(f), {box}=p;
  const stair=stairRun(b,f,faces,streets,[x+.3,6.32,3.42]);
  if (stair.run<2.43 || Math.abs(stair.x-x)+stair.width/2>3.53) return;
  stair.flight=stairs(p,stair.x,stair.width,0,base,stair.run,umber,false,[]);
  if (!stair.flight) return;

  const lower=recess(faces,f,left,right,soffit,depth);
  const shell=roundRecess(lower,f,x,radius,spring,depth,rise,soffit);
  const center=(left+right)/2, span=right-left;
  // Finish both reveals and close the top and bottom of each gallery.
  for (const edge of [left,right]) box(edge,.33,-depth/2,.27,soffit-.33,depth+.06,umber);
  box(center,-.28,-depth/2,span+.06,base+.26,depth+.17,shade);
  box(center,base-.18,-depth/2,span+.21,.18,depth+.54,trim);
  box(center,soffit,-depth/2,span+.06,upper-soffit,depth+.13,umber);
  box(x,spring+rise-.048,-depth/2,radius*2,.144,depth,shade);
  for (const s of [-1,1]) {
    const at=x+s*radius;
    box(at,upper,-depth/2,.27,spring-upper+.152,depth+.09,umber);
    box(at,upper,.131,.401,spring-upper+.011,.335,trim);
    box(at, spring-.272,.23,.88,.292,.441,cream);
    box(at,spring-.47,.133,.636,.218,.312,trim);
  }
  architrave(p,arch);
  // The paired posts stop on square plinths, lined up with the upper
  // balustrade. The front door and sidelights are on the recessed wall.
  const a=x-4.32, c=x+4.32;
  for (const at of [a,c]) {
    box(at,base,-.21,1.23,2.31,1.31,umber);
    box(at,base+.163,.462,.901,1.81,.113,trim);
    box(at,base+2.14,-.208,1.54,.182,1.48,cream);
    column({...p,turned:true},at,-.21,base+2.32,soffit,.62,cream);
  }
  door(p,x,base,-depth,3.61,p.accent,true);
  if (!sideLights(p,x,base,6.36,3.61,-depth) ||
      !windowGroup(p,16.51,base,3.48,1,{sill:.87,h:6.39,z:-depth}) ||
      !windowGroup(p,x,upper,4.06,1,{sill:.61,h:6.05,z:-depth,pattern:"three"})) return;
  box(x,spring+rise-1.71,-depth*.52,.048,1.76,.048,shade);
  box(x,spring+rise-1.85,-depth*.52,.79,.17,.79,umber);
  p.lamp(x,spring+rise-2.14,-depth*.52,.391,.284,.39);

  const l=.38, r=18.34;
  for (const at of [l,a,c,r]) {
    box(at,upper,.448,.619,2.59,.741,cream);
    box(at,upper,.45,.673,.33,.798,trim);
  }
  for (const [i,j] of [[l,a],[a,c],[c,r]]) rail(p,i,j,.448,upper,false,cream,2.58);
  box((l+r)/2,upper+2.57,.448,r-l+.91,.119,.452,umber);
  box((l+r)/2,upper-.474,.326,r-l+1.39,.436,1.22,umber);
  box((l+r)/2,upper-.597,.431,r-l+1.54,.132,1.34,cream);
  box((l+r)/2,soffit-.23,.342,r-l+1.3,.258,1.061,shade);
  for (const at of [l+.18,r-.18]) {
    box(at,soffit-1.13,.36,1.448,.928,1.3,umber);
    box(at,soffit-2.29,.231,1.17,1.321,.65,shade);
  }
  // The spaced blocks beneath the eave continue past the porch
  // and above the two-storey bay.
  box(f.width/2,23.59,.178,f.width+.21,.403,.445,shade);
  if (p.fine) for (let i=0;i<18;i++)
    box(.78+i*(f.width-1.56)/17,23.36,.264,.295,.335,.511,trim);
  return {frame:f,stair,shell,walk:{x:9.84,width:6.09,run:stair.run,garden,verge:.49}};
}
