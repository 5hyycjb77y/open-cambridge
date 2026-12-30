// Original dog meshes and gait. Local feet, right/up/forward as in the
// street figures. Keep the articulated parts in a single indexed draw.
import * as T from "three";

const { PI, sin, cos, min, max } = Math;
const ink = 0x16161a, leather = 0xa8432d, cream = 0xffedcb, brass = 0xe3ae48;
const teal = 0x176564, milk = 0xfff9ee;
const coats = {
  pitbull: [0x29282a,0x1b1a1d,0x3a3736],
  lab: [0x393332,0x262322,0x51453b],
  golden: [0xda9b55,0xb97639,0xf8d398],
  doodle: [0xc98d5d,0x95522f,0xf6cc97],
  corgi: [0xba6632,0x904121,0xf6efde],
};

export function dogModel(breed, detail) {
  const [coat,dark,light] = coats[breed];
  const short = breed === "corgi", curly = breed === "doodle", feathered = breed === "golden";
  const badger = breed === "pitbull";
  const back = short ? 1.26 : badger ? 1.74 : 1.81, hip = back-.33, eye = back+.39;
  const p=[], c=[], ix=[], bones=[];
  const color = new T.Color();
  const sides = detail ? 14 : badger ? 6 : 7;
  function part(name,draw) {
    const from=p.length/3;
    draw();
    bones.push({name,from,to:p.length/3});
  }
  // Width, depth, center and dye vary down each row of a section.
  // A longitudinal section sweeps from rear to front, a vertical one
  // from ground to shoulders. Both close at their ends.
  function loft(rows, tint, vertical=false, n=sides) {
    const first=p.length/3;
    for (const [f,h,w,d,x=0,dye=tint,shade=1] of rows) {
      const offset=p.length/3;
      for(let j=0;j<n;j++) {
        const u=j*2*PI/n, a=cos(u), b=sin(u);
        const variation=(curly && tint===coat && detail) ? 1+.045*sin(78*j+31*offset) : 1;
        p.push(x+w*a*variation, h+(vertical ? 0 : b*d*variation), -f+(vertical ? b*d*variation : 0));
        color.setHex(typeof dye==="function" ? dye(a,b) : dye).multiplyScalar(shade*(vertical ? .96 : .844+.156*b)*(.962+.038*cos(offset+31*j)));
        c.push(color.r,color.g,color.b);
        if (offset!==first) {
          const k=offset+j, q=offset+(j+1)%n;
          ix.push(k-n,k,q,q,q-n,k-n);
        }
      }
    }
    const last=p.length/3-n;
    for(let j=1;j<n-1;j++)ix.push(first,first+j,first+j+1,last,last+j+1,last+j);
  }
  function oval(x,h,f,w,d,l,dye,n=detail?9:5) {
    const sections=n>=8 ? 6 : 4, rows=[];
    for(let j=0;j<=sections;j++) {
      const a=PI*(.04+.92*j/sections), r=sin(a);
      rows.push([f-l*cos(a),h,w*r,d*r,x]);
    }
    loft(rows,dye,false,n);
  }

  // Badger's white bib continues past the collar and between his front
  // legs. Dye the surface itself so it follows the moving shoulder line.
  function bibColor(width) {
    return (a,b) => b<0 && Math.abs(a-.04)<width ? milk : coat;
  }
  part("body",()=>{
    if (badger) {
      loft([[-1.17,back-.29,.115,.17],[-1.04,back-.29,.319,.314],[-.81,back-.30,.409,.371],
        [-.49,back-.29,.342,.342],[-.18,back-.301,.326,.361,0,bibColor(.31)],
        [.2,back-.353,.403,.461,0,bibColor(.48)],[.52,back-.393,.464,.52,0,bibColor(.59)],
        [.78,back-.357,.441,.48,0,bibColor(.66)],[.93,back-.352,.32,.405,0,bibColor(.79)],
        [1.049,back-.358,.176,.224,0,milk]],coat,false,detail ? 24 : 8);
      loft([[.8,back-.725,.18,.211,0,bibColor(.82)],[.798,back-.47,.367,.321,0,bibColor(.71)],
        [.806,back-.234,.39,.33,0,bibColor(.59)],[.838,back-.031,.329,.305,0,bibColor(.53)],
        [.899,back+.208,.269,.245,0,bibColor(.46)]],coat,true,detail ? 24 : 8);
      loft([[.84,back+.008,.342,.313],[.86,back+.119,.333,.295]],teal,true);
      if (detail) {
        oval(0,back+.105,.563,.056,.041,.025,0xa8a8a4);
        oval(.066,back+.018,1.158,.039,.061,.022,0xc2c1b6);
        oval(.066,back-.065,1.154,.063,.087,.019,0x22324a);
        oval(-.053,back+.052,1.152,.064,.049,.021,0x8e999e);
      }
      return;
    }
    loft([[-1.17,back-.31,.104,.18],[-1.06,back-.301,.291,.32],[-.81,back-.32,.419,.405],
      [-.48,back-.315,.39,.391],[-.18,back-.314,.345,.36],[.26,back-.4,.394,.488],
      [.57,back-.42,.424,.532],[.81,back-.357,.368,.45],[1,back-.31,.167,.271]],coat);
    // Ruff behind the collar and lighter bib on the chest.
    loft([[.72,back-.714,.165,.171],[.74,back-.45,.321,.286],[.77,back-.18,.355,.302],
      [.835,back+.052,.29,.269],[.913,back+.241,.231,.195]],coat,true);
    const bib = short || feathered || curly ? light : coat;
    oval(0,back-.362,.962,.216,.365,.132,bib);
    if (detail && (feathered || short)) for (let i=-4;i<=4;i++) {
      const x=.057*i;
      loft([[.925,back-.81+.037*Math.abs(i),.014,.03,x],
        [.994,back-.54,.069,.09,x],[.985,back-.338,.063,.06,x]],bib,true,6);
    }
    loft([[.829,back+.019,.303,.288],[.849,back+.106,.306,.27]],short ? 0x237478 : leather,true);
    if(detail) {
      oval(0,back+.018,1.12,.063,.077,.022,brass);
      oval(0,back+.104,.57,.072,.038,.026,brass);
    }
  });
  part("head",()=>{
    if (badger) {
      // Wide temples, a distinct stop and a short, square lower jaw.
      loft([[.694,eye-.02,.171,.19],[.815,eye+.014,.325,.296],[1,eye+.004,.38,.32],
        [1.184,eye-.017,.367,.305],[1.334,eye-.032,.292,.206]],coat);
      loft([[1.119,eye-.127,.271,.195],[1.379,eye-.114,.255,.177],
        [1.537,eye-.122,.221,.15],[1.616,eye-.128,.15,.117]],coat);
      oval(0,eye-.243,1.442,.229,.052,.19,0x110f12);
      oval(0,eye-.278,1.417,.191,.069,.174,dark);
      oval(0,eye-.081,1.609,.143,.095,.076,0x141416);
      if (detail) oval(0,eye-.313,1.494,.085,.036,.076,0xe5ddd2);
      for (const s of [-1,1]) {
        // The small rose ears bend out from the crown, then fold forward.
        const h=eye+(s>0 ? .022 : 0);
        loft([[.918,h+.08,.082,.09,.292*s],[.94,h+.234,.124,.091,.347*s],
          [.976,h+.31,.096,.056,.371*s]],dark,true,detail?9:6);
        loft([[1.003,h+.087,.022,.031,.554*s],[1.005,h+.181,.07,.059,.492*s],
          [1.015,h+.265,.112,.066,.421*s],[.982,h+.315,.078,.048,.36*s]],coat,true,detail?10:5);
        oval(s*.223,eye+.042,1.286,.062,.059,.049,0x38241b,detail?9:5);
        if (detail) {
          oval(s*.125,eye-.166,1.487,.101,.112,.114,coat);
          oval(s*.217,eye+.038,1.316,.044,.044,.034,0x110d0c);
          oval(s*.218+.009,eye+.058,1.344,.013,.014,.012,0xfff8df,6);
          oval(s*.206,eye+.112,1.253,.105,.054,.065,coat);
          oval(s*.073,eye-.078,1.668,.039,.029,.02,0x070709,7);
          oval(s*.369,h+.194,1.019,.057,.067,.015,0x433530,6);
        }
      }
      return;
    }
    loft([[.717,eye-.022,.142,.226],[.822,eye+.025,.274,.31],[1.003,eye,.329,.352],
      [1.217,eye-.041,.31,.318],[1.331,eye-.063,.232,.189]],coat);
    const nose=short ? 1.652 : 1.817;
    const muzzle=short || curly ? light : coat;
    loft([[1.12,eye-.13,.235,.223],[1.429,eye-.131,.201,.151],[nose-.029,eye-.14,.126,.1]],muzzle);
    oval(0,eye-.102,nose,.126,.094,.085,ink);
    oval(0,eye-.26,1.43,.156,.072,.259,ink);
    oval(0,eye-.304,1.412,.149,.059,.224,muzzle);
    if (detail) {
      oval(0,eye-.323,1.616,.091,.044,.134,0xce7872);
      oval(0,eye-.365,1.711,.081,.071,.034,0xdd887d);
      if (short) oval(0,eye+.081,1.265,.082,.19,.078,cream);
    }
    for (const s of [-1,1]) {
      if (short) {
        loft([[.933,eye+.084,.149,.156,s*.203],[.903,eye+.272,.135,.142,s*.269],
          [.885,eye+.63,.015,.026,s*.367]],dark,true,9);
        if (detail) loft([[1.036,eye+.227,.09,.046,s*.264],[.951,eye+.533,.016,.014,s*.35]],0xc98073,true,7);
      } else {
        loft([[1.024,eye-.341,.051,.088,s*.375],[.952,eye-.182,.1,.178,s*.395],
          [.911,eye+.085,.108,.179,s*.332],[.906,eye+.244,.12,.117,s*.21]],dark,true,9);
      }
      oval(s*.21,eye+.011,1.291,.067,.066,.058,0x291d18);
      if (detail) {
        oval(s*.222,eye+.013,1.32,.045,.046,.049,0x100b09);
        oval(s*.229,eye+.032,1.361,.012,.013,.014,0xfff6df);
        oval(s*.2,eye+.116,1.246,.071,.028,.056,short ? cream : coat);
        oval(s*.071,eye-.085,nose+.051,.032,.029,.033,0x09070a);
        if (curly) for (let i=0;i<9;i++) {
          const a=PI*i/9;
          oval(s*.25*cos(a),eye+.246+.069*sin(a),.912+.29*sin(a),.106,.111,.1,coat,6);
          if (i%2===0) oval(s*(.343+.05*sin(a)),eye-.249+i*.051,.93+.12*cos(i*2.1),.071,.114,.096,dark,5);
        }
      }
    }
  });
  part("tail",()=>{
    const fluff=feathered || curly;
    if(badger) loft([[-2.243,back-.025,.014,.015],[-2.07,back-.111,.041,.044],
      [-1.743,back-.161,.06,.059],[-1.421,back-.159,.078,.072],[-.976,back-.192,.105,.104]],coat);
    else if(short) oval(0,back-.205,-1.181,.129,.125,.167,light);
    else loft([[-2.384,back+.174,.026,.032,0,fluff ? light : dark],
      [-2.185,back+.12,.074,fluff ? .143 : .081],[-1.851,back-.063,.091,fluff ? .19 : .105],
      [-1.432,back-.149,.116,fluff ? .191 : .111],[-.934,back-.203,.13,.14]],coat);
  });

  // Each leg has a distinct shoulder or hip, knee, lower limb and paw.
  // Rest geometry extends straight down, with opposing knee bends in pose.
  const legs=[];
  for(const s of [-1,1]) for(const front of [false,true]) {
    const x=(badger && front ? .291 : .247)*s, z=front ? .642 : -.792;
    const ankle=.102, length=(hip-ankle)*(badger ? .567 : .602);
    legs.push({x,z,front,s,length});
    part("upper",()=>{
      if (badger) {
        loft([[z,hip-length-.056,.088,.094,x],[z,hip-length+.117,.128,.148,x],
          [z,hip-.161,.186,front ? .214 : .268,x],[z,hip+.1,.173,.187,x]],coat,true,detail?11:6);
        return;
      }
      loft([[z,hip-length-.056,.088,.094,x],[z,hip-length+.117,.122,.144,x],
        [z,hip-.17,.168,front ? .184 : .263,x],[z,hip+.116,.132,.165,x]],coat,true,detail?10:6);
    });
    // His right foreleg has a white sock, the other only white toes.
    const sock=badger && front && s>0;
    part("lower",()=>{
      if (sock) {
        loft([[z,hip-2*length,.075,.089,x],[z,hip-1.74*length,.068,.088,x],
          [z,.328,.073,.09,x],[z,.356,.074,.091,x,coat],[z,hip-length+.052,.093,.1,x,coat]],milk,true,detail?9:5);
        return;
      }
      const dye = short ? light : coat;
      loft([[z,hip-2*length,.066,.081,x],[z,hip-1.74*length,.063,.083,x],
        [z,hip-1.23*length,.077,.103,x],[z,hip-length+.052,.092,.098,x]],dye,true,detail?8:5);
    });
    part("paw",()=>{
      oval(x,ankle-.015,z+.043,.1,.087,.17,short ? light : sock ? milk : coat,detail?7:5);
      if (detail) for (let i=-1;i<=1;i++) {
        oval(x+i*.046,.053,z+.155,.037,.05,.073,short ? light : badger && front ? milk : coat,5);
        if (badger && front) oval(x+i*.046,.032,z+.221,.014,.019,.024,dark,5);
      }
    });
  }
  const geometry=new T.BufferGeometry();
  geometry.setIndex(ix);
  geometry.setAttribute("position",new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("color",new T.Float32BufferAttribute(c,3));
  geometry.computeVertexNormals();
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,back*.61,0),3.25);
  const normals=geometry.attributes.normal.array.slice(), dest=geometry.attributes.position.array, dn=geometry.attributes.normal.array;
  function pose(distance, effort, time) {
    const stride=short ? 1.28 : badger ? 2.68 : 3.22;
    const cycle=distance/stride, rise=.021*effort*(1-cos(4*PI*cycle));
    let part=0;
    function turn(h,f,angle,dx=0,dh=0,df=0,yaw=0) {
      const {from,to}=bones[part++], a=cos(angle), b=sin(angle), u=cos(yaw), v=sin(yaw);
      for (let i=3*from;i<3*to;i+=3) {
        const depth=(p[i+1]-h)*b+(p[i+2]+f)*a;
        dest[i]=dx+p[i]*u+depth*v;
        dest[i+1]=h+dh+(p[i+1]-h)*a-(p[i+2]+f)*b;
        dest[i+2]=-f-df+depth*u-p[i]*v;
        const nz=normals[i+1]*b+normals[i+2]*a;
        dn[i]=normals[i]*u+nz*v;
        dn[i+1]=normals[i+1]*a-normals[i+2]*b;
        dn[i+2]=nz*u-normals[i]*v;
      }
    }
    turn(0,0,0,0,rise);
    turn(back+.099,.859,.055*sin(cycle*PI*4)*effort-.17*(1-effort)*sin(time*.76),0,rise,0,.09*sin(time*.92));
    turn(back-.191,-1,-.108+.105*cos(time*3),0,rise,0,.344*sin(time*5.15));
    for(const {front,s,z,length} of legs) {
      const u=(cycle+(s>0 ? .5 : 0)+(front ? .5 : 0))%1;
      // Constant-speed stance over half a cycle. An eased airborne
      // return brings that diagonal pair forward without foot skating.
      const v=max(0,u*2-1);
      const reach=stride*.25*effort*(u<.5 ? 1-4*u : -cos(PI*v));
      const lift=.102+effort*(short ? .13 : .225)*sin(PI*v);
      const dy=hip+rise-lift;
      const bend=Math.acos(min(1,Math.hypot(reach,dy)/(2*length)))*(front?-1:1);
      const angle=Math.atan2(reach,dy)+bend;
      turn(hip,z,angle,0,rise);
      turn(hip-length,z,angle-2*bend,0,rise+length*(1-cos(angle)),length*sin(angle));
      turn(0,0,0,0,lift-.102,reach);
    }
    geometry.attributes.position.needsUpdate=geometry.attributes.normal.needsUpdate=true;
  }
  pose(0,0,0);
  return {geometry,pose,collar:[0,back+.111,-.57],scale:short ? .77 : 1};
}
