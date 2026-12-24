# 5부 바닥·벽: 아카데미움 · 금역의 관문 · 모래시계 홀 · 닫힌 층과 시간의 숲 · 검은 공방 · 뉴런 게이트 · 망각의 묘지 · 붕괴 의식장 · 봉인 회랑 · 세이렌의 작업장 · 다시 쓴 최초명령
from tk2 import *
from t_end import wallfile
from d_p8 import stamp
from t_p7 import rim,flake,soot,terrazzo
from t_p6 import arch,ashlar,flags
import sys
BR,BD=0xb0904e,0x7a6232
def stones(s,pal,rs,rows,gap=.022,dh=.03,bev=.03,x0=0,x1=T,y0=0,lens=(.8,1.6)):
    y=y0
    for h in rows:
        x=x0-(rs.uniform(0,.6))
        while x<x1:
            l=rs.uniform(*lens);a,b=max(x0,x),min(x1,x+l);x+=l
            if b-a<.05:continue
            s.add(s.mask(s.rect(a+gap/2,y+gap/2,b-gap/2,y+h-gap/2)),np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.90,1.08),0,1),dh*rs.uniform(.7,1.3),bev,.9)
        y+=h
def runes(s,x0,x1,y,col,rs,w=.05,h=.045,gap=.045,dh=-.01):
    x=x0
    while x<x1-.03:
        l=min(rs.uniform(.05,.17),x1-x);s.box(x,y,x+l,y+h,col,dh,.006);x+=l+gap
def sandy(s,seed,lo=.60,col=0x17151c,amt=.85,sc=1.7,soft=.10):
    """검은 모래가 쓸려 와 앉은 자리"""
    n=fbm(sc,seed,6);k=(np.clip((n-lo)/soft,0,1)*amt)[...,None];g=fbm(150,seed+3,2)[...,None];s.c=s.c*(1-k)+rgb(col)*(.75+.6*g)*k;s.h=s.h*(1-k[...,0]*.7)+k[...,0]*.008;return s
# ── kair01 아카데미움 ──
def a_floor():
    """상아빛 판돌에 놋쇠 눈금줄, 남빛 모서리 돌"""
    s=Surf(0x4a4640,301);rs=np.random.RandomState(3);d=1.5
    for i in range(3):
        for j in range(3):c=np.clip(rgb((0xb3a98f,0xa79d85,0xbcb39b)[(i*2+j)%3])*rs.uniform(.96,1.04),0,1);s.add(s.mask(s.rect(i*d+.014,j*d+.014,(i+1)*d-.014,(j+1)*d-.014)),c,.014,.02,.95)
    ph(s,'marble_01',2.25,0xada288,.0,.35,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)))
    for i in range(1,3):
        s.line([(i*d,0),(i*d,T)],.050,BD,-.004,1,.006);s.line([(0,i*d),(T,i*d)],.050,BD,-.004,1,.006);s.line([(i*d,0),(i*d,T)],.022,0xc9a860,.004,1,.004);s.line([(0,i*d),(T,i*d)],.022,0xc9a860,.004,1,.004)
    for i in range(1,3):
        for j in range(1,3):
            x,y=i*d,j*d;q=.20;s.add(s.mask([(x,y-q),(x+q,y),(x,y+q),(x-q,y)]),0xb0904e,.004,.008);q=.155;s.add(s.mask([(x,y-q),(x+q,y),(x,y+q),(x-q,y)]),0x35486e,.006,.01)
    s.cracks(2,4,.014,1.0,dark=.5);s.dirt(.18,2.6,3);s.tone(.90+.20*fbm(1.6,6,4));return s.finish(sat=1.0,mean=112,con=1.13)
def a_wall():
    """아카데미움 벽: 남빛 벽감이 든 상아빛 아치 회랑, 놋쇠 눈금 띠"""
    s=Surf(0x9a907a,302,wall=True);rs=np.random.RandomState(4);stones(s,(0xb0a68e,0xa59b83,0xbbb199),rs,(.42,.40,.40,.40,.40,.32),x1=T,lens=(.7,1.2))
    s.box(0,0,T,.34,0x6f6858,.05,.03);s.box(0,.32,T,.40,0xc3b99f,.065,.02)
    for x in(1.125,3.375):
        s.add(s.mask(arch(x,.40,1.56,1.72,.95,14)),0xc3b99f,.045,.03);s.add(s.mask(arch(x,.40,1.28,1.54,.95,14)),0x2c3c5e,-.09,.03);s.line(arch(x,.42,1.16,1.44,.95,14),.026,0xb0904e,.01,1,.01)
        s.disc(x,1.30,.26,0xb0904e,.02,.02);s.disc(x,1.30,.215,0xd9d0b6,.004,.01)
        for k in range(12):a=k*math.pi/6;s.line([(x+.17*math.sin(a),1.30+.17*math.cos(a)),(x+.205*math.sin(a),1.30+.205*math.cos(a))],.018,0x2a2a30,0)
        s.line([(x,1.30),(x+.01,1.45)],.024,0x2a2a30,0);s.line([(x,1.30),(x+.10,1.24)],.030,0x2a2a30,0);[s.line([(x-.36,.60+.11*k),(x+.36,.60+.11*k)],.014,0x5d6f94,.004) for k in range(3)]
    for x in(0,2.25,4.5):a,b=max(0,x-.17),min(T,x+.17);s.box(a,.40,b,2.24,0xb9af97,.075,.05);s.box(max(0,x-.22),2.12,min(T,x+.22),2.30,0xc9bfa6,.09,.03);s.box(max(0,x-.22),.40,min(T,x+.22),.56,0xc9bfa6,.09,.03)
    s.box(0,2.30,T,2.50,0x35486e,.055,.02);[s.box(.10+i*.18,2.35,.13+i*.18,2.45 if i%5 else 2.48,0xc9a860,.008,.004) for i in range(25)];s.box(0,2.50,T,2.62,0xb0904e,.075,.02);s.box(0,2.62,T,2.80,0xc3b99f,.09,.03)
    s.cracks(2,7,.014,.9,dark=.5);s.dirt(.20,2.4,6,stretch=(.6,1.9));feet(s,.30);return s.finish(sat=1.02,mean=118,con=1.13)
