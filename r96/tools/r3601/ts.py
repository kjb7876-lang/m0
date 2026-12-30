"""사념체 서른하나 공용 틀(R3601): 게임이 쓰던 2D 자세 그림 열한 장(선 자세 셋, 당김·닿음 셋씩, 시전 웅크림·터뜨림)을 자르지 않고 뼈에 물려 잇는다.
 관절 표는 ts_data.py 의 문자열: 그림 이름, 골반 가슴 목 정수리 | 치는 팔(어깨 팔꿈치 손목 [끝]) | 다른 팔. 단위는 1024 칸의 10분의 1."""
import sys;sys.path.insert(0,'/tmp/sp31')
import math,numpy as np
import prep
from drift import N as K_
from spec import ts_data as TD
from cards import cards
import cv2
ALIAS=dict(P='SP',A='SA')
def hems(im,hip,n=6,wide=26.,arms=()):
    """자락 줄: 골반 아래의 실루엣을 고르게 나눠 바닥까지"""
    al=im[...,3].copy()
    for g in arms:   # 골반 아래로 내려온 손과 무기는 자락으로 세지 않는다
        for a,b in zip(g[1:],g[2:]):cv2.line(al,(int(a[0]),int(a[1])),(int(b[0]),int(b[1])),0,64)
        if len(g)>2:cv2.circle(al,(int(g[2][0]),int(g[2][1])),50,0,-1)
    ys=np.where((al>70).sum(1)>6)[0];b=float(ys.max());y0=min(hip[1]+45,b-90);R=[y0,y0+(b-y0)*.5,b-10];o=[];c0=hip[0];S=[]
    for y in R:
        q=np.where(al[int(y)-6:int(y)+7].max(0)>70)[0];w=wide*10
        q=q[abs(q-c0)<w] if len(q) else q
        if len(q)<4:q=np.array([c0-30,c0+30])
        l,r=float(np.percentile(q,4)),float(np.percentile(q,96));S.append((l,r));c0=(l+r)/2;wide=30.
    for i in range(n):
        u=i/(n-1);o.append([(l+(r-l)*(.5+(u-.5)*.86),y) for (l,r),y in zip(S,R)])
    return o
def parse(k,v,s,im):
    G=[[tuple(float(x)*10 for x in p.split(',')) for p in g.split() if p!='-'] for g in s.split('|')];hip,chest,neck,top=G[0];mid=lambda t:tuple(np.array(hip)*(1-t)+np.array(chest)*t)
    j=dict(hip=hip,waist=mid(.42),chest=chest,neck=neck,top=top,hem=hems(im,hip,arms=[g for g in G[1:] if g]))
    for n,g in zip('RL',G[1:]):
        if g:j[n]=g
    return j
def sink_(k,d):
    k=dict(k);k['y']=k.get('y',0)-d;k['x']=k.get('x',0)+d*.25;k['hips']=k.get('hips',0)-34*d;k['head']=k.get('head',0)+20*d;return k
