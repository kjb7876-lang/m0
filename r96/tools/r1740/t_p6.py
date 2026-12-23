# 6부 바닥·벽: 두 성이 이어진 성(서쪽 다듬돌 / 동쪽 전돌과 창호) · 무너진 성 · 두 양식이 짜인 안채 · 기록실
from tk2 import *
from t_end import wallfile
from d_p8 import stamp
from t_p7 import rim,flake,soot,terrazzo
import sys
def arch(x,y,w,h,k=1.1,n=10):
    r=w*k;c=r-w/2;zs=h-math.sqrt(max(1e-6,r*r-c*c));a1=math.acos(c/r);L=[(c-r*math.cos(a),zs+r*math.sin(a)) for a in np.linspace(0,a1,n)];P=[(-w/2,0)]+L+[(-q,z) for q,z in L[::-1][1:]]+[(w/2,0)];return [(x+q,y+z) for q,z in P]
def ashlar(s,pal,y0=0,y1=T,h=.36,seed=3,gap=.022,dh=.024):
    """줄마다 높이와 길이가 다른 다듬돌"""
    rs=np.random.RandomState(seed);y=y0
    while y<y1-.02:
        q=min(h*rs.uniform(.82,1.18),y1-y);x=-rs.uniform(0,.5)
        if y1-y-q<.12:q=y1-y
        while x<T:
            l=rs.uniform(.48,1.02);a,b=max(0,x),min(T,x+l);x+=l
            if b-a<.05:continue
            c=rgb(int(rs.choice(pal)))*rs.uniform(.92,1.08);s.box(a+gap/2 if a>0 else 0,y+gap/2,b-gap/2 if b<T else T,y+q-gap/2,None,dh*rs.uniform(.7,1.3),.02);m=s.mask(s.rect(a+gap/2 if a>0 else 0,y+gap/2,b-gap/2 if b<T else T,y+q-gap/2));s.add(m,np.clip(c,0,1),0,0,.86)
        y+=q
# ── 서쪽: 잔혹동화의 성 ─────────────────────────────────────
WP=(0x7d8794,0x737d8a,0x8a93a0,0x6b7582,0x808a92)
def flags(s,seed=5,pal=WP,gap=.030):
    """크고 작은 판돌을 맞춰 깐 바닥"""
    rs=np.random.RandomState(seed);U_=.5625;n=8;occ=np.zeros((n,n),bool)
    for j in range(n):
        for i in range(n):
            if occ[j,i]:continue
            for w,h in sorted(((2,2),(2,1),(1,2),(3,2),(2,1),(1,1)),key=lambda q:rs.rand()):
                if i+w<=n and j+h<=n and not occ[j:j+h,i:i+w].any():break
            else:w=h=1
            occ[j:j+h,i:i+w]=True;x0,y0=i*U_,j*U_;c=np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.90,1.10),0,1);r=s.rect(x0+gap/2,y0+gap/2,x0+w*U_-gap/2,y0+h*U_-gap/2);m=s.mask(r);s.add(m,c,.018*rs.uniform(.6,1.4),.03,.88)
def a_floor():
    s=Surf(0x3a4048,201);s.tone(.9+.2*fbm(40,3,3));flags(s);g=fbm(60,4,3);s.tone(.90+.20*g);s.h+=(g-.5)*.008;s.cracks(3,6,.020,1.2,dark=.5);n=fbm(3,9,5);k=np.clip((n-.66)/.1,0,1)[...,None]*.5;s.c=s.c*(1-k)+rgb(0x4c5a48)*k
    s.dirt(.22,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=96,con=1.16)
def a_wall():
    """다듬돌 성벽: 굽도리, 활 쏘는 틈, 아치 처마 장식"""
    s=Surf(0x4a525c,202,wall=True);ashlar(s,WP,0,2.12,.34,4);g=fbm(60,4,3);s.tone(.92+.16*g)
    s.box(0,0,T,.30,0x68727e,.045,.03);s.box(0,2.06,T,2.16,0x8d96a3,.055,.025)
    for i in range(9):
        x=i*.5625;P=arch(x+.28,2.18,.40,.30,.9);s.box(x,2.16,x+.5625,2.52,0x7a8491,.03,.01);s.add(s.mask(P),0x2b3038,-.05,.01);s.box(x-.05,2.10,x+.05,2.24,0x98a1ad,.06,.02)
    s.box(0,2.52,T,2.78,0x8a94a1,.075,.03);s.line([(0,2.53),(T,2.53)],.025,0x2d3239,0)
    for x in(1.12,3.38):
        s.box(x-.26,.86,x+.26,1.86,0x8c95a2,.03,.03);s.add(s.mask(arch(x,.96,.24,.80,1.0)),0x15181d,-.06,.012);s.box(x-.17,1.26,x+.17,1.34,0x15181d,-.03,.01)
    for x,y,r in((.4,1.2,.4),(2.3,.7,.45),(4.1,1.5,.35)):s.stain(x,y,r,0x3b4640,.34,int(x*9),drip=1)
    s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.0,mean=104,con=1.16)
