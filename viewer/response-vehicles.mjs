// Original illustrative designs, in feet. The front is +z before the
// ordinary vehicle builder maps the local coordinates into scene space.
import { fleetGeometry, PAINT_MARK } from "./vehicles.js";

const white = 0xe9e9e4, navy = 0x182f54, gold = 0xe4c364, ink = 0x182129,
  silver = 0x9ba7ad, rim = 0xd7deda, steel = 0x636e74, red = 0xb02224,
  lens = 0xffefca, tail = 0xb53428, amber = 0xef9f2a, glass = 0x243e4a;
const directions = [-1,1];
// Unique material IDs for the two banks on light bars and side repeaters.
const ruby = [0xf32834, 0xf42834], blue = [0x2683fc, 0x2783fc];
export const signalPart = new Map([[ruby[0],5], [ruby[1],6], [blue[0],5], [blue[1],6]]);

// Tiny painted letters made of horizontal strokes. They share the shell's
// draw and depth fade, without a font, texture fetch or detached sign.
const type = {
  P: [6,5,6,4,4], O: [7,5,5,5,7], L: [4,4,4,4,7], I: [7,2,2,2,7],
  C: [7,4,4,4,7], E: [7,4,6,4,7], F: [7,4,6,4,4], R: [6,5,6,5,5],
  M: [17,27,21,17,17], S: [7,4,7,1,7],
};
function label(g, text, x, y, z, size, color) {
  const width = ch => ch === "M" ? 5 : 3;
  const step = size / 5 * Math.sign(x);
  let left = z - ([...text].reduce((n,ch) => n+width(ch)+1,0)-1)*step/2;
  for (const ch of text) {
    const n = width(ch);
    for (const [row,bits] of type[ch].entries()) {
      let start = -1;
      for (let j = 0; j <= n; j++) {
        if (j < n && (bits & (1 << (n-j-1)))) {
          if (start < 0) start = j;
        } else if (start >= 0) {
          g.side(x, y + (2-row)*size/5, left + (start+j)*step/2, size/5, Math.abs(step)*(j-start), color);
          start = -1;
        }
      }
    }
    left += step*(n+1);
  }
}

function lightbar(g, y, z, width, colors) {
  g.box(0,y-.13,z,width+.06,.12,1.11,ink);
  for (let i=0; i<8; i++) {
    const x = (i-3.5)*width/8;
    g.box(x,y+.04,z,width/8-.04,.24,1.03,i===3 || i===4 ? rim : colors[+(i>3)]);
  }
}

function cruiser(g) {
  lightbar(g,5.95,.35,4.24,blue);
  const { box, face, tube, side, end } = g;
  box(0,5.72,-4.1,.45,.14,.64,ink);
  tube([0,5.75,-4.1],[0,6.95,-4.35],.026,ink,5);
  for (const [i,s] of directions.entries()) {
    side(s*3.082,2.31,0,1.06,8.62,navy);
    for (const h of [1.71,2.91]) side(s*3.085,h,0,.074,8.62,gold);
    label(g,"POLICE",s*3.092,2.32,-.4,.79,white);
    const patch = (y,z) => [s*3.095,y,z];
    face(gold, patch(2.76,1.99),patch(2.76,2.72),patch(2.14,2.66),patch(2.14,2.06));
    face(gold,patch(2.14,2.06),patch(2.14,2.66),patch(1.9,2.36));
    side(s*3.106,2.42,2.36,.34,.38,navy);
    end(7.756,.82*s,2.39,.55,.21,blue[i]);
    end(-7.756,.75*s,2.16,.61,.18,blue[i]);
    box(1.26*s,1.72,7.78,.17,1.73,.31,ink);
    tube([s*2.91,3.68,3.88],[s*3.29,4.27,3.99],.054,ink);
    tube([s*3.29,4.27,3.87],[s*3.29,4.27,4.12],.18,steel,9,.18,true);
  }
  box(0,1.37,7.89,3.24,.23,.13,ink);
}

