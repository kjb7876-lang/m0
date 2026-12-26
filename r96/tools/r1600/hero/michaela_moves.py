# Michaela: field medic with the heart wand. one hand throws the heart, the other opens the way; coat and ponytail follow late.
from spear import *
H=Hero('michaela','/tmp/w/rig/michaela-clean.npz').armed('/tmp/w/tex/michaela-wand.npz');c=H.c;rig=H.rig
T=.49;HIT=.16;F=360
FL,FR=(.110,.205,10),(-.135,-.140,-36)
OPEN=(8,14,4,6);SOFT=(16,24,10,12);FLAT=(-4,2,-4,0);CLAW=(22,34,14,16)
from ctrl import ypr
_new=newa
def newa(c,T,cyc=False):
    """the left wrist frame turns the other way: write its bend with the opposite sign, so both palms push the same way (R1616)"""
    m=_new(c,T,cyc=cyc);k=m.key;bend={}
    def key(t,**q):
        # wR/wL: where the hand should be in the hero's own frame (x left, y up, z straight at the target), measured from the chest; turned into the chest frame with the bend of this key, of at=(pelvis, spine), or of the last one (R2574)
        for z,v in zip(('pr','sp'),q.pop('at',())):bend[z]=v
        for z in 'pr','sp':bend[z]=q.get(z,bend.get(z))
        for z in 'RL':
            if 'w'+z in q:q['fp'+z]=tuple((ypr(*bend['pr'])@ypr(*bend['sp'])).T@np.array(q.pop('w'+z),float))
        if 'ftL' in q:q['ftL']=np.array(q['ftL'],float)*[1,1,-1,1]
        return k(t,**q)
    m.key=key;return m
PALM=lambda tw=0,p=-48,r=0:(tw,0,p,r)
UP=(.85,-.30,-.42);SI=(.70,-.35,-.75);FW=(.62,-.76,-.15);LA=(.75,-.60,-.25);BK=(.70,-.30,-.75)
# ready: side on, the wand upright before the right shoulder with its heart leaning to the enemy, left palm low and open
GY=-30
G=dict(pel=(-.012,-.055,-.030),pr=(-26,1,-1.5),sp=(-4,3,-1.5),hd=(2,3,0),g=loc(GY,-.205,-.225,.215),b=(.07,.905,.42),eR=(.72,-.62,-.25),fpL=(.235,-.285,.075),ftL=(-10,0,-10,0),fistL=(14,20,8,10),eL=(.72,-.42,-.55),shrug=0,kL=6,kR=8)
def world_e(yaw):return tuple(np.array([np.cos(np.radians(yaw)),0,-np.sin(np.radians(yaw))]))+(1.,)
def g_(m,t,yaw=0,**o):
    q={k:np.array(v,float) for k,v in G.items()};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];pose(m,t,q,**o);m.key(t,e=world_e(yaw))
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def new1(T_,cyc=False):
    m=newa(c,T_,cyc=cyc);m.freehand['L']=1;return m
def key_(m):
    """K(t, gw=...): the wand hand is given in the hero's frame from the chest; the chest yaw of the same key (or Y=) turns it into the chest frame. bw=(yaw, b): direction for a turned body"""
    st=dict(Y=GY)
    def K(t,gw=None,Y=None,bw=None,**k):
        if 'pr' in k and 'sp' in k:st['Y']=k['pr'][0]+k['sp'][0]
        y=st['Y'] if Y is None else Y
        if gw is not None:k['g']=loc(y-360*round(y/360),*gw)
        if bw is not None:k['b']=tuple(rot((0,1,0),bw[0])@np.array(bw[1],float))
        m.key(t,**k)
    return K
def idle(T_=3.0):
    m=new1(T_,cyc=True);N=10;d=lambda *a:np.array(a,float);P={k:np.array(v,float) for k,v in G.items()};z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        pose(m,i*T_/N,P,pel=P['pel']+d(.010*s1,-.012*br,.007*s1),pr=P['pr']+d(1.6*s1,.6*br,.8*s1),sp=P['sp']+d(-1.7*z(w,.4),-2.3*br,.7*s1),hd=P['hd']+d(1.4*z(w,.7),.7*br,0),shrug=1.1*br,
          g=P['g']+d(.004*z(w,.5),.012*br,.006*z(w,.8)),b=P['b']+d(.022*z(w,.9),0,.030*z(w,.6)),fpL=P['fpL']+d(.005*z(w,.9),.013*br,-.010*z(w,.6)),ftL=P['ftL']+d(4*z(w,1.),0,4*br,0),fistL=P['fistL']+d(5*br,8*br,3*br,3*br));m.key(i*T_/N,e=world_e(0))
    feet(m);return m
