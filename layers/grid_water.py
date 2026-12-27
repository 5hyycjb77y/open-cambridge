"""Convert City GIS water and DPW Esri JSON snapshots to city grid features.

Each .json.gz holds only selected attributes and EPSG:2249 XY coordinates
rounded to 0.1 US survey foot. The companion .provenance.json supplies the
layer URL, access time, count, hash and the exact paged queries. No network
requests occur here. Elevations in the DPW tables are not burial depths.
"""
from collections import defaultdict
from datetime import datetime
import gzip
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
import re
from zoneinfo import ZoneInfo


# Water 28 contains several kinds of laterals. Only SUBTYPE 2 is a hydrant
# branch. Do not ingest service laterals, service connections or water meters.
LAYERS = {
    "water": ("water", "Water main"),
    "whydrants": ("water", "Hydrant branch"),
    "blowoff": ("water", "Water blowoff pipe"),
    "wabandon": ("retired", "Water main"),
    "wmh": ("manhole", "Water manhole"),
    "wvalve": ("valve", "Water valve"),
    "wcontrol": ("valve", "Water control valve"),
    "wfittings": ("fitting", "Water fitting"),
    "gravity": ("", "gravity main"),
    "mwra": ("", "gravity main"),
    "sections": ("", "gravity main section reference"),
    "force": ("", "force main"),
    "drains": ("trench", "trench drain"),
    "manholes": ("manhole", "manhole"),
    "lampholes": ("manhole", "lamphole"),
    "catch": ("inlet", "catch basin"),
    "outfalls": ("outfall", "outfall"),
    "pumps": ("pump", "pumping structure"),
    "structures": ("vault", "underground structure"),
    "bmp": ("green", "stormwater practice"),
}
SYSTEMS = {"SEW": ("sewer", "Sanitary sewer"), "STORM": ("storm", "Storm"),
           "COMB": ("combined", "Combined sewer")}
STATUS = {"ACT": "Active", "IS": "In service", "PROP": "Proposed", "UC": "Under construction",
          "MITFL": "MIT fire loop", "ABN": "Abandoned", "OS": "Out of service", "REM": "Removed"}
SUBTYPES = {
    "manholes": {2: "dead-end manhole", 3: "inside drop manhole", 4: "summit manhole",
                 5: "wet well", 6: "dry well", 7: "outside drop manhole",
                 8: "common manhole", 9: "vortex manhole", 10: "sump manhole"},
    "lampholes": {1: "cleanout", 2: "flushing structure"},
    "pumps": {1: "pump station", 2: "lift station", 3: "drain vault"},
    "catch": {2: "oil/water separator", 3: "drop inlet", 4: "area drain", 5: "drywell",
              6: "leaching catch basin"},
    "outfalls": {1: "end wall", 3: "overflow", 4: "MWRA/private connection", 5: "weir outfall"},
}


def _read(directory, key):
    meta = json.loads((directory / (key + ".provenance.json")).read_text())
    blob = (directory / (key + ".json.gz")).read_bytes()
    if sha256(blob).hexdigest() != meta["sha256"]:
        raise ValueError(f"Changed utility snapshot {key}")
    data = json.loads(gzip.decompress(blob))
    rows = data["features"]
    if (data["source"] != meta["source"] or data["spatialReference"]["wkid"] != 2249
            or len(rows) != meta["count"] or len({r["attributes"]["OBJECTID"] for r in rows}) != len(rows)):
        raise ValueError(f"Check source, projection, count and OBJECTIDs for {key}")
    date = datetime.fromisoformat(meta["accessed"]).astimezone(ZoneInfo("America/New_York")).date()
    department = "Water Department" if "/Water/" in meta["source"] else "DPW"
    note = ("City of Cambridge GIS · public ArcGIS REST query, date accessed. "
            "XY rounded to 0.1 US survey foot. The service lists no separate license.")
    source = dict(label=f"Cambridge {department} · {meta['name']}", url=meta["source"],
                  date=date.isoformat(), count=len(rows), sha256=meta["sha256"], note=note,
                  fields=meta["fields"])
    return source, rows


def _number(value):
    return isinstance(value, (int, float)) and isfinite(value) and value not in (-999, 999, -9999, 9999)


def _diameter(value):
    if isinstance(value, str):
        match = re.fullmatch(r'\s*(\d+(?:\.\d+)?)\s*(?:"|in)\s*', value, re.I)
        value = float(match[1]) if match else None
    return value if _number(value) and value > 0 else None