# ── 동쪽: 무속 몽세의 성 ────────────────────────────────────
KP=(0xa3937a,0x968670,0xb0a088,0x8a7b66)
def k_floor():
    """전돌: 모로 놓은 네모 벽돌"""
    s=Surf(0x5a5044,203);d=.75;rs=np.random.RandomState(5)
    for i in range(-14,18):
        for j in range(-14,18):
            x,y=(i-j)*d/2,(i+j)*d/2
            if -d<x<T+d and -d<y<T+d:q=d/2-.014;c=np.clip(rgb(int(rs.choice((0x8d8271,0x7f7565,0x998d7a,0x877a68))))*rs.uniform(.93,1.07),0,1);s.add(s.mask([(x,y-q),(x+q,y),(x,y+q),(x-q,y)]),c,.018*rs.uniform(.6,1.3),.025,.92)
    g=fbm(60,4,3);s.tone(.92+.16*g);n=fbm(2.4,8,5);k=np.clip((n-.68)/.08,0,1)[...,None]*.45;s.c=s.c*(1-k)+rgb(0x5a6044)*k;s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.16,mean=128,con=1.16)
def lattice(s,x0,y0,x1,y1,wood=0x6d2f22,pap=0xd9c9a2,lit=1.0,nx=5,bands=((0,3),(.42,4),(1,3))):
    """세살 창호: 한지 위에 촘촘한 세로 살과 띠살"""
    s.box(x0-.05,y0-.05,x1+.05,y1+.05,wood,.035,.012);s.add(s.mask(s.rect(x0,y0,x1,y1)),np.clip(rgb(pap)*lit,0,1),-.03,.008)
    for i in range(1,nx):x=x0+(x1-x0)*i/nx;s.line([(x,y0),(x,y1)],.026,wood,.022,1,.006)
    H=y1-y0
    for f,n in bands:
        for j in range(n):y=y0+.05+(H-.10)*f+(j-(n-1)*f)*.062;s.line([(x0,y),(x1,y)],.022,wood,.022,1,.006)
def hanok(s,x0=0,x1=T,seed=1,pil=(0,1.5,3.0,4.5)):
    """돌기단 위의 붉은 기둥, 회벽, 창호, 단청 도리"""
    s.box(x0,.0,x1,.92,0x6f6454,.02,.01);rs=np.random.RandomState(seed);y=0
    for q in(.32,.30,.28):
        x=x0-(rs.uniform(0,.3) if y else 0)
        while x<x1:
            l=rs.uniform(.55,.95);a,b=max(x0,x),min(x1,x+l);x+=l
            if b-a>.06:s.add(s.mask(s.rect(a+.012,y+.012,b-.012,y+q-.012)),np.clip(rgb(int(rs.choice(KP)))*rs.uniform(.9,1.08),0,1),.030*rs.uniform(.7,1.3),.035,.9)
        y+=q
    s.box(x0,.90,x1,1.02,0x5d2a1f,.05,.02);s.box(x0,1.02,x1,2.24,0xbfb294,.0,.01)
    for a,b in zip(pil[:-1],pil[1:]):
        if b<=x0+.01 or a>=x1-.01:continue
        m=(a+b)/2;lattice(s,m-.44,1.12,m-.02,2.10);lattice(s,m+.02,1.12,m+.44,2.10)
    s.box(x0,2.22,x1,2.40,0x7a3426,.05,.02);s.box(x0,2.42,x1,2.58,0x3f6a5c,.06,.02);x=x0+.14
    while x<x1-.05:s.disc(x,2.50,.045,0xc98a3c,.01,.006);s.disc(x,2.50,.022,0x8a3026,.004,.004);x+=.28
    s.box(x0,2.60,x1,2.80,0x7a3426,.08,.03)
    for p in pil:
        if x0-.01<=p<=x1+.01:s.box(max(x0,p-.11),.92,min(x1,p+.11),2.42,0x86392a,.075,.05);s.box(max(x0,p-.15),.86,min(x1,p+.15),1.0,0x9a8d78,.07,.03);s.box(max(x0,p-.17),2.30,min(x1,p+.17),2.46,0x3f6a5c,.09,.02)
