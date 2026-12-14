"""Compare the ten shipped rigs. Units in the CSV are model mm and degrees."""
import csv
import json
import statistics
import sys
from pathlib import Path

old, new, rapid = map(Path, sys.argv[1:4])
heroes = 'hwando seoha neon lauren michaela slayer hunter gunner persona ego'.split()
writer = csv.writer(sys.stdout, lineterminator='\n')
writer.writerow(('hero fps speed version frames knee_forward_mm knee_bend_deg axis_deg '
                 'ankle_axis_deg bone_error_mm ankle_width_pct sole_error_mm '
                 'pelvis_range_mm boot_lift_mm flight_mm contacts drift_mm peak_mm').split())


def score(rows, fps, version):
    joints = [joint for row in rows for joint in row['joints']]
    short = version == 'rapid'
    # Score settled left/right passes only after the transition. Rapid trials
    # have no settled period, so report their full moving interval separately.
    if short:
        passes = [[r for r in rows if r['seg'] in (1, 2, 3)]]
    else:
        passes = [[r for r in rows if r['seg'] == seg][round(.4 * fps):] for seg in (2, 3)]
        assert all(len(p) == round(.8 * fps) for p in passes)
    motion = [r for p in passes for r in p]
    contacts = [v * 1000 for r in motion for v in r['slip'] if v is not None]
    knee = max(j['kneeForward'] for r in motion for j in r['joints'])
    maximum = max(j['knee'] for j in joints)
    axis = max(j['kneeOff'] for j in joints)
    ankle = max(j['ankleOff'] for j in joints)
    error = max(j['lengthError'] for j in joints)
    width = min(j['width'] for j in joints)
    ground = max(abs(min(r['lo']) - r['flight']) for r in rows)
    pelvis = max(max(r['pos'][1] for r in p) - min(r['pos'][1] for r in p) for p in passes)
    free = max(max(r['lo']) for r in motion)
    flight = max(min(r['lo']) for r in motion)
    if version != 'before':
        # Idle animation has sub-0.001 degree quantization about the bind pose.
        assert all(-.01 <= j['knee'] <= 125 and -21 <= j['ankle'] <= 37 for j in joints)
        assert axis < .01 and ankle < 9 and error < .00001
        assert width > .97 and max(j['width'] for j in joints) < 1.03
        assert ground < .002 and max(j['kneeForward'] for j in joints) < .14
        if not short:
            assert contacts and knee <= .131 and flight < .0161
    return [len(rows), knee*1000, maximum, axis, ankle, error*1000, width*100,
            ground*1000, pelvis*1000, free*1000, flight*1000, len(contacts),
            statistics.mean(contacts) if contacts else '', max(contacts, default='')]


for hero in heroes:
    for fps in (30, 60):
        for speed in (1.5, 4, 6.5):
            filename = f'{hero}-{fps}-{speed}.json'
            original = json.loads((old/filename).read_text())
            for directory, label in ((old, 'before'), (new, 'after'), (rapid, 'rapid')):
                frames = json.loads((directory/filename).read_text())
                assert len(frames) == round(fps*(1.5 if label == 'rapid' else 5.3))
                if label == 'after':
                    for a, b in zip(original, frames):
                        assert all(a[k] == b[k] for k in ('i', 'seg', 'root', 'yaw', 'weight'))
                        assert [j['pairs'] for j in a['joints']] == [j['pairs'] for j in b['joints']]
                try:
                    stats = score(frames, fps, label)
                except AssertionError:
                    print(filename, label, file=sys.stderr)
                    raise
                if label == 'before':
                    previous = stats
                elif label == 'after':
                    # Knee projection, vertical pelvis excursion and swing height.
                    assert all(stats[i] < previous[i] for i in (1, 8, 9)), filename
                    # Slow landings used to let these boots slide forward on the floor.
                    if fps == 30 and speed == 1.5 and hero in ('slayer', 'ego', 'lauren', 'persona'):
                        assert stats[-1] < 5, (filename, stats[-1])
                    if hero == 'hwando' and speed == 6.5:
                        assert .47 <= stats[1]/previous[1] <= .51
                writer.writerow([hero, fps, speed, label, *[round(x, 6) if isinstance(x, float) else x for x in stats]])
