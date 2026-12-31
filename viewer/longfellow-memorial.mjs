// Memorial terrace at the head of the lower lawn. All ornament, figures,
// projections and the profile of the portrait are illustrative.
import * as T from "three";
import { batch, canvasOf, panel } from "./place-kit.mjs";

const stone = 0xe2d2b9, shadow = 0xc5b498, pale = 0xefe2ca, edge = 0xaca58f;
const circle = 2*Math.PI;

// A repeat of fieldstone. Bisect the gaps between a jittered grid of
// centres, then round off each corner and leave a narrow mortar joint.
function fieldstone(c,w,h) {
  let seed = 723;
  const rand = () => (seed = (seed*16807)%2147483647)/2147483647;
  const rows = 9, cols = 8, centers = Array.from({length:rows*cols},()=>[rand()*.79,rand()*.79]);
  const center = (i,j) => {
    const [u,v] = centers[(i+cols)%cols+cols*((j+rows)%rows)];
    return [(u+i)*w/cols,(v+j)*h/rows];
  };
  c.fillStyle = "#aaa491";
  c.fillRect(0,0,w,h);
  for (let j=-1; j<=rows; j++) for (let i=-1; i<=cols; i++) {
    const [x,y] = center(i,j);
    let ring = [[-80,-80],[80,-80],[80,80],[-80,80]];
    for (let k=i-2; k<=i+2; k++) for (let l=j-2; l<=j+2; l++) {
      if (i===k && j===l) continue;
      const [u,v] = center(k,l);
      const test = ([a,b]) => (a-(u-x)*.5)*(u-x)+(b-(v-y)*.5)*(v-y);
      const next = [];
      for (let n=0; n<ring.length; n++) {
        const A=ring[n], B=ring[(n+1)%ring.length], a=test(A), b=test(B);
        if (a<=0) next.push(A);
        if (a<=0 !== (b<=0)) next.push(A.map((p,d)=>p+(B[d]-p)*a/(a-b)));
      }
      ring = next;
    }
    const tone = ["#968d7b","#857f6e","#948e79","#7f7966","#9a937d","#8e866b"][(i*17+j*79+5000)%6];
    c.save();
    c.translate(x,y);
    c.scale(.91,.915);
    c.lineWidth = 2.8;
    c.strokeStyle = "#595649";
    const fill = c.createLinearGradient(0,-33,0,32);
    fill.addColorStop(0,"#d1cab4");
    fill.addColorStop(.28,tone);
    fill.addColorStop(.7,tone);
    fill.addColorStop(1,"#5d5a4f");
    c.fillStyle = fill;
    c.beginPath();
    for (let k=0; k<=ring.length; k++) {
      const [a,b] = ring[k%ring.length], [d,e] = ring[(k+1)%ring.length];
      if (!k) c.moveTo((a+d)/2,(b+e)/2);
      else c.quadraticCurveTo(a,b,(a+d)/2,(b+e)/2);
    }
    c.fill();
    c.stroke();
    c.restore();
  }
  for (let i=0; i<5100; i++) {
    c.fillStyle = ["#e9dbb444","#403e3255","#83833766"][i%3];
    c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3);
  }
}

