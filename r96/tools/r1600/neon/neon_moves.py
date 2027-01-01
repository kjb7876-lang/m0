# Neon: circuit breaker with the abyss spear. quick, low, the hips drive the shaft and the hands slide along it.
from spear import *
H=Hero('neon','/tmp/w/rig/neon-clean.npz').armed('/tmp/w/tex/neon-spear.npz');c=H.c;rig=H.rig
T=.42;HIT=.16;F=360
FL,FR=(.115,.330,8),(-.150,-.235,-46)
# ready: side on, the point at the enemy's throat, rear hand at the hip
GY=-40
G=dict(pel=(-.010,-.120,-.035),pr=(-34,3,-2),sp=(-6,6,-2),hd=(2,4,0),g=loc(GY,-.165,-.365,-.075),b=(.10,.235,.965),e=(1,0,-.1,1.),eR=(.70,-.35,-.80),eL=(.55,-.85,.05),slL=0,slR=0,shrug=0,kL=6,kR=8)
def g_(m,t,yaw=0,**o):
    q={k:np.array(v,float) for k,v in G.items() if k!='e'};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];pose(m,t,q,**o);m.key(t,e=world_e(yaw))
def world_e(yaw):return tuple(np.array([np.cos(np.radians(yaw)),0,-np.sin(np.radians(yaw))]))+(1.,)
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def idle(T_=2.8):
    m=newa(c,T_,cyc=True);N=10;d=lambda *a:np.array(a,float);P={k:np.array(v,float) for k,v in G.items() if k!='e'};z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        pose(m,i*T_/N,P,pel=P['pel']+d(.010*s1,-.013*br,.010*s1),pr=P['pr']+d(1.6*s1,.6*br,.7*s1),sp=P['sp']+d(-1.6*z(w,.4),-2.2*br,.6*s1),hd=P['hd']+d(1.4*z(w,.7),.7*br,0),g=P['g']+d(.003*s1,.010*br,.008*z(w,.6)),b=P['b']+d(.018*z(w,.8),.020*z(w,.5),0),shrug=1.*br);m.key(i*T_/N,e=world_e(0))
    feet(m);return m
CALM=dict(pel=(-.022,-.016,.0),pr=(-12,0,-3),sp=(3,-2,3),hd=(0,4,1),g=(-.245,-.815,.093),b=(-.075,.992,.095),eR=(.8,-.45,-.45),fpL=(.235,-.400,.045),ftL=(6,0,0,0),fistL=(18,28,12,14),eL=(.6,-.3,-.8),slR=.60,shrug=0,kL=5,kR=5)
def calm(T_=4.8):
    """the spear stands on its butt beside her, the free arm hangs, a slow look around"""
    m=newa(c,T_,cyc=True);m.freehand['L']=1;N=16;P={k:np.array(v,float) for k,v in CALM.items()};d=lambda *a:np.array(a,float)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        pose(m,i*T_/N,P,pel=P['pel']+d(.007*s1,-.005*b2,.003*np.sin(w-.5)),pr=P['pr']+d(1.4*s1,0,.5*s1),sp=P['sp']+d(-1.2*np.sin(w-.5),-1.6*b2,-.5*s1),hd=P['hd']+d(10*look,-1.2*b2,1.2*np.sin(w-.6)),shrug=1.2*b2,fpL=P['fpL']+d(.004*np.sin(w-.8),.007*b2,.010*np.sin(w-1.)),fistL=P['fistL']+d(4*b2,6*b2,2*b2,2*b2));m.key(i*T_/N,e=(1,0,.35,1.))
    m.foot('L',.115,.110,14);m.foot('R',-.095,-.015,-14);return m
def key_(m):
    """K(t, gw=...): the rear hand is given in the hero's frame; the chest yaw of the same key (or Y=) turns it into the chest frame"""
    st=dict(Y=GY,P=5)
    def K(t,gw=None,Y=None,rh=None,fix=None,P=None,**k):
        # fix=(left, up, ahead) in metres of the ground frame: the chest bends far forward (R4158), the hand is lifted back to where the point has to be
        if 'pr' in k and 'sp' in k:st['Y']=k['pr'][0]+k['sp'][0];st['P']=k['pr'][1]+k['sp'][1]
        y=st['Y'] if Y is None else Y
        if rh is not None:gw=np.array(rh)-k['slR']*U(np.array(k['b'],float))      # the hand itself is given, further up the shaft
        if gw is not None:
            if fix is not None:q=np.radians(st['P'] if P is None else P);x_,y_,z_=fix;gw=np.array(gw,float)+[x_,y_*np.cos(q)+z_*np.sin(q),z_*np.cos(q)-y_*np.sin(q)]
            k['g']=loc(y-360*round(y/360),*gw)
        m.key(t,**k)
    return K
