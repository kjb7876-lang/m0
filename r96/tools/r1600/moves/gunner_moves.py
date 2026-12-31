# Memory gunner: the rifle never leaves the two hands. every shot is a blow against the shoulder that the whole body answers; the head stays on the sights.
from riflekit import *
from ctrl import ypr
H=None;c=None
def boot():
    global H,c
    if H is None:H=Shot();c=H.c
    return c
T=.50;HIT=.03
FL,FR=(.100,.240,-6),(-.110,-.170,-52)
FISTR=(62,58,30,34);FISTL=(14,70,16,14)
ER=(.75,-.55,-.35);EL=(.45,-.85,-.10)
# the blow: along the barrel at once, the muzzle a moment later, the body last. t in seconds after the shot, each curve peaks at 1
_n=lambda f:1/max(f(np.linspace(0,.5,2001)))
_rc=lambda t:np.where(t>0,np.exp(-np.maximum(t,0)/.060)-np.exp(-np.maximum(t,0)/.008),0.)
_cl=lambda t:np.where(t>0,np.exp(-np.maximum(t,0)/.074)*np.sin(2*np.pi*np.maximum(t,0)/.38),0.)
_bd=lambda t:np.where(t>0,np.exp(-np.maximum(t,0)/.095)-np.exp(-np.maximum(t,0)/.028),0.)
_hp=lambda t:np.where(t>0,(np.maximum(t,0)/.055)**1.4*np.exp(-np.maximum(t,0)/.050),0.)          # the hips give way after the shoulders
N_=[_n(f) for f in(_rc,_cl,_bd,_hp)]
class Gun(Rifle):
    """kicks: list of (t, strength, side). strength 1 = one round from the shoulder"""
    kicks=();shake=();BACK=.052;CLIMB=8.5;ROCK=5.5;GIVE=.022;TURN=1.;ROLL=-.6;TIP=1.6;SINK=.010;WAIT=.005        # WAIT: the frame that shows the shot is still the aimed pose
    def kick(s,t):
        a=np.zeros(6)
        for k in s.kicks:
            t0,p=k[:2];sd=k[2] if len(k)>2 else 1.
            for d in((0,-s.T,s.T) if s.cyc else (0,)):
                u=t-t0-d-s.WAIT;bo=k[3] if len(k)>3 else 1.;bh=k[4] if len(k)>4 else bo
                nx=min([o[0]+e-t0-d for o in s.kicks for e in((0,-s.T,s.T) if s.cyc else (0,)) if o[0]+e-t0-d>1e-4] or [9.]);fc=1-float(ease((u-.085)/.055)) if nx<.2 else 1.;fd=1-float(ease((u-.22)/.12))      # the muzzle is back on the mark for a second round .15 s later, and nothing is left over for the next aimed pose
                if u>0:a+=np.array([1,fc*fd,fd,fc*fd,fd,fd])*p*np.array([_rc(u)*N_[0],_cl(u)*N_[1],_bd(u)*N_[2]*bo,_cl(u)*N_[1]*sd,_hp(u)*N_[3]*bh,_hp(u)*N_[3]*(k[5] if len(k)>5 else bh)])
        return a
    def _c(s,k,t,d):
        v=np.array(super()._c(k,t,d),float)
        if s.shake and k in('bw','rc'):
            for a_,b_,p in s.shake:
                w=float(ease((t-a_)/.05)*(1-ease((t-b_)/.06)))
                if w>0:v=v+(p*w*.0045*np.sin(2*np.pi*13*t)*np.ones(1) if k=='rc' else p*w*np.array([.35*np.sin(2*np.pi*11*t+.7),.45*np.sin(2*np.pi*14*t),.3*np.sin(2*np.pi*9*t)]))
        if s.kicks and k in('bw','rc'):
            a=s.kick(t)
            if k=='rc':v=v+a[0]*s.BACK
            else:v=v+np.array([-1.6*a[3],-s.CLIMB*a[1],1.8*a[3]])
        return v
    def build(s,fps=60):
        super().build(fps)
        if s.kicks and not getattr(s,'_kx',0):
            s._kx=1
            def rock(t,q):
                a=s.kick(s.tt(t));z=lambda k,d:np.array(q.get(k,d),float)
                q['sp']=z('sp',(0,0,0))+np.array([-4.2*s.TURN,-s.ROCK,s.ROLL])*a[2];q['pr']=z('pr',(0,0,0))+np.array([-2.2*s.TURN,-s.TIP,0])*a[4];q['pel']=z('pel',(0,0,0))+np.array([-.004*a[4],-s.SINK*a[5],-s.GIVE*a[4]])
                q['hd']=z('hd',(0,0,0))+np.array([-1.2,-2.4,-1.0])*a[2];q['shR']=z('shR',(0,0,0))+np.array([.004,.010,-.030])*min(1.6,a[0])
            s.extra.append(rock)
        return s
def newg(T_,cyc=False,lead=True):
    boot();m=Gun(c,T_,cyc=cyc,lead={} if cyc or not lead else dict(pel=.020,pr=.022,sp=.010,hd=0.));m.smooth=cyc;return m
d_=lambda *a:np.array(a,float)
F=-360.                                        # a whole turn over the right shoulder
def spun(K,base):
    """the same keys, one turn further round"""
    def k(t,**o):
        q={**base,**o}
        for n in('pr','hd','bw'):q[n]=(q[n][0]+F,*q[n][1:])
        K(t,**q)
    return k
