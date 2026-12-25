# 1부 바닥·벽: 천사의 가면(성당이 된 병동) · 밤 도심 · 순백의 왕궁 · 진료실 · 병실 · 찢긴 왕궁 · 이단의 신전 · 묘지 · 재의 성 · 북쪽을 잃은 늪 · 뼈 동굴 · 버려진 정원
from t_p4 import *
from t_p3 import plates,scuff,rivets
from t_p5 import stones
import sys
def lead(s,P,w=.022,c=0x1c1f28): return s.line(P+[P[0]],w,c,.03,1,.012)
def halo(s,x,y,r,col,a=.10):
    """벽에 번지는 빛"""
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32);p=s.P([(x,y)])[0];d=np.hypot(xx-p[0],yy-p[1])/U/r;s.c=s.c+rgb(col)*(a*np.exp(-d*d*2.2))[...,None];return s
# ── ep1a11 병동 바닥에 성당의 모자이크 ──
def a_floor():
    """병동 타일 사이로 성당의 색유리 바닥이 배어 나온다"""
    s=Surf(0x2b3140,701);s.grid(.5625,pal=(0x707b90,0x667187,0x7a859a),gap=.020,dh=.012,bevel=.012,grout=.5);rs=np.random.RandomState(11);C=2.25
    for cx,cy in((C,C),):
        s.disc(cx,cy,.98,0x232838,-.004,.01);s.disc(cx,cy,.93,0x8d8468,.010,.01);s.disc(cx,cy,.88,0x2b3246,.0,.006)
        for k in range(12):
            a=k*math.pi/6;b=a+math.pi/12;P=[(cx+.30*math.cos(a+.04),cy+.30*math.sin(a+.04)),(cx+.62*math.cos(a-.02),cy+.62*math.sin(a-.02)),(cx+.84*math.cos(b),cy+.84*math.sin(b)),(cx+.62*math.cos(b+math.pi/12+.02),cy+.62*math.sin(b+math.pi/12+.02)),(cx+.30*math.cos(b+math.pi/12-.04),cy+.30*math.sin(b+math.pi/12-.04))]
            s.add(s.mask(P),np.clip(rgb((0x6a78b4,0x8d6f9f,0x5a8aa8)[k%3])*rs.uniform(.86,1.1),0,1),.014,.02)
        s.disc(cx,cy,.25,0xb79c5e,.016,.02);s.disc(cx,cy,.17,0x36405c,.0,.006)
        for k in range(4):a=k*math.pi/2;s.line([(cx,cy),(cx+.15*math.cos(a),cy+.15*math.sin(a))],.05,0xd6c68c,.01)
    for a,b in(((1.28,2.25),(.98,2.25)),((3.22,2.25),(3.52,2.25)),((2.25,1.28),(2.25,.98)),((2.25,3.22),(2.25,3.52))):
        x,y=(a[0]+b[0])/2,(a[1]+b[1])/2;s.add(s.mask([(x+.15,y),(x,y+.15),(x-.15,y),(x,y-.15)]),0x9a8658,.014,.02)
    s.cracks(4,3,.018,1.1,dark=.45);scuff(s,24,rs,0x3a4152,(.1,.4),.010,.4);s.dirt(.22,2.4,3,color=0x1b1f2b);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.1,mean=92,con=1.14)
def a_wall():
    """병동 벽에 돋아난 뾰족창: 푸른 창 하나, 호박빛 창 하나"""
    s=Surf(0x5f677a,702,wall=True);ph(s,'painted_plaster_wall',2.25,0x6b748a,.05,.7,.006);rs=np.random.RandomState(12);s.box(0,0,T,.16,0x2f3442,.05,.03);s.box(0,.16,T,.86,0x46586b,.012,.01);s.grid(.281,pal=(0x50667a,0x485c70),gap=.014,dh=.010,bevel=.01,x0=0,y0=.18,x1=T,y1=.84);s.box(0,.84,T,.94,0x8d8468,.04,.02)
    flake(s,31,.60,0x8a8674,.98,2.5)
    for x,A,B in((1.125,(0x4f7fd0,0x7f6fd0,0x3f9fc8,0xa8b8e8),0x7f9fff),(3.375,(0xe0a040,0xd87848,0xf0cc70,0xb85a4a),0xffc070)):
        s.add(s.mask(arch(x,1.02,1.02,1.46)),0x2c313d,.10,.06);s.add(s.mask(arch(x,1.08,.86,1.34)),0x9098a8,.05,.03);s.add(s.mask(arch(x,1.12,.74,1.24)),0x11141c,-.12,.02);m=s.mask(arch(x,1.13,.70,1.20));Q=s.c.copy()
        for j in range(9):
            for i in range(5):
                X,Y=x-.35+i*.175,1.10+j*.15;P=[(X,Y+.075),(X+.0875,Y),(X+.175,Y+.075),(X+.0875,Y+.15)];s.add(s.mask(P),np.clip(rgb(int(rs.choice(A)))*rs.uniform(.72,1.12),0,1),.0,.004)
                P=[(X+.0875,Y+.15),(X+.175,Y+.075),(X+.2625,Y+.15),(X+.175,Y+.225)];s.add(s.mask(P),np.clip(rgb(int(rs.choice(A)))*rs.uniform(.6,1.0),0,1),.0,.004)
        k=np.zeros((S,S),np.float32);mm,(a,b,c,d)=m;k[a:b,c:d]=mm;s.c=Q*(1-k[...,None])+s.c*k[...,None]
        for j in range(-3,12):
            for sg in(1,-1):
                P=[(x-.35 if sg>0 else x+.35,1.10+j*.15),(x+.35 if sg>0 else x-.35,1.10+j*.15+.60)];q=s.c.copy();s.line(P,.014,0x14171f,0);s.c=q*(1-k[...,None])+s.c*k[...,None]
        s.box(x-.026,1.12,x+.026,2.26,0x7f8797,.05,.02);s.box(x-.35,1.58,x+.35,1.625,0x7f8797,.05,.02);halo(s,x,1.68,.62,B,.13)
    for x in(0,2.25,4.5):
        s.box(max(0,x-.17),.0,min(T,x+.17),2.56,0x747d90,.10,.05);s.box(max(0,x-.05),.98,min(T,x+.05),2.40,0x565e70,-.03,.02);s.box(max(0,x-.23),2.40,min(T,x+.23),2.56,0x8a93a5,.05,.03)
    s.box(0,2.54,T,2.68,0x8a93a5,.10,.04);s.box(0,2.68,T,2.80,0x4a5161,.08,.03);s.dirt(.24,2.3,5,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.12,mean=96,con=1.14)
# ── ep1a10 밤 도심 ──
def b_floor():
    """금 간 아스팔트: 지워진 흰 줄, 달빛이 고인 물"""
    s=Surf(0x3b4048,711);ph(s,'asphalt_02',2.25,0x565c66,.05,1.0,.03);rs=np.random.RandomState(13);m=np.clip((fbm(5,7,5)-.40)/.10,0,1);a=s.c.copy()
    for y in(.40,1.9,3.4):s.box(2.16,y,2.34,y+.86,0xc9c6b6,.004,.006)
    s.box(.10,0,.20,T,0xb98f3c,.004,.006);s.c=a*(1-m[...,None])+s.c*m[...,None]
    s.disc(1.15,3.1,.36,0x2c3037,.0,.012);s.disc(1.15,3.1,.31,0x646b74,.018,.02)
    for k in range(-3,4):s.box(1.15-.26*math.sqrt(max(0,1-(k/3.6)**2)),3.1+k*.08-.016,1.15+.26*math.sqrt(max(0,1-(k/3.6)**2)),3.1+k*.08+.016,0x3b4048,-.012,.006)
    s.cracks(7,5,.026,1.7,dark=.32);s.cracks(8,9,.014,.8,dark=.42);wet(s,77,.60,0x5a7690,.82,1.7);pebbles(s,34,rs,(0x6f747c,0x5e636b),(.014,.035),.016);s.dirt(.22,2.4,3,color=0x1c1f25);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.08,mean=86,con=1.16)
