# 2부 바닥·벽: 검은 태양의 설원(얽힌 폐허) · 최상층 홀 · 불탄 호텔 · 붉은 무대 · 위장이 된 주방 · 티 없는 집 · 쓰레기집 · 검은 바다 · 접속 관찰실 · 상담 쉼터
from t_p3 import *
from tk2 import herring
def shine(s,n,rs,c=0xffffff,amt=.10,l=(.8,2.2),w=.05):
    """비스듬한 윤기 줄"""
    for _ in range(n):x,y=rs.uniform(-.5,T),rs.uniform(0,T);L=rs.uniform(*l);s.line([(x,y),(x+L*.70,y+L*.70)],w,c,0,amt)
def mix(s,o,m): s.c=s.c*(1-m[...,None])+o*m[...,None]
def studs(s,y,n,r,c):
    for i in range(n):s.disc((i+.5)*T/n,y,r,c,.03,r*.8)
# ── ep1b09 ──
def n_floor():
    """창백한 설원: 바람이 쓸고 간 결, 얇은 얼음 밑으로 비치는 검은 전선"""
    s=Surf(0xaeb9c4,601);rs=np.random.RandomState(21);n=fbm(1.8,11,5);w_=fbm(9,12,4,stretch=(.25,1.6));s.c*=(.86+.20*n+.10*w_)[...,None]
    X=np.linspace(0,1,S,dtype=np.float32)[None]*T;Y=np.linspace(0,1,S,dtype=np.float32)[:,None]*T;rp=np.sin((Y*1.0+X*.18)*9.5+5.5*fbm(1.7,13,4));k=np.clip(rp*.5+.5,0,1);s.c*=(.90+.14*k)[...,None];s.h+=(k*.012).astype(np.float32)
    s.c+=(rgb(0x7f90a2)-s.c)*(np.clip((.22-k)/.22,0,1)*.40)[...,None]
    for q,(a,b,c) in enumerate(((.95,.22,1.1),(3.25,.30,.8))):P=[(x,a+b*math.sin(x*c+q*2)+.06*math.sin(x*3.4+q)) for x in np.linspace(0,T,40)];s.line(P,.17,0x8b9aaa,-.004,.55,.05);s.line(P,.070,0x3a4552,-.006,.62,.02)
    for _ in range(14):x,y=rs.uniform(0,T),rs.uniform(0,T);L=rs.uniform(.4,1.2);s.line([(x+t*L,y+.05*math.sin(t*4+x)) for t in np.linspace(0,1,9)],.020,0x8896a6,-.006,.5,.01)
    return s.finish(sat=1.0,mean=128,con=1.12)
def n_wall():
    """얽힌 폐허: 호텔 벽지, 예배당 돌, 수술실 타일, 서버 칸이 한 벽에 맞물리고 눈이 덮였다"""
    s=Surf(0x1c2026,602,wall=True);rs=np.random.RandomState(22);t=T/4
    s.box(0,0,t,2.6,0x4e3b37,.01,.01);[s.box(x,1.0,x+.07,2.5,0x5f4740,.004,.006) for x in np.arange(.06,t-.05,.21)];s.box(0,.92,t,1.02,0x8a6a3c,.05,.02);[s.box(.07+q*.52,.16,.52+q*.52,.84,0x53301f,.03,.03) for q in(0,1)]
    y=0
    for j in range(7):
        h_=.37;x=t-.02;
        while x<2*t-.03:w_=rs.uniform(.30,.55);b=min(2*t,x+w_);s.box(x+.012,y+.012,b-.012,y+h_-.012,np.clip(rgb(int(rs.choice((0x666b75,0x585d68,0x737883))))*rs.uniform(.92,1.08),0,1),.05,.035);x=b
        y+=h_
    s.add(s.mask([(t+.34,.60),(t+.80,.60),(t+.80,1.60),(t+.57,2.05),(t+.34,1.60)]),0x10151d,-.10,.03);[s.line([(t+.34,z),(t+.80,z)],.03,0x3c434e,.02) for z in(.95,1.30,1.62)];s.line([(t+.57,.6),(t+.57,2.0)],.03,0x3c434e,.02);s.add(s.mask([(t+.36,.62),(t+.55,.62),(t+.55,.93),(t+.36,.93)]),0x3f74b8,.0,.004);s.add(s.mask([(t+.59,.97),(t+.78,.97),(t+.78,1.28),(t+.59,1.28)]),0x88aed0,.0,.004)
    for j in range(9):
        for i in range(4):s.box(2*t+.02+i*.28,.02+j*.285,2*t+.28+i*.28,.02+j*.285+.265,np.clip(rgb((0x7d9a98,0x88a5a2)[(i+j)%2])*rs.uniform(.93,1.05),0,1),.02,.012)
    s.box(3*t+.0,0,T,2.6,0x20252d,.04,.02)
    for j in range(12):
        z=.10+j*.205;s.box(3*t+.10,z,T-.10,z+.165,0x39414c,.03,.012);[s.box(3*t+.18+k*.11,z+.045,3*t+.25+k*.11,z+.12,0x14181d,-.01,.004) for k in range(5)];[s.disc(T-.38+k*.09,z+.08,.020,int(rs.choice((0x74e6d0,0x74c0ff,0xffa060))),.0,.004) for k in range(3) if rs.rand()<.8]
    for x in(t,2*t,3*t):s.line([(x+.05*math.sin(q*2.3+x),q) for q in np.linspace(0,2.62,9)],.10,0x0d0f13,.06,1,.04);s.line([(x+.03+.05*math.sin(q*2.3+x),q) for q in np.linspace(0,2.62,9)],.018,0x66727f,.01)
    P=[(0,2.80)]+[(x,2.44-.09*abs(math.sin(x*2.7+.4))-.05*math.sin(x*7.3)) for x in np.linspace(0,T,70)]+[(T,2.80)];s.add(s.mask(P),0xbfcad4,.12,.08);P=[(0,0)]+[(x,.13+.08*abs(math.sin(x*2.1+1))+.03*math.sin(x*6)) for x in np.linspace(0,T,60)]+[(T,0)];s.add(s.mask(P),0xb3bfca,.10,.07)
    s.dirt(.18,2.3,4,stretch=(.6,1.9));return s.finish(sat=1.05,mean=104,con=1.15)
