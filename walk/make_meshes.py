"""Convert the City's official 3D OBJ tiles to registered building meshes.

Run after buildings.py. Built with Python 3.13, NumPy 2.5.5 and Shapely 2.1.2.
Supply --buildings to use a buildings.json outside the repository root.
"""
import argparse, collections, csv, hashlib, io, json, math, struct, sys, urllib.request, zipfile
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import MultiPolygon, Polygon
from shapely.errors import GEOSException

ORIGIN = (761000, 2963000)
OBJ_ORIGIN = (731100, 2902900)
TEMPLATE = "https://cambmagisdata.blob.core.windows.net/camb3d/Camb3D_{}_2023_Bulding_Models_OBJ.zip"
ROOT = Path(__file__).resolve().parent
ELEVATIONS = ("BASE_ELEV", "ELEV_SL", "TOP_SL", "ELEV_GL", "TOP_GL")
TILES = sorted("C-1 C-2 C-3 D-1 D-2 D-3 E-1 E-2 E-3 E-4 F-2 F-3 F-4 G-3 G-4 H-3".split())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def ensure(path, url, expected):
    if not path.exists():
        with urllib.request.urlopen(url, timeout=100) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Source changed: {path.name}. Review the new archive first.")
        path.write_bytes(data)
    if digest(path) != expected:
        raise ValueError(f"Unexpected source checksum for {path}")


def parse_obj(data):
    # Preserve source topology, including distinct roof facets, wall faces and bases.
    v, f = [], []
    for line in data.splitlines():
        if line.startswith(b"v "):
            v.append(tuple(map(float, line.split()[1:4])))
        elif line.startswith(b"f "):
            tri = tuple(int(tok.split(b"/", 1)[0]) - 1 for tok in line.split()[1:])
            if len(tri) != 3:
                raise ValueError("Unexpected non-triangle in source")
            f.append(tri)
    if not v or not f:
        return None, None
    v = np.asarray(v)
    f = np.asarray(f, dtype=np.int32)
    if not np.isfinite(v).all() or f.min() < 0 or f.max() >= len(v):
        raise ValueError("Invalid coordinate or index")
    v[:, :2] += np.subtract(OBJ_ORIGIN, ORIGIN)
    return v, f


def projection(v, f):
    # The full union, including concavities and holes. Exclude vertical triangles.
    tri = v[f, :2]
    a, b = tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    tri = tri[np.abs(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]) > .00001]
    if not len(tri):
        return None
    return sh.union_all(sh.polygons(np.round(tri, 3)))


def shape_of(parts):
    pp = [[np.asarray(r).reshape(-1, 2) - ORIGIN for r in poly] for poly in parts]
    return MultiPolygon([Polygon(p[0], p[1:]) for p in pp])


def elevations(archive):
    """City elevation fields by source row, from the archive buildings.py pins."""
    sys.path.insert(0, str(ROOT.parent/'vendor'))
    import shapefile
    with shapefile.Reader(str(archive)) as reader:
        return {rec.oid+1:tuple(rec[k] for k in ELEVATIONS)
                for rec in reader.iterRecords(fields=list(ELEVATIONS))}


def shared_peaks(data, geometries, tree, levels):
    """Rows whose five elevation values all repeat on a footprint within one foot.

    The City layer often gives every part of a connected complex one set of values.
    Its peak then describes the tallest part, so it cannot rule out a lower model.
    """
    a, b = tree.query(geometries, predicate='dwithin', distance=1)
    return {data[i][4] for i, j in zip(a, b)
            if i != j and data[i][1] and levels[data[i][4]] == levels[data[j][4]]}


def peak_check(height, top, shared):
    """Compare a model with the mapped peak: agrees, shared (keep and flag) or conflict."""
    if not top or abs(height - top) <= max(14, .30 * top):
        return 'agrees'
    return 'shared' if shared and height < top else 'conflict'


