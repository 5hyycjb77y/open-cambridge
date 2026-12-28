// Drawn Water, Mags Harries and Lajos Heder. Hand-drawn sections after the
// Cambridge Arts photos linked by accession in data/public-art.json. Coordinates
// are hundredths of the casting radius, facing the viewer on arrival. The angles
// locate the two keys in the photograph, not their geographic bearings.
const keys = {
  h: 6, i: 96, j: 90, k: 90, L: 90, m: 90, n: -10, o: 95, p: 90, q: 5, r: -16, t: 12, u: 90, v: 91,
};

export function reliefKey(id) {
  // The City has the extra zero before the first dot for Graham and Parks.
  const key = id === "CAC0.2.01r" ? "r" : /^CAC\.02\.01([hijkLmnopqtuv])$/.exec(id)?.[1];
  return key in keys ? key : null;
}

function pattern(g, key, random) {
  const gray = (h) => "rgb(" + [h,h,h].join(",") + ")";
  function mark(path, h, width) {
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = gray(h);
      g.stroke(path);
    } else {
      g.fillStyle = gray(h);
      g.fill(path);
    }
  }
  const line = (d, h = 47, width = 1.45) => mark(new Path2D(d), h, width);
  const relief = (d, h = 162, width = 1.7) => {
    mark(new Path2D(d), h);
    line(d, 46, width);
  };
  function oval(x,y,rx,ry,h = 155,width = 1.5,angle = 0) {
    g.beginPath();
    g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    if (h) { g.fillStyle = gray(h); g.fill(); }
    g.lineWidth = width;
    g.strokeStyle = gray(45);
    g.stroke();
  }
  const bubbles = (points) => {
    for (const [x,y,r] of points) oval(x,y,r,r*.94,162,1.1);
  };
  g.lineJoin = g.lineCap = "round";
  g.fillStyle = gray(104);
  g.fillRect(0,0,200,200);
  if ("pjk".includes(key)) {
    // Molecular lattice behind three phases of water.
    const rows = Array.from({length: 10}, (_, j) => Array.from({length: 10}, (_, i) =>
      [i*19+8+random()*9, j*19+6+random()*9, 6+random()*3]));
    rows.forEach((row,j) => row.forEach(([x,y],i) => {
      const [u,v] = (i+j)%2 && j ? rows[j-1][i] : row[Math.max(i-1,0)];
      line("M"+x+" "+y+"L"+u+" "+v,166,4);
    }));
    for (const row of rows) bubbles(row);
  }
  switch (key) {
    case "h": // CRLS. Double lid, rolled iris, raised pupil and a pendant tear.
      relief("M43 90 Q75 43 122 67 Q136 72 146 93 Q101 137 43 90Z",167,3);
      oval(104,87,22,22,138,2.4);
      oval(106,83,13,14,207,2.5);
      oval(111,79,6,6,228,1.1);
      relief("M36 87 Q69 34 120 62 Q71 56 41 96 Q32 100 36 87Z",196,2.4);
      relief("M44 91 Q88 134 141 93 L137 102 Q89 142 44 91Z",153);
      relief("M143 94 Q151 120 146 140 C141 157 119 146 127 129 Q141 111 143 94Z",186,2.7);
      line("M144 111 Q142 135 134 138",211,4);
      break;
    case "u": // Baldwin. A square plaque with an eye above rippling water.
      relief("M50 49 L150 49 L150 151 L50 151Z",129,2.5);
      relief("M61 75 Q94 32 137 72 Q116 88 61 75Z",180);
      oval(97,70,10,10,216,2);
      for (let j=0; j<15; j++) {
        const y=82+j*4.4, x=54+Math.max(0,j-9)**2;
        line(`M${x} ${y} q16 5 31 1 t32 0 t${Math.max(3,81-x)} 0`,58,2);
      }
      break;
    case "q": // Morse. A splash crossing the waterline.
      line("M24 70 L175 65",47,2);
      relief("M69 118 Q66 107 58 108 Q51 105 53 100 Q49 91 45 93 C42 72 61 96 63 98 Q71 100 74 105 Q82 110 81 102 L74 96 Q74 87 66 86 Q59 89 62 81 Q67 74 76 81 L84 88 Q88 88 93 98 Q101 91 109 98 L116 92 Q119 87 125 89 L131 82 Q139 84 144 77 Q155 79 141 92 L135 95 Q134 100 129 99 L119 114 Q146 109 132 121 Q110 135 84 130 Q73 133 66 126 Q52 119 69 118Z",156);
      line("M68 118 Q70 129 125 119 M75 114 Q85 122 113 111 M95 104 Q80 100 77 110",61,2);
      for (const [x,y] of [[43,130],[55,140],[117,150],[144,135],[165,104]]) oval(x,y,9,3.8,100,1.4,-.23);
      bubbles([[36,64,3],[47,50,3],[66,60,4],[114,66,6],[129,43,3],[150,54,4],[160,67,4],[113,88,4],[141,74,3],[57,112,4]]);
      oval(123,54,4,8,157,1.5,.4);
      break;
    case "t": // Amigos. Diver with fins, face mask and a trail of bubbles.
      for (let i=0;i<53;i++) {
        const a=random()*1.65-1;
        const x=i<19 ? 45+random()*28 : i<35 ? 141+random()*35 : 85+random()*50;
        oval(x,i<35 ? 54+a*31 : 134+a*24,1+random()*2.2,2,142,1);
      }
      relief("M46 85 Q46 64 59 82 Q88 90 106 103 Q133 107 155 94 L170 107 L153 106 Q133 117 98 121 L71 110 L92 145 L79 139 L62 120 Q23 110 46 85Z",143);
      relief("M54 88 Q101 102 101 108 Q87 118 54 94Z",182);
      line("M33 95 Q47 78 55 96 Q45 91 38 107 M42 106 Q52 95 59 108 M50 104 L67 116 L82 137 M63 91 Q92 116 152 102");
      oval(48,91,9,6,137);
      oval(43,90,3,2,188,1);
      oval(50,90,3,2,188,1);
      line("M38 99 Q45 115 56 103 M40 99 Q43 106 48 103 M35 103 Q21 95 41 86 L45 72 L53 78 M53 91 L67 96 M64 95 L70 87 M87 137 L93 142 M85 138 L87 145 M76 131 L84 126 M69 112 L82 115 M91 103 Q98 107 102 101 M112 107 Q149 106 158 98",52,1);
      for (let k=0;k<6;k++) line(`M${37+2*k} 99 l${k-3} 5`,202,1);
      break;
    case "m": // Kennedy-Longfellow. Four webbed feet on a narrow central body.
      relief("M94 84 Q102 77 108 88 L104 101 L112 115 L101 129 L90 115 L97 100Z",150,1);
      for (let side=0;side<2;side++) {
        g.save();
        if (side) { g.translate(202,0); g.scale(-1,1); }
        relief("M101 51 C104 29 92 25 68 39 C54 44 45 63 55 72 Q64 81 84 89 Q93 95 76 111 C64 124 48 110 43 118 Q34 126 60 150 C74 165 94 174 96 136 L99 128 Q85 108 95 95 L95 83 Q77 77 94 65 L79 48 Q97 72 101 51Z",130,1.1);
        relief("M93 93 Q87 90 83 80 L94 65 L78 54 L75 44 Q69 55 60 62 L75 64 L87 68 Q71 83 90 96Z",166,1.1);
        relief("M94 110 Q79 121 73 136 L69 153 Q59 149 53 133 L68 130 Q76 114 92 104Z",165,1.1);
        line("M80 61 L72 52 M78 62 L65 60 M74 62 L68 56 M69 133 L60 137 M70 135 L61 143 M70 137 L66 147 M98 111 L100 123 M95 112 L97 119",66,1);
        g.restore();
      }
      break;
    case "n": // Fayette Street. Swimmer reaching toward a small fish.
      relief("M14 93 L61 86 Q40 53 73 43 Q96 42 98 64 L104 75 L95 81 L102 89 L153 83 L159 79 L172 85 L159 90 L126 99 L89 102 L86 110 L124 109 L145 95 L162 92 Q173 93 164 101 L141 113 L88 160 Q68 165 44 135 L27 134Z",146);
      line("M46 123 Q60 145 78 152 L75 115 Q70 98 22 120 M26 125 Q72 85 80 119 L80 143 L130 107 M76 92 Q58 71 83 55 Q94 51 98 66 M93 76 L102 74 M102 87 L85 90 M98 84 L85 84 M149 101 L159 96 M152 104 L164 99",51);
      oval(91,67,3,2,198);
      line("M71 83 Q66 71 72 62 Q79 51 90 57 M79 76 Q70 70 76 88 M87 65 L95 64 M91 85 L98 84 M138 82 L151 75 L155 72 L155 77 L165 77 L171 72 L170 82 L163 81 L151 84Z M137 110 L152 98 M147 106 L159 98 M64 92 L69 87 M60 89 L71 82",57,1.1);
      bubbles([[70,62,2],[71,70,2],[76,54,2],[80,50,2],[88,117,2],[96,125,1.6],[116,92,2],[131,93,2],[142,88,1.5],[121,133,2],[129,142,2],[144,131,3],[152,117,2]]);
      break;
    case "r": // Graham and Parks. Magnified crystalline branches.
      oval(152,54,74,74,142,2);
      oval(152,54,67,67,103,1.7);
      for(let j=0;j<12;j++) {
        g.save();
        g.translate(100+17*(j%4)+random()*6,44+21*Math.floor(j/4));
        g.rotate(random()*1.7);
        for(let i=0;i<6;i++) {
          g.rotate(Math.PI/3);
          line("M0 0 L0 11 M-3 9 L0 6 L3 9",191,2);
        }
        g.restore();
      }
      for(let i=0;i<6;i++) oval(53,129,24-i*3,15-i*2,120,1,-.85);
      relief("M19 70 L64 78 L87 103 L70 110 L50 96 L18 92Z",173);
      relief("M41 107 Q64 93 77 114 Q78 130 40 132Z",191);
      line("M64 82 L84 105 M60 85 L78 108",65);
      break;
    case "v": // Brattle. A bucket suspended in a masonry well.
      for(let i=0;i<4;i++) {
        oval(100,111,85-i*17,78-i*15,127,1.5);
        for(let j=0;j<8;j++) {
          const a=(j+i%2*.5)*.44;
          line(`M${100+Math.cos(a)*(85-17*i)} ${111-Math.sin(a)*(78-15*i)} l${-17*Math.cos(a)} ${15*Math.sin(a)}`);
        }
      }
      for(let i=0;i<5;i++) oval(99,132-i*1.6,66-i*11,36-i*7,115,1.5);
      relief("M77 98 L83 132 Q100 141 116 132 L123 98Z",94);
      oval(100,97,23,7,158);
      oval(100,98,19,4,97);
      line("M77 95 C76 52 123 52 123 95 M100 59 L100 21",49,4);
      line("M77 95 C76 52 123 52 123 95 M100 59 L100 21",183,1.6);
      for(let i=0;i<5;i++) oval(100,43+4*i,4,2,179,1);
      break;
    case "L": // King Open. A leaf under a magnifier with arrows rising behind it.
      for(let i=0;i<10;i++) {
        const x=34+i*15;
        const y=27+(i*19)%27;
        relief(`M${x} 103 L${x-1} ${y+8} l-3 0 l6 -8 l5 8 l-4 0 L${x+5} 100Z`,150,1.1);
      }
      relief("M18 82 L75 71 L92 104 L73 124 L20 128Z",110);
      relief("M57 71 L75 73 L72 171 L55 163Z",144);
      line("M125 131 L154 161",46,15);
      line("M125 131 L154 161",158,11);
      oval(110,105,43,43,171);
      oval(110,105,38,38,99);
      relief("M79 118 Q93 82 143 97 Q120 130 79 118Z",146);
      line("M75 118 Q103 100 144 98 M91 110 L91 100 M96 109 L113 89 M101 107 L94 119 M115 102 L107 116 M127 100 L112 89 M118 110 L136 99 M106 92 L98 80 L118 88",48,1);
      break;
    case "p": // Fletcher Maynard. Ice melting into a puddle.
      relief("M54 119 Q58 110 78 107 L78 76 L119 68 L153 79 L151 104 Q177 113 143 128 Q61 163 54 139 L45 129Z",128);
      line("M88 89 L84 93 L87 98 M91 86 L96 88 M128 97 L134 95 L138 91 M141 106 L145 101 M94 114 L91 109 L82 108 M71 133 L81 136 L95 132 M77 121 L85 115 M116 100 L117 108 L122 111",195,1.6);
      line("M78 76 L113 89 L153 79 M113 89 L110 121 Q122 123 151 104 M78 108 L110 121 M56 130 Q70 119 91 121 M63 135 L86 133 M104 102 L99 96 L94 98 M130 94 L134 89 L139 91 M126 114 L133 110",205,2.2);
      break;
    case "j": // Cambridgeport. Overlapping ice and a curling melt edge.
      relief("M32 126 Q31 111 61 103 L66 90 L61 73 Q79 54 104 65 L132 70 Q152 77 151 106 Q159 124 117 138 Q68 160 32 126Z",134);
      line("M59 111 Q48 107 44 118 L34 122 M45 130 Q53 137 61 131 L75 133 M86 115 L93 116 M112 110 L117 114 M141 80 L145 100 M101 82 L108 84 L113 89 M101 119 L116 124 M120 133 Q134 127 141 121",70,1.2);
      line("M62 75 Q81 70 82 106 Q85 116 61 119 L47 129 M80 89 Q78 70 99 83 L110 114 Q132 127 85 136 M101 91 Q131 83 140 77 M38 134 Q61 147 91 130 M114 129 L146 108",64,2);
      break;
    case "i": // Peabody. Rain cloud, reservoir, faucet and glass.
      relief("M22 75 L57 72 Q39 59 62 47 Q68 30 88 39 Q115 30 134 49 Q150 52 148 74 L178 81 L174 92 L52 88 Q56 125 85 132 L82 145 Q36 138 36 83 L22 84Z",144);
      oval(98,92,43,11,127);
      for(let i=0;i<15;i++) line(`M${78+i*5} ${53+i%3*4} l-18 20 m-3 3 l-5 5`,193,1.4);
      relief("M80 136 L82 115 Q86 98 103 110 L115 121 L110 143 L97 144 L99 125 Q90 119 88 139Z",197);
      relief("M97 136 L121 136 L118 162 L99 162Z",131);
      oval(109,137,12,4,119);
      line("M103 146 L116 147 M103 150 L116 151 M103 154 L116 155");
      break;
    case "o": // MLK. Ripples and two submerged feet.
      line("M25 51 L167 54 M27 58 L164 61",43,3);
      relief("M25 103 L141 104 Q134 152 91 172 Q48 174 25 103Z",155);
      oval(79,106,65,41,180);
      for(let i=0;i<6;i++) oval(80,101-i*2,60-i*9,33-i*5,115+i*8,1.8);
      relief("M71 15 L120 16 L93 71 L94 86 Q81 98 68 93Z",183);
      relief("M70 87 Q82 87 79 97 L67 111 L57 115 Q38 110 48 106 L56 96Z",146);
      relief("M84 92 L96 87 Q113 103 111 116 Q109 125 98 117 L90 107Z",151);
      line("M106 20 L78 90 M50 121 L70 101 M76 130 L83 103 M109 125 L94 101");
      break;
    case "k": // Haggerty. Rim, meniscus, bubbles and glass foot.
      oval(110,141,32,10,129);
      oval(110,142,25,7,99);
      relief("M79 80 L145 80 L133 136 Q118 145 91 137Z",172);
      oval(112,81,33,12,183);
      oval(112,81,28,8,140);
      oval(112,94,27,6,168);
      oval(112,133,20,6,165);
      bubbles([[108,94,2],[115,107,2.6],[121,117,1.7],[112,122,1],[119,101,1.3]]);
      break;
  }
}