def whirl(m,a,b,y0,y1,pr=(4,2),sp=(-6,9,-1),carry=(30,-6,-14),up=(-.150,-.050,-.210),x=(0,0),z=(0,0),over=(0,0),**o):
    """the rifle goes round level with him like a blade: hips first, the eyes leave the target last and find it first"""
    f=lambda u:float(ease(np.clip(u,0,1)))
    for u in(.0,.22,.45,.68,.86,1.):
        Y=y0+(y1-y0)*(.55*u+.45*f(u));v=np.clip((u-.12)/.62,0,1);hy=y0+30+(y1-y0)*f(v);lift=up[0]+(up[1]-up[0])*np.sin(np.pi*min(1,u/.9))**1.0 if u<.9 else up[2]
        m.key(a+(b-a)*u,**{**dict(AIM,pel=(x[0]+(x[1]-x[0])*u+over[0]*np.sin(np.pi*u),lift if u<.9 else up[2],z[0]+(z[1]-z[0])*u+over[1]*np.sin(np.pi*u)),pr=(Y,*pr),sp=sp,hd=(float(np.clip(hy,Y-60,Y+72)),6,-6),bw=(Y+carry[0],carry[1],carry[2]),kL=10,kR=10),**o})
AIM=dict(pel=(0,-.080,.020),pr=(-34,3,1),sp=(-8,6,-1),hd=(-3,12,-18),bw=(0,0,0),st=1.,rc=0.,up=0.,lh=(.280,55,58),g=(-.10,-.20,.22),fistR=FISTR,fistL=FISTL,eR=ER,eL=EL,kL=8,kR=8,shrug=0,shR=(0,0,0),shL=(0,0,0))
LOW=dict(AIM,pel=(0,-.060,.004),pr=(-32,2,1),sp=(-6,4,-1),hd=(-4,4,-6),bw=(5,12,3))
def K_(m,base):
    def K(t,**o):m.key(t,**{**base,**o})
    return K
def feet(m,l=FL,r=FR):return m.foot('L',*l),m.foot('R',*r)
def idle(T_=3.2):
    """low ready: the butt stays in the shoulder, the muzzle sinks; one breath lifts it"""
    m=newg(T_,cyc=True);N=10;K=K_(m,LOW);z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        K(i*T_/N,pel=d_(*LOW['pel'])+d_(.008*s1,-.010*br,.006*s1),pr=d_(*LOW['pr'])+d_(1.4*s1,.5*br,.6*s1),sp=d_(*LOW['sp'])+d_(-1.4*z(w,.4),-2.2*br,.5*s1),hd=d_(*LOW['hd'])+d_(2.2*z(w,.7),.6*br,.8*z(w,.9)),bw=d_(*LOW['bw'])+d_(1.8*z(w,.8),-2.4*br,1.0*z(w,.5)),up=.003*br,shrug=1.1*br)
    feet(m);return m
