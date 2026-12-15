#!/usr/bin/env python3
"""R1476 영웅 효과음(사용자 업로드 wav 7개) -> 게임용 ogg. 원본은 r96/source-sfx-r1476/ 에 그대로 둔다.
끝 무음 자르기(원본 길이의 꼬리 침묵), 4ms 올림·끝 내림, 기존 영웅 효과음(평균 약 -23dB·피크 -8dB)에 평균 음량을 맞추고 피크는 -6dB 로 제한한다.
변주는 피치(재생 속도) 몇 %만 바꾼 사본(R993 믹스가 같은 소리 반복을 싫어함)."""
import subprocess, sys, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'r96/source-sfx-r1476')
OUT = os.path.join(ROOT, 'r96/runtime-text/assets/r1476/sfx')
# 이름, 원본, 목표 평균 dB, 피치 배율 목록(첫째=원본 피치), 최대 길이 s
SPEC = [
 ('light', 'sword_sfx_light_slash', -23.5, [1.0, 1.06], 0.62),
 ('heavy', 'sword_sfx_heavy_slash', -22.5, [1.0, 0.94], 0.85),
 ('soul',  'sword_sfx_soul_slash',  -22.5, [1.0, 0.95], 1.05),
 ('hit',   'sword_sfx_hit',        -24.5, [1.0, 1.05, 0.95], 0.78),
 ('hitbig','sword_sfx_hit',        -23.0, [0.86, 0.80], 0.9),
 ('parry', 'sword_sfx_parry',      -22.5, [1.0, 1.05], 0.9),
 ('bowshoot', 'bow_sfx_shoot',     -23.5, [1.0, 1.05], 0.72),
 ('bowhit',   'bow_sfx_hit',       -24.0, [1.0, 0.94], 0.58),
]
def run(*a):
    return subprocess.run(a, capture_output=True, text=True)
def tail_start(wav):
    r = run('ffmpeg', '-i', wav, '-af', 'silencedetect=n=-45dB:d=0.03', '-f', 'null', '-')
    m = re.findall(r'silence_start: ([0-9.]+)', r.stderr)
    return float(m[-1]) if m else None
def mean_db(path):
    r = run('ffmpeg', '-i', path, '-af', 'volumedetect', '-f', 'null', '-')
    return float(re.search(r'mean_volume: (-?[0-9.]+)', r.stderr).group(1))
def main():
    os.makedirs(OUT, exist_ok=True)
    for name, src, target, pitches, maxlen in SPEC:
        wav = os.path.join(SRC, src + '.wav')
        end = tail_start(wav)
        dur = min(maxlen, end + 0.03) if end else maxlen
        for i, p in enumerate(pitches, 1):
            # 피치: asetrate 로 속도(길이도) 함께 바뀜 -> 길이는 뒤에서 자름
            base = f'atrim=0:{dur:.3f},asetrate={int(44100*p)},aresample=44100,afade=t=in:d=0.004,afade=t=out:st={max(0.02, dur/p-0.07):.3f}:d=0.06'
            tmp = os.path.join('/tmp', f'r1476-{name}-{i}.wav')
            run('ffmpeg', '-y', '-i', wav, '-af', base, tmp)
            gain = target - mean_db(tmp)
            out = os.path.join(OUT, f'{name}-{i}.ogg')
            r = run('ffmpeg', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.5:level=disabled:attack=1:release=30', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '4', out)
            if r.returncode: print(r.stderr[-400:]); sys.exit(1)
            print(f'{name}-{i}.ogg gain {gain:+.1f}dB size {os.path.getsize(out)}')
main()
