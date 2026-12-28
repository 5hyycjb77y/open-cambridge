// An opening is one framed group. Paired and tripled sash share both the
// outside casing and the view into a room. All offsets are local feet.
import { HOME } from "../rooms.js";
import { flight } from "./grade.mjs";

const shade = 0x3f3936, shadow = 0x272628, brass = 0xc19859;
export function fits(width, count, bay, gap) {
  return count > 0 && count <= Math.floor((width + gap) / (bay + gap));
}

export function windowGroup(p, x, floor, w, count, {
  sill = 2.1, h = 5.25, z = 0, pattern = p.pattern, trim = p.trim, sash = p.sash,
  glass = 0x2f4657, shutters,
} = {}) {
  const { box, fine } = p;
  const gap = .28, edge = .26, inner = w - 2*edge;
  if (!fits(inner, count, 1.18, gap) || h < 1.6) return false;
  const y = floor + sill, pitch = (inner + gap)/count;
  const parlor = pattern==="parlor" && count===3 && w>=7.4;
  // Three double-hung sash share one casing at 37 Huron. The wider
  // middle sash has three upper lights and each flanking one has two.
  const triplet = pattern==="triplet" && count===3 && w>=7.4;
  const room = [w + 3, Math.max(8.5, sill + h + .7), (p.row % 997) * 3.7 + x + floor*2.4, HOME];
  if (pattern==="roundHead") {
    if (count!==1 || h-w*.5<2.6) return false;
    // The casing of the rectangular sash hides the lower semicircle.
    h-=w*.5;
    const span=w-.38;
    p.oval(x,y+h-span*.5,z+.077,span,span,trim,glass,room,[0,sill+h,span,span]);
    box(x,y+h,z+.118,.068,span*.49,.09,sash);
  }
  box(x, y, z+.045, w, h, .17, trim);
  box(x, y+.13, z+.134, w-.29, h-.29, .039, shade);
  box(x, y-.11, z+.14, w+.25, .2, .44, trim);
  box(x, y+h-.085, z+.14, w+.18, .21, .37, trim);
  if (fine) {
    box(x, y-.28, z+.085, w-.08, .18, .21, trim);
    box(x, y+h+.11, z+.09, w+.31, .12, .35, trim);
  }
  if (shutters) for (const side of [-1,1]) {
    const a=x+side*(w*.5+.6);
    box(a,y+.06,z+.089,1.05,h-.09,.168,shutters);
    if (fine) {
      for (const t of [.03,.49,.94]) box(a,y+h*t,z+.18,1.04,.158,.1,shutters);
      for (let b=.32;b<h-.4;b+=.216)
        box(a,y+b,z+.197,.87,.076,.092,shutters,0,-.52);
    }
  }
  let at=-inner*.5;
  for (let i = 0; i < count; i++) {
    const pane=parlor ? (inner-2*gap)*(i===1 ? .58 : .21) :
      triplet ? (inner-2*gap)*(i===1 ? .48 : .26) : pitch-gap;
    const dx=at+pane*.5, a=x+dx;
    if (i) box(x+at-gap*.5, y+.05, z+.176, gap-.045, h-.125, .21, trim);
    at+=pane+gap;
    const light = pane - .14, full = h-.56;
    box(a, y+.2, z+.17, pane+.075, h-.4, .085, sash);
    const slider = pattern === "picture" || pattern==="hopper" || (parlor && i!==1);
    const half = slider ? full : (full - .12)*.5;
    for (let j = 0; j < (slider ? 1 : 2); j++) {
      const base = .28 + (half+.12)*j;
      p.glass(a, y+base, z+.222+.012*j, light, half, glass, room, [dx, sill+base+half/2, light, half]);
      if (fine && (pattern==="two" || (j && triplet && i!==1)))
        box(a,y+base,z+.259,.05,half,.052,sash);
      if (fine && (pattern === "six" || pattern==="hopper" || (j && (pattern === "three" || triplet && i===1)))) {
        for (const k of [-1,1]) box(a+k*light/6, y+base, z+.259, .05, half, .052, sash);
        if (pattern === "six") box(a, y+base+half/2-.025, z+.261, light, .05, .054, sash);
      }
    }
    if (!slider) box(a, y+h/2-.055, z+.225, pane+.052, .12, .11, sash);
  }
  return true;
}

