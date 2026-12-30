// West Campus and the bend at Soldiers Field Road, in Walk feet. The
// stepped outlines and absolute elevations are simplified sections of
// Boston's June 2026 3D models. Window spacing, trim and paint are estimates.
import { front } from "./boston-fronts.mjs";
import { site } from "./boston-site.mjs";

// One interior point for each old shell, including the pieces of the shared
// dining hall and the four parts of the two Student Village towers.
export const westReplaced = [
  [-1519,-9098], [-1540,-8924], [-1553,-8973], [-1568,-9004],
  [-2038,-9278], [-2181,-9228], [-2242,-9286], [-2207,-8749],
  [-2703,-9177], [-1630,-6456], [-1815,-5784], [-1846,-4750],
];

const chalk = 0xe6e1d5, zinc = 0xa6aaab, charcoal = 0x485059, tile = 0x848587;
const red = 0xa05d48, plain = { windows:false, roof:tile };
const brick = { style:front.brick, bay:10, floor:11 };
const panes = { style:front.blue, glass:true, bay:5.4, floor:11 };
const ribbon = { ...panes, style:front.ribbon };

// Trim on a straight elevation, measured along its outside face. Set a
// strip slightly proud of the wall so it survives the long river views.
function elevation(h, [x,y], [u,v]) {
  const length = Math.hypot(u-x,v-y), c = (u-x)/length, s = (v-y)/length;
  const at = (d,t) => [x+c*d+s*t, y+s*d-c*t];
  return (a,b,lo,hi,color,t=.35) => h.strip(at(a,t),at(b,t),lo,hi,color);
}

// BU Housing gives 26 and 19 stories. TQNC9 resolves two offset slabs,
// their projecting glazed ends and the raised core between them.
function studentVillage(context) {
  const h = site(context,-1529,-9003,-.154);
  const { slab, trim, strip, surface, detailed } = h;
  const silver = 0xb1c3cc, steel = 0x718694, blue = 0x66889e;
  const lobby = [[-45,-54],[-41,-88],[-31,-128],[-22,-150],[69,-150],
    [69,-53],[55,-53],[55,14],[4,14],[4,103],[-54,103],[-54,-20],[-7,-20],[-7,-54]];
  context.block(h.ring(lobby),20,58.4,0xc8b59e,{ style:front.stone, floor:16, bay:11 });
  slab(-59,41,10,118,20,54.8,steel,panes);
  slab(32,22,56,16,20,40.1,blue,panes);
  trim(32,22,58,18,39,40.2,chalk);
  // Both towers have a narrow, dark return on either side of the end wall.
  for (const north of [true,false]) {
    const x = north ? -25 : 24, y = north ? 41.5 : -60.5;
    const width = north ? 58 : 62, depth = north ? 123 : 149;
    const end = north ? 103 : -135, edge = north ? 115 : -142;
    const roof = north ? 323.2 : 246.5, rows = north ? 24 : 17;
    const floor = (roof-58.4)/rows, sign = north ? 1 : -1;
    const sides = north ? undefined : [front.brick,front.brick,front.fins,front.brick];
    slab(x,y,width,depth,58.4,roof,0xa78979,{ ...brick, floor, bay:9.3, sides });
    if (north) slab(x,(end+edge)/2,42,Math.abs(edge-end),20,58.4,steel,panes);
    slab(x,(end+edge)/2,42,Math.abs(edge-end),58.4,roof,blue,
      { ...ribbon, floor, sides:[front.ribbon,front.blue,front.ribbon,front.blue] });
    trim(x,y,width+1.4,depth+1.4,roof-2,roof+.1,silver,tile);
    for (let j=1; j<rows; j++) {
      const z = 58.4+j*floor, v = edge+sign*.4;
      strip([x+21*sign,v],[x-21*sign,v],z-1.4,z+1.4,silver);
    }
    for (const side of [-1,1]) {
      const u = x+side*width/2;
      // The stair and living-room glass interrupts the long masonry walls.
      const offset = north ? 36 : -86;
      const wall = elevation(h,[u,y-side*depth/2],[u,y+side*depth/2]);
      const center = depth/2+side*(offset-y);
      wall(center-11,center+11,58.4,roof-2,0x586e7b);
      wall(center-10,center-8,58.4,roof-2,silver,.7);
      wall(center+8,center+10,58.4,roof-2,silver,.7);
      for (let j=1; j<rows; j++) {
        const z = 58.4+j*floor;
        wall(center-11,center+11,z-1.2,z+1.2,silver,.65);
      }
    }
  }
  // A recessed glass lounge beneath the shallow, rising north canopy.
  slab(-25,71.5,42,87,323.2,336.9,0x425e77,{ ...panes, floor:14 });
  const awning = (v,z) => [[-46,v,z],[-4,v,z]];
  const [a,b] = awning(28,337.3), [c,d] = awning(115,342.5);
  surface([a,b,d,c],steel);
  surface([[-46,28,336.9],[-4,28,336.9],b,a],silver);
  surface([[-4,28,336.9],[-4,115,336.9],d,b],steel);
  surface([[-4,115,336.9],[-46,115,336.9],c,d],0x41576c);
  surface([[-46,115,336.9],[-46,28,336.9],a,c],steel);
  h.tops.push([h.rect(-25,71.5,42,87),342.5]);
  trim(-25,114,47,8,341,342.5,silver);
  slab(24,-98.5,42,87,246.5,260.6,steel,{ ...panes, floor:14 });
  trim(24,-98.5,44,89,259.2,260.7,silver,tile);
  slab(-39.5,-9.5,13,53,20,333.1,0x817368,plain);
  slab(0,0,46,34,20,343.4,0x788d9e,plain);
  slab(-.5,0,40,28,343.4,359.8,0x5a6e80,plain);
  if (detailed) {
    const core = elevation(h,[23,-17],[23,17]);
    const river = elevation(h,[23,17],[-23,17]);
    for (let z=252; z<343; z+=11) core(0,34,z,z+.9,steel);
    for (let z=58.4; z<343; z+=11) river(0,19,z,z+.8,steel);
    river(0,1.6,58.4,343,0x47596b,.7);
    for (const x of [-44,-6]) strip([x+1,115.5],[x-1,115.5],323,341,zinc);
  }
}

