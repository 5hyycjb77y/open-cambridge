"""Verify a fixed-scope reported rerun against exact public source and an independent
rational oracle. Not authentication, native execution, terrain or access proof."""
from fractions import Fraction as F
from decimal import Decimal
import hashlib
import json
from pathlib import Path
import math
import argparse
P=Path(__file__).resolve().parent
T=P.parent/'berkshire'/'7_3.json'
I=P.parent/'berkshire'/'index.json'
DATA='630d77842d9e75dca25c65fe2d1e9f880e762d90eff224508e8d2fdb6f8b7540'
INDEX='3a2d7903c3d1d3d9c0a55bb41f0553544f93eaf5ccdf1b9bd65cd9e2cce0fd1b'
CAMBRIDGE='7ff3d5c29a4c5c631052b34a9d89adfedd5b3f28'
MUTINY='702b1396f7872d344e6f062bf861fd12c7ef4f55'
# Independently reconstructed using proxy-witness.cjs on exact pinned raw bytes.
PROXY='90e855a1cc433f8b530862f76d04956e061ffb5f19b329d76993dc6f4e1c8d06'
COVERAGE='selected nominal cell; 128 mapped rows only; neighboring tile overhangs not evaluated'
EDGE_REASON='Outside or touching nominal cell; neighboring mapped context required'
class Refused(ValueError): pass
def need(ok,field):
    if not ok: raise Refused(field)
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def pairs(items):
    out={}
    for k,v in items:
        need(k not in out,'duplicate JSON key: '+k);out[k]=v
    return out
def loads(text,parse_float=float):
    def bad(s): raise Refused('non-finite JSON constant: '+s)
    return json.loads(text,object_pairs_hook=pairs,parse_constant=bad,parse_float=parse_float)
def num(x):return type(x) in (int,float) and abs(x)<=1e100 and math.isfinite(x)
def equal(a,b,field):
    if type(b) is bool: need(type(a) is bool and a==b,field)
    elif type(b) in (int,float):need(num(a) and a==b,field)
    elif isinstance(b,dict):
        need(type(a) is dict and set(a)==set(b),field+' fields')
        for k in b:equal(a[k],b[k],field+'.'+k)
    elif isinstance(b,list):
        need(type(a) is list and len(a)==len(b),field+' length')
        for i,(x,y) in enumerate(zip(a,b)):equal(x,y,field+'['+str(i)+']')
    else: need(type(a)==type(b) and a==b,field)
def source(index_bytes=None,tile_bytes=None):
    if index_bytes is None:index_bytes=I.read_bytes()
    if tile_bytes is None:tile_bytes=T.read_bytes()
    need(hashlib.sha256(tile_bytes).hexdigest()==DATA,'source data bytes')
    need(hashlib.sha256(index_bytes).hexdigest()==INDEX,'source index bytes')
    tile=loads(tile_bytes.decode(),F);index=loads(index_bytes.decode(),F)
    need(tile['axes']==['east','up','south'] and tile['crs']=='EPSG:2249','source frame')
    need(tile['ground']=='level, no measured elevation','source ground')
    need(index['cell_size_m']==256,'source cell')
    matches=[t for t in index['tiles'] if t['tile']==tile['tile']]
    need(len(matches)==1 and matches[0]['json']['sha256']==DATA,'indexed tile binding')
    need(len(tile['buildings'])==len(set(b['source_row'] for b in tile['buildings']))==128,'source rows')
    return tile
def clip(poly,coord,direction,bound):
    if not poly:return []
    out=[]
    for a,b in zip(poly,poly[1:]+poly[:1]):
        av=direction*(a[coord]-bound);bv=direction*(b[coord]-bound)
        if av>=0:out.append(a)
        if (av>=0)!=(bv>=0):
            t=av/(av-bv);out.append(tuple(x+t*(y-x) for x,y in zip(a,b)))
    return out
def area(poly):
    return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(poly,poly[1:]+poly[:1])))/2