def b_wall():
    """무너진 거리의 벽: 내린 철문, 깨진 진열창, 벽돌과 드러난 철근"""
    s=Surf(0x4b4a4c,712,wall=True);ph(s,'red_brick_03',1.5,0x7a5f54,.15,1.0,.04);rs=np.random.RandomState(14);s.box(0,0,T,.26,0x5d6066,.07,.04)
    s.box(.24,.26,2.10,2.06,0x2a2d33,.02,.02);[s.box(.32,.30+i*.115,2.02,.30+i*.115+.092,(0x6f8288,0x647579)[i%2],.05,.03) for i in range(15)];s.box(.24,2.02,2.10,2.20,0x545b63,.09,.03);s.box(1.02,.36,1.32,.44,0x2a2d33,.03,.01)
    s.box(2.46,.26,4.26,2.10,0x3c4148,.06,.03);s.box(2.56,.52,4.16,2.0,0x0f141b,-.10,.02);m=s.mask([(2.56,.52),(3.3,.52),(3.05,.92),(3.22,1.30),(2.88,1.52),(2.94,2.0),(2.56,2.0)]);s.add(m,0x3a6470,.03,.006,.75);s.add(s.mask([(4.16,.52),(3.86,.52),(4.0,1.0),(3.80,1.36),(4.16,1.62)]),0x46707c,.03,.006,.75);s.line([(2.66,1.9),(2.92,1.1)],.030,0x86b0ba,.0,.5);s.line([(2.78,1.96),(3.0,1.36)],.016,0x86b0ba,.0,.5)
    s.box(3.34,.52,3.40,2.0,0x596069,.05,.02);s.box(2.46,2.02,4.26,2.20,0x545b63,.09,.03)
    for x in(0,2.28,4.5):s.box(max(0,x-.14),0,min(T,x+.14),2.5,0x767a80,.10,.04)
    s.box(0,2.24,T,2.52,0x6b6f76,.07,.03);[s.add(s.mask([(x,2.52),(x+.12,2.30),(x+.34,2.24),(x+.46,2.52)]),0x34363a,-.05,.02) for x in(.7,3.5)];[s.line([(x,2.50),(x+.03,2.26)],.030,0x8a5a3c,.03,1,.01) for x in(.86,.98,3.68,3.80)]
    s.box(0,2.52,T,2.80,0x53575e,.10,.04);s.cracks(5,8,.020,1.2,dark=.42);halo(s,2.28,2.0,.9,0xffb050,.13);s.dirt(.28,2.3,5,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.06,mean=90,con=1.16)
# ── ep1a09b 순백의 왕궁 ──
WM=(0xd0d0ca,0xc4c5c1,0xdadad2,0xbabcb9)
def c_floor():
    """흰 대리석과 금 줄: 불에 그을린 자리"""
    s=Surf(0x8f8a7c,721);s.grid(1.125,pal=WM,gap=.020,dh=.012,bevel=.012,grout=.62);ph(s,'marble_01',2.25,0xc4c0b2,.0,.7,.0,m=(np.full((S,S),.34,np.float32),(0,S,0,S)));rs=np.random.RandomState(15)
    for c in(0,2.25,4.5):
        for d in(-.20,.20):s.line([(0,c+d),(T,c+d)],.032,0xb08d45,.008,1,.008);s.line([(c+d,0),(c+d,T)],.032,0xb08d45,.008,1,.008)
    for cx in(0,2.25,4.5):
        for cy in(0,2.25,4.5):
            s.add(s.mask([(cx+.34,cy),(cx,cy+.34),(cx-.34,cy),(cx,cy-.34)]),0x9a7a3a,.012,.014);s.add(s.mask([(cx+.27,cy),(cx,cy+.27),(cx-.27,cy),(cx,cy-.27)]),0xe0dccd,.008,.012)
            for k in range(8):a=k*math.pi/4;l=.21 if k%2==0 else .12;s.add(s.mask([(cx+l*math.cos(a),cy+l*math.sin(a)),(cx+.045*math.cos(a+.6),cy+.045*math.sin(a+.6)),(cx+.045*math.cos(a-.6),cy+.045*math.sin(a-.6))]),0xb08d45,.008,.008)
    s.cracks(6,4,.022,1.5,dark=.42);n=fbm(1.9,41,6);k=(np.clip((n-.66)/.16,0,1)*.50)[...,None];s.c=s.c*(1-k)+rgb(0x4a4540)*k;s.dirt(.14,2.4,3,color=0x6b665c);s.tone(.90+.20*fbm(1.6,6,4));return s.finish(sat=1.04,mean=134,con=1.12)
def c_wall():
    """왕궁 벽: 흰 붙임기둥, 금 몰딩, 문장이 뜯긴 벽감, 갈라진 틈"""
    s=Surf(0xb4b3aa,722,wall=True);ph(s,'marble_01',2.25,0xcccbc3,.02,.7,.006);rs=np.random.RandomState(16);s.box(0,0,T,.30,0x8d897d,.07,.04);s.box(0,.30,T,.36,0xa88743,.03,.015)
    for x in(1.125,3.375):
        s.add(s.mask(arch(x,.52,1.36,1.72,.72)),0xc9c5b7,.05,.03);s.add(s.mask(arch(x,.60,1.18,1.56,.72)),0xa88743,.02,.012);s.add(s.mask(arch(x,.65,1.08,1.46,.72)),0xa19f96,-.04,.03)
        if x<2:   # 문장이 뜯겨 나간 자리
            s.add(s.mask([(x-.34,1.72),(x+.34,1.72),(x+.34,1.22),(x,.84),(x-.34,1.22)]),0x6d695f,-.03,.02);s.add(s.mask([(x-.34,1.72),(x-.02,1.72),(x-.10,1.45),(x-.22,1.34),(x-.34,1.36)]),0xb8954a,.04,.02);[s.disc(x+q,1.66,.024,0x3a362e,-.02,.008) for q in(.06,.28)]
        else:   # 가문의 방패
            s.add(s.mask([(x-.34,1.74),(x+.34,1.74),(x+.34,1.22),(x,.82),(x-.34,1.22)]),0xa88743,.05,.03);s.add(s.mask([(x-.27,1.67),(x+.27,1.67),(x+.27,1.25),(x,.92),(x-.27,1.25)]),0xe2decf,.02,.012);s.add(s.mask([(x-.04,1.62),(x+.04,1.62),(x+.04,1.02),(x,.96),(x-.04,1.02)]),0x9a7a3a,.02,.01);s.box(x-.17,1.36,x+.17,1.42,0x9a7a3a,.02,.01)
    for x in(0,2.25,4.5):
        s.box(max(0,x-.20),.36,min(T,x+.20),2.30,0xd2cebf,.11,.05);[s.box(max(0,x+q-.018),.52,min(T,x+q+.018),2.18,0x9d998c,-.03,.012) for q in(-.10,0,.10) if 0<=x+q<=T];s.box(max(0,x-.26),2.18,min(T,x+.26),2.34,0xb8954a,.05,.03);s.box(max(0,x-.25),.30,min(T,x+.25),.46,0xbab6a8,.05,.03)
    s.box(0,2.34,T,2.50,0xc9c5b6,.09,.03);[s.box(i*.225+.05,2.36,i*.225+.17,2.44,0x9d998c,-.02,.01) for i in range(20)];s.box(0,2.50,T,2.57,0xb08d45,.05,.02);s.box(0,2.57,T,2.80,0xb8b4a6,.10,.04)
    s.cracks(6,8,.030,1.6,dark=.26,area=(.2,.5,4.3,2.4));n=fbm(1.8,43,6);k=(np.clip((n-.66)/.14,0,1)*.40)[...,None];s.c=s.c*(1-k)+rgb(0x4a4540)*k;s.dirt(.14,2.3,5,stretch=(.6,1.9),color=0x6b665c);feet(s,.26);return s.finish(sat=1.04,mean=138,con=1.12)
# ── ep1a09 진료실 ──
def d_floor():
    """연한 옥빛 진료실 타일: 배수 홈과 얼룩"""
    s=Surf(0x4b6058,731);s.grid(.45,pal=(0x9db8aa,0x92ad9f,0xa6c0b2),gap=.016,dh=.008,bevel=.010,grout=.62);rs=np.random.RandomState(17)
    for i in range(10):
        for j in range(10):
            if (i%5==2) and (j%5==2):s.box(i*.45+.008,j*.45+.008,i*.45+.442,j*.45+.442,0x5f8a7c,.006,.01)
    s.box(0,2.18,T,2.32,0x3a4b45,-.02,.012);[s.box(i*.125+.02,2.195,i*.125+.10,2.305,0x8a9a94,.02,.008) for i in range(36)]
    scuff(s,30,rs,0x54685f,(.1,.5),.010,.35);s.cracks(2,3,.014,.9,dark=.5);wet(s,83,.68,0x7fa89c,.40,1.6);s.dirt(.20,2.4,3,color=0x3b4a42);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.02,mean=110,con=1.12)