// Twelve bays and twelve rows on the long elevations facing Nickerson
// Field. Only the narrow stair window breaks the brick on each end.
function westHall(context, x, y, angle, base, top, cap, peak) {
  const h = site(context,x,y,angle), { slab, trim } = h;
  const floor = (top-base)/12;
  slab(0,0,150,61,base,top,0xb7937b,{ style:front.stone, floor, bay:12.5 });
  for (const s of [-1,1]) {
    const end = elevation(h,[s*75,-s*30.5],[s*75,s*30.5]);
    end(0,26,base,top,0xad7258);
    end(35,61,base,top,0xad7258);
    end(26,35,base,top,0x3b4247);
    const wall = elevation(h,[s*75,s*30.5],[-s*75,s*30.5]);
    for (let j=0; j<=12; j++) {
      const z = base+j*floor;
      if (j<12) end(26,35,z,z+1.4,chalk,.7);
      wall(0,150,z-.65,z+.9,0xdbd1c2);
      const u = j*12.5;
      wall(Math.max(0,u-1),Math.min(150,u+1),base,top,0x97644d,.66);
    }
    wall(72,78,base,top,0x9c775f,.95);
  }
  trim(0,0,151.4,62.4,top-1.1,top+.1,chalk,tile);
  slab(0,0,126,16.5,top,cap,0xd6d2c8,plain);
  slab(0,0,30,17,cap,peak-3.5,0xd3cec3,plain);
  slab(2,0,7,6,peak-3.5,peak,charcoal,plain);
}