# ── kair04 금역의 관문 ──
BP=(0x5c5f6d,0x525563,0x676a78,0x4c4f5c)
def g_floor():
    """현무암 대판석, 틈마다 스민 검은 모래"""
    s=Surf(0x34333d,311);rs=np.random.RandomState(6);y=0
    for h in(1.10,.80,1.35,1.25):
        x=-rs.uniform(0,.8)
        while x<T:
            l=rs.uniform(1.05,1.9);a,b=max(0,x),min(T,x+l);x+=l
            if b-a<.06:continue
            c=np.clip(rgb(int(rs.choice(BP)))*rs.uniform(.92,1.08),0,1);s.add(s.mask(s.rect(a+.022,y+.022,b-.022,min(T,y+h)-.022)),c,.030*rs.uniform(.6,1.4),.05,.95)
        y+=h
    g=fbm(50,4,3);s.tone(.88+.24*g);s.h+=(g-.5)*.010;s.cracks(4,6,.020,1.2,dark=.45);s.dirt(.20,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.05,mean=88,con=1.16)
def g_wall():
    """수문장의 요새: 큰 현무암 덩이, 띄엄띄엄 놋쇠 눈이 박힌 기둥"""
    s=Surf(0x34363f,312,wall=True);rs=np.random.RandomState(7);stones(s,BP,rs,(.72,.66,.62,.46),dh=.05,bev=.06,gap=.03,lens=(1.0,1.8));g=fbm(50,4,3);s.tone(.90+.20*g)
    for x in(0,2.25,4.5):
        a,b=max(0,x-.32),min(T,x+.32);s.box(a,0,b,2.46,0x5d606e,.085,.06);s.box(max(0,x-.38),0,min(T,x+.38),.30,0x4c4f5c,.10,.04)
        if x==2.25:
            for y in(.62,1.18,1.74):s.add(s.mask([(x-.15,y),(x+.15,y),(x+.11,y+.36),(x-.11,y+.36)]),0x9a7c3e,.02,.015);s.box(x-.075,y+.15,x+.075,y+.205,0xffd27a,.004,.004)
    for x in(1.12,3.37):runes(s,x-.46,x+.46,1.50,0xa8863f,rs);runes(s,x-.46,x+.30,1.40,0xa8863f,rs)
    s.box(0,2.44,T,2.80,0x454853,.08,.04);[s.box(.12+i*.5,2.52,.36+i*.5,2.70,0x2a2b33,-.04,.02) for i in range(9)];s.cracks(4,8,.022,1.4,dark=.4);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.06,mean=92,con=1.17)
# ── kair05 모래시계 홀 ──
def h_floor():
    """모래빛 네모돌, 가운데로 난 가는 홈에 모래가 흐른다"""
    s=Surf(0x5a4a34,321);rs=np.random.RandomState(8);s.grid(.75,pal=(0x9c8259,0x8f764f,0xa98e64,0x947b55),gap=.022,dh=.012,bevel=.025,var=.08,grout=.2);ph(s,'marble_01',2.25,0x9c8259,.0,.5,.0,m=(np.full((S,S),.25,np.float32),(0,S,0,S)))
    for a in(.75,3.75):s.line([(a,0),(a,T)],.10,0x6b5738,-.008,1,.02);s.line([(a,0),(a,T)],.04,0x3a2f24,.002,1,.01);s.line([(0,a),(T,a)],.10,0x6b5738,-.008,1,.02);s.line([(0,a),(T,a)],.04,0x3a2f24,.002,1,.01)
    s.cracks(3,4,.014,1.0,dark=.5);s.dirt(.24,2.6,3);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.02,mean=96,con=1.15)
def h_wall():
    """유리관 벽: 놋쇠 틀 사이 유리관마다 남의 시간이 다른 높이로 차 있다"""
    s=Surf(0x4a3826,322,wall=True);rs=np.random.RandomState(9);s.box(0,0,T,.46,0x3b2a1c,.05,.03);s.boards(.3,(0x4a3423,0x412d1e,0x523a27),'y',.014,None,.012,.2,y0=.06,y1=.40);s.box(0,.40,T,.52,0xb0904e,.07,.02)
    n=6;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.10,.52,x+w-.10,2.30,0x16141a,-.05,.02);h=rs.uniform(.35,1.45);cx=x+w/2;r=w/2-.17
        for k in range(12):
            q=-1+2*(k+.5)/12;l=.55+.55*math.sqrt(1-q*q);s.box(cx+q*r-r/12,.58,cx+q*r+r/12,2.24,tuple(np.clip(np.array([.20,.205,.24])*l,0,1)),0,0)
        P=[(cx-r,.58),(cx+r,.58),(cx+r,.58+h)]+[(cx+r*(1-2*t),.58+h+.10*math.sin(math.pi*t)) for t in np.linspace(0,1,9)]+[(cx-r,.58+h)];s.add(s.mask(P),0x211d2b,.012,.03);[s.disc(cx+rs.uniform(-r*.8,r*.8),.62+rs.uniform(0,h),.013,0xe0b45e,.002,.004) for _ in range(9)];s.line([(cx,.58+h),(cx,2.24)],.022,0x2c2836,.004)
        s.line([(cx-r*.62,.70),(cx-r*.62,2.12)],.030,0x9fb0bd,.0,.55);s.line([(cx-r,.58),(cx-r,2.24)],.018,0x8f8570,.004,.8);s.line([(cx+r,.58),(cx+r,2.24)],.018,0x8f8570,.004,.8)
        for y in(.58,1.40,2.24):s.box(cx-r-.05,y-.04,cx+r+.05,y+.04,0xb0904e,.03,.015)
    for i in range(n+1):a,b=max(0,i*w-.10),min(T,i*w+.10);s.box(a,.46,b,2.36,0x5a4029,.06,.04)
    s.box(0,2.32,T,2.46,0xb0904e,.075,.02);s.box(0,2.46,T,2.80,0x4a3423,.09,.03);[s.disc(.2+i*.41,2.63,.05,0xb0904e,.02,.02) for i in range(11)];s.dirt(.18,2.4,6,stretch=(.6,1.9));feet(s,.30);return s.finish(sat=1.04,mean=92,con=1.15)