def d_wall():
    """진료실 벽: 옥빛 타일 허리벽, 약장, 유리 벽돌로 새는 금빛"""
    s=Surf(0xa8ab98,732,wall=True);ph(s,'painted_plaster_wall',2.25,0xb4b6a2,.04,.6,.004);rs=np.random.RandomState(18);s.box(0,0,T,.14,0x4b6058,.05,.03);s.grid(.225,pal=(0x86a898,0x7c9e8e,0x90b2a2),gap=.012,dh=.012,bevel=.012,x0=0,y0=.14,x1=T,y1=1.24);s.box(0,1.22,T,1.32,0x55796c,.04,.02)
    # 유리 벽돌 창
    s.box(.36,1.46,1.90,2.32,0x4e6158,.06,.03)
    for i in range(6):
        for j in range(3):x,y=.42+i*.24,1.51+j*.26;s.box(x,y,x+.215,y+.235,np.clip(rgb((0xf0cf86,0xdcb768,0xf6dea0)[(i*2+j)%3])*rs.uniform(.86,1.04),0,1),.03,.05);s.box(x+.04,y+.04,x+.10,y+.19,0xfff0c4,.0,.02,.5)
    halo(s,1.13,1.88,.95,0xffcf78,.12)
    # 약장
    s.box(2.62,1.42,4.12,2.38,0x55796c,.08,.04);s.box(2.70,1.50,4.04,2.30,0x22302b,-.06,.02)
    for y in(1.50,1.78,2.06):
        s.box(2.70,y,4.04,y+.03,0x8aa698,.05,.01);x=2.76
        while x<3.94:w=rs.uniform(.06,.11);h=rs.uniform(.12,.20);s.box(x,y+.03,x+w,y+.03+h,int(rs.choice((0xc9b27a,0x8fb0a4,0xd8d6c4,0x7a5a3c))),.03,.02);x+=w+rs.uniform(.02,.06)
    s.box(3.35,1.46,3.39,2.34,0x7a9c8d,.06,.02);s.line([(2.80,2.22),(3.02,1.60)],.020,0xcfe4da,0,.35);s.line([(3.50,2.22),(3.72,1.60)],.020,0xcfe4da,0,.35)
    for x in(0,2.25,4.5):s.box(max(0,x-.09),0,min(T,x+.09),2.56,0x6f8f82,.07,.04)
    s.box(0,2.54,T,2.80,0x6b8a7d,.09,.03);flake(s,37,.64,0x8a8674,1.34,2.5);s.dirt(.18,2.3,5,stretch=(.6,1.9));feet(s,.28);return s.finish(sat=1.02,mean=112,con=1.13)
# ── ep1a08 병실 ──
def e_floor():
    """형광등 아래 병실 장판: 붉은 어둠이 걷히다 만 자리"""
    s=Surf(0x8b8f8c,741);ph(s,'old_linoleum_flooring_01',2.25,0x9a9f9c,.0,.5,.003);s.grid(1.125,pal=(0xb0b4b0,0xa2a7a4),chk=True,gap=.014,dh=.004,bevel=.008,grout=.6,mask=np.full((S,S),.62,np.float32));rs=np.random.RandomState(19)
    n=fbm(1.5,51,6);k=np.clip((n-.48)/.30,0,1);g=fbm(3,53,4,(1,2));s.c=s.c*(1-(k*.66)[...,None])+rgb(0x4d3a45)[None,None]*(.80+.4*g)[...,None]*(k*.66)[...,None]
    scuff(s,26,rs,0x5e625f,(.1,.5),.010,.35);s.dirt(.20,2.4,3,color=0x35383a);s.tone(.86+.26*fbm(1.6,6,4));return s.finish(sat=1.04,mean=104,con=1.14)
def e_wall():
    """병실 벽: 흰 형광등 줄, 산소 꼭지와 손잡이, 창밖은 붉은 밤"""
    s=Surf(0xa7aaa6,742,wall=True);ph(s,'painted_plaster_wall',2.25,0xb1b5b0,.03,.6,.004);rs=np.random.RandomState(20);s.box(0,0,T,.14,0x4a4f52,.05,.03);s.box(0,.14,T,.98,0x7f8c92,.010,.01);s.box(0,.86,T,1.00,0xa88a66,.06,.05);s.line([(0,.965),(T,.965)],.018,0xd8bf98,.01)
    s.box(.30,1.16,1.95,2.26,0xced1cc,.07,.03);s.box(.38,1.24,1.87,2.18,0x2a1a22,-.08,.02);g=s.mask(s.rect(.38,1.24,1.87,2.18));yy=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;kk=np.clip((yy-1.24)/.94,0,1);q=np.zeros((S,S),np.float32);mm,(a,b,c,d)=g;q[a:b,c:d]=mm;s.c=s.c*(1-q[...,None])+(rgb(0x8a3a3c)*(1-kk[...,None])+rgb(0x2a1a2e)*kk[...,None])*q[...,None]
    x=.42
    while x<1.80:w=rs.uniform(.12,.26);h=rs.uniform(.10,.40);s.box(x,1.24,min(1.86,x+w),1.24+h,0x17121a,.0,.004);[s.box(x+.03+u*.07,1.28+v*.09,x+.055+u*.07,1.31+v*.09,0xe8b070,0,.002) for u in range(2) for v in range(3) if 1.33+v*.09<1.24+h and rs.rand()<.5 and x+.06+u*.07<1.86];x+=w+.02
    s.box(1.09,1.24,1.16,2.18,0xced1cc,.07,.02);s.box(.34,1.14,1.91,1.20,0xdfe2dc,.05,.02)
    s.box(2.56,1.34,4.18,1.60,0xc4c8c4,.06,.03);[s.disc(2.78+i*.40,1.47,.062,(0x5f9a86,0x4f7fb0,0xb8a04a,0x8a8f92)[i],.03,.012) or s.disc(2.78+i*.40,1.47,.026,0x24282a,-.02,.006) for i in range(4)];s.box(2.66,2.04,4.08,2.16,0xf6f8f2,.05,.02);s.box(2.58,2.16,4.16,2.22,0x8f9694,.06,.02);halo(s,3.37,1.98,.95,0xe6f2ff,.20)
    for x in(0,2.25,4.5):s.box(max(0,x-.08),0,min(T,x+.08),2.56,0x969b98,.06,.03)
    s.box(0,2.54,T,2.80,0x878d8c,.09,.03);n=fbm(1.6,57,6);k=(np.clip((n-.60)/.12,0,1)*np.clip((1.3-yy)/.8,0,1)*.45)[...,None];s.c=s.c*(1-k)+rgb(0x4d3a45)*k;s.dirt(.18,2.3,5,stretch=(.6,1.9));feet(s,.30);return s.finish(sat=1.04,mean=108,con=1.13)
# ── dist06 찢긴 왕궁 ──
def f_floor():
    """보랏빛 석판이 빨려 들어가며 갈라지고, 틈으로 잿불이 샌다"""
    s=Surf(0x17141f,751);rs=np.random.RandomState(21);c=(2.25,2.25);Rr=(.0,.62,1.22,1.86,2.52,3.3);P0=(0x5a5068,0x4d4560,0x665b74,0x524a5c)
    for i,(r0,r1) in enumerate(zip(Rr[:-1],Rr[1:])):
        n=6 if i==0 else 8+i*4;o=i*.31
        for k in range(n):
            a0,a1=o+k*2*math.pi/n,o+(k+1)*2*math.pi/n;gp=.018/max(.25,(r0+r1)/2);A=np.linspace(a0+gp,a1-gp,7);P=[(c[0]+(r1-.018)*math.cos(a),c[1]+(r1-.018)*math.sin(a)) for a in A]+[(c[0]+(r0+.018)*math.cos(a-.16),c[1]+(r0+.018)*math.sin(a-.16)) for a in A[::-1]]
            s.add(s.mask(P),np.clip(rgb(int(rs.choice(P0)))*rs.uniform(.88,1.12),0,1),.03*rs.uniform(.5,1.5),.03,.96)
    ph(s,'castle_wall_slates',2.25,0x5a5068,.05,.7,.0,m=(np.full((S,S),.26,np.float32),(0,S,0,S)));h0=s.h.copy();s.cracks(7,6,.040,1.8,color=0xd9622a);m=np.clip((h0-s.h)/.03,0,1);s.lum=np.clip(blur(m,.05)*.10,0,.3);s.cracks(9,9,.016,.9,dark=.35);s.c=s.c+rgb(0xd9622a)*(blur(m,.10)*.32)[...,None]
    s.dirt(.24,2.4,3,color=0x120f18);s.tone(.84+.30*fbm(1.6,6,4));return s.finish(sat=1.14,mean=84,con=1.18)
def f_wall():
    """왕궁 벽의 윗동이 찢겨 조각째 떠오른다: 금 간 뾰족 벽감과 잿불 틈"""
    s=Surf(0x100d17,752,wall=True);rs=np.random.RandomState(22);stones(s,(0x584e66,0x4c435a,0x645872,0x51485e),rs,(.40,.36,.38,.34,.36,.32),dh=.045,lens=(.55,1.15));ph(s,'castle_wall_slates',2.25,0x584e66,.05,.7,.0,m=(np.full((S,S),.24,np.float32),(0,S,0,S)));s.box(0,0,T,.24,0x3b3446,.07,.04)
    for x in(1.125,3.375):s.add(s.mask(arch(x,.34,1.02,1.62)),0x766a84,.07,.04);s.add(s.mask(arch(x,.38,.82,1.46)),0x1a1522,-.10,.03);s.add(s.mask(arch(x,.42,.52,1.10)),0x2a2234,.03,.02);s.line([(x-.10,.5),(x+.04,.9),(x-.06,1.2),(x+.03,1.55)],.034,0xe06a30,.0);s.line([(x-.10,.5),(x+.04,.9),(x-.06,1.2),(x+.03,1.55)],.014,0xffc080,.0);halo(s,x,1.0,.42,0xff6a30,.16)
    for x in(0,2.25,4.5):s.box(max(0,x-.17),0,min(T,x+.17),2.14,0x6b6078,.11,.05);s.box(max(0,x-.05),.3,min(T,x+.05),2.0,0x4c435a,-.03,.02)
    X=np.linspace(0,T,19);J=[2.10+rs.uniform(-.16,.20) for _ in X];s.add(s.mask([(0,2.80)]+list(zip(X,J))+[(T,2.80)]),0x0d0a13,-.16,.04);s.line(list(zip(X,J)),.040,0xb8502a,.02,.75)
    for _ in range(22):
        x,y,q=rs.uniform(.1,4.4),rs.uniform(2.30,2.72),rs.uniform(.05,.14);a0=rs.uniform(0,1.5);s.add(s.mask([(x+q*rs.uniform(.7,1.1)*math.cos(a0+a),y+q*rs.uniform(.6,.9)*math.sin(a0+a)) for a in(0,1.3,2.5,3.7,5.0)]),np.clip(rgb(int(rs.choice((0x64586f,0x766a84,0x51485e))))*rs.uniform(.85,1.1),0,1),.12,.05)
    s.cracks(7,8,.024,1.4,dark=.30,area=(0,.3,4.5,2.0));s.dirt(.22,2.3,5,stretch=(.6,1.9),color=0x120f18);feet(s,.32);return s.finish(sat=1.12,mean=84,con=1.18)
