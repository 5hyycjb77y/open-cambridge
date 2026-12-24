"""Create a small, anonymous Hampshire Street fixture inventory from City GIS."""
import argparse
import gzip
import math
import hashlib
import io
import json
from pathlib import Path
import sys
import urllib.request
import zipfile
from collections import Counter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent if HERE.name == 'walk' else HERE
sys.path.insert(0, str(ROOT / 'vendor'))
import shapefile
import shapely as geom
from shapely.ops import nearest_points

ORIGIN = (761000, 2963000)
# Hampshire centerline at Prospect, Columbia, Windsor and Webster.
CENTERS = {149: (3531.8, -2085.4), 145: (4287.7, -2914.7), 141: (4668.6, -3332.6)}
AXIS = geom.LineString([CENTERS[149], CENTERS[145], CENTERS[141], (5326.4,-4053.4)])
BASE = "https://gis.cambridgema.gov/download/shp/"
SOURCES = {
    'INFRA_Hydrants': ('hydrant', '2026-06-22', ['ENABLED','LIFECYCLES']),
    'INFRA_Catchbasin': ('grate', '2026-11-30', ['ENABLED','LIFECYCLES']),
    'RECREATION_BikeRacks': ('rack', '2022-06-09', ['Status','RackType']),
    'DPW_LitterBarrels': ('bin', '2025-07-07', ['TYPE']),
    'INFRA_UtilityPoles': ('pole', '2020-06-09', ['TYPE']),
    'INFRA_ParkBenches': ('bench', '2020-04-15', ['Shape_len']),
    'DPW_PedestrianRamps': ('ramp', '2026-01-05', ['MATERIAL_T']),
    'TRAFFIC_Signals': ('signal', '2020-06-10', ['ID']),
    'TRAFFIC_MeteredParkingSpaces': ('metered', '2026-11-30', ['Status']),
}
EXPECTED = {
    'DPW_LitterBarrels': '91aade575ab1c51104881de6a702404e1e64cab94492b1962e1456d6e734c34b',
    'DPW_PedestrianRamps': '435f5fb1e4b6bb2c2b313c3e9b3b2cd9941dcb64761ee9842b2ec9e3127905c1',
    'INFRA_Catchbasin': '2e5fce92c35e4080b4651928c58c2947960f0ccd092ab0f0223bbdced508280f',
    'INFRA_Hydrants': '3d4ff17f0fd71f03b80078243a9d8f773aaeecfe2695d4e7522254f189422403',
    'INFRA_ParkBenches': '4a43f5c494ff826e3d9d653e868a9de38627da43bc2c594d4fdd054e31d16db1',
    'INFRA_UtilityPoles': '16bc2fc21dbf590e5d9fe41b8e95839e5908b1c61a4e1c1034e63a01de9d7761',
    'RECREATION_BikeRacks': '876f15440319f010006421b35f1826e8884800b1cc255075679aed82f527c429',
    'TRAFFIC_MeteredParkingSpaces': '4ced4d0bb90c312f0702df1944fd1daa14d77190103bc74274eec509c04ebc57',
    'TRAFFIC_Signals': 'ddcd970a8efae4db00260af7067b17c5d1939a3726072aa74f769ab55f1fde75',
}

def layer(name, raw):
    path = name + '.shp.zip'
    if raw:
        archive = raw / path
    else:
        with urllib.request.urlopen(BASE + path, timeout=90) as response:
            archive = io.BytesIO(response.read())
    with zipfile.ZipFile(archive) as z:
        data = {k: z.read(name+'.'+k) for k in ['cpg','dbf','prj','shp','shx']}
    digest = hashlib.sha256(b''.join(data.values())).hexdigest()
    if digest != EXPECTED[name] or b'FIPS_2001_Feet' not in data['prj']:
        raise ValueError("City download or coordinate system changed for " + name)
    return shapefile.Reader(**{ext:io.BytesIO(data[ext]) for ext in ['shp','shx','dbf']})