# ── ep1b08 ──
def s_floor():
    """최상층 홀: 금줄로 나눈 검은 대리석"""
    s=Surf(0x2e2f36,611);ph(s,'marble_01',2.25,0x3a3b43,.0,.9,.0);s.grid(2.25,pal=(0x3e3f47,0x32333b),chk=True,gap=.010,dh=.004,bevel=.008,grout=.4,mask=np.full((S,S),.70,np.float32));rs=np.random.RandomState(23)
    for k in(0,2.25,4.5):s.line([(k,0),(k,T)],.060,0x15161a,-.008,1,.01);s.line([(0,k),(T,k)],.060,0x15161a,-.008,1,.01);s.line([(k,0),(k,T)],.026,0xb08d4c,.004,1,.006);s.line([(0,k),(T,k)],.026,0xb08d4c,.004,1,.006)
    for a in(0,2.25):
        for b in(0,2.25):c=(a+1.125,b+1.125);P=[(c[0]+q*.24*math.cos(r),c[1]+q*.24*math.sin(r)) for q,r in((1,.7854),(1,2.3562),(1,3.927),(1,5.4978))];s.line(P+[P[0]],.022,0xb08d4c,.003,.9,.005)
    shine(s,12,rs,0x9aa4b8,.05);s.dirt(.16,2.4,3,color=0x121318);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.05,mean=84,con=1.18)
def s_wall():
    """최상층 벽: 상아빛 판과 금 테, 별 없는 밤을 담은 높은 창"""
    s=Surf(0x8f8a7e,612,wall=True);s.tone(.95+.08*fbm(12,4,3));s.box(0,0,T,.26,0x24252b,.07,.04);s.line([(0,.27),(T,.27)],.030,0xc09a54,.02)
    for x in(1.125,3.375):
        P=[(x-.52,.44),(x+.52,.44),(x+.52,1.92)]+[(x+.52*math.cos(q),1.92+.44*math.sin(q)) for q in np.linspace(0,math.pi,18)]+[(x-.52,1.92)];o=lambda k:[(x+(a-x)*k,1.3+(b-1.3)*k) for a,b in P];s.add(s.mask(o(1.13)),0x5f5a50,.05,.03);s.add(s.mask(o(1.06)),0xb08d4c,.03,.02);s.add(s.mask(P),0x141a28,-.09,.02);s.add(s.mask([(x-.50,.46),(x+.50,.46),(x+.50,1.0),(x-.50,1.0)]),0x202b40,.0,.0)
        for a,b,h_ in((-.42,.12,.34),(-.26,.16,.52),(-.06,.12,.28),(.10,.18,.62),(.32,.12,.40)):s.box(x+a,.46,x+a+b,.46+h_,0x0b0e16,.0,.0);[s.box(x+a+.03+.05*i,.52+.09*j,x+a+.05+.05*i,.55+.09*j,0xd9b46a,0,0) for i in range(2) for j in range(int(h_/.1)) if (i*3+j*5+int(a*10))%3]
        s.line([(x,.44),(x,2.36)],.036,0x7a6338,.05,1,.012);[s.line([(x-.52,z),(x+.52,z)],.030,0x7a6338,.05,1,.012) for z in(1.12,1.84)]
    for x in(0,2.25,4.5):
        a,b=max(0,x-.24),min(T,x+.24);s.box(a,.26,b,2.42,0xa8a294,.07,.03);s.box(max(0,x-.15),.44,min(T,x+.15),2.26,0x8c8678,-.02,.03);s.box(max(0,x-.19),2.28,min(T,x+.19),2.42,0xc09a54,.05,.04);s.line([(x+q,.44) for q in()],.01) if 0 else None
        for q in(-.07,0,.07):s.line([(min(T,max(0,x+q)),.30),(min(T,max(0,x+q*1.3)),1.3),(min(T,max(0,x+q)),2.7)],.030,0x15171c,.05,1,.02)
    s.box(0,2.42,T,2.58,0x6f695c,.08,.03);s.line([(0,2.50),(T,2.50)],.030,0xc09a54,.03);s.box(0,2.58,T,2.80,0x9b9587,.10,.04);s.dirt(.16,2.3,4,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.05,mean=104,con=1.15)