# ── kair06 닫힌 층 / 시간의 숲 ──
def c_floor():
    """닫힌 층의 통로: 짙은 청회색 판, 켜졌다 꺼지는 명령줄"""
    s=Surf(0x23252c,331);rs=np.random.RandomState(10);s.grid(1.125,pal=(0x565b66,0x4d525d,0x5f6470),gap=.03,dh=.018,bevel=.03,var=.07,grout=.4)
    for i in(1,3):
        for j in(1,3):
            x,y=i*1.125,j*1.125;s.box(x-.30,y-.045,x+.30,y+.045,0x2a2b31,-.01,.01)
            for k in range(4):s.box(x-.24+k*.13,y-.018,x-.15+k*.13,y+.018,0xc9a050 if (i+j+k)%3 else 0x6b5a38,.003,.003)
    g=fbm(50,4,3);s.tone(.90+.20*g);s.cracks(3,5,.016,1.1,dark=.45);s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.05,mean=90,con=1.15)
def c_wall():
    """닫힌 층: 층마다 잠긴 문이 겹겹이 쌓인 벽"""
    s=Surf(0x3c3f49,332,wall=True);rs=np.random.RandomState(11);s.box(0,0,T,2.8,0x4b4f5a,0,0)
    for f,(y0,y1) in enumerate(((.10,1.30),(1.42,2.50))):
        n=(4,5)[f];w=T/n
        for i in range(n):
            x=i*w;a,b=x+.16,x+w-.16;s.box(a-.07,y0,b+.07,y1,0x626773,.035,.02);s.box(a,y0+.04,b,y1-.07,0x23262e,-.05,.02);s.box(a+.03,y0+.04,b-.03,y1-.12,0x3f4450,.012,.02);s.line([((a+b)/2,y0+.04),((a+b)/2,y1-.12)],.018,0x16181d,-.01)
            m=(y0+y1)/2;s.box(a-.02,m-.05,b+.02,m+.05,0x8d7440,.035,.015);s.disc((a+b)/2,m,.085,0xa8894a,.045,.02);s.disc((a+b)/2,m,.045,0xffcf78 if (i+f)%3==0 else 0x3a2f20,-.01,.01)
        s.box(0,y1+.02,T,y1+.12,0x767b88,.06,.02)
    s.box(0,0,T,.12,0x2c2f37,.05,.02);s.box(0,2.60,T,2.80,0x5a5f6b,.07,.03);s.cracks(2,6,.016,1,dark=.45);s.dirt(.26,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.06,mean=94,con=1.16)
def f_floor():
    """시간의 숲 흙바닥: 이끼, 묻힌 눈금돌, 마른 잎"""
    s=Surf(0x4c463e,333);n=fbm(5,5,6);s.c=rgb(0x3f3a35)*(1-n[...,None])+rgb(0x6a6054)*n[...,None];s.h=(fbm(14,6,5)-.5)*.05;rs=np.random.RandomState(12);m=fbm(2.6,9,6);k=(np.clip((m-.52)/.10,0,1)*.78)[...,None];s.c=s.c*(1-k)+(rgb(0x3d4a36)*(1-n[...,None])+rgb(0x5c6a48)*n[...,None])*k;s.h+=k[...,0]*.012*fbm(90,8,2)
    for i in range(9):
        x,y,r=rs.uniform(.3,4.2),rs.uniform(.3,4.2),rs.uniform(.12,.27);P=[(x+r*rs.uniform(.8,1.15)*math.cos(a),y+r*rs.uniform(.8,1.15)*math.sin(a)) for a in np.linspace(0,6.28,8)[:-1]];s.add(s.mask(P),np.clip(rgb(0x767a82)*rs.uniform(.85,1.05),0,1),.03,.05,.9)
    for i in range(150):x,y=rs.uniform(0,T,2);a=rs.uniform(0,6.28);l=rs.uniform(.03,.06);s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+l*.35*math.cos(a+1.57),y+l*.35*math.sin(a+1.57)),(x-l*math.cos(a),y-l*math.sin(a)),(x-l*.35*math.cos(a+1.57),y-l*.35*math.sin(a+1.57))]),int(rs.choice((0x7d6a44,0x5c4c34,0x8a744a))),.006,.006)
    for i in range(7):
        x,y=rs.uniform(0,T,2);a=rs.uniform(0,6.28);P=[(x,y)]
        for _ in range(14):a+=rs.uniform(-.5,.5);x+=.12*math.cos(a);y+=.12*math.sin(a);P.append((x,y))
        s.line(P,rs.uniform(.030,.055),0x3a322b,.03,1,.02)
    s.dirt(.22,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.08,mean=82,con=1.16)