function westCampus(context) {
  const h = site(context,-2168,-9209,-.157);
  const dining = [[-184,89],[-88,-46],[-75,-76],[-75,-104],[-36,-104],
    [-31,-93],[14,-101],[14,-94],[185,-93],[185,-9],[31,-9],[24,8],
    [10,20],[-11,23],[-24,18],[-117,140]];
  context.block(h.ring(dining),26,59.5,0xb28566,{ ...ribbon, floor:17, glass:false });
  h.slab(-9,-15,37,43,59.5,65.5,zinc,plain);
  h.slab(-25,-55,38,16,59.5,71,0x827565,plain);
  // Rich Hall shares L50TI with the lower Case athletics complex.
  const r = site(context,-2291,-8936,-.1564);
  const base = [[-43,-86],[42,-86],[43,77],[55,77],[55,45],[97,45],
    [97,110],[127,110],[127,103],[158,103],[158,120],[145,120],[145,349],
    [-43,349],[-43,110],[-34,110],[-34,88],[-43,88]];
  context.block(r.ring(base),5,54.1,red,{ ...brick, floor:16 });
  r.slab(0,0,84,172,54.1,60,0xb49d85,plain);
  r.slab(51,184,186,128,54.1,80,0xbca588,plain);
  r.slab(76,82,42,74,54.1,69.1,red,brick);
  r.slab(142.5,111.5,31,17,54.1,96.8,red,plain);
  r.slab(-31,115,22,10,54.1,95.8,red,plain);
  // The common long axis is local u, rotated independently for each hall.
  westHall(context,-2079.5,-9274.5,-.1569,59.5,168.5,175.6,187.4); // Claflin
  westHall(context,-2258,-9149,.4997+Math.PI/2,59.5,167.9,176.2,187.6); // Sleeper
  westHall(context,-2291,-8935,-.1564+Math.PI/2,60,167.9,177.7,188.2); // Rich
}

// Babcock Tower, 616PW. Preserve the alternating deep and shallow bays on
// the long faces and the two slots at each end of the 21-story apartment slab.
function babcock(context) {
  const h = site(context,-2525,-9207,-.1547);
  const { slab, trim } = h;
  const base = [[-234,-49],[52,-51],[52,-20],[76,-20],[76,37],[52,37],
    [52,42],[31,42],[31,37],[14,37],[14,47],[-9,47],[-9,37],[-27,37],
    [-27,42],[-48,42],[-48,46],[-228,46],[-228,53],[-243,53],[-243,14],[-234,14]];
  context.block(h.ring(base),18,48.8,0xaa7055,{ ...brick, floor:15 });
  slab(-7.5,-41.5,119,19,48.8,60.5,red,brick);
  slab(-173,-1.5,10,22,48.8,64.2,zinc,plain);
  const outline = [[-72,-20],[-48,-20],[-48,-25],[-27,-25],[-27,-20],
    [-9,-20],[-9,-30],[13,-30],[13,-20],[31,-20],[31,-26],[52,-26],[52,-20],
    [76,-20],[76,0],[71,0],[71,4],[77,4],[77,13],[71,13],[71,17],[76,17],
    [76,37],[52,37],[52,42],[31,42],[31,37],[14,37],[14,47],[-9,47],[-9,37],
    [-27,37],[-27,42],[-48,42],[-48,37],[-72,37],[-72,17],[-67,17],
    [-67,13],[-73,13],[-73,4],[-67,4],[-67,0],[-72,0]];
  const floor = (251.7-48.8)/19;
  context.block(h.ring(outline),48.8,251.7,0x945947,{ ...brick, floor, bay:9.8 });
  slab(2,6,22,24,251.7,260.2,zinc,plain);
  slab(-.5,.25,18,13.5,260.2,269.4,0x837970,plain);
  for (const [i,a] of outline.entries()) {
    const b = outline[(i+1)%outline.length], len = Math.hypot(b[0]-a[0],b[1]-a[1]);
    const wall = elevation(h,a,b);
    // Brick wraps the narrow returns. Windows occur on the wide bays.
    if (len<12) wall(0,len,48.8,251.7,0x864b3c);
    else {
      wall(0,1.2,48.8,251.7,0xc5a790);
      wall(len-1.2,len,48.8,251.7,0xc5a790);
      wall(0,len,249.4,251.7,0x927768,.7);
    }
  }
  for (const x of [-59,63]) trim(x,8.5,6,9,251.7,260.3,zinc);
  for (const x of [-18.5,23]) for (const y of [-7,23]) trim(x,y,15,5,251.7,257.2,zinc);
}

