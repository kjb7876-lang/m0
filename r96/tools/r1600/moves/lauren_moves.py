# Lauren: the inquisitor. tall and unhurried, the lance hangs from a high hand with its point near the floor; wide arcs that carry the coat, the left gauntlet commands the weight
from spear import *
H=Hero('lauren','/tmp/w/rig/lauren-clean.npz').armed('/tmp/w/tex/lauren-lance.npz');c=H.c;rig=H.rig
T=.54;HIT=.16;F=0
FL,FR=(.120,.285,10),(-.150,-.215,-50)
OPENL=(4,12,4,8);UP=(.85,-.35,-.40);SI=(.80,-.30,-.55);FW=(.60,-.75,-.25);LA=(.75,-.65,.05)
# ready: side on, rear hand beside the ear, the point hangs before the enemy's knee
GY=-38
G=dict(pel=(-.008,-.070,-.020),pr=(-31,1,-2),sp=(-7,2,-1),hd=(1,3,0),g=loc(GY,-.240,-.060,-.045),b=(.150,-.370,.917),e=(1,0,.0,1.),eR=(.86,-.32,-.42),eL=(.62,-.78,.0),slL=0,slR=0,shrug=0,kL=5,kR=8)
def g_(m,t,yaw=0,**o):
    q={k:np.array(v,float) for k,v in G.items() if k!='e'};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];pose(m,t,q,**o);m.key(t,e=world_e(yaw))
def world_e(yaw):return tuple(np.array([np.cos(np.radians(yaw)),0,-np.sin(np.radians(yaw))]))+(1.,)
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def idle(T_=3.2):
    m=newa(c,T_,cyc=True);N=10;d=lambda *a:np.array(a,float);P={k:np.array(v,float) for k,v in G.items() if k!='e'};z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        pose(m,i*T_/N,P,pel=P['pel']+d(.009*s1,-.010*br,.008*s1),pr=P['pr']+d(1.4*s1,.5*br,.6*s1),sp=P['sp']+d(-1.3*z(w,.4),-2.2*br,.5*s1),hd=P['hd']+d(1.2*z(w,.7),.6*br,0),g=P['g']+d(.003*s1,.010*br,.006*z(w,.6)),b=P['b']+d(.022*z(w,.8),-.022*z(w,.5),0),shrug=1.*br);m.key(i*T_/N,e=world_e(0))
    feet(m);return m
CALM=dict(pel=(-.024,-.014,.0),pr=(-14,-1,-3),sp=(4,-3,3),hd=(2,3,1),g=(-.301,-.852,.071),b=(-.050,.997,.050),eR=(.85,-.40,-.35),fpL=(.238,-.366,.055),ftL=(6,0,0,0),fistL=(18,28,12,14),eL=(.6,-.3,-.8),slR=.578,shrug=0,kL=5,kR=5)
def calm(T_=5.6):
    """the lance stands planted at the right side, butt on the floor; once in a while the rune gauntlet comes up and closes on nothing"""
    m=newa(c,T_,cyc=True);m.freehand['L']=1;N=20;P={k:np.array(v,float) for k,v in CALM.items()};d=lambda *a:np.array(a,float)
    for i in range(N):
        u=i/N;w=2*np.pi*u;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.30*np.sin(2*w+.4);up=ease((u-.22)/.16)*ease((.78-u)/.16);cl=ease((u-.44)/.07)*ease((.72-u)/.10)
        pose(m,i*T_/N,P,pel=P['pel']+d(.007*s1,-.005*b2,.003*np.sin(w-.5)),pr=P['pr']+d(1.4*s1+3*up,0,.5*s1),sp=P['sp']+d(-1.2*np.sin(w-.5)+2*up,-1.4*b2,-.5*s1),hd=P['hd']+d(8*look*(1-up)+9*up,-1.2*b2+13*up,1.2*np.sin(w-.6)),shrug=1.1*b2,fpL=P['fpL']+d(-.075*up,.215*up+.006*b2,.225*up),ftL=P['ftL']+d(-14*up,0,60*up,0),fistL=P['fistL']+d(-6*up+44*cl,-4*up+58*cl,0+26*cl,0+30*cl),eL=P['eL']+d(.1*up,-.4*up,.3*up));m.key(i*T_/N,e=(.95,.05,.05,1.))
    m.foot('L',.120,.105,14);m.foot('R',-.105,-.020,-16);return m
def key_(m):
    """K(t, gw=...): the rear hand is given in the hero's frame; the chest yaw of the same key (or Y=) turns it into the chest frame"""
    st=dict(Y=GY,P=5)
    def K(t,gw=None,Y=None,rh=None,fix=None,P=None,**k):
        # fix=(left, up, ahead) in metres of the ground frame: the chest bends far forward (R4159), the hand is lifted back to where the point has to be
        if 'pr' in k and 'sp' in k:st['Y']=k['pr'][0]+k['sp'][0];st['P']=k['pr'][1]+k['sp'][1]
        y=st['Y'] if Y is None else Y
        if rh is not None:gw=np.array(rh)-k['slR']*U(np.array(k['b'],float))
        if gw is not None:
            if fix is not None:q=np.radians(st['P'] if P is None else P);x_,y_,z_=fix;gw=np.array(gw,float)+[x_,y_*np.cos(q)+z_*np.sin(q),z_*np.cos(q)-y_*np.sin(q)]
            k['g']=loc(y-360*round(y/360),*gw)
        m.key(t,**k)
    return K