CALM=dict(pel=(-.026,-.016,.0),pr=(-12,0,-3),sp=(3,-2,3),hd=(0,3,1),g=loc(-9,-.260,-.360,.130),b=(-.20,.955,.16),eR=(.8,-.45,-.45),fpL=(.235,-.400,.045),ftL=(6,0,0,0),fistL=(18,28,12,14),eL=(.6,-.3,-.8),shrug=0,kL=5,kR=5)
def calm(T_=4.8):
    """the wand hangs upright at her side, a slow look around"""
    m=new1(T_,cyc=True);N=16;P={k:np.array(v,float) for k,v in CALM.items()};d=lambda *a:np.array(a,float)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        pose(m,i*T_/N,P,pel=P['pel']+d(.007*s1,-.005*b2,.003*np.sin(w-.5)),pr=P['pr']+d(1.4*s1,0,.5*s1),sp=P['sp']+d(-1.2*np.sin(w-.5),-1.6*b2,-.5*s1),hd=P['hd']+d(10*look,-1.2*b2,1.2*np.sin(w-.6)),shrug=1.2*b2,g=P['g']+d(0,.006*b2,0),b=P['b']+d(.012*np.sin(w-.7),0,.016*np.sin(w-1.)),
          fpL=P['fpL']+d(.004*np.sin(w-.8),.007*b2,.010*np.sin(w-1.)),fistL=P['fistL']+d(4*b2,6*b2,2*b2,2*b2));m.key(i*T_/N,e=(1,0,.25,1.))
    m.foot('L',.118,.115,15);m.foot('R',-.092,-.018,-14);return m
