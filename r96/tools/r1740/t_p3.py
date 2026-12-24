# 3부 바닥·벽: 되감기는 폭격 전장(참호) · 솟는 강철 성벽 · 사격장과 첫 기억의 문 · 누렇게 뜬 감시 병동 · 이주실 · 갑옷이 된 기억의 문
from tk2 import *
from t_p7 import rim,flake
from t_p6 import arch
from t_p4 import pebbles
from t_p5 import stones,runes
from d_p8 import stamp
import sys
def rivets(s,P,r=.024,c=0x8a929e,dh=.02):
    for x,y in P:s.disc(x,y,r*1.5,0x14161b,.0,.004,.5);s.disc(x,y,r,c,dh,.014)
def plates(s,xs,ys,pal,rs,gap=.026,dh=.03,bev=.03,riv=None,inset=.09):
    """강판 이어 붙이기: 판마다 색이 조금씩 다르고 모서리에 못머리"""
    for y0,y1 in zip(ys[:-1],ys[1:]):
        for x0,x1 in zip(xs[:-1],xs[1:]):
            c=np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.92,1.08),0,1);s.box(x0+gap/2,y0+gap/2,x1-gap/2,y1-gap/2,c,dh*rs.uniform(.7,1.3),bev)
            if riv:rivets(s,[(x,y) for x in(x0+inset,x1-inset) for y in(y0+inset,y1-inset)],.022,riv)
def scuff(s,n,rs,c=0xa9b0ba,l=(.15,.6),w=.010,amt=.35):
    for _ in range(n):
        x,y,a=rs.uniform(0,T),rs.uniform(0,T),rs.uniform(-.5,.5)+rs.choice((0,1.57));L=rs.uniform(*l);s.line([(x,y),(x+L*math.cos(a),y+L*math.sin(a))],w,c,0,amt)
def holes(s,n,rs,y0=.6,y1=2.4,c=0x9aa2ac):
    for _ in range(n):
        x,y,r=rs.uniform(.1,T-.1),rs.uniform(y0,y1),rs.uniform(.022,.040);s.disc(x,y,r*1.9,c,-.004,.02,.7);s.disc(x,y,r,0x0d0f13,-.03,.01)
# ── u201 ──
def d_floor():
    """폭격에 뒤집힌 흙: 마른 땅거미와 쇠 부스러기"""
    s=Surf(0x4a4032,501);ph(s,'brown_mud_03',2.25,0x75654f,.12,.9,.06);rs=np.random.RandomState(81);pebbles(s,70,rs,(0x7d735f,0x5f5647,0x90866f),(.02,.07),.028)
    s.cracks(9,31,.034,1.5,dark=.34);s.cracks(12,33,.016,.9,dark=.42)
    for _ in range(9):x,y,a=rs.uniform(.2,T-.2),rs.uniform(.2,T-.2),rs.uniform(0,3.14);l=rs.uniform(.08,.20);s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+.05*math.cos(a+1.4),y+.05*math.sin(a+1.4)),(x-l*.8*math.cos(a+.2),y-l*.8*math.sin(a+.2)),(x-.05*math.cos(a+1.2),y-.05*math.sin(a+1.2))]),int(rs.choice((0x5c5f62,0x6f4a32,0x4a4d52))),.022,.012)
    s.dirt(.26,2.4,3,color=0x2a231b);s.tone(.84+.32*fbm(1.6,6,4));return s.finish(sat=1.0,mean=94,con=1.16)
