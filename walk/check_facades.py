"""Offline checks of the visual attributes for this edition of Open Cambridge."""
import argparse
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
FACADES = '0535194e6b1a447f325c9ef64176723f2fba944223e2120e230e2e50ab16cac3'
EVIDENCE = '3f9bd374d9b7eb75d83d750aa4639490fc4e6f8e63ed3326d3a84304d42e0d13'
BASELINE = '31f12ea72ceebeaacae356a7e755b7b11fe9997ba6cc849a917bef8f3a390e4b'


def verify(folder, features, models):
    if not __debug__:
        raise RuntimeError('Run the checker with Python assertions enabled.')
    def checked(name, digest):
        raw = (folder / name).read_bytes()
        assert sha256(raw).hexdigest() == digest, f'{name} changed'
        return json.loads(raw)
    hints = checked('facades.json', FACADES)
    evidence = checked('facade-evidence.json', EVIDENCE)
    assert set(hints) == set(evidence)
    assert len(hints) == 9576 and sum(int(k) in models for k in hints) == 9260
    assert [sum(v[j] is not None for v in hints.values()) for j in range(4)] == [7659,7636,7711,9492]
    assert [sum(v[j] is not None for v in evidence.values()) for j in range(3)] == [6075,7624,666]
    methods = Counter(v[3] for v in evidence.values())
    assert methods == {'single':7160,'address':307,'condo':1834,'shared':258,'consensus':17}
    baseline = {k:hints[k] for k in sorted(hints,key=int) if evidence[k][3]=='single'}
    assert sha256(json.dumps(baseline,separators=(',',':')).encode()).hexdigest() == BASELINE
    for k,(wall,style,stories,year) in hints.items():
        assert k.isdigit() and str(int(k))==k and features[int(k)][2]=='BLDG'
        assert wall in {None,'brick','clapboard','shingle','siding','stucco','concrete','stone','metal','glass'}
        assert style is None or re.fullmatch(r'[A-Z0-9 .&/-]+', style)
        assert stories is None or 0 < stories <= 50
        assert year is None or 1600 <= year <= 2026
        form,cover,levels,method = evidence[k]
        assert form in {None,'gable','hip','flat','shed','mansard','gambrel'}
        assert cover in {None,'asphalt','gravel','membrane','slate-clay','rolled','metal','tile','wood','composition'}
        if method=='condo':
            assert all(value is None for value in (wall,style,stories,form,cover))
            assert year is not None
        if levels is not None:
            assert method=='condo' and isinstance(levels,int) and 2 <= levels <= 30
            assert 8*levels <= features[int(k)][1] <= 13*levels+12
    print('Checked visual attributes', len(hints), 'including',len(baseline),'unchanged prior matches')
    return hints


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--buildings',type=Path, default=ROOT.parent/'buildings.json')
    parser.add_argument('--tiles',type=Path,default=ROOT/'tiles')
    parser.add_argument('--models',type=Path,default=ROOT/'tiles/models.csv')
    args=parser.parse_args()
    features={b[4]:b for b in json.loads(args.buildings.read_text())}
    with args.models.open(encoding='utf8',newline='') as stream:
        meshes={int(r['row']) for r in csv.DictReader(stream)}
    verify(args.tiles,features,meshes)
