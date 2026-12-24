# 6부 문 셋: 두 성의 문짝을 붉은 실로 맞댄 성문, 부서져 봉인된 성문, 두 창을 나란히 새겨 다시 단 문
from door import *
from t_p7 import soot
import math
IR,IRD,BR,ST=0x59626d,0x2c3138,0xc09a4e,0xaab4c2
def oakleaf(s,X,miss=()):
    """서양 성: 참나무 널과 쇠띠, 아치 살, 고리"""
    R(s,X,.05,.08,2.20,H-.06,0x3c2a1e,.03,.02);w=.268
    for i in range(8):
        if i in miss:R(s,X,.07+i*w,.12,.07+(i+1)*w,H-.10,0x0f0c0c,-.06,.01);R(s,X,.075+i*w,.12,.07+(i+1)*w-.02,.12+.45+.25*(i%3),0x5f432d,.02,.02);continue
        R(s,X,.075+i*w,.10,.07+(i+1)*w-.012,H-.08,(0x6d4d33,0x7a573a,0x64462f)[i%3],.03,.022)
    for y in(.46,1.52,H-.54):
        R(s,X,.05,y,2.02,y+.20,IRD,.045,.02);R(s,X,.05,y+.025,1.98,y+.175,IR,.02,.03);Pg(s,X,[(1.94,y-.03),(2.16,y+.10),(1.94,y+.23)],IR,.05,.02);bolts(s,[(X(.22+.36*i),y+.10) for i in range(5)],.034,0xaeb6c0)
def redleaf(s,X,miss=()):
    """우리 성: 석간주 널문과 놋쇠 못, 귀면 문고리"""
    R(s,X,.05,.08,2.20,H-.06,0x4a1f18,.03,.02);w=.358
    for i in range(6):
        if i in miss:R(s,X,.07+i*w,.12,.07+(i+1)*w,H-.10,0x0f0b0b,-.06,.01);R(s,X,.075+i*w,H-.10-.55-.2*(i%2),.07+(i+1)*w-.02,H-.10,0x7f3226,.02,.02);continue
        R(s,X,.075+i*w,.10,.07+(i+1)*w-.012,H-.08,(0x9a3d2c,0xa54432,0x8f3829)[i%3],.03,.022)
    for y in(.30,.98,H-.92,H-.30):
        R(s,X,.06,y-.075,2.18,y+.075,0x7d2f23,.03,.02)
        for i in range(6):
            if i not in miss:x,yy=X(.25+i*w),y;s.disc(x,yy,.070,0x1a1210,-.004,.004);s.disc(x,yy,.056,BR,.035,.045)
def pull(s,x,y,k='w'):
    if k=='w':s.disc(x,y,.13,IRD,.04,.03);s.disc(x,y,.095,IR,.02,.03);s.line([(x+.16*math.cos(a),y-.16+.16*math.sin(a)) for a in np.linspace(0,2*math.pi,30)],.045,0x949da8,.05,1,.03)
    else:
        s.disc(x,y,.17,0x5a431c,.04,.03);s.disc(x,y,.145,BR,.02,.05)
        for d in(-.055,.055):s.disc(x+d,y+.045,.030,0x1a1410,-.01,.01)
        s.line([(x-.07,y-.04),(x,y-.07),(x+.07,y-.04)],.022,0x1a1410,0);s.line([(x+.15*math.cos(a),y-.20+.15*math.sin(a)) for a in np.linspace(0,2*math.pi,30)],.045,0xd8b566,.05,1,.03)
def stitch(s,ys,w=.20):
    for i,y in enumerate(ys):
        d=.05 if i%2 else -.05
        for q in((M-w,y-d),(M+w,y+d)):s.disc(*q,.034,0x0b0809,-.02,.01)
        s.line([(M-w,y-d),(M,y+.012),(M+w,y+d)],.060,0x4a120e,.02,1,.02);s.line([(M-w+.02,y-d),(M,y+.018),(M+w-.02,y+d)],.036,0xd0402e,.02,1,.02)
