"""Local civic-context/engineering-result exchange pilot. Stdlib, no network or writes
to source. The Cambridge reader verifies bindings and presentation restrictions;
it does NOT calculate engineering outcomes or authenticate an external issuer."""
from __future__ import annotations
import argparse, hashlib, json, math, re, sys
from pathlib import Path

P=Path(__file__).resolve().parent
CAMBRIDGE="7ff3d5c29a4c5c631052b34a9d89adfedd5b3f28"
MUTINY="702b1396f7872d344e6f062bf861fd12c7ef4f55"
INDEX="3a2d7903c3d1d3d9c0a55bb41f0553544f93eaf5ccdf1b9bd65cd9e2cce0fd1b"
TILE="630d77842d9e75dca25c65fe2d1e9f880e762d90eff224508e8d2fdb6f8b7540"
MAX_BYTES=2_000_000
SAFE=2**53-1
HEX=re.compile(r"[0-9a-f]{64}\Z")
def require(c,msg):
    if not c: raise ValueError(msg)
def digest(b): return hashlib.sha256(b).hexdigest()
def read(path):
    with Path(path).open("rb") as f: b=f.read(MAX_BYTES+1)
    require(len(b)<=MAX_BYTES,"input exceeds pilot cap"); return b
def strict(b):
    require(len(b)<=MAX_BYTES,"input exceeds pilot cap")
    def pairs(items):
        d={}
        for k,v in items:
            require(k not in d,"duplicate JSON key")
            require(k not in ("__proto__","constructor","prototype"),"reserved key")
            d[k]=v
        return d
    def constant(s): raise ValueError("nonfinite number")
    x=json.loads(b,object_pairs_hook=pairs,parse_constant=constant)
    def validate(a,depth=0):
        require(depth<=32,"too deep")
        if type(a) in (int,float): require(abs(a)<=SAFE and math.isfinite(a),"unsafe numeric value")
        elif isinstance(a,list):
            for e in a: validate(e,depth+1)
        elif isinstance(a,dict):
            for e in a.values(): validate(e,depth+1)
    validate(x)
    return x
def raw(x): return (json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(",",":"),allow_nan=False)+"\n").encode()
def exact_keys(o,keys): require(type(o) is dict and set(o)==set(keys),"unknown or missing field")
def keysha(x): require(type(x) is str and HEX.fullmatch(x),"invalid sha256")
def point(p):
    require(type(p) is list and len(p)==2 and all(type(n) in (int,float) and math.isfinite(n) and abs(n)<=500_000 for n in p),"invalid local-mm point")
VEHICLE={"id":"synthetic-cart","name":"Synthetic inspection cart","widthFt":1000/304.8,"wheelbaseFt":2000/304.8,"frontOverhangFt":500/304.8,"rearOverhangFt":500/304.8,"maxSteerAngleDeg":30}
PLAN_OPTIONS={"clearanceBufferFt":0,"stepMm":300}
TERRAIN_OPTIONS={"surfaceId":"explicit-control","maxGradePct":10,"maxCrossSlopePct":3,"groundClearanceMm":200}
HALF=128000
def inputs(vehicle,plan_options,terrain_options):
    require(raw(vehicle)==raw(VEHICLE) and raw(plan_options)==raw(PLAN_OPTIONS) and raw(terrain_options)==raw(TERRAIN_OPTIONS),"unsupported or missing engineering inputs")
def plan_geometry(line,rect,withheld=False):
    require(type(line) is list and len(line)==2,"route shape")
    for pt in line:
        require(type(pt) is list and len(pt)==2 and all(type(n) in (int,float) and math.isfinite(n) and abs(n)<=10_000_000 for n in pt),"invalid local-mm point")
    require(type(rect) is list and len(rect)==4 and all(type(n) in (int,float) and math.isfinite(n) and abs(n)<=10_002_500 for n in rect),"invalid rectangle")
    a,b=line
    require(a[0]<b[0] and a[1]==b[1],"only straight eastward route supported")
    require(rect==[a[0]-2500,a[1]-500,b[0]+500,b[1]+500],"swept rectangle does not match vehicle/route")
    inside=-HALF<rect[0]<rect[2]<HALF and -HALF<rect[1]<rect[3]<HALF
    require(inside or withheld,"evaluated plan outside or touching nominal cell")
    return inside
