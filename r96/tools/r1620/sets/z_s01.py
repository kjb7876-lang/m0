# S-01 꿰맨 장미의 집
from setkit import *
import numpy as np
RIB=0x120e13;RIBH=0x3a3038
def curve(P,n=6):
    """점들을 지나는 매끈한 곡선"""
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*Q[i])+(-Q[i-1]+Q[i+1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(-Q[i-1]+3*Q[i]-3*Q[i+1]+Q[i+2])*t**3))
    return [tuple(round(v,3) for v in q) for q in o]+[tuple(P[-1])]
def z3(TAB):
    z=Zone('sz115-S01-3',look='sz115-S01-3',cap={'color':0x2a1d1b,'plain':1});rs=random.Random(7)
    cx,cy=15.5,13.5
    z.decal('assets/r1620/decal/rose-rug.webp',cx-9.3,cy-3.1,cx+9.3,cy+3.1,color=0xf2e8e4)
    for n,x,y in TAB: z.put(n,cx+x,cy+y)
    z.solid(7,12,24,15)
    pitch=1.34;xs=[cx+(i-5)*pitch for i in range(11)];N=['w1','m0','w2','w0','m1','w3','m2','w1','m0','w0','m2'];S=['m2','w3','m0','w1','w0','m2','w2','m1','w3','m0','w1']
    for i,x in enumerate(xs):
        if i==8: z.put('s01_chair_n',x,cy-1.36)            # 빈 의자 하나(다음 손님 자리)
        else: z.put('s01_%s_n'%N[i],x,cy-1.36)
        if i==2: z.put('s01_chair_s',x,cy+1.36)
        else: z.put('s01_%s_s'%S[i],x,cy+1.36)
        # 등받이에서 벽 속까지 이어진 검은 리본 한 가닥(바닥에 늘어져 벽 밑으로 들어간다)
        for sg,wall,back in((-1,3.10,cy-1.36-.62),(1,25.90,cy+1.36+.62)):
            a=rs.uniform(-.30,.30);b=rs.uniform(-.34,.34);L=wall-back;pts=curve([(x,back),(x+a,back+L*.33),(x+b,back+L*.68),(x+b*.3,wall)]);z.line(RIB,.07,.9 if sg<0 else .62,pts)
    z.put('s01_host',cx-8.55,cy);                          # 식탁 맨 끝자리의 젊은 여자
    z.line(RIB,.085,.95,curve([(cx-9.15,cy),(cx-10.4,cy+.35),(cx-11.6,cy-.1),(3.10,cy)]))
    # 벽가의 시종 인형 + 사이사이 천장에서 내려온 시계
    dn=['na','nb','nb','nc','nd','nc'];
    for d,x in zip(dn,(10.2,13.1,16.0,18.9,21.8,24.7)): z.put('s01_doll_'+d,x,3.85)
    for d,y in(('wa',10.2),('wb',17.0),('wc',19.9)): z.put('s01_doll_'+d,3.85,y)
    for i,(c,x) in enumerate(((0,11.65),(2,14.55),(1,17.45),(0,20.35),(2,23.25),(1,26.15))): z.put('s01_clock%d'%c,x,4.05,up=[62,54,60,66,52,58][i])
    # 등: 장미빛 갓 스탠드 둘(식탁 양 끝), 복도 하나
    for x,y in((5.0,18.6),(27.4,19.4),(37.0,16.4)): z.lamp('g_roselamp',x,y,3.2,(1,.58,.36))
    # 복도: 들어오는 길에 깔린 좁은 깔개
    z.decal('assets/r1620/decal/rose-runner.webp',30.4,19.7,40.4,22.3,color=0xf2e8e4)
    return z