def evaluate(path, data, geometries, tree, shared, stats):
    tile = path.stem
    with zipfile.ZipFile(path) as z:
        objects = {n.split('/')[1].removesuffix('_OBJ'):n for n in z.namelist() if n.endswith('.obj')}
        reader = csv.DictReader(io.TextIOWrapper(z.open("catalog/catalog.csv"), encoding="utf-8-sig"))
        for meta in reader:
            stats["source_models"] += 1
            mid = meta['Model_ID']
            if mid not in objects:
                stats['unresolved_filename'] += 1
                continue
            # Some ancillary extrusions extend to an arbitrary Z of -10 feet.
            if not meta["Ground_Elev_Ft"].strip():
                stats['missing_ground'] += 1
                continue
            if 'Warehouse' in meta['Model_Credit'] or 'BPDA' in meta['Model_Credit']:
                stats['external_credit'] += 1
                continue
            ground = float(meta['Ground_Elev_Ft'])
            if not math.isfinite(ground):
                raise ValueError(f"Ground not finite: {mid}")
            v, f = parse_obj(z.read(objects[mid]))
            if v is None or v[:,2].max() <= ground+1.0 or np.ptp(v[:,2]) < 1:
                stats['invalid_height'] += 1
                continue
            try:
                base = projection(v,f)
                if base is None or base.area < 4 or not base.is_valid:
                    stats['invalid_projection'] += 1
                    continue
                subset = tree.query(base)
                if not len(subset):
                    stats['outside'] += 1
                    continue
                candidates = geometries[subset]
                area = sh.area(sh.intersection(base, candidates))
                overlap = area / (base.area + sh.area(candidates) - area)
            except GEOSException:
                stats['invalid_projection'] += 1
                continue
            best = int(np.argmax(overlap))
            index = int(subset[best])
            bid, top, kind, _, row = data[index]
            named = meta['Building_ID'].strip()
            iou = float(overlap[best])
            if named and named != bid:
                stats['id_conflict'] += 1
                continue
            if iou < (.65 if named else .85):
                stats['weak_alignment'] += 1
                continue
            if sum(overlap >= .5) != 1:
                stats['ambiguous_overlap'] += 1
                continue
            gap = base.centroid.distance(geometries[index].centroid)
            height = v[:,2].max() - ground
            peak = peak_check(height, top, row in shared)
            if peak == 'conflict':
                stats['peak_conflict'] += 1
                continue
            if gap > max(8, .10 * math.sqrt(geometries[index].area)):
                stats['centroid_conflict'] += 1
                continue
            info = dict(row=row,building_id=bid,tile=tile,model_id=mid,date=meta['Model_Date'],
                        method="id+overlap" if named else "overlap",iou=round(iou,5),centroid_gap_ft=round(gap,3),
                        ground_ft=round(ground,4),peak_above_ground_ft=round(float(height),3),
                        footprint_peak_ft=top,credit=meta['Model_Credit'],source=meta['Model_Source'])
            # A model that agrees with the mapped peak always wins over one that does not.
            yield row, (int(peak == 'agrees'),int(bool(named)),iou,meta['Model_Date'],mid), info, v, f, ground


def write_tiles(folder, winners, stats):
    folder.mkdir(parents=True,exist_ok=True)
    all_info = []
    records = []
    for tile in TILES:
        values = [value for _,value in sorted(winners.items()) if value[1]['tile']==tile]
        if not values:
            continue
        out = folder / (tile+'.bin')
        low = np.array([np.inf,np.inf])
        high = -low
        with out.open('wb') as fh:
            fh.write(struct.pack('<I', len(values)))
            for rank, info, v, f, ground in values:
                stats['vertices'] += len(v)
                stats['triangles'] += len(f)
                stats[info['method']] += 1
                stats['shared_peak'] += int(peak_check(info['peak_above_ground_ft'], info['footprint_peak_ft'], True) == 'shared')
                all_info.append(info)
                v = v.astype('<f4')
                low = np.minimum(low, v[:,:2].min(axis=0))
                high = np.maximum(high, v[:,:2].max(axis=0))
                fh.write(struct.pack('<IfII', info['row'],ground,len(v),len(f)))
                fh.write(v.tobytes())
                fh.write(f.astype('<u4').tobytes())
        records.append(dict(id=tile,file=out.name,bbox=[math.floor(x) for x in low]+[math.ceil(x) for x in high],
                            count=len(values),bytes=out.stat().st_size,sha256=digest(out)))
    with (folder/'models.csv').open('w',encoding='utf8',newline='') as stream:
        w = csv.DictWriter(stream,fieldnames=list(all_info[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(all_info)
    stats['matched'] = len(winners)
    stats['bytes'] = sum(p['bytes'] for p in records)
    out = dict(version=1,origin=list(ORIGIN),tiles=records,stats=dict(sorted(stats.items())))
    (folder/'index.json').write_text(json.dumps(out,indent=2)+'\n')
    print(dict(stats))


def main():
    sys.path.insert(0, str(ROOT.parent))
    from buildings import BUILDINGS, get_archive
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--buildings',type=Path,default=ROOT.parent/'buildings.json')
    parser.add_argument('--output',type=Path,default=ROOT/'tiles')
    parser.add_argument('--cache',type=Path,default=ROOT.parent/'vendor/mesh-cache')
    args = parser.parse_args()
    pins = json.loads((ROOT/'mesh_sources.json').read_text())
    if digest(args.buildings) != pins['buildings_sha256']:
        raise ValueError('Unexpected buildings.json version. Verify footprint date and row mapping.')
    args.cache.mkdir(parents=True,exist_ok=True)
    data = json.loads(args.buildings.read_text())
    geoms = np.asarray([shape_of(b[3]) for b in data],dtype=object)
    tree = sh.STRtree(geoms)
    shared = shared_peaks(data,geoms,tree,elevations(get_archive(BUILDINGS)))
    stats = collections.Counter()
    winners = {}
    for tile in TILES:
        path = args.cache/(tile+'.zip')
        ensure(path,TEMPLATE.format(tile),pins['tiles'][tile]['sha256'])
        for row,rank,info,v,f,ground in evaluate(path,data,geoms,tree,shared,stats):
            if row in winners:
                stats['same_footprint'] += 1
                if rank <= winners[row][0]:
                    continue
            winners[row] = (rank,info,v,f,ground)
        print(tile,len(winners),flush=True)
    write_tiles(args.output,winners,stats)


if __name__ == '__main__':
    main()