def chain():
    """six rounds and two echoes, in step with the game: every third press fires once more .15 s later.
    a seventh, outside the round, is a double from the plain stance: it opens the fight when the count says double, so that he never drops into a crouch out of nowhere.
    standing shot, a gliding step into the second, a low double | the heavy one that drives him back with the muzzle to the sky, a side step with the rifle canted, a double that walks him back"""
    m=newg(T*7,cyc=True);m.smooth=False;m.BACK=.060;m.CLIMB=13.5;m.ROCK=24.;m.GIVE=.160;m.TIP=6.5;m.SINK=.035;m.lead.update(pel=.016,pr=.018,sp=.008,hd=0.);K=K_(m,dict(AIM,pel=(0,-.056,.014)));h=HIT
    m.kicks=[(h,1.,.96,1.5,.66,1.7),(T+h,1.05,1.,1.12,.75),(2*T+h,1.,1.,1.16,.88),(2*T+h+.15,1.05),(3*T+h,.95,-1.,.95,.41),(4*T+h,1.05,.4,1.,.85),(5*T+h,1.,1.,1.12,.85),(5*T+h+.15,1.2,-.6),(6*T+h,1.),(6*T+h+.15,1.2,.5)]
    H4,U4=(.335,78,40),(.350,94,26)
    K(0);K(h);K(.20,pel=(0,-.068,.004),sp=(-9,5,-1))
    K(.34,pel=(.012,-.130,.145),pr=(-30,7,2),sp=(-6,9,0),hd=(-3,9,-13),bw=(2,3.5,3))
    K(T,pel=(.010,-.178,.215),pr=(-37,9,1),sp=(-9,11,-1),bw=(0,0,0));K(T+h,pel=(.010,-.180,.217),pr=(-37,9,1),sp=(-9,11,-1))
    K(T+.20,pel=(.008,-.185,.180),pr=(-38,6,1),sp=(-10,8,-1),bw=(0,-.5,0))
    K(T+.34,pel=(-.006,-.270,.085),pr=(-41,6,-1),sp=(-9,9,-2),hd=(-3,10,-14),bw=(-1,4,4))
    K(2*T,pel=(-.004,-.345,.070),pr=(-44,7,-2),sp=(-10,10,-2),hd=(-3,13,-19),bw=(0,0,0),kL=14,kR=4,lh=(.300,68,48));K(2*T+h,pel=(-.004,-.347,.070),pr=(-44,7,-2),sp=(-10,10,-2),hd=(-3,13,-19),kL=14,kR=4,lh=(.300,68,48))
    K(2*T+.15+h,pel=(-.004,-.352,.056),pr=(-45,6,-2),sp=(-10,9,-2),hd=(-3,13,-19),bw=(0,0,0),kL=14,kR=4,lh=(.300,68,48))
    K(2*T+.32,pel=(.000,-.240,.090),pr=(-42,8,-1),sp=(-9,11,-1),hd=(-3,11,-16),bw=(1,3,2),kL=12,kR=6,lh=(.300,62,52))      # the left palm slides out under the fore-end before the heavy round, so that the wrist does not break when the muzzle flies up
    K(3*T,pel=(.006,-.105,.115),pr=(-36,7,1),sp=(-10,9,-1),bw=(0,0,0),lh=H4);K(3*T+h,pel=(.006,-.100,.118),pr=(-36,7,1),sp=(-10,9,-1),bw=(0,0,0),lh=H4)
    K(3*T+h+.006,pel=(.006,-.100,.117),pr=(-36,7,1),sp=(-10,9,-1),bw=(0,0,0),lh=H4);K(3*T+.104,pel=(.000,-.138,.020),pr=(-40,-1,2),sp=(-14,-6,0),hd=(-4,2,-8),bw=(5,-35,-10),up=.012,lh=U4,eL=(.55,-.80,.0))
    K(3*T+.190,pel=(-.004,-.172,-.078),pr=(-44,-6,2),sp=(-16,-13,1),hd=(-3,-3,-4),bw=(8,-33,-12),up=.016,lh=U4,eL=(.55,-.80,.0))
    # .. he rides the blow down into a crouch, the muzzle coming off the sky, and throws himself out to the side
    K(3*T+.300,pel=(-.050,-.235,-.105),pr=(-40,6,3),sp=(-15,6,2),hd=(-3,4,-8),bw=(7,-26,-16),up=.012,lh=(.345,90,30),eL=(.50,-.82,-.05),kL=10,kR=12)
    # out to the right: a wide low stance, hips square to the target, the rifle canted
    S4=dict(sp=(-17,7,9),hd=(-4,12,-24),kL=6,kR=16,lh=(.325,76,48))
    K(4*T,pel=(-.225,-.215,.044),pr=(-18,4,6),bw=(0,0,-30),**S4);K(4*T+h,pel=(-.225,-.222,.044),pr=(-18,4,6),bw=(0,0,-30),**S4)
    K(4*T+.17,pel=(-.215,-.222,.018),pr=(-19,3,5),sp=(-17,5,8),hd=(-4,11,-22),bw=(0,-.5,-27),kL=6,kR=16,lh=(.322,74,49))
    K(4*T+.34,pel=(-.060,-.165,-.110),pr=(-36,5,2),sp=(-9,8,2),hd=(-3,10,-14),bw=(3,3.5,-6),kL=8,kR=8,lh=(.310,68,52))
    LG=dict(pr=(-44,-8,1),sp=(-8,-12,-1),hd=(-3,26,-16),bw=(0,0,0),kL=4,kR=14,lh=(.325,82,44));K(5*T,pel=(-.020,-.128,-.245),**LG);K(5*T+h,pel=(-.020,-.130,-.247),**LG)
    K(5*T+.15+h,pel=(-.016,-.166,-.274),pr=(-45,-9,1),sp=(-8,-13,-1),hd=(-3,27,-16),bw=(0,0,0),kL=4,kR=14,lh=(.330,86,42))
    K(5*T+.31,pel=(.002,-.150,-.130),pr=(-39,0,1),sp=(-10,-1,-1),hd=(-3,12,-13),bw=(1,-1.5,0),lh=(.298,63,54))
    K(5*T+.41,pel=(.000,-.090,-.030),pr=(-35,2,1),sp=(-9,3,-1),hd=(-3,11,-16),bw=(.5,1,0))
    K(6*T);K(6*T+h);K(6*T+.15+h,pel=(.002,-.074,.000),sp=(-9,4,-1));K(6*T+.29,pel=(.000,-.088,-.034),pr=(-35,1,1),sp=(-10,1,-1),hd=(-3,9,-13),bw=(1.5,-2,0));K(6*T+.40,pel=(.000,-.064,.002),sp=(-9,5,-1),bw=(.5,1.2,0))
    K(7*T)
    L,R=feet(m)
    L.step(.205,.345,.105,.500,-4,h=.055,heel=10,land=-10);R.step(.300,.450,-.105,-.010,-50,h=.035,heel=22);R.heel((0,0),(.44,6),(T+.02,16),(T+.14,10),(T+.24,18),(2*T-.10,40),(2*T,46),(2*T+.34,44),(3*T-.08,20),(3*T+.03,8),(3*T+.10,0),(4*T+.22,0),(4*T+.29,10),(4*T+.44,14),(5*T+h,14),(5*T+.20,4),(5*T+.30,0),(7*T,0))
    R.step(T+.240,T+.400,-.150,-.190,-58,h=.03,heel=10)
    # the heavy shot: both boots skid
    R.step(3*T+h+.005,3*T+.190,-.135,-.290,-56,h=.018,heel=-6,land=0);L.step(3*T+h+.010,3*T+.215,.105,.225,-8,h=.012,heel=-10,land=0);L.heel((0,0),(3*T+h,0),(3*T+.12,-12),(3*T+.24,-5),(3*T+.34,0),(4*T+.30,0),(6*T+h+.155,0),(6*T+.26,-9),(6*T+.36,0),(7*T,0))
    # out to the right, wide and square
    R.step(3*T+.262,3*T+.440,-.440,-.030,-36,h=.055,heel=12,land=-4);L.step(3*T+.350,3*T+.485,.135,.190,6,h=.022,heel=6)
    R.step(4*T+.180,4*T+.385,-.135,-.590,-60,h=.055,heel=14,land=6);L.step(4*T+.345,4*T+.475,.100,.110,-6,h=.022,heel=-4)
    # the second round of the last double slides the back boot out, the front one follows
    R.step(5*T+.225,5*T+.385,*FR,h=.040,heel=16);L.step(5*T+.330,5*T+.462,*FL,h=.032,heel=8,land=-4)
    return m
