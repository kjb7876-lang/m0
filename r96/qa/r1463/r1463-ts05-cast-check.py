#!/usr/bin/env python3
# R1463d: TS-05 아린 시전 시트 4~8칸에 붓 앞 허공의 가는 보라 사각 선이 없어야 한다(QA 4차 지적: 디버그 상자처럼 보임).
# 몸·붓은 남아야 한다. PIL 만 씀.
import sys, os
from PIL import Image, ImageChops, ImageFilter
root=os.path.join(os.path.dirname(__file__),'..','..','runtime-text','assets','r1463','ts05')
im=Image.open(os.path.join(root,'skill_cast_side8.webp')).convert('RGBA')
ok=0; bad=0
def px(x):
    # Pillow 12 의 get_flattened_data, CI 의 옛 Pillow 는 getdata
    return x.get_flattened_data() if hasattr(x,'get_flattened_data') else x.getdata()
def check(c,msg):
    global ok,bad
    print(('PASS ' if c else 'FAIL ')+msg); ok+=c; bad+=(not c)
for f in range(8):
    c=im.crop((f*512,0,f*512+512,512)); a=c.getchannel('A')
    m=a.point(lambda v:255 if v>24 else 0)
    thin=ImageChops.subtract(m,m.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(17)))
    if f>=3:  # 4~8칸만(1~3칸 붓끝·물감 방울은 정상 그림)
        n=sum(1 for v in px(thin.crop((360,0,512,280))) if v)
        check(n<=40, f'{f+1}칸 붓 앞 허공 가는 선 픽셀 {n} <= 40')
    body=sum(1 for v in px(a) if v>24)
    check(body>40000, f'{f+1}칸 몸 픽셀 {body} > 40000')
print(f'R1463_TS05_CAST {"PASS" if not bad else "FAIL"} {ok}/{ok+bad}')
sys.exit(1 if bad else 0)