def footprint_id(value,rows):
    require(type(value) is str and re.fullmatch(r"cambridge-footprint-[1-9][0-9]*",value),"invalid footprint ID prefix")
    row=int(value[len("cambridge-footprint-"):])
    require(row in rows,"unknown footprint row")
    return row
def footprint_rows(buildings,expected_count):
    require(type(buildings) is list and all(type(b) is dict and type(b.get("source_row")) is int and b["source_row"]>0 for b in buildings),"invalid physical row")
    rows=sorted(x["source_row"] for x in buildings)
    require(len(rows)==len(set(rows))==expected_count,"duplicate or missing footprint row")
    return rows
def context(index_bytes,tile_bytes):
    require(digest(index_bytes)==INDEX,"untrusted index bytes")
    require(digest(tile_bytes)==TILE,"changed tile bytes")
    i,t=strict(index_bytes),strict(tile_bytes)
    require(i["schema_version"]==1 and i["crs"]==t["crs"]=="EPSG:2249","unknown frame")
    require(i["axes"]==t["axes"]==["east","up","south"],"unknown axes")
    item=[x for x in i["tiles"] if x["tile"]==t["tile"]]
    require(len(item)==1 and item[0]["json"]["sha256"]==TILE and item[0]["offset_m"]==t["offset_m"],"inconsistent tile")
    src=[x for x in i["sources"] if x["layer"]=="BASEMAP_Buildings"]
    require(len(src)==1,"missing source")
    rows=footprint_rows(t["buildings"],item[0]["footprints"])
    return {"schema":"civic-context-request/1","purpose":"mapped-plan-route-screen",
            "source":{"repository":"https://github.com/burhanazeem/open-cambridge","revision":CAMBRIDGE,
                      "index_sha256":INDEX,"tile_sha256":TILE,"tile":t["tile"],"source_layer":src[0]["layer"],
                      "source_members_sha256":src[0]["selected_members_sha256"],"layer_revision":src[0]["date"],
                      "source_url":src[0]["source"],"checked":src[0]["checked"]},
            "frame":{"crs":t["crs"],"source_unit":"US survey foot","metres_per_foot":"1200/3937",
                     "tile_origin_ft":t["origin_ft"],"atlas_origin_ft":i["origin_ft"],"tile_offset_m":t["offset_m"],
                     "route_axes":["east","north"],"route_unit":"mm","route_origin":"tile-local",
                     "display_ground_only":True,"vertical_datum":None},
            "scope":{"footprint_rows":rows,"completeness":"selected tile only; neighboring cells not included",
                     "unknown_height_rows":sorted(x["source_row"] for x in t["buildings"] if x["height_m"] is None)}}
