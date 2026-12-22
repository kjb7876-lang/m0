#!/usr/bin/env python3
"""R1561 타격 파편 시트: Dots 가 칸마다 손으로 그린 흩어짐을 조각별로 따라가며 잘라 낸다(새 그림·중간 칸을 지어내지 않음, 원본은 그대로).
 먹 줄 = r1152 레이저 끝·페르소나 W 적중. 빛 줄 = 영웅마다 다른 시트(LIGHT 표, 대부분 그 영웅의 투사체 적중 시트)를 원래 색 그대로 — 색만 바꾼 변형을 만들지 않는다.
 한 조각을 다음 칸에서 가장 가까운 조각으로 이어 5칸(떨어짐·날림·가늘어짐·부서짐·티끌)을 만든다. 칸 사이 모양·크기 변화는 모두 원본 그림이고, 스크립트는 자르기·눕히기만 한다.
 출력: assets/r1561/impact-shards.webp — 가로 8칸(64x64, 빛 줄은 앞 3칸만), 세로 = 줄 10개(0 먹, 1~9 LIGHT 순서) × 5칸."""
import math,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
A=Path(__file__).resolve().parents[1]/'r96/runtime-text/assets'
CELL,N,STEPS,NL=64,8,5,3
# (영웅, 시트, 원본 칸 크기, 쓸 칸 번호, 다음 칸까지 이어 볼 거리[, 빛무리에서 조각을 가르는 알파])
LIGHT=[('hwando·ego','r945/hwando-ink-burst.webp',256,[6,7,8,9,10],44),('slayer','r912/pj09a-hit.webp',256,[2,3,4,5],44),('michaela','r912/pj03-hit.webp',256,[2,3,4,5],50),
 ('neon','r951/neon-lance-impact.webp',256,[11,12,13,14,15],40),('seoha','r912/pj06-hit.webp',256,[1,2,3,4,5],50,175),('lauren','r100/sig-hit-violet.webp',160,[7,8,9,10],34),
 ('hunter','r912/pj02-hit.webp',256,[2,3,4,5],50),('persona','r1152/laser-end.webp',256,[2,3,4,5,6],38),('gunner','r912/pj04-hit.webp',256,[3,4,5],50,110)]
def comps(cell,lo,skip,th=60):
    SRC=cell.shape[0];on=cell[...,3]>th;seen=np.zeros(on.shape,bool);out=[]
    for y,x in zip(*np.nonzero(on)):
        if seen[y,x]:continue
        stack=[(y,x)];seen[y,x]=True;pts=[]
        while stack:
            a,b=stack.pop();pts.append((a,b))
            for i in(-1,0,1):
                for j in(-1,0,1):
                    u,v=a+i,b+j
                    if 0<=u<SRC and 0<=v<SRC and on[u,v] and not seen[u,v]:seen[u,v]=True;stack.append((u,v))
        p=np.array(pts);c=p.mean(0)
        if len(pts)>=lo and not skip(p,c):out.append((p,c))
    return out
def far(a,p,b,q):# 이어 볼 두 조각의 색이 다르면(은 조각 → 붉은 꽃잎) 다른 조각이다
    u,v=(m[k[:,0],k[:,1],:3].astype(np.float32).mean(0) for m,k in((a,p),(b,q)));return np.abs(u/(u.max()+1)-v/(v.max()+1)).max()>.3
def tracks(name,SRC,frames,reach,th=60,grow=1.35):
    im=np.array(Image.open(A/name).convert('RGBA'));w=im.shape[1]//SRC;cells=[im[k//w*SRC:(k//w+1)*SRC,k%w*SRC:(k%w+1)*SRC] for k in frames]
    # 가운데에 붙은 큰 덩어리(광선·별)는 조각이 아니다
    mid=np.array([SRC/2,SRC/2]);skip=lambda p,c:np.hypot(*(p-mid).T).min()<16
    layers=[comps(c,3 if i>1 else 14,skip,th if i<2 else 60) for i,c in enumerate(cells)];out=[]
    for p0,c0 in sorted(layers[0],key=lambda q:-len(q[0])):
        line=[(0,p0)];c=c0;v=np.zeros(2)
        for i in range(1,len(cells)):
            best=min(layers[i],key=lambda q:np.hypot(*(q[1]-c-v)),default=None)
            if best is None or np.hypot(*(best[1]-c-v))>reach or len(best[0])>len(line[-1][1])*grow+6 or grow<1.5 and far(cells[i-1],line[-1][1],cells[i],best[0]):break
            line.append((i,best[0]));v=(best[1]-c)*.6;c=best[1]
        out.append((len(line),len(p0),cells,line,c0-mid))
    return out