def chain():
    m=newa(c,T*5,cyc=True);m.smooth=False;m.lead=dict(pel=.020,pr=.026,sp=.013,g=.003,hd=0.);m.drill=[(.0,.10,180.)];m.wrap=F;K=key_(m);g_(m,0)
    # 1  the point falls back to the right and rips up to the left
    K(.064,pel=(-.030,-.185,-.030),pr=(-50,11,-4),sp=(-27,17,-6),hd=(5,2,0),gw=(-.215,-.162,-.050),b=(-.72,-.52,.46),slL=-.34,eR=(.84,-.33,-.45),eL=LA)
    K(.112,Y=-51,gw=(-.298,-.192,.110),b=(-.35,-.35,.87),slL=-.355)
    K(.160,pel=(.018,-.150,.142),pr=(-9,4,3),sp=(-15,1,4),hd=(0,4,0),fix=(-.030,-.042,.012),gw=(-.225,-.128,.320),b=(.180,.118,.977),slL=-.24,eR=FW,eL=(.75,-.65,-.05))
    K(.200,Y=0,gw=(-.150,-.050,.335),b=(.42,.30,.856));K(.250,Y=36,P=-20,fix=(0,-.05,.06),gw=(-.060,.030,.320),b=(.60,.45,.66))
    K(.280,pel=(.040,-.025,.105),pr=(27,-10,6),sp=(21,-14,7),hd=(-2,7,0));K(.300,P=-24,fix=(0,-.08,.05),gw=(.045,.095,.300),b=(.74,.64,.22),eR=(.35,-.9,.1),eL=(.85,-.35,-.35))
    # 2  back across from the left, level with the throat
    K(T-.090,pel=(.046,-.045,.055),pr=(38,-6,6),sp=(29,-11,7),hd=(-4,8,0),gw=(.080,.040,.170),b=(.90,.36,-.24))
    K(T+.045,pel=(.050,-.100,.000),pr=(47,-3,6),sp=(34,-6,6),hd=(-5,7,0),gw=(.085,-.060,.150),b=(.85,.14,-.50))
    K(T+.112,Y=30,P=16,fix=(0,.050,.0),gw=(.020,-.090,.310),b=(.84,.05,.54))
    K(T+.160,pel=(.0,-.141,.119),pr=(-8,14,2),sp=(-14,18,1),hd=(0,3,0),fix=(.009,.151,-.012),gw=(-.222,-.110,.334),b=(.190,.03,.981),eR=(.6,-.75,-.1),eL=(.7,-.7,-.1))
    K(T+.198,Y=-48,P=33,fix=(0,.120,.0),gw=(-.342,-.110,.056),b=(-.60,.01,.80),slL=-.18)
    K(T+.240,pel=(-.030,-.215,.140),pr=(-42,15,-4),sp=(-33,17,-5),hd=(-4,3,0));K(T+.255,gw=(-.205,-.110,-.210),b=(-.98,.05,.16),eR=UP,eL=(.7,-.6,.2))
    # 3  the lance swings on behind the right shoulder while the weight sinks onto the rear foot, climbs his back and falls like a verdict; the eyes never leave the enemy
    K(T+.345,pel=(-.055,-.230,-.055),pr=(-54,9,-5),sp=(-32,3,-4),hd=(-2,6,0),gw=(-.400,.140,-.080),b=(-.60,.44,-.67),slL=-.14)
    K(T+.300,Y=-83,gw=(-.380,.000,-.260),b=(-.92,.26,-.20),slL=-.18)
    K(T+.440,pel=(-.050,-.225,-.075),pr=(-50,2,-5),sp=(-28,-4,-4),hd=(0,6,0),gw=(-.260,.270,.000),b=(-.34,.40,-.85),slL=-.14)
    K(2*T+.045,pel=(.010,.040,.110),pr=(F-26,-6,-2),sp=(-12,-13,-2),hd=(F,6,0),gw=(-.130,.190,.120),b=(-.11,.63,-.77),eR=(.92,-.05,.0),eL=(.90,-.10,.15),slL=-.20)
    K(2*T+.115,gw=(-.075,.110,.270),b=(-.05,.86,.50))
    K(2*T+.160,pel=(.012,-.210,.180),pr=(F-13,13,1),sp=(-12,17,1),hd=(F,12,0),gw=(-.225,-.150,.310),b=(.150,.00,.989),slL=-.24,eR=(.65,-.75,-.1),eL=(.75,-.65,.0))
    K(2*T+.200,pel=(.014,-.270,.200),gw=(-.225,-.245,.300),b=(.18,-.30,.937));K(2*T+.260,pel=(.014,-.285,.195),pr=(F-13,16,1),sp=(-12,22,1),hd=(F,10,0),gw=(-.225,-.258,.285),b=(.18,-.312,.933))
    # 4  low from the right, through the waist
    K(3*T-.080,pel=(-.030,-.150,.050),pr=(F-36,0,-4),sp=(-24,-1,-4),hd=(F+4,8,0),gw=(-.308,-.250,-.052),b=(-.74,-.22,.63),eR=SI,eL=(.8,-.6,.1))
    K(3*T+.045,pel=(-.056,-.140,-.030),pr=(F-52,-3,-4),sp=(-38,-5,-4),hd=(F+6,8,0),gw=(-.121,-.190,-.195),b=(-.985,-.13,.04),eR=(.9,-.35,-.25))
    K(3*T+.112,Y=-55,P=20,fix=(0,.050,.0),gw=(-.349,-.190,.025),b=(-.72,-.10,.69))
    K(3*T+.160,pel=(.016,-.205,.130),pr=(F-9,17,4),sp=(-15,20,4),hd=(F+2,4,0),fix=(-.017,.118,-.013),gw=(-.210,-.180,.278),b=(.141,-.04,.990),eR=(.6,-.75,-.1),eL=(.7,-.7,-.1))
    K(3*T+.200,Y=8,P=39,fix=(0,.110,.0),gw=(-.110,-.165,.335),b=(.62,.0,.785))
    K(3*T+.240,pel=(.050,-.300,.155),pr=(F+32,18,6),sp=(20,23,6),hd=(F+2,3,0));K(3*T+.262,gw=(.060,-.160,.245),b=(.95,.07,.31),eR=(.35,-.9,.1),eL=(.85,-.4,-.3))
    # 5  everything is drawn in, then the whole weight goes behind the point
    K(4*T-.130,pel=(.010,-.090,.010),pr=(F-10,3,-1),sp=(0,4,-1),hd=(F,4,0),gw=(-.090,-.120,.110),b=(.42,.32,.85),slL=-.14,eR=SI,eL=LA)
    K(4*T-.010,pel=(-.012,-.080,-.090),pr=(F-46,1,-4),sp=(-18,2,-4),hd=(F+2,5,0),gw=(-.165,-.110,-.185),b=(.050,.060,1.),slL=.02)
    K(4*T+.078,pel=(-.014,-.110,-.120),pr=(F-52,2,-4),sp=(-21,3,-4),hd=(F+3,6,0),gw=(-.160,-.110,-.225),b=(.045,.030,1.),slL=.04)
    K(4*T+.160,pel=(.022,-.290,.290),pr=(F-10,15,2),sp=(-12,14,2),hd=(F,10,0),gw=(-.225,-.130,.320),b=(.175,-.030,.984),slL=-.295,eR=FW,eL=(.8,-.6,0))
    K(4*T+.205,pel=(.024,-.305,.312),pr=(F-9,16,2),sp=(-12,15,2),gw=(-.225,-.126,.333),b=(.175,-.035,.984),slL=-.305)
    K(4*T+.330,pel=(.018,-.250,.220),pr=(F-14,11,1),sp=(-10,11,1),hd=(F+1,7,0),gw=(-.225,-.145,.240),b=(.13,.02,.991),slL=-.24)
    K(4*T+.430,pel=(.002,-.130,.070),pr=(F-26,4,-1),sp=(-4,5,-1),gw=(-.180,-.090,.050),b=(.09,-.18,.98),slL=-.08,eR=(.86,-.32,-.42),eL=(.62,-.78,.0))
    for t,e in((0,world_e(0)),(4*T+.07,(1,0,0,1.)),(4*T+.16,(1,0,0,1.)),(4*T+.21,(1,0,0,1.)),(4*T+.33,(1,0,0,.8))):m.key(t,e=e)
    yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0]);L,R=feet(m)
    L.step(.030,.150,.130,.470,8,h=.055,heel=14);R.pivot(.06,.20,-24);R.step(T-.120,T+.030,-.155,.030,-34,h=.045);L.pivot(T+.02,T+.16,-4)
    R.step(T+.255,T+.375,-.170,-.120,-52,h=.045,heel=14);L.step(T+.280,T+.470,.115,.320,6,h=.02,heel=6)
    L.step(2*T-.055,2*T+.156,.135,.600,F+6,h=.22,heel=24,land=4);R.step(2*T+.050,2*T+.205,-.160,-.138,F-36,h=.05,heel=30)
    R.step(3*T-.070,3*T+.050,-.170,-.090,F-40,h=.03);L.pivot(3*T+.08,3*T+.26,F-14);R.pivot(3*T+.10,3*T+.26,F-18)
    R.step(4*T-.150,4*T-.030,-.140,-.110,F-44,h=.045);L.step(4*T-.110,4*T+.000,.120,.330,F+6,h=.05)
    L.step(4*T+.050,4*T+.158,.125,.720,F+4,h=.07,heel=20,land=6);R.pivot(4*T+.07,4*T+.20,F-26)
    R.heel((0,0),(.07,0),(.160,30),(.265,16),(T-.12,10),(T+.03,0),(T+.10,4),(T+.20,18),(2*T+.05,0),(2*T+.17,30),(2*T+.30,26),(3*T-.07,10),(3*T+.05,0),(3*T+.12,8),(3*T+.20,26),(3*T+.30,20),(4*T-.15,8),(4*T-.03,0),(4*T+.08,4),(4*T+.165,40),(4*T+.33,32),(4*T+.41,10),(5*T,0))
    L.heel((0,0),(T+.10,0),(T+.22,8),(2*T+.05,0),(5*T,0))
    L.step(4*T+.320,4*T+.440,FL[0],FL[1],F+FL[2],h=.05);R.step(4*T+.415,5*T,FR[0],FR[1],F+FR[2],h=.035)
    return m
