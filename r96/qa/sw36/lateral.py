"""Compare each settled lateral pass with the previous Hwan-do draft."""
import csv
import json
from pathlib import Path
import sys

old, new = map(Path, sys.argv[1:3])
out = csv.writer(sys.stdout, lineterminator='\n')
out.writerow('fps speed offset direction version frames knee_forward_mm pelvis_range_mm pelvis_step_mm free_foot_mm flight_mm'.split())

def sample(rows):
    y = [r['pos'][1] for r in rows]
    return (
        max(j['kneeForward'] for r in rows for j in r['joints']),
        max(y)-min(y),
        sum(abs(a-b) for a,b in zip(y,y[1:]))/(len(y)-1),
        max(max(r['lo']) for r in rows),
        max(min(r['lo']) for r in rows),
    )

files = sorted(old.glob('*.json'))
assert len(files) == 14
for file in files:
    fps, speed, offset = file.stem.split('-')
    draft = json.loads(file.read_text())
    fixed = json.loads((new/file.name).read_text())
    assert len(draft) == len(fixed)
    for a,b in zip(draft, fixed):
        assert all(a[key]==b[key] for key in ('i','seg','root','yaw','weight','phase'))
    for seg, direction in [(2,'right'), (3,'left')]:
        # The first 0.4s is scored separately by compare.py for turning.
        start = next(r['i'] for r in draft if r['seg']==seg)+round(.4*int(fps))
        stop = next(r['i'] for r in draft if r['seg']>seg)
        previous = sample(draft[start:stop])
        current = sample(fixed[start:stop])
        for label, values in [('draft',previous), ('corrected',current)]:
            out.writerow([fps,speed,offset,direction,label,stop-start,*[round(x*1000,3) for x in values]])
        assert current[0] < previous[0] and current[1] < previous[1] and current[2] < previous[2], (file,direction,current)
        assert current[3] < previous[3] and current[4] <= previous[4]+1e-6, (file,direction,current)
