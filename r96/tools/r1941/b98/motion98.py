"""R1957 미카엘라 동작 여덟: 등 뒤의 문들을 두 팔로 붙들고 선 사람. 팔은 늘 매듭에 끌려 들려 있고, 매듭이 풀릴 때에만 내려온다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/s98','/tmp/kn4']
from humf import *
import cloth
AL=lambda y,z,f:0
H=None
def caps(P,W):
    o=[]
    for k in 'RL':o+=[(P['th'+k],P['si'+k],.092,.070),(P['si'+k],P['ft'+k],.070,.052)]
    a=P['hips'];o+=[(P['thR'],P['thL'],.100,.100)];return o
RING=['R3','R2','R1','R0'],['L3','L2','L1','L0']
def drape(R,ts,P,W,loop,wind,floor=.014):
    """외투 자락 여덟 기둥"""
    cs=[[f'sk{a}{j}' for j in range(4)] for a in RING[0]+RING[1]];lk=[]
    for s in (0,4):
        for i in range(3):lk+=[(s+i,s+i+1,j,1.12) for j in range(5)]
    lk+=[(0,4,j,1.25+.5*j) for j in range(2)];X=np.array([R.J[c[2]]-R.J['hips'] for c in cs]);
    def f(t):
        w=wind(t);o=np.zeros((8,4,3));o+=np.array([.4,.7,1.,1.25])[None,:,None]*w;fl=np.sin(2*math.pi*1.5*t+np.arange(8)*.9)[:,None]*np.array([.1,.35,.7,1.])[None]*np.linalg.norm(w)*.22;o+=fl[...,None]*nz(X*V(1,0,1))[:,None];return o
    return cloth.run(R,cs,ts,P,W,loop,'hips',(420,200,110,70),f,damp=4.2,caps=caps,links=lk,floor=floor)[0]
def hair(R,ts,P,W,loop,wind,calm=0.):   # calm: 맞을 때 묶은 머리가 토끼 귀처럼 곧게 서지 않게 무겁고 뻑뻑하게
    f=lambda t:np.array([.3,.5,.8,1.,1.15,1.25])[None,:,None]*(wind(t)+(V(0,2.2,-7.) if loop else V(0,1.-12.*calm,-3.5)))*.8;cp=lambda P,W:[(P['head']+W['head']@V(0,.07,-.005),P['head']+W['head']@V(0,.12,-.005),.108,.108),(P['chest'],P['neck'],.105,.075)]
    o=cloth.run(R,[[f'tl{j}' for j in range(6)]],ts,P,W,loop,'head',(3600,2400,1300,800,520,400),f,damp=4.5,caps=cp,thick=.02)[0]
    if calm:   # 머리가 갑자기 숙을 때의 관성을 calm 만큼 덜어, 서 있을 때의 모양 쪽으로 되돌린다
        for b,(T,Q) in list(o.items()):
            Q=np.asarray(Q,float);q0=Q[0];sg=np.where((Q@q0)<0,-1.,1.)[:,None];q=Q*sg*(1-calm)+q0*calm;o[b]=(T,q/np.linalg.norm(q,axis=1,keepdims=True))
    return o
def cords(R,ts,P,W,loop,pull,wob):
    cs=[[f'cd{k}{c}{j}' for j in range(5)] for k in 'RL' for c in (0,1)];ph=np.array([0,1.9,3.1,4.6]);sp=np.array([[-.30,.42,0],[-.62,-.26,0],[.30,.42,0],[.62,-.26,0]])
    def f(t):
        g=np.array([pull(t,k) for k in (0,0,1,1)]);m=np.linalg.norm(g,axis=1);o=np.zeros((4,5,3));j=np.arange(5)[None];u=np.sin(2*math.pi*wob*t+ph[:,None]-.95*j)*(.35+.2*j);o+=g[:,None]+(sp*m[:,None]*.42)[:,None]+(u*m[:,None]*.12)[...,None]*V(.35,1,0);return o
    return cloth.run(R,cs,ts,P,W,loop,['handR','handR','handL','handL'],(16,12,10,8,7),f,damp=3.8,caps=lambda P,W:[(P['chest'],P['neck'],.13,.09),(P['head']+W['head']@V(0,.06,0),P['head']+W['head']@V(0,.12,0),.12,.12)],it=6,thick=.015,floor=.022)[0]
def build(R,verbose=True,only=None):
    global H
    OLD=V(-.015,.470,-.135);NR=V(.020,.200,-.345);NL=V(.020,.205,-.335)   # 두 손은 어깨 높이에서 등 뒤로 끌려 있다: 옆에서 얼굴을 가리지 않게
    HD=(1,24,20,30)   # 손끝은 위·바깥, 손바닥은 앞
    H=HumF(R,base=dict(hip=V(0,-.030,.0),hipR=V(3,0,0),spi=V(3,0,0),che=V(-5,0,0),hed=V(0,0,0),aR=V(*NR,.1,0),aL=V(*NL,.1,0),hR=HD,hL=HD,gR=(.02,15,.22,4),gL=(.02,15,.22,4),lR=V(.030,0,-.085,0,12),lL=V(.012,0,.060,0,10)));K0=H.keyed
    def K(ks,hold=False,th=.17):   # 팔 값은 예전 자리(높이 치켜든 손)에서 잰 것이라, 크게 움직이는 칸만 새 자리로 옮겨 준다
        for _,d in ks:
            for q,b in (('aR',NR),('aL',NL)):
                if q in d and np.linalg.norm(d[q][:3])>th:a=np.zeros(5);a[:len(d[q])]=d[q];a[:3]+=OLD-b;d[q]=a
        return K0(ks,hold)
    pullb=lambda a=26.,up=9.:(lambda t,k:V(0,up+9.8,-a))
    # ---- 대기: 지친 팔이 가라앉다가 문 하나가 기울면 어깨로 끌어올린다(오른팔 먼저, 왼팔은 반 박 뒤)
    TI=4.4
    def sag(p,s):   # 0 = 붙든 높이, 1 = 가장 내려간 자리. 천천히 내려가고 세 번에 걸쳐 끌어올린다
        p=(p-s)%1.;return float(track([(0,0.),(.16,.12),(.44,.80),(.54,1.),(.60,.92),(.68,.30),(.73,.38),(.82,-.12),(.90,.0),(1.,0.)],p)[0])
    def idle(t):
        p=t/TI;a,b=sag(p,0),sag(p,.07);m=(a+b)/2;st=math.exp(-((p-.70)/.07)**2);tr=.004*math.sin(t*34)*st
        return H.mk(hip=V(.010*(a-b)*3+.006*S_(p),-.034*m,-.014*m+.02*st),hipR=V(5*m-2*st,1.5*S_(p,.1),2.2*(a-b)*2),spi=V(5*m-2*st,0,0),che=V(8*m-6*st,0,3*(a-b)*2),hed=V(15*m-13*st,4*S_(p,.2),3*S_(p,.3)),aR=V(.010*a,-.075*a+tr,.012*a),aL=V(.010*b,-.075*b-tr,.012*b),cl=V(-7*a+9*st,-2*st,-7*b+9*st,-2*st),hR=V(0,-14*a+8*st,8*a,0),hL=V(0,-14*b+8*st,8*b,0),gR=V(.16*a-.02*st,-4*a+5*st,.14*a+.10*st,0),gL=V(.16*b-.02*st,-4*b+5*st,.14*b+.10*st,0))
    # ---- 걸음: 문들을 끌고 온다. 몸은 앞으로, 팔은 뒤로 잡힌 채
    TW=1.34;AM=.345;DU=.62;VW=2*AM/(DU*TW)
    def aw(p):
        k=lambda s:math.exp(-(((p*2-s)%1.-.5)/.16)**2);y=k(.02);return dict(hed=V(3+4*S_(2*p,.35),0,3*S_(p,.1)),hip=V(0,HY(p),.034+.022*S_(2*p,.10)),hipR=V(4*y,0,0),che=V(5+6*y,0,0),aR=V(-.055,-.150+.022*C_(p,.1)-.03*y,-.100-.050*C_(p)-.015*y),aL=V(-.055,-.150-.022*C_(p,.1)-.03*y,-.100+.050*C_(p)-.015*y),hR=V(0,-8,10,0),hL=V(0,-8,10,0),cl=V(2+3*y,-4,2+3*y,-4),gR=V(.12,-3,.1),gL=V(.12,-3,.1))
    HY=lambda p:.010-.031*math.cos(TAU*(2*p-.02))   # 두 발이 벌어질 때 낮고, 한 발로 버틸 때 높다
    walk,_=H.walk(TW,am=AM,lift=.085,duty=DU,drop=0.,bob=0.,lean=14.,twist=11.,roll=4.4,arm=.0,toe=27.,add=aw)
    TT=.90
    turn,_=H.walk(TT,am=.045,lift=.075,duty=.62,drop=.030,bob=.014,lean=2.,twist=4.,roll=3.,arm=.0,toe=14.,add=lambda p:dict(hed=V(4,0,2*S_(p)),aR=V(.01,-.02+.015*S_(p),0),aL=V(.01,.0-.015*S_(p),0)))
    # ---- 공격 1: 매듭에 끌린 손을 귀 뒤로 모으고(바늘이 돋는다) 깊이 내딛어 찌른다
    TA=1.60;hz=lambda u,y,r,w=0:np.array([w,u,y,r],float)-np.array([0,HD[1],HD[2],HD[3]],float)
    a1=K([(.18,dict(hip=V(0,-.02,-.08),hipR=V(-3,-12,0),che=V(-2,-8,0),hed=V(-2,16,0),aR=V(-.02,.02,-.04),aL=V(-.02,-.10,.16),lR=V(.02,.045,-.20,8,4),hL=hz(46,8,12))),
      (.44,dict(hip=V(-.01,-.115,-.335),hipR=V(3,-32,-3),spi=V(1,-8,0),che=V(-3,-14,0),hed=V(-6,50,2),aR=V(.045,.085,-.150,.2,.1),aL=V(.07,-.200,.140,.3),lR=V(.03,0,-.40,10,26,.2),lL=V(.0,0,-.02,0,-4),hR=hz(58,34,24),gR=V(.80,-14,0,0),hL=hz(24,0,10),gL=V(.0,4,.0),cl=V(4,-10,0,8))),
      (.66,dict(hip=V(-.01,-.130,-.360),hipR=V(3,-36,-3),spi=V(1,-9,0),che=V(-4,-15,0),hed=V(-6,56,3),aR=V(.075,.105,-.165,.2,.1),aL=V(.07,-.190,.130,.3),lR=V(.03,0,-.40,13,26,.2),lL=V(.0,0,-.02,0,-4),hR=hz(64,38,24),gR=V(.80,-14,0,0),hL=hz(26,0,10),gL=V(.0,4,.0),cl=V(5,-12,0,9))),
      (.74,dict(hip=V(0,-.13,-.28),hipR=V(12,-10,0),spi=V(5,0,0),che=V(4,2,0),hed=V(-14,10,2),aR=V(-.06,-.04,.15,.4),aL=V(.05,-.20,.04,.3),lR=V(.03,.0,-.40,20,18),lL=V(.0,.06,.02,-8,0),hR=hz(34,16,24),gR=V(.80,-14,0,0),hL=hz(40,50,10),gL=V(.0,2,.0),cl=V(0,6,0,0))),
      (.86,dict(hip=V(.01,-.165,-.21),hipR=V(12,24,2),spi=V(5,8,0),che=V(4,14,0),hed=V(-14,-42,-2),aR=V(-.026,-.129,.291,.2,.1),aL=V(.03,-.16,-.10,.2),lR=V(.03,0,-.40,34,14),lL=V(.0,0,.10,0,0),hR=hz(-27.4,6.6,24),gR=V(.80,-14,0,0),hL=hz(30,96,0),gL=V(.0,2,.0),cl=V(4,16,0,-10))),
      (1.02,dict(hip=V(.01,-.180,-.195),hipR=V(14,27,2),spi=V(5,9,0),che=V(4,15,0),hed=V(-14,-47,-6),aR=V(-.009,-.134,.258,.2,.1),aL=V(.03,-.15,-.11,.2),lR=V(.03,0,-.40,38,14),lL=V(.0,0,.10,0,0),hR=hz(-28.6,7.2,24),gR=V(.80,-14,0,0),hL=hz(34,100,0),gL=V(.0,3,.0),cl=V(5,18,0,-10))),
      (1.24,dict(hip=V(0,-.10,-.08),hipR=V(7,10,0),spi=V(2,3,0),che=V(2,4,0),hed=V(-6,-16,0),aR=V(-.06,-.02,-.02,.2),aL=V(-.01,-.05,-.02),lR=V(.02,.045,-.20,18,6),lL=V(.0,0,.10,0,0),hR=hz(56,8,26),gR=V(.2,0,0),hL=hz(66,30,28))),
      (1.42,dict(hip=V(0,-.03,.06),aR=V(0,.0,0),lR=V(0,0,.0,0,0),lL=V(0,.03,.05,4,0))),(TA,{})])
    # ---- 공격 2: 두 팔을 끝까지 치켜들어 끈을 등 뒤로 넘겼다가, 온몸으로 앞을 내리친다(검은 끈이 채찍처럼 따라온다)
    TB=1.66
    a2=K([(.18,dict(hip=V(0,-.035,.02),hipR=V(5,0,0),che=V(5,0,0),hed=V(6,0,0),aR=V(0,-.05,.03),aL=V(0,-.05,.03),cl=V(-4,4,-4,4))),
      (.44,dict(hip=V(0,.018,-.10),hipR=V(-13,0,0),spi=V(-8,0,0),che=V(-12,0,0),hed=V(6,0,0),aR=V(-.105,.150,-.02,.3,.2),aL=V(-.105,.150,-.02,.3,.2),lR=V(.0,0,-.06,16,6),lL=V(.0,.0,.03,0,0),hR=hz(108,0,4),hL=hz(108,0,4),gR=V(.55,-10,.2),gL=V(.55,-10,.2),cl=V(12,-4,12,-4))),
      (.66,dict(hip=V(0,.022,-.13),hipR=V(-17,0,0),spi=V(-9,0,0),che=V(-14,0,0),hed=V(8,0,0),aR=V(-.120,.150,-.055,.3,.2),aL=V(-.120,.150,-.055,.3,.2),lR=V(.0,0,-.06,20,6),lL=V(.0,.03,.04,-6,0),hR=hz(120,0,2),hL=hz(120,0,2),gR=V(.60,-10,.2),gL=V(.60,-10,.2),cl=V(14,-6,14,-6))),
      (.76,dict(hip=V(0,-.07,-.04),hipR=V(12,0,0),spi=V(8,0,0),che=V(8,0,0),hed=V(-12,0,0),aR=V(-.14,.07,.25,.4),aL=V(-.14,.07,.25,.4),lR=V(.02,0,-.12,28,8),lL=V(.0,.06,.17,-6,0),hR=hz(56,0,4),hL=hz(56,0,4),gR=V(.5,-8,.1),gL=V(.5,-8,.1),cl=V(4,8,4,8))),
      (.86,dict(hip=V(0,-.175,.02),hipR=V(30,0,0),spi=V(17,0,0),che=V(15,0,0),hed=V(-34,0,0),aR=V(-.22,-.17,.41,.3),aL=V(-.22,-.17,.41,.3),lR=V(.03,0,-.19,38,8),lL=V(.0,0,.29,0,0),hR=hz(-18,-6,0),hL=hz(-18,-6,0),gR=V(.40,-6,.1),gL=V(.40,-6,.1),cl=V(-4,14,-4,14))),
      (1.02,dict(hip=V(0,-.205,.03),hipR=V(35,0,0),spi=V(19,0,0),che=V(17,0,0),hed=V(-36,0,0),aR=V(-.20,-.40,.30,.5),aL=V(-.20,-.40,.30,.5),lR=V(.03,0,-.19,42,8),lL=V(.0,0,.29,0,0),hR=hz(-42,-4,0),hL=hz(-42,-4,0),gR=V(.30,-2,.1),gL=V(.30,-2,.1),cl=V(-6,14,-6,14))),
      (1.28,dict(hip=V(0,-.10,.03),hipR=V(13,0,0),spi=V(7,0,0),che=V(6,0,0),hed=V(-8,0,0),aR=V(.01,-.14,.04,.2),aL=V(.01,-.14,.04,.2),lR=V(.02,.03,.0,18,4),lL=V(.0,0,.29,0,0),hR=hz(48,8,24),hL=hz(48,8,24),gR=V(.1,0,.1),gL=V(.1,0,.1),cl=V(-2,4,-2,4))),
      (1.48,dict(hip=V(0,-.03,.04),lR=V(0,0,.0,0,0),lL=V(0,.05,.12,6,0),aR=V(0,-.02,0),aL=V(0,-.02,0))),(TB,{})])
    # ---- 기술 '열리는 문': 두 팔을 가슴 앞에 모아 웅크렸다가, 온몸으로 활짝 열어젖힌다
    TC=1.90
    c0=K([(.22,dict(hip=V(0,-.05,.01),hipR=V(6,0,0),spi=V(6,0,0),che=V(8,0,0),hed=V(10,0,0),aR=V(-.10,-.16,.18,.2),aL=V(-.10,-.16,.18,.2),hR=hz(76,-34,8),hL=hz(76,-34,8),gR=V(.3,-8,.1),gL=V(.3,-8,.1),cl=V(2,8,2,8))),
      (.48,dict(hip=V(0,-.150,.03),hipR=V(15,0,0),spi=V(13,0,0),che=V(14,0,0),hed=V(18,0,0),aR=V(-.285,-.195,.265,.2),aL=V(-.265,-.150,.265,.2),lR=V(.01,0,-.05,16,6),lL=V(.0,0,.04,0,0),hR=hz(82,-104,-26),hL=hz(82,-104,-26),gR=V(.80,-12,.1),gL=V(.80,-12,.1),cl=V(6,16,6,16))),
      (.74,dict(hip=V(0,-.165,.03),hipR=V(17,0,0),spi=V(14,0,0),che=V(15,0,0),hed=V(20,0,0),aR=V(-.290,-.190,.265,.2),aL=V(-.270,-.145,.265,.2),lR=V(.01,0,-.05,18,6),lL=V(.0,0,.04,0,0),hR=hz(82,-108,-28),hL=hz(82,-108,-28),gR=V(.85,-12,.1),gL=V(.85,-12,.1),cl=V(7,17,7,17))),
      (.86,dict(hip=V(0,-.05,.05),hipR=V(0,0,0),spi=V(-2,0,0),che=V(-4,0,0),hed=V(0,0,0),aR=V(-.06,-.02,.12,.4),aL=V(-.06,-.02,.12,.4),lR=V(.02,0,-.07,10,8),lL=V(.0,0,.07,0,0),hR=hz(76,-26,24),hL=hz(76,-26,24),gR=V(.2,0,.1),gL=V(.2,0,.1),cl=V(6,4,6,4))),
      (.98,dict(hip=V(0,.020,.06),hipR=V(-9,0,0),spi=V(-9,0,0),che=V(-13,0,0),hed=V(-16,0,0),aR=V(.040,.045,-.045,.2),aL=V(.040,.045,-.045,.2),lR=V(.03,0,-.09,8,10),lL=V(.0,0,.09,0,0),hR=hz(80,6,64),hL=hz(80,6,64),gR=V(-.05,8,.15),gL=V(-.05,8,.15),cl=V(8,-14,8,-14))),
      (1.20,dict(hip=V(0,.022,.055),hipR=V(-11,0,0),spi=V(-10,0,0),che=V(-14,0,0),hed=V(-20,0,0),aR=V(.040,.060,-.060,.2),aL=V(.040,.060,-.060,.2),lR=V(.03,0,-.09,8,10),lL=V(.0,0,.09,0,0),hR=hz(80,8,68),hL=hz(80,8,68),gR=V(-.06,9,.18),gL=V(-.06,9,.18),cl=V(9,-16,9,-16))),
      (1.52,dict(hip=V(0,-.05,.0),hipR=V(5,0,0),spi=V(4,0,0),che=V(5,0,0),hed=V(10,0,0),aR=V(.02,-.12,.02),aL=V(.02,-.12,.02),lR=V(.01,0,-.03,0,4),lL=V(.0,0,.03,0,0),cl=V(-4,0,-4,0))),(TC,{})])
    def cast(t):c=c0(t);w=float(smooth((t-.98)/.06)*smooth((1.36-t)/.14));j=math.sin(t*52)*w;c['aR']=c['aR']+V(0,.007*j,.006*j,0,0,0);c['aL']=c['aL']+V(0,-.007*j,.006*j,0,0,0);c['hed']=c['hed']+V(1.2*j,0,0);return c
    # ---- 피격: 몸이 접히며 팔이 떨어지려 하자 고개를 문 쪽으로 돌리고 다시 치켜든다
    TH=.70
    hit=K([(.07,dict(hip=V(.02,-.045,-.085),hipR=V(9,12,4),spi=V(9,4,2),che=V(12,8,4),hed=V(12,10,8),aR=V(.02,-.17,.07,.2),aL=V(.03,-.11,.05,.2),lR=V(0,0,-.05,10),gR=V(.35,-8,.2),gL=V(.25,-6,.2),cl=V(-8,4,-6,4))),
      (.20,dict(hip=V(.025,-.070,-.085),hipR=V(5,18,4),spi=V(6,8,2),che=V(6,16,3),hed=V(-4,46,4),aR=V(.02,-.12,.02,.2),aL=V(.02,-.05,.01,.2),lR=V(0,0,-.06,12),gR=V(.1,-2,.2),gL=V(.05,0,.2),cl=V(4,-2,6,-2))),
      (.40,dict(hip=V(.01,-.030,-.035),hipR=V(0,8,1),spi=V(1,3,0),che=V(-3,7,0),hed=V(-6,22,0),aR=V(0,.012,-.01),aL=V(0,.012,-.01),lR=V(0,0,-.04,4),cl=V(7,-2,7,-2))),(TH,{})])
    # ---- 마지막: 매듭이 풀려 팔이 천천히 내려오고, 무릎을 꿇고 앉아 빈손을 내려다본다
    TD=3.0;h=.9;z0,z1=-H.BASE['lR'][2],-H.BASE['lL'][2];kn=lambda s,y,z,f,b:V(.02,y,z,f,0,.1)
    drop=lambda y,z:V(-.12,y,z)
    dk=K([(.12,dict(hip=V(0,.012,-.03),hipR=V(-6,0,0),spi=V(-4,0,0),che=V(-8,0,0),hed=V(-14,0,0),aR=V(-.01,.035,-.02),aL=V(-.01,.035,-.02),gR=V(-.05,8,.1),gL=V(-.05,8,.1),cl=V(8,-4,8,-4))),
      (.34,dict(hip=V(0,-.02,.0),hipR=V(1,0,0),spi=V(2,0,0),che=V(2,0,0),hed=V(4,0,2),aR=V(.03,-.12,.05,.0,.3),aL=V(.03,-.07,.04,.0,.3),hR=hz(58,10,44),hL=hz(64,10,40),gR=V(.2,-6,.05),gL=V(.2,-6,.05),cl=V(-6,0,-4,0))),
      (.80,dict(hip=V(0,-.075,.02),hipR=V(6,0,0),spi=V(6,0,0),che=V(7,0,0),hed=V(20,0,4),aR=V(-.02,-.42,.16,-.3,.5),aL=V(-.02,-.38,.16,-.3,.5),hR=hz(-40,8,14),hL=hz(-36,8,14),gR=V(.26,-9,.05),gL=V(.26,-9,.05),cl=V(-10,2,-10,2))),
      (1.10,dict(hip=V(0,-.17,.02),hipR=V(8,0,0),spi=V(8,0,0),che=V(8,0,0),hed=V(20,0,2),aR=V(-.07,-.50,.21,-.3,.5),aL=V(-.07,-.50,.21,-.3,.5),hR=hz(-58,8,6),hL=hz(-58,8,6),lR=V(.0,.02,.02,26,0),lL=V(.0,0,.0,0,0))),
      (1.46,dict(hip=V(0,-.450,-.02),hipR=V(10,2,0),spi=V(8,0,0),che=V(9,0,0),hed=V(18,0,0),aR=V(-.08,-.52,.24,-.2,.5),aL=V(-.08,-.52,.24,-.2,.5),hR=hz(-50,4,10),hL=hz(-50,4,10),lR=V(.01,.005,-.35,76,0),lL=V(.0,0,.02,6,0))),
      (1.56,dict(hip=V(0,-.472,-.02),hipR=V(13,2,0),spi=V(9,0,0),che=V(10,0,0),hed=V(20,0,0),lR=V(.01,.012,-.38,86,0),lL=V(.0,.0,.0,16,0))),
      (1.92,dict(hip=V(0,-.590,-.11),hipR=V(12,0,0),spi=V(10,0,0),che=V(10,0,0),hed=V(18,0,0),aR=V(-.18,-.50,.30,-.1,.4),aL=V(-.18,-.50,.30,-.1,.4),hR=hz(-14,0,140),hL=hz(-14,0,140),lR=V(.01,.012,-.33,86,0),lL=V(.0,.014,-.46,86,0))),
      (2.20,dict(hip=V(0,-.622,-.14),hipR=V(16,0,0),spi=V(14,0,0),che=V(14,0,0),hed=V(24,0,-3),aR=V(-.21,-.49,.31,-.1,.4),aL=V(-.21,-.49,.31,-.1,.4),hR=hz(6,-10,172),hL=hz(6,-10,172),gR=V(.22,-8,.1),gL=V(.22,-8,.1),lR=V(.01,.014,-.304,86,0),lL=V(.0,.014,-.449,86,0),cl=V(-10,6,-10,6))),
      (2.36,dict(hip=V(0,-.616,-.14),hipR=V(15,0,0),spi=V(13,0,0),che=V(13,0,0),hed=V(22,0,-4))),
      (TD,dict(hip=V(0,-.622,-.14),hipR=V(17,0,0),spi=V(15,0,0),che=V(16,0,0),hed=V(27,0,-5),aR=V(-.21,-.495,.31,-.1,.4),aL=V(-.21,-.495,.31,-.1,.4),hR=hz(6,-10,172),hL=hz(6,-10,172),gR=V(.24,-8,.1),gL=V(.24,-8,.1),lR=V(.01,.014,-.304,86,0),lL=V(.0,.014,-.449,86,0),cl=V(-10,6,-10,6)))],True)
    BK=-.30;stp=lambda t,a,b:(float(smooth((t-a)/(b-a))),math.sin(math.pi*min(max((t-a)/(b-a),0.),1.)))
    def d0(t):
        c=dk(t);a,u=stp(t,.20,.50);b,w=stp(t,.56,.90);z=float(track([(0,0.),(.16,0.),(.40,.30),(.72,.72),(1.02,1.),(TD,1.)],t)[0]);c['hip']=c['hip']+V(0,0,BK*z);e=np.zeros(len(c['lR']));e[1:4]=.050*u,BK*a,-10*u;c['lR']=c['lR']+e;e=np.zeros(len(c['lL']));e[1:4]=.050*w,BK*b,-10*w;c['lL']=c['lL']+e;return c
    CL=[('idle',idle,TI,True),('walk',walk,TW,True),('turn',turn,TT,True),('atk1',a1,TA,False),('atk2',a2,TB,False),('cast',cast,TC,False),('hit',hit,TH,False),('death',d0,TD,False)]
    CL=[c for c in CL if not only or c[0] in only]
    out=H.author([(('Death' if n=='death' else n),f,d,l) for n,f,d,l in CL],verbose);out={n.lower():v for n,v in out.items()};LG={n.lower():v for n,v in H.LOG.items()};clips={}
    wind=dict(walk=lambda t:V(0,1.5,-4.8),idle=lambda t:V(.9*math.sin(2*math.pi*t/TI),.7,-2.5-.6*math.sin(2*math.pi*t/TI+.8)));WD=lambda n:wind.get(n,lambda t:V(.5*math.sin(1.4*t),.25,-.7))
    def pull(n):
        up=V(0,18.,-30.)
        if n=='walk':return lambda t,k:V(0,15.5,-34.),1.7
        if n=='atk2':
            def f(t,k):
                a,b=track([(0,(1.,0.)),(.62,(1.,0.)),(.72,(.25,.9)),(.90,(0.,1.)),(1.06,(.1,.4)),(1.36,(1.,0.)),(TB,(1.,0.))],t);return up*a+V((2*k-1)*24.,7.,42.)*b
            return f,1.9
        if n=='atk1':return lambda t,k:up*(1+.35*float(smooth((t-.7)/.1)*smooth((1.3-t)/.2))),2.0
        if n=='cast':return lambda t,k:up*(1+1.2*float(smooth((t-.9)/.08)*smooth((1.6-t)/.3))),2.0
        if n=='death':return lambda t,k:up*(1+.5*float(smooth(t/.1)))*float(1-smooth((t-.16-.06*k)/.10)),1.4
        return lambda t,k:up,(1.6 if n!='hit' else 2.2)


    for n,_,d,l in CL:
        ts,tr=out[n];P,W=LG[n];ts=np.asarray(ts);pf,wb=pull(n);wb=(round(wb*d)/d if l else wb);tr=dict(tr);tr.update(drape(R,ts,P,W,l,WD(n),.082 if n=='death' else .030));tr.update(hair(R,ts,P,W,l,WD(n),.72 if n=='hit' else 0.));tr.update(cords(R,ts,P,W,l,pf,wb));m=len(ts);base=R.J['ndt']-R.J['ndl'];g=np.array([float(track([(0,0.),(.26,0.),(.46,1.),(.70,1.),(.86,.64),(1.06,.64),(1.22,0.),(TA,0.)],t)[0]) if n=='atk1' else 0. for t in ts]);tr['ndt']=(np.outer(np.maximum(g,.002),base),np.tile(V(0,0,0,1),(m,1)));clips[n]=(ts,tr)
    full=dict(idle=dict(loop=1),walk=dict(loop=1,speed=round(VW,3)),turn=dict(loop=1),atk1=dict(loop=0,hit=.86,snap=.66),atk2=dict(loop=0,hit=.86,snap=.66),cast=dict(loop=0,hit=.98,snap=.74),hit=dict(loop=0),death=dict(loop=0));meta={k:v for k,v in full.items() if k in clips};r4=lambda a:[round(float(x),4) for x in a];tl=lambda n:r4(R.T[n]-R.J[n])
    X=dict(turn=dict(b=[['chest',.25],['head',.85]],max=.34,atk=.30,root=.26,rootAtk=.25,rootWalk=.14),clips=meta,chains=[dict(b=['hrF'],w=15,c=4.2,g=.04,wind=.07,lim=9),dict(b=['hrL'],w=14,c=4.0,g=.04,wind=.08,lim=12),dict(b=['hrR'],w=14,c=4.0,g=.04,wind=.08,lim=12),dict(b=['viL'],w=13,c=3.0,g=.05,wind=.0,lim=10),dict(b=['viR'],w=13,c=3.0,g=.05,wind=.0,lim=10)],tails={b:tl(b) for b in ('hrF','hrL','hrR','viL','viR')},cols=[],
        kick=dict(hips=[.10,.10,.08,12,.30],spine=[.10,.08,.05,12,.3],chest=[.24,.24,.15,12,.28],head=[.34,.32,.22,10,.22]),reach={'ndt':r4([0,0,0]),'handL':r4([0,-.10,0]),'handR':r4([0,-.10,0]),'head':r4([0,.26,-.05]),'cdR04':tl('cdR04'),'cdL04':tl('cdL04'),'cdR14':tl('cdR14'),'cdL14':tl('cdL14')})
    return clips,X,(CL,LG)
