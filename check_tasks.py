from pathlib import Path
import json,csv
tasks=list(csv.DictReader(open('data/pilot.csv')))
assert len(tasks)==20==len({r['parcel_globalid'] for r in tasks})
for row in tasks:
 p=Path('tasks')/(row['task']+'.md')
 js=json.loads(p.read_text().split('the file path.')[1])
 assert js['parcel_globalid']==row['parcel_globalid'] and js['field']==row['field']
 assert row['address'] in p.read_text()
print(len(list(Path('tasks').glob('*.md'))),'task downloads passed')