# ── dist05 이단의 신전 ──
def g_floor():
    """그을린 검은 판석: 이음새로 붉은 빛이 샌다"""
    s=Surf(0xa8401e,761);rs=np.random.RandomState(23);P0=(0x4f4744,0x453e3d,0x5b514c,0x4a4240)
    s.grid(1.125,.75,pal=P0,gap=.030,dh=.04,bevel=.03,off=.5,grout=.8,crack=0);ph(s,'castle_wall_slates',2.25,0x4f4744,.05,.8,.0,m=(np.full((S,S),.24,np.float32),(0,S,0,S)));n=fbm(2.0,61,5);k=(np.clip((n-.44)/.10,0,1)*.90)[...,None];lo=(s.h<.012)[...,None];s.c=np.where(lo,s.c*(1-k)+rgb(0x141012)*k,s.c)
    for cx,cy in((1.125,1.125),(3.375,3.375)):
        for r in(.44,.36):s.line([(cx+r*math.cos(a),cy+r*math.sin(a)) for a in np.linspace(0,6.284,60)],.022,0x231d1c,-.02)
        for i in range(7):a=i*2*math.pi/7-1.57;b=(i+3)*2*math.pi/7-1.57;s.line([(cx+.36*math.cos(a),cy+.36*math.sin(a)),(cx+.36*math.cos(b),cy+.36*math.sin(b))],.018,0x231d1c,-.018)
    s.cracks(5,4,.020,1.2,dark=.35);s.dirt(.24,2.4,3,color=0x1a1312);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.14,mean=80,con=1.18)
def g_wall():
    """신전 벽: 빛이 갈라져 나오는 좁은 틈, 일곱 눈금, 묵직한 받침"""
    s=Surf(0x1c1717,762,wall=True);rs=np.random.RandomState(24);stones(s,(0x574c48,0x4b413f,0x635650,0x514643),rs,(.46,.42,.42,.40,.42,.40),dh=.05,bev=.05,lens=(.7,1.3));ph(s,'medieval_wall_01',2.25,0x574c48,.05,.8,.0,m=(np.full((S,S),.22,np.float32),(0,S,0,S)));s.box(0,0,T,.30,0x3c3331,.10,.05)
    for x in(1.125,3.375):
        s.add(s.mask([(x-.36,.30),(x+.36,.30),(x+.28,2.34),(x-.28,2.34)]),0x6a5c55,.09,.05);s.add(s.mask([(x-.09,.52),(x+.09,.52),(x+.065,2.12),(x-.065,2.12)]),0x140d0c,-.12,.02);s.add(s.mask([(x-.050,.56),(x+.050,.56),(x+.034,2.08),(x-.034,2.08)]),0xff7a34,.0,.004);s.add(s.mask([(x-.020,.62),(x+.020,.62),(x+.012,2.02),(x-.012,2.02)]),0xffe0a0,.0,.004);halo(s,x,1.3,.42,0xff6a28,.24)
        for i in range(7):[s.box(x+q-.055,.66+i*.20,x+q+.055,.70+i*.20,0x2a2120,-.03,.01) for q in(-.20,.20)]
    for x in(0,2.25,4.5):
        s.box(max(0,x-.24),0,min(T,x+.24),2.36,0x4b413f,.13,.06);s.box(max(0,x-.13),.46,min(T,x+.13),2.16,0x5d514b,.03,.02)
        for i in range(4):y=.62+i*.38;s.add(s.mask([(max(0,x-.09),y),(x,y+.13),(min(T,x+.09),y),(x,y+.26)]) if 0<x<T else s.mask([(max(0,x-.09) if x>0 else 0,y+.13),(x,y),(x+.09 if x==0 else x,y+.13),(x,y+.26)]),0x2f2624,-.03,.015)
    s.box(0,2.34,T,2.56,0x6a5c55,.12,.04);runes(s,.1,4.4,2.42,0x2a2120,rs,h=.07);s.box(0,2.56,T,2.80,0x443a37,.12,.04);s.dirt(.24,2.3,5,stretch=(.6,1.9),color=0x1a1312);feet(s,.32);return s.finish(sat=1.14,mean=82,con=1.18)
# ── dist04 묘지 ──
G1=(0x6f8480,0x5f7470,0x82958c,0x4f6460)
def h_floor():
    """달빛 아래 젖은 묘지 풀과 드러난 흙"""
    s=Surf(0x3d4a46,771);ph(s,'leafy_grass',2.25,0x4e605a,.18,.95,.05);rs=np.random.RandomState(25);n=fbm(2.0,71,6);k=(np.clip((n-.54)/.12,0,1)*.85)[...,None];g=fbm(70,73,2)[...,None];s.c=s.c*(1-k)+rgb(0x4d4440)*(.65+.7*g)*k
    tufts(s,240,rs,G1,(.08,.19),.017);leaves(s,34,rs,(0x6a5a44,0x57503f,0x7a6a4e),(.03,.05));pebbles(s,22,rs,(0x7d8786,0x69736f),(.03,.09));wet(s,78,.82,0x4a6670,.55);s.dirt(.18,2.6,3);s.tone(.85+.28*fbm(1.6,6,4));return s.finish(sat=1.06,mean=88,con=1.15)
def h_wall():
    """파헤쳐진 둔덕 비탈: 묻혔던 관 널과 돌, 늘어진 뿌리"""
    s=Surf(0x443c37,772,wall=True);ph(s,'brown_mud_03',2.25,0x574d46,.12,.85,.05);rs=np.random.RandomState(26)
    for x,y,w,a in((.75,.70,.95,.07),(3.15,1.10,1.05,-.05),(1.95,1.62,.80,.04)):
        c,q=math.cos(a),math.sin(a);R=lambda u,v:(x+u*c-v*q,y+u*q+v*c);s.add(s.mask([R(-w/2,-.20),R(w/2,-.20),R(w/2,.20),R(-w/2,.20)]),0x17120f,-.06,.02);[s.add(s.mask([R(-w/2+.02,-.18+j*.125),R(w/2-.02,-.18+j*.125),R(w/2-.02,-.07+j*.125),R(-w/2+.02,-.07+j*.125)]),np.clip(rgb((0x6b543f,0x5b4734,0x77604a)[j])*rs.uniform(.9,1.08),0,1),.07,.03) for j in range(3)];[s.disc(*R(u,v),.022,0x8f9698,.02,.01) for u in(-w/2+.07,w/2-.07) for v in(-.12,.12)]
    for _ in range(16):X,Y,l,h=rs.uniform(0,T),rs.uniform(.10,2.1),rs.uniform(.10,.24),rs.uniform(.08,.17);s.add(s.mask([(X+l*rs.uniform(.86,1.05)*math.cos(a),Y+h*rs.uniform(.86,1.05)*math.sin(a)) for a in np.linspace(0,6.28,10)[:-1]]),np.clip(rgb(int(rs.choice((0x727b7b,0x5f6867,0x858e8c))))*rs.uniform(.9,1.08),0,1),.08,.06,.95)
    for _ in range(15):
        x=rs.uniform(0,T);y=2.35;P=[(x,y)]
        for _ in range(8):x+=rs.uniform(-.11,.11);y-=rs.uniform(.12,.24);P.append((x,y))
        s.line(P,rs.uniform(.020,.038),0x7a6c5a,.025,1,.014)
    s.box(0,2.32,T,T,0x4d5f58,.05,.05)
    for _ in range(230):x=rs.uniform(0,T);y=2.44+rs.uniform(-.06,.3);l=rs.uniform(.16,.42);s.line([(x,y),(x+rs.uniform(-.06,.06),y-l*.6),(x+rs.uniform(-.10,.10),y-l)],.020,int(rs.choice(G1)),.012,1,.01)
    feet(s,.40);s.dirt(.18,2.4,6);return s.finish(sat=1.06,mean=84,con=1.16)