def chain():
    m=new1(T*4,cyc=True);m.smooth=False;m.lead=dict(pel=.020,pr=.024,sp=.012,g=.003,hd=0.);m.wrap=F;K=key_(m);g_(m,0)
    # 1  over the shoulder: the front knee comes up, the heart is cocked far behind the back, and the whole body falls into a long lunge as it is thrown (R2574)
    K(.066,pel=(-.044,-.072,-.105),pr=(-50,-5,-5),sp=(-24,-13,-5),hd=(4,4,0),gw=(-.280,.110,.000),b=(-.34,.76,-.55),eR=(.86,-.36,-.36),ftL=PALM(0,-36),fistL=OPEN,eL=(.75,-.65,-.05),shrug=1)
    K(.050,wL=(.02,.03,.50),at=((-46,-4,-5),(-22,-10,-4)));K(.100,wL=(.17,-.14,.36),at=((-24,0,-2),(-10,-2,-2)));K(.145,eL=(.45,-.10,-.90),wL=(.31,-.26,.04),at=((10,12,1),(16,14,2)))
    K(.100,gw=(-.285,.110,.150),b=(-.13,.98,.12),eR=(.86,-.42,-.30))
    K(.160,pel=(.022,-.180,.200),pr=(18,15,2),sp=(26,19,3),hd=(0,4,0),gw=(-.050,-.030,.420),b=(.01,.30,.95),eR=FW,ftL=(-6,0,-16,0),fistL=SOFT,shrug=.5);K(.195,wL=(.29,-.10,-.34),at=((22,17,2),(28,21,3)));K(.245,eL=(.55,.75,-.35),wL=(.24,.06,-.47),at=((24,18,2),(30,22,3)))
    K(.215,pel=(.027,-.195,.222),pr=(24,18,2),sp=(30,23,3),gw=(-.010,-.130,.420),b=(.06,.02,1.),ftL=(-10,0,-10,0))
    K(.320,pel=(.020,-.155,.170),pr=(22,12,2),sp=(28,16,3),hd=(0,4,0),gw=(.060,-.165,.330),b=(.42,.16,.89),wL=(.27,-.06,-.38),shrug=0)
    # 2  the weight sinks back over a drawn-in foot with the heart behind the left hip; then the lunge sweeps it open at chest height and both arms fly apart (R2574)
    K(T-.055,pel=(.018,-.150,.080),pr=(30,8,4),sp=(32,10,5),hd=(-2,5,0),gw=(.155,-.150,.190),b=(.90,.26,.34),eR=(.55,-.80,.20))
    K(T+.058,pel=(.034,-.225,-.035),pr=(48,9,6),sp=(38,10,6),hd=(-4,2,0),gw=(.200,-.140,.105),b=(.80,.30,-.52),fpL=(.31,-.18,-.10),eL=(.60,.20,-.75))
    K(T+.114,gw=(.120,-.085,.270),b=(.86,.36,.30))
    K(T+.160,pel=(-.006,-.125,.160),pr=(-10,7,-3),sp=(-8,7,-5),hd=(0,3,0),gw=(-.030,-.010,.460),b=(-.02,.28,.96),eR=(.72,-.66,-.18),fpL=(.34,.00,-.02),ftL=PALM(0,-20),fistL=OPEN,eL=(.80,-.30,-.50),shrug=.5)
    K(T+.215,pel=(-.026,-.135,.172),pr=(-34,5,-5),sp=(-30,3,-8),gw=(-.270,.040,.260),b=(-.80,.28,.53),fpL=(.36,.06,.02))
    K(T+.300,pel=(-.026,-.130,.095),pr=(-40,4,-6),sp=(-32,3,-7),hd=(3,3,0),gw=(-.330,.000,.080),b=(-.95,.28,.10),eR=SI,shrug=0)
    # 3  low, then the heart is lifted out of the ground and the heels come up
    K(2*T-.050,pel=(-.024,-.150,.015),pr=(-38,8,-5),sp=(-28,10,-5),hd=(3,2,0),gw=(-.285,-.215,.065),b=(-.80,-.40,-.10),fpL=(.23,-.14,.20))
    K(2*T+.054,pel=(-.020,-.235,-.010),pr=(-40,14,-5),sp=(-26,17,-5),hd=(4,-6,0),gw=(-.250,-.315,.030),b=(-.42,-.80,-.42),eR=(.75,-.35,-.60),fpL=(.09,-.08,.34),ftL=PALM(0,-36),eL=(.75,-.62,-.05))
    K(2*T+.110,gw=(-.180,-.235,.215),b=(-.22,-.74,.62),eR=(.70,-.56,-.40))
    K(2*T+.160,pel=(.018,-.060,.090),pr=(4,1,2),sp=(12,-2,3),hd=(0,-2,0),gw=(-.080,-.040,.365),b=(-.02,.30,.95),eR=FW,fpL=(.28,-.19,-.02),ftL=(-10,0,-10,0),fistL=SOFT,eL=BK,shrug=1)
    K(2*T+.215,pel=(.026,.006,.085),pr=(18,-3,4),sp=(20,-9,5),hd=(6,-6,0),gw=(-.065,.150,.300),b=(.04,.86,.50),eR=(.80,-.45,.05),fpL=(.31,-.20,-.07))
    # 4  the lift carries her off the ground: the coat opens in a full turn in the air, the heart climbs over her head and comes down with the whole body
    K(2*T+.300,pel=(.046,.085,.105),pr=(68,-2,3),sp=(26,-3,4),hd=(104,1,0),bw=(68,(-.45,.80,.40)),gw=None,g=(-.280,.085,.200),eR=(.88,-.30,-.20),fpL=(.33,-.05,.06),ftL=(-10,0,-20,0),fistL=OPEN,eL=(.9,-.25,-.3),shrug=0)
    K(2*T+.380,pel=(.052,.118,.130),pr=(144,-1,3),sp=(22,-4,3),hd=(200,2,0),bw=(144,(-.70,.65,.28)),g=(-.330,.080,.150),fpL=(.33,.02,.10))
    K(2*T+.450,pel=(.045,.100,.140),pr=(218,-2,2),sp=(12,-8,2),hd=(268,3,0),bw=(218,(-.60,.78,.10)),g=(-.290,.150,.130))
    K(3*T+.025,pel=(.030,.050,.120),pr=(270,-4,0),sp=(-14,-12,0),hd=(334,4,0),bw=(270,(-.56,.70,-.44)),g=(-.195,.165,.165),eR=(.88,-.10,.20),fpL=(.20,-.10,.24),ftL=(10,0,-20,0),fistL=SOFT,eL=(.75,-.55,-.35))
    K(3*T+.068,pel=(.018,-.050,.150),pr=(302,-1,-1),sp=(-18,-8,-1),hd=(F,2,0),bw=(F,(-.98,-.02,-.10)),g=loc(-10,-.175,-.020,.350),eR=(.88,-.20,.10),fpL=(.07,.03,.27),ftL=PALM(0,-20))
    K(3*T+.114,pr=(326,6,0),sp=(-15,4,0),bw=(F,(-.93,.0,.36)),g=loc(4,-.130,-.010,.395),eR=(.80,-.45,.05))
    K(3*T+.160,pel=(.0,-.235,.225),pr=(F-3,16,0),sp=(4,19,0),hd=(F,2,0),bw=(F,(.12,.20,.97)),g=loc(8,-.050,.020,.385),eR=FW,fpL=(.075,-.005,.375),ftL=PALM(-6,-36),fistL=FLAT,eL=(.78,-.62,.0),shrug=1)
    K(3*T+.215,pel=(.0,-.275,.245),pr=(F,20,0),sp=(8,27,0),bw=(F,(.0,.16,.985)),g=loc(8,-.050,-.150,.375),fpL=(.080,-.03,.378))
    K(3*T+.330,pel=(-.004,-.195,.170),pr=(F-10,12,0),sp=(0,14,0),hd=(F+1,5,0),bw=(F,(.02,.58,.81)),g=loc(-10,-.100,-.120,.330),eR=(.70,-.66,-.18),fpL=(.13,-.09,.32),ftL=PALM(-4,-36),fistL=OPEN,shrug=0)
    K(3*T+.430,pel=(-.010,-.095,.040),pr=(F-22,3,-1),sp=(-3,5,-1),bw=(F,(.05,.84,.54)),g=loc(-25,-.175,-.190,.255),fpL=(.21,-.24,.15),ftL=(-10,0,-18,0),eL=(.72,-.45,-.50))
    for t,y in((0,0),(.16,0),(.33,0),(T-.02,60),(T+.16,0),(T+.28,-60),(2*T+.16,0),(2*T+.30,74),(3*T+.16,0),(3*T+.33,0)):m.key(t,e=world_e(y))
    m.key(0,kL=6,kR=8);m.key(2*T+.3,kL=4,kR=4);m.key(3*T+.16,kL=8,kR=10);m.drill=[]
    yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0]);L,R=feet(m)
    L.step(.035,.155,.120,.505,6,h=.13,heel=16);R.pivot(.08,.20,-22);R.heel((0,0),(.07,0),(.158,34),(.33,26),(.45,2),(T+.06,0),(T+.158,28),(T+.30,22),(T+.40,8),(2*T+.07,6),(2*T+.158,30),(2*T+.225,40),(2*T+.27,10),(2*T+.30,0),(3*T+.10,0),(3*T+.17,30),(3*T+.34,14),(3*T+.42,0),(4*T,0))
    L.step(T-.075,T+.040,.115,.235,4,h=.03);R.step(T-.02,T+.075,-.150,-.110,-40,h=.03);L.step(T+.062,T+.158,.140,.490,2,h=.06,heel=14);L.step(2*T-.06,2*T+.05,.115,.250,8,h=.035)
    L.heel((0,0),(2*T+.07,0),(2*T+.17,20),(2*T+.25,32),(3*T+.0,30),(3*T+.09,0),(4*T,0))
    a,b=2*T+.228,3*T+.150;L.spin(a+.02,b,yaw,about=(.05,.13),h=.24,heel=34,to=(.125,.480));R.spin(a,b-.030,yaw,about=(.05,.13),h=.30,heel=46,to=(-.150,-.090))
    R.pivot(3*T+.125,3*T+.200,F-26);L.step(3*T+.325,3*T+.450,*FL[:2],F+FL[2],h=.05);R.step(3*T+.390,3*T+.480,*FR[:2],F+FR[2],h=.035)
    return m
