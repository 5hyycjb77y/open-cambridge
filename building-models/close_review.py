#!/usr/bin/env python3
"""Rebuild chosen saved models from local surveys and queue close views for inspection.

    python building-models/close_review.py 123 456 --resume

Use only trusted local work folders. One row at a time. No edits to Walk,
saved records or coverage. Each JSON line is a review request or a hold.
When present, preview.overlaps indexes panes from zero in the delivered order.
Coincident glass is a hold. Check offset pairs against the photo and the wall
before deciding whether a second layer belongs there. preview.sealed names panes
inside closed wall cavities in the rebuilt model. preview.screened marks
near-total coverage of a packed pane by other faces for visual review.
"""

import argparse
from collections import Counter
import contextlib
import gzip
import hashlib
import io
import json
import os
import pickle
from pathlib import Path
import re
import struct
import sys
import time

import identity
import made
import model

HERE = Path(__file__).resolve().parent
RESULTS = """spec.json reader.json made.json solved.json parts.pkl gate.json check.json
             windows.json paint.json survey.json surfaces.json backs.json review.png compare.png views.png openings.png
             drape.png windows.png paint.png model.glb close-review.log""".split()


def read(path):
    return json.loads(path.read_text())


def digest(paths):
    h = hashlib.sha256()
    for file in paths:
        h.update(file.name.encode() + b"\0")
        with file.open("rb") as f:
            h.update(hashlib.file_digest(f, "sha256").digest())
    return h.hexdigest()


def sources(row, record, facts, source, d):
    if record["row"] != row:
        raise ValueError("The file name and saved row disagree.")
    identity.require_sources(record, facts, source)
    identity.require_local_photos(d, facts)
    if (d / "spec.json").exists() and read(d / "spec.json") != record["spec"]:
        raise ValueError("Keep the local edits. Reconcile the spec before rebuilding.")
    if (d / "reader.json").exists():
        reader, saved = read(d / "reader.json"), record["made_with"]
        signature = made.digest(json.dumps(record["spec"], sort_keys=True).encode())
        if (reader.get("reading") != saved.get("reading") or reader.get("edits", []) != saved.get("edits", [])
                or not (d / "spec.json").exists() or reader.get("spec") != signature):
            raise ValueError("Reconcile the local reader credits before rebuilding.")
    cameras = set(record["cameras"])
    if not cameras or cameras != set(record["spec"].get("photos", {})):
        raise ValueError("Missing or unplaced camera.")
    for name in cameras:
        file = name + ".png"
        photos = [p for p in record["sources"]["photos"] if p["file"] == file]
        if len(photos) != 1:
            raise ValueError(f"Check the source for {name}.")
        identity.require_photo_source(photos[0])
        if not re.fullmatch("[0-9a-f]{64}", photos[0].get("sha256", "")):
            raise ValueError(f"Check the original source checksum for {name}.")
        local = [p for p in facts["photos"] if p["file"] == file]
        if len(local) != 1 or not local[0].get("prepared_sha256") or local[0]["size"] != record["cameras"][name]["size"]:
            raise ValueError(f"Check the local image checksum and dimensions for {name}.")


def findings(gate, build, observed):
    reasons = list(gate["why"])
    if not gate["pass"] and not reasons:
        reasons.append("gate stopped")
    if not re.search(r"^\d+ parts, watertight True, \d+ triangles, loose pieces none$", build, re.M):
        reasons.append("check watertightness and loose parts")
    if not observed:
        reasons.append("no visible photo openings placed")
    if gate.get("buried") or gate.get("off_the_wall"):
        reasons.append("check missing or buried openings")
    return reasons


def pane_overlaps(data, count):
    """Inspect the actual Walk glass. Both layouts end in the same local rectangles."""
    if count < 2:
        return []
    pane = struct.Struct("<7f")
    panes = list(pane.iter_unpack(memoryview(data)[-count * pane.size:]))
    conflicts = []
    for i, (x, y, z, u, v, w, h) in enumerate(panes):
        for j in range(i + 1, count):
            a, b, c, du, dv, width, height = panes[j]
            # The normals are unit vectors. Check parallel panes on the
            # same side, not angled bay returns or opposite faces.
            if u * du + v * dv <= 0 or abs(u * dv - v * du) > .0001:
                continue
            dx, dy = a - x, b - y
            depth = abs(dx * u + dy * v)
            if depth > .26:
                continue
            across = abs(dx * v - dy * u)
            span = min(w, width, (w + width) / 2 - across)
            rise = min(z + h, c + height) - max(z, c)
            # Ignore touching edges and thin laps under the sash. An
            # offset layer may be a screen or storm window. Report it
            # for the photo review without treating it as coincident.
            if span > .1 and rise > .1:
                conflicts.append(dict(panes=[i, j], width_ft=round(span, 3), height_ft=round(rise, 3),
                                      depth_ft=round(depth, 4), coplanar=depth < .001))
    return conflicts


