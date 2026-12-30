#!/usr/bin/env python3
"""Contact sheets of prepared buildings, 12 to a page, to spot wrong or hidden buildings before modeling.

  python contact.py 18127 18160 ...     writes building-models/work/contact-1.jpg, contact-2.jpg ...
"""
import json
import sys

from PIL import Image, ImageDraw, ImageOps

from common import WORK, buildings


def main(rows):
    known, tiles = buildings(), []
    for row in rows:
        d = WORK / row
        if not (d / "photo-0-full.jpg").exists():
            print(f"{row}: not prepared, left out")
            continue
        facts = json.loads((d / "facts.json").read_text())
        im = ImageOps.exif_transpose(Image.open(d / "photo-0-full.jpg")).convert("RGB")
        im.thumbnail((636, 476))
        t = Image.new("RGB", (640, 500), "white")
        t.paste(im, (0, 20))
        text = f"{row}  {known[int(row)]['address']}  {facts['footprint_sqft']} sq ft, peak {facts['city_peak_ft']} ft, {len(facts['photos'])} photo(s)"
        ImageDraw.Draw(t).text((4, 4), text, fill="red")
        tiles.append(t)
    for i in range(0, len(tiles), 12):
        page = Image.new("RGB", (2560, 1500), "white")
        for j, t in enumerate(tiles[i : i + 12]):
            page.paste(t, (j % 4 * 640, j // 4 * 500))
        f = WORK / f"contact-{i // 12 + 1}.jpg"
        page.save(f, quality=85)
        print(f)


if __name__ == "__main__":
    main(sys.argv[1:]) if sys.argv[1:] else sys.exit(__doc__)