def _center(a, path, endpoint, holes, diameter):
    """Estimate a single endpoint, never an invert-only or nearest-neighbor join."""
    ids = (a.get("FACILITYID") or "").split("_")
    if len(ids) != 2 or not diameter or a.get("LIFECYCLESTATUS") != "IS":
        return None
    matches = holes.get(ids[endpoint], ())
    if len(matches) != 1:
        return None
    hole = matches[0]
    b, g = hole["attributes"], hole["geometry"]
    if b["WATERTYPE"] != a["WATERTYPE"] or [g["x"], g["y"]] != path[endpoint]:
        return None
    invert = a["UPSTREAMINVERT" if endpoint == 0 else "DOWNSTREAMINVERT"]
    surface, bottom = b["SURFACEELEVATION"], b["INVERTELEVATION"]
    if not all(_number(x) and x != 0 for x in (surface, bottom, invert)):
        return None
    # Municipal values include floating point roundoff and some gross outliers.
    # Reject inconsistent inverts, exposed crowns and implausibly deep samples.
    if abs(bottom - invert) > 0.050001:
        return None
    radius = diameter / 24
    depth = surface - invert - radius
    return round(depth, 2) if radius + 0.2 <= depth <= 50 else None


SHAPES = {"CIR": "circular", "ELIP": "elliptical", "Eliptical": "elliptical", "EGG": "egg-shaped",
          "ARCH": "arch", "REC": "rectangular", "HRSH": "horseshoe", "BOX": "box", "TD": "teardrop",
          "OTH": "other", "UNK": "unknown", None: "unknown"}


def _endpoint(name, path, i, holes, network):
    candidates = holes.get(name, [])
    if not candidates:
        return "no in-service manhole ID match"
    if len(candidates) != 1:
        return "repeated manhole ID"
    hole = candidates[0]
    xy = [hole["geometry"]["x"], hole["geometry"]["y"]]
    if xy != path[i]:
        return "ID at opposite end" if xy == path[-1-i] else "ID at another position"
    if hole["attributes"]["WATERTYPE"] != network:
        return "different network code"
    return "match"