def k_wall():
    s=Surf(0x8a7c68,204,wall=True);hanok(s);s.stain(2.2,1.9,.4,0x6d5a3c,.3,3,drip=1);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.08,mean=108,con=1.15)
def seam_wall():
    """두 성벽이 맞물린 자리: 왼쪽 다듬돌, 오른쪽 기단과 창호, 톱니 이음매를 붉은 실이 꿰맸다"""
    a=Surf(0x4a525c,205,wall=True);ashlar(a,WP,0,2.12,.34,7);a.box(0,0,T,.30,0x68727e,.045,.03);a.box(0,2.06,T,2.16,0x8d96a3,.055,.025);a.box(0,2.52,T,2.78,0x8a94a1,.075,.03);a.box(0,2.16,T,2.52,0x7a8491,.03,.01);[(a.add(a.mask(arch(i*.5625+.28,2.18,.40,.30,.9)),0x2b3038,-.05,.01),a.box(i*.5625-.05,2.10,i*.5625+.05,2.24,0x98a1ad,.06,.02)) for i in range(9)];a.box(.86,.86,1.38,1.86,0x8c95a2,.03,.03);a.add(a.mask(arch(1.12,.96,.24,.80,1.0)),0x15181d,-.06,.012)
    b=Surf(0x8a7c68,206,wall=True);hanok(b,pil=(1.5,3.0,4.5));rs=np.random.RandomState(4);ys=np.linspace(0,2.8,15);xs=[2.10+(.16 if i%2 else -.14)+rs.uniform(-.05,.05) for i in range(15)]
    P=[(xs[0],0)]
    for i in range(1,15):P+=[(xs[i-1],ys[i]),(xs[i],ys[i])]
    m=np.zeros((S,S),np.float32);q=a.mask([(0,0)]+P+[(xs[-1],T),(0,T)]);m[q[1][0]:q[1][1],q[1][2]:q[1][3]]=q[0];s=b;s.c=a.c*m[...,None]+b.c*(1-m[...,None]);s.h=a.h*m+b.h*(1-m)
    s.line(P,.045,0x14110f,-.05,1,.01)
    for i in range(12):y=.16+i*.22;x=float(np.interp(y,ys,xs));s.line([(x-.17,y-.03),(x+.17,y+.05)],.045,0xb3261c,.05,1,.02);s.disc(x-.18,y-.03,.030,0x1c1512,-.01,.005);s.disc(x+.18,y+.05,.030,0x1c1512,-.01,.005)
    s.dirt(.22,2.4,6,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.08,mean=106,con=1.15)
# ── 두 주인의 각성: 무너진 성 ────────────────────────────────
def b_floor():
    """무너진 뒤의 바닥: 두 돌이 섞여 깨지고 재가 앉았다"""
    s=Surf(0x35343a,211);flags(s,8,(0x757c86,0x6a717b,0x8f8472,0x7f7565,0x7a828c),.036);s.cracks(6,5,.026,1.3,dark=.40)
    s.dirt(.38,2.2,3,color=0x1d1a19);s.tone(.82+.36*fbm(1.4,6,4));return s.finish(sat=.95,mean=84,con=1.18)
def b_wall(hole=1):
    """부서진 성벽: 돌이 빠져나간 자리에 다른 성의 돌을 끼워 막았다. hole=0 은 그을렸을 뿐 아직 서 있는 벽(지역의 기본 벽)"""
    s=Surf(0x3f434b,212,wall=True);ashlar(s,WP,0,2.2,.36,9);rs=np.random.RandomState(6)
    n=fbm(1.6,23,6);y=np.linspace(1,0,S,dtype=np.float32)[:,None]*T;k=hole*np.clip((n-.60)/.012,0,1)*np.clip((y-.4)/.1,0,1)*np.clip((2.2-y)/.1,0,1);kk=k[...,None];s.c=s.c*(1-kk)+rgb(0x2a2624)*(.7+.7*fbm(14,5,4)[...,None])*kk;s.h=s.h*(1-k)+(-.07+.05*fbm(12,7,3))*k
    for x,yy,w,h in((1.0,.95,.52,.26),(1.36,1.24,.44,.26),(.96,1.52,.50,.24),(3.2,.62,.56,.28),(3.55,.92,.46,.26),(3.3,1.62,.48,.26))[:99 if hole else 0]:s.add(s.mask([(x,yy),(x+w,yy+rs.uniform(-.02,.03)),(x+w-.02,yy+h),(x+.02,yy+h+rs.uniform(-.02,.03))]),int(rs.choice(KP)),.05,.03,.95)
    s.box(0,0,T,.30,0x646d78,.045,.03)
    for i in range(9):
        x=i*.5625
        if hole and i in(2,3,6):continue
        s.box(x,2.16,x+.5625,2.52,0x757f8b,.03,.01);s.add(s.mask(arch(x+.28,2.18,.40,.30,.9)),0x23272e,-.05,.01);s.box(x-.05,2.10,x+.05,2.24,0x8f98a4,.06,.02)
    s.box(0,2.52,T,2.78,0x7e8894,.075,.03);[s.box(x,2.44,x+w,2.78,0x25262a,-.06,.03) for x,w in((1.32,.34),(3.62,.22))if hole]
    s.cracks(5 if hole else 2,8 if hole else 21,.026,1.6 if hole else 1.0,dark=.35);soot(s,.55,9,1.5,3.0);s.dirt(.26,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.02,mean=94,con=1.17)