function rescue(g, wheel, engine) {
  const {box, end, side, face, tube} = g;
  const half = engine ? 12.5 : 10, width = engine ? 4.04 : 3.75;
  const roof = engine ? 9.64 : 9.25, z = engine ? 1.6 : -1.05;
  const body = PAINT_MARK, front = half-.48;
  const cab = engine ? 3.93 : 3.31, upper = engine ? 9.37 : 7.44;
  const screen = engine ? front : front-3.6, base = engine ? 5.34 : 4.06;
  const paint = engine ? white : red;
  const grille = engine ? 3.92 : 3.32;
  const r = engine ? 1.57 : 1.31;
  box(0,1.45,0,width*1.82,.85,half*1.91,ink);
  // Pump body or patient compartment, cab, rolled roof and front bumper.
  box(0,(roof+2.48)/2,(-half+.55+z)/2,width*2,roof-2.48,half-.55+z,body);
  box(0,(2.48+base)/2,(front+z)/2,cab*2,base-2.48,front-z,body);
  box(0,base+.06,(screen+z)/2,cab*2,.19,screen-z,paint);
  box(0,upper, (screen+z-1)/2,2*cab-.12,.34,screen-z-1,white);
  box(0,1.69,half-.32,2*cab+.11,.64,.61,silver);
  box(0,1.59,-half+.28,width*2+.1,.38,.52,steel);
  const y = upper-.1, slope = screen-1;
  const point = (s,h,at) => [s*(cab-.13),h,at];
  face(glass,point(-1,base,screen),point(1,base,screen),point(1,y,slope),point(-1,y,slope));
  tube([0,base,screen+.02],[0,y,slope+.02],.081,ink);
  box(0,(base+y)/2,z+.16,2*cab,y-base,.33,white);
  end(front+.036,0,base-1.41,grille,2.03,ink);
  for (let i=0;i<8;i++) end(front+.055,0,base-.54-i*.247,grille-.07,.097,rim);
  lightbar(g,upper+.41,screen-1.91,2*cab-.56,ruby);
  for (const [i,s] of directions.entries()) {
    const x = width*s, a = cab*s;
    const post = (at,b=at) => tube(point(s,base,at),point(s,y,b),.129,white,6);
    face(0x344f60,point(s,base,z),point(s,base,screen),point(s,y,slope),point(s,y,z));
    post(screen,slope);
    post(z+.43);
    if (engine) post(z+4.45);
    side(a+s*.024,base-.43,(screen+z)/2,.39,screen-z,paint);
    box(a,base-.88,z+.95,.14,.12,.66,ink);
    if (engine) box(a,base-.88,z+5,.14,.12,.66,ink);
    tube([a,base,screen-.6],[a+s*.56,base+1.15,screen-.4],.073,ink);
    box(a+s*.56,base+1.26,screen-.4,.38,1.12,.43,ink);
    end(screen-.63,a+s*.56,base+1.26,.29,.98,silver);
    tube([0,base+.28,screen-.016],point(.9*s,base+.63,screen-.125),.042,ink);
    end(front+.07,a*.75,base-.82,1.18,.64,lens);
    end(front+.08,a*.75,base-1.54,1.12,.29,ruby[i]);
    end(front+.08,a*.75,base-.35,1.14,.15,amber);
    side(x+s*.018,roof-.5,z-1,.42,1.39,ruby[i]);
    side(x+s*.018,roof-.5,-half+1.65,.42,1.39,ruby[1-i]);
    side(x+s*.018,roof-1.08,(z-half+.55)/2,.11,half+z-.56,paint);
    end(-half+.52,s*(width-.42),roof-.58,.58,.66,ruby[i]);
    end(-half+.52,s*(width-.42),3.1,.47,.69,tail);
    end(-half+.52,s*(width-.42),3.71,.47,.28,amber);
    // Cab door gaps, step and fender lips above each rolling tyre.
    for (const at of (engine ? [z+.48, z+4.45, screen-.57] : [z+.48, screen-.57])) {
      side(a+s*.033,(base+2.56)/2,at,base-2.56,.048,steel);
    }
    for (const station of [half*.585, -half*.566]) {
      wheel((station>0 ? cab : width)*s+s*.12,r,station,s);
      const panel = (station > 0 ? cab : width)*s;
      box(panel,r*2+.1,station,.44,.16,2*r+.55,silver);
      for (const dir of directions) {
        const arch = (dy,dz) => [panel+s*.14, r+dy, station+dz*dir];
        tube(arch(r+.1,r+.23),arch(.13,r+.43),.081,silver,5);
      }
    }
    box(a,1.84,2.66,.35,.21,engine ? 5.03 : 2.98,silver);
    for (const h of [2.45,roof-.12]) tube([x,h,-half+.55],[x,h,z],.076,rim,6);
    if (engine) {
      // Roll-up equipment lockers, pump controls, couplings and a roof ladder.
      for (const [at,len] of [[-9.94,3.62],[-5.98,3.91],[-2.79,2.23]]) {
        side(x+s*.021,5.28,at,3.15,len,silver);
        for (let k=0;k<11;k++) side(x+s*.043,3.84+.276*k,at,.055,len-.04,steel);
        side(x+s*.069,4.13,at,.149,len*.52,ink);
      }
      side(x+s*.02,5.07,-.05,4.5,2.88,ink);
      for (let j=0;j<3;j++) for (const h of [4.16,5.56,6.4]) {
        const at = -.92+.87*j, big = h<5;
        tube([x,h,at],[x+s*.19,h,at],big ? .35 : .24,silver,10,big ? .35 : .24,true);
        tube([x+s*.2,h,at],[x+s*.26,h,at],big ? .23 : .175,big ? red : white,8,big ? .23 : .175,true);
      }
      label(g,"FIRE",x+s*.034,7.77,-5.99,1.02,gold);
      for (const d of [1.71,3.36]) box(s*d,roof+.34,-5.31,.13,.27,12.6,rim);
      for (let j=0;j<14;j++) box(s*2.55,roof+.34,-11.37+.92*j,1.72,.13,.11,silver);
      for (let k=0;k<3;k++) tube([s*(.2+k*.43),roof+.24,-11.7],[s*(.2+k*.43),roof+.24,.84],.225,0xb58552,8,.225,true);
    } else {
      for (const at of [-4.42, -1.29]) side(x+s*.042,5.66,at,6.02,.048,steel);
      side(x+s*.045,5.79,-2.95,.14,.64,ink);
      side(x+s*.043,7.22,-2.9,1.62,2.33,ink);
      side(x+s*.047,7.22,-2.9,1.4,2.11,glass);
      side(x+s*.024,4.7,-5.28,.82,8.39,red);
      side(x+s*.026,5.33,-5.28,.24,8.39,navy);
      label(g,"EMS",x+s*.04,6.93,-6.84,1.5,navy);
      end(z+.025,s*2.37,roof-.75,1.77,.43,ruby[i]);
      end(-half+.524,s*1.36,5.47,2.65,5.89,steel);
      end(-half+.51,s*1.36,5.47,2.55,5.76,white);
      end(-half+.49,s*1.36,6.69,1.84,1.91,glass);
      end(-half+.46,s*1.36,4.69,2.54,.82,red);
      end(-half+.44,s*.37,4.2,.14,.71,ink);
    }
    // Rear hazard chevrons.
    for (let n=0;n<(engine?6:1);n++) {
      const h = 2.07+n*1.02;
      const p = (u,v) => [s*u,h+v,-half+.418];
      face(0xf5ce43,p(.02,0),p(width-.81,.91),p(width-.81,1.37),p(.02,.46));
    }
  }
}

export function responderGeometry(role) {
  return fleetGeometry((g, wheel, suv) => {
    if (role === "police") {
      suv();
      cruiser(g);
    } else rescue(g, wheel, role === "fire");
  });
}