GX=(.02,-.02,.08)      # 총몸이 가슴에 안 묻히게 앞으로
PATROL=dict(AIM,st=0.,g=(-.105,-.265,.205),bw=(58,31,14),lh=(.350,50,86),pel=(.020,-.022,0),pr=(-10,0,2),sp=(-4,1,-2),hd=(3,3,0),fistR=(54,50,26,30),fistL=(20,60,16,16),eR=(.80,-.50,-.35),eL=(.75,-.60,-.25),kL=5,kR=5)
def calm(T_=4.8):
    """the rifle lies across the body, muzzle down; weight on one leg, a slow look around"""
    m=newg(T_,cyc=True);N=16;K=K_(m,PATROL)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        K(i*T_/N,pel=(.020+.008*s1,-.022-.006*b2,.003*np.sin(w-.5)),pr=(-10+1.4*s1,0,2+.6*s1),sp=(-4-1.0*np.sin(w-.5),1-1.8*b2,-2-.6*s1),hd=(3+12*look,3-1.2*b2,1.2*np.sin(w-.6)),shrug=1.2*b2,g=(-.105+.003*s1+GX[0],-.265+.009*b2+GX[1],.205+.004*b2+GX[2]),bw=(58+1.8*np.sin(w-.7),31+1.4*np.sin(w-1.)-1.2*b2,14+1.0*np.sin(w-.6)))
    m.foot('L',.105,.085,10);m.foot('R',-.105,-.045,-34);return m
def run(T_=.59):
    """port arms: the rifle lies slantwise before the chest, muzzle up past the left shoulder, the underside turned a little to the front so that both gloves show from the game's camera (qa/r2917); it rides the steps"""
    m=newg(T_,cyc=True);PT=[-4,0,0,9,40,72,62,38,18,2,-13,-9,-4];SW=[(.33,.0,.360,-.594),(.45,.0,.495,-.396),(.55,.0,.500,-.108),(.65,.0,.450,.165),(.76,.0,.372,.400),(.87,.0,.243,.498),(.945,.0,.150,.476)];m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.400,x=.094,yaw=2,swing=SW,pit=PT),RunLeg(c,'L',T_,V,.5,z0=.400,x=.094,yaw=2,swing=SW,pit=PT)));N=12;K=K_(m,PATROL)
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;a=np.cos(w-.30)
        K(p*T_,pel=(.012*np.sin(w),-.092-.032*np.cos(w2-4*np.pi*.10),-.030),pr=(-6+10*np.cos(w-.25),14+1.6*np.cos(w2-1.2),3.4*np.sin(w-.1)),sp=(-4-15*np.cos(w-.42),12+2.2*np.cos(w2-1.9),-3.2*np.sin(w-.2)),hd=(-1-1.5*np.cos(w-.5),2+1.5*np.cos(w2-2.4),1.5*np.sin(w-.4)),shrug=.6,kL=0,kR=0,
          st=0.,g=(-.058+.012*a,-.166+.016*np.cos(w2-.7),.364),bw=(72.5-5*np.cos(w-.75),-43.7+3.2*np.cos(w2-1.4)+2.5*np.sin(w-.5),34.7+3*np.sin(w-.4)),lh=(.290,24,-21),eR=(.72,-.45,-.55),eL=(.80,-.55,-.20))
    m.backR=.08;return m
def Guard(T_=1.6):
    """the rifle is thrown up as a bar: barrel high on the left, stock low on the right, knees deep behind it"""
    m=newg(T_,cyc=True);N=8;K=K_(m,AIM)
    for i in range(N):
        w=2*np.pi*i/N;br=.5-.5*np.cos(w);s1=np.sin(w)
        K(i*T_/N,pel=(.002+.004*s1,-.195-.010*br,-.030),pr=(-22+s1,7,1),sp=(6,11-1.6*br,1),hd=(-2,9,0),st=0.,g=(-.155,-.075+.006*br,.300),bw=(76+1.2*s1,-34+1.4*br,-6),lh=(.25,0,-32),fistR=FISTR,fistL=(20,64,16,16),eR=(.80,-.62,-.05),eL=(.85,-.50,.05),shrug=1.8+.5*br,kL=12,kR=10)
    m.foot('L',.130,.215,2);m.foot('R',-.135,-.195,-46);return m
def low(K,t,**o):K(t,**{**LOW,**o})
def Q():
    """memory beam: the rifle is locked against the ribs, .18 s of gathering, then a long push he leans into while the boots give ground"""
    T_=1.42;m=newg(T_);K=K_(m,AIM);low(K,0)
    HIP=dict(st=0.,g=(-.175,-.275,.085),lh=(.325,51,60),eR=(.55,-.35,-.80),eL=(.55,-.80,-.10),fistR=FISTR)
    K(.085,**{**HIP,**dict(pel=(.0,-.165,-.045),pr=(-30,-2,1),sp=(-10,2,-1),hd=(-3,6,-3),bw=(2,-3,4))})
    B=dict(pel=(.004,-.225,.060),pr=(-34,8,1),sp=(-10,12,-2),hd=(-3,9,-4),bw=(0,0,0))
    K(.165,**{**HIP,**B,'pel':(.002,-.230,.040)});K(.195,**{**HIP,**B})
    K(.240,**{**HIP,**B,**dict(pel=(.004,-.235,.012),g=(-.175,-.270,.050),bw=(0,-2.5,0),sp=(-13,8,-2))})
    for t,z in((.42,.020),(.66,.014),(.90,.006),(1.08,.0)):K(t,**{**HIP,**B,**dict(pel=(.004,-.232,z),g=(-.175,-.272,.060),sp=(-11,13,-2),bw=(0,-.6,0))})
    K(1.150,**{**HIP,**B,**dict(pel=(.004,-.205,.045),g=(-.170,-.262,.090),bw=(1,-9,-2),sp=(-9,8,-1),hd=(-3,5,-2))})
    K(1.255,pel=(.002,-.110,.020),pr=(-32,2,1),sp=(-7,2,-1),hd=(-4,3,-4),st=.35,g=(-.150,-.230,.130),bw=(4,2,2),lh=(.310,53,59));low(K,T_)
    m.shake=[(.19,1.09,1.)]
    L,R=feet(m);L.step(.0,.085,.125,.370,-4,h=.05,heel=10,land=-12);R.step(.02,.110,-.155,-.330,-58,h=.035,heel=16);R.heel((0,0),(.11,4),(.20,0),(.24,10),(1.05,14),(1.16,8),(1.22,0),(T_,0))
    L.step(.205,1.085,.125,.310,-4,h=.0,heel=0,land=0);R.step(.205,1.085,-.155,-.385,-58,h=.0,heel=0,land=0);L.step(1.11,1.24,*FL,h=.035,heel=10);R.step(1.20,1.34,*FR,h=.04);return m
