"""Check proposed Cambridge parcel reviews offline. Never apply a review."""

import argparse
import csv
import datetime
import ipaddress
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit


PARCELS = Path(__file__).resolve().parent / "data" / "cambridge-parcels-fy2027.csv"
SNAPSHOT = "cambridge-2026-12-23"
KEYS = {
    "parcel_globalid", "snapshot", "field", "finding",
    "source_url", "locator", "source_date", "outcome",
}
FIELDS = {"area", "boundary", "building", "overlay", "other"}
OUTCOMES = {"supports", "disputes", "unresolved"}


def parcel_ids():
    ids = set()
    with PARCELS.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            key = row["parcel_globalid"]
            if not key or key in ids:
                raise ValueError("Parcel table contains a missing or duplicate ID")
            ids.add(key)
    if not ids:
        raise ValueError("Parcel table is empty")
    return ids


def strict_object(pairs):
    record = dict(pairs)
    if len(record) != len(pairs):
        raise ValueError("Duplicate JSON key")
    return record


def public_url(value):
    # Syntax checks only. Reviewers verify public access and the cited evidence.
    if re.search(r"[\s\\\x00-\x1f\x7f]", value):
        return False
    try:
        url = urlsplit(value)
        host = (url.hostname or "").rstrip(".")
        if url.scheme != "https" or url.username is not None or url.port == 0:
            return False
        if not host or host == "localhost" or host.endswith((".localhost", ".local", ".internal")):
            return False
    except ValueError:
        return False
    try:
        return ipaddress.ip_address(host).is_global
    except ValueError:
        labels = host.split(".")
        return (len(labels) >= 2 and not labels[-1].isdigit()
                and all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", s)
                        for s in labels))


def validate(record, ids):
    if not isinstance(record, dict):
        raise ValueError("Expected one JSON object")
    if KEYS - record.keys():
        raise ValueError("Missing fields " + ", ".join(sorted(KEYS - record.keys())))
    if record.keys() - KEYS:
        raise ValueError("Unexpected fields. Only the eight documented keys are allowed")
    for key, value in record.items():
        if not isinstance(value, str) or not value.strip():
            raise ValueError(key + " must be a nonempty string")
    if record["snapshot"] != SNAPSHOT:
        raise ValueError("Use snapshot " + SNAPSHOT)
    if record["parcel_globalid"] not in ids:
        raise ValueError("Copy parcel_globalid exactly from the parcel table, including braces")
    if record["field"] not in FIELDS:
        raise ValueError("Unknown field. Choose from " + ", ".join(sorted(FIELDS)))
    if record["outcome"] not in OUTCOMES:
        raise ValueError("Unknown outcome. Choose from " + ", ".join(sorted(OUTCOMES)))
    if not public_url(record["source_url"]):
        raise ValueError("Use a public HTTPS source_url without credentials")
    try:
        date = record["source_date"]
        if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", date):
            raise ValueError
        datetime.date.fromisoformat(date)
    except ValueError:
        raise ValueError("Use a real source_date in YYYY-MM-DD format") from None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+", type=Path, help="One review per JSON file")
    args = parser.parse_args()
    try:
        ids = parcel_ids()
    except (OSError, csv.Error, KeyError, ValueError) as error:
        print("Cannot read the local parcel table —", error, file=sys.stderr)
        return 2
    failed = False
    for path in args.files:
        try:
            record = json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=strict_object)
            validate(record, ids)
        except (OSError, ValueError, RecursionError) as error:
            print("FAIL", path, "—", error, file=sys.stderr)
            failed = True
        else:
            print("PASS", path, "— format and parcel ID checked. Human review pending.")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
