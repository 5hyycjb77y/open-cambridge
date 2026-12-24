"""Build the review copy with all runtime assets embedded, from the repository root."""
from pathlib import Path
import subprocess,sys,base64,json
d=Path(__file__).resolve().parent
repo=d.parent
def data(p,kind):
    return 'data:'+kind+';base64,'+base64.b64encode((d/p).read_bytes()).decode()
assets={'sky':data('stata/sky.jpg','image/jpeg')}
for folder in ['stata','harvard','hampshire','.']:
    for file in sorted((d/folder).iterdir()):
        if file.suffix in ('.jpg','.webp'):
            assets[file.stem]=data(file,'image/jpeg' if file.suffix=='.jpg' else 'image/webp')
assets['harvard-archive']=data('../journey/harvard-archive.jpg','image/jpeg')
for photo in sorted((d/'photos').glob('*.webp')):
    assets[photo.stem]=data(photo,'image/webp')
for car in ['evsedan24','suv90','fastback24']:
    assets[car]=data('traffic/'+car+'.glb','model/gltf-binary')
js=subprocess.check_output([str(repo/'viewer/node_modules/.bin/esbuild'),str(d/'player.mjs'),'--bundle','--minify','--format=iife','--target=es2022']).decode()
license='\n'.join((repo/name).read_text() for name in
                  ['LICENSE','viewer/THREE-LICENSE','viewer/EARCUT-LICENSE','tour/MESHOPT-LICENSE'])
template=(d/'template.html').read_text()
if sys.argv[1]=='--site':
    (d/'player.js').write_text('/*!\n'+license+'\n*/\n'+js)
    (d/'index.html').write_text(template)
else:
    html=template.replace('<script src="./player.js"></script>','<!--\n'+license+'\n-->\n<script>globalThis.OC_ASSETS='+json.dumps(assets)+';'+js+'</script>')
    html=html.replace('href="../','href="https://burhanazeem.github.io/open-cambridge/')
    html=html.replace('href="./watch.mp4"','href="https://burhanazeem.github.io/open-cambridge/tour/watch.mp4"').replace('▶ Watch film · 68 s','▶ Watch film online · 68 s')
    Path(sys.argv[1]).write_text(html)
