"""Neutral projection of checked, scoped rerun receipts. A local receipt pin is not issuer authentication."""
import sys
from pathlib import Path
from exchange import *
from check_results import verify_receipt

def adapt_dynamic(request_bytes,evidence_bytes,index_bytes,tile_bytes):
    require(request_bytes==raw(context(index_bytes,tile_bytes)),"request changed or not current source")
    e=verify_receipt(evidence_bytes,index_bytes,tile_bytes)
    require(e["schema"]=="cambridge-mutiny-rerun/2","dynamic rerun/2 required")
    req=strict(request_bytes); a=e["assumption"]
    inputs(a["vehicle"],a["planOptions"],a["terrainOptions"])
    line=[[p["x"],p["y"]] for p in e["line"]];rect=[e["rect"][k] for k in ("xmin","ymin","xmax","ymax")]
    withheld=e["nativeInvoked"] is not True or e["overall"] in ("NOT_PROVEN","PLAN_ORACLE_DISAGREEMENT")
    plan_geometry(line,rect,withheld)
    rows=[];areas=[];stations=None;outcome="not_evaluated"
    if not withheld:
        p=e["plan"]
        rows=sorted(footprint_id(c["obstacleId"],req["scope"]["footprint_rows"]) for c in p["conflicts"])
        areas=sorted([footprint_id(c["id"],req["scope"]["footprint_rows"]),c["intersectionMm2"]/1e6] for c in e["independent"])
        require(rows==sorted(set(rows)) and [c[0] for c in areas]==rows and type(p["nativePass"]) is bool and p["nativePass"]==(not rows),"native plan contradiction")
        stations=p["stationCount"];outcome="conflict" if rows else "no_mapped_conflict"
    return {"schema":"civic-engineering-result/1","request_sha256":digest(request_bytes),
            "producer":{"name":"MutinyBIM","software_revision":MUTINY,"model_kind":"ephemeral_fixture","model_id":None,"saved_revision":None,"model_sha256":None},
            "artifact":{"sha256":digest(evidence_bytes),"media_type":"application/json"},
            "scope":{"frame":"tile-local-east-north-mm","footprint_rows":req["scope"]["footprint_rows"],
                     "scenario_id":"interactive-south-"+digest(raw(a["southM"]))[:16],"analysis_proxy_sha256":e["proxySha256"],
                     "vehicle":a["vehicle"],"plan_options":a["planOptions"],"terrain_options":a["terrainOptions"]},
            "checks":{"plan":{"outcome":outcome,"line_mm":line,"swept_rectangle_mm":rect,"obstacle_rows":rows,"station_count":stations,"intersection_m2":areas},
                      "terrain":{"outcome":"not_evaluated","reason":"no_registered_ground_surface"}},
            "overall":"blocked_in_mapped_plan" if rows else "not_proven",
            "limitations":["synthetic vehicle and route","mapped footprints only","no surveyed terrain or legal access","not engineering approval"]}

def verify_dynamic(request_bytes,result_bytes,evidence_bytes,index_bytes,tile_bytes,*,trusted_evidence_sha=None,expected_result_sha=None):
    projected=adapt_dynamic(request_bytes,evidence_bytes,index_bytes,tile_bytes)
    require(raw(projected)==raw(strict(result_bytes)),"report contradicts independently checked receipt")
    if trusted_evidence_sha is not None:
        keysha(trusted_evidence_sha)
        require(trusted_evidence_sha==digest(evidence_bytes),"receipt differs from independently retained evidence pin")
    def project(q,e,scenario,t):
        require(q==request_bytes and e==evidence_bytes and t==tile_bytes and scenario==projected["scope"]["scenario_id"],"projection binding changed")
        return projected
    result=verify(request_bytes,result_bytes,evidence_bytes,index_bytes,tile_bytes,expected_result_sha,projector=project if trusted_evidence_sha is not None else None)
    result["evidence_pin_matched"]=trusted_evidence_sha is not None
    result["native_execution_verified"]=False
    return result

if __name__=="__main__":
    import argparse
    a=argparse.ArgumentParser()
    a.add_argument("evidence",type=Path)
    a.add_argument("--result",type=Path)
    a.add_argument("--trusted-evidence-sha")
    a.add_argument("--expected-result-sha")
    args=a.parse_args()
    try:
        ib,tb=read(P.parent/"berkshire/index.json"),read(P.parent/"berkshire/7_3.json")
        q=raw(context(ib,tb));eb=read(args.evidence)
        if args.result:
            out=verify_dynamic(q,read(args.result),eb,ib,tb,trusted_evidence_sha=args.trusted_evidence_sha,expected_result_sha=args.expected_result_sha)
        else:
            out=adapt_dynamic(q,eb,ib,tb)
        sys.stdout.buffer.write(raw(out))
    except (ValueError,KeyError,TypeError) as e:
        print("REFUSED: "+str(e),file=sys.stderr);raise SystemExit(2)
