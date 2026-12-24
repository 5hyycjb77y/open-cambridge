#!/usr/bin/env python3
"""Rebuild counts.json. Python 3.9+, Poppler pdftotext. No Python dependencies."""
from pathlib import Path
from hashlib import sha256
import argparse
import json
import re
import subprocess
import tempfile
import urllib.request

URL = 'https://www.cambridgema.gov/-/media/files/traffic/2023/hampshirest/counts/hampshirestreetcountsapril2023.pdf'
PROJECT = 'https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/hampshirestreetsafetyimprovementproject'
DIGEST = 'cc9f47ad6c03a7f6930181fb1ab44c0b5e5b28e04990adb28532bfb8478388b3'
LEGS = 'NESW'
CLASSES = dict(motor='Cars and Heavy Vehicles (Combined)', cars='Cars',
               heavy='Heavy Vehicles-Combined (Buses, Single-Unit Trucks, Articulated Trucks)',
               buses='Buses', single='Single-Unit Trucks', articulated='Articulated Trucks',
               bikes='Bicycles (on Roadway and Crosswalks)', peds='Pedestrians')
CROSS = dict(N=['E','W'], E=['S','N'], S=['W','E'], W=['N','S'])
# Independent checks from the city project page's April 2023 summary.
EXPECTED = {(7,9): [2512,42,665,511], (16,18): [2656,27,672,704]}


def check(ok, label):
    if not ok:
        raise ValueError(label)


def add(rows):
    return list(map(sum, zip(*rows)))


def clock(minutes):
    return f'{minutes//60:02}:{minutes%60:02}'


def table(page, key, first, pageno):
    label = f'PDF page {pageno} ({key})'
    main, peak = page.split('Peak Hour Analysis')
    main = [' '.join(x.split()) for x in main.splitlines()]
    peak = [' '.join(x.split()) for x in peak.splitlines()]
    check('Class: ' + CLASSES[key] in main, label + ' class')
    check('Count Date: Wednesday, April 26, 2023' in ' '.join(main), label + ' date')
    wide = key in ('bikes', 'peds')
    n = 7 if wide else 5
    header = ' '.join('Right Thru Left U-Turn ' + (
        ' '.join('CW-' + d + 'B' for d in CROSS[k]) + ' ' if wide else '') + 'Total' for k in LEGS) + ' Total'
    check('from North from East from South from West' in main and header in main, label + ' columns')
    rows, hourly = [], []
    for line in main:
        if re.match(r'^\d+:\d\d (AM|PM) ', line):
            t, am, *a = line.split()
            mins = first*60 + len(rows)*15
            check(t == f'{mins//60%12}:{mins%60:02}' and am == ('AM' if first<12 else 'PM'),
                  label + ' time index')
            row = list(map(int, a))
            check(len(row) == 4*n+1 and min(row) >= 0, label + ' row length')
            for i in range(0,4*n,n):
                check(sum(row[i:i+n-1]) == row[i+n-1], label + ' approach total')
            check(sum(row[n-1:4*n:n]) == row[-1], label + ' intersection total')
            rows.append(row)
        elif re.match(r'^Total \d', line):
            hourly.append(list(map(int, line.split()[1:])))
    check(len(rows) == 8 and hourly == [add(rows[:4]),add(rows[4:])], label + ' hours')
    grand = list(map(int,next(x for x in main if x.startswith('Grand Total ')).split()[2:]))
    check(add(rows) == grand, label + ' two-hour totals')
    exits = list(map(int,next(x for x in main if x.startswith('Exiting Leg Total ')).split()[3:]))
    # Right from N exits W; count a crosswalk movement against its own leg as in PDI.
    departed = [sum(grand[((j+1+i)%4)*n+i] for i in range(4)) +
                (sum(grand[j*n+4:j*n+6]) if wide else 0) for j in range(4)]
    check(exits == departed + [sum(departed)], label + ' outbound totals')
    hour = list(map(int,next(x for x in peak if x.startswith('Total Volume ')).split()[2:]))
    peak_at = next(x for x in peak if re.match(r'^\d+:\d\d (AM|PM) Prospect', x)).split()[0]
    h,m = map(int,peak_at.split(':'))
    i = (h-first%12)*4 + m//15
    check(0<=i<=4 and hour == add(rows[i:i+4]) and hour[-1] == max(add(rows[j:j+4])[-1] for j in range(5)),
          label + ' published peak hour')
    return [{k: row[j*n:(j+1)*n-1]+([] if wide else [0,0]) for j,k in enumerate(LEGS)} for row in rows]


def totals(legs):
    sums = {k:add([legs[leg][k] for leg in LEGS]) for k in CLASSES}
    return {**{k:sum(v) for k,v in sums.items()},'bikeRoad':sum(sums['bikes'][:4]),
            'bikeCross':sum(sums['bikes'][4:]),**dict(zip(('right','through','left','u'),sums['motor']))}


def extract(pdf):
    check(sha256(pdf.read_bytes()).hexdigest() == DIGEST, 'Expected April 2023 report checksum')
    pages = subprocess.run(['pdftotext','-layout',str(pdf),'-'],capture_output=True,check=True).stdout.decode().split('\f')
    check(len([x for x in pages if x.strip()]) == 17,'PDF page count')
    out = dict(date='2023-04-26', timezone='America/New_York', intervalMinutes=15,
               source=dict(url=URL,project=PROJECT,sha256=DIGEST,
                           attribution='Precision Data Industries, LLC for Toole Design, job 239241 A. City of Cambridge, MA.'),
               approaches=dict(N='Prospect Street',E='Hampshire Street',S='Prospect Street',W='Hampshire Street'),
               movements=['right','through','left','u','cross1','cross2'],crossDirections=CROSS,
               periods=[],intervals=[])
    for period, ((first,last),expected) in enumerate(EXPECTED.items()):
        pnos = {k:2+period*8+i for i,k in enumerate(CLASSES)}
        by_class = {k:table(pages[p-1],k,first,p) for k,p in pnos.items()}
        for i in range(8):
            legs = {leg:{k:by_class[k][i][leg] for k in CLASSES} for leg in LEGS}
            for leg,v in legs.items():
                check(v['motor'] == add([v['cars'],v['heavy']]), f'motor split {i} {leg}')
                check(v['heavy'] == add([v['buses'],v['single'],v['articulated']]), f'heavy split {i} {leg}')
                check(not any(v['peds'][:4]), 'pedestrian movement in roadway')
            out['intervals'].append(dict(start=clock(60*first+15*i),legs=legs,totals=totals(legs)))
        sums = {k:sum(x['totals'][k] for x in out['intervals'][-8:]) for k in out['intervals'][-1]['totals']}
        check([sums[k] for k in ('motor','buses','bikes','peds')] == expected, 'city website summary')
        out['periods'].append(dict(start=clock(first*60),end=clock(last*60),pdfPages=pnos,totals=sums))
        print(first,last,sums)
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf',nargs='?',type=Path,help='Saved source report. Downloads to temporary directory if omitted.')
    parser.add_argument('-o','--out',type=Path,default=Path('counts.json'))
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as d:
        pdf = args.pdf or Path(d)/'counts.pdf'
        if args.pdf is None:
            with urllib.request.urlopen(URL,timeout=45) as r:
                pdf.write_bytes(r.read())
        args.out.write_text(json.dumps(extract(pdf),separators=(',',':'))+'\n')