// Low relief in two groups flanking the bronze portrait. Drawn by hand
// with light and shade along the outlines of robes, hands and garlands.
function relief(c,w,h) {
  c.scale(w/1000,h/700);
  const bed = c.createLinearGradient(0,0,0,700);
  bed.addColorStop(0,"#bfae95");
  bed.addColorStop(.15,"#e1d1b5");
  bed.addColorStop(.85,"#e6d7be");
  bed.addColorStop(1,"#cebea6");
  c.fillStyle = bed;
  c.fillRect(0,0,1000,700);
  c.lineJoin = c.lineCap = "round";
  function carve(d,solid=false,width=3) {
    for (const [dx,dy,ink] of [[-2,-3,"#aa967a"],[1,2,"#f1e6ce"]]) {
      c.save();
      c.translate(dx,dy);
      c.strokeStyle=ink;
      c.lineWidth=width;
      const p = new Path2D(d);
      if (solid) {
        c.fillStyle="#e0d0b5";
        c.fill(p);
      }
      c.stroke(p);
      c.restore();
    }
  }
  for (const [index,x] of [81,208,350,662,789,919].entries()) {
    c.save();
    c.translate(x,595);
    c.scale(x<500?1:-1,[.96,1,.92,.98,.95,1.02][index]);
    const robe = index%3;
    carve("M -36 -388 Q -4 -407 -3 -438 Q 28 -441 29 -392 L 57 -367 L 45 -271 Q 35 -215 64 -126 L 73 -14 L 24 -13 L 33 -1 L -73 -1 Q -37 -206 -52 -255 L -66 -337 Q -65 -370 -36 -388 Z",true);
    carve("M -25 -397 Q -65 -456 -15 -476 Q 7 -487 34 -459 L 34 -439 L 45 -421 L 34 -420 Q 33 -397 12 -398 L 8 -369 Z",true);
    carve("M -31 -417 Q -18 -447 3 -441 Q 24 -453 30 -457 M 16 -432 L 27 -435 M 26 -409 L 32 -411");
    if (robe===0) carve("M -45 -457 Q -8 -529 34 -460 Q 20 -451 -39 -439 Z M -46 -443 Q -20 -460 43 -459",true);
    if (robe===1) carve("M -49 -355 Q -105 -459 -22 -487 Q 26 -502 28 -460 M -34 -350 Q -72 -417 -47 -458");
    if (robe===2) carve("M -74 -398 Q -17 -421 -40 -506 Q 27 -445 68 -433 M -30 -388 L -19 -426");
    const y = [-325,-243,-356,-291,-367,-262][index];
    carve(`M -48 -351 Q -101 -279 -12 ${y+23} L 36 ${y-4} L 77 ${y-9} L 49 ${y+12} L -22 ${y+67} Q -91 ${y+30} -62 -331`,true);
    carve("M -28 -374 Q 3 -324 46 -338 M -36 -354 Q -3 -301 39 -318 M -45 -253 Q -23 -220 48 -260 M -44 -232 Q 5 -201 41 -242");
    for (let i=-2; i<=2; i++) carve(`M ${i*14} -201 Q ${i*22-12} -120 ${i*26} ${-12-Math.abs(i)*3}`,false,2);
    c.restore();
  }
  for (const side of [-1,1]) {
    c.save();
    c.translate(500,93);
    c.scale(side,1);
    carve("M 1 53 Q 85 15 2 -43");
    for (let j=0; j<8; j++) {
      const t = (j-3.5)*.34;
      c.save();
      c.translate(42*Math.cos(t),46*Math.sin(t));
      c.rotate(t);
      carve("M 0 0 Q 0 -11 16 -12 Q 12 1 0 0 Z",true,2);
      c.restore();
    }
    c.restore();
  }
  for (const y of [600,610,618]) carve(`M 0 ${y} L 1000 ${y}`);
}

// Cross sections of the jacket, chin, cheeks and brow. The dark bronze
// has a warmer polished edge on the raised folds and the hair.
function portrait(b,p) {
  const bronze = 0x41322c, deep = 0x2e2420, shine = 0x655042;
  const ring = (z,a,d,y) => Array.from({length:12},(_,i) => {
    const t = i*circle/12;
    return p(a*Math.cos(t),y+d*Math.sin(t),z);
  });
  let prev;
  for (const row of [[5.88,.69,.48,-3.91],[6.22,.91,.49,-3.98],[6.81,1.1,.61,-3.95],[7.05,.56,.49,-3.89],
                    [7.23,.35,.35,-3.96],[7.44,.45,.48,-4.09],[7.83,.5,.53,-4.04],[8.1,.49,.46,-4.01],[8.32,.32,.36,-4],[8.4,.1,.17,-4]]) {
    const curr = ring(...row);
    if (prev) b.loft(prev,curr,bronze);
    prev=curr;
  }
  function detail(x,y,z,a,d,h,color) {
    const loop = (f,k) => Array.from({length:7},(_,i)=>p(x+f*a*Math.cos(i*circle/7),y+f*d*Math.sin(i*circle/7),z+k*h));
    b.loft(loop(.25,-1),loop(1,0),color);
    b.loft(loop(1,0),loop(.38,1),color);
  }
  detail(0,-4.53,7.7,.106,.174,.22,shine);
  for (const side of [-1,1]) {
    detail(.204*side,-4.49,7.866,.16,.058,.061,shine);
    detail(.166*side,-4.495,7.785,.084,.031,.047,deep);
    detail(.49*side,-4.01,7.68,.105,.125,.17,shine);
    for (let i=0; i<6; i++) {
      const k = i*.31;
      detail(side*(.22+.26*Math.sin(k)),-4.23+.21*k,8.29-.36*k,.189,.23,.191, i%3 ? deep:bronze);
      detail(side*.32*Math.cos(k),-4.41-.045*k,7.54-.41*Math.sin(k),.143,.155,.206, i%2 ? bronze:deep);
    }
  }
  for (let i=0; i<5; i++) b.tube(p(-1+i*.27,-4.32,6.89),p(-.25+i*.22,-4.48,6.1),.066,i%2?deep:shine,.024,5);
}

