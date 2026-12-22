#!/usr/bin/env python3
"""R1545: 사몽역행 '일곱 나팔의 빈 소매 잔영'(R200 시트) 공격 칸 바로잡기.
원본은 110px 칸으로 고르게 잘려서, 뿜는 불길과 소매가 옆 칸으로 넘어가 공격할 때 몸이 반쪽이 되거나 불길만 남았다.
새 그림을 그리지 않고 원본 시트에 이미 있는 조각을 몸마다 다시 모은다(칸 320×200, 이동 0~3, 공격 4~8). 원본은 그대로 둔다.
usage: python3 scripts/r1545-recut-shades.py   (numpy·scipy 필요, 손질할 때만 돌린다)"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
RT = Path(__file__).resolve().parents[1] / 'r96/runtime-text'
SRC, OUT = RT / 'assets/r200/shades/empty-sleeve-trumpet.webp', RT / 'assets/r1545/shades/empty-sleeve-trumpet.webp'
W, H, PX, TOP = 320, 200, 90, 8
sheet = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32)
SH, SW = sheet.shape[:2]

def poly(pts):
    im = Image.new('L', (SW, SH), 0); ImageDraw.Draw(im).polygon(pts, fill=255); return np.asarray(im) > 0

def place(cell, layer, cx):
    """원본 좌표 cx(몸 가운데)를 새 칸의 피벗 PX 에 맞춰 옮긴다."""
    x0 = int(round(cx)) - PX
    for x in range(max(0, -x0), min(W, SW - x0)):
        cell[TOP:TOP + SH, x] = np.where(layer[:, x + x0, 3:4] > 0, layer[:, x + x0], cell[TOP:TOP + SH, x])

# 이동 칸: 원본의 몸은 다섯인데 110px 칸 여섯으로 잘려 있었다 → 몸이 실제로 있는 자리로 자른다. 두건 속이 지워진 둘째 몸은 쓰지 않는다.
cells = []
for x0, x1, cx in [(0, 130, 72), (267, 404, 345), (405, 543, 485), (544, 654, 598)]:
    layer = sheet.copy(); layer[:, :x0] = 0; layer[:, x1:] = 0
    al = layer[..., 3] > 16
    # 배경과 함께 지워진 옷 안쪽 구멍을 어두운 천 색으로 메운다(소매와 몸 사이 빈 곳은 그대로)
    core = np.zeros_like(al); core[14:135, cx - 22:cx + 20] = True
    pad = np.pad(al, 12); hole = nd.binary_closing(pad, structure=np.hypot(*np.mgrid[-7:8, -7:8]) <= 7.2)[12:-12, 12:-12] & ~al & core
    layer[hole] = (19, 19, 21, 255); c = np.zeros((H, W, 4), np.float32); place(c, layer, cx); cells.append(c)

# 공격: 온전하게 남은 몸(아홉째 칸 둘레)의 몸과 불길을 따로 떼어, 불길이 뻗었다 사그라지게 합친다.
B = dict(cx=1000, mouth=(1018, 48), tip=(1150, 130),
         body=poly([(949, 12), (985, 0), (1010, 20), (1030, 0), (1056, 0), (1056, 44), (1040, 48), (1038, 120), (1025, 190), (962, 190), (962, 60), (949, 30)]),
         beam=poly([(1012, 40), (1036, 44), (1068, 56), (1100, 66), (1108, 84), (1118, 78), (1150, 84), (1160, 105), (1158, 140), (1140, 160), (1100, 174), (1062, 158), (1058, 124), (1034, 92), (1012, 66)]))
def attack(b, reach, power):
    rgb, a = sheet[..., :3], sheet[..., 3]
    heat = np.clip((rgb[..., 0] - rgb[..., 2] - 25) / 90, 0, 1) * (a > 16)
    cx, (mx, my), (tx, ty) = b['cx'], b['mouth'], b['tip']
    yy, xx = np.mgrid[0:SH, 0:SW]; L = np.hypot(tx - mx, ty - my); t = ((xx - mx) * (tx - mx) + (yy - my) * (ty - my)) / L / L
    # 불길 가장자리는 배경을 지우다 남은 탁한 초록 테 → 뜨거운 정도를 번지게 해서 알파로 쓴다(글자 재는 안에 남는다)
    fire = nd.gaussian_filter(np.where(b['beam'], heat, 0), 2.2); fa = np.clip(fire * 2.4 - .12, 0, 1) * np.clip((reach - t) / .22, 0, 1) * power
    filled = nd.gaussian_filter(rgb * (a > 16)[..., None], (3, 3, 0)) / np.maximum(nd.gaussian_filter((a > 16).astype(np.float32), 3), .01)[..., None]
    fr = np.where((a > 16)[..., None], rgb, filled)
    body = b['body'] & (a > 16) & ~(b['beam'] & (xx > 1024))
    if reach < 1: # 불길이 없거나 짧을 때 몸통에 남는 불빛은 어둡게
        k = (np.clip(heat * 1.2, 0, 1) * b['beam'])[..., None] * (1 - min(1, reach * 2)); rgb = rgb * (1 - k) + np.array([22, 17, 17], np.float32) * k
    layer = np.zeros_like(sheet); layer[..., :3] = rgb; layer[..., 3] = np.where(body, a, 0) * np.clip((yy + 1) / 4, 0, 1)
    la = layer[..., 3] / 255; oa = fa + la * (1 - fa)
    out = np.zeros_like(sheet); out[..., :3] = (fr * fa[..., None] + layer[..., :3] * (la * (1 - fa))[..., None]) / np.maximum(oa, 1e-3)[..., None]; out[..., 3] = oa * 255; out[out[..., 3] < 10] = 0
    c = np.zeros((H, W, 4), np.float32); place(c, out, cx); return c
for reach, power in [(.35, .8), (.75, 1), (1.4, 1), (1.4, .82), (.6, .55)]: cells.append(attack(B, reach, power))
im = Image.fromarray(np.clip(np.concatenate(cells, 1), 0, 255).astype(np.uint8), 'RGBA'); OUT.parent.mkdir(parents=True, exist_ok=True); im.save(OUT, lossless=True, method=6)
by = OUT.read_bytes()

# 아직 원본 시트를 쓰는 잔영 넷: 공격 칸에서 잔상·칼바람이 칸 끝에 닿아 세로로 뚝 끊긴다 → 닿은 쪽 끝 8px 만 서서히 옅게(칸·발 자리는 그대로).
extra = []
idx = {m['id']: m for m in json.loads((RT / 'assets/r200/shades/index.json').read_text(encoding='utf8'))['mobs']}
for sid in ('mono-fighter', 'mirror-shade', 'extra-informant', 'paper-child'):
    m = idx[sid]; raw = (RT / m['path']).read_bytes(); a = np.asarray(Image.open(RT / m['path']).convert('RGBA')).copy(); cw = m['cell'][0]; N = 8; soft = []
    ramp = (np.arange(N) + .3) / N
    for k in range(a.shape[1] // cw):
        c = a[:, k * cw:(k + 1) * cw, 3].astype(np.float32)
        if (c[:, 0] > 90).mean() > .015: c[:, :N] *= ramp; soft.append([k, 'L'])
        if (c[:, -1] > 90).mean() > .015: c[:, -N:] *= ramp[::-1]; soft.append([k, 'R'])
        a[:, k * cw:(k + 1) * cw, 3] = c.astype(np.uint8)
    q = OUT.parent / (sid + '.webp'); Image.fromarray(a, 'RGBA').save(q, lossless=True, method=6); z = q.read_bytes()
    extra.append({'id': sid, 'file': 'assets/r1545/shades/' + sid + '.webp', 'derivedFrom': m['path'], 'sourceSha256': hashlib.sha256(raw).hexdigest(), 'sha256': hashlib.sha256(z).hexdigest(), 'bytes': len(z), 'cell': m['cell'], 'pivot': m['pivot'], 'softEdges': soft, 'newArt': False})
(OUT.parent / 'index.json').write_text(json.dumps({'schema': 'storyworld.r1545.recut/v1', 'assets': [{'id': 'empty-sleeve-trumpet', 'file': 'assets/r1545/shades/empty-sleeve-trumpet.webp', 'derivedFrom': 'assets/r200/shades/empty-sleeve-trumpet.webp', 'sourceSha256': hashlib.sha256(SRC.read_bytes()).hexdigest(), 'sha256': hashlib.sha256(by).hexdigest(), 'bytes': len(by), 'cell': [W, H], 'cells': len(cells), 'pivot': [PX, round(152.64 + TOP, 2)], 'move': [0, 1, 2, 3], 'attack': [4, 5, 6, 7, 8], 'newArt': False}] + extra}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
print(im.size, len(by), [(e['id'], len(e['softEdges']), e['cell'], e['pivot']) for e in extra])