def oracle(south,tile=None):
    """Exact positive intersection area in mm². Edge withholds; no adjacent coverage."""
    if tile is None:tile=source()
    ymin=-south*1000-500;ymax=-south*1000+500;xmin=83500;xmax=104500
    if not(-128000<ymin<ymax<128000):return None
    obs={}
    for b in tile['buildings']:
        need(len(b['parts'])==len(b['parts'][0])==1,'unsupported polygon')
        poly=[(x*1000,-z*1000) for x,z in b['parts'][0][0]]
        for coord,sign,bound in ((0,1,xmin),(0,-1,xmax),(1,1,ymin),(1,-1,ymax)):poly=clip(poly,coord,sign,F(bound))
        a=area(poly)
        if a>0:obs['cambridge-footprint-'+str(b['source_row'])]=a
    return obs
def _verify(d,expected_south=None,index_bytes=None,tile_bytes=None):
    tile=source(index_bytes,tile_bytes)
    need(type(d) is dict,'receipt')
    base={'schema','source','mutinyCommit','frame','assumption','proxySha256','line','rect','coverage','nativeInvoked','plan','terrain','overall'}
    need(type(d.get('nativeInvoked')) is bool,'nativeInvoked')
    need(set(d)==base|{'independent'}| (set() if d['nativeInvoked'] else {'reason'}),'receipt fields')
    equal(d['schema'],'cambridge-mutiny-rerun/2','schema')
    equal(d['source'],{'commit':CAMBRIDGE,'dataSha':DATA,'indexSha':INDEX,'tile':tile['tile'],'sourceRows':sorted(b['source_row'] for b in tile['buildings']),'tileOriginFt':[float(x) for x in tile['origin_ft']],'tileOffsetM':tile['offset_m'],'unknownHeightRows':[17126,17127]},'source')
    equal(d['mutinyCommit'],MUTINY,'engine pin')
    equal(d['proxySha256'],PROXY,'proxy digest')
    equal(d['frame'],'tile-local east/north mm','frame')
    assume=d['assumption']
    need(type(assume) is dict and num(assume.get('southM')) and abs(assume['southM'])<=10000,'south')
    south=assume['southM']
    need((F(str(south))*1000000).denominator==1,'south precision')
    if expected_south is not None:need(F(str(south))==F(str(expected_south)),'requested south mismatch')
    equal(assume,{'southM':south,'vehicle':{'id':'synthetic-cart','name':'Synthetic inspection cart','widthFt':1000/304.8,'wheelbaseFt':2000/304.8,'frontOverhangFt':500/304.8,'rearOverhangFt':500/304.8,'maxSteerAngleDeg':30},'planOptions':{'clearanceBufferFt':0,'stepMm':300},'terrainOptions':{'surfaceId':'explicit-control','maxGradePct':10,'maxCrossSlopePct':3,'groundClearanceMm':200}},'assumption')
    y=-south*1000
    rect={'xmin':83500,'xmax':104500,'ymin':y-500,'ymax':y+500}
    equal(d['line'],[{'x':86000,'y':y},{'x':104000,'y':y}],'line')
    equal(d['rect'],rect,'rectangle')
    r=oracle(F(str(south)),tile)
    distance=min(rect['xmin']+128000,128000-rect['xmax'],rect['ymin']+128000,128000-rect['ymax'])
    overhang=max(abs(x*1000)-128000 for b in tile['buildings'] for part in b['parts'] for ring in part for point in ring for x in point)
    equal(d['coverage'],{'nominalCell':{'halfExtentMm':128000,'strictInterior':r is not None},'rowScope':'centroid-owned rows of selected tile only','neighborCoverage':'NOT_EVALUATED','observedTileOverhangMm':float(overhang),'minimumNominalEdgeDistanceMm':distance},'coverage')
    if r is None:
        equal(d['nativeInvoked'],False,'nativeInvoked')
        equal(d['plan'],None,'plan')
        equal(d['independent'],[],'independent unexecuted')
        equal(d['terrain'],{'status':'NOT_EVALUATED'},'terrain')
        equal(d['reason'],EDGE_REASON,'reason')
        equal(d['overall'],'NOT_PROVEN','overall')
    else:
        equal(d['nativeInvoked'],True,'nativeInvoked')
        plan=d['plan']
        need(type(plan) is dict and set(plan)=={'nativePass','stationCount','conflicts','steerSaturated'},'plan fields')
        need(type(plan['conflicts']) is list,'native conflicts')
        equal(plan['nativePass'],not bool(plan['conflicts']),'plan.nativePass')
        equal(plan['stationCount'],61,'stationCount')
        equal(plan['steerSaturated'],False,'steerSaturated')
        need(type(plan['conflicts']) is list and len(plan['conflicts'])<=128,'native conflict count')
        allowed={'cambridge-footprint-'+str(b['source_row']) for b in tile['buildings']}
        ids=set()
        for c in plan['conflicts']:
            need(type(c) is dict and set(c)=={'obstacleId','obstacleName','obstacleKind','contactPointMm','message'},'native conflict fields')
            id=c['obstacleId']
            need(type(id) is str and id in allowed and id not in ids,'native conflict identity');ids.add(id)
            equal(c['obstacleName'],id,'obstacleName')
            equal(c['obstacleKind'],'building','obstacleKind')
            equal(c['message'],f'Synthetic inspection cart swept envelope intersects building footprint "{id}".','conflict message')
            point=c['contactPointMm']
            need(type(point) is dict and set(point)=={'x','y'} and all(num(v) for v in point.values()),'contact point')
            need(rect['xmin']<=point['x']<=rect['xmax'] and rect['ymin']<=point['y']<=rect['ymax'],'contact outside rectangle')
        disagrees=ids!=set(r)
        need(type(d['independent']) is list and len(d['independent'])==len(r),'independent count')
        ids=set()
        for item in d['independent']:
            need(type(item) is dict and set(item)=={'id','intersectionMm2'},'independent fields')
            id=item['id'];v=item['intersectionMm2']
            need(type(id) is str and id in r and id not in ids,'independent identity');ids.add(id)
            n=float(r[id])
            # Floating producer rounding only; no dropping sub-mm² or rounding to zero.
            need(num(v) and v>0 and abs(v-n)<=max(1e-6,n*1e-12),'independent positive area')
        need(ids==set(r),'independent set')
        equal(d['terrain'],{'status':'NOT_EVALUATED','peakGradePct':None,'reason':'off_surface'},'terrain')
        equal(d['overall'],'PLAN_ORACLE_DISAGREEMENT' if disagrees else ('PLAN_CONFLICT_TERRAIN_NOT_EVALUATED' if r else 'NOT_EVALUATED'),'overall')
    return {'projection_verified':True,'native_execution_verified':False,'issuer_authenticated':False,'coverage':'selected 128 mapped rows only; neighboring tile overhangs unknown','south_m':south,'edge_withheld':r is None,'positive_overlaps_mm2':None if r is None else {k:str(v) for k,v in sorted(r.items())},'overall':d['overall'],'physical_clearance_proven':False}