def run(T_=.58):
    """the lance is couched along the right side, point ahead and high, the left gauntlet pumps"""
    m=newa(c,T_,cyc=True);PT=[-4,0,0,9,40,72,62,38,18,2,-13,-9,-4];SW=[(.33,.0,.360,-.594),(.45,.0,.495,-.396),(.55,.0,.500,-.108),(.65,.0,.450,.165),(.76,.0,.372,.400),(.87,.0,.243,.498),(.945,.0,.150,.476)];m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.070,yaw=3,swing=SW,pit=PT),RunLeg(c,'L',T_,V,.5,z0=.395,x=.070,yaw=3,swing=SW,pit=PT)));m.freehand['L']=1;N=12
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;a=np.cos(w-.18);r=np.cos(w-.18+np.pi)
        m.key(p*T_,pel=(.011*np.sin(w),-.115-.034*np.cos(w2-2*2*np.pi*.10),-.030),pr=(9*np.cos(w-.25)-4,14+1.5*np.cos(w2-1.2),3.0*np.sin(w-.1)),sp=(-14*np.cos(w-.42)-9,9+2.0*np.cos(w2-1.9),-3.2*np.sin(w-.2)),hd=(-2*np.cos(w-.5),1+1.5*np.cos(w2-2.4),1.4*np.sin(w-.3)),
          g=(-.255+.006*r,-.300+.012*r+.010*np.cos(w2-2.6),.010+.045*r),b=(-.060+.02*r,.420+.030*np.cos(w2-3.0),.905),e=(0.95,0.05,0.05,1.),slR=.0,eR=(.70,-.10,-.70),
          fpL=(.245-.085*(.5+.5*a),-.285+.105*a+.035*np.cos(2*(w-.18)),.06+.25*a),ftL=(12+10*a,0,-6,0),fistL=(34,46,18,24),eL=(.42,-.35,-.9),kL=3.,kR=3.)
    return m
