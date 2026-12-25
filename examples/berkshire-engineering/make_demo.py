"""Build offline view from independently retained local native receipt pins.
Never promote a submitted receipt by calculating its own pin at read time.
"""
from pathlib import Path
from exchange import *
from rerun_bridge import adapt_dynamic, verify_dynamic
ROOT=P
def build_data(scenarios):
    ib,tb=read(P.parent/"berkshire/index.json"),read(P.parent/"berkshire/7_3.json")
    q=raw(context(ib,tb))
    data={"tile":strict(tb),"tile_text":tb.decode(),"index_text":ib.decode(),"request":strict(q),"request_text":q.decode(),"results":{},"checks":{},"result_texts":{},"evidence_texts":{},"receipt_hashes":{},"scenario_labels":{},"withheld_reasons":{}}
    for label,eb,pin in scenarios:
        projected=adapt_dynamic(q,eb,ib,tb); rb=raw(projected); result_sha=digest(rb)
        checked=verify_dynamic(q,rb,eb,ib,tb,trusted_evidence_sha=pin,expected_result_sha=result_sha)
        data["results"][label]=projected;data["checks"][label]=checked;data["result_texts"][label]=rb.decode();data["evidence_texts"][label]=eb.decode();data["receipt_hashes"][label]=result_sha
        case=strict(eb);data["scenario_labels"][label]=f"South {case['assumption']['southM']:g} m"
        if not checked["display_results"]:
            reason="Result withheld; independent evidence pin missing or diagnostic not evaluated."
            if checked["projection_verified"] and checked["evidence_pin_matched"]:
                reason="Native plan and exact overlap disagree; no plan conclusion." if case["overall"]=="PLAN_ORACLE_DISAGREEMENT" else "Nominal cell edge touched or crossed; neighboring context required."
            data["withheld_reasons"][label]=reason
    return data
def write_view(output,data):
    encoded=json.dumps(data,ensure_ascii=False,separators=(",",":"),allow_nan=False).replace("</","<\\/")
    template=(P/"demo-template.html").read_text()
    require(template.count("__DATA__")==1,"viewer template data slot")
    Path(output).write_text(template.replace("__DATA__",encoded))
def frozen_data():
    pins=strict(read(ROOT/"frozen-evidence-pins.json"))
    return build_data([(s,read(ROOT/"fixtures"/f"result-{s}.json"),pins[s]) for s in ("47.2","20","45.4705","57","127.4","127.5","128")])
if __name__=="__main__":
    import argparse
    a=argparse.ArgumentParser()
    a.add_argument("--payload-out",type=Path)
    args=a.parse_args()
    data=frozen_data()
    if args.payload_out:args.payload_out.write_text(json.dumps(data))
    write_view(P/"index.html",data)