def run(T_=.59):
    """the wand rides low beside the hip, its heart ahead; the free arm drives"""
    m=new1(T_,cyc=True);k=.88;m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.060,yaw=2,k=k),RunLeg(c,'L',T_,V,.5,z0=.395,x=.060,yaw=2,k=k)));N=12
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;b=np.cos(w-.18+np.pi);a=np.cos(w-.18);y=10*np.cos(w-.25)-20*np.cos(w-.42)
        m.key(p*T_,pel=(.010*np.sin(w),-.085-.032*np.cos(w2-4*np.pi*.10),-.030),pr=(10*np.cos(w-.25),12+1.5*np.cos(w2-1.2),3.2*np.sin(w-.1)),sp=(-20*np.cos(w-.42),9+2.0*np.cos(w2-1.9),-3.6*np.sin(w-.2)),hd=(-2*np.cos(w-.5),1+1.5*np.cos(w2-2.4),1.5*np.sin(w-.4)),shrug=0,kL=0,kR=0,
          g=loc(y*.55,-.250,-.300+.020*np.cos(w2-.5),.080+.110*a),b=(-.20+.10*np.sin(w-.4),.70+.10*np.cos(w2-1.1)-.10*a,.68+.16*a),e=(1,0,.12,1.),eR=(.62,-.35,-.75),
          fpL=(k*(.235-.085*(.5+.5*b)),-.275+.105*b+.035*np.cos(2*(w-.18)),.06+.25*b),ftL=(12+10*b,0,-6,0),fistL=(24,34,14,18),eL=(.42,-.35,-.9))
    return m
def Q():
    """stigmata: the heart is raised to the light and planted, the healing goes out along the ground"""
    T_=.92;m=new1(T_);K=key_(m);g_(m,0)
    K(.070,pel=(-.020,-.110,-.030),pr=(-34,8,-3),sp=(-14,10,-3),hd=(3,8,0),gw=(-.215,-.280,.130),b=(-.30,.70,.65),eR=SI,fpL=(.14,-.20,.27),ftL=(10,0,-20,0),fistL=CLAW,eL=LA)
    K(.180,pel=(.004,.012,.040),pr=(-14,-6,0),sp=(-4,-14,0),hd=(2,-12,0),gw=(-.130,.250,.180),b=(-.05,.985,-.16),eR=(.88,.05,.05),fpL=(.27,-.05,.19),ftL=PALM(0,-30),fistL=OPEN,eL=(.85,-.4,-.2),shrug=2.5)
    K(.235,gw=(-.125,.262,.185),b=(-.04,.995,-.09))
    K(.290,pel=(.012,-.120,.130),pr=(2,13,1),sp=(8,18,1),hd=(0,10,0),gw=(-.055,-.080,.375),b=(.0,.62,.785),eR=FW,shrug=0,fpL=(.30,-.16,.02))
    K(.345,pel=(.014,-.205,.165),pr=(6,18,1),sp=(11,24,1),hd=(0,14,0),gw=(-.045,-.215,.355),b=(.0,.44,.90),fpL=(.32,-.18,-.03),ftL=(-10,0,-30,0))
    K(.500,pel=(.014,-.200,.160),pr=(5,17,1),sp=(9,22,1),hd=(0,8,0),gw=(-.050,-.200,.350),b=(.0,.47,.88));K(.680,pel=(.002,-.120,.060),pr=(-14,7,0),sp=(0,8,0),hd=(1,4,0),gw=(-.135,-.200,.290),b=(.04,.74,.67),eR=(.72,-.62,-.25),fpL=(.27,-.25,.04))
    g_(m,T_);m.key(.29,e=world_e(0));m.key(.5,e=world_e(0));L,R=feet(m)
    L.step(.195,.300,.125,.470,5,h=.07,heel=16);R.pivot(.2,.33,-18);R.heel((0,0),(.07,0),(.18,26),(.24,14),(.345,46),(.50,42),(.66,14),(.74,0),(T_,0));L.heel((0,0),(.09,0),(.185,20),(.2,0),(T_,0));L.step(.60,.74,*FL,h=.05);R.step(.74,.86,*FR,h=.035);return m