export function memorial(group,b,{floor,crown,ground},point,across,up) {
  const p = (s,t,h) => point(s,t,floor+h);
  const block = (s,t,z,w,d,h,tone=stone) => b.block(p(s,t,z),across,w,d,h,tone);
  const rubble = batch(), uv=[];
  function wall(s,t,S,T0,a,z) {
    const w = Math.hypot(S-s,T0-t), dx = .76*(T0-t)/w, dy = -.76*(S-s)/w;
    for (const side of [-1,1]) {
      const at = (x,y,h) => point(x+dx*side,y+dy*side,h);
      const low = Math.min(ground(s,t),ground(S,T0))-1;
      rubble.quad([at(s,t,low),at(S,T0,low),at(S,T0,z),at(s,t,a)],0xffffff);
      uv.push(0,low/8,w/10,low/8,w/10,z/8,0,a/8);
    }
    for (const [x,y,h] of [[s,t,a],[S,T0,z]]) {
      const low = ground(x,y)-1;
      rubble.quad([point(x-dx,y-dy,low),point(x+dx,y+dy,low),point(x+dx,y+dy,h),point(x-dx,y-dy,h)],0xffffff);
      uv.push(0,low/8,.152,low/8,.152,h/8,0,h/8);
    }
    const top = d => [point(s-dx,t-dy,a+d),point(S-dx,T0-dy,z+d),point(S+dx,T0+dy,z+d),point(s+dx,t+dy,a+d)];
    b.loft(top(-.04),top(.33),0x918a77,edge);
  }
  const top = crown+.38, ledge = floor+.31;
  wall(-20.18,-.48,20.18,.48,top,top);
  for (const side of [-1,1]) {
    const x = 20*side;
    wall(x,-11,20.18*side,side*.48,ledge,top);
    wall(x,-33.7,x,-11,ledge,ledge);
    wall(x,-33.7,5.35*side,-33.7,floor-.32,floor-.32);
    wall(5.35*side,-36.7,5.35*side,-33.7,floor-1,ledge);
    // Two slab benches within the court, along City lines 7192 and 7193.
    const s = side<0 ? -14.78 : 14.26;
    for (const t of [-19.04,-14.21]) {
      block(s,t,0,1.38,1.08,.23,shadow);
      block(s,t,.23,1.2,.81,.84);
    }
    block(s,-16.61,1.07,1.65,6.85,.32,edge);
  }
  const mesh = rubble.mesh("Longfellow Park fieldstone walls");
  mesh.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  const map = canvasOf(512,512,fieldstone);
  if (map) {
    map.wrapS=map.wrapT=T.RepeatWrapping;
    mesh.material.map=map;
  } else mesh.material.color.set(0x89816d);
  group.add(mesh);
  block(0,-17,-.75,39.75,33.62,.75,0x999483);
  block(0,-1.99,0,12.61,3.25,1.82,shadow);
  block(0,-1.99,1.82,12.48,3.25,.29,pale);
  block(0,-1.89,2.11,11.74,2.42,8.55);
  block(0,-3.58,0,2.38,1.78,1.92,stone);
  block(0,-3.6,1.92,2.52,1.94,.23,pale);
  block(0,-3.81,2.15,1.94,1.48,3.49,stone);
  block(0,-3.97,5.64,1.52,1.12,.25,0x483933);
  for (const side of [-1,1]) {
    const x = 5.53*side;
    const column = (z,r,h,R,c) => b.tube(p(x,-3.16,z),p(x,-3.16,z+h),r,c,R,12);
    column(2.1,.55,.27,.48,pale);
    column(2.37,.431,7.24,.37,stone);
    for (const z of [2.4,9.41,9.53,10.01]) column(z,.46,.079,.47,pale);
    column(9.61,.39,.42,.58,shadow);
    for (let i=-2; i<=2; i++) b.tube(p(x+i*.11,-3.53,9.55),p(x+i*.21,-3.63,10),.075,stone,.095,6);
    block(x,-3.12,10,1.23,1.23,.31,stone);
  }
  const cornice = (z,H,w,d,tone) => {
    const band = (i,h) => {
      const a = i/18, s = w*(a-.5), rise = .42*(1-Math.cos(a*circle));
      return [p(s,-2-d*.5,z+h+rise),p(s,-2+d*.5,z+h+rise)];
    };
    for (let i=0; i<18; i++) {
      const span = h => [...band(i,h),...band(i+1,h).reverse()];
      if (z===10.2) b.loft(span(0).map(([x,y])=>[x,y,floor+10.15]),span(0),stone);
      b.loft(span(0),span(H),tone,pale);
    }
  };
  cornice(10.2,.57,12.15,3.23,shadow);
  cornice(10.76,.26,12.6,3.62,stone);
  cornice(11.01,.15,12.92,3.76,pale);
  group.add(panel("Longfellow Park marble relief",p(0,-3.117,6.19),up.map(v=>-v),10.6,8.03,[1000,700],relief));
  portrait(b,p);
}