def d_wall():
    """참호 벽: 널빤지로 받친 흙, 굵은 말뚝, 위에 얹은 모래주머니 두 줄"""
    s=Surf(0x2c251d,502,wall=True);rs=np.random.RandomState(82);ph(s,'brown_mud_02',2.25,0x4d4234,.1,.9,.05)
    for j in range(7):
        y=.06+j*.29;x=-rs.uniform(0,1.2)
        while x<T:
            l=rs.uniform(1.3,2.4);a,b=max(0,x),min(T,x+l);x+=l
            if b-a>.05 and rs.rand()>.06:
                c=np.clip(rgb(int(rs.choice((0x6b563d,0x5c4933,0x776147))))*rs.uniform(.9,1.1),0,1);s.box(a+.012,y+.012+rs.uniform(-.01,.01),b-.012,y+.268,c,.045,.025)
                for _ in range(5):q=rs.uniform(a,b-.2);k=y+rs.uniform(.05,.23);s.line([(q,k),(min(b-.02,q+rs.uniform(.2,.7)),k+rs.uniform(-.012,.012))],.009,0x33271b,-.006)
    for x in(.28,1.69,3.10,4.36):s.box(x-.10,0,x+.10,2.22,0x3f3222,.10,.07);s.line([(x-.03,.05),(x-.04,2.1)],.020,0x7a6448,.004);s.disc(x,2.24,.095,0x8a7252,.10,.03)
    for j in range(2):
        for i in range(9):
            x=(i-.25*(j%2)*2)*.56;c=np.clip(rgb((0x8f8262,0x7d7154,0x9a8d6b)[(i+j)%3])*rs.uniform(.92,1.06),0,1);P=[(x+.28+.27*math.copysign(abs(math.cos(t))**.55,math.cos(t)),2.36+j*.245+.125*math.copysign(abs(math.sin(t))**.6,math.sin(t))) for t in np.linspace(0,6.2832,28,endpoint=False)];s.add(s.mask(P),c,.11,.10);s.line([(x+.08,2.36+j*.245),(x+.48,2.36+j*.245)],.010,0x5a4f38,-.004,.6)
    s.dirt(.28,2.2,4,stretch=(.8,1.7));feet(s,.34);return s.finish(sat=1.0,mean=98,con=1.15)
# ── u202 ──
STP=(0x59626f,0x525b68,0x616b78,0x4d5663)
def e_floor():
    """성벽을 떠받치는 강철 바닥: 큰 판과 가는 레일, 볼트"""
    s=Surf(0x1b1f26,511);rs=np.random.RandomState(83);plates(s,(0,1.5,3.0,4.5),(0,.9,2.25,3.6,4.5),STP,rs,riv=0x99a2af);ph(s,'metal_plate_02',2.25,0x5a6370,.0,.55,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)))
    for y in(2.25,):s.box(0,y-.13,T,y+.13,0x272c34,-.01,.02);[s.line([(0,y+q),(T,y+q)],.040,0x96a0ad,.03,1,.012) for q in(-.09,.09)]
    scuff(s,40,rs);s.dirt(.24,2.4,3,color=0x171a20);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=90,con=1.16)
def e_wall():
    """두꺼워진 성벽: 밑으로 갈수록 한 겹씩 튀어나온 장갑판과 유압 기둥"""
    s=Surf(0x1c2027,512,wall=True);rs=np.random.RandomState(84);plates(s,(0,1.125,2.25,3.375,4.5),(1.86,2.62),(0x6a7482,0x626c7a),rs,dh=.03,riv=0xa5aebb);plates(s,(0,.75,2.25,3.75,4.5),(1.02,1.86),STP,rs,dh=.07,riv=0x99a2af);plates(s,(0,1.5,3.0,4.5),(.10,1.02),(0x4a535f,0x434b57),rs,dh=.11,bev=.05,riv=0x8a94a1)
    for y in(1.02,1.86):s.box(0,y-.05,T,y+.05,0x2c323b,.13 if y<1.5 else .09,.03);s.line([(0,y+.045),(T,y+.045)],.018,0xa9b3c0,.01)
    for x in(0,2.25,4.5):a,b=max(0,x-.13),min(T,x+.13);s.box(a,.0,b,2.62,0x343b45,.15,.10);s.box(max(0,x-.05),1.10,min(T,x+.05),2.55,0xaab4c1,.05,.05);[s.box(max(0,x-.17),y,min(T,x+.17),y+.10,0x59626f,.04,.03) for y in(.30,.98,1.74,2.46)]
    for x in(1.125,3.375):s.box(x-.22,1.36,x+.22,1.50,0x0b0d11,-.05,.01);s.box(x-.16,1.405,x+.16,1.455,0xff7a50,.0,.004)
    s.box(0,2.62,T,2.80,0x39414c,.11,.04);[s.box(i*.375+.06,2.67,i*.375+.30,2.75,0x59626f,.02,.015) for i in range(12)];scuff(s,26,rs);s.dirt(.24,2.3,4,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.05,mean=96,con=1.16)
# ── u204 ──
def f_floor():
    """사격장 바닥: 갈라진 콘크리트, 지워진 줄과 총탄 자국"""
    s=Surf(0x5a5d55,521);ph(s,'concrete_floor_02',2.25,0x80847a,.05,.8,.02);rs=np.random.RandomState(85)
    for k in(0,2.25,4.5):s.line([(k,0),(k,T)],.045,0x34362f,-.02,1,.01);s.line([(0,k),(T,k)],.045,0x34362f,-.02,1,.01)
    m=np.clip((fbm(4,7,5)-.42)/.10,0,1);a=s.c.copy()
    for x in(1.125,3.375):s.box(x-.06,0,x+.06,T,0xb8b49a,.002,.004)
    s.c=a*(1-m[...,None])+s.c*m[...,None];holes(s,26,rs,.1,T-.1,0xa3a698);s.cracks(5,9,.020,1.4,dark=.40);s.dirt(.28,2.4,3,color=0x2a2c26);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=100,con=1.15)