def chain():
    m=newa(c,T*5,cyc=True);m.smooth=False;m.lead=dict(pel=.020,pr=.024,sp=.012,g=.003,hd=0.);m.wrap=F;K=key_(m);g_(m,0)
    UP=(.85,-.35,-.40);SI=(.70,-.35,-.80);FW=(.60,-.75,-.25);LA=(.75,-.65,.05)
    # 1  lunge: the rear hand drives the shaft through the front hand
    K(.055,pel=(-.034,-.115,-.170),pr=(-48,-7,-5),sp=(-22,-8,-5),hd=(3,8,0),gw=(-.150,-.290,-.215),b=(.060,.075,1.),slL=.05,eR=SI,eL=LA)
    K(.112,b=(.075,.075,1.))
    K(.160,pel=(.022,-.180,.198),pr=(-10,17,1),sp=(-10,19,2),hd=(0,1,0),fix=(-.008,.140,-.010),gw=(-.225,-.170,.320),b=(.17,.085,.982),slL=-.290,eR=FW,eL=(.8,-.6,0))
    K(.205,pel=(.024,-.285,.262),pr=(-9,18,1),sp=(-9,21,2),fix=(-.004,.140,.0),gw=(-.225,-.165,.335),b=(.17,.085,.982),slL=-.300)
    K(.270,pel=(.020,-.250,.215),pr=(-14,14,0),sp=(-6,15,1),hd=(0,5,0),gw=(-.235,-.195,.160),b=(.05,.24,.97),slL=-.21)
    # 2  the point climbs over the right shoulder and falls to the left
    K(T-.045,b=(-.20,.86,.46),gw=(-.215,-.020,.180))
    K(T,gw=(-.225,.010,.130),b=(-.30,.93,-.05));K(T+.045,pel=(-.034,-.050,-.045),pr=(-38,-9,-6),sp=(-28,-14,-7),hd=(4,8,-2),gw=(-.215,.030,.045),b=(-.34,.74,-.58),slL=-.20,eR=UP,eL=(.8,-.4,.35))
    K(T+.112,Y=-38,gw=(-.280,.090,.040),b=(-.26,.86,.44))
    K(T+.160,pel=(.022,-.178,.125),pr=(-8,17,4),sp=(-10,23,5),hd=(0,6,0),fix=(-.007,.118,-.024),gw=(-.225,-.185,.300),b=(.18,-.02,.983),slL=-.25,eR=FW,eL=(.75,-.65,-.05))
    K(T+.198,Y=6,gw=(-.130,-.250,.290),b=(.42,-.35,.84))
    K(T+.235,pel=(.046,-.300,.165),pr=(26,19,8),sp=(20,29,9),hd=(2,6,2),gw=(-.020,-.300,.262),b=(.84,-.35,.40),eR=(.35,-.9,.1),eL=(.85,-.4,-.3))
    # 3  and rips back up from the left hip
    K(2*T-.060,pel=(.055,-.268,.100),pr=(38,18,8),sp=(26,27,9),hd=(0,5,1),gw=(.115,-.290,.225),b=(.93,-.32,-.18))
    K(2*T+.045,pel=(.058,-.320,.055),pr=(46,17,8),sp=(32,26,9),hd=(-3,4,0),gw=(.150,-.275,.170),b=(.80,-.30,-.52))
    K(2*T+.112,Y=30,gw=(-.020,-.235,.280),b=(.84,-.26,.48))
    K(2*T+.160,pel=(.0,-.136,.126),pr=(-10,0,0),sp=(-12,-3,-1),hd=(0,6,0),fix=(-.012,-.060,.040),gw=(-.225,-.110,.320),b=(.18,.08,.98),eR=(.65,-.7,-.15),eL=(.7,-.7,.0))
    K(2*T+.198,Y=-46,gw=(-.340,.020,.060),b=(-.52,.46,.72))
    K(2*T+.235,pel=(-.040,-.010,.070),pr=(-44,-11,-7),sp=(-26,-20,-9),hd=(4,6,-2),gw=(-.190,.060,-.220),b=(-.88,.46,.08),eR=UP,eL=(.7,-.45,.4))
    # 4  level cut from the far right; the turn does not stop at the enemy
    K(3*T-.050,pel=(-.058,-.100,.010),pr=(-48,-4,-5),sp=(-36,-8,-6),hd=(6,8,0),gw=(-.054,-.020,-.275),b=(-.92,.16,-.36))
    K(3*T+.050,pel=(-.060,-.230,-.040),pr=(-52,6,-5),sp=(-40,8,-4),hd=(6,6,0),gw=(-.040,-.110,-.235),b=(-.955,.05,-.28),eR=(.9,-.35,-.25))
    K(3*T+.115,Y=-56,P=24,fix=(-.03,.09,.07),gw=(-.300,-.150,-.080),b=(-.88,.0,.47))
    K(3*T+.160,Y=-5,pel=(.020,-.186,.126),hd=(8,4,0),P=40,fix=(-.004,.130,-.045),gw=(-.223,-.165,.260),b=(0.165,0.00,0.986),eR=(.92,-.05,-.30),eL=(.7,-.7,-.1));m.key(3*T+.160,pr=(-8,18,5),sp=(-12,22,6))
    K(3*T+.200,b=(0.972,0.00,0.235),g=(-.210,-.060,.175))
    K(3*T+.235,pel=(.050,-.270,.190),sp=(8,20,4),hd=(136,3,0),b=(0.874,0.03,-0.485),g=(-.210,-.060,.190));m.key(3*T+.262,pr=(102,15,5))
    K(3*T+.285,b=(-0.341,0.06,-0.938));K(3*T+.310,pel=(.050,-.165,.175),sp=(4,9,2),hd=(282,2,0),g=(-.205,-.140,.245));m.key(3*T+.334,pr=(230,8,2))
    m.key(3*T-.05,slL=-.16);m.key(3*T+.16,slL=-.17);m.key(3*T+.33,slL=-.16);K(3*T+.335,b=(-0.993,0.10,-0.069));K(3*T+.380,b=(-0.658,0.18,0.731))
    # 5  out of the turn: gathered in the air, the whole body lands behind the point
    K(4*T-.005,pel=(.010,-.035,.040),pr=(306,2,-2),sp=(-8,3,-2),hd=(F-4,3,0),gw=(-.170,-.170,.020),b=(-.04,.20,.98),slL=-.06,eR=SI,eL=LA)
    K(4*T+.065,pel=(-.005,.040,-.005),pr=(F-50,-6,-4),sp=(-20,-6,-4),hd=(F+2,8,0),gw=(-.165,-.170,-.205),b=(.045,.060,.997),slL=.04)
    K(4*T+.160,pel=(.022,-.286,.286),pr=(F-9,20,2),sp=(-11,23,2),hd=(F,3,0),fix=(-.001,.108,-.007),gw=(-.225,-.140,.320),b=(.175,-.055,.983),slL=-.295,eR=FW,eL=(.8,-.6,0))
    K(4*T+.205,pel=(.024,-.335,.322),pr=(F-8,21,2),sp=(-10,25,2),fix=(0.,.108,.0),gw=(-.225,-.136,.333),b=(.175,-.060,.983),slL=-.305)
    K(4*T+.285,pel=(.016,-.270,.240),pr=(F-13,16,1),sp=(-7,18,1),hd=(F+1,3,0),gw=(-.235,-.215,.160),b=(.06,.10,.99),slL=-.19)
    m.drill=[]      # R2905: with the rear hand on the flank the edge comes home by itself - a half turn here leaves the loop on the wrong edge and breaks both wrists
    for t,e in((0,world_e(0)),(.06,(1,0,0,1.)),(.16,(1,0,0,1.)),(.21,(1,0,0,1.)),(4*T+.07,(1,0,0,1.)),(4*T+.16,(1,0,0,1.)),(4*T+.21,(1,0,0,1.)),(4*T+.30,(1,0,0,.8))):m.key(t,e=e)
    yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0]);L,R=feet(m)
    L.step(.030,.150,.120,.560,4,h=.06,heel=14);R.pivot(.06,.20,-26);R.step(T-.090,T+.055,-.150,.045,-40,h=.045);L.step(T+.030,T+.140,.125,.500,10,h=.035,heel=8);R.pivot(T+.09,T+.24,-8)
    R.step(2*T-.02,2*T+.09,-.140,.020,-14,h=.03);L.pivot(2*T+.08,2*T+.24,-6);R.pivot(2*T+.10,2*T+.26,-44);L.step(3*T-.02,3*T+.115,.120,.420,12,h=.04,heel=10)
    a,b=3*T+.150,4*T-.010;L.spin(a,b,yaw,h=.0,heel=16);R.spin(a-.005,b+.005,yaw,about=(.10,.26),h=.13,heel=34)
    L.step(4*T+.000,4*T+.155,.125,.660,F+4,h=.17,heel=22,land=6);R.step(4*T-.005,4*T+.150,-.135,-.250,F-30,h=.15,heel=36,land=0)
    R.heel((0,0),(.07,0),(.160,34),(.285,20),(T-.09,16),(T+.02,0),(T+.10,6),(T+.20,34),(2*T-.05,28),(2*T+.05,0),(2*T+.30,0),(3*T+.12,24),(3*T+.18,0),(4*T,0),(4*T+.155,0),(4*T+.20,34),(4*T+.30,24),(4*T+.35,8),(4*T+.42,0))
    L.heel((0,0),(2*T+.10,0),(2*T+.22,22),(2*T+.32,16),(3*T-.02,4),(3*T+.05,0),(5*T,0))
    L.step(4*T+.265,4*T+.385,FL[0],FL[1],F+FL[2],h=.05);R.step(4*T+.330,5*T,FR[0],FR[1],F+FR[2],h=.035)
    return m