def W_():
    """angel ray (R2570): she sinks onto the back leg with the heart hauled far behind her hip and the open hand aimed at the enemy, then the whole body fires it straight; the recoil throws her back, she leans into the beam, and the last pulse shoves the heart up and away"""
    T_=.84;m=new1(T_);K=key_(m);g_(m,0)
    K(.056,pel=(-.040,-.200,-.108),pr=(-48,-5,-5),sp=(-23,-4,-4),hd=(8,6,0),gw=(-.315,-.150,-.050),b=(-.10,.10,.99),eR=(.60,-.10,-.80),fpL=(.150,-.055,.375),ftL=PALM(0,-48),fistL=OPEN,eL=(.80,-.55,.0),shrug=2)
    K(.125,pel=(.042,-.210,.195),pr=(22,12,4),sp=(27,14,4),hd=(-4,2,0),gw=(-.010,.010,.445),b=(.0,.060,.998),eR=FW,fpL=(.315,-.070,.005),ftL=(-10,0,-24,0),fistL=OPEN,eL=(.80,-.22,-.55),shrug=.5)
    K(.170,pel=(.040,-.195,.185),pr=(18,4,3),sp=(26,4,3),hd=(0,0,0),gw=(-.020,.045,.410),b=(.0,.200,.980),fpL=(.360,.050,-.150),shrug=2)
    K(.235,pel=(.046,-.215,.215),pr=(26,12,5),sp=(30,13,4),hd=(-3,3,0),gw=(-.012,.000,.440),b=(.0,.070,.997),fpL=(.355,.030,-.215),shrug=.8)
    K(.330,pel=(.040,-.195,.185),pr=(20,6,3),sp=(26,6,3),hd=(-1,1,0),gw=(-.020,.030,.415),b=(.0,.160,.987),fpL=(.365,.070,-.200),shrug=1.5)
    K(.460,pel=(.046,-.215,.220),pr=(27,13,5),sp=(31,14,4),hd=(-3,4,0),gw=(-.012,-.010,.442),b=(.0,.060,.998),fpL=(.350,.020,-.215))
    K(.530,pel=(.010,-.120,.080),pr=(2,-6,0),sp=(8,-8,0),hd=(2,-4,0),gw=(-.110,.190,.270),b=(-.05,.900,.43),eR=(.85,-.35,-.10),fpL=(.330,-.110,-.080),shrug=1)
    K(.640,pel=(-.004,-.080,.000),pr=(-18,1,-1),sp=(0,1,-1),hd=(2,1,0),gw=(-.170,-.110,.270),b=(.03,.80,.60),eR=(.72,-.64,-.22),fpL=(.280,-.230,.040),fistL=SOFT,eL=LA,shrug=0)
    g_(m,T_);m.key(.125,e=world_e(0));m.key(.46,e=world_e(0));L,R=feet(m);L.step(.018,.108,.150,.600,2,h=.075,heel=22);R.pivot(.04,.13,-34);R.heel((0,0),(.03,0),(.115,50),(.165,40),(.46,46),(.55,14),(.66,0),(T_,0));L.step(.530,.665,*FL,h=.055);R.step(.67,.79,*FR,h=.03);return m
