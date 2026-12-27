"""Independent checks for the house specifications and the separate planned view."""
from collections import defaultdict
import csv
from datetime import date
import gzip
import io
import json
from pathlib import Path
import statistics
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import permits

# Files opened from CDD's Residential Neighbor Notification list. The first
# eight digits in the last field match the scheduled date on the list. The
# extra 1 in the Franklin filename is part of the City's link.
CDD = "https://www.cambridgema.gov/-/media/Files/CDD"
NOTICE_FILES = """
broadway309_1156443_20251110
kinnairdst66_1192624_20251222
thingvallaave33_1188795_20251231
jayst4749_1195006_20260114
allstonst214_1194918_20260118
montaguest23_1194920_20260118
putnamave158_1189243_20260118
jacksonst96_1189541_20260122
copleyst9_1199682_20260312
forestst15_1202417_20260409
plymouthst37_1202375_20260410
follenst29_1196045_20260415
kirklandst73_1203565_20260415
columbiast288_1200369_20260416
gardenst202_1203958_20260424
fairmontst15_1204814_20260501
hamiltonst174_1207343_20260504
hamiltonst210_1207339_20260504
dudleyst30_1205562_20260508
columbiast307_1202812_20260511
callenderst44_1208061_20260515
franklinst452_1224769_202609161
holworthyst66_1225032_20261008
boltonst78_1206292_20261117
"""

# CDD 2026 Q3 Development Log, PDF page per plan. One page for the three
# 35 Cherry permits. The rolling Open Data URL can change to a later quarter.
LOG_PAGES = {
    "1406551": 27, "1438023": 31, "1442131": 31, "1412115": 32, "1437899": 32,
    "1414031": 35, "1362396": 37, "1409168": 40, "1412829": 41, "1402990": 43,
    "1422531": 46, "1416292": 46, "1412594": 47, "1399810": 48,
}


