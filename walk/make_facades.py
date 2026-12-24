"""Build the FY2027 building visual hints and their corroboration, without owner fields."""
from pathlib import Path
import argparse, collections as c, csv, hashlib, io, json, re, urllib.request, zipfile
import shapefile

ROOT = Path(__file__).resolve().parent
CITY = 'https://gis.cambridgema.gov/download/shp/'
SELECT = ('YearOfAssessment','GISID','BldgNum','Exterior_Style','Exterior_NumStories',
          'Exterior_WallType','Condition_YearBuilt','Exterior_RoofType','Exterior_RoofMaterial',
          'StateClassCode','Exterior_FloorLocation')
HASHES = {
    'cambridge-parcels-fy2027.csv':'bafab051bf88f0a732cda46656c9197ab91c3b03ac3e01d8a48daf79248d604a',
    'building-parcel-overlaps.csv':'f05128cfca967bd27ef0f9505787a5d7ab286b320810e33f499643e5c033f2c7'
}
SELECTED = 'fe6da7fa132f3c265d7e82246b1d2b2d0b7e965625410cffc1f5217e468dfc74'
ADDRESS = 'c765587e02591265e909a430261cbe3812d3e312b93d83bc466b4c1ced3c35ed'
BASE = '31f12ea72ceebeaacae356a7e755b7b11fe9997ba6cc849a917bef8f3a390e4b'
FAMILIES = {
    'brick':('BRICK','Brick','BRICK-VENEER','Brick Veneer'),
    'clapboard':('Frame-Clapbrd','FRAME-CLAPBD'),
    'shingle':('Wood Shingle','WOOD-SHN-SHK','Asbstos Shingl','ASBSTOS-SHNG','Ashalt Shingle','ASPHALT-SHNG'),
    'siding':('Aluminum-Vinyl','ALUMNM-VINYL'),
    'stucco':('Stucco','STUCCO'),
    'concrete':('Concrete Block','CONCR-BLOCK','CONCR PANEL','TILT PANEL'),
    'stone':('Stone','STONE-VENEER','Stone-Veneer'),
    'metal':('METAL',),
    'glass':('METAL-GLASS',)
}
MATERIAL = {v:k for k,values in FAMILIES.items() for v in values}
ROOF = {
    'asphalt':('Aspahlt Shingl','ASPHALT-SHNG'),
    'slate-clay':('SLATE-CLAY','Slate Clay'), 'gravel':('TAR-GRAVEL','Tar Gravel'),
    'membrane':('RUBBER-MEMBRAN','Rubber Membrai'),
    'rolled':('ROLL-ROOFING','Roll Roofing'),
    'tile':('TILE','Tile'), 'metal':('METAL','Metal'),
    'wood':('Wood Shingle','WOOD-SHN-SHK','WOOD-SHINGLE'),
    'composition':('Compostion','COMPOSITION')
}
COVER = {v:k for k,values in ROOF.items() for v in values}
CONDO = {'102','1021'}
def encode(rows):
    return json.dumps(rows,sort_keys=False,separators=(',',':'),allow_nan=False).encode()
def download(name):
    with urllib.request.urlopen(CITY+name+'.shp.zip',timeout=90) as f:
        return zipfile.ZipFile(io.BytesIO(f.read()))
def verify(d,expected):
    print('selected',d.hexdigest())
    if d.hexdigest()!=expected:
        raise ValueError('City source changed. Review before rebuilding.')
def assessments():
    records=c.defaultdict(list)
    d=hashlib.sha256()
    with download('ASSESSING_ParcelsFY2027') as z, z.open('ASSESSING_PropertyDatabase_FY2027.csv') as member:
        reader=csv.reader(io.TextIOWrapper(member,encoding='utf-8-sig',newline=''))
        columns=next(reader)
        indices=[columns.index(k) for k in SELECT]
        for raw in reader:
            fields=tuple(raw[i].strip() for i in indices)
            d.update(encode(fields)+b'\n')
            if fields[0]!='2027':
                raise ValueError('Unexpected assessment year')
            records[fields[1]].append(fields)
    verify(d,SELECTED)
    return records
def addresses():
    by_id=c.defaultdict(set)
    by_lot=c.defaultdict(set)
    d=hashlib.sha256()
    with download('ADDRESS_AddressPoints') as z, shapefile.Reader(dbf=io.BytesIO(z.read('ADDRESS_AddressPoints.dbf'))) as db:
        for rec in db.iterRecords(fields=['BldgID','ml','TYPE','Entry']):
            fields=[rec['BldgID'],rec['ml'],rec['TYPE'],rec['Entry']]
            d.update(encode(fields)+b'\n')
            bid,ml,kind,entry=fields
            if kind=='BUILDING' and entry=='Primary':
                by_id[bid].add(ml)
                by_lot[ml].add(bid)
    verify(d,ADDRESS)
    return by_id,by_lot
def read(path):
    if hashlib.sha256(path.read_bytes()).hexdigest()!=HASHES[path.name]:
        raise ValueError(f'Input changed: {path.name}')
    with path.open(encoding='utf8',newline='') as stream:
        yield from csv.DictReader(stream)
def hints(x):
    _,_,_,style,stories,wall,built,shape,cover,*_=x
    style = style if style not in ('','NULL','OTHER','BASEMENT','ATTIC') else None
    stories=float(stories or 0)
    stories=(int(stories) if stories.is_integer() else stories) if 0 < stories <= 50 else None
    built=int(built) if re.fullmatch(r'\d{4}',built) and 1600<=int(built)<=2026 else None
    form=shape.lower() if shape in ('Flat','Gable','Hip','Gambrel','Mansard','Shed') else None
    return [MATERIAL.get(wall),style,stories,built,form,COVER.get(cover)]