def acts(q,has):
    ACT={};a2=q.get('a2',('K','SA') if 'K' in has else ('SP','SA'));L=q.get('lunge',1.);sl=q.get('slam',1.)
    ACT[('atk1','S')]=dict(T=1.86,seg=[(0,'S'),(.20,'SP'),(.785,'SA'),(1.32,'S')],shake=[(.44,.72,1.),(.90,1.04,1.)],K=[
     (0,{'S':1},{}),(.09,{'S':1},K_(y=-.05,x=.02,hips=-4,chest=-3,head=2)),(.20,{'S':.45,'SP':.55},K_(y=-.05,x=-.06,hips=1)),(.36,{'SP':1.05,'S':-.05},K_(y=-.07,x=-.15*L,hips=6,spine=2,chest=6,head=-6)),(.54,{'SP':1},K_(y=-.10,x=-.19*L,hips=8,spine=3,chest=8,head=-8)),(.70,{'SP':1.04,'SA':-.04},K_(y=-.12,x=-.22*L,hips=9,spine=3,chest=9,head=-9)),(.745,{'SP':1},K_(y=-.09,x=-.12*L,hips=3,chest=3,head=-4)),
     (.785,{'SP':.45,'SA':.55},K_(y=-.03,x=.12*L,hips=-6)),(.86,{'SA':1.03,'SP':-.03},K_(y=-.06,x=.35*L,hips=-11,chest=-5,head=4)),(.93,{'SA':1.06,'SP':-.06},K_(y=-.08,x=.39*L,hips=-13,chest=-7,head=5)),(1.12,{'SA':1},K_(y=-.07,x=.37*L,hips=-12,chest=-6,head=4)),(1.32,{'SA':.55,'S':.45},K_(y=-.03,x=.18*L,hips=-4)),(1.56,{'S':1.04,'SA':-.04},K_(y=-.04,chest=2,head=-2)),(1.86,{'S':1},{})])
    p,a=a2
    ACT[('atk2','S')]=dict(T=2.10,seg=[(0,'S'),(.24,p),(.785,a),(1.48,'S')],shake=[(.48,.72,1.2),(.92,1.10,1.3)],K=[
     (0,{'S':1},{}),(.11,{'S':1},K_(y=-.08,hips=-5,chest=-5,head=-3)),(.24,{'S':.45,p:.55},K_(y=.0,x=-.04,hips=2)),(.42,{p:1.06,'S':-.06},K_(y=.15*sl,x=-.13,hips=8,spine=3,chest=8,head=6)),(.58,{p:1},K_(y=.18*sl,x=-.15,hips=10,spine=4,chest=10,head=7)),(.70,{p:1.03,a:-.03},K_(y=.20*sl,x=-.17,hips=12,spine=4,chest=11,head=8)),(.745,{p:1},K_(y=.15*sl,x=-.07,hips=5,chest=4,head=2)),
     (.785,{p:.45,a:.55},K_(y=.03,x=.12*L,hips=-10,chest=-4)),(.86,{a:1.03,p:-.03},K_(y=-.18,x=.35*L,hips=-25,spine=-5,chest=-10,head=6)),(.93,{a:1.05,p:-.05},K_(y=-.24,x=.39*L,hips=-29,spine=-6,chest=-12,head=9)),(1.06,{a:1},K_(y=-.21,x=.37*L,hips=-26,spine=-5,chest=-11,head=8)),(1.28,{a:1},K_(y=-.20,x=.35*L,hips=-25,spine=-5,chest=-10,head=7)),(1.48,{a:.55,'S':.45},K_(y=-.08,x=.17*L,hips=-9,chest=-3)),(1.76,{'S':1.03,a:-.03},K_(y=-.03,chest=2,head=-2)),(2.10,{'S':1},{})])
    fan=lambda u:[[0,0,0,0,0],[.16,-3*u,-2*u,0,0],[.44,-7*u,-5*u,-2*u,0],[.80,-8*u,-6*u,-2*u,0],[.98,9*u,6*u,3*u,0],[1.16,7*u,5*u,2*u,0],[1.55,4*u,2*u,0,0],[2.25,0,0,0,0]]
    for v,P,A in (('S',*(('K','H') if 'K' in has else ('SP','SA'))),('F','FP','FA'),('B','BP','BA')):
        k=dict(S=1.,F=.45,B=.45)[v]
        ACT[('cast',v)]=dict(T=2.25,seg=[(0,v),(.30,P),(.925,A),(1.62,v)],shake=[(.50,.86,1.7),(.99,1.36,1.3)],bend=fan,K=[(0,{v:1},{}),(.12,{v:1},K_(y=-.05,hips=-3*k,chest=-4*k)),(.30,{v:.45,P:.55},K_(y=-.08,hips=-5*k,chest=-5*k,head=-5*k)),(.46,{P:1.04,v:-.04},K_(y=-.11,hips=-7*k,spine=-3*k,chest=-7*k,head=-8*k)),(.66,{P:1},K_(y=-.13,hips=-8*k,spine=-4*k,chest=-8*k,head=-10*k)),(.85,{P:1},K_(y=-.15,hips=-9*k,spine=-4*k,chest=-9*k,head=-11*k)),(.925,{P:.5,A:.5},K_(y=-.02)),
         (.98,{A:1.03,P:-.03},K_(y=.17,x=-.03*k,hips=5*k,spine=3*k,chest=6*k,head=8*k)),(1.08,{A:1.05,P:-.05},K_(y=.22,x=-.04*k,hips=6*k,spine=3*k,chest=8*k,head=10*k)),(1.36,{A:1},K_(y=.19,x=-.03*k,hips=5*k,spine=3*k,chest=6*k,head=8*k)),(1.62,{A:.5,v:.5},K_(y=.07,hips=2*k,chest=3*k)),(1.92,{v:1.03,A:-.03},K_(y=-.03,chest=-1.5*k)),(2.25,{v:1},{})])
    for v,g in (('F',1.),('B',-1.)):
        P,A=v+'P',v+'A'
        ACT[('atk1',v)]=dict(T=1.86,seg=[(0,v),(.20,P),(.785,A),(1.32,v)],shake=[(.44,.72,1.),(.90,1.04,1.)],K=[(0,{v:1},{}),(.09,{v:1},K_(y=-.05,chest=-2*g,head=2*g)),(.20,{v:.45,P:.55},K_(y=.0,x=-.02*g)),(.36,{P:1.05,v:-.05},K_(y=.07,x=-.05*g,hips=-4*g,chest=-4*g,head=4*g)),(.54,{P:1},K_(y=.09,x=-.06*g,hips=-5*g,chest=-5*g,head=5*g)),(.70,{P:1.04,A:-.04},K_(y=.11,x=-.07*g,hips=-6*g,chest=-6*g,head=6*g)),(.745,{P:1},K_(y=.07,x=-.04*g,hips=-3*g)),
         (.785,{P:.45,A:.55},K_(y=-.04*g)),(.86,{A:1.03,P:-.03},K_(y=-.22*g,x=.03*g,hips=5*g,chest=6*g,head=-4*g)),(.93,{A:1.06,P:-.06},K_(y=-.28*g,x=.04*g,hips=6*g,chest=8*g,head=-5*g)),(1.12,{A:1},K_(y=-.26*g,x=.04*g,hips=5*g,chest=7*g,head=-5*g)),(1.32,{A:.55,v:.45},K_(y=-.12*g,hips=2*g)),(1.56,{v:1.04,A:-.04},K_(y=-.03)),(1.86,{v:1},{})])
        ACT[('atk2',v)]=dict(T=2.10,seg=[(0,v),(.24,P),(.785,A),(1.48,v)],shake=[(.48,.72,1.2),(.92,1.10,1.3)],K=[(0,{v:1},{}),(.11,{v:1},K_(y=-.08)),(.24,{v:.45,P:.55},K_(y=.03,x=.02*g)),(.42,{P:1.08,v:-.08},K_(y=.18,x=.05*g,hips=5*g,chest=5*g,head=-3*g)),(.58,{P:1.04,A:-.04},K_(y=.21,x=.06*g,hips=6*g,chest=6*g,head=-4*g)),(.70,{P:1.07,A:-.07},K_(y=.23,x=.07*g,hips=7*g,chest=7*g,head=-5*g)),(.745,{P:1},K_(y=.17,x=.03*g,hips=3*g)),
         (.785,{P:.45,A:.55},K_(y=.0)),(.86,{A:1.05,P:-.05},K_(y=-.27*g,x=-.04*g,hips=-7*g,chest=-7*g,head=4*g)),(.93,{A:1.10,P:-.10},K_(y=-.34*g,x=-.05*g,hips=-9*g,chest=-9*g,head=5*g)),(1.06,{A:1},K_(y=-.31*g,x=-.05*g,hips=-8*g,chest=-8*g,head=5*g)),(1.28,{A:1},K_(y=-.29*g,x=-.04*g,hips=-7*g,chest=-7*g,head=4*g)),(1.48,{A:.55,v:.45},K_(y=-.13*g,hips=-3*g)),(1.76,{v:1.03,A:-.03},K_(y=-.03)),(2.10,{v:1},{})])
    for v,k in (('S',1.),('F',.55),('B',-.55)):
        d=1. if v=='S' else -.4*(1 if v=='F' else -1);w=9*k
        ACT[('hit',v)]=dict(T=.62,seg=[(0,v)],m={},K=[(0,{v:1},{}),(.05,{v:1},K_(x=-.09*d,y=.03,hips=9*k,spine=5*k,chest=11*k,neck=4*k,head=14*k,armR=-w,foreR=-w,armL=w,foreL=w)),(.15,{v:1},K_(x=-.13*d,y=-.04,hips=7*k,spine=3*k,chest=6*k,head=2*k,armR=-w*.4,armL=w*.4)),(.34,{v:1},K_(x=-.05*d,y=-.03,hips=-2*k,chest=-3*k,head=-6*k)),(.62,{v:1},{})])
    def fa(v,k):return [(0,{v:1},{}),(.08,{v:1},K_(x=-.08*k,y=.06,hips=9*k,spine=5*k,chest=12*k,neck=4*k,head=15*k,armR=-9*k,armL=9*k)),(.34,{v:1},K_(x=-.12*k,y=.13,hips=10*k,spine=4*k,chest=9*k,head=4*k,armR=9*k,armL=-9*k)),(.60,{v:1},K_(x=-.06*k,y=-.10,hips=2*k,spine=-2*k,chest=-6*k,neck=-3*k,head=-12*k))]
    z=[0,0,0,0];fb={}
    for i in range(6):
        u=i/2.5-1;k=14*u;fb[f'c{i}']=[[0,*z],[.34,8*u,5*u,0,0],[.62,-4*u,-3*u,0,0],[.88,k,k*.5,k*.25,0],[1.40,k*1.1,k*.55,k*.25,0],[1.90,k*1.15-3,k*.6,k*.25,0],[3.,k*1.15-3,k*.6,k*.25,0]]
    fb.update({f'c{6+i}':b for i,b in enumerate(q.get('tb',()))})
    for i,d in enumerate(q.get('hb',())):      # 누운 뒤 자락이 바닥을 따라 눕게 자락마다 더 돌린다
        for z in fb[f'c{i}']:
            if z[0]>1.5:z[1]+=d;z[2]+=d*.5
    s=q.get('sink',-.50);end=q.get('fall','bow')
    FALL=dict(SW=.62,shake=[(.92,1.40,1.)],bend=fb,a=dict(S=fa('S',1.),F=fa('F',.5),B=fa('B',.5)),b=[(.62,{'S':1},K_(x=-.03,y=-.16,spine=-3,chest=-7,neck=-3,head=-13)),(.84,{'S':1},K_(x=0,y=s*.72,hips=-6,spine=-6,chest=-11,neck=-5,head=-18)),(.98,{'S':1},K_(x=0,y=s*.67,hips=-3,spine=-4,chest=-7,neck=-2,head=-10)),(1.38,{'S':1},K_(x=.02,y=s*.76,hips=-9,spine=-8,chest=-13,neck=-5,head=-20)),
     (1.62,{'S':1},K_(x=.08,y=s*.94,hips=-26,spine=-12,chest=-19,neck=-6,head=-18)),(1.84,{'S':1},K_(x=.15,y=s*1.08,hips=-42,spine=-14,chest=-21,neck=-5,head=-9)),(1.96,{'S':1},K_(x=.15,y=s*1.04,hips=-39,spine=-12,chest=-18,neck=-3,head=-4)),(2.12,{'S':1},K_(x=.155,y=s*1.09,hips=-43,spine=-14,chest=-21,neck=-6,head=-11))])
    if end=='back':FALL['b']=[(.62,{'S':1},K_(x=-.06,y=-.12,spine=3,chest=6,neck=2,head=8)),(.84,{'S':1},K_(x=-.05,y=s*.62,hips=-4,spine=-3,chest=-6,neck=-4,head=-16)),(.98,{'S':1},K_(x=-.05,y=s*.58,hips=-2,spine=-2,chest=-3,neck=-2,head=-8)),(1.38,{'S':1},K_(x=-.06,y=s*.70,hips=8,spine=4,chest=6,neck=3,head=6)),
     (1.62,{'S':1},K_(x=-.12,y=s*.92,hips=26,spine=9,chest=13,neck=5,head=12)),(1.84,{'S':1},K_(x=-.20,y=s*1.08,hips=43,spine=11,chest=16,neck=6,head=17)),(1.96,{'S':1},K_(x=-.20,y=s*1.04,hips=40,spine=9,chest=13,neck=4,head=10)),(2.12,{'S':1},K_(x=-.205,y=s*1.09,hips=44,spine=11,chest=16,neck=6,head=18))]
    if end=='lie':      # 가는 몸: 휘지 않고 등부터 길게 눕는다
        L=q.get('lie',-.80);h=q.get('lieA',0);FALL['b']=[(.62,{'S':1},K_(x=-.06,y=-.12,spine=3,chest=6,neck=2,head=8)),(.84,{'S':1},K_(x=-.05,y=s*.62,hips=-4,spine=-3,chest=-6,neck=-4,head=-16)),(.98,{'S':1},K_(x=-.05,y=s*.58,hips=-2,spine=-2,chest=-3,neck=-2,head=-8)),(1.38,{'S':1},K_(x=-.06,y=s*.70,hips=12,spine=4,chest=6,neck=3,head=6)),
         (1.62,{'S':1},K_(x=-.06,y=L*.80,hips=46,spine=5,chest=6,neck=2,head=6)),(1.84,{'S':1},K_(x=-.02,y=L*1.01,hips=78+h,spine=2,chest=3,neck=1,head=4)),(1.96,{'S':1},K_(x=-.02,y=L*.96,hips=73+h,spine=5,chest=5,neck=3,head=9)),(2.12,{'S':1},K_(x=-.02,y=L,hips=77+h,spine=2,chest=3,neck=1,head=5))]
    if q.get('lieK'):FALL['b']=[(t,w,m if t<1.8 else {**m,**{n:m.get(n,0)+x for n,x in q['lieK'].items()}}) for t,w,m in FALL['b']]      # 누운 뒤 머리와 손이 몸 밖으로 보이게
    if end=='kneel':FALL['b']=[(.62,{'S':1},K_(x=-.02,y=-.18,hips=2,spine=-2,chest=-4,head=-8)),(.84,{'S':1},K_(x=0,y=s*.86,hips=3,spine=-6,chest=-14,neck=-6,head=-20)),(.98,{'S':1},K_(x=0,y=s*.80,hips=3,spine=-4,chest=-9,neck=-3,head=-11)),(1.38,{'S':1},K_(x=.01,y=s*.88,hips=2,spine=-6,chest=-12,neck=-4,head=-14)),
     (1.62,{'S':1},K_(x=.02,y=s*1.02,hips=-3,spine=-11,chest=-20,neck=-9,head=-24)),(1.84,{'S':1},K_(x=.03,y=s*1.15,hips=-8,spine=-15,chest=-27,neck=-11,head=-29)),(1.96,{'S':1},K_(x=.03,y=s*1.12,hips=-7,spine=-14,chest=-24,neck=-9,head=-25)),(2.12,{'S':1},K_(x=.032,y=s*1.16,hips=-8,spine=-15,chest=-27,neck=-11,head=-30))]
    if 'hunch' in q:ACT[('atk2','S')]['K']=[(t,w,{n:x*q['hunch'] if n in('hips','spine','chest','head') and .8<t<1.6 else x for n,x in m.items()}) for t,w,m in ACT[('atk2','S')]['K']]      # 둘째 공격에서 몸이 활처럼 접히지 않게
    for c,d in (('atk1',q.get('d1',0)),('atk2',q.get('d2',0))):      # 영웅 머리 위로 지나가지 않게 치는 순간 몸을 던져 내려온다
        if not d:continue
        o=[]
        for z in ACT[(c,'S')]['K']:
            t=z[0];w=0 if t<.75 or t>1.6 else .35 if t<.8 else 1. if t<1.3 and not(c=='atk1' and t>1.2) else .5
            o.append((z[0],z[1],sink_(z[2],d*w)))
        ACT[(c,'S')]['K']=o
    return ACT,FALL