// 4YHYP. The span in Harvard Housing's view is open below the upper
// corridor. The tower and the bridge are both skewed off the base grid.
function oneWestern(context) {
  const h = site(context,-1792,-4742,.1138);
  const base = [[-238,-255],[-51,-255],[-44,-207],[-190,-207],[-190,28],[-238,28]];
  const east = [[-81,-28],[51,-28],[58,28],[-73,28]];
  const bridge = [[-104.55,-207],[-55.66,-207],[-32,-28],[-80.52,-28]];
  const tower = [[-48,-28],[39,-28],[47,28],[-40,28]];
  const raised = [[-111,-255],[-62,-255],[-32,-28],[-48,-28],[-40,28],[-73,28]];
  const sand = 0xe0ceae, clay = 0xaa6651;
  for (const p of [base,east]) context.block(h.ring(p),0,69.4,clay,{ ...brick, bay:10.5, floor:12 });
  context.block(h.ring(raised),69.4,104.2,0xc7ac8b,{ style:front.stone, floor:11.6, bay:13.5 });
  h.surface(bridge.map(([u,v]) => [u,v,69.4]).reverse(),0xb5956d);
  context.block(h.ring(tower),69.4,197.1,sand,{ style:front.brick, floor:11.6, bay:6.6 });
  // Stagger the tall slots in the pale cladding. On each storey a few
  // openings are paired and others are filled by a light-colored panel.
  for (const [i,a] of tower.entries()) {
    const b = tower[(i+1)%4], wall = elevation(h,a,b);
    const width = Math.hypot(a[0]-b[0],a[1]-b[1]), bays = Math.round(width/6.6);
    for (let j=0; j<11; j++) {
      const z = 69.4+j*11.6;
      for (let q=0; q<bays; q++) {
        const x = width*(q+.5)/bays, shift = (q*7+j*4+i*3)%15;
        if (shift===0) wall(x-2.8,x+2.8,z+.4,z+11.2,0xe8dac3);
        else if (shift<3) wall(x-1.4,x+1.4,z+.8,z+10.9,0x4c5655);
      }
    }
  }
}

// The city catalog has two models at 400 Soldiers Field Road. S0KU1
// fits the Walk roof levels and the garage, so draw that one only.
function doubleTree(context) {
  const h = site(context,-1676,-6459,.4143);
  const { slab, trim, surface, detailed } = h;
  const parking = [[-151,-9],[-96,-270],[-20,-253],[-27,-236],[20,-226],
    [-11,-86],[-11,-48],[2,-48],[2,-24],[-18,-24],[-18,17]];
  context.block(h.ring(parking),-1,34.7,0xb19480,{ ...ribbon, floor:12, glass:false });
  const main = [[-11,-86],[2,-86],[2,-92],[72,-92],[72,-86],[108,-86],[108,-73],
    [114,-73],[114,-33],[127,-33],[127,-4],[124,-4],[124,20],[127,20],
    [127,49],[122,49],[122,62],[85,62],[85,68],[2,68],[2,63],[-24,63],
    [-24,17],[-18,17],[-18,-24],[2,-24],[2,-48],[-11,-48]];
  const upper = [[2,-76],[72,-76],[72,-60],[95,-60],[95,-33],[127,-33],
    [127,49],[85,49],[85,52],[2,52],[2,49],[-11,49],[-11,20],[15,20],[15,-24],[2,-24]];
  const green = 0x829787, buff = 0xcfad89;
  context.block(h.ring(main),-1,162.4,0xb98b68,{ style:front.brick, floor:10.2, bay:6.3 });
  context.block(h.ring(upper),162.4,176.1,0x8899a3,{ ...ribbon, floor:14 });
  slab(70,-32,30,32,176.1,189.3,green,plain);
  slab(-1.5,-2,33,44,162.4,193.2,0x99775b,plain);
  // The taller enclosure is capped by a transverse ridge.
  for (const s of [-1,1]) {
    const x = s*16.5, y = -2+s*22;
    surface([[x-1.5,y,193.2],[-x-1.5,y,193.2],[-x-1.5,-1,208.2],[x-1.5,-1,208.2]],green);
    surface([[x-1.5,-2-s*22,193.2],[x-1.5,y,193.2],[x-1.5,-1,208.2]],0x997a65);
  }
  h.tops.push([h.rect(-1.5,-2,33,44),208.2]);
  h.hip(108,8,37,82,176.1,188.4,18.5,green);
  for (const y of [-64,37.5]) slab(45,y,20,9,176.1,184,green,plain);
  // Both stepped fronts have a shallow folded metal roof between the
  // main parapet and the upper terrace. The southern run faces Riverside.
  for (const side of [-1,1]) {
    const count = side>0 ? 6 : 5, start = side>0 ? 85 : 2, end = side>0 ? 2 : 72;
    const p = (i,d,z) => [start+(end-start)*i/count,(side>0 ? 68 : -92)-side*d,z];
    for (let i=0; i<count; i++) {
      surface([p(i,1,162.4),p(i+.93,1,162.4),p(i+.93,16,176.1),p(i,16,176.1)],green);
      if (detailed) surface([p(i,1,162.4),p(i,16,176.1),p(i,16,162.4)],charcoal);
    }
  }
  // Solid brick panels frame the end bay, with pale caps above and
  // below the regular floor bands.
  for (const [a,b] of [[[86,-86],[108,-86]],[[122,62],[103,62]]]) {
    const wall = elevation(h,a,b), width = Math.abs(b[0]-a[0]);
    wall(0,width,19,159,buff,.8);
    wall(0,width,39,121,0xa26a48,1);
    for (let z=40; z<121; z+=10.2) wall(0,width,z,z+1,buff,1.25);
  }
  for (const [i,a] of main.entries()) {
    const b = main[(i+1)%main.length], width = Math.hypot(a[0]-b[0],a[1]-b[1]);
    const wall = elevation(h,a,b);
    if (width<10) wall(0,width,30,162.4,0x926143);
    else if (width>24) {
      const bays = Math.round(width/6.3);
      for (let j=2; j<bays; j+=2) {
        const x = j*width/bays;
        wall(x-.8,x+.8,30,162.4,buff);
      }
      if (width>50 || (a[0]>110 && b[0]>110)) {
        for (let z=39.8; z<157; z+=10.2) wall(0,width,z,z+.8,buff,.63);
      }
      wall(0,width,28,31,buff,.75);
    }
    wall(0,width,159,162.4,buff,.75);
  }
  trim(-28,-248,14,14,34.7,55.2,zinc);
}

