"""Check paired trials. Print a UTF-8 CSV with model millimetres and frame numbers."""
import csv
import json
import math
from pathlib import Path
import sys
from measure import measures

def runs(indices):
    groups = []
    for i in indices:
        if not groups or groups[-1][-1] + 1 != i:
            groups.append([i])
        else:
            groups[-1].append(i)
    return ' '.join(str(g[0]) if len(g)==1 else f'{g[0]}-{g[-1]}' for g in groups)

before, after = map(Path, sys.argv[1:3])
w = csv.writer(sys.stdout, lineterminator='\n')
w.writerow('fps speed offset version event travel_mm pairs mean_mm peak_mm pelvis_y_mm y_frame pelvis_rot_deg rot_frame pelvis_xz_mm airborne_frames high_count buried_count'.split())
assert len(list(before.glob('*.json'))) == 12
for file in sorted(before.glob('*.json')):
    rate, speed, offset = file.stem.split('-')
    old, new = measures(file), measures(after / file.name)
    base = json.loads(file.read_text())
    trial = json.loads((after / file.name).read_text())
    assert len(base) == len(trial)
    for a,b in zip(base,trial):
        assert all(a[k]==b[k] for k in ('i','seg','root','yaw','weight'))
        assert abs(min(b['lo'])-b['flight'])<.002
        assert min(b['lo']) >= -.002
    for label, rows, stats in [('before',base,old),('after',trial,new)]:
        for seg,m in enumerate(stats,1):
            start = next(r['i'] for r in rows if r['seg']==seg)
            window = range(start,start+round(.4*int(rate)))
            air = runs(i for i in window if min(rows[i]['lo'])>.01)
            rot_frame = min(window,key=lambda i:abs(sum(a*b for a,b in zip(rows[i]['rot'],rows[i-1]['rot']))))
            lateral = max(math.dist(rows[i]['pos'][::2],rows[i-1]['pos'][::2]) for i in window)*1000
            w.writerow([rate,speed,offset,label,('start','90deg','180deg','stop')[seg-1],
                        round(m['sum'],2),m['frames'],round(m['sum']/m['frames'],2),round(m['peak'],2),
                        round(m['maxY'],2),m['at'],round(m['rot'],2),rot_frame,round(lateral,2),air,m['up'],m['down']])
    def mean(stats):
        return sum(m['sum'] for m in stats)/sum(m['frames'] for m in stats)
    assert mean(new)<mean(old),file
    if offset=='0':
        for a,b in zip(old,new):
            assert b['sum']<a['sum'] and b['maxY']<a['maxY']
            assert b['sum']/b['frames']<a['sum']/a['frames']