def h_path():
    """묘지 길: 닳은 비석 조각을 디딤돌로 박은 진흙"""
    s=Surf(0x4d463f,773);ph(s,'brown_mud_leaves_01',2.25,0x5e554d,.12,.9,.05);rs=np.random.RandomState(27)
    for x,y,a in((.8,.9,.2),(2.3,.6,-.3),(3.7,1.1,.1),(1.5,2.1,-.1),(3.0,2.3,.35),(.6,3.3,-.25),(2.1,3.6,.15),(3.8,3.5,-.15)):
        w,h=rs.uniform(.34,.48),rs.uniform(.24,.32);c,q=math.cos(a),math.sin(a);s.add(s.mask([(x+w*rs.uniform(.86,1.06)*math.cos(t)*c-h*rs.uniform(.9,1.08)*math.sin(t)*q,y+w*math.cos(t)*q+h*rs.uniform(.9,1.08)*math.sin(t)*c) for t in np.linspace(.2,6.48,12)[:-1]]),np.clip(rgb(int(rs.choice((0x74807f,0x687372,0x828d8b))))*rs.uniform(.92,1.06),0,1),.05,.06,.96)
    tufts(s,60,rs,G1,(.06,.13),.014);pebbles(s,34,rs,(0x7d8786,0x69736f),(.02,.06));wet(s,79,.74,0x55737e,.60,1.7);s.dirt(.18,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.04,mean=92,con=1.15)
def h_top():
    """둔덕 위 마른 억새와 엉킨 가시"""
    s=Surf(0x3d4a45,774);ph(s,'sparse_grass',2.25,0x50625a,.15,1.0,.06);rs=np.random.RandomState(28);tufts(s,500,rs,(0x8a9a8c,0x748a80,0x5a7068,0x8d8a70),(.12,.28),.020,k=4,dh=.016);s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.04,mean=96,con=1.16)
# ── dist03 재의 성 ──
def i_floor():
    """재가 앉은 성 바닥: 깨진 벽돌과 바람이 쓸어 놓은 재"""
    s=Surf(0x3b3734,781);rs=np.random.RandomState(29);s.grid(.75,.375,pal=(0x7d7670,0x6e6863,0x8a827a,0x746a62),gap=.020,dh=.022,bevel=.018,off=.5,grout=.42);ph(s,'concrete_floor_02',2.25,0x79726c,.05,.8,.0,m=(np.full((S,S),.26,np.float32),(0,S,0,S)))
    for _ in range(5):x,y=int(rs.uniform(0,6))*.75,int(rs.uniform(0,12))*.375;s.box(x+.02,y+.02,x+.62,y+.355,0x4a433e,-.02,.02,.7)
    s.cracks(6,5,.022,1.4,dark=.35);n=fbm(1.5,81,6,(1.5,.8));k=np.clip((n-.50)/.16,0,1)*.86;g=fbm(9,83,4,(1,5));s.c=s.c*(1-k[...,None])+rgb(0xa39d96)*(.74+.5*g)[...,None]*k[...,None];s.h=s.h*(1-k*.85)+k*.012;pebbles(s,46,rs,(0x4a4440,0x5e5751,0x2e2a28),(.016,.045),.018)
    for _ in range(16):s.disc(*rs.uniform(.1,T-.1,2),rs.uniform(.012,.022),0xff8a44,.004,.004)
    s.dirt(.22,2.4,3,color=0x25211f);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=96,con=1.16)
def i_wall():
    """불탄 성벽: 그을린 벽돌, 뚫린 활창으로 보이는 주황빛 하늘, 무너진 윗동"""
    s=Surf(0x2e2926,782,wall=True);rs=np.random.RandomState(30);s.grid(.50,.20,pal=(0x857870,0x776a62,0x93857a,0x6c615a),gap=.018,dh=.03,bevel=.02,off=.5,grout=.45);ph(s,'medieval_blocks_05',2.25,0x80746c,.06,.8,.0,m=(np.full((S,S),.22,np.float32),(0,S,0,S)));s.box(0,0,T,.24,0x5a514b,.08,.04)
    for x in(1.125,3.375):
        P=arch(x,.80,.94,1.42);s.add(s.mask(arch(x,.72,1.14,1.60)),0x9a8c80,.06,.04);m=s.mask(P);s.add(m,0x1a1210,-.12,.02);mm,(a,b,c,d)=m;q=np.zeros((S,S),np.float32);q[a:b,c:d]=mm;yy=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;kk=np.clip((yy-.80)/1.4,0,1)[...,None];s.c=s.c*(1-q[...,None])+(rgb(0xe07a34)*(1-kk)+rgb(0x53343a)*kk)*(.80+.4*fbm(2.2,85+int(x),4,(.6,2))[...,None])*q[...,None]
        s.add(s.mask([(x-.47,.80),(x-.47,1.10),(x-.30,1.02),(x-.16,1.12),(x,.94),(x+.18,1.05),(x+.34,.92),(x+.47,1.0),(x+.47,.80)]),0x241c1a,.02,.01);s.box(x-.022,.80,x+.022,2.18,0x3a302c,.06,.02);s.line([(x-.40,1.50),(x+.10,1.50)],.036,0x3a302c,.05,1,.012);halo(s,x,1.1,.62,0xff7a30,.13)
    k=(np.clip((fbm(1.8,87,6,(1,.6))-.52)/.16,0,1)*.60)[...,None];s.c=s.c*(1-k)+rgb(0x201b1a)*k
    for x in(0,2.25,4.5):s.box(max(0,x-.18),0,min(T,x+.18),2.46,0x897c72,.10,.05)
    X=np.linspace(0,T,16);J=[2.52+rs.uniform(-.12,.16) for _ in X];s.add(s.mask([(0,2.80)]+list(zip(X,J))+[(T,2.80)]),0xa39a90,.05,.05);s.tone(.95+.1*fbm(8,89,3));s.dirt(.22,2.3,5,stretch=(.6,1.9),color=0x25211f);feet(s,.34);return s.finish(sat=1.04,mean=92,con=1.17)
# ── dist02 늪 ──
G2=(0x5f8478,0x4e7066,0x78988a,0x3f5e58)
def j_floor():
    """늪 물: 새벽하늘이 비친 깊은 물, 결을 따라 갈라지는 빛과 개구리밥, 물밑의 검은 흙"""
    s=Surf(0x2c5a60,791);rs=np.random.RandomState(31);a=fbm(1.5,91,5,(1.3,.9));b=fbm(8,93,4,(1,4.2));d=fbm(3.2,94,5,(1,2.2));c=rgb(0x2f666c)[None,None]*(.66+.62*a[...,None]);sky=np.clip((a-.46)/.24,0,1);c=c+(rgb(0x9cc4cc)-c)*(sky*(.30+.36*np.clip((d-.45)/.2,0,1)))[...,None];rip=np.exp(-((b-.52)/.030)**2)*np.clip((a-.30)/.3,.25,1);c=c+(rgb(0xc6e4e2)-c)*(rip*.34)[...,None];deep=np.clip((.40-a)/.16,0,1);c=c*(1-.45*deep[...,None])+rgb(0x1a3032)*(.45*deep)[...,None];s.c=c.astype(np.float32);s.h=(s.h+.010*b).astype(np.float32)
    n=fbm(2.4,95,6);k=np.clip((n-.63)/.03,0,1)
    for _ in range(620):
        x,y=rs.uniform(.05,T-.05,2);i,j=int((1-y/T)*S)%S,int(x/T*S)%S
        if n[i,j]>.60:s.disc(x,y,rs.uniform(.028,.055),np.clip(rgb(int(rs.choice((0x7f9a58,0x6b8a4e,0x93a866,0x5c7a48))))*rs.uniform(.86,1.1),0,1),.014,.010)
    for _ in range(16):x,y=rs.uniform(.2,T-.2,2);l=rs.uniform(.14,.30);e=rs.uniform(-.3,.3);s.line([(x-l*math.cos(e),y-l*math.sin(e)),(x+l*math.cos(e),y+l*math.sin(e))],.024,0xa8a870,.010,.9,.008)
    s.tone(.90+.20*fbm(1.5,6,4));return s.finish(sat=1.16,mean=96,con=1.16)
def j_wall():
    """늪 둔덕: 검은 진흙과 물금, 드러난 맹그로브 뿌리"""
    s=Surf(0x2e332d,792,wall=True);ph(s,'brown_mud_02',2.25,0x40463c,.10,.9,.05);rs=np.random.RandomState(32);s.box(0,0,T,.34,0x23413f,-.02,.03);[s.line([(rs.uniform(0,3.6),y),(rs.uniform(.6,4.5),y)],.014,0x86aeac,.0,.6) for y in(.08,.16,.27)];s.line([(x,.35+.02*math.sin(x*5)) for x in np.linspace(0,T,40)],.030,0x7d9a88,.01,.8)
    for i in range(17):
        x=i*.28+rs.uniform(-.06,.06);y=2.42;P=[(x,y)];d=rs.uniform(-.06,.06)
        for _ in range(9):x+=d+rs.uniform(-.06,.06);y-=rs.uniform(.20,.28);P.append((x,max(.1,y)))
        w=rs.uniform(.05,.11);s.line(P,w,np.clip(rgb(int(rs.choice((0x6b6450,0x5a5545,0x7a7058))))*rs.uniform(.9,1.08),0,1),.09,1,w*.5);s.line([(a+.012,b) for a,b in P],w*.25,0x8f8a6c,.01,.5)
    s.box(0,2.34,T,T,0x3f5e54,.05,.05)
    for _ in range(230):x=rs.uniform(0,T);y=2.46+rs.uniform(-.06,.3);l=rs.uniform(.18,.52);s.line([(x,y),(x+rs.uniform(-.05,.05),y-l*.6),(x+rs.uniform(-.09,.09),y-l)],.020,int(rs.choice(G2)),.012,1,.01)
    feet(s,.36);s.dirt(.18,2.4,6);return s.finish(sat=1.10,mean=80,con=1.17)