def W_():
    """memory snipe: one knee down, the elbow finds the other, breath held for .35 s; the round lifts muzzle and shoulders, then he waits for the echo"""
    T_=1.04;m=newg(T_);K=K_(m,AIM);low(K,0)
    N_=dict(kL=3,kR=2,lh=(.325,57,58),eL=(.22,-.95,.10),eR=(.85,-.40,-.30))
    K(.120,**{**N_,**dict(pel=(-.002,-.285,.000),pr=(-31,5,-1),sp=(-11,8,-1),hd=(-3,9,-12),bw=(1,6,3))})
    K(.215,**{**N_,**dict(pel=(-.002,-.396,.012),pr=(-26,3,-1),sp=(-15,11,-2),hd=(-3,13,-19),bw=(0,1.0,0))})
    for t in(.270,.345,.352):K(t,**{**N_,**dict(pel=(-.002,-.400,.014),pr=(-26,3,-1),sp=(-15,11,-2),hd=(-3,13,-20),bw=(0,0,0))})
    # the picture of the round stays on its line for a third of a second: the rifle is driven straight back, the body takes the blow, the muzzle barely lifts
    K(.430,**{**N_,**dict(pel=(-.016,-.394,-.034),pr=(-24,-2,0),sp=(-15,7,-9),hd=(-3,2,-10),bw=(-2.6,.4,-2))})
    K(.560,**{**N_,**dict(pel=(-.004,-.398,-.006),pr=(-26,2,-1),sp=(-15,8,-2),hd=(-3,10,-16),bw=(0,-1,-1))});K(.700,**{**N_,**dict(pel=(-.002,-.400,.008),pr=(-26,3,-1),sp=(-15,10,-2),hd=(-3,11,-17),bw=(0,0,0))})
    K(.850,pel=(.000,-.215,.010),pr=(-31,7,0),sp=(-8,9,-1),hd=(-4,6,-8),bw=(4,9,3));low(K,T_)
    m.CLIMB=.5;m.BACK=.016;m.ROCK=3.;m.TURN=-.8;m.ROLL=-6.;m.kicks=[(.350,2.1,-1.)]
    L,R=feet(m);L.step(.0,.115,.112,.478,-4,h=.05,heel=8,land=-10);R.step(.02,.150,-.118,-.400,-12,h=.05,heel=34);R.heel((0,0),(.05,20),(.16,64),(.70,64),(.84,26),(.90,0),(T_,0));R.step(.80,.935,*FR,h=.04);L.step(.86,.985,*FL,h=.03);return m
def E():
    """recall fire: eight rounds in .8 s, leaning into the rifle while it walks him back step by step"""
    T_=1.16;m=newg(T_);K=K_(m,AIM);low(K,0)
    B=dict(pel=(.004,-.250,.170),pr=(-33,11,1),sp=(-9,14,-1),hd=(-3,12,-18),lh=(.315,55,58))
    K(.020,**{**B,**dict(pel=(.002,-.110,.045),bw=(1,2,1),pr=(-33,5,1),sp=(-8,9,-1))});K(.075,**{**B,**dict(pel=(.004,-.170,.100),pr=(-33,8,1),sp=(-9,12,-1),bw=(0,.6,0))})
    for i in range(1,8):f=i/7;K(.075+.1*i,**{**B,**dict(pel=(.004+.012*(-1)**i,-.255+.085*f,.175-.245*f),bw=(1.1*(-1)**i,1.1-2.5*f,.8*(-1)**i),lh=(.315+.010*f,58+16*f,57-9*f),sp=(-9-2*f+2.5*(-1)**i,14-13*f,-1),pr=(-33-2*f+2*(-1)**i,11-10*f,1))})
    K(.870,**{**B,**dict(pel=(.002,-.125,-.135),bw=(3,-31,-8),sp=(-13,-14,1),pr=(-37,-6,1),hd=(-3,6,-8),lh=(.340,88,32))});K(.970,pel=(.000,-.105,.004),pr=(-33,2,1),sp=(-8,2,-1),hd=(-4,3,-5),bw=(5,4,1));low(K,T_)
    m.kicks=[(.004+.1*i,.98+.10*(i%2),(-1.)**i) for i in range(8)]
    L,R=feet(m);L.step(.0,.070,.115,.350,-4,h=.03,heel=6,land=-8);R.step(.0,.085,-.140,-.250,-56,h=.03,heel=18);R.heel((0,0),(.09,16),(.40,10),(.80,6),(.90,0),(T_,0))
    R.step(.26,.37,-.140,-.300,-56,h=.02,heel=8,land=0);L.step(.36,.47,.115,.340,-5,h=.018,heel=0,land=-6);L.step(.70,.80,.115,.210,-5,h=.018,heel=0,land=-6);R.step(.58,.69,-.140,-.330,-56,h=.02,heel=8,land=0);L.step(.90,1.02,*FL,h=.03);R.step(.98,1.11,*FR,h=.035);return m
