"""Build conservative FY2027 visual hints. No ownership, tax or address fields are retained."""
from pathlib import Path
import argparse, collections, csv, hashlib, io, json, re, urllib.request, zipfile

ROOT = Path(__file__).resolve().parent
URL = 'https://gis.cambridgema.gov/download/shp/ASSESSING_ParcelsFY2027.shp.zip'
MEMBER = 'ASSESSING_PropertyDatabase_FY2027.csv'
SELECT = ('YearOfAssessment','GISID','BldgNum','Exterior_Style','Exterior_NumStories',
          'Exterior_WallType','Condition_YearBuilt')
HASHES = {
    'cambridge-parcels-fy2027.csv':'bafab051bf88f0a732cda46656c9197ab91c3b03ac3e01d8a48daf79248d604a',
    'building-parcel-overlaps.csv':'f05128cfca967bd27ef0f9505787a5d7ab286b320810e33f499643e5c033f2c7'
}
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
SELECTED_DIGEST = '804a9e354da8e173687ae19a5e33ce47bb2645b3ec4e3d9a31ff88583347db44'


def fetch():
    # Read the municipal source in memory. The original ZIP must never be bundled.
    with urllib.request.urlopen(URL, timeout=90) as stream:
        buf = io.BytesIO(stream.read())
    rows = collections.defaultdict(list)
    digest = hashlib.sha256()
    with zipfile.ZipFile(buf) as z, z.open(MEMBER) as member:
        reader = csv.reader(io.TextIOWrapper(member, encoding='utf-8-sig', newline=''))
        cols = next(reader)
        idx = [cols.index(k) for k in SELECT]
        for raw in reader:
            yr, ml, seq, style, stories, wall, built = fields = [raw[i].strip() for i in idx]
            digest.update((json.dumps(fields,separators=(',',':'))+'\n').encode())
            if yr != '2027':
                raise ValueError('Unexpected assessment year')
            rows[ml].append((seq,style,stories,wall,built))
    print('Selected-field SHA-256',digest.hexdigest())
    if digest.hexdigest() != SELECTED_DIGEST:
        raise ValueError('City assessment source changed. Review the updated snapshot before rebuilding.')
    return rows


def read(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != HASHES[path.name]:
        raise ValueError(f'CSV snapshot changed: {path.name}')
    with path.open(encoding='utf8',newline='') as stream:
        yield from csv.DictReader(stream)


def build(data, out):
    by_ml = fetch()
    parcels = list(read(data/'cambridge-parcels-fy2027.csv'))
    unique = collections.Counter(x['ml'] for x in parcels)
    links = collections.defaultdict(list)
    occupants = collections.defaultdict(set)
    for edge in read(data/'building-parcel-overlaps.csv'):
        if edge['type'] != 'BLDG':
            continue
        row = int(edge['source_row'])
        lot = edge['parcel_globalid']
        share = float(edge['footprint_share_pct'])
        area = float(edge['intersection_sqft'])
        links[row].append((share, area, lot))
        if share >= 5 and area >= 10:
            occupants[lot].add(row)
    output = {}
    rejected = collections.Counter()
    for p in parcels:
        ml, lot = p['ml'], p['parcel_globalid']
        if p['parcel_source'] != 'ASSESS' or p['poly_type'] not in ('','TAX') or unique[ml] != 1 or p['cdd_land_use_join'] != 'unique_ml':
            rejected['unverified_parcel'] += 1
            continue
        if p['cdd_use_category'] in ('Vacant','Public Open Space','Transportation'):
            rejected['land_use_conflict'] += 1
            continue
        if len(occupants[lot]) != 1:
            rejected['not_one_building'] += 1
            continue
        row = next(iter(occupants[lot]))
        nearby = [(share, area, key) for share,area,key in links[row] if share >= 5]
        if len(nearby) != 1 or nearby[0][0] < 90 or nearby[0][1] < 150 or nearby[0][2] != lot:
            rejected['weak_or_split_footprint'] += 1
            continue
        if len(by_ml.get(ml, [])) != 1 or by_ml[ml][0][0] != '1':
            rejected['no_unique_assessment'] += 1
            continue
        _, style, stories, wall, built = by_ml[ml][0]
        family = MATERIAL.get(wall)
        style = style if style not in ('', 'NULL','OTHER','BASEMENT','ATTIC') else None
        stories = float(stories or 0)
        stories = (int(stories) if stories.is_integer() else stories) if 0 < stories <= 50 else None
        built = int(built) if re.fullmatch(r'\d{4}',built) and 1600 <= int(built) <= 2026 else None
        if not (family or style or stories or built):
            rejected['no_characteristics'] += 1
            continue
        if row in output:
            raise ValueError('Ambiguous footprint')
        output[row] = [family,style,stories,built]
    blob = json.dumps(dict(sorted(output.items())),separators=(',',':'),allow_nan=False)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(blob,encoding='utf-8')
    print('Assessment rows',sum(map(len, by_ml.values())), 'keys',len(by_ml),
          'single-record keys',sum(len(rows)==1 for rows in by_ml.values()))
    print('Included',len(output),'populated by field', [sum(r[i] is not None for r in output.values()) for i in range(4)])
    print('Material families',collections.Counter(r[0] for r in output.values()))
    print('Excluded parcel rows',dict(rejected))
    print('Manifest SHA-256',hashlib.sha256(blob.encode()).hexdigest())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,default=ROOT.parent/'data')
    parser.add_argument('--output',type=Path,default=ROOT/'tiles/facades.json')
    args = parser.parse_args()
    build(args.data,args.output)
