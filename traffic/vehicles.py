"""Totals behind the details shown for each simulated car.

Vehicles: make, model, model year and occupants, totaled from City crash records.
Commutes: how many people live in one town and work in another, from the Census.
Only totals leave this file. No plate, person, date or place is read or kept.
"""
import collections, csv, gzip, io, json, math, pathlib, re, subprocess

HERE = pathlib.Path(__file__).resolve().parent
SINCE = "2023-01-01"
# Police type makes and models by hand, so spellings vary. Each make lists its spellings.
MAKES = {
    "Toyota": "TOY|TOTY|SCION", "Honda": "HOND|HNDA|HODA|HONA", "Ford": "FORD", "Nissan": "NIS", "Subaru": "SUB", "Jeep": "JEE", "Chevrolet": "CHEV|CEVY|CEHV",
    "BMW": "BMW|BMX|BMV", "Kia": "KIA|KA$", "Mazda": "MAZ", "Hyundai": "HY|HUY|KYUN", "Lexus": "LEX", "Audi": "AUDI", "Volvo": "VOLV", "Acura": "ACU",
    "Tesla": "TES", "GMC": "GMC", "Mercedes-Benz": "MERZ|MERCE|MERCD|MERCB|BENZ", "Volkswagen": "VW|VOLK|VOLS", "Dodge": "DODG", "Ram": "RAM", "Mini": "MIN",
    "Buick": "BUIC", "Infiniti": "INFI", "Cadillac": "CADI", "Mitsubishi": "MIT", "Chrysler": "CHRY|CHYS", "Lincoln": "LINC", "Porsche": "PORS|PROS",
    "Land Rover": "LAND|LND|RANGEROVER", "Genesis": "GENS|GENESIS", "Fiat": "FIAT", "Freightliner": "FR(HT|EIG|IEG|HL|GH|TL)", "International": "INT|IHC|IINL", "Mack": "MACK",
    "Hino": "HIN", "Isuzu": "ISU"}