def j_path():
    """늪을 건너는 널다리와 다져진 갈대 길"""
    s=Surf(0x27383a,793);s.boards(.45,(0x7a7258,0x6b6450,0x897f62,0x5f5a48),axis='x',gap=.045,ends=(1.6,2.8),dh=.05,grain=.32,var=.14);rs=np.random.RandomState(33);[s.disc(rs.uniform(.1,4.4),i*.45+.225+rs.uniform(-.1,.1),.022,0x2c2c26,-.02,.006) for i in range(10) for _ in range(4)];n=fbm(2.0,99,6);k=(np.clip((n-.58)/.06,0,1)*.85)[...,None];s.c=s.c*(1-k)+rgb(0x4e6440)*(.7+.6*fbm(70,8,2)[...,None])*k;s.h=s.h+k[...,0]*.01;tufts(s,54,rs,G2,(.07,.16),.015);wet(s,71,.76,0x3f6a6c,.62,1.8);s.dirt(.18,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.06,mean=98,con=1.15)
def j_top():
    """둔덕 위 갈대와 이끼"""
    s=Surf(0x33483f,794);ph(s,'sparse_grass',2.25,0x46645a,.12,1.0,.06);rs=np.random.RandomState(34);tufts(s,520,rs,(0x86a08a,0x6a8a7a,0x547268,0x9a9a6c),(.12,.30),.020,k=4,dh=.016);s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.08,mean=92,con=1.16)
# ── dist01 뼈 동굴 ──
def k_floor():
    """동굴 바닥: 보랏빛 바위와 물자국, 박힌 뼛조각"""
    s=Surf(0x3b3344,801);ph(s,'rock_wall_10',2.25,0x574c62,.08,.95,.06);rs=np.random.RandomState(35);n=fbm(2.0,101,6);k=(np.clip((n-.55)/.12,0,1)*.7)[...,None];s.c=s.c*(1-k)+rgb(0x4b3f3a)*(.7+.6*fbm(70,103,2)[...,None])*k
    pebbles(s,40,rs,(0x6f6478,0x5c5266,0x81758a),(.03,.11),.04)
    for _ in range(9):
        x,y,a=rs.uniform(.3,4.2),rs.uniform(.3,4.2),rs.uniform(0,3.14);l=rs.uniform(.10,.22);u=(math.cos(a),math.sin(a));s.line([(x-l*u[0],y-l*u[1]),(x+l*u[0],y+l*u[1])],.036,0xc9bfa6,.03,1,.016);[s.disc(x+q*l*u[0]+e*.022*u[1],y+q*l*u[1]-e*.022*u[0],.028,0xd2c8ae,.02,.014) for q in(-1,1) for e in(-1,1)]
    s.cracks(5,4,.022,1.2,dark=.32);wet(s,83,.68,0x6a6288,.55);s.dirt(.22,2.6,3,color=0x1f1a26);s.tone(.84+.30*fbm(1.6,6,4));return s.finish(sat=1.10,mean=80,con=1.17)
def k_wall():
    """동굴 벽: 층층이 갈라진 바위 턱에서 돌이 녹아 흘러내린 주름, 턱마다 박힌 뼈와 거미줄"""
    s=Surf(0x2a2432,802,wall=True);ph(s,'rock_wall_10',2.25,0x54495f,.08,.95,.10);rs=np.random.RandomState(36);yy=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;xx=np.linspace(0,T,S,endpoint=False,dtype=np.float32)[None,:]
    # 바위 턱: 물결치는 가로 켜, 켜마다 앞뒤로 나오고 들어간다
    w=.30*np.sin(xx*2*np.pi/T*2+.6)+.17*np.sin(xx*2*np.pi/T*5+2.1)+.55*(fbm(1.6,131,5)-.5);v=(yy+w)/.62;k=np.floor(v);f=v-k;lift=np.array([.0,.10,.03,.14,.05,.12,.02,.09,.06])[np.clip(k.astype(int)+1,0,8)];tone=np.array([.78,1.0,.86,1.14,.92,1.06,.84,1.10,.95])[np.clip(k.astype(int)+1,0,8)]
    rim=np.exp(-((f-.93)/.055)**2);sh=np.exp(-((f-.03)/.10)**2);s.c=s.c*tone[...,None];s.c=(s.c*(1-.55*sh[...,None])+rgb(0x9a88ac)*(.34*rim)[...,None]).astype(np.float32);s.h=(s.h+lift+.05*np.sin(f*3.14)).astype(np.float32)
    # 녹아내린 돌: 굵기와 길이가 저마다 다른 혹, 끝이 둥글게 맺힌다
    for x,y1,y0,r in((.42,2.55,1.35,.21),(.78,2.60,1.80,.13),(1.30,1.98,.92,.17),(1.98,2.62,1.52,.24),(2.40,2.50,1.96,.12),(2.82,1.76,.72,.15),(3.30,2.58,1.18,.22),(3.70,2.55,1.88,.12),(4.10,2.05,1.10,.18)):
        n=14;L=[];R=[];ph_=rs.uniform(0,6)
        for i in range(n+1):t=i/n;q=r*(1.25-.75*t+.30*math.exp(-((t-.90)/.10)**2))*(1+.10*math.sin(t*13+ph_));y=y1+(y0-y1)*t;L.append((x-q+.04*math.sin(t*5+ph_),y));R.append((x+q*.92+.04*math.sin(t*5+ph_),y))
        s.add(s.mask(L+[(x,y0-r*.55)]+R[::-1]),np.clip(rgb(int(rs.choice((0x6a5d78,0x5d5169,0x766986))))*rs.uniform(.92,1.08),0,1),.13,.13,.92);s.line([(x-r*.36+.03*math.sin(t*5+ph_),y1+(y0-y1)*t) for t in np.linspace(.12,.86,8)],.040,0xa595b8,.02,.42,.014);s.line([(x+r*.45+.03*math.sin(t*5+ph_),y1+(y0-y1)*t) for t in np.linspace(.12,.80,8)],.045,0x2f2838,-.03,.55,.014)
    # 턱에 박힌 뼈: 두개골 셋과 긴 뼈
    for x,y,q in((.92,.86,1.0),(2.30,1.18,.86),(3.74,.80,1.05)):
        s.disc(x,y,.23*q,0x1d1824,-.08,.05);s.disc(x,y,.175*q,0xcdc2a8,.10,.10);[s.disc(x+e*.066*q,y-.01,.046*q,0x1a1420,-.06,.012) for e in(-1,1)];s.add(s.mask([(x-.022,y-.085*q),(x+.022,y-.085*q),(x,y-.035*q)]),0x1a1420,-.04,.006);s.box(x-.085*q,y-.215*q,x+.085*q,y-.12*q,0xbfb498,.06,.03);[s.line([(x+e*.034*q,y-.205*q),(x+e*.034*q,y-.125*q)],.011,0x4a4038,-.01) for e in(-1,0,1)]
    for x,y,a,l in((1.62,.66,.35,.26),(2.86,.44,-.25,.30),(.30,.56,-.5,.22),(4.20,.52,.2,.20)):
        u=(math.cos(a),math.sin(a));s.line([(x-l*u[0],y-l*u[1]),(x+l*u[0],y+l*u[1])],.052,0xc4b99e,.05,1,.024);[s.disc(x+e*l*u[0]+g*.032*u[1],y+e*l*u[1]-g*.032*u[0],.040,0xd2c8ae,.03,.02) for e in(-1,1) for g in(-1,1)]
    # 모서리마다 걸친 거미줄
    for x0,y0,sg in((0,2.62,1),(1.62,2.10,1),(3.02,2.30,-1),(4.5,2.62,-1)):
        B=[.02,.36,.70,1.06,1.42];[s.line([(x0,y0),(x0+sg*.84*math.cos(a),y0-.84*math.sin(a))],.014,0xc4bcd0,.004,.80) for a in B];[s.line([(x0+sg*r*(math.cos(a)*(1-m)+math.cos(b)*m)*(1-.10*math.sin(m*3.14)),y0-r*(math.sin(a)*(1-m)+math.sin(b)*m)*(1-.10*math.sin(m*3.14))) for m in np.linspace(0,1,5)],.012,0xb8b0c4,.004,.75) for r in(.24,.42,.60,.78) for a,b in zip(B,B[1:])]
    s.box(0,0,T,.12,0x3a3244,.05,.05);s.dirt(.20,2.3,5,color=0x17131d);feet(s,.34);return s.finish(sat=1.10,mean=86,con=1.20)