def _feature(key, row, holes, regional, practices, section=None, screen=None):
    a, g = row["attributes"], row["geometry"]
    oid, status = a["OBJECTID"], a.get("LIFECYCLESTATUS")
    kind, title = LAYERS[key]
    code = a.get("WATERTYPE", a.get("WaterType"))
    subtype = a.get("SUBTYPEFIELD", a.get("SUBTYPE"))
    title = SUBTYPES.get(key, {}).get(subtype, title)
    if key == "wabandon" and subtype == 3:
        title = "Water blowoff pipe"
    if key == "pumps" and subtype == 3:
        kind = "vault"
    if key in ("structures", "bmp"):
        title = (a.get("Type") or title).replace("_", " ")
    if key == "bmp":
        title = "Stormwater · " + title
    elif code in SYSTEMS:
        system, prefix = SYSTEMS[code]
        kind = kind or system
        title = prefix + " " + title
    elif not kind:
        raise ValueError(f"Unknown main water type {key} {oid}")
    elif key == "catch":
        title = "Drainage " + title
    elif key == "structures" and not code:
        title = "Unclassified · " + title
    if key == "gravity" and oid in regional:
        title = "MWRA " + title
    life = STATUS.get(status, status or "Status unreported")
    if status in ("ABN", "REM", "OS"):
        kind = "retired"
        title = life + " · " + title
    elif status in ("PROP", "UC"):
        title = life + " · " + title

    paths = g.get("paths") or g.get("rings")
    if not paths:
        paths = [[[g["x"], g["y"]]]]
    diameter = _diameter(a.get("DIAMETER", a.get("Diameter")))
    # Retain dimensions from the drawing fields even when a circular cross
    # section is unsupported. Never derive a radius from height or width.
    height, width = (_diameter(a.get(k)) for k in ("HEIGHT", "WIDTH"))
    flags = []
    dimensions = []
    extra = {}
    if key == "gravity":
        for field, n in (("height", height), ("width", width)):
            if n:
                dimensions.append(f"{field} {n:g} in")
        shape = section.get("PIPESHAPE") if section else None
        if section:
            extra["section"] = SHAPES[shape]
        if (diameter and any(n and n != diameter for n in (height, width))
                or shape == "CIR" and height and width and height != width):
            flags.append("section")
        elif diameter and shape not in (None, "CIR", "UNK"):
            flags.append("shape")
        if flags or shape != "CIR":
            if diameter:
                dimensions.append(f"diameter field {diameter:g} in")
            diameter = None
    material = a.get("MATERIAL", a.get("Material"))
    size = f"{diameter:g} in" if diameter else ""
    if material and material != "UNK":
        size = (size + " " + material).strip()
    label = " · ".join(str(x) for x in (title, a.get("FACILITYID"), size) if x)
    info = [life + "."]
    depths = [None, None]
    if key == "gravity":
        for name, field in (("Upstream", "UPSTREAMINVERT"), ("Downstream", "DOWNSTREAMINVERT")):
            if _number(a.get(field)):
                info.append(f"{name} invert {a[field]:.2f} ft.")
        if dimensions:
            info.append("GIS " + ", ".join(dimensions) + ".")
        info.append("DPW section · " + SHAPES[shape] + ".")
        if "section" in flags:
            info.append("Dimensions disagree. Check the section.")
        elif "shape" in flags:
            info.append("A nominal diameter cannot establish the radius of this section.")
        ids = re.split(r"[_:]", a.get("FACILITYID") or "")
        if section and ids != [section["FROMSTRID"], section["TOSTRID"]]:
            flags.append("ends")
            info.append("Endpoint labels differ between City fields.")
        if status == "IS" and len(paths) == 1 and len(ids) == 2:
            matches = [_endpoint(ids[i], paths[0], i, holes, code) for i in (0, -1)]
            extra["ends"] = matches
            if "ID at opposite end" in matches:
                flags.append("order")
                info.append("Check line direction. A manhole ID matches the opposite end.")
        up, down = a["UPSTREAMINVERT"], a["DOWNSTREAMINVERT"]
        if all(_number(v) and v != 0 for v in (up, down)) and down - up > 0.050001:
            flags.append("rise")
            info.append("Downstream invert is higher. Check the profile and flow direction.")
        if len(paths) == 1 and not flags:
            depths = [_center(a, paths[0], i, holes, diameter) for i in (0, -1)]
            # Only the implicated end loses its estimate. The other end has its
            # own manhole, its own elevations and its own set of checks.
            for i, position in enumerate(("Start", "End")):
                if depths[i] is None or not screen:
                    continue
                point = holes[ids[i]][0]["attributes"]["OBJECTID"]
                warning = screen.get(("manholes", point))
                if not warning:
                    continue
                problem = warning["reason"] == "conflict"
                extra.setdefault("surfaceChecks", []).append([position, point, warning["reason"]])
                if problem:
                    depths[i] = None
                    info.append(f"{position} depth withheld. Check the surface at manhole #{point}.")
                else:
                    info.append(f"{position} estimate assumes a shared reference at manhole #{point}.")
    elif kind in ("vault", "green"):
        info.append("Mapped footprint. Vertical extent unknown.")
        if key == "structures" and _rings(g) in practices:
            from .grid_stormwater import describe
            note, extra["practice"] = describe(a, practices[_rings(g)])
            info.append(note)
    else:
        depth = a.get("DEPTH")
        if _number(depth) and depth > 0:
            info.append(f"City depth field {depth:g}. Units and reference point unconfirmed.")
        for name, field in (("Surface", "SURFACEELEVATION"), ("Surface", "SURFACE_ELEVATION"),
                            ("Invert", "INVERTELEVATION")):
            if _number(a.get(field)) and a[field] != 0:
                info.append(f"{name} elevation {a[field]:.2f} ft.")
        rim = a.get("SURFACEELEVATION", a.get("SURFACE_ELEVATION"))
        invert = a.get("INVERTELEVATION")
        if all(_number(v) and v != 0 for v in (rim, invert)) and invert >= rim:
            flags.append("rim")
            info.append("Check elevations. The invert is at or above the surface.")
        warning = (screen or {}).get((key, oid))
        if warning:
            if round(rim, 4) != warning["rim"]:
                raise ValueError(f"Changed DPW surface reading {key} {oid}")
            extra["ground"] = {k: warning[k] for k in ("source", "row", "vertex", "reason", "city", "usgs", "distance")}
            if warning["reason"] == "conflict":
                flags.append("ground")
                info.append("The surface disagrees with two ground models under both elevation conventions.")
            else:
                info.append("Check the vertical reference. The reading may use a different datum.")
        info.append("Display depth is schematic.")
    if "FACILITYID" in a and not str(a.get("FACILITYID") or "").strip():
        extra["noFacilityId"] = True
    if key == "outfalls":
        extra["network"] = SYSTEMS.get(code, ("access",))[0]
    if flags:
        extra["flags"] = flags
    return dict(source="wet_" + key, id=oid, kind=kind, paths=paths, label=label,
                info=" ".join(info), diameter=diameter, depth=depths, extra=extra or None)


def depth_note(depths):
    """Describe the final displayed ends only, after any boundary clipping."""
    estimates = [f"{name} ~{n:.1f} ft" for name, n in zip(("start", "end"), depths) if n is not None]
    if not estimates:
        return "Center depth unknown. Display is schematic."
    note = "Estimated center depth at " + ", ".join(estimates) + " from matching manhole, invert and radius."
    if len(estimates) == 1:
        note += " Walk draws the unknown end level."
    return note


