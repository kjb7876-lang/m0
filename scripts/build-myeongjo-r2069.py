#!/usr/bin/env python3
"""R2069 게임 안 명조 — 'Nanum Myeongjo' 를 부르는 모든 창·띠·글이 컴퓨터에 깔린 글꼴과 상관없이 같은 모습이 되게 글꼴을 함께 싣는다.
사용: python3 scripts/build-myeongjo-r2069.py <글꼴 폴더: NanumMyeongjo-Regular.ttf, NanumMyeongjo-Bold.ttf, NotoSerifKR-wght.ttf, NotoSerifKR-OFL.txt (Google Fonts, SIL OFL 1.1)>
글자: 완성형 2350자 + 게임 글에 나오는 나머지 한글·기호. 나눔명조에는 한자가 없어 게임 글의 한자(合一夢世 등)만 본명조에서 따로 추린다."""
import hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; FD = Path(sys.argv[1]); OUT = ROOT / 'r96/runtime-text/assets/r2069'; OUT.mkdir(parents=True, exist_ok=True)
text = ''.join(p.read_text(errors='ignore') for p in sorted((ROOT / 'r96/client-source').glob('*.js'))) + (ROOT / 'r96/runtime-text/index.html').read_text(errors='ignore')
ks = {bytes([a, b]).decode('euc-kr') for a in range(0xb0, 0xc9) for b in range(0xa1, 0xff)}
chars = ks | set(re.findall('[가-힣]', text)) | set(map(chr, range(32, 127))) | set('·—–…×÷±+←→↑↓“”‘’「」『』《》〈〉〔〕○●◎◇◆□■△▲▽▼☆★※♪♥♡、。・℃％½ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ①②③④⑤⑥⑦⑧⑨')
hanja = sorted(set(re.findall('[\u4e00-\u9fff]', text))); rows = []
G = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'; sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
for name, w in (('Regular', 400), ('Bold', 700)):
    src = FD / f'NanumMyeongjo-{name}.ttf'; f = OUT / f'myeongjo-{w}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(src), '--text=' + ''.join(sorted(chars)), '--flavor=woff2', '--layout-features=*', '--obfuscate-names', f'--output-file={f}'], check=True)
    rows.append({'file': f.name, 'use': f'게임 안 명조 굵기 {w}', 'source': f'Nanum Myeongjo {name}', 'url': G + f'nanummyeongjo/{src.name}', 'sourceSha256': sha(src), 'bytes': f.stat().st_size, 'sha256': sha(f)})
    var = FD / 'NotoSerifKR-wght.ttf'; one = Path(tempfile.mkdtemp()) / 'one.ttf'; f = OUT / f'hanja-{w}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(var), '--text=' + ''.join(hanja), '--layout-features=*', f'--output-file={one}'], check=True)
    subprocess.run([sys.executable, '-m', 'fontTools.varLib.instancer', str(one), f'wght={w}', '-o', str(one)], check=True)
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(one), '--text=' + ''.join(hanja), '--flavor=woff2', '--obfuscate-names', f'--output-file={f}'], check=True)
    rows.append({'file': f.name, 'use': f'게임 안 한자 굵기 {w}', 'source': f'Noto Serif KR wght={w}', 'url': G + 'notoserifkr/NotoSerifKR%5Bwght%5D.ttf', 'sourceSha256': sha(var), 'bytes': f.stat().st_size, 'sha256': sha(f)})
print([(r['file'], r['bytes']) for r in rows])
(OUT / 'OFL.txt').write_text((ROOT / 'r96/runtime-text/assets/r2066/OFL.txt').read_text() + '\n=== notoserifkr ===\n' + (FD / 'NotoSerifKR-OFL.txt').read_text())
(OUT / 'index.json').write_text(json.dumps({'round': 'R2069', 'note': 'SIL OFL 1.1 글꼴에서 글자만 추린 파생본(글꼴 안 이름은 지움).', 'files': rows}, ensure_ascii=False, indent=1) + '\n')
