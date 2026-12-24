"""Check one Cambridge pilot review locally. No requests, uploads or edits."""

import argparse
import csv
from datetime import date
import json
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import parse_qsl, unquote, urlsplit

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import reviews


PILOT = Path(__file__).resolve().parent / "data" / "pilot.csv"
MAX_BYTES = 16 * 1024
# A pilot screening policy. Only a person can establish what a page contains.
PUBLIC_DOMAINS = (
    "cambridgema.gov", "mass.gov", "state.ma.us", "malegislature.gov",
    "masslandrecords.com", "massrods.com",
)
CITY_PORTALS = {
    "cambridgegis.maps.arcgis.com", "cambridgema.primegov.com",
    "cambridgema.iqm2.com",
}
# Keep share links with public record identifiers. Reject all other query keys.
RECORD_KEYS = {
    "id", "pid", "ml", "map", "lot", "parcel", "parcelid", "propertyid",
    "page", "book", "plan", "doc", "docid", "documentid", "year", "date",
    "itemid", "nodeid", "layer", "featureid", "objectid", "objectids",
}
PLACEHOLDER = re.compile(
    r"\b(?:todo|tbd|tba|fixme|placeholder|lorem ipsum|fill (?:this )?in|"
    r"insert (?:your|text|source|finding|locator)|replace (?:this|me)|x{3,})\b"
    r"|^(?:n[ /.-]?a|none|not (?:known|available|applicable|provided)|unknown|"
    r"pending|unsure|unresolved|example|test|sample|page|see (?:above|source|link))\W*$",
    re.I,
)
PRIVATE = re.compile(
    r"[\w.+-]+@[\w.-]+\.\w+|\b\d{3}-\d{2}-\d{4}\b"
    r"|(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)\s*|\d{3}[ .-])\d{3}[ .-]\d{4}(?!\d)"
    r"|\b(?:owner(?: name)?|resident|tenant|phone|e-?mail|ssn|author)\s*[:=]"
    r"|\b(?:password|passcode|api[-_ ]?key|token|secret|signature|session(?:id)?)\s*[:=]"
    r"|\bbearer\s+\S+",
    re.I,
)


def pilot_tasks():
    tasks = {}
    with PILOT.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            task = row["task"]
            if not re.fullmatch(r"CAM-[0-9]{2}", task or "") or task in tasks:
                raise ValueError("Expected unique CAM-XX identifiers in the pilot table")
            tasks[task] = (row["parcel_globalid"], row["field"])
    return tasks


def clean_text(value):
    if any(unicodedata.category(c) in {"Cc", "Cf", "Cs"} for c in value):
        raise ValueError("Remove control or hidden characters")
    if PRIVATE.search(value):
        raise ValueError("Remove personal contact details, identifiers and credentials")


def check_url(value):
    # reviews.validate already checks HTTPS, host syntax, userinfo and port format.
    if len(value) > 2048 or re.search(r"%(?![\da-fA-F]{2})", value):
        raise ValueError("Supply a well-formed citation link of at most 2048 characters")
    url = urlsplit(value)
    host = url.hostname
    allowed = (host in CITY_PORTALS or
               any(host == d or host.endswith("." + d) for d in PUBLIC_DOMAINS))
    if host == "library.municode.com":
        allowed = (url.path.lower().startswith("/ma/cambridge/") or
                   url.path.rstrip("/") == "/downloadarchive/15643")
    if not allowed or url.netloc.lower() not in {host, host + ":443"}:
        raise ValueError("Use a Cambridge or Massachusetts public record portal listed in check_review.py")
    decoded = unquote(value, errors="strict")
    clean_text(decoded)
    if (re.search(r"%[a-fA-F0-9]{2}|[\\<>]|://.*://", decoded)
            or ".." in unquote(url.path).split("/") or "@" in decoded):
        raise ValueError("Use a direct public record link without nested URLs or hidden parameters")
    if PLACEHOLDER.search(unquote(url.path).strip(" /")):
        raise ValueError("Replace the placeholder with a specific public source")
    fragment = unquote(url.fragment)
    if any(c in fragment for c in "=?&") and not re.fullmatch(r"page=[0-9]+", fragment, re.I):
        raise ValueError("Use a simple section anchor or a PDF page number")
    try:
        pairs = parse_qsl(url.query, keep_blank_values=True, strict_parsing=True)
    except ValueError:
        raise ValueError("Use public record identifiers in the source link") from None
    if any(key.lower() not in RECORD_KEYS or not val.strip() or re.search(r"[=&?;]", val)
           for key, val in pairs):
        raise ValueError("Remove private or unsupported query parameters from the source link")
    if not unquote(url.path).strip(" /") and not pairs:
        raise ValueError("Cite the specific record or layer instead of the portal homepage")


def check(task, data, tasks, ids):
    if task not in tasks:
        raise ValueError("Choose the exact CAM-XX task listed in data/pilot.csv")
    if len(data) > MAX_BYTES:
        raise ValueError("One review may contain at most 16 KiB")
    record = json.loads(data.decode("utf-8-sig"), object_pairs_hook=reviews.strict_object)
    reviews.validate(record, ids)
    if (record["parcel_globalid"], record["field"]) != tasks[task]:
        raise ValueError("Both parcel_globalid and field must match the selected pilot task")
    for key, minimum, maximum in (("finding", 20, 1200), ("locator", 3, 400)):
        text = record[key]
        clean_text(text)
        if len(text.strip()) < minimum or len(text) > maximum:
            raise ValueError(f"Use {minimum} to {maximum} characters for {key}")
        if (PLACEHOLDER.search(text.strip()) or len(set(text.lower())) < 3
                or not any(c.isalnum() for c in text) or re.search(r"https?://", text, re.I)):
            raise ValueError(f"Provide a specific {key} and put the link only in source_url")
    latest_date = max(date.today(), date.fromisoformat(reviews.SNAPSHOT[-10:]))
    if date.fromisoformat(record["source_date"]) > latest_date:
        raise ValueError("Use the actual source date rather than a future date")
    check_url(record["source_url"])


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", metavar="CAM-XX")
    parser.add_argument("record", type=Path, help="One UTF-8 JSON review file")
    args = parser.parse_args(argv)
    try:
        tasks, ids = pilot_tasks(), reviews.parcel_ids()
    except (OSError, csv.Error, KeyError, ValueError):
        print("Cannot read the local pilot or parcel table. Check the release files.", file=sys.stderr)
        return 2
    try:
        if not args.record.is_file():
            raise ValueError("Choose a local JSON file")
        with args.record.open("rb") as stream:
            check(args.task, stream.read(MAX_BYTES + 1), tasks, ids)
    except (OSError, UnicodeError, RecursionError):
        print("FAIL — Cannot read a single UTF-8 review from this file.", file=sys.stderr)
        return 1
    except ValueError as error:
        print("FAIL —", error, file=sys.stderr)
        return 1
    print("PASS — Task, parcel, field and format match. A human must verify public access, "
          "source authority, privacy and the finding. No data changed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