export function sideLights(p, x, base, span, doorWidth, z=0) {
  const w=(span-doorWidth)/2-.44;
  if (w<.58 || w>2.41) return false;
  const room=[span+2.5,9.4,p.row%793+x+base*2,HOME];
  for (const s of [-1,1]) {
    const dx=s*(doorWidth+w+.13)/2, a=x+dx;
    p.box(a,base,z+.11,w+.37,7.24,.2,p.trim);
    p.box(a,base+3.09,z+.214,w+.072,3.58,.08,shade);
    p.glass(a,base+3.16,z+.272,w-.056,3.43,0x364959,room,[dx,4.875,w-.056,3.43]);
    for (const h of [4.26,5.46]) p.box(a,base+h,z+.289,w,.072,.09,p.trim);
    p.box(a,base+2.97,z+.17,w+.24,.17,.376,p.trim);
  }
  return true;
}

export function door(p, x, base, z, width = 3.3, paint = p.accent, lite = true) {
  const { box, trim, fine } = p;
  const w = width - .53;
  box(x, base-.06, z+.075, width, 7.38, .23, trim);
  box(x, base+.025, z+.194, w+.14, 7.02, .09, shadow);
  box(x, base+.09, z+.24, w, 6.88, .095, paint);
  box(x, base-.08, z+.26, width+.08, .16, .56, 0x978b78);
  box(x, base+7.18, z+.2, width+.18, .19, .34, trim);
  if (lite==="fan") {
    const span=w-.91, y=base+5.35, room=[7.45,8.7,p.row%793+x+base*2,HOME];
    // oval takes the bottom of the disc. Centre it on the horizontal
    // rail so only the upper semicircle shows below the door head.
    p.oval(x,y-span/2,.369+z,span,span,0x6d5449,0x354958,room,[0,5.35,span,span]);
    // The upper half is glass. A solid raised door panel covers the rest.
    box(x,y-span*.54-.13,z+.412,span+.28,span*.54+.14,.097,paint);
    box(x,y-.03,z+.422,span+.19,.087,.106,paint);
    box(x,y,z+.402,.058,span/2,.069,paint);
  } else if (lite==="arched") {
    const span=w-.88, low=3.32, head=5.49, h=head-low;
    const room=[7.45,8.7,p.row%793+x+base*2,HOME];
    p.oval(x,base+head-span/2,z+.331,span,span,paint,0x354958,
      room,[0,head,span,span]);
    box(x,base+low-.07,z+.352,span+.22,h+.076,.038,paint);
    p.glass(x,base+low,z+.383,span,h,0x364959,room,[0,low+h/2,span,h]);
    for (const s of [-1,1]) box(x+s*span/6,base+low,z+.415,.068,h+span*.44,.06,paint);
    for (const t of [.5,1]) box(x,base+low+t*h,z+.416,span,.07,.066,paint);
  } else if (lite==="french") {
    const span=w-.66, h=5.7, low=1.02;
    p.glass(x,base+low,z+.35,span,h,0x364959,
      [7.45,8.7,p.row%793+x+base*2,HOME],[0,low+h/2,span,h]);
    for (const s of [-1,1]) box(x+s*span/6,base+low,z+.371,.071,h,.062,paint);
    for (let j=1;j<5;j++) box(x,base+low+j*h/5,z+.375,span,.07,.069,paint);
  } else if (lite==="oval") {
    const h=3.38, span=w-.98;
    p.oval(x,base+3.11,z+.367,span,h,0x9b815b,0x344551,
      [7.45,8.7,p.row%793+x+base*2,HOME],[0,3.11+h/2,span,h]);
  } else if (lite) {
    const h = 2.9, low = 3.46, span = w-.78;
    box(x, base+low-.09, z+.302, span+.17, h+.18, .075, shade);
    p.glass(x, base+low, z+.35, span, h, 0x344551,
      [7.45, 8.7, p.row%793 + x + base*2, HOME], [0, low+h/2, span, h]);
    if (fine) {
      box(x, base+low, z+.377, .065, h, .062, paint);
      box(x, base+low+h*.66, z+.38, span, .066, .075, paint);
    }
  }
  if (fine) {
    const panels=lite==="french" ? [] : lite==="fan" ? [.53,3.41] : lite ? [.53] : [.53,3.6];
    for (const s of [-1,1]) for (const y of panels) {
      const h=lite==="fan" && y>3 ? 1.54 : 2.38;
      const d=lite==="fan" && y>3 ? .478 : .299;
      const a = x+s*w*.211, panel = w*.34;
      box(a, base+y, z+d, panel, h, .032, shade);
      box(a, base+y+.061, z+d+.021, panel-.106, h-.1, .062, paint);
    }
    const at = x + w*.401;
    box(at, base+2.92, z+.309, .15, .48, .055, brass);
    box(at, base+3.03, z+.41, .155, .14, .23, brass);
  }
}