// A gable, with the near rake running from a to b and the ridge receding
// into the building. The window head follows the old plant's round arches.
function gable(h, a, b, depth, eave, peak, metal, brickwork) {
  const width = Math.hypot(b[0]-a[0],b[1]-a[1]), mid = width/2;
  const c = (b[0]-a[0])/width, s = (b[1]-a[1])/width;
  const p = (x,y,z) => [a[0]+x*c-y*s, a[1]+x*s+y*c, z];
  const cap = (x,y) => p(x,y,x===mid ? peak : eave);
  h.surface([cap(0,0),cap(width,0),cap(mid,0)],brickwork);
  h.surface([cap(width,depth),cap(0,depth),cap(mid,depth)],brickwork);
  for (const x of [0,mid]) {
    h.surface([cap(x,0),cap(x+mid,0),cap(x+mid,depth),cap(x,depth)],metal);
  }
  h.tops.push([h.ring([a,b,p(width,depth,0),p(0,depth,0)]),peak]);
  const face = elevation(h,a,b);
  const radius = 11, spring = eave-2, sill = spring-17;
  const glass = 0x385369, steel = 0x232d38;
  face(0,width,sill-3,eave,brickwork);
  face(mid-radius,mid+radius,sill,spring,glass,.65);
  const curve = i => p(mid+radius*Math.cos(i*Math.PI/6),-.65,spring+radius*Math.sin(i*Math.PI/6));
  for (let j=0; j<6; j+=2) h.surface([p(mid,-.65,spring),curve(j),curve(j+1),curve(j+2)],glass);
  for (const d of [-5.5,0,5.5]) face(mid+d-.46,mid+d+.46,sill,spring+radius-Math.abs(d)*.4,steel,.9);
  for (const z of [sill+6,sill+12,spring]) face(mid-radius,mid+radius,z,z+.8,steel,1);
}

