"""재판관 동작. 종이로 접은 거인: 몸은 느리고 무겁게 뜸을 들이고, 의사봉은 한순간에 떨어진다. 겹옷 단은 늘 한 박자 늦게 서걱거리고, 깨진 후광은 판결 때만 펼쳐진다.
의사봉 길은 보기와 상관없이 카드 평면의 자리로 적는다: hR=(무게, x, y) 손잡이 자리(m), gA 자루가 가리키는 각도(도), sl 쥔 자리를 자루를 따라 옮긴 길이(m). 원화를 바꿔도 의사봉은 끊기지 않는다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
HIT=.86;REL=.98
VIS=dict(S=[1],SP=[2],SA=[3],S7=[4],F=[5,9],FA=[5,10],B=[6,8,11],BA=[6,8,12],BW=[6,8,15],B2=[6,7,13,14])
NB=[6,8]      # 뒷모습에서 의사봉만 끈 것
Z0={k:0 for k in ['x','y','tiR','tiL','hips','spine','chest','neck','head','halo','haL','haR','armR','foreR','handR','wpn','armL','foreL','handL','sk']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));O0={**Z0,**F0}
class JK(Kin):
    """의사봉은 쥔 자리를 자루를 따라 옮길 수 있다"""
    def solve(s,v,c):
        Lq,Lp,W,P=super().solve(v,c);a=float(np.ravel(c.get('sl',0.))[0])
        w=np.ravel(c.get('wF',0.))
        if w[0]>.5:Lq['wpn']=W['handR'].T@Rz(w[1]);Lp['wpn']=W['handR'].T@(np.array([w[2],w[3],0.])-P['handR']);W['wpn']=W['handR']@Lq['wpn'];P['wpn']=P['handR']+W['handR']@Lp['wpn']
        if a:u=s.R.T['wpn']-s.R.J['wpn'];u=u/np.linalg.norm(u);d=Lq['wpn']@(u*a);Lp['wpn']=Lp['wpn']+d;P['wpn']=P['wpn']+W['handR']@d
        return Lq,Lp,W,P
class JH(Hum):
    def __init__(s,K,sag):
        super().__init__(K,sag);J,T=K.R.J['wpn'],K.R.T['wpn'];s.g0=math.atan2(T[1]-J[1],T[0]-J[0])
    def legs(s,v,c):
        c=super().legs(v,c);g=float(np.ravel(c.pop('gA',[1e9]))[0]);h=c.pop('hR',None);W0,P0=s.base(v);b0=zang(W0['wpn'])+s.g0
        if v[0]=='B' and h is not None and g<1e8:c['wF']=np.array([1.,g-deg(s.g0),h[1],h[2]])
        if h is not None and h[0]>.001:
            r=max(-75.,min(75.,.7*deg(wrap(rad(g)-b0)))) if g<1e8 else 0.;r+=float(np.ravel(c.pop('hr',0.))[0]);q=P0['wpn'][:2]-P0['handR'][:2];t=np.array(h[1:3])-R2(rad(r))@q-P0['handR'][:2];_,_,W,P=s.K.solve(v,c);s.chain(v,c,'aR',t,r,float(h[0]),W,P)
        c.pop('hr',0)
        if g<1e8:
            _,_,W,P=s.K.solve(v,c);q=np.atleast_1d(np.asarray(c.get('wpn',0.),float)).copy();q[0]+=deg(wrap(rad(g)-zang(W['wpn'])-s.g0));c['wpn']=q
        return c
# 원화의 디딘 자리를 게임에서 서는 자세로 모은다(뒷발은 발끝 디딤 → 발바닥을 붙임)
WB=dict(S=dict(footR=(.24,-.035,52,0),footL=(-.14,0,0,0)))
def gav(*K):
    """의사봉 길: (시각, x, y, 각도[, 쥔 자리])"""
    return [(k[0],dict(hR=(1.,k[1],k[2]),gA=k[3],sl=k[4] if len(k)>4 else 0.)) for k in K]
def even(K):
    """한 묶음의 열쇠마다 값의 개수를 맞춘다(각도 하나만 적은 곳은 나머지를 0 으로)"""
    if not K:return K
    n={}
    for _,d in K:
        for k,x in d.items():n[k]=max(n.get(k,1),np.size(x))
    return [(t,{k:tuple(np.r_[np.ravel(x),np.zeros(n[k]-np.size(x))]) for k,x in d.items()}) for t,d in K]
def play(H,segs,parts,common=None,extra=None):return clip(H,segs,even(common),[even(p) for p in parts],WB,extra)
G0=(-.345,.994,15.7)      # 옆 서기의 의사봉
# ================= 서 있기: 6초 고리. 겹옷이 숨으로 부풀고, 고개가 피고석을 훑고, 후광이 느리게 돈다 =================
TI=5.6
def idle(H,v):
    S=v=='S'
    def f(t,i):
        a=PI2*t/TI;b=2*a;s=1. if S else .55
        c=dict(y=-.016+.014*S_(b-1.2),x=.012*S_(a)*(1 if S else 1.4),hips=.6*S_(a-.2)*s,spine=.9*S_(b-1.5)*s,chest=1.3*S_(b-1.9)*s+.7*S_(a-.5),neck=-.5*S_(b-2.1),head=2.4*S_(a-1.3)-.8*S_(b-2.3),halo=1.8*S_(a-1.8)-1.2*S_(b-2.6),haL=.9*S_(b-3.),haR=-.9*S_(b-3.2),
            armR=-1.1*S_(b-2.)-1.*S_(a-.8),foreR=-1.2*S_(b-2.5)-1.*S_(a-1.3),handR=-1.*S_(b-3.),wpn=1.6*S_(a-2.4)+1.*S_(b-3.2),tiR=1.*S_(b-2.)+.8*S_(a-.8),tiL=-1.*S_(b-2.1)+.8*S_(a-.9),armL=1.6*S_(b-2.1)-1.8*S_(a-.9),foreL=2.4*S_(b-2.6)-2.2*S_(a-1.5),handL=5*S_(b-3.1)-3*S_(a-2.1),sk=.5*S_(a-1.))
        return H.legs(v,add(c,WB.get(v,{})))
    return f
# ================= 걷기: 큰 몸을 좌우로 실으며 한 발씩 눌러 디딘다. 의사봉 머리가 걸음마다 묵직하게 처진다 =================
TW,VW=1.24,1.22
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86;up=dict(cR=.62,cL=-.56,yR=-.03,yL=.0) if side else {};w=walk(H,v,TW,A,side,.17 if side else .28,.038 if side else .058,1.1 if side else 2.2,up)
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i)
        if side:c['footR']=tuple(np.array(c['footR'],float)[:3]+np.array([0,0,52.]))
        q=dict(hips=(-4+2.2*S_(b-.9)) if side else 6.4*S_(a-.3),spine=-2 if side else -3.4*S_(a-.3),chest=(-4-2.8*S_(b-1.5)) if side else -7.6*S_(a-.6),neck=2 if side else 0,head=(6+2.6*S_(b-1.9)) if side else 5.*S_(a-1.),halo=(2+2.4*S_(b-2.3)) if side else 3.*S_(a-1.4),haL=1.2*S_(b-2.6),haR=-1.2*S_(b-2.8),
            armR=(-6*C_(a-.35)) if side else 6*S_(a-.4),foreR=(2-4*C_(a-1.0)) if side else 5*S_(a-.9),handR=(-3*C_(a-1.6)) if side else 3*S_(a-1.5),wpn=(-2+3.*S_(b-1.6)) if side else (3.4*S_(b-1.5)+2.*S_(a-2.1)),
            tiR=2*S_(b-1.2) if side else 4.6*S_(b-1.2)+2.6*S_(a-.4),tiL=-2*S_(b-1.2) if side else -4.6*S_(b-1.2)+2.6*S_(a-.4),armL=(3+13*C_(a-.35)) if side else 9*S_(a-.4),foreL=(4+8*C_(a-1.0)) if side else 8*S_(a-.9),handL=(8*C_(a-1.6)) if side else 8*S_(a-1.5),sk=(-1.5+3.*S_(b-1.2)) if side else 3.4*S_(a-.8))
        return H.legs(v,add(c,q))
    return f
# ================= ① 판결의 망치: 머리 위로 높이 치켜들었다가 온몸으로 내려찍는다 =================
def atk1(H,v):
    T=1.94;t1=.27;t2=.785;out=1.36
    if v=='S':
        g=gav((0,*G0),(.10,-.34,.93,6),(.20,-.44,1.28,72),(t1,-.44,1.56,112),(.38,-.40,1.90,146),(.62,-.46,2.0,162),(.72,-.46,2.02,165),(t2,-.12,1.99,100),(.825,.10,1.56,36,-.08),(.86,.15,.94,-40,-.20),(.90,.16,.97,-36,-.20),(.96,.15,.93,-40.5,-.20),(1.18,.14,.94,-40,-.20),(out,.04,1.0,-10,-.06),(1.62,-.24,1.0,18),(T,*G0))
        segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(t2,'SA',VIS['SA']),(out,'S',VIS['S'])]
        a=[(0,O0),(.10,dict(x=.02,y=-.06,hips=-3,spine=-2,chest=-5,head=2,halo=2,armL=8,foreL=6,sk=-1)),(t1,dict(x=-.04,y=-.02,hips=4,spine=3,chest=7,neck=0,head=-4,halo=-6,armL=-6,foreL=-4,handL=0,sk=2))]
        r=[(t1,dict(x=.02,y=-.06,hips=0,spine=0,chest=0,head=2,halo=0,armL=-6,foreL=-4,sk=0,footL=(0,0,0,0))),(.40,dict(x=-.05,y=.0,hips=3,spine=3,chest=6,neck=0,head=-4,halo=-6,haL=5,haR=-5,armL=10,foreL=6,handL=6,sk=2,footL=(.02,.05,6,0))),
           (.62,dict(x=-.09,y=.025,hips=5,spine=4,chest=8,neck=-1,head=-6,halo=-9,haL=9,haR=-9,armL=16,foreL=8,handL=10,sk=3,footL=(.04,.10,10,0))),(.72,dict(x=-.09,y=.03,hips=5,spine=4,chest=8,neck=-1,head=-6,halo=-9,haL=9,haR=-9,armL=17,foreL=8,handL=10,sk=3,footL=(.05,.11,10,0))),
           (t2,dict(x=.12,y=.0,hips=-6,spine=-4,chest=-8,neck=1,head=3,halo=4,haL=2,haR=-2,armL=-10,foreL=-4,handL=0,sk=-2,footL=(.14,.02,2,0)))]
        b=[(t2,dict(x=-.12,y=.12,hips=8,spine=6,chest=12,neck=-2,head=-10,halo=-6,armL=20,foreL=10,sk=4,footL=(-.20,.05,6,0),footR=(-.12,0,0,0))),(.825,dict(x=-.05,y=.06,hips=4,spine=3,chest=6,neck=0,head=-4,halo=-8,armL=12,foreL=6,sk=3)),
           (.86,dict(x=.02,y=-.06,hips=-4,spine=-3,chest=-5,neck=1,head=6,halo=6,haL=-4,haR=4,armL=-6,foreL=-6,handL=-8,sk=-3,footL=(-.13,0,0,0),footR=(-.15,0,0,0))),(.96,dict(x=.03,y=-.075,hips=-5,spine=-4,chest=-6,neck=1,head=7,halo=9,haL=-6,haR=6,armL=-9,foreL=-9,handL=-10,sk=-3,footL=(-.13,0,0,0),footR=(-.15,0,0,0))),
           (1.18,dict(x=.02,y=-.06,hips=-4,spine=-3,chest=-4,neck=0,head=3,halo=4,haL=-2,haR=2,armL=-5,foreL=-5,handL=-4,sk=-1,footL=(-.13,0,0,0),footR=(-.15,0,0,0))),(out,dict(x=-.03,y=.03,hips=4,spine=3,chest=6,neck=-1,head=-5,halo=0,haL=0,haR=0,armL=4,foreL=4,sk=2,footL=(-.10,.02,2,0),footR=(-.10,0,0,0)))]
        c=[(out,dict(x=.04,y=-.09,hips=-6,spine=-4,chest=-7,neck=0,head=3,halo=3,haL=0,haR=0,armL=8,foreL=10,sk=-2,footL=(.0,0,0,0),footR=(-.04,0,0,0))),(1.62,dict(x=.02,y=-.03,hips=1.5,spine=1,chest=2,neck=-1,head=-2,halo=-3,armL=-2,foreL=-2,handL=-4,sk=1,footL=(.02,.04,4,0),footR=(0,0,0,0))),(T,O0)]
        return T,segs,play(H,segs,[a,r,b,c],g),dict(snap=.72,hit=HIT)
    if v=='F':      # 앞: 어깨 너머로 치켜든 원화(SP)를 거쳐, 보는 쪽으로 몸을 던지며 내려찍는다
        g=gav((0,*GF),(.10,-.34,.88,-5),(.20,-.44,1.28,66),(t1,-.44,1.58,110),(.38,-.38,1.92,138),(.62,-.40,2.02,150),(.72,-.40,2.04,152),(t2,-.30,1.96,96),(.825,-.27,1.36,-8),(.86,-.20,.70,-68),(.90,-.20,.74,-64),(.96,-.20,.69,-68.5),(1.18,-.20,.70,-68),(out,-.26,.90,-30),(1.62,-.34,.96,4),(T,*GF))
        segs=[(0,'F',VIS['F']),(t1,'SP',VIS['SP']),(t2,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,O0),(.10,dict(y=-.06,hips=1,chest=-1,head=2,halo=2,armL=6,foreL=4,sk=-1)),(t1,dict(x=.02,y=-.01,hips=-1,chest=3,head=-3,halo=-5,armL=-8,foreL=-6,sk=1))]
        r=[(t1,dict(x=.0,y=-.05,chest=0,head=2,halo=0,armL=-10,foreL=-6)),(.40,dict(x=-.02,y=.02,hips=2,spine=2,chest=4,head=-4,halo=-6,haL=5,haR=-5,armL=6,foreL=6,handL=6,sk=2)),(.62,dict(x=-.04,y=.05,hips=3,spine=3,chest=6,head=-6,halo=-9,haL=9,haR=-9,armL=14,foreL=8,handL=10,sk=2,footL=(.02,.06,8,0))),
           (.72,dict(x=-.04,y=.055,hips=3,spine=3,chest=6,head=-6,halo=-9,haL=9,haR=-9,armL=15,foreL=8,handL=10,sk=2,footL=(.03,.07,8,0))),(t2,dict(x=.0,y=.02,hips=-2,spine=-1,chest=-3,head=1,halo=3,haL=2,haR=-2,armL=-6,foreL=-4,sk=-1))]
        b=[(t2,dict(x=.0,y=.06,hips=2,spine=(2,0,-6),chest=(2,0,-8),armR=(0,0,14),head=-4,halo=(-4,0,12),hal=(0,.02),armL=16,foreL=10,sk=2)),(.825,dict(y=.0,head=-2,halo=(-6,0,-10),hal=(0,-.05),armL=10,foreL=8,sk=2,spine=(0,0,5),chest=(0,0,8),armR=(0,0,-13))),
           (.86,dict(y=-.14,head=(3,0,-10),halo=(6,0,-28),hal=(0,-.21),haL=-4,haR=4,armL=-8,foreL=-8,handL=-10,sk=(-1,0,6),spine=(-1,0,13),chest=(-2,0,21),armR=(0,0,-34),footL=(.0,0,0,.10),footR=(0,0,0,-.05))),(.96,dict(y=-.17,head=(4,0,-12),halo=(9,0,-31),hal=(0,-.23),haL=-6,haR=6,armL=-12,foreL=-10,handL=-12,sk=(-1,0,8),spine=(-1,0,15),chest=(-3,0,23),armR=(0,0,-38),footL=(.0,0,0,.10),footR=(0,0,0,-.05))),
           (1.18,dict(y=-.14,head=(1,0,-9),halo=(4,0,-26),hal=(0,-.20),haL=-2,haR=2,armL=-7,foreL=-6,handL=-5,sk=(0,0,6),spine=(0,0,12),chest=(-1,0,19),armR=(0,0,-31),footL=(.0,0,0,.10),footR=(0,0,0,-.05))),(out,dict(y=-.05,head=(0,0,-3),halo=(0,0,-8),hal=(0,-.06),haL=0,haR=0,armL=2,foreL=2,sk=0,spine=(0,0,4),chest=(0,0,6),armR=(0,0,-10),footL=(0,.02,0,.04),footR=(0,0,0,0)))]
        c=[(out,dict(y=-.07,hips=0,spine=(0,0,4),chest=(0,0,6),armR=(0,0,-10),head=(2,0,-3),halo=(3,0,-8),hal=(0,-.06),armL=8,foreL=8,sk=0)),(1.62,dict(y=-.03,chest=1,head=-1.5,halo=-3,armL=-2,foreL=-2,handL=-4,sk=.5)),(T,O0)]
        return T,segs,play(H,segs,[a,r,b,c],g),dict(snap=.72,hit=HIT)
    # 뒤: 오른쪽 어깨 위로 치켜들었다가 몸 너머 오른쪽 앞으로 내려찍는다. 등은 화면 안쪽으로 접힌다
    g=gav((0,*GB),(.10,.26,.90,158,-.10),(.20,.46,1.08,122,-.22),(.30,.62,1.44,93,-.12),(.40,.62,1.86,97),(.62,.62,1.96,108),(.72,.62,1.98,111),(t2,.58,1.92,70),(.825,.34,1.46,24,-.20),(.86,.31,.93,-14,-.26),(.90,.31,.96,-11,-.26),(.96,.31,.92,-14.5,-.26),(1.18,.31,.93,-14,-.26),(1.25,.13,1.0,-60,-.44),(1.30,.03,.95,-86,-.50),(out,.05,.97,-104,-.48),(out+.001,.05,.97,256,-.48),(1.46,.12,.98,226,-.38),(1.57,.20,.98,192,-.14),(1.74,.22,.94,169),(T,*GB))
    segs=[(0,'B',VIS['B']),(.30,'B2',VIS['B2']),(.80,'BA',VIS['BA']),(1.29,'BA',NB),(out,'B',NB),(1.56,'B',VIS['B'])]
    a=[(0,O0),(.10,dict(y=-.06,chest=1.5,head=-1.5,halo=2,tiL=4,tiR=-3,sk=1)),(.20,dict(y=-.04,chest=-1,head=1,halo=-3,tiL=-4,tiR=10,sk=-1)),(.30,dict(y=-.01,hips=1,spine=1,chest=1,head=0,halo=-4,tiL=-6,tiR=26,sk=0))]
    r=[(.30,dict(y=-.01,hips=1,spine=1,chest=1,head=0,halo=-4,tiL=-6,sk=0)),(.42,dict(x=-.02,y=.03,hips=2,spine=2,chest=4,head=-3,halo=-6,haL=5,haR=-5,tiL=-8,sk=2)),(.62,dict(x=-.03,y=.055,hips=3,spine=(3,0,3),chest=(6,0,6),head=(-4,0,4),halo=-9,haL=9,haR=-9,tiL=-12,sk=2,footR=(.02,.05,0,-.06))),
       (.72,dict(x=-.03,y=.06,hips=3,spine=(3,0,3),chest=(6,0,6),head=(-4,0,4),halo=-9,haL=9,haR=-9,tiL=-12,sk=2,footR=(.02,.05,0,-.06))),(.80,dict(x=.0,y=.0,hips=-1,spine=(-2,0,-5),chest=(-4,0,-8),head=(0,0,-4),halo=2,haL=3,haR=-3,tiL=2,sk=-1,footR=(0,0,0,.04)))]
    b=[(.80,dict(x=.0,y=.01,hips=-1,spine=(-2,0,-5),chest=(-4,0,-8),head=(0,0,-4),halo=-2,tiL=6,tiR=22,sk=-1)),(.86,dict(x=.04,y=-.15,hips=-3,spine=(-4,0,-13),chest=(-7,0,-21),head=(-3,0,-6),halo=7,haL=-4,haR=4,tiL=-9,tiR=-12,sk=(-3,0,-6),footL=(0,0,0,.10),footR=(0,0,0,-.04))),
       (.96,dict(x=.045,y=-.185,hips=-4,spine=(-5,0,-15),chest=(-8,0,-24),head=(-3,0,-8),halo=10,haL=-6,haR=6,tiL=-13,tiR=-17,sk=(-3,0,-8),footL=(0,0,0,.10),footR=(0,0,0,-.04))),(1.18,dict(x=.03,y=-.15,hips=-2,spine=(-3,0,-12),chest=(-5,0,-19),head=(-1,0,-6),halo=4,haL=-2,haR=2,tiL=-7,tiR=-10,sk=(-1,0,-6),footL=(0,0,0,.10),footR=(0,0,0,-.04))),
       (out,dict(x=.0,y=-.06,hips=0,spine=(0,0,-4),chest=(0,0,-6),head=(0,0,-2),halo=0,haL=0,haR=0,tiL=2,tiR=0,sk=0,footL=(0,.02,0,.04),footR=(0,0,0,0)))]
    c=[(out,dict(y=-.07,spine=(0,0,-4),chest=(0,0,-6),head=(1,0,-2),halo=3,tiL=4,tiR=-4,sk=0)),(1.62,dict(y=-.03,chest=-1,head=1,halo=-3,tiL=-3,tiR=3,sk=-.5)),(T,O0)]
    return T,segs,play(H,segs,[a,r,b,b,c,c],g),dict(snap=.72,hit=HIT)
GF=(-.344,.938,2.1);GB=(.218,.937,168.2)      # 앞·뒤로 서 있을 때의 의사봉
def mix(p,*K):
    """몸 열쇠에 의사봉 길을 끼워 넣는다(원화마다 다른 길일 때)"""
    return sorted([*p,*gav(*K)],key=lambda q:q[0])
# ================= ② 가로 후려치기: 의사봉 머리를 뒤 바닥에 끌어 두고 몸을 비틀었다가, 무릎 높이로 쓸어 올린다 =================
def atk2(H,v):
    T=1.98;t2=.775;out=1.34
    if v=='S':
        g=gav((0,*G0),(.12,-.33,1.0,24),(.22,-.42,1.06,-42,-.22),(.31,-.55,1.10,-112,-.40),(.42,-.71,.97,-144,-.26),(.66,-.78,.94,-149,-.22),(.72,-.78,.95,-148,-.22),(t2,-.46,1.07,-116,-.44),(.82,-.18,1.02,-78,-.38),(.86,.04,.97,-41,-.17),(.90,.17,1.0,-8,-.05),(.95,.20,1.06,13),(1.04,.16,1.11,22),(1.18,.12,1.09,19),(out,-.02,1.02,14),(1.62,-.28,1.0,18),(T,*G0))
        segs=[(0,'S',VIS['S']),(t2,'S7',VIS['S7']),(out,'S',VIS['S'])]
        a=[(0,O0),(.12,dict(x=.03,y=-.03,hips=-1,spine=-1,chest=-2,head=2,halo=1,armL=-6,foreL=-4,sk=-1)),(.31,dict(x=-.08,y=-.10,hips=5,spine=4,chest=6,neck=-2,head=-7,halo=-3,armL=-14,foreL=-10,handL=6,sk=3,footL=(.10,.03,4,0))),
           (.46,dict(x=-.13,y=-.15,hips=8,spine=5,chest=9,neck=-3,head=-12,halo=-6,haL=3,haR=-3,armL=-18,foreL=-12,handL=8,sk=4,footL=(.16,0,0,0))),(.68,dict(x=-.15,y=-.165,hips=9,spine=6,chest=10,neck=-3,head=-13,halo=-7,haL=4,haR=-4,armL=-20,foreL=-12,handL=8,sk=4,footL=(.17,0,0,0))),
           (.72,dict(x=-.14,y=-.16,hips=8,spine=5,chest=9,neck=-3,head=-12,halo=-7,haL=4,haR=-4,armL=-20,foreL=-12,handL=8,sk=4,footL=(.17,0,0,0))),(t2,dict(x=.04,y=-.09,hips=-3,spine=-2,chest=-4,neck=0,head=0,halo=2,haL=0,haR=0,armL=8,foreL=4,handL=0,sk=-3,footL=(.20,0,0,0)))]
        b=[(t2,dict(x=-.16,y=-.02,hips=5,spine=4,chest=8,neck=-1,head=-4,halo=-10,hal=(.02,-.07),armL=-16,foreL=-8,sk=5,footL=(-.16,.03,4,0),footR=(-.12,0,0,0))),(.82,dict(x=-.06,y=-.03,hips=1,spine=1,chest=2,neck=0,head=-1,halo=-9,hal=(.01,-.03),armL=0,foreL=0,sk=5,footL=(-.06,0,0,0),footR=(-.12,0,0,0))),
           (.86,dict(x=.04,y=-.04,hips=-4,spine=-3,chest=-6,neck=1,head=6,halo=-2,hal=(0,0),haL=-3,haR=3,armL=22,foreL=14,handL=10,sk=1,footL=(0,0,0,0),footR=(-.12,0,0,0))),(.94,dict(x=.08,y=-.045,hips=-6,spine=-4,chest=-8,neck=1,head=9,halo=8,haL=-5,haR=5,armL=32,foreL=20,handL=14,sk=-5,footL=(0,0,0,0),footR=(-.12,0,0,0))),
           (1.14,dict(x=.06,y=-.035,hips=-5,spine=-3,chest=-6,neck=1,head=6,halo=5,haL=-3,haR=3,armL=26,foreL=16,handL=8,sk=-3,footL=(0,0,0,0),footR=(-.12,0,0,0))),(out,dict(x=.0,y=-.01,hips=0,spine=0,chest=0,neck=0,head=0,halo=0,haL=0,haR=0,armL=8,foreL=6,handL=2,sk=0,footL=(-.02,.02,3,0),footR=(-.08,0,0,0)))]
        c=[(out,dict(x=.10,y=-.05,hips=-4,spine=-3,chest=-5,neck=0,head=4,halo=3,armL=10,foreL=10,sk=-2,footL=(.08,.02,2,0))),(1.62,dict(x=.02,y=-.03,hips=1.5,spine=1,chest=2,neck=-1,head=-2,halo=-3,armL=-2,foreL=-2,handL=-4,sk=1,footL=(.02,.03,4,0))),(T,O0)]
        return T,segs,play(H,segs,[a,b,c],g),dict(snap=.72,hit=HIT)
    if v=='F':      # 앞: 보는 이의 왼쪽 바닥에 끌어 두었다가, 무릎 높이로 앞을 쓸고 오른쪽으로 빠진다
        segs=[(0,'F',VIS['F']),(t2,'FA',VIS['FA']),(.915,'F',VIS['F'])]
        a=[(0,O0),(.12,dict(x=.02,y=-.03,chest=-1,head=2,halo=1,armL=-6,foreL=-4,sk=-1)),(.31,dict(x=-.05,y=-.09,hips=2,spine=2,chest=4,head=-3,halo=-3,armL=-10,foreL=-6,sk=2)),(.46,dict(x=-.09,y=-.135,hips=4,spine=3,chest=7,neck=-1,head=-8,halo=-6,haL=3,haR=-3,armL=-14,foreL=-10,handL=8,sk=3,footL=(.05,0,0,0))),(.68,dict(x=-.10,y=-.15,hips=5,spine=3,chest=8,neck=-1,head=-10,halo=-7,haL=4,haR=-4,armL=-15,foreL=-10,handL=8,sk=3,footL=(.05,0,0,0))),
           (.72,dict(x=-.10,y=-.145,hips=5,spine=3,chest=7,neck=-1,head=-9,halo=-7,haL=4,haR=-4,armL=-15,foreL=-10,handL=8,sk=3,footL=(.05,0,0,0))),(t2,dict(x=-.02,y=-.10,hips=0,spine=0,chest=0,head=-1,halo=2,haL=0,haR=0,armL=2,foreL=2,sk=-2,footL=(.05,0,0,0)))]
        a=mix(a,(0,*GF),(.12,-.34,.99,14),(.20,-.42,1.06,-38,-.22),(.27,-.50,1.10,-92,-.42),(.34,-.60,1.04,-132,-.30),(.44,-.68,.97,-147,-.22),(.66,-.73,.95,-148,-.22),(.72,-.73,.96,-147,-.22),(t2,-.52,1.05,-116,-.42))
        b=mix([(t2,dict(x=-.04,y=-.08,hips=1,spine=(1,0,4),chest=(2,0,6),armR=(0,0,-10),head=(-2,0,-3),halo=(-4,0,-8),hal=(0,-.05),armL=4,sk=3)),(.86,dict(x=.05,y=-.12,hips=-3,spine=(-2,0,10),chest=(-4,0,15),armR=(0,0,-25),head=(3,0,-8),halo=(3,0,-20),hal=(0,-.15),haL=-3,haR=3,armL=18,foreL=10,handL=8,sk=-1,footL=(0,0,0,.08))),(.915,dict(x=.08,y=-.12,hips=-4,spine=(-3,0,9),chest=(-6,0,13),armR=(0,0,-22),head=(5,0,-7),halo=(7,0,-18),hal=(0,-.13),haL=-5,haR=5,armL=26,foreL=14,handL=12,sk=-4,footL=(0,0,0,.08)))],
            (t2,-.50,.96,-122),(.815,-.30,.92,-98),(.86,-.12,.80,-60),(.915,.0,.86,-22))
        c=mix([(.915,dict(x=.08,y=-.11,hips=-4,spine=(-3,0,8),chest=(-6,0,12),armR=(0,0,-20),head=(5,0,-7),halo=(7,0,-17),hal=(0,-.12),haL=-5,haR=5,armL=26,foreL=14,handL=12,sk=-4,footL=(0,0,0,.08))),(1.0,dict(x=.10,y=-.09,hips=-5,spine=(-3,0,6),chest=(-7,0,9),armR=(0,0,-15),head=(7,0,-5),halo=(8,0,-12),hal=(0,-.08),haL=-4,haR=4,armL=30,foreL=16,handL=12,sk=-4,footL=(0,0,0,.06))),
             (1.16,dict(x=.08,y=-.08,hips=-4,spine=(-2,0,5),chest=(-5,0,7),armR=(0,0,-12),head=(5,0,-4),halo=(5,0,-9),hal=(0,-.06),haL=-2,haR=2,armL=24,foreL=12,handL=8,sk=-2,footL=(0,0,0,.05))),(1.60,dict(x=.01,y=-.035,hips=1,spine=(1,0,0),chest=(1.5,0,0),armR=(0,0,0),head=(-2,0,0),halo=(-3,0,0),hal=(0,0),haL=0,haR=0,armL=-2,foreL=-2,handL=-4,sk=1,footL=(0,.03,0,0))),(T,O0)],
            (.915,-.10,.88,-18),(.96,-.06,.98,8),(1.05,-.08,1.04,18),(1.18,-.12,1.03,15),(1.40,-.26,.98,6),(1.62,-.34,.96,5),(T,*GF))
        return T,segs,play(H,segs,[a,b,c]),dict(snap=.72,hit=HIT)
    # 뒤: 의사봉이 몸 너머 아래로 돌아 오른쪽 바닥에 끌리고, 같은 길로 되돌아 왼쪽 앞을 쓸어 낸다(몸에 가린 사이에 그림을 바꾸므로 끊겨 보이지 않는다)
    segs=[(0,'B',VIS['B']),(.08,'B',NB),(.19,'BA',NB),(.24,'BA',VIS['BA']),(.29,'BW',VIS['BW']),(t2,'BA',VIS['BA']),(.795,'BA',NB),(.825,'B',NB),(.845,'B',VIS['B'])]
    a=mix([(0,O0),(.12,dict(x=.0,y=-.03,chest=1,head=-1,halo=1,sk=1)),(.19,dict(x=.02,y=-.05,hips=-1,chest=-1,head=2,halo=0,tiR=4,sk=0))],(0,*GB),(.08,.20,.98,190,-.14),(.14,.17,.98,222,-.40),(.19,.15,.96,247,-.48))
    a1=mix([(.19,dict(x=.02,y=-.05,hips=-1,chest=-1,head=2,halo=0,tiR=4,sk=0)),(.29,dict(x=.05,y=-.085,hips=-2,spine=-2,chest=-4,head=4,halo=3,tiR=10,tiL=-3,sk=-2))],(.19,.16,.96,-66,-.48),(.24,.28,1.0,-52,-.34),(.29,.42,1.05,-36,-.12))
    a2=mix([(.29,dict(x=.05,y=-.085,hips=-2,spine=-2,chest=-4,head=4,halo=3,tiR=10,tiL=-3,sk=-2)),(.46,dict(x=.09,y=-.135,hips=-4,spine=-3,chest=-7,neck=1,head=8,halo=6,haL=3,haR=-3,tiR=14,tiL=-6,sk=-3,footR=(.05,0,0,-.05))),(.68,dict(x=.10,y=-.15,hips=-5,spine=-3,chest=-8,neck=1,head=10,halo=7,haL=4,haR=-4,tiR=15,tiL=-7,sk=-3,footR=(.05,0,0,-.05))),(.72,dict(x=.10,y=-.145,hips=-5,spine=-3,chest=-7,neck=1,head=9,halo=7,haL=4,haR=-4,tiR=15,tiL=-7,sk=-3,footR=(.05,0,0,-.05))),(t2,dict(x=.03,y=-.10,hips=0,spine=0,chest=0,head=1,halo=-2,haL=0,haR=0,tiR=4,tiL=2,sk=2,footR=(.05,0,0,-.02)))],
        (.29,.53,1.06,-34,.10),(.42,.57,1.06,-31,.12),(.66,.60,1.06,-32,.13),(.72,.60,1.06,-31.5,.13),(t2,.48,1.04,-42,-.04))
    b1=mix([(t2,dict(x=.02,y=-.09,hips=0,spine=(0,0,-4),chest=(0,0,-6),head=(1,0,-2),halo=-3,tiR=0,tiL=4,sk=3)),(.825,dict(x=.0,y=-.10,hips=2,spine=(1,0,-7),chest=(3,0,-10),head=(-1,0,-3),halo=-5,tiR=-6,tiL=8,sk=2))],(t2,.38,1.02,-50,-.24),(.80,.20,.97,-65,-.47),(.825,.14,.96,-72,-.48))
    b=mix([(.825,dict(x=-.01,y=-.10,hips=2,spine=(1,0,-7),chest=(3,0,-10),head=(-1,0,-3),halo=-5,tiR=-6,tiL=8,sk=2)),(.86,dict(x=-.06,y=-.12,hips=4,spine=(3,0,-9),chest=(6,0,-14),head=(-3,0,-4),halo=-2,haL=-3,haR=3,tiR=-10,tiL=14,sk=-1,footL=(0,0,0,.08))),(.94,dict(x=-.09,y=-.125,hips=5,spine=(4,0,-9),chest=(8,0,-14),head=(-6,0,-4),halo=6,haL=-5,haR=5,tiR=-14,tiL=18,sk=-5,footL=(0,0,0,.08))),(1.14,dict(x=-.08,y=-.10,hips=4,spine=(3,0,-7),chest=(6,0,-10),head=(-4,0,-3),halo=4,haL=-3,haR=3,tiR=-9,tiL=12,sk=-3,footL=(0,0,0,.06))),(1.60,dict(x=-.01,y=-.035,hips=-1,spine=(-1,0,0),chest=(-1.5,0,0),head=(2,0,0),halo=-3,haL=0,haR=0,tiR=2,tiL=-2,sk=1,footL=(0,.03,0,0))),(T,O0)],
        (.825,.08,.96,250,-.48),(.835,.06,.96,238,-.42),(.86,-.05,.97,190,-.05),(.92,-.10,1.04,170),(1.04,-.08,1.10,160),(1.18,-.04,1.08,162),(1.45,.14,.96,168),(T,*GB))
    return T,segs,play(H,segs,[a,a,a1,a1,a2,b1,b1,b,b]),dict(snap=.72,hit=HIT)
# ================= ③ 판결: 의사봉을 지팡이처럼 곧게 세워 들어 올리고 왼손을 뻗는다. 후광이 펼쳐지고, 자루 끝으로 땅을 찍는 순간 종이칼이 쏟아진다 =================
def cast(H,v):
    T=2.34;t1=.26;out=1.70
    if v=='S':
        g=gav((0,*G0),(.12,-.36,.98,30,-.10),(t1,-.44,1.22,72,-.34),(.42,-.50,1.56,92,-.55),(.70,-.50,1.74,94,-.55),(.88,-.50,1.80,95,-.55),(.935,-.51,1.62,93,-.55),(REL,-.54,.99,90,-.55),(1.03,-.54,1.05,91,-.55),(1.08,-.54,.99,91,-.55),(1.46,-.54,1.0,91,-.55),(out,-.46,1.05,74,-.42),(1.96,-.37,1.0,28,-.10),(T,*G0))
        segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(out,'S',VIS['S'])]
        a=[(0,O0),(.12,dict(x=.01,y=-.06,hips=-2,spine=-2,chest=-4,head=3,halo=2,armL=6,foreL=4,sk=-1)),(t1,dict(x=.0,y=-.01,hips=2,spine=2,chest=4,neck=0,head=-2,halo=-3,armL=-4,foreL=-4,sk=1))]
        r=[(t1,dict(x=.0,y=-.07,hips=-1,spine=-1,chest=-2,head=3,halo=0,armL=-22,foreL=-26,handL=-10,sk=0)),(.44,dict(x=-.03,y=.02,hips=2,spine=2,chest=4,neck=0,head=-4,halo=-4,haL=6,haR=-6,armL=12,foreL=4,handL=6,sk=1)),(.70,dict(x=-.05,y=.05,hips=3,spine=3,chest=6,neck=0,head=-6,halo=-9,haL=14,haR=-14,armL=30,foreL=12,handL=14,sk=2,footL=(.02,.02,4,0))),
           (.88,dict(x=-.055,y=.06,hips=3,spine=3,chest=7,neck=0,head=-7,halo=-11,haL=18,haR=-18,armL=36,foreL=14,handL=16,sk=2,footL=(.02,.03,5,0))),(REL,dict(x=.01,y=-.11,hips=-3,spine=-2,chest=-5,neck=1,head=6,halo=4,haL=22,haR=-22,armL=2,foreL=2,handL=-6,sk=-3,footL=(.02,0,0,0))),
           (1.08,dict(x=.012,y=-.125,hips=-3,spine=-3,chest=-6,neck=1,head=7,halo=10,haL=26,haR=-26,armL=-2,foreL=0,handL=-8,sk=-3)),(1.46,dict(x=.0,y=-.09,hips=-2,spine=-2,chest=-4,neck=0,head=4,halo=5,haL=20,haR=-20,armL=4,foreL=2,handL=2,sk=-1)),(out,dict(x=.0,y=-.04,hips=0,spine=0,chest=0,neck=0,head=0,halo=0,haL=6,haR=-6,armL=-10,foreL=-10,sk=0))]
        c=[(out,dict(x=.01,y=-.05,hips=-1,spine=-1,chest=-2,head=2,halo=2,haL=4,haR=-4,armL=-6,foreL=-6,sk=0)),(1.96,dict(x=.01,y=-.03,hips=1,spine=1,chest=1.5,head=-1.5,halo=-2,haL=0,haR=0,armL=3,foreL=3,handL=-3,sk=.5)),(T,O0)]
        def ex(t,i):
            k=smooth((t-.44)/.2)*(1-smooth((t-.90)/.04));r=smooth((t-REL)/.04)*(1-smooth((t-1.30)/.25));return dict(head=np.array([(.8*k+1.2*r)*S_(t*58)]),chest=np.array([(.4*k+.8*r)*S_(t*66+1)]),halo=np.array([(1.6*k+1.4*r)*S_(t*47)]),handL=np.array([(2.*k+1.*r)*S_(t*52+2)]))
        return T,segs,play(H,segs,[a,r,c],g,ex),dict(snap=.90,hit=REL)
    if v=='F':
        g=gav((0,*GF),(.12,-.38,.98,26,-.10),(.26,-.48,1.20,66,-.34),(.42,-.52,1.46,90,-.55),(.70,-.53,1.60,92,-.55),(.88,-.53,1.64,93,-.55),(.935,-.53,1.46,91,-.55),(REL,-.55,.99,89,-.55),(1.03,-.55,1.05,90,-.55),(1.08,-.55,.99,90,-.55),(1.46,-.55,1.0,90,-.55),(1.72,-.48,1.04,64,-.40),(1.98,-.38,.98,14,-.10),(T,*GF))
        a=[(0,O0),(.12,dict(y=-.06,chest=-1,head=2,halo=2,armL=4,foreL=4,sk=0)),(.42,dict(x=.02,y=.0,hips=-1,spine=-1,chest=-2,head=2,halo=-4,haL=6,haR=-6,armL=26,foreL=10,handL=6,sk=1)),(.70,dict(x=.03,y=.04,hips=-1,spine=-1,chest=-3,head=2,halo=-9,haL=14,haR=-14,armL=46,foreL=18,handL=14,sk=1)),(.88,dict(x=.03,y=.05,hips=-1,spine=-1,chest=-3,head=2,halo=-11,haL=18,haR=-18,armL=52,foreL=20,handL=16,sk=1)),
           (REL,dict(x=-.01,y=-.12,hips=1,spine=(1,0,5),chest=(2,0,7),armR=(0,0,-12),head=(-1,0,2),halo=(4,0,-8),hal=(0,-.05),haL=22,haR=-22,armL=16,foreL=6,handL=-6,sk=-2)),(1.08,dict(x=-.012,y=-.135,hips=1,spine=(1,0,6),chest=(2,0,8),armR=(0,0,-14),head=(-1,0,3),halo=(10,0,-9),hal=(0,-.06),haL=26,haR=-26,armL=12,foreL=4,handL=-8,sk=-2)),(1.46,dict(y=-.09,hips=0,spine=(0,0,4),chest=(0,0,5),armR=(0,0,-9),head=(0,0,1),halo=(5,0,-6),hal=(0,-.04),haL=20,haR=-20,armL=16,foreL=6,handL=2,sk=-1)),
           (1.98,dict(y=-.03,hips=0,spine=(0,0,0),chest=(1,0,0),armR=(0,0,0),head=(-1.5,0,0),halo=(-2,0,0),hal=(0,0),haL=0,haR=0,armL=-2,foreL=-2,handL=-3,sk=.5)),(T,O0)]
        segs=[(0,'F',VIS['F'])]
    else:
        segs=[(0,'B',VIS['B']),(.27,'B2',VIS['B2']),(1.66,'B',VIS['B'])];g=None
        a=mix([(0,O0),(.12,dict(y=-.06,chest=1,head=-2,halo=2,tiR=-3,sk=0)),(.27,dict(y=-.03,chest=0,head=0,halo=-1,tiR=22,tiL=-3,sk=0))],(0,*GB),(.10,.32,.98,142,-.16),(.19,.52,1.08,108,-.30),(.27,.62,1.16,87,-.40))
        r=mix([(.27,dict(y=-.03,chest=0,head=0,halo=-1,tiL=-3,sk=0)),(.44,dict(x=-.02,y=.0,hips=1,spine=1,chest=2,head=-2,halo=-4,haL=6,haR=-6,tiL=-12,sk=-1)),(.70,dict(x=-.03,y=.04,hips=1,spine=(1,0,3),chest=(3,0,5),head=(-2,0,4),halo=-9,haL=14,haR=-14,tiL=-22,sk=-1)),(.88,dict(x=-.03,y=.05,hips=1,spine=(1,0,3),chest=(3,0,6),head=(-2,0,5),halo=-11,haL=18,haR=-18,tiL=-26,sk=-1)),
             (REL,dict(x=.01,y=-.12,hips=-1,spine=(-1,0,-7),chest=(-2,0,-11),head=(1,0,-3),halo=4,haL=22,haR=-22,tiL=6,sk=2)),(1.08,dict(x=.012,y=-.135,hips=-1,spine=(-1,0,-8),chest=(-2,0,-13),head=(1,0,-4),halo=10,haL=26,haR=-26,tiL=10,sk=2)),(1.46,dict(y=-.09,hips=0,spine=(0,0,-5),chest=(0,0,-8),head=(0,0,-2),halo=5,haL=20,haR=-20,tiL=4,sk=1)),(1.66,dict(y=-.055,spine=(0,0,-2),chest=(0,0,-3),head=0,halo=0,haL=8,haR=-8,tiL=0,sk=0))],
            (.27,.62,1.16,87,-.40),(.44,.61,1.50,89,-.55),(.70,.62,1.62,88,-.55),(.88,.62,1.66,87,-.55),(.935,.63,1.46,89,-.55),(REL,.66,.99,91,-.55),(1.03,.66,1.05,90,-.55),(1.08,.66,.99,90,-.55),(1.46,.66,1.0,90,-.55),(1.66,.64,1.10,87,-.42))
        c=mix([(1.66,dict(y=-.055,spine=(0,0,-2),chest=(0,0,-3),head=0,halo=0,haL=8,haR=-8,tiR=20,tiL=0,sk=0)),(1.98,dict(y=-.03,spine=(0,0,0),chest=(-1,0,0),head=1.5,halo=-2,haL=0,haR=0,tiR=-2,tiL=2,sk=-.5)),(T,O0)],(1.66,.64,1.10,87,-.42),(1.78,.52,1.05,112,-.28),(1.94,.30,.97,150,-.10),(T,*GB))
    def ex(t,i):
        k=smooth((t-.44)/.2)*(1-smooth((t-.90)/.04));r=smooth((t-REL)/.04)*(1-smooth((t-1.30)/.25));return dict(head=np.array([(.8*k+1.2*r)*S_(t*58)]),chest=np.array([(.4*k+.8*r)*S_(t*66+1)]),halo=np.array([(1.6*k+1.4*r)*S_(t*47)]))
    return T,segs,play(H,segs,[a] if v=='F' else [a,r,c],g,ex),dict(snap=.90,hit=REL)
# ================= 맞음: 상체가 뒤로 꺾이고 의사봉이 처진다 =================
def hit(H,v):
    if v=='S':
        g=gav((0,*G0),(.05,-.40,1.02,24),(.16,-.36,.92,6),(.36,-.33,.98,13),(.64,*G0))
        a=[(0,O0),(.05,dict(x=-.08,y=-.02,hips=6.5,spine=5,chest=11,neck=3,head=15,halo=-13,haL=11,haR=-11,armL=27,foreL=15,handL=-14,tiL=-6,tiR=6,sk=-4)),(.16,dict(x=-.12,y=-.10,hips=5,spine=4,chest=6,neck=0,head=0,halo=8,haL=-5,haR=5,armL=15,foreL=20,handL=10,sk=4)),(.36,dict(x=-.03,y=-.045,hips=-1.5,spine=-1,chest=-3,neck=-1,head=-5,halo=2,armL=-3,foreL=4,handL=3,sk=1)),(.64,O0)]
        segs=[(0,'S',VIS['S'])];return .64,segs,play(H,segs,[a],g),{}
    q=1 if v=='F' else -1;g=gav((0,*(GF if q>0 else GB)),*([(.05,-.37,.95,9),(.16,-.31,.905,-6),(.36,-.33,.94,1)] if q>0 else [(.05,.25,.95,162),(.16,.20,.86,175),(.36,.22,.92,170)]),(.64,*(GF if q>0 else GB)))
    a=[(0,O0),(.05,dict(x=.045*q,y=-.02,hips=3.5*q,spine=(3*q,0,-6*q),chest=(7*q,0,-10*q),neck=q,head=(8*q,0,-7*q),halo=(-13*q,0,0),haL=11,haR=-11,armL=20,foreL=13,handL=-12,tiL=-14,tiR=14,sk=-3)),(.16,dict(x=.06*q,y=-.11,hips=2.5*q,spine=(2*q,0,4*q),chest=(3.5*q,0,6*q),neck=0,head=(q,0,4*q),halo=(8*q,0,0),haL=-5,haR=5,armL=10,foreL=15,handL=9,tiL=10,tiR=-10,sk=3)),(.36,dict(x=.012*q,y=-.045,hips=-1*q,spine=-.5*q,chest=-1.5*q,neck=0,head=-3*q,halo=2*q,armL=-2,foreL=3,handL=3,tiL=-3,tiR=3,sk=.5)),(.64,O0)]
    segs=[(0,v,VIS[v])];return .64,segs,play(H,segs,[a],g),{}
# ================= 쓰러짐: 의사봉에 기대 버티다, 무릎이 꺾이고, 접힌 몸이 풀리듯 바닥에 퍼진다. 고개가 떨어지고 후광이 기운다 =================
def death(H,v):
    SW=.62;T=3.0
    if v=='S':
        g=gav((0,*G0),(.08,-.42,1.04,26),(.30,-.30,.90,0),(.50,-.06,.92,-14),(SW,.10,.90,-24),(.80,.26,.72,-20),(1.02,.30,.74,-18),(1.40,.32,.70,-19),(1.78,.40,.44,-10),(2.08,.44,.24,-1),(2.22,.44,.27,-2.5),(T,.44,.25,-1.5))
        segs=[(0,'S',VIS['S']),(SW,'SA',VIS['SA'])]
        a=[(0,O0),(.08,dict(x=-.07,y=-.01,hips=6,spine=5,chest=11,neck=3,head=14,halo=-10,haL=8,haR=-8,armL=26,foreL=14,handL=-8,sk=-3)),(.32,dict(x=-.08,y=-.08,hips=7,spine=4,chest=7,neck=0,head=2,halo=6,haL=-4,haR=4,armL=18,foreL=20,handL=10,sk=4,footR=(-.06,0,0,0))),
           (SW,dict(x=.08,y=-.20,hips=-10,spine=-7,chest=-14,neck=-2,head=-8,halo=12,haL=0,haR=0,armL=4,foreL=8,sk=-2,footL=(.08,0,0,0)))]
        return T,segs,play(H,segs,[a,b_death()],g),{}
    if v=='F':      # 앞에서도 비스듬히 돌아 무너진다: 서서 고개만 숙이면 쓰러진 것으로 읽히지 않는다
        g=gav((0,*GF),(.08,-.40,.98,10),(.30,-.34,.86,-8),(.50,-.10,.88,-20),(SW,.06,.90,-24),(.80,.24,.72,-20),(1.02,.28,.74,-18),(1.40,.30,.70,-19),(1.78,.40,.44,-10),(2.08,.44,.24,-1),(2.22,.44,.27,-2.5),(T,.44,.25,-1.5));segs=[(0,'F',VIS['F']),(SW,'SA',VIS['SA'])]
        a=[(0,O0),(.08,dict(x=.02,y=-.02,hips=3,spine=(2,0,-5),chest=(5,0,-8),neck=1,head=(7,0,-6),halo=-10,haL=8,haR=-8,armL=22,foreL=12,handL=-8,sk=-2)),(.32,dict(x=.0,y=-.10,hips=2,spine=(1,0,3),chest=(2,0,6),head=(-2,0,4),halo=(6,0,-6),haL=-4,haR=4,armL=12,foreL=16,handL=8,sk=2)),(SW,dict(x=.08,y=-.20,hips=-6,spine=(-4,0,6),chest=(-9,0,10),neck=-1,head=(-6,0,6),halo=(10,0,-12),haL=0,haR=0,armL=-4,foreL=6,sk=-2))]
        return T,segs,play(H,segs,[a,b_death()],g),{}
    # 뒤에서도 옆으로 돌며 무너진다: 등만 숙이면 절하는 것으로 읽힌다
    g=gav((0,*GB),(.08,.26,.97,163),(.32,.20,.88,176),(.46,.18,.90,194,-.2),(SW,.14,.90,210,-.35),(SW+.001,.06,.90,-24),(.80,.24,.72,-20),(1.02,.28,.74,-18),(1.40,.30,.70,-19),(1.78,.40,.44,-10),(2.08,.44,.24,-1),(2.22,.44,.27,-2.5),(T,.44,.25,-1.5));segs=[(0,'B',VIS['B']),(SW,'SA',VIS['SA'])]
    a=[(0,O0),(.08,dict(x=-.03,y=-.02,hips=-2.5,spine=(-2,0,5),chest=(-5,0,8),head=(-6,0,6),halo=8,haL=8,haR=-8,tiL=-12,tiR=12,sk=2)),(.32,dict(x=-.03,y=-.10,hips=-2,spine=(-1,0,-3),chest=(-2,0,-6),head=(1,0,-4),halo=-6,haL=-4,haR=4,tiL=8,tiR=-8,sk=-2)),(SW,dict(x=.10,y=-.20,hips=-6,spine=(-4,0,-8),chest=(-9,0,-14),head=(-5,0,-6),halo=-9,haL=0,haR=0,tiL=0,tiR=0,sk=(3,0,14)))]
    return T,segs,play(H,segs,[a,b_death()],g),{}
def b_death(SW=.62,T=3.0,r=2):
    """의사봉에 기댄 채 무릎이 꺾이고, 버티다가, 제가 내린 판결 앞에 엎드린다: 접힌 종이가 풀리듯 겹옷이 바닥에 퍼진다"""
    e=dict(x=.10,y=-.52,hips=-18,spine=-17,chest=-25,neck=-8,head=-16,halo=30,haL=-10,haR=r,armL=96,foreL=-30,handL=-10,sk=(15,0,56))
    return [(SW,dict(x=.20,y=-.06,hips=-1,spine=-1,chest=-2,neck=0,head=-2,halo=2,armL=2,foreL=4,sk=(1,0,4))),(.80,dict(x=.08,y=-.16,hips=-4,spine=-3,chest=-6,neck=0,head=-10,halo=10,armL=-6,foreL=-4,sk=(0,0,16))),(1.02,dict(x=.05,y=-.12,hips=0,spine=0,chest=1,neck=1,head=4,halo=2,armL=0,foreL=2,sk=(0,0,14))),(1.40,dict(x=.05,y=-.15,hips=-1,spine=-1,chest=-1,neck=0,head=-2,halo=4,armL=-4,foreL=0,sk=(0,0,19))),
        (1.78,dict(x=.08,y=-.38,hips=-10,spine=-10,chest=-15,neck=-6,head=-14,halo=14,haL=-8,haR=r*.55,armL=52,foreL=-16,handL=-6,sk=(8,0,42))),(2.08,{**e,'y':-.54,'chest':-27,'halo':36}),(2.24,{**e,'y':-.51,'chest':-24,'halo':28}),(T,e)]
PROBE=[]
def all_clips(K9):
    K=JK(K9.C,[]);H=JH(K,dict(F=1,FA=1,B=-1,B2=-1,BA=-1,BW=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);PROBE.append((n+v,dur,segs,fn));c,x=bake(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