def Guard():
    """the lance stands upright before him, edge on, both gauntlets braced on the shaft"""
    T_=1.8;m=newa(c,T_,cyc=True)
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);m.key(i*T_/6,pel=(-.006+.004*np.sin(w),-.120-.007*b,-.050),pr=(-22,4,0),sp=(-4,5-1.5*b,0),hd=(2,5,0),g=loc(-26,-.080,-.290+.005*b,.270),b=(.13,.985,.12),e=(.94,-.12,.0,.9),slL=.06,slR=0,eR=(.80,-.60,-.10),eL=(.85,-.45,.05),shrug=1.5,kL=7,kR=9)
    m.foot('L',.130,.310,8);m.foot('R',-.170,-.230,-46);return m
PLANT=[dict(rh=r,b=b,slR=s,eR=(.7,-.7,-.1)) for r,b,s in zip([(-0.35,0.12,0.36),(-0.35,0.11,0.35),(-0.34,0.02,0.32),(-0.33,-0.02,0.3),(-0.3,-0.04,0.27),(-0.27,-0.06,0.24),(-0.26,-0.06,0.22),(-0.35,0.12,0.36),(-0.35,0.12,0.35)],[(-0.005,1.0,-0.01),(-0.006,1.0,-0.027),(0.011,0.996,-0.087),(0.022,0.995,-0.095),(0.033,0.992,-0.123),(0.034,0.989,-0.147),(0.07,0.985,-0.16),(-0.02,1.0,0.009),(-0.017,0.999,-0.031)],[0.631,0.649,0.579,0.571,0.597,0.629,0.638,0.521,0.558])]      # Q: the butt stays on (-.34,0,.36) while the shaft leans with the hand (plant3.py)
def Q():
    """singularity: the lance is planted, the gauntlet opens on the enemy, drags the weight in and closes: collapse at 1.25"""
    PL=PLANT;T_=1.66;m=newa(c,T_);m.free_w=(.050,.130,1.42,1.60);K=key_(m);g_(m,0)
    m.key(0,fpL=(.06,-.10,.30),fistL=(24,34,18,22),ftL=(-30,0,0,0));m.key(T_,fpL=(.06,-.10,.30),fistL=(35,62,34,40),ftL=(-30,0,0,0))
    K(.075,pel=(-.014,-.050,-.050),pr=(-36,-1,-2),sp=(-10,-3,-2),hd=(2,1,0),gw=(-.250,-.010,.110),b=(-.20,.72,.66),slL=-.06,eR=UP,fpL=(.10,-.16,.18),ftL=(-46,0,0,0),fistL=(14,24,8,10))
    K(.150,pel=(-.008,-.060,-.010),pr=(-26,2,-1),sp=(-4,3,-1),hd=(1,3,0),rh=(-.330,-.080,.080),b=(-.08,.990,.10),slR=.36,eR=(.85,-.45,-.2),fpL=(.130,.060,.330),ftL=(-78,0,-40,0),fistL=(-6,0,-6,0),eL=(.80,-.55,-.10))
    K(.215,pel=(-.002,-.215,.120),pr=(-14,13,1),sp=(12,15,1),hd=(0,2,0),**PL[0],fpL=(.115,.070,.410),fistL=(-10,-4,-8,-2))
    K(.330,pel=(-.002,-.205,.110),pr=(-15,12,1),sp=(11,13,1),hd=(0,2,0),**PL[1],fpL=(.115,.068,.405),fistL=(4,10,2,6))
    # four pulls, one to each burst: the hand is dragged back a little further every time
    for i in range(4):
        t=.42+.20*i;q=(i+1)/4
        K(t,pel=(-.004,-.190-.011*i,.070-.042*i),pr=(-19-5.0*i,9-3.*i,0),sp=(6-5.0*i,10-5.*i,0),hd=(0,3-1.*i,0),**PL[2+i],fpL=(.115+.010*i,.060-.012*i,.402-.044*i),ftL=(-78+4*i,0,-40+6*i,0),fistL=(10+7*i,18+9*i,6+4*i,10+5*i))
        K(t+.075,pel=(-.004,-.215-.011*i,.030-.042*i),pr=(-24-5.0*i,8-3.*i,0),sp=(0-5.0*i,8-5.*i,0),fpL=(.120+.010*i,.045-.012*i,.362-.044*i),fistL=(17+7*i,27+9*i,10+4*i,15+5*i))
    K(1.140,pel=(-.004,-.245,-.135),pr=(-44,-3,-2),sp=(-20,-10,-2),hd=(1,-6,0),**PL[6],fpL=(.165,.060,.220),ftL=(-62,0,-16,0),fistL=(36,54,22,28))
    K(1.250,pel=(.002,-.300,.130),pr=(-10,17,1),sp=(16,22,1),hd=(0,8,0),**PL[7],fpL=(.120,-.010,.390),ftL=(-40,0,10,0),fistL=(52,78,40,46),shrug=1.5)
    K(1.340,pel=(.002,-.285,.120),pr=(-12,15,1),sp=(13,19,1),hd=(0,7,0),**PL[8],fpL=(.122,-.012,.380),fistL=(50,76,38,44),shrug=1)
    K(1.500,pel=(-.004,-.110,-.004),pr=(-28,4,-1),sp=(-3,4,-1),hd=(1,4,0),gw=(-.260,-.050,.110),b=(-.02,.60,.80),slR=.10,slL=-.06,fpL=(.09,-.06,.31),ftL=(-34,0,0,0),fistL=(28,40,20,24),eL=(.65,-.75,0),shrug=0)
    g_(m,T_)
    for t in(.0,.215,.6,1.25,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.080,.205,.150,.500,8,h=.08,heel=14);R.step(.040,.120,-.180,-.290,-48,h=.04,heel=8);L.heel((0,0),(1.10,0),(1.18,8),(1.25,0),(T_,0));R.heel((0,0),(.12,6),(.215,16),(.42,8),(1.10,0),(1.14,0),(1.25,26),(1.34,20),(1.44,0),(T_,0));L.step(1.40,1.52,*FL,h=.05);R.step(1.50,1.63,*FR,h=.04);return m
