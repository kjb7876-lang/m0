"""코어 운반 집행자 동작. 코어가 늘 먼저 움직이고 몸이 끌려간다: 코어가 가라앉으면 어깨가 따라 처지고, 코어가 앞으로 쏠리면 몸이 한 박자 늦게 끌려 나가며, 들어 올릴 때는 다리와 허리까지 다 써서 치켜든다.
코어 자리는 세상 기준으로 적고(at = 미터 자리 그대로, cor = 쉬는 자리에서 옮긴 만큼) 두 팔은 손잡이에서 떨어지지 않게 저절로 풀린다(kin9.hold)."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b69']
from hum import *
import kin9
HIT=.86;REL=.98;GP={};VIS={};CO={}
O0=dict(x=0,y=0,hips=0,spine=0,chest=0,head=0,clR=0,clL=0,footR=(0,0,0,0),footL=(0,0,0,0),cor=(0,0,0,0),t_chest=(0,0,0),t_head=(0,0,0))
WID=dict(cor=4,footR=4,footL=4,t_chest=3,t_head=3,qs=3,t_k1=3,t_thR=3,t_thL=3)
# 열쇠 묶음에 한 번이라도 나온 이름은 모든 열쇠가 갖게 채운다(보기에 따라 다른 바탕값)
DEF=lambda v:dict(zR=0,zL=0,rR=0,rL=0,hR=0,hL=0,qs=(0,0,0),t_k1=(0,0,0),t_thR=(0,0,0),t_thL=(0,0,0),qu=.55,qk=1.,lim=38,ks=1.05,flR=0,flL=0,eR=.62 if v[0]=='S' else .42,eL=.62 if v[0]=='S' else .42,wd=.18)
wide=lambda n,x:tuple(np.r_[np.ravel(np.asarray(x,float)),np.zeros(4)][:WID[n]]) if n in WID else x
def E(**k):q=dict(O0);q.update(k);return {n:wide(n,x) for n,x in q.items()}
def at(v,X,Y,rot=0.,dz=0.):return (X-CO[v][0],Y-CO[v][1],rot,dz)
def full(keys,v):
    N=set().union(*[k.keys() for _,k in keys]);D=DEF(v);return [(t,{n:wide(n,k[n] if n in k else D[n]) for n in N}) for t,k in keys]
def play(H,segs,parts,extra=None,tag=''):
    f=clip(H,segs,None,[full(p,segs[i][1]) for i,p in enumerate(parts)],{},extra);return lambda t,i:kin9.hold(H,GP,segs[i][1],f(t,i),tag)
# ================= 서 있기: 5.2초 고리. 코어가 천천히 가라앉으며 앞으로 끌고, 몸이 뒤늦게 휘청였다가 끙 하고 다시 끌어올린다 =================
TI=5.2
def idle(H,v):
    S=v=='S'
    kd=[(0.,0.),(1.9,1.),(2.35,1.18),(2.75,.55),(3.1,-.28),(3.7,-.05),(4.6,.06),(TI,0.)]      # 가라앉음(1 = 다 처짐)
    kb=[(0.,0.),(.35,.04),(2.15,.86),(2.55,1.2),(2.98,.42),(3.34,-.34),(3.95,-.06),(4.8,.05),(TI,0.)]   # 몸은 .25초 늦다
    def f(t,i):
        a=PI2*t/TI;b=2*a;d=float(track(kd,t)[0]);e=float(track(kb,t)[0]);q=(S_(t*41)*.5+S_(t*57+1)*.5)*math.exp(-((t-2.62)/.22)**2)
        if S:return E(x=.010*e+.006*S_(a),y=-.010-.030*e+.006*S_(b),hips=-1.8*e,spine=-1.6*e+.5*S_(b-.8),chest=-2.6*e+.8*S_(b-1.2),head=3.0*e-1.2*S_(b-1.6)+.8*q,clR=5.*d,clL=5.*d,cor=(.032*d+.004*q,-.058*d+.008*S_(b-.5)+.004*q,-3.4*d+1.4*S_(a-1.)+1.*q,0))
        g=1. if v=='F' else -1.
        return E(x=.020*S_(a-.3),y=-.010-.026*e,hips=1.0*S_(a-.3),spine=-.4*S_(a-.4),chest=-1.2*S_(a-.8),head=1.6*S_(a-1.4)+.5*q,t_chest=(0,-.016*e+.005*S_(b-1.),0),clR=5.*d,clL=-5.*d,cor=(.034*S_(a-1.1),-.046*d+.004*q,1.8*S_(a-1.5)+.8*q,0))
    c0=f(0.,0)
    def h(t,i):   # 고리의 처음을 원화 자세와 똑같이 맞춘다
        c=f(t,i);return kin9.hold(H,GP,v,H.legs(v,{k:np.asarray(c[k],float)-np.asarray(c0[k],float) for k in c}),'idle'+v)
    return h
# ================= 걷기: 코어가 앞으로 쏠리면 넘어지지 않으려고 발이 따라 나간다. 디딜 때마다 코어가 툭 처졌다가 끌려 올라온다 =================
TW,VW=1.36,.92
def walk9(H,v):
    side=v=='S';A=VW*.88*TW*.6/2 if side else VW*TW*.6/2*.72
    up=dict(cR=.150,cL=-.170,yR=0.,yL=0.) if side else {};w=walk(H,v,TW,A,side,.13 if side else (.14 if v=='F' else .18),.030 if side else .034,1. if side else 2.0,up);g=1. if v=='F' else -1.
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i);p=(t/TW*2+.02)%1.   # 반 바퀴마다 한 번 디딘다
        dr=S_(math.pi*min(1,p/.42))**1.5 if p<.42 else -.45*S_(math.pi*(p-.42)/.58)       # 툭 처짐 → 끌려 올라옴
        if side:q=E(hips=-5+1.8*S_(b-.9),spine=-2.5+1.2*S_(b-1.3),chest=-3.5+2.4*S_(b-1.6),head=5+2.6*S_(b-2.2),clR=3+4*dr,clL=3+4*dr,cor=(.075+.022*S_(b+.2)+c['x'],-.018-.050*dr,-5-3.5*S_(b-.9),0))
        else:q=E(hips=6.2*S_(a-.3),spine=-2.8*S_(a-.35),chest=-7.4*S_(a-.62),head=5.2*S_(a-1.05),t_chest=(0,-.016*dr,0),clR=4*dr+3*S_(a-.6),clL=-4*dr+3*S_(a-.6),cor=(.062*S_(a-1.15),-.022-.046*dr,5.0*S_(a-1.5),0),**({} if v=='F' else dict(qs=(-2.,0,2.))));q['y']=c['y']-.022
        for n in('x','y') if side else('x',):q.pop(n)
        if not side:c.pop('y')
        q.pop('footR');q.pop('footL');return kin9.hold(H,GP,v,H.legs(v,add(c,q)),'walk'+v)
    return f
# ================= ① 코어 들이받기: 코어를 배로 끌어안으며 뒤로 물러났다가, 두 팔과 온몸으로 밀쳐 낸다 =================
def atk1(H,v):
    out=1.36;T=1.95;c1=.785;t1=.29
    if v=='S':
        segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])]
        a=[(0,E()),(.11,E(x=.02,y=-.055,hips=-4,spine=-2,chest=-3,head=4,clR=6,clL=6,cor=(.035,-.055,-5))),
           (t1,E(x=-.09,y=-.03,hips=13,spine=1,chest=2,head=-2,clR=-4,clL=-4,cor=(-.10,.15,13),footR=(-.06,.03,4)))]
        r=[(t1,E(x=.05,y=.03,hips=-14,spine=2,chest=2,head=2,clR=4,cor=(.06,-.13,-12),footR=(.04,.02,3),footL=(.0,.0,0))),
           (.42,E(x=-.07,y=-.04,hips=0,spine=1,chest=2,head=-2,clR=-3,cor=(-.075,.01,3),footR=(-.10,.0,0),footL=(-.02,.03,4))),
           (.62,E(x=-.14,y=-.085,hips=4,spine=2,chest=4,head=-7,clR=-7,cor=(-.135,.030,9),footR=(-.12,.0,0),footL=(-.09,.0,0))),
           (.72,E(x=-.155,y=-.10,hips=5,spine=2,chest=4,head=-8,clR=-8,cor=(-.150,.025,11),footR=(-.12,.0,0),footL=(-.09,.0,0))),
           (c1,E(x=.02,y=-.05,hips=-13,spine=-4,chest=-6,head=3,clR=4,cor=(.17,-.01,-6),footR=(-.12,.0,0),footL=(.05,.05,6)))]
        # 앞발을 .18 m 덜 내딛고 상체를 더 숙여 코어만 영웅 머리에 닿게 한다. 닿은 뒤에는 코어가 위로 튕기고 몸은 그 자리에서 뒤로 물러난다(영웅을 가리지 않게)
        FL=-.18;q=(0,0,-9)
        b=[(c1,E(x=-.27,y=.03,hips=14,spine=4,chest=7,head=-5,clR=6,cor=(-.50,.05,10),footL=(-.42,.07,9),footR=(.17,0,0))),
           (.825,E(x=-.13,y=-.02,hips=3,spine=0,chest=1,head=0,clR=2,cor=(-.17,.04,3),footL=(-.24,.03,4),footR=(.10,0,0),qs=(0,0,-4))),
           (HIT,E(x=-.05,y=-.075,hips=-8,spine=-4,chest=-6,head=10,clR=-6,cor=(.03,-.12,-8),footL=(FL,0,0),footR=(.10,0,0),qs=q)),
           (.95,E(x=-.035,y=-.095,hips=-9,spine=-4,chest=-7,head=9,clR=-9,cor=(.055,-.075,-5),footL=(FL,0,0),footR=(.10,0,0),qs=(0,0,-13))),
           (1.06,E(x=-.07,y=-.075,hips=-6,spine=-3,chest=-4,head=6,clR=-5,cor=(-.01,-.01,1),footL=(FL,0,0),footR=(.10,0,0),qs=(0,0,-13))),
           (1.18,E(x=-.12,y=-.07,hips=-2,spine=-1,chest=-1,head=2,clR=2,cor=(-.19,.0,3),footL=(FL-.02,.01,2),footR=(.10,0,0),qs=(0,0,-9))),
           (out,E(x=-.28,y=-.015,hips=6,spine=2,chest=3,head=-1,clR=6,cor=(-.51,-.15,4),footL=(-.48,.04,6),footR=(.12,0,0)))]
        c=[(out,E(x=.02,y=-.07,hips=-9,spine=-3,chest=-5,head=5,clR=2,clL=2,cor=(.17,.05,-3),footL=(.10,.03,3),footR=(-.10,.0,0))),
           (out+.20,E(x=.01,y=-.06,hips=-3,spine=-2,chest=-3,head=2,clR=8,clL=8,cor=(.04,-.065,-5),footL=(.0,.0,0),footR=(-.03,.05,6))),
           (out+.40,E(x=.0,y=-.01,hips=2,spine=1,chest=1.5,head=-1,clR=-2,clL=-2,cor=(-.01,.022,2))),(T,E())]
        # 심사 뒤 다듬기: 들이받기 앞에 두 발을 차례로 한 걸음(.43 m) 더 물리고, 코어를 가슴 높이로 낮춰 영웅의 얼굴이 가려지지 않게 한다
        BB=-.43;ss=lambda t,p,q:smooth(min(1,max(0,(t-p)/(q-p))))
        def back(t,k):
            k={n:np.array(x,float) for n,x in k.items()};d=BB*ss(t,t1,.60)*(1-ss(t,out,out+.40));fr=BB*ss(t,t1,.44)*(1-ss(t,out+.20,out+.40));fl=BB*ss(t,.44,.60)*(1-ss(t,out,out+.20))
            k['x']=k['x']+d;k['cor'][0]+=d;k['footR'][0]+=fr;k['footL'][0]+=fl
            w=ss(t,.80,HIT)*(1-ss(t,1.18,out));k['cor'][1]-=.41*w;k['y']=k['y']-.11*w;k['hips']=k['hips']-9*w;k['chest']=k['chest']-8*w;k['head']=k['head']+13*w;k['cor'][0]-=.05*w
            return k
        r[1:1]=[(.36,E(x=.0,y=.005,hips=-7,spine=1.5,chest=2,head=0,clR=1,cor=(-.005,-.06,-5),footR=(-.03,.07,6),footL=(.0,.0,0)))]
        r[3:3]=[(.52,E(x=-.105,y=-.055,hips=2,spine=1.5,chest=3,head=-4,clR=-5,cor=(-.105,.02,6),footR=(-.12,.0,0),footL=(-.055,.07,7)))]
        r,b,c=[[(t,back(t,k)) for t,k in L] for L in(r,b,c)]
        return T,segs,play(H,segs,[a,r,b,c],None,'atk1S'),dict(snap=.72,hit=HIT)
    P,A=('FP','FA') if v=='F' else ('BP','BA');g=1. if v=='F' else -1.
    segs=[(0,v,VIS[v]),(t1,P,VIS[P]),(c1,A,VIS[A]),(out,v,VIS[v])]
    a=[(0,E()),(.11,E(y=-.06,chest=-1*g,head=1.5*g,t_chest=(0,-.02),clR=6,clL=-6,cor=(0,-.05,1))),
       (t1,E(y=-.16,chest=2*g,head=-2*g,t_chest=(0,-.08),clR=-4,clL=4,cor=(0,.02,-2),wd=.4))]
    r=[(t1,E(y=.08,x=.0,chest=-1*g,t_chest=(0,.03),cor=(0,.06,2))),(.42,E(x=-.02*g,y=-.01,hips=1*g,chest=2*g,head=-2*g,cor=(-.02*g,.03,-2))),
       (.62,E(x=-.04*g,y=-.07,hips=2*g,spine=1*g,chest=3*g,head=-4*g,t_chest=(0,-.02),cor=(-.045*g,.055,-4),clR=-5,clL=5)),(.72,E(x=-.045*g,y=-.085,hips=2*g,spine=1*g,chest=3*g,head=-4*g,t_chest=(0,-.03),cor=(-.05*g,.05,-5),clR=-5,clL=5)),
       (c1,E(x=.01*g,y=-.03,hips=-1*g,chest=-2*g,head=2*g,cor=(.02*g,.08,2)))]
    b=[(c1,E(x=-.03*g,y=.04,hips=1*g,chest=2*g,head=-3*g,t_chest=(0,.03),cor=(-.02*g,.12,-3))),(.825,E(x=-.01*g,y=.0,chest=1*g,head=-1*g,cor=(-.01*g,.05,-1))),
       (HIT,E(x=.02*g,y=-.06,hips=-1*g,chest=-1.5*g,head=2*g,t_chest=(0,-.03),cor=(.02*g,-.078,0))),(.95,E(x=.025*g,y=-.085,hips=-1.5*g,chest=-2*g,head=3*g,t_chest=(0,-.045),cor=(.025*g,-.118,1))),
       (1.14,E(x=.015*g,y=-.06,chest=-1*g,head=1*g,t_chest=(0,-.03),cor=(.015*g,-.082,0))),(out,E(y=.05,chest=1*g,t_chest=(0,.03),cor=(0,.06,-1)))]
    c=[(out,E(y=-.17,chest=-1*g,head=1*g,t_chest=(0,-.06),clR=-4,clL=4,cor=(0,-.06,2),wd=.4)),(out+.20,E(y=-.08,t_chest=(0,-.02),chest=1*g,clR=6,clL=-6,cor=(.01*g,-.06,-1))),(out+.40,E(y=.0,chest=-.5*g,clR=-3,clL=3,cor=(0,.02,0))),(T,E())]
    return T,segs,play(H,segs,[a,r,b,c],None,'atk1'+v),dict(snap=.72,hit=HIT)
# ================= ② 코어 내리찍기: 무릎까지 굽혔다가 코어를 머리 위로 치켜들고 버티다가, 온 무게를 실어 땅에 내리꽂는다 =================
def atk2(H,v):
    out=1.52;T=2.24 if v=='S' else 2.16;c1=.78
    if v=='S':
        segs=[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])]
        up=dict(rR=8,hR=100,rL=-62,hL=118,flR=1,flL=.35,zR=.20)
        # 옆에서 칠 때 영웅은 앞 .87 m 에 선다. 코어를 치켜들며 뒷발을 한 걸음 물리고(BK), 앞발을 구르며 영웅 발 앞 땅에 꽂은 뒤, 뒷발을 끌어당겨 제자리로 돌아온다
        BK=-.52;br=(BK,0,0);sr=(-.80+.4935,0,0);sl=lambda x,y=0.,r=0.:(x-.766,y,r)
        a=[(0,E()),(.12,E(x=.03,y=-.13,hips=-10,spine=-5,chest=-7,head=5,clR=8,clL=8,cor=at('S',.41,.92,-8))),
           (.23,E(x=-.06,y=-.06,hips=-2,spine=0,chest=-1,head=1,clR=-8,clL=-8,cor=at('S',.42,1.52,4),footR=(-.22,.11,10),rR=4,hR=26,rL=-20,hL=34,flL=0,eR=.8)),
           (.335,E(x=-.20,y=-.03,hips=2,spine=1,chest=2,head=5,clR=-14,clL=-14,cor=at('S',.32,2.26,9),qk=.6,qs=(0,5,-5),footR=(BK,.015,-3),footL=(-.01,.0,0),rR=8,hR=70,rL=-50,hL=98,flL=.0,eR=.8)),
           (.43,E(x=-.30,y=-.03,hips=4,spine=2,chest=3,head=1,clR=-28,clL=-24,cor=at('S',-.06,2.78,16),qk=.6,qs=(5,6,1),footR=br,footL=(-.07,.05,8),**up)),
           (.56,E(x=-.34,y=-.095,hips=7,spine=4,chest=5,head=-1,clR=-28,clL=-24,cor=at('S',-.27,2.75,28),qk=.7,qs=(2,4,7),footR=br,footL=(-.17,.0,0),**up)),
           (.69,E(x=-.36,y=-.07,hips=10,spine=6,chest=7,head=-4,clR=-32,clL=-27,cor=at('S',-.44,2.76,37),qk=.8,qs=(1,3,5),footR=br,footL=(-.16,.045,9),**up)),
           (c1,E(x=-.26,y=-.05,hips=-6,spine=-3,chest=-5,head=2,clR=-24,clL=-20,cor=at('S',.30,2.55,2),qk=.8,qs=(0,2,-6),footR=br,footL=(-.06,.09,9),rR=8,hR=76,rL=-45,hL=84,flR=0))]
        b=[(c1,E(x=-.60,y=-.02,hips=-4,spine=-2,chest=-4,head=1,clR=-20,cor=at('SA',.34,2.28,4),qs=(0,2,-10),footL=sl(.02,.09,9),footR=sr,rR=10,hR=66,rL=-50,hL=80)),
           (.815,E(x=-.57,y=-.15,hips=-10,spine=-5,chest=-8,head=7,clR=-10,cor=at('SA',.64,1.50,-6),qs=(0,0,-2),footL=sl(.06,.05,4),footR=sr,rR=3,hR=18,rL=-8,hL=16)),
           (HIT,E(x=-.545,y=-.51,footR=sr,footL=sl(.08),hips=-22,spine=-9,chest=-12,head=18,clR=6,cor=at('SA',.60,.285,-24),qs=(4,-4,11),t_thR=(0,.09,0))),
           (.92,E(x=-.535,y=-.53,footR=sr,footL=sl(.08),hips=-25,spine=-11,chest=-14,head=22,clR=9,cor=at('SA',.60,.285,-29),qs=(4,-4,12),t_thR=(0,.09,0))),
           (1.02,E(x=-.545,y=-.49,footR=sr,footL=sl(.08),hips=-22,spine=-9,chest=-12,head=16,clR=6,cor=at('SA',.60,.32,-26),qs=(4,-4,11),t_thR=(0,.09,0))),
           (1.18,E(x=-.54,y=-.505,footR=sr,footL=sl(.08),hips=-23,spine=-10,chest=-13,head=13,clR=8,cor=at('SA',.60,.30,-28),qs=(4,-4,11),t_thR=(0,.09,0))),
           (1.36,E(x=-.52,y=-.33,hips=-17,spine=-7,chest=-10,head=12,clR=8,cor=at('SA',.57,.50,-19),footL=sl(.08),footR=sr,qs=(3,-2,6),t_thR=(0,.03,0))),
           (out,E(x=-.44,y=-.15,hips=-13,spine=-5,chest=-8,head=11,clR=8,cor=at('SA',.44,.88,-11),footL=sl(.08),footR=(-.80+.4935,.02,8)))]
        c=[(out,E(x=-.13,y=-.17,hips=-14,spine=-5,chest=-8,head=11,clR=9,clL=9,cor=at('S',.38,.92,-11),footL=(.015,0,0),footR=(BK+.02,.03,8),qk=.45,qs=(2,9,-3))),
           (out+.16,E(x=-.03,y=-.11,hips=-10,spine=-4,chest=-6,head=7,clR=9,clL=9,cor=(.03,-.10,-8),footL=(.012,0,0),footR=(-.24,.11,12),qk=.5,qs=(1,7,-3))),
           (out+.32,E(x=.01,y=-.06,hips=-4,spine=-2,chest=-3,head=2,clR=6,clL=6,cor=(.03,-.05,-3),footL=(.005,0,0),footR=(.0,.0,0))),
           (out+.48,E(x=-.01,y=.0,hips=2,spine=1,chest=2,head=-2,clR=-3,clL=-3,cor=(-.015,.03,3))),(T,E())]
        return T,segs,play(H,segs,[a,b,c],None,'atk2S'),dict(snap=.72,hit=HIT)
    F=v=='F';g=1. if F else -1.;U,A=('FU','FS') if F else ('BU','BA');t1=.27
    segs=[(0,v,VIS[v]),(t1,U,VIS[U]),(c1,A,VIS[A]),(out,v,VIS[v])]
    a=[(0,E()),(.13,E(y=-.15,chest=-1*g,head=1*g,t_chest=(0,-.05),clR=7,clL=-7,cor=(0,-.17,2),wd=.5)),(t1,E(y=-.04,chest=1*g,t_chest=(0,.02),clR=-12,clL=12,cor=(0,.62,-2),wd=.4,eR=.25,eL=.25))]
    r=[(t1,E(y=-.04,chest=1*g,clR=6,clL=-6,cor=at(U,0,1.92,-2,-.22),wd=.4,eR=.25,eL=.25,lim=170)),(.38,E(y=.02,x=.0,chest=-1*g,head=-1*g,t_chest=(0,.02),clR=-10,clL=10,cor=at(U,0,2.70,2,-.24),wd=.4)),
       (.54,E(y=-.09,x=-.01,hips=.5*g,chest=1*g,head=-2*g,clR=-9,clL=9,cor=at(U,-.01,2.62,-1,-.24),footR=(-.06,0,0),footL=(.06,0,0),wd=.7)),(.69,E(y=-.07,x=-.01,hips=.5*g,chest=1*g,head=-2*g,clR=-12,clL=12,t_chest=(0,.01),cor=at(U,-.01,2.68,-2,-.24),footR=(-.06,0,0),footL=(.06,0,0),wd=.7)),
       (c1,E(y=-.03,t_chest=(0,-.05),chest=-1*g,head=1*g,clR=-4,clL=4,cor=at(U,0,2.42,1,-.12),footR=(-.06,0,0),footL=(.06,0,0),wd=.7,lim=90))]
    k=dict(footR=(-.10,0,0),footL=(.22,-.16,0),wd=.85,t_k1=(0,.17,0))
    if F:b=[(c1,E(y=.04,t_chest=(0,.04),cor=at('FS',0,1.95,0),clR=-14,clL=14,eR=.3,eL=.3,wd=.6)),(.815,E(y=-.10,t_chest=(0,-.04),cor=at('FS',0,1.20,1),clR=4,clL=-4,eR=.35,eL=.35,wd=.7,footL=(.08,-.06,0),t_k1=(0,.05,0))),
           (HIT,E(y=-.35,t_chest=(0,-.20),t_head=(0,-.03),chest=-1,head=1.5,cor=at('FS',0,.43,2),clR=15,clL=-15,**k)),(.92,E(y=-.40,t_chest=(0,-.24),t_head=(0,-.04),chest=-1.5,head=2,cor=at('FS',0,.415,3),clR=12,clL=-12,**k)),
           (1.02,E(y=-.365,t_chest=(0,-.21),t_head=(0,-.03),chest=-1,head=1,cor=at('FS',0,.43,1),clR=8,clL=-8,**k)),(1.18,E(y=-.38,t_chest=(0,-.22),t_head=(0,-.03),chest=-1,head=1,cor=at('FS',0,.42,2),clR=8,clL=-8,**k)),
           (1.36,E(y=-.27,t_chest=(0,-.14),cor=at('FS',0,.53,0),clR=6,clL=-6,footR=(-.08,0,0),footL=(.14,-.09,0),t_k1=(0,.10,0),wd=.8)),(out,E(y=-.08,t_chest=(0,-.05),cor=at('FS',0,.86,-1),clR=4,clL=-4,wd=.6))]
    else:b=[(c1,E(x=.05,y=.06,hips=-3,chest=-3,head=4,t_chest=(0,.05),cor=(0,.3,0),wd=.6)),(.815,E(x=.02,y=-.08,hips=-1,chest=-1,t_chest=(0,-.04),wd=.7)),
           (HIT,E(x=-.03,y=-.32,hips=3,spine=2,chest=4,head=-5,t_chest=(0,-.17),t_head=(0,-.05),cor=(0,-.5,0),wd=.8)),(.92,E(x=-.035,y=-.37,hips=4,spine=2,chest=5,head=-6,t_chest=(0,-.20),t_head=(0,-.06),cor=(0,-.55,0),wd=.8)),
           (1.02,E(x=-.03,y=-.335,hips=3,spine=2,chest=4,head=-4,t_chest=(0,-.18),t_head=(0,-.05),cor=(0,-.52,0),wd=.8)),(1.18,E(x=-.03,y=-.35,hips=3,spine=2,chest=4,head=-4,t_chest=(0,-.18),t_head=(0,-.05),cor=(0,-.52,0),wd=.8)),
           (1.36,E(x=-.02,y=-.23,hips=2,chest=2,head=-2,t_chest=(0,-.10),cor=(0,-.3,0),wd=.7)),(out,E(y=-.02,chest=0,t_chest=(0,-.02),wd=.4))]
    c=[(out,E(y=-.24,chest=-1*g,head=1*g,t_chest=(0,-.08),clR=7,clL=-7,cor=(0,-.28,1),wd=.5)),(out+.22,E(y=-.10,chest=1*g,t_chest=(0,-.03),clR=7,clL=-7,cor=(.01*g,-.11,-1),wd=.4)),(out+.44,E(y=.0,chest=-.5*g,clR=-4,clL=4,cor=(0,.025,0))),(T,E())]
    return T,segs,play(H,segs,[a,r,b,c],None,'atk2'+v),dict(snap=.72,hit=HIT)
# ================= ③ 코어 터뜨리기: 코어를 끌어안고 떨다가, 두 팔로 앞 위로 치켜올려 빛을 퍼뜨린다 =================
def cast(H,v):
    T=2.34;s0=.27;s1=.925;out=1.70;S=v=='S'
    if S:
        segs=[(0,'S',VIS['S']),(s0,'SP',VIS['SP']),(s1,'S',VIS['SU'])];up=dict(rR=10,hR=66,rL=-44,hL=76)
        a=[(0,E()),(.12,E(x=.01,y=-.05,hips=-4,spine=-2,chest=-4,head=-3,clR=5,clL=5,cor=(.02,-.045,-4))),(s0,E(x=-.05,y=-.05,hips=8,spine=0,chest=0,head=-7,clR=-4,clL=-4,cor=(-.10,.15,13)))]
        r=[(s0,E(x=.05,y=.02,hips=-18,spine=-3,chest=-4,head=-5,cor=(.07,-.13,-12))),(.50,E(x=.02,y=-.10,hips=-15,spine=-6,chest=-9,head=-15,clR=-6,cor=(-.03,-.05,2))),(.84,E(x=.02,y=-.125,hips=-16,spine=-7,chest=-11,head=-18,clR=-8,cor=(-.05,-.075,5))),
           (s1,E(x=.0,y=-.04,hips=-6,spine=-2,chest=-3,head=-4,clR=0,cor=(.06,.10,-6)))]
        b=[(s1,E(x=.0,y=-.05,hips=0,spine=0,chest=0,head=0,clR=-6,clL=-6,cor=at('S',.44,1.66,2),rR=5,hR=24,rL=-14,hL=26)),(REL,E(x=-.015,y=.02,hips=6,spine=4,chest=7,head=9,clR=-26,clL=-22,cor=at('S',.70,2.46,10),**up)),
           (1.08,E(x=-.03,y=.035,hips=7,spine=5,chest=9,head=13,clR=-30,clL=-26,cor=at('S',.70,2.56,14),**up)),(1.40,E(x=-.025,y=.01,hips=6,spine=4,chest=8,head=10,clR=-28,clL=-24,cor=at('S',.70,2.51,12),**up)),
           (1.58,E(x=.0,y=-.03,hips=2,spine=1,chest=2,head=3,clR=-10,clL=-8,cor=at('S',.70,1.86,3),rR=5,hR=30,rL=-16,hL=32)),(1.74,E(x=.03,y=-.10,hips=-6,spine=-3,chest=-5,head=4,clR=6,clL=6,cor=at('S',.50,1.12,-7))),
           (1.90,E(x=.02,y=-.07,hips=-5,spine=-3,chest=-4,head=4,clR=8,clL=8,cor=(.05,-.07,-6))),(out+.44,E(x=-.005,y=0,hips=1.5,spine=1,chest=1.5,head=-1,clR=-2,clL=-2,cor=(-.01,.022,2))),(T,E())]
        P=[a,r,b]
    else:
        F=v=='F';g=1. if F else -1.;P,U=('FP','FU') if F else ('BP','BU');segs=[(0,v,VIS[v]),(s0,P,VIS[P]),(s1,U,VIS[U]),(out,v,VIS[v])]
        a=[(0,E()),(.12,E(y=-.06,t_chest=(0,-.02),clR=6,clL=-6,cor=(0,-.05,1))),(s0,E(y=-.16,t_chest=(0,-.08),clR=-4,clL=4,cor=(0,.02,-1),wd=.4))]
        r=[(s0,E(y=.08,t_chest=(0,.03),cor=(0,.06,1))),(.50,E(y=-.06,t_chest=(0,-.04),t_head=(0,-.02),head=2*g,cor=(0,.04,-1),clR=-4,clL=4)),(.84,E(y=-.09,t_chest=(0,-.06),t_head=(0,-.03),head=2*g,cor=(0,.035,-2),clR=-6,clL=6)),(s1,E(y=.02,cor=(0,.14,1)))]
        b=[(s1,E(y=-.08,t_chest=(0,-.02),clR=5,clL=-5,cor=at(U,0,1.98,1,-.22),eR=.25,eL=.25,wd=.4,lim=170)),(REL,E(y=.03,t_chest=(0,.03),chest=1*g,head=-2*g,clR=-12,clL=12,cor=at(U,0,2.70,-2,-.24))),(1.08,E(y=.035,t_chest=(0,.04),chest=1*g,head=-3*g,clR=-15,clL=15,cor=at(U,0,2.76,-2,-.24))),
           (1.40,E(y=.02,t_chest=(0,.03),chest=1*g,head=-2*g,clR=-13,clL=13,cor=at(U,0,2.73,1,-.24))),(1.57,E(y=-.03,clR=-4,clL=4,cor=at(U,0,2.30,0,-.24),eR=.3,eL=.3,lim=110)),(out,E(y=-.06,t_chest=(0,-.02),clR=5,clL=-5,cor=at(U,0,1.82,0,-.20),eR=.25,eL=.25,lim=170))]
        c=[(out,E(y=-.07,clR=-8,clL=8,cor=(0,.52,0),eR=.25,eL=.25)),(out+.18,E(y=-.11,t_chest=(0,-.03),clR=7,clL=-7,cor=(0,-.10,1))),(out+.40,E(y=.0,clR=-3,clL=3,cor=(0,.022,0))),(T,E())];P=[a,r,b,c]
    def ex(t,i):   # 끌어안는 동안 코어가 먼저 떨고 몸이 따라 떤다. 터진 뒤에는 온몸이 흔들린다
        k=smooth((t-.44)/.2)*(1-smooth((t-.90)/.04));r=smooth((t-REL-.02)/.08)*(1-smooth((t-1.40)/.2));return dict(cor=np.array([(.007*k+.006*r)*S_(t*71),(.006*k+.007*r)*S_(t*83+1),(1.3*k+1.0*r)*S_(t*62),0.]),head=np.array([(1.1*k+1.0*r)*S_(t*58+.7)]),chest=np.array([(.5*k+.7*r)*S_(t*66+1.6)]))
    return T,segs,play(H,segs,P,ex,'cast'+v),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def hit(H,v):
    if v=='S':
        s0,s1=.034,.33;segs=[(0,'S',VIS['S']),(s0,'SP',VIS['SP']),(s1,'S',VIS['S'])]
        a=[(0,E()),(s0,E(x=-.04,y=-.02,hips=13,spine=3,chest=5,head=6,clR=-4,clL=-4,cor=(-.05,.12,14)))]
        b=[(s0,E(x=.02,y=.02,hips=-12,spine=1,chest=1,head=4,cor=(.03,-.10,-8))),(.075,E(x=-.09,y=-.03,hips=0,spine=2,chest=4,head=10,clR=-6,cor=(-.07,.05,12),footR=(-.05,.02,0))),(.19,E(x=-.08,y=-.09,hips=-3,spine=0,chest=-1,head=-6,clR=3,cor=(-.03,-.05,-3),footR=(-.08,0,0))),(s1,E(x=.02,y=-.02,hips=-14,spine=-3,chest=-4,head=0,clR=4,cor=(.09,-.16,-12),footR=(.0,.0,0)))]
        c=[(s1,E(x=-.03,y=-.06,hips=8,spine=0,chest=1,head=1,clR=3,clL=3,cor=(-.05,.10,8))),(.46,E(x=.015,y=-.03,hips=-3,spine=-2,chest=-2,head=2,clR=5,clL=5,cor=(.03,-.045,-4))),(.62,E())]
        return .62,segs,play(H,segs,[a,b,c],None,'hitS'),{}
    g=1. if v=='F' else -1.;segs=[(0,v,VIS[v])]
    a=[(0,E()),(.05,E(x=-.06*g,y=-.03,hips=3.5*g,spine=2.5*g,chest=7*g,head=10*g,t_chest=(0,-.01),clR=-6,clL=6,cor=(-.02*g,.02,-6*g))),(.15,E(x=-.07*g,y=-.11,hips=2*g,spine=1*g,chest=2*g,head=-3*g,t_chest=(0,-.03),clR=6,clL=-6,cor=(-.085*g,-.07,7*g))),(.34,E(x=.01*g,y=-.04,hips=-1*g,chest=-2*g,head=-3*g,clR=4,clL=-4,cor=(.045*g,-.035,-3*g))),(.62,E())]
    return .62,segs,play(H,segs,[a],None,'hit'+v),{}
# ================= 쓰러짐: 코어를 놓지 않는다. 가라앉는 코어에 끌려가 무릎이 꺾이고, 떨어진 코어 위로 엎어진다 =================
def death(H,v):
    T=2.9;SW=.60;q0=dict(qu=.55,qk=1.,qs=(0,0,0));q1=dict(qu=1.,qk=.3,qs=(-10,-16,-14),t_thR=(0,.03,0),t_thL=(0,.05,0));q2=dict(qu=1.,qk=0.,qs=(-18,-40,-52),t_thR=(0,.08,0),t_thL=(0,.16,0));q3=dict(qu=1.,qk=0.,qs=(-22,-46,-60),t_thR=(0,.11,0),t_thL=(0,.19,0))
    tail=[(SW,E(x=-.21,y=-.16,hips=-14,spine=-6,chest=-9,head=8,clR=8,clL=-36,cor=at('SA',.66,.76,-14),footL=(-.36,.03,4),footR=(.16,0,0),**q0)),
          (.71,E(x=-.20,y=-.33,hips=-26,spine=-9,chest=-10,head=3,clR=9,clL=-36,cor=at('SA',.80,.37,-20),footL=(-.42,0,0),footR=(.08,0,-6),**q1)),
          (.86,E(x=-.20,y=-.56,hips=-44,spine=-8,chest=-7,head=-18,clR=7,clL=-36,cor=at('SA',.76,.345,-24),footL=(-.80,.0,-18),footR=(-.05,.0,-22),**q2)),
          (.97,E(x=-.20,y=-.66,hips=-51,spine=-7,chest=-6,head=-24,clR=5,clL=-36,cor=at('SA',.74,.34,-26),footL=(-1.12,.0,-34),footR=(-.12,.0,-36),**q3)),
          (1.11,E(x=-.20,y=-.615,hips=-48,spine=-4,chest=-2,head=-10,clR=8,clL=-36,cor=at('SA',.74,.34,-25),footL=(-1.12,.0,-34),footR=(-.12,.0,-36),**q3)),
          (1.34,E(x=-.195,y=-.655,hips=-51,spine=-7,chest=-6,head=-26,clR=5,clL=-36,cor=at('SA',.745,.34,-27),footL=(-1.12,.0,-34),footR=(-.13,.0,-36),**q3)),
          (1.58,E(x=-.195,y=-.64,hips=-50,spine=-5,chest=-4,head=-14,clR=7,clL=-36,cor=at('SA',.745,.34,-26),footL=(-1.12,.0,-34),footR=(-.13,.0,-36),**q3)),
          (2.0,E(x=-.185,y=-.68,hips=-53,spine=-8,chest=-8,head=-31,clR=3,clL=-36,cor=at('SA',.76,.34,-32),footL=(-1.13,.0,-35),footR=(-.14,.0,-38),**q3)),
          (2.4,E(x=-.18,y=-.69,hips=-53.5,spine=-8,chest=-9,head=-34,clR=2,clL=-36,cor=at('SA',.762,.34,-33),footL=(-1.13,.0,-35),footR=(-.14,.0,-38),**q3)),(T,E(x=-.18,y=-.69,hips=-53.5,spine=-8,chest=-9,head=-34,clR=2,clL=-36,cor=at('SA',.762,.34,-33),footL=(-1.13,.0,-35),footR=(-.14,.0,-38),**q3))]
    if v=='S':
        s0,s1=.04,.34;segs=[(0,'S',VIS['S']),(s0,'SP',VIS['SP']),(s1,'S',VIS['S']),(SW,'SA',VIS['SA'])]
        a=[(0,E()),(s0,E(x=-.04,y=-.02,hips=14,spine=3,chest=5,head=6,cor=(-.05,.12,14)))]
        b=[(s0,E(x=.02,y=.02,hips=-12,spine=1,chest=1,head=4,cor=(.03,-.10,-8))),(.10,E(x=-.08,y=-.03,hips=-9,spine=0,chest=2,head=10,clR=-6,cor=(-.05,.03,6),footR=(-.08,.02,0))),(.22,E(x=-.08,y=-.10,hips=-9,spine=0,chest=0,head=0,clR=4,cor=(.0,-.10,-5),footR=(-.10,0,0))),(s1,E(x=.0,y=-.05,hips=-15,spine=-4,chest=-5,head=2,clR=6,cor=(.14,-.30,-16),footR=(-.02,.0,0)))]
        c=[(s1,E(x=-.03,y=-.08,hips=6,spine=-1,chest=-1,head=2,clR=7,clL=7,cor=(-.02,-.04,2),footR=(-.04,.0,0))),(.46,E(x=.04,y=-.14,hips=-6,spine=-5,chest=-8,head=4,clR=10,clL=10,cor=(.12,-.20,-8),footR=(-.04,.0,0),footL=(.04,.03,3))),(SW,E(x=.10,y=-.16,hips=-14,spine=-6,chest=-9,head=8,clR=10,clL=10,cor=(.28,-.36,-14),footL=(.14,.02,0),footR=(-.04,.0,0)))]
        parts=[a,b,c,tail]
    else:
        g=1. if v=='F' else -1.;segs=[(0,v,VIS[v]),(SW,'SA',VIS['SA'])]
        a=[(0,E()),(.08,E(x=-.06*g,y=-.03,hips=3.5*g,spine=2.5*g,chest=7*g,head=12*g,clR=-6,clL=6,cor=(-.02*g,.02,-6*g))),(.22,E(x=-.08*g,y=-.12,hips=2*g,spine=1*g,chest=1*g,head=-3*g,t_chest=(0,-.04),clR=6,clL=-6,cor=(-.08*g,-.10,7*g),footR=(-.05,0,0),footL=(.04,0,0))),
           (.40,E(x=.0,y=-.16,hips=-2*g,chest=-3*g,head=-4*g,t_chest=(0,-.06),clR=8,clL=-8,cor=(.05*g,-.19,-6*g),footR=(-.05,0,0),footL=(.04,0,0),wd=.5)),(SW,E(x=.08*g,y=-.30,hips=-7*g,spine=-4*g,chest=-9*g,head=-8*g,t_chest=(0,-.12),clR=9,clL=-9,cor=(.16*g,-.42,-12*g),footR=(-.05,0,0),footL=(.04,0,0),wd=.6))]
        parts=[a,tail]
    return T,segs,play(H,segs,parts,None,'death'+v),{}
def all_clips(K,vis):
    H=kin9.Hum9(K,dict(F=1,FP=1,FA=1,FU=1,FS=1,B=-1,BP=-1,BA=-1,BU=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn,lag=False);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
