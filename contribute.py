"""Read the public pilot queue or format one review. Never signs in or posts."""
import argparse
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import random
import re
import sys
import urllib.request

import check_review
import reviews

ROOT = Path(__file__).resolve().parent
REPO = "burhanazeem/open-cambridge"
API = "https://api.github.com/repos/" + REPO + "/issues"
BASE = "https://github.com/" + REPO + "/issues/"
INDEX = json.loads((ROOT / "data" / "issues.json").read_text())
DAY = timedelta(hours=24)


def read(endpoint):
    # Anonymous public GET only. No local account or environment keys needed.
    req = urllib.request.Request(API + endpoint, headers={
        "User-Agent": "OpenCambridge-public-queue",
        "Accept": "application/vnd.github+json",
        "Cache-Control": "no-cache"
    })
    with urllib.request.urlopen(req, timeout=15) as f:
        return json.loads(f.read(8_000_000))


def state(task, comments, now):
    """Oldest currently valid claim wins. A proposed review pauses the task."""
    holder = expires = None
    for c in sorted(comments, key=lambda row: (row["created_at"], row["id"])):
        user = c["user"]["login"]
        stamp = datetime.fromisoformat(c["created_at"].replace("Z", "+00:00"))
        if expires and stamp >= expires:
            holder = expires = None
        body = (c.get("body") or "").strip()
        if holder is None and body == "/claim " + task:
            holder, expires = user, stamp + DAY
        elif user == holder and body == "/release " + task:
            holder = expires = None
        elif user == holder and body.splitlines()[:1] == ["/review " + task]:
            return {"state": "awaiting-review"}
    if holder is not None and expires > now:
        return {"state": "claimed", "by": holder, "expires": expires.isoformat()}
    return {"state": "available"}


def inspect(task):
    number = str(INDEX[task]["number"])
    issue = read("/" + number)
    if (issue.get("id") != INDEX[task]["id"] or "pull_request" in issue
            or issue.get("html_url") != BASE + number or issue["state"] != "open"
            or issue["locked"] or not issue["title"].startswith(task + " ")
            or "parcel-review" not in {label["name"] for label in issue["labels"]}):
        return {"state": "unavailable"}
    # Fail closed if the comment thread is unusually large or changes during a read.
    if issue["comments"] > 100:
        return {"state": "manual-check"}
    comments = read("/" + number + "/comments?per_page=100") if issue["comments"] else []
    if len(comments) != issue["comments"]:
        return {"state": "manual-check"}
    return state(task, comments, datetime.now(timezone.utc))


def result(task, item):
    return dict(task=task, issue=BASE + str(INDEX[task]["number"]),
                file="tasks/" + task + ".md", **item)


def choose():
    # Shuffle before picking to spread concurrent volunteers across open issues.
    items = read("?state=open&labels=parcel-review&per_page=100")
    open_ids = {i["id"] for i in items if "pull_request" not in i}
    keys = [key for key, ref in INDEX.items() if ref["id"] in open_ids]
    random.SystemRandom().shuffle(keys)
    for task in keys:
        info = inspect(task)
        if info["state"] == "available":
            return result(task, info)
    return {"state": "no-available-task"}


def format_review(task, data):
    check_review.check(task, data, check_review.pilot_tasks(), reviews.parcel_ids())
    record = json.loads(data.decode("utf-8-sig"))
    # Backticks and mentions are unnecessary in a data-only contribution.
    if any(chr(96) in s or "@" in s for s in record.values()):
        raise ValueError("Remove backticks or account mentions from the record.")
    return "/review " + task + "\n\n" + chr(96)*3 + "json\n" + json.dumps(
        record, indent=2, ensure_ascii=False) + "\n" + chr(96)*3


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("next", help="Find one open task using public, read-only GitHub API calls.")
    sub.add_parser("draft", help="Select an offline example. Availability is unknown.")
    for name in ["status", "prepare"]:
        p = sub.add_parser(name)
        p.add_argument("task", choices=INDEX)
        if name == "prepare":
            p.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        if args.action == "prepare":
            with args.file.open("rb") as stream:
                output = format_review(args.task, stream.read(check_review.MAX_BYTES + 1))
            print(output)
            return 0
        if args.action == "next":
            reply = choose()
        elif args.action == "status":
            reply = result(args.task, inspect(args.task))
        else:
            reply = result(random.SystemRandom().choice(list(INDEX)), {"state": "draft-only"})
        print(json.dumps(reply, indent=2))
        return 0
    except (ValueError, KeyError, TypeError, OSError, RecursionError) as exc:
        if args.action == "prepare":
            print("Cannot prepare a review —", exc, file=sys.stderr)
        else:
            print("Could not confirm live status. Use GitHub directly or work in draft mode.",
                  file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
