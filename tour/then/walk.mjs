// Staged foot traffic, independent of the modern routes. Shared format with
// ../people/cast.mjs, plus local ground elevation for the crossing pair.
// The D silhouette uses a calf-length skirt and F is a flat cap.
export const oldSquare=[
  [-5.21,3.54,0,6.01,1.79,0x403128,'s',0,-.108],
  [-4.24,3.24,0,6.01,1.68,0x355254,'D',0,-.108],
  [-10.28,-10.92,0,0,1.77,0x43352a,'F',1.92],
  [-9.14,-11.21,0,0,1.65,0x794338,'D',-1.28],
  [-5.55,-22.24,0,6.51,1.74,0x252f38,'s'],
  [-21.86,-10.87,6.54,0,1.65,0x846845,'D'],
  [-22.41,-11.86,6.54,0,1.82,0x303738,''],
  [-13.88,-11.01,0,0,1.68,0x445051,'F',-2.95],
  [-5.65,-33.21,0,7.23,1.83,0x4e3731,'F'],
  [-32.11,-11.77,6.41,0,1.73,0x433331,''],
  [-35.37,-11.54,0,0,1.61,0x6c3831,'Ds',1.52],
  [-34.25,-11.35,0,0,1.71,0x223337,'',-1.74],
  [-39.75,-10.85,-5.87,0,1.72,0x846346,'D'],
  [-59.1,-11.6,7.27,0,1.8,0x332927,'F']
]

export function wardrobe(loft){
  const brim=loft([[-.009,.001,.001],[-.008,.157,.16],[.003,.162,.168],[.009,.16,.168],[.01,.001,.001]],24)
  const crown=loft([[0,.109,.119],[.067,.104,.116],[.086,.095,.102],[.099,.069,.076],[.104,.001,.001]],20)
  const ribbon=loft([[0,.111,.121],[.028,.11,.12]],18)
  const skirt=loft([[-.676,.002,.002],[-.674,.331,.394],[-.645,.337,.39],
    [-.477,.281,.294],[-.278,.23,.224],[-.08,.203,.169],[.09,.177,.127]],24)
  const p=skirt.getAttribute('position')
  for(let k=0;k<p.count;k++){
    const fold=1+.044*Math.sin(k*Math.PI*2/3)
    p.setXYZ(k,p.getX(k)*fold,p.getY(k)+.006*Math.sin(k),p.getZ(k)*fold)
  }
  skirt.computeVertexNormals()
  return {brim,crown,ribbon,skirt}
}

export function outfit({style,i,neck,torso,pelvis,ball,piece,joint,cube,garments,coat}){
  const dress=style.includes('D'),cap=style.includes('F')
  const hat=joint(neck,0,.059,0)
  hat.rotation.z=dress ? .082 : -.027
  hat.rotation.x=cap ? .121 : .042
  const color=dress?(i%3?0xceb184:0x743226):[0x211c18,0x4d3f32,0x352c27][i%3]
  const scale=dress?1.27:1
  if(cap){
    ball(hat,color,0,.028,-.006,.127,.073,.14)
    ball(hat,color,0,.002,.092,.098,.011,.068)
  }else{
    piece(hat,garments.brim,color,0,0,0,scale,1,scale)
    piece(hat,garments.crown,color,0,.004,0,1,dress ? .88 : 1.18,1)
    piece(hat,garments.ribbon,dress?coat:0x130f11,0,.011)
  }
  ball(torso,0xd5c7a7,0,.529,.097,.081,.069,.044)
  if(dress){
    for(const s of [-1,1])ball(hat,coat,-.108,.052,s*.028,.024,.034,.042)
    ball(hat,0x977241,-.119,.053,0,.024,.024,.024)
    ball(torso,0x422d21,0,.142,0,.184,.025,.139)
    const skirt=piece(pelvis,garments.skirt,i%3===0?0x362e2d:coat)
    return skirt
  }
  piece(torso,cube,0x431e1c,0,.415,.147,.042,.216,.018)
  for(const side of [-1,1]){
    const lapel=piece(torso,cube,coat,side*.059,.422,.14,.052,.237,.023)
    lapel.rotation.z=-side*.35
  }
  for(let j=0;j<3;j++)ball(torso,0x9b7953,0,.085+j*.079,.142,.007,.007,.007)
}