# model: how its spellings start once spaces and dashes are gone, then the first and last model year sold here
MODELS = {
    "Toyota": "Camry:CAM|CORMAT:1983 RAV4:RAV|EAV4:1996 Corolla_Cross:COROLLACR:2022 Corolla:COR|CARO:1968 Prius:PRI|PRU:2001 Grand_Highlander:GRANDH:2024 Highlander:HIGH|HYLA|HIGL|HL$:2001 Sienna:SIEN:1998 Tacoma:TACO:1995 Tundra:TUND:2000 Venza:VENZ:2009 Avalon:AVAL:1995 4Runner:4RUN|RUNN|FORERUN:1984 Yaris:YARI:2007 Matrix:MATR:2003:2013",
    "Honda": "CR-V:CRV|DRV:1997 Accord:ACC|ACORD:1976 Civic:CIV|CVIC:1973 Pilot:PILO:2003 Fit:FIT:2007:2020 HR-V:HRV:2016 Odyssey:ODY:1995 Element:ELEM:2003:2011 Passport:PASSP:1994 Ridgeline:RIDG:2006 Insight:INSI:2000",
    "Ford": "Explorer:EXPLO:1991 Transit_Connect:TRANSITCONN|TRACON:2010:2023 Transit:TRANSI|TRANS$|TRN|T250:2015 Escape:ESCA:2001 F-150:F150:1975 F-250:F250|SRW:1953 F-350:F35|DRW:1959 F-450:F450:1987 F-550:F550:1999 Focus:FOCU:2000:2018 Fusion:FUSI:2006:2020 E-Series:ECO(N|L|V)|E(150|250|350|450):1961 Edge:EDG|EDDG:2007:2024 Bronco_Sport:BRONCOSP:2021 Bronco:BRONCO:2021 Ranger:RANG:1983 Mustang:MUST:1965 Taurus:TAUR:1986:2019 Expedition:EXPED:1997",
    "Nissan": "Rogue:ROG|ROUG:2008 Altima:ALT:1993 Sentra:SENT:1982 Pathfinder:PATHF:1987 Murano:MURA:2003 Versa:VERS:2007 Maxima:MAXI:1982:2023 Leaf:LEAF:2011 Juke:JUKE:2011:2017 Frontier:FRON:1998 NV:NV:2012:2021 Kicks:KICK:2018 Xterra:XTER|EXTER:2000:2015",
    "Subaru": "Outback:OUTB:1995 Forester:FOR:1998 Impreza:IMPR|INPR:1993 Crosstrek:CROSS|XV|CTK:2013 Legacy:LEGA:1990:2025 Ascent:ASCE:2019",
    "Jeep": "Wrangler:WRAN:1987 Grand_Cherokee:GRA|GCH:1993 Cherokee:CHER:1974 Compass:COMP:2007 Renegade:RENE:2015:2023 Gladiator:GLA:2020 Patriot:PATR:2007:2017 Liberty:LIBE:2002:2012",
    "Chevrolet": "Silverado:SILV:1999 Malibu:MAL:1997:2025 Colorado:COLO:2004 Equinox:EQUI|EEQ:2005 Express:EXP:1996 Tahoe:TAH:1995 Volt:VOLT:2011:2019 Impala:IMPA:2000:2020 Cruze:CRUZ:2011:2019 Bolt:BOLT:2017 Suburban:SUBU:1935 Traverse:TRAV:2009 Trailblazer:TRA(I|L)|TRAILB:2002 Trax:TRAX:2015",
    "BMW": "X3:X3:2004 X5:X5:2000 X1:X1:2013 X7:X7:2019 X6:X6:2008 X2:X2:2018 3_Series:3(1|2|3|4|SER):1977 4_Series:M?4(2|3|4):2014 5_Series:5(2|3|4|5|SER):1975 2_Series:M?2(2|3|4):2014 i4:I4:2022 i3:I3:2014:2021",
    "Kia": "Forte:FOR|FRT:2010:2024 Soul:SOUL:2010 Niro:NIRO:2017 Sportage:SPO:1995 Sorento:SOR:2003 K5:K5:2021 Optima:OPT:2001:2020 Telluride:TELL:2020 EV6:EV6:2022 Rio:RIO:2001:2023 Sedona:SEDO:2002:2021 K4:K4:2025",
    "Mazda": "CX-5:CX5$:2013 Mazda3:3|MAZDA3|A3:2004 CX-30:CX30:2020 CX-9:CX9$:2007:2023 Mazda6:6|MAZDA6:2003:2021 CX-3:CX3$:2016:2021 CX-50:CX50:2023",
    "Hyundai": "Elantra:EL:1992 Sonata:SONA:1989 Tucson:TUC|TUS:2005 Accent:ACCE:1995:2022 Santa_Fe:SANT|SFE|SANF:2001 Ioniq_5:IONIQ5:2022 Kona:KON:2018",
    "Lexus": "RX:RX:1999 ES:ES:1990 GX:GX:2003 GS:GS:1993:2020 NX:NX:2015 IS:IS:2001 UX:UX:2019",
    "Volvo": "XC60:XC60:2010 XC90:XC9:2003 S60:S60:2001 XC70:XC70:2003:2016 XC40:XC40:2019 S80:S80:1999:2016",
    "Acura": "MDX:MDX:2001 RDX:RDX:2007 TLX:TLX:2015 TL:TL|32TL:1996:2014 TSX:TSX:2004:2014 ILX:ILX:2013:2022",
    "Tesla": "Model_3:(MODEL)?3:2017 Model_Y:(MODEL)?Y:2020 Model_S:(MODEL)?S$:2012 Model_X:(MODEL|T)?X:2016",
    "GMC": "Sierra:SIER:1999 Savana:SAV:1996 Terrain:TERR:2010 Yukon:YUK:1992 Acadia:ACAD:2007",
    "Mercedes-Benz": "C-Class:C(\\d|C|$|W|L?ASSC?$|43):1994 GLE:GLE:2016 E-Class:E(\\d|C|$):1994 GLC:GLC:2016 Sprinter:SPR:2010 CLA:CLA\\d|CLA$:2014 GLS:GLS:2017 M-Class:ML:1998:2015 GLA:GLA:2015",
    "Audi": "Q5:S?Q5:2009 A4:A4:1996:2025 Q7:Q7:2007 Q3:Q3:2015 A6:A6:1995 A3:A3:2006 A5:A5:2008",
    "Volkswagen": "Jetta:JETT:1980 Tiguan:TIG|TGN:2009 Passat:PASS:1990:2022 Golf:GOLF|RABB:1985 GTI:GTI:1983 ID.4:ID4:2021 Atlas:ATLA:2018 Beetle:BEET:1998:2019",
    "Ram": "1500:1500|PRO?150:2011 ProMaster:PRO:2014 2500:2500|2600:2011 3500:3500:2011",
    "Dodge": "Journey:JOUR:2009:2020 Charger:CHAR:2006 Durango:DURA:1998 Challenger:CH(L|ALL):2008:2023 Grand_Caravan:GR|CARAV:1987:2020 Ram:RAM|2500|5500:1981:2010",
    "Mini": "Cooper:COOP|MINC|HARD:2002 Countryman:COUNT:2011", "Buick": "Encore:ENCO:2013 LaCrosse:LACR:2005:2019 Envision:ENVI:2016 Enclave:ENCL:2008",
    "Infiniti": "G37:G37:2008:2013 Q50:Q50:2014:2024 QX60:QX60:2014 G35:G35|INFINITEY:2003:2008", "Cadillac": "Escalade:ESCA:1999 SRX:SRX:2004:2016 XTS:XTS:2013:2019",
    "Mitsubishi": "Outlander:OUTL:2003 Mirage:MIRA:2014:2024", "Chrysler": "Pacifica:PACI:2017 Voyager:VOYA:2020 Town_&_Country:TOWN:1990:2016", "Lincoln": "MKZ:MKZ:2007:2020 Nautilus:NAUT:2019",
    "Porsche": "Macan:MACA:2015 Cayenne:CAYE:2003", "Land Rover": "Range_Rover:RANG|LANDR:1987 LR4:LR4:2010:2016 Discovery:DISC:1994", "Fiat": "500X:500X:2016:2023 500:500$:2012",
    "Freightliner": "M2_truck:M2|M210|108SD|114SD:2002 Cascadia_truck:CAS|CA1:2008", "International": "HV_truck:HV:2018 MV_truck:MV|607:2018 DuraStar_truck:4\\d00|4000|400S:2002:2018 WorkStar_truck:7\\d00|7000|700:2002:2018",
    "Mack": "Granite_truck:GR|GU:2001 LR_truck:LR:2015 TerraPro_truck:TERR|MRU:2007", "Hino": "Medium_truck:195|258|268|338|HIN:2005", "Isuzu": "N-Series_truck:N(P|R)R:1986"}