def chains(s,P,r=.085):
    L=[0]
    for a,b in zip(P[:-1],P[1:]):L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    n=int(L[-1]/(r*1.45))
    for i in range(n):
        d=(i+.5)*L[-1]/n;k=next(j for j in range(len(L)-1) if L[j+1]>=d);t=(d-L[k])/(L[k+1]-L[k]);x=P[k][0]+(P[k+1][0]-P[k][0])*t;y=P[k][1]+(P[k+1][1]-P[k][1])*t;a=math.atan2(P[k+1][1]-P[k][1],P[k+1][0]-P[k][0]);h=r*(.62 if i%2==0 else .26)
        Q=[(x+r*math.cos(u)*math.cos(a)-h*math.sin(u)*math.sin(a),y+r*math.cos(u)*math.sin(a)+h*math.sin(u)*math.cos(a)) for u in np.linspace(0,2*math.pi,24)]
        s.line(Q,.060,0x101114,.02,1,.02);s.line(Q,.034,0x9aa2aa,.03,1,.025)
def charm(s,x,y,a=0,k=1.0):
    c,q=math.cos(a),math.sin(a);F=lambda u,v:(x+k*(u*c-v*q),y+k*(u*q+v*c))
    s.add(s.mask([F(-.15,-.30),F(.15,-.30),F(.15,.30),F(-.15,.30)]),0x2a1a10,.004,.01);s.add(s.mask([F(-.135,-.285),F(.135,-.285),F(.135,.285),F(-.135,.285)]),0xe2c768,.012,.01)
    s.line([F(-.07,.20),F(.07,.17),F(-.07,.10),F(.07,.04),F(-.05,-.03),F(.05,-.09),F(0,-.20)],.030*k,0xb02a1e,0);s.line([F(-.09,.245),F(.09,.245)],.020*k,0xb02a1e,0)
def gate():
    s=Surf(0x4a3324,411,wall=True);oakleaf(s,lambda x:x);redleaf(s,lambda x:T-x);seam(s,0x0b0809,.05)
    pull(s,M-.42,1.30,'w');pull(s,M+.44,1.34,'k');stitch(s,[.30+.30*i for i in range(9)]);s.dirt(.24,2.6,4);save(s,'hando01',sat=.92,mean=80,con=1.12)
def broken():
    s=Surf(0x33251d,412,wall=True);oakleaf(s,lambda x:x,(3,6));redleaf(s,lambda x:T-x,(1,4));seam(s,0x080607,.10)
    # 우두머리가 부수고 들어온 자리
    P=[(M+.62*math.cos(t)*(1+.22*math.sin(5*t+1)),1.62+.66*math.sin(t)*(1+.20*math.sin(4*t))) for t in np.linspace(0,2*math.pi,40)];s.add(s.mask(P),0x0a0808,-.10,.02)
    for i in range(14):
        t=i*2*math.pi/14+.1;a=P[int(i*40/14)];s.add(s.mask([(a[0]+.07*math.sin(t),a[1]-.07*math.cos(t)),(a[0]-.07*math.sin(t),a[1]+.07*math.cos(t)),(a[0]-.20*math.cos(t),a[1]-.20*math.sin(t))]),0x6b4b34 if a[0]<M else 0x8b3728,.03,.02)
    soot(s,.62,7,1.2,2.9)
    chains(s,[(.10,2.62),(1.2,1.96),(M,1.72),(3.3,1.98),(T-.10,2.66)]);chains(s,[(.10,.66),(1.2,1.10),(M,1.26),(3.3,1.12),(T-.10,.62)])
    for x,y,a in((.72,2.18,.10),(1.72,1.76,-.14),(M+.62,1.80,.12),(3.86,2.24,-.10),(1.18,1.00,.16),(3.24,1.06,-.12)):charm(s,x,y,a,.92)
    s.dirt(.30,2.6,4,color=0x17120f);save(s,'hando02',sat=.92,mean=68,con=1.12)