def merge(ACT,has):
    """그림이 없는 자세(당김 그림이 없는 쪽)는 선 자세로 바꿔 몫을 더한다"""
    f=lambda n:n if n in has else n[0]
    for q in ACT.values():
        g=[]
        for t,n in q['seg']:
            n=f(n)
            if not g or g[-1][1]!=n:g.append((t,n))
        q['seg']=g;K=[]
        for t,w,m in q['K']:
            o={}
            for n,x in w.items():o[f(n)]=o.get(f(n),0)+x
            K.append((t,o,m))
        q['K']=K
def unglow(im):
    """그림에 남은 희뿌연 바탕(깃 사이의 매끈한 흰 빛)을 지운다: 매끈한 자리를 씨로 삼아 이어진 흰 곳까지 넓힌다"""
    from scipy import ndimage as nd
    im=im.copy();rgb=im[...,:3];al=im[...,3];g=rgb.mean(2);cool=cv2.GaussianBlur(rgb[...,2]-rgb[...,0],(0,0),1.5);d=np.abs(g-cv2.GaussianBlur(g,(0,0),2.2));tx=cv2.GaussianBlur(d,(0,0),2.5);on=al>12
    seed=cv2.erode((on&(tx<3.6)&((g>205)|(cool>-4)&(g>95))).astype(np.uint8),np.ones((9,9),np.uint8))>0;seed|=cv2.erode((on&(tx<4.5)&(g>226)).astype(np.uint8),np.ones((5,5),np.uint8))>0
    white=on&((g>214)|(cool>-5)&(g>150)&(tx<6))
    edge=nd.binary_dilation(~on,iterations=4)&on&(g>205)   # 바깥 테두리의 흰 점줄
    m=nd.binary_propagation(seed,mask=white|seed);m=nd.binary_dilation(m,iterations=3)&on&(g>200)|m|edge
    w=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1);im[...,3]=al*np.clip(1.15-w*1.7,0,1)
    l,n=nd.label(im[...,3]>40);z=np.r_[1e9,nd.sum(np.ones_like(l),l,range(1,n+1))];im[...,3][z[l]<220]=0
    k=im[...,3]>40;h=nd.binary_dilation(~nd.binary_opening(k,iterations=2)&k,iterations=1)&k&(g>195);im[...,3][h]=0;return im
