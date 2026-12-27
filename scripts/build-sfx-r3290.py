#!/usr/bin/env python3
"""R3290 제미나이 효과음 팩(사용자 전달 2026-12-27) 가운데 쓰는 네 개 -> 게임용 ogg.
원본 wav 는 r96/source-sfx-r3290/ 에 그대로 둔다. 낮은 쿵을 덜고(고역통과), 시작을 12ms 이상 부드럽게 올리고, 대규칙(docs/sound-rules.md)의
재생 사슬 측정(scripts/audit-sfx-r1049.py)을 통과하는지 재서 index.json 에 적는다. 변주는 재생 속도만 바꾼 사본. 필요: ffmpeg, numpy."""
import hashlib, importlib.util, json, pathlib, subprocess, sys
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[1]
RT, SRC = ROOT / 'r96/runtime-text', ROOT / 'r96/source-sfx-r3290'
DIR = 'assets/r3290/sfx/'
spec = importlib.util.spec_from_file_location('audit', ROOT / 'scripts/audit-sfx-r1049.py')
A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
SR = A.SR
# 종류, 이름, 원본, 역할, 범주, 고역통과 Hz, 저역통과 Hz, 길이 s, 올림 ms, 재생 속도
SPEC = [
 ('r3290Volcano', 'volcano', 'sfx_skill_volcano', 'special', '보스', 170, 9000, 1.18, 40, (1.0, .93)),
 ('r3290Tornado', 'tornado', 'sfx_skill_whirlwind', 'special', '보스', 150, 9000, 1.18, 90, (1.0, .92)),
 ('r3290Storm', 'storm', 'sfx_skill_lightning', 'special', '보스', 170, 9000, 1.18, 18, (1.0, .94)),
 ('r3290StepWater', 'step-water', 'sfx_step_swamp_water', 'dodge', '발걸음', 150, 9000, .4, 28, (1.0, .9)),
]
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def top8(p):
    """파일 전체 주파수에서 가장 센 여덟 칸의 몫. 1 에 가까우면 '삑' 하는 맨소리(지금 게임 소리의 가운데 값은 .19)."""
    y = A.dec(p); e = np.abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2
    return round(float(np.sort(e)[-8:].sum() / e.sum()), 3)


def main():
    (RT / DIR).mkdir(parents=True, exist_ok=True); files = []
    for kind, name, src, role, cat, hp, lp, dur, rise, rates in SPEC:
        s = SRC / (src + '.wav')
        for i, r in enumerate(rates, 1):
            x = A.dec(s, f'asetrate={int(SR * r)},aresample={SR},highpass=f={hp}:p=2,highpass=f={hp}:p=2,lowpass=f={lp}:p=2')[:int(dur * SR)]
            n = int(rise / 1000 * SR); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
            f = int(.08 * SR); x[-f:] *= .5 * (1 + np.cos(np.linspace(0, np.pi, f)))
            out = RT / DIR / f'{name}-{i}.ogg'; gain = 1.0
            for _ in range(4):  # 재생 사슬을 지난 뒤의 피크를 -11dB 로
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-fflags', '+bitexact', '-flags', '+bitexact',
                                '-c:a', 'libvorbis', '-q:a', '4', str(out)], input=np.clip(x * gain, -.98, .98).astype('<f8').tobytes(), check=True)
                rel = DIR + out.name
                m = A.measure({'kind': kind, 'cat': cat, 'sub': '', 'role': role, 'reach': '쓰임', 'path': rel, 'remapTo': None}, {}, {})
                if 'error' in m: sys.exit(m['error'])
                if abs(m['peakDb'] + 11) < .6: break
                gain *= 10 ** ((-11 - m['peakDb']) / 20)
            row = {'kind': kind, 'path': rel, 'bytes': out.stat().st_size, 'sha256': sha(out), 'source': str(s.relative_to(ROOT)), 'sourceSha256': sha(s), 'rate': r,
                   **{k: m[k] if k == 'violations' else float(m[k]) for k in ('dur', 'peakDb', 'riseMs', 'low150', 'harsh', 'violations')}, 'top8': top8(out)}
            files.append(row); print({k: row[k] for k in ('path', 'dur', 'peakDb', 'riseMs', 'low150', 'harsh', 'top8', 'violations')})
    (RT / DIR / 'index.json').write_text(json.dumps({'origin': '제미나이 663번 효과음 팩(사용자 전달 2026-12-27), 코드로 합성한 소리', 'files': files}, ensure_ascii=False, indent=1) + '\n')


main()