def W_():
    """the verdict is asked: he folds over the lance and tears it up to the sky in one hand (.14), the gauntlet thrown wide; then the butt is driven into the ground and he stands low over it"""
    T_=.92;m=newa(c,T_);m.free_w=(.075,.130,.700,.860);K=key_(m);g_(m,0)
    m.key(0,fpL=(.06,-.10,.30),fistL=(24,34,18,22),ftL=(-30,0,0,0));m.key(T_,fpL=(.06,-.10,.30),fistL=(35,62,34,40),ftL=(-30,0,0,0))
    K(.060,pel=(-.012,-.235,-.050),pr=(-42,15,-3),sp=(-14,17,-3),hd=(1,4,0),gw=(-.215,-.250,.110),b=(-.12,.10,.99),slL=-.08,eR=SI,fpL=(.08,-.22,.26))
    K(.105,pel=(-.006,-.170,-.010),pr=(-32,8,-1),sp=(-8,5,-1),hd=(0,-2,0),rh=(-.290,-.060,.250),b=(-.09,.80,.59),slR=.16,eR=(.85,-.4,-.2),fpL=(.22,-.16,.22),ftL=(-30,0,-10,0),fistL=OPENL,eL=(.8,-.5,-.3))
    K(.150,pel=(.0,-.045,.050),pr=(-22,-6,2),sp=(2,-15,2),hd=(2,-12,0),rh=(-.215,.300,.170),b=(-.02,.996,.06),slR=.30,eR=(.95,-.15,-.1),fpL=(.375,.035,-.02),ftL=(-20,0,-24,0),eL=(.85,-.3,-.45),shrug=1)
    K(.210,pel=(.0,-.030,.060),pr=(-20,-8,3),sp=(4,-19,3),hd=(3,-17,0),rh=(-.205,.345,.130),b=(-.01,.999,.02),slR=.34,fpL=(.395,.060,-.07),shrug=2)
    K(.280,pel=(.0,-.034,.060),pr=(-20,-7,3),sp=(4,-17,3),hd=(3,-15,0),rh=(-.210,.335,.135),b=(-.01,.999,.02),slR=.36,fpL=(.390,.050,-.06))
    K(.375,pel=(.0,-.225,.070),pr=(-22,10,0),sp=(5,14,0),hd=(0,8,0),rh=(-.320,-.085,.320),b=(-.04,.997,.06),slR=.42,eR=(.7,-.7,-.1),fpL=(.375,-.140,-.06),ftL=(-10,0,-10,0),fistL=(20,30,16,20),eL=(.8,-.35,-.5),shrug=0)
    K(.430,pel=(.0,-.255,.070),pr=(-22,12,0),sp=(5,16,0),hd=(0,10,0),rh=(-.330,-.060,.330),b=(-.04,.997,.06),slR=.42,fpL=(.370,-.165,-.07))
    K(.560,pel=(.0,-.235,.060),pr=(-23,10,0),sp=(3,13,0),hd=(0,7,0),rh=(-.330,-.075,.325),b=(-.04,.997,.06),slR=.42,fpL=(.365,-.160,-.05))
    K(.740,pel=(-.006,-.105,-.005),pr=(-28,3,-1),sp=(-4,4,-1),hd=(1,3,0),gw=(-.250,-.060,.110),b=(.0,.45,.89),slR=.10,slL=-.06,eR=(.86,-.32,-.42),fpL=(.12,-.10,.28),ftL=(-30,0,0,0),fistL=(24,36,18,22),eL=(.65,-.75,0))
    g_(m,T_)
    for t in(0,.15,.46,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.125,.330,.190,.400,14,h=.09,heel=18);R.step(.030,.115,-.185,-.255,-46,h=.045,heel=10);R.heel((0,0),(.115,8),(.17,26),(.30,24),(.375,8),(.56,8),(.66,0),(T_,0));L.heel((0,0),(.06,0),(.12,8),(.33,0),(T_,0));L.step(.58,.71,*FL,h=.05);R.step(.69,.83,*FR,h=.045);return m
