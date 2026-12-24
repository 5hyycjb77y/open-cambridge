// Original seated figure. The over-shoulder view keeps the screen, sleeves
// and both hands in view. Neck and finger poses depend only on shot time.
export function student(k,parent){
  const {T,group,place,mat,paint,box,ball,cylinder,rod,thread,loft,contact,batch,rand}=k
  const pi=Math.PI,tau=pi*2
  const knit=paint(512,512,c=>{
    c.fillStyle='#cdc5b9';c.fillRect(0,0,512,512)
    for(let y=0;y<512;y+=6)for(let x=0;x<512;x+=4){
      c.fillStyle=rand()<.5?'#9c9285':'#b2ada8'
      c.fillRect(x+1,y+3,1,3);c.fillRect(x+3,y,1,3)
      c.fillStyle=rand()<.5?'#edede8':'#fbf2ec';c.fillRect(x,y+2,2,2)
    }
  })
  knit.wrapS=knit.wrapT=T.RepeatWrapping;knit.repeat.set(.94,.82)
  const cloth=color=>mat(color,.91,0,{map:knit,bumpMap:knit,bumpScale:.00081})
  const skin=mat(0x9e6b53,.69),nail=mat(0xc99376,.47),lip=mat(0x7a382c),white=mat(0xd8d4c9)
  const jacket=cloth(0xd69a60),rib=cloth(0x905622),hem=cloth(0xb07c43),stitch=mat(0xc18b58),pants=cloth(0x24374f)
  const ink=mat(0x14171c,.52),bronze=mat(0xb38852,.32,.66),alloy=mat(0x414c52,.29,.71)
  const hair=[0x261912,0x3a261b,0x21140d,0x493125,0x553322].map(c=>mat(c,.57))
  const body=group(parent)
  body.name='Student in a knitted sweatshirt'
  ball(body,pants,0,.55,.012,.181,.098,.145)
  for(const d of [-1,1]){
    const knee=[d*.107,.529,.351]
    rod(body,pants,[d*.086,.545,.024],knee,.095,.076)
    ball(body,pants,...knee,.078,.077,.077)
    rod(body,pants,knee,[d*.11,.092,.303],.075,.047)
    box(body,white,d*.113,.021,.338,.115,.042,.271,.02)
    box(body,ink,d*.113,.058,.336,.111,.071,.267,.034)
    ball(body,ink,d*.114,.096,.311,.056,.051,.075)
    for(let j=0;j<5;j++)rod(body,white,[d*.112-.036,.118-j*.005,.338+j*.014],
      [d*.112+.036,.118-j*.005,.338+j*.014],.002)
    contact(body,d*.11,.008,.33,.232,.41,.58)
  }
  loft(body,jacket,[
    [.525,.109,.081,.013],[.545,.174,.135,0],[.601,.179,.139,-.004],[.616,.188,.152,-.006],
    [.64,.181,.145,-.01],[.651,.191,.137,-.012],[.69,.181,.123,-.008],[.74,.173,.132,.001],
    [.763,.177,.137,.003],[.792,.179,.134,.016],[.802,.168,.133,.026],[.872,.183,.142,.04],
    [.927,.197,.132,.05],[.98,.201,.129,.062],[1.016,.178,.1,.078],[1.05,.119,.083,.088],[1.064,.07,.069,.098]
  ])
  loft(body,hem,[[.542,.172,.142,0],[.558,.181,.146,0],[.6,.185,.145,-.005]])
  loft(body,skin,[[.991,.082,.074,.084],[1.048,.073,.066,.098],
    [1.103,.058,.061,.117],[1.17,.051,.057,.148]])
  ball(body,rib,0,1.035,.075,.106,.067,.082)
  ball(body,hem,0,1.021,.026,.148,.067,.097)

  // A folded hood, bound edges and inset seam lines around each sleeve.
  loft(body,jacket,[[.79,.022,.018,-.122],[.823,.074,.046,-.121],[.875,.121,.056,-.108],
    [.93,.157,.072,-.079],[.984,.155,.104,-.024],[1.015,.165,.114,.001],
    [1.05,.158,.127,.019],[1.065,.133,.141,.036],[1.084,.122,.131,.054],[1.092,.104,.112,.061],[1.04,.046,.055,.089]])
  thread(body,hem,[[0,.806,-.146],[0,.867,-.166],[0,.926,-.152],[0,1.016,-.115],[0,1.077,-.076]],.0023)
  const stitches=mat(0xae7038)
  for(let i=-1;i<=1;i++){
    const a=i*.002
    thread(body,i?stitch:stitches,[[a,.809,-.143],[a,.868,-.167],[a,.908,-.151],[a,.989,-.128],[a,1.006,-.116]],.0012)
  }
  for(let i=0;i<3;i++){
    const row=[]
    for(let j=0;j<37;j++){
      const a=pi*j/36
      row.push([.124*Math.cos(a),1.083-i*.00132,.051-.133*Math.sin(a)])
    }
    thread(body,i===1?rib:hem,row,.0012)
  }
  const fingers=[]
  for(const s of [-1,1]){
    const sleeve=group(body,s*.198,.939,.052)
    sleeve.rotation.z=.068*s
    sleeve.rotation.x=-.29
    loft(sleeve,jacket,[
      [-.259,.038,.049],[-.248,.067,.071],[-.208,.067,.075],[-.198,.078,.072],
      [-.18,.063,.071],[-.162,.067,.076],[-.14,.072,.077],[-.13,.067,.069],
      [-.068,.076,.074],[-.019,.079,.084],[.03,.075,.078],[.061,.057,.065],[.079,.036,.039],[.088,.001,.001]
    ])
    thread(body,hem,[[s*.174,1.016,.059],[s*.156,.982,-.014],
      [s*.161,.932,-.036],[s*.146,.878,-.026],[s*.154,.831,.021]],.0026)
    thread(body,stitch,[[s*.146,1.032,.067],[s*.157,.98,-.009],[s*.162,.938,-.028]],.0012)
    // Rolled cotton cuffs and the foreshortened forearms.
    const elbow=[s*.212,.748,.108],wrist=[s*.102,.797,.346]
    ball(body,jacket,...elbow,.076,.073,.069)
    const fore=group(body,...elbow)
    fore.quaternion.setFromUnitVectors(k.V(0,1,0),k.V(...wrist).sub(k.V(...elbow)).normalize())
    loft(fore,jacket,[[0,.073,.073],[.037,.069,.073],[.053,.076,.071],[.074,.063,.069],
      [.097,.067,.067],[.122,.064,.064],[.175,.056,.059],[.192,.063,.058],
      [.21,.056,.052],[.229,.052,.049],[.239,.04,.034]])
    loft(fore,rib,[[.224,.049,.048],[.23,.046,.044],[.268,.039,.035],[.27,.037,.032]])
    for(let i=0;i<29;i++){
      const a=i/29*tau,b=Math.cos(a),c=Math.sin(a)
      rod(fore,hem,[.046*b,.231,.044*c],[.039*b,.267,.035*c],.00126)
    }
    batch(fore);batch(sleeve)
    const palm=group(body,s*.116,.79,.331)
    palm.rotation.y=-s*.34
    ball(palm,skin,0,-.001,.006,.032,.022,.043)
    ball(palm,skin,0,.005,.049,.043,.023,.054)
    ball(palm,skin,-s*.02,.002,.043,.023,.022,.036)
    // Articulated carpal knuckles, two bent joints and rounded fingertips.
    for(let i=0;i<4;i++){
      const x=s*(i-1.5)*.0192,len=[.066,.074,.069,.055][i]
      const finger=group(palm,x,.006,.074-.003*i)
      finger.rotation.y=.084*(i-1.5)*s
      const bent=[[0,0,0],[0,.005,len*.47],[0,-.009,len*.80],[0,-.026,len]]
      for(let j=0;j<3;j++)rod(finger,skin,bent[j],bent[j+1],.0104-j*.0007,.0098-j*.0007)
      for(const [j,v] of bent.entries())ball(finger,skin,...v,.0105-j*.00068,.0104-j*.00064,.0103-j*.00063)
      ball(finger,nail,0,-.016,len*.97,.006,.002,.007).rotation.x=.79
      fingers.push([finger,s,i]);batch(finger)
    }
    const thumb=[[-s*.018,0,.019],[-s*.042,-.006,.05],[-s*.046,-.015,.081]]
    for(let j=0;j<2;j++)rod(palm,skin,thumb[j],thumb[j+1],.017-j*.004,.013-j*.003)
    ball(palm,skin,...thumb[1],.0135,.0135,.0135)
    ball(palm,skin,...thumb[2],.011,.012,.013)
    batch(palm)
    contact(body,s*.093,.762,.41,.164,.239,.64)
  }
  batch(body)
  const head=group(body,0,1.181,.159)
  head.name='Head and headphones'
  loft(head,skin,[[-.11,.012,.021,.053],[-.101,.037,.046,.041],[-.083,.056,.067,.026],
    [-.047,.073,.086,.01],[-.015,.079,.098,0],[.017,.082,.096,.001],
    [.063,.074,.081,-.001],[.102,.056,.06,-.012],[.119,.011,.025,-.022]])
  ball(head,skin,0,-.013,.099,.013,.029,.013).rotation.x=-.41
  ball(head,skin,0,-.032,.106,.012,.009,.011)
  ball(head,lip,0,-.059,.094,.017,.004,.006)
  for(const s of [-1,1]){
    ball(head,skin,s*.078,-.017,.005,.015,.03,.021)
    ball(head,hair[2],s*.035,.015,.089,.022,.004,.006).rotation.z=-s*.16
    ball(head,white,s*.033,-.003,.089,.016,.004,.004)
    ball(head,ink,s*.031,-.004,.091,.006,.004,.004)
    // Metal temple arms and oval optical rims.
    thread(head,bronze,[[s*.091,.005,-.01],[s*.085,.001,.062],[s*.069,.002,.11]],.0021)
    const rim=place(head,new T.TorusGeometry(.029,.0017,7,40),ink,s*.039,-.007,.11)
    rim.scale.y=.81;rim.rotation.y=s*.16
  }
  rod(head,ink,[-.011,-.004,.115],[.011,-.004,.115],.0018)
  ball(head,hair[0],0,.019,-.051,.093,.112,.081)
  // Fine comb lines from the neck to the clasp, following the skull contour.
  for(let j=0;j<191;j++){
    const a=pi*(j/190-.5),si=Math.sin(a),co=Math.cos(a),u=rand()*.005
    const row=[[-.04,.043,.04],[-.074,.053,.052],[-.055,.071,.061],
      [-.023,.088,.079],[.014,.094,.087],[.046,.093,.089],[.063,.081,.083],[.089,.061,.077]]
    const line=row.map(([y,w,d],i)=>[si*w*(1-.045*Math.sin(3*a+i)),y+(i<=2?.009*Math.sin(a*5+2)+.011*(1-co)+u:0),-.052-co*(d+u)])
    thread(head,hair[j%14===0?4:j%4],line,.0011+rand()*.00144,2)
  }
  ball(head,hair[1],0,.077,-.008,.096,.068,.112)
  ball(head,hair[0],0,.097,-.124,.066,.071,.068)
  // Swept strands are tapered by their varying radii. A few flyaways catch
  // the late sun, breaking up the silhouette without a camera-facing card.
  for(let j=0;j<151;j++){
    const p=(j+.5)/151,q=p*tau,co=Math.cos(q),si=Math.sin(q),r=rand()
    const ring=[[si*.092,.023+.043*co,-.004+.109*co],[si*.096,.07+.054*co,-.031+.076*co],
      [si*.081,.095+.056*co,-.076+.039*co],[si*.057,.095+.047*co,-.127+.026*co],
      [si*.029,.099+.038*co,-.152],[0,.109,-.143]]
    thread(head,hair[j%13===0?4:j%4],ring,.0028+.0032*r,3)
  }
  for(let i=0;i<83;i++){
    const q=tau*i/83,r=.063+rand()*.008
    const loop=Array.from({length:14},(_,j)=>{
      const t=j*2*pi/13,x=Math.cos(t)*r,y=Math.sin(t)*r
      return [x,.1+Math.cos(q)*y,-.129+Math.sin(q)*y]
    })
    thread(head,hair[i%4],loop,.0012+rand()*.0015,2)
  }
  for(let i=0;i<42;i++){
    const a=tau*i/42
    const points=Array.from({length:13},(_,j)=>{
      const t=a+j/12*2.9,r=.084+.01*Math.sin(a*4+j*.65)
      return [r*Math.cos(t),.10+r*Math.sin(t),-.13-.019*Math.cos(t*3+a)]
    })
    thread(head,hair[i%5],points,.0006,2)
  }
  for(const s of [-1,1]){
    const cup=group(head,s*.096,-.008,.003)
    ball(cup,ink,0,0,0,.023,.057,.047)
    for(const [x,r,h,m] of [[.013,.048,.018,alloy],[.023,.045,.003,bronze],[.028,.043,.01,alloy]]){
      const disc=cylinder(cup,m,s*x,0,0,r,r,h)
      disc.rotation.z=pi/2
    }
    ball(cup,ink,s*.033,0,0,.006,.04,.04)
    rod(cup,alloy,[s*.014,.031,0],[s*.009,.083,-.009],.007)
    for(let j=0;j<3;j++){
      const h=.009+.004*(j===1)
      rod(cup,bronze,[s*.039,-h,(j-1)*.006],[s*.039,h,(j-1)*.006],.00165)
    }
    batch(cup)
  }
  for(const z of [-.018,-.008,.002])thread(head,ink,[[-.105,.066,z],[-.087,.125,z],[0,.163,z],[.087,.125,z],[.105,.066,z]],.008)
  batch(head)
  return t=>{
    const x=t*8
    head.rotation.set(.255+.024*Math.sin(3*x)+.074*Math.sin(x*1.79),.037*Math.cos(3.7*x)-.061,.024*Math.sin(x*2.9))
    for(const [f,s,i] of fingers){
      const typing=Math.sin(x*8.2+s*1.37+i*4.32)+.55*Math.sin(18.2*x+i*2.1)
      f.rotation.x=-.135+.139*typing
    }
  }
}
