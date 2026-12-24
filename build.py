"""Reproduce the Cambridge FY2027 inventory from four public City GIS downloads."""
from collections import Counter, defaultdict
from pathlib import Path
from io import BytesIO
from urllib.request import urlopen
from hashlib import sha256
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import json,re,csv,sys
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'vendor'))
import numpy as np, shapefile, shapely as shp
from shapely.geometry import shape
SOURCES=ROOT/'sources'
OUT=ROOT/'data'
P='ASSESSING_ParcelsFY2027'
L='CDD_LandUseFY2027'
Z='CDD_ZoningDistricts'
O='CDD_ZoningOverlayDistricts'
M={
P:('2026-09-29','assessing/fy2027/assessing_parcelsfy2027',12920,'2d3d76a4f2427822d7eec21e41af977de5c1698a3611d9dff10c567721b02f51'),
L:('2026-07-28','cdd/cdd_landusefy2027',12806,'eb701071df6e22658c58038aff40927f329e0cb57af2c1767b9668e88101dcb3'),
Z:('2026-10-05','cdd/cdd_zoningdistricts',260,'78a12ad7335177b2586b5692715f44b8d2318ba99e933a821745aaf1a8788879'),
O:('2026-03-02','cdd/cdd_zoningoverlaydistricts',53,'6a246ecd59ca55991e60ed046cc607c867f76af9497a3cdeea000d2d2949a1b2')}
def info(layer):
    date,slug,n,digest=M[layer]
    return dict(layer=layer,city_last_modified=date,rows=n,metadata='https://www.cambridgema.gov/gis/gisdatadictionary/'+slug,download=f'https://gis.cambridgema.gov/download/shp/{layer}.shp.zip',sha256_selected_members=digest)
def archive(layer):
    # Keep the five components of each shapefile. Ignore CSVs and unrelated members.
    f=SOURCES/(layer+'.shp.zip')
    if not f.is_file():
        with urlopen(info(layer)['download'],timeout=90) as res: raw=BytesIO(res.read())
    else: raw=f
    with ZipFile(raw) as z:
        fields={layer+s:z.read(layer+s) for s in ['.cpg','.dbf','.prj','.shp','.shx']}
    digest=sha256(b''.join(fields[k] for k in sorted(fields))).hexdigest()
    if digest!=M[layer][3]:raise RuntimeError(f'{layer} source changed. Review new metadata before updating the snapshot.')
    prj=fields[layer+'.prj'].decode()
    if 'NAD_1983_StatePlane_Massachusetts_Mainland_FIPS_2001_Feet' not in prj or 'UNIT["Foot_US",0.3048006096' not in prj:
        raise RuntimeError('Unexpected CRS')
    if not f.is_file():
        with ZipFile(f,'w') as z:
            for k,v in sorted(fields.items()):z.writestr(ZipInfo(k),v,compress_type=ZIP_DEFLATED)
    return f
def read(layer,fields):
    data=[]; polys=[]; repaired=[]
    with shapefile.Reader(str(archive(layer))) as r:
        assert len(r)==M[layer][2]
        for row in r.iterShapeRecords(fields=fields):
            p=shape(row.shape.__geo_interface__)
            bad=not p.is_valid
            if bad:p=shp.make_valid(p)
            if p.is_empty or p.area<=0 or not p.is_valid:raise RuntimeError(f'Unusable geometry {layer} {len(data)}')
            polys.append(p);data.append(row.record.as_dict());repaired.append(bad)
        assert len(data)==len(r)
    return data,np.asarray(polys,dtype=object),repaired
def cross(geoms,features):
    # Keep every positive-area intersection, including slivers. Omit line/point contacts.
    pi,zi=shp.STRtree(features).query(geoms,predicate='intersects')
    pieces=shp.intersection(geoms[pi],features[zi])
    areas=shp.area(pieces);hits=[[] for _ in geoms]
    for i,j,g,sq in zip(pi,zi,pieces,areas):
        if sq>0:hits[i].append((int(j),g,float(sq)))
    for h in hits:h.sort(key=lambda t:(-t[2],t[0]))
    return hits