def E():
    """the passage: he sinks, is gone, and the cut has already been made: .14"""
    T_=.70;m=newa(c,T_);K=key_(m);g_(m,0)
    K(.060,pel=(-.020,-.220,.010),pr=(-52,12,-4),sp=(-26,10,-4),hd=(4,-2,0),gw=(-.270,-.180,-.060),b=(-.74,-.30,.42),slL=-.10,eR=SI)
    K(.115,pel=(-.012,-.250,.090),pr=(-48,20,-4),sp=(-26,14,-4),hd=(3,-8,0),gw=(-.110,-.180,-.255),b=(-.90,-.12,-.26),slL=-.14)
    K(.165,Y=-34,gw=(-.304,-.170,-.080),b=(-.84,-.05,.54))
    K(.205,pel=(.018,-.270,.200),pr=(-10,17,3),sp=(-12,14,3),hd=(1,3,0),gw=(-.225,-.170,.310),b=(.18,.0,.984),slL=-.24,eR=FW,eL=(.7,-.7,-.1),shrug=1)
    K(.245,Y=22,gw=(-.010,-.140,.318),b=(.76,.05,.64))
    K(.305,pel=(.046,-.265,.190),pr=(38,14,6),sp=(27,14,6),hd=(-4,5,0),gw=(.120,-.120,.215),b=(.96,.12,-.22),eR=(.35,-.9,.1),eL=(.85,-.4,-.3))
    K(.420,pel=(.040,-.230,.150),pr=(32,11,5),sp=(22,11,5),hd=(-3,5,0),gw=(.100,-.110,.225),b=(.97,.16,-.12),shrug=0)
    K(.545,pel=(.010,-.130,.050),pr=(-2,5,1),sp=(4,6,1),hd=(0,4,0),gw=(-.205,-.060,.160),b=(.36,-.12,.925),slL=-.10,eR=(.8,-.4,-.3),eL=(.65,-.75,.0))
    g_(m,T_)
    for t in(0,.115,.205,.42,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.020,.120,.130,.500,8,h=.07,heel=16);R.step(.025,.130,-.140,-.360,-22,h=.05,heel=40);R.heel((0,0),(.025,0),(.13,46),(.32,40),(.45,22),(.50,8),(.55,0),(T_,0));L.step(.44,.58,*FL,h=.05);R.step(.55,.68,*FR,h=.03);return m
def R_():
    """judgement: two sentences are struck to either side, the third is driven into the ground: .28 .46 .64"""
    T_=1.50;m=newa(c,T_);K=key_(m);g_(m,0);HI=(.95,-.05,.05)
    K(.115,pel=(-.014,-.120,-.026),pr=(-39,2,-3),sp=(-14,2,-3),hd=(2,3,0),gw=(-.268,-.100,.045),b=(-.20,.36,.91),slL=-.28)
    K(.185,pel=(-.020,-.075,-.020),pr=(-44,-2,-3),sp=(-20,-4,-3),hd=(3,3,0),gw=(-.300,.110,-.030),b=(-.05,.97,-.15),slL=-.18,eR=HI,eL=(.85,-.3,.2))
    K(.240,Y=-42,gw=(-.320,.060,-.020),b=(-.36,.74,.57))
    K(.280,pel=(.010,-.165,.115),pr=(-10,9,3),sp=(-12,10,4),hd=(0,8,0),gw=(-.225,-.130,.320),b=(.18,.02,.984),slL=-.24,eR=FW,eL=(.75,-.65,-.05))
    K(.312,Y=8,gw=(-.110,-.200,.290),b=(.56,-.38,.74))
    K(.355,pel=(.024,-.195,.115),pr=(24,10,5),sp=(22,11,6),hd=(-2,7,0),gw=(.030,-.215,.255),b=(.86,-.42,.28),eR=(.45,-.8,.2),eL=(.85,-.40,-.25))
    K(.405,pel=(.024,-.195,.112),pr=(27,10,5),sp=(23,11,6),hd=(-2,7,0),gw=(.040,-.215,.245),b=(.88,-.40,.18),eR=(.50,-.8,.2),eL=(.85,-.40,-.25))
    K(.434,Y=28,gw=(-.090,-.170,.270),b=(.66,-.18,.73))
    K(.460,pel=(.010,-.165,.112),pr=(-10,8,-1),sp=(-12,9,-1),hd=(0,8,0),gw=(-.225,-.090,.320),b=(.18,.04,.983),eR=(.6,-.75,-.1),eL=(.7,-.7,-.1))
    K(.492,Y=-32,gw=(-.320,.010,.240),b=(-.50,.45,.74),eR=(.8,-.5,-.1))
    K(.560,pel=(-.012,-.035,.065),pr=(-32,-4,-1),sp=(-15,-8,-1),hd=(1,6,0),gw=(-.290,.145,-.040),b=(-.45,.80,-.40),eR=(.90,-.20,-.10),eL=(.88,-.25,.1))
    K(.612,Y=-28,gw=(-.275,.055,.180),b=(-.08,.70,.71))
    K(.640,pel=(.008,-.210,.120),pr=(-13,15,1),sp=(-12,20,1),hd=(0,16,0),gw=(-.225,-.150,.305),b=(.17,-.30,.939),slL=-.24,eR=(.7,-.7,-.1),eL=(.75,-.65,.0),shrug=1)
    K(.690,pel=(.010,-.345,.115),pr=(-11,18,1),sp=(-12,27,1),hd=(0,18,0),gw=(-.225,-.150,.295),b=(.17,-.415,.893),shrug=1)
    K(.980,pel=(.010,-.335,.105),pr=(-11,17,1),sp=(-12,25,1),hd=(0,10,0),gw=(-.225,-.150,.290),b=(.17,-.395,.903),slL=-.24,shrug=0)
    K(1.190,pel=(.0,-.200,.040),pr=(-20,8,0),sp=(-2,11,0),hd=(0,5,0),gw=(-.235,-.110,.120),b=(.06,-.42,.90),slL=-.10,eR=(.85,-.3,-.4),eL=(.62,-.78,.0))
    g_(m,T_)
    for t in(0,.28,.46,.64,.69,.98,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.170,.275,.130,.430,8,h=.07,heel=14);R.heel((0,0),(.17,0),(.28,26),(.36,18),(.42,4),(.46,22),(.52,0),(.55,0),(.565,0),(.690,42),(.98,40),(1.12,14),(1.18,0),(T_,0));R.pivot(.24,.34,-28);R.pivot(.46,.54,-44);L.step(.548,.638,.135,.500,6,h=.10,heel=20,land=6);R.step(.552,.640,-.155,-.200,-32,h=.07,heel=24,land=0);L.step(1.12,1.26,*FL,h=.045);R.step(1.25,1.39,*FR,h=.035);return m
