"""Compare the rejected draft with the correction, across both legs and all frames."""
import csv
import json
import sys
from pathlib import Path

old, new = map(Path, sys.argv[1:3])
files = sorted(old.glob('*.json'))
assert len(files) == 14
out = csv.writer(sys.stdout, lineterminator='\n')
out.writerow('fps speed offset version frames min_ankle_width_pct width_frame max_length_error_mm '
             'knee_axis_deg ankle_axis_deg min_knee_deg max_knee_deg min_ankle_deg max_ankle_deg'.split())
for path in files:
    draft = json.loads(path.read_text())
    fixed = json.loads((new/path.name).read_text())
    assert len(draft) == len(fixed)
    for a, b in zip(draft, fixed):
        assert all(a[k] == b[k] for k in ('i', 'seg', 'root', 'yaw', 'weight'))
        assert [j['pairs'] for j in a['joints']] == [j['pairs'] for j in b['joints']]
    for label, rows in [('draft', draft), ('corrected', fixed)]:
        joints = [j for r in rows for j in r['joints']]
        width, at = min((j['width'], i//2) for i, j in enumerate(joints))
        error = max(j['lengthError'] for j in joints)
        knee = max(j['kneeOff'] for j in joints)
        ankle = max(j['ankleOff'] for j in joints)
        angles = [func(j[key] for j in joints) for key in ('knee','ankle') for func in (min,max)]
        out.writerow([*path.stem.split('-'), label, len(rows), round(width*100,3), at,
                      round(error*1000,6), round(knee,4), round(ankle,4), *[round(a,3) for a in angles]])
        # Animation constraints for this rig. Only test the corrected trial.
        if label == 'corrected':
            for j in joints:
                assert 0 <= j['knee'] <= 125 and j['kneeOff'] < .01, (path, j)
                assert -21 <= j['ankle'] <= 37 and j['ankleOff'] < 9, (path, j)
                assert j['lengthError'] < .00001 and .97 <= j['width'] <= 1.03, (path, j)