def f_wall():
    """시간의 숲 벽: 무너진 층의 돌을 뿌리와 이끼가 덮었다"""
    s=Surf(0x34383c,334,wall=True);rs=np.random.RandomState(13);stones(s,(0x5b6067,0x51565d,0x656a70),rs,(.50,.46,.46,.44,.42,.34),dh=.045,bev=.05,gap=.035,lens=(.7,1.3));m=fbm(2.2,14,6);y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=(np.clip((m-.46+(y-1.4)*.16)/.10,0,1)*.80)[...,None];n=fbm(60,8,3)[...,None];s.c=s.c*(1-k)+(rgb(0x33402f)*(1-n)+rgb(0x566447)*n)*k;s.h+=k[...,0]*.02*n[...,0]
    for i in range(6):
        x=.35+i*.76+rs.uniform(-.16,.16);y0=2.8;P=[(x,y0)];a=rs.uniform(-.2,.2)
        while y0>rs.uniform(-.1,.9):a=a*.8+rs.uniform(-.28,.28);x+=.13*math.sin(a);y0-=.13;P.append((x,y0))
        w=rs.uniform(.10,.19);s.line(P,w,0x4a4039,.07,1,.05);s.line([(p+.012,q) for p,q in P],w*.35,0x6b5d50,.01,.8,.01)
        for j in(len(P)//3,2*len(P)//3):
            x1,y1=P[j];d=rs.choice([-1,1]);s.line([(x1,y1),(x1+d*.14,y1-.18),(x1+d*.20,y1-.42)],w*.45,0x453b34,.04,1,.02)
    s.disc(1.4,1.55,.30,0x8d7644,.03,.03);s.disc(1.4,1.55,.24,0xa89f86,-.01,.02);[s.line([(1.4+.18*math.sin(q),1.55+.18*math.cos(q)),(1.4+.22*math.sin(q),1.55+.22*math.cos(q))],.02,0x2c2b2a) for q in np.arange(12)*math.pi/6];s.line([(1.4,1.55),(1.32,1.70)],.024,0x2c2b2a);s.line([(1.4,1.55),(1.54,1.60)],.028,0x2c2b2a)
    s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.10,mean=86,con=1.17)
# ── kair07 검은 공방 ──
def w_floor():
    """검은 벽돌 바닥과 쇠판을 덮은 홈(가는 격자는 멀리서 자글거려 쓰지 않는다)"""
    s=Surf(0x18181c,341);rs=np.random.RandomState(14);s.grid(.75,.25,pal=(0x45454d,0x3c3c44,0x4e4e57,0x414149),gap=.024,dh=.014,bevel=.018,off=.5,var=.10,grout=.4)
    for y in(1.5,):
        s.box(0,y-.20,T,y+.20,0x2a2a30,.012,.02);s.box(0,y-.15,T,y+.15,0x5c5e69,.02,.02);[s.box(i*1.5+.70,y-.15,i*1.5+.76,y+.15,0x26262c,-.012,.01) for i in range(3)];[s.line([(0,y+q),(T,y+q)],.04,0x7c7e8a,.02,1,.01) for q in(-.18,.18)]
    g=fbm(50,4,3);s.tone(.88+.24*g);s.cracks(3,5,.014,.9,dark=.45);s.dirt(.30,2.2,3,color=0x0f0e11);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=78,con=1.18)
def pipes(s,y,r,col=0x55555f,x0=0,x1=T,glass=()):
    for k in range(10):q=-1+2*(k+.5)/10;l=.55+.75*math.sqrt(max(0,1-(q-.35)**2/1.9));s.box(x0,y+q*r-r/10,x1,y+q*r+r/10,np.clip(rgb(col)*l,0,1),.0,0)
    s.add(s.mask(s.rect(x0,y-r,x1,y+r)),None,.09,r*.9)
    for a,b in glass:
        s.box(a,y-r*.92,b,y+r*.92,0x1b2028,.0,.01);s.box(a,y-r*.6,b,y+r*.1,0x2a2433,.004,.02);rs=np.random.RandomState(int(a*99));[s.disc(rs.uniform(a+.03,b-.03),y+rs.uniform(-r*.6,r*.3),.016,0xf0c46c,.002,.004) for _ in range(10)];s.line([(a+.02,y+r*.55),(b-.02,y+r*.55)],.022,0x9fb4c4,0,.7);[s.box(q-.04,y-r*1.2,q+.04,y+r*1.2,0xa8894a,.05,.02) for q in(a,b)]
def w_wall():
    """검은 공방의 벽: 숯빛 벽돌 위를 달리는 배관, 유리 토막으로 남의 시간이 보인다"""
    s=Surf(0x1b1b20,342,wall=True);s.grid(.5,.18,pal=(0x4a474e,0x403e45,0x545159,0x46434a),gap=.018,dh=.018,bevel=.02,off=.5,var=.10,grout=.4);g=fbm(40,4,3);s.tone(.90+.20*g);s.box(0,0,T,.24,0x35353c,.06,.03)
    for x in(0,2.25,4.5):a,b=max(0,x-.16),min(T,x+.16);s.box(a,0,b,2.8,0x3d3d45,.06,.03);[s.disc(np.clip(x+q,.02,T-.02),y,.028,0x77777f,.02,.015) for q in(-.10,.10) for y in np.arange(.4,2.7,.34)]
    pipes(s,2.18,.17,0x5a5a65,glass=((.62,1.50),(3.05,3.80)));pipes(s,1.72,.10,0x7d5c40);pipes(s,.62,.12,0x4d4d57,glass=((2.55,3.25),))
    for x in(.38,1.9,2.6,4.1):s.box(x-.05,1.52,x+.05,2.42,0x33333a,.10,.02)
    s.box(0,2.54,T,2.80,0x33333a,.07,.03);[s.disc(.14+i*.28,2.66,.030,0x7c7c86,.02,.015) for i in range(16)];s.disc(1.12,1.12,.20,0xa8894a,.05,.02);s.disc(1.12,1.12,.165,0xc7bfa8,-.005,.01);s.line([(1.12,1.12),(1.02,1.22)],.022,0x8e2a20)
    s.stain(3.3,1.3,.4,0x101013,.45,3);soot(s,.45,9,1.6,3.2);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.02,mean=88,con=1.17)