def Dash():
    """a gliding side step under the coat, the lance drawn in along the forearm"""
    T_=.48;m=newa(c,T_);K=key_(m);g_(m,0)
    K(.055,pel=(-.010,-.180,.030),pr=(-46,11,-4),sp=(-14,9,-4),hd=(3,0,0),gw=(-.225,-.110,-.050),b=(-.02,-.30,.95),slL=-.04);K(.145,pel=(-.008,-.205,.075),pr=(-46,18,-4),sp=(-14,12,-4),hd=(3,-6,0),gw=(-.225,-.100,-.080),b=(-.02,-.28,.96),slL=-.04)
    K(.290,pel=(-.008,-.125,.0),pr=(-36,5,-2),sp=(-9,5,-2),hd=(2,3,0),gw=(-.235,.000,-.040),b=(.11,-.39,.91),slL=0);g_(m,T_)
    L,R=feet(m);L.step(.02,.120,.125,.430,10,h=.06);R.step(.03,.145,-.150,-.330,-34,h=.045,heel=30);R.step(.23,.34,*FR,h=.04);L.step(.31,.43,*FL,h=.04);return m
def Death():
    """struck through; the gauntlet lets go, the point sinks into the ground and the lance holds the tall body on its knees for a breath. then the shaft slides through the hand and the inquisitor goes down along it: one arm back on the lance, the gauntlet stretched ahead"""
    from fallkit import Fall
    T_=2.4;m=newa(c,T_);m.free_w=(.22,.44,9.,10.);K=key_(m);g_(m,0);m.key(0,fpL=(.06,-.14,.26),fistL=(30,50,26,32),ftL=(-20,0,0,0));F_=Fall(c,knee=.074);V=np.load('/tmp/w/tex/lauren-lance.npz')['V'];TIP=1.172
    K(.105,pel=(.0,-.070,-.120),pr=(-26,-9,3),sp=(-2,-17,4),hd=(8,-18,4),gw=(-.215,-.080,.080),b=(-.10,-.10,.99),slL=-.10,shrug=2)
    K(.260,pel=(.0,-.180,-.050),pr=(-20,9,-2),sp=(-2,14,-3),hd=(2,12,-2),gw=(-.170,-.200,.180),b=(-.04,-.40,.92),slL=-.14,eR=(.75,-.6,-.2),fpL=(.05,-.16,.22),fistL=(24,38,20,24),shrug=1)
    F_.go(K,T_,yaw=(-10,8),roll=(-2,7),x=(0,.010),spy=(-3,1),spr=(-2,3),hd=[(0,14,-2),(2,28,2),(4,40,4),(8,54,4),(12,70,4),(16,83,4),(16,79,4),(16,83,4),(16,83,4)],more={
     0:dict(gw=(-.20,-.26,.10),b=(-.05,-.52,.85),slL=.06,slR=.18,fpL=(.03,-.13,.175),fistL=(20,34,14,18),ftL=(-10,0,30,0),eL=(.75,-.6,.1)),1:dict(gw=(-.20,-.28,.08),slR=.20,eR=(.8,-.5,-.1)),2:dict(gw=(-.20,-.20,.02),slR=.26,fpL=(.08,-.04,.30),fistL=(10,18,8,10)),3:dict(gw=(-.2,-.1,.0),slR=.36,fpL=(.12,.14,.34),eL=(.95,-.2,-.1)),4:dict(slR=.42),5:dict(slR=.44,fistL=(0,14,6,10),shrug=0),8:dict(slR=.44,fistL=(2,18,8,12))})
    F_.weapon(m,V,[(.30,(-.22,.12,1.12),(-2,22,0),0),(.42,(-.25,-.010,1.18),(-3,31,0),-.012),(.54,(-.25,-.010,1.20),(-3,29,0),-.012),(.66,(-.27,-.010,1.23),(-2,24,0),-.012),(.78,(-.33,-.006,1.33),(-1,14,0),-.008),(.90,(-.40,.02,1.47),(0,3,0),0),(.98,(-.43,None,1.52),(1,0,0)),(1.10,(-.43,None,1.54),(1,0,0)),(T_,(-.43,None,1.54),(1,0,0))],.22,.42,at=TIP)
    F_.head(m,.80,1.02,(62,-6,6));F_.palm(m,'L',.68,.90,.17,1.42,6,pitch=12,slide=(.02,.06,1.06));F_.elbow(m,'R',.70,.95,(.9,.6,-.1))
    for t in(0,.62,1.05,T_):m.key(t,e=world_e(0))
    L,R=feet(m);F_.feet(m,L,R,first='L',t=(.19,.38,.25,.45));return m
