#!/usr/bin/env python3
"""Clear out the work folder of a model that is saved and reviewed. No network.

  python clean.py 8004                    list what would go. Deletes nothing
  python clean.py 8004 8067 --reviewed    delete it. Say this only if someone who didn't make the model reviewed it

In building-models/work/ROW/ it keeps review.png, views.png and the small JSON files, such as reading.json and facts.json.
Everything else in that folder goes for good, including anything you put there. It stops if the saved model in
building-models/specs/ doesn't match the folder, or can't be rebuilt from what it holds. Downloaded photos in building-models/work/photos/ stay.
"""
import argparse
import contextlib
import io
import json
import shutil
import sys

from common import KIT, WORK

SPECS = KIT / "specs"
PICTURES = ("review.png", "views.png")
SMALL = 200_000  # bytes


def keep(f):
    return not f.is_symlink() and f.is_file() and (f.name in PICTURES or f.suffix == ".json" and f.stat().st_size <= SMALL)


def size(f):
    if f.is_symlink() or f.is_file():
        return f.lstat().st_size
    return sum(x.lstat().st_size for x in f.rglob("*") if x.is_symlink() or x.is_file())


def rebuild_trouble(record):
    """What goes wrong when the saved model is rebuilt without its folder, or an empty string."""
    import rebuild

    try:
        with contextlib.redirect_stdout(io.StringIO()):
            return rebuild.differs(record["built"], rebuild.size(rebuild.glb(record)))
    except (Exception, SystemExit) as e:
        return f"{type(e).__name__}: {e}"


def why_not(row):
    """The reason this folder must stay as it is, or None."""
    d, saved = WORK / str(row), SPECS / f"{row}.json"
    if d.is_symlink() or not d.is_dir():
        return f"no folder at building-models/work/{row}"
    if not saved.exists():
        return "not saved. Follow sharing.md first"
    record = json.loads(saved.read_text())
    if not record.get("build"):
        return "saved without --with-build, so it couldn't be rebuilt. Save it again with that"
    spec = d / "spec.json"
    if not spec.exists() or json.loads(spec.read_text()) != record["spec"]:
        return "the folder doesn't match the saved model. Save it again, or keep the folder"
    if not (d / "review.png").exists():
        return "no review.png, so nobody can have looked at it"
    trouble = rebuild_trouble(record)
    if trouble:
        return f"the saved model doesn't rebuild the same ({trouble}). See troubleshooting.md"
    return None


def clean(row, reviewed):
    """True if the folder was, or could be, cleared."""
    reason = why_not(row)
    if reason:
        print(f"{row}: LEFT ALONE, {reason}")
        return False
    go = [f for f in sorted((WORK / str(row)).iterdir()) if not keep(f)]
    total = sum(map(size, go)) / 1e6
    if not go:
        print(f"{row}: already clean")
    elif not reviewed:
        print(f"{row}: would delete {total:.1f} MB: " + ", ".join(f.name + ("/" if f.is_dir() else "") for f in go))
    else:
        for f in go:
            shutil.rmtree(f) if f.is_dir() and not f.is_symlink() else f.unlink()
        print(f"{row}: deleted {total:.1f} MB")
    return True


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("rows", nargs="+", type=int)
    a.add_argument("--reviewed", action="store_true", help="someone who didn't make these models reviewed them, so delete")
    a = a.parse_args()
    done = [clean(row, a.reviewed) for row in dict.fromkeys(a.rows)]
    if not a.reviewed and any(done):
        print("Nothing was deleted. Add --reviewed once each model has had its review and you need no more changes")
    sys.exit(not all(done))


if __name__ == "__main__":
    main()