def csv_text(records):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=list(records[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(records)
    return out.getvalue()


# The December 27 aerial review covered the pre-#170 sample. Later models
# need their own observations before they can enter the dated comparison.
REVIEWED_HOUSES = (
    3664, 5509, 6169, 6602, 8000, 8053, 8204, 8623,
    8761, 9544, 12736, 12903, 13643, 14580, 15074, 16812,
)


def reviewed_house_paths(root):
    for row in REVIEWED_HOUSES:
        yield root / "building-models/specs" / f"{row}.json"


def houses(snapshot, rows, parcels, addresses, add, aerial):
    result = []
    for path in reviewed_house_paths(ROOT):
        spec = json.loads(path.read_bytes())
        i = spec["row"]
        b = rows[i]
        add(i, spec["building_id"], "house")
        lot = parcels[b[5][0][0]]
        if (path.stem, b[2], spec["snapshot"], spec["address"], spec["lot"]) != (
                str(i), "BLDG", snapshot, lot[0], lot[1]):
            raise ValueError(f"Reconcile house and parcel labels for {i}")
        # A parcel address is not necessarily the number on the street.
        doors = [a for a in addresses if (a["building_id"], a["maplot"]) == (b[0], lot[1])]
        if not doors:
            raise ValueError(f"No address point for house {i}")
        frame = spec["frame"]
        ring = b[3][0][0]
        for j, base in enumerate((761000, 2963000)):
            low, high = min(ring[j::2]) / 10, max(ring[j::2]) / 10
            if frame["epsg"] != 2249 or not low <= frame["origin"][j] - base <= high:
                raise ValueError(f"House origin outside footprint bounds for {i}")
        check = spec["check"]
        model, walk, area = check["model"], check["walk_today"], check["first_floor"]
        source = spec["sources"]
        card, = source["assessor"]
        photo, = source["photos"]
        # Recheck the published scores, without downloading property pages or pictures.
        if not (spec["gate"]["pass"] and model["returns"] == walk["returns"] > 0
                and .9 <= model["covered"] <= 1 and 0 <= model["median_ft"] <= .5
                and model["median_ft"] < walk["median_ft"]):
            raise ValueError(f"Review roof comparison at {i}")
        if area["assessor_sqft"] != sum(a[2] for a in card["areas"] if a[0] == "BAS"):
            raise ValueError(f"Recheck assessor first-floor area for {i}")
        result.append(dict(
            snapshot=snapshot, row=i, building_id=b[0], primary_lot=lot[2], map_lot=lot[1],
            parcel_label=lot[0], address_points="|".join(a["full_addr"] for a in doors),
            address_ids="|".join(a["address_id"] for a in doors),
            assessor_pid=card["url"].rsplit("/", 1)[1], photo_taken=photo["taken"],
            model_checked=spec["checked"], laser_source=source["laser"], returns=model["returns"],
            roof_covered_fraction=model["covered"], median_error_ft=model["median_ft"],
            walk_median_error_ft=walk["median_ft"], walk_is_box=int(check["walk_is_box"]),
            slice_ft=area["slice_ft"], slice_sqft=area["model_sqft"],
            assessor_bas_sqft=area["assessor_sqft"], aerial=aerial(b[3])))
    print("House median of reported roof errors (ft)", {
        field: round(statistics.median(r[field] for r in result), 3)
        for field in ("median_error_ft", "walk_median_error_ft")})
    return csv_text(result)


def plans(snapshot, rows, parcels, addresses, selected):
    """Plan replacements refer to the baseline. Never treat a lot match as a replacement."""
    result = []
    source = permits.rows(permits.TABLE)
    by_id = {r["viewpoint_id"]: r for r in source}
    if len(by_id) != len(source):
        raise ValueError("Review repeated portal IDs")
    lots = {p[2]: p[1] for p in parcels}
    groups = json.loads(gzip.decompress(permits.OUTPUT.read_bytes()))
    studied = defaultdict(list)
    for i in sorted(selected):
        for j, _ in rows[i][5]:
            studied[parcels[j][2]].append(str(i))
    used = set()
    notices = {name.split("_")[1]: name for name in NOTICE_FILES.split()}
    for path in sorted(permits.MODELS.glob("*.json")):
        model = json.loads(path.read_bytes())
        lot, src = model["parcel"], model["source"]
        ids = [model["id"], *model.get("records", [])]
        status = src["status"]
        revision = status.get("revision", {})
        portal = revision.get("record", path.stem)
        if (path.stem != model["id"] or model.get("maplot", lots[lot]) != lots[lot]
                or set(ids) != set(status["uploaded"]) or len(set(ids)) != len(ids) or used.intersection(ids)
                or src["url"] != f"https://cambridgema.portal.opengov.com/records/{portal}"):
            raise ValueError(f"Review plan citations for {path.name}")
        if model["units"] != "feet" or model["roof"] <= model["grade"]:
            raise ValueError(f"Review roof datum for {path.name}")
        roof = round(model["roof"] - model["grade"], 3)
        page = LOG_PAGES.get(path.stem)
        used.update(ids)
        for i in model["replaces"]:
            if parcels[rows[i][5][0][0]][2] != lot:
                raise ValueError(f"Plan {path.stem} replaces {i} across lots")
        for record in ids:
            permit = by_id[record]
            issued, uploaded = permit["issue_date"], status["uploaded"][record]
            if not (uploaded <= issued and src["drawn"] <= revision.get("uploaded", uploaded)
                    and (not revision or issued <= revision["uploaded"] <= revision["approved"])):
                raise ValueError(f"Review plan dates for {record}")
            card, = (c for c in groups[lot] if c["record"] == record)
            if card["model"] != path.stem or card["issued"] != issued or card["plans"] != status["stage"]:
                raise ValueError(f"Review planned view for {record}")
            method = "map-lot"
            if permits.maplot(permit["mbl"]) != permits.maplot(lots[lot]):
                # 66 Kinnaird's permit uses a map-lot absent from FY2027.
                doors = {a["maplot"] for a in addresses if a["full_addr"] == card["address"]}
                if permit["mbl"] in lots.values() or doors != {lots[lot]}:
                    raise ValueError(f"Recheck address fallback for {record}")
                method = "address"
            notice = notices.pop(permit["id"], None)
            meeting = date.fromisoformat(notice.split("_")[2][:8]) if notice else None
            height = permit["building_height"]
            gap = round(float(height) - roof, 3) if height and len(ids) == 1 else None
            result.append(dict(
                snapshot=snapshot, model=path.stem, title=model["title"], loc_id=lot, map_lot=lots[lot],
                permit_mbl=permit["mbl"], join=method, permit=permit["id"], portal=record,
                status=permit["status"], issued=issued, permit_units=permit["proposed_count_of_dwelling"],
                permit_stories=permit["stories_above_grade"], permit_height_ft=height,
                model_roof_minus_grade_ft=roof, single_permit_minus_roof_ft=gap,
                stage=status["stage"], plan_drawn=src["drawn"],
                original_upload=uploaded, revision=revision.get("number"), revised_upload=revision.get("uploaded"),
                revision_issued=revision.get("approved"), disclaimer=status.get("disclaimer"),
                replaces_rows="|".join(map(str, model["replaces"])),
                replaces_ids="|".join(rows[i][0] for i in model["replaces"]),
                study_rows_on_lot="|".join(studied.get(lot, ())), source=src["url"],
                scheduled_meeting=meeting,
                meeting_notice=f"{CDD}/ZoningDevel/resc1notices/{meeting.year}/{notice}.pdf" if notice else "",
                log_2026_q3=f"{CDD}/FactsandMaps/DevelopmentLogs/developmentlog2026q3.pdf#page={page}" if page else ""))
    if notices or LOG_PAGES.keys() - {p["model"] for p in result}:
        raise ValueError("Unmatched public notice or development log page")
    if used != {c["record"] for cards in groups.values() for c in cards if c["model"]}:
        raise ValueError("Plan coverage differs from Walk")
    related = {lot: [c["record"] for c in groups[lot]] for lot in studied.keys() & groups.keys()}
    print(len(result), "permits with drawings.", sum(map(len, related.values())),
          "permits on", len(related), "lots intersecting studied features")
    return csv_text(result), related