def E():
    """genesis (R2570): she drops low and scoops the light off the floor, throws the heart at the sky on the balls of her feet, and at .45s, as the first pillar falls, brings the whole body down with it; every later pillar is a full beat of the same arm"""
    T_=1.18;m=new1(T_);K=key_(m);g_(m,0)
    K(.110,pel=(-.030,-.255,.010),pr=(-40,24,-4),sp=(-16,24,-4),hd=(6,2,0),gw=(-.225,-.365,.160),b=(-.30,.42,.86),eR=(.76,-.35,-.50),fpL=(.230,-.330,.190),ftL=(16,0,-20,0),fistL=CLAW,eL=(.78,-.50,-.20),shrug=0)
    K(.250,pel=(.004,.030,.030),pr=(-36,-14,-4),sp=(-19,-18,-5),hd=(6,-22,0),gw=(-.150,.345,.160),b=(-.05,.990,-.10),eR=(.90,.05,.35),fpL=(.340,-.100,-.060),ftL=PALM(0,-30),fistL=OPEN,eL=(.85,-.20,-.45),shrug=4)
    K(.345,pel=(-.004,.036,.010),pr=(-32,-17,-5),sp=(-15,-24,-5),hd=(10,-26,0),gw=(-.165,.350,.110),b=(-.08,.960,-.28),fpL=(.350,-.040,-.100),shrug=4)
    K(.400,pel=(.012,-.060,.090),pr=(-8,2,0),sp=(0,0,0),hd=(3,-6,0),gw=(-.120,.270,.250),b=(-.05,.900,.43),eR=(.86,-.20,.0),fpL=(.340,-.040,-.080),shrug=1)
    K(.450,pel=(.032,-.230,.200),pr=(18,20,4),sp=(24,22,4),hd=(-2,4,0),gw=(-.030,-.040,.430),b=(.0,.150,.989),eR=FW,fpL=(.350,.020,-.160),ftL=(-10,0,-26,0),shrug=0)
    K(.505,pel=(.036,-.290,.220),pr=(24,25,4),sp=(30,27,4),hd=(-2,8,0),gw=(-.020,-.170,.410),b=(.0,-.060,.998),fpL=(.355,.060,-.190))
    K(.580,pel=(.022,-.180,.150),pr=(10,7,2),sp=(14,6,2),hd=(0,-2,0),gw=(-.060,.130,.375),b=(.0,.700,.714),fpL=(.355,.030,-.150),shrug=1.5)
    K(.640,pel=(.034,-.270,.205),pr=(22,21,4),sp=(27,22,4),hd=(-2,6,0),gw=(-.024,-.130,.415),b=(.0,.020,1.0),fpL=(.355,.040,-.180),shrug=0)
    K(.715,pel=(.022,-.180,.150),pr=(10,7,2),sp=(14,6,2),hd=(0,-1,0),gw=(-.060,.110,.378),b=(.0,.660,.751),fpL=(.355,.010,-.150),shrug=1.5)
    K(.775,pel=(.032,-.255,.195),pr=(20,19,4),sp=(25,20,4),hd=(-2,6,0),gw=(-.028,-.110,.415),b=(.0,.070,.997),fpL=(.350,.020,-.170),shrug=0)
    K(.940,pel=(.004,-.120,.050),pr=(-8,5,0),sp=(5,6,0),hd=(1,3,0),gw=(-.125,-.140,.315),b=(.03,.680,.732),eR=(.72,-.64,-.22),fpL=(.300,-.200,.010),fistL=SOFT,eL=LA)
    g_(m,T_)
    for t in(.25,.45,.775):m.key(t,e=world_e(0))
    L,R=feet(m);R.heel((0,0),(.10,8),(.24,30),(.345,32),(.41,10),(.45,40),(.505,52),(.58,40),(.64,48),(.775,46),(.92,12),(1.00,0),(T_,0));L.heel((0,0),(.11,0),(.24,26),(.33,26),(.345,0),(T_,0));L.step(.345,.445,.150,.560,3,h=.100,heel=24);R.pivot(.36,.47,-30);L.step(.880,1.005,*FL,h=.050);R.step(1.01,1.12,*FR,h=.03);return m
def R_():
    """seraphim: both hands lift the heart, the coat opens like wings, she leaves the floor and brings the light down"""
    T_=1.38;m=new1(T_);K=key_(m);g_(m,0)
    K(.120,pel=(-.005,-.170,.0),pr=(-18,12,0),sp=(-4,16,0),hd=(0,12,0),gw=(-.090,-.300,.250),b=(.05,.72,.69),eR=(.80,-.45,-.15),fpL=(.080,-.335,.235),ftL=(10,0,-20,0),fistL=CLAW,eL=(.80,-.45,-.15))
    K(.270,pel=(.0,.045,.0),pr=(-6,-3,0),sp=(0,-9,0),hd=(0,-10,0),gw=(-.070,.120,.300),b=(.02,.97,.22),eR=(.90,-.30,.10),fpL=(.075,.090,.300),ftL=PALM(0,-20),fistL=OPEN,eL=(.90,-.30,.10),shrug=1)
    K(.410,pel=(.0,.145,-.015),pr=(-3,-9,0),sp=(0,-17,0),hd=(0,-18,0),gw=(-.070,.330,.140),b=(.0,.985,-.17),eR=(.95,.0,.15),fpL=(.200,.340,.110),ftL=(-40,0,-30,0),eL=(.95,.0,.1),shrug=3)
    K(.480,pel=(.0,.150,-.010),pr=(-2,-8,0),sp=(0,-15,0),hd=(0,-14,0),gw=(-.065,.340,.155),b=(.0,.99,-.14),fpL=(.260,.300,.080))
    K(.550,pel=(.0,-.125,.10),pr=(-2,15,0),sp=(0,21,0),hd=(0,14,0),gw=(-.050,-.070,.375),b=(.0,.52,.85),eR=(.80,-.60,.05),fpL=(.300,-.060,.170),ftL=PALM(-4,-40),fistL=FLAT,eL=(.85,-.45,-.2),shrug=0)
    K(.610,pel=(.0,-.260,.095),pr=(-1,19,0),sp=(0,27,0),hd=(0,20,0),gw=(-.045,-.255,.345),b=(.0,.34,.94),fpL=(.330,-.170,.100));K(.700,pel=(.0,-.245,.085),pr=(-1,17,0),sp=(0,24,0),hd=(0,13,0),gw=(-.050,-.250,.340),b=(.0,.40,.915),fpL=(.340,-.150,.090),ftL=PALM(-10,-30))
    K(.900,pel=(.0,-.245,.085),pr=(-2,16,0),sp=(0,22,0),hd=(0,6,0),gw=(-.055,-.235,.340),b=(.0,.46,.89),fpL=(.335,-.160,.085),fistL=OPEN)
    K(1.120,pel=(-.008,-.110,.02),pr=(-14,6,0),sp=(-3,8,0),hd=(2,4,0),gw=(-.150,-.200,.280),b=(.04,.78,.62),eR=(.72,-.62,-.25),fpL=(.28,-.28,.10),ftL=(-10,0,-14,0),eL=(.75,-.45,-.4))
    g_(m,T_)
    for t in(.12,.41,.61,.9):m.key(t,e=world_e(0))
    L,R=feet(m);hop=lambda f,a,b,x,z,y:f.step(a,b,x,z,y,h=.215,heel=30,land=8);hop(L,.225,.560,.130,.300,8);hop(R,.215,.552,-.150,-.200,-30)
    R.heel((0,0),(.12,0),(.21,18),(.24,0),(.552,0),(.61,40),(.90,38),(1.05,12),(1.12,0),(T_,0));L.heel((0,0),(.12,0),(.22,14),(.25,0),(T_,0));L.step(1.03,1.17,*FL,h=.045);R.step(1.16,1.29,*FR,h=.035);return m