// The recess, keys and semicircular pry pockets are part of the height field.
// Keep the proud inner edges rounded, with a much narrower seam at the rim.
function casting(g, key) {
  g.save();
  g.translate(100,100);
  g.rotate(keys[key]*Math.PI/180);
  function stroke(r,h,w) {
    g.strokeStyle = "rgb("+[h,h,h].join(",")+")";
    g.lineWidth = w;
    g.beginPath();
    g.arc(0,0,r,0,Math.PI*2);
    g.stroke();
  }
  stroke(96,148,34);
  stroke(79,36,1.8);
  for (let i=0; i<2; i++) {
    g.rotate(Math.PI);
    g.fillStyle = "#999";
    g.fillRect(-16,-83,32,8);
    const lug = new Path2D("M-17 -78 L-14 -64 L14 -64 L17 -78");
    g.fill(lug);
    g.lineWidth = 2;
    g.stroke(lug);
    g.fillStyle = "#252525";
    g.beginPath();
    g.ellipse(0,-89,12,9,0,0,Math.PI);
    g.fill();
  }
  stroke(89,26,2.1);
  stroke(96,175,3);
  stroke(100,52,3);
  g.restore();
}

// The same shaped relief drives the color, burnishing, cavities and normals.
// Let the large forms rise smoothly, keeping the fine incisions in the casting.
const clamp = x => Math.max(0, Math.min(1,x));