// 500 Soldiers Field Road, 113X5. The Riverside Boat Club photo separates
// the newer south curtain wall from the brick and steel of the older plant.
function soldiersField(context) {
  const h = site(context,-1730,-5587,.1139);
  const { slab, detailed } = h;
  const clay = 0xab5140, metal = 0x626979;
  const glazing = { ...panes, floor:15, bay:6.5, roof:0x828b8b };
  const south = [[-186,-268],[-174,-268],[-174,-275],[-131,-275],[-131,-267],
    [-99,-267],[-99,-275],[-56,-275],[-56,-267],[-44,-268],[-47,-237],
    [-24,-237],[-24,-249],[19,-249],[19,-241],[34,-241],[34,-207],[45,-207],
    [45,-196],[64,-196],[64,-181],[71,-181],[71,-138],[64,-138],[64,-123],
    [55,-123],[55,-88],[-66,-88],[-66,-96],[-81,-96],[-81,-112],[-186,-111]];
  context.block(h.ring(south),-2,58.5,0x799f9f,glazing);
  const north = [[-66,-88],[61,-88],[61,189],[30,189],[31,219],[-36,219],[-35,189],[-66,189]];
  context.block(h.ring(north),-2,58.5,0x65899c,{ ...glazing, style:front.fins });
  const glassWall = [[-185,-253],[-171,-253],[-171,-272],[-134,-272],[-134,-267],
    [-96,-267],[-96,-272],[-59,-272],[-59,-252],[-47,-252],[-47,-237],
    [-21,-237],[-21,-205],[-54,-205],[-54,-217],[-185,-217]];
  context.block(h.ring(glassWall),58.5,94.6,0x91b4b0,{ ...glazing, floor:12 });
  const cross = [[-54,-205],[-21,-205],[-21,-245],[16,-245],[16,-177],
    [68,-177],[68,-141],[-54,-141]];
  context.block(h.ring(cross),58.5,101.5,0x779ea3,glazing);
  slab(-2.5,50.5,37,337,58.5,101.6,clay,{ ...brick, floor:21, bay:17 });
  gable(h,[16,219],[-21,219],337,101.6,121.8,metal,clay);
  for (const y of [-2,103]) slab(-2.5,y,37,22,101.6,128.3,0x995745,plain);
  // Four smaller cross gables point toward the river and the yard.
  for (const [x,y] of [[50,-54],[50,50],[-55,-54],[-55,155]]) {
    const side = Math.sign(x), edge = x+10.5*side;
    slab(x,y,21,36,58.5,80.1,clay,plain);
    gable(h,[edge,y-18*side],[edge,y+18*side],21,80.1,101.5,metal,clay);
  }
  for (const x of [-32.5,27.5]) slab(x,37,23,304,58.5,76.3,0x61818f,glazing);
  for (const s of [-1,1]) {
    const x = s>0 ? 61 : -66;
    const wall = elevation(h,[x,50.5-s*138.5],[x,50.5+s*138.5]);
    // The masonry piers below each cross gable continue down to grade.
    for (const y of [-85,-69,-39,-16,10,35,65,86,111,140,170,186]) {
      const at = 138.5+s*(y-50.5);
      wall(at-2.7,at+2.7,4,58.5,clay);
    }
    for (const z of [17,37,55]) wall(0,277,z,z+3.5,0x333941,.75);
  }
  // Two tall stacks on each section of the addition.
  const stack = (x,y,base,top) => h.k.prism(h.k.round(...h.xy(x,y),3.4,detailed ? 6 : 4),base,top,0x414b52,plain);
  for (const y of [-32,28,73,132]) stack(4.5,y,105,128.1);
  for (const x of [-134,-96]) stack(x,-241,94.6,116);
  for (const y of [-216,-189]) stack(7,y,101.5,126.7);
  for (const [a,b] of [[[68,-177],[68,-141]],[[-185,-253],[-171,-253]],
    [[-171,-272],[-134,-272]],[[-96,-272],[-59,-272]],[[-21,-245],[16,-245]]]) {
    const panel = elevation(h,a,b), len = Math.hypot(b[0]-a[0],b[1]-a[1]);
    for (let z=70; z<94; z+=12) panel(0,len,z,z+1.5,0x779796);
  }
}

export function addBostonWest(context) {
  studentVillage(context);
  westCampus(context);
  babcock(context);
  doubleTree(context);
  soldiersField(context);
  oneWestern(context);
}
