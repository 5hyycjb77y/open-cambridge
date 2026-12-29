"""Refresh the 2025 Cambridge time-of-day weights using aggregate queries only."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

YEAR = 2025


def grouped(dataset, agency, offline):
    field = 'primaryagency,' if agency else ''
    query = (f"select {field}date_extract_hh(datetimereceived) as hour,count(*) "
             f"where datetimereceived between '{YEAR}-01-01T00:00:00' and '{YEAR}-12-31T23:59:59' "
             f"group by {field}date_extract_hh(datetimereceived) order by {field}hour")
    url = f'https://data.cambridgema.gov/resource/{dataset}.json?' + urlencode({'$query': query})
    print(url)
    if offline:
        return json.loads(offline.read_text())
    with urlopen(url, timeout=60) as source:
        return json.load(source)


def series(rows, agency=None):
    result = [None] * 24
    for row in rows:
        if row.get('primaryagency') != agency:
            continue
        h, count = int(row['hour']), int(row['count'])
        if not (0 <= h < 24 and result[h] is None and count >= 0):
            raise ValueError('Invalid or duplicate hour')
        result[h] = count
    if None in result:
        raise ValueError('Incomplete hourly data')
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--medical', type=Path)
    parser.add_argument('--cad', type=Path)
    args = parser.parse_args()
    medical = grouped('4hgq-4f2b', False, args.medical)
    cad = grouped('ppai-cur6', True, args.cad)
    data = dict(year=YEAR, ambulance=series(medical), fire=series(cad, 'F'), police=series(cad, 'P'))
    Path(__file__).with_suffix('.json').write_text(json.dumps(data) + '\n')