# ── 함께 되찾은 코어: 두 양식이 한 칸씩 짜인 안채 ─────────────────
def c_floor():
    """안채: 청회색 판돌과 우물마루가 번갈아 짜인 바닥, 놋쇠 테"""
    s=Surf(0x3a2d24,221);rs=np.random.RandomState(4);d=2.25
    for i in range(2):
        for j in range(2):
            x,y=i*d,j*d
            if (i+j)%2==0:
                s.box(x,y,x+d,y+d,0x3f4650,0,0)
                for a in range(3):
                    for b in range(3):q=(d-.24)/3;c=np.clip(rgb(int(rs.choice(WP)))*rs.uniform(.92,1.08),0,1);s.add(s.mask(s.rect(x+.12+a*q+.012,y+.12+b*q+.012,x+.12+(a+1)*q-.012,y+.12+(b+1)*q-.012)),c,.014,.02,.95)
            else:
                s.box(x,y,x+d,y+d,0x3a2418,0,0)
                for a in range(3):
                    q=(d-.24)/3;s.box(x+.12+a*q,y+.12,x+.12+a*q+.13,y+d-.12,0x7a4c30,.018,.012)
                    for b in range(6):h=(d-.24)/6;c=np.clip(rgb(int(rs.choice((0x8e5d3b,0x7d5033,0x9c6a45))))*rs.uniform(.92,1.08),0,1);s.add(s.mask(s.rect(x+.12+a*q+.14,y+.12+b*h+.008,x+.12+(a+1)*q-.010,y+.12+(b+1)*h-.008)),c,.014,.012,.95)
            for P in([(x+.07,y+.07),(x+d-.07,y+.07),(x+d-.07,y+d-.07),(x+.07,y+d-.07),(x+.07,y+.07)],):s.line(P,.045,0xb08a48,.008,1,.01)
    g=fbm(9,4,4,(5,1));s.tone(.90+.20*g);s.cracks(2,3,.016,.9,dark=.55);s.dirt(.20,2.6,3);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.06,mean=94,con=1.14)
def c_wall():
    """안채 벽: 뾰족 아치 돌칸과 창호 칸이 붉은 기둥을 사이에 두고 번갈아 선다"""
    s=Surf(0x5a5f68,222,wall=True);ashlar(s,WP,.0,2.3,.32,12)
    for x in(1.125,):
        P=arch(x,.62,1.50,1.60,1.0,14);Q=arch(x,.66,1.28,1.44,1.0,14);s.add(s.mask(P),0x949dab,.05,.03);s.add(s.mask(Q),0x4a515c,-.07,.02)
        for a in(-.32,.32):s.add(s.mask(arch(x+a,.70,.50,.98,1.0)),0x5d6672,.02,.015);s.line(arch(x+a,.70,.50,.98,1.0),.045,0x99a2af,.03,1,.01)
        s.disc(x,1.80,.17,0x99a2af,.04,.02);s.disc(x,1.80,.11,0xb3402e,-.01,.01);[s.disc(x+.055*math.cos(t),1.80+.055*math.sin(t),.040,0xd06a48,.006,.005) for t in np.arange(5)*1.2566]
    s.box(2.25,0,4.5,.92,0x6f6454,.0,.01);hanok(s,2.25,4.5,5,(2.25,4.5))
    # 가운데 칸은 더 넓은 창호
    s.box(2.40,1.02,4.36,2.22,0xbfb294,0,.01)
    for k in range(4):lattice(s,2.52+k*.44,1.10,2.90+k*.44,2.12,nx=5)
    s.box(0,2.30,T,2.46,0x7a3426,.06,.02);s.box(0,2.46,T,2.60,0x3f6a5c,.065,.02);[s.disc(.14+i*.28,2.53,.040,0xc98a3c,.01,.006) for i in range(16)];s.box(0,2.60,T,2.80,0x8a94a1,.085,.03)
    s.box(0,0,2.25,.26,0x68727e,.05,.03)
    for p in(0,2.25,4.5):s.box(max(0,p-.13),.0,min(T,p+.13),2.46,0x86392a,.085,.06);s.box(max(0,p-.18),.0,min(T,p+.18),.20,0x9a8d78,.09,.03);s.box(max(0,p-.17),2.30,min(T,p+.17),2.42,0xb08a48,.10,.02)
    s.dirt(.20,2.4,6,stretch=(.6,1.9));feet(s,.30);return s.finish(sat=1.08,mean=110,con=1.15)
