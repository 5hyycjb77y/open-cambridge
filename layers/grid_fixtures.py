"""Describe street fixtures without loading the optional geometry libraries."""
import re


def clean(s):
    return str(s or "").strip()


def fixture_info(src,r):
    """Record limits only. Never copy maintenance text or infer a present condition."""
    if src=="INFRA_Hydrants":
        status=clean(r["LIFECYCLES"]) or "unreported"
        # Match whole tokens so words like "loose" cannot trigger a warning.
        flag=any(re.search(r"\b(?:OOS|REMOVED)\b",clean(r[k]),re.I)
                 for k in ("Notes","COMMENTS","HYDRANT_DR"))
        warning=" Secondary fields need review." if flag or r["ENABLED"]==0 else ""
        return "Hydrant status · "+status+"."+warning+" Current service unverified."
    if src=="TRANS_BusShelters":
        ref=" No stop ID in this record." if not r["STOP_ID"] else ""
        return ("Shelter inventory based on April 12 and 22, 2018 flights."+ref+
                " Confirm present shelter and stop location separately.")
    if src=="INFRA_StreetLightsNotCityOwned":
        return ("April 14, 2010 aerial survey. City reports no field verification."
                " Ownership and possible duplicates need review.")
    if src in ("INFRA_StreetLights","INFRA_ParkLights"):
        lamps=r["NumLamps"]
        count=f"Recorded lamps · {lamps}." if lamps else "No positive lamp count recorded."
        return count+" Current fixture and operation unverified."
    return ""