# ── kair08 뉴런 게이트 ──
def net(s,seed,w0,col,dh,n=16,lum=None,mix=1):
    rs=np.random.RandomState(seed);P=[(rs.uniform(0,T),rs.uniform(0,T)) for _ in range(n)];E=set()
    for i,p in enumerate(P):
        for j in sorted(range(n),key=lambda q:(P[q][0]-p[0])**2+(P[q][1]-p[1])**2)[1:3]:E.add((min(i,j),max(i,j)))
    for i,j in E:
        (x0,y0),(x1,y1)=P[i],P[j];k=rs.uniform(-.22,.22);L=[((1-t)*x0+t*x1-(y1-y0)*k*math.sin(math.pi*t),(1-t)*y0+t*y1+(x1-x0)*k*math.sin(math.pi*t)) for t in np.linspace(0,1,14)];s.line(L,w0*rs.uniform(.7,1.2),col,dh,mix,w0*.45)
        if lum:s.line(L,w0*.24,lum,.002,mix)
    for x,y in P:s.disc(x,y,w0*1.15,col,dh*1.1,w0*.6,mix);lum and s.disc(x,y,w0*.42,lum,.002,.006,mix)
    return P
def dend(s,x,y,a,l,w,col,dh,rs,lum=None,lv=0):
    """돌기 한 가닥: 가늘어지며 가지를 친다"""
    P=[(x,y)];n=9
    for i in range(n):a+=rs.uniform(-.26,.26);x+=l/n*math.cos(a);y+=l/n*math.sin(a);P.append((x,y))
    for i in range(n):
        k=1-.62*i/n;s.line(P[i:i+2],w*k,col,dh*k,1,w*.4)
        if lum and lv==0 and i<7:s.line(P[i:i+2],max(.014,w*k*.22),lum,.002)
    if lv<2:
        for q in((5,.62),(8,-.55),(9,.45)):dend(s,*P[q[0]],a+q[1]*(1 if rs.rand()<.5 else -1)*1.2,l*rs.uniform(.45,.62),w*.45,col,dh*.7,rs,lum,lv+1)
def n_floor():
    """신경막 바닥: 남빛 살결 위로 세포체가 돌기를 뻗는다"""
    s=Surf(0x2c2a44,351);n=fbm(7,5,5);s.c=rgb(0x2a2940)*(1-n[...,None])+rgb(0x4a4566)*n[...,None];s.h=(fbm(9,6,4)-.5)*.045;rs=np.random.RandomState(6)
    for cx,cy,r in((1.25,1.35,.20),(3.25,3.05,.23),(3.55,.75,.14),(.75,3.65,.15)):
        for k in range(6):dend(s,cx,cy,2*math.pi*k/6+rs.uniform(-.25,.25),rs.uniform(.75,1.15)*(r/.2)**.5,r*.62,0x5f5480,.035,rs,0x6fb0e0 if r>.18 and k%3==0 else None)
        s.disc(cx,cy,r,0x6d6190,.05,r*.8);s.disc(cx,cy,r*.40,0x2a2742,.01,.02);s.disc(cx,cy,r*.17,0x7cc4f2,.006,.01)
    s.tone(.92+.16*fbm(40,4,3));s.dirt(.26,2.4,3,color=0x12111d);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.05,mean=84,con=1.15)
def n_wall():
    """신경의 벽: 갈빗대처럼 선 신경다발과 그 사이의 막, 놋쇠 접속구"""
    s=Surf(0x2a263f,352,wall=True);n=fbm(5,5,5,(.6,1.6));s.c=rgb(0x262338)*(1-n[...,None])+rgb(0x4a4263)*n[...,None];s.h=(fbm(8,6,4,(.6,1.6))-.5)*.05;rs=np.random.RandomState(15);net(s,6,.045,0x574c74,.03,14)
    for i in range(7):
        x=i*.75;P=[(x+.10*math.sin(y*1.9+i),y) for y in np.linspace(-.1,2.9,22)];r=.16 if i%2==0 else .10
        for k in range(8):q=-1+2*(k+.5)/8;l=.62+.62*math.sqrt(max(0,1-(q+.3)**2/1.8));s.line([(a+q*r,b) for a,b in P],r*2/8*1.25,np.clip(rgb(0x6d5f92 if i%2==0 else 0x584d79)*l,0,1),.012*(1-abs(q)))
        for y in np.arange(.35,2.6,.52):s.line([(x+.10*math.sin(y*1.9+i)-r*1.05,y-.02),(x+.10*math.sin(y*1.9+i),y-.05),(x+.10*math.sin(y*1.9+i)+r*1.05,y-.02)],.030,0x3a3352,-.02,.9,.01)
        if i%2==0:s.line([(a-r*.35,b) for a,b in P],.026,0x7cc4f2,.003)
    for x in(1.125,3.375):s.disc(x,1.45,.27,0xa8894a,.06,.03);s.disc(x,1.45,.21,0x1a1826,-.05,.02);[s.disc(x+.12*math.cos(a),1.45+.12*math.sin(a),.035,0x7cc4f2 if k%2 else 0xa8894a,.02,.01) for k,a in enumerate(np.arange(6)*math.pi/3)]
    s.box(0,0,T,.22,0x2b2838,.05,.03);s.box(0,2.60,T,2.80,0x3a354e,.07,.04);s.dirt(.22,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.08,mean=92,con=1.16)
