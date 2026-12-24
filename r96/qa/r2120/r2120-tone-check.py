#!/usr/bin/env python3
"""R2120 그림 검사(PIL 만): 낮춘 판 일곱 장을 원본과 화소로 견준다.
 1) 크기·칸 배치가 같다  2) 선명한 붉은 화소가 거의 없다  3) 붉은 기가 원본의 60% 아래
 4) 원본보다 밝지 않다  5) 원본보다 짙지 않다(불투명도)  6) 모양은 남는다(실루엣 겹침 90% 이상)
 7) 너무 지워지지 않는다(보이는 화소의 평균 불투명도가 원본의 55% 이상)  8) 투명한 곳에 새 화소가 없다"""
import json,re,sys
from pathlib import Path
from PIL import Image,ImageChops
R=Path(__file__).resolve().parents[2];RT=R/'runtime-text';n=bad=0
def ok(name,c,x=''):
    global n,bad;n+=1;bad+=not c;print(('PASS ' if c else 'FAIL ')+name+('' if c else ' '+str(x)))
def hist(im):h=im.histogram();return h
def mean(im,mask):
    h=im.histogram(mask);t=sum(h);return sum(i*v for i,v in enumerate(h))/t if t else 0
def share(mask,base):
    a=sum(mask.histogram(base)[128:]);t=sum(base.histogram()[128:]);return a/t if t else 0
def redness(im):
    r,g,b,a=im.split();return ImageChops.subtract(r,ImageChops.lighter(g,b))
def vivid(im):
    r,g,b,a=im.split();m=ImageChops.lighter(g,b);bright=r.point(lambda v:255 if v>110 else 0)
    return ImageChops.multiply(bright,ImageChops.subtract(r,m.point(lambda v:min(255,int(v*1.6)))).point(lambda v:255 if v>0 else 0))
def blood(im):
    # 불씨 주황(#d8692c, 색상각 21도)은 피가 아니다: 색상각 16도 이상(파랑보다 초록이 뚜렷이 많은 주황)은 빼고 피의 빨강만 남긴다.
    # 심사가 보스 폭발 속빛을 이 주황으로 하라고 해서, 폭발 시트 한 장만 이 잣대로 잰다. 나머지 여섯 장은 원래 잣대 그대로.
    r,g,b,a=im.split();orange=ImageChops.subtract(ImageChops.subtract(g,b),ImageChops.subtract(r,b).point(lambda v:int(v*.267))).point(lambda v:0 if v>0 else 255)
    k=Image.new('L',im.size,0);return Image.merge('RGBA',[Image.composite(c,k,orange) for c in (r,g,b)]+[a])
src=R/'client-source/age15-visual-r2120.js';text=src.read_text() if src.exists() else ''
pairs=re.findall(r"'(assets/[^']+\.webp)'\s*:\s*'(assets/r2120/[^']+\.webp)'",text)
ok('table has seven pairs',len(pairs)==7,len(pairs))
for o,d in pairs:
    if not (RT/d).exists():ok(d+' exists',False);continue
    A=Image.open(RT/o).convert('RGBA');B=Image.open(RT/d).convert('RGBA');ok(d+': same size',A.size==B.size,(A.size,B.size))
    if A.size!=B.size:continue
    aa,ba=A.getchannel('A'),B.getchannel('A');va=aa.point(lambda v:255 if v>24 else 0);vb=ba.point(lambda v:255 if v>14 else 0)
    if 'boss-corpse' in d:RB=blood(B)
    else:RB=B
    ok(d+': vivid red share <= 1.5%',share(vivid(RB),vb)<=.015,(round(share(vivid(A),va),3),round(share(vivid(RB),vb),3)))
    ra,rb=mean(redness(A),va),mean(redness(RB),va);ok(d+': redness <= 60% of original',rb<=ra*.6,(round(ra,1),round(rb,1)))
    ok(d+': not brighter',mean(B.convert('L'),va)<=mean(A.convert('L'),va)+1,(round(mean(A.convert('L'),va),1),round(mean(B.convert('L'),va),1)))
    ok(d+': never more opaque',ImageChops.subtract(ba,aa).getextrema()[1]<=6,ImageChops.subtract(ba,aa).getextrema())
    inter=sum(ImageChops.multiply(va,vb).histogram()[128:]);uni=sum(ImageChops.lighter(va,vb).histogram()[128:]);ok(d+': silhouette kept',inter/max(1,uni)>=.9,round(inter/max(1,uni),3))
    ok(d+': still readable',mean(ba,va)>=mean(aa,va)*.55,(round(mean(aa,va)),round(mean(ba,va))))
    ok(d+': file not heavier',(RT/d).stat().st_size<=(RT/o).stat().st_size*1.25,((RT/o).stat().st_size,(RT/d).stat().st_size))
# 심사(8.34) 지적: 보스 폭발의 속빛이 바닥과 같은 황갈색이라 마른 가지로 보였다 → 달아오른 불씨색(짙고 채도 높은 주황 + 밝은 노랑 속), 터진 뒤에는 식는다
B=Image.open(RT/'assets/r2120/boss-corpse-explosion.webp').convert('RGBA')
def ember(i):
    f=B.crop((i%6*256,i//6*256,i%6*256+256,i//6*256+256));px=[p for p in (f.get_flattened_data() if hasattr(f,"get_flattened_data") else f.getdata()) if p[3]>90]
    glow=[p for p in px if p[0]>=190 and p[0]-p[2]>=110 and p[1]<=p[0]*.74];core=[p for p in px if p[0]>=235 and p[1]>=195]
    return len(px),len(glow),len(core)
E=[ember(i) for i in range(24)]
def ratio(i):
    f=B.crop((i%6*256,i//6*256,i%6*256+256,i//6*256+256));q=sorted(p[1]/p[0] for p in (f.get_flattened_data() if hasattr(f,"get_flattened_data") else f.getdata()) if p[3]>90 and p[0]>=170 and p[0]-p[2]>=90)
    return round(q[len(q)//2],2) if q else 0
O=[ratio(i) for i in range(6,12)]
ok('boss burst: saturated ember glow in the burst frames (>=6% of solid pixels, frames 7-10)',all(E[i][1]>=E[i][0]*.06 for i in range(7,11)),E[7:11])
ok('boss burst: glow reads orange, not mustard (median g/r .38-.62 of the lit rim)',all(.38<=q<=.62 for q in O),O)
ok('boss burst: hot yellow core while bursting',all(E[i][2]>=40 for i in range(7,10)),E[7:10])
ok('boss burst: embers cool after the burst (frame 14+ under half of the peak glow)',max(e[1] for e in E[14:])<max(e[1] for e in E[7:11])*.5,[e[1] for e in E])
print(f'\n{n-bad} passed, {bad} failed');sys.exit(1 if bad else 0)