def R_():
    """support fire: a deep dip, the whole body thrown back, the marker round goes up over the left shoulder and drives him down into the ground;
    he rides the blow round, a full turn with the rifle level, and stamps down with the muzzle on the place where it will fall"""
    T_=1.52;m=newg(T_);K=K_(m,AIM);low(K,0)
    S=dict(st=0.,g=(-.080,-.060,.190),lh=(.310,55,56),fistR=FISTR,eR=(.85,-.45,-.15),eL=(.70,-.70,.15))
    K(.080,**{**S,**dict(pel=(.0,-.225,.040),pr=(-26,14,1),sp=(-6,20,-1),hd=(-2,2,-2),g=(-.100,-.225,.190),bw=(12,16,6),kL=10,kR=10)})
    U_=dict(pel=(.006,-.100,-.075),pr=(-21,-11,2),sp=(-4,-19,2),hd=(6,-31,-3),bw=(16,-70,-4),kL=10,kR=10,lh=(.335,86,34))
    K(.165,**{**S,**U_});K(.182,**{**S,**U_})
    K(.240,**{**S,**U_,**dict(pel=(.006,-.270,-.110),g=(-.085,-.150,.150),pr=(-22,-6,2),sp=(-5,-9,3),bw=(14,-62,-4),hd=(6,-24,-3))});K(.330,**{**S,**U_,**dict(pel=(.006,-.290,-.100),g=(-.085,-.130,.160),pr=(-23,-7,2),sp=(-5,-13,3),bw=(15,-66,-4),hd=(7,-32,-3),shrug=1.)})
    K(.440,**{**S,**dict(pel=(.004,-.230,-.070),pr=(-38,-2,2),sp=(-12,-4,1),hd=(4,-18,-3),g=(-.110,-.180,.170),bw=(4,-46,-8),lh=(.325,84,36))})
    whirl(m,.500,.800,-70,-392,up=(-.190,-.070,-.235),x=(.002,.0),z=(-.050,.060),lh=(.310,74,48));K=spun(K_(m,{}),AIM)
    K(.845,pel=(.0,-.262,.090),pr=(-36,9,1),sp=(-9,14,-1),hd=(-3,12,-17),bw=(0,2.5,0),kL=12,kR=8);K(.930,pel=(.0,-.236,.074),pr=(-36,8,1),sp=(-9,11,-1),hd=(-3,11,-16),bw=(0,.5,0))
    K(1.240,pel=(.0,-.225,.066),pr=(-35,7,1),sp=(-9,10,-1),hd=(-3,11,-15),bw=(0,1,0));m.key(T_,**{**LOW,**{n:(LOW[n][0]+F,*LOW[n][1:]) for n in('pr','hd','bw')}})
    m.BACK=.085;m.CLIMB=10.;m.ROCK=7.;m.kicks=[(.182,1.6,1.)]
    yaw=lambda x:float(m.ch['pr'](x+m.lead['pr'])[0])
    L,R=feet(m);L.step(.0,.085,.120,.300,-5,h=.045,heel=8,land=-10);R.step(.015,.135,-.165,-.350,-50,h=.05,heel=16);R.step(.190,.300,-.165,-.430,-52,h=.0,heel=-6,land=0)
    R.step(.455,.580,-.120,-.230,-150,h=.06,heel=16);R.pivot(.580,.815,-52+F);L.spin(.490,.822,yaw,about=(-.02,.04),h=.10,heel=26)
    R.heel((0,0),(.80,0),(.90,12),(1.22,8),(1.30,0),(T_,0));L.step(1.27,1.40,FL[0],FL[1],FL[2]+F,h=.03);R.step(1.32,1.45,FR[0],FR[1],FR[2]+F,h=.03);return m
def Dash():
    """a low glide with the rifle drawn in to the chest"""
    T_=.48;m=newg(T_);K=K_(m,AIM);low(K,0)
    K(.055,pel=(.004,-.190,.030),pr=(-26,13,2),sp=(-4,11,0),hd=(-3,-2,-2),st=.2,g=(-.120,-.200,.170),bw=(24,-16,8),lh=(.295,51,54));K(.150,pel=(.004,-.225,.080),pr=(-22,20,2),sp=(-3,15,0),hd=(-2,-6,0),st=0.,g=(-.120,-.190,.165),bw=(30,-24,10),lh=(.295,51,54),eR=(.75,-.60,-.20),eL=(.75,-.65,.0))
    K(.300,pel=(.002,-.130,.012),pr=(-30,6,1),sp=(-6,6,-1),hd=(-4,2,-4),st=.7,g=(-.110,-.200,.190),bw=(12,2,5));low(K,T_)
    L,R=feet(m);R.step(.02,.125,-.120,.420,-14,h=.06);L.step(.03,.150,.135,-.320,20,h=.045,heel=32);L.step(.23,.345,*FL,h=.05);R.step(.30,.430,*FR,h=.04);return m
KNEE=.066                                    # how high the knee joint is while the knee rests on the ground
def hips(zk,th,pr,x=0.):
    """pelvis offset that puts the hips above (th 0) or in front of (th 90) knees that rest on the ground at zk"""
    r=c.r;l=c.L['thL'];o=(r.pos[r.ix['Thigh_L']]+r.pos[r.ix['Thigh_R']])/2-r.pos[r.ix['Pelvis']];a=np.radians(th);return np.array([x,KNEE+l*np.cos(a),zk+l*np.sin(a)])-r.pos[r.ix['Pelvis']]-ypr(*pr)@o