export function sconce(p, x, y, z) {
  const iron = 0x403d3b;
  p.box(x,y-.41,z+.115,.3,.89,.251,iron);
  p.box(x,y-.385,z+.36,.427,.12,.462,iron);
  p.box(x,y+.294,z+.36,.481,.146,.51,iron);
  p.lamp(x,y-.277,z+.36,.346,.58,.336);
  if (p.fine) {
    p.box(x,y+.43,z+.36,.266,.075,.32,iron);
    for (const side of [-1,1]) p.box(x+side*.166,y-.294,z+.544,.038,.628,.044,iron);
  }
}

export function column({ box, trim, fine, shaft, turned }, x, depth, base, top, w, paint = trim) {
  const h = top - base;
  if (turned && h>6) {
    shaft(x,base+.3,depth,w,h-.5,paint);
    shaft(x,base+.36,depth,w+.168,.22,paint);
    shaft(x,top-.49,depth,w+.19,.28,paint);
    if (fine) shaft(x,top-.65,depth,w+.047,.19,paint);
  } else box(x, base, depth, w, h, w, paint);
  box(x, base, depth, w+.225, .38, w+.225, paint);
  box(x, top-.26, depth, w+.23, .26, w+.23, paint);
  if (!fine || (turned && h>6)) return;
  box(x, base+.39, depth, w+.13, .12, w+.13, paint);
  box(x, top-.52, depth, w+.117, .2, w+.117, paint);
}

// A picket run may point across the facade or along its return. The rail
// seats are inset from the deck edge, with an actual gap above the floor.
export function rail(p, a, b, z, base, side = false, paint = p.rail, h = 2.89) {
  if (b - a < .45) return;
  const width = b - a, mid = (a+b)*.5;
  const bar = (x, bottom, w, height, d, c) => side ?
    p.box(z, base+bottom, x, d, height, w, c) : p.box(x, base+bottom, z, w, height, d, c);
  bar(mid, h-.157, width, .157, .249, paint);
  bar(mid, .26, width, .111, .141, paint);
  const n = Math.floor(width / (p.fine ? .445 : .63));
  for (let i = 1; i <= n; i++)
    bar(a+width*i/(n+1), .33, .088, h-.43, .1, paint);
}

export function latticework(p, start, end, floor, ceiling, z) {
  for (const s of [-1,1]) for (let y=floor-(end-start); y<ceiling; y+=.81) {
    const a=Math.max(0,floor-y), d=Math.min(end-start,ceiling-y);
    if (d-a<.1) continue;
    const t=(d+a)/2;
    p.box(s>0?start+t:end-t,y+t-.045,z+s*.04,d-a,.107,.084,p.trim,s);
  }
}

// The front of each tread has a small overhanging nosing. The rake on
// each side is the actual rise/run, including any shortened last flight.
export function stairs(p, center, width, z, base, run, paint = p.rail, divider = false, rails) {
  const { box, fine } = p;
  if (run < .53 || width < (p.narrowFlight ? 2.15 : 2.5) || base < .4) return false;
  const ground=p.ground?.(center,z+run) ?? 0;
  const layout=flight(base,ground,run);
  if (!layout) return false;
  const {count:n,tread,rise}=layout, iron=p.iron;
  const foot=Math.min(-.11,ground-.27);
  for (let i = 0; i < n; i++) {
    const y = base-(i+1)*rise, d = z + (i+.5)*tread;
    box(center, foot, d, width, y-foot-.01, tread+.005, p.riser);
    box(center, y-.11, d+.04, width+.07, .115, tread+.07, p.tread);
  }
  const h = 2.81, pitch = -rise/tread, post = iron ? .122 : .293;
  for (const s of rails ?? (divider ? [-1,0,1] : [-1,1])) {
    const x = center+s*(width*.5-.149);
    for (const [d,b] of [[z,base],[z+run-.1,ground+rise]]) {
      box(x, b-.11, d, post, h+.4, post, paint);
      if (!iron) box(x, b+h+.26, d, post+.13, .12, post+.13, paint);
    }
    const ht = base + pitch*run/2;
    box(x, ht+h-.07, z+run/2, iron ? .118 : .202, .144, run+.15, paint, 0, pitch);
    if (!iron) box(x, ht-rise-.15, z+run/2, .193, .46, run, p.riser, 0, pitch);
    if (fine || n >= 4) {
      const per = iron || !fine ? 1 : 2;
      for (let i = 1; i < n*per; i++) {
        const d = tread*i/per, bottom = base - (1 + Math.floor(i/per))*rise;
        box(x, bottom-.05, z+d, iron ? .064 : .09, base+d*pitch+h-bottom+.025, .092, paint);
      }
    }
  }
  return { ...layout,ground };
}
