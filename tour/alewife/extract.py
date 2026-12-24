"""Cut nearby City building context into a local, tangent rail frame."""
from pathlib import Path
import json, math
here=Path(__file__).resolve().parent
# Midpoint of the pair of main line alignments near Fawcett Street,
# State Plane Massachusetts Mainland (US ft). +X toward Porter, +Z into the Quad.
origin=(751550,2968621.5)
s=1200/3937
a=math.atan2(300,500)
u,v=math.cos(a),math.sin(a)
def local(x,y):
    dx,dz=(x-origin[0])*s,(origin[1]-y)*s
    return [round(u*dx+v*dz,2),round(u*dz-v*dx,2)]
sites=[]
for _,height,kind,polys,row in json.loads((here.parents[1]/'buildings.json').read_text()):
    if not height or height<12:continue
    for poly in polys:
        r=poly[0]
        if math.hypot(r[0]-origin[0],r[1]-origin[1])>1450:continue
        points=[local(x,y) for x,y in zip(r[::2],r[1::2])]
        if min(math.hypot(x,z) for x,z in points)>285:continue
        sites.append([row,round(height*s,2),points])
(here/'context.json').write_text(json.dumps(sites,separators=(',',':'))+'\n')
