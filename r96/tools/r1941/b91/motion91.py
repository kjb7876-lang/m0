"""R1956 페르소나 동작 여덟: 웃는 가면을 쓴 '나'. 서두르지 않고 왼손을 내밀어 청하다가, 벨 때만 두 손으로 칼을 쥔다. 마지막엔 칼을 내려놓고 가면을 벗는다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/s91','/tmp/kn4']
from humf import *
import cloth,hum as _H
from body91 import XG,FC,FL,GP,NS,NC
nz_=nz
XL=(lambda Y,Z:np.stack([np.cross(Y,Z),Y,Z],1))(XG[:,1]*V(-1,1,1),XG[:,2]*V(-1,1,1))
_H.KEYS=tuple(_H.KEYS)+tuple(k for k in ('tw','mk') if k not in _H.KEYS);_H.N_.update(tw=2,mk=6)
class HumP(HumF):
    """tw = (왼손이 칼자루를 쥐는 정도, 0 = 자루 끝), mk = 가면(x,y,z 옮김, 끄덕임·갸웃·기울기)"""
    def __init__(s,R,**k):
        super().__init__(R,**k);fd=nz(V(-.05,-1.,.10));pn=nz(V(-1.,.0,.15));pn=nz(pn-fd*(fd@pn));s.HF['L']=(fd,pn,None);s.pre={'grip':XG.T}
    def fingers(s,*a):pass
    def solve(s,c,y=None):
        J=s.J;P,W=super().solve(c,y);tw=float(np.clip(c['tw'][0],0,1))
        if tw>1e-3:
            WL=W['sp']@XL.T;off=(FL-J['handL'])*V(1,.66,1);T=P['sp']+W['sp']@V(0,-.150,0)-WL@off;o=(W['chest'].T@(T-P['chest'])+J['chest']-J['handL']);d=c.copy() if isinstance(c,dict) else dict(c);a=np.array(d['aL'],float);a[:3]=a[:3]*(1-tw)+o*tw;d['aL']=a;P,W=super().solve(d,y);W['handL']=slerp(W['handL'],WL,tw)
        for k in 'RL':
            P['hph'+k]=P['th'+k].copy();W['hph'+k]=W['hips']@powr(W['hips'].T@W['th'+k],.5);P['lif'+k]=P['arm'+k].copy();W['lif'+k]=W['chest']@powr(W['chest'].T@W['arm'+k],.5)
            n='cuf'+k;pa='fore'+k;P[n]=P[pa]+W[pa]@(J[n]-J[pa]);W[n]=W[pa]
        m=c['mk'];h=W['head'];W['msk']=h@E(m[3],m[4],m[5]);P['msk']=P['head']+h@(J['msk']-J['head']+m[:3]);s.P,s.W=P,W;return P,W
def caps(P,W):
    o=[]
    for k in 'RL':o+=[(P['th'+k],P['si'+k],.098,.078),(P['si'+k],P['ft'+k],.078,.062)]
    return o+[(P['thR'],P['thL'],.115,.115)]
def drape(R,ts,P,W,loop,wind,floor=.014):
    cs=[[f'sk{i}{j}' for j in range(4)] for i in range(NS)];lk=[(i,(i+1)%NS,j,1.14) for i in range(NS) for j in range(5)];X=np.array([R.J[c[2]]-R.J['hips'] for c in cs])
    def f(t):
        w=wind(t);o=np.zeros((NS,4,3));o+=np.array([.4,.7,1.,1.25])[None,:,None]*w;fl=np.sin(2*math.pi*1.4*t+np.arange(NS)*.9)[:,None]*np.array([.1,.35,.7,1.])[None]*np.linalg.norm(w)*.20;o+=fl[...,None]*nz(X*V(1,0,1))[:,None];return o
    out,rec=cloth.run(R,cs,ts,P,W,loop,'hips',(420,190,100,60),f,damp=4.0,caps=caps,links=lk,floor=floor);return out if np.isscalar(floor) else lay(R,cs,ts,W,out,rec)
def lay(R,cs,ts,W,out,rec):
    """바닥에 누운 자락은 겉이 위를 보게 눕힌다: 옆으로 비틀려 넓은 끝이 모로 서면 바닥을 뚫는다"""
    n=len(cs[0]);fr=lambda d,u:(lambda y,x:np.stack([x,y,np.cross(x,y)],1))(d,nz(np.cross(d,u)))
    for i,c in enumerate(cs):
        X=[R.J[b] for b in c]+[R.T[c[-1]]];o0=nz((X[0]-R.J['hips'])*V(1,0,1));Q=[[] for _ in c]
        for k in range(len(ts)):
            Wp=W[k]['hips']
            for j in range(n):
                d0=nz(X[j+1]-X[j]);d=nz(rec[k,i,j+1]-rec[k,i,j]);w=_H.fromto(Wp@d0,d)@Wp if hasattr(_H,'fromto') else cloth.fromto(Wp@d0,d)@Wp;a=float(smooth((.80-abs(d[1]))/.45))*(j>=1)
                if a>1e-3:
                    t=fr(d,V(0,1,0))@fr(d0,o0).T;w=slerp(w,t,a)
                Q[j].append(m2q(Wp.T@w));Wp=w
        for j,b in enumerate(c):out[b]=(None,cont(Q[j]))
    return out
def cape(R,ts,P,W,loop,wind):
    cs=[[f'cp{i}{j}' for j in range(3)] for i in range(NC)];lk=[(i,(i+1)%NC,j,1.12) for i in range(NC) for j in range(4)];cp=lambda P,W:[(P['chest'],P['neck'],.140,.10),(P['hips'],P['chest'],.150,.140)]
    return cloth.run(R,cs,ts,P,W,loop,'chest',(3200,2000,1200),lambda t:np.array([.4,.8,1.3])[None,:,None]*wind(t)+np.zeros((NC,3,3)),damp=7.,caps=cp,links=lk)[0]
def sleeves(R,ts,P,W,loop,wind):
    cs=[[f'sv{k}{c}{j}' for j in range(3)] for k in 'RL' for c in (0,1)];cp=lambda P,W:[(P['chest'],P['hips'],.150,.150),(P['thR'],P['siR'],.105,.080),(P['thL'],P['siL'],.105,.080)]
    f=lambda t:np.array([.5,.8,1.1])[None,:,None]*wind(t)+np.array([0,-9.,0])+np.zeros((4,3,3))   # 소매는 조금 무겁게: 팔을 휘두른 뒤 곧바로 늘어진다
    return cloth.run(R,cs,ts,P,W,loop,['foreR','foreR','foreL','foreL'],(14,9,6),f,damp=4.6,caps=cp,links=[(0,1,j,1.25) for j in range(1,4)]+[(2,3,j,1.25) for j in range(1,4)],floor=.075)[0]
def build(R,verbose=True,only=None):
    J=R.J;OPEN=(1,4,-14,168);SW=V(112,0,-24,.4)
    hR0=V(0,0,0,0);H=HumP(R,base=dict(hip=V(0,-.030,0),hipR=V(2,-8,0),spi=V(2,2,0),che=V(1,4,0),hed=V(4,4,0),aR=V(.045,.085,.075,.15,0),aL=V(-.120,.235,.335,.10,0),hL=OPEN,sp=SW,lR=V(.035,0,-.10,0,16),lL=V(.0,0,.075,0,4)));K=H.keyed
    hz=lambda u,y,r,w=0:np.array([w,u,y,r],float)-np.array([0,*OPEN[1:]],float);sw=lambda p,r,y,f=1.:V(p,r,y,f)-SW
    A0=H.BASE['aR'][:3].copy();ar=lambda x,y,z,a=0,b=0:np.r_[V(x,y,z)-J['handR']*V(-1,1,1)-A0,a-.15,b]     # 오른손이 갈 자리(가슴 기준 틀의 좌표, x 는 바깥이 +)
    AL0=H.BASE['aL'][:3].copy();al=lambda x,y,z,a=0,b=0:np.r_[V(x,y,z)-J['handL']-AL0,a-.10,b]
    # ---- 대기: 숨을 쉬며 왼손을 내민 채 고개를 갸웃한다. 손이 한 번 더 청하듯 들린다
    TI=4.6
    def idle(t):
        p=t/TI;b=S_(2*p,.1);u=math.exp(-((p-.55)/.09)**2);g=math.exp(-((p-.62)/.13)**2)
        return H.mk(hip=V(.008*S_(p),-.006*b,.004*S_(p,.2)+.012*u),hipR=V(.6*b,1.2*S_(p,.1),0),spi=V(.8*b+1.5*u,0,0),che=V(1.2*b,-2*u,0),hed=V(-1.*b+3*u,3*S_(p,.3),9*g-1.5*S_(p,.1)),aL=V(-.01*u,.012*b+.035*u,.012*S_(p,.4)+.040*u),hL=V(0,4*b+14*u,-10*u,0),aR=V(.004*b,.010*b,0),sp=V(1.6*S_(2*p,.3),0,1.5*S_(p,.2),0))
    TW=1.26;AM=.345;DU=.62;VW=2*AM/(DU*TW)
    HY=lambda p:.005-.031*math.cos(TAU*(2*p-.02))
    walk,_=H.walk(TW,am=AM,lift=.085,duty=DU,drop=0.,bob=0.,lean=5.,twist=15.,roll=3.8,arm=.085,toe=27.,add=lambda p:dict(hip=V(0,HY(p),.010),aL=V(.0,-.045+.022*S_(2*p,.2),-.040),hL=V(0,6*S_(2*p,.2),0,0),aR=V(.0,.0,.02),sp=V(9*S_(p,.30),0,5*S_(p,.12),0),hed=V(1,4*S_(p,.1),2*S_(p)),che=V(2,0,0)))
    turn,_=H.walk(.86,am=.045,lift=.07,duty=.62,drop=.026,bob=.014,lean=2.,twist=4.,roll=2.4,arm=.01,toe=14.)
    # ---- 공격 1: 두 손으로 오른어깨 위까지 들어 올렸다가, 몸은 뒤에 둔 채 내딛으며 왼쪽 아래로 비껴 내려벤다(앞에서 봐도 날이 몸 옆으로 비껴 보인다)
    TA=1.60;TWO=V(1,0);KS=28.
    a1=K([(.20,dict(hip=V(0,-.03,-.02),hipR=V(1,0,0),che=V(0,-2,0),hed=V(-2,4,0),aR=ar(.10,1.12,.36),sp=sw(48,0,KS*.4,.5),tw=V(.85,0),hL=hz(0,0,90))),
      (.32,dict(hip=V(0,-.040,-.08),hipR=V(-3,-6,0),spi=V(-3,-2,0),che=V(-5,-4,0),hed=V(2,10,0),aR=ar(.09,1.44,.33,.5,.25),sp=sw(2,0,KS*.8,.3),tw=TWO,lR=V(.01,0,-.06,8,4),lL=V(.0,0,.02,0,0))),
      (.44,dict(hip=V(0,-.045,-.13),hipR=V(-6,-12,0),spi=V(-6,-3,0),che=V(-9,-7,0),hed=V(6,20,0),aR=ar(.09,1.64,.17,.5,.3),sp=sw(-40,0,KS+5,.3),tw=TWO,lR=V(.01,0,-.10,12,6),lL=V(.0,0,.04,0,0))),
      (.66,dict(hip=V(0,-.050,-.16),hipR=V(-9,-14,0),spi=V(-7,-4,0),che=V(-11,-8,0),hed=V(8,24,-3),aR=ar(.09,1.655,.145,.5,.3),sp=sw(-54,0,KS+5,.3),tw=TWO,lR=V(.01,0,-.10,18,6),lL=V(.0,.03,.05,-6,0))),
      (.75,dict(hip=V(0,-.10,-.09),hipR=V(6,-4,0),spi=V(4,0,0),che=V(5,-1,0),hed=V(-6,6,0),aR=ar(.06,1.54,.40,.4,.2),sp=sw(18,0,KS,.3),tw=TWO,lR=V(.01,.0,-.24,28,6),lL=V(.0,.06,.14,-8,0))),
      (.86,dict(hip=V(0,-.185,-.010),hipR=V(16,8,0),spi=V(9,3,0),che=V(8,6,0),hed=V(-22,-14,0),aR=ar(.025,1.17,.52,.2),sp=sw(88,0,KS,.3),tw=TWO,lR=V(.02,0,-.33,38,6),lL=V(.0,0,.25,0,0))),
      (1.02,dict(hip=V(0,-.205,.005),hipR=V(20,12,0),spi=V(11,4,0),che=V(10,8,0),hed=V(-25,-20,3),aR=ar(-.015,1.02,.48,.2),sp=sw(104,0,KS+8,.3),tw=TWO,lR=V(.02,0,-.33,42,6),lL=V(.0,0,.25,0,0))),
      (1.26,dict(hip=V(0,-.10,.01),hipR=V(8,2,0),spi=V(5,0,0),che=V(4,2,0),hed=V(-10,0,2),aR=V(-.04,.02,.06),sp=sw(108,0,0,.4),tw=V(.0,0),lR=V(.01,.045,-.08,18,4),lL=V(.0,0,.25,0,0),aL=V(.02,-.10,-.04),hL=hz(0,0,60))),
      (1.44,dict(hip=V(0,-.03,.02),lR=V(0,0,0,0,0),lL=V(0,.05,.11,6,0),aL=V(0,-.02,0))),(TA,{})])
    # ---- 공격 2: 칼을 왼 허리로 거두었다가 몸을 돌려 수평으로 긋는다
    TB=1.62
    a2=K([(.20,dict(hip=V(0,-.04,-.01),hipR=V(3,12,0),che=V(2,8,0),hed=V(0,-14,0),aR=ar(-.06,1.04,.30),sp=sw(86,-60,60,.4),aL=V(.05,-.20,-.12),hL=hz(-30,0,80))),
      (.44,dict(hip=V(.01,-.115,-.07),hipR=V(8,34,0),spi=V(4,10,0),che=V(4,18,0),hed=V(-6,-50,-3),aR=ar(-.200,.98,.225,.4,.4),sp=sw(92,-86,152,.3),aL=al(.30,.90,-.05,.3),hL=hz(-50,20,60),lR=V(.0,0,.02,0,-10),lL=V(.02,0,-.06,8,10))),
      (.66,dict(hip=V(.01,-.135,-.09),hipR=V(9,40,0),spi=V(5,11,0),che=V(5,20,0),hed=V(-7,-60,-4),aR=ar(-.205,.97,.215,.4,.4),sp=sw(92,-86,160,.3),aL=al(.30,.90,-.08,.3),hL=hz(-50,20,60),lR=V(.0,0,.02,0,-10),lL=V(.02,0,-.06,12,10))),
      (.76,dict(hip=V(0,-.15,.05),hipR=V(10,8,0),spi=V(5,2,0),che=V(5,2,0),hed=V(-8,-8,0),aR=ar(.02,1.08,.40,.4,.2),sp=sw(90,-88,60,.3),aL=al(.34,.98,-.02,.4),hL=hz(-30,40,60),lR=V(.0,.05,.22,-4,0),lL=V(.0,0,-.10,22,10))),
      (.86,dict(hip=V(-.02,-.175,.19),hipR=V(12,-22,0),spi=V(6,-6,0),che=V(5,-10,0),hed=V(-12,30,0),aR=ar(.26,1.12,.45,.3),sp=sw(90,-90,-4,.3),aL=al(.36,1.02,-.17,.5),hL=hz(-10,80,60),lR=V(.0,0,.44,0,0),lL=V(.0,0,-.16,34,14))),
      (.98,dict(hip=V(-.02,-.185,.18),hipR=V(12,-38,0),spi=V(6,-10,0),che=V(4,-20,0),hed=V(-12,60,4),aR=ar(.56,1.17,.15,.2),sp=sw(84,-86,-82,.3),aL=al(.27,.96,-.27,.4),hL=hz(0,90,60),lR=V(.0,0,.44,0,0),lL=V(.0,0,-.16,38,16))),
      (1.10,dict(hip=V(-.02,-.180,.175),hipR=V(12,-40,0),spi=V(6,-10,0),che=V(4,-21,0),hed=V(-12,62,5),aR=ar(.57,1.19,.11,.2),sp=sw(80,-84,-94,.3),aL=al(.27,.96,-.27,.4),hL=hz(0,90,60),lR=V(.0,0,.44,0,0),lL=V(.0,0,-.16,38,16))),
      (1.32,dict(hip=V(0,-.09,.10),hipR=V(5,-12,0),che=V(2,-4,0),hed=V(-4,12,2),aR=V(.05,.05,.02),sp=sw(108,-20,-46,.4),aL=V(.06,-.10,-.14),hL=hz(0,20,110),lR=V(.0,0,.44,0,0),lL=V(.0,.045,-.04,14,4))),
      (1.48,dict(hip=V(0,-.03,.04),lR=V(0,.05,.18,6,0),lL=V(0,0,0,0,0))),(TB,{})])
    # ---- 기술 '거울 분신': 칼을 얼굴 앞에 거울처럼 곧게 세웠다가, 앞으로 뻗어 분신을 내보낸다
    TC=1.90;UP=lambda y,z,p=0.:dict(aR=ar(.015,y,z,.35,.1),sp=sw(p,0,90,0.),tw=V(1,0))
    c0=K([(.26,dict(hip=V(0,-.02,.0),hed=V(6,0,0),**UP(1.10,.34,8))),
      (.48,dict(hip=V(0,-.05,-.03),hipR=V(-1,8,0),spi=V(-1,0,0),che=V(-1,-4,0),hed=V(10,-4,0),lR=V(-.01,0,.02,0,-6),**UP(1.235,.300,0))),
      (.74,dict(hip=V(0,-.065,-.04),hipR=V(-2,8,0),spi=V(-2,0,0),che=V(-2,-4,0),hed=V(14,-4,0),lR=V(-.01,0,.02,0,-6),**UP(1.250,.285,0))),
      (.86,dict(hip=V(0,-.06,.03),hipR=V(4,2,0),spi=V(2,0,0),che=V(2,0,0),hed=V(0,0,0),lR=V(0,0,-.03,8,0),lL=V(0,.02,.10,0,0),aR=ar(.10,1.34,.46,.3,.1),sp=sw(20,24,46,.2),tw=V(.4,0),aL=al(.16,1.24,.40,.3),hL=hz(60,0,192))),
      (.98,dict(hip=V(0,-.085,.125),hipR=V(6,0,0),spi=V(-2,0,0),che=V(-6,0,0),hed=V(-6,0,8),lR=V(.01,0,-.08,18,2),lL=V(.0,0,.22,0,0),aR=ar(.56,1.38,.30,.2,.1),sp=sw(14,36,6,.2),tw=V(0,0),aL=al(.54,1.36,.32,.2),hL=hz(74,40,192))),
      (1.24,dict(hip=V(0,-.080,.125),hipR=V(5,0,0),spi=V(-3,0,0),che=V(-8,0,0),hed=V(-8,0,11),lR=V(.01,0,-.08,18,2),lL=V(.0,0,.22,0,0),aR=ar(.58,1.41,.27,.2,.1),sp=sw(12,42,8,.2),tw=V(0,0),aL=al(.56,1.39,.29,.2),hL=hz(76,46,192))),
      (1.54,dict(hip=V(0,-.03,.05),che=V(1,0,0),lR=V(0,0,0,0,0),lL=V(0,.03,.08,4,0),aR=V(.06,.10,.03),aL=V(.08,.02,-.06),sp=sw(92,-14,-26,.4),hL=hz(20,0,172))),(TC,{})])
    # ---- 피격: 가면이 비뚤어지고, 왼손으로 바로잡는다
    TH=.74;MK=lambda x,y,z,a,b,c:V(x,y,z,a,b,c)
    hit=K([(.07,dict(hip=V(.02,-.04,-.08),hipR=V(-6,10,3),spi=V(-6,3,0),che=V(-9,6,3),hed=V(-14,18,10),mk=MK(.012,-.004,.012,0,10,-16),aR=V(.05,.03,-.02),aL=V(.05,-.10,-.16,.2),lR=V(0,0,-.06,8),sp=sw(104,-6,-34,.4),hL=hz(16,-8,150))),
      (.24,dict(hip=V(.02,-.055,-.075),hipR=V(1,12,2),spi=V(3,4,0),che=V(4,8,2),hed=V(10,14,8),mk=MK(.010,-.003,.012,0,8,-14),aR=V(.02,.0,-.02),aL=al(.070,1.50,.225,.25,.1),lR=V(0,0,-.06,8),hL=hz(70,-60,210))),
      (.42,dict(hip=V(.01,-.035,-.03),hipR=V(1,5,0),spi=V(2,2,0),che=V(2,4,0),hed=V(6,6,1),mk=MK(0,0,.003,0,0,-1),aL=al(.075,1.53,.215,.25,.1),lR=V(0,0,-.03,3),hL=hz(72,-60,210))),(TH,{})])
    # ---- 마지막: 무릎을 꿇으며 칼을 내려놓고, 두 손으로 웃는 가면을 벗는다. 가면 아래엔 피눈물을 흘리는 제 얼굴
    TD=3.2;kn=lambda f:dict(lR=V(.0,.014,-.30,86,0),lL=V(.0,.0,.10,0,0))
    d0=K([(.14,dict(hip=V(.01,-.03,-.06),hipR=V(-5,6,2),che=V(-7,4,2),hed=V(-10,8,6),mk=MK(.008,0,.008,0,6,-10),aL=V(.03,-.10,-.12),lR=V(0,0,-.05,6))),
      (.50,dict(hip=V(0,-.16,.0),hipR=V(8,2,0),spi=V(6,0,0),che=V(6,0,0),hed=V(16,2,3),mk=MK(.008,0,.008,0,6,-10),aR=V(.02,-.04,.05),sp=sw(104,0,-14,.3),aL=al(.24,.98,.16,.2),hL=hz(-30,-10,120),lR=V(.0,.02,-.05,30,0),lL=V(.0,0,.08,0,0))),
      (.86,dict(hip=V(0,-.335,.02),hipR=V(14,2,0),spi=V(9,0,0),che=V(8,0,0),hed=V(18,2,3),mk=MK(.008,0,.008,0,6,-10),aR=ar(.31,.86,.30,.2),sp=sw(100,-40,-16,.1),aL=al(.22,.92,.24,.2),hL=hz(-40,-10,120),lR=V(.0,.045,-.31,80,0),lL=V(.0,0,.13,0,0))),
      (1.16,dict(hip=V(0,-.340,.03),hipR=V(22,2,0),spi=V(13,0,0),che=V(12,0,0),hed=V(14,2,2),mk=MK(.008,0,.008,0,6,-10),aR=ar(.33,.80,.36,.2),sp=sw(92,-84,-24,.0),aL=al(.20,.98,.26,.2),hL=hz(-10,-20,150),lR=V(.0,.045,-.31,86,0),lL=V(.0,0,.13,0,0))),
      (1.60,dict(hip=V(0,-.340,.0),hipR=V(8,1,0),spi=V(6,0,0),che=V(6,0,0),hed=V(12,0,0),mk=MK(.004,0,.006,0,3,-5),aR=ar(.25,.92,.12,.1),aL=al(.095,1.47,.235,.3,.1),hL=hz(72,-60,210),lR=V(.0,.045,-.31,86,0),lL=V(.0,0,.13,0,0))),
      (1.80,dict(aR=ar(.25,.92,.12,.1),hip=V(0,-.342,.0),hipR=V(9,1,0),spi=V(7,0,0),che=V(7,0,0),hed=V(14,0,0),aL=al(.095,1.48,.232,.3,.1),hL=hz(72,-60,210),lR=V(.0,.045,-.31,86,0),lL=V(.0,0,.13,0,0))),
      (2.36,dict(aR=ar(.25,.92,.12,.1),hip=V(0,-.344,.0),hipR=V(8,0,0),spi=V(6,0,0),che=V(4,0,0),hed=V(-14,0,-2),aL=al(.13,1.10,.42,.2),hL=hz(20,-20,210),lR=V(.0,.045,-.31,86,0),lL=V(.0,0,.13,0,0))),
      (TD,dict(aR=ar(.25,.92,.12,.1),hip=V(0,-.348,.0),hipR=V(9,0,0),spi=V(7,0,0),che=V(3,0,0),hed=V(-26,0,-7),aL=al(.14,.98,.40,.2),hL=hz(10,-24,200),lR=V(.0,.045,-.31,86,0),lL=V(.0,0,.13,0,0)))],True)
    GR=dict(on=1.80);LAY=(1.12,1.30)
    CL=[('idle',idle,TI,True),('walk',walk,TW,True),('turn',turn,.86,True),('atk1',a1,TA,False),('atk2',a2,TB,False),('cast',c0,TC,False),('hit',hit,TH,False),('death',d0,TD,False)]
    CL=[c for c in CL if not only or c[0] in only];out=H.author([(('Death' if n=='death' else n),f,d,l) for n,f,d,l in CL],verbose);out={n.lower():v for n,v in out.items()};LG={n.lower():v for n,v in H.LOG.items()};clips={}
    wd=dict(walk=lambda t:V(0,1.0,-3.4));WD=lambda n:wd.get(n,lambda t:V(.5*math.sin(1.4*t),.2,-.6))
    for n,_,d,l in CL:
        ts,tr=out[n];P,W=LG[n];ts=np.asarray(ts);tr=dict(tr);tr.update(drape(R,ts,P,W,l,WD(n),np.array([.03,.05,.07,.09]) if n=='death' else .060));tr.update(cape(R,ts,P,W,l,WD(n)));tr.update(sleeves(R,ts,P,W,l,WD(n)))
        if n=='death':hold(R,ts,P,W,tr,GR['on'],LAY)
        loose(P,W,tr)
        clips[n]=(ts,tr)
    full=dict(idle=dict(loop=1),walk=dict(loop=1,speed=round(VW,3)),turn=dict(loop=1),atk1=dict(loop=0,hit=.86,snap=.66),atk2=dict(loop=0,hit=.86,snap=.66),cast=dict(loop=0,hit=.98,snap=.74),hit=dict(loop=0),death=dict(loop=0));meta={k:v for k,v in full.items() if k in clips};r4=lambda a:[round(float(x),4) for x in a];tl=lambda n:r4(R.T[n]-R.J[n])
    X=dict(turn=dict(b=[['spine',.10],['chest',.22],['head',.90]],max=.36,atk=.30,root=.28,rootAtk=.25,rootWalk=.14),over=dict(b='sp',d=.9,at=dict(atk1=[.62,.79,1.06,1.22],atk2=[.66,.79,1.00,1.16])),clips=meta,chains=[dict(b=['cufR'],w=11,c=3.0,g=.10,wind=.06,lim=26),dict(b=['cufL'],w=11,c=3.0,g=.10,wind=.06,lim=26)],tails={b:tl(b) for b in ('cufR','cufL')},cols=[],
        kick=dict(hips=[.10,.10,.08,12,.30],spine=[.10,.08,.05,12,.3],chest=[.24,.24,.15,12,.28],head=[.34,.32,.22,10,.22]),flat=[dict(b='sp',z=[0,1,0],n=[1,0,0],m=.55)],reach={'sp':r4([0,1.02,0]),'handL':r4([0,-.16,.05]),'head':r4([0,.26,-.05])})
    return clips,X,(CL,LG)
def cont(q):
    q=[np.array(a) for a in q]
    for k in range(1,len(q)):
        if q[k]@q[k-1]<0:q[k]=-q[k]
    return np.array(q)
def loose(P,W,tr):
    """칼과 가면은 손·머리에서 떨어질 수 있는 물건: 모든 동작이 자리와 돌기를 함께 정한다(앞 동작의 자리가 남지 않게)"""
    for b,pa in (('sp','handR'),('msk','head')):tr[b]=(np.array([w[pa].T@(p[b]-p[pa]) for p,w in zip(P,W)]),cont([m2q(w[pa].T@w[b]) for w in W]))
def hold(R,ts,P,W,tr,on,lay):
    """쓰러짐: 가면은 on 초부터 왼손에 붙어 얼굴에서 떨어지고, 칼은 lay 동안 바닥에 눕혀져 그대로 남는다"""
    i=int(np.searchsorted(ts,on));Lp,Lr=P[i]['handL'],W[i]['handL'];rp=Lr.T@(P[i]['msk']-Lp);rr=Lr.T@W[i]['msk']
    for k in range(i,len(ts)):P[k]['msk']=P[k]['handL']+W[k]['handL']@rp;W[k]['msk']=W[k]['handL']@rr
    i0,j=(int(np.searchsorted(ts,q)) for q in lay);sp,sr=P[j]['sp'].copy(),W[j]['sp'].copy();fw=nz(sr[:,1]*V(1,0,1));e=sr[:,2]*V(1,0,1);e=nz(e-fw*(fw@e));flat=np.stack([np.cross(fw,e),fw,e],1);tp=sp*V(1,0,1)+V(0,.022,0)
    for k in range(i0,len(ts)):
        a=float(smooth((ts[k]-lay[0])/(lay[1]-lay[0]))) if k<j else 1.;P[k]['sp']=P[k]['sp']*(1-a)+tp*a;W[k]['sp']=slerp(W[k]['sp'],flat,a)
