"""User-controlled one-knob native replay + independent geometry check + neutral receipt + offline view.
Only trust the result captured directly from this local subprocess, never an incoming artifact's self-claimed hash.
"""
from pathlib import Path
import argparse,os,subprocess,sys,json,re
ROOT=Path(__file__).resolve().parent
from exchange import context,raw,read,digest,require,strict
from rerun_bridge import adapt_dynamic,verify_dynamic
from check_results import verify_receipt,summarize_receipt
from make_demo import build_data,write_view
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--south",required=True,help="decimal metres, no more than six fractional places")
    p.add_argument("--out",type=Path,required=True,help="new empty output directory")
    args=p.parse_args()
    root=os.environ.get("MUTINY_ROOT")
    require(bool(root),"set MUTINY_ROOT to a compatible pinned checkout with dependencies already installed")
    require(re.fullmatch(r"[+-]?(?:\d+(?:\.\d{1,6})?|\.\d{1,6})",args.south) is not None,"invalid decimal precision")
    out=args.out.resolve()
    require(not out.exists(),"output directory must not exist")
    root=Path(root).resolve()
    runner=ROOT/"rerun-one.cjs";loader=root/"node_modules/tsx/dist/loader.mjs"
    proc=subprocess.run(["node","--import",str(loader),str(runner),args.south],env=dict(os.environ,MUTINY_ROOT=str(root)),capture_output=True,timeout=120,check=True)
    eb=proc.stdout
    ib,tb=read(ROOT.parent/"berkshire/index.json"),read(ROOT.parent/"berkshire/7_3.json")
    receipt=verify_receipt(eb,ib,tb,args.south)
    # This pin is retained from our own source-checked local subprocess; a receipt cannot self-authorize.
    pin=digest(eb)
    q=raw(context(ib,tb)); rb=raw(adapt_dynamic(q,eb,ib,tb))
    summary=verify_dynamic(q,rb,eb,ib,tb,trusted_evidence_sha=pin,expected_result_sha=digest(rb))
    out.mkdir(parents=True)
    for name,b in (("request.json",q),("native-receipt.json",eb),("neutral-result.json",rb),("verification.json",raw(summary)),("captured-pin.json",raw({"evidence_sha256":pin,"result_sha256":digest(rb),"local_subprocess_completed":True,"requested_south":args.south,"native_solver_invoked":receipt["nativeInvoked"],"issuer_authentication":"not_established","model_authority":"ephemeral_fixture","note":"Locally retained from this subprocess, not a trusted third-party attestation."})),("independent-projection.json",raw(summarize_receipt(eb,ib,tb,args.south)))):
        (out/name).write_bytes(b)
    write_view(out/"Civic-Engineering-Desk.html",build_data([("run",eb,pin)]))
    print(json.dumps({"output":str(out),"reported_overall":receipt["overall"],"projection":summary,"physical_route_clearance_proven":False},indent=2))
if __name__=="__main__":
    try: main()
    except (ValueError,KeyError,TypeError,OSError,subprocess.SubprocessError) as e:
        print("REFUSED: "+str(e),file=sys.stderr);raise SystemExit(2)