def screened_panes(data, entry):
    """Flag panes almost covered by nearby faces in a head-on view of the Walk pack."""
    if not entry["panes"]:
        return []
    import numpy as np
    from shapely import Polygon, box, union_all
    import walk_details

    def clip(points, limit, sign):
        # Clip in depth before projecting. A return can cross the plane
        # of the glass or recede beyond the part we want to inspect.
        result = []
        for i, b in enumerate(points):
            a = points[i - 1]
            da, db = sign * (a[2] - limit), sign * (b[2] - limit)
            if (da >= 0) != (db >= 0):
                result.append(a + (b - a) * (da / (da - db)))
            if db >= 0:
                result.append(b)
        return result

    vertices, faces = walk_details.geometry(data, entry)
    triangles = (vertices / walk_details.SCALE)[faces]
    low, high = triangles.min(axis=1), triangles.max(axis=1)
    panes = struct.Struct("<7f")
    tail = memoryview(data)[-entry["panes"] * panes.size:]
    # Ignore grid rounding at the glass and objects farther than a
    # deep reveal. Opaque doors can legitimately cover a kit opening.
    near, far = .007, .68
    hits = []
    for i, (x, y, z, u, v, w, h) in enumerate(panes.iter_unpack(tail)):
        dx, dy = abs(v) * w / 2 + abs(u) * far, abs(u) * w / 2 + abs(v) * far
        nearby = ((low[:, 0] < x + dx) & (high[:, 0] > x - dx)
                  & (low[:, 1] < y + dy) & (high[:, 1] > y - dy)
                  & (low[:, 2] < z + h) & (high[:, 2] > z))
        # Local coordinates across the pane, up and outward.
        local = (triangles[nearby] - [x, y, z]) @ [[-v, 0, u], [u, 0, v], [0, 1, 0]]
        front = ((local[:, :, 0].min(1) < w / 2) & (local[:, :, 0].max(1) > -w / 2)
                 & (local[:, :, 2].min(1) < far) & (local[:, :, 2].max(1) > near))
        patches = []
        for triangle in local[front]:
            points = clip(clip(triangle, near, 1), far, -1)
            if len(points) >= 3:
                shape = Polygon([(a, b) for a, b, _ in points])
                if shape.area > 1e-9:
                    patches.append(shape)
        if patches:
            # Opposite faces can project to nearly coincident edges.
            # Union on a grid 5,000 times finer than the packed vertices
            # so rounding noise cannot fill the space between trim boards.
            pane = box(-w / 2, 0, w / 2, h)
            mask = union_all(patches, grid_size=1e-6)
            fraction = pane.intersection(mask).area / pane.area
            if fraction > .90:
                hits.append(dict(pane=i, fraction=round(fraction, 5)))
    return hits


def sealed_glass(parts):
    """Find panes in window cuts that never reached the outside of a wall."""
    import numpy as np
    import trimesh
    from manifold3d import Error, Manifold, Mesh

    def solid(v, f):
        body = Manifold(Mesh(vert_properties=np.ascontiguousarray(v, dtype=np.float32),
                             tri_verts=np.ascontiguousarray(f, dtype=np.uint32)))
        if body.status() != Error.NoError:
            raise ValueError("Could not check glass inside a sealed cut.")
        return body

    panes = [(n, v, f) for n, m, _, v, f in parts["parts"] if m == "glass"]
    if not panes:
        return []
    hits = []
    for name, _, _, v, f in parts["parts"]:
        if name not in parts["walls"] and name.rpartition(" on ")[0] not in parts["walls"]:
            continue
        # A recess joins the exterior shell. A sealed cut has a separate
        # inward-facing boundary, even if the whole wall is watertight.
        wall = trimesh.Trimesh(v, f, process=False)
        for shell in wall.split(only_watertight=False, repair=False):
            if not shell.is_watertight or not shell.is_winding_consistent or shell.volume >= 0:
                continue
            low, high = shell.bounds
            pocket = solid(shell.vertices, shell.faces[:, ::-1])
            for pane, vertices, faces in panes:
                if (vertices.min(axis=0) >= high).any() or (vertices.max(axis=0) <= low).any():
                    continue
                glass = solid(vertices, faces)
                shared = glass ^ pocket
                if shared.status() != Error.NoError or glass.volume() <= 0:
                    raise ValueError(f"Could not check {pane} against {name}.")
                # Allow for the back of the pane meeting the reveal. A
                # majority inside a sealed pocket needs individual review.
                fraction = shared.volume() / glass.volume()
                if fraction > .5:
                    hits.append(dict(wall=name, pane=pane, fraction=round(fraction, 3)))
    return hits


