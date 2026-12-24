"""시간수문장 무리 공용 동작: 몸은 같은 틀(떠 있기, 앞으로 기울여 날기, 뒤로 당겼다가 온몸으로 내지르기, 피격, 쓰러짐)을 몹마다 다른 값으로 쓴다."""
from flo import *
def gate(m,B,wind,hit,rest=None,reach=(.06,.0),spr={},T=(3.2,1.35),lean=(26,16),twist=(26,16),dive=.06,lunge=.26,cpw=22,cph=(66,42),pre=None,post=None,idle=None,walk=None,die=None,low=.22,bob=.035,wave=12.,k=1.05,ov=(.92,1.22,1.08)):
    """wind = 뒤로 당긴 자세, hit = 닿는 자세(.50), post = 되돌아오는 자세(.60), rest = .78 자세, ov = 앞으로 나가는 정도(닿을 때, 바로 뒤, 바로 뒤 기울기). 각각 aR aL sp … 만 적는다"""
    b=dict(dict(hip=V(0,.03,0),hipR=V(6,-5,0),spi=V(2,-2,0),che=V(3,-3,0),hed=V(-6,7,0),aR=V(0,0,0,.2,0),aL=V(0,0,0,.2,-.2),sp=V(0,0,0,.3,0)),**B);H=Flo(m.R,base=b,spr=spr,reach=reach);L,Tw=lean[0],twist[0];h=lambda a,f:{q:(v*f if q!='sp' else v*f) for q,v in a.items()}
    I=H.fidle(T[0],bob,1.,8.,1.,1.2,add=idle or (lambda p:dict(sp=V(4*S_(p,.2),0,0,0,0))));Wk=H.fwalk(T[1],.041,wave,13.,1.,.02,back=14.,add=walk or (lambda p:dict(sp=V(5*S_(p,.3),0,0,0,0),aL=V(0,.01*S_(p,.5),.03*S_(p,.4)))))
    tz=lambda f:dict(hipR=V(-12*f,-Tw*f,2*f),spi=V(-6*f,-Tw*.45*f,2*f),che=V(-8*f,-Tw*.55*f,2*f),hed=V(12*f,Tw*1.9*f,0));fw=lambda f:dict(hipR=V(L*f,lean[1]*f,-2*f),spi=V(L*.30*f,lean[1]*.35*f,0),che=V(L*.35*f,lean[1]*.45*f,0),hed=V(-L*1.22*f,-lean[1]*1.6*f,0))
    A=H.keyed([(.14,dict(tz(.45),hip=V(0,.01,-.05),cp=V(-6,-10,0),**(pre or h(wind,.35)))),(.33,dict(tz(.93),hip=V(-.01,.05,-.15),cp=V(-12,-cpw,0),**h(wind,.93))),(.40,dict(tz(1.),hip=V(-.01,.05,-.17),cp=V(-6,-cpw*.5,0),**wind)),
     (.50,dict(fw(1.),hip=V(.01,-dive,lunge*ov[0]),cp=V(cph[0],cph[1],0),**hit)),(.60,dict(fw(ov[2]),hip=V(.01,-dive*1.4,lunge*ov[1]),cp=V(cph[0]*.9,cph[1]*.9,0),**(post or hit))),(.78,dict(fw(.48),hip=V(0,-dive*.3,lunge*.45),cp=V(6,2,0),**(rest or h(hit,.4)))),(1.,{})])
    Hi=H.hit(k=k,add={.06:dict(cp=V(26,30,8)),.15:dict(cp=V(-10,-14,-6))});z=lambda f:{q:v*f for q,v in (die or dict(sp=V(80,0,20,0,0))).items()};D=H.fdie(1.6,low=low,pitch=82.,yaw=5.,fwd=.16,add={.34:z(.3),.96:z(.96),1.06:z(1.),1.20:z(1.)})
    m.CLIP=[('Idle',I[0],I[1],True),('Walk',Wk[0],Wk[1],True),('Attack',A,1.,False),('Hit',Hi[0],Hi[1],False),('Death',D[0],D[1],False)];return H,m.CLIP
