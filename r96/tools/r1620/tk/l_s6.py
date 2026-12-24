# S-06 구역 바닥·벽 (23 → 12)
from l_s7 import *
import os
YX=lambda:np.mgrid[0:S,0:S].astype(np.float32)/U
def scuff(s,n,seed,c,L=(.3,.9),w=.010,mix=.35):
    r=np.random.RandomState(seed)
    for _ in range(n):
        x,y,a,l=r.uniform(.2,T-.2),r.uniform(.2,T-.2),r.uniform(0,3.14),r.uniform(*L)/2;P=[(x-l*math.cos(a),y-l*math.sin(a)),(x+.05*math.sin(a),y),(x+l*math.cos(a),y+l*math.sin(a))]
        if all(.03<p<T-.03 and .03<q<T-.03 for p,q in P): s.line(P,w,c,0,mix)
def bolts(s,pts,r=.018,c=0x23262a):
    for x,y in pts: s.disc(x,y,r,c,.010,.010)
def hazard(s,y0,y1,a,b,n=18):
    """비스듬한 경고 줄"""
    s.box(0,y0,T,y1,b,.006,.006);w=T/n;h=y1-y0
    for i in range(0,n,2):
        P=[(i*w,y0),(i*w+w,y0),(i*w+w+h*.8,y1),(i*w+h*.8,y1)]
        for d in(0,-T): Q=[(max(0,min(T,x+d)),y) for x,y in P];(s.add(s.mask(Q),rgb(a),.0,.004,.9) if max(q[0] for q in Q)-min(q[0] for q in Q)>.02 else None)
# 23 ---
def deadpanel(seed,mean):
    """무너진 통제실 바닥: 뜯을 수 있는 이중 바닥판. 몇 장은 들려 검은 배선 골이 드러나고 붉은 불씨 줄이 식어 있다"""
    s=Surf(0x3a4048,seed);s.grid(T/4,pal=(0x59616a,0x525a63,0x616972,0x4d555e),gap=.022,dh=.012,bevel=.018,var=.06);n=T/4
    bolts(s,[(i*n+dx,j*n+dy) for i in range(4) for j in range(4) for dx in(.09,n-.09) for dy in(.09,n-.09)],.016)
    for i,j in((1,2),(3,0)):
        x,y=i*n,j*n;s.box(x+.05,y+.05,x+n-.05,y+n-.05,0x2b3038,-.035,.05)
        for k in range(5): s.line([(x+.12,y+.16+k*.18),(x+.45,y+.20+k*.17+.04*(k%2)),(x+n-.12,y+.13+k*.19)],.040,(0x474c58,0x3a3a44,0x74403a)[k%3],.018,1,.02)
    s.tone(.86+.26*fbm(60,seed+1,3));s.cracks(3,seed+2,.016,1.5,0x15171b);scuff(s,26,seed+3,0x8a939c);s.dirt(.30,2.4,3,0x16181c,lo=.45,hi=.9);return s.finish(mean=mean,ao=.7)
def cablewall(seed,mean):
    """통제실 벽: 짙은 강판, 세로 환기 살, 배선 덮개를 비집고 나온 검은 줄기"""
    s=Surf(0x434b55,seed,wall=True);n=3;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.05,.42,x+w-.05,T-.55,(0x565f6a,0x505964,0x5b6570)[i],.022,.03);[s.box(x+.18,1.0+k*.13,x+w-.18,1.055+k*.13,0x1d2127,-.02,.02) for k in range(9)] if i!=1 else (s.box(x+.20,.95,x+w-.20,2.35,0x2a3038,-.016,.03),[s.box(x+.28,1.05+k*.32,x+w-.28,1.27+k*.32,0x3c444e,.012,.015) for k in range(4)])
        bolts(s,[(x+a,b) for a in(.13,w-.13) for b in(.52,T-.65)],.022)
    s.box(0,0,T,.34,0x2b3037,.03,.03);s.box(0,T-.48,T,T-.12,0x343b44,.04,.03);s.box(0,T-.40,T,T-.36,0x7a2a22,.004,.005);r=s.rs
    for k in range(7):
        x=.35+k*.62;P=[(x,T-.5)];y=T-.5
        while y>1.0+r.uniform(0,1.2): y-=.18;P.append((min(T-.05,max(.05,P[-1][0]+r.uniform(-.07,.07))),y))
        s.line(P,.060-.004*(k%3),0x15141a,.022,1,.025)
    s.dirt(.30,2.2,3,0x14161a,lo=.45,hi=.9);return s.finish(mean=mean,ao=.75)