def f_wall():
    """방어 장치의 벽: 총안마다 붉은 눈이 박힌 회녹색 강판, 탄흔"""
    s=Surf(0x23261f,522,wall=True);rs=np.random.RandomState(86);pal=(0x6c7365,0x646b5e,0x767d6e);plates(s,(0,1.125,2.25,3.375,4.5),(.30,1.16,2.44),pal,rs,dh=.04,riv=0xa0a695);s.box(0,0,T,.30,0x3f4439,.08,.04);[s.add(s.mask([(i*.45,.05),(i*.45+.20,.05),(i*.45+.36,.25),(i*.45+.16,.25)]),0xa8894a,.004,.006) for i in range(10)]
    for x in(.5625,2.8125):
        s.box(x-.40,1.42,x+.40,1.98,0x4a5044,.05,.03);s.add(s.mask([(x-.32,1.50),(x+.32,1.50),(x+.22,1.90),(x-.22,1.90)]),0x0c0e0c,-.10,.03);s.box(x-.30,1.64,x+.30,1.71,0x2b2f28,.05,.02);s.disc(x,1.72,.105,0x3a3f36,.08,.04);s.disc(x,1.72,.060,0xff5a3a,.02,.02);s.disc(x,1.72,.026,0xffd0a8,.004,.006)
    for x in(1.6875,3.9375):s.box(x-.34,1.34,x+.34,2.12,0x575d50,.03,.02);[s.box(x-.28,1.42+.14*k,x+.28,1.48+.14*k,0x23261f,-.02,.012) for k in range(5)]
    holes(s,20,rs,.5,2.3,0xa9ae9d);s.box(0,2.44,T,2.62,0x4a5044,.08,.03);s.box(0,2.62,T,2.80,0x3a3f36,.10,.03);scuff(s,18,rs);s.dirt(.26,2.3,4,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.05,mean=100,con=1.15)
# ── u205 ──
def q_floor():
    """감시 복도: 누렇게 뜬 장판과 닳은 자리, 이음매"""
    s=Surf(0x857650,531);ph(s,'old_linoleum_flooring_01',2.25,0x988860,.0,.6,.003);s.grid(1.125,pal=(0xa39367,0x8f8058),chk=True,gap=.016,dh=.004,bevel=.008,grout=.6,mask=np.full((S,S),.60,np.float32));rs=np.random.RandomState(87);s.stain(1.2,3.2,.6,0x5c4c2c,.34,3);s.stain(3.4,1.1,.5,0x5c4c2c,.28,8);scuff(s,34,rs,0x4a3f28,(.1,.5),.012,.4);flk=np.clip((fbm(1.9,37,6)-.70)/.012,0,1)[...,None];s.c=s.c*(1-flk)+rgb(0x57534a)*flk;s.h-=flk[...,0]*.012
    s.dirt(.24,2.4,3,color=0x3a3020);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=.98,mean=104,con=1.13)
def q_wall():
    """감시 병동 벽: 벗겨지는 누런 칠, 안이 보이지 않는 검은 유리 띠, 굽도리 널"""
    s=Surf(0x9a8c62,532,wall=True);ph(s,'painted_plaster_wall',2.25,0xa9996b,.05,.9,.008);s.box(0,.16,T,1.08,0x6d6a48,.004,.008);s.tone(.96+.08*fbm(14,4,3));flake(s,31,.60,0x6d675a,.18,1.06);flake(s,38,.63,0x7d7462,1.14,2.6);s.box(0,1.06,T,1.14,0x4d4a34,.02,.012);s.box(0,0,T,.17,0x3f3724,.05,.02)
    for x0,x1 in((.42,2.02),(2.48,4.08)):
        s.box(x0-.09,1.36,x1+.09,2.16,0x4f4a38,.05,.03);s.box(x0,1.45,x1,2.07,0x121412,-.05,.012);q=np.linspace(x0,x1,4);[s.box(k-.022,1.45,k+.022,2.07,0x5d573f,.05,.012) for k in q[1:-1]];s.add(s.mask([(x0+.10,1.50),(x0+.26,1.50),(x0+.56,2.03),(x0+.40,2.03)]),0x3a4038,.002,.01,.55);s.add(s.mask([(x0+.32,1.50),(x0+.37,1.50),(x0+.67,2.03),(x0+.62,2.03)]),0x3a4038,.002,.01,.5)
    for x in(2.25,4.42):s.box(x-.10,2.30,x+.10,2.42,0x5a533c,.05,.02);s.disc(x,2.36,.038,0xffc860,.01,.01)
    s.box(0,2.60,T,2.76,0x5d563c,.05,.02);s.stain(1.2,2.3,.34,0x5c4c2c,.30,9,drip=1);s.stain(3.3,2.3,.40,0x5c4c2c,.30,5,drip=1);s.cracks(3,8,.016,1.2,dark=.5);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.32);return s.finish(sat=1.0,mean=108,con=1.13)