def run(T_=.56):
    """the spear is couched low at the right hip, point first; the left arm pumps"""
    m=newa(c,T_,cyc=True);PT=[-4,0,0,9,40,72,62,38,18,2,-13,-9,-4];SW=[(.33,.0,.360,-.594),(.45,.0,.495,-.396),(.55,.0,.500,-.108),(.65,.0,.450,.165),(.76,.0,.372,.400),(.87,.0,.243,.498),(.945,.0,.150,.476)];m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.062,yaw=2,swing=SW,pit=PT),RunLeg(c,'L',T_,V,.5,z0=.395,x=.062,yaw=2,swing=SW,pit=PT)));m.freehand['L']=1;N=12
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;a=np.cos(w-.18);r=np.cos(w-.18+np.pi)
        m.key(p*T_,pel=(.010*np.sin(w),-.100-.032*np.cos(w2-2*2*np.pi*.10),-.030),pr=(9*np.cos(w-.25),15+1.5*np.cos(w2-1.2),3.2*np.sin(w-.1)),sp=(-15*np.cos(w-.42)-7,11+2.0*np.cos(w2-1.9),-3.4*np.sin(w-.2)),hd=(-2*np.cos(w-.5),0+1.5*np.cos(w2-2.4),1.5*np.sin(w-.3)),
          g=(-.255+.012*r,-.560+.022*r+.010*np.cos(w2-2.6),-.115+.085*r),b=(.055,.105+.030*np.cos(w2-3.0),.99),e=(1,0,0,1.),slR=.30,eR=(.55,-.25,-.85),
          fpL=(.235-.085*(.5+.5*a),-.275+.105*a+.035*np.cos(2*(w-.18)),.06+.25*a),ftL=(12+10*a,0,-6,0),fistL=(40,52,22,28),eL=(.42,-.35,-.9),kL=2.,kR=2.)
    return m