# ── kair09 망각의 묘지 ──
def m_floor():
    """묘지의 땅: 잿빛 흙과 마른 풀"""
    s=Surf(0x4a4844,361);n=fbm(5,5,6);s.c=rgb(0x3d3c3b)*(1-n[...,None])+rgb(0x656259)*n[...,None];s.h=(fbm(14,6,5)-.5)*.045;rs=np.random.RandomState(16);m=fbm(2.4,9,6);k=(np.clip((m-.56)/.12,0,1)*.6)[...,None];s.c=s.c*(1-k)+rgb(0x53594a)*k
    for i in range(260):x,y=rs.uniform(0,T,2);a=rs.uniform(-.5,.5)-1.57;l=rs.uniform(.05,.12);s.line([(x,y),(x+l*.5*math.cos(a),y+l*.5*math.sin(a)),(x+l*math.cos(a+.3),y+l*math.sin(a+.3))],.012,int(rs.choice((0x74725c,0x5f6350,0x85806a))),.008)
    for i in range(16):x,y=rs.uniform(0,T,2);r=rs.uniform(.03,.07);s.disc(x,y,r,int(rs.choice((0x77767a,0x67666a))),.02,.03,ry=r*.8)
    s.dirt(.28,2.2,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=82,con=1.15)
def m_path():
    """묘지 돌길"""
    s=Surf(0x33323a,362);flags(s,9,(0x6d6f76,0x62646b,0x777980,0x5b5d64),.045);g=fbm(50,4,3);s.tone(.90+.20*g);s.cracks(3,6,.018,1.1,dark=.45);n=fbm(3,9,5);k=np.clip((n-.64)/.1,0,1)[...,None]*.5;s.c=s.c*(1-k)+rgb(0x4a5144)*k;s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=92,con=1.16)
def m_wall():
    """묘지 담: 이름표가 비어 있는 납골 벽감"""
    s=Surf(0x4c4e55,363,wall=True);rs=np.random.RandomState(17);g=fbm(20,4,4);s.c=s.c*(.86+.28*g)[...,None];s.h=(fbm(30,6,4)-.5)*.02;s.box(0,0,T,.30,0x5a5c64,.05,.03)
    for r,y in enumerate((.44,1.46)):
        for c in range(4):
            x=.16+c*1.125;w,h=.80,.84;s.box(x-.07,y-.07,x+w+.07,y+h+.07,0x7b7d86,.045,.025);s.box(x,y,x+w,y+h,0x575961,-.02,.02)
            if (r*2+c)%5==1:s.box(x+.03,y+.03,x+w-.03,y+h-.03,0x101015,-.10,.03);s.box(x+.10,y+.03,x+.30,y+.24,0xb7ad92,.02,.01);continue
            s.box(x+.14,y+.24,x+w-.14,y+.62,0x8e8e8b,.025,.015)
            if (r+c)%2:[s.line([(x+.21,y+.33+.10*k),(x+.21+rs.uniform(.18,.38),y+.33+.10*k)],.026,0x3f3f46) for k in range(3)]
            else:s.line([(x+.18,y+.29),(x+w-.18,y+.57)],.026,0x6aa6da);s.line([(x+.18,y+.57),(x+w-.18,y+.29)],.026,0x6aa6da)
    s.box(0,1.33,T,1.40,0x8a8c95,.06,.02);s.box(0,2.44,T,2.80,0x72747d,.07,.03);s.cracks(2,8,.018,1.0,dark=.45);n=fbm(2.4,12,6);k=np.clip((n-.62)/.1,0,1)[...,None]*.5;s.c=s.c*(1-k)+rgb(0x414a3e)*k;s.dirt(.22,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.02,mean=94,con=1.15)
# ── kair10 붕괴 의식장 ──
def r_floor():
    """의식장: 갈라진 검은 대리석, 틈새로 새는 금빛"""
    s=Surf(0x1a171c,371);rs=np.random.RandomState(18);s.grid(1.5,pal=(0x4c4750,0x443f48,0x554f59),gap=.03,dh=.016,bevel=.03,var=.06,grout=.4);ph(s,'marble_01',2.25,0x4c4750,.0,.7,.0,m=(np.full((S,S),.35,np.float32),(0,S,0,S)))
    a=s.c.copy();s.cracks(5,5,.040,1.5,dark=.25);m=(np.abs(a-s.c).sum(-1)>.05).astype(np.float32);q=fbm(3,8,4);s.cracks(5,5,.014,1.5,color=0xc98f3a) if 0 else None;k=(np.clip(blur(m,.006)*1.6-.9,0,1)*np.clip((q-.45)/.2,0,1))[...,None];s.c=s.c*(1-k)+rgb(0xd89a42)*k
    s.dirt(.22,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=80,con=1.17)
