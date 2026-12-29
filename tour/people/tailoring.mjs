// Shared high-resolution profiles for the foreground cast. Vertex colours model
// diffuse occlusion in creases. Head anatomy comes from viewer/portrait.mjs.
export function tailoring(T, loft) {
  function tailored(rings, count, waves, ripple=.015) {
    const g=loft(rings,count)
    const p=g.getAttribute('position'), colors=[]
    for(let j=0;j<p.count;j++){
      const n=Math.floor(j/count)
      const [y,w,d,center=0,shade=1]=rings[n]
      const a=2*Math.PI*j/count
      const wave=Math.sin(waves*a+y*9)+.35*Math.cos(a*7-y*13)
      const f=1+wave*ripple
      const lift=(n===0||n===rings.length-1)?0:Math.min(w*.075,.005)*Math.cos(a*2.5+n*.83)
      p.setXYZ(j,p.getX(j)*f,y+lift,(p.getZ(j)-center)*f+center)
      const c=shade*(1+.063*wave+.03*Math.cos(a*3-y*20))
      colors.push(c,c,c)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    return g
  }
  const parka=tailored([
    [-.103,.004,.005,0,.43],[-.101,.201,.157,.007,.53],[-.092,.207,.161,.007,.91],
    [-.074,.209,.159,.007],[-.067,.201,.151,.007,.57],[-.052,.204,.152,.007,.88],
    [.024,.189,.142],[.042,.175,.129,0,.56],[.058,.185,.139],
    [.139,.18,.135],[.152,.17,.127,0,.56],[.167,.179,.137,0,.94],
    [.241,.183,.139,.003],[.255,.177,.13,.008,.56],
    [.272,.191,.138,.008,.96],[.343,.195,.148,.012],[.358,.188,.137,.011,.55],
    [.378,.199,.15,.009],[.447,.203,.145,.004],[.46,.199,.137,0,.64],
    [.475,.206,.14],[.516,.208,.125],[.543,.15,.097,0,.72],[.59,.071,.069,0,.48]
  ],20,6,.012)
  const coat=tailored([
    [-.271,.007,.02,-.048,.3],[-.27,.247,.253,-.008,.62],
    [-.252,.253,.26,-.012,.95],[-.176,.241,.237,-.006],[-.063,.226,.192],
    [.057,.185,.148],[.161,.153,.128,0,.83],[.19,.15,.126],
    [.274,.162,.134,.006],[.36,.179,.144,.014],[.423,.189,.139,.012],
    [.49,.208,.124,-.001],[.517,.198,.106,-.009],[.553,.132,.078,0,.72],[.583,.081,.063,0,.54]
  ],20,8,.032)
  // Leave a widening opening at the front hem for the forward stride.
  const panels=[]
  for(let k=0;k<coat.index.count;k+=3){
    const a=coat.index.getX(k),b=coat.index.getX(k+1),c=coat.index.getX(k+2)
    const mid=(a+b+c)/3
    const col=Math.min(a%20,b%20,c%20)
    if(mid<99&&(col<3||col>=17))continue
    panels.push(a,b,c)
  }
  coat.setIndex(panels)
  const jacket=tailored([
    [-.072,.003,.003,0,.28],[-.069,.196,.157,0,.51],[-.057,.205,.169],
    [-.034,.202,.16,0,.89],[-.025,.196,.152,0,.48],[-.014,.199,.148],
    [.01,.192,.144,0,.89],[.043,.181,.136,0,.72],[.057,.185,.137],
    [.147,.167,.129,0,.92],[.182,.157,.122,0,.77],[.21,.163,.128],
    [.285,.17,.126,.014],[.38,.187,.139,.012],[.454,.203,.139,.005],
    [.513,.205,.114],[.548,.137,.091,0,.82],[.57,.066,.074,0,.46]
  ],18,5,.026)
  const upper=tailored([
    [-.478,.004,.008,0,.58],[-.456,.052,.052],[-.425,.065,.069],
    [-.399,.061,.066,-.004,.71],[-.377,.065,.071,.007],
    [-.356,.062,.069,.009,.77],[-.332,.066,.072,.006],
    [-.248,.078,.082,.003],[-.15,.087,.102],[-.093,.093,.11,-.005,.88],
    [-.045,.092,.112,-.005,.61],[0,.096,.11,-.006,.55],[.072,.02,.025,0,.35]
  ],14,4,.022)
  const lower=tailored([
    [-.418,.003,.006,0,.38],[-.407,.054,.064,0,.65],[-.389,.057,.066],
    [-.375,.051,.057,.001,.7],[-.356,.055,.062,-.005],
    [-.33,.046,.051,0,.73],[-.30,.049,.052],[-.186,.06,.069,-.012],
    [-.124,.065,.073,-.016],[-.086,.059,.061,-.011,.87],
    [-.066,.062,.069,-.003],[-.052,.059,.066,0,.7],
    [-.031,.062,.067],[-.01,.058,.065,0,.82],[.017,.06,.06],[.041,.018,.02]
  ],14,5,.023)
  const sleeve=tailored([
    [-.277,.008,.007,0,.41],[-.274,.039,.041,0,.7],[-.247,.04,.043],
    [-.24,.039,.041,0,.56],[-.23,.049,.053],[-.208,.05,.055],
    [-.188,.047,.05,0,.81],[-.106,.052,.062],[-.082,.054,.062],
    [-.054,.051,.055,.003,.65],[-.037,.057,.059,.005],
    [-.02,.051,.056,0,.77],[.01,.056,.06],[.035,.044,.04],[.056,.002,.002]
  ],14,4,.025)
  const boot=tailored([
    [-.069,.004,.005,.049,.37],[-.067,.055,.136,.046,.72],
    [-.059,.056,.144,.05],[-.044,.054,.143,.049],[-.032,.052,.125,.034],
    [-.012,.051,.096,.013],[.017,.052,.074,-.008,.85],
    [.042,.05,.067,-.009,.57],[.045,.005,.006]
  ],18,2,.005)
  const sole=loft([
    [-.085,.005,.006,.049],[-.084,.053,.137,.047],[-.08,.056,.143,.05],
    [-.065,.057,.146,.05],[-.059,.056,.144,.05],[-.057,.003,.01,.049]
  ],18)
  return {parka,coat,jacket,upper,lower,sleeve,boot,sole}
}

// The shopfront pair and neighbouring walkers are close enough for profile
// details. Shape the hair around their skulls and leave the hairline irregular.
export function portraitDetail({ball,neck,skin,hair,i,style,shade}){
  const face=(...a)=>ball(neck,...a)
  const curl=style.includes('c'),long=style.includes('l'),tied=style.includes('t')&&!long
  for(const side of [-1,1]){
    face(0xbfb2a7,side*.032,.003,.089,.015,.005,.005)
    face(0x31231c,side*.032,.003,.094,.005,.005,.002)
    face(0xe8e3d7,side*.032-.001,.004,.096,.001,.001,.001)
    face(hair,side*.033,.021,.096,.023,.003,.004).rotation.y=side*.44
    if(tied||long)face(0xeac886,side*.089,-.038,-.007,.004,.009,.004)
    if(i===2){
      // Thin framed glasses, side arms and a short beard.
      face(0x49352d,side*.035,.003,.104,.033,.02,.004)
      face(0x615349,side*.034,.004,.107,.029,.016,.004)
      face(0x302b29,side*.075,.009,.053,.003,.004,.059).rotation.y=-side*.16
      face(hair,side*.064,-.054,.007,.012,.053,.024).rotation.x=-.12
      face(shade(hair,1.2),side*.041,-.089,.043,.034,.02,.043).rotation.z=side*.41
    }
  }
  if(i===2){
    face(0x312a27,0,.007,.106,.012,.003,.002)
    face(hair,0,-.107,.067,.045,.021,.024)
    face(hair,0,-.051,.094,.028,.005,.005)
  }
  face(hair,0,.07,-.012,.091,.071,.105)
  face(hair,0,.006,-.059,.084,.096,.061)
  for(let k=0;k<(curl?28:16);k++){
    const a=k*2.39996,s=Math.sin(a),c=Math.cos(a)
    const tint=shade(hair,.77+.48*(.5+.5*Math.sin(43*k)))
    const y=.049+.031*c+.011*Math.sin(k*3.621)
    if(curl){
      face(tint,.075*s,y,.09*c-.012,.041,.057+.021*Math.sin(k*3.2),.037).rotation.z=s*.26
      face(tint,.055*s,.112+.012*s,.049*c,.041,.041,.046)
    }else{
      const lock=face(tint,.068*s,y+.013,.078*c-.019,.021,.065,.034)
      lock.rotation.x=.28+.14*c
      lock.rotation.z=s*.13-.21
      if(long&&c<.5){
        const strand=face(tint,.076*s,-.052+.013*s,.078*c-.051,.023,.165+.022*c,.047)
        strand.rotation.x=.21+.06*c
        strand.rotation.z=.127*s
      }
    }
  }
  if(tied){
    face(hair,0,.062,-.127,.044,.041,.046)
    face(0x493147,0,.049,-.146,.034,.033,.037)
    for(let k=0;k<8;k++){
      const tint=shade(hair,.61+.09*k)
      face(tint,.021*Math.sin(k*2.4),-.024,-.172+.014*Math.cos(k*2.4),.02,.108,.024).rotation.x=.39
    }
  }
}