def maru():
    """우물마루"""
    s=Surf(0x3a2418,223);rs=np.random.RandomState(7)
    for a in range(5):
        x=a*.9;s.box(x,0,x+.16,T,0x7a4c30,.020,.012)
        for b in range(10):c=np.clip(rgb(int(rs.choice((0x8e5d3b,0x7d5033,0x9c6a45,0x855638))))*rs.uniform(.92,1.08),0,1);s.add(s.mask(s.rect(x+.172,b*.45+.008,x+.892,b*.45+.442)),c,.014,.012,.95)
    s.tone(.88+.24*fbm(9,4,4,(5,1)));s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=.82,mean=86,con=1.13)
# ── 기록실 ─────────────────────────────────────────────
def r_floor():
    s=Surf(0x4a3426,231);s.boards(.30,(0x7d5a3e,0x6e4e35,0x8b674a,0x75543a),'x',.018,(1.4,2.6),.016,.24);s.tone(.92+.16*fbm(30,4,3));s.cracks(1,3,.014,.8,dark=.6);s.dirt(.24,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=88,con=1.14)
def r_wall():
    """기록실 벽: 아래는 참나무 판벽, 위는 회벽과 서랍 색인함"""
    s=Surf(0x8f8a7c,232,wall=True);ph(s,'painted_plaster_wall',2.25,0x9d9785,.05,.7,.006);s.box(0,0,T,1.10,0x4d3423,.02,.01)
    for i in range(5):x=i*.9;s.box(x+.08,.22,x+.82,.94,0x5d4029,-.02,.03);s.box(x+.15,.29,x+.75,.87,0x6a4a30,.02,.04)
    s.box(0,1.06,T,1.18,0x7a5638,.055,.02);s.box(0,0,T,.16,0x33231a,.05,.02);s.box(0,2.58,T,2.76,0x5d4029,.06,.02)
    for x0 in(.62,2.98):
        s.box(x0-.06,1.32,x0+.96,2.32,0x3f2b1d,.05,.02)
        for i in range(4):
            for j in range(5):x,y=x0+i*.225,1.38+j*.182;s.box(x+.012,y+.010,x+.213,y+.172,0x7a5638,.02,.012);s.box(x+.06,y+.085,x+.165,y+.140,0xcfc4a4,.004,.004);s.disc(x+.112,y+.045,.018,0xb08a48,.02,.006)
    s.stain(2.2,2.1,.35,0x6d5f44,.3,3,drip=1);s.dirt(.22,2.4,6);feet(s,.30);return s.finish(sat=1.0,mean=104,con=1.13)
LOOKS={'p6a':(a_floor,a_wall),'p6b':(b_floor,lambda:b_wall(0)),'p6c':(c_floor,c_wall),'p6r':(r_floor,r_wall)}
WALLS={'p6-w-brk':b_wall,'p6-w-han':k_wall,'p6-w-seam':seam_wall}
FLOORS={'p6-jeon':k_floor,'p6-maru':maru}
if __name__=='__main__':
    a=sys.argv[1:] or list(LOOKS)+list(WALLS)+list(FLOORS)
    for n in a:
        if n in LOOKS:look(n,rim(LOOKS[n][0]()),LOOKS[n][1]())
        elif n in WALLS:wallfile(n,WALLS[n]())
        else:stamp(n,rim(FLOORS[n]()))
    show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p6.jpg',cols=2)
    L=[n for n in list(WALLS)+list(FLOORS) if os.path.exists(f'/tmp/w/bl/decal/{n}.webp')];o=Image.new('RGB',(4*484,484))
    for i,n in enumerate(L):o.paste(Image.open(f'/tmp/w/bl/decal/{n}.webp').convert('RGB').resize((480,480)),((i%4)*484,0))
    o.save('/tmp/w/r17/sheets/t_p6b.jpg',quality=86)