def join(seq):return '|'.join(sorted({v for v in seq if v}))
def csvwrite(name,rows):
    with (OUT/name).open('w',encoding='utf-8',newline='') as stream:
        w=csv.DictWriter(stream,fieldnames=list(rows[0]),lineterminator='\n')
        w.writeheader();w.writerows(rows)
def store(name,d):
    (OUT/name).write_text(json.dumps(d,indent=2,ensure_ascii=False,sort_keys=True)+'\n',encoding='utf-8')

def main():
    SOURCES.mkdir(exist_ok=True);OUT.mkdir(exist_ok=True)
    pr,pg,pbad=read(P,['GlobalID','LOC_ID','ML','MAP','LOT','POLY_TYPE','SOURCE'])
    lr,lg,lbad=read(L,['ml','location','land_area','use_code','use_catego','general_us','residentia'])
    zr,zg,zbad=read(Z,['GlobalID','ZONE_TYPE','PUD_TYPE','PUD_TYPE_N'])
    ors,og,obad=read(O,['GlobalID','Name','Type','Article','OVERLAP'])
    n=len(pr);fc=Counter();out=[];crosses=[]
    for rows in [pr,zr,ors]:
        assert len(rows)==len({r['GlobalID'] for r in rows if r['GlobalID']})
    assert n==len({r['LOC_ID'] for r in pr if r['LOC_ID']})
    pc=Counter(r['ML'] for r in pr)
    loc=defaultdict(list)
    for i,r in enumerate(lr):loc[r['ml']].append(i)
    base=cross(pg,zg);overlay=cross(pg,og)
    for i in sorted(range(n),key=lambda j:(pr[j]['ML'],pr[j]['GlobalID'])):
        p=pr[i];ml=p['ML'];gid=p['GlobalID'];g=pg[i];area=g.area;flags=[]
        if pbad[i]:flags.append('geometry_repaired')
        if g.geom_type!='Polygon':flags.append('multipart')
        if not re.fullmatch(r'\d[\dA-Z.]*-[0-9A-Z]+',ml):flags.append('nonstandard_ml')
        if pc[ml]>1:flags.append('duplicate_ml')
        if p['POLY_TYPE'] in ('PRIV_ROW','RAIL_ROW','WATER'):flags.append('row_or_water')
        l={};iou=None
        if not loc[ml]:match='unmatched'
        elif pc[ml]!=1 or len(loc[ml])!=1:match='ambiguous'
        else:
            match='unique_ml';j=loc[ml][0];l=lr[j]
            shared=g.intersection(lg[j]).area
            iou=shared/(g.area+lg[j].area-shared)
            if iou<.95:flags.append('land_use_shape_differs')
            if lbad[j]:flags.append('land_use_shape_repaired')
            if (l['land_area'] or 0)<=0:flags.append('no_positive_cdd_area')
            elif abs(area-l['land_area'])>.05*l['land_area']:flags.append('area_diff_over_5pct')
        if match!='unique_ml':flags.append('land_use_'+match)
        b=base[i];o=overlay[i];threshold=max(1.,area*.001)
        byzone=defaultdict(float);puds=set();overlays=set()
        for layer,hits in [(Z,b),(O,o)]:
            for idx,geom,sq in hits:
                z=(zr if layer==Z else ors)[idx]
                if layer==Z:
                    byzone[z['ZONE_TYPE']]+=sq
                    puds.update([z['PUD_TYPE'],z['PUD_TYPE_N']])
                    if z['PUD_TYPE']!=z['PUD_TYPE_N']:flags.append('pud_fields_differ')
                else:overlays.add(z['Name'])
                crosses.append(dict(parcel_globalid=gid,ml=ml,layer=layer,district_globalid=z['GlobalID'],zone_type=z.get('ZONE_TYPE',''),
                    pud_type=z.get('PUD_TYPE',''),pud_type_new=z.get('PUD_TYPE_N',''),overlay_name=z.get('Name',''),
                    overlay_type=z.get('Type',''),overlap_record=z.get('OVERLAP',''),article=z.get('Article',''),
                    area_sqft=format(sq,'.12g'),parcel_pct=format(sq*100/area,'.12g'),below_screen_threshold=int(sq<threshold)))
        puds.discard('')
        if puds:flags.append('pud_fields_present')
        if o:flags.append('overlay_contact')
        if o and max(sq for _,_,sq in o)<threshold:flags.append('overlay_slivers_only')
        codes=sorted(byzone,key=lambda k:(-byzone[k],k));primary=codes[0] if codes else ''
        mat=[k for k in codes if byzone[k]>=threshold]
        cover=(shp.union_all([geom for _,geom,_ in b]).area if len(b)>1 else b[0][2] if b else 0.)
        assert 0<=cover<=area+max(1e-5,area*1e-8)
        if not b:flags.append('no_zone_intersection')
        elif len(mat)>1:flags.append('multiple_base_zones')
        if len(codes)>len(mat):flags.append('base_sliver')
        if area-cover>=threshold:flags.append('base_coverage_gap')
        if sum(byzone.values())-cover>=threshold:flags.append('overlapping_base_features')
        if any(zbad[j] for j,_,_ in b) or any(obad[j] for j,_,_ in o):flags.append('district_repaired')
        flags=sorted(set(flags));fc.update(flags)
        out.append(dict(parcel_globalid=gid,loc_id=p['LOC_ID'],ml=ml,map=p['MAP'],lot=p['LOT'],poly_type=p['POLY_TYPE'],parcel_source=p['SOURCE'],
          cdd_address=l.get('location',''),cdd_land_area_sqft=l.get('land_area',''),gis_area_sqft=round(area,3),
          cdd_land_use_join=match,cdd_shape_iou_pct='' if iou is None else round(iou*100,5),cdd_use_code=l.get('use_code',''),
          cdd_use_category=l.get('use_catego',''),cdd_general_use=l.get('general_us',''),cdd_residential_units=l.get('residentia',''),
          largest_base_zone=primary,largest_base_zone_pct=round(byzone.get(primary,0)*100/area,6),
          all_base_zones='|'.join(codes),screened_base_zones='|'.join(mat),base_coverage_pct=round(100*cover/area,6),
          pud_field_values=join(puds),overlay_names=join(overlays),flags=join(flags),parcel_source_url=info(P)['metadata']))
    assert len(out)==n and all(float(r['gis_area_sqft'])>0 for r in out)
    csvwrite('cambridge-parcels-fy2027.csv',out)
    csvwrite('parcel-district-intersections.csv',crosses)
    store('sources.json',dict(publisher='City of Cambridge, Massachusetts GIS',retrieved='2026-12-23',license='https://opendatacommons.org/licenses/pddl/1.0/',
        sha256_method='Concatenate the uncompressed .cpg, .dbf, .prj, .shp and .shx member bytes in that order. Compute SHA-256.',
        layers=[info(s) for s in M]))
    checks=dict(parcel_rows=n,unique_globalids=len({r['parcel_globalid'] for r in out}),unique_loc_ids=len({r['loc_id'] for r in out}),distinct_ml=len(pc),
        duplicate_ml_values={k:v for k,v in pc.items() if v>1},match_counts=dict(Counter(r['cdd_land_use_join'] for r in out)),
        cdd_positive_area_rows=sum(float(r['cdd_land_area_sqft'] or 0)>0 for r in out),cdd_rows_without_unique_parcel_match=len(lr)-sum(r['cdd_land_use_join']=='unique_ml' for r in out),
        cdd_address_rows=sum(bool(r['cdd_address']) for r in out),geometry_repairs={P:sum(pbad),L:sum(lbad),Z:sum(zbad),O:sum(obad)},
        flags=dict(fc),base_intersection_rows=sum(len(h) for h in base),overlay_intersection_rows=sum(len(h) for h in overlay),
        parcels_with_base_intersection=sum(bool(h) for h in base),parcels_with_more_than_one_base_code=sum('|' in r['all_base_zones'] for r in out),
        parcel_type_counts=dict(Counter(r['poly_type'] or 'blank' for r in out)),base_codes=sorted({z['ZONE_TYPE'] for z in zr}),
        file_sha256={f:sha256((OUT/f).read_bytes()).hexdigest() for f in ['cambridge-parcels-fy2027.csv','parcel-district-intersections.csv','sources.json']})
    store('validation.json',checks)
    print(json.dumps(checks,indent=2))
if __name__=='__main__':main()

