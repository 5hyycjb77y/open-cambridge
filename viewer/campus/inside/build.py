"""Rebuild the indoor walk using the public pedestrian graph and dated city outlines."""
from pathlib import Path
import gzip
import hashlib
import json
import math
import subprocess
import tempfile

from shapely import LineString, box, get_parts, union_all
from shapely.geometry.polygon import orient
from shapely.ops import split

here = Path(__file__).resolve().parent
viewer = here.parents[1]
root = viewer.parent
out = root / 'campus'
rooms = {
    'm7': dict(width=20, length=20, corridorZ=0, openings=dict(east=3.6, west=2.4, north=3.6, south=3.6)),
    'm32': dict(width=46, length=11, corridorZ=0, openings=dict(east=3.6, west=3.6, north=0, south=3.6)),
    'm10': dict(width=24, length=9, corridorZ=-2.1, openings=dict(east=3.6, west=3.6, north=3.6, south=0)),
}


def prepare():
    plan = json.loads((here / 'routes.json').read_text())
    nodes = plan['nodes']
    x0, z0 = nodes['m7'][:2]
    x1, z1 = nodes['m8'][:2]
    yaw = math.atan2(z1-z0, x1-x0)
    c, s = math.cos(yaw), math.sin(yaw)

    def local(x, z):
        return [round(c*(x-x0)+s*(z-z0), 2), round(c*(z-z0)-s*(x-x0), 2)]

    for point in nodes.values():
        point[:2] = local(*point[:2])
    # Resolve sub-decimetre rounding at the door seams.
    for key in ['m7door', 'm3', 'm10', 'm4', 'm8']:
        nodes[key][1] = 0
    for key in ('m32c', 'm32d'):
        nodes[key][1] = nodes['m32'][1]
    for key in rooms:
        for a, b, _ in plan['edges']:
            if key in (a, b):
                p = nodes[b if key == a else a]
                if p[2] == 'main' and abs(p[0]-nodes[key][0]) < .15:
                    p[0] = nodes[key][0]

    east, north = plan['origin']
    plan['footprints'] = []
    sites = json.loads(gzip.decompress((root / 'walk/sites.dat').read_bytes()))
    foot = 1200/3937
    for bid, _, kind, parts, row, *_ in sites['B']:
        if kind != 'BLDG':
            continue
        for poly in parts:
            r = poly[0]
            x, z = local((r[0]/10+761000-east)*foot, (north-r[1]/10-2963000)*foot)
            if not (-170 < x < 990 and -470 < z < 300):
                continue
            rings = [[local((u/10+761000-east)*foot, (north-v/10-2963000)*foot)
                      for u, v in zip(r[::2], r[1::2])] for r in poly]
            plan['footprints'].append(dict(row=row, id=bid, rings=rings))

    # A shallow change of grade under Ames. The two sloping runs in the
    # pedestrian photo studies are interpreted, not surveyed elevations.
    x, z = nodes['t68e'][:2]
    a, b = nodes['t68x'][:2]
    u, v = nodes['t17s'][:2]
    theta = math.atan2(v-b, u-a)
    c1, s1 = math.cos(theta), math.sin(theta)
    distance = (u-x)*c1 + (v-z)*s1
    folds = [2.5, 15.5, distance-18, distance-3]
    plan['ramp'] = dict(start=[x, z], axis=[c1, s1], folds=folds, offset=-1.02)
    plan['rooms'] = rooms
    plan['levels'] = {}
    # Union estimated widths before tracing walls so even oblique T junctions
    # are open. Keep the entrance and three interior studies out of the extrusion.
    for level in sorted(set(n[2] for n in nodes.values())):
        runs, cuts = [], []
        for a, b, src in plan['edges']:
            p, q = nodes[a], nodes[b]
            if p[2] != level or q[2] != level or 'm7door' in [a, b]:
                continue
            width = 2.95 if level == 'lower' else 2.65 if src == 'bridge' else 3.6
            runs.append(LineString([p[:2], q[:2]]).buffer(width/2, cap_style='square'))
        if level == 'main':
            for key, room in rooms.items():
                x, z = nodes[key][:2]
                z -= room['corridorZ']
                w, d = room['width']/2, room['length']/2
                cuts.append(box(x-w, z-d, x+w, z+d))
            # The tall 6C atrium encloses a central infill. The four
            # circulation axes determine the court limits. Derive the opening
            # where the east passage meets it instead of guessing a door width.
            outer = box(188.23, 4, 218.64, 45.84)
            void = box(194.43, 10.22, 212.43, 39.62)
            cuts.append(outer)
        shell = union_all(runs, grid_size=.001).difference(union_all(cuts))
        walls, slabs = [], []
        for part in get_parts(shell):
            poly = orient(part.simplify(.015), 1)
            slab = []
            for ring in (poly.exterior, *poly.interiors):
                pts = [[round(x, 3), round(z, 3)] for x, z in ring.coords]
                slab.append(pts[:-1])
                for a, b in zip(pts, pts[1:]):
                    if any(r.boundary.buffer(.02).covers(LineString([a, b])) for r in cuts):
                        continue
                    walls.append(a+b)
            slabs.append(slab)
        if level == 'main':
            gaps = sorted(z for wall in walls for x, z in (wall[:2], wall[2:]) if abs(x - outer.bounds[2]) < .001 and 4 < z < 11)
            if len(gaps) != 2:
                raise ValueError("Check the east opening to 6C")
            plan['physics'] = dict(outer=outer.bounds, inner=void.bounds, gap=gaps)
            for rect in (outer, void):
                pts = list(rect.exterior.coords)
                for a, b in zip(pts, pts[1:]):
                    if a[0] == b[0] == outer.bounds[2]:
                        walls.extend([[a[0], outer.bounds[1], a[0], gaps[0]], [a[0], gaps[1], a[0], outer.bounds[3]]])
                    else:
                        walls.append(list(a+b))
        if level == 'lower':
            # Cut just the floor and ceiling across the ramp breakpoints.
            # These seams must never become walls or collision boundaries.
            pieces = [orient(p.simplify(.015), 1) for p in get_parts(shell)]
            for d in folds:
                seam = LineString([(x+c1*d-s1*t, z+s1*d+c1*t) for t in (-3, 10)])
                pieces = [piece for p in pieces for piece in get_parts(split(p, seam))]
            slabs = [[[[round(px, 3), round(pz, 3)] for px, pz in list(ring.coords)[:-1]]
                      for ring in (part.exterior, *part.interiors)]
                     for part in pieces]
        plan['levels'][level] = dict(walls=walls, slabs=slabs)
    return plan