def twin():
    """다시 단 문: 왼쪽은 아치 돌창살, 오른쪽은 세살 창호. 가운데 두 창을 나란히 품은 둥근 쇠, 셋째 홈은 비어 있다"""
    s=Surf(0x5a4334,413,wall=True);X=lambda x:x;R(s,X,.05,.08,M-.03,H-.06,0x6b4c34,.03,.02);R(s,X,.12,.16,M-.10,H-.14,0x7d5a3e,.02,.02)
    for x in(.62,1.42):s.add(s.mask(arch(x-.32,.40,x+.32,H-.34,.52)),0x4a525e,.03,.02);s.add(s.mask(arch(x-.26,.46,x+.26,H-.42,.44)),0x26344c,-.06,.02);s.line([(x,.48),(x,H-.48)],.040,0x8a94a2,.05,1,.02);[s.line([(x-.24,y),(x+.24,y)],.034,0x8a94a2,.04,1,.02) for y in(.95,1.45,1.95)]
    Y=lambda x:T-x;R(s,Y,.05,.08,M-.03,H-.06,0x7d2f23,.03,.02);R(s,Y,.12,.16,M-.10,H-.14,0x9a3d2c,.02,.02);R(s,Y,.26,.92,1.92,H-.30,0xe2d3ac,-.03,.02)
    for i in range(1,11):s.line([(Y(.26+i*.151),.94),(Y(.26+i*.151),H-.32)],.028,0x6d2a1f,.03,1,.015)
    for y in(1.06,1.16,1.26,1.80,1.90,2.00,H-.60,H-.50,H-.40):s.line([(Y(.28),y),(Y(1.90),y)],.024,0x6d2a1f,.03,1,.015)
    R(s,Y,.26,.24,1.92,.78,0x3f6a5c,.02,.02);[s.disc(Y(.52+i*.285),.51,.085,BR,.02,.03) for i in range(5)]
    seam(s,0x0b0809,.045);cy=1.56
    s.disc(M,cy,.80,0x15110f,.04,.02);s.disc(M,cy,.755,0x8a6a34,.02,.04);s.disc(M,cy,.66,0x15110f,-.02,.02);s.add(s.mask([(M,cy-.64)]+[(M-.64*math.cos(t),cy+.64*math.sin(t)) for t in np.linspace(-math.pi/2,math.pi/2,30)]),0x4a5666,.02,.02);s.add(s.mask([(M,cy-.64)]+[(M+.64*math.cos(t),cy+.64*math.sin(t)) for t in np.linspace(-math.pi/2,math.pi/2,30)]),0x8a3426,.02,.02)
    for d,c,k in((-.26,0xd6dce4,'w'),(.26,0xe8e2d2,'k')):
        x=M+d;s.line([(x,cy-.50),(x,cy+.22)],.075,0x15110f,.02,1,.02);s.line([(x,cy-.49),(x,cy+.22)],.045,0x6d4a30 if k=='w' else 0xb23a2c,.02,1,.03);s.add(s.mask([(x-.085,cy+.20),(x,cy+.56),(x+.085,cy+.20),(x,cy+.12)]),0x15110f,.02,.01);s.add(s.mask([(x-.062,cy+.21),(x,cy+.52),(x+.062,cy+.21),(x,cy+.15)]),c,.03,.03)
        if k=='k':s.add(s.mask([(x-.09,cy+.02),(x+.09,cy+.02),(x+.03,cy+.17),(x-.03,cy+.17)]),0xd0402e,.02,.02)
        else:s.box(x-.10,cy+.11,x+.10,cy+.16,ST,.03,.02)
    s.line([(M,cy-.50),(M,cy+.22)],.055,0x0d0b0a,-.05,1,.02);s.add(s.mask([(M-.062,cy+.21),(M,cy+.52),(M+.062,cy+.21),(M,cy+.15)]),0x0d0b0a,-.05,.02)
    for i in range(12):a=i*math.pi/6;s.disc(M+.71*math.cos(a),cy+.71*math.sin(a),.030,0xe0c070,.02,.02)
    s.dirt(.18,2.6,4);save(s,'hando03',sat=.94,mean=86,con=1.11)
ALL=dict(hando01=gate,hando02=broken,hando03=twin)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board(list(ALL),'/tmp/w/r17/sheets/doors6.jpg',cols=2)
