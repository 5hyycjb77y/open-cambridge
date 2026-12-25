import copy,json,unittest
from fractions import Fraction as F
from pathlib import Path
import check_results as c
I=c.I.read_bytes();T=c.T.read_bytes()
def data(s):return json.loads((c.P/'fixtures'/f'result-{s}.json').read_text())
def verify(d,s=None):return c.verify_receipt(json.dumps(d).encode(),I,T,s)
def upgrade(d):
    # Tests only: projection fixtures are not new native receipts.
    d=copy.deepcopy(d);d['schema']='cambridge-mutiny-rerun/2'
    d['source']['unknownHeightRows']=[17126,17127]
    r=d['rect'];distance=min(r['xmin']+128000,128000-r['xmax'],r['ymin']+128000,128000-r['ymax'])
    d['coverage']={'nominalCell':{'halfExtentMm':128000,'strictInterior':distance>0},'rowScope':'centroid-owned rows of selected tile only','neighborCoverage':'NOT_EVALUATED','observedTileOverhangMm':32920.5,'minimumNominalEdgeDistanceMm':distance}
    d.setdefault('independent',[])
    return d
class Test(unittest.TestCase):
    def test_four(self):
        for s in ('47.2','20','127.5','128'):
            with self.subTest(s=s): self.assertEqual(verify(upgrade(data(s)),s)['schema'],'cambridge-mutiny-rerun/2')
    def test_native_seven(self):
        for s in ("47.2","20","57","45.4705","127.4","127.5","128"):
            with self.subTest(s=s):
                actual=c.verify(s);self.assertTrue(actual["projection_verified"]);self.assertFalse(actual["native_execution_verified"]);self.assertFalse(actual["physical_clearance_proven"])
    def test_mutations(self):
        base=upgrade(data('47.2'))
        cases=[
            ('mutinyCommit','0'*40),('source.dataSha','0'*64),('source.indexSha','0'*64),('source.commit','0'*40),('proxySha256','0'*64),
            ('source.sourceRows',[]),('source.unknownHeightRows',[]),('source.tile',[8,3]),('source.tileOffsetM',[0,0,0]),('source.tileOriginFt',[0,0]),('frame','other'),
            ('assumption.southM',999),('assumption.vehicle.widthFt',1),('assumption.planOptions',{}),('assumption.terrainOptions',{}),
            ('line',[]),('rect.ymin',-47800),('plan.nativePass',True),('plan.nativePass',1),('plan.stationCount',0),('plan.steerSaturated',1),('plan.conflicts',[]),
            ('independent',[]),('independent',[base['independent'][0]]*2),('plan.conflicts',[base['plan']['conflicts'][0]]*2),('terrain.status','CLEAR'),
            ('terrain.peakGradePct',0),('overall','CLEAR'),('coverage.neighborCoverage','CLEAR'),('coverage.observedTileOverhangMm',0),('coverage.nominalCell.strictInterior',1),
            ('coverage.minimumNominalEdgeDistanceMm',50000)]
        for field,value in cases:
            d=copy.deepcopy(base);obj=d;keys=field.split('.')
            for k in keys[:-1]:obj=obj[k]
            obj[keys[-1]]=value
            with self.subTest(field=field,value=str(value)[:80]):
                with self.assertRaises(ValueError):verify(d,'47.2')
    def test_bytes_and_request_binding(self):
        b=json.dumps(upgrade(data('47.2'))).encode()
        for index,tile in [(I+b' ',T),(I,T+b' ')]:
            with self.assertRaises(ValueError):c.verify_receipt(b,index,tile)
        with self.assertRaises(ValueError):c.verify_receipt(b,I,T,'20')
        with self.assertRaises(ValueError):c.verify_receipt(b'{"schema":1,"schema":2}',I,T)
    def test_precision_lexeme(self):
        b=(c.P/'fixtures'/'result-127.5.json').read_bytes()
        changed=b.replace(b'"southM": 127.5',b'"southM": 127.499999999999999')
        self.assertNotEqual(changed,b)
        with self.assertRaises(ValueError):c.verify_receipt(changed,I,T)
    def test_grazing(self):
        r=c.oracle(F('45.4705'));self.assertEqual(set(r),{'cambridge-footprint-617'});self.assertAlmostEqual(float(r['cambridge-footprint-617']),0.283231,places=6)
        d=upgrade(data('47.2'));south=45.4705;y=-south*1000
        d['assumption']['southM']=south;d['line']=[{'x':86000,'y':y},{'x':104000,'y':y}];d['rect'].update(ymin=y-500,ymax=y+500)
        d['independent']=[{'id':k,'intersectionMm2':float(v)} for k,v in r.items()]
        d['plan'].update(nativePass=True,conflicts=[]);d['overall']='PLAN_ORACLE_DISAGREEMENT'
        self.assertEqual(verify(d,south)['overall'],'PLAN_ORACLE_DISAGREEMENT')
        for v in [0,-1,0.28]:
            bad=copy.deepcopy(d);bad['independent'][0]['intersectionMm2']=v
            with self.assertRaises(ValueError):verify(bad)
        d['overall']='NOT_EVALUATED'
        with self.assertRaises(ValueError):verify(d)
    def test_holdout(self):
        self.assertEqual(set(c.oracle(F('57'))),{'cambridge-footprint-17627','cambridge-footprint-17628','cambridge-footprint-17629'})
        self.assertEqual(c.oracle(F('127.4')),{})
        self.assertIsNone(c.oracle(F('127.5')))
if __name__=='__main__':unittest.main(verbosity=2)
