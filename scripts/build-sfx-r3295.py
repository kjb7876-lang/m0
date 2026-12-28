#!/usr/bin/env python3
"""R3295 제미나이 679번 효과음 팩(사용자 전달 2026-12-27) 가운데 전자음처럼 들리던 네 자리와 소리가 없던 재해 셋에만 -> 게임용 ogg.
원본 wav 는 r96/source-sfx-r3295/ 에 그대로 둔다. 재는 법은 docs/sound-rules.md 11절과 같고, '맨소리 몫'(아래 tone)이 지금 소리보다 뚜렷이 낮은 자리에만 쓴다. 필요: ffmpeg, numpy."""
import hashlib, importlib.util, json, pathlib, subprocess, sys
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[1]
RT, SRC = ROOT / 'r96/runtime-text', ROOT / 'r96/source-sfx-r3295'
DIR = 'assets/r3295/sfx/'
spec = importlib.util.spec_from_file_location('audit', ROOT / 'scripts/audit-sfx-r1049.py')
A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
SR = A.SR
PAPER, ORB, SLASH, DASH = '02_ui_modal_parchment_open', '05_orb_pickup_ink_chime', '08_michaela_blood_slash', '14_hero_dodge_ink_dash'
RUMBLE = '13_boss_disaster_rumble'
OLD = {'r544Click': 'r544/sfx/click-1.ogg', 'pickup': 'r541/sfx/pickup-1.ogg', 'r546Atk_michaela': 'r546/sfx/atk-michaela-1.ogg', 'r546Dodge': 'r546/sfx/dodge-1.ogg'}
# 종류, 이름, 역할, 범주, 길이 s, 올림 ms, [(원본, 시작 s, 재생 속도, 섞는 크기, 고역통과 Hz)], 변주 속도
SPEC = [
 ('r544Click', 'click', 'dodge', 'UI', .13, 12, [(PAPER, .05, 1.0, 1.0, 300)], (1.0, .93)),  # 종이를 짚는 짧은 소리
 ('pickup', 'pickup', 'dodge', 'UI', .42, 14, [(DASH, 0, 1.35, 1.0, 260), (ORB, 0, 1.0, .07, 260)], (1.0, 1.08, .94)),  # 먹이 스며드는 소리에 구슬 울림을 옅게
 ('r546Atk_michaela', 'slash', 'attack', '기본 공격', .34, 14, [(SLASH, 0, 1.0, .75, 260), (DASH, 0, 1.15, .75, 260)], (1.0, .94, 1.06)),
 ('r3295Quake', 'quake', 'special', '보스', 1.14, 30, [(RUMBLE, 0, 1.0, 1.0, 230)], (1.0, .92, 1.07)),  # 소리가 없던 재해: 유성우·낙석·지진 균열
 ('r546Dodge', 'dash', 'dodge', '회피', .28, 14, [(DASH, 0, 1.0, 1.0, 180)], (1.0, .93)),
]
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def tone(p):
    """게임 재생 사슬(150Hz 위, 3.6kHz 아래)에서 가장 센 40Hz 띠 셋의 몫. 1 에 가까우면 '삐' 하는 전자음(게임 소리 1,204개의 가운데 값 .32)."""
    y = A.dec(p, 'highpass=f=150:p=1,highpass=f=150:p=1,lowpass=f=3600:p=1'); n = max(len(y), SR)
    e = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)) ** 2
    b = np.bincount((np.fft.rfftfreq(n, 1 / SR) // 40).astype(int), e)
    return round(float(np.sort(b)[-3:].sum() / b.sum()), 3)


def main():
    (RT / DIR).mkdir(parents=True, exist_ok=True); files = []
    for kind, name, role, cat, dur, rise, parts, rates in SPEC:
        for i, r in enumerate(rates, 1):
            x = np.zeros(int(dur * SR))
            for src, at, rate, vol, hp in parts:
                y = A.dec(SRC / (src + '.wav'), f'atrim=start={at},asetpts=N/SR/TB,asetrate={int(SR * rate * r)},aresample={SR},highpass=f={hp}:p=2,lowpass=f=6000:p=2')
                y = y / max(1e-9, np.abs(y).max()) * vol; m = min(len(x), len(y)); x[:m] += y[:m]
            n = int(rise / 1000 * SR); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
            f = int(min(.08, dur * .45) * SR); x[-f:] *= .5 * (1 + np.cos(np.linspace(0, np.pi, f)))
            out = RT / DIR / f'{name}-{i}.ogg'; gain = .3
            for _ in range(6):  # 재생 사슬을 지난 뒤의 피크를 -11dB 로
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-fflags', '+bitexact', '-flags', '+bitexact',
                                '-c:a', 'libvorbis', '-q:a', '4', str(out)], input=np.clip(x * gain, -.98, .98).astype('<f8').tobytes(), check=True)
                rel = DIR + out.name
                m = A.measure({'kind': kind, 'cat': cat, 'sub': '', 'role': role, 'reach': '쓰임', 'path': rel, 'remapTo': None}, {}, {})
                if 'error' in m: sys.exit(m['error'])
                if abs(m['peakDb'] + 11) < .6: break
                gain *= 10 ** ((-11 - m['peakDb']) / 20)
            row = {'kind': kind, 'path': rel, 'bytes': out.stat().st_size, 'sha256': sha(out), 'sources': {p[0]: sha(SRC / (p[0] + '.wav')) for p in parts}, 'rate': r,
                   **{k: m[k] if k == 'violations' else float(m[k]) for k in ('dur', 'peakDb', 'riseMs', 'low150', 'harsh', 'violations')}, 'tone': tone(out), 'toneBefore': tone(RT / 'assets' / OLD[kind]) if kind in OLD else None}
            files.append(row); print({k: row[k] for k in ('path', 'dur', 'peakDb', 'riseMs', 'low150', 'harsh', 'tone', 'toneBefore', 'violations')})
    (RT / DIR / 'index.json').write_text(json.dumps({'origin': '제미나이 679번 효과음 팩(사용자 전달 2026-12-27), 코드로 합성한 소리', 'files': files}, ensure_ascii=False, indent=1) + '\n')


main()
