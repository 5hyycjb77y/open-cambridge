#!/usr/bin/env python3
"""Verify that render.py matches the reference functions bit for bit.

    python building-models/test_render.py                         synthetic scenes and camera cache
    python building-models/test_render.py work/9544 [...]         also check built work folders (read-only)
"""

import json
from pathlib import Path
import pickle
import sys
import tempfile
import unittest

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check
import look
import render
import solve

COLORS = dict(wall="#8b8c7f", roof="#706f6e", ground="#7e8a70")


def _refs():
    return (
        render._ORIG.get("raster", look.raster),
        render._ORIG.get("top", check.top),
        render._ORIG.get("project", solve.project),
        render._ORIG.get("camera", getattr(solve.camera, "plain", solve.camera)),
    )


def same(a, b, what):
    a, b = (v if isinstance(v, tuple) else (v,) for v in (a, b))
    for x, y in zip(a, b, strict=True):
        assert x.dtype == y.dtype and np.array_equal(x, y), what


def scene(seed):
    """Touching, overlapping and duplicate boxes plus slivers, on a slab wider than the frame."""
    import trimesh

    r = np.random.default_rng(seed)
    out = [("ground", "ground", "laser", trimesh.creation.box((300, 300, 1)))]
    for i in range(25):
        size = r.choice([0.05, 0.3, 2, 12, 30], 3)
        m = trimesh.creation.box(size)
        m.apply_translation(np.round(r.uniform(-15, 15, 3)) + [0, 0, 12])
        out += [(f"{i} {k}", "wall" if i % 2 else "roof", "photo", m) for k in range(1 + (i % 5 == 0))]
    return [(n, m, s, np.array(q.vertices), np.array(q.faces)) for n, m, s, q in out]


def compare(P, colors, cam, points, name):
    ref_raster, ref_top, _, _ = _refs()
    shots = [(None, v, (700, 500)) for v in look.views(P).values()] + ([(cam, None, tuple(cam["size"]))] if cam else [])
    for c, v, size in shots:
        same(ref_raster(P, colors, c, v, size, depth=True), render.raster(P, colors, c, v, size, depth=True), f"{name}: image differs")
        same(ref_raster(P, colors, c, v, size), render.raster(P, colors, c, v, size), f"{name}: cached image differs")
    for n, _, _, V, F in P:
        same(ref_top(V, F, points), render.top(V, F, points), f"{name}: heights over {n} differ")


class RenderParity(unittest.TestCase):
    def test_synthetic_scenes(self):
        for seed in range(3):
            with self.subTest(seed=seed):
                compare(scene(seed), COLORS, None, np.random.default_rng(seed).uniform(-20, 20, (500, 2)), f"scene {seed}")

    def test_empty_scene(self):
        ref_raster, _, _, _ = _refs()
        same(ref_raster([], COLORS, None, ((-60, 0, 20), (0, 0, 10), 1000), (80, 60), depth=True),
             render.raster([], COLORS, None, ((-60, 0, 20), (0, 0, 10), 1000), (80, 60), depth=True),
             "empty scene differs")

    def test_project_and_camera_cache(self):
        _, _, ref_project, ref_camera = _refs()
        c = np.array([1.6, 0.1, -0.1, -60, 5, 5.5, 1200.0])
        X = np.array([[0, -12, 0], [0, 12, 0], [0, -12, 20], [0, 12, 20], [0, 0, 32], [30, 12, 20], [-6, 3, 1.0]])
        c[:3] = solve.cv2.Rodrigues(np.array([[0, -1, 0], [0, 0, -1], [1, 0, 0]], float))[0][:, 0]
        uv, _ = ref_project(c, X, (1600, 1200))
        same(ref_project(c, X, (1600, 1200)), render.project(c, X, (1600, 1200)), "project differs")
        same(ref_project(c, X[0], (1600, 1200)), render.project(c, X[0], (1600, 1200)), "project differs for one point")
        marks = np.c_[uv.round(), X].tolist()
        ask = marks, [[*uv[0], *uv[2], 0, -12]], None, (1600, 1200), 0.0, (150, 180), (60,), 60
        want = ref_camera(*ask)
        prev_project, prev_camera = solve.project, solve.camera
        try:
            with tempfile.TemporaryDirectory() as d:
                solve.project = render.project
                solve.camera = ref_camera
                render.remember_camera(Path(d))
                for when in ("first", "cached"):
                    if when == "cached":
                        render.remember_camera(Path(d))
                    got = solve.camera(*ask)
                    same(want[:2], got[:2], f"camera differs ({when})")
                    self.assertEqual(want[2], got[2], f"camera cost differs ({when})")
                self.assertEqual(len(json.loads((Path(d) / "cameras.json").read_text())), 1)
                # The baseline pipeline and the first pass of edge fitting
                # explicitly disable lens distortion, even with many marks.
                for radial in (False, True, False):
                    got = solve.camera(*ask, use_k1=radial)
                    same(ref_camera(*ask, use_k1=radial)[:2], got[:2], "wrong lens mode in cache")
                    self.assertEqual(len(got[0]), 8 if radial else 7)
                self.assertEqual(len(json.loads((Path(d) / "cameras.json").read_text())), 2)
                same(ref_camera(*ask, eye=[40, 60])[:2], solve.camera(*ask, eye=[40, 60])[:2], "height range hit stale cache")
                moved = [[marks[0][0] + 9, *marks[0][1:]], *marks[1:]]
                self.assertFalse(np.array_equal(solve.camera(moved, *ask[1:])[0], want[0]), "moved mark hit stale cache")
        finally:
            solve.project, solve.camera = prev_project, prev_camera


def main(dirs):
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(RenderParity)
    res = unittest.TextTestRunner(verbosity=1).run(suite)
    if not res.wasSuccessful():
        sys.exit(1)
    for folder in dirs:
        d = Path(folder)
        K, P = pickle.loads((d / "parts.pkl").read_bytes()), np.load(d / "points.npy")
        cam = next(iter(json.loads((d / "solved.json").read_text())["cameras"].values()), None)
        compare(K["parts"], K["colors"], cam, P[P[:, 3] == 6][:3000, :2], str(d))
    print(f"render.py matches the reference functions: 3 synthetic scenes, camera cache and {len(dirs)} work folders")


if __name__ == "__main__":
    main(sys.argv[1:])