# ── ep1b07 ──
def f7_floor():
    """불탄 복도 깔개: 붉은 무늬가 숯 자국 사이로 남았다"""
    s=Surf(0x4a2a24,621);rs=np.random.RandomState(24);s.c*=(.92+.16*fbm(60,3,2))[...,None]
    for i in range(4):
        for j in range(4):
            x,y=(i+.5)*1.125,(j+.5)*1.125;P=[(x+.42*math.cos(q),y+.42*math.sin(q)) for q in(.7854,2.3562,3.927,5.4978)];s.add(s.mask(P),0x64332a,.0,.0);P=[(x+.30*math.cos(q),y+.30*math.sin(q)) for q in(.7854,2.3562,3.927,5.4978)];s.line(P+[P[0]],.030,0x9a7042,.0,.9);[s.disc(x+.12*math.cos(q),y+.12*math.sin(q),.045,0x8c5a3c,0,0,.9) for q in(0,1.571,3.1416,4.712)];s.disc(x,y,.045,0x9a7042,0,0)
            s.disc(i*1.125,j*1.125,.12,0x7a4634,0,0,.9);s.disc(i*1.125,j*1.125,.06,0x9a7042,0,0,.9)
    n=fbm(3.2,31,6);m=np.clip((n-.52)/.22,0,1);mix(s,np.ones_like(s.c)*rgb(0x211a17)*(.7+.7*fbm(22,33,4))[...,None],m*.62);g=np.clip((fbm(5,37,5)-.56)/.14,0,1)*.34;mix(s,np.ones_like(s.c)*rgb(0x6c6660)*(.7+.6*fbm(40,39,3))[...,None],g);s.cracks(4,41,.012,.7,dark=.25)
    s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=86,con=1.18)
def f7_wall():
    """불탄 호텔 벽: 그을음이 타고 오른 벽지, 갈라져 속이 드러난 널"""
    s=Surf(0x6e4a3a,622,wall=True);rs=np.random.RandomState(25);[s.box(x,1.0,x+.14,2.5,0x7f5844,.0,.0) for x in np.arange(0,T,.28)]
    for i in range(8):
        for j in range(4):x=.28+i*.5625+(.28 if j%2 else 0);y=1.20+j*.36;s.disc(x%T,y,.07,0xa07a4c,0,0,.8,ry=.10)
    s.box(0,.10,T,.98,0x45291c,.02,.02);[s.box(x+.06,.20,x+.50,.88,0x573523,.03,.03) for x in np.arange(0,T-.1,.5625)];s.box(0,.94,T,1.06,0x5e3b25,.06,.03);s.box(0,0,T,.14,0x2f1c14,.07,.03)
    y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;x=np.linspace(0,1,S,dtype=np.float32)[None]*T;n=fbm(2.2,51,6)
    u=np.zeros((S,S),np.float32)
    for c,w,h_ in((.75,.55,2.9),(2.9,.75,2.9),(4.2,.35,1.9)):u=np.maximum(u,np.clip(1.15-np.abs(x-c)/(w*(.55+.45*y/2.7))-np.clip(y-h_,0,9)*2,0,1))
    k=np.clip(u*1.5+(n-.5)*1.5,0,1);mix(s,np.ones_like(s.c)*rgb(0x15110f)*(.7+.7*fbm(18,53,4))[...,None],k*.95);e=np.clip(1-np.abs(k-.30)/.07,0,1)*np.clip((fbm(8,55,3)-.45)*5,0,1);s.c+=(rgb(0xd86a2c)-s.c)*(e*.55)[...,None]
    for c in(.75,2.95):
        s.add(s.mask([(c-.26+.05*math.sin(q*3),1.2+q) if 0 else (c+.30*math.cos(q)*(1+.20*math.sin(5*q)),1.72+.52*math.sin(q)*(1+.12*math.sin(7*q+c))) for q in np.linspace(0,6.283,40)[:-1]]),0x0c0a09,-.08,.03);[s.line([(c-.26,1.40+.17*j),(c+.26,1.42+.17*j)],.05,0x3a281c,.03,1,.02) for j in range(5)]
    s.box(0,2.56,T,2.80,0x3a261b,.08,.04);studs(s,2.68,12,.03,0x6b4a2c);s.dirt(.20,2.3,4,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.05,mean=88,con=1.18)
