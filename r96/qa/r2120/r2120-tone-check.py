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
src=R/'client-source/age15-visual-r2120.js';text=src.read_text() if src.exists() else ''
pairs=re.findall(r"'(assets/[^']+\.webp)'\s*:\s*'(assets/r2120/[^']+\.webp)'",text)
ok('table has seven pairs',len(pairs)==7,len(pairs))
for o,d in pairs:
    if not (RT/d).exists():ok(d+' exists',False);continue
    A=Image.open(RT/o).convert('RGBA');B=Image.open(RT/d).convert('RGBA');ok(d+': same size',A.size==B.size,(A.size,B.size))
    if A.size!=B.size:continue
    aa,ba=A.getchannel('A'),B.getchannel('A');va=aa.point(lambda v:255 if v>24 else 0);vb=ba.point(lambda v:255 if v>14 else 0)
    ok(d+': vivid red share <= 1.5%',share(vivid(B),vb)<=.015,(round(share(vivid(A),va),3),round(share(vivid(B),vb),3)))
    ra,rb=mean(redness(A),va),mean(redness(B),va);ok(d+': redness <= 60% of original',rb<=ra*.6,(round(ra,1),round(rb,1)))
    ok(d+': not brighter',mean(B.convert('L'),va)<=mean(A.convert('L'),va)+1,(round(mean(A.convert('L'),va),1),round(mean(B.convert('L'),va),1)))
    ok(d+': never more opaque',ImageChops.subtract(ba,aa).getextrema()[1]<=6,ImageChops.subtract(ba,aa).getextrema())
    inter=sum(ImageChops.multiply(va,vb).histogram()[128:]);uni=sum(ImageChops.lighter(va,vb).histogram()[128:]);ok(d+': silhouette kept',inter/max(1,uni)>=.9,round(inter/max(1,uni),3))
    ok(d+': still readable',mean(ba,va)>=mean(aa,va)*.55,(round(mean(aa,va)),round(mean(ba,va))))
    ok(d+': file not heavier',(RT/d).stat().st_size<=(RT/o).stat().st_size*1.25,((RT/o).stat().st_size,(RT/d).stat().st_size))
print(f'\n{n-bad} passed, {bad} failed');sys.exit(1 if bad else 0)
