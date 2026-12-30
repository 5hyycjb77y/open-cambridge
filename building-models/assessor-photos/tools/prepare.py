#!/usr/bin/env python3
"""Get everything needed to model one or more buildings from the saved photos.

  python prepare.py 18127                  one building row
  python prepare.py 18127 18160 18182      several, four at a time
  python prepare.py 18127 --account 7316   choose the assessor account when a lot has several
  python prepare.py 18127 --account 7316 --city-photo FILE ADDRESS
                                           add a photo a person saved from the City's site
  python prepare.py 18127 --from-city      one record only, with specific authorization for automated access
                                           see city-photos.md first

For each row it downloads the photos, fetches the laser points, measures the roof, drafts the building and makes
building-models/work/ROW/read.png, or a sheet for each photo (read-photo-0.png, read-photo-1.png) when there are
several. It contacts housing.crschmidt.net for photos and the public USGS laser archive.
It contacts the City's websites only with --from-city. With --from-city a previous folder without a reading moves to work/replaced/.
"""
import argparse
import email.utils
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from common import COLLECTIONS, KIT, PHOTOS, REPO, SITE, WORK, accounts, buildings, lots, photos_for

AGENT = {"User-Agent": "open-cambridge-modeling"}
FACTS = {"style": "Style", "occupancy": "Occupancy", "stories": "Number of Stories", "wall": "Exterior Wall Type", "roof": "Roof Type",
         "roof_material": "Roof Material", "living_area_sqft": "Living Area (sq. ft.)", "year_built": "Year Built"}


def download(collection, pid):
    f = PHOTOS / collection / f"{pid}.jpg"
    if f.exists():
        return f
    f.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(f"{SITE}/{collection}/{pid}.jpg", headers=AGENT), timeout=120) as r:
        raw, when = r.read(), r.headers.get("Last-Modified")
    if raw[:2] != b"\xff\xd8":
        raise OSError(f"{collection}/{pid}.jpg is not a photo")
    part = f.with_suffix(f".{os.getpid()}.part")
    part.write_bytes(raw)
    if when:
        t = email.utils.parsedate_to_datetime(when).timestamp()
        os.utime(part, (t, t))
    part.replace(f)
    return f


def city_photo(file, address):
    """A photo a person saved, and its address on the City's site. Reads only the local file."""
    import identity
    from PIL import Image

    f = Path(file).expanduser()
    address = address.strip().split("?")[0].split("#")[0]
    for folder in identity.CITY_PHOTO_FOLDERS:
        address = re.sub("^" + re.escape(folder), folder, address, flags=re.I)
    if not address.startswith(identity.CITY_PHOTO_FOLDERS) or address in identity.CITY_PHOTO_FOLDERS:
        sys.exit(f"the photo's address should start with {identity.CITY_PHOTOS}")
    if not f.is_file():
        sys.exit(f"no file at {f}")
    try:
        with Image.open(f) as im:
            im.verify()
    except Exception:
        sys.exit(f"{f.name} is not a picture. Save the photo itself, not the page")
    return f, address


def fetch_city(row, lot, account, known):
    """The photos on the City's page for one building, and the account. The page itself is never saved or printed."""
    import gather

    if not account:
        ids = {(r["pid"], r.get("stateclasscode")) for r in gather.records(lot)}
        ids = {p for p, c in ids if c == "199"} or {p for p, _ in ids}
        if len(ids) != 1:
            sys.exit(f"lot {lot} has {len(ids)} accounts. Run this row alone with --account")
        account = ids.pop()
    elif account not in known and account not in {r["pid"] for r in gather.records(lot)}:
        sys.exit(f"account {account} is not on this building's lot {lot}")
    about, photos, _ = gather.page(account)
    out, root = [], (PHOTOS / "city").resolve()
    for u in photos[:3]:
        f = (root / urllib.parse.unquote(u.split("/", 4)[-1])).resolve()
        if not f.is_relative_to(root):
            sys.exit("unexpected photo address on the City's page")
        if not f.exists():
            raw, when = gather.city(u)
            f.parent.mkdir(parents=True, exist_ok=True)
            part = f.with_name(f"{f.name}.{os.getpid()}.part")
            part.write_bytes(raw)
            if when:
                t = email.utils.parsedate_to_datetime(when).timestamp()
                os.utime(part, (t, t))
            part.replace(f)
        out.append((f, gather.CITY + u))
    return account, about["exterior"], out