# ── ep1b05 ──
def r_floor():
    """끝없는 무대: 옻칠한 널과 조명 줄, 비친 붉은 빛"""
    s=Surf(0x2a1a15,631);s.boards(.28,pal=(0x4b3025,0x41291f,0x56382b),gap=.014,ends=(1.6,3.0),dh=.010,grain=.22);rs=np.random.RandomState(26);n=np.clip((fbm(1.5,27,4,stretch=(1.6,.5))-.52)/.20,0,1);s.c+=(rgb(0x8a4236)-s.c)*(n*.26)[...,None]
    scuff(s,34,rs,0x1a0d0a,(.2,.7),.012,.5);shine(s,10,rs,0xffb0a0,.05);s.dirt(.18,2.4,3,color=0x170c09);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=78,con=1.18)
def r_wall():
    """붉은 막: 겹겹의 주름과 금 술, 발치의 무대등"""
    s=Surf(0x5a1016,632,wall=True);x=np.linspace(0,1,S,dtype=np.float32)[None]*T;y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T
    p=.5+.5*np.sin(x/T*2*np.pi*13+.35*np.sin(y*1.3)+.6*np.sin(x*2.2));c=rgb(0x3a0a10)+(rgb(0xa42a2c)-rgb(0x3a0a10))*(p**1.4)[...,None];s.c=(c*(.92+.14*fbm(50,3,2))[...,None]).astype(np.float32)
    s.h=(s.h if hasattr(s,'h') else 0)+(p*.05).astype(np.float32)
    for k in range(4):
        a,b=k*T/4,(k+1)*T/4;Q=[(a+(b-a)*t,2.42-.36*math.sin(math.pi*t)) for t in np.linspace(0,1,24)];s.add(s.mask([(a,2.66)]+Q+[(b,2.66)]),0x8a2026,.06,.05);[s.line([(a+(b-a)*(.5+.5*q*.92),2.62),(a+(b-a)*(.5+.5*q*.45),2.42-.36*math.sin(math.pi*(.5+.225*q))+.05)],.018,0x4a0d12,-.004,.8) for q in(-.8,-.4,0,.4,.8)];s.line(Q,.045,0xc79a4c,.03,1,.02);[s.line([(u,v),(u,v-.09)],.014,0xb0843c,.01) for u,v in Q[::1]]
    s.box(0,2.64,T,2.80,0x4a2418,.10,.04);s.line([(0,2.67),(T,2.67)],.026,0xc79a4c,.02);studs(s,2.74,16,.022,0xc79a4c)
    s.box(0,0,T,.20,0x3a1a14,.12,.04);s.line([(0,.20),(T,.20)],.030,0xc79a4c,.02)
    for i in range(8):X=(i+.5)*T/8;s.disc(X,.10,.060,0x1c0c0a,.0,.01);s.disc(X,.10,.042,0xffc08a,.01,.02)
    s.dirt(.18,2.3,4,stretch=(.6,1.9));return s.finish(sat=1.0,mean=88,con=1.18)
# ── ep1b04 ──
def k_floor():
    """주방 바닥: 기름때 낀 붉은 벽돌 타일"""
    s=Surf(0x5b5348,641);rs=np.random.RandomState(28);s.grid(.5625,.5625,pal=(0x8f7f6a,0x84745f,0x9a8a74),gap=.030,dh=.016,bevel=.02,grout=.42,var=.09)
    n=np.clip((fbm(1.7,29,5)-.58)/.10,0,1);s.c+=(rgb(0x5a3b2c)-s.c)*(n*.42)[...,None];s.dirt(.26,2.4,3,color=0x2c241c);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=100,con=1.15)
