"""Render the optional print atlas without rebuilding the viewer."""

import argparse
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from context import map_context
from coverage_index import summarize
from sheets import draw

INSIDE = Path(__file__).resolve().parent.parent
ROOT = INSIDE.parents[2]
PDF = "mit-atlas.pdf"
CSV = "mit-coverage.csv"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=ROOT / "campus")
    parser.add_argument(
        "--check", action="store_true", help="Compare both outputs without replacing them."
    )
    args = parser.parse_args()
    sys.path.insert(0, str(INSIDE))
    from build import prepare

    # Stable metadata date for this December 27, 2026 source review.
    os.environ["SOURCE_DATE_EPOCH"] = "1798372800"
    plan = prepare()
    rows, ground, base = map_context(ROOT, INSIDE)
    coverage = summarize(plan, rows)
    if not args.check:
        args.output_dir.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as work:
        draft = Path(work)
        draw(draft / PDF, ROOT / "home" / "fonts", plan, rows, ground, base, coverage)
        coverage.write(draft / CSV, rows)
        for name in (PDF, CSV):
            path = args.output_dir / name
            data = (draft / name).read_bytes()
            if args.check:
                if not path.is_file() or path.read_bytes() != data:
                    raise SystemExit(f"Please regenerate {path} with the documented environment.")
            else:
                path.write_bytes(data)
            print(path, len(data), "bytes")
    print(
        len(rows),
        "codes,",
        len(coverage.connected),
        "connected,",
        len(coverage.standalone),
        "separate,",
        len(coverage.gaps),
        "without circulation drawings",
    )


if __name__ == "__main__":
    main()
