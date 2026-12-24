"""Bundle the two locations with the walk's pinned Three.js and local assets."""
from pathlib import Path
import hashlib
import re
import subprocess

here = Path(__file__).resolve().parent
viewer = here.parent
dest = viewer.parent/'campus'
def stamp(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]

def build():
    bundle = dest/'campus.js'
    subprocess.run([viewer/'node_modules/.bin/esbuild','view.mjs','--bundle','--minify',
                    '--platform=browser','--outfile='+str(bundle)], cwd=here, check=True)
    script = bundle.read_text()
    for place in ['harvard','mit']:
        script = script.replace('@@'+place+'@@',stamp(dest/(place+'.dat')))
    bundle.write_text(script)
    html = dest/'index.html'
    source = html.read_text()
    for name in ['campus.js', 'campus.css']:
        source = re.sub(re.escape(name)+r'(?:\?v=[\da-f]+)?',name+'?v='+stamp(dest/name),source)
    html.write_text(source)

if __name__ == '__main__':
    build()
