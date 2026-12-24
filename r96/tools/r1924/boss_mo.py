"""EGO 강탈 악몽왕 동작. 남의 자아를 훔쳐 입은 왕: 머리는 거의 움직이지 않고 영웅만 노려본다. 등의 가시 갈래가 먼저 곤두서고, 몸이 뒤따르고, 낫은 맨 나중에 소리 없이 온다. 걸음은 두루미처럼 무릎을 높이 접어 발톱으로 땅을 집는다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b71']
from uni import *
import os
HIT=.86;REL=.98;VIS={};U=None
def K(v,*L):return [(t,U.k(v,**d)) for t,d in L]
def Z(v,*T):return [(t,U.zero(v)) for t in T]
WD={}
def WA(v,d,R=None,L=None):
    """팔 각도를 화면에서 보이는 각도로 적는다: R/L=(위팔, 아래팔, 낫) (0 오른쪽, 90 위, 180 왼쪽). d 의 몸 기울기를 빼고 그 원화의 더할 각도로 바꿔 d 에 넣는다"""
    ln=sum(np.ravel(d.get(n,0.))[0] for n in BODY);d=dict(d)
    for x,q in(('R',R),('L',L)):
        if q is None:continue
        ac=ln
        for n,t in zip(('arm'+x,'fore'+x,'hand'+x),q):
            J,T=U.C.pt[v][n];a=deg(math.atan2(T[1]-J[1],T[0]-J[0]));e=(t-a-ac+180)%360-180;d[n]=e;ac+=e
    return d
def KW(v,*L):
    """[(시각, 몸 값, R, L)]"""
    return [(q[0],U.k(v,**{k:x for k,x in WA(v,q[1],*q[2:]).items() if k[:3] in('arm','for','han')})) for q in L]
def turn(L,n,d,after=0.):
    """한 뼈의 줄에 한 바퀴를 더하거나 뺀다(팔이 도는 쪽을 고를 때)"""
    return [(t,{k:(q+np.r_[d,np.zeros(len(q)-1)] if k==n and t>=after else q) for k,q in o.items()}) for t,o in L]
def bump(t,a,b,c,d):return smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
TAU={3:((.12,.15),(.035,.055),(.17,.26)),2:((.035,.055),(.18,.26)),1:((.12,.10),),0:()}   # 원화가 바뀌는 칸마다 (다가가는 시간, 돌아가는 시간): 준비, 치기, 거두기
def go(dur,segs,trs,ex=None,**m):
    """segs [(시작, 원화, 열쇠 묶음 번호)]"""
    F=[tracks(q) for q in trs]
    def f(t,i):
        o=F[segs[i][2]](t)
        if ex:
            for n,q in ex(t,i).items():o[n]=o[n]+np.r_[np.atleast_1d(np.asarray(q,float)),np.zeros(9)][:len(o[n])]
        return o
    if len(segs)>1:f=knit(U,segs,f,TAU[len(segs)-1])
    return dur,[(a,v,VIS[v]) for a,v,_ in segs],f,m
# ================= 서 있기: 숨은 얕고 눈은 멈춰 있다. 한 바퀴에 한 번 가시 갈래가 위에서부터 차례로 곤두서고, 한참 뒤에 낫이 따라 벌어진다 =================
TI=5.2
def idle(v):
    side=v=='S';s=1. if side else .6
    def f(t,i):
        a=PI2*t/TI;b=2*a;R=lambda d,w=1.:bump((t-d)%TI,.0,.16,.42,1.7)*w;L=lambda d:bump((t-d)%TI,.0,1.0,1.5,3.2)
        c=dict(y=-.014+.013*S_(b-1.2),x=(.016 if side else .014)*S_(a),hips=.7*S_(a-.2)*s,spine=1.0*S_(b-1.5)*s,chest=1.5*S_(b-1.9)*s,hw=.9*S_(a-1.0)-1.6*R(1.0),
            q1=-1.5*S_(b-2.2)-12*R(.90),q2=-1.5*S_(b-2.5)-10*R(.99),q3=-1.4*S_(b-2.8)-8*R(1.08),q4=-6*R(1.0),q5=(1.5*S_(b-2.4)+9*R(.96)),
            armR=1.4*S_(b-2.6)-5*L(1.25),foreR=1.2*S_(b-3.0)-6*L(1.40),handR=1.2*S_(b-3.4)-8*L(1.55),armL=-1.4*S_(b-2.7)+5*L(1.35),foreL=-1.2*S_(b-3.1)+6*L(1.5),handL=-1.2*S_(b-3.5)+8*L(1.65))
        return U.zero(v,**c)
    return TI,[(0,v,VIS[v])],f,dict(loop=True,fps=15)
# ================= 걷기(옆): 두루미. 무릎을 가슴 쪽으로 높이 접었다가 발톱을 펴 땅을 집는다. 몸이 나아가도 머리는 제자리에 머물다 뒤늦게 미끄러져 온다 =================
TW,VW=1.40,.84
def stepS(p,ST=.60):
    """한 발의 한 바퀴 → (앞뒤 -1~1, 들기 0~1, 발가락, 발목뼈). 디딤(0~ST): 발목뼈가 앞으로 넘어가며 뒤꿈치가 들린다. 옮김: 발목뼈를 뒤로 접고 발가락을 오므렸다가 앞에서 편다"""
    p%=1.
    if p<ST:u=p/ST;return 1-2*u,0.,-10*(1-smooth(u/.18))-20*smooth((u-.80)/.2),13-22*u-20*smooth((u-.70)/.30)
    u=(p-ST)/(1-ST);e=u*u*(3-2*u);return -1+2*e,S_(math.pi*min(1,u**.86))**1.05,-20-46*bump(u,.0,.30,.46,.80)+26*smooth((u-.55)/.30)-16*smooth((u-.86)/.14)*.0,-29-46*bump(u,.0,.34,.42,.82)+42*smooth((u-.40)/.55)
def walkS():
    ST=.60;A=VW*.88*TW*ST/2;LF=.33;CX=.17
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c={}
        for x,o in(('R',0.),('L',.5)):
            s,l,to,me=stepS(p+o,ST);m0=U.f['S'][x][3];c['F'+x]=(CX+A*s,LF*l-(.09 if x=='L' else .045),to,me+(-6 if x=='L' else 36))
        hb=S_(b-.7)
        c.update(y=-.035-.030*C_(b-.35),x=.02+.012*S_(b-.4),hips=-2.5+1.6*S_(b-.9)+1.5*S_(a),spine=-1.5+1.6*hb,chest=-3.5+3.4*hb,hw=-.6*hb,
            q1=5+4*S_(b-2.0),q2=6+4.4*S_(b-2.5),q3=6+4.6*S_(b-3.0),q4=3*S_(b-2.4),q5=2*S_(b-2.4),
            armR=5*S_(a+2.6),foreR=4*S_(a+2.0)-3,handR=5*S_(a+1.4)-4,armL=-6*S_(a+2.6)+3,foreL=-5*S_(a+2.0)+3,handL=-6*S_(a+1.4)+2)
        return U.zero('S',**c)
    return TW,[(0,'S',VIS['S'])],f,dict(loop=True,speed=VW)
# ================= ① 낫 수평 베기(옆) =================
def atk1S():
    t1,c1,out,T=.30,.785,1.34,1.86;x0=.17
    body=Z('S',0)+K('S',(.10,dict(x=-.012,y=-.03,hips=-1.5,spine=-1,chest=-3,hw=0)))+K('SP',(t1,dict(x=-.03,y=.05,hips=1,spine=1,chest=2,hw=1)),(.44,dict(x=-.10,y=-.01,hips=2,spine=2,chest=5,hw=0)),(.66,dict(x=-.16,y=-.045,hips=4,spine=3,chest=8,hw=-1)),(.725,dict(x=-.165,y=-.05,hips=4,spine=3,chest=8.5,hw=-1)))
    body+=K('SA',(c1,dict(x=.16,y=.0,hips=5,spine=3,chest=7,hw=-1)),(HIT,dict(x=x0,y=-.17,hips=-8,spine=-4,chest=-5,hw=3)),(.94,dict(x=x0+.045,y=-.20,hips=-9.5,spine=-4.5,chest=-7,hw=3)),(1.14,dict(x=x0+.04,y=-.18,hips=-9,spine=-4,chest=-6,hw=3)),(out,dict(x=x0-.06,y=.01,hips=1,spine=1,chest=1,hw=0)))
    body+=K('S',(1.56,dict(x=.06,y=-.07,hips=-1.5,spine=-1,chest=-2,hw=0)))+Z('S',T)
    qs=K('S',(.07,dict(q1=-13,q2=-11,q3=-7,q4=-8,q5=8)),(.16,dict(q1=-10,q2=-9,q3=-6,q4=-6,q5=6)))+K('SP',(.40,dict(q1=2,q2=3,q3=2,q4=0,q5=0)),(.62,dict(q1=-9,q2=-10,q3=-6,q4=-8,q5=8)),(.76,dict(q1=-12,q2=-13,q3=-8,q4=-10,q5=8)))
    qs+=K('SA',(.845,dict(q1=-9,q2=-10,q3=-8,q4=0,q5=0)),(.93,dict(q1=13,q2=14,q3=12,q4=8,q5=-6)),(1.08,dict(q1=-7,q2=-7,q3=-5,q4=-4,q5=3)),(1.24,dict(q1=1,q2=2,q3=1,q4=0,q5=0)))+K('S',(1.5,dict(q1=6,q2=6,q3=5,q4=3,q5=0)),(1.7,dict(q1=-3,q2=-3,q3=-2,q4=0,q5=0)))
    arm=K('S',(.12,dict(armR=0,foreR=0,handR=0,armL=0,foreL=0,handL=0)))+K('SP',(.32,dict(armR=10,foreR=8,handR=6,armL=6,foreL=6,handL=4)),(.52,dict(armR=-15,foreR=-10,handR=-6,armL=-48,foreL=-42,handL=-20)),(.70,dict(armR=-22,foreR=-15,handR=-14,armL=-60,foreL=-60,handL=-32)),(.75,dict(armR=-22,foreR=-15,handR=-15,armL=-61,foreL=-61,handL=-34)))
    arm+=K('SA',(c1,dict(armR=2,foreR=4,handR=2,armL=-78,foreL=-60,handL=-34)),(.83,dict(armR=8,foreR=12,handR=10,armL=-24,foreL=-26,handL=-30)),(HIT,dict(armR=4,foreR=8,handR=12,armL=-9,foreL=-14,handL=-20)),(.93,dict(armR=-6,foreR=-6,handR=-4,armL=-5,foreL=-8,handL=-12)),(1.14,dict(armR=-2,foreR=-3,handR=-4,armL=-6,foreL=-8,handL=-10)),(out,dict(armR=4,foreR=2,handR=0,armL=-10,foreL=-8,handL=-6)))
    arm+=K('S',(1.52,dict(armR=4,foreR=4,handR=5,armL=22,foreL=10,handL=16)),(1.68,dict(armR=1,foreR=1,handR=2,armL=4,foreL=5,handL=9)))+Z('S',T)
    ft=K('S',(.30,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.42,dict(fL=(-.05,.05,-14,-10))),(.54,dict(fL=(-.09,0,0,0))),(.74,dict(fL=(-.09,0,0,0),fR=(0,0,0,0))),(.80,dict(fL=(.12,.075,8,8))))+K('SA',(.85,dict(fL=(x0+.03,0,0,0),FR=(-.62,0,-4,-10))),(out,dict(fL=(x0+.03,0,0,0),FR=(-.62,0,-4,-10))))
    ft+=K('S',(1.46,dict(fL=(.16,.10,-22,-26),fR=(-.02,0,0,0))),(1.60,dict(fL=(0,0,0,0),fR=(0,0,0,0))),(T,dict(fL=(0,0,0,0),fR=(0,0,0,0))))
    def ex(t,i):q=bump(t,.50,.62,.74,.80);return dict(q1=1.1*q*S_(t*70),q2=1.0*q*S_(t*64+1),q3=1.0*q*S_(t*75+2),x=.0022*q*S_(t*58))
    return go(T,[(0,'S',0),(t1,'SP',0),(c1,'SA',0),(out,'S',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ② 두 낫 엇갈려 치켜들었다가 X 자로 내려찍기(옆) =================
def atk2S():
    c1,out,T=.785,1.50,2.06;x0=-.06
    body=Z('S',0)+K('S',(.11,dict(x=-.01,y=-.06,hips=-3,spine=-2,chest=-5,hw=0)),(.36,dict(x=-.015,y=.045,hips=4,spine=4,chest=6,hw=1)),(.54,dict(x=-.04,y=.085,hips=6,spine=5,chest=9,hw=0)),(.73,dict(x=-.055,y=.10,hips=7,spine=6,chest=10,hw=-1)))
    body+=K('SX',(c1,dict(x=.02,y=.22,hips=20,spine=8,chest=14,hw=2)),(HIT,dict(x=x0,y=-.19,hips=-10,spine=-6,chest=-8,hw=2)),(.93,dict(x=x0+.03,y=-.235,hips=-12,spine=-7,chest=-11,hw=1)),(1.05,dict(x=x0+.03,y=-.20,hips=-10,spine=-6,chest=-9,hw=2)),(1.28,dict(x=x0+.03,y=-.215,hips=-11,spine=-6,chest=-9,hw=2)),(out,dict(x=x0-.06,y=.0,hips=0,spine=0,chest=0,hw=0)))
    body+=K('S',(1.72,dict(x=.05,y=-.07,hips=-1.5,spine=-1,chest=-2,hw=0)))+Z('S',T)
    qs=K('S',(.08,dict(q1=-8,q2=-14,q3=-14,q4=-10,q5=8)),(.30,dict(q1=-10,q2=-20,q3=-24,q4=-10,q5=8)),(.70,dict(q1=-14,q2=-26,q3=-32,q4=-14,q5=10)),(.76,dict(q1=-14,q2=-26,q3=-32,q4=-14,q5=10)))+K('SX',(.85,dict(q1=-26,q2=-30,q3=-26,q4=-10,q5=6)),(.94,dict(q1=10,q2=12,q3=10,q4=8,q5=-6)),(1.08,dict(q1=-8,q2=-9,q3=-7,q4=-4,q5=3)),(1.26,dict(q1=1,q2=1,q3=1,q4=0,q5=0)),(out,dict(q1=0,q2=0,q3=0,q4=0,q5=0)))+K('S',(1.7,dict(q1=5,q2=5,q3=4,q4=3,q5=0)),(1.88,dict(q1=-2,q2=-3,q3=-2,q4=0,q5=0)))
    arm=K('S',(.13,dict(armR=6,foreR=4,handR=4,armL=-6,foreL=-5,handL=-5)),(.42,dict(armR=-78,foreR=-52,handR=-24,armL=60,foreL=34,handL=6)),(.60,dict(armR=-88,foreR=-90,handR=-50,armL=91,foreL=20,handL=43)),(.75,dict(armR=-93,foreR=-97,handR=-55,armL=97,foreL=21,handL=48)))
    arm+=K('SX',(c1,dict(armR=110,foreR=-35,handR=27,armL=37,foreL=5,handL=46)),(HIT,dict(armR=36,foreR=44,handR=-16,armL=0,foreL=-46,handL=-46)),(.93,dict(armR=33,foreR=41,handR=-30,armL=-3,foreL=-52,handL=-54)),(1.05,dict(armR=35,foreR=43,handR=-24,armL=-1,foreL=-50,handL=-52)),(1.28,dict(armR=34,foreR=42,handR=-27,armL=-2,foreL=-51,handL=-53)),(out,dict(armR=30,foreR=36,handR=0,armL=4,foreL=-26,handL=-26)))
    arm+=K('S',(1.62,dict(armR=-297,foreR=-70,handR=-69,armL=12,foreL=2,handL=4)),(1.78,dict(armR=-342,foreR=-26,handR=-30,armL=6,foreL=5,handL=9)),(1.92,dict(armR=-358,foreR=0,handR=-2,armL=1,foreL=2,handL=3)))+[(T,U.zero('S',armR=-360))]
    ft=K('S',(.12,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.36,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.74,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.80,dict(fL=(.12,.10,10,8))))+K('SX',(.855,dict(fL=(x0+.05,0,0,0),FR=(-.78,0,-4,-10))),(out,dict(fL=(x0+.05,0,0,0),FR=(-.78,0,-4,-10))))
    ft+=K('S',(1.62,dict(fL=(.16,.10,-22,-26),fR=(-.02,0,0,0))),(1.78,dict(fL=(0,0,0,0),fR=(0,0,0,0))),(T,dict(fL=(0,0,0,0),fR=(0,0,0,0))))
    def ex(t,i):q=bump(t,.44,.58,.74,.79);return dict(q1=1.*q*S_(t*70),q2=1.*q*S_(t*64+1),q3=1.*q*S_(t*75+2),handR=.9*q*S_(t*66),handL=.9*q*S_(t*61+1))
    return go(T,[(0,'S',0),(c1,'SX',0),(out,'S',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ③ 움켜쥐기(시전, 옆): 활짝 폈다가 제 품으로 그러모아 떨고, 확 놓아 버린다 =================
def castS():
    T=2.30;V='S'
    body=Z(V,0)+K(V,(.22,dict(x=.0,y=.045,hips=3,spine=3,chest=6,hw=2)),(.30,dict(x=.0,y=.045,hips=3,spine=3,chest=6,hw=2)),(.52,dict(x=-.03,y=-.13,hips=-4,spine=-6,chest=-12,hw=-2)),(.86,dict(x=-.035,y=-.165,hips=-5,spine=-7,chest=-14,hw=-3)),(.90,dict(x=-.035,y=-.16,hips=-5,spine=-7,chest=-13,hw=-3)),(REL,dict(x=.01,y=.07,hips=4,spine=4,chest=9,hw=1)),(1.08,dict(x=.015,y=.085,hips=5,spine=5,chest=10,hw=2)),(1.40,dict(x=.01,y=.065,hips=4,spine=4,chest=8,hw=1)),(1.74,dict(x=0,y=-.05,hips=-1,spine=-1,chest=-2,hw=0)),(1.98,dict(x=0,y=-.012,hips=.5,spine=.5,chest=.5,hw=0)))+Z(V,T)
    qs=K(V,(.14,dict(q1=-18,q2=-12,q3=4,q4=-6,q5=12)),(.30,dict(q1=-20,q2=-13,q3=6,q4=-6,q5=14)),(.52,dict(q1=26,q2=22,q3=16,q4=12,q5=-16)),(.86,dict(q1=32,q2=27,q3=20,q4=14,q5=-18)),(.90,dict(q1=31,q2=26,q3=19,q4=13,q5=-17)),(.975,dict(q1=-26,q2=-16,q3=10,q4=-10,q5=16)),(1.06,dict(q1=-34,q2=-20,q3=14,q4=-12,q5=20)),(1.42,dict(q1=-25,q2=-15,q3=9,q4=-8,q5=14)),(1.72,dict(q1=7,q2=6,q3=3,q4=3,q5=0)),(1.95,dict(q1=-2,q2=-2,q3=-1,q4=0,q5=0)))
    arm=K(V,(.10,dict(armR=2,foreR=0,handR=0,armL=-2,foreL=0,handL=0)),(.32,dict(armR=-38,foreR=-28,handR=-20,armL=46,foreL=26,handL=18)),(.56,dict(armR=28,foreR=82,handR=38,armL=-34,foreL=-74,handL=-34)),(.86,dict(armR=34,foreR=96,handR=46,armL=-40,foreL=-84,handL=-40)),(.905,dict(armR=32,foreR=92,handR=48,armL=-37,foreL=-80,handL=-42)),(REL,dict(armR=-46,foreR=-26,handR=-6,armL=56,foreL=24,handL=6)),(1.06,dict(armR=-60,foreR=-46,handR=-36,armL=70,foreL=42,handL=32)),(1.20,dict(armR=-54,foreR=-40,handR=-32,armL=64,foreL=37,handL=28)),(1.42,dict(armR=-50,foreR=-38,handR=-30,armL=60,foreL=35,handL=27)),(1.76,dict(armR=4,foreR=6,handR=8,armL=-2,foreL=-4,handL=-5)),(2.02,dict(armR=0,foreR=1,handR=2,armL=0,foreL=-1,handL=-1)))
    def ex(t,i):
        q=bump(t,.40,.56,.88,.93);r=bump(t,1.0,1.08,1.36,1.6);w=S_(t*72)
        return dict(q1=(1.5*q+2.2*r)*w,q2=(1.4*q+2.*r)*S_(t*66+1),q3=(1.3*q+2.*r)*S_(t*77+2),q5=(1.3*q+2.*r)*S_(t*69+3),x=(.004*q+.003*r)*S_(t*74),chest=.5*q*S_(t*61),handR=1.6*q*S_(t*70),handL=1.6*q*S_(t*65+1))
    return go(T,[(0,V,0)],[body+qs+arm],ex,snap=.90,hit=REL)
# ================= 맞음(옆): 몸은 뒤로 꺾여도 눈이 가장 먼저 되돌아온다 =================
def hitS():
    T=.62;V='S'
    k=Z(V,0)+K(V,(.05,dict(x=-.07,y=-.005,hips=5,spine=5,chest=9,hw=13)),(.15,dict(x=-.095,y=-.075,hips=3,spine=2,chest=4,hw=-3)),(.33,dict(x=-.03,y=-.045,hips=-1.5,spine=-1,chest=-2.5,hw=0)))+Z(V,T)
    k+=K(V,(.06,dict(q1=10,q2=12,q3=12,q4=6,q5=-6)),(.17,dict(q1=-16,q2=-15,q3=-11,q4=-8,q5=8)),(.34,dict(q1=5,q2=5,q3=4,q4=2,q5=-2)))
    k+=K(V,(.07,dict(armR=10,foreR=9,handR=8,armL=13,foreL=10,handL=8)),(.19,dict(armR=-9,foreR=-9,handR=-12,armL=3,foreL=-6,handL=-10)),(.38,dict(armR=3,foreR=3,handR=4,armL=-3,foreL=2,handL=3)))
    k+=K(V,(.10,dict(fR=(0,0,0,0),fL=(-.03,.05,-10,-8))),(.22,dict(fR=(0,0,0,0),fL=(-.04,0,0,0))),(.36,dict(fL=(-.02,.03,-8,-6))),(.50,dict(fR=(0,0,0,0),fL=(0,0,0,0))))
    return go(T,[(0,V,0)],[k])
# ================= 쓰러짐(옆): 낫 하나를 땅에 박고 버틴다 → 팔꿈치가 꺾인다 → 앞으로 엎어진다 → 가시 갈래가 늦게 넘어와 제 등을 덮는다 → 끝까지 노려보던 머리가 마지막에 떨어진다 =================
DB={4:[[0,0,0],[.70,0,0],[1.10,20,10],[1.70,46,26]],7:[[0,0,0,0],[.72,0,0,0],[1.02,-34,-6,0],[1.6,-38,-4,6]],8:[[0,0,0],[.75,0,0],[1.15,2,6]],9:[[0,0,0],[.75,0,0],[1.15,0,8]]}   # 치마(s*)는 엉덩이가 도는 각도의 절반만 따라온다(up .5)
def deathS(keys=False):
    T=2.9;V='S';px,py=.80,.02
    k=Z(V,0)+K(V,(.06,dict(x=-.08,y=.01,hips=7,spine=6,chest=11,hw=16)),(.20,dict(x=-.09,y=-.06,hips=4,spine=2,chest=3,hw=-3)),(.38,dict(x=.03,y=-.27,hips=-8,spine=-8,chest=-13,hw=-6)),(.58,dict(x=.045,y=-.30,hips=-9,spine=-9,chest=-14,hw=-4)),(.66,dict(x=.05,y=-.31,hips=-10,spine=-9,chest=-15,hw=-4)),
        (.735,dict(x=.075,y=-.43,hips=-20,spine=-13,chest=-18,hw=-16)),(.80,dict(x=.08,y=-.47,hips=-25,spine=-14,chest=-18,hw=-20)),(.96,dict(x=.09,y=-.815,hips=-73,spine=-25,chest=-17,hw=-58)),(1.05,dict(x=.09,y=-.775,hips=-69,spine=-23,chest=-14,hw=-40)),(1.17,dict(x=.095,y=-.808,hips=-72,spine=-24,chest=-16,hw=-44)),(1.45,dict(x=.095,y=-.80,hips=-71,spine=-23,chest=-15,hw=-38)),(1.72,dict(x=.095,y=-.805,hips=-72,spine=-24,chest=-16,hw=-42)),(1.90,dict(x=.10,y=-.812,hips=-73,spine=-24,chest=-17,hw=-98)),(1.99,dict(x=.10,y=-.81,hips=-73,spine=-24,chest=-17,hw=-92)),(2.10,dict(x=.10,y=-.812,hips=-73,spine=-24,chest=-17,hw=-97)),(T,dict(x=.10,y=-.814,hips=-73,spine=-24,chest=-17,hw=-98)))
    k+=K(V,(.07,dict(q1=12,q2=14,q3=14,q4=6,q5=-6)),(.24,dict(q1=-18,q2=-18,q3=-14,q4=-8,q5=8)),(.42,dict(q1=2,q2=2,q3=2,q4=0,q5=0)),(.60,dict(q1=-12,q2=-12,q3=-10,q4=-6,q5=4)),(.80,dict(q1=4,q2=2,q3=0,q4=4,q5=0)),(.97,dict(q1=66,q2=60,q3=52,q4=40,q5=0)),(1.10,dict(q1=34,q2=32,q3=32,q4=30,q5=0)),(1.26,dict(q1=46,q2=42,q3=40,q4=36,q5=0)),(1.68,dict(q1=156,q2=136,q3=112,q4=80,q5=0)),(1.79,dict(q1=147,q2=128,q3=105,q4=76,q5=0)),(1.95,dict(q1=156,q2=136,q3=112,q4=80,q5=0)),(T,dict(q1=157,q2=137,q3=113,q4=80,q5=0)))
    k+=K(V,(.07,dict(armR=10,foreR=9,handR=8,armL=12,foreL=10,handL=10)),(.22,dict(armR=-14,foreR=-10,handR=-12,armL=20,foreL=8,handL=10)),(.42,dict(armR=10,foreR=8,handR=8,armL=10,foreL=0,handL=0)),(.64,dict(armR=8,foreR=6,handR=6,armL=16,foreL=10,handL=0)),(.80,dict(armR=0,foreR=-4,handR=-10,armL=70,foreL=-30,handL=30)),(.88,dict(armL=92,foreL=10,handL=50)),(.97,dict(armR=40,foreR=-20,handR=-24,armL=138,foreL=18,handL=33)),(1.07,dict(armR=62,foreR=2,handR=-10,armL=142,foreL=25,handL=33)),(1.20,dict(armR=71,foreR=-4,handR=-18,armL=137,foreL=19,handL=22)),(1.5,dict(armR=73,foreR=-2,handR=-14,armL=137,foreL=20,handL=23)),(T,dict(armR=74,foreR=-2,handR=-14,armL=137,foreL=20,handL=23)))
    k+=[(a,dict(plL=np.array(q,float))) for a,q in((.18,(0,px,py,4)),(.36,(1,px,py,4)),(.62,(1,px,py,6)),(.72,(1,.83,py,12)),(.80,(1,.93,py,26)),(.88,(1,1.27,py,48)),(.96,(1,1.63,py,64)),(1.06,(1,1.70,.10,73)),(1.18,(1,1.72,py,66)),(T,(1,1.73,py,67)))]   # 버티던 낫 끝이 바닥을 긁으며 앞으로 미끄러진다
    k+=K(V,(.36,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.70,dict(fR=(0,0,0,0),fL=(0,0,0,0))),(.88,dict(fR=(-.05,.0,-24,-28),fL=(-.14,.04,-34,-30))),(.97,dict(fR=(-.10,-.02,-40,-50),fL=(-.26,.03,-52,-50))),(1.10,dict(fR=(-.13,-.03,-46,-56),fL=(-.33,.03,-60,-60))),(T,dict(fR=(-.13,-.03,-46,-56),fL=(-.34,.02,-60,-60))))
    if keys:return k
    def ex(t,i):q=bump(t,.36,.44,.60,.68);r=bump(t,1.3,1.36,1.66,1.76);return dict(x=.004*q*S_(t*62),chest=(.8*q+.4*r)*S_(t*66),q1=2.2*q*S_(t*71),q2=2.2*q*S_(t*77+1),q3=2.*q*S_(t*68+2),handR=1.6*q*S_(t*64),hw=1.2*r*S_(t*58))
    return go(T,[(0,V,0)],[k],ex,bend=DB)
# ================= 걷기(앞·뒤): 무릎을 높이 들어 발톱으로 땅을 집는다. 디딘 발 위로 몸이 통째로 옮겨 가고, 머리는 늦게 따라온다 =================
def walkF(v):
    A=VW*.88*TW*.6/2;LF=.27;g=1 if v=='F' else -1
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c={}
        for x,o in(('R',0.),('L',.5)):
            s,l,r=gait(p+o);c['f'+x]=(.05*(1 if x=='R' else -1),LF*l,(10 if r>0 else 26)*r,A*s)
        w=S_(a-.45);c.update(x=-.075*w,y=-.052-.034*C_(b-.5),hips=5.5*w,spine=-3.5*S_(a-.65),chest=-8.5*S_(a-.85),hw=-1.6*S_(a-1.3),
            q1=5*S_(b-2.0)-4*S_(a-1.4),q2=5*S_(b-2.4)-4*S_(a-1.6),q3=5*S_(b-2.8)-4*S_(a-1.8),q4=3*S_(b-2.4),q5=-4*S_(b-2.2)-4*S_(a-1.4),
            armR=7*S_(a-1.3)-2,foreR=5*S_(a-1.8)-2,handR=6*S_(a-2.3)-2,armL=7*S_(a-1.3)+2,foreL=5*S_(a-1.8)+2,handL=6*S_(a-2.3)+2)
        return U.zero(v,**c)
    return TW,[(0,v,VIS[v])],f,dict(loop=True,speed=VW)
# ================= ① 낫 수평 베기(앞): 오른 낫을 화면 왼쪽 바깥으로 길게 감았다가 앞으로 쓸어내린다 =================
def atk1F():
    t1,c1,out,T=.30,.785,1.34,1.86
    B0=[(.10,dict(x=.0,y=-.03,hips=1,spine=1,chest=2,hw=0))]
    body=Z('F',0)+K('F',*B0)+K('FP',(t1,dict(x=.0,y=.10,hips=0,spine=0,chest=0,hw=0)),(.44,dict(x=-.06,y=.01,hips=3,spine=3,chest=6,hw=0)),(.66,dict(x=-.10,y=-.045,hips=5,spine=5,chest=10,hw=-1)),(.725,dict(x=-.105,y=-.05,hips=5,spine=5,chest=11,hw=-1)))
    body+=K('FA',(c1,dict(x=-.14,y=.02,hips=6,spine=4,chest=8,hw=1)),(HIT,dict(x=.02,y=-.05,hips=-2,spine=-2,chest=-4,hw=0)),(.94,dict(x=.045,y=-.085,hips=-3,spine=-3,chest=-6,hw=-1)),(1.14,dict(x=.04,y=-.07,hips=-3,spine=-2,chest=-5,hw=0)),(out,dict(x=-.03,y=.0,hips=0,spine=0,chest=0,hw=0)))
    body+=K('F',(1.56,dict(x=.02,y=-.06,hips=-1,spine=-1,chest=-1.5,hw=0)))+Z('F',T)
    qs=K('F',(.07,dict(q1=-13,q2=-11,q3=-8,q4=-6,q5=12)),(.18,dict(q1=-10,q2=-9,q3=-6,q4=-5,q5=9)))+K('FP',(.40,dict(q1=0,q2=2,q3=2,q4=0,q5=0)),(.62,dict(q1=-9,q2=-12,q3=-10,q4=-6,q5=10)),(.76,dict(q1=-11,q2=-14,q3=-12,q4=-6,q5=12)))
    qs+=K('FA',(.845,dict(q1=-10,q2=-10,q3=-8,q4=0,q5=6)),(.93,dict(q1=12,q2=13,q3=12,q4=6,q5=-8)),(1.08,dict(q1=-7,q2=-7,q3=-5,q4=-3,q5=4)),(1.24,dict(q1=1,q2=1,q3=1,q4=0,q5=0)))+K('F',(1.5,dict(q1=5,q2=5,q3=4,q4=2,q5=-4)),(1.7,dict(q1=-2,q2=-2,q3=-2,q4=0,q5=2)))
    L1=dict(hips=0,spine=0,chest=0);L2=dict(hips=5,spine=5,chest=10)
    arm=K('F',(.12,dict(armR=4,foreR=4,handR=4,armL=0,foreL=0,handL=0)))+KW('FP',(.31,L1,(196,222,276),(-20,-12,-112)),(.52,L2,(172,196,240),(-6,14,-98)),(.70,L2,(160,176,210),(2,24,-92)),(.75,L2,(158,174,207),(3,25,-91)))
    arm+=KW('FA',(c1,dict(hips=6,spine=4,chest=8),(164,184,214),(-2,-10,-70)),(.825,dict(hips=2,spine=1,chest=2),(200,222,254),(-12,-30,-80)),(HIT,dict(hips=-2,spine=-2,chest=-4),(229,252,298),(-14,-30,-74)),(.93,dict(hips=-3,spine=-3,chest=-6),(238,262,312),(-10,-24,-66)),(1.14,dict(hips=-3,spine=-2,chest=-5),(236,260,309),(-10,-25,-68)),(out,L1,(224,246,290),(-20,-40,-88)))
    arm+=K('F',(1.52,dict(armR=10,foreR=8,handR=12,armL=-4,foreL=-4,handL=-6)),(1.70,dict(armR=2,foreR=3,handR=5,armL=-1,foreL=-2,handL=-3)))+Z('F',T)
    n0=(0,0,0,0);ft=K('F',(.18,dict(fR=n0,fL=n0)))+K('FP',(.27,dict(fR=(.10,.07,-10,0),fL=(-.09,.03,0,0))),(.38,dict(fR=n0,fL=n0)),(.72,dict(fR=n0,fL=n0)))+K('FA',(.80,dict(fR=(.04,-.24,0,0),fL=(.06,.09,-14,.1))),(.86,dict(fR=(0,-.12,0,0),fL=n0)),(1.30,dict(fR=(0,-.12,0,0),fL=n0)))+K('F',(1.46,dict(fR=(-.10,.09,-14,0),fL=(0,.0,0,0))),(1.60,dict(fR=n0,fL=n0)),(T,dict(fR=n0,fL=n0)))
    def ex(t,i):q=bump(t,.50,.62,.74,.80);return dict(q1=1.1*q*S_(t*70),q2=1.*q*S_(t*64+1),q3=1.*q*S_(t*75+2),q5=1.*q*S_(t*66+2),x=.002*q*S_(t*58))
    return go(T,[(0,'F',0),(t1,'FP',0),(c1,'FA',0),(out,'F',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ② X 자 내려찍기(앞): 두 낫을 뿔 위에서 엇걸었다가, 보는 쪽으로 넘겨 발 앞에 X 자로 박는다 =================
def atk2F():
    c1,out,T=.785,1.50,2.06
    body=Z('F',0)+K('F',(.12,dict(x=.0,y=-.075,hips=0,spine=0,chest=0,hw=0)),(.36,dict(x=.0,y=.035,hips=0,spine=0,chest=0,hw=0)),(.54,dict(x=.0,y=.06,hips=0,spine=0,chest=0,hw=0)),(.73,dict(x=.0,y=.07,hips=0,spine=0,chest=0,hw=0)))
    body+=K('FX',(c1,dict(x=.0,y=.20,hips=0,spine=0,chest=0,hw=0)),(HIT,dict(x=.0,y=-.075,hips=0,spine=0,chest=0,hw=0)),(.93,dict(x=.0,y=-.125,hips=0,spine=0,chest=0,hw=0)),(1.05,dict(x=.0,y=-.09,hips=0,spine=0,chest=0,hw=0)),(1.28,dict(x=.0,y=-.10,hips=0,spine=0,chest=0,hw=0)),(out,dict(x=.0,y=.07,hips=0,spine=0,chest=0,hw=0)))
    body+=K('F',(1.70,dict(x=0,y=-.06,hips=0,spine=0,chest=0,hw=0)))+Z('F',T)
    qs=K('F',(.08,dict(q1=-10,q2=-12,q3=-12,q4=-8,q5=12)),(.30,dict(q1=-16,q2=-20,q3=-22,q4=-10,q5=18)),(.70,dict(q1=-20,q2=-26,q3=-30,q4=-12,q5=24)),(.77,dict(q1=-20,q2=-26,q3=-30,q4=-12,q5=24)))+K('FX',(.86,dict(q1=-20,q2=-26,q3=-26,q4=-8,q5=24)),(.94,dict(q1=12,q2=14,q3=14,q4=6,q5=-14)),(1.08,dict(q1=-8,q2=-9,q3=-8,q4=-4,q5=6)),(1.26,dict(q1=1,q2=1,q3=1,q4=0,q5=0)),(out,dict(q1=0,q2=0,q3=0,q4=0,q5=0)))+K('F',(1.7,dict(q1=5,q2=5,q3=4,q4=2,q5=-4)),(1.88,dict(q1=-2,q2=-2,q3=-2,q4=0,q5=2)))
    N={};arm=K('F',(.13,dict(armR=6,foreR=5,handR=5,armL=-6,foreL=-5,handL=-5)))+KW('F',(.40,N,(140,118,122),(40,62,58)),(.58,N,(118,78,60),(62,102,120)),(.75,N,(115,72,52),(65,108,128)))
    arm+=KW('FX',(c1,N,(118,72,52),(62,108,128)),(HIT,N,(242,287,327),(-58,-110,-151)),(.93,N,(239,283,322),(-55,-105,-145)),(1.05,N,(241,286,325),(-57,-109,-149)),(1.28,N,(240,285,324),(-56,-108,-148)),(out,N,(235,269,302),(-54,-89,-120)))
    arm+=K('F',(1.70,dict(armR=10,foreR=10,handR=12,armL=-10,foreL=-10,handL=-12)),(1.88,dict(armR=2,foreR=2,handR=4,armL=-2,foreL=-2,handL=-4)))+Z('F',T)
    n0=(0,0,0,0);ft=K('F',(.70,dict(fR=n0,fL=n0)))+K('FX',(.80,dict(fR=(.06,.10,-10,0),fL=(-.05,.10,-10,0))),(.86,dict(fR=n0,fL=n0)),(1.46,dict(fR=n0,fL=n0)))+K('F',(1.60,dict(fR=(-.08,.07,-10,0),fL=(.08,.07,-10,0))),(1.74,dict(fR=n0,fL=n0)),(T,dict(fR=n0,fL=n0)))
    def ex(t,i):
        q=bump(t,.44,.58,.74,.79);o=dict(q1=1.*q*S_(t*70),q2=1.*q*S_(t*64+1),q3=1.*q*S_(t*75+2),q5=1.*q*S_(t*69+3))
        r=82*smooth((t-.745)/.04) if i==0 else -78*(1-smooth((t-c1)/.075))-20*bump(t,.80,.86,1.30,1.50) if i==1 else 0.   # 보는 쪽으로 넘어오는 각도
        o['armR']=o['armL']=(0,0,r);return o
    return go(T,[(0,'F',0),(c1,'FX',0),(out,'F',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ① 낫 베기(뒤): 몸을 낮춰 낫을 머리 위로 감았다가, 솟구치며 왼쪽 위에서 오른쪽 위로 크게 가른다. 낫날은 팔보다 늦게 따라온다 =================
def atk1B():
    t1,c1,out,T=.30,.785,1.34,1.86
    body=Z('B',0)+K('B',(.10,dict(x=-.012,y=-.035,hips=1,spine=1,chest=2,hw=0)))+K('BP',(t1,dict(x=-.05,y=.13,hips=12,spine=8,chest=14,hw=0)),(.46,dict(x=-.01,y=.0,hips=0,spine=0,chest=1,hw=0)),(.66,dict(x=-.04,y=-.045,hips=-2,spine=-2,chest=-4,hw=1)),(.725,dict(x=-.045,y=-.05,hips=-2,spine=-2,chest=-4.5,hw=1)))
    body+=K('BA',(c1,dict(x=-.10,y=-.07,hips=-12,spine=-8,chest=-16,hw=0)),(HIT,dict(x=.0,y=-.02,hips=1,spine=1,chest=3,hw=0)),(.94,dict(x=.02,y=-.045,hips=3,spine=2,chest=5,hw=1)),(1.14,dict(x=.015,y=-.035,hips=2,spine=2,chest=4,hw=0)),(out,dict(x=-.03,y=-.03,hips=0,spine=0,chest=0,hw=0)))
    body+=K('B',(1.56,dict(x=.015,y=-.06,hips=-1,spine=-1,chest=-1.5,hw=0)))+Z('B',T)
    qs=K('B',(.07,dict(q1=-13,q2=-11,q3=-8,q4=-6,q5=0)),(.18,dict(q1=-10,q2=-9,q3=-6,q4=-5,q5=0)))+K('BP',(.40,dict(q1=0,q2=2,q3=2,q4=0,q5=0)),(.62,dict(q1=-9,q2=-12,q3=-10,q4=-6,q5=0)),(.76,dict(q1=-11,q2=-14,q3=-12,q4=-6,q5=0)))
    qs+=K('BA',(.845,dict(q1=9,q2=10,q3=9,q4=6,q5=0)),(.95,dict(q1=-9,q2=-10,q3=-9,q4=-5,q5=0)),(1.10,dict(q1=4,q2=4,q3=3,q4=2,q5=0)),(1.26,dict(q1=0,q2=0,q3=0,q4=0,q5=0)))+K('B',(1.5,dict(q1=5,q2=5,q3=4,q4=2,q5=0)),(1.7,dict(q1=-2,q2=-2,q3=-2,q4=0,q5=0)))
    L2=dict(hips=-2,spine=-2,chest=-4)
    arm=K('B',(.12,dict(armR=-6,foreR=-5,handR=-5,armL=3,foreL=2,handL=2)))+KW('BP',(.31,dict(hips=12,spine=8,chest=14),(170,146,112),(-28,-30,-92)),(.50,L2,(138,92,16),(-17,-18,-92)),(.68,L2,(148,112,92),(-12,-12,-86)),(.75,L2,(150,116,112),(-11,-11,-85)))
    arm+=KW('BA',(c1,dict(hips=-12,spine=-8,chest=-16),(118,124,196),(-22,-24,-88)),(.825,dict(hips=-4,spine=-3,chest=-5),(78,84,180),(-34,-40,-104)),(HIT,dict(hips=1,spine=1,chest=3),(50,48,146),(-36,-44,-110)),(.93,dict(hips=3,spine=2,chest=5),(40,34,112),(-30,-36,-100)),(1.14,dict(hips=2,spine=2,chest=4),(43,38,120),(-31,-37,-101)),(out,dict(),(76,86,176),(-34,-36,-94)))
    arm+=K('B',(1.52,dict(armR=-28,foreR=-14,handR=-18,armL=3,foreL=2,handL=3)),(1.70,dict(armR=-3,foreR=-4,handR=-7,armL=1,foreL=1,handL=2)))+Z('B',T)
    n0=(0,0,0,0);ft=K('B',(.14,dict(fR=n0,fL=n0)))+K('BP',(.25,dict(fR=(0,.03,-6,0),fL=(-.06,.09,-12,0))),(.37,dict(fR=n0,fL=n0)),(.72,dict(fR=n0,fL=n0)))+K('BA',(.80,dict(fR=(.05,.02,0,0),fL=(.05,.035,-8,0))),(.86,dict(fR=n0,fL=n0)),(1.30,dict(fR=n0,fL=n0)))+K('B',(1.46,dict(fR=(-.08,.08,-14,0),fL=n0)),(1.60,dict(fR=n0,fL=n0)),(T,dict(fR=n0,fL=n0)))
    def ex(t,i):q=bump(t,.50,.62,.74,.80);return dict(q1=1.1*q*S_(t*70),q2=1.*q*S_(t*64+1),q3=1.*q*S_(t*75+2),x=.002*q*S_(t*58))
    return go(T,[(0,'B',0),(t1,'BP',0),(c1,'BA',0),(out,'B',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ② X 자 내려찍기(뒤): 두 낫을 뿔 위에서 엇걸었다가 몸을 숙이며 앞(화면 오른쪽 위)으로 X 자로 박는다 =================
def atk2B():
    c1,out,T=.785,1.50,2.06;N={}
    body=Z('B',0)+K('B',(.12,dict(x=.0,y=-.075,hips=0,spine=0,chest=0,hw=0)),(.36,dict(x=.0,y=.035,hips=1,spine=1,chest=2,hw=0)),(.54,dict(x=.0,y=.06,hips=2,spine=2,chest=3,hw=0)),(.73,dict(x=-.01,y=.07,hips=2.5,spine=2,chest=4,hw=0)))
    body+=K('BX',(c1,dict(x=-.06,y=.31,hips=20,spine=13,chest=22,hw=0)),(HIT,dict(x=.10,y=.0,hips=-3,spine=-2,chest=-4,hw=0)),(.93,dict(x=.12,y=-.06,hips=-5,spine=-4,chest=-7,hw=-1)),(1.05,dict(x=.115,y=-.03,hips=-4,spine=-3,chest=-5,hw=0)),(1.28,dict(x=.115,y=-.04,hips=-4,spine=-3,chest=-6,hw=0)),(out,dict(x=.02,y=.12,hips=8,spine=5,chest=9,hw=0)))
    body+=K('B',(1.72,dict(x=.02,y=-.06,hips=-1,spine=-1,chest=-1.5,hw=0)))+Z('B',T)
    qs=K('B',(.08,dict(q1=-10,q2=-12,q3=-12,q4=-8,q5=0)),(.30,dict(q1=-16,q2=-20,q3=-20,q4=-10,q5=0)),(.70,dict(q1=-20,q2=-26,q3=-27,q4=-12,q5=0)),(.77,dict(q1=-20,q2=-26,q3=-27,q4=-12,q5=0)))+K('BX',(.86,dict(q1=-20,q2=-24,q3=-24,q4=-8,q5=0)),(.94,dict(q1=12,q2=14,q3=14,q4=6,q5=0)),(1.08,dict(q1=-8,q2=-9,q3=-8,q4=-4,q5=0)),(1.26,dict(q1=1,q2=1,q3=1,q4=0,q5=0)),(out,dict(q1=0,q2=0,q3=0,q4=0,q5=0)))+K('B',(1.7,dict(q1=5,q2=5,q3=4,q4=2,q5=0)),(1.88,dict(q1=-2,q2=-2,q3=-2,q4=0,q5=0)))
    B1=dict(hips=2,spine=2,chest=3);X1=dict(hips=20,spine=13,chest=22);X2=dict(hips=-3,spine=-2,chest=-4);X3=dict(hips=-5,spine=-4,chest=-7)
    arm=K('B',(.13,dict(armR=6,foreR=5,handR=5,armL=-6,foreL=-5,handL=-5)))+KW('B',(.40,B1,(140,118,122),(40,62,58)),(.58,B1,(118,78,60),(62,102,120)),(.75,B1,(115,72,52),(65,108,128)))
    arm+=turn(KW('BX',(c1,X1,(112,66,46),(58,96,112)),(HIT,X2,(-64,24,-57),(24,11,-122)),(.93,X3,(-69,16,-63),(19,6,-130)),(1.05,X2,(-66,20,-60),(22,9,-126)),(1.28,X3,(-68,18,-61),(20,7,-128)),(out,dict(hips=8,spine=5,chest=9),(-112,-66,-76),(0,-8,-96))),'armR',-360,after=.8)
    arm+=turn(K('B',(1.70,dict(armR=10,foreR=10,handR=12,armL=6,foreL=4,handL=5)),(1.88,dict(armR=2,foreR=2,handR=4,armL=1,foreL=1,handL=2)))+Z('B',T),'armR',-360)
    n0=(0,0,0,0);ft=K('B',(.70,dict(fR=n0,fL=n0)))+K('BX',(.80,dict(fR=(.0,.02,0,0),fL=(-.05,.12,-12,0))),(.86,dict(fR=n0,fL=n0)),(1.46,dict(fR=n0,fL=n0)))+K('B',(1.60,dict(fR=(-.02,.05,-10,0),fL=(.08,.08,-12,0))),(1.74,dict(fR=n0,fL=n0)),(T,dict(fR=n0,fL=n0)))
    def ex(t,i):q=bump(t,.44,.58,.74,.79);return dict(q1=1.*q*S_(t*70),q2=1.*q*S_(t*64+1),q3=1.*q*S_(t*75+2),handR=.9*q*S_(t*66),handL=.9*q*S_(t*61+1))
    return go(T,[(0,'B',0),(c1,'BX',0),(out,'B',0)],[body+qs+arm+ft],ex,snap=.72,hit=HIT)
# ================= ③ 시전(앞): 두 낫으로 저를 끌어안았다가 확 놓아 버린다 =================
def castF(v='F'):
    T=2.30;N={}
    body=Z(v,0)+K(v,(.22,dict(x=.0,y=.045,hips=0,spine=0,chest=0,hw=0)),(.30,dict(x=.0,y=.045,hips=0,spine=0,chest=0,hw=0)),(.52,dict(x=.0,y=-.12,hips=0,spine=0,chest=0,hw=-2)),(.86,dict(x=.0,y=-.155,hips=0,spine=0,chest=0,hw=-3)),(.90,dict(x=.0,y=-.15,hips=0,spine=0,chest=0,hw=-3)),(REL,dict(x=.0,y=.07,hips=0,spine=0,chest=0,hw=0)),(1.08,dict(x=.0,y=.085,hips=0,spine=0,chest=0,hw=0)),(1.40,dict(x=.0,y=.065,hips=0,spine=0,chest=0,hw=0)),(1.74,dict(x=0,y=-.05,hips=0,spine=0,chest=0,hw=0)),(1.98,dict(x=0,y=-.012,hips=0,spine=0,chest=0,hw=0)))+Z(v,T)
    qs=K(v,(.14,dict(q1=-18,q2=-12,q3=4,q4=-6,q5=16)),(.30,dict(q1=-20,q2=-13,q3=6,q4=-6,q5=18)),(.52,dict(q1=22,q2=20,q3=16,q4=10,q5=-22)),(.86,dict(q1=28,q2=25,q3=20,q4=12,q5=-26)),(.90,dict(q1=27,q2=24,q3=19,q4=11,q5=-25)),(.975,dict(q1=-24,q2=-16,q3=10,q4=-10,q5=22)),(1.06,dict(q1=-32,q2=-20,q3=14,q4=-12,q5=30)),(1.42,dict(q1=-25,q2=-15,q3=9,q4=-8,q5=23)),(1.72,dict(q1=7,q2=6,q3=3,q4=3,q5=-4)),(1.95,dict(q1=-2,q2=-2,q3=-1,q4=0,q5=1)))
    arm=K(v,(.10,dict(armR=2,foreR=0,handR=0,armL=-2,foreL=0,handL=0)))+KW(v,(.32,N,(180,186,196),(0,-6,-16)),(.56,N,(240,340,406),(-60,-160,-226)),(.86,N,(236,345,414),(-56,-165,-234)),(.905,N,(236,343,410),(-56,-163,-230)),(REL,N,(166,168,172),(14,12,8)),(1.06,N,(150,138,132),(30,42,48)),(1.20,N,(154,143,138),(26,37,42)),(1.42,N,(156,146,142),(24,34,38)))+K(v,(1.76,dict(armR=4,foreR=5,handR=6,armL=-4,foreL=-5,handL=-6)),(2.02,dict(armR=0,foreR=1,handR=2,armL=0,foreL=-1,handL=-2)))+Z(v,T)
    def ex(t,i):
        q=bump(t,.40,.56,.88,.93);r=bump(t,1.0,1.08,1.36,1.6);w=S_(t*72)
        return dict(q1=(1.5*q+2.2*r)*w,q2=(1.4*q+2.*r)*S_(t*66+1),q3=(1.3*q+2.*r)*S_(t*77+2),q5=(1.4*q+2.*r)*S_(t*69+3),x=(.004*q+.003*r)*S_(t*74),chest=.5*q*S_(t*61),handR=1.6*q*S_(t*70),handL=1.6*q*S_(t*65+1))
    return go(T,[(0,v,0)],[body+qs+arm],ex,snap=.90,hit=REL)
def hitF(v='F'):
    T=.62;g=1 if v=='F' else -1
    k=Z(v,0)+K(v,(.05,dict(x=-.05,y=.012,hips=4,spine=4,chest=8,hw=11)),(.15,dict(x=-.065,y=-.085,hips=2,spine=2,chest=3,hw=-3)),(.33,dict(x=-.02,y=-.05,hips=-1.5,spine=-1,chest=-2.5,hw=0)))+Z(v,T)
    k+=K(v,(.06,dict(q1=10,q2=12,q3=12,q4=6,q5=10)),(.17,dict(q1=-16,q2=-15,q3=-12,q4=-8,q5=-12)),(.34,dict(q1=5,q2=5,q3=4,q4=2,q5=4)))
    k+=K(v,(.07,dict(armR=12,foreR=9,handR=8,armL=14,foreL=10,handL=8)),(.19,dict(armR=-10,foreR=-9,handR=-12,armL=2,foreL=-6,handL=-10)),(.38,dict(armR=3,foreR=3,handR=4,armL=-3,foreL=2,handL=3)))
    n0=(0,0,0,0);k+=K(v,(.09,dict(fR=n0,fL=(-.03,.06,-10,0))),(.20,dict(fR=n0,fL=n0)),(.50,dict(fR=n0,fL=n0)))
    return go(T,[(0,v,0)],[k])
# ================= 쓰러짐(앞·뒤): 제 원화로 버티다가 팔꿈치가 꺾이는 순간 옆 원화로 갈아입고 엎어진다 =================
def deathF(v='F'):
    T=2.9;t9=.665;px,py=.78,.02;K9=[(t,d) for t,d in deathS(keys=True) if t>=.655]
    k=Z(v,0)+K(v,(.06,dict(x=-.03,y=.015,hips=5,spine=5,chest=10,hw=14)),(.20,dict(x=-.04,y=-.08,hips=2,spine=1,chest=1,hw=-3)),(.40,dict(x=.02,y=-.23,hips=-7,spine=-7,chest=-10,hw=-7)),(.60,dict(x=.03,y=-.27,hips=-9,spine=-8,chest=-13,hw=-6)))
    k+=K(v,(.07,dict(q1=12,q2=14,q3=14,q4=6,q5=6)),(.24,dict(q1=-18,q2=-18,q3=-14,q4=-8,q5=-8)),(.42,dict(q1=2,q2=2,q3=2,q4=0,q5=0)),(.60,dict(q1=-12,q2=-12,q3=-10,q4=-6,q5=4)))
    k+=K(v,(.07,dict(armR=10,foreR=9,handR=8,armL=14,foreL=12,handL=10)),(.22,dict(armR=-12,foreR=-9,handR=-10,armL=14,foreL=8,handL=10)),(.42,dict(armR=8,foreR=7,handR=7,armL=6,foreL=0,handL=0)),(.62,dict(armR=8,foreR=6,handR=6,armL=10,foreL=6,handL=0)))
    b9=deg(U.C.mat(v,'handL')[0]);k+=[(a,dict(plL=np.array(q,float))) for a,q in((.18,(0,px,py,b9+16)),(.36,(1,px,py,b9+16)),(.62,(1,.80,py,8)))]
    n0=(0,0,0,0);k+=K(v,(.40,dict(fR=n0,fL=n0)),(.60,dict(fR=n0,fL=n0)))+K('S',(.66,dict(fR=n0,fL=n0)))
    def ex(t,i):q=bump(t,.36,.44,.60,.68);r=bump(t,1.3,1.36,1.66,1.76);return dict(x=.004*q*S_(t*62),chest=(.8*q+.4*r)*S_(t*66),q1=2.2*q*S_(t*71),q2=2.2*q*S_(t*77+1),q3=2.*q*S_(t*68+2),hw=1.2*r*S_(t*58))
    return go(T,[(0,v,0),(t9,'S',0)],[k+K9],ex,bend=DB)
def still(v,T):return T,[(0,v,VIS[v])],lambda t,i:U.zero(v,x=.0003*S_(t*9),chest=.03*S_(t*9)),dict(loop=T in(TI,TW))
def all_clips(K_,vis):
    global U
    VIS.update(vis);U=Uni(K_.C,turn={('SX','armR'):-360});out={};meta={};only=os.environ.get('ONLY','')
    G={'idleS':lambda:idle('S'),'walkS':walkS,'atk1S':atk1S,'atk2S':atk2S,'castS':castS,'hitS':hitS,'deathS':deathS,'idleF':lambda:idle('F'),'walkF':lambda:walkF('F'),'atk1F':atk1F,'atk2F':atk2F,'castF':castF,'hitF':hitF,'deathF':deathF,'idleB':lambda:idle('B'),'walkB':lambda:walkF('B'),'atk1B':atk1B,'atk2B':atk2B,'castB':lambda:castF('B'),'hitB':lambda:hitF('B'),'deathB':lambda:deathF('B')}
    for v in 'SFB':
        for n,T in dict(idle=TI,walk=TW,atk1=1.86,atk2=2.06,cast=2.3,hit=.62,death=2.9).items():
            q=n+v;g=G.get(q)
            if only and not any(q.startswith(o) for o in only.split(',')):g=None
            dur,segs,fn,m=g() if g else still(v,T);m=dict(m);c,x=bake9(U,dur,segs,fn,fps=m.pop('fps',30));out[q]=c;meta[q]=dict(**m,**x)
    return out,meta