# Post offices name these parts of Boston.
BOSTON = {"02108": "Beacon Hill", "02109": "North End", "02110": "Financial District", "02111": "Chinatown", "02113": "North End", "02114": "West End", "02115": "Fenway", "02116": "Back Bay", "02118": "South End",
          "02119": "Roxbury", "02120": "Mission Hill", "02121": "Dorchester", "02122": "Dorchester", "02124": "Dorchester", "02125": "Dorchester", "02126": "Mattapan", "02127": "South Boston", "02128": "East Boston",
          "02129": "Charlestown", "02130": "Jamaica Plain", "02131": "Roslindale", "02132": "West Roxbury", "02134": "Allston", "02135": "Brighton", "02136": "Hyde Park", "02163": "Allston", "02199": "Back Bay",
          "02210": "Seaport", "02215": "Fenway"}
COLORS = {"Gray": "GR[AE]Y|GRY", "Black": "BLACK|BLK", "White": "WHI", "Blue": "BLU", "Red": "RED", "Green": "GREEN|GRN", "Brown": "BRO", "Silver": "SIL", "Yellow": "YEL", "Orange": "ORA", "Purple": "PUR", "Maroon": "MAR", "Tan": "TAN|GOLD|CRM"}
REACH = 45  # miles from the map
LODES = "https://lehd.ces.census.gov/data/lodes/LODES8/ma/"


def tidy(text):
    return re.sub(r"[^A-Z0-9]", "", (text or "").upper())


def table():
    out = {}
    for make, spelled in MAKES.items():
        rows = []
        for item in MODELS.get(make, "").split():
            name, rule, *years = item.split(":")
            rows.append((name.replace("_", " "), re.compile(rule), int(years[0]), int(years[1]) if len(years) > 1 else 2027))
        out[make] = re.compile(spelled), rows
    return out


def name(make, model, known=table()):
    """One proper make and model for a typed pair, or None."""
    a, b = tidy(make), tidy(model)
    for proper, (spelled, rows) in known.items():
        if spelled.match(a):
            for text in (b, re.sub("^(" + spelled.pattern + ")[A-Z]*?(?=" + "|".join(r[1].pattern for r in rows) + ")", "", a) if rows else ""):
                for title, rule, first, last in rows:
                    if text and rule.match(text):
                        return proper, title, first, last
            return None
    return None


