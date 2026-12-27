// Read directly from the existing-conditions callouts on sheets EX-1.01–1.10.
// Each row is a printed observation. Blank IDs deliberately remain unmatched.
// PDF page, printed ID, plan location, rim (ft), DPW OBJECTID, GIS surface (ft),
// optional context. The PDF and GIS can reflect different dates and sources.
export const riverPDF = "https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/riverstreet/riverstreetplansforweb1.pdf";
export const riverReadings = [
  [37,"S31SMH0015","River near Memorial",18.77,null,null,"Two in-service GIS points share this ID."],
  [37,"S31SMH0025","River at Memorial",20.40,3439,20.66],
  [38,"S30SMH0720","Blackstone near River",19.77,6559,null],
  [38,"S30SMH0420","River at Putnam",20.59,6151,null],
  [38,"S30SMH0715","River at Blackstone",20.09,986,20.40,"GIS now codes the asset as abandoned."],
  [38,"S31SMH0010","River near Blackstone",20.58,1244401,null,"ID only. The drawing symbol is about 15 ft from this GIS point and closer to a different ID. Do not use it for depth."],
  [39,"S30SMH0765","River near Montague",19.80,1244415,null,"The drawing notes that the structure could not be opened."],
  [39,"S30SMH3112","River near Rockwell",24.13,52456,null],
  [39,"S30SMH3105","River at Fairmont",19.77,1545,20.00],
  [39,"S30SMH3015","Fairmont near River",20.73,1320,20.20],
  [40,"S30SMH3115","River at Kelly",28.18,772,28.81],
  [40,"S30SMH3120","River near Jay",29.20,74056,null],
  [41,"S30SMH3125","River near Kinnaird",29.23,4726,29.66,"The plan gives a 20.83 ft invert. GIS lists 20.80 ft. Check the removal plans."],
  [41,"S30SMH0090","Pleasant near Kinnaird",29.51,9706,null],
  [41,"S30SMH3605","Pleasant Place",29.45,775,29.56],
  [41,"S23SMH2215","River at William",27.37,821,27.91,"The plan gives two inverts at 16.97 ft. GIS has no usable invert."],
  [41,"S30SMH2315","William near River",26.90,4805,27.00],
  [41,"D16DMH1068","Pleasant near Pleasant Place",29.74,774,29.60],
  [41,"D12CBN8217","River near William",26.59,2149,null],
  [41,"D16DMH8215","William near River",26.93,null,null,"No exact ID match. The nearby GIS point D12DMH8215 has a different prefix."],
  [42,"S23SMH2210","River between Auburn and Franklin",26.37,841,27.66,"Page 46 repeats this ID on Green Street. The mapped point is on River Street."],
  [43,"S23SMH2205","River near Central Square",26.96,1576,27.10],
  [43,"S23SMH2120","Green at Central Square",27.04,5639,26.98],
  [44,"S30SMH0720","Blackstone near River",19.77,null,null,"Same observation as page 38. Count only once."],
  [45,"S32SMH1000","Blackstone near Western",24.43,7464,24.50],
  [46,"S23SMH2210","Green between Magazine and Pearl",24.22,null,null,"Same printed ID as page 42 at another location. Do not join this reading to River Street."],
  [46,"S23SMH2015","Pearl at Green",22.57,550,22.79],
  [46,"S23SMH2010","Green at Pearl",22.57,548,23.00]
];

export const riverSheet = page => "EX-1." + String(page-36).padStart(2,"0");
const keyFor = facility => facility.includes("CBN") ? "wet_catch" : "wet_manholes";
const paired = new Map(riverReadings.filter(row=>row[4]!==null).map(row=>[keyFor(row[1])+"-"+row[4],row]));

export function comparison([kind,src,id,title,note]) {
  const reading = paired.get(src+"-"+id);
  if (!reading) return null;
  const [page,facility,place,rim,,surface,context] = reading;
  // Keep site identity, service code and both named measurements bound to the snapshot.
  if (!title?.endsWith(" · "+facility) || !note?.startsWith(id===986 ? "Abandoned." : "In service.")) return null;
  if (surface===null ? note.includes("Surface elevation") : !note.includes("Surface elevation "+surface.toFixed(2)+" ft.")) return null;
  if (id===4726 && !note.includes("Invert elevation 20.80 ft.")) return null;
  if (id===821 && note.includes("Invert elevation")) return null;
  const reported = surface===null ? "no usable surface reading" : "a "+surface.toFixed(2)+" ft surface";
  const text=place+" · The 2022 plan gives a "+rim.toFixed(2)+" ft rim. GIS has "+reported+"."+(context?" "+context:"");
  const label=id===1244401?"Check location · ID only":kind==="retired"?"Retired record · earlier plan":surface===null?"Historical rim only · current depth unknown":"Check conflicting values";
  return {sheet:riverPDF+"#page="+page, drawing:riverSheet(page), text, label};
}