def rebuild(row, path, d, record, facts, fit_grid=False):
    from shorthand import expand
    import walk_details

    # Use the normal kit in process, including its camera, drape, roof and opening checks.
    log = io.StringIO()
    start = time.perf_counter()
    try:
        with contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
            model.main(["rebuild", str(path), "--reuse"])
            for stage in ("review", "backs"):
                print(model.run(stage, d))
    finally:
        (d / "close-review.log").write_text(log.getvalue())
    solved = read(d / "solved.json")
    if set(solved["cameras"]) != set(record["cameras"]):
        raise ValueError("Rebuilt camera list differs.")
    gate = read(d / "gate.json")
    visible = {p["name"] for p in expand(record["spec"], facts, solved["boxes"])}
    observed = Counter()
    for part in expand(record["spec"], facts):
        if part.get("hidden") or not part.get("px") or part.get("from") != "photo":
            continue
        if part["type"] not in ("door", "window"):
            continue
        if part["name"] in solved["boxes"] and part["name"] in visible:
            observed[part["type"]] += 1
    reasons = findings(gate, log.getvalue(), observed)
    if not record["gate"]["pass"]:
        reasons.append("review and save a corrected fit before packing")
    fit = {name: [record["cameras"][name]["median_px"], cam["median_px"]]
           for name, cam in solved["cameras"].items()}
    sizes = None
    if not reasons:
        try:
            data, entry = walk_details.pack(row, fit_grid=fit_grid)
        except ValueError as exc:
            reasons.append(str(exc))
        else:
            sizes = dict(bytes=len(data), gzip=len(gzip.compress(data, compresslevel=6, mtime=0)),
                         triangles=sum(g[2] for g in entry["groups"]), panes=entry["panes"], file=entry["file"])
            with (d / "parts.pkl").open("rb") as stream:
                sealed = sealed_glass(pickle.load(stream))
            if sealed:
                sizes["sealed"] = sealed
                reasons.append("glass inside a sealed wall cavity")
            screened = screened_panes(data, entry)
            if screened:
                sizes["screened"] = screened
            overlaps = pane_overlaps(data, entry["panes"])
            if overlaps:
                sizes["overlaps"] = overlaps
                if any(pair["coplanar"] for pair in overlaps):
                    reasons.append("overlapping panes on the same face")
    return dict(row=row, building_id=record["building_id"], lot=record["lot"],
                status="hold" if reasons else "inspect", reasons=reasons, gate=gate,
                camera_px=fit, measured=dict(observed), parts=read(d / "check.json")["parts_by_source"],
                rear=read(d / "backs.json"), preview=sizes,
                stages_s={k: float(v) for k, v in re.findall(r"^\[(\w+) ([\d.]+) s\]$", log.getvalue(), re.M)},
                total_s=round(time.perf_counter() - start, 3))


def review(row, source, looks, kit, resume, fit_grid=False):
    path, d = HERE / "specs" / f"{row}.json", HERE / "work" / str(row)
    record, facts = read(path), read(d / "facts.json")
    sources(row, record, facts, source, d)
    look = looks.get(str(row))
    if not look or look[0] != record["building_id"]:
        raise ValueError("Check the base shape in walk/house-models first.")
    inputs = [path, d / "facts.json", d / "points.npy"]
    if (d / "mesh.npz").exists():
        inputs.append(d / "mesh.npz")
    key = [kit, look, digest(inputs), os.environ.get("ALIGN_MODE"), fit_grid]
    checkpoint = d / "close-review.json"
    products = [d / name for name in RESULTS]
    if resume and checkpoint.is_file() and all(p.is_file() for p in products):
        cache = read(checkpoint)
        if cache.get("inputs") == key and cache.get("outputs") == digest(products):
            return dict(cache["result"], resumed=True)
    checkpoint.unlink(missing_ok=True)
    result = rebuild(row, path, d, record, facts, fit_grid=fit_grid)
    tmp = checkpoint.with_suffix(".tmp")
    tmp.write_text(json.dumps(dict(inputs=key, outputs=digest(products), result=result), indent=1) + "\n")
    tmp.replace(checkpoint)
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rows", nargs="+", type=int)
    parser.add_argument("--resume", action="store_true", help="Reuse matching local checks including holds.")
    parser.add_argument("--fit-grid", action="store_true", help="Test the optional grid fit without writing to Walk.")
    args = parser.parse_args(argv)
    for name in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "MKL_NUM_THREADS"):
        os.environ[name] = "1"
    import cv2
    cv2.setNumThreads(1)
    source = identity.source_rows()
    looks = read(HERE.parent / "walk/house-models/index.json")["rows"]
    scripts = sorted(p for p in HERE.glob("*.py") if not p.name.startswith("test_"))
    kit = digest([*scripts, HERE / "requirements.txt", HERE / "photo-sources.json"])
    failed = False
    for row in dict.fromkeys(args.rows):
        try:
            result = review(row, source, looks, kit, args.resume, args.fit_grid)
        except (Exception, SystemExit) as error:
            result = dict(row=row, status="error", reason=str(error))
        print(json.dumps(result), flush=True)
        failed |= result["status"] != "inspect"
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