def cut(cell,p):
    m=np.zeros(cell.shape[:2],bool);m[p[:,0],p[:,1]]=True
    for _ in range(2):m=m|np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1)
    q=cell.copy();q[...,3]=np.where(m,q[...,3],0);c=np.round(p.mean(0)).astype(int);r=52
    return Image.fromarray(np.pad(q,((r,r),(r,r),(0,0)))[c[0]:c[0]+2*r,c[1]:c[1]+2*r])
def strip(t):
    """한 조각의 5칸. 눕히는 각도와 배율은 첫 칸에서 한 번만 정해, 돌기와 줄어듦이 원본 그대로 남는다"""
    _,_,cells,line,out=t;p=line[0][1];w=p-p.mean(0);e=np.linalg.eigh(w.T@w)[1];ang=math.atan2(e[0,1],e[1,1])
    if math.cos(ang)*out[1]+math.sin(ang)*out[0]<0:ang+=math.pi
    pics=[cut(cells[i],q).rotate(math.degrees(ang),Image.BICUBIC) for i,q in line];x0,y0,x1,y1=pics[0].getbbox();s=min(46/(x1-x0),34/(y1-y0),2.6);res=[]
    for q in pics:
        n=round(q.width*s);q=q.resize((n,n),Image.LANCZOS);o=(n-CELL)//2;res.append(q.crop((o,o,o+CELL,o+CELL)))
    return res
def ink(q):
    a=np.asarray(q).astype(np.float32);rgb,al=a[...,:3],a[...,3:]/255;core=np.clip((rgb[...,:1]-rgb[...,1:2]-22)/75,0,1)
    col=rgb*np.array([.45,.6,.6],np.float32)*(1-core)+np.array([34,28,30],np.float32)*core
    # 어두운 바닥에서도 먹이 읽히게 둘레에 옅은 밝은 테
    solid=Image.fromarray((np.clip((al[...,0]-.4)/.3,0,1)*255).astype(np.uint8));halo=np.asarray(solid.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)[...,None]/255
    rim=halo*.5*(1-al);oa=al+rim;col=np.where(oa>0,(col*al+np.array([200,192,184],np.float32)*rim)/np.maximum(oa,1e-4),0)
    return Image.fromarray(np.concatenate([col.clip(0,255),(oa*255).clip(0,255)],-1).astype(np.uint8))
def pick(ts,n,name):
    ts=sorted(ts,key=lambda t:(-t[0],-t[1]))[:n];print(name,[(t[0],[len(q) for _,q in t[3]]) for t in ts]);assert len(ts)==n,(name,len(ts));return ts
def main(out):
    sheet=Image.new('RGBA',(CELL*N,CELL*(1+len(LIGHT))*STEPS))
    dark=pick([t for t in tracks('r1152/laser-end.webp',256,[3,4,5,6,7],38,grow=1.6)+tracks('r1152/w-hit.webp',256,[2,3,4,5],40,grow=1.6) if t[0]>=4],N,'먹')
    rows=[(dark,ink)]+[(pick([t for t in tracks(*a) if t[0]>=2 and t[1]>=40],NL,h),lambda q:q) for h,*a in LIGHT]
    for r,(ts,look) in enumerate(rows):
        for i,t in enumerate(ts):
            for f,q in enumerate((lambda s:s+s[-1:]*(STEPS-len(s)))(strip(t))):# 원본이 2~4칸이면 마지막 티끌 칸을 이어 보인다(게임에서 작아지며 옅어짐)
               sheet.paste(look(q),(i*CELL,(r*STEPS+f)*CELL))
    out.parent.mkdir(parents=True,exist_ok=True);sheet.putalpha(sheet.getchannel('A').point([0 if v<12 else min(255,(v*15+127)//255*255//15) for v in range(256)]));sheet.save(out,'WEBP',quality=60,method=6);print(out,sheet.size,out.stat().st_size)
main(Path(sys.argv[1]) if len(sys.argv)>1 else A/'r1561/impact-shards.webp')