export function* castBronze(key, size, random, canvas) {
  if (!(key in keys)) throw new Error("Missing Drawn Water study");
  const source = canvas(size,size), g = source.getContext("2d",{willReadFrequently:true});
  g.scale(size/200,size/200);
  pattern(g,key,random);
  casting(g,key);
  const soft = canvas(size,size).getContext("2d",{willReadFrequently:true});
  const count = size*size, heights = new Float32Array(count);
  function blur(radius) {
    soft.globalCompositeOperation = "copy";
    soft.filter = "blur(" + radius*size/200 + "px)";
    soft.drawImage(source,0,0);
    const rgba = soft.getImageData(0,0,size,size).data;
    const field = new Uint8Array(count);
    for(let i=0; i<count; i++) field[i]=rgba[4*i];
    return field;
  }
  const fine = blur(.51);
  yield;
  const bevel = blur(1.34);
  yield;
  const dome = blur(3.9);
  yield;
  const broad = blur(8.4);
  yield;
  // Parallel hairlines in small irregular fans, as on the lip of the CRLS lid.
  soft.globalCompositeOperation="source-over";
  soft.filter="none";
  soft.clearRect(0,0,size,size);
  soft.scale(size/200,size/200);
  for (let n=0;n<78;n++) {
    const x=random()*200,y=random()*200, slope=.6+random()*1.1;
    for (let j=0;j<18;j++) {
      const t=random()*9, len=.3+random()**2*10;
      soft.lineWidth=.11+random()*.24;
      soft.strokeStyle="rgba(255,255,255,"+(.12+random()*.7)+")";
      soft.beginPath();
      const start=y+random()*4;
      soft.moveTo(x+t,start);
      soft.lineTo(x+t+len,start-len*slope+random()*.6);
      soft.stroke();
    }
  }
  const scuffs=soft.getImageData(0,0,size,size).data;
  // Each pour has different islands of oxidation, from broad patches to
  // small cloudy deposits. Interpolate at the same scale on either map.
  const salts=Array.from({length:3},(_,k)=>{
    const n=7<<k, grid=Float32Array.from({length:(n+1)**2},()=>2*random()-1);
    return (x,y)=>{
      const a=x*n/size,b=y*n/size,j=Math.floor(b)*(n+1)+Math.floor(a);
      const u=a%1,v=b%1;
      return (grid[j]*(1-u)+grid[j+1]*u)*(1-v)+(grid[j+n+1]*(1-u)+grid[j+n+2]*u)*v;
    };
  });
  const copper = key==="q" || key==="p", green = "jv".includes(key);
  const dark = "hoktL".includes(key);
  const scale = 200/size;
  for(let y=0,i=0; y<size; y++) {
    if (y%40===39) yield;
    for(let x=0; x<size; x++,i++) {
      const a=x*scale-100,b=y*scale-100,r2=a*a+b*b;
      // Preserve the machined outside seam. Roll the lips of the casting.
      let relief = .21*fine[i]+.33*bevel[i]+.29*dome[i]+.17*broad[i];
      if (key==="h") {
        // The eye swells under its lid. The pendant tear is convex too.
        const lens = (x,y) => Math.max(0,1-x*x-y*y)**1.4;
        relief += 42*lens((a-2)/53,(b+10)/24)+62*lens((a-4)/21,(b+13)/22)
          + 68*lens((a-37+.16*(b-34))/11,(b-34)/18)
          + 40*lens((a+22)/38,(b+39-.009*(a+13)**2)/7);
      }
      const cast = salts[2](x,y)*2+salts[1](x,y);
      heights[i]=(r2>7700 ? .71*fine[i]+.29*bevel[i] : relief)
        + cast*2.7 + (random()-.5)*3.25 - scuffs[4*i+3]*.054;
    }
  }
  const color = new Uint8ClampedArray(4*count), normal = new Uint8ClampedArray(color.length);
  for(let y=0,i=0; y<size; y++) {
    if (y%24===23) yield;
    for(let x=0; x<size; x++,i++) {
      const j=4*i,h=heights[i],a=x*scale,b=y*scale;
      const l=x?heights[i-1]:h, r=x+1<size?heights[i+1]:h;
      const t=y?heights[i-size]:h, d=y+1<size?heights[i+size]:h;
      const dx=(l-r)*size/22900,dy=(d-t)*size/22900;
      const norm=127/Math.sqrt(1+dx*dx+dy*dy);
      // Signed curvature of the sand cast surface, plus longer range occlusion.
      const crest=(4*h-l-r-t-d)*.014+(bevel[i]-dome[i])*.019;
      const cavity=clamp((broad[i]-bevel[i])*.013-crest*.25+(dome[i]-fine[i])*.004);
      const rim=(a-100)**2+(b-100)**2>7600;
      const clouds=salts[0](x,y)*1.23+salts[1](x,y)+salts[2](x,y)*.84;
      const grain=random()-.5, scuff=scuffs[j+3]/390;
      const polish=clamp((h-115)*.0063+crest*.44+clouds*.102+scuff*.98);
      const oxide=cavity*cavity*clamp(.65+clouds*.4+grain*.32)*(green?.69:key==="n"?.44:.15);
      const metal=(dark?80:green?92:copper?118:103)+clouds*9+grain*18;
      const tone=(metal+polish*39+scuff*76)*(1-(rim?.69:.36)*cavity);
      color[j]=tone*(copper?1.17:green?.91:dark?.97:1.01)+polish*8-oxide*17;
      color[j+1]=tone*(copper?.87:green?1.02:.96)+oxide*52;
      color[j+2]=tone*(copper?.71:green?1:dark?.94:.89)+oxide*43;
      color[j+3]=255;
      normal[j]=128+dx*norm;
      normal[j+1]=128+dy*norm;
      normal[j+2]=128+norm;
      normal[j+3]=Math.max(66,140+grain*25+50*cavity-68*polish-scuff*14);
    }
  }
  return { color:new Uint8Array(color.buffer), normal:new Uint8Array(normal.buffer), w:size,h:size };
}