def vehicles(get):
    fields = ("make", "model", "model_year", "occupant_count", "configuration", "action_prior_to_crash")
    rows = get("gb5w-yva3", select="date_time," + ",".join(f"v{i}_{f}" for i in (1, 2) for f in fields), where=f"date_time>='{SINCE}'", limit=30000)
    cars, people = collections.defaultdict(collections.Counter), [[0] * 5 for _ in range(6)]
    seen = named = 0
    for r in rows:
        for i in (1, 2):
            make, model, year, count, body, action = ((r.get(f"v{i}_{f}") or "").strip().upper() for f in fields)
            if action == "PARKED" or "BUS" in body or "MOTORCYCLE" in body or tidy(make) in ("", "UNK", "UNKNOWN", "UNKOWN", "UKNOWN"):
                continue
            seen += 1
            if count in ("1", "2", "3", "4", "5"):
                people[int(r["date_time"][11:13]) // 4][int(count) - 1] += 1
            found = name(make, model)
            if found and re.fullmatch(r"(19|20)\d\d", year) and max(1990, found[2]) <= int(year) <= min(2027, found[3]):
                cars[found[0], found[1]][int(year)] += 1
                named += 1
    models = [[a, b, dict(sorted(years.items()))] for (a, b), years in sorted(cars.items(), key=lambda t: (-sum(t[1].values()), t[0])) if sum(years.values()) >= 3]
    # Color comes from the City's tow log, since crash records leave it out.
    colors = collections.Counter()
    for r in get("aa6j-h24p", select="color,count(*) as n", group="color", limit=500):
        found = next((c for c, rule in COLORS.items() if re.match(rule, tidy(r.get("color")))), None)
        if found:
            colors[found] += int(r["n"])
    out = {"since": SINCE, "colors": colors.most_common(), "vehicles": seen, "used": sum(sum(m[2].values()) for m in models), "models": models, "people": people}
    (HERE / "inputs/vehicles.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print("vehicles", seen, "named with a possible year", named, "models kept", len(models))
    return out


def download(name):
    done = subprocess.run(["curl", "-sf", "-m", "110", "--retry", "2", LODES + name], capture_output=True, check=True)
    return csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(done.stdout)), "utf-8"))


def commutes(view, project):
    """Homes and jobs by town, for pairs whose straight line passes near the map."""
    x0, y0, x1, y1 = view
    inside = lambda p: x0 <= p[0] <= x1 and y0 <= p[1] <= y1
    middle = (x0 + x1) / 2, (y0 + y1) / 2
    blocks, places = {}, collections.defaultdict(list)
    for r in download("ma_xwalk.csv.gz"):
        # Degrees to feet is close enough to pick towns within reach before the exact step.
        lat, lon = float(r["blklatdd"]), float(r["blklondd"])
        if math.hypot((lat - 42.367) * 69.1, (lon + 71.1) * 51) > REACH:
            continue
        town = re.sub(r"( Town)? (city|town)( \(.*)?$", "", r["ctycsubname"].split(" (")[0])
        if town == "Cambridge":
            p = project(lon, lat)
            zone = "map" if inside(p) else "North Cambridge" if r["zcta"] == "02140" else "West Cambridge" if p[0] < x0 else "Cambridge"
        elif town == "Boston":
            part = BOSTON.get(r["zcta"], "Boston")
            zone = part if "Boston" in part else f"{part}, Boston"
        else:
            zone = town
        blocks[r["tabblk2020"]] = zone
        places[zone].append((lat, lon))
    pairs = collections.Counter()
    for r in download("od/ma_od_main_JT01_2024.csv.gz"):
        home, work = blocks.get(r["h_geocode"]), blocks.get(r["w_geocode"])
        if home and work and home != work:
            pairs[home, work] += int(r["S000"])
    at = {z: project(sum(p[1] for p in ps) / len(ps), sum(p[0] for p in ps) / len(ps)) for z, ps in places.items()}
    kept = {}
    for (h, w), n in pairs.items():
        if "map" in (h, w):
            if n >= 10:
                kept[h, w] = n
        elif n >= 25:
            direct = math.dist(at[h], at[w])
            if math.dist(at[h], middle) + math.dist(middle, at[w]) - direct < 0.15 * direct + 5280:
                kept[h, w] = n
    zones = sorted({z for pair in kept for z in pair} - {"map"})
    index = {z: i for i, z in enumerate(zones)} | {"map": -1}
    out = {"year": 2024, "zones": [[z, *(round(v) for v in at[z])] for z in zones], "flows": sorted([index[h], index[w], n] for (h, w), n in kept.items())}
    (HERE / "inputs/commutes.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print("towns and neighborhoods", len(zones), "home to work pairs", len(kept))
    return out