def k_wall():
    """주방 벽: 흰 타일 위 강철 선반, 갈라진 틈으로 위벽이 부풀어 나온다"""
    s=Surf(0x5a5a54,642,wall=True);rs=np.random.RandomState(30)
    for j in range(10):
        for i in range(-1,9):
            x=i*.5625+(.28 if j%2 else 0);y=.20+j*.235;a,b=max(0,x+.012),min(T,x+.55)
            if b>a:s.box(a,y+.012,b,y+.223,np.clip(rgb((0xa9aaa0,0x9fa096,0xb3b4aa)[(i+j)%3])*rs.uniform(.94,1.05),0,1),.018,.014)
    s.box(0,0,T,.20,0x3c3f3c,.05,.03)
    for c,w,h_,y0 in((3.55,.17,1.42,.16),):
        P=[(c+w*math.cos(q)*(1+.13*math.sin(5*q+c)),y0+h_*.5+h_*.5*math.sin(q)*(1+.10*math.sin(7*q))) for q in np.linspace(0,6.283,60)[:-1]];o=[(c+(a-c)*1.16,y0+h_*.5+(b-y0-h_*.5)*1.12) for a,b in P];s.add(s.mask(o),0x24201d,-.03,.02);s.add(s.mask(P),0x6b2f2b,.09,.10)
        for k in range(9):
            t=(k+.5)/9*2-1;v=math.sqrt(max(0,1-t*t))*w*.92;yy=y0+h_*.5+t*h_*.46;s.line([(c-v+2*v*u,yy+.035*math.sin(u*11+k*1.7)) for u in np.linspace(0,1,22)],.075,0x8c433c,.05,1,.035);s.line([(c-v+2*v*u,yy+.022+.035*math.sin(u*11+k*1.7)) for u in np.linspace(.08,.92,20)],.012,0xc98a7c,.004,.8)
    for x0,x1 in((.35,1.55),(1.95,2.95)):s.box(x0,1.62,x1,1.70,0x8f9698,.10,.02);[s.box(x+.03,1.70,x+.20,1.70+h_,(0x9aa0a2,0x7c4a34,0x8f9698)[q%3],.05,.04) for q,(x,h_) in enumerate(zip(np.arange(x0+.04,x1-.18,.24),(.24,.17,.30,.2)))]
    s.box(0,2.52,T,2.62,0x7d8486,.08,.03);[ (s.line([(x,2.52),(x,2.36)],.018,0x2b2e2e,.03),s.disc(x,2.22,.11 if i%3 else .14,0x9aa0a2 if i%2 else 0x7c4a34,.05,.05),s.disc(x,2.22,.07,0x3a3d3d if i%2 else 0x4e2c1f,-.01,.03)) for i,x in enumerate(np.arange(.28,T,.5625))];s.box(0,2.62,T,2.80,0x54574f,.06,.03)
    s.dirt(.22,2.3,4,stretch=(.6,1.9),color=0x3a2a1e);feet(s,.32);return s.finish(sat=1.02,mean=104,con=1.15)
# ── ep1b03 ──
def h_floor():
    """티 하나 없는 마루: 흰 생선뼈 무늬, 거울처럼 닦였다"""
    s=Surf(0x9c9484,651);herring(s,.90,.18,(0xb5ab98,0xaaa08d,0xc0b6a3),.010,.05);rs=np.random.RandomState(31);shine(s,16,rs,0xffffff,.10);s.tone(.92+.16*fbm(1.4,6,3));return s.finish(sat=.95,mean=122,con=1.10)
def h_wall():
    """줄 맞춘 벽: 흰 징두리널, 푸른 줄무늬 벽지, 같은 간격으로 걸린 빈 액자"""
    s=Surf(0x8e9aa4,652,wall=True);[s.box(x,1.0,x+.14,2.46,0x9aa6b0,.0,.0) for x in np.arange(0,T,.28125)];s.box(0,.12,T,.96,0xb6b4ac,.02,.02);[s.box(x+.06,.24,x+.5025,.84,0xa8a69e,-.02,.03) for x in np.arange(0,T-.1,.5625)];s.box(0,.94,T,1.04,0xc4c2ba,.06,.03);s.box(0,0,T,.14,0xaaa89f,.06,.03)
    for i in range(4):
        x=(i+.5)*1.125;s.box(x-.25,1.38,x+.25,2.08,0x55503f,.05,.03);s.box(x-.21,1.42,x+.21,2.04,0xd0cec4,-.01,.01);s.box(x-.14,1.50,x+.14,1.96,(0x7e8890,0x8a8478)[i%2],-.004,.004)
        s.line([(x-.12,1.52),(x+.10,1.94)],.012,0xaab4bc,0,.5)
    for P in([(3.10,1.96),(3.22,1.80),(3.18,1.70),(3.34,1.58)],[(3.22,1.80),(3.36,1.84)]):s.line(P,.010,0x2c3238,-.004)
    s.box(0,2.46,T,2.60,0xc4c2ba,.06,.03);s.box(0,2.60,T,2.80,0xb0aea6,.09,.04);s.tone(.95+.08*fbm(2,6,3));feet(s,.22);return s.finish(sat=1.0,mean=122,con=1.12)
