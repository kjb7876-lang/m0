"""pick.py <beat.mjs 가 적은 줄들> <boss3d-beat-r2655.js> : 나아지는 동작만 골라 박자표 파일을 쓴다"""
import json, sys, statistics as st

rows = [json.loads(l) for l in open(sys.argv[1]) if l.startswith('[')]
keep, moved, left, n = {}, [], [], 0
for model, clips in rows:
    for clip, v in clips.items():
        a, b = v['a'], v['b']   # 고치기 전, 고친 뒤
        n += 1
        bad = a['still'] > .16 or a['dur'] > .101 or a['gap'] < .88 * b['gap'] or a['back'] > .12
        good = (b['still'] <= max(.2, a['still']) and b['gap'] >= a['gap'] * .98 and b['dur'] <= .101
                and b['raise'] <= max(.35, a['raise'] * 1.15) and v['beat'][0] > .1)
        if bad and good:
            keep.setdefault(model, {})[clip] = v['beat']
            moved.append((a, b))
        elif bad:
            left.append(f'{model} {clip}')
print(f'동작 {n}, 박자표 {len(moved)}, 못 고친 것 {len(left)}: ' + ', '.join(left))
for q in ('still', 'gap', 'dur', 'back', 'raise', 'hold'):
    print(q, '가운데값', round(st.median(a[q] for a, _ in moved), 2), '→', round(st.median(b[q] for _, b in moved), 2))

out = ["// R2655 보스 공격의 박자표: 모델마다 공격 동작에서 [당긴 자세에 이르는 때, 당긴 자세가 끝나는 때, 치는 다섯 칸의 때](밀리초, 동작 안의 시각).",
       "//  boss3d-atelier-r1590.js 가 읽는다: 끝까지 당겨 멈췄다가 .1초 안에 점점 빨라지며 친다. 닿는 때와 피해는 그대로다. 표에 없는 동작은 예전 박자다.",
       "//  만드는 법: r96/tools/r2655/README.md (모델의 공격 동작을 바꾸면 다시 만든다)",
       "window.__STORYWORLD_BOSS3D_BEAT_R2655__=Object.freeze({"]
for model in sorted(keep):
    out.append(f" '{model}':{{" + ','.join(f"{c}:[{','.join(str(round(t * 1000)) for t in b)}]" for c, b in sorted(keep[model].items())) + '},')
open(sys.argv[2], 'w').write('\n'.join(out) + '\n});\n')
