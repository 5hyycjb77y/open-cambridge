"""Bundle the Open Cambridge walk after atlas.py and the three municipal imports."""
import base64,csv,gzip,json,subprocess,hashlib
from pathlib import Path
import re

from layers.observations import exteriors

root=Path(__file__).parent.resolve()
viewer=root/'viewer'
output=root/'walk'


def walk_notes(notes, styles):
    """Only the generated Walk files combine observations and illustration."""
    packed = {}
    for key, style in styles.items():
        if (key not in notes or style.get("name") != notes[key]["name"]
                or style.keys() - {"name", "material", "wall", "trim", "accent"}
                or ("material" in style and style["material"] not in ("brick", "wood", "stucco", "stone", "metal", "glass"))
                or not all(re.fullmatch(r"#[a-fA-F0-9]{6}", style[k])
                           for k in ("wall", "trim", "accent") if k in style)):
            raise ValueError(f"Recheck landmark style at {key}")
    for key, note in notes.items():
        packed[str(key)] = dict(sorted((note | styles.get(key, {})).items()))
    return packed


def neighbors(output):
    """Towns past the city line that Walk can draw as scenery. Each has its own file in neighbors/."""
    towns = []
    for config in sorted((output.parent/'neighbors').glob('*.json')):
        found = [output/'neighbors'/(config.stem + end) for end in ('.json.gz', '-ground.webp')]
        data, picture = ['walk/neighbors/%s?v=%s' % (f.name, hashlib.sha256(f.read_bytes()).hexdigest()[:12]) for f in found]
        near = json.loads(gzip.decompress(found[0].read_bytes()))['near']
        town = json.loads(config.read_text())
        towns.append({'name': town['name'], 'across': town.get('across', False), 'near': near, 'data': data, 'picture': picture})
    return towns