def Dash():
    T_=.46;m=new1(T_);K=key_(m);g_(m,0)
    K(.055,pel=(.0,-.15,.05),pr=(-26,17,-3),sp=(-10,12,-2),hd=(0,-6,0),gw=(-.265,-.235,.050),b=(-.40,.20,-.40),eR=(.62,-.25,-.75),fpL=(.26,-.24,-.12),ftL=(-10,0,0,0),fistL=SOFT,eL=(.6,-.2,-.75))
    K(.150,pel=(.0,-.190,.09),pr=(-22,23,-3),sp=(-8,14,-2),hd=(0,-12,0),gw=(-.290,-.180,-.040),b=(-.50,.12,-.86),fpL=(.26,-.22,-.16));K(.215,gw=(-.270,-.150,.110),b=(-.86,.44,.05),eR=SI);K(.285,pel=(-.005,-.110,-.02),pr=(-24,4,-2),sp=(-6,4,-1),hd=(2,1,0),gw=(-.205,-.170,.225),b=(-.30,.82,.49),eR=(.72,-.60,-.30),fpL=(.28,-.26,.0))
    g_(m,T_);L,R=feet(m);L.step(.02,.115,.120,.400,8,h=.06);R.step(.03,.14,-.125,-.300,-24,h=.045,heel=30);R.step(.22,.33,*FR,h=.04);L.step(.30,.42,*FL,h=.04);return m
def Guard():
    """the shaft stands before her, the free palm braced behind the heart"""
    T_=1.6;m=new1(T_,cyc=True)
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);m.key(i*T_/6,pel=(-.006+.004*np.sin(w),-.155-.007*b,-.030),pr=(-16,7,0),sp=(-4,8-1.5*b,0),hd=(0,8,0),g=loc(-20,-.120,-.165+.005*b,.330),b=(.30,.94,.10),e=(1,0,0,1.),eR=(.80,-.60,-.05),fpL=(.085,.030+.004*b,.330),ftL=PALM(0,-50),fistL=FLAT,eL=(.82,-.52,-.02),shrug=1.5,kL=8,kR=10)
    m.foot('L',.130,.330,8);m.foot('R',-.165,-.190,-38);return m
def Death():
    """struck, she presses the wound and plants the heart in front of her; it holds her for a breath on her knees, then slides away and she goes down after it: cheek on the ground, the wand still in her stretched hand"""
    from fallkit import Fall
    T_=2.4;m=new1(T_);K=key_(m);g_(m,0);F_=Fall(c);V=np.load('/tmp/w/tex/michaela-wand.npz')['V'];HOLD=dict(ftL=(30,0,-10,0),fistL=SOFT,eL=(.80,-.45,.0))
    K(.105,pel=(.0,-.070,-.110),pr=(-22,-8,3),sp=(-2,-16,4),hd=(8,-18,4),gw=(-.240,-.120,.180),b=(-.30,.88,.35),fpL=(.27,-.10,.17),ftL=PALM(0,-10),fistL=OPEN,eL=LA,shrug=2)
    K(.260,pel=(.0,-.180,-.050),pr=(-16,8,-2),sp=(-2,12,-3),hd=(2,12,-2),gw=(-.170,-.150,.300),b=(-.10,.50,.86),eR=(.80,-.5,-.1),fpL=(.05,-.16,.185),shrug=1,**HOLD)
    F_.go(K,T_,yaw=(-8,-10),roll=(-2,-7),x=(0,-.010),spy=(-3,-2),spr=(-2,-3),hd=[(0,14,-3),(-2,28,-5),(-4,40,-5),(-10,54,-4),(-16,70,-4),(-20,82,-4),(-20,79,-4),(-20,82,-4),(-20,82,-4)],more={
     0:dict(gw=(-.15,-.24,.34),b=(-.05,-.70,.71),fpL=(.02,-.155,.170),**HOLD),1:dict(gw=(-.13,-.22,.36),b=(-.05,-.70,.71),eR=(.8,-.5,-.1)),2:dict(gw=(-.15,-.10,.44),fpL=(.03,-.150,.180)),3:dict(gw=(-.16,.10,.46),fpL=(.14,-.02,.28),fistL=OPEN,eL=(.95,-.2,-.1),eR=(.95,-.1,-.1)),5:dict(fistL=(2,16,6,10),shrug=0),8:dict(fistL=(4,20,8,12))})
    F_.weapon(m,V,[(.30,(-.20,.62,.40),(-6,20,0)),(.42,(-.19,.55,.40),(-4,56,0),-.012),(.54,(-.19,.53,.44),(-4,53,0),-.014),(.66,(-.22,.44,.60),(-8,42,0),-.010),(.78,(-.30,.24,.86),(-14,22,0),-.004),(.90,(-.38,.075,1.10),(-20,3.0,0)),(.98,(-.40,.056,1.19),(-22,1.2,0)),(1.10,(-.40,.056,1.215),(-23,1.2,0)),(T_,(-.40,.056,1.215),(-23,1.2,0))],.24,.42)
    F_.head(m,.80,1.02,(-60,-6,-6));F_.palm(m,'L',.72,.90,.33,1.04,24,pitch=12,slide=(.03,.04,1.04))
    for t in(0,.62,1.,T_):m.key(t,e=world_e(0))
    L,R=feet(m);F_.feet(m,L,R,first='R');return m