def Guard():
    """the shaft is thrown across the body, both arms braced, the lantern hip turned away"""
    T_=1.6;m=newa(c,T_,cyc=True)
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);m.key(i*T_/6,pel=(-.008+.004*np.sin(w),-.170-.007*b,-.050),pr=(-26,7,0),sp=(-4,8-1.5*b,0),hd=(0,8,0),g=loc(-30,-.235,-.200+.005*b,.235),b=(.62,.76,.20),e=(-.62,.40,.68,.9),slL=-.02,slR=0,eR=(.75,-.60,-.25),eL=(.85,-.45,.05),shrug=1.5,kL=8,kR=10)
    m.foot('L',.130,.350,8);m.foot('R',-.180,-.230,-44);return m
def Q():
    """the spear whirls once in front of her, gathers the charge and the point throws it: .26"""
    T_=.90;m=newa(c,T_);m.free_w=(.045,.090,.160,.200);K=key_(m);g_(m,0);m.key(0,fpL=(.05,-.17,.27),fistL=(24,34,18,22));m.key(T_,fpL=(.05,-.17,.27),fistL=(35,62,34,40));UP=(.85,-.35,-.40);SI=(.70,-.35,-.80);FW=(.60,-.75,-.25)
    K(.050,pel=(-.026,-.060,-.050),pr=(-40,-2,-4),sp=(-18,-4,-4),hd=(3,4,0),gw=(-.185,-.070,.120),b=(-.30,.86,.42),slL=-.24,eR=UP,eL=(.75,-.5,.2))
    K(.090,pel=(-.022,-.030,-.040),gw=(-.130,.000,.200),b=(-.62,.42,-.66));K(.135,gw=(-.090,-.080,.240),b=(-.72,-.64,-.27),pr=(-38,6,-3),sp=(-18,7,-3),pel=(-.026,-.170,-.090))
    K(.172,gw=(-.050,-.150,.260),b=(-.10,-.70,.71))
    K(.200,pel=(-.028,-.245,-.075),pr=(-44,9,-4),sp=(-20,9,-4),hd=(2,-2,0),gw=(-.150,-.200,-.040),b=(.05,-.10,.99),slL=-.06,eR=SI)
    K(.262,pel=(.024,-.285,.280),pr=(-5,14,2),sp=(-3,13,2),hd=(0,6,0),gw=(-.225,-.150,.310),b=(.17,.040,.985),slL=-.290,eR=FW,eL=(.8,-.6,0))
    K(.300,pel=(.008,-.215,.190),pr=(-22,3,0),sp=(-4,-2,0),hd=(0,0,0),gw=(-.235,-.140,.190),b=(.10,.16,.98),slL=-.24)      # the charge kicks back into the shoulder
    K(.360,pel=(.022,-.258,.275),pr=(-11,13,1),sp=(-10,11,1),hd=(0,6,0),gw=(-.225,-.155,.300),b=(.17,.045,.985),slL=-.285)
    K(.560,pel=(.020,-.235,.235),pr=(-12,12,1),sp=(-9,10,1),hd=(0,5,0),gw=(-.225,-.160,.285),b=(.17,.060,.984),slL=-.275)
    K(.730,pel=(.004,-.150,.060),pr=(-24,5,-1),sp=(-2,6,-1),hd=(1,4,0),gw=(-.190,-.290,.080),b=(.06,.19,.98),slL=-.10,eR=SI,eL=(.55,-.85,.05))
    g_(m,T_)
    for t in(.0,.200,.262,.36,.56,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.172,.258,.120,.670,4,h=.07,heel=14);R.pivot(.19,.28,-24);R.heel((0,0),(.18,0),(.262,34),(.56,30),(.68,10),(.74,0),(T_,0));L.step(.60,.76,*FL,h=.05);R.step(.74,.86,*FR,h=.03);return m
