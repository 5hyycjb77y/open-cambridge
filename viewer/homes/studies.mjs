// Hand-drawn elevations. Local wall ordinals are pinned to the matching
// mesh and lot in the companion index. Measurements in feet. Window tuples
// contain a face, centre, overall width, light count and optional settings.
const white = 0xf2eee5;
function aberdeen(id, main, width, face, bearing, paint, floors, opt) {
  return { id, main, bearing, paint, floors, pattern: opt.pattern, attic: 2,
    windows: [[main,6.17,9.54,3]],
    porch: { face, width, returns:[face-1,face+1], open:1, doorWidth:3.08, steps:[9.3,5,4.45],
      posts:[.46,7.03,width-.46], doors:[7.54,11.5], enclosed:[2,2], ...opt },
  };
}

export const studies = {
  // Two smaller buildings north of Elmwood. Only 33-A has its own
  // address point. The garage has two vehicle bays and no assigned entry.
  8045:{
    id:"999-3557",main:0,bearing:106.94,
    mesh:1756184652,adjusted:true,elmwood:true,lap:true,
    paint:"f1dda6 faf8ed 504d40 fbfaef",floors:[.48,11.45],pattern:"plain",windows:[],
  },
  8086:{
    id:"306-14",addresses:[32112],main:5,bearing:106.09,
    mesh:472529466,adjusted:true,elmwood:true,lap:true,
    paint:"f1dda6 faf8ed 504d40 fbfaef",floors:[.26,6.14],pattern:"plain",windows:[],
  },
  // The street house is 52. Point 8615 belongs to 50 behind it.
  8177:{
    id:"279-57",addresses:[8616],main:0,bearing:77.366,
    mesh:4101396734,adjusted:true,holworthy:true,lap:true,
    paint:"bdc3a9 f5f3e8 43473e f6f6f0",floors:[2.54,12.8],pattern:"plain",windows:[],
  },
  // 25 Homer Avenue on the parcel labelled 25–31. The smaller block
  // across the side drive has its own model and entrance.
  8137:{
    id:"274-38",addresses:[5856],main:2,bearing:263.656,
    mesh:3919165989,adjusted:true,homer:true,masonry:"#b6c2c4",
    paint:"955042 4a4443 372f2e f2eee5",floors:[.2,8.75,17.22,25.68],pattern:"plain",windows:[],
  },
  // Behind 1–2 on the same lot. The entry faces the first house.
  8007:{
    id:"316-26",addresses:[6180],main:0,bearing:268.456,
    mesh:164955855,adjusted:true,cottage:true,lap:true,
    paint:"d5cec0 f5edde 634938 424038",floors:[1.14],pattern:"plain",windows:[],
  },
  // 1–2 Brattle Circle. One of several buildings on the same lot.
  // The two Master Address records attach to this particular wing.
  8015:{
    id:"316-13",addresses:[31866,31867],main:0,bearing:268.456,
    mesh:786080047,adjusted:true,circle:true,lap:true,
    paint:"a19784 f3e9d6 343034 252529",floors:[.98,11.65],pattern:"six",windows:[],
  },
  // 22–24 Meacham Road. The 2023 and 2026 flights show the same
  // central path. A hedge hides the stair treads in both surveys.
  13297:{
    id:"45-2",main:9,bearing:320,mesh:395613727,adjusted:true,lap:true,roofCaps:3,
    paint:"8c938f f9f7ee 312e30 29292b",floors:[2.13,12.11,22.27],
    porch:{meacham:true,face:22,turned:true,steps:[8.92,4.74,2.16],
      railColor:0x434344,tread:0x655f5c,riser:0xddd9cd},
    garden:{edge:[-38767,64956,-39832,64093]},
  },
  // 38–40 Speridakis Terrace. Two side flights land on the same
  // porch. The dark paint is an estimate from the monochrome survey.
  3987:{
    id:"700-44",main:9,bearing:39,mesh:1791333034,adjusted:true,lap:true,
    paint:"535961 f5f2ea d1c5b3 23252b",floors:[2.62,12.53],pattern:"plain",windows:[],
    porch:{crossLanding:true,face:11,iron:true,tread:0x6b645f,riser:0x555055,
      railColor:0x302f34,steps:[1.48,2.32,2.48],right:[1.27,2.61,2.94]},
  },
  // The City groups 36–40 Huron. CHC 182794–96 show the same
  // north-facing portico, including the return behind the left rail.
  11159:{
    id:"159-9",main:72,bearing:328,paint:"e7e2db fff9ec 151d2a 30313a",
    mesh:4182586271,adjusted:true,huron:true,lap:true,roofCaps:11,floors:[3.08,14.24,25.26],
    porch:{face:72,turned:true,tread:0xaca99e,riser:0x8f8a7f,
      steps:[6.04,5.19,3.69],
      walk:{width:4.87,concrete:true,verge:1,garden:{edge:[-41136,25290,-42851,24249]}}},
  },
  // 29 Reservoir. Read the present stepped porch and the two stair
  // openings in 196796. The earlier survey predates the extended mansard.
  9427:{
    id:"234-36",main:48,bearing:83,paint:"a2a4d1 f7f4ed 212a44 282b34",
    mesh:4157985530,
    chimneys:[[24.46,-19.32,5.28,2.82,38.2,47.96,"pots"],[2.56,-38.39,3.09,3.23,37.2,47.39]],
    floors:[3.74,14.98,26.35],pattern:"plain",windows:[],
    porch:{reservoir:true,face:43,tread:0x394054,riser:0x262e42,
      steps:[8.09,9.77,5.03],left:[2.94,5.34,3.58],
      walk:{width:6.6,verge:1.04,concrete:true,garden:{edge:[-65761,5090,-65642,5791]}}},
    colors:[[[18,19,20,21,22,23,35,36,37,0,1,2,3,26,27],"#f3efe9"]],
  },
  // 37 Huron. The porch roof has three walls down to the ground
  // in the tile. The door in CHC 181248 faces the mapped front stair.
  11226:{
    id:"141-41",main:11,bearing:151,paint:"833f35 f6f2eb 593028 faf8ee",masonry:"#bd988c",
    mesh:3247065812,chimneys:[[-13.27,-9.04,2.35,3.06,21,28.62,"hood"]],
    floors:[4.12,13.56],pattern:"three",windows:[],
    colors:[[[17,2,3,18,19,20],"#f2efe8",null,"boards"]],
    porch:{face:18,width:8.54,returns:[20,19],open:1,cap:14.49,doors:[2.98],
      steps:[4.85,4.84,5.42],post:.64,posts:[.53,8.01],turned:true,
      stairColor:0x393a39,iron:true,apron:0x885547,
      walk:{x:5.25,width:4.5,verge:.55,concrete:true}},
  },
  // Paired March 2019 staff views in CHC 10334. The older white
  // house in 10345 is a different building. Keep the private entrances
  // behind the fences unmarked.
  6543:{
    id:"399-32",main:9,bearing:116,paint:"d1b48b f5f1e8 565954 fafafa",adjusted:true,
    floors:[.23,9.59,18.94],pattern:"picture",windows:[],
    dana:{axis:19.08,project:.73,belt:9.06,columns:[6.85,16.15,26.03,33.58]},
  },
  // 182 Brattle. The front faces the garden path on the east. The
  // mapped platform to the left belongs to the setback wing.
  8400:{
    id:"306-2",main:36,bearing:73,paint:"67574b ece2cf 624236 f0eadd",adjusted:true,
    floors:[2.14,12.81],pattern:"plain",windows:[],
    arch:{x:9.27,radius:6.45,rise:3.59,spring:18.51,depth:5.46},
    garden:{edge:[-68339,-5415,-68436,-4997],bands:[[15.52,1.18],[23.17,1.16]]},
    bay:{x:30.88,width:7.06,face:3.87,depth:1.98,bottom:.85,top:23.52,rise:.48,
      lights:[[3.95,6.35,3.11,0],[15.84,6.38,3.07,0]]},
  },
  14145:{
    id:"645-8",main:20,bearing:185,lap:true,floors:[.31,10.86,20.23,29.85],
    paint:"a19b8c f0eade 573f30 202122",balconies:{height:15.49,deck:10.86},
  },
  // 61 and 69 share a lot. These are the separate City address
  // points on either side of the court. Each house has its own
  // balcony widths, roof elevations and folded corner.
  12236:{
    id:"97-5",addresses:[32042],main:51,bearing:192,lap:true,
    paint:"d5a391 f1dfb5 713622 faf6e9",floors:[1.25,11.04,22.18],
    bolton:{
      axis:63,angle:102,apron:.1,returns:[62,64],bands:[10.93,21.86],
      court:[[84,83,61,60,true],[81,82,65,66,false]],
      tower:36.71,turn:[[79,236],[68,192],[69,149],[70,192],[71,102],[72,158],[73,102],[74,63]],
      inside:[[33.7,1.55],[38.04,1.55],[40.9,-.94],[42.88,-.94],[42.88,-4.21],[45.51,-6.85],[45.51,-11.4]],
    },
  },
  12225:{
    id:"97-1",addresses:[31816],main:73,bearing:193,lap:true,
    paint:"d9a895 f5e3bd 784130 faf6e9",floors:[1.37,11.37,22.58],
    bolton:{
      axis:65,angle:283,apron:2.13,returns:[64,66],bands:[11.19,22.18],
      court:[[53,52,63,62,false],[84,85,67,68,true]],
      tower:39.54,turn:[[3,334],[4,283],[5,220],[6,283],[7,193],[8,247],[9,193],[10,142]],
      inside:[[-19.71,-11.61],[-19.71,-7.37],[-16.54,-4.58],[-16.54,-2.02],
        [-13.51,-2.02],[-10.46,1.03],[-6.06,1.03]],
    },
  },
  15473:{
    id:"602-34",main:59,bearing:218,paint:"e3e2dd 384044 79382e 3a4144",lap:true,
    floors:[1.26,11.14,21.92,32.74],pattern:"transom",windows:[],
    unionHouse:{left:20,right:14,depth:4.36},
    colors:[[[59,60,20,14,6,16],"#838582"]],
  },
  // The red street gable at 46 Hudson Place has three lights. The
  // survey photo shows no entrance on it. Keep that end doorless.
  10160:{
    id:"212-25",main:6,bearing:58,paint:"b43529 e9ddc5 a1392e d8cec0",
    lap:true,pattern:"six",floors:[3.03],noVisibleEntry:true,windows:[],
  },
  // The small light between the paired windows and the door is the
  // stair landing. The lower two openings are almost at grade.
  8259:{
    id:"306-11",main:15,bearing:17,paint:"e6e4de 525957 343d37 55554a",adjusted:true,
    stucco:true,pattern:"six",floors:[1.06,10.68],windows:[],
    entry:{x:14.11,doorX:14.21,steps:[14.14,4.81,1.01],span:5.66,landing:.95,
      drive:[-70346,-6698,-70640,-6597],
      projection:1.89,doorWidth:3.37,hoodHeight:8.91,hood:"hip",hoodRise:1.06,ridge:3.1,lite:true,rails:[],
      finish:{riser:0x91887a,tread:0xaaa393}},
  },
  // The two views look diagonally across the same wall from opposite
  // sides of Harvard Street. The canopy already has a roof in Walk.
  5960:{
    id:"440-18",main:21,bearing:204,paint:"914f42 bebab1 373e43 9caaac",masonry:"#ebcbc2",adjusted:true,
    floors:[.2,6.17,14.91,23.65],windows:[],pattern:"slider",
    lobby:{hood:[24,23,25],x:29.63,w:7.21,head:30.29,rails:[7.09,13.33,15.14,21.99,30.29]},
  },
  11876:{
    id:"92-60",main:37,bearing:64,paint:"b0a589 f2ecde 25343a 252a34",floors:[5.32,15.76,25.56],
    sherman:true,windows:[],colors:[[[48,49,50,51,52,57,58,59,60,61,62],"#343d4b"],
      [[32,33,34,40,41,42,76,77,78,79],"#eee9df"]],
  },
  6225:{
    id:"436-4",main:14,bearing:28,paint:"e3b969 f5e6c6 793438 744239",floors:[6.12,17.8,27.6],windows:[],
    bay:{x:17.21,width:6.29,face:0,bottom:18.92,top:25.5,depth:.5,rise:.11,
      lights:[[19.25,5.55,0,2.87]],panels:true},
    porch:{face:24,width:24.83,returns:[23,22],open:1,cap:17.8,depthRight:3.79,
      closeBay:[[15,93],[16,28,0,.978]],steps:[17.86,9.23,7.51],doors:[13.86],doorWidth:3.86,
      groundLite:false,groundPaint:0x37292a,backSurround:6.37,iron:true,tread:0x753f3c,riser:0xe6d6b9,
      posts:[1.12,10.31,11.72,22.98,24.36],post:.46,turned:true,
      piers:[[1.12,2.18],[11.01,3.01],[23.62,2.32]],apron:"lattice",rail:false,roofDoor:9.2},
  },
  12396:{
    id:"64-21",main:8,bearing:88,paint:"554b56 efe9da 432e38",floors:[3.55,12.31],windows:[],
    porch:{face:12,width:19.88,partial:9.818,returns:[null,18],closeBay:[[13,178]],
      open:1,cap:11.316,backEave:13.207,posts:[.36,4.26,9.77],post:.32,apron:"lattice",
      steps:[6.91,4.64,7.27],doors:[7.34],doorWidth:3.43,groundLite:false},
  },
  // Both Ellery flights have their own City steps polygon. They lead
  // through separate breaks in the rail under a single sloping roof.
  6532:{
    id:"384-28",main:26,bearing:116,paint:"d3cdc5 756359 463731 ece8df",floors:[3.56,14.18],windows:[],
    porch:{face:14,width:16.95,returns:[13,15],open:1,cap:13.746,backEave:16.746,
      steps:[3.32,3.43,3.5],secondSteps:[14.72,3.94,3.69],doors:[3.35,14.21],
      posts:[.34,5.63,11.89,16.62],post:.29,apron:"lattice",turned:true},
  },
  // The winter view at 10 Ellery is monochrome. The dark field and
  // pale casings are visible, the hues are illustrative.
  5668:{
    id:"453-23",main:10,bearing:295,paint:"918780 bfb4a9 352d2b eae5d9",floors:[5.36,16.8],
    pattern:"six",windows:[],
    entry:{x:4.71,steps:[5.6,4.65,5.24],span:7.56,landing:1.12,doorWidth:3.77,
      hoodHeight:14.8,projection:2.11,pilasters:true,surround:5.85,sideLights:true,
      railColor:0x373033,finish:{iron:true},lite:true},
  },
  // The porch is inside the older front gable. The columns sit in
  // front of the two windows, with the steps at the far right.
  5369:{
    id:"462-31",main:17,bearing:118,paint:"b4aca1 ece8e0 483d36",floors:[3.81,15.24],windows:[],
    porch:{face:17,width:24.22,depth:6.2,returns:[16,13],shared:[16,13],open:1,cap:16.06,
      doors:[20.99],doorWidth:3.85,posts:[1.07,8.57,16.4,23.29],turned:true,post:.98,
      steps:[20.24,4.43,5.91],rail:false,apron:0x85796e,groundLite:false,
      backWindows:[[6.43,3.99,1,{sill:1.91,h:6.19}],[14.68,2.97,1,{sill:2.14,h:5.81}]]},
  },
  5403:{
    id:"462-4",main:0,bearing:118,paint:"99938d e7e4de 343535",floors:[4.37,13.23],windows:[],
    porch:{face:4,width:24.93,returns:[6,5],open:0,doors:[22.26],doorWidth:3.53,
      steps:[22.27,4.65,6.81],apron:0x847b70,post:.39,railColor:0x4a413d,groundLite:"french",
      balcony:[22.31,.29,7.86,16.05,24.61]},
  },
  8890:{
    id:"261-17",main:20,bearing:58,paint:"e9dfca f8f3e7 242623",floors:[3.47,14.56],
    pattern:"six",windows:[],
    entry:{x:20.56,doorX:19.91,steps:[20.59,5.78,4.55],span:8.11,landing:1.74,inset:1.47,
      piers:.68,lintel:1.15,hood:false,hoodHeight:11.83,doorWidth:3.68,lite:"french",rails:[]},
  },
  9733:{
    id:"239-8",main:3,bearing:37,paint:"867065 e7e2d6 6a3528",floors:[5.72,16.91],
    pattern:"six",windows:[],gambrel:true,
    colors:[[[3],"#d5cdba","#785f52"]],
    entry:{x:18.56,steps:[18.56,9.82,4.07],span:11.47,landing:4.19,projection:5.44,
      hoodHeight:15.21,hood:"hip",doorWidth:3.67,transom:1.19,lights:5,surround:7.35,
      sideLights:true,posts:true,post:.41,lite:false,rails:[],finish:{tread:0xa49787}},
  },
  11269:{
    id:"150-13",main:3,bearing:301,paint:"e5e3dc f8f6ed 383631",floors:[2.37,11.82],
    pattern:"six",windows:[],
    porch:{face:7,width:18.23,returns:[6,8],open:1,cap:10.18,doors:[3.42],doorWidth:3.16,
      steps:[3.29,4.07,3.8],posts:[.27,6.2,12.18,17.94],post:.47,rail:false,apron:0x7c736c,
      backWindows:[[8.69,2.94,1,{sill:1.74,h:5.28}],[14.55,2.93,1,{sill:1.88,h:5.39}]]},
  },
  11318:{
    id:"141-30",main:13,bearing:148,paint:"92999a f0ede5 faf8ef",floors:[5.57,14.75],windows:[],
    entry:{x:6.21,doorX:3.72,steps:[3.35,4.58,6.38],landing:4.16,span:10.83,
      inset:3.88,hood:false,hoodHeight:14.19,doorWidth:3.02,screen:[6.68,11.51],
      finish:{riser:0xa9a19a,tread:0x777b7f}},
  },
  // The archive view at 232 Norfolk is monochrome. The siding tone
  // is an estimate. Its flanking bays are already in the City shell.
  5493:{
    id:"456-27",main:13,bearing:297,paint:"86878a f3f1eb 413e3e",floors:[2.04,13.03,23.96],windows:[],
    entry:{x:9.34,steps:[9.07,5.58,2.75],span:6.02,landing:1.49,inset:2.32,transom:1.05,
      hood:false,hoodHeight:11.09,doorWidth:4.44,lite:"french"},
    bay:{x:9.44,width:9.73,face:9.73,depth:1.11,bottom:13.68,top:21.46,pediment:true,
      panels:true,lights:[[14.68,6.23,8.49,0,2]]},
  },
  5608:{
    id:"448-34",main:7,bearing:200,paint:"e7d785 f4f2e8 63997a",
    floors:[4.38,14.1],windows:[],
    entry:{x:27.04,steps:[26.4,4.33,4.31],landing:1.94,span:5.99,hood:"pediment",
      hoodHeight:12.68,projection:2.8,posts:true,post:.34,doorWidth:3.78,railColor:0x303036,
      finish:{iron:true,riser:0x904a38,tread:0xa4654c}},
    bays:[
      {x:7.99,width:10.94,face:10.94,depth:1.4,bottom:4.55,top:12.87,panels:true,
        lights:[[6.34,5.58,9.5,0,3,"parlor"]]},
      {x:7.99,width:10.94,face:10.94,depth:1.4,bottom:15.86,top:22.19,panels:true,
        brackets:[-4,0,4],lights:[[16.2,5.36,9.78,0,3,"parlor"]]},
    ],
  },
  7403:{
    id:"347-13",main:5,bearing:294,paint:"34465a f4f1eb 419fb2",floors:[1.67,11.52],windows:[],
    entry:{x:4.86,steps:[4.86,4.77,1.86],landing:1.14,span:5.32,projection:1.72,
      hoodHeight:10.35,pilasters:true,doorWidth:3.47,lite:false},
  },
  7523:{
    id:"342-10",main:2,bearing:114,paint:"c2ad90 f6f2eb 242222",floors:[2.33,12.6],windows:[],
    entry:{x:19.51,steps:[19.44,4.55,3],span:5.03,landing:1.92,hood:false,doorWidth:4.2},
    moreEntries:[{wall:1,bearing:204,x:27.71,steps:[28,5.31,2.3],span:5.62,
      landing:1.76,hood:false,doorWidth:3.67}],
    bay:{x:6.79,width:8.22,face:8.22,depth:1.69,bottom:12.76,top:21.07,rise:.51,
      panels:true,brackets:[-3.31,3.31],lights:[[14.35,5.81,6.73,0,3]]},
  },
  7642:{
    id:"342-2",main:6,bearing:113,paint:"797f88 f8f5ef b79651",floors:[4.15,13.54],
    colors:[[[6],"#797f88","#ab7450"]],windows:[],
    entry:{x:18.88,steps:[18.88,2.65,6.33],stairSide:"left",landing:2.91,span:6.64,
      hood:"pediment",hoodHeight:12.86,projection:3.08,doorWidth:3.67,lite:true,
      finish:{iron:true,riser:0x78462c,tread:0x985a38},railColor:0x222327,apron:0x754932},
  },
  // The photo on the 265 Norfolk lot shows the street building, 267.
  // The larger rear building has a different ID and address points.
  5955:{
    id:"441-12",addresses:[31381],main:0,bearing:113,paint:"725767 f7f3ea efb424 f2f0e8",
    floors:[1.5,11.26],windows:[],
    entry:{x:19.99,steps:[20.08,6.03,3.66],landing:1.55,span:7.53,projection:2.51,
      hoodHeight:11.11,lite:false,doorWidth:3.57,sideLights:true,surround:5.69,lights:5,
      transom:.9,finish:{riser:0xd1c8b8,tread:0xa79784}},
  },
  5995:{
    id:"456-7",main:8,bearing:293,paint:"dad294 f8f5e9 e6ddbd",
    floors:[1.23,11.82,22.53,33.13],windows:[],
    entry:{x:39.88,steps:[39.88,4.41,1.14],inset:2.26,landing:1.06,span:5.4,projection:2.78,
      hood:"pediment",hoodHeight:10.31,doorWidth:3.72,pilasters:true,rails:[]},
  },
  14050:{
    id:"649-23",main:1,bearing:129,paint:"f1e1b5 f6f5ec 222c36",floors:[2.08],windows:[],
    entry:{underHood:[4,6,5],x:17.28,steps:[17.77,5.68,2.11],landing:2.43,span:6.24,
      projection:2.84,hood:"pediment",hoodHeight:10.28,doorWidth:3.64,sideLights:true,
      rails:[],apron:0x968879,finish:{riser:0x90847b,tread:0xa5968d}},
  },
  14435:{
    id:"588-1",main:0,bearing:24,paint:"a38e8a 75655b b44e5c 30292a",
    floors:[3.57,12.64],windows:[],
    entry:{underHood:[12,14,13],x:6.68,steps:[5.18,5.74,4.44],span:7.98,landing:2.43,
      doorWidth:3.49,hoodHeight:12.91,projection:2.25,pilasters:true,lite:false,sideLights:true,
      surround:5.85,finish:{riser:0x9d928c,tread:0xb2a7a0}},
    bay:{x:17.79,width:10.56,face:6.22,depth:2.22,bottom:2.87,top:21.92,rise:.54,
      lights:[[4.26,5.62,3.61,1.88],[14.25,5.82,3.57,1.87]]},
  },
  3968:{
    id:"704-23",main:2,bearing:218,paint:"b4b9bd f5f1e7 302a28",floors:[1.86,12.19],
    entry:{steps:[4.58,3.89,1.92],x:3.28,landing:1.92,span:6.17,projection:2.31,hoodHeight:11.72,
      doorWidth:3.71,light:7.62,pilasters:true,canopyColor:0x554e46},
    windows:[],
    bay:{x:15.55,width:8.37,face:4.77,depth:1.93,bottom:3.16,top:11.65,panels:true,
      lights:[[3.58,6.79,3.58,1.86]]},
  },
  8004: {
    id:"274-45", main:0, bearing:71, paint:"cdc2a9 f5f3ee 713429", floors:[3.24,13.09],
    windows:[[0,6.41,8.99,3,{levels:[1],sill:1.66,h:4.88}]],
    porch:{ face:8, width:15.96, returns:[7,9], open:1, doors:[7.12,12.62], doorWidth:3.26,
      omit:[10,11,12], extra:[7.415,13.04,3,13.06], panels:white, enclosed:[2,2],
      steps:[9.1,5.56,5], posts:[.45,5.92,15.42], railColor:0x733e2e, apron:0x918e87 },
  },
  8067: aberdeen("274-42",8,15.69,11,71,"a6ba8b fcf4db f1e8ce", [3.3,13.21],
    { open:0, doors:[9.92], doorWidth:3.72, steps:[9.8,4.1,5.16], enclosed:[2,2], pattern:"six",
      lower:[[3.85,6.89,2],[13.63,3.15,1]], stairColor:0xefe7d0 }),
  8124: {
    id:"274-39", main:0, bearing:71, paint:"8194a5 ece5db c5b9a5", floors:[3.13,12.11],
    windows:[],
    porch:{face:8, width:15.63, returns:[7,9], open:1, doors:[6.91,12.43], light:5.01,
      steps:[9.61,4.99,3.45], posts:[.5,6.45,15.12], enclosed:[4], apron:"lattice",
      railColor:0x947555, stairColor:0x947555, tread:0x927d67, riser:0xe7dfd1, side:2},
  },
  8183: aberdeen("274-36",0,15.27,11,73,"39424b f4f0e6 323432", [3.4,13.05],
    { posts:[.38,6.27,14.88], pattern:"three", side:2, apron:0xa09a91 }),
  8232: aberdeen("274-33",12,16.04,17,72,"dddcd5 f3f2ea 3a4243", [3.39,12.73],
    { posts:[.47,6.69,15.61], iron:true, stairColor:0x353438, apron:"lattice", side:2 }),
  8281: aberdeen("274-30",0,15.70,8,73,"607988 f4f3ed 874331", [3.42,12.67],
    { posts:[.51,7.48,15.18], doors:[7.8,12.15], enclosed:[4], side:2, apron:"lattice" }),
  8343: aberdeen("274-27",0,14.03,8,72,"c2c1b9 f5f3ef 694330", [2.98,12.1],
    { returns:[7,9], posts:[.45,2.73,13.56], doors:[6.78,10.71], enclosed:[3], panels:white,
      steps:[8.1,5,4.45], enclosedPattern:"picture" }),

  13627: {
    id:"25-3", main:10, bearing:309, paint:"34434e f4f0e8 823e2b", floors:[2.69,13.58,25.09],
    windows:[[7,2.76,3.09,1,{ bearing:350 }],[9,2.42,2.92,1,{ bearing:262 }]],
    porch:{face:13, width:16.73, returns:[15,14], closeBay:[[9,262]], open:2, depthLeft:1.29,
      steps:[6.39,6.5,4.2], doors:[6.17,10.11], upper:[6.52,6.52], upperPaint:white, groundLite:false, light:12.47, posts:[.48,2.69,10.39,16.24],
      post:.49, iron:true, stairColor:0x343433, apron:0x947b66 },
  },

  8319: {
    id:"270-54", main:2, bearing:251, paint:"bbc4c2 f5f3e9 6a4c3d", floors:[2.82,11.93],
    windows:[[2,22.09,9.73,3]], attic:2,
    porch:{ face:5, width:15.12, returns:[4,6], open:1, steps:[5.51,4.76,3.46],
      posts:[.41,8.22,14.69], doors:[4.34,8.35], enclosed:[4], side:2, apron:"lattice",
      stairColor:0x42392f, iron:true },
  },
  8354: {
    id:"270-52", main:2, bearing:251, paint:"ddbc76 f5efe2 626d74", floors:[2.66,11.43], attic:1,
    windows:[[2,20.64,6.87,2]],
    porch:{ face:5, width:11.28, returns:[4,6], open:1, posts:[.44,6.32,10.86], doors:[5.6,8.91],
      doorWidth:2.98, steps:[3.86,4.1,3.14], enclosed:[2,2], enclosedPattern:"picture", solidRail:[0],
      side:1, apron:0x978772, tread:0x55585a },
  },
  8392: {
    id:"270-43", main:12, bearing:252, paint:"a45140 f5f1e9 73432f", floors:[3.35,12.76],
    windows:[[12,7.17,10.2,3],[12,23.12,6.66,2,{levels:[1]}]],
    entry:{steps:[23.08,4.28,6.82], landing:1.26, span:6.48, doorWidth:3.18, sideLights:true,
      hood:false, apron:0x864b3c, railColor:0x332c2c,finish:{iron:true,tread:0x785042,riser:0x6e4539}},
  },
  8434: {
    id:"270-49", main:10, bearing:246, paint:"d9c9ad ebd9bc 713f37 6a3433", floors:[1.68,10.53], pattern:"six",
    windows:[[10,3.34,4.31,1,{h:5.76}],[10,14.62,4.31,1,{h:5.76}],[10,9.02,4.16,1,{levels:[1],h:5.76}],
      [11,3.84,4.13,1,{bearing:156}],[12,4.79,7.16,3,{h:4.52,sill:3.06,pattern:"plain"}]],
    entry:{steps:[9.33,3.96,4.05], landing:1.88, span:4.64, hood:"awning", projection:2.41,
      canopyColor:0x743a33, railColor:0x333236},
  },
  8242: {
    id:"270-63", main:9, bearing:251, paint:"dfd1bf faf4e8 534c42", floors:[4.07,15.54,25.12], attic:1, atticFloor:34.8,
    windows:[[9,26.37,4.13,1,{levels:[0,1],top:35.18}],[9,16.11,3.22,1,{levels:[1]}],
      ...[7.2,13.1,19.51,25.47].map(x=>[9,x,3.49,1,{levels:[2],top:35.51}])],
    porch:{face:11,width:17.05,returns:[10,12],open:1,steps:[6.93,5.03,3.97],posts:[.52,16.51],
      doors:[10.81],upper:[10.56],post:.62,railColor:0x3b3332,stairColor:0x282d2c,iron:true,
      backWindows:[[14.66,2.82,1]],apron:0x8b4a38,tread:0x755748,riser:0x804b39},
  },
  10743: {
    id:"166-26",main:5,bearing:301,paint:"ab4132 f1d7a6 aa733d 433b31", floors:[5.12,14.91], attic:1,
    windows:[],
    porch:{face:17,width:27.38,returns:[4,18],shared:[4],open:2,steps:[6.03,5.24,7.8],
      posts:[.45,2.81,9.26,14.27,26.86],doors:[6.41],upper:[6.41],post:.442,
      solidRail:[0,1],pediment:[6.018,6.81,1.08,14.21],backWindows:[[19.89,10.38,3,{pattern:"three"}]],stairColor:0x433832,
      apron:"lattice",tread:0x665247,riser:0xddd5bd},
  },
  3917: {
    id:"704-4",main:0,bearing:216,paint:"889db2 f1edde ebe5d9",floors:[3.31,13.06],attic:1,
    windows:[[0,12.65,3.36,1],[0,20.44,3.29,1],[0,5.04,3.52,1,{levels:[1],h:2.63,sill:4.66}]],
    entry:{steps:[5.02,4.87,4.15],landing:1.63,leaves:2,span:7.57,hood:"awning",
      canopyColor:0x276d9e,projection:4.04,railColor:0x4d4e50},
  },
  5719: {
    id:"456-18",main:6,bearing:297,paint:"859269 f2f0eb 614635",floors:[3.36,14.03],attic:1,
    windows:[[6,12.36,3.62,1],[6,19.66,3.6,1],[6,5.54,3.45,1,{levels:[1]}]],
    entry:{steps:[5.55,5.26,4.04],landing:1.23,leaves:2,span:6.52,doorWidth:2.7,projection:1.97},
  },
  15168: {
    id:"475-25",main:7,bearing:114,paint:"b9c4b5 f5efe2 f8f5ec",floors:[1.63,12.43,23.45],
    windows:[[7,4.53,3.42,1,{levels:[1,2]}],[4,1.86,3.12,1,{bearing:160}],
      [5,2.6,3.58,1],[6,1.74,2.93,1,{bearing:64}]],
    entry:{steps:[4.45,5.12,1.82],landing:1.19,span:6.27,leaves:2,inset:3.24,hood:false,railColor:0x333437},
  },
  3982: {
    id:"697-25",main:0,bearing:129,paint:"dfc39a edd9ac 6e523e 4c4642",floors:[3.42,13.33],attic:1,
    windows:[[0,5.21,3.42,1,{levels:[1]}],[0,12.74,3.49,1,{levels:[1]}],
      [0,20.2,3.43,1,{levels:[1]}],[12,2.82,3.67,1,{levels:[0],h:5.86}]],
    porch:{face:9,width:7.69,returns:[8,10],open:1,cap:13.33,doors:[3.85],posts:[.49,7.19],
      steps:[3.85,5.54,3.75],apron:0x8e765d,post:.49},
  },

  // Cameron Avenue. The three deckers share a form, but the positions
  // of the bay cheeks, covers, stairs and entrances differ.
  13626:{
    id:"23-23",main:5,bearing:129,paint:"ae9275 f3e9d7 bfc1ac",floors:[3.66,13.93],attic:1,
    windows:[[10,2.21,2.98,1,{bearing:175}],[11,4.25,3.69,1],[12,1.97,2.86,1,{bearing:77}]],
    porch:{face:8,width:10.28,returns:[7,9],angles:[174,39],closeBay:[[12,77,.82]],from:.59,open:2,depthLeft:1.27,steps:[5.1,5.6,5.96],
      posts:[.51,9.76],doors:[4.98],upper:[5.26],solidRail:[1],apron:0x8c4f3b,stairColor:0x9f7e55},
  },
  13628:{
    id:"23-22",main:2,bearing:129,paint:"7f8280 f4f2ed efeee9",floors:[3.23,13.04],attic:2,
    windows:[[7,2.07,3.02,1,{bearing:172}],[8,3.55,3.82,1]],
    porch:{face:5,width:14.88,returns:[4,6],open:0,steps:[8.61,4.31,3.59],doors:[8.66],doorWidth:3.52,
      enclosed:[2,1],lower:[[3.71,3.4,1]],apron:0x82583e},
  },
  13635:{
    id:"23-20",main:9,bearing:130,paint:"304054 ac513d b28e47 803d2b",floors:[3.86,14.92,26],
    windows:[[6,1.43,2.48,1,{bearing:169}],[7,3.98,3.47,1,{bearing:136}],[8,2.13,3.06,1,{bearing:92}]],
    porch:{face:12,width:11.08,returns:[11,13],open:2,posts:[.38,6.15,10.68],post:.426,
      doors:[3.18,7.22],upper:[3.52,3.52],steps:[3.45,4.16,5.89],tread:0x82412f,riser:0x964d3c,
      backWindows:[[8.25,2.94,1,{levels:[1],sill:3.03,h:4.23}]]},
  },
  13644:{
    id:"23-18",main:10,bearing:129,paint:"94a6af f2f0ea c28b2e",floors:[3.02,13.93,24.8],
    windows:[[7,2.11,3.18,1,{bearing:161}],[8,3.33,3.76,1],[9,1.81,2.92,1,{bearing:86}]],
    porch:{face:12,width:11.66,returns:[11,13],open:2,doors:[4.68,8.21],upper:[3.35,3.35],
      posts:[.43,3.63,11.24],post:.43,steps:[7.89,6.6,3.82],apron:"lattice",
      backWindows:[[8.07,3.31,1,{levels:[1]}]]},
  },
  13653:{
    id:"23-16",main:13,bearing:130,paint:"9c896f f7f2ec 353330",floors:[3.11,13.49,23.94],
    windows:[[10,2.42,3.19,1,{bearing:165}],[11,3.61,3.91,1],[12,2.06,2.97,1,{bearing:87}]],
    porch:{face:16,width:11.94,returns:[15,17],open:2,doors:[3.48,7.13],upper:[3.43,3.43],
      posts:[.46,7.48,11.55],post:.594,steps:[3.84,5.87,3.94],apron:0x8f7a6b,
      backWindows:[[8.61,3.53,1,{levels:[1]}]]},
  },
  13668:{
    id:"23-10",main:9,bearing:129,paint:"889bab ebdab8 a34d3f",floors:[3.48,12.97],attic:2,
    windows:[[9,3.55,3.52,1]],
    porch:{face:11,width:15.23,returns:[10,12],open:2,doors:[6.96,10.69],upper:[10.69],
      posts:[.36,4.98,11.36,14.85],post:.424,steps:[8.19,5.07,3.93],
      solidRail:[0,1],backWindows:[[2.45,3.16,1]],iron:true,stairColor:0x322c29},
  },
  13673:{
    id:"23-9",main:5,bearing:129,paint:"e3ded2 f6f4ee 713b2d",floors:[3.18,11.98],attic:1,
    windows:[[9,1.5,2.56,1,{bearing:174}],[10,1.58,2.81,1]],
    porch:{face:7,width:15.74,returns:[6,8],closeBay:[[11,81],[10,129,3.14]],open:1,depthLeft:4.89,from:3.84,
      steps:[5.14,5.56,3.89],doors:[9.67],posts:[.39,8.27,15.34],post:.64,enclosed:[3],
      railColor:0x403834,stairColor:0xf3f0ea,apron:0x8f877a},
  },
  13685:{
    id:"23-6",main:20,bearing:128,paint:"dcd9d1 f8f4ed 664234",floors:[3.29,13.2],
    windows:[[19,2.93,3.31,1,{bearing:164,levels:[1]}],[20,4.74,6.4,2,{levels:[1]}],
      [21,4.07,4.48,1,{bearing:96}]],
    entry:{steps:[5.39,4.8,3.61],x:4.73,landing:3.14,inset:3.23,span:8.27,leaves:2,posts:true,projection:3.27},
  },

  // Chilton Street. A run of two-storey galleries occupies the street end
  // of each rectangular model. The turn at the corner is a separate wall.
  10550:{
    id:"197-8", main:13,bearing:278,paint:"b2a697 f4f2ea 684833",floors:[3.38,12.91,22.68],
    windows:[[2,2.83,3.39,1],[3,2.96,3.37,1,{bearing:236}]],
    porch:{face:13,width:18.34,depth:3.36,returns:[12,14],shared:[12],open:1,
      steps:[13.39,6.6,3.79],doors:[14.1],posts:[.42,8.36,17.89],enclosed:[2,2],
      backWindows:[[4.02,4.8,2],[9.53,2.71,1,{sill:4.49,h:2.12}]],apron:0x938577},
  },
  10639:{
    id:"197-3",main:5,bearing:279,paint:"907b6b f1ede5 53453d",floors:[3.35,12.99],
    windows:[],
    porch:{face:5,width:27.27,depth:6.14,returns:[4,6],shared:[4,6],open:2,steps:[21.85,5.04,3.38],
      posts:[.44,9.6,18.7,26.85],doors:[21.52],upper:[21.52],post:.52,apron:"lattice",
      backWindows:[[8.8,10.77,3]]},
  },
  10651:{
    id:"192-14",main:4,bearing:100,paint:"8c302c f3ede0 3d4b43 4a3e36",floors:[3.31,13.22],
    windows:[],
    porch:{face:4,width:27.09,depth:6.8,returns:[3,1],shared:[3,1],open:2,steps:[6.13,6.62,3.66],
      posts:[.48,10.02,18.74,26.62],doors:[5.77],upper:[5.77],post:.48,apron:"lattice",
      backWindows:[[18.67,9.71,3]],tread:0x756454,riser:0xeaddc9},
  },
  10685:{
    id:"192-10",main:4,bearing:99,paint:"718e9a efe5ce 37404f",floors:[3.13,12.74],
    windows:[],
    porch:{face:4,width:27.23,depth:6.34,returns:[1,3],shared:[1,3],open:2,steps:[5.24,6.38,3.36],
      posts:[.46,9.29,18.35,26.71],doors:[5.24],upper:[5.24],post:.49,apron:"lattice",
      backWindows:[[17.48,10.37,3,{pattern:"three"}]],tread:0x8e887a,riser:0xd2c8b7},
  },
  10660:{
    id:"197-1",main:5,bearing:280,paint:"b8ad99 f0eae0 6d5140 4e4236",floors:[3.09,12.93],attic:1,
    windows:[],
    porch:{face:11,width:25.5,returns:[10,12],open:1,steps:[21.4,5.67,3.01],doors:[21.3],post:.461,
      posts:[.38,8.3,17.32,25.12],enclosed:[3,3],side:2,backWindows:[[6.1,6.87,2],[13.25,3.21,1]],
      apron:"lattice"},
  },
  10828:{
    id:"166-21",main:5,bearing:301,paint:"735845 798771 3d5040 304334",floors:[3.32,12.92],
    windows:[],
    porch:{face:5,width:27.8,depth:6.37,returns:[4,6],shared:[4,6],open:2,steps:[5.92,6.04,4.48],
      posts:[.44,9.46,18.19,27.34],doors:[5.81],upper:[5.77],post:.44,apron:"lattice",
      backWindows:[[17.68,10.11,3]],tread:0x887969,riser:0x9f9e86},
  },
  10883:{
    id:"162-22",main:4,bearing:121,paint:"976e55 ece3d8 814236",floors:[3.51,13.07],
    windows:[[4,7.47,10.84,3,{levels:[0],sill:3.12,h:3.65,pattern:"picture"}],
      [4,7.68,10.44,3,{levels:[1],pattern:"picture"}],[4,19.82,10.21,3,{levels:[1],pattern:"picture"}]],
    entry:{steps:[21.55,4.12,4.86],span:5.21,landing:1.18,hood:false,railColor:0x813c31},
  },
  10922:{
    id:"162-20",main:4,bearing:121,paint:"41604f ebe3cf 783c2d",floors:[2.74,12.49],
    windows:[[4,12.03,8.42,3,{levels:[0],pattern:"three"}],[4,21.72,8.32,3,{levels:[0],pattern:"three"}],
      [4,4.32,5.67,2,{levels:[1]}],[4,10.48,5.64,2,{levels:[1]}],[4,16.82,5.65,2,{levels:[1]}]],
    entry:{steps:[5.43,6.65,3.61],x:4.04,inset:3.81,span:6.36,landing:3.79,hood:false,railColor:0x8b4938},
  },
  3977:{
    id:"704-24",main:5,bearing:218,paint:"717b72 f4f2ea 333633 262923",floors:[3.32,10.68],
    entry:{steps:[4.8,5.75,4.33],x:4.43,span:6.31,landing:1.46,projection:2.24,hoodHeight:11.51,
      doorWidth:3.64,pilasters:true},windows:[],
  },
  3948:{
    id:"704-30",main:4,bearing:218,paint:"8398aa f3efe5 782e25",floors:[2.99,12.65],
    porch:{projecting:true,left:.38,width:15.86,depth:3.48,overhang:5.41,cap:12.69,
      doors:[3.21,8.93],doorWidth:3.71,light:6.11,steps:[6.94,10.83,3.74],divider:true,
      posts:[.45,1.95,12.93,15.48],screen:[13.12,15.24],riser:white,tread:0x78645e},
    windows:[],
  },
  3984:{
    id:"704-20",main:5,bearing:218,paint:"963631 f2e5ca 442c23 f1e9db",floors:[3.2,13.67,24.21],
    porch:{face:5,width:20.47,returns:[null,0],shared:[0],depth:5.61,
      wing:{left:9.37,turn:4.91,inset:2.28,lights:[[2.37,3.12],[2.4,3.04]]},
      open:3,steps:[3.92,4.99,4.33],posts:[.49,10.51],doors:[2.8],upper:[2.8,2.8],
      light:5.17,railColor:0xf5ecd9,tread:0x875939,apron:0x716155,
      backWindows:[[8.04,3.16,1]]},
    windows:[],
  },
  3933:{
    id:"704-33",main:11,bearing:216,paint:"ae966f f4f0e3 383333",floors:[2.66,11.68],
    porch:{face:11,width:30.01,returns:[9,3],shared:[9,3],depth:5.22,open:2,
      doors:[5.36],upper:[5.36],posts:[.52,1.51,14.55,15.47,28.49,29.48],post:.42,
      steps:[7.52,5.27,2.66],backWindows:[[11.19,4.76,2],[21.66,6.44,2]],apron:"lattice"},
    windows:[[10,15.05,5.44,2,{floors:[21.04],sill:.83,h:4.19}],
      [2,3.1,2.87,1,{bearing:126,floors:[21.62],sill:1.4,h:4.35}],
      [2,7.4,2.88,1,{bearing:126,floors:[21.62],sill:1.4,h:4.35}],
      [2,11.66,2.81,1,{bearing:126,floors:[21.62],sill:1.4,h:4.35}]],
  },
  3959:{
    id:"711-21",main:8,bearing:39,paint:"e5d699 f6f2e6 393530",floors:[4.15,14.59,25.02],
    porch:{face:12,width:11.58,returns:[11,13],angles:[136,311],open:1,
      cap:14.4,steps:[6,6.31,6.46],doors:[5.32],posts:[.59,10.92],post:.77,
      railColor:white,riser:0x9b8e83,tread:0x787068,apron:0x6a5d4e},
    windows:[[5,2.86,2.98,1,{bearing:82,h:5.68}],[6,4,3.62,1,{h:6.01}],
      [7,2.37,2.75,1,{bearing:347,h:5.65}],[8,8.11,3.42,1,{levels:[1,2],h:5.78,shutters:0x34343a}]],
  },
  15805:{
    id:"711-22",main:8,bearing:37,paint:"e4e1d7 f4f1e8 846658",floors:[2.98,12.99],
    porch:{face:13,width:9.7,returns:[12,14],open:1,cap:13.31,steps:[4.12,4.71,4.82],
      doors:[4.33],posts:[.49,9.14],railColor:0x3a3937,iron:true,riser:0x9b9187,light:6.91},
    windows:[[9,1.34,2.22,1,{bearing:74,sill:2.27,h:5.21}],
      [11,.95,1.73,1,{bearing:344,sill:2.27,h:5.21}]],
  },
  3937:{
    id:"711-24",main:4,bearing:126,paint:"724639 f0eee6 414244",masonry:"#e3c9ba",floors:[2.51,12.66,23.14],
    entry:{steps:[9,5.69,3.27],span:6.45,landing:1.24,hood:"pediment",doorWidth:4.04,
      projection:1.46,railColor:0x352e2b,light:5.94},windows:[],
  },
  3920:{
    id:"711-1",main:5,bearing:37,paint:"813438 f6e9d4 352521 383539",floors:[2.94,12.23],
    entry:{steps:[17.1,4.24,3.12],x:17.29,span:6.17,landing:1.6,pilasters:true,
      projection:2.1,light:14.25},
    windows:[[5,7.89,3.58,1,{levels:[1],h:5.91}],[5,17.68,3.51,1,{levels:[1],h:5.8}]],
    attic:1,bay:{x:7.9,width:8.5,face:4.38,depth:1.89,bottom:3.47,top:11.87,
      panels:true,lights:[[3.91,6.94,3.62,1.93]]},
  },
  4046:{
    id:"693-29",main:17,bearing:214,paint:"858881 f1eee8 7e382d",floors:[3.12,13.11,22.47],
    porch:{face:19,width:19.16,returns:[16,18],angles:[310,129],shared:[16],closeBay:[[0,98],[1,234,0,4.28]],
      open:2,posts:[2.12,9.07,15.37],steps:[5.3,4.94,6.11],doors:[6.65],upper:[6.65,6.65],
      backWindows:[[11.47,3.14,1]],light:4.18,apron:"lattice",pergola:9.02,
      stairColor:0x332f2e,tread:0x7e7367},
    windows:[[1,3.42,3.46,1,{bearing:234}],[2,1.45,2.37,1,{bearing:210}],
      [3,2.71,3.31,1,{bearing:186}],[17,11.37,3.14,1,{levels:[2]}]],
  },
  3962:{
    id:"704-27",main:7,bearing:218,paint:"537399 ece7d3 72584a",floors:[3.11,12.35],
    porch:{projecting:true,left:2.36,width:16.63,depth:1.52,overhang:1.88,cap:12.14,
      doors:[4.11],steps:[4.08,4.14,3.54],
      light:6.68,posts:[.41,9.52,16.22],apron:0x64594c,riser:0xc8c0b3},
    windows:[[7,6.81,3.09,1,{levels:[1],h:4.47,sill:3.15}],
      [7,15.34,3.41,1,{levels:[0],h:5.32,sill:1.99}]],
  },
  15104:{
    id:"495-14",main:6,bearing:295,paint:"b0aba4 f2eede f1ebdf 726f69",floors:[3.16,13.58],
    entry:{steps:[2.66,4.36,2.1],x:2.51,span:4.87,landing:.84,doorWidth:3.78,
      hood:"awning",projection:2.45,canopyColor:0x574f51,light:4.63,railColor:0x4a4239},
    windows:[[7,3.45,2.59,1,{bearing:354,sill:2.15,h:5.74}]],
  },
  15140:{
    id:"495-12",main:8,bearing:292,paint:"cfb655 f1ede1 684031",floors:[2.22,12.11,22.35],
    porch:{face:8,width:14.22,returns:[7,9],shared:[9],depth:6.19,depthLeft:3.13,open:3,
      notch:1.29,steps:[9.87,5.3,2.71],doors:[9.47],upper:[5.1,5.1],light:7.24,
      posts:[.53,13.62],trim:0x395a47,railColor:0x395a47,post:.58,
      backWindows:[[4.52,3.11,1,{levels:[0]}],[9.23,3.54,1,{levels:[1,2],sill:1.64,h:5.79}]],
      apron:"lattice",riser:0x82725c,tread:0x69534b},
    windows:[],
  },
  5326:{
    id:"475-22",main:7,bearing:113,paint:"c2ac89 f4efe1 5b5443",floors:[3.09,13.2,23.91],
    entry:{steps:[16.43,4.23,2.78],inset:4.48,landing:1.63,span:4.57,hood:false,railColor:0x362d27},
    moreEntries:[
      {steps:[22.88,4.21,2.78],inset:4.48,landing:1.63,span:4.54,hood:false,railColor:0x362d27},
      {steps:[59.71,4.25,2.78],inset:4.48,landing:1.63,span:4.62,hood:false,railColor:0x362d27},
    ],
    windows:[],
  },
  10789:{
    id:"190-3",main:15,bearing:4,paint:"7196a8 51483e 59483b b5af97",floors:[4.59,14.48],
    scallop:true,colors:[
      [[13,16,17,18,19,20,21,22,23,24,28,29,30,31,32,33,34,35,36,37,39,40],"#986180"],
      [[15],"#7499ab","#d6c2a1"],[[12,27],"#7196a8","#cbb594"],[[0,4],"#985f7d","#dcc398"],
    ],
    porch:{face:38,width:14.62,open:1,cap:14.48,from:-3.01,to:15.5,closeBay:[[16,71]],
      omit:[36,37,39,40],wrap:[[[37,43],[36,53]],[[39,323],[40,293]]],
      posts:[.44,3.58,8.43,14.28],post:.305,steps:[11.59,4.72,6.24],doors:[11.94],
      groundLite:"oval",light:9.44,backWindows:[[5.23,5.74,2,{sill:1.64,h:6.69}]],railColor:0x38352e,
      apron:0x643a53,tread:0x685b52,riser:0x604e45},
    bay:{x:11.16,width:10.97,face:6.75,depth:1.61,bottom:17.65,top:25.13,color:"#996281",
      lights:[[18.06,6.18,4.93,0]]},
    // Carry the two principal levels around the unphotographed side.
    // The tower has alternating openings. These are inferred.
    windows:[[21,1.95,2.73,1,{bearing:286,h:6.11}],[23,2.33,2.73,1,{bearing:220,h:6.11}],
      [25,4.04,3.05,1,{bearing:274,h:5.83}],[26,2.37,2.83,1,{h:5.83}],
      [27,4.82,3.31,1,{bearing:274,h:6.24}],[27,12.34,3.34,1,{bearing:274,h:6.24}],
      [27,8.58,3.2,1,{bearing:274,floors:[26.49],sill:1.09,h:4.31}],
      [10,4.47,3.13,1,{bearing:94,h:5.91}],[10,12.47,3.13,1,{bearing:94,h:5.91}],
      [8,4.47,3.13,1,{bearing:274,h:5.91}],[8,12.47,3.13,1,{bearing:274,h:5.91}]],
  },
  5616:{
    id:"441-31",main:17,bearing:117,paint:"ebc363 f6f0df 992634 6d5547",floors:[3.76],
    entry:{steps:[17.27,5.18,5.04],span:7.13,landing:2.19,hood:"pediment",hoodHeight:12.34,
      doorWidth:3.36,sideLights:true,posts:true,lite:false,projection:2.6,canopyColor:0xf2e8d9},
    windows:[],
  },
  5544:{
    id:"456-26",main:18,bearing:293,paint:"819580 f3f0e6 93553a",floors:[3.71,13.37],
    entry:{steps:[3.01,4.89,2.72],span:5.38,landing:1.12,doorWidth:3.34,hoodHeight:12.66,
      projection:2.75,light:5.32,railColor:0x363532},
    windows:[[15,2.48,2.44,1,{bearing:340,floors:[7.28,15.42],sill:0,h:4.46}]],
  },
  5690:{
    id:"441-30",main:14,bearing:114,paint:"a3b0b6 f8f3e8 ece9df",floors:[3.51,12.64],
    porch:{face:27,width:6.06,returns:[29,28],open:1,cap:12.25,steps:[3.74,3.46,4.24],
      doors:[2.81],posts:[.39,5.73],post:.408,light:5.08,rail:false,railColor:0x4a4743,
      iron:true,apron:0x8c5040,riser:0x8b503e,tread:0xaea494},windows:[],
  },
  5768:{
    id:"456-13",main:10,bearing:297,paint:"a2b4c4 f8f3de 634f3e d8cab6",floors:[3.23,13.92],
    entry:{steps:[6.67,6.34,2.94],landing:1.06,doorWidth:4.06,span:6.81,hood:"flat",
      hoodHeight:12.63,projection:1.92,railColor:0x834733,light:4.12},
    windows:[[10,14.53,4.33,1,{h:6.81}],[10,21.42,4.19,1,{h:6.81}],[10,6.71,3.77,1,{levels:[1]}]],
    attic:1,
  },
  5891:{
    id:"456-9",main:12,bearing:293,paint:"aa9a91 f4efe4 803621",floors:[3.12,13.69],
    entry:{steps:[16.49,3.7,3.15],x:16.53,landing:1.31,doorWidth:3.54,span:3.91,
      hoodHeight:12.89,projection:2.17,railColor:0x353231,lite:"oval"},windows:[],
  },
  5919:{
    id:"441-19",main:5,bearing:113,paint:"716f6b f4f1e5 dcd4c7",floors:[3.62,13.23],
    porch:{face:21,width:8.26,returns:[23,22],depth:4.12,open:1,cap:16.49,
      steps:[4.02,6.03,4.94],posts:[.51,7.78],post:.5,doors:[3.98],groundLite:false,
      light:6.68,tread:0x958e83,riser:0x9a8274,railColor:0x372f2c,iron:true,rail:false,
      apron:0x7b4c3f},windows:[[14,1.99,2.22,1,{bearing:64,levels:[0],sill:1.57,h:5.33}]],
  },
  5838:{
    id:"456-10",main:4,bearing:293,paint:"62829c f8eed9 695343",floors:[4.08,13.89],
    entry:{steps:[1.21,3.45,3.72],x:2.33,landing:1.16,doorWidth:3.24,span:4.21,hood:false},
    bays:[{wall:2,x:6.8,width:9.83,face:4.52,depth:1.58,bottom:3.65,top:21.62,
        lights:[[6.81,5.78,3.77,2.22],[16.31,4.88,3.84,2.23]]},
      {wall:2,x:27.51,width:9.91,face:4.6,depth:1.63,bottom:3.65,top:21.62,
        lights:[[6.82,5.79,3.78,2.26],[16.34,4.88,3.77,2.24]]}],
    windows:[[2,17.24,3.69,1,{h:4.99,sill:2.41}],
      [2,17.29,3.66,1,{floors:[22.45],sill:1.61,h:4.42}]],
  },
  12328:{
    id:"82-14",main:23,bearing:47,paint:"e3d8b5 f8f2e4 714834 e1dacb",floors:[3.61,14.47],
    porch:{face:6,width:7.01,returns:[5,4],shared:[4],depth:7.32,depthLeft:2.07,from:0,to:7.01,
      open:1,cap:14.91,stairSide:"right",steps:[3.77,5.62,2.34],doors:[3.41],light:5.68,
      posts:[.39,6.62],apron:"lattice",post:.395,tread:0x877867},
    bay:{x:5.7,width:10.81,face:4.8,depth:2.19,bottom:3.61,top:13.81,rise:1.24,
      lights:[[6.32,5.71,3.27,2.73]]},windows:[],
  },
  12372:{
    id:"82-7",main:5,bearing:47,paint:"ddd9c9 f6f0df 9f442f",floors:[4.18,15.27],
    porch:{face:13,width:14.07,returns:[12,6],angles:[137,317],shared:[6],closeBay:[[19,0]],
      depthLeft:2.39,from:2.6,open:1,cap:16.82,steps:[5.94,6.35,3.86],doors:[7.94],light:5.66,
      posts:[.6,3.22,10.81,13.53],post:.41,backWindows:[[12.1,2.46,1,{sill:2.51,h:5.57}]],
      apron:"lattice",tread:0x999185},windows:[
        [5,17.78,3.14,1,{levels:[1],sill:2.26,h:5.74}],
        [5,21.86,3.16,1,{levels:[1],sill:2.26,h:5.74}],
        [5,10.43,2.98,1,{floors:[25.73],sill:1.38,h:5.14}],
        [5,16.51,2.98,1,{floors:[25.73],sill:1.38,h:5.14}],
        [17,1.8,2.54,1,{bearing:103,h:5.78}],[18,2.34,3.16,1,{h:5.91}],[18,6.67,2.88,1,{h:5.91}],
      ],
  },
  12406:{
    id:"82-4",main:8,bearing:47,paint:"ded8bc 878583 643129 f0ead9",floors:[3.57,14.75],
    porch:{face:11,width:17.22,returns:[10,9],open:1,cap:15.49,steps:[7.75,7.21,4.33],
      doors:[5.31,12.12],doorWidth:3.93,posts:[.57,16.64],turned:true,post:.59,light:8.68,
      apron:0x818078,rail:false,railColor:0x413e37,iron:true,riser:0x827f76,tread:0xb5b09f},
    windows:[],
  },
  12463:{
    id:"75-23",main:6,bearing:228,paint:"b0a57f f4efe4 70251f ece9d5",floors:[2.95,12.21],
    // In the March 2026 picture the stair is under the left bay.
    porch:{face:15,width:25.48,returns:[14,16],open:1,cap:11.73,steps:[7.13,7.26,4.54],
      doors:[4.84],light:7.31,posts:[.44,10.7,17.91,25.05],turned:true,post:.57,
      backWindows:[[13.07,3.43,1,{sill:1.31,h:5.99}],[21.02,3.71,1,{sill:1.31,h:5.99}]],
      apron:0x77675f,riser:0xf0e9db,tread:0x846357},windows:[],
  },
  12426:{
    id:"82-2",main:10,bearing:47,paint:"e7c6a6 fbf6e9 a27a55",floors:[4.06,13.82],
    porch:{face:14,width:7.57,returns:[17,15],shared:[15,17],depth:2.91,open:1,cap:15.1,steps:[5.02,5.28,4.66],doors:[4.36],
      posts:[.49,7.06],turned:true,post:.59,rail:false,railColor:0x353331,iron:true,light:2.11,
      apron:0xa2988d,tread:0x8d827a,riser:0xb3a49a},windows:[],
  },
  12443:{
    id:"82-1",main:17,bearing:47,paint:"486175 f5efde 6d3423 e7ddc9",floors:[4.29,14.03],
    porch:{face:18,width:16.45,returns:[16,19],shared:[16,19],to:16.45,open:1,cap:14.07,
      steps:[9.05,7.35,4.15],doors:[8.59],backWindows:[[3.42,3.4,1,{sill:3.37,h:3.28}]],
      light:10.98,posts:[.46,5.51,12.16,15.98],post:.413,apron:"lattice",tread:0x756256},
    windows:[],
  },
  12512:{
    id:"75-17",main:13,bearing:227,paint:"968b86 f1e9cf 572829 753f30",floors:[2.83,13.95],
    porch:{face:20,width:24.87,returns:[22,21],open:0,steps:[5.27,4.37,2.22],doors:[4.61],
      surround:8.27,apron:0xa09687,railColor:0x443f38,iron:true,riser:0xb5ada0,tread:0x65605c},windows:[],
  },
  12517:{
    id:"75-13",main:14,bearing:227,paint:"dfae48 f4ebd7 295694",floors:[3.01,14.07],
    porch:{face:20,width:25.22,returns:[null,21],open:1,cap:13.48,vestibule:10.03,
      steps:[5.56,7.41,3.73],doors:[4.53],surround:8.32,posts:[10.41,24.84],post:.39,
      backWindows:[[15.38,3.52,1,{sill:1.97,h:5.87}],[21.65,3.34,1,{sill:1.97,h:5.87}]],
      apron:0xaaa49c,tread:0x9c9893,riser:0xb2aba0},windows:[],
  },
  12505:{
    id:"74-19",main:4,bearing:47,paint:"65565f efeadf a32c35 e1d4be",floors:[3.81,14.07],
    porch:{face:4,width:28.17,returns:[3,null],shared:[3],depth:6.81,depthRight:2.73,
      wing:{right:13.54,turn:16.02,end:22.76,inset:2.73,endWall:5,
        lights:[[1.85,2.83],[3.35,4.07],[2.98,2.89]]},
      open:2,cap:23.97,steps:[9.45,6.15,6.46],doors:[9.44],upper:[9.44],upperPaint:0x932a2d,
      posts:[.27,13.19],post:.274,light:6.71,iron:true,apron:0x67635f,railColor:0x3f3939,
      backWindows:[[2.68,3.22,1,{sill:3.32,h:3.31}]],tread:0x998e81,riser:0xaaa095},
    windows:[],
  },
  12578:{
    id:"71-14",main:37,bearing:227,paint:"8d7183 f7f1e3 f5edde",floors:[4.39,17.38],gambrel:true,
    porch:{face:42,width:13.05,returns:[null,43],shared:[43],to:13.05,open:1,cap:15.16,
      vestibule:6.38,steps:[4.19,6.09,3.31],doors:[3.17],surround:6.13,groundLite:"french",
      posts:[6.55,12.66],post:.53,light:5.98,apron:0x92857e,tread:0x8f6b61,riser:0xf9ebe1},
    windows:[],
  },
  15116:{
    id:"514-9",main:3,bearing:10,paint:"b4a493 f6f3ed 912b31",floors:[1.94,12.79],
    entry:{steps:[15.83,4.12,1.85],landing:1.23,span:5.04,projection:2.21,
      hood:"pediment",hoodHeight:10.97,lite:"fan",doorWidth:3.48,light:12.77,
      railColor:0x766554,finish:{riser:0xa89d8f,tread:0x746e67}},
    windows:[],
  },
  15121:{
    id:"514-8",main:0,bearing:10,paint:"444e5c f6f3ea dabe45 292b2d",floors:[4.12,13.61],
    entry:{steps:[17.34,7.23,4.31],landing:1.62,span:7.74,projection:.83,
      hoodHeight:14.21,lite:false,doorWidth:3.7,sideLights:true,surround:5.99,transom:1.02,
      lights:7,rails:[1],railColor:0x343131,finish:{iron:true,tread:0xa59d91,riser:0x8d8579}},
    windows:[],
  },
  15128:{
    id:"514-7",main:1,bearing:10,paint:"eee4c4 64433d 502d27 e4ded2",floors:[2.59,14.38,24.69],
    entry:{steps:[4.81,7.88,3.06],span:8.89,landing:4.4,posts:true,post:.39,
      doorWidth:4.31,doorX:5.29,doorHead:.85,projection:4.76,light:7.89,hoodHeight:13.35,
      railColor:0x59403a,finish:{tread:0xaaa18e,riser:0x785142}},
    windows:[[4,2.47,3.1,1,{bearing:329,h:5.96,sill:2.22}]],
  },
  17712:{
    id:"497-14",main:19,bearing:189,paint:"677256 f5f1ea 343355 f7f4ec",floors:[3.04,13.58],
    entry:{steps:[16.78,5.66,3.28],inset:4.79,landing:1.48,span:6.18,piers:.83,lintel:1.68,
      reveal:0x75847d,hood:false,hoodHeight:11.94,lite:false,doorWidth:3.24,sideLights:true,
      transom:.92,lights:4,rails:[],finish:{tread:0xd9d7cb,riser:0xf3f1e6}},
    windows:[],
  },
  17711:{
    id:"497-17",main:16,bearing:189,paint:"ede9e0 f9f6ed ece2cf e2dfd2",floors:[1.57,13.27],
    entry:{steps:[20.81,5.9,1.69],inset:4.68,landing:2.91,span:6.73,piers:1.01,lintel:1.67,
      hood:false,hoodHeight:11.87,lite:false,doorWidth:3.37,sideLights:true,surround:5.79,
      transom:.85,rails:[],finish:{tread:0xb1ada1,riser:0xa9a194}},
    windows:[],
  },
  5343:{
    id:"497-15",main:2,bearing:190,paint:"e7e2d7 ede7db 4e6963 c6bbab",floors:[2.66,11.19],
    noVisibleEntry:true,windows:[[2,8.99,2.75,1,{floors:[19.96],sill:0,h:3.31}]],
  },
  15151:{
    id:"514-1",main:4,bearing:10,paint:"e3ded5 f6f4ec 982e32 eeece4",floors:[2.43,13.16],
    entry:{steps:[3.44,4.87,2.48],span:5.25,inset:4.16,landing:1.61,doorWidth:3.66,
      doorX:2.72,hood:false,hoodHeight:11.05,rails:[],light:5.38,
      finish:{tread:0xaaa49c,riser:0x988e81}},
    windows:[],
  },
  15178:{
    id:"507-1",main:0,bearing:11,paint:"96a5af f5f3e7 f7f4e9 f2ecdd",floors:[1.32,10.67],
    entry:{steps:[17.43,5.5,1.19],span:6.05,inset:3.28,landing:1.99,doorWidth:2.94,
      doorX:17.58,hood:false,hoodHeight:8.88,rails:[],light:19.81,lite:"arched",awning:[7.39,1.56]},
    windows:[],
  },
  5411:{
    id:"486-32",main:5,bearing:190,paint:"d3b981 2d2c2b 644332 eceae0",floors:[1.55,10.92],lap:true,
    entry:{steps:[15.11,7.76,2.61],span:7.93,inset:4.86,landing:2.17,hood:false,
      hoodHeight:10.03,leaves:2,doorPitch:4.04,doorWidth:3.21,divider:true,
      lite:false,rails:[],piers:.62,lintel:.94,light:14.88,finish:{tread:0x77716b,riser:0x363333}},
    moreEntries:[{steps:[43,4.12,2.31],span:4.21,inset:4.72,landing:1.83,hood:false,
      hoodHeight:9.91,doorWidth:3.34,piers:.67,lintel:.91,lite:false,rails:[],
      finish:{tread:0x77716b,riser:0x363333}}],
    windows:[],
  },
  15186:{
    id:"507-10",main:8,bearing:10,paint:"f1ebe0 f8f4ea 303638 e0dcd4",floors:[2.45,11.04],
    noVisibleEntry:true,windows:[],
  },
  5392:{
    id:"486-33",main:12,bearing:190,paint:"ede3d6 f9f5ef 303c43 f6f0e9",floors:[2.44,11.73,20.54],
    entry:{steps:[17.76,3.22,3.07],stairSide:"left",span:5.78,landing:3.69,
      hood:"flat",brackets:0x4a403c,projection:3.04,hoodHeight:12.18,
      doorWidth:3.67,lite:"arched",finish:{tread:0x795241,riser:0x754a3f}},
    windows:[],
  },
  15188:{
    id:"507-8",main:19,bearing:11,paint:"f4efe5 f9f6ef 372620 eee9d9",floors:[3.41,11.79],
    entry:{steps:[15.58,2.61,3.41],stairSide:"left",span:6.23,landing:2.78,
      hood:"pediment",projection:2.89,hoodHeight:11.87,doorWidth:3.38,posts:true,
      railColor:0x313431,finish:{iron:true,tread:0x9a978d,riser:0x918e82}},
    windows:[],
  },
  5316:{
    id:"507-5",main:11,bearing:10,paint:"dfc687 f8f2e6 e5dfd0 f4f0e5",floors:[1.24,13.45],
    entry:{steps:[2.4,3.21,1.37],span:3.52,inset:2.82,landing:1.39,doorWidth:3.19,hood:false,
      hoodHeight:11.16,doorHead:1.65,rails:[],finish:{tread:0x925139,riser:0x854530}},
    windows:[],
  },
  // Cambridge Historical Commission survey views. Retain the Walk
  // palette where the archive is monochrome. See evidence for each fit.
  8803:{
    id:"264-45",main:42,bearing:258,paint:"945e50 fff6e8 393f41",masonry:"#e6d4ca",
    floors:[1.58,11.41],pattern:"six",
    entry:{steps:[22.2,5.06,1.93],span:7.36,landing:1.35,hood:"pediment",hoodHeight:10.19,
      doorWidth:3.92,projection:1.61,pilasters:true,lite:false,railColor:0x3a3836,rails:[1],
      finish:{tread:0xaaa396,riser:0x93897f,iron:true}},
    windows:[],
  },
  8895:{
    id:"264-26",main:19,bearing:258,paint:"a2acab f6eee4 303e44",floors:[4.48,15.47],
    porch:{face:30,width:12.08,returns:[29,31],open:1,cap:15.47,
      steps:[6.16,8.4,2.64],doors:[6.12],doorWidth:3.95,groundLite:false,posts:[.87,11.2],post:.8,
      rail:false,riser:0xcac5bb,tread:0xb0aba1,apron:0xaaa39a},
    windows:[],
  },
  5453:{
    id:"441-3",main:15,bearing:298,paint:"87947c fff1d6 723d37",floors:[4.46,14.71],
    porch:{projecting:true,left:1.15,width:8.88,depth:3.03,overhang:3.25,cap:14.7,
      steps:[4.67,5.9,3.28],doors:[4.22],doorWidth:3.9,posts:[.62,8.26],post:.56,
      turned:true,groundLite:"arched",apron:"lattice",riser:0xeee6cd,tread:0x8f7d68},
    bay:{x:17.86,width:12.42,face:5.47,depth:2.31,bottom:2.76,top:25.68,rise:.39,
      panels:true,lights:[[6.2,6.56,3.54,2.41],[17.62,6.22,3.61,2.42]]},
    windows:[],
  },
  6027:{
    id:"368-71",main:5,bearing:118,paint:"8094ac e7e4dc 454744",floors:[2.55,12.19],
    porch:{face:7,width:7.59,returns:[6,8],open:1,cap:12.19,
      steps:[3.93,5.21,3.03],doors:[3.84],posts:[.49,7.1],doorWidth:3.38,
      apron:0x837971,post:.493,turned:true,rail:false,riser:0x97948d,tread:0xb9b4ae},
    windows:[],
  },
  14277:{
    id:"602-32",main:11,bearing:113,paint:"a36e60 dac9ad 19252b e3dcc8",masonry:"#bed0e2",
    addresses:[24986,19,17467],floors:[4.65,15.53,28.97],terrace:"street",windows:[],
  },
  14275:{
    id:"602-33",main:7,bearing:34,paint:"9b5b4a e9cd9a 772e23 4b4034",masonry:"#d6dee5",
    addresses:[26467,24828,25017,25603],floors:[2.19,13.31,23.24],terrace:"south",windows:[],
  },
  14286:{
    id:"602-29",main:2,bearing:202,paint:"974e3a c7b594 702920 423732",masonry:"#cdd2d8",
    addresses:[25200,24931,25604],floors:[1.89,13.32,23.19],terrace:"north",windows:[],
  },
};
