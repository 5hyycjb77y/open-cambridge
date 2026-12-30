"""Check the shipped project from a fresh checkout. Never rewrite release files."""
import argparse
from importlib.util import find_spec
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent


def run(*argv):
    print("+", *argv, flush=True)
    subprocess.run(argv, cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--viewer", action="store_true", help="Also check the Node viewers and coverage CSVs")
    args = parser.parse_args()
    if not __debug__:
        parser.error("Use Python without -O so validation assertions are enabled.")
    python = sys.executable
    for folder in (".", "layers", "examples/amendment-bridge", "evidence", "addresses", "lots", "housing", "parking", "topo", "buses"):
        run(python, "-m", "unittest", "discover", "-s", folder, "-q")
    run(python, "-m", "unittest", "discover", "-s", "walk", "-p", "test_extract_daytime_studies.py", "-q")
    if all(find_spec(name) for name in ("numpy", "shapefile", "shapely")):
        run(python, "-m", "unittest", "-q", "traffic.scenarios.test_build", "transportation.test_corridors")
        run(python, "-m", "unittest", "-q", "bikes.test_fetch", "bikes.test_sanitize")
        run(python, "-m", "traffic.scenarios.build", "--check")
        run(python, "commute_graph.py", "--check")
    else:
        print("Skipped traffic scenario, corridor, bike and commute checks. Install the packages in requirements.txt to run them.", flush=True)
    run(python, "evidence/check.py")
    run(python, "permits.py", "--check")
    run(python, "building-models/test_records.py")
    run(python, "building-models/test_close_review.py")
    run(python, "layers/check.py")
    run(python, "docs/audit/bridge_profiles.py")
    run(python, "docs/audit/bridge_flights.py")
    run(python, "-m", "layers.grid_stormwater")
    run(python, "docs/audit/grid_review.py")
    run(python, "docs/audit/sewer_plans.py")
    run(python, "docs/audit/overflows.py")
    run(python, "docs/audit/tree_review.py")
    run(python, "docs/audit/traffic_inputs.py")
    run(python, "docs/audit/traffic_chart.py", "--check")
    run(python, "baseline.py", "--check")
    run(python, "envelopes.py", "--check")
    run(python, "site_checks.py", "--check")
    run(python, "capacity/build_capacity.py", "--check")
    run(python, "verify/build.py", "--check")
    run(python, "housing/build.py", "--check")
    run(python, "topo/build.py", "--check")
    run(python, "-m", "buses.report", "--check")
    run(python, "check_tasks.py")
    run(python, "check_review.py", "CAM-01", "examples/112-berkshire-area.json")
    if args.viewer:
        run(python, "docs/audit/landmarks.py")
        run(python, "buildings/build.py", "--check")
        run("node", "docs/audit/traffic-rates.mjs")
        run("node", "docs/audit/bike_review.mjs")
        run("node", "docs/audit/river_review.mjs")
        for script in ("grid/atlas.js", "examples/berkshire/block.js", "verify/review.js", "housing/app.js",
                       "postcards/studio.mjs", "trees/finder.mjs", "topo/app.mjs", "topo/cog.mjs",
                       "buildings/app.mjs"):
            run("node", "--check", script)
        run("node", "postcards/build.mjs", "--check")
        run(python, "trees/build.py", "--check")
        folders = ("viewer", "viewer/higher-ed", "parking", "traffic", "bikes", "river", "journey/central", "tour", "tour/people", "tour/then", "tour/stata",
                   "postcards", "trees", "grid", "shadow", "addresses", "evidence", "topo", "buildings", "buses")
        tests = sorted(p.relative_to(ROOT) for folder in folders for p in (ROOT / folder).glob("*.test.mjs"))
        for script in ("lots/app.js", "lots/map.js", "capacity/app.js", "parking/app.js", "traffic/app.js", "buses/app.js"):
            run("node", "--check", script)
        workbooks = sorted(p.relative_to(ROOT) for p in (ROOT / "lots").glob("test_*.cjs"))
        run("node", "--test", *map(str, workbooks), "capacity/model.test.cjs")
        run("node", "--test", *map(str, tests), "viewer/test-streetlinks.mjs")
        run("node", "--test", "examples/may-lawn-curb/test-checker.mjs")
        run("node", "--test", "examples/walkable-city/core.test.mjs")
        run("node", "--test", "shadow/engine.test.cjs", "shadow/map.test.cjs", "shadow/neighbors.test.cjs")
        run("node", "viewer/coverage.cjs", "--check")
    print("Open Cambridge checks passed.")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode)
