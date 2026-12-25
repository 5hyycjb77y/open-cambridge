import copy,json,unittest
from pathlib import Path
from exchange import *
from rerun_bridge import adapt_dynamic,verify_dynamic
from check_results import verify_receipt
R=P
I=read(P.parent/"berkshire/index.json");T=read(P.parent/"berkshire/7_3.json");Q=raw(context(I,T))
PINS=strict(read(R/"frozen-evidence-pins.json"))
def receipt(s): return read(R/"fixtures"/f"result-{s}.json")
def project(eb): return raw(adapt_dynamic(Q,eb,I,T))
def checked(eb,rb,**kwargs): return verify_dynamic(Q,rb,eb,I,T,**kwargs)
class TestBridge(unittest.TestCase):
    def test_seven_real_receipts(self):
        expected={"47.2":("conflict",[617],True),"20":("no_mapped_conflict",[],True),"45.4705":("conflict",[617],True),"57":("conflict",[17627,17628,17629],True),"127.4":("no_mapped_conflict",[],True),"127.5":("not_evaluated",[],False),"128":("not_evaluated",[],False)}
        for s,(outcome,rows,display) in expected.items():
            with self.subTest(s=s):
                eb=receipt(s);rb=project(eb);p=strict(rb)
                self.assertEqual(p["checks"]["plan"]["outcome"],outcome);self.assertEqual(p["checks"]["plan"]["obstacle_rows"],rows)
                self.assertEqual(checked(eb,rb,trusted_evidence_sha=PINS[s],expected_result_sha=digest(rb))["display_results"],display)
                for kw in ({},{"expected_result_sha":digest(rb)}):
                    c=checked(eb,rb,**kw);self.assertFalse(c["display_results"]);self.assertFalse(c["native_execution_verified"])
                self.assertNotEqual(p["overall"],"clear")
    def test_coordinated_forgery(self):
        e=strict(receipt("47.2"))
        e["plan"]["conflicts"][0]["contactPointMm"]={"x":90000,"y":-47200}
        eb=raw(e);rb=project(eb) # alternate diagnostic may be structurally plausible; not actual native execution.
        self.assertFalse(checked(eb,rb,expected_result_sha=digest(rb))["display_results"])
        with self.assertRaises(ValueError):checked(eb,rb,trusted_evidence_sha=PINS["47.2"])
    def test_semantic_conflict_disagreement_withheld(self):
        d=strict(receipt("45.4705"));d["plan"]["nativePass"]=True;d["plan"]["conflicts"]=[];d["overall"]="PLAN_ORACLE_DISAGREEMENT"
        eb=raw(d);rb=project(eb);self.assertEqual(strict(rb)["checks"]["plan"]["outcome"],"not_evaluated")
        # Test-only pin models a locally captured disagreement; must not display plan conclusion.
        self.assertFalse(checked(eb,rb,trusted_evidence_sha=digest(eb))["display_results"])
    def test_neutral_bad_inputs(self):
        eb=receipt("20");r=strict(project(eb))
        for field,value in [("vehicle",{}),("plan_options",{}),("terrain_options",{})]:
            d=copy.deepcopy(r);d["scope"][field]=value
            with self.assertRaises(ValueError):verify(Q,raw(d),eb,I,T)
        for rect in ([400000,-500,410000,500],[-400000,-500,-399000,500],[83500,-20500,104499,-19500]):
            d=copy.deepcopy(r);d["checks"]["plan"]["swept_rectangle_mm"]=rect
            with self.assertRaises(ValueError):verify(Q,raw(d),eb,I,T)
        d=copy.deepcopy(r);d["artifact"]["sha256"]=digest(b"null")
        with self.assertRaises(ValueError):verify(Q,raw(d),b"null",I,T)
    def test_stale_result_and_pin(self):
        e=receipt("47.2");r=strict(project(e));r["checks"]["plan"]["obstacle_rows"]=[];r["checks"]["plan"]["intersection_m2"]=[];r["checks"]["plan"]["outcome"]="no_mapped_conflict";r["overall"]="not_proven"
        with self.assertRaises(ValueError):checked(e,raw(r),trusted_evidence_sha=PINS["47.2"])
        with self.assertRaises(ValueError):checked(e,project(e),trusted_evidence_sha=PINS["20"])
if __name__=="__main__":unittest.main(verbosity=2)
