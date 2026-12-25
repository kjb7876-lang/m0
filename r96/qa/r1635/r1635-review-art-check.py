#!/usr/bin/env python3
"""#1686 심사 고침 그림 검사(PIL 만 씀): 눈에 보인 흠을 그림에서 바로 잰다 — 화면 검증 아님"""
import json,re,sys,subprocess,math
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[3];A=R/'r96/runtime-text/assets/r1620';n=bad=0
def ok(m,c,d=''):
    global n,bad;n+=1
    if not c: bad+=1;print('FAIL',m,'::',d)
def dec(k): p=A/'decal'/(k+'.webp');return Image.open(p).convert('RGBA') if p.exists() else None
lum=lambda p:p[0]*.3+p[1]*.59+p[2]*.11
def art(k):
    for f in sorted((R/'r96/client-source').glob('samong-set-r16*.js')):
        m=re.search(r'"%s":(\["reset\d+",[\d., -]+)'%k,f.read_text(encoding='utf8'))
        if m: v=json.loads(m[1].rstrip(', ')+']');return Image.open(A/'atlas'/(v[0]+'.webp')).convert('RGBA').crop((v[1],v[2],v[1]+v[3],v[2]+v[4]))
def lane(im,W,am=60):
    """비스듬한 길 깔개를 되돌려 세운다: 가로 = 길을 따라, 세로 = 길 폭. W = 폭(칸)/한 변(칸)"""
    q=im.rotate(45,Image.BICUBIC,expand=True);h=int(im.height*W);return q.crop((0,(q.height-h)//2,q.width,(q.height+h)//2))
# ⑦ RB 광장 바닥 시계: 글자판 안에 바닥이 비치는 잔구멍이 없다
c=dec('rb_plazaclock');w=c.width;k=w/13.2;px=c.load();s=[px[int((6.6+r*math.cos(a/40))*k),int((6.05+r*math.sin(a/40))*k)][3] for r in [i*.1 for i in range(5,43)] for a in range(251)]
ok('RB 광장 시계: 글자판이 꽉 차 있다(비치는 점 200 가운데 하나 아래)',sum(v<225 for v in s)/len(s)<.005,round(sum(v<225 for v in s)/len(s),3))
# ⑤ RF 호위 길: 반쯤 비치는 붓결이 물감 빛보다 까맣게 뜨지 않는다
for i in range(5):
    im=dec('xb_sixstroke%d'%i);im=im.resize((im.width//2,im.height//2),Image.BOX);P=list(im.getdata());f=[lum(p) for p in P if p[3]>=225];h=[lum(p) for p in P if 60<=p[3]<=170];dk=sum(v<sum(f)/len(f)*.42 for v in h)/max(1,len(h))
    ok('RF 호위 길 붓길 %d: 마른 자리의 어두운 얼룩이 스물에 하나 아래'%i,dk<.05,round(dk,3))
# ④ RF 정화의 길: 글자가 겹치지 않고 간격이 처음부터 끝까지 같다
def rows(im,W,x0,x1,th=150,min_=2):
    q=lane(im,W);px=q.load();o=[]
    for x in range(int(q.width*x0),int(q.width*x1)): o.append(sum(1 for y in range(q.height) if px[x,y][3]>th))
    return q,o
def pitch(o,mx,k):
    """글자 줄마다의 가운데와 간격. 한 글자 안의 획 사이 틈(칸의 .10 아래)은 같은 줄로 본다"""
    cut=mx*.03;run=[];on=None
    for i,v in enumerate(o+[0]):
        if v>cut and on is None: on=i
        elif v<=cut and on is not None: run.append((on,i));on=None
    m=[]
    for a,b in run:
        if m and a-m[-1][1]<.10*k: m[-1]=(m[-1][0],b)
        else: m.append((a,b))
    c=[(a+b)/2 for a,b in m if b-a>4];return c,[b-a for a,b in zip(c,c[1:])]
im=dec('xb_typelines');q=im.rotate(45,Image.BICUBIC,expand=True);cy=q.height/2;kx=im.width/11.96 if im.width else 1;px=q.load();SP=8*math.sqrt(2)*kx;xa=int((q.width-SP)/2);prof=[sum(1 for y in range(int(cy-2.3*kx),int(cy+2.3*kx)) if px[x,y][3]>150) for x in range(xa,xa+int(SP))];c,g=pitch(prof,max(prof),kx)
ok('RF 정화의 길 글 토막: 글자 줄이 열 넘게 저마다 떨어져 있다(겹침 없음)',10<=len(c)<=12,len(c))
ok('RF 정화의 길 글 토막: 글자 간격이 고르다(가장 큰 차이 12% 아래)',len(g)>=9 and max(g)-min(g)<.12*sum(g)/len(g),[round(v/kx,2) for v in g])
b=dec('xb_bloodtype');q=b.rotate(45,Image.BICUBIC,expand=True);kb=b.width/14.57;cy=q.height/2;px=q.load();S=15*kb;xb=int((q.width-S)/2);pb=[sum(1 for y in range(int(cy-2.3*kb),int(cy+2.3*kb)) if px[x,y][3]>150 and lum(px[x,y])<60) for x in range(xb,xb+int(4.6*kb))];c2,g2=pitch(pb,max(pb) or 1,kb)
ok('RF 정화의 길: 피로 바뀌는 토막도 같은 간격으로 이어진다',len(g2)>=2 and len(g)>0 and all(abs(v/kb-sum(g)/len(g)/kx)<.10 for v in g2[:3]) and abs(c2[0]/kb-c[0]/kx)<.12,[[round(v/kb,2) for v in g2],round(c2[0]/kb,2) if c2 else None])
# ② RB 호위 길: 눈더미에 푸른 그늘과 결이 있다
for a in('rb_snowbank0','rb_snowbank1'):
    P=[p for p in art(a).getdata() if p[3]>230];sn=[p for p in P if p[2]>=p[0]];L=[lum(p) for p in sn];m=sum(L)/len(L);sh=sum(1 for p in sn if p[2]-p[0]>26 and lum(p)<m*.86)/len(sn);sd=(sum((v-m)**2 for v in L)/len(L))**.5
    ok('RB 호위 길 %s: 푸른 그늘이 다섯에 하나 넘고 밝기 결이 있다'%a,sh>.20 and sd>26,(round(sh,2),round(sd,1)))
# ⑧ RE 정화의 길: 검은 구멍은 선로 자리에만, 가운데 두 칸 반은 자갈 그대로
g=dec('xb_gap');q=g.rotate(45,Image.BICUBIC,expand=True);kg=g.width/14.2;px=q.load();cy=q.height/2;hole=lambda v:max(sum(1 for x in range(q.width) if px[x,int(cy+(v+d)*kg)][3]>235 and lum(px[x,int(cy+(v+d)*kg)])<26)/kg for d in(-.1,0,.1))
ok('RE 정화의 길: 가운데 걷는 줄에는 검은 틈이 없고 두 선로 밑에만 있다',all(hole(v)<.2 for v in(-1.2,-.6,0,.6,1.2)) and hole(-3.55)>.6 and hole(3.55)>.6,[round(hole(v),2) for v in(-3.55,-1.2,0,1.2,3.55)])
# ⑩ RG 호위 길: 불 켜진 창
P=[p for p in art('xb_stonelamp').getdata() if p[3]>200];lit=sum(1 for p in P if p[0]>225 and p[1]>150 and p[2]<175)
ok('RG 호위 길 석등: 불 켜진 창이 또렷하다(몸의 백에 넷 넘게)',lit/len(P)>.04,round(lit/len(P),3))
print('R1635 심사 고침 그림 %d/%d 통과'%(n-bad,n));sys.exit(1 if bad else 0)