def r_wall():
    """의식장 벽: 명령띠가 감긴 검은 기둥들, 위쪽이 허물어져 간다"""
    s=Surf(0x241f27,372,wall=True);rs=np.random.RandomState(19);stones(s,(0x3f3943,0x37323b,0x47414c),rs,(.60,.56,.56,.54,.54),dh=.03,bev=.04,gap=.03,lens=(.9,1.5))
    for i in range(7):
        x=i*.75;r=.20
        for k in range(10):q=-1+2*(k+.5)/10;l=.58+.66*math.sqrt(max(0,1-(q+.3)**2/1.8));s.box(max(0,x+q*r-r/10),.0,min(T,x+q*r+r/10),2.5,np.clip(rgb(0x5a5260)*l,0,1),.0,0)
        s.add(s.mask(s.rect(max(0,x-r),0,min(T,x+r),2.5)),None,.09,r*.8);s.box(max(0,x-r-.05),0,min(T,x+r+.05),.24,0x4a4450,.05,.03);s.box(max(0,x-r-.05),2.36,min(T,x+r+.05),2.56,0x5d5563,.06,.03)
        for y in((.80,1.55) if i%2 else (1.15,)):s.box(max(0,x-r-.02),y,min(T,x+r+.02),y+.16,0x9a7436,.03,.02);runes(s,max(0,x-r+.03),min(T,x+r-.03),y+.06,0xffd07a if i%3==0 else 0x5a431f,rs,h=.045,dh=.002)
    s.box(0,2.52,T,2.80,0x4d4653,.08,.03);runes(s,.1,T-.1,2.63,0xb98d42,rs,h=.05,gap=.06);s.cracks(5,8,.026,1.5,dark=.3);sandy(s,51,.76,amt=.5);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.05,mean=88,con=1.17)
# ── kair02 봉인 회랑 ──
def v_floor():
    """봉인 회랑: 네모로 엇갈려 짠 따뜻한 마루"""
    s=Surf(0x3a2618,381);rs=np.random.RandomState(23);d=.75;n=5
    for j in range(6):
        for i in range(6):
            for k in range(n):
                w=d/n;r=(i*d+.006,j*d+k*w+.006,(i+1)*d-.006,j*d+(k+1)*w-.006) if (i+j)%2 else (i*d+k*w+.006,j*d+.006,i*d+(k+1)*w-.006,(j+1)*d-.006);c=np.clip(rgb(int(rs.choice((0x8f6947,0x825d3d,0x9b7550))))*rs.uniform(.95,1.05)*(1.03 if (i+j)%2 else .97),0,1);s.add(s.mask(s.rect(*r)),c,.010,.010,.96)
    s.tone(.95+.10*fbm(60,4,3));s.cracks(1,4,.012,.8,dark=.6);s.dirt(.20,2.6,3);s.tone(.90+.20*fbm(1.6,6,4));return s.finish(sat=1.0,mean=100,con=1.10)
def v_wall():
    """봉인 회랑의 벽: 참나무 판벽, 크림색 회벽, 멎은 시각을 적은 액자"""
    s=Surf(0xa8987a,382,wall=True);ph(s,'painted_plaster_wall',2.25,0xb8a886,.05,.6,.006);s.box(0,0,T,1.16,0x5b3f28,.02,.01)
    for i in range(6):x=i*.75;s.box(x+.07,.24,x+.68,1.00,0x4c3421,-.02,.03);s.box(x+.13,.30,x+.62,.94,0x6b4b30,.022,.04)
    s.box(0,1.12,T,1.24,0x7d5a3a,.055,.02);s.box(0,0,T,.18,0x3d2919,.05,.02);s.box(0,2.52,T,2.80,0x5b3f28,.07,.03);s.box(0,2.46,T,2.54,0xa8894a,.05,.02)
    for x,w,h,c in((.75,.62,.74,0x7d8c86),(2.25,.50,.62,0xc79a5a),(3.75,.62,.74,0x8a6d62)):
        s.box(x-w/2-.06,1.48,x+w/2+.06,1.48+h+.12,0x7a5b30,.04,.03);s.box(x-w/2,1.54,x+w/2,1.48+h+.06,0xd6c9a6,-.015,.01);s.box(x-w/2+.07,1.61,x+w/2-.07,1.48+h-.01,c,0,.01);s.add(s.mask([(x-w/2+.07,1.61),(x+w/2-.07,1.61),(x+w/2-.07,1.80),(x+.05,1.90),(x-w/2+.07,1.76)]),np.clip(rgb(c)*.62,0,1),0,0)
    s.stain(2.9,2.2,.30,0x8a7550,.25,3,drip=1);s.dirt(.18,2.4,6);feet(s,.28);return s.finish(sat=1.02,mean=112,con=1.12)
# ── kair03 세이렌의 영원한 작업장 ──
def e_floor():
    """영원한 작업장: 검은 유리판과 톱니 상감"""
    s=Surf(0x14131a,391);rs=np.random.RandomState(20);s.grid(2.25,pal=(0x3a3844,0x34323d),chk=True,gap=.03,dh=.012,bevel=.03,var=.04,grout=.4);ph(s,'marble_01',2.25,0x3a3844,.0,.6,.0,m=(np.full((S,S),.3,np.float32),(0,S,0,S)))
    for cx,cy,R,n in((2.25,2.25,1.86,26),):   # 큰 톱니 하나만(작은 톱니까지 깔면 벽지처럼 보인다)
        P=[(cx+R*(1 if q%4 in(0,1) else .91)*math.cos(q*math.pi/(2*n)),cy+R*(1 if q%4 in(0,1) else .91)*math.sin(q*math.pi/(2*n))) for q in range(4*n)];s.add(s.mask(P),0x3d3945,.007,.012);s.disc(cx,cy,R*.76,0x36343f,-.006,.012);[s.line([(cx+R*.2*math.cos(a),cy+R*.2*math.sin(a)),(cx+R*.80*math.cos(a),cy+R*.80*math.sin(a))],.13,0x413d49,.007,1,.012) for a in np.arange(6)*1.0472+.26];s.disc(cx,cy,R*.26,0x413d49,.010,.02);s.disc(cx,cy,R*.13,0x6a5a38,.004,.012)
        s.line([(cx+R*.84*math.cos(t),cy+R*.84*math.sin(t)) for t in np.linspace(0,2*math.pi,90)],.028,0x4a4334,.002,1,.004)
    s.cracks(2,5,.014,1,dark=.45);s.dirt(.22,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.04,mean=78,con=1.17)
