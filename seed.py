"""Prepare two geographically compact volunteer review sets from the citywide build."""
from pathlib import Path
import json,gzip,base64,math,csv
p,b=[json.loads(gzip.decompress(base64.b64decode(Path('atlas.b64').read_bytes())))[k] for k in ['p','b']]
shared={j for row in b if sum(pct>=5 for i,pct in row[5])>1 for j,pct in row[5] if pct>=5}
def problems(i):
    row=p[i]
    result=[]
    if 'multiple_base' in row[9]:result.append('boundary')
    if i in shared:result.append('building')
    if 'area_diff' in row[9]:result.append('area')
    if row[8]:result.append('overlay')
    return result or ['area']
def choose(a,plan):
    c=next(r for r in p if r[2]==a)
    ids=sorted((i for i,r in enumerate(p) if r[2] and r[3]>0),key=lambda i:math.dist(c[10:12],p[i][10:12]))
    used=set()
    for field in plan:
        i=next(i for i in ids if i not in used and field in problems(i))
        used.add(i)
        print(p[i][2],field,round(math.dist(c[10:12],p[i][10:12])/10))
        yield (i,field)
rows=list(choose('112 Berkshire St',['area','building','area','building','area','building','area','building','area','building']))
rows+=list(choose('727 Memorial Dr',['boundary','overlay','area','building','area','boundary','area','overlay','area','boundary']))
with open('data/pilot.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['task','center','address','ml','parcel_globalid','field','url_fragment'])
    for seq,(i,field) in enumerate(rows,1):
        w.writerow([f'CAM-{seq:02}','Berkshire' if seq<=10 else 'Memorial',p[i][2],p[i][1],p[i][0],field,'#'+p[i][16]+'~'+field])
Path('pilot.json').write_text(json.dumps(rows))