def W_():
    """the butt strikes the floor and the seal is raised with the open hand: .25"""
    T_=1.0;m=newa(c,T_);m.free_w=(.09,.17,.74,.90);K=key_(m);g_(m,0);UP=(.85,-.35,-.40)
    K(.080,pel=(-.020,-.150,-.030),pr=(-36,4,-2),sp=(-10,4,-2),hd=(1,0,0),gw=(-.215,-.140,.170),b=(-.10,.80,.59),slL=-.16,eR=(.8,-.5,-.3))
    K(.165,pel=(-.010,.030,.010),pr=(-22,-7,-1),sp=(-6,-16,-1),hd=(0,-12,0),rh=(-.255,.150,.205),b=(-.05,.995,.05),slR=.44,eR=(.85,-.45,-.2),fpL=(.13,-.20,.26),ftL=(-60,0,0,0),fistL=(16,24,10,12),eL=(.8,-.5,-.2),shrug=1.5)
    K(.250,pel=(.0,-.300,.030),pr=(-12,16,0),sp=(-2,19,0),hd=(0,4,0),rh=(-.265,-.130,.235),b=(-.03,.998,.04),slR=.52,fpL=(.10,-.19,.31),fistL=(8,14,4,6),shrug=0)
    K(.300,pel=(.0,-.320,.030),pr=(-12,18,0),sp=(-2,22,0),hd=(0,4,0),rh=(-.265,-.126,.232),b=(-.03,.998,.04),slR=.52,fpL=(.11,-.19,.31))
    K(.430,pel=(.0,-.085,.015),pr=(-11,-2,0),sp=(1,-11,0),hd=(0,-12,0),rh=(-.275,-.318,.220),b=(-.03,.998,.04),slR=.52,fpL=(.305,.120,.285),ftL=(-80,0,-34,0),fistL=(-4,4,-4,0),eL=(.8,-.6,-.1),shrug=1)
    K(.660,pel=(.0,-.085,.012),pr=(-12,-2,0),sp=(1,-10,0),hd=(0,-10,0),rh=(-.275,-.322,.220),b=(-.03,.998,.04),slR=.52,fpL=(.300,.135,.285),ftL=(-80,0,-34,0),fistL=(-4,4,-4,0),shrug=1)
    K(.840,pel=(-.006,-.105,-.012),pr=(-24,2,-1),sp=(-4,3,-1),hd=(1,2,0),rh=(-.200,-.200,.140),b=(-.02,.72,.69),slR=.12,slL=-.12,fpL=(.12,-.16,.30),ftL=(-30,0,0,0),fistL=(20,30,14,16),eL=(.6,-.8,0),shrug=0)
    g_(m,T_);
    for t in(.0,.25,.45,.66,T_):m.key(t,e=world_e(0))
    L,R=feet(m);R.step(.07,.165,-.160,-.130,-34,h=.05);L.step(.10,.245,.150,.290,12,h=.13,heel=20);L.heel((0,0),(.43,0),(.5,4),(T_,0));R.step(.74,.87,*FR,h=.035);L.step(.80,.93,*FL,h=.035);return m