# ── ep1b02 ──
def t_floor():
    """쓰레기집 마루: 끈적한 얼룩과 눌어붙은 종이"""
    s=Surf(0x4f4330,661);s.boards(.375,pal=(0x6f5e42,0x64543a,0x7a684a),gap=.022,ends=(1.2,2.6),dh=.014,grain=.28);rs=np.random.RandomState(32)
    n=np.clip((fbm(1.9,33,5)-.55)/.05,0,1);s.c+=(rgb(0x2e2618)-s.c)*(n*.55)[...,None];e=np.clip(1-np.abs(fbm(1.9,33,5)-.55)/.02,0,1);s.c+=(rgb(0x8d7c50)-s.c)*(e*.30)[...,None]
    for _ in range(5):
        x,y,a=rs.uniform(.3,T-.3),rs.uniform(.3,T-.3),rs.uniform(0,3.1);w,h_=.13,.18;f=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a));s.add(s.mask([f(-w,-h_),f(w,-h_),f(w,h_),f(-w,h_)]),0x9a9078,.004,.006,.75);[s.line([f(-w*.7,h_*(.6-.35*k)),f(w*(.7-.3*(k%2)),h_*(.6-.35*k))],.014,0x4c4638,0,.7) for k in range(4)]
    s.dirt(.30,2.4,3,color=0x1f1a10);s.tone(.84+.32*fbm(1.6,6,4));return s.finish(sat=1.0,mean=94,con=1.16)
def t_wall():
    """쓰레기집 벽: 곰팡이 핀 벽지, 검은 비닐로 가린 창 틈의 아침빛"""
    s=Surf(0x7c7354,662,wall=True);ph(s,'painted_plaster_wall',2.25,0x857b5a,.0,.6,.005);[s.box(x,.2,x+.03,2.6,0x6d6446,0,0,.6) for x in np.arange(.1,T,.225)]
    for i in range(10):
        for j in range(5):s.disc((.22+i*.45+(.22 if j%2 else 0))%T,.46+j*.46,.045,0x9a7a56,0,0,.6);
    flake(s,61,.60,0x56503e,.3,2.6);s.box(0,0,T,.20,0x3d3322,.05,.03)
    for x0,x1 in((1.45,3.05),):
        s.box(x0-.10,.98,x1+.10,2.36,0x5e4c34,.06,.03);s.box(x0,1.08,x1,2.26,0xffe2a4,-.03,.01);c=x0+(x1-x0)*.62
        L=[(c-.03-.07*(1-t)-.012*math.sin(t*17),1.06+1.22*t) for t in np.linspace(0,1,16)];R=[(c+.03+.05*(1-t)+.012*math.sin(t*13+2),1.06+1.22*t) for t in np.linspace(0,1,16)]
        s.add(s.mask([(x0-.04,1.04)]+L+[(x0-.04,2.30)]),0x17181d,.03,.02);s.add(s.mask([(x1+.04,1.04)]+R+[(x1+.04,2.30)]),0x17181d,.03,.02)
        for q in range(7):a=x0+.05+(x1-x0)*q/7;s.line([(a,2.26),(a+.05*math.sin(q*2),1.70),(a+.02,1.08)],.014,0x4a4d58,.004,.55) if abs(a-c)>.12 else None
        for x,y in((x0,2.26),(x1,2.26),(x0,1.08),(x1,1.08),((x0+c)/2,2.28)):s.box(x-.09,y-.035,x+.09,y+.035,0x9a8c62,.01,.006)
    for x,y,r in((.3,2.3,.5),(2.5,2.2,.6),(4.4,.6,.5),(2.4,.5,.45)):s.stain(x,y,r,0x2c2f22,.42,int(x*9),drip=1)
    s.box(0,2.60,T,2.80,0x5e5338,.06,.03);s.dirt(.28,2.3,4,stretch=(.6,1.9),color=0x2a2618);feet(s,.36);return s.finish(sat=1.02,mean=96,con=1.16)
# ── ep1b01 ──
def b_floor():
    """검은 바다: 유리처럼 굳은 물결, 길게 이어진 물마루와 가는 금"""
    s=Surf(0x26323c,671);x=np.linspace(0,1,S,dtype=np.float32)[None]*T;y=np.linspace(0,1,S,dtype=np.float32)[:,None]*T;d=fbm(.9,71,4);e=fbm(2.6,73,4);p=(y+x*.12)*6.2+7.5*d+1.6*e;w=np.sin(p);k=np.clip(w*.5+.5,0,1);s.c*=(.58+.62*k**1.3)[...,None];s.h+=(k*.02).astype(np.float32)
    amp=np.clip((fbm(1.6,75,4)-.34)*2.6,0,1);c=np.clip((w-.90)/.10,0,1)*amp;s.c+=(rgb(0x8fb0c0)-s.c)*(c*.44)[...,None];c2=np.clip((np.sin(p*2+1.2+2*e)-.93)/.07,0,1)*amp;s.c+=(rgb(0x5d7a8a)-s.c)*(c2*.38)[...,None]
    s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.08,mean=86,con=1.18)
