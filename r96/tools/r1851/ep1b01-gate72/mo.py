"""교만의 잔향·제72문 동작. 걷지 않는다: 옷자락 뿌리가 바닥을 짚어 몸을 끌고, 고개는 늘 내려다본다. 일흔두 문의 인장이 몸 둘레를 돌다가 때릴 때마다 조였다 터진다.
① 긴 팔 찌르기: 몸을 말아 웅크렸다가 팔이 자라며 꿰뚫는다  ② 뿌리 솟구침: 두 팔을 들어 올렸다가 땅을 짚으면 뿌리 팔 셋이 솟는다  ③ 72 그림자: 절하듯 인장을 끌어모았다가 한꺼번에 쏘아 보낸다"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View
VIS=dict(S=[1],SR=[2],SA=[3],SW=[4],SX=[5],F=[6],FR=[7],FA=[8],B=[9],BR=[10],BA=[11]);TI=5.6;TW=1.6
scale=lambda n:.9 if 'seal' in n else .72
CH5=['c0','c1','c2','c3','c4'];ROOTS=['rA','rB','rC'];RTX=dict(rA=.70,rB=1.04,rC=1.40);LIFT=(.92,1.35)      # RTX: 뿌리 팔이 솟는 자리(m). 영웅은 .95 에 선다
# ---------------- 인장 고리: 타원 위 22자리
NQ=22;CX,CY,RX,RY=.02,1.055,.775,.965
_a=np.linspace(0,2*np.pi,2001);_p=np.stack([RX*np.cos(_a),RY*np.sin(_a)],1);_s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_p,axis=0),axis=1))];_s/=_s[-1]
def onring(u):a=np.interp(u%1.,_s,_a);return RX*math.cos(a),RY*math.sin(a),math.atan2(RY*math.cos(a),-RX*math.sin(a))      # 자리와 접선 방향
Q0=[onring(k/NQ) for k in range(NQ)];rs=np.random.RandomState(4);RN=rs.rand(NQ,4)
def seals(t,R,sh=None,dead=None):
    """R: (밀린 칸, 크기, 가운데 x, y). sh: 쏘아 보내기 0~1 함수(번호 → 몫), dead: 고리가 끊어진 시각"""
    ph,k,cx,cy=R;o={}
    for i in range(NQ):
        x,y,a=onring((i+ph)/NQ);x=CX+cx+x*k;y=CY+cy+y*k
        if sh:
            w,tx,ty,ta=sh(i)
            if w>0:x+=(tx-x)*w;y+=(ty-y)*w;a+=wrap(ta-a)*min(1,w*1.6)
        if dead is not None:      # 끊어진 인장은 하나씩 떨어져 한 번 튀고 눕는다
            td=dead+.05+.55*RN[i,0]*(1.2-y/2.6);u=t-td
            if u>0:
                vy=.5*RN[i,1];g=9.;h=y-.035;T1=(vy+math.sqrt(vy*vy+2*g*h))/g;fl=.035-.75*RN[i,3]**1.4;vx=(RN[i,2]-.5)*.9
                if u<T1:y=y+vy*u-g*u*u/2;x+=vx*u;a+=(RN[i,3]-.5)*5*u
                else:
                    e=u-T1;vb=1.1+.5*RN[i,1];Tb=2*vb/g;x+=vx*T1+vx*.35*min(e,Tb);y=fl+(max(0,vb*e-g*e*e/2) if e<Tb else 0);b=a+(RN[i,3]-.5)*5*T1;flat=math.pi*round(b/math.pi)+(RN[i,2]-.5)*.35;m=smooth(min(1,e/(Tb+.12)));a=b+(flat-b)*m
        x0,y0,a0=Q0[i];o[f'@q{i:02d}']=(x-(CX+x0),y-(CY+y0));o[f'q{i:02d}']=math.degrees(wrap(a-a0))
    return o
def rig(b):
    C=b.C;R=C.R;A=b.c.ART
    for i in range(NQ):
        x,y,a=Q0[i];d=np.array([math.cos(a),math.sin(a)])*.1;z=.20 if y<-.50*RY else -.22;p=np.array([CX+x,CY+y+z*math.tan(EL)])
        R.add(f'q{i:02d}',np.r_[p,z],np.r_[p+d,z],'root');C.pt['S'][f'q{i:02d}']=(p,p+d)
    for n,x in RTX.items():R.add(n,np.array([x,-.02,.26]),np.array([x,.62,.26]),'root');C.pt['S'][n]=(np.array([x,-.02]),np.array([x,.62]))
    b.chip('chA','SA',[(560,850),(600,838),(652,842),(600,868)],.20,90);b.chip('chB','SA',[(200,585),(300,570),(300,600),(190,630)],.20,90);b.chip('chC','B',[(345,600),(395,540),(400,600),(350,650)],.20)
def plates(b):
    C=b.C;A=b.c.ART
    for nm,(p0,p1) in dict(A=((240,512),(243,412)),B=((785,512),(780,412))).items():
        for i in range(0 if nm=='A' else 1,NQ,2):
            w=f's{nm}{i}';C.V[w]=View(400*1.22,511,928);C.pt[w]={};C.paint(w,**{f'q{i:02d}':(p0,p1)});C.plate(f'!seal{nm}_C',w,0,0.,{f'q{i:02d}':1},gs=34,name=f'seal{i}',zs=lambda q,z=C.R.J[f'q{i:02d}'][2]:np.full(len(q),z),lift=False)
    for n,k,sg in zip(ROOTS,(1.12,1.34,.98),(1,-1,1)):
        for v,sl,zz in (('SX',5,.26),('FA',8,.85),('BA',11,-.85)):
            w=f'{n}{v}';C.V[w]=View(A['SA']['PX']/k,512,930);C.pt[w]={};C.paint(w,**{n:((738,362),(930,336))});C.plate('!rt_SA',w,sl,0.,{n:1},gs=30,name=f'{n}_{v}',zs=lambda q,z=zz:np.full(len(q),z),lift=False)
# ---------------- 옷자락 물결(뿌리가 스스로 꿈틀거린다)
IX={n:i for i,n in enumerate([*CH5,'kA','kB','kC','kD'])}
def writhe(T,per,k=1.,step=0.,v='S'):
    o={}
    for j,n in enumerate(CH5):
        a=[1.5*k,4.*k,8.*k];o[n]=wave(3,[x*(1.25 if j in(0,4) else .8) for x in a],per,T,ph=j*2.1)
        if step:   # 걸을 때: 앞자락 뿌리가 뻗어 짚고, 뒷자락은 끌린다
            s=(1 if v=='S' else (-1 if j<2 else 1 if j>2 else 0));o[n]=wave(3,[step*.35,step*.8,step*1.2],per,T,ph=(0 if j%2 else math.pi)+j*.35,bias=[(-3 if v=='S' else 0),(-5 if v=='S' else 0),(-6 if v=='S' else 0)])
    return o
CHAINS={**{n:dict(w=8.2-.2*j,c=4.4,g=0,wind=.8,gm=.25,max=18,up=.8,taper=.93,fl=.012) for j,n in enumerate(CH5)},**{n:dict(w=6.6,c=3.2,g=0,wind=1.3,gm=.35,max=26,up=.7,taper=.93) for n in('kA','kB','kC','kD')}}
def X(b):
    tip=['kA1','kB1','kC1'];hem=['c0','c1','c3','c4'];hm=[f'{h}2' for h in hem];A_=[0,1,2]
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.14,13,.36),('chest',.20,14,.34),('head',-.30,16,.26),('armR',.16,10,.26),('armL',.24,10,.24))},rings=[dict(c=CH5,k=.35,max=1.4,min=.5,open=1)],card=dict(keep='^(q\\d|r[ABC])',aim=.36,wind=dict(idle=.6,walk=1.3,death=.1,burst=2.),grow=['armL','armR',*ROOTS]),
        shed=dict(atk1=[[.86,6,['handL',*tip],-1,1.,A_]],atk2=[[.86,10,ROOTS,0,1.2,A_]],cast=[[.98,10,[*tip,*hm],0,1.5,A_]],hit=[[.03,4,['chest','kA1'],-1,.9,A_]],death=[[.06,4,['chest',*tip],-1,.9,A_],[.95,8,hm,0,1.,A_],[1.5,6,['chest','head',*tip],0,.7,A_]]))
# ================= 서 있기 · 걷기 =================
def idle(v):
    g=dict(S=1.,F=.55,B=.55)[v];m=-1 if v=='B' else 1
    def f(t):
        a=PI2*t/TI;b=2*a;n=tick(t,3.5,.42,TI)
        c=dict(y=.010*S_(b-1.2),x=.014*S_(a)*(1 if v=='S' else 1.4),hips=.7*S_(a-.2)*g,spine=.9*S_(b-1.4)*g,chest=1.3*S_(b-1.9)*g+.6*S_(a-.6),neck=-.7*S_(b-2.2)*g,head=((-2.6*S_(a-1.1)-5.5*n) if v=='S' else (2.2*S_(a-1.1)+4*n)*m))
        if v=='S':c.update(armL=3.4*S_(a-.5)+1.3*S_(b),foreL=2.6*S_(a-1.1)+4*n,handL=5*S_(b-1.9)+9*n,armR=1.6*S_(b-1.),foreR=2.2*S_(a-1.6),handR=4.*S_(b-2.4))
        else:
            for s,q in(('R',-1),('L',1)):c['arm'+s]=q*(3.*S_(a-.4)+1.2*S_(b));c['fore'+s]=q*(3.*S_(a-1.));c['hand'+s]=q*(5*S_(b-1.7)+7*n)
        return add(c,seals(t,(2*t/TI,1+.012*S_(b-.6),0,.010*S_(a))))
    return f
def walk(v):
    m=-1 if v=='B' else 1
    def f(t):
        a=PI2*t/TW;b=2*a
        if v=='S':c=dict(x=.02*S_(b),y=-.02-.030*C_(b-.3),hips=-5.5-2.2*S_(b-.4),spine=-2-1.2*S_(b-.9),chest=-3-2.2*S_(b-1.3),neck=2+1.*S_(b-1.6),head=5+2.4*S_(b-2.),armL=-6+5*S_(b-.8),foreL=4*S_(b-1.4),handL=-4+7*S_(b-2.),armR=2.5*S_(b-.9),foreR=3*S_(b-1.5),handR=4*S_(b-2.1))
        else:
            c=dict(x=.060*S_(a),y=-.02-.032*C_(b-.3),hips=3.2*S_(a-.35),spine=1.8*S_(a-.8),chest=-2.6*S_(a-.2)+1.*S_(a-1.2),neck=-1.2*S_(a-1.),head=-2.6*S_(a-1.3))
            for s,q in(('R',-1),('L',1)):c['arm'+s]=q*(-6+5*S_(b-.6))+4*S_(a-.8);c['fore'+s]=q*5*S_(b-1.3);c['hand'+s]=q*8*S_(b-2.)
        return add(c,seals(t,(2*t/TW,1.,-.04 if v=='S' else 0,.014*S_(b-.8))))
    return f
def rg(*L):
    K=[(t,np.array(v,float)) for t,v in L];return lambda t:track(K,t)
def ring(R,sh=None,dead=None):
    return lambda t,i:seals(t,R(t),(lambda k:sh(k,t)) if sh else None,dead)
HIDE={n:[[0,.001]] for n in ROOTS}
def burst(t0=.80,order=(0,1,2),big=1.,out=1.34):
    """땅에서 솟는 뿌리 팔"""
    o={}
    for n,j in zip(ROOTS,order):q=t0+.035*j;o[n]=[[0,.001],[q-.01,.001],[q+.07,1.12*big],[q+.13,.98*big],[q+.30,1.03*big],[out+.03*j,.98*big],[out+.20+.03*j,.001]]
    return o
# ================= ① 긴 팔 찌르기 =================
def atk1(v):
    T=1.86;c1=.30;c2=.76;out=1.40;R=rg((0,(0,1,0,0)),(.34,(-1.6,.93,-.05,-.05)),(.70,(-2.6,.84,-.10,-.08)),(.76,(-2.4,.86,-.06,-.06)),(HIT+.02,(.2,1.0,-.13,.02)),(1.05,(.8,.97,-.12,.0)),(1.4,(.4,1.0,-.02,0)),(T,(0,1,0,0)))
    if v=='S':
        s0=[(0,''),(.12,'x=.02 y=.015 hi=2 ch=4 he=-4 aL=8,4,6 aR=3,4,0'),(c1,'x=-.05 y=-.07 hi=-7 sp=-6 ch=-10 nk=-6 he=-8 aL=-34,-24,-20 aR=-4,-6,0')]
        s1=[(c1,'x=-.04 y=.03 hi=6 sp=3 ch=6 nk=3 he=8 aR=8,5,4 aL=10,8,6'),(.46,'x=-.09 y=-.03 hi=1 sp=0 ch=0 he=-2 aR=-3,-3,-3 aL=-6,-8,-10'),(.66,'x=-.13 y=-.05 hi=3 sp=1 ch=1 he=-5 aR=-6,-5,-5 aL=-10,-14,-16'),(c2,'x=-.07 y=-.03 hi=-6 sp=-3 ch=-5 he=2 aR=0 aL=6,4,4')]
        s2=[(c2,'x=-.10 y=.03 hi=12 sp=5 ch=7 nk=-3 he=-9 aL=4,2,-4 aR=-2,-3,0'),(HIT,'x=-.02 y=-.14 hi=-9 sp=-5 ch=-9 nk=3 he=12 aL=-25,-9,-4 aR=-13,-7,-6'),(.95,'x=.0 y=-.17 hi=-11 sp=-6 ch=-11 nk=3 he=15 aL=-28,-10,-14 aR=-17,-9,-9'),(1.16,'x=-.01 y=-.15 hi=-9 sp=-5 ch=-9 nk=3 he=12 aL=-25,-9,-4 aR=-13,-5,-2'),(out,'x=.0 y=0 hi=6 sp=3 ch=5 he=-3 aL=-14,-8,-4 aR=-4,-3,-2')]
        s3=[(out,'x=.05 y=-.035 hi=-6 sp=-4 ch=-6 he=-3 aL=-8,4,8 aR=0,2,0'),(1.62,'x=.01 y=.012 hi=1 ch=1.5 he=-1 aL=4,3,4'),(T,'')]
        gr={'armL':[[0,1],[c2-.001,1],[c2,.76],[HIT,1.09],[.95,1.13],[1.16,1.05],[out-.001,.86],[out,1]]}
        return make(K,None,T,[(0,'S',VIS['S'],s0),(c1,'SR',VIS['SR'],s1),(c2,'SA',VIS['SA'],s2),(out,'S',VIS['S'],s3)],ring(R),snap=.74,hit=HIT,grow=gr)
    if v=='F':
        s0=[(0,''),(.12,'y=.02 ch=1 he=-3 aR=-10,-6,-6 aL=10,6,6'),(c1,'x=-.02 y=-.05 hi=2 ch=4 he=-6 aR=24,20,14 aL=-6,-4,0')]
        s1=[(c1,'x=-.02 y=.02 hi=-1 ch=-2 he=5 aR=-8,-6,0 aL=4,3,0'),(.48,'x=-.04 y=-.03 hi=2 ch=4 he=-5 aR=5,6,6 aL=8,6,6'),(.67,'x=-.05 y=-.045 hi=3 ch=5 he=-7 aR=7,8,8 aL=11,8,8'),(c2,'x=-.02 y=-.02 hi=0 ch=0 he=0 aR=0 aL=2')]
        s2=[(c2,'x=-.05 y=.05 hi=3 ch=4 he=-5 aR=-10,-6,0 aL=6,6'),(HIT,'x=.03 y=-.05 hi=-2 ch=-4 he=5 aR=3,1,0 aL=-8,-6,-6'),(.96,'x=.035 y=-.065 hi=-3 ch=-5 he=7 aR=4,2,0 aL=-10,-8,-8'),(1.16,'x=.03 y=-.04 hi=-2 ch=-3 he=4 aR=3,1,0 aL=-6,-4,-4'),(out,'y=0 hi=1 ch=1 he=-2 aR=-3,-2,0 aL=2')]
        s3=[(out,'y=-.03 hi=-1 ch=-2 he=2 aR=10,8,6 aL=-4,-2,0'),(1.6,'y=.01 ch=.6 he=-1 aR=-3,-2,-2 aL=3,2,2'),(T,'')]
        gr={'armR':[[0,1],[c2-.001,1],[c2,.62],[HIT,1.20],[.96,1.27],[1.16,1.16],[out-.001,.74],[out,1]]}
        return make(K,None,T,[(0,'F',VIS['F'],s0),(c1,'FR',VIS['FR'],s1),(c2,'FA',VIS['FA'],s2),(out,'F',VIS['F'],s3)],ring(R0(R)),snap=.74,hit=HIT,grow=gr)
    s0=[(0,''),(.12,'y=.02 ch=-1 he=3 aL=6,4,4 aR=-6,-4,-4'),(c1,'x=-.01 y=-.04 hi=-2 ch=-3 he=5 aL=26,24,16 aR=4,2')]
    s1=[(c1,'x=-.02 y=.0 hi=2 ch=2 he=-4 aL=-12,-10,-8'),(.48,'x=-.04 y=-.03 hi=-2 ch=-4 he=6 aL=6,8,10 aR=-4,-4'),(.67,'x=-.05 y=-.045 hi=-3 ch=-5 he=8 aL=9,11,14 aR=-6,-6'),(c2,'x=-.02 y=-.01 hi=0 ch=0 he=0 aL=-4,-2,0')]
    s2=[(c2,'x=-.04 y=.04 hi=3 ch=5 he=-6 aL=14,10,6 aR=6,4'),(HIT,'x=.05 y=-.02 hi=-3 ch=-4 he=4 aL=-3,-2,0 aR=-6,-4'),(.96,'x=.06 y=-.03 hi=-4 ch=-5 he=6 aL=-5,-3,-3 aR=-8,-6'),(1.16,'x=.045 y=-.015 hi=-2 ch=-3 he=3 aL=-2,-1,2 aR=-4,-3'),(out,'y=0 hi=1 ch=2 he=-2 aL=-8,-10,-8')]
    s3=[(out,'y=-.03 hi=-1 ch=-2 he=2 aL=18,12,8'),(1.6,'y=.01 ch=.6 he=-1 aL=-3,-2,-2'),(T,'')]
    gr={'armL':[[0,1],[c2-.001,1],[c2,.8],[HIT,1.10],[.96,1.14],[1.16,1.06],[out-.001,.84],[out,1]]}
    return make(K,None,T,[(0,'B',VIS['B'],soft(s0)),(c1,'BR',VIS['BR'],soft(s1,'R')),(c2,'BA',VIS['BA'],soft(s2,'R')),(out,'B',VIS['B'],soft(s3))],ring(R0(R)),snap=.74,hit=HIT,grow=gr)
def R0(R):return lambda t:R(t)*np.array([1,1,0,1.])      # 앞·뒤에서는 고리가 옆으로 밀리지 않는다
# ================= ② 뿌리 솟구침 =================
def atk2(v):
    T=2.0;c1=.74;out=1.48;R=rg((0,(0,1,0,0)),(.36,(1.4,1.05,-.02,.05)),(.68,(2.6,1.10,-.04,.12)),(HIT,(4.6,.90,-.08,-.12)),(1.1,(5.4,.93,-.08,-.06)),(1.5,(5.8,1.0,.03,0)),(T,(6,1,0,0)))
    P={'rA':(0,-.02),'rB':(0,-.03),'rC':(0,-.02)} if v=='S' else dict(rA=(-RTX['rA']-.50,-.03),rB=(-RTX['rB']+.03,-.05),rC=(-RTX['rC']+.54,-.03)) if v=='F' else dict(rA=(-RTX['rA']-.74,-.02),rB=(-RTX['rB']+.10,-.02),rC=(-RTX['rC']+.80,-.02));an=dict(rA=6,rB=-8,rC=-20) if v=='S' else dict(rA=16,rB=-3,rC=-18)
    def ex(t,i):
        o=seals(t,(R if v=='S' else R0(R))(t))
        for n in ROOTS:w=S_(t*17+ord(n[1]))*(1 if t>HIT else 0);o['@'+n]=P[n];o[n]=an[n]+3.*w
        return o
    if v=='S':
        s0=[(0,''),(.14,'x=.03 y=-.05 hi=-5 sp=-3 ch=-6 he=4 aL=-16,-8,-6 aR=-5,-8,0'),(.40,'x=-.04 y=.05 hi=4 sp=3 ch=7 nk=3 he=2 aL=36,24,14 aR=10,46,16'),(.64,'x=-.07 y=.085 hi=6 sp=4 ch=9 nk=4 he=5 aL=50,34,22 aR=14,60,24'),(c1,'x=-.03 y=.06 hi=0 sp=0 ch=0 he=0 aL=34,16,2 aR=6,40,6')]
        s1=[(c1,'x=-.08 y=.07 hi=10 sp=5 ch=8 he=-4 aL=30,20,12 aR=34,26,14'),(HIT,'x=.09 y=-.07 hi=-5 sp=-4 ch=-6 he=4 aL=-22,-14,-8 aR=-10,-6,-4'),(.96,'x=.11 y=-.09 hi=-7 sp=-5 ch=-8 he=6 aL=-26,-16,-10 aR=-12,-8,-6'),(1.22,'x=.09 y=-.065 hi=-5 sp=-3 ch=-5 he=2 aL=-20,-10,2 aR=-9,-4,4'),(out,'x=.02 y=0 hi=4 sp=2 ch=4 he=-3 aL=2,2,4 aR=8,6,6')]
        s2=[(out,'x=.03 y=-.04 hi=-7 sp=-4 ch=-7 he=-2 aL=-22,-6,0 aR=0'),(1.74,'x=.0 y=.012 hi=1 ch=2 he=-2 aL=5,3,4'),(T,'')]
        return make(K,None,T,[(0,'S',VIS['S'],s0),(c1,'SX',VIS['SX'],s1),(out,'S',VIS['S'],s2)],ex,snap=.72,hit=HIT,grow={**burst(),'rC':[[0,.001],[T,.001]]})      # 옆에서는 영웅 너머의 셋째 손을 쓰지 않는다(그루터기처럼 보임)
    if v=='F':
        s0=[(0,''),(.14,'y=-.05 ch=-1 he=3 aR=10,8,6 aL=-10,-8,-6'),(.40,'y=.05 ch=1 he=-4 aR=-22,-24,-20 aL=22,24,20'),(.64,'y=.085 ch=2 he=-6 aR=-28,-30,-28 aL=28,30,28'),(c1,'y=.06 ch=0 he=0 aR=-18,-14,-4 aL=18,14,4')]
        s1=[(c1,'y=.06 ch=2 he=-4 aR=-8,-4 aL=30,20,12'),(HIT,'y=-.07 ch=-2 he=6 aR=2,1 aL=-16,-12,-10'),(.96,'y=-.09 ch=-3 he=8 aR=3,1 aL=-20,-15,-12'),(1.22,'y=-.06 ch=-2 he=5 aR=2,1 aL=-14,-9,-4'),(out,'y=0 ch=1 he=-2 aR=-2 aL=0')]
        s2=[(out,'y=-.04 ch=-1 he=2 aR=14,10,6 aL=-14,-10,-6'),(1.74,'y=.012 ch=.6 he=-1 aR=-4,-3,-3 aL=4,3,3'),(T,'')]
        gr={**burst(big=.86),'armR':[[0,1],[c1-.001,1],[c1,.70],[HIT,1.02],[.96,1.06],[1.2,1.0],[out-.001,.72],[out,1]]}
        return make(K,None,T,[(0,'F',VIS['F'],s0),(c1,'FA',VIS['FA'],s1),(out,'F',VIS['F'],s2)],ex,snap=.72,hit=HIT,grow=gr)
    s0=[(0,''),(.14,'y=-.05 ch=1 he=-3 aL=-10,-8,-6 aR=10,8,6'),(.40,'y=.05 ch=-1 he=4 aL=30,24,16 aR=-30,-24,-16'),(.64,'y=.085 ch=-2 he=6 aL=42,34,24 aR=-42,-34,-24'),(c1,'y=.05 ch=0 he=0 aL=30,20,8 aR=-24,-12,0')]
    s1=[(c1,'x=-.02 y=.05 hi=1 ch=2 he=-3 aL=6,4,4 aR=-18,-10,-6'),(HIT,'y=-.06 hi=-2 ch=-3 he=5 aL=-34,-14,-10 aR=12,8,6'),(.96,'y=-.08 hi=-3 ch=-4 he=7 aL=-42,-18,-14 aR=15,10,8'),(1.22,'y=-.05 hi=-2 ch=-3 he=4 aL=-36,-14,-6 aR=9,6,4'),(out,'y=0 ch=1 he=-1 aL=-30,-16,-8')]
    s2=[(out,'y=-.04 ch=-1 he=1 aL=-8,-6,-6 aR=8,6,6'),(1.74,'y=.012 ch=.6 he=-1 aL=3,2,2 aR=-3,-2,-2'),(T,'')]
    return make(K,None,T,[(0,'B',VIS['B'],soft(s0)),(c1,'BA',VIS['BA'],soft(soft(s1,'R'),'L',.45)),(out,'B',VIS['B'],soft(s2))],ex,snap=.72,hit=HIT,grow=burst(big=.9))
# ================= ③ 일흔두 그림자: 절하며 인장을 모았다가 쏘아 보낸다 =================
FAN=[(i,j) for j,i in enumerate(sorted(range(NQ),key=lambda i:-Q0[i][0])[:15])]
def cast(v):
    T=2.34;c1=.94;out=1.72;R=rg((0,(0,1,0,0)),(.30,(-2,.94,0,-.03)),(.62,(4,.66,.02,-.06)),(.90,(11,.52,.03,-.02)),(REL+.02,(13.4,1.20,.05,.04)),(1.2,(16,1.22,.03,.03)),(1.75,(21,1.06,0,.01)),(T,(26,1,0,0)))
    fan=dict(FAN)
    def sh(i,t):
        k=int(i+round(float(R(t)[0]))*0)      # 앞쪽 인장 열다섯이 부챗살로 날아갔다가 돌아온다
        if i not in fan or t<c1:return 0,0,0,0
        j=fan[i];d=.012*j;u=smooth(min(1,max(0,(t-.95-d)/.20)));w=u*(1-smooth(min(1,max(0,(t-1.40-d*1.5)/.42))));r=1.45+.50*RN[i,0];th=(-.62+1.24*((j*7)%15)/14)
        if v=='S':return w,.25+r*C_(th),1.05+r*.72*S_(th),th
        th=PI2*j/15;return w,(1.05+.45*RN[i,0])*C_(th),1.15+(1.05+.25*RN[i,0])*S_(th),th
    if v=='S':
        s0=[(0,''),(.14,'x=-.02 y=.02 hi=2 ch=4 he=-3 aL=14,8,8 aR=3,8,4'),(.42,'x=.02 y=-.06 hi=-6 sp=-6 ch=-10 nk=-8 he=-14 aL=-26,64,30 aR=-6,-10,-8'),(.80,'x=.02 y=-.085 hi=-8 sp=-7 ch=-13 nk=-9 he=-17 aL=-30,78,36 aR=-8,-13,-10'),(c1,'x=.0 y=-.03 hi=-2 sp=-2 ch=-4 nk=-3 he=-6 aL=-10,30,10 aR=0')]
        s1=[(c1,'x=-.10 y=.01 hi=9 sp=4 ch=7 he=-6 aL=-22,-14,-20 aR=-6,-8,0'),(REL+.02,'x=.10 y=-.02 hi=-3 sp=-1 ch=-2 he=2 aL=5,3,8 aR=6,6,6'),(1.12,'x=.13 y=-.03 hi=-4 sp=-2 ch=-3 he=3 aL=7,4,12 aR=8,9,10'),(1.46,'x=.10 y=-.015 hi=-2 sp=-1 ch=-1 he=-3 aL=4,3,4 aR=4,4,4'),(out,'x=.03 y=0 hi=3 ch=3 he=-3 aL=-8,-6,-6 aR=-2')]
        s2=[(out,'x=.03 y=-.02 hi=-3 ch=-3 he=0 aL=14,8,10 aR=0'),(2.02,'x=.0 y=.012 hi=1 ch=1 he=-2 aL=-3,-2,-3'),(T,'')]
        q=[(0,'S',VIS['S'],s0),(c1,'SW',VIS['SW'],s1),(out,'S',VIS['S'],s2)]
    else:
        m=1 if v=='F' else -1;r=lambda a,b,c:f'aR={-a},{-b},{-c} aL={a},{b},{c}'
        s=[(0,''),(.14,f'y=.02 he={-3*m} '+r(8,6,6)),(.42,f'y=-.06 ch={2*m} he={8*m} '+r(-22,-26,-14)),(.80,f'y=-.085 ch={3*m} he={10*m} '+r(-28,-32,-18)),(c1,f'y=-.03 he={2*m} '+r(-10,-8,0)),(REL+.03,f'y=.05 he={-7*m} '+r(24,20,22)),(1.14,f'y=.06 he={-9*m} '+r(30,25,28)),(1.46,f'y=.04 he={-4*m} '+r(20,16,14)),(out,f'y=.01 he={2*m} '+r(4,2,0)),(2.02,f'y=-.01 he={-1*m} '+r(-3,-2,-2)),(T,'')]
        q=[(0,v,VIS[v],soft(s) if v=='B' else s)]
    return make(K,None,T,q,ring(R if v=='S' else R0(R),sh),snap=.90,hit=REL)
# ================= 맞음 · 쓰러짐 =================
def hit(v):
    g=dict(S=1.,F=.82,B=-.82)[v];k=lambda x:round(x*g,2);R=rg((0,(0,1,0,0)),(.06,(-.7,1.09,-.05*g,.02)),(.2,(-.2,.95,-.03*g,0)),(.62,(0,1,0,0)))
    s=[(0,''),(.05,f'x={k(-.06)} y=-.015 hi={k(4)} sp={k(4)} ch={k(9)} nk={k(5)} he={k(13)} aL={k(-16)},{k(-10)},{k(-12)} aR={k(-8)},{k(-6)},{k(-8)}'),(.16,f'x={k(-.09)} y=-.045 hi={k(3)} sp={k(2)} ch={k(4)} nk={k(1)} he={k(-6)} aL={k(9)},{k(8)},{k(10)} aR={k(5)},{k(4)},{k(5)}'),(.34,f'x={k(-.035)} y=.01 hi={k(-1.5)} ch={k(-3)} he={k(4)} aL={k(-4)},{k(-3)},{k(-3)}'),(.62,'')]
    return make(K,None,.62,[(0,v,VIS[v],soft(s) if v=='B' else s)],ring(R))
def death(v):
    T=2.9;c1=.46;g=dict(S=1.,F=.6,B=-.6)[v];k=lambda x:round(x*g,2);R=rg((0,(0,1,0,0)),(.10,(-1.2,1.16,-.06*g,.03)),(.30,(-1.6,.92,-.02,.0)),(c1,(-1.2,1.04,0,.0)),(T,(-1.0,1.0,.06,-.0)))
    s0=[(0,''),(.07,f'x={k(-.08)} y=.01 hi={k(6)} sp={k(5)} ch={k(11)} nk={k(6)} he={k(16)} aL={k(24)},{k(16)},{k(20)} aR={k(10)},{k(18)},{k(8)}'),(.24,f'x={k(-.11)} y=.05 hi={k(5)} sp={k(4)} ch={k(9)} nk={k(4)} he={k(8)} aL={k(34)},{k(24)},{k(26)} aR={k(12)},{k(26)},{k(12)}'),(c1,f'x={k(-.02)} y=-.09 hi={k(-7)} sp={k(-7)} ch={k(-12)} nk={k(-6)} he={k(-10)} aL={k(-28)},{k(-18)},{k(-14)} aR={k(-6)},{k(-8)},0')]
    # 웅크린 원화: 뿌리가 풀리며 주저앉고, 가슴이 앞으로 꺾여 뿔이 바닥에 닿는다
    s1=[(c1,'x=-.02 y=.04 hi=7 sp=4 ch=8 nk=3 he=6 aR=6,4,4 aL=8,6,6'),(.62,'x=.0 y=-.12 hi=-2 sp=-2 ch=-2 he=-6 aR=-3,-3,-3 aL=-6,-6,-6'),(.86,'x=.01 y=-.20 hi=1 sp=1 ch=4 he=9 aR=2,2,2 aL=8,10,8'),(1.12,'x=.03 y=-.42 hi=-7 sp=-9 ch=-12 nk=-6 he=-8 aR=-5,-4 aL=-10,-10,-6'),(1.36,'x=.06 y=-.80 hi=-20 sp=-20 ch=-24 nk=-9 he=-12 aR=-8,-6 aL=-16,-12,-8'),(1.52,'x=.08 y=-1.02 hi=-30 sp=-24 ch=-26 nk=-8 he=6 aR=-6,-4 aL=-6,10,14'),(1.66,'x=.08 y=-.99 hi=-28 sp=-23 ch=-24 nk=-7 he=0 aR=-6,-4 aL=-8,6,10'),(1.86,'x=.08 y=-1.03 hi=-31 sp=-25 ch=-27 nk=-8 he=5 aR=-6,-4 aL=-7,9,13'),(T,'x=.08 y=-1.04 hi=-31.5 sp=-25.5 ch=-27.5 nk=-8 he=5 aR=-6,-4 aL=-7,9,13')]
    return make(K,None,T,[(0,v,VIS[v],soft(s0) if v=='B' else s0),(c1,'SR',VIS['SR'],s1)],ring(R,None,.50))
def clips(K_,H):
    global K;K=K_;out={};meta={}
    for v in 'SFB':
        for n,(T,f,m) in dict(idle=(TI,idle(v),dict(bend=writhe(TI,2))),walk=(TW,walk(v),dict(speed=1.05,bend=writhe(TW,2,step=11.,v=v)))).items():
            c,x=make(K,None,T,[(0,v,VIS[v],f)],loop=True,fps=15 if n=='idle' else 30,**m);out[n+v]=c;meta[n+v]=x
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():out[n+v],meta[n+v]=g(v)
    for x in meta.values():x['grow']={**HIDE,**x.get('grow',{})}
    return out,meta