def agree(values):
    return [items[0] if len(set(items))==1 else None for items in zip(*values)]
def build(data, output):
    tax=assessments()
    points,atlot=addresses()
    parcels=list(read(data/'cambridge-parcels-fy2027.csv'))
    counts=c.Counter(p['ml'] for p in parcels)
    lots={p['ml']:p for p in parcels if p['parcel_source']=='ASSESS' and p['poly_type'] in ('','TAX')
          and counts[p['ml']]==1 and p['cdd_land_use_join']=='unique_ml'
          and p['cdd_use_category'] not in ('Vacant','Public Open Space','Transportation')}
    links=c.defaultdict(list)
    members=c.defaultdict(set)
    idrows=c.defaultdict(set)
    ids={}
    heights={}
    for e in read(data/'building-parcel-overlaps.csv'):
        row=int(e['source_row'])
        bid=e['building_id']
        idrows[bid].add(row)
        if e['type']!='BLDG':continue
        ids[row]=bid
        heights[row]=float(e['peak_ft'] or 0)
        share=float(e['footprint_share_pct'])
        area=float(e['intersection_sqft'])
        ml=e['ml']
        if share>=5:
            links[row].append((share,area,ml))
            if area>=10:members[ml].add(row)
    base={}
    out={}
    evidence={}
    def emit(row,values,method,levels=None):
        if not any(values[:4]):
            return
        if row in out:
            raise ValueError(f'Repeated assignment for {row}')
        out[row]=values[:4]
        evidence[row]=[*values[4:],levels,method]
        if method=='single':base[row]=out[row]
    for row, parts in links.items():
        share,area,ml=max(parts)
        bid=ids[row]
        if ml not in lots or area<150:continue
        rr=tax[ml]
        only=len(members[ml])==1 and len(parts)==1 and share>=90
        if only and len(rr)==1 and rr[0][2]=='1':
            emit(row,hints(rr[0]),'single')
            continue
        # Require a reciprocal, primary building-address crosswalk for all additions.
        if len(idrows[bid])!=1 or not bid or not rr:continue
        if points[bid]=={ml} and atlot[ml]=={bid} and share>=90:
            # A small sliver from a neighboring parcel or footprint is permitted only
            # if its own primary building reference differs and the target is unique.
            if not only:
                if any(r!=row and any(k==ml and s>10 for s,a,k in links[r]) for r in members[ml]):
                    continue
                if any(r!=row and (not points[ids[r]] or ml in points[ids[r]]) for r in members[ml]):
                    continue
                if any(k!=ml and (not atlot[k] or bid in atlot[k]) for s,a,k in parts):
                    continue
            if any(x[2]!='1' for x in rr):continue
            if len(rr)==1:
                if rr[0][9] not in CONDO|{'199'}:
                    emit(row,hints(rr[0]),'address')
                continue
            if any(x[9]=='199' for x in rr):
                # Never treat stories from a single apartment as stories in its building.
                units=[x for x in rr if x[9] in CONDO]
                if len(units)<2 or len(units)+1!=len(rr):continue
                if float(lots[ml]['cdd_residential_units']or 0)!=len(units):continue
                year=agree([hints(x) for x in units])[3]
                if year is None or any(hints(x)[3] not in (None,year)for x in rr):continue
                occupied=None
                if all(x[10].isdigit() and float(x[4]or 0)==1 for x in units):
                    floors={int(x[10]) for x in units}
                    n=max(floors)
                    if 2<=n<=30 and floors==set(range(1,n+1)) and 8*n<=heights[row]<=13*n+12:
                        occupied=n
                emit(row,[None,None,None,year,None,None],'condo',occupied)
            elif not any('CONDO' in x[3] or x[9] in CONDO|{'327','343','339','1028'} for x in rr):
                values=agree([hints(x)for x in rr])
                if sum(x is not None for x in values[:4])>=2:
                    emit(row,values,'consensus')
            continue
        # Terraces mapped as a single building may span several distinct tax lots.
        # Allow only unanimous fields where every touched principal parcel independently
        # points to the same sole building and has one assessment record.
        affected={t[2]for t in parts}
        if len(affected)<2 or points[bid]!=affected or sum(t[0] for t in parts)<95:continue
        if any(k not in lots or atlot[k]!={bid} or len(tax[k])!=1 or tax[k][0][2]!='1'
               or tax[k][0][9] in CONDO|{'199','327','343','339','1028'} for k in affected): continue
        if any(s<8 or a<120 for s,a,k in parts):continue
        if any(r!=row and any(m==k and pct>=25 for pct,_,m in links[r]) for k in affected for r in members[k]):continue
        values=agree([hints(tax[k][0])for k in sorted(affected)])
        if sum(x is not None for x in values[:4])>=2:
            emit(row,values,'shared')
    if hashlib.sha256(encode(dict(sorted(base.items())))).hexdigest()!=BASE:
        raise ValueError('Mismatch with the 7,160 baseline hints')
    output.parent.mkdir(parents=True,exist_ok=True)
    for path,values in [(output,out),(output.with_name('facade-evidence.json'),evidence)]:
        payload=encode(dict(sorted(values.items())))
        path.write_bytes(payload)
        print(path.name,len(values),[sum(x[i] is not None for x in values.values())for i in range(4)],hashlib.sha256(payload).hexdigest())
    for method in sorted({x[3]for x in evidence.values()}):
        keys=[k for k,x in evidence.items()if x[3]==method]
        print(method,len(keys),[sum((out[k]+evidence[k])[i] is not None for k in keys)for i in range(7)])
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path, default=ROOT.parent/'data')
    parser.add_argument('--output',type=Path,default=ROOT/'tiles/facades.json')
    args=parser.parse_args()
    build(args.data,args.output)