def b_wall():
    """봉인의 방파벽: 검은 돌마다 금속 인장이 줄지어 박혔고 물마루가 발치를 핥는다"""
    s=Surf(0x1b2027,672,wall=True);rs=np.random.RandomState(35);y=0
    for j in range(4):
        x=-rs.uniform(0,.5)
        while x<T:
            w_=rs.uniform(.9,1.4);a,b=max(0,x),min(T,x+w_);x+=w_
            if b-a>.06:s.box(a+.014,y+.014,b-.014,y+.666,np.clip(rgb(int(rs.choice((0x4a545f,0x414a55,0x545f6b))))*rs.uniform(.92,1.08),0,1),.06,.05)
        y+=.68
    s.box(0,.86,T,2.16,0x2c343d,.05,.03);[s.line([(0,z),(T,z)],.026,0xa88a50,.02) for z in(.90,2.12)]
    for i in range(4):
        X=(i+.5)*1.125;s.disc(X,1.51,.46,0x161a20,.0,.02);s.disc(X,1.51,.43,0x8d7444,.06,.03);s.disc(X,1.51,.35,0x20252d,-.02,.02);G=0xd9b566
        for k in range(24):a=k*math.pi/12;s.line([(X+.37*math.cos(a),1.51+.37*math.sin(a)),(X+.41*math.cos(a),1.51+.41*math.sin(a))],.014,0x2a2114)
        n=(3,4,5,6)[i];P=[(X+.24*math.cos(2*math.pi*k/n+i),1.51+.24*math.sin(2*math.pi*k/n+i)) for k in range(n)];st=2 if n>=5 else 1
        for k in range(n):s.line([P[k],P[(k+st)%n]],.022,G,.01)
        s.disc(X,1.51,.05,G,.01,.02);s.line([(X,1.24),(X,1.78)],.018,G,.008);s.line([(X-.09,1.33),(X+.09,1.33)],.018,G,.008)
    for X in(0,1.125,2.25,3.375,4.5):s.box(max(0,X-.06),.86,min(T,X+.06),2.16,0x3a434e,.05,.03)
    P=[(0,0)]+[(q,.24+.16*abs(math.sin(q*2.79+.3))**1.5+.04*math.sin(q*9)) for q in np.linspace(0,T,90)]+[(T,0)];s.add(s.mask(P),0x222d37,.12,.08);s.line(P[1:-1],.030,0x86a6b6,.02,.85);s.box(0,2.62,T,2.80,0x39424d,.10,.04);s.dirt(.20,2.3,4,stretch=(.6,1.9),color=0x0e1216);return s.finish(sat=1.06,mean=94,con=1.18)
# ── 쉼터 ──
def v2_floor():
    """관찰실 바닥: 닦인 청회색 장판, 가는 안내선"""
    s=Surf(0x6f7f86,681);ph(s,'old_linoleum_flooring_01',2.25,0x7b8b92,.0,.8,.004);s.grid(1.125,pal=(0x86969d,0x768689),chk=True,gap=.012,dh=.004,bevel=.008,grout=.5,mask=np.full((S,S),.6,np.float32));s.line([(0,2.25),(T,2.25)],.09,0x3f7f80,.0,.85);s.line([(0,2.25),(T,2.25)],.02,0xa8e6de,.0,.8);rs=np.random.RandomState(36);shine(s,10,rs,0xffffff,.05);s.dirt(.18,2.4,3,color=0x39474d);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.0,mean=108,con=1.12)
def v2_wall():
    """관찰실 벽: 흰 판과 넓은 관찰창, 잠든 파형 줄"""
    s=Surf(0x95a1a6,682,wall=True);rs=np.random.RandomState(37);plates(s,(0,1.125,2.25,3.375,4.5),(.22,1.02,2.46),(0x9fabb0,0x96a2a8),rs,dh=.02,bev=.02);s.box(0,0,T,.22,0x3d4a50,.05,.03);s.line([(0,.98),(T,.98)],.050,0x5fb0a8,.01);
    for x0,x1 in((.34,1.91),(2.59,4.16)):
        s.box(x0-.08,1.18,x1+.08,2.24,0x5c6a71,.05,.03);s.box(x0,1.26,x1,2.16,0x16232a,-.06,.012);s.add(s.mask([(x0+.12,1.28),(x0+.42,1.28),(x0+.92,2.14),(x0+.62,2.14)]),0x2a3d47,0,0,.8);P=[(q,1.66+(.20*math.exp(-((q-(x0+x1)/2)/.05)**2)-.12*math.exp(-((q-(x0+x1)/2-.10)/.05)**2)+.025*math.sin(q*16))) for q in np.linspace(x0+.08,x1-.08,60)];s.line(P,.022,0x7fe6d6,.0);s.box((x0+x1)/2-.02,1.26,(x0+x1)/2+.02,1.32,0x5c6a71,.03,.01)
    s.box(0,2.46,T,2.60,0x4c5a61,.05,.03);s.box(0,2.60,T,2.80,0x8b979c,.08,.03);s.dirt(.16,2.3,4,stretch=(.6,1.9));feet(s,.26);return s.finish(sat=1.02,mean=112,con=1.12)