def k_path():
    """발길에 닳은 길: 고운 모래와 뼛가루, 호박빛 결정 조각"""
    s=Surf(0x594c4a,803);ph(s,'gravel_floor_02',2.25,0x6d5e5c,.10,.85,.04);rs=np.random.RandomState(37);pebbles(s,70,rs,(0x8a7c86,0x766a74,0xb8ac94),(.02,.06),.028)
    pebbles(s,20,rs,(0xb8884c,0x9a7040),(.02,.035),.02)
    s.cracks(3,3,.018,1.0,dark=.4);s.dirt(.20,2.4,3,color=0x2a2228);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.06,mean=98,con=1.15)
def k_top():
    """바위 등마루: 검보랏빛 돌결"""
    s=Surf(0x2c2634,804);ph(s,'rock_wall_10',4.5,0x453b50,.06,1.0,.09);rs=np.random.RandomState(38);pebbles(s,50,rs,(0x5a4e68,0x4a4056),(.05,.16),.06);s.cracks(7,3,.024,1.5,dark=.3);s.tone(.82+.34*fbm(1.8,6,4));return s.finish(sat=1.08,mean=66,con=1.18)
# ── dist00 버려진 정원 ──
G0=(0x5f9150,0x4c7a44,0x7aa862,0x3c6638)
def l_floor():
    """가꾸지 않은 잔디: 토끼풀과 떨어진 장미 꽃잎"""
    s=Surf(0x354226,811);ph(s,'leafy_grass',2.25,0x3f6236,.28,.95,.05);rs=np.random.RandomState(39);n=fbm(2.2,111,6);k=(np.clip((n-.52)/.16,0,1)*.6)[...,None];s.c=s.c*(1-k)+rgb(0x34563a)*(.6+.8*fbm(60,113,2)[...,None])*k;tufts(s,280,rs,G0,(.08,.19),.017);leaves(s,30,rs,(0x8a7a48,0x6a6238),(.03,.05))
    for _ in range(30):x,y=rs.uniform(.08,T-.08,2);a=rs.uniform(0,6.28);r=rs.uniform(.022,.034);s.disc(x,y,r,int(rs.choice((0xb06a6a,0xc9948c,0x9a4f56))),.012,.010,1,r*.7)
    [s.disc(*rs.uniform(.1,T-.1,2),rs.uniform(.014,.022),0xd8d6c2,.010,.008) for _ in range(26)];s.dirt(.18,2.6,3);s.tone(.85+.28*fbm(1.6,6,4));return s.finish(sat=1.04,mean=88,con=1.15)
def l_wall():
    """웃자란 산울타리: 다듬던 선이 무너진 잎벽과 시든 장미, 밑동의 돌턱"""
    s=Surf(0x1e2816,812,wall=True);rs=np.random.RandomState(40);n=fbm(5,115,5);s.c=rgb(0x2c3a20)[None,None]*(.55+.9*n[...,None]);s.c=s.c.astype(np.float32)
    for x in(.5,1.55,2.7,3.8):P=[(x,.2)];[P.append((P[-1][0]+rs.uniform(-.10,.10),P[-1][1]+.26)) for _ in range(7)];s.line(P,.055,0x4b3d2c,.04,1,.025)
    for i in range(2100):
        x,y=rs.uniform(0,T),rs.uniform(.30,2.72);a=rs.uniform(-.6,3.7);l=rs.uniform(.05,.095);q=l*.40;c=np.clip(rgb(int(rs.choice(G0)))*rs.uniform(.62,1.12)*(.72+.16*y),0,1);s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+q*math.cos(a+1.57),y+q*math.sin(a+1.57)),(x-l*math.cos(a),y-l*math.sin(a)),(x-q*math.cos(a+1.57),y-q*math.sin(a+1.57))]),c,.030,.018)
    for x,y in((.6,1.55),(1.35,2.05),(2.05,1.1),(2.9,1.80),(3.55,1.25),(4.1,2.1),(1.0,.82)):
        c=int(rs.choice((0xa85a60,0x8d4450,0xc08a80)));[s.disc(x+.055*math.cos(a),y+.055*math.sin(a),.052,np.clip(rgb(c)*rs.uniform(.86,1.1),0,1),.03,.03) for a in np.linspace(0,6.28,6)[:-1]];s.disc(x,y,.034,np.clip(rgb(c)*.62,0,1),.02,.016)
    s.box(0,0,T,.36,0x7f8274,.10,.05);[s.box(x,0,x+.012,.36,0x4a4d42,-.05,.004) for x in(.9,1.95,2.85,3.75)];s.box(0,.32,T,.40,0x979a8a,.05,.03);n=fbm(3,117,5);yy=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=(np.clip((n-.52)/.06,0,1)*(yy<.40)*.7)[...,None];s.c=s.c*(1-k)+rgb(0x5b7040)*k;feet(s,.30);return s.finish(sat=1.04,mean=82,con=1.16)
def l_path():
    """이끼 낀 판돌 길: 돌 사이로 자란 풀"""
    s=Surf(0x3c4a2c,813);rs=np.random.RandomState(41);P0=(0xa9a894,0x9b9b88,0xb6b49e,0x8f9080);stones(s,P0,rs,(.72,.62,.80,.66,.84,.86),gap=.10,dh=.05,bev=.05,lens=(.62,1.20));ph(s,'cobblestone_floor_04',2.25,0xa3a28e,.05,.5,.0,m=(np.full((S,S),.10,np.float32),(0,S,0,S)));n=fbm(2.6,119,6);k=(np.clip((n-.58)/.05,0,1)*.80)[...,None];s.c=s.c*(1-k)+rgb(0x5b7040)*(.65+.7*fbm(70,8,2)[...,None])*k;tufts(s,110,rs,G0,(.05,.12),.014);s.cracks(3,3,.018,.9,dark=.45);leaves(s,20,rs,(0x8a7a48,0x9a7038),(.03,.05));s.dirt(.18,2.4,3);s.tone(.87+.26*fbm(1.6,6,4));return s.finish(sat=1.02,mean=112,con=1.14)
def l_top():
    """산울타리 윗면: 빽빽한 잎과 드문 흰 장미"""
    s=Surf(0x26321a,814);rs=np.random.RandomState(42);n=fbm(5,121,5);s.c=(rgb(0x33432a)[None,None]*(.6+.9*n[...,None])).astype(np.float32)
    for i in range(2300):x,y=rs.uniform(0,T,2);a=rs.uniform(0,6.28);l=rs.uniform(.05,.10);q=l*.42;s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+q*math.cos(a+1.57),y+q*math.sin(a+1.57)),(x-l*math.cos(a),y-l*math.sin(a)),(x-q*math.cos(a+1.57),y-q*math.sin(a+1.57))]),np.clip(rgb(int(rs.choice(G0)))*rs.uniform(.70,1.16),0,1),.030,.018)
    for _ in range(12):x,y=rs.uniform(.2,T-.2,2);c=int(rs.choice((0xd8d2bc,0xb87a78)));[s.disc(x+.055*math.cos(a),y+.055*math.sin(a),.050,np.clip(rgb(c)*rs.uniform(.86,1.08),0,1),.03,.03) for a in np.linspace(0,6.28,6)[:-1]];s.disc(x,y,.03,np.clip(rgb(c)*.66,0,1),.02,.014)
    s.tone(.84+.30*fbm(1.8,6,4));return s.finish(sat=1.04,mean=84,con=1.16)
# ── hub 마수궁 피난 거점: 달빛 아래 흰 궁전 회랑, 돌 틈으로 풀과 검은 잔뿌리 ──
WQ=(0xc3c8c8,0xb3b9ba,0xd0d3cf,0xa6adae)
def m_floor():
    """회랑 안뜰의 흰 판돌: 닳은 모서리, 틈새의 풀, 흩어진 흰 꽃잎"""
    s=Surf(0x4a5548,821);ph(s,'leafy_grass',2.25,0x5a6c52,.16,.95,.03);rs=np.random.RandomState(43);stones(s,WQ,rs,(1.125,.675,1.125,.90,.675),gap=.085,dh=.028,bev=.05,lens=(.95,1.75));ph(s,'marble_01',2.25,0xb8bebd,.03,.8,.0,m=(np.full((S,S),.34,np.float32),(0,S,0,S)));ph(s,'concrete_floor_worn_001',2.25,0xaab0ae,.03,.9,.012,m=(np.full((S,S),.22,np.float32),(0,S,0,S)))
    n=fbm(2.2,141,6);k=(np.clip((n-.62)/.06,0,1)*.86)[...,None];s.c=s.c*(1-k)+rgb(0x55664a)*(.62+.72*fbm(66,142,2)[...,None])*k;s.h=(s.h*(1-.7*k[...,0])).astype(np.float32);tufts(s,150,rs,(0x7f9a78,0x6a8464,0x93ab86,0x566f52),(.05,.13),.014);s.cracks(6,4,.020,1.5,dark=.40)
    for _ in range(26):x,y=rs.uniform(.08,T-.08,2);r=rs.uniform(.022,.036);s.disc(x,y,r,int(rs.choice((0xeceae2,0xdad6ca,0xc9b9b4))),.012,.010,1,r*.66)
    s.dirt(.24,2.4,3,color=0x5d6360);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.02,mean=116,con=1.14)