def _rings(geometry):
    return tuple(tuple(map(tuple, ring)) for ring in geometry["rings"])


def build(directory: Path):
    """Return source metadata and wet utility records in absolute EPSG:2249 XY."""
    sources, data = {}, {}
    for key in LAYERS:
        sources["wet_" + key], data[key] = _read(directory, key)
    from .grid_surface_check import load_screen
    screen = load_screen(sources, wet_only=True)
    gravity = {r["attributes"]["OBJECTID"]: r["geometry"] for r in data["gravity"]}
    regional = {r["attributes"]["OBJECTID"] for r in data["mwra"]
                if gravity.get(r["attributes"]["OBJECTID"]) == r["geometry"]}
    if len(regional) != len(data["mwra"]):
        raise ValueError("MWRA overlay changed. Recheck its overlap with gravity mains.")
    # Layer 24 is another view of the same inventory. Require exact agreement
    # before using its additional fields. Never add the extra linework.
    mains = {r["attributes"]["OBJECTID"]: r for r in data["gravity"]}
    sections = {}
    for rec in data["sections"]:
        fields = rec["attributes"]
        oid = fields["OBJECTID"]
        base = mains.get(oid)
        if (not base or base["geometry"] != rec["geometry"] or
                any(fields[k] != v for k, v in base["attributes"].items())):
            raise ValueError(f"Check DPW overlay at gravity main {oid}")
        sections[oid] = fields
    sources["wet_sections"]["note"] += (
        " Section and endpoint fields only. All shared attributes and rounded paths match layer 22."
        " No duplicate lines are displayed.")
    holes = defaultdict(list)
    for row in data["manholes"]:
        a = row["attributes"]
        if a.get("FACILITYID") and a["LIFECYCLESTATUS"] == "IS":
            holes[a["FACILITYID"]].append(row)
    footprints = {_rings(r["geometry"]) for r in data["structures"]}
    from .grid_stormwater import read as stormwater_pairs
    pairs = stormwater_pairs()
    practices = {}
    for row in data["bmp"]:
        shape = _rings(row["geometry"])
        if shape not in footprints:
            continue
        attributes = row["attributes"]
        match = pairs.get(attributes["OBJECTID"])
        if not match or match["practice_type"] != attributes["Type"] or shape in practices:
            raise ValueError("Review changed stormwater practice overlay")
        practices[shape] = match
    if len(practices) != len(pairs):
        raise ValueError("Missing stormwater footprint pairs")
    features = []
    for key, rows in data.items():
        if key in ("mwra", "sections"):
            continue
        for row in rows:
            # Retain separate features when only their XY coordinates coincide.
            if key == "bmp" and _rings(row["geometry"]) in practices:
                continue
            if key == "whydrants" and row["attributes"]["SUBTYPE"] != 2:
                raise ValueError("Unexpected non-hydrant lateral")
            if key == "pumps" and row["attributes"]["SUBTYPEFIELD"] == 4:
                continue  # Standalone generators are not hydraulic structures.
            section = sections.get(row["attributes"]["OBJECTID"]) if key == "gravity" else None
            features.append(_feature(key, row, holes, regional, practices, section, screen))
    sources["wet_mwra"]["note"] += f" All {len(regional)} rows match gravity mains by OBJECTID and path. Counted once."
    sources["wet_bmp"]["note"] += f" {len(practices)} footprints match at 0.1 ft and are shown once with both labels. Installation years checked December 27, 2026."
    sources["wet_pumps"]["note"] += f" Excluded {sum(r['attributes']['SUBTYPEFIELD'] == 4 for r in data['pumps'])} generators."
    sources["wet_whydrants"]["note"] += " Hydrant branches only. No service laterals."
    sources["wet_gravity"]["note"] += (
        " Require a circular section and consistent endpoint labels in DPW layer 24."
        " Depth at a pipe end requires an in-service manhole with unique ID, same water type,"
        " matching rounded endpoint and invert difference at most 0.05 ft. Assumes common vertical datum."
        " Zero elevations, cover under 0.2 ft and center depths over 50 ft fail the check."
        " Withhold estimates at clipped boundaries, for conflicting dimensions or when the"
        " downstream invert exceeds the upstream invert by more than 0.05 ft."
        " Individual ends also require no major surface conflict with both 2018 and 2021 terrain.")
    for key in ("wet_manholes", "wet_catch"):
        sources[key]["note"] += (
            " DPW does not specify the vertical datum on these fields. Check the separate ground review."
            " Surface screens do not replace DPW values.")
    return sources, features
