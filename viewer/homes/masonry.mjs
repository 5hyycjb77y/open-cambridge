// Stone and brick details in a vertical wall frame, in survey feet.
// The arc starts at the crown. Width is the chord at the spring line.
import { HOME } from "../rooms.js";

export function arch(p,x,y,z,width,rise,depth,band,paint,joints) {
  const r=width*width/(8*rise)+rise/2, angle=Math.asin(width/(2*r));
  const span=2*angle*(r+band/2);
  const n=Math.ceil(span/(p.fine ? .41 : .67));
  const delta=angle*2/n;
  for (let i=0;i<n;i++) {
    const a=(i+.5)*delta-angle;
    const segment=(d,h,b,w,color)=>{
      const at=r+d+h/2;
      p.radial(x+at*Math.sin(a),y+rise-r+at*Math.cos(a),z+b*.5,
        w,h,b,-a,color);
    };
    segment(0,band,depth,2*(r+band)*Math.tan(delta/2)+.009,paint);
    if (joints && p.fine)
      segment(.109,band-.215,depth+.041,.65*span/n,joints);
  }
}

export function masonryWindow(p,x,y,w,h,{z=0,head,stone=p.trim,sash=p.sash,shadow=0x362c29}={}) {
  if (w<1.45 || h<1.6) return false;
  const { box,fine }=p, inner=w-.49, half=(h-.58)*.5;
  // Dark reveal and stone sill. Leave a narrow edge of the frame between
  // the glass and its shadow. The two sashes are on separate tracks.
  box(x,y,z+.045,w,h,.17,shadow);
  box(x,y+.07,z+.134,w-.17,h-.15,.039,sash);
  const room=[w+3,Math.max(9.7,h+3),x+2.17*y+p.row%997,HOME];
  for (let j=0;j<2;j++) {
    const low=.207+j*(half+.16);
    p.glass(x,y+low,z+.178+.036*j,inner,half,0x354554,room,[0,low+half/2+2.4,inner,half]);
  }
  box(x,y+.186+half,z+.222,w-.204,.12,.09,sash);
  box(x,y-.18,z+.142,w+.35,.212,.59,stone);
  if (fine) {
    box(x,y-.268,z+.088,w+.248,.088,.36,shadow);
    box(x,y-.071,z+.245,w+.404,.111,.494,stone);
    for (const sign of [-1,1])
      box(x+sign*(w*.5-.132),y+.082,z+.186,.107,h-.153,.146,sash);
  }
  if (head==="arch") {
    // The rectangular sash sits inside a shallow segmental brick arch.
    box(x,y+h-.08,z+.066,w,.415,.144,shadow);
    arch(p,x,y+h-.091,z-.038,w+.06,.313,.34,.76,stone,0xa97655);
  } else if (head!==false) {
    box(x,y+h-.02,z+.075,w+.355,.746,.331,stone);
    if (fine) box(x,y+h+.602,z+.115,w+.481,.13,.399,stone);
  }
  return true;
}
