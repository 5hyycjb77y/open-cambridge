"""Aggregate local Boston wheels-on and wheels-off counts. See AIR-TRAFFIC.md."""
import csv
import io
import json
import sys
import zipfile
from pathlib import Path

def hourly(archive):
    counts = [[0, 0] for _ in range(24)]
    days = set()
    with zipfile.ZipFile(archive) as z:
        name, = [f for f in z.namelist() if f.lower().endswith('.csv')]
        with z.open(name) as raw:
            rows = csv.reader(io.TextIOWrapper(raw, encoding='utf-8-sig'))
            fields = next(rows)
            date, origin, dest, off, on, cancel, divert = map(fields.index, [
                'FlightDate', 'Origin', 'Dest', 'WheelsOff', 'WheelsOn', 'Cancelled', 'Diverted'])
            for row in rows:
                if row[origin] != 'BOS' and row[dest] != 'BOS':
                    continue
                if float(row[cancel]) or float(row[divert]):
                    continue
                days.add(row[date])
                departure = row[origin] == 'BOS'
                time = row[off if departure else on]
                if time:
                    counts[int(time) // 100 % 24][int(departure)] += 1
    expected = {f'2025-07-{n:02d}' for n in range(1, 32)}
    if days != expected:
        raise ValueError('Expected all 31 days of July 2025')
    return dict(days=len(days), hourly=counts)

if __name__ == '__main__':
    Path(__file__).with_suffix('.json').write_text(json.dumps(hourly(sys.argv[1])) + '\n')
