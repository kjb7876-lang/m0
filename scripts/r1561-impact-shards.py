#!/usr/bin/env python3
"""R1561 타격 파편 시트: 이미 게임에 있는 Dots 적중 시트에서 떨어져 나온 조각만 골라 한 장으로 모은다(새 그림을 지어내지 않음, 원본은 그대로).
 먹 조각 = assets/r1214/dark-impact8.webp 3~5칸, 빛 조각 = assets/r100/sig-hit-pale.webp 6~9칸.
 출력: r96/client-source 의 자산 폴더 assets/r1561/impact-shards.webp — 가로 12조각(64x64), 세로 = 색 8가지 × 5칸(튀기·구르기·삭음·부서짐·티끌). 색 = 흰빛(환도 고유색 먹·흰), 크림슨, 민트, 아이스, 바이올렛, 주홍, 코발트.
 조각은 긴 쪽이 가로가 되도록 눕혀 둔다(게임에서 날아가는 방향으로 돌린다)."""
import math,sys
from pathlib import Path
import numpy as np
from PIL import Image
A=Path(__file__).resolve().parents[1]/'r96/runtime-text/assets'
CELL,N=64,12
# 색은 hero-palette-r302.js 영웅 고유색: 먹, 흰빛(환도 고유색 먹·흰), 크림슨, 민트, 아이스, 바이올렛, 주홍, 코발트
TINT=[None,(240,238,230),(222,22,52),(62,230,193),(120,206,255),(164,98,255),(255,96,40),(70,124,255)]
def pieces(name,cell,frames,lo,hi):
    im=np.array(Image.open(A/name).convert('RGBA'));out=[]
    for k in frames:
        c=im[:cell,k*cell:(k+1)*cell];on=c[...,3]>70;seen=np.zeros(on.shape,bool)
        for y,x in zip(*np.nonzero(on)):
            if seen[y,x]:continue
            stack=[(y,x)];seen[y,x]=True;pts=[]
            while stack:
                a,b=stack.pop();pts.append((a,b))
                for i in(-1,0,1):
                    for j in(-1,0,1):
                        u,v=a+i,b+j
                        if 0<=u<cell and 0<=v<cell and on[u,v] and not seen[u,v]:seen[u,v]=True;stack.append((u,v))
            if not lo<=len(pts)<=hi:continue
            p=np.array(pts);m=np.zeros(on.shape,bool);m[p[:,0],p[:,1]]=True
            for _ in range(2):m=m|np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1)
            q=c.copy();q[...,3]=np.where(m,q[...,3],0)
            y0,x0=np.maximum(p.min(0)-3,0);y1,x1=p.max(0)+4;w=p-p.mean(0);e=np.linalg.eigh(w.T@w)
            ang=math.degrees(math.atan2(e[1][0,1],e[1][1,1]));out.append((len(pts),Image.fromarray(q[y0:y1,x0:x1]).rotate(ang,Image.BICUBIC,expand=True)))
    out.sort(key=lambda r:-r[0]);return [r[1] for r in out]
def fit(p):
    p=p.crop(p.getbbox());s=min(56/p.width,40/p.height,3.0);p=p.resize((max(1,round(p.width*s)),max(1,round(p.height*s))),Image.LANCZOS)
    c=Image.new('RGBA',(CELL,CELL));c.paste(p,((CELL-p.width)//2,(CELL-p.height)//2));return c
def noise(seed):
    # 삭아 가는 자리(고정 씨앗이라 다시 만들어도 같은 그림)
    r=np.random.default_rng(seed);n=Image.fromarray((r.random((11,11))*255).astype(np.uint8)).resize((CELL,CELL),Image.BICUBIC)
    f=Image.fromarray((r.random((26,26))*255).astype(np.uint8)).resize((CELL,CELL),Image.BICUBIC);return np.asarray(n,np.float32)/255*.6+np.asarray(f,np.float32)/255*.4
def steps(c,seed,dark=False):
    """한 조각 → 5칸: 튀기, 구르기(납작해짐), 가장자리부터 먹으로 삭음, 부서짐, 먹 티끌"""
    n=noise(seed);out=[]
    for i,(flat,cut,ink) in enumerate([(1,0,0),(.62,.12,.1),(.9,.36,.45),(.55,.52,.85),(.8,.66,1)]):
        h=max(6,round(CELL*flat));q=Image.new('RGBA',(CELL,CELL));q.paste(c.resize((CELL,h),Image.LANCZOS),(0,(CELL-h)//2));a=np.asarray(q).astype(np.float32).copy()
        al=a[...,3]/255;keep=np.clip((n*.75+al*.25-cut)/.07,0,1) if cut else 1;edge=np.clip(1-(n*.75+al*.25-cut)/.22,0,1) if cut else 0
        m=np.clip(ink+edge*.7,0,1) if cut else np.zeros_like(al);m=m[...,None];a[...,:3]=a[...,:3]*(1-m)+np.array([26,20,24])*m;a[...,3]=a[...,3]*keep;a=a.clip(0,255)
        if dark or i>1:# 먹 조각은 어두운 바닥에 묻힌다 → 속을 짙게, 둘레에 옅은 밝은 테 1px
            if dark:a[...,:3]*=.55;a[...,3]=np.clip(a[...,3]*1.5,0,255)
            on=a[...,3]>90;g=on.copy()
            for ax,d in((0,1),(0,-1),(1,1),(1,-1)):g|=np.roll(on,d,ax)
            rim=g&~on;a[rim]=[196,188,180,150]
        out.append(Image.fromarray(a.astype(np.uint8)))
    return out
def main(out):
    ink=pieces('r1214/dark-impact8.webp',128,[3,4,5],24,420)[:N];pale=pieces('r100/sig-hit-pale.webp',160,[6,7,8,9],24,420)[:N]
    assert len(ink)==N and len(pale)==N,(len(ink),len(pale))
    sheet=Image.new('RGBA',(CELL*N,CELL*len(TINT)*5))
    for r,t in enumerate(TINT):
        for i,p in enumerate(ink if t is None else pale):
            c=fit(p)
            if t:
                c=c.resize((CELL,CELL*3//5),Image.LANCZOS);q=Image.new('RGBA',(CELL,CELL));q.paste(c,(0,CELL//5));c=q
                a=np.array(c).astype(np.float32);l=a[...,:3].max(-1,keepdims=True)/255
                # 흐린 가장자리를 깎아 또렷한 불꽃 조각으로, 가운데 심지만 밝게
                k=np.clip((a[...,3:]/255-.38)/.34,0,1);core=np.clip((l*k-.72)/.28,0,1)
                a[...,:3]=np.clip(np.array(t)*(.55+.45*l)*(1-core*.45)+255*core*.45,0,255);a[...,3:]=k*255;c=Image.fromarray(a.astype(np.uint8))
            for f,q in enumerate(steps(c,100+i,t is None)):sheet.paste(q,(i*CELL,(r*5+f)*CELL))
    out.parent.mkdir(parents=True,exist_ok=True);sheet.putalpha(sheet.getchannel('A').point([0 if v<12 else min(255,(v*11+127)//255*255//11) for v in range(256)]));sheet.save(out,'WEBP',quality=36,method=6);print(out,sheet.size,out.stat().st_size)
main(Path(sys.argv[1]) if len(sys.argv)>1 else A/'r1561/impact-shards.webp')
