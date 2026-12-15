"""Compare SW-0037 runs. Use the same model, game input and sampling clock."""
import csv
import json
import sys
from pathlib import Path

old, new = map(Path, sys.argv[1:3])
names = 'persona hwando seoha neon lauren michaela slayer hunter gunner ego'.split()
writer = csv.writer(sys.stdout, lineterminator='\n')
writer.writerow('id fps stage frames blend_leg_deg blend_pelvis_mm upper_deg peak_edge_mm edges_over_60mm max_lowest_sole_mm forearm_key_deg repeat_deg repeat_sole_mm'.split())


def metrics(data):
    blend = [r for r in data if r['phase'] == 'blend']
    return [
        len(data), max(r['joint'] for r in blend), 1000 * max(r['height'] for r in blend),
        max(r['torso'] for r in data), 1000 * max(r['peak'] for r in data),
        sum(r['stretch'] for r in data), 1000 * max(abs(min(r['gap'])) for r in data),
        data[0]['forearmKey'], data[0]['repeat'], data[0]['repeatGap'] * 1000,
    ]


for name in names:
    for fps in (30, 60):
        f = name + str(fps) + '.json'
        a, b = (json.loads((p / f).read_text()) for p in (old, new))
        assert len(a) == len(b) == round(6.4 * fps)
        assert len(set(row['heading'] for row in b)) == 8
        for left, right in zip(a, b):
            assert all(left[k] == right[k] for k in ('i','phase','heading','x','z','yaw','attack')), f
            assert min(right['gap']) >= -.002 and min(right['gap']) <= .0161, (f,right['i'])
        x, y = metrics(a), metrics(b)
        assert y[1] < x[1] and y[2] < x[2], (f,x,y)
        assert y[8] < .001 and y[9] < .001, (f, y[8:])
        if name in ('neon', 'seoha', 'ego'):
            assert y[7] < .7 * x[7] and y[3] < x[3], (f, x, y)
        if name == 'persona':
            assert y[7] < .35 * x[7], (f,x,y)
            assert y[5] < x[5] * .10 and y[4] < x[4] * .60, (f,x,y)
        for stage, stats in [('before',x),('after',y)]:
            writer.writerow([name,fps,stage,*[round(n,3) for n in stats]])
