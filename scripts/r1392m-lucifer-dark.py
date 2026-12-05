#!/usr/bin/env python3
"""R1392m 루시퍼(003, a11-boss@ep1a11) 새 2D 시트(R1392k GPT 조립)의 2·3단계 판 — R1239 와 같은 '흰 날개가 검게 물든' 칠하기(scripts/r1239-lucifer-dark.py 의 dark())를
새 시트 8장에 그대로 적용한다. 칸·발 자리·알파 같음. 원본은 건드리지 않고 assets/r1392m/lucifer-dark/<같은 이름>.webp 로 새로 쓴다(생성용 numpy+PIL, CI 검사는 PIL 만).
게임에서는 mob-dir-art-r1377 이 표 phaseDark 로 e.phase>=1 일 때 이 시트를 고른다(옛 그림은 masks-r1239 darkFor 가 맡음).
쓰는 법: python3 scripts/r1392m-lucifer-dark.py"""
import importlib.util, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('r1239dark', ROOT / 'scripts' / 'r1239-lucifer-dark.py')
src = (ROOT / 'scripts' / 'r1239-lucifer-dark.py').read_text(encoding='utf-8')
ns = {}
exec(compile(src[:src.index('for s,d in SRC.items()')], 'r1239-lucifer-dark.py', 'exec'), ns)  # dark() 정의까지만(옛 그림 다시 쓰지 않음)
IN = ROOT / 'r96/runtime-text/assets/r1395/003-lucifer-unmasked-first-angel'
OUT = ROOT / 'r96/runtime-text/assets/r1392m/lucifer-dark'; OUT.mkdir(parents=True, exist_ok=True)
for p in sorted(IN.glob('*.webp')):
    im = Image.open(p); o = ns['dark'](im); assert o.size == im.size
    o.save(OUT / p.name, 'WEBP', quality=88, method=6); print(p.name, o.size, (OUT / p.name).stat().st_size)