def q2_floor():
    """상담 쉼터 마루"""
    s=Surf(0x6a4c34,691);s.boards(.30,pal=(0x86634a,0x7a5840,0x916e52),gap=.014,ends=(1.4,2.8),dh=.010,grain=.22);s.dirt(.20,2.4,3,color=0x2c1e14);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.0,mean=102,con=1.13)
def q2_wall():
    """상담 쉼터 벽: 낮은 나무 징두리와 살굿빛 벽지, 커튼 친 작은 창"""
    s=Surf(0xa08a70,692,wall=True);s.tone(.95+.09*fbm(14,4,3));[s.box(x,1.06,x+.02,2.5,0x937d64,0,0,.6) for x in np.arange(.1,T,.225)];s.box(0,.12,T,1.0,0x6b4a33,.02,.02);[s.box(x+.06,.22,x+.69,.90,0x7c583e,.02,.03) for x in np.arange(0,T-.1,.75)];s.box(0,.96,T,1.06,0x87634a,.06,.03);s.box(0,0,T,.14,0x523724,.06,.03)
    for x in(1.125,3.375):
        s.box(x-.44,1.24,x+.44,2.18,0x6b4a33,.05,.03);s.box(x-.37,1.31,x+.37,2.11,0xf0d6a0,-.02,.01);s.line([(x,1.31),(x,2.11)],.035,0x6b4a33,.03);s.line([(x-.37,1.72),(x+.37,1.72)],.030,0x6b4a33,.03)
        for q in(-1,1):s.add(s.mask([(x+q*.50,2.24),(x+q*.14,2.24),(x+q*.24,1.78),(x+q*.30,1.18),(x+q*.50,1.18)]),0x4f6f6c,.05,.04);[s.line([(x+q*(.44-.07*k),2.2),(x+q*(.45-.035*k),1.2)],.014,0x3b5654,0,.8) for k in range(4)]
        s.line([(x-.56,2.26),(x+.56,2.26)],.04,0xa8854a,.05)
    s.box(0,2.52,T,2.62,0x87634a,.06,.03);s.box(0,2.62,T,2.80,0x6b4a33,.08,.03);s.dirt(.16,2.3,4,stretch=(.6,1.9));feet(s,.28);return s.finish(sat=1.02,mean=110,con=1.13)
def chap():
    """지하 예배당 바닥: 닳은 돌판 틈으로 검은 전선"""
    s=Surf(0x1a1a1e,693);rs=np.random.RandomState(38);stones(s,(0x6a665f,0x605c56,0x757068),rs,(.9,.9,.9,.9,.9),gap=.040,dh=.02,bev=.03,lens=(.8,1.5))
    for q in range(3):y=.6+q*1.5;P=[(x,y+.22*math.sin(x*1.7+q*2)) for x in np.linspace(0,T,24)];s.line(P,.060,0x121318,.02,1,.02);s.line([(a,b+.012) for a,b in P],.010,0x5b6f86,0,.7)
    s.dirt(.24,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=92,con=1.15)
def aisle():
    """객석 통로: 붉은 깔개와 금 테"""
    s=Surf(0x6c1a1e,694);s.c*=(.90+.20*fbm(70,3,2))[...,None]
    for i in range(5):
        for j in range(5):x,y=i*1.125,j*1.125;[s.line([(x+.26*math.cos(a),y+.26*math.sin(a)),(x+.10*math.cos(a),y+.10*math.sin(a))],.030,0xa47a3e,0,.8) for a in(0,1.571,3.1416,4.712)];s.disc(x+.5625,y+.5625,.07,0xa47a3e,0,0,.7)
    s.dirt(.20,2.4,3,color=0x250a0b);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=78,con=1.14)
LOOKS={'p2n':(n_floor,n_wall),'p2s':(s_floor,s_wall),'p2f':(f7_floor,f7_wall),'p2r':(r_floor,r_wall),'p2k':(k_floor,k_wall),'p2h':(h_floor,h_wall),'p2t':(t_floor,t_wall),'p2b':(b_floor,b_wall),'p2v':(v2_floor,v2_wall),'p2q':(q2_floor,q2_wall)}
FLOORS={'p2-chapel':chap,'p2-aisle':aisle}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or ([] if '-s' in sys.argv else list(LOOKS)+list(FLOORS))
    for n in a:
        if n in LOOKS:look(n,rim(LOOKS[n][0]()),rim(LOOKS[n][1]()))
        else:stamp(n,rim(FLOORS[n]()))
    if '-s' in sys.argv:show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p2.jpg',cols=3)