def q_room():
    """기억의 방: 낮은 마룻널, 침대가 끌린 자국"""
    s=Surf(0x54432c,533);s.boards(.32,pal=(0x7d6542,0x705a3a,0x8a7049),gap=.018,ends=(1.2,2.6),dh=.014,grain=.25);rs=np.random.RandomState(88);scuff(s,30,rs,0x3a2c1a,(.2,.8),.012,.5);[s.line([(1.0+q,1.0),(1.3+q,3.4)],.020,0xa18a62,-.004,.7) for q in(0,1.5)];s.dirt(.26,2.4,3,color=0x2a2014);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=92,con=1.14)
# ── u206 ──
def cap(x,y0,r,y1):
    """캡슐 모양 오목한 자리(위아래가 둥글다)"""
    return [(x+r*math.cos(t),y1-r+r*math.sin(t)) for t in np.linspace(0,math.pi,18)]+[(x+r*math.cos(t),y0+r+r*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,18)]
def c_floor():
    """이주실 바닥: 흰 강판과 물길 홈, 가늘게 새는 청백색 선"""
    s=Surf(0x39434a,541);rs=np.random.RandomState(89);plates(s,(0,2.25,4.5),(0,1.125,2.25,3.375,4.5),(0x98a5ab,0x8d9aa1,0xa3b0b5),rs,gap=.030,dh=.016,bev=.03);ph(s,'metal_plate_02',2.25,0x95a2a8,.0,.45,.0,m=(np.full((S,S),.25,np.float32),(0,S,0,S)))
    for y in(1.125,3.375):s.box(0,y-.085,T,y+.085,0x2a3238,-.012,.02);s.line([(0,y),(T,y)],.030,0x8fe6f6,.002,1,.006);[s.box(.5+i*1.0,y-.085,.58+i*1.0,y+.085,0x8d9aa1,.014,.01) for i in range(4)]
    rivets(s,[(x,y) for x in(.12,2.13,2.37,4.38) for y in(.12,.98,1.27,2.13,2.37,3.23,3.52,4.38)],.020,0xc3ced2);scuff(s,22,rs,0xd2dadc);s.dirt(.20,2.4,3,color=0x46525a);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.02,mean=110,con=1.12)
def c_wall():
    """이주실 벽: 흰 강철 칸과 빈 몸이 들어갈 오목한 자리, 위로 달리는 케이블"""
    s=Surf(0x333c43,542,wall=True);rs=np.random.RandomState(90);plates(s,(0,1.125,2.25,3.375,4.5),(.24,1.24,2.20),(0xa0adb3,0x95a2a8,0xabb7bc),rs,dh=.03,bev=.035);s.box(0,0,T,.24,0x4d5a62,.07,.04);s.line([(0,.20),(T,.20)],.024,0x8fe6f6,.01)
    for x in(1.125,3.375):
        s.add(s.mask(cap(x,.30,.48,1.98)),0x6f7d85,.06,.04);s.add(s.mask(cap(x,.36,.38,1.90)),0x20282e,-.12,.05);s.disc(x,1.58,.12,0x39444b,.03,.04);s.box(x-.17,.86,x+.17,1.40,0x39444b,.03,.07);s.box(x-.05,1.10,x+.05,1.20,0x8fe6f6,.006,.01);[s.box(x+q-.055,.42,x+q+.055,.88,0x323c43,.02,.04) for q in(-.09,.09)]
        [s.box(x-.44,y,x-.36,y+.10,0xc3ced2,.05,.02) for y in(.7,1.4)];[s.box(x+.36,y,x+.44,y+.10,0xc3ced2,.05,.02) for y in(.7,1.4)]
    for x in(0,2.25,4.5):a,b=max(0,x-.12),min(T,x+.12);s.box(a,.24,b,2.20,0x7f8c93,.06,.04);s.box(max(0,x-.03),.60,min(T,x+.03),1.90,0x8fe6f6,.006,.008)
    s.box(0,2.20,T,2.66,0x2f383f,-.02,.03)
    for k,(y,r,c) in enumerate(((2.29,.050,0x1b2025),(2.40,.060,0x39454d),(2.52,.050,0x20303a),(2.61,.040,0x1b2025))):
        for q in range(6):t=-1+2*(q+.5)/6;s.box(0,y+t*r-r/6,T,y+t*r+r/6,np.clip(rgb(c)*(.7+.9*math.sqrt(max(0,1-(t-.35)**2/1.9))),0,1),0,0)
        s.add(s.mask(s.rect(0,y-r,T,y+r)),None,.06,r)
    for x in(.55,1.70,2.80,3.95):s.box(x-.05,2.21,x+.05,2.66,0xa8b4ba,.09,.03)
    s.box(0,2.66,T,2.80,0x95a2a8,.08,.03);s.dirt(.20,2.4,6,stretch=(.6,1.9),color=0x46525a);feet(s,.28);return s.finish(sat=1.04,mean=114,con=1.12)