def shins(m,t0,t1,t2,t3,out=(.045,.045),lie=(.100,.215),foot=(.03,.07),ank=(.118,.088)):
    """from t0 to t1 the knees come to rest on the ground wherever the hips take them, the shins behind them; from t2 to t3 the knees roll out to the sides, one leg more than the other"""
    r=c.r;ix=r.ix
    def f(t,q):
        w=float(ease((t-t0)/(t1-t0)));z=float(ease((t-t2)/(t3-t2)))
        if w<=0:return
        pel=ypr(*q['pr']);H=r.pos[ix['Pelvis']]+np.array(q['pel'],float)
        for i,(k,sg) in enumerate((('L',1),('R',-1))):
            h=H+pel@(r.pos[ix['Thigh_'+k]]-r.pos[ix['Pelvis']]);l1=c.L['th'+k];l2=c.L['sh'+k];sp=out[i]*(1-z)+lie[i]*z;d=np.sqrt(max(1e-4,(l1*.9995)**2-sp**2-(h[1]-KNEE)**2));kn=np.array([h[0]+sg*sp,KNEE,h[2]-d]);fx,fz,fy=q['f'+k];pit=q.get('h'+k+'l',0.)
            y=float(np.interp(pit,(55,125),ank));x=(kn[0]-sg*.02)*(1-z)+(h[0]+sg*foot[i])*z;a=np.array([x,y,kn[2]-np.sqrt((l2*.9995)**2-(y-KNEE)**2-(x-kn[0])**2)])
            Fy=rot((0,1,0),fy);an0=c.p('Foot_'+k);b0=np.array([c.tail('Foot_'+k)[0],0,c.tail('Foot_'+k)[2]]);ap=np.array([fx,q.get('y'+k,0.),fz])+Fy@(b0-np.array([an0[0],0,an0[2]]))+Fy@rot((1,0,0),pit)@(an0-b0);q['a'+k]=ap*(1-w)+a*w
            kd=rot((0,1,0),fy*.65+q['pr'][0]*.35+sg*10)@np.array([0,.12,1.]);q['kd'+k]=kd*(1-w)+(kn-h)/l1*w
    return f
def Death():
    """hit through the chest; one knee, the other, the muzzle drops and digs in. he hangs on the rifle for a breath, then goes over it like a felled tree and lies on his face with the rifle still in his arms"""
    T_=2.4;m=newg(T_);K=K_(m,AIM);low(K,0);D=dict(lh=(.288,55,60),eR=(.80,-.60,-.10),eL=(.60,-.80,.0));L_=dict(st=.0,kL=8,kR=8,kp=1.,lh=(.280,65,50),eR=(1.,-.35,-.05),eL=(1.,-.35,-.05))
    def at(t,g=None,**o):
        """the grip at a place on the floor plan instead of in front of the chest"""
        if g is not None:
            q={k:np.array(o[k],float) for k in('pel','pr','sp','hd')};C,ch=m.centre(q);o['g']=tuple(ch.T@(np.array(g,float)-C))
        K(t,**{**D,**o})
    at(.085,pel=(.0,-.070,-.120),pr=(-30,-10,-2),sp=(-6,-17,-3),hd=(-6,-18,-4),bw=(10,-9,6),shrug=2)
    at(.250,pel=(.0,-.200,-.050),pr=(-24,9,2),sp=(-4,13,2),hd=(-2,12,2),bw=(6,24,-10),shrug=1)
    for (t,zk,th,g,yaw,cant,o),p in zip(KN,DIG):at(t,g,pel=hips(zk,th,o['pr']),bw=(yaw,p,cant),**o)
    for (t,zk,th,x,g,o),y in zip(FALL,LIE):at(t,(g[0],y,g[1]),pel=hips(zk,th,o['pr'],x),**{**(L_ if t>.7 else {}),**o})
    L,R=feet(m);R.step(.20,.38,-.120,BALL-.01,-10,h=.05,heel=40);L.step(.26,.44,.120,BALL,8,h=.05,heel=40);R.heel((0,0),(.20,0),(.42,56),(.60,60),(.97,134),(T_,140));L.heel((0,0),(.26,0),(.48,56),(.62,60),(.99,130),(T_,136))
    m.extra.append(shins(m,.42,.52,.82,1.02));return m
BALL=-.215
# time, where the knees are, how far the thighs have gone over (degrees), where the grip is, the barrel's yaw and cant, pose. the holds are the easiest ones for both wrists (kneel_path.py)
KN=[(.420,.130,-6,(-.03,.55,.345),2,-48,dict(pr=(-17,8,-2),sp=(-3,12,-2),hd=(0,14,-3),lh=(.280,63,50),st=0.,kL=10,kR=10,kp=.6)),
 (.540,.130,2,(-.02,.48,.448),12,-70,dict(pr=(-14,11,-2),sp=(-2,19,-3),hd=(2,30,-6),lh=(.280,65,50),st=0.,kL=10,kR=10,kp=.8))]
# .. and how far to the side the hips are, where the grip lies (x, z). LIE = how high the grip is, solved by dig()
FALL=[(.660,.125,17,.0,(-.03,.643),dict(pr=(-10,26,1),sp=(-2,18,-3),hd=(4,38,-8),bw=(24,30,-72),lh=(.280,65,50),st=0.,kp=.9)),
 (.780,.115,42,.006,(-.09,.813),dict(pr=(-6,50,3),sp=(-1,13,-3),hd=(10,50,-10),bw=(26,18,-72),kL=10,kR=10)),
 (.890,.100,68,.012,(-.10,.900),dict(pr=(-4,73,5),sp=(0,5,-2),hd=(22,64,-8),bw=(28,8,-70))),
 (.975,.085,82,.014,(-.10,.90),dict(pr=(-4,85,5),sp=(0,-3,-2),hd=(36,78,-6),bw=(30,0,-78))),
 (1.060,.085,79.5,.014,(-.10,.90),dict(pr=(-4,83,5),sp=(0,-4,-2),hd=(43,74,-5),bw=(30,0,-80))),
 (1.200,.085,82,.014,(-.10,.90),dict(pr=(-4,85,5),sp=(0,-2,-2),hd=(48,80,-4),bw=(30,0,-80))),
 (1.600,.085,82.4,.014,(-.10,.90),dict(pr=(-4,85.5,5),sp=(0,-1.5,-2),hd=(50,81,-4),bw=(30,0,-80))),
 (2.4,.085,82.4,.014,(-.10,.90),dict(pr=(-4,85.5,5),sp=(0,-1.5,-2),hd=(50,81,-4),bw=(30,0,-80)))]