# 22 ---
def jangpan(seed,mean):
    """원룸 장판: 누렇게 뜬 비닐 장판. 폭마다 이음매, 눌린 가구 자국, 햇볕에 바랜 자리"""
    s=Surf(0xb08c50,seed);w=T/3;yy,xx=YX()
    for i in range(3): s.box(i*w,0,i*w+w,T,(0xb38f54,0xad8a4e,0xb79358)[i],.0,.004)
    g=T/12;m=(np.abs((xx/g+yy/g)%1-.5)>.47)|(np.abs((xx/g-yy/g)%1-.5)>.47);s.c*=(1-.10*blur(m.astype(np.float32),.006))[...,None];q=((xx/g+yy/g)//1+(xx/g-yy/g)//1)%2;s.tone(.975+.05*q)
    for i in range(3): s.line([(i*w+.006,0),(i*w+.006,T)],.020,0x6b512c,-.004,.8)
    for x,y in((.9,.8),(1.75,.8),(.9,1.45),(1.75,1.45),(3.3,3.2),(3.9,3.6)): s.disc(x,y,.055,0x8d6d3b,-.012,.02)
    s.tone(.88+.22*fbm(120,seed+1,2));scuff(s,16,seed+2,0x7a5d33,mix=.4);s.dirt(.18,2.4,3,0x5a4528,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def roompaper(seed,mean):
    """원룸 벽: 바랜 아이보리 벽지의 잔 세로줄과 작은 풀꽃, 습기 얼룩, 갈색 걸레받이"""
    s=Surf(0xb7ab92,seed,wall=True);yy,xx=YX();s.tone(1+.045*np.sign(np.sin(xx*2*np.pi/(T/24))));st=T/8
    for j in range(8):
        for i in range(8):
            x,y=(i+.5+.5*(j%2))*st%T,.50+j*.50
            if .1<x<T-.1 and y<T-.4: s.line([(x,y-.07),(x+.008,y+.03)],.010,0x7d8263,0,.7);[s.disc(x+.028*math.cos(a),y+.055+.028*math.sin(a),.016,0xa26a58,0,.01,.7) for a in(.3,1.6,2.8,4.2,5.4)]
    for k in range(4): s.line([(k*T/4+.01,.2),(k*T/4+.01,T)],.010,0x8a7f69,-.002,.6)
    s.stain(1.0,T-.9,.55,0x7a6a4c,.42,seed+1,.3);s.stain(3.5,.9,.38,0x7f7052,.32,seed+2);s.box(0,0,T,.22,0x5a4028,.028,.02);s.box(0,.215,T,.245,0x7b5b3b,.012,.01);s.box(0,T-.20,T,T,0x8d8068,.02,.02);s.dirt(.16,2.4,3,0x6a5d45,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# 21 ---
def tracefloor(seed,mean):
    """코어 기록실 바닥: 검푸른 유약 타일에 은빛 배선이 새겨져 가운데를 향해 흐른다"""
    s=Surf(0x323b48,seed);s.grid(T/3,pal=(0x4d5868,0x475262,0x535f70),gap=.020,dh=.008,bevel=.015,var=.04);r=s.rs;g=T/24
    for _ in range(20):
        x,y=r.randint(2,22)*g,r.randint(2,22)*g;P=[(x,y)];d=r.randint(4)
        for _ in range(r.randint(3,6)):
            a=d*math.pi/2+(math.pi/4 if r.rand()<.35 else 0);k=r.randint(1,4)*g;q=(P[-1][0]+round(math.cos(a),3)*k,P[-1][1]+round(math.sin(a),3)*k)
            if not all(.12<v<T-.12 for v in q): break
            P.append(q);d=(d+r.choice([-1,0,1]))%4
        if len(P)>2: s.line(P,.018,0x93a6b8,.004,.75);[s.disc(*p,.036,0xa9bccb,.006,.01,.85) for p in(P[0],P[-1])]
    s.tone(.90+.20*fbm(80,seed+1,2));s.dirt(.20,2.4,3,0x1a202a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.55)
def vaultpanel(seed,mean):
    """기록실 벽: 푸른 회색 금속판이 비늘처럼 겹치고, 판마다 번호 홈과 가느다란 먼지 띠"""
    s=Surf(0x46525f,seed,wall=True);n=4;w=T/n
    for j in range(4):
        for i in range(-1,n+1):
            x0=i*w+(w/2 if j%2 else 0);x1=x0+w-.03;a,b=max(0,x0),min(T,x1);y=.45+j*.92
            if b-a>.1: s.box(a,y,b,y+.88,(0x5d6a78,0x566371,0x63717f)[(i+j)%3],.020,.035);(s.box(a+.10,y+.70,a+.34,y+.76,0x2a323c,-.008,.01) if b-a>.6 else None)
    s.box(0,0,T,.40,0x2a323c,.035,.03);s.box(0,.40,T,.44,0x71808f,.01,.01);s.box(0,T-.34,T,T,0x323c47,.035,.03);yy,xx=YX();s.tone(1-.10*np.clip(np.sin(yy*2*np.pi/.92+1.2),0,1));s.dirt(.22,2.3,3,0x1b222a,lo=.48,hi=.92);return s.finish(mean=mean,ao=.7)
# 20 ---
def leappave(seed,mean):
    """도약의 바닥: 시대가 다른 바닥 네 가지(보도블록·돌바닥·격자 철판·판자)가 유리 조각처럼 갈라져 맞물렸다"""
    s=Surf(0x3b3e45,seed);cx,cy=T/2+.1,T/2-.15;R=s.rs;A=[(0,0),(T*.62,0),(cx,cy),(0,T*.44)];B=[(T*.62,0),(T,0),(T,T*.55),(cx,cy)];C_=[(T,T*.55),(T,T),(T*.40,T),(cx,cy)];D_=[(T*.40,T),(0,T),(0,T*.44),(cx,cy)]
    def M(P): m,(a,b,c,d)=s.mask(P);o=np.zeros((S,S),np.float32);o[a:b,c:d]=m;return o
    s.grid(T/12,T/6,pal=(0x7a7369,0x70695f,0x847c71),gap=.022,dh=.012,bevel=.015,off=.5,var=.08,mask=M(A));s.grid(T/5,pal=(0x565d68,0x4f5661),gap=.026,dh=.014,bevel=.02,var=.06,mask=M(B));s.boards(T/9,(0x6b5745,0x60503f,0x745f4b),'x',.018,(1.2,2.6),.012,.24,mask=M(C_));s.grid(T/18,pal=(0x59646a,0x515c62),gap=.030,dh=.012,bevel=.012,var=.04,mask=M(D_))
    for P in([(T*.62,0),(cx,cy)],[(T,T*.55),(cx,cy)],[(T*.40,T),(cx,cy)],[(0,T*.44),(cx,cy)]): s.line(P,.060,0x14161b,-.03,1,.03);s.line([(x+.03,y+.02) for x,y in P],.012,0x9fc0cc,0,.55)
    s.tone(.86+.26*fbm(70,seed+1,3));s.dirt(.24,2.4,3,0x1b1c20,lo=.45,hi=.9);return s.finish(mean=mean,ao=.65)
def layerwall(seed,mean):
    """겹쳐진 거리의 벽: 벽돌·창틀·콘크리트·타일의 토막이 어긋난 채 한 벽이 되었다. 틈마다 가는 찬 빛"""
    s=Surf(0x4a4c52,seed,wall=True);X=[0,1.05,2.35,3.3,T]
    def cl(i):
        m=np.zeros((S,S),np.float32);m[:,int(X[i]*U):int(X[i+1]*U)]=1;return m
    s.grid(T/10,T/22,pal=(0x7a5850,0x6e4f48,0x845f56),gap=.016,dh=.010,bevel=.012,off=.5,var=.10,mask=cl(0));s.box(X[1],0,X[2],T,0x6b6e72,.0,.004)
    for j in range(3): y=.62+j*1.16;s.box(X[1]+.16,y,X[2]-.16,y+.84,0x33373e,.02,.02);s.box(X[1]+.22,y+.06,X[2]-.22,y+.78,0x1d232d,-.03,.03);s.box((X[1]+X[2])/2-.02,y+.06,(X[1]+X[2])/2+.02,y+.78,0x4c525a,.02,.01)
    s.grid(T/9,pal=(0x7d8a88,0x74817f),gap=.014,dh=.006,bevel=.010,var=.05,mask=cl(2));s.box(X[3],0,X[4],T,0x5c5b5e,.0,.004);[s.box(X[3]+.02,k*.75+.02,X[4]-.02,k*.75+.73,(0x626165,0x59585c)[k%2],.012,.02) for k in range(6)]
    for x in X[1:-1]: s.line([(x,0),(x+.02,T*.4),(x-.015,T*.7),(x,T)],.050,0x15171b,-.03,1,.03);s.line([(x+.03,0),(x+.05,T*.4),(x+.015,T*.7),(x+.03,T)],.010,0x9fc0cc,0,.5)
    s.box(0,0,T,.16,0x2e3035,.026,.02);s.box(0,T-.20,T,T,0x35383e,.028,.02);s.tone(.88+.22*fbm(30,seed+2,3));s.dirt(.26,2.2,3,0x1a1b1f,lo=.45,hi=.9);return s.finish(mean=mean,ao=.72)
# 19 ---
def homebunker(seed,mean):
    """무인도 벙커의 바닥: 풀빛 페인트를 칠한 콘크리트. 사람이 늘 오가던 길만 회색으로 닳았다"""
    s=Surf(0x64746a,seed);s.tone(.93+.14*fbm(24,seed,3));yy,xx=YX();w=np.clip((fbm(5,seed+1,5)-.40)/.42,0,1);s.c=s.c*(1-.60*w[...,None])+rgb(0x82847c)*(.60*w[...,None]);s.h-=.006*w
    for k in(0,T/2): s.line([(k+.008,0),(k+.008,T)],.018,0x3a443e,-.010,.9);s.line([(0,k+.008),(T,k+.008)],.018,0x3a443e,-.010,.9)
    s.cracks(2,seed+2,.012,1.2,0x343b37);scuff(s,18,seed+3,0x9aa49c,mix=.3);s.dirt(.20,2.4,3,0x363d38,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def homewall(seed,mean):
    """무인도 벙커의 벽: 아래는 풀빛 페인트, 위는 누런 회벽. 관이 지나가고, 아이 키를 잰 눈금이 한 뼘씩 자랐다"""
    s=Surf(0xa39c86,seed,wall=True);f=fbm(24,seed,3);s.tone(.93+.14*f);s.box(0,0,T,1.75,0x5b6c60,.008,.008);s.box(0,1.75,T,1.80,0x36423a,.006,.006);[s.box(0,k*1.12,T,k*1.12+.014,0x7d7764,-.006,.006,.6) for k in(2,3)]
    p=np.clip((fbm(14,seed+4,5)-.70)/.05,0,1);s.c=s.c*(1-.6*p[...,None])+rgb(0x7f7b70)*(.6*p[...,None])
    s.box(0,T-.92,T,T-.78,0x6f7468,.050,.06);[s.box(x,T-.98,x+.09,T-.72,0x474d46,.060,.03) for x in(.7,2.9)]
    for i in range(6): y=.95+.20*i;s.line([(3.52,y),(3.70,y)],.016,0xd8d2bd,0,.9);s.line([(3.76,y-.04),(3.80,y+.035),(3.84,y-.03)],.010,0xd8d2bd,0,.8)
    s.box(0,0,T,.18,0x36423a,.02,.02);s.box(0,T-.22,T,T,0x676456,.02,.02);s.stain(1.7,T-1.1,.40,0x6b5b3c,.45,seed+6,.5);s.dirt(.18,2.4,3,0x3b3a30,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# 18 ---
def greensnow(seed,mean):
    """극지의 눈밭: 바람이 쓸고 간 잔물결, 초록 밤빛이 스민 그늘"""
    s=Surf(0xb8c6c6,seed);yy,xx=YX();f=fbm(5,seed,4);g=np.sin((yy*1.0+xx*.35+1.1*f)*2*np.pi*4/T*2);r=np.clip(g*.5+.5,0,1)**2*np.clip((fbm(7,seed+1,3)-.35)/.3,0,1);s.h+=(.022*r+.05*fbm(4,seed+2,3)).astype(np.float32);s.tone(.86+.18*r+.14*(fbm(5,seed+3,3)-.5));c=np.clip(1-r-.15*f,0,1)[...,None];s.c=s.c*(1-.38*c)+rgb(0x7f9e98)*(.38*c);s.tone(.95+.10*fbm(120,seed+4,1));return s.finish(mean=mean,ao=.4)
def icecliff(seed,mean):
    """눈밭을 두른 얼음 벼랑: 결을 따라 쪼개진 푸른 얼음판과 눈 얹힌 턱"""
    s=Surf(0x5b7480,seed,wall=True);r=s.rs;yy,xx=YX();x=0
    f=fbm(5,seed,4,(1,.35));s.h+=(.10*f).astype(np.float32);s.tone(.74+.5*f)
    for i in range(11):
        x=i*T/11;w=T/11;a=r.uniform(-.10,.10);h=r.uniform(.72,1.0)*T;P=[(max(0,x+.02),0),(min(T,x+w-.02),0),(min(T,max(0,x+w-.02+a)),h*.6),(min(T,max(0,x+w*.55)),h),(min(T,max(0,x+.03+a)),h*.62)];s.add(s.mask(P),rgb((0x7391a0,0x688593,0x7f9eab)[i%3])*r.uniform(.88,1.08),.045,.07,.75)
        s.line([(x+w*.5+a*.5,.1),(x+w*.55+a,h*.55),(x+w*.55,h*.96)],.014,0xc4dbe2,.006,.55)
    for k in range(3):
        y=1.05+k*1.15;P=[(t*T/60,y+.10*math.sin(t*2*math.pi/60*(3+k)+k)+.07*math.sin(t*2*math.pi/60*(7-k))+.05*math.sin(t*2*math.pi/60*13+k)) for t in range(61)];s.add(s.mask(P+[(px,py-.17-.10*math.sin(i*2*math.pi/60*5+k)-.05*math.sin(i*2*math.pi/60*17)) for i,(px,py) in list(enumerate(P))[::-1]]),rgb(0xc9d8dc),.030,.04,.85)
    s.box(0,T-.18,T,T,0xc6d5da,.03,.05);s.dirt(.16,2.2,3,0x33474f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
# 17 ---
def frostgrate(seed,mean):
    """얼음 밑 벙커 바닥: 요철 철판 위에 얼어붙은 성에. 이음매마다 흰 띠"""
    s=Surf(0x4d5963,seed);n=T/3;s.grid(n,pal=(0x64727d,0x5c6a75,0x6c7a85),gap=.026,dh=.014,bevel=.02,var=.04);g=T/27
    for j in range(27):
        for i in range(27):
            x,y=(i+.5)*g,(j+.5)*g
            if min(x%n,n-x%n)<.09 or min(y%n,n-y%n)<.09: continue
            d=.042;q=1 if (i+j)%2 else -1;s.line([(x-d,y-q*d),(x+d,y+q*d)],.024,0x7d8c97,.012,.9,.010)
    f=fbm(9,seed+1,5);yy,xx=YX();e=np.minimum(np.minimum(xx%n,n-xx%n),np.minimum(yy%n,n-yy%n));w=np.clip((f-.50)/.36,0,1)*.62+np.clip(1-e/.10,0,1)*np.clip((fbm(12,seed+2,3)-.40)/.2,0,1)*.7;w=np.clip(w,0,.9)[...,None];s.c=s.c*(1-w)+rgb(0xc2d2dc)*w;s.dirt(.20,2.4,3,0x222a31,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def frostrib(seed,mean):
    """얼음 밑 벙커 벽: 골강판과 굵은 갈비 틀. 위에서 얼음이 내려앉아 고드름으로 끝난다"""
    s=Surf(0x55626d,seed,wall=True);yy,xx=YX();n=T/18;w=.5+.5*np.sin(xx*2*np.pi/n);s.h+=(.030*w).astype(np.float32);s.tone(.80+.36*w)
    for i in range(3): x=i*T/3+.10;s.box(x,0,x+.26,T,0x6f7d88,.060,.04);bolts(s,[(x+.13,.35+k*.62) for k in range(7)],.026,0x37424b)
    s.box(0,0,T,.30,0x343f48,.035,.03);s.box(0,1.85,T,1.97,0x3d4851,.050,.03);r=s.rs;P=[(0,T)];x=0
    while x<T: a=r.uniform(.10,.22);d=r.uniform(.25,1.05);P+=[(min(T,x+a*.5),T-d),(min(T,x+a),T-.22-r.uniform(0,.1))];x+=a
    s.add(s.mask(P+[(T,T)]),rgb(0xaec4d2),.035,.05,.88);s.stain(1.4,.9,.5,0xa7bccb,.30,seed+3);s.dirt(.22,2.3,3,0x222b33,lo=.48,hi=.92);return s.finish(mean=mean,ao=.75)
# 16 ---
def dutytile(seed,mean):
    """되풀이된 사흘의 바닥: 회색 비닐 타일. 하루 세 번 같은 길을 걸어 남은 세 줄기 닳은 길"""
    s=Surf(0x767a78,seed);s.grid(T/9,pal=(0x8a8f8c,0x7f8481,0x959a97,0x858a87),gap=.010,dh=.004,bevel=.008,var=.05,chk=True);yy,xx=YX()
    for k in range(3): y0=T*(.2+.3*k)+.08*np.sin(xx*2*np.pi/T+k);s.tone(1+.13*np.exp(-((yy-y0)/.16)**2));s.h-=(.004*np.exp(-((yy-y0)/.16)**2)).astype(np.float32)
    scuff(s,30,seed+2,0x3c403f,(.12,.4),.012,.5);s.tone(.90+.20*fbm(60,seed+1,2));s.dirt(.24,2.4,3,0x33373a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.5)
def tallywall(seed,mean):
    """당직실 벽: 회록색 페인트 위에 날짜를 세던 줄. 다섯씩 묶이다가 셋에서 늘 다시 시작한다"""
    s=Surf(0x7f877d,seed,wall=True);s.tone(.92+.16*fbm(20,seed,3));s.box(0,0,T,1.55,0x56615b,.008,.008);s.box(0,1.55,T,1.60,0x353d39,.006,.006);r=s.rs
    for j in range(3):
        for i in range(6):
            x,y=.35+i*.68,2.05+j*.52
            if r.rand()<.82: [s.line([(x+k*.085,y),(x+k*.085+r.uniform(-.012,.012),y+.27)],.016,0x2f3532,-.003,.8) for k in range(3)];(s.line([(x-.05,y+.05),(x+.24,y+.22)],.016,0x7d2f27,-.003,.8) if (i+j)%3==0 else None)
    [s.box(k*T/3+.005,0,k*T/3+.022,T,0x3b433f,-.008,.008,.8) for k in range(3)];s.box(0,0,T,.18,0x343b38,.022,.02);s.box(0,T-.26,T,T,0x525a55,.026,.02);s.dirt(.24,2.3,3,0x2b302d,lo=.48,hi=.93);return s.finish(mean=mean,ao=.62)
# 15 ---
def refugefloor(seed,mean):
    """제3 대피소 바닥: 거친 콘크리트에 줄 세우던 노란 선과 발 디딜 자리. 물이 말라붙은 자국"""
    s=Surf(0x6b6a66,seed);s.tone(.86+.28*fbm(26,seed,5));[(s.line([(k+.01,0),(k+.01,T)],.020,0x33332f,-.014,1),s.line([(0,k+.01),(T,k+.01)],.020,0x33332f,-.014,1)) for k in(0,T/2)]
    m=np.clip((fbm(18,seed+3,4)-.42)/.16,0,1);yy,xx=YX();b=((np.abs(yy-T*.30)<.045)|(np.abs(yy-T*.72)<.045)).astype(np.float32);b=blur(b,.006)*m*.8;s.c=s.c*(1-b[...,None])+rgb(0xa58a3a)*b[...,None]
    for x in(.6,1.7,2.8,3.9): [s.add(s.mask([(x+dx+.055*math.cos(a),T*.51+.13*math.sin(a)) for a in np.linspace(0,6.283,20)]),rgb(0x9a8344),0,.01,.34) for dx in(-.09,.09)]
    s.stain(3.2,1.0,.7,0x3e3d3a,.35,seed+4);s.stain(1.2,3.5,.55,0x43413c,.32,seed+5);s.cracks(4,seed+2,.016,1.5,0x2c2b28);s.dirt(.26,2.2,3,0x2f2e2b,lo=.45,hi=.9);return s.finish(mean=mean,ao=.65)
def boardform(seed,mean):
    """대피소 벽: 널 자국이 남은 노출 콘크리트. 눈높이에 바랜 붉은 띠와 화살, 새어 나온 녹물"""
    s=Surf(0x74736f,seed,wall=True);n=11;r=s.rs
    for j in range(n): s.box(0,j*T/n+.008,T,(j+1)*T/n-.008,rgb(0x7b7a75)*r.uniform(.90,1.08),.006+r.uniform(0,.008),.01)
    s.tone(.88+.22*fbm(40,seed+1,3,(5,1)));m=np.clip((fbm(16,seed+3,4)-.36)/.16,0,1);yy,xx=YX();y=T-yy;b=((y>1.62)&(y<1.86)).astype(np.float32)*m*.72;s.c=s.c*(1-b[...,None])+rgb(0x7c332b)*b[...,None]
    for x in(.9,3.1): s.line([(x,1.74),(x+.42,1.74)],.040,0xc2b9a4,0,.75);s.line([(x+.30,1.66),(x+.44,1.74),(x+.30,1.82)],.040,0xc2b9a4,0,.75)
    bolts(s,[(x,y) for x in(.55,1.65,2.75,3.85) for y in(.62,2.60,3.6)],.036,0x3b3a37);[s.stain(x,2.45,.13,0x6d4527,.5,seed+int(x*9),1.1) for x in(1.65,3.85)];s.box(0,0,T,.20,0x45443f,.022,.02);s.box(0,T-.2,T,T,0x4d4c48,.03,.02);s.dirt(.28,2.2,3,0x2b2a27,lo=.45,hi=.9);return s.finish(mean=mean,ao=.7)
# 14 ---
def medfloor(seed,mean):
    """의료 지원반 바닥: 옅은 풀빛 인조석. 알갱이가 박혔고 놋쇠 눈금줄, 끌고 간 바퀴 자국"""
    s=Surf(0x91a096,seed);r=s.rs
    for _ in range(900):
        x,y,q=r.uniform(.05,T-.05),r.uniform(.05,T-.05),r.uniform(.012,.034);a0=r.uniform(0,6);s.add(s.mask([(x+q*r.uniform(.6,1.1)*math.cos(a0+a),y+q*r.uniform(.6,1.1)*math.sin(a0+a)) for a in(0,1.3,2.5,3.8,5.1)]),rgb((0xb9c3b8,0x6b7a70,0xa89f8c,0x7f8f86)[r.randint(4)]),0,.004,.8)
    for k in(0,T/2): s.line([(k+.007,0),(k+.007,T)],.014,0x6f6442,.002,.8);s.line([(0,k+.007),(T,k+.007)],.014,0x6f6442,.002,.8)
    for y in(1.0,1.42): s.line([(t*T/16,y+.05*math.sin(t*2*math.pi/16)) for t in range(17)],.020,0x55615a,0,.45)
    s.tone(.92+.16*fbm(60,seed+1,2));s.dirt(.20,2.4,3,0x46504a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def medwall(seed,mean):
    """의료실 벽: 아래는 작은 옥빛 타일, 위는 바랜 흰 회벽. 붉은 십자 하나 대신 지워진 자국뿐"""
    s=Surf(0xaab0a8,seed,wall=True);s.tone(.94+.12*fbm(24,seed,3));m=np.zeros((S,S),np.float32);m[S-int(1.9*U):]=1;s.grid(T/15,pal=(0x86a398,0x7d9a8f,0x90ada2),gap=.012,dh=.008,bevel=.012,var=.06,mask=m);s.box(0,1.88,T,1.98,0x5c7468,.018,.015);s.box(3.05,2.62,3.65,3.22,0xb9beb5,.002,.004,.7);s.box(3.27,2.70,3.43,3.14,0x9a6a60,0,.006,.35);s.box(3.13,2.84,3.57,3.00,0x9a6a60,0,.006,.35)
    s.box(0,0,T,.14,0x495c53,.02,.02);s.box(0,T-.22,T,T,0x7a817a,.022,.02);s.stain(1.1,T-.8,.5,0x7d7356,.36,seed+3,.5);s.dirt(.20,2.4,3,0x48534c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# 13 ---
def magfloor(seed,mean):
    """탄약 창고 바닥: 기름 밴 콘크리트와 박아 넣은 운반 철길, 닳은 노란 테두리"""
    s=Surf(0x5e5b54,seed);s.tone(.84+.32*fbm(24,seed,5));m=np.clip((fbm(18,seed+3,4)-.40)/.18,0,1);yy,xx=YX()
    for y in(1.35,2.25): s.box(0,y-.075,T,y+.075,0x2b2a28,-.022,.02);s.box(0,y-.034,T,y+.034,0x7d7a72,.014,.012)
    b=((np.abs(yy-.72)<.04)|(np.abs(yy-2.88)<.04)).astype(np.float32);b=blur(b,.006)*m*.85;s.c=s.c*(1-b[...,None])+rgb(0xa9863a)*b[...,None];[s.stain(x,y,q,0x2a2723,.5,seed+k) for k,(x,y,q) in enumerate(((3.4,3.7,.5),(1.0,1.8,.38),(2.6,.3,.28)))]
    s.line([(.008,0),(.008,T)],.02,0x2b2a27,-.012,1);s.cracks(3,seed+2,.014,1.3,0x262522);scuff(s,22,seed+5,0x8a867a,mix=.3);s.dirt(.26,2.3,3,0x262420,lo=.45,hi=.9);return s.finish(mean=mean,ao=.65)
def magwall(seed,mean):
    """탄약 창고 벽: 두꺼운 방폭 벽돌과 가로 철띠, 허리 높이의 검노랑 줄"""
    s=Surf(0x6a665d,seed,wall=True);s.grid(T/5,T/9,pal=(0x79746a,0x706b61,0x827d72),gap=.026,dh=.018,bevel=.03,off=.5,var=.08);m=np.clip((fbm(16,seed+3,4)-.33)/.16,0,1);k=s.c.copy();hazard(s,1.22,1.44,0x24221e,0x9a7a2e);w=m[...,None];s.c=s.c*w+k*(1-w)
    for y in(.62,2.75): s.box(0,y,T,y+.16,0x3f3e3b,.032,.025);bolts(s,[(.28+i*.56,y+.08) for i in range(8)],.026,0x24231f)
    s.box(0,0,T,.20,0x34322e,.026,.02);s.box(0,T-.24,T,T,0x413f3a,.032,.025);s.dirt(.28,2.2,3,0x26241f,lo=.45,hi=.9);return s.finish(mean=mean,ao=.72)
# 12 ---
def deckplate(seed,mean):
    """시설 위쪽 통로: 굵은 이음판과 볼트, 배수 살, 추격자의 바퀴가 그은 자국"""
    s=Surf(0x3f4a50,seed);n=T/2;s.grid(n,pal=(0x5b6a70,0x536268),gap=.030,dh=.016,bevel=.025,var=.05,chk=True);bolts(s,[(i*n+a,j*n+b) for i in(0,1) for j in(0,1) for a in(.14,n/2,n-.14) for b in(.14,n-.14)],.030)
    for i,j in((0,1),(1,0)): x,y=i*n+.45,j*n+.85;s.box(x,y,x+1.35,y+.52,0x20282c,-.02,.02);[s.box(x+.06+k*.13,y+.05,x+.115+k*.13,y+.47,0x6c7b81,.016,.012) for k in range(10)]
    s.tone(.84+.30*fbm(40,seed+1,4));scuff(s,28,seed+2,0x93a2a7,(.4,1.2),.012,.35)
    for q in(0,.16): s.line([(t*T/16,3.9+q*.6-.10*math.sin(t*2*math.pi/16)) for t in range(17)],.05,0x1d2326,0,.5)
    r=np.clip((fbm(10,seed+4,5)-.60)/.28,0,1)[...,None]*.42;s.c=s.c*(1-r)+rgb(0x74503a)*r;s.dirt(.26,2.3,3,0x1a2023,lo=.45,hi=.9);return s.finish(mean=mean,ao=.65)
def bulkwall(seed,mean):
    """방폭 격벽: 비스듬한 보강살이 엇갈린 두꺼운 강판. 용접 자국과 녹 흘림"""
    s=Surf(0x4a565c,seed,wall=True);n=2;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.06,.40,x+w-.06,T-.42,0x5c6a71,.018,.03);a=[(x+.16,.52),(x+.42,.52),(x+w-.16,T-.54),(x+w-.42,T-.54)];b=[(x+w-.16,.52),(x+w-.42,.52),(x+.16,T-.54),(x+.42,T-.54)];s.add(s.mask(a),rgb(0x6b7a81),.040,.04);s.add(s.mask(b),rgb(0x66757c),.046,.04);s.box(x+w/2-.34,T/2-.34,x+w/2+.34,T/2+.34,0x707f86,.056,.04);bolts(s,[(x+w/2+p,T/2+q) for p in(-.24,0,.24) for q in(-.24,0,.24)],.030);bolts(s,[(x+p,.60+k*.60) for p in(.13,w-.13) for k in range(6)],.022)
    s.box(0,0,T,.34,0x2f393e,.045,.03);s.box(0,T-.36,T,T,0x364147,.045,.03);[s.stain(x,2.0,.12,0x6d4a33,.5,seed+int(x*7),1.2) for x in(.7,1.9,3.3)];s.tone(.90+.20*fbm(26,seed+2,3));s.dirt(.28,2.2,3,0x1c2225,lo=.45,hi=.9);return s.finish(mean=mean,ao=.75)
LOOKS={
 'deadcontrol':lambda:(even(even(even(deadpanel(611,92),.9),.9),.9),cablewall(612,100)),'oneroom':lambda:(even(even(jangpan(621,122))),roompaper(622,132)),'corearchive':lambda:(even(even(tracefloor(631,98))),vaultpanel(632,108)),
 'leapstreet':lambda:(even(even(even(even(leappave(641,100),.95),.95),.95),.95),layerwall(642,106)),'islandbunker':lambda:(even(even(homebunker(651,106))),homewall(652,118)),'greensnow':lambda:(even(even(greensnow(661,140))),icecliff(662,112)),
 'icebunker':lambda:(even(even(frostgrate(671,108))),frostrib(672,110)),'threedays':lambda:(even(even(dutytile(681,110))),tallywall(682,112)),'refuge3':lambda:(even(even(refugefloor(691,100))),boardform(692,104)),
 'medwait':lambda:(even(even(medfloor(701,120))),medwall(702,126)),'ammostore':lambda:(even(even(magfloor(711,96))),magwall(712,104)),'upperpass':lambda:(even(even(deckplate(721,96))),bulkwall(722,104)),
}
if __name__=='__main__':
    import time
    from concurrent.futures import ProcessPoolExecutor
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());return k,round(time.time()-t,1)
    globals()['job']=job
    with ProcessPoolExecutor(2) as ex:
        for f in [ex.submit(job,k) for k in want]:
            try: print(*f.result(),flush=True)
            except Exception as e: import traceback;print('ERR',e,flush=True)
    sheet([k for k in want if os.path.exists(f'/tmp/w/bl/tiles/{k}-floor.webp') or 1],'/tmp/w/out/tks6.jpg',cols=3,w=700,h=400)