def ball_state(m,k,t):
    """ball position, yaw, lift and pitch of a foot of a built motion"""
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c_,s_=np.cos(r),np.sin(r);return bx+c_*f.d[0]+s_*f.d[1],bz-s_*f.d[0]+c_*f.d[1],y,l,p
# way back to the ready stance when the chain stops after stroke 1..5: (length, middle direction of the spear, hand and body on the way, steps)
REC=[(.46,.21,dict(b=(.42,-.10,.90),gw=(-.180,-.040,.175),pel=(.014,-.090,.050),pr=(-8,2,1),sp=(2,3,1),hd=(0,4,0),eR=(.8,-.4,-.3),eL=(.65,-.75,.0)),[('R',.03,.18),('L',.21,.37)]),
     (.46,.20,dict(b=(-.60,.75,.28),gw=(-.300,.100,.040),pel=(-.024,-.110,.020),pr=(-38,3,-3),sp=(-16,3,-3),eR=(.9,-.2,-.4),eL=(.65,-.75,.0)),[('L',.015,.17),('R',.21,.37)]),
     (.50,.22,dict(b=(.08,-.42,.90),gw=(-.228,-.120,.150),pel=(.0,-.170,.060),pr=(-20,8,-1),sp=(-4,10,-1),eR=(.85,-.3,-.4),eL=(.62,-.78,.0)),[('R',.05,.21),('L',.25,.42)]),
     (.48,.22,dict(b=(.55,-.12,.83),gw=(-.160,-.080,.190),pel=(.014,-.150,.050),pr=(-4,6,1),sp=(2,7,1),hd=(0,5,0),eR=(.8,-.4,-.3),eL=(.65,-.75,.0)),[('R',.04,.20),('L',.24,.40)]),(.36,None,None,[])]
def rec(i):
    ch=ready('chain');te=(i+1)*T;TT,tm,mid,steps=REC[i];q={k:np.array(ch.ch[k](te+ch.lead.get(k,0.)),float) for k in('pel','pr','sp','hd','g','eR','eL','slL','slR')};w=360*np.round(q['pr'][0]/360)
    for k in('pr','hd'):q[k]=q[k]-[w,0,0]
    q['hd'][0]=(q['hd'][0]+180)%360-180
    m=newa(c,TT);m.key(0,b=ch.path(te),**q);m.key(0,e=tuple(ch.W(te)[:,0])+(1.,));K=key_(m)
    if mid:K(tm,**mid)
    g_(m,TT)
    for k in'LR':
        x,z,y,l,p=ball_state(ch,k,te);y-=360*np.round(y/360);f=m.foot(k,x,z,y);E_=FL if k=='L' else FR
        for s_,a,b in steps:
            if s_==k:f.step(a,b,*E_,h=.05,heel=14);f.heel((0,p),(max(.03,a),p*.6),(a+.05,0),(TT,0))
        if not any(s_==k for s_,_,_ in steps):f.step(.03,.20,*E_,h=.02,heel=6);f.heel((0,p),(.12,0),(TT,0))
    m.from_chain=te;return m
ALL=dict(idle=idle,calm=calm,chain=chain,run=run,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death,**{f'Rec{i+1}':(lambda i=i:rec(i)) for i in range(5)})
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]+[(f'Rec{i}',50) for i in range(1,6)]
META=dict(stroke=T,hit=HIT,strokes=5)
LEGACY=dict(attack='Attack_LanceThrust')
_g=None
def guard0():
    """the ready loop solved alone: every other clip leaves from this grip and comes back to it"""
    global _g
    if _g is None:_g=built(idle());_g.swivel(fps=30)
    return _g
def fin(m,n,fps=30):
    if n=='idle':return guard0()
    te=getattr(m,'from_chain',None)
    if te is None:built(m)
    else:
        ch=ready('chain');built(m,ch.W(te)[:,0]);d=float(angle_about(m.W(m.T)[:,1],m.W(m.T)[:,0],np.array([1.,0,0])))      # leaves on the chain's edge, arrives on the ready one
        m.drill=list(getattr(m,'drill',()))+[(.04,m.T-.03,d)] if abs(d)>1 else getattr(m,'drill',[])
    if n not in('calm','run','Guard'):m.grip0=grip(ready('chain'),te) if te else grip(guard0(),0.);m.grip1=None if n=='Death' else grip(guard0(),0.)
    m.swivel(fps=40 if n in('run','chain') else fps);return m
_R={}
def ready(n):
    if n not in _R:_R[n]=fin(ALL[n](),n)
    return _R[n]
if __name__=='__main__':
    n=sys.argv[1];m=ready(n) if '-s' in sys.argv or n[:3]=='Rec' else built(ALL[n]());ts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else np.arange(8)*m.T/8
    print(n,m.T,checkw(m),'parity %.2f'%parity(m))
    vs=[(45,30),(-50,12)] if len(sys.argv)<4 or sys.argv[3][0]=='-s' else [tuple(float(y) for y in v.split(':')) for v in sys.argv[3].split(',')]
    strip(H,m,ts,vs,'/tmp/w/s/a.jpg',W=int(2000/len(ts)),H=int(2000/len(ts)*1.25),h=2.3,c=(0,.86,.15))
    if '-n' in sys.argv:
        for t in ts:i=m.solve(t%m.T)[2];print('%.3f'%t,'butt',(i['Wp']-i['W'][:,1]*.61).round(2),'tip',(i['Wp']+i['W'][:,1]*1.17).round(2),' '.join('%s %.2f/%4d/%4d/%3d'%(k,i['miss'+k],i['twist'+k],i['wrist'+k],i['elbow'+k]) for k in'LR'))
