#!/usr/bin/env python3
"""Model a Cambridge building from public records. Two commands, with one human or AI step between them.

python building-models/model.py start https://www.cambridgema.gov/propertydatabase/20144
      gathers photos, sketch, laser and footprint, measures the roof, drafts spec.json
(read the photo into readings.json, see READING.md, then: batch.py apply readings.json --model ID --thinking LEVEL. Or edit spec.json by hand, see SPEC.md)
python building-models/model.py finish building-models/work/9544
      solves the photo camera, builds the GLB, draws comparisons, scores against the laser, packages
python building-models/model.py save building-models/work/9544 [--with-build] [--model ID --thinking LEVEL | --by-hand]
      (the flags say who wrote or changed spec.json, if apply did not already record it)
      writes building-models/specs/9544.json, the small file to share in a pull request
python building-models/model.py rebuild building-models/specs/9544.json [--reuse | --assessor-dir DIR]
      gathers the sources again and rebuilds the model from a shared file
"""

import argparse, contextlib, importlib, io, json, runpy, subprocess, sys, tempfile, time, traceback
from pathlib import Path
import identity, made

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
WORK = HERE / "work"


def run(name, *args):
    """Run one modeling script in-process with render.py installed so imports and views are reused."""
    import render

    t, out, failed = time.time(), io.StringIO(), False
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            render.install()
            if name == "solve":
                import solve as solve_mod

                if not solve_mod.get_config().enabled:
                    render.remember_camera(Path(args[0]))
            if name == "apply":
                was, sys.argv = sys.argv, ["apply.py", *map(str, args)]
                try:
                    runpy.run_path(str(HERE / "apply.py"), run_name="__main__")
                finally:
                    sys.argv = was
            else:
                importlib.import_module(name).main(*args)
        except SystemExit as e:
            failed = e.code not in (None, 0)
            if isinstance(e.code, str):
                print(e.code)
        except Exception:
            failed = True
            traceback.print_exc()
    text = out.getvalue().strip()
    if failed:
        raise SystemExit(f"{name}.py stopped:\n{text}" if text else f"{name}.py stopped.")
    return f"{text}\n[{name} {time.time() - t:.1f} s]\n" if text else f"[{name} {time.time() - t:.1f} s]\n"


def step(name, *args):
    t = time.time()
    r = subprocess.run([sys.executable, str(HERE / f"{name}.py"), *map(str, args)])
    if r.returncode:
        sys.exit(f"{name}.py stopped; fix the message above and run again.")
    print(f"[{name} {time.time() - t:.1f} s]\n", flush=True)


def gather(target, assessor_dir, saved=None, property_id=None):
    WORK.mkdir(exist_ok=True)
    # Inspect only this request's output. A concurrent job may have just
    # written another row, and a failed comparison must leave local work alone.
    with tempfile.TemporaryDirectory(dir=WORK) as staging:
        local = ("--assessor-dir", assessor_dir) if assessor_dir else ()
        if property_id:
            local += ("--property-id", property_id)
        if saved is not None:
            record = Path(staging) / "record.json"
            record.write_text(json.dumps(saved))
            local += ("--record", record)
        step("gather", target, "--repo", REPO, "--out", staging, *local)
        (facts_file,) = Path(staging).glob("*/facts.json")
        facts = json.loads(facts_file.read_text())
        source = identity.source_rows(REPO)
        identity.require_row(facts, source)
        if saved is not None:
            identity.require_sources(saved, facts, source)
        d = WORK / str(facts["row"])
        if d.exists():
            sys.exit(f"{d} exists. Move it first or use rebuild --reuse for the same sources.")
        facts_file.parent.rename(d)
    print(f"Sources in {d}")
    return d


def start(target, assessor_dir=None, property_id=None):
    d = gather(target, assessor_dir, property_id=property_id)
    print(run("survey", d), flush=True)
    print(run("draft", d), flush=True)
    if json.loads((d / "facts.json").read_text())["photos"]:
        print(run("sheet", d), flush=True)
        print(f"Next: read {d}/read.png as READING.md explains, or edit {d}/spec.json by hand")
    else:
        print(f"No assessment photo. Check {d}/spec.json by hand.")
    return d


def finish(d):
    for s in ("solve", "build", "look", "panes", "drape", "paint", "check", "gate", "pack"):
        print(run(s, d), flush=True)
    print(f"Review {d}/drape.png, {d}/paint.png, {d}/windows.png, {d}/compare.png and {d}/views.png")


def main(a):
    who, a = made.flags(a)
    if len(a) < 2 or a[0] not in ("start", "finish", "save", "rebuild"):
        sys.exit(__doc__)
    parser = argparse.ArgumentParser(usage=__doc__)
    parser.add_argument("target")
    local = parser.add_mutually_exclusive_group()
    if a[0] in ("start", "rebuild"):
        local.add_argument("--assessor-dir")
    if a[0] == "start":
        parser.add_argument("--property-id")
    if a[0] == "save":
        parser.add_argument("--with-build", action="store_true", help="Embed build inputs and shape summary for rebuild.py")
    if a[0] == "rebuild":
        local.add_argument("--reuse", action="store_true")
    args = parser.parse_args(a[1:])
    if a[0] == "start":
        start(args.target, args.assessor_dir, args.property_id)
    elif a[0] == "finish":
        finish(Path(args.target))
    elif a[0] == "save":
        import pack

        d = Path(args.target)
        identity.require_row(json.loads((d / "facts.json").read_text()), identity.source_rows(REPO))
        reading, spec = d / "reading.json", d / "spec.json"
        if reading.exists() and reading.stat().st_mtime > spec.stat().st_mtime + 1:
            sys.exit(f"{reading} was changed after the last build, so the model doesn't have that change. Build it again, then save")
        made.sign(d, who)
        r = pack.record(d)
        if args.with_build:
            import rebuild

            r["build"] = rebuild.inputs(d)
            r["built"] = rebuild.size((d / "model.glb").read_bytes())
        for p in made.problems(r):
            print("Before sharing:", p)
        f = HERE / "specs" / f"{r['row']}.json"
        f.parent.mkdir(exist_ok=True)
        f.write_text(json.dumps(r, indent=1) + "\n")
        print(f"{f}: {f.stat().st_size // 1024} KB, no photos inside")
    else:
        r = json.loads(Path(args.target).read_text())
        source = identity.source_rows(REPO)
        identity.require_row(r, source)
        d = WORK / str(r["row"])
        if (d / "spec.json").exists() and json.load(open(d / "spec.json")) != r["spec"]:
            sys.exit(f"{d}/spec.json has different local edits. Move it first.")
        if args.reuse:
            facts = json.loads((d / "facts.json").read_text())
            identity.require_sources(r, facts, source)
            identity.require_local_photos(d, facts)
        else:
            accounts = r["sources"]["assessor"]
            pid = accounts[0]["url"].rsplit("/", 1)[-1] if len(accounts) == 1 else None
            d = gather(f"row:{r['row']}", args.assessor_dir, r, pid)
        (d / "spec.json").write_text(json.dumps(r["spec"], indent=1))
        made.restore(d, r["made_with"])
        print(run("survey", d), flush=True)
        finish(d)


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except (ValueError, FileNotFoundError) as error:
        sys.exit(str(error))
