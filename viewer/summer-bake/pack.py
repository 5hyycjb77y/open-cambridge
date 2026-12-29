"""Package the daylight and twilight volumes with 384 feet of overlap."""
from pathlib import Path
import gzip
import sys

scratch = Path(sys.argv[1])
def pack(source, folder, scale, planes):
    n, lines = 2304*scale, 1792*scale
    core, border = 256*scale, 32*scale
    src = (scratch / source).read_bytes()
    assert len(src) == n*lines*planes*4
    out = Path('walk') / folder
    out.mkdir(exist_ok=True)
    for j in range(7):
        for i in range(9):
            data = bytearray()
            for h in range(planes):
                for y in range(j*core-border, (j+1)*core+border):
                    row = (h*lines + max(0, min(lines-1, y)))*n*4
                    start = row + max(0, i*core-border)*4
                    end = row + min(n, (i+1)*core+border)*4
                    if i == 0:
                        data.extend(src[start:start+4]*border)
                    data.extend(src[start:end])
                    if i == 8:
                        data.extend(src[end-4:end]*border)
            assert len(data) == (core+2*border)**2*planes*4
            (out / f'{i}-{j}.bin').write_bytes(gzip.compress(data, compresslevel=6, mtime=0))

if len(sys.argv)==2 or sys.argv[2]=='day':
    pack('six.rgba','summer',1,18)
    Path('walk/summer/coverage.json').write_bytes((scratch / 'coverage.json').read_bytes())
if len(sys.argv)==2 or sys.argv[2]=='twilight':
    pack('twilight.rgba','twilight',2,5)