def verify(request_bytes,result_bytes,evidence_bytes,index_bytes,tile_bytes,expected_result_sha=None,projector=None):
    expected=context(index_bytes,tile_bytes)
    require(request_bytes==raw(expected),"request changed or not current source")
    req=strict(request_bytes); result=strict(result_bytes)
    exact_keys(result,["schema","request_sha256","producer","artifact","scope","checks","overall","limitations"])
    require(result["schema"]=="civic-engineering-result/1","unknown result version")
    require(result["request_sha256"]==digest(request_bytes),"result stale for this request")
    p=result["producer"];exact_keys(p,["name","software_revision","model_kind","model_id","saved_revision","model_sha256"])
    require(type(p["name"]) is str and 0<len(p["name"])<=80 and type(p["software_revision"]) is str and re.fullmatch(r"[0-9a-f]{40}",p["software_revision"]),"issuer declaration malformed")
    # V1 only portable synthetic fixture receipt; future saved-model mode needs separate gates.
    require(p["model_kind"]=="ephemeral_fixture" and p["model_id"] is None and p["saved_revision"] is None and p["model_sha256"] is None,"unsupported model authority")
    a=result["artifact"];exact_keys(a,["sha256","media_type"])
    keysha(a["sha256"]);require(a["sha256"]==digest(evidence_bytes) and a["media_type"]=="application/json","evidence absent or changed")
    require(type(strict(evidence_bytes)) is dict,"evidence must be a JSON object")
    s=result["scope"];exact_keys(s,["frame","footprint_rows","scenario_id","analysis_proxy_sha256","vehicle","plan_options","terrain_options"])
    keysha(s["analysis_proxy_sha256"]); inputs(s["vehicle"],s["plan_options"],s["terrain_options"])
    require(s["frame"]=="tile-local-east-north-mm" and s["footprint_rows"]==req["scope"]["footprint_rows"],"scope mismatch")
    require(type(s["scenario_id"]) is str and re.fullmatch(r"[a-z0-9-]{1,80}",s["scenario_id"]),"scenario ID")
    checks=result["checks"];exact_keys(checks,["plan","terrain"])
    plan,terrain=checks["plan"],checks["terrain"]
    exact_keys(plan,["outcome","line_mm","swept_rectangle_mm","obstacle_rows","station_count","intersection_m2"])
    require(plan["outcome"] in ("conflict","no_mapped_conflict","not_evaluated"),"unsupported plan outcome")
    withheld=plan["outcome"]=="not_evaluated"
    plan_geometry(plan["line_mm"],plan["swept_rectangle_mm"],withheld)
    rr=plan["obstacle_rows"];require(type(rr) is list and all(type(r) is int and r in req["scope"]["footprint_rows"] for r in rr) and rr==sorted(set(rr)),"unknown/duplicate obstacle")
    require(plan["station_count"] is None if withheld else type(plan["station_count"]) is int and 1<=plan["station_count"]<=10000,"invalid stations")
    require(not withheld or not rr,"withheld plan contains conclusions")
    areas=plan["intersection_m2"];require(type(areas) is list and all(type(x) is list and len(x)==2 and type(x[0]) is int and type(x[1]) in (int,float) and 0<x[1]<=1e6 for x in areas),"intersection quantities invalid")
    require([x[0] for x in areas]==rr,"area/obstacle scope mismatch")
    require(bool(rr)==(plan["outcome"]=="conflict"),"contradictory plan status")
    exact_keys(terrain,["outcome","reason"]);require(terrain=={"outcome":"not_evaluated","reason":"no_registered_ground_surface"},"terrain must stay unassessed")
    require(result["overall"]==("blocked_in_mapped_plan" if rr else "not_proven"),"result overstates coverage")
    require(result["limitations"]==["synthetic vehicle and route","mapped footprints only","no surveyed terrain or legal access","not engineering approval"],"missing limitations")
    if expected_result_sha is not None:
        keysha(expected_result_sha);require(digest(result_bytes)==expected_result_sha,"result differs from supplied trust pin")
    # A hash binding alone does not establish the claims correspond to the artifact.
    # Unknown producer: retain only the unverified attachment; do not return a displayable verdict.
    checked=False
    if projector is not None:
        projected=projector(request_bytes,evidence_bytes,s["scenario_id"],tile_bytes)
        require(raw(projected)==raw(result),"report contradicts the selected evidence projection")
        checked=True
    return {"binding":"current_source_and_projected_evidence_bytes" if checked else "transport_bytes_only",
            "projection_verified":checked,"display_results":checked and not withheld,"receipt_pin_matched":expected_result_sha is not None,
            "issuer_authentication":"not_established","engineering_authority":"external_report_only",
            "overall":result["overall"] if checked else None,"source_write":False}

def main():
    a=argparse.ArgumentParser(); subs=a.add_subparsers(dest="command",required=True)
    for c in ("request","verify"):
        g=subs.add_parser(c);g.add_argument("--index",type=Path,default=P.parent/"berkshire/index.json");g.add_argument("--tile",type=Path,default=P.parent/"berkshire/7_3.json")
        if c=="verify":
            g.add_argument("request",type=Path);g.add_argument("result",type=Path);g.add_argument("evidence",type=Path);g.add_argument("--expected-result-sha")
    args=a.parse_args()
    ib,tb=read(args.index),read(args.tile)
    try:
        if args.command=="request": sys.stdout.buffer.write(raw(context(ib,tb)))
        else: sys.stdout.buffer.write(raw(verify(read(args.request),read(args.result),read(args.evidence),ib,tb,args.expected_result_sha)))
    except (ValueError,KeyError,TypeError,RecursionError) as e:
        print("REFUSED: "+str(e),file=sys.stderr);raise SystemExit(2)
if __name__=="__main__":main()