DIG=[53.3,40.7]                                # the barrel's fall at each knee key; dig() solves them so that the muzzle just enters the ground
LIE=[.409,.300,.191,.055,.065,.063,.063,.063]
def dig(deep=.012):
    """lowest rifle point: at the knee keys the muzzle just enters the ground, on the way over and at rest the rifle lies on it"""
    V=np.load('/tmp/w/tex/gunner-rifle.npz')['V'];ts=[k[0] for k in KN]+[f[0] for f in FALL]
    for _ in range(9):
        m=Death().build();y=[float((V@m.sample(min(t,m.T))['W'].T+m.sample(min(t,m.T))['G'])[:,1].min()) for t in ts]
        for i in range(2):DIG[i]=float(np.clip(DIG[i]+np.degrees(np.arctan((y[i]+deep)/.80)),20,88))
        for i in range(len(FALL)):LIE[i]=float(np.clip(LIE[i]-(y[2+i]-(.004 if i>1 else -.006)),.02,.8))
    m=Death().build();print('DIG',[round(x,1) for x in DIG],'LIE',[round(x,3) for x in LIE],'low',[round(float((V@m.sample(t)['W'].T+m.sample(t)['G'])[:,1].min()),3) for t in np.arange(.40,1.3,.05)])
def ball_state(m,k,t):
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c_,s_=np.cos(r),np.sin(r);return bx+c_*f.d[0]+s_*f.d[1],bz-s_*f.d[0]+c_*f.d[1],y,l,p
REC=[(.42,[('L',.05,.20),('R',.18,.32)]),(.46,[('R',.05,.20),('L',.20,.36)]),(.44,[('L',.05,.20),('R',.18,.32)]),(.42,[('R',.05,.19),('L',.17,.30)]),(.42,[('L',.05,.19),('R',.18,.32)]),(.36,[('R',.05,.17),('L',.13,.26)]),(.36,[('R',.05,.17),('L',.13,.26)])]
def rec(i):
    """he lowers the muzzle and comes back to the ready stance"""
    ch=ready('chain');te=(i+1)*T;TT,steps=REC[i];q={k:np.array(ch.ch[k](te+ch.lead.get(k,0.)),float) for k in ch.ch}
    for k in('pr','hd','bw'):q[k][0]-=360*np.round(q[k][0]/360)
    m=newg(TT);m.key(0,**q);low(m.key,TT)
    for k in'LR':
        x,z,y,l,p=ball_state(ch,k,te);y-=360*np.round(y/360);f=m.foot(k,x,z,y);E_=FL if k=='L' else FR
        for s_,a,b in steps:
            if s_==k:f.step(a,b,*E_,h=.04,heel=12);f.heel((0,p),(max(.03,a),p*.6),(a+.05,0),(TT,0))
    m.from_chain=te;return m
ALL=dict(idle=idle,calm=calm,chain=chain,run=run,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death,**{f'Rec{i+1}':(lambda i=i:rec(i)) for i in range(7)})
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]+[(f'Rec{i}',50) for i in range(1,8)]
# skills: how long the upper body keeps at it when he walks off. shots: when the rifle speaks, seconds into each clip ([from,to] = a beam). echo: the third and sixth round come twice
META=dict(stroke=T,hit=HIT,strokes=6,skills={k:dict(full=0,until=u) for k,u in(('Q',1.02),('W',.74),('E',.88),('R',.46))},shots=dict(Q=[[.18,.96]],W=[.35],E=[round(.1*i,1) for i in range(8)],R=[.182]),echo={'2':.15,'5':.15,'6':.15})
LEGACY=dict(attack='Attack_AimFire')
_R={}
def ready(n):
    if n not in _R:m=ALL[n]();m.build();m.swivel();_R[n]=m
    return _R[n]
def stats(m,step=60):
    w=dict(miss=0,ext=0,twist=0,wrist=0,leg=0);at={}
    for t in np.linspace(0,m.T,int(m.T*step),endpoint=False):
        i=m.solve(t)[2]
        for k in'LR':
            for a,b in(('miss',i['miss'+k]),('ext',i['ext'+k]),('twist',abs(i['twist'+k])),('wrist',i['wrist'+k]),('leg',i['legmiss'+k])):
                if b>w[a]:w[a]=b;at[a]=f'{k}@{t:.2f}'
    return ' '.join((f'{k} {v:.3f}' if v<2 else f'{k} {v:.0f}')+at.get(k,'') for k,v in w.items())
if __name__=='__main__':
    n=sys.argv[1];m=ready(n);ts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2] else np.arange(12)*m.T/12
    print(n,round(m.T,3),stats(m,30))
    vs=[tuple(float(y) for y in v.split(':')) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else [(60,25)];cols=int(sys.argv[5]) if len(sys.argv)>5 else len(ts)//(2 if len(ts)>7 else 1)
    H.sheet([(m.sample(t%m.T if m.cyc else t),y,e) for y,e in vs for t in ts],sys.argv[4] if len(sys.argv)>4 else '/tmp/w/cv/gm.jpg',cols=cols,W=int(2000/cols),H=int(2000/cols*1.10),h=2.1,c=(0,.85,.12))