def e_wall():
    """영원한 작업장의 벽: 맞물려 도는 톱니와 붉은 계기, 같은 상자가 나오는 선반"""
    s=Surf(0x1e1c25,392,wall=True);rs=np.random.RandomState(21);s.grid(1.125,.70,pal=(0x3c3945,0x35323d,0x433f4c),gap=.022,dh=.02,bevel=.03,var=.06,grout=.45);s.box(0,0,T,.28,0x2c2933,.06,.03)
    def gear(cx,cy,R,n,c,dh=.06):
        P=[(cx+R*(1 if q%4 in(0,1) else .84)*math.cos(q*math.pi/(2*n)),cy+R*(1 if q%4 in(0,1) else .84)*math.sin(q*math.pi/(2*n))) for q in range(4*n)];s.add(s.mask(P),c,dh,.03);s.disc(cx,cy,R*.66,np.clip(rgb(c)*.45,0,1),-.04,.02);[s.line([(cx,cy),(cx+R*.72*math.cos(a),cy+R*.72*math.sin(a))],R*.16,c,.04,1,.02) for a in np.arange(5)*1.2566+cx];s.disc(cx,cy,R*.22,c,.05,.03)
    gear(1.12,1.52,.66,16,0x75603a);gear(2.10,1.92,.44,11,0x5c5a66);gear(2.02,1.02,.40,10,0x6b5836);gear(.22,2.12,.36,9,0x5c5a66)
    s.box(2.78,.50,4.34,2.28,0x24212b,.03,.03)
    for r in range(3):
        for c in range(4):x,y=2.86+c*.37,.56+r*.57;s.box(x,y,x+.32,y+.42,0x3f3b48,.04,.02);s.box(x,y+.30,x+.32,y+.34,0x8d7440,.01,.01);s.box(x+.09,y+.10,x+.23,y+.17,0xc84434,.003,.004)
        s.box(2.80,.48+r*.57,4.32,.55+r*.57,0x565362,.05,.02)
    s.box(0,2.50,T,2.80,0x35323d,.08,.03);runes(s,.1,T-.1,2.62,0xc84434,rs,h=.045,gap=.07);s.cracks(1,8,.014,1,dark=.45);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.08,mean=88,con=1.17)
# ── restKairo ──
def z_floor():
    """금빛으로 물든 넓은 상아빛 판돌(모래는 바닥 그림으로 따로 쓸려 온다)"""
    s=Surf(0x5a4a30,395);s.grid(1.5,pal=(0xb0a486,0xa4987c,0xbab092),gap=.03,dh=.014,bevel=.03,var=.05,grout=.5);ph(s,'marble_01',2.25,0xada288,.0,.35,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)))
    for i in range(3):s.line([((i+.5)*1.5,0),((i+.5)*1.5,T)],.030,0x9a8250,-.004,1,.006)
    s.cracks(2,5,.016,1.1,dark=.5);s.dirt(.18,2.6,3);s.tone(.90+.20*fbm(1.6,6,4));return s.finish(sat=1.0,mean=112,con=1.12)
def v_garden():
    """멎은 분수가 있는 안뜰: 낮은 풀과 흰 풀꽃, 떨어진 잎"""
    s=Surf(0x3f4a2c,397);n=fbm(5,71,5);g=fbm(90,72,3);s.c=rgb(0x3b472a)*(1-n[...,None])+rgb(0x66713f)*n[...,None];s.c*=(.72+.56*g)[...,None];s.h=(g-.5)*.05+(fbm(8,73,4)-.5)*.04;rs=np.random.RandomState(27)
    for _ in range(260):
        x,y,a=rs.uniform(0,T),rs.uniform(0,T),rs.uniform(0,3.14);l=rs.uniform(.05,.11);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.016,int(rs.choice((0x7d8a4c,0x52602f,0x8d9558))),.006,1,.008)
    for _ in range(46):x,y=rs.uniform(.1,T-.1),rs.uniform(.1,T-.1);s.disc(x,y,.030,0xd9d3bd,.012,.012)
    for _ in range(22):x,y=rs.uniform(.1,T-.1),rs.uniform(.1,T-.1);s.disc(x,y,.045,int(rs.choice((0xb0763a,0x9a5a2e,0xc08c46))),.012,.02)
    s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=92,con=1.12)
LOOKS={'p5a':(a_floor,a_wall),'p5g':(g_floor,g_wall),'p5h':(h_floor,h_wall),'p5f':(f_floor,f_wall),'p5w':(w_floor,w_wall),'p5n':(n_floor,n_wall),'p5m':(m_floor,m_wall),'p5r':(r_floor,r_wall),'p5v':(v_floor,v_wall),'p5e':(e_floor,e_wall),'p5z':(z_floor,a_wall)}
WALLS={'p5-w-shut':c_wall}
FLOORS={'p5-shut':c_floor,'p5-path':m_path,'p5-garden':v_garden}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or ([] if '-s' in sys.argv else list(LOOKS)+list(WALLS)+list(FLOORS))
    for n in a:
        if n in LOOKS:look(n,rim(LOOKS[n][0]()),LOOKS[n][1]())
        elif n in WALLS:wallfile(n,WALLS[n]())
        else:stamp(n,rim(FLOORS[n]()))
    if '-s' in sys.argv:
        show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p5.jpg',cols=3)
        L=[n for n in list(WALLS)+list(FLOORS) if os.path.exists(f'/tmp/w/bl/decal/{n}.webp')];o=Image.new('RGB',(3*484,484))
        for i,n in enumerate(L):o.paste(Image.open(f'/tmp/w/bl/decal/{n}.webp').convert('RGB').resize((480,480)),((i%3)*484,0))
        o.save('/tmp/w/r17/sheets/t_p5b.jpg',quality=86)