def E():
    """breakthrough: couched low, the ground goes by, then the point goes through"""
    T_=.66;m=newa(c,T_);K=key_(m);g_(m,0);SI=(.70,-.35,-.80);FW=(.60,-.75,-.25)
    K(.050,pel=(-.010,-.215,.030),pr=(-46,18,-3),sp=(-16,12,-3),hd=(2,-4,0),gw=(-.185,-.330,-.180),b=(.05,.02,1.),slL=-.02,eR=SI)
    K(.120,pel=(.0,-.270,.150),pr=(-44,30,-3),sp=(-16,16,-3),hd=(1,-18,0),gw=(-.190,-.310,-.200),b=(.045,-.03,1.),slL=-.02);K(.185,pel=(.0,-.260,.140),pr=(-40,26,-3),sp=(-14,14,-3),hd=(1,-14,0),gw=(-.180,-.290,-.190))
    K(.265,pel=(.022,-.290,.270),pr=(-10,17,2),sp=(-10,14,2),hd=(0,8,0),gw=(-.225,-.130,.320),b=(.17,-.010,.985),slL=-.295,eR=FW,eL=(.8,-.6,0),shrug=1)
    K(.320,pel=(.024,-.300,.290),pr=(-9,18,2),sp=(-9,15,2),gw=(-.225,-.128,.333),slL=-.305);K(.440,pel=(.018,-.250,.215),pr=(-13,13,1),sp=(-7,12,1),hd=(0,7,0),gw=(-.230,-.160,.255),b=(.14,.05,.989),slL=-.26,shrug=0)
    K(.550,pel=(.004,-.170,.070),pr=(-24,6,-1),sp=(-2,7,-1),gw=(-.190,-.290,.060),b=(.07,.18,.98),slL=-.08,eR=SI,eL=(.55,-.85,.05))
    g_(m,T_)
    for t in(0,.12,.265,.32,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.015,.11,.120,.540,4,h=.07,heel=16);R.step(.02,.12,-.135,-.345,-20,h=.05,heel=40);R.heel((0,0),(.02,0),(.12,48),(.32,44),(.44,30),(.50,14),(.54,0),(T_,0));L.step(.17,.258,.120,.660,4,h=.05,heel=10);L.step(.43,.56,*FL,h=.05);R.step(.53,.645,*FR,h=.03);return m