# ── u203 ──
def g_floor():
    """기억의 문 앞: 자줏빛 도는 검은 돌, 되감긴 줄 모양의 얕은 새김"""
    s=Surf(0x2a2430,551);rs=np.random.RandomState(91);stones(s,(0x5d5365,0x554b5d,0x675c6f),rs,(1.125,1.125,1.125,1.125),gap=.034,dh=.022,bev=.04,lens=(1.1,1.9));ph(s,'marble_01',2.25,0x5d5365,.0,.5,.0,m=(np.full((S,S),.25,np.float32),(0,S,0,S)))
    s.cracks(4,12,.020,1.4,dark=.40);s.dirt(.24,2.4,3,color=0x1a161f);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.05,mean=90,con=1.16)
def g_wall():
    """상처가 갑옷이 된 벽: 겹겹이 덮인 비늘 장갑, 그 사이에 막힌 나무 문"""
    s=Surf(0x221d28,552,wall=True);rs=np.random.RandomState(92);s.box(0,0,T,.24,0x3b3343,.06,.03)
    for j in range(6,-1,-1):
        y=.20+j*.37
        for i in range(-1,8):
            x=i*.75+(.375 if j%2 else 0);c=np.clip(rgb((0x685e72,0x5d5367,0x736880)[(i+j)%3])*rs.uniform(.9,1.08),0,1);P=[(x+.02,y+.52),(x+.02,y+.16),(x+.375,y-.03),(x+.73,y+.16),(x+.73,y+.52)];s.add(s.mask(P),c,.05,.04);s.line(P[1:4],.022,0x9a8ea6,.008,1,.008);s.disc(x+.375,y+.13,.028,0xa89456,.02,.014)
    for x in(1.125,3.375):
        s.box(x-.42,.10,x+.42,1.86,0x2a2330,.05,.03);s.box(x-.34,.12,x+.34,1.78,0x4d3426,.02,.02);[s.box(x+a,b,x+a+.26,b+h,0x5f4230,.012,.02) for a in(-.30,.04) for b,h in((.22,.56),(.94,.70))];s.disc(x+.27,.86,.035,0xb99a54,.03,.02);s.box(x-.44,.52,x+.44,.66,0x7a6f86,.07,.03);s.box(x-.44,1.26,x+.44,1.40,0x7a6f86,.07,.03);s.box(x-.335,.118,x+.335,.150,0xff9a80,.004,.004);rivets(s,[(x+q,y) for q in(-.38,.38) for y in(.59,1.33)],.030,0xb8adc4)
    s.box(0,2.60,T,2.80,0x4a4154,.10,.04);runes(s,.1,T-.1,2.67,0xa98a5a,rs,h=.05,gap=.06);s.dirt(.24,2.3,4,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.06,mean=94,con=1.16)
LOOKS={'p3d':(d_floor,d_wall),'p3e':(e_floor,e_wall),'p3f':(f_floor,f_wall),'p3q':(q_floor,q_wall),'p3c':(c_floor,c_wall),'p3g':(g_floor,g_wall)}
FLOORS={'p3-room':q_room}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or ([] if '-s' in sys.argv else list(LOOKS)+list(FLOORS))
    for n in a:
        if n in LOOKS:look(n,rim(LOOKS[n][0]()),rim(LOOKS[n][1]()))
        else:stamp(n,rim(FLOORS[n]()))
    if '-s' in sys.argv:show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p3.jpg',cols=3)