def ball_state(m,k,t):
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c_,s_=np.cos(r),np.sin(r);return bx+c_*f.d[0]+s_*f.d[1],bz-s_*f.d[0]+c_*f.d[1],y,l,p
REC=[(.40,.18,dict(b=(.22,.62,.75),gw=(-.080,-.205,.290),pel=(.004,-.100,.040),pr=(-6,4,0),sp=(6,6,0)),[('R',.02,.16),('L',.19,.33)]),
     (.40,.18,dict(b=(-.42,.76,.50),gw=(-.235,-.130,.180),pel=(-.016,-.080,.010),pr=(-32,2,-3),sp=(-14,2,-3)),[('L',.04,.18),('R',.20,.34)]),
     (.42,.18,dict(b=(.02,.96,.28),gw=(-.150,-.050,.290),pel=(.004,-.060,.040),pr=(-10,0,1),sp=(6,-2,1)),[('L',.05,.19),('R',.22,.36)]),
     (.34,None,None,[])]
def rec(i):
    ch=ready('chain');te=(i+1)*T;TT,tm,mid,steps=REC[i];q={k:np.array(ch.ch[k](te+ch.lead.get(k,0.)),float) for k in('pel','pr','sp','hd','g','eR','eL','fpL','ftL','fistL')};w=360*np.round(q['pr'][0]/360)
    for k in('pr','hd'):q[k]=q[k]-[w,0,0]
    q['hd'][0]=(q['hd'][0]+180)%360-180
    q['ftL']=q['ftL']*[1,1,-1,1]   # read back from the strike, already turned
    m=new1(TT);m.key(0,b=ch.path(te),**q);m.key(0,e=tuple(ch.W(te)[:,0])+(1.,));K=key_(m)
    if mid:K(tm,**mid)
    g_(m,TT)
    for k in'LR':
        x,z,y,l,p=ball_state(ch,k,te);y-=360*np.round(y/360);f=m.foot(k,x,z,y);E_=FL if k=='L' else FR
        for s_,a,b in steps:
            if s_==k:f.step(a,b,*E_,h=.05,heel=14);f.heel((0,p),(max(.03,a),p*.6),(a+.05,0),(TT,0))
        if not any(s_==k for s_,_,_ in steps):f.step(.03,.20,*E_,h=.02,heel=6);f.heel((0,p),(.12,0),(TT,0))
    m.from_chain=te;return m
ALL=dict(idle=idle,calm=calm,chain=chain,run=run,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death,**{f'Rec{i+1}':(lambda i=i:rec(i)) for i in range(4)})
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]+[(f'Rec{i}',50) for i in range(1,5)]
META=dict(stroke=T,hit=HIT,strokes=4)
LEGACY=dict(attack='Attack_HealPulse')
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
    for _ in range(3 if n=='chain' else 0):      # what is left of the twirl is given back before the loop closes
        d=float(angle_about(m.W(m.T-1e-6)[:,1],m.W(m.T-1e-6)[:,0],m.W(0.)[:,0]));d-=360*round(d/360);print('chain rest',round(d,1));m.drill=list(m.drill)+[(3*T+.20,4*T-.02,d)]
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
        for t in ts:i=m.solve(t%m.T)[2];print('%.3f'%t,'butt',(i['Wp']-i['W'][:,1]*.22).round(2),'heart',(i['Wp']+i['W'][:,1]*.50).round(2),' '.join('%s %.2f/%4d/%4d/%3d'%(k,i['miss'+k],i['twist'+k],i['wrist'+k],i['elbow'+k]) for k in'LR'))