def m_wall():
    """회랑 벽: 뾰족 벽감이 늘어선 흰 돌벽, 아래는 이끼, 위에서 내려온 담쟁이"""
    s=Surf(0x9fa5a5,822,wall=True);rs=np.random.RandomState(44)
    for j in range(8):
        y=.36+.30*j;x=-(.38 if j%2 else 0)
        while x<T:l=rs.uniform(.62,.95);s.add(s.mask(s.rect(max(0,x+.010),y+.010,min(T,x+l-.010),y+.290)),np.clip(rgb(int(rs.choice(WQ)))*rs.uniform(.80,1.0),0,1),.030,.022,.92);x+=l
    ph(s,'marble_01',2.25,0xb3b9b9,.02,.8,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)));s.box(0,0,T,.34,0x868c8b,.09,.05);s.box(0,.32,T,.39,0xc3c8c4,.05,.03)
    for i,x in enumerate((.75,2.25,3.75)):
        s.add(s.mask(arch(x,.52,.92,1.42,.62)),0xc9cdc8,.07,.035);s.add(s.mask(arch(x,.60,.72,1.30,.52)),0x4d5558,-.10,.03)
        if i==1:   # 비어 버린 벽감: 천사상이 서 있던 받침만
            s.box(x-.20,.60,x+.20,.74,0xaab0ad,.08,.03);s.box(x-.13,.74,x+.13,.80,0xc0c5c0,.05,.02)
        else:      # 얼굴 없는 천사 부조
            s.add(s.mask([(x-.17,.62),(x+.17,.62),(x+.11,1.20),(x-.11,1.20)]),0x9aa1a0,.07,.05);s.disc(x,1.32,.085,0xa6acaa,.07,.05);[s.add(s.mask([(x+q*.05,1.16),(x+q*.15,1.36),(x+q*.27,1.26),(x+q*.29,1.02),(x+q*.23,.70),(x+q*.12,.92)]),0xc4cac5,.05,.03) for q in(-1,1)];[s.line([(x+q*u,1.22-.02*i),(x+q*(u+.05),.98-.10*i)],.014,0x7d8585,-.02,1,.004) for q in(-1,1) for i,u in enumerate((.13,.17,.21))]
    for x in(0,1.5,3.0,4.5):s.box(max(0,x-.12),.39,min(T,x+.12),2.34,0xc6cac6,.10,.045);s.box(max(0,x-.17),2.18,min(T,x+.17),2.34,0xd0d3ce,.05,.03);s.box(max(0,x-.17),.39,min(T,x+.17),.52,0xb4b9b6,.04,.03)
    s.box(0,2.34,T,2.52,0xbfc4c0,.10,.05);s.box(0,2.52,T,2.62,0xd3d6d0,.06,.03);s.cracks(5,6,.020,1.5,dark=.40)
    n=fbm(3,143,5);yy=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=(np.clip((n-.46)/.07,0,1)*np.clip((.95-yy)/.5,0,1)*.80)[...,None];s.c=s.c*(1-k)+rgb(0x546a4e)*(.65+.7*fbm(70,144,2)[...,None])*k
    IV=(0x56734f,0x46603f,0x6b8a5e,0x3a5136)
    for x0,l in((.36,1.0),(1.10,.55),(1.95,.72),(3.18,1.25),(4.05,.60)):
        x=x0;y=2.66
        while y>2.66-l:
            x+=rs.uniform(-.05,.05);y-=.045
            for _ in range(3):u,v=x+rs.uniform(-.13,.13)*(1-.4*(2.66-y)/l),y+rs.uniform(-.04,.04);a=rs.uniform(-2.2,-.9);q=rs.uniform(.045,.075);w=q*.62;s.add(s.mask([(u+q*math.cos(a),v+q*math.sin(a)),(u+w*math.cos(a+1.4),v+w*math.sin(a+1.4)),(u-q*.5*math.cos(a),v-q*.5*math.sin(a)),(u+w*math.cos(a-1.4),v+w*math.sin(a-1.4))]),np.clip(rgb(int(rs.choice(IV)))*rs.uniform(.75,1.15),0,1),.035,.018)
    s.dirt(.24,2.2,3,color=0x565d5c);feet(s,.30);return s.finish(sat=1.02,mean=104,con=1.16)
def m_path():
    """금 간 판돌과 풀밭이 뒤섞인 바닥"""
    s=Surf(0x4e5d48,823);ph(s,'leafy_grass',2.25,0x55674e,.18,.95,.05);rs=np.random.RandomState(45);n=fbm(1.9,145,5);stones(s,WQ,rs,(1.125,.675,1.125,.90,.675),gap=.12,dh=.040,bev=.05,lens=(.95,1.75));k=(np.clip((n-.44)/.05,0,1))[...,None];s.c=s.c*(1-k)+rgb(0x55674e)*(.62+.72*fbm(66,146,2)[...,None])*k;tufts(s,230,rs,(0x7f9a78,0x6a8464,0x93ab86,0x566f52),(.06,.15),.015);s.dirt(.2,2.4,3);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.02,mean=104,con=1.14)
def m_top():
    """무너진 회랑 지붕: 이끼 덮인 돌과 담쟁이, 부서진 기와"""
    s=Surf(0x5c645f,824);rs=np.random.RandomState(46);stones(s,(0x8c9392,0x7c8382,0x9aa09e,0x6e7574),rs,(.60,.75,.55,.80,.65,.60,.55),gap=.07,dh=.07,bev=.07,lens=(.55,1.15));ph(s,'rock_wall_10',2.25,0x868d8b,.05,.7,.0,m=(np.full((S,S),.36,np.float32),(0,S,0,S)));n=fbm(2.4,147,6);k=(np.clip((n-.44)/.06,0,1)*.92)[...,None];s.c=s.c*(1-k)+rgb(0x46583e)*(.60+.80*fbm(60,148,2)[...,None])*k
    IV=(0x56734f,0x46603f,0x6b8a5e,0x3a5136)
    for i in range(1500):
        x,y=rs.uniform(0,T,2);ii=min(S-1,int(y*U)),min(S-1,int(x*U))
        if n[ii]<.50:continue
        a=rs.uniform(0,6.28);q=rs.uniform(.04,.075);w=q*.6;s.add(s.mask([(x+q*math.cos(a),y+q*math.sin(a)),(x+w*math.cos(a+1.4),y+w*math.sin(a+1.4)),(x-q*.5*math.cos(a),y-q*.5*math.sin(a)),(x+w*math.cos(a-1.4),y+w*math.sin(a-1.4))]),np.clip(rgb(int(rs.choice(IV)))*rs.uniform(.70,1.15),0,1),.030,.018)
    s.dirt(.22,2.4,3);s.tone(.86+.28*fbm(1.7,6,4));return s.finish(sat=1.02,mean=88,con=1.16)
LOOKS1={'p1m':(m_floor,m_wall),'p1a':(a_floor,a_wall),'p1b':(b_floor,b_wall),'p1c':(c_floor,c_wall),'p1d':(d_floor,d_wall),'p1e':(e_floor,e_wall),'p1f':(f_floor,f_wall),'p1g':(g_floor,g_wall),'p1h':(h_floor,h_wall),'p1i':(i_floor,i_wall),'p1j':(j_floor,j_wall),'p1k':(k_floor,k_wall),'p1l':(l_floor,l_wall)}
TOPS1={'p1m2':(m_path,m_top),'p1h2':(h_path,h_top),'p1j2':(j_path,j_top),'p1k2':(k_path,k_top),'p1l2':(l_path,l_top)}   # 바깥 지역의 둘째 장: 왼쪽 길, 오른쪽 둔덕 윗면
GROUNDS1={'p1-g-court':m_floor,'p1-g-grave':h_floor,'p1-g-water':j_floor,'p1-g-cave':k_floor,'p1-g-lawn':l_floor}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or ([] if '-s' in sys.argv else list(LOOKS1)+list(TOPS1))
    for n in a:f,w=(LOOKS1.get(n) or TOPS1[n]);look(n,rim(f()),rim(w()) if n in TOPS1 else w());print(n,flush=True)
    if '-s' in sys.argv:
        L=[n for n in LOOKS1 if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')]
        for i in range(0,len(L),4):show(L[i:i+4],f'/tmp/w/r17/sheets/t_p1-{i//4}.jpg',cols=2)
        L=[n for n in TOPS1 if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')];o=Image.new('RGB',(4*484,2*484))
        for i,n in enumerate(L):
            im=Image.open(f'/tmp/w/bl/tiles/{n}.webp').convert('RGB');w=im.width//2;[o.paste(im.crop((k*w,0,k*w+w,im.height)).resize((480,480)),(i*484,k*484)) for k in(0,1)]
        o.save('/tmp/w/r17/sheets/t_p1b.jpg',quality=86)