def dense(im):
    """반투명한 회색 뒷모습 자락을 앞모습처럼 짙게"""
    im=im.copy();im[...,3]=np.clip(im[...,3]*1.25,0,255);g=im[...,:3].mean(2,keepdims=True);im[...,:3]=np.where(g<215,im[...,:3]*.80,im[...,:3]);return im
def make(k):
    D=TD.T[k];q=D.get('q',{});R={}
    for l in D['J'].strip().splitlines():n,s=l.strip().split(' ',1);R[ALIAS.get(n,n)]=s
    ART={v:c for v,c in cards(k).items() if v in R};im={v:prep.cell(k,*ART[v]) for v in ART};J={v:parse(k,v,R[v],im[v]) for v in ART}
    for v,w in D.get('wipe',{}).items():J[v]['wipe']=w
    for v,c in D.get('tail',{}).items():J[v]['hem'].append([(x*10.,y*10.) for x,y in c])   # 따로 길게 끌리는 자락 한 줄
    ln=lambda j:sum(math.dist(a,b) for a,b in ((j['hip'],j['chest']),(j['chest'],j['neck']),(j['neck'],j['top'])));L0=ln(J['S'])
    for v,j in J.items():   # 시트마다 몸이 조금씩 작거나 크게 그려진 것을 몸 길이로 맞춘다
        r=ln(j)/L0;r=r**.5 if v[0] in 'FB' else r;j['k']=D.get('k',{}).get(v,1. if abs(r-1)<.06 else round(max(.8,min(1.25,r)),3))
        b=np.where((im[v][...,3]>70).any(1))[0].max();j['gy']=float(b);j['cx']=J['S' if v in('K','H') else v[0]]['hip'][0]
    ACT,FALL=acts(q,J);merge(ACT,J);fx={'sn01':(unglow,('F','FA','B','BA')),'ts12':(dense,('B','BP','BA'))}.get(k,(None,()))
    return dict(N=k,H=1.95,NAME=TD.NM[k],GAME=TD.NM[k],ZONE='',ART=ART,J=J,CUT={v:[] for v in J},FIX={v:fx[0] for v in fx[1]},SPECK=D.get('speck',60),SCALE={v:.56 for v in J},CLOTH=dict(c=dict(w=8.5,c=4.6,wind=.9,max=18)),FAR=1.,TIPY=None,AIM=.36,HOVER=dict(r=.40,a=.34,y=1.0),FRAME='drift',
     MOVE=dict(ACT=ACT,FALL=FALL,SURGE=dict(T=1.25,lean=12.,open=8.,close=-7.,back=-8.,up=.055,arm=1.2),TI=5.4),SHEET={},GAMEROW=dict(kid=k,file=k,size='',art=''))
