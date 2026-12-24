"""Check local evidence records and original photo pairings without network access."""
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
FIELDS = {"place", "period", "claim", "source", "credit", "source_date", "locator", "checked", "limits"}


def unique_keys(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Remove duplicate JSON keys")
    return result


def validate(path):
    if path.is_symlink() or not path.is_file() or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*\.json", path.name):
        raise ValueError("Use a lowercase filename like storefront-east.json")
    if path.stat().st_size > 32768:
        raise ValueError("Keep the record under 32 KiB")
    data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
    if not isinstance(data, dict):
        raise ValueError("Expected one JSON object")
    mismatched = (set(data) - {"license"}) ^ FIELDS
    if mismatched:
        raise ValueError("Check these fields against the example: " + ", ".join(sorted(mismatched)))
    for key, value in data.items():
        if not isinstance(value, str) or not value.strip() or value.strip() != value:
            raise ValueError(f"Enter plain text for {key} without surrounding spaces")
    if date.fromisoformat(data["checked"]).isoformat() != data["checked"]:
        raise ValueError("Use YYYY-MM-DD for checked")

    source = data["source"]
    if source == f"photos/{path.stem}.jpg":
        if data.get("license") not in ("CC0-1.0", "CC-BY-4.0"):
            raise ValueError("An original photo needs an explicit CC0-1.0 or CC-BY-4.0 choice")
        return source
    url = urlsplit(source)
    if url.scheme != "https" or not url.hostname or url.username is not None or any(c.isspace() for c in source):
        raise ValueError(f"Use a public HTTPS URL or photos/{path.stem}.jpg")
    if "license" in data:
        raise ValueError("Only set license when contributing your own JPEG file")
    return None


def check(root=ROOT):
    records, photos = root / "records", root / "photos"
    if records.is_symlink() or photos.is_symlink():
        raise ValueError("Use local folders for evidence")
    paths = sorted(records.iterdir())
    if not paths:
        raise ValueError("No evidence records found")
    expected = set()
    for path in paths:
        try:
            photo = validate(path)
        except (ValueError, RecursionError) as error:
            raise ValueError(f"{path.name}: {error}") from error
        if photo:
            expected.add(root / photo)
    actual = set(photos.iterdir()) if photos.exists() else set()
    if expected != actual:
        names = ", ".join(sorted(path.name for path in expected ^ actual))
        raise ValueError("Each photo needs a matching record and file. Check " + names)
    for path in sorted(actual):
        if path.is_symlink() or not path.is_file() or path.stat().st_size > 2 * 1024 * 1024:
            raise ValueError(f"{path.name}: expected a JPEG up to 2 MiB")
        data = path.read_bytes()
        if not data.startswith(b"\xff\xd8\xff") or not data.endswith(b"\xff\xd9"):
            raise ValueError(f"{path.name}: invalid JPEG markers")
        # Flag common EXIF/XMP, IPTC and comment markers. A person still checks privacy.
        if any(marker in data for marker in (b"\xff\xe1", b"\xff\xed", b"\xff\xfe")):
            raise ValueError(f"{path.name}: remove embedded metadata before sharing")
    return len(paths), len(actual)


if __name__ == "__main__":
    try:
        count, images = check()
        print(f"Evidence records: {count}. Original photos: {images}. Human review required.")
    except (OSError, ValueError) as error:
        sys.exit(str(error))
