"""Offline measurements of the shipped MP3 files using the R1049 game filter chain."""
import csv
from concurrent.futures import ThreadPoolExecutor
import hashlib
import math
from pathlib import Path
import runpy
import sys

root = Path(__file__).resolve().parents[3]
audit = runpy.run_path(str(root/'scripts/audit-sfx-r1049.py'))
bank = root/'r96/runtime-text/assets/sw38'
heroes = 'hwando hunter persona ego michaela neon gunner seoha slayer lauren'.split()
paths = [f'{hero}-{event}-{n}.mp3' for hero in heroes for event in ('launch','hit') for n in (1,2)]
assert sorted(paths) == sorted(p.name for p in bank.iterdir())


def check(name):
    hero, event, _ = name.split('-')
    rel = 'assets/sw38/' + name
    r = audit['measure'](dict(path=rel, kind=f'sw38_{hero}_{event}', role='special',
                              cat='스킬', sub='tick', reach='yes', remapTo=''), {}, {})
    assert 'error' not in r, r
    sample = audit['dec'](bank/name)
    r['filePeakDb'] = round(20 * math.log10(max(abs(sample))), 2)
    r['bytes'] = (bank/name).stat().st_size
    r['sha256'] = hashlib.sha256((bank/name).read_bytes()).hexdigest()
    return r


with ThreadPoolExecutor(4) as pool:
    rows = list(pool.map(check, paths))
fields = 'path bytes dur filePeakDb peakDb leadMs riseMs low150 harsh ping clip violations sha256'.split()
writer = csv.DictWriter(sys.stdout, fields, extrasaction='ignore', lineterminator='\n')
writer.writeheader()
writer.writerows(rows)
assert len({r['sha256'] for r in rows}) == len(rows)
for r in rows:
    assert not r['violations'] and not r['ping'] and not r['clip'], r
    assert r['low150'] <= .08 and r['harsh'] <= .35, r
    assert -14 <= r['filePeakDb'] <= -9 and r['riseMs'] > 10 and r['leadMs'] < 150 and r['dur'] <= 1.2, r