def R_():
    """the brand: a leap with the spear over the head, then the point is driven into the floor"""
    T_=1.40;m=newa(c,T_);K=key_(m);g_(m,0);HI=(.95,-.05,.05)
    K(.110,pel=(-.010,-.230,-.020),pr=(-34,14,-2),sp=(-10,16,-2),hd=(1,-2,0),gw=(-.200,-.330,.020),b=(-.10,.52,.85),slL=-.10)
    K(.200,pel=(-.005,-.080,.0),pr=(-26,2,-1),sp=(-8,-2,-1),hd=(0,-6,0),gw=(-.180,-.060,.180),b=(-.12,.90,.42),slL=-.14,eR=(.85,-.4,-.2),eL=(.8,-.5,.1))
    K(.300,pel=(.0,.110,.010),pr=(-20,-6,0),sp=(-6,-14,0),hd=(0,-2,0),gw=(-.140,.230,.170),b=(-.06,.60,-.80),slL=-.16,eR=HI,eL=HI)
    K(.415,pel=(.0,.190,.030),pr=(-20,-9,0),sp=(-6,-18,0),hd=(0,6,0),gw=(-.120,.330,.060),b=(-.02,.28,-.96),slL=-.18)
    K(.470,pel=(.0,.185,.045),pr=(-19,-6,0),sp=(-5,-12,0),hd=(0,10,0),gw=(-.110,.340,.110),b=(.0,.62,-.78))
    K(.512,Y=-24,gw=(-.317,.240,.100),b=(.02,.86,.51));K(.538,Y=-24,gw=(-.330,.020,.160),b=(.06,.30,.95))
    K(.570,pel=(.010,-.250,.130),pr=(-12,17,1),sp=(-11,24,1),hd=(0,20,0),gw=(-.225,-.200,.300),b=(.17,-.52,.835),slL=-.24,eR=(.7,-.7,-.1),eL=(.75,-.65,.0))
    K(.625,pel=(.012,-.350,.120),pr=(-11,19,1),sp=(-11,29,1),hd=(0,20,0),gw=(-.225,-.215,.285),b=(.16,-.60,.785));K(.900,pel=(.012,-.340,.110),pr=(-11,18,1),sp=(-11,27,1),hd=(0,12,0),gw=(-.225,-.215,.280),b=(.16,-.595,.788),slL=-.24)
    K(1.080,pel=(.002,-.210,.040),pr=(-20,9,0),sp=(-2,12,0),hd=(0,5,0),gw=(-.200,-.270,.140),b=(.04,-.12,.99),slL=-.12,eR=(.7,-.4,-.7),eL=(.55,-.85,.05))
    g_(m,T_)
    for t in(0,.57,.625,.90,T_):m.key(t,e=world_e(0))
    L,R=feet(m);L.step(.205,.560,.130,.400,6,h=.33,heel=34,land=6);R.step(.190,.572,-.150,-.250,-34,h=.33,heel=40,land=0);R.heel((0,0),(.10,0),(.19,24),(.22,0),(.572,0),(.625,44),(.90,42),(1.05,14),(1.12,0),(T_,0));L.heel((0,0),(.11,0),(.20,20),(.23,0),(T_,0));L.step(1.02,1.16,*FL,h=.045);R.step(1.15,1.29,*FR,h=.035);return m
def Dash():
    T_=.46;m=newa(c,T_);K=key_(m);g_(m,0)
    K(.050,pel=(.0,-.200,.040),pr=(-42,16,-3),sp=(-12,11,-3),hd=(1,-4,0),gw=(-.175,-.320,-.130),b=(.04,.10,.99),slL=-.04);K(.140,pel=(.0,-.225,.085),pr=(-40,22,-3),sp=(-12,14,-3),hd=(1,-10,0),gw=(-.180,-.300,-.150),b=(.04,.04,1.),slL=-.04)
    K(.270,pel=(-.005,-.150,.0),pr=(-36,6,-2),sp=(-8,6,-2),hd=(2,3,0),gw=(-.170,-.350,-.090),b=(.09,.20,.975),slL=0);g_(m,T_)
    L,R=feet(m);L.step(.02,.115,.120,.440,8,h=.06);R.step(.03,.14,-.140,-.340,-30,h=.045,heel=30);R.step(.22,.33,*FR,h=.04);L.step(.30,.42,*FL,h=.04);return m