def verify_receipt(evidence_bytes,index_bytes,tile_bytes,expected_south=None):
    try:
        need(type(evidence_bytes) is bytes and len(evidence_bytes)<=2_000_000,'receipt size')
        text=evidence_bytes.decode()
        d=loads(text)
        # Inspect the original JSON number, not its rounded binary-float value.
        # Decimal parsing here does not grant external native execution authority.
        exact=loads(text,Decimal)['assumption']['southM']
        need(type(exact) in (int,Decimal),'south numeric lexeme')
        if type(exact) is Decimal:
            need(exact.is_finite() and exact.as_tuple().exponent>=-6 and abs(exact)<=10000,'south lexeme precision')
        need(Decimal(str(d['assumption']['southM']))==exact,'south lexeme collapse')
        _verify(d,expected_south,index_bytes,tile_bytes)
        return d
    except (KeyError,TypeError,OverflowError,AttributeError,UnicodeError) as e:raise Refused('malformed receipt') from e
def summarize_receipt(evidence_bytes,index_bytes,tile_bytes,expected_south=None):
    d=verify_receipt(evidence_bytes,index_bytes,tile_bytes,expected_south)
    return _verify(d,expected_south,index_bytes,tile_bytes)
def verify(s):
    return summarize_receipt((P/'fixtures'/f'result-{s}.json').read_bytes(),I.read_bytes(),T.read_bytes(),s)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('receipt',nargs='?',type=Path);p.add_argument('--south');args=p.parse_args()
    try:
        if args.receipt: print(json.dumps(summarize_receipt(args.receipt.read_bytes(),I.read_bytes(),T.read_bytes(),args.south),indent=2))
        else:
            for s in ['47.2','20','127.5','128']:print(json.dumps(verify(s)))
            print('PASS four independent reported projections only; no native execution or physical clearance verified.')
    except (Refused,KeyError,TypeError,ValueError,OverflowError) as e:p.exit(1,'REFUSED: '+str(e)+'\n')