def build():
    with (out / 'W15.svg').open('wb') as sheet:
        subprocess.run(['node', 'chapel-plan.mjs'], cwd=here, stdout=sheet, check=True)
    # Inject the derived plan at build time rather than checking in a second
    # version of the graph. Local source paths are relative to this module.
    with tempfile.TemporaryDirectory(dir=here) as temp:
        plan = Path(temp) / 'plan.json'
        plan.write_text(json.dumps(prepare(), separators=(',', ':')))
        subprocess.run(['node', 'check-geometry.mjs', str(plan)], cwd=here, check=True)
        bundle = out / 'inside.js'
        subprocess.run([viewer/'node_modules/.bin/esbuild', 'view.mjs', '--bundle', '--minify',
                        '--alias:indoor-plan='+str(plan), '--platform=browser',
                        '--outfile='+str(bundle)], cwd=here, check=True)
    notice = '\n\n'.join((viewer / name).read_text().strip() for name in ('THREE-LICENSE', 'EARCUT-LICENSE'))
    bundle.write_bytes(('/*! '+notice+' */\n').encode()+bundle.read_bytes())
    html = (here / 'inside.html').read_text()
    for path in [bundle, out / 'inside.css']:
        html = html.replace(path.name, path.name+'?v='+hashlib.sha256(path.read_bytes()).hexdigest()[:12])
    (out / 'inside.html').write_text(html)


if __name__ == '__main__':
    build()