def fixtures(items, streets):
    # Keep all calculations in the walk's integer tenths of a foot.
    def parts(kind):
        for rings in streets[kind]:
            e,n=rings[0][::2], rings[0][1::2]
            if max(e)<30000 or min(e)>57000 or min(n)>-15000 or max(n)<-45000: continue
            p=[list(zip(r[::2],r[1::2])) for r in rings]
            yield geom.Polygon(p[0],p[1:]).buffer(0)
    walk=geom.union_all(list(parts('walks')))
    road=geom.union_all(list(parts('roads')))
    setback=walk.buffer(-10)
    blocks=[geom.Point(x,y).buffer(25 if k=='ramp' else 18) for k,x,y,*_ in items
            if k in ('pole','hydrant','bin','rack','ramp')]
    blocks += [geom.Point(x,y).buffer(32) for k in ('lights','trees')
               for x,y,*_ in streets[k] if 30000<x<57000 and -45000<y<-15000]
    free=walk.buffer(-18).difference(geom.union_all(blocks))
    supports=[]
    for r in items:
        kind,x,y,detail,_=r
        if kind not in ('signal','ramp'): continue
        p=geom.Point(x,y)
        if kind=='ramp':
            curb=nearest_points(p,road.boundary)[1]
            center=nearest_points(curb,setback)[1]
            angle=math.atan2(center.x-curb.x,curb.y-center.y)
            if center.distance(p)<=80 and center.distance(curb)<=30:
                r[3]=[round(center.x),round(center.y),round(angle,4)]
            continue
        # All sampled signal points fall over pavement. Estimate a support on a sidewalk.
        if not road.contains(p): raise ValueError('Changed signal location')
        support=nearest_points(p,free)[1]
        support=next((s for s in supports if s.distance(support)<40),support)
        sx,sy=round(support.x),round(support.y)
        if not walk.contains(geom.Point(sx,sy)) or road.distance(geom.Point(sx,sy))<10 or support.distance(p)>300:
            raise ValueError('Unusable support location')
        supports.append(support)
        r[3]=[detail,sx,sy]


def run():
    parser=argparse.ArgumentParser(description=__doc__)
    src = parser.add_mutually_exclusive_group(required=True)
    src.add_argument('--raw', type=Path, help="Folder of matching municipal shapefiles")
    src.add_argument('--fetch', action='store_true', help="Retrieve selected City sources in memory")
    parser.add_argument('--streets', type=Path, default=HERE/'streets.json.gz')
    parser.add_argument('--out', type=Path, default=HERE)
    args = parser.parse_args()
    items, meta, seen = [], [], set()
    for name,(kind,updated,fields) in SOURCES.items():
        with layer(name, args.raw) as reader:
            for record in reader.iterRecords(fields=fields):
                if kind == 'signal' and record.ID not in CENTERS: continue
                if kind == 'hydrant' and not (record.ENABLED and record.LIFECYCLES == 'ACT'): continue
                if kind == 'grate' and not (record.ENABLED and record.LIFECYCLES == 'IS'): continue
                if kind == 'rack' and record.Status != 'Existing': continue
                if kind == 'pole' and record.TYPE != 'UTILITY-POLE': continue
                if kind == 'metered' and record.Status != 'In Service': continue
                try:
                    s=reader.shape(record.oid)
                except shapefile.ShapefileException as err:
                    if 'non-empty' not in str(err): raise
                    continue
                if not s.points: continue
                x,y=s.points[0][:2]
                if not 764200 < x < 766650 or not 2958600 < y < 2961300: continue
                obj=geom.force_2d(geom.geometry.shape(s.__geo_interface__))
                p=geom.Point(obj.centroid.x-ORIGIN[0],obj.centroid.y-ORIGIN[1])
                if p.distance(AXIS)>220: continue
                px,py=round(p.x*10),round(p.y*10)
                if (kind,px,py) in seen: continue
                seen.add((kind,px,py))
                detail=0
                if kind=='signal': detail=int(record.ID)
                if kind=='rack': detail=int(record.RackType=='Classic Post & Ring Rack')
                if kind=='bin': detail=int(record.TYPE=='BB')
                if kind=='bench':
                    a,b=max(zip(obj.coords,obj.coords[1:]),key=lambda pair:geom.LineString(pair).length)
                    detail=[round(b[0]-a[0],2),round(b[1]-a[1],2)]
                items.append([kind,px,py,detail,record.oid+1])
        meta.append(dict(layer=name,kind=kind,last_modified=updated,download=BASE + name+'.shp.zip',
            metadata='https://www.cambridgema.gov/gis/gisdatadictionary/'+name.split('_')[0].lower()+'/'+name.lower(),
            sha256_selected_members=EXPECTED[name]))
    raw_streets=gzip.decompress(args.streets.read_bytes())
    fixtures(items, json.loads(raw_streets))
    out=args.out
    out.mkdir(parents=True,exist_ok=True)
    data=json.dumps(items,separators=(',',':'),allow_nan=False).encode()
    summary=dict(source='City of Cambridge GIS',license="https://opendatacommons.org/licenses/pddl/1-0/",
      crs='EPSG:2249',xy_origin_ft=ORIGIN,xy_units_per_foot=10,layer_digests="SHA-256 over uncompressed cpg, dbf, prj, shp and shx in that order",
      streets_sha256_uncompressed=hashlib.sha256(raw_streets).hexdigest(),
      counts=Counter(i[0] for i in items),sha256_json=hashlib.sha256(data).hexdigest(),layers=meta)
    (out/'furniture.json').write_bytes(data)
    (out/'furniture-sources.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(len(items),summary['counts'])


if __name__ == '__main__': run()