def main():
    if not (root / "atlas.b64").is_file():
        raise SystemExit("Missing atlas.b64. Follow README.md → Rebuild the snapshot. "
                         "Run build.py, buildings.py and atlas.py before street_build.py.")
    atlas=json.loads(gzip.decompress(base64.b64decode((root/'atlas.b64').read_bytes())))
    models={int(r['row']):[r['date'],round(float(r['iou'])*100,1),r['method'],r['tile'],float(r['peak_above_ground_ft'])] for r in csv.DictReader((output/'tiles/models.csv').open())}
    facades=json.loads((output/'tiles/facades.json').read_text()) if (output/'tiles/facades.json').is_file() else {}
    evidence=json.loads((output/'tiles/facade-evidence.json').read_text())
    snapshot = json.loads((root/'layers/catalog.json').read_text())['snapshot']
    identities = {b[4]: (b[0], atlas['p'][b[5][0][0]][16] if b[5] else '')
                  for b in atlas['b'] if b[2] == 'BLDG'}
    notes = exteriors(root/'data/exterior-observations.json', snapshot, identities)
    styles = json.loads((viewer/'landmark-styles.json').read_text())
    reviews = walk_notes(notes, {int(k): v for k, v in styles.items()})
    (output/'tiles/observations.json').write_text(json.dumps(reviews, indent=2, sort_keys=True) + '\n')
    parcels=[[p[2],p[1],p[16],p[10]/10,p[11]/10,p[3],p[7],p[5],p[12],p[4]] for p in atlas['p']]
    for b in atlas['b']:
        b.extend([models.get(b[4]),facades.get(str(b[4])),evidence.get(str(b[4])),reviews.get(str(b[4]))])
    data=dict(P=parcels,B=atlas['b'],water=atlas['w'])
    (output/'sites.dat').write_bytes(gzip.compress(json.dumps(data,separators=(',',':'),ensure_ascii=False).encode(),compresslevel=6,mtime=0))
    def bundle_worker(name, notices, *flags):
        worker = output/name
        subprocess.run([str(viewer/'node_modules/.bin/esbuild'), name, '--minify',
                        '--bundle', '--platform=browser', *flags, '--outfile=' + str(worker)], cwd=viewer, check=True)
        notice = '\n\n'.join((viewer/license).read_text().strip() for license in notices)
        worker.write_bytes(('/*! ' + notice + ' */\n').encode() + worker.read_bytes())
        return hashlib.sha256(worker.read_bytes()).hexdigest()[:12]

    ground_version = bundle_worker('ground-worker.js', ['THREE-LICENSE'], '--alias:three=three/src/Three.Core.js')
    worker_version = bundle_worker('tree-worker.js', ['THREE-LICENSE'])
    finish_version = bundle_worker('finish-worker.js', ['THREE-LICENSE'], '--alias:three=three/src/Three.Core.js')
    stata_version = bundle_worker('stata-worker.js', ['THREE-LICENSE'], '--alias:three=three/src/Three.Core.js')
    # Only numerical Three classes are needed to generate mesh buffers.
    buildings_version = bundle_worker('building-worker.js', ['THREE-LICENSE', 'EARCUT-LICENSE'],
                                      '--alias:three=three/src/Three.Core.js')
    # Reuse the two existing Carleton studies at the Kendall station without
    # loading the whole river inventory inland or duplicating their heights.
    bank = json.loads((output/'memorial-buildings.json').read_bytes())
    carleton = [b for b in bank if b[0] in (18211, 18213)]
    # Walk already has the registered tile meshes. Keep the exceptions
    # (extrusions and reviewed studies) intact and reference the rest by row.
    compact = [b[:5]+[None, None, b[7]] if b[4] else b for b in bank]
    cache = gzip.compress(json.dumps(compact, separators=(',', ':')).encode(), compresslevel=6, mtime=0)
    (output/'waterfront.json.gz').write_bytes(cache)
    # In the illustration the older waterfront studies can have different
    # heights from the catalog. Keep their silhouettes on the horizon too.
    # Limit this to matching IDs with no registered survey mesh.
    missing = {b[4]: b[0] for b in atlas['b'] if not b[6]}
    peaks = [[b[0], max(b[5][2::3]) / 10] for b in bank if missing.get(b[0]) == b[7]]
    subprocess.run([str(viewer/'node_modules/.bin/esbuild'), 'walk.js', '--minify',
                    '--bundle', '--platform=browser', '--outfile=../walk/app.js',
                    '--define:OC_BANK_PEAKS=' + json.dumps(peaks),
                    '--define:OC_NEIGHBORS=' + json.dumps(neighbors(output), separators=(',', ':')),
                    '--define:OC_BANK_ROWS=' + json.dumps([b[0] for b in bank]),
                    '--define:OC_CARLETON=' + json.dumps(carleton, separators=(',', ':'))],
                   cwd=viewer, check=True)
    sites_version = hashlib.sha256((output/'sites.dat').read_bytes()).hexdigest()[:12]
    bundle=output/'app.js'
    # Retain Boston Drive's MIT notice in the distributed Walk bundle.
    license_text=(viewer/'BOSTON-DRIVE-LICENSE').read_text().strip()
    bundle.write_bytes(('/*! '+license_text+' */\n').encode()+bundle.read_bytes())
    bundle.write_bytes(bundle.read_bytes().replace(b'@@SITES@@',sites_version.encode())
        .replace(b'@@WORKER@@',worker_version.encode())
        .replace(b'@@GROUND@@',ground_version.encode())
        .replace(b'@@FINISH@@',finish_version.encode())
        .replace(b'@@STATA@@',stata_version.encode())
        .replace(b'@@WATERFRONT@@',hashlib.sha256(cache).hexdigest()[:12].encode())
        .replace(b'@@MEMORIAL@@',hashlib.sha256((output/'memorial-buildings.json').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@BUILDINGS@@',buildings_version.encode())
        .replace(b'@@PERMITS@@',hashlib.sha256((output/'permits.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@TREE_INVENTORY@@',hashlib.sha256((output/'tree-inventory.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@TREE_SHAPES@@',hashlib.sha256((output/'tree-shapes.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@YARD_TREES@@',hashlib.sha256((output/'yard-trees.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@SIDEWALKS@@',hashlib.sha256((output/'sidewalks.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@PAINT@@',hashlib.sha256((output/'neighborhood-paint.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@DAILY@@',hashlib.sha256((output/'daily-life.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@COMMUTE@@',hashlib.sha256((output/'commute-graph.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@ADDRESSES@@',hashlib.sha256((output/'addresses.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@BOSTON_DISTANCE@@',hashlib.sha256((output/'boston-distance.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@BOSTON_BASE@@',hashlib.sha256((output/'boston-distance.webp').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@BOSTON@@',hashlib.sha256((output/'boston.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@BOSTON_GROUND@@',hashlib.sha256((output/'boston-ground.webp').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@CHECKS@@',hashlib.sha256((output/'site-checks.json.gz').read_bytes()).hexdigest()[:12].encode())
        .replace(b'@@ENVELOPES@@',hashlib.sha256((output/'envelopes.json.gz').read_bytes()).hexdigest()[:12].encode()))
    v=hashlib.sha256((output/'app.js').read_bytes()).hexdigest()[:10]
    page = (viewer/'walk.html').read_text().replace('@@APP@@', 'walk/app.js?v=' + v)
    (root/'walk.html').write_text(page.replace('@@SITES@@', sites_version))
    subprocess.run([str(viewer/'node_modules/.bin/esbuild'),'traffic.js','--minify','--bundle','--platform=browser','--outfile=../walk/traffic.js'],cwd=viewer,check=True)
    bundle=output/'traffic.js'
    bundle.write_bytes(bundle.read_bytes().replace(b'@@SITES@@',sites_version.encode()))
    v=hashlib.sha256((output/'traffic.js').read_bytes()).hexdigest()[:10]
    for page in ('streets.html', 'central-traffic.html'):
        (root/page).write_text((viewer/page).read_text().replace('@@TRAFFIC@@','walk/traffic.js?v='+v))
    print(len(parcels),len(atlas['b']),len(models),len(facades))
if __name__=='__main__':main()
