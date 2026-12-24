import shell from '../../viewer/campus/stata-shell.json' with {type:'json'}

// An illustrated drawing workspace on the laptop. Project the actual campus
// mesh so the student's drawing and the architecture in the background agree.
function drawing(c,W,H){
  const tau=Math.PI*2
  c.fillStyle='#102330';c.fillRect(0,0,W,H)
  c.lineWidth=1;c.strokeStyle='#28414a'
  for(let i=-29;i<=29;i++)for(const d of [-1,1]){
    c.beginPath();c.moveTo(204*i-980*d,-10);c.lineTo(204*i+1310*d,H+10);c.stroke()
  }
  const az=.56,el=.57
  const pts=shell.v.map(([x,y,z])=>{
    const u=x*Math.cos(az)-z*Math.sin(az),d=x*Math.sin(az)+z*Math.cos(az)
    return [985+u*8.45,671-8.45*(Math.cos(el)*y-Math.sin(el)*d),Math.cos(el)*d+Math.sin(el)*y]
  })
  const faces=[]
  for(let i=0;i<shell.i.length;i+=3){
    const vs=shell.i.slice(i,i+3).map(k=>pts[k]),[a,b,d]=vs
    const size=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
    if(size>=0)continue
    const roof=shell.i.slice(i,i+3).map(k=>shell.v[k][1])
    const top=Math.max(...roof)-Math.min(...roof)<1
    faces.push({vs,depth:a[2]+b[2]+d[2],top})
  }
  faces.sort((a,b)=>a.depth-b.depth)
  for(const {vs,top} of faces){
    c.fillStyle=top?'#e0a36b':'#266472'
    c.strokeStyle=top?'#f9d480':'#99e6e3'
    c.lineWidth=1.25;c.beginPath()
    for(const [x,y] of vs)c.lineTo(x,y)
    c.closePath();c.fill();c.stroke()
  }
  c.fillStyle='#0c1a24';c.fillRect(0,0,296,H);c.fillRect(0,0,W,85)
  c.fillStyle='#8be4d5';c.font='bold 29px Helvetica'
  c.fillText('Open Cambridge',33,52)
  c.fillStyle='#f6f1dc';c.font='bold 35px Helvetica'
  c.fillText('Stata Center',340,55)
  c.fillStyle='#b0cad0';c.font='24px Menlo';c.fillText('MIT    /    32',1345,50)
  c.font='bold 25px Helvetica';c.fillText('LAYERS',32,165)
  for(const [i,str] of ['Context','Envelope','Structure','Terrace','Entrances','Sketches'].entries()){
    const y=238+i*66
    if(i===1){c.fillStyle='#214b54';c.fillRect(14,y-36,268,54)}
    c.fillStyle=['#96aeba','#ffbe70','#77cfc4','#88b6ad','#6198aa','#61717a'][i]
    c.beginPath();c.arc(49,y-10,9,0,tau);c.fill()
    c.font='25px Helvetica';c.fillText(str,78,y)
  }
  c.fillStyle='#ffbf7c';c.fillRect(34,747,152,5)
  c.font='bold 28px Menlo';c.fillText('Study  03',34,809)
  c.fillStyle='#a1c5cd';c.font='24px Helvetica';c.fillText('Court geometry',34,860)
  c.fillStyle='#8ce1cc';c.font='22px Menlo';c.fillText('AXONOMETRIC',341,956)
  c.lineWidth=4;c.strokeStyle='#bce9e6';c.beginPath()
  for(let i=0;i<=4;i++){
    c.moveTo(1320+i*48,906);c.lineTo(1320+i*48,921)
  }
  c.moveTo(1320,921);c.lineTo(1512,921);c.stroke()
  c.fillStyle='#bce9e6';c.fillText('20 m',1450,955)
}
function keyboard(c){
  c.fillStyle='#242328';c.fillRect(0,0,1400,600)
  const rows=['~1234567890-=⌫',' QWERTYUIOP[]\\',' ASDFGHJKL;\'↵',' ZXCVBNM,./ ','⌃⌥⌘    ⌘⌥◀▲▶']
  for(let j=0;j<rows.length;j++){
    const y=82+j*104,l=rows[j].length
    for(let i=0;i<l;i++){
      const w=1392/l
      if(j===4&&i>3&&i<7)continue
      c.fillStyle='#0c0d11';c.beginPath()
      c.roundRect(7+i*w,y,w*(j===4&&i===3?4:1)-8,96,11);c.fill()
      c.fillStyle='#f5f4eb';c.font='33px Helvetica'
      c.fillText(rows[j][i],i*w+32,y+46)
    }
  }
  for(let i=0;i<14;i++){
    c.fillStyle='#0c0d11';c.fillRect(8+i*99,5,91,68)
    c.fillStyle='#dedad3';c.font='25px Helvetica';c.fillText(i===0?'esc':'F'+i,22+i*99,48)
  }
}
export function worktop(k,parent){
  const {T,group,place,mat,paint,box,ball,cylinder,rod,thread,contact,batch,rand}=k
  const silver=mat(0xbec1c0,.36,.62),black=mat(0x141518,.36,.32),steel=mat(0x303b3f,.34,.67)
  const wood=paint(1024,256,(c,W,H)=>{
    c.fillStyle='#9f6749';c.fillRect(0,0,W,H)
    for(let i=0;i<2880;i++){
      const x=W*rand(),y=H*rand()
      c.strokeStyle=i%3?'#581e0c2b':'#f7d18a58';c.lineWidth=.1+1.4*rand()
      c.beginPath()
      for(let u=0;u<1024;u+=14)c.lineTo(u,y+2*Math.sin((u+x)*.013)+3*Math.sin(u*.019+y*.05))
      c.stroke()
    }
  })
  const slats=[0xdac1aa,0xffd7bc,0xffecd1].map(color=>mat(color,.52,0,{map:wood,bumpMap:wood,bumpScale:.0012}))
  const table=group(parent)
  table.name='Courtyard study table'
  for(let j=0;j<6;j++)box(table,slats[j%3],0,.717,.261+j*.118,1.65,.048,.114,.005)
  for(const d of [-1,1]){
    const x=d*.642
    rod(table,steel,[x,.023,-.148],[x,.675,.393],.028)
    rod(table,steel,[x,.023,1.25],[x,.675,.69],.028)
    box(table,steel,x,.658,.558,.071,.057,.711,.006)
    box(table,steel,x,.392,.554,.057,.053,1.53,.003)
    for(const z of [-.14,1.25])contact(table,x,.009,z,.32,.28,.63)
    for(let i=0;i<2;i++)box(table,slats[(i+1)%3],0,.442,.556+d*(.517+.15*i),1.65,.045,.146,.005)
    for(let j=0;j<6;j++){
      cylinder(table,steel,x,.742,.261+j*.118,.006,.006,.002)
      cylinder(table,silver,x,.743,.261+j*.118,.003,.003,.002)
    }
  }
  contact(table,.05,.008,.48,2.91,2.38,.46)
  batch(table)
  const items=group(parent)
  items.name='Study materials'
  const paper=mat(0xfff0d6),green=mat(0x215957,.31,.32),cream=mat(0xffedbd),red=mat(0xcc5127,.51)
  // Soft contact around the laptop and the notebook.
  contact(items,.012,.743,.431,.577,.416,.79)
  contact(items,.037,.744,.536,.551,.232,.59)
  contact(items,-.216,.744,.685,.239,.094,.76)
  contact(items,-.334,.743,.421,.334,.392,.73)
  contact(items,-.266,.743,.675,.181,.154,.69)
  const panel=(parent,texture,x,y,z,w,h,lit=false)=>{
    const m=lit?new T.MeshBasicMaterial({map:texture,color:new T.Color(1.33,1.41,1.36)}):
      mat(0xffffff,.69,0,{map:texture})
    const o=place(parent,new T.PlaneGeometry(w,h),m,x,y,z)
    if(!lit){o.rotation.x=-Math.PI/2;o.rotation.z=Math.PI}
    return o
  }
  // Laptop opens away from the seated student.
  box(items,silver,0,.751,.422,.361,.016,.247,.007)
  box(items,black,0,.7591,.464,.32,.002,.135,.001)
  panel(items,paint(1400,600,keyboard),0,.7608,.464,.317,.134)
  box(items,mat(0x777776,.66,.5),0,.7592,.348,.148,.0006,.082)
  box(items,silver,0,.7598,.348,.1464,.0007,.0804)
  box(items,black,0,.758,.534,.318,.009,.011,.003)
  const screen=group(items,0,.754,.536)
  screen.rotation.x=.279
  box(screen,silver,0,.114,.002,.36,.231,.007,.0033)
  box(screen,black,0,.114,-.001,.357,.228,.004,.002)
  panel(screen,paint(1600,1000,drawing),0,.115,-.0031,.342,.211,true).rotation.y=Math.PI
  ball(screen,mat(0x536369,.12,.57),0,.224,-.0032,.0019,.0019,.0004)
  batch(screen)
  // A graph-paper notebook with architectural diagrams and pencil hatching.
  const notebook=group(items,-.345,.753,.437)
  notebook.rotation.y=.19
  box(notebook,green,0,-.006,0,.193,.01,.25,.005)
  box(notebook,paper,0,.005,0,.187,.015,.245,.004)
  const notes=paint(600,800,(c,w,h)=>{
    c.fillStyle='#fff2dd';c.fillRect(0,0,w,h)
    c.fillStyle='#95acba'
    for(let i=0;i<w;i+=23)for(let j=0;j<h;j+=23)c.fillRect(i,j,2,2)
    c.fillStyle='#29425d';c.font='44px Noteworthy, Georgia';c.fillText('Court studies',61,88)
    c.strokeStyle='#cb5e31';c.lineWidth=5;c.beginPath();c.moveTo(50,119);c.lineTo(374,109);c.stroke()
    c.strokeStyle='#263952';c.lineWidth=3
    for(let i=0;i<13;i++){
      c.beginPath()
      for(const [x,y] of [[80,330],[110,195],[241,145],[287,337],[438,241],[526,278],[485,417],[237,521],[80,330]]){
        c.lineTo(x+rand()*7+i*2.1,y+rand()*8+i*4)
      }
      c.stroke()
    }
    c.save();c.translate(73,630);c.rotate(-.035)
    c.font='italic 37px Georgia';c.fillStyle='#33465d'
    c.fillText('A = ½  b h',0,0);c.fillText('b = 15.2 m',3,57)
    c.fillText('h = 8.5 m',7,114)
    c.strokeStyle='#cb5e31';c.lineWidth=4
    c.beginPath();c.moveTo(310,16);c.lineTo(310,102);c.lineTo(458,102);c.closePath();c.stroke()
    c.restore()
  })
  panel(notebook,notes,0,.013,0,.186,.244)
  for(let j=0;j<15;j++)place(notebook,new T.TorusGeometry(.009,.0011,5,18),steel,.09,.006,-.107+j*.0151)
  rod(notebook,red,[-.085,.02,-.082],[-.047,.02,.075],.0044)
  rod(notebook,cream,[-.047,.02,.075],[-.043,.02,.091],.0044,.0002)
  rod(notebook,steel,[-.085,.02,-.082],[-.083,.02,-.074],.00475)
  batch(notebook)
  // Powder-coated flask, loop handle and small transfer decal.
  const bottle=group(items,-.256,.742,.67)
  cylinder(bottle,green,0,.09,0,.039,.038,.18)
  cylinder(bottle,green,0,.184,0,.033,.039,.009)
  cylinder(bottle,silver,0,.19,0,.033,.033,.007)
  cylinder(bottle,black,0,.203,0,.035,.035,.02)
  thread(bottle,black,[[-.014,.21,0],[-.022,.23,0],[0,.241,0],[.022,.23,0],[.014,.21,0]],.0045)
  ball(bottle,cream,0,.128,-.038,.016,.016,.0015)
  ball(bottle,red,0,.128,-.039,.011,.011,.0016)
  batch(bottle)
  const pages=group(items,.321,.753,.55)
  pages.rotation.y=-.11
  for(let i=0;i<3;i++){
    box(pages,[green,red,black][i],.008*i,.024*i,0,.193,.024,.253,.0025)
    box(pages,paper,.008*i,.024*i,0,.194,.02,.249)
  }
  batch(pages)
  batch(items)
  return table
}