def Death():
    """struck, she plants the spear to stay up; the knees go and both hands slide down the shaft. the front hand lets go, the spear tips over to the side and she goes down next to it, one hand still on the shaft"""
    from fallkit import Fall
    T_=2.4;m=newa(c,T_);K=key_(m);g_(m,0);F_=Fall(c,knee=.080);V=np.load('/tmp/w/tex/neon-spear.npz')['V']
    K(.115,pel=(.0,-.080,-.110),pr=(-26,-8,3),sp=(-2,-16,4),hd=(8,-18,4),gw=(-.180,-.200,.130),b=(-.18,.62,.76),slL=-.14,shrug=2)
    K(.260,pel=(.0,-.180,-.050),pr=(-18,8,-2),sp=(-2,12,-3),hd=(2,12,-2),gw=(-.080,-.105,.300),b=(-.05,.96,.27),slL=-.07,slR=.08,eR=(.75,-.6,-.2),eL=(.7,-.7,-.1),shrug=1)
    F_.go(K,T_,yaw=(-10,-14),roll=(-2,-8),x=(0,-.006),spy=(-4,-3),spr=(-2,-3),lift=1.6,hd=[(0,14,-3),(-2,30,-4),(-4,42,-4),(-10,56,-4),(-16,72,-4),(-20,84,-4),(-20,80,-4),(-20,84,-4),(-20,84,-4)],more={
     0:dict(gw=(-.10,-.06,.33),b=(-.03,.995,.09),slL=-.03,slR=.19),1:dict(gw=(-.10,-.03,.34),b=(-.02,.998,.05),slL=-.03,slR=.20,eR=(.8,-.5,-.1)),2:dict(gw=(-.16,.02,.38),b=(-.05,.90,.44)),3:dict(gw=(-.24,.10,.40),b=(-.2,.4,.9),slR=.24,eL=(.95,-.2,-.1),eR=(.95,-.1,-.1)),5:dict(slR=.32,shrug=0),8:dict(slR=.32)})
    F_.weapon(m,V,[(.30,(-.10,-.010,.36),(0,-80,0),-.012),(.42,(-.10,-.010,.37),(-4,-84,0),-.012),(.54,(-.10,-.010,.37),(-10,-84,0),-.012),(.66,(-.10,-.010,.37),(-36,-67,0),-.012),(.78,(-.10,-.004,.38),(-45,-38,0),-.006),(.90,(-.11,.03,.40),(-49,-7,0),0),(.98,(-.12,None,.41),(-50,0,0)),(1.10,(-.12,None,.415),(-50,0,0)),(T_,(-.12,None,.415),(-50,0,0))],.24,.42,at=-.61)
    F_.head(m,.80,1.02,(-60,-6,-6));F_.palm(m,'L',.58,.88,.30,1.04,-16,pitch=12,slide=(.03,.04,1.04));F_.elbow(m,'R',.70,.95,(.8,.75,.0))
    for t in(0,.62,1.,T_):m.key(t,e=world_e(0))
    L,R=feet(m);F_.feet(m,L,R,first='R',t=(.19,.38,.25,.45));return m
def ball_state(m,k,t):
    """ball position, yaw, lift and pitch of a foot of a built motion"""
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c_,s_=np.cos(r),np.sin(r);return bx+c_*f.d[0]+s_*f.d[1],bz-s_*f.d[0]+c_*f.d[1],y,l,p
# way back to the ready stance when the chain stops after stroke 1..5: (length, middle direction of the spear, hand and body on the way, steps)
REC=[(.38,.17,dict(b=(-.10,.80,.59),gw=(-.215,-.160,.060),pel=(-.010,-.110,-.020),pr=(-34,2,-3),sp=(-10,3,-3)),[('R',.02,.16),('L',.17,.31)]),
     (.46,.20,dict(b=(.52,.10,.85),gw=(-.165,-.270,.190),pel=(.020,-.190,.040),pr=(4,8,2),sp=(6,10,2),hd=(0,7,0),eR=(.6,-.6,-.4),eL=(.7,-.75,0)),[('R',.04,.19),('L',.22,.38)]),
     (.44,.17,dict(b=(-.48,.70,.53),gw=(-.245,-.110,-.070),pel=(-.030,-.120,.010),pr=(-40,2,-4),sp=(-20,2,-3)),[('L',.04,.18),('R',.20,.36)]),
     (.40,None,None,[('L',.04,.17),('R',.18,.33)]),(.34,None,None,[])]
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
LEGACY=dict(attack='Attack_EgoCast')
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