def look(f):
    """A tiny gray version, to notice when the two collections hold the same picture."""
    import numpy as np
    from PIL import Image, ImageOps

    return np.asarray(ImageOps.exif_transpose(Image.open(f)).convert("L").resize((64, 48)), float).ravel()


def same(a, b):
    import numpy as np

    return np.corrcoef(look(a), look(b))[0, 1] > 0.9


def one(row, account, city=(), from_city=False):
    import gather
    import identity

    old = WORK / str(row)
    if old.exists() and (not from_city or (old / "reading.json").exists()):
        sys.exit(f"building-models/work/{row} exists. Work there, or move it to start again")
    if row not in buildings():
        sys.exit("not a building row. Use find.py")
    found = photos_for(row, lots(), accounts())
    use = [city_photo(*c) for c in city]
    if len({a for _, a in use}) < len(use) or len(use) > 3:
        sys.exit("give each City photo once, three at most")
    if not found and not use and not from_city:
        sys.exit("no saved photo for this building. The City may have one, see city-photos.md")
    if use and not re.fullmatch("[0-9]+", account or ""):
        sys.exit("add --account with the number at the end of the City page's address")
    lot = identity.source_rows(REPO)[1][row][1]
    known = {p["property_id"]: p for p in found}
    main = account or next((p["property_id"] for p in found if p["lot"] == lot), found[0]["property_id"] if found and not from_city else None)
    exterior = None
    if from_city:
        main, exterior, use = fetch_city(row, lot, main, known)
        if not use:
            sys.exit("the City's page has no photo")
    elif main not in known:
        elsewhere = {p["property_id"]: at for at, group in accounts().items() for p in group}.get(main)
        if use and elsewhere:
            sys.exit(f"account {main} is on lot {elsewhere}, not on this building's lot {lot}")
        if not use:
            sys.exit(f"account {main} is not on this building's lot, or has no photo. Use find.py {row}")
    saved, repeats = [], 0
    for p in sorted(found, key=lambda p: p["property_id"] != main):
        mine = [(download(name, p["property_id"]), f"{SITE}/{name}/{p['property_id']}.jpg") for key, name in COLLECTIONS.items() if p[key] == "1"]
        if len(saved) >= 3:
            break
        for photo in mine:  # both collections, or two accounts on one lot, can hold the same picture
            if any(same(photo[0], s[0]) for s in saved):
                repeats += 1
            else:
                saved.append(photo)
    if from_city:
        use = [c for c in use if not any(same(c[0], s[0]) for s in saved)]
        if not use:
            sys.exit("the City's page has only the photo(s) already saved")
    dated = [from_city] * len(use) + [True] * 3
    use = (use + saved)[:3]
    about = known.get(main, {})

    # gather.py normally reads the City's property pages. Give it the saved photos and facts, and let it reach only the laser archive.
    fetch = gather.fetch

    def refuse(*_, **__):
        sys.exit("stopped: this step would have contacted a City website")

    gather.city = refuse
    gather.fetch = lambda url, tries=4: fetch(url, tries) if url.startswith(gather.EPT) else refuse()
    gather.records = lambda lot: [dict(pid=main)]
    gather.page = lambda pid, directory=None: (
        dict(pid=pid, exterior=exterior or [[name, about[k]] for k, name in FACTS.items() if about.get(k)], areas=[]), [str(i) for i in range(len(use))], [])
    gather.property_file = lambda u, directory: (
        use[int(u)][0].read_bytes(),
        email.utils.formatdate(use[int(u)][0].stat().st_mtime, usegmt=True) if dated[int(u)] else None)
    with tempfile.TemporaryDirectory(dir=WORK) as t:
        sys.argv = ["gather", f"row:{row}", "--repo", str(REPO), "--out", t, "--property-id", main]
        try:
            gather.main()
        except ValueError as e:
            sys.exit(f"could not place this building ({e}). It may have no street within 400 ft. Skip it")
        f = Path(t) / str(row) / "facts.json"
        facts = json.loads(f.read_text())
        for photo, (_, url) in zip(facts["photos"], use, strict=True):
            photo["url"] = url
        f.write_text(json.dumps(facts, indent=1))
        if old.exists():
            aside = WORK / "replaced"
            aside.mkdir(exist_ok=True)
            old.rename(aside / next(n for n in (f"{row}-{i}" for i in range(1, 1000)) if not (aside / n).exists()))
        f.parent.rename(old)
    d = WORK / str(row)
    # The main sheet, read.png, ends up showing photo-0.
    sheets = [("sheet", f"photo-{i}") for i in reversed(range(len(use)))]
    for step, *photo in [("survey",), ("draft",), *sheets]:
        r = subprocess.run([sys.executable, str(KIT / f"{step}.py"), str(d), *photo], capture_output=True, text=True)
        if r.returncode:
            sys.exit(f"{step}.py stopped: {(r.stdout + r.stderr).strip()[-600:]}")
        if photo and len(use) > 1:
            shutil.copyfile(d / "read.png", d / f"read-{photo[0]}.png")
    check = "" if main in known or from_city else f". Check that the City page for this account says lot {lot}"
    left = f", {repeats} repeated picture(s) left out" if repeats else ""
    print(f"READY {len(use)} photo(s){left}, account {main}{check}" + (f". Compare read-photo-0.png to read-photo-{len(use) - 1}.png" if len(use) > 1 else ""))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("rows", nargs="+", type=int)
    a.add_argument("--account")
    a.add_argument("--city-photo", nargs=2, action="append", default=[], metavar=("FILE", "ADDRESS"), help="a photo a person saved from the City's site")
    a.add_argument("--from-city", action="store_true", help="one record with specific authorization for automated access, see city-photos.md")
    a.add_argument("--one", action="store_true", help=argparse.SUPPRESS)
    a = a.parse_args()
    if a.from_city and len(a.rows) != 1:
        sys.exit("--from-city requires a single authorized row")
    if a.from_city and a.city_photo:
        sys.exit("use --from-city or --city-photo, not both")
    if (a.account or a.city_photo) and len(a.rows) > 1:
        sys.exit("--account and --city-photo go with a single row")

    WORK.mkdir(exist_ok=True)
    if a.one:
        return one(a.rows[0], a.account, a.city_photo, a.from_city)

    def go(row):
        extra = ["--account", a.account] if a.account else []
        extra += [x for c in a.city_photo for x in ("--city-photo", *c)]
        extra += ["--from-city"] if a.from_city else []
        r = subprocess.run([sys.executable, __file__, str(row), "--one", *extra], capture_output=True, text=True)
        lines = (r.stdout + r.stderr).strip().splitlines() or ["stopped without a message"]
        return row, r.returncode, lines[-1]

    failed = 0
    if a.from_city:
        import certifi  # comes with pyproj. Some computers' own list lacks the root the City's open data uses

        os.environ.setdefault("SSL_CERT_FILE", certifi.where())
        row, code, line = go(a.rows[0])
        if "City server said" in line:
            sys.exit("The City server refused access. Do not retry.")
        print(f"{row}: {'STOPPED, ' if code else ''}{line}", flush=True)
        sys.exit(code)
    with ThreadPoolExecutor(4) as ex:
        for row, code, line in ex.map(go, dict.fromkeys(a.rows)):
            failed += bool(code)
            print(f"{row}: {'STOPPED, ' if code else ''}{line}", flush=True)
    sys.exit(bool(failed))


if __name__ == "__main__":
    main()
