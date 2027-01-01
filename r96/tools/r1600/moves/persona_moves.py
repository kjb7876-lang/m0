# Persona: a conductor. bare hands: the right one beats time with two fingers laid on an unseen baton, the left one cues, gathers and cuts off.
# upright chest, long arm lines, the preparation is always seen; the cape answers one beat later.
from cast import *
H=Hero('persona','/tmp/w/rig/persona-clean.npz');c=H.c
T=.51;HIT=.16;F=360
from ctrl import ypr
_new=new
def new(c,T,cyc=False):
    """the left hand bends the same way as the right one: the shared wrist frame turns the other way on the left, so its bend is written with the opposite sign"""
    m=_new(c,T,cyc=cyc);k=m.key;bend={}
    def key(t,**q):
        # wR/wL: where the hand should be in the hero's own frame (x left, y up, z straight at the target), measured from the chest; turned into the chest frame with the bend of this key, of at=(pelvis, spine), or of the last one (R2574)
        for z,v in zip(('pr','sp'),q.pop('at',())):bend[z]=v
        for z in 'pr','sp':bend[z]=q.get(z,bend.get(z))
        for z in 'RL':
            if 'w'+z in q:q['fp'+z]=tuple((ypr(*bend['pr'])@ypr(*bend['sp'])).T@np.array(q.pop('w'+z),float))
        if 'ftL' in q:q['ftL']=np.array(q['ftL'],float)*[1,1,-1,1]   # _left
        return k(t,**q)
    m.key=key;return m
FL,FR=(.110,.150,12),(-.125,-.120,-30)
BATON=(34,44,26,24);POINT=(10,18,16,18);OPEN=(6,12,2,4);SOFT=(18,26,10,12);FLAT=(-4,2,-4,0);GRIP=(62,78,34,34)
PALM=lambda tw=0,p=-48,r=0:(tw,0,p,r)
# ready: the upbeat is held. right hand beside the brow line in front, left hand open and low, chest tall
G=dict(pel=(-.008,-.040,-.012),pr=(-20,-1,-1),sp=(-4,-3,-1),hd=(4,4,0),eR=(.85,-.50,-.10),eL=(.75,-.45,-.45),fpR=(-.165,.045,.285),ftR=(-20,0,-14,0),fistR=BATON,fpL=(.235,-.225,.170),ftL=(-34,0,-16,0),fistL=SOFT,shrug=0,kL=6,kR=8)
def g_(m,t,yaw=0,**o):
    q={k:np.array(v,float) for k,v in G.items()};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];pose(m,t,q,**o)
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def chain():
    m=new(c,T*4,cyc=True);m.smooth=False;m.lead=LEAD;m.wrap=F;K=lambda i,t,**k:m.key(i*T+t,**k)
    g_(m,0)
    # 1 the downbeat: the front knee and the whole right arm go up over the brow while the left hand points out the target; then the body falls into a long lunge and the beat is thrown down along it (R2574)
    K(0,.072,pel=(-.036,-.030,-.095),pr=(-46,-6,-5),sp=(-24,-13,-6),hd=(6,2,0),wR=(-.12,.44,-.20),ftR=(-30,0,-10,0),fistR=BATON,eR=(.95,.10,-.25),ftL=(-20,0,-30,0),fistL=OPEN,eL=(.80,-.50,-.20));K(0,.052,wL=(.02,.06,.54),at=((-42,-5,-4),(-22,-10,-5)));K(0,.100,wL=(.17,-.12,.38),at=((-26,2,-2),(-8,-2,-2)));K(0,.145,eL=(.45,-.10,-.90),wL=(.32,-.24,.06),at=((8,12,0),(16,13,2)))
    K(0,.115,pr=(-20,6,-2),sp=(2,4,-1),wR=(-.14,.40,.20))
    K(0,.158,pel=(.020,-.165,.195),pr=(18,14,1),sp=(26,17,3),hd=(0,4,0),wR=(-.06,.02,.56),ftR=(0,0,-6,0),fistR=POINT,eR=(.80,-.60,-.05),ftL=(-20,0,-10,0),fistL=SOFT,shrug=.5);K(0,.195,wL=(.31,-.08,-.34),at=((22,16,1),(30,19,3)));K(0,.245,eL=(.55,.75,-.35),wL=(.25,.09,-.50),at=((23,17,1),(31,20,3)))
    K(0,.205,pel=(.024,-.180,.212),pr=(23,17,1),sp=(31,20,3),wR=(-.05,-.05,.56));K(0,.262,wR=(-.05,.07,.54),ftR=(0,0,-14,0));K(0,.350,pel=(.016,-.140,.145),pr=(12,10,1),sp=(20,10,2),hd=(0,4,0),wR=(-.08,.02,.47),fistR=BATON,wL=(.32,-.02,-.36),shrug=0);K(0,.405,eL=(.45,-.10,-.90),wL=(.27,-.35,-.02),at=((2,8,0),(8,8,1)))
    # 2 the cue: the weight sinks back and both hands are gathered at the right hip; the left arm is laid open on the target with the lunge, the right one is held out high behind like a drawn line (R2574)
    K(1,-.055,pel=(-.002,-.120,.065),pr=(-10,6,0),sp=(-8,6,1),hd=(0,4,0),fpL=(.080,-.225,.230),ftL=(30,0,-6,0),fistL=SOFT,eL=(.65,-.70,.05),fpR=(-.190,.050,.270),ftR=(-20,0,-14,0),eR=(.85,-.45,-.15))
    K(1,.058,pel=(-.036,-.255,-.080),pr=(-46,10,4),sp=(-34,18,5),hd=(4,1,0),wL=(-.25,-.21,.08),ftL=(50,0,0,0),fistL=GRIP,wR=(-.18,.22,-.34),ftR=(-30,0,-10,0),eR=(.95,-.20,-.25))
    K(1,.114,pr=(-34,6,1),sp=(-18,8,0),wL=(-.18,-.07,.36))
    K(1,.158,pel=(.024,-.160,.168),pr=(-14,4,-4),sp=(4,2,-7),hd=(0,3,0),wL=(.03,.05,.58),ftL=PALM(-10,-36),fistL=FLAT,eL=(.85,-.50,-.05),wR=(-.36,.26,-.34),ftR=(-40,0,0,0),fistR=BATON,eR=(.98,.0,-.20),shrug=.8)
    K(1,.225,pel=(.034,-.110,.200),pr=(8,-5,-6),sp=(22,-14,-10),wL=(.36,.14,.38),wR=(-.27,.29,-.38));K(1,.290,wL=(.50,.16,.12),fistL=OPEN);K(1,.345,pel=(.016,-.120,.105),pr=(2,3,-2),sp=(14,0,-5),hd=(0,3,0),wL=(.42,.04,.14),ftL=PALM(-10,-20),wR=(-.34,-.12,-.32),eR=(.55,.40,-.75),shrug=0);K(1,.405,wR=(-.29,-.36,-.06),at=((-6,5,-1),(7,5,-3)),eR=(.45,-.10,-.90))
    # 3 tutti: both hands cross low over a deep crouch, rise through the middle and are flung open to the sky; the whole body follows them up (R2574)
    K(2,-.045,pel=(-.004,-.140,.030),pr=(-14,8,0),sp=(0,10,-1),hd=(1,4,0),fpL=(.170,-.170,.320),fpR=(-.180,-.200,.280),ftR=(10,0,-10,0))
    K(2,.065,pel=(-.008,-.260,-.010),pr=(-14,16,0),sp=(-4,24,0),hd=(1,-4,0),fpR=(.095,-.290,.255),ftR=(30,0,0,0),fistR=GRIP,eR=(.85,-.50,.15),fpL=(-.095,-.320,.235),ftL=(30,0,0,0),fistL=GRIP,eL=(.85,-.50,.15))
    K(2,.112,fpR=(.030,-.170,.300),fpL=(-.030,-.190,.300))
    K(2,.158,pel=(.006,-.030,.110),pr=(-4,-1,0),sp=(0,-4,0),hd=(0,-3,0),fpR=(-.105,.110,.480),ftR=PALM(0,-34),fistR=FLAT,eR=(.92,-.38,-.05),fpL=(.105,.110,.480),ftL=PALM(0,-34),fistL=FLAT,eL=(.92,-.38,-.05),shrug=1.2)
    K(2,.235,pel=(.008,.030,.100),pr=(-2,-9,0),sp=(0,-21,0),hd=(0,-14,0),fpR=(-.300,.330,.380),fpL=(.300,.330,.380),fistR=OPEN,fistL=OPEN);K(2,.285,fpR=(-.410,.390,.200),fpL=(.420,.330,.170))
    # 4 the cut-off: one whole turn, the right hand draws the circle over the heads, closes it, and the last chord is thrown from a deep lunge
    K(2,.335,pel=(.045,-.030,.120),pr=(92,1,3),sp=(22,-4,3),hd=(124,1,0),fpR=(-.300,.260,.080),ftR=(-40,0,-10,0),fistR=BATON,eR=(.98,.10,-.15),fpL=(.380,.160,.050),ftL=(-20,0,-20,0),eL=(.92,-.20,-.30),fistL=OPEN,shrug=0)
    K(2,.430,pel=(.055,-.035,.140),pr=(212,2,2),sp=(14,0,2),hd=(256,2,0),fpR=(-.255,.305,.110),fpL=(.325,.020,.070))
    K(3,.030,pel=(.036,-.095,.095),pr=(306,2,-1),sp=(-6,-2,-2),hd=(350,2,0),fpR=(-.230,.300,.080),ftR=(-30,0,-10,0),fistR=GRIP,eR=(.96,-.05,-.20),fpL=(.170,-.040,.310),ftL=(-20,0,-30,0),fistL=OPEN,eL=(.80,-.50,-.15))
    K(3,.078,pel=(.020,-.100,.010),pr=(328,-5,-3),sp=(-20,-12,-4),hd=(F+2,8,0),fpR=(-.235,.285,.050),fpL=(.140,-.045,.340));K(3,.125,fpL=(.265,-.080,.150))
    K(3,.158,pel=(.012,-.194,.204),pr=(F+16,16,1),sp=(26,20,3),hd=(F,1,0),wR=(-.085,.09,.51),ftR=(0,0,-6,0),fistR=POINT,eR=(.80,-.60,.0),fpL=(.305,-.085,-.020),ftL=(-10,0,-10,0),fistL=OPEN,eL=(.80,-.10,-.60),shrug=1)
    K(3,.225,pel=(.012,-.270,.245),pr=(F+18,18,1),sp=(29,23,3),wR=(-.06,.09,.53),fpL=(.320,-.030,-.110));K(3,.330,pel=(.006,-.165,.150),pr=(F+4,8,0),sp=(16,8,1),hd=(F+1,5,0),wR=(-.08,.005,.47),fistR=BATON,fpL=(.300,-.130,.0),shrug=0)
    K(3,.430,pel=(-.002,-.080,.045),pr=(F-12,2,-.5),sp=(2,1,0),hd=(F+3,4,0),fpR=(-.130,.030,.320),ftR=(-14,0,-12,0),fpL=(.255,-.205,.120),ftL=(-30,0,-16,0),eL=(.75,-.45,-.45),eR=(.84,-.52,-.10))
    m.key(0,kL=6,kR=8);m.key(2*T+.3,kL=4,kR=4);m.key(3*T+.16,kL=8,kR=10)
    yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0]);L,R=feet(m)
    L.step(.035,.155,.118,.490,6,h=.13,heel=16);R.pivot(.08,.20,-20);R.heel((0,0),(.05,8),(.158,32),(.33,24),(.45,0),(T+.06,0),(T+.158,28),(T+.30,22),(T+.40,6),(2*T+.07,4),(2*T+.158,30),(2*T+.225,42),(2*T+.27,10),(2*T+.30,0),(3*T+.10,0),(3*T+.17,34),(3*T+.34,16),(3*T+.42,0),(4*T,0))
    L.step(T-.075,T+.040,.100,.215,6,h=.03);R.step(T-.02,T+.075,-.145,-.115,-36,h=.03);L.step(T+.062,T+.156,.150,.480,12,h=.06,heel=14);L.step(2*T-.06,2*T+.05,.120,.235,8,h=.035)
    L.heel((0,0),(2*T+.07,0),(2*T+.17,26),(2*T+.25,36),(3*T+.0,30),(3*T+.09,0),(4*T,0))
    a,b=2*T+.255,3*T+.075;L.spin(a,b,yaw);R.spin(a+.01,b-.005,yaw,about=(.09,.22),h=.15,heel=34)
    L.step(3*T+.070,3*T+.156,.125,.490,F+4,h=.05,heel=8);R.step(3*T+.062,3*T+.135,-.130,-.180,F-24,h=.03);L.step(3*T+.325,3*T+.455,*FL[:2],F+FL[2],h=.05);R.step(3*T+.400,3*T+.505,*FR[:2],F+FR[2],h=.035)
    return m
def run(T_=.59):
    """low and long under the cape: the arms stay close and trail a little, so the cape streams free"""
    m=new(c,T_,cyc=True);k=.90;PT=[-4,0,0,9,40,72,62,38,18,2,-13,-9,-4];SW=[(.33,.0,.360,-.594),(.45,.0,.495,-.396),(.55,.0,.500,-.108),(.65,.0,.450,.165),(.76,.0,.372,.400),(.87,.0,.243,.498),(.945,.0,.150,.476)];m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.058,yaw=2,swing=SW,pit=PT),RunLeg(c,'L',T_,V,.5,z0=.395,x=.058,yaw=2,swing=SW,pit=PT)));N=12
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;a=np.cos(w-.18);b=np.cos(w-.18+np.pi)
        arm=lambda s,k,z:dict([('fp'+z,(k*(.245-.070*(.5+.5*s)),-.300+.090*s+.030*np.cos(2*(w-.18)),.010+.235*s)),('ft'+z,(10+8*s,0,-4,0)),('fist'+z,(30,42,18,22)),('e'+z,(.48,-.30,-.88))])
        m.key(p*T_,pel=(.010*np.sin(w),-.092-.032*np.cos(w2-2*2*np.pi*.10),-.030),pr=(10*np.cos(w-.25),15+1.5*np.cos(w2-1.2),3.0*np.sin(w-.1)),sp=(-19*np.cos(w-.42),10+2.0*np.cos(w2-1.9),-3.4*np.sin(w-.2)),hd=(-2*np.cos(w-.5),-2+1.5*np.cos(w2-2.4),1.5*np.sin(w-.3)),kL=2.,kR=2.,**arm(a,1,'L'),**arm(b,-1,'R'))
    return m
def idle(T_=3.2):
    """the upbeat breathes: a slow small figure of the right hand, the left hand answers half a beat later"""
    m=new(c,T_,cyc=True);N=12;d=lambda *a:np.array(a,float);P={k:np.array(v,float) for k,v in G.items()};z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        pose(m,i*T_/N,P,pel=P['pel']+d(.009*s1,-.011*br,.006*s1),pr=P['pr']+d(1.6*s1,.5*br,.8*s1),sp=P['sp']+d(-1.8*z(w,.4),-2.6*br,.7*s1),hd=P['hd']+d(1.4*z(w,.7),.8*br,0),shrug=1.2*br,
          fpR=P['fpR']+d(.022*z(w,.3),.026*br+.010*np.sin(2*w),.008*z(w,.9)),ftR=P['ftR']+d(6*z(w,.8),0,-8*br,0),fistR=P['fistR']+d(6*br,8*br,3*br,3*br),fpL=P['fpL']+d(.010*z(w,1.2),.020*br,-.010*z(w,.6)),ftL=P['ftL']+d(6*z(w,1.),0,-5*br,0),fistL=P['fistL']+d(-7*br,-9*br,-3*br,-3*br))
    feet(m);return m
CALM=dict(pel=(.022,-.014,.0),pr=(8,-1,2.6),sp=(-2,-1,-2.6),hd=(0,9,0),eR=(.72,-.55,-.42),eL=(.62,-.25,-.75),fpR=(-.085,-.215,.225),ftR=(-46,0,10,0),fistR=(40,52,28,30),fpL=(.225,-.400,.050),ftL=(6,0,0,0),fistL=(22,32,14,16),shrug=0,kL=5,kR=5)
def calm(T_=4.8):
    """hood low, listening: the right hand rests before the belt and beats two small bars, the left hangs under the cape"""
    m=new(c,T_,cyc=True);N=16;P={k:np.array(v,float) for k,v in CALM.items()};d=lambda *a:np.array(a,float)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);beat=np.cos(4*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        pose(m,i*T_/N,P,pel=P['pel']+d(.008*s1,-.005*b2,.004*np.sin(w-.5)),pr=P['pr']+d(1.6*s1,0,.6*s1),sp=P['sp']+d(-1.4*np.sin(w-.5),-1.8*b2,-.6*s1),hd=P['hd']+d(8*look,-2.4*b2+.8*beat,1.4*np.sin(w-.6)),shrug=1.3*b2,
          fpR=P['fpR']+d(.010*np.sin(2*w),.012*beat,.003*beat),ftR=P['ftR']+d(0,0,-7*beat,0),fpL=P['fpL']+d(.004*np.sin(w-.8),.008*b2,.012*np.sin(w-1.)),fistL=P['fistL']+d(5*b2,8*b2,3*b2,3*b2))
    m.foot('L',.105,.045,16);m.foot('R',-.105,.060,-16);return m
def Q():
    """the inner whirl: both hands stir the air into one point before the chest, hold it, and the gathered chord is let go at .345"""
    T_=.98;m=new(c,T_);K=m.key;g_(m,0)
    K(.070,pel=(-.012,-.080,-.050),pr=(-32,-5,-3),sp=(-20,-10,-3),hd=(4,1,0),fpR=(-.330,.210,.070),ftR=(-30,0,-20,0),fistR=OPEN,eR=(.95,-.15,-.20),fpL=(.305,-.140,.150),ftL=(-20,0,-20,0),fistL=OPEN,eL=(.90,-.30,-.30))
    K(.150,pel=(-.008,-.180,-.040),pr=(-28,7,-2),sp=(-18,12,-2),fpR=(-.150,.150,.330),ftR=(10,0,-20,0),fistR=(26,36,16,18),fpL=(.140,-.230,.290),ftL=(20,0,-10,0),fistL=(26,36,16,18))
    K(.230,pel=(-.010,-.265,-.060),pr=(-38,11,-3),sp=(-26,14,-3),hd=(4,8,0),fpR=(-.080,-.120,.215),ftR=(40,0,0,0),fistR=GRIP,eR=(.80,-.50,-.35),fpL=(.080,-.080,.230),ftL=(40,0,-10,0),fistL=GRIP,eL=(.80,-.50,-.35),shrug=1.4)
    K(.290,pel=(-.008,-.270,-.020),pr=(-38,11,-3),sp=(-27,14,-3),fpR=(-.075,-.115,.205),fpL=(.075,-.085,.215))
    K(.345,pel=(.018,-.255,.290),pr=(6,8,1),sp=(12,6,1),hd=(0,1,0),fpR=(-.110,.050,.390),ftR=PALM(-4,-46),fistR=FLAT,eR=(.88,-.45,-.05),fpL=(.110,.030,.390),ftL=PALM(-4,-46),fistL=FLAT,eL=(.88,-.45,-.05),shrug=1)
    K(.420,pel=(.020,-.240,.305),pr=(6,2,1),sp=(10,-12,1),hd=(0,-7,0),fpR=(-.330,.150,.200),fpL=(.330,.120,.200),fistR=OPEN,fistL=OPEN);K(.580,pel=(.018,-.225,.275),pr=(4,2,1),sp=(8,-9,1),fpR=(-.345,.120,.160),fpL=(.350,.080,.160),shrug=0)
    K(.780,pel=(.002,-.070,.050),pr=(-12,0,0),sp=(0,-2,0),hd=(3,3,0),fpR=(-.180,.050,.300),ftR=(-14,0,-18,0),fistR=BATON,fpL=(.240,-.150,.210),ftL=(-28,0,-18,0),fistL=SOFT,eL=(.78,-.45,-.40))
    g_(m,T_);L,R=feet(m);L.step(.255,.343,.130,.720,4,h=.075,heel=14);R.pivot(.27,.36,-14);R.heel((0,0),(.215,4),(.27,4),(.345,38),(.58,34),(.72,12),(.79,0),(T_,0));L.step(.64,.80,*FL,h=.06);R.step(.80,.92,*FR,h=.03);return m
def W_():
    """the divergence: gathered low at the left hip, then one single line torn open from there to high on the right; the left hand falls away behind: .14"""
    T_=.92;m=new(c,T_);K=m.key;g_(m,0)
    K(.075,pel=(-.012,-.265,-.010),pr=(8,18,3),sp=(32,20,5),hd=(-2,2,0),fpR=(.165,-.235,.235),ftR=(24,0,-6,0),fistR=GRIP,eR=(.80,-.50,.35),fpL=(.215,-.200,.215),ftL=(10,0,-10,0),fistL=SOFT,eL=(.80,-.45,-.40),shrug=.6)
    K(.108,fpR=(.070,-.130,.350))
    K(.140,pel=(.012,-.160,.110),pr=(-16,3,-2),sp=(-8,0,-3),hd=(0,1,0),fpR=(-.070,.020,.402),ftR=(-10,0,-10,0),fistR=POINT,eR=(.90,-.40,-.05),fpL=(.265,-.250,.080),ftL=(-10,0,-6,0),fistL=OPEN,eL=(.80,-.25,-.55))
    K(.200,pel=(.018,-.070,.130),pr=(-36,-7,-5),sp=(-30,-15,-7),hd=(4,-10,-3),fpR=(-.270,.320,.170),ftR=(-30,0,-6,0),eR=(.98,-.05,-.05),fpL=(.330,-.260,-.080),shrug=1.5);K(.260,pel=(.020,-.050,.135),pr=(-37,-8,-5),sp=(-31,-18,-7),hd=(5,-13,-3),fpR=(-.280,.385,.030),ftR=(-40,0,0,0),fistR=OPEN,fpL=(.340,-.250,-.150))
    K(.480,pel=(.016,-.060,.115),pr=(-35,-7,-5),sp=(-28,-16,-6),hd=(6,-10,-2),fpR=(-.285,.370,.040),fpL=(.340,-.260,-.130),shrug=1)
    K(.700,pel=(.0,-.050,.010),pr=(-22,-1,-1),sp=(-8,-3,-1),hd=(4,3,0),fpR=(-.225,.110,.240),ftR=(-22,0,-14,0),fistR=BATON,eR=(.88,-.45,-.10),fpL=(.262,-.250,.090),ftL=(-30,0,-14,0),fistL=SOFT,eL=(.76,-.42,-.50),shrug=0)
    g_(m,T_);L,R=feet(m);L.step(.030,.138,.130,.500,8,h=.06,heel=14);R.pivot(.10,.22,-40);R.heel((0,0),(.07,0),(.14,22),(.30,28),(.52,16),(.64,0),(T_,0));L.step(.56,.70,*FL,h=.045);R.step(.70,.81,*FR,h=.03);return m
def E():
    """the eclipse: wrists crossed on the breast, the cape shut over the light, he is elsewhere; there both arms are thrown low and wide and the cape flies open: .19"""
    T_=.72;m=new(c,T_);K=m.key;g_(m,0)
    K(.055,pel=(-.005,-.160,.030),pr=(-14,16,-1),sp=(-5,18,-1),hd=(0,14,0),fpR=(.075,-.050,.215),ftR=(24,0,14,0),fistR=GRIP,eR=(.80,-.55,.25),fpL=(-.075,-.085,.200),ftL=(24,0,14,0),fistL=GRIP,eL=(.80,-.55,.25),shrug=1.6)
    K(.115,pel=(.0,-.255,.080),pr=(-22,28,-1),sp=(-12,28,-1),hd=(0,10,0),fpR=(.100,.030,.200),fpL=(-.100,-.010,.185))
    K(.150,pel=(.002,-.235,.085),pr=(-16,18,0),sp=(-8,18,0),hd=(0,8,0),fpR=(.092,-.010,.230),fpL=(-.092,-.050,.220))
    K(.190,pel=(.004,-.215,.105),pr=(2,4,0),sp=(4,0,0),hd=(0,0,0),fpR=(-.150,-.110,.345),ftR=PALM(10,-34),fistR=OPEN,eR=(.90,-.42,.0),fpL=(.150,-.120,.345),ftL=PALM(10,-34),fistL=OPEN,eL=(.90,-.42,.0))
    K(.245,pel=(.004,-.235,.120),pr=(6,-4,0),sp=(8,-20,0),hd=(-2,-6,0),fpR=(-.375,-.110,.075),ftR=PALM(14,-40),fistR=FLAT,eR=(.90,-.20,-.35),fpL=(.375,-.120,.075),ftL=PALM(14,-40),fistL=FLAT,eL=(.90,-.20,-.35),shrug=0)
    K(.330,pel=(.004,-.190,.090),pr=(4,-8,0),sp=(6,-28,0),hd=(-2,-14,0),fpR=(-.375,.150,-.070),ftR=PALM(6,-30),fpL=(.375,.140,-.070),ftL=PALM(6,-30),shrug=1.5);K(.480,pel=(.0,-.150,.020),pr=(-12,-3,0),sp=(-1,-11,0),hd=(2,-3,0),fpR=(-.320,-.090,.100),ftR=PALM(6,-26),fpL=(.325,-.190,.085),ftL=PALM(6,-26),fistR=OPEN,fistL=OPEN)
    g_(m,T_);L,R=feet(m);L.step(.02,.115,.150,.480,8,h=.08,heel=16);R.step(.015,.10,-.170,-.360,-26,h=.06,heel=40);R.heel((0,0),(.015,0),(.10,46),(.18,40),(.255,18),(.36,6),(.42,0),(T_,0));R.pivot(.2,.3,-24);R.step(.420,.530,*FR,h=.04);L.step(.520,.645,*FL,h=.045);return m
def R_():
    """the last movement: he rises with the whole orchestra in both hands, circles it once overhead, and brings the final beat down through the floor"""
    T_=1.48;m=new(c,T_);K=m.key;g_(m,0)
    K(.110,pel=(-.004,-.150,.0),pr=(-10,11,0),sp=(-2,16,0),hd=(0,12,0),fpR=(-.140,-.280,.230),ftR=(-60,0,0,0),fistR=SOFT,eR=(.85,-.40,-.25),fpL=(.150,-.290,.220),ftL=(-60,0,0,0),fistL=SOFT,eL=(.85,-.40,-.25))
    K(.250,pel=(.0,.030,.0),pr=(-6,-3,0),sp=(0,-10,0),hd=(0,-10,0),fpR=(-.260,.130,.270),ftR=(-60,0,-20,0),fistR=OPEN,fpL=(.260,.130,.270),ftL=(-60,0,-20,0),fistL=OPEN,eR=(.95,-.20,.0),eL=(.95,-.20,.0),shrug=1)
    K(.390,pel=(.0,.135,-.015),pr=(-3,-9,0),sp=(0,-18,0),hd=(0,-18,0),fpR=(-.235,.345,.090),ftR=(-40,0,-30,0),fpL=(.235,.345,.090),ftL=(-40,0,-30,0),eR=(.98,.05,.05),eL=(.98,.05,.05),shrug=3)
    K(.470,pel=(.0,.142,-.010),pr=(-12,-8,-2),sp=(-14,-14,-2),hd=(0,-12,0),fpR=(-.170,.370,.080),fistR=BATON,ftR=(-20,0,-20,0),fpL=(.190,.300,.200))
    K(.550,pel=(.0,-.120,.110),pr=(8,14,0),sp=(12,20,0),hd=(0,12,0),fpR=(-.030,-.060,.400),ftR=(0,0,-6,0),fistR=POINT,fpL=(.260,.040,.140),ftL=(-20,0,-10,0),fistL=OPEN,eR=(.85,-.50,.0),eL=(.92,-.10,-.35),shrug=.5)
    K(.605,pel=(.0,-.300,.115),pr=(10,21,0),sp=(16,28,0),hd=(0,20,0),fpR=(-.020,-.300,.300),ftR=(0,0,10,0),fpL=(.300,.060,-.080),eL=(.88,.05,-.50))
    K(.700,pel=(.0,-.285,.105),pr=(9,19,0),sp=(15,25,0),hd=(0,12,0),fpR=(-.030,-.280,.310),fpL=(.310,.090,-.095));K(.930,pel=(.0,-.280,.100),pr=(8,18,0),sp=(14,23,0),hd=(0,5,0),fpR=(-.035,-.270,.310),fistR=GRIP,fpL=(.305,.070,-.085))
    K(1.190,pel=(-.004,-.115,.030),pr=(-10,5,0),sp=(2,6,0),hd=(2,4,0),fpR=(-.120,-.030,.330),ftR=(-10,0,-10,0),fistR=BATON,fpL=(.270,-.140,.100),ftL=(-28,0,-14,0),fistL=SOFT,eR=(.84,-.50,-.10),eL=(.78,-.40,-.45))
    g_(m,T_);L,R=feet(m);hop=lambda f,a,b,x,z,y:f.step(a,b,x,z,y,h=.205,heel=30,land=8);hop(L,.205,.560,.130,.330,8);hop(R,.195,.552,-.140,-.215,-30)
    R.heel((0,0),(.11,0),(.19,18),(.22,0),(.552,0),(.61,46),(.93,44),(1.10,12),(1.18,0),(T_,0));L.heel((0,0),(.11,0),(.20,14),(.23,0),(T_,0));L.step(1.10,1.24,*FL,h=.045);R.step(1.24,1.37,*FR,h=.035);return m
def Dash():
    T_=.46;m=new(c,T_);K=m.key;g_(m,0)
    K(.055,pel=(.0,-.150,.050),pr=(-20,17,-3),sp=(-8,12,-2),hd=(0,-4,0),fpR=(-.150,-.120,.200),ftR=(10,0,0,0),fistR=BATON,eR=(.75,-.40,-.50),fpL=(.260,-.240,-.080),ftL=(-10,0,0,0),eL=(.6,-.2,-.75))
    K(.150,pel=(.0,-.190,.090),pr=(-18,23,-3),sp=(-8,15,-2),hd=(0,-10,0),fpR=(-.130,-.130,.215),fpL=(.270,-.230,-.140));K(.270,pel=(-.005,-.105,-.010),pr=(-20,4,-2),sp=(-6,3,-1),hd=(3,2,0),fpR=(-.160,-.010,.270),ftR=(-14,0,-12,0),fpL=(.255,-.230,.080),ftL=(-24,0,-10,0),eR=(.82,-.50,-.18),eL=(.7,-.4,-.5))
    g_(m,T_);L,R=feet(m);L.step(.02,.115,.120,.400,8,h=.06);R.step(.03,.14,-.120,-.300,-24,h=.045,heel=30);R.step(.22,.33,*FR,h=.04);L.step(.30,.42,*FL,h=.04);return m
def Guard():
    """silence is commanded: the left palm up before the face, the right hand holding the beat back behind it"""
    T_=1.6;m=new(c,T_,cyc=True)
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);pose(m,i*T_/6,G,pel=(-.004+.004*np.sin(w),-.125-.006*b,-.035),pr=(-30,6,0),sp=(-12,7-1.5*b,0),hd=(8,8,0),fpL=(.060,.105+.005*b,.350),ftL=PALM(0,-50),fistL=(0,4,-2,0),eL=(.92,-.38,.0),fpR=(-.150,-.050+.004*b,.215),ftR=(10,0,-10,0),fistR=GRIP,eR=(.85,-.40,-.30),shrug=1.5)
    m.foot('L',.115,.240,8);m.foot('R',-.140,-.190,-36);return m
def Death():
    """the baton hand falls first; then the knees, one after the other. the arms open for a last bow and he goes down with it: flat on his chest, both arms spread, the hood over his face"""
    from fallkit import Fall
    T_=2.4;m=new(c,T_);K=m.key;g_(m,0);F_=Fall(c)
    K(.105,pel=(.0,-.045,-.11),pr=(-18,-9,3),sp=(6,-16,4),hd=(8,-16,4),fpR=(-.270,.060,.220),fpL=(.330,-.080,.140),fistR=OPEN,fistL=OPEN,shrug=2)
    K(.270,pel=(.0,-.200,-.05),pr=(-12,8,-2),sp=(2,13,-3),hd=(2,13,-2),fpR=(-.150,-.230,.250),ftR=(20,0,0,0),fistR=SOFT,fpL=(.100,-.130,.270),ftL=(20,0,0,0),eR=(.8,-.5,-.1),shrug=1)
    F_.go(K,T_,yaw=(-8,-6),roll=(2,-6),spy=(2,-2),spr=(2,-3),hd=[(0,16,2),(0,24,3),(-2,40,2),(-4,58,0),(-6,76,-2),(-8,88,-2),(-8,85,-2),(-8,88,-2),(-8,88,-2)],more={
     0:dict(fpR=(-.23,-.27,.22),fpL=(.17,-.24,.25)),1:dict(fpR=(-.31,-.24,.20),ftR=(0,0,-10,0),fpL=(.28,-.26,.19),ftL=(0,0,-10,0),fistR=OPEN,fistL=OPEN),
     2:dict(fpR=(-.42,-.06,.20),fpL=(.40,-.10,.18),eR=(.9,-.3,-.4),eL=(.9,-.3,-.4)),3:dict(fpR=(-.46,.10,.22),fpL=(.45,.02,.21)),5:dict(fistR=(0,14,6,10),fistL=(2,16,6,10),shrug=0),8:dict(fistR=(2,18,8,12),fistL=(4,20,8,12))})
    F_.palm(m,'R',.74,.92,-.50,1.20,-34,pitch=12,slide=(-.02,.05,1.06));F_.palm(m,'L',.72,.89,.52,.98,42,pitch=12,slide=(.03,.05,1.04))
    L,R=feet(m);F_.feet(m,L,R,first='L',xL=.105,xR=-.105);return m
ALL=dict(chain=chain,run=run,idle=idle,calm=calm,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death)
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]
META=dict(stroke=T,hit=HIT,strokes=4,hands=['R','L','B','R'],
 casts=dict(Q=[['B',.345]],W=[['R',.14]],E=[['B',.19]],R=[['B',.47],['R',.605]]))   # hands: which hand throws each chord. casts: when each spell leaves the hand (the fingertip light peaks there)
LEGACY=dict(attack='Attack_EgoCast')
_R={}
def ready(n):
    if n not in _R:_R[n]=fin(ALL[n](),40 if n in('run','chain') else 30)
    return _R[n]
if __name__=='__main__':
    n=sys.argv[1];m=ALL[n]();m.build();ts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else np.arange(8)*m.T/8;print(n,m.T,check(m))
    vs=[(45,30),(-50,12)] if len(sys.argv)<4 else [tuple(float(y) for y in v.split(':')) for v in sys.argv[3].split(',')]
    strip(H,m,ts,vs,'/tmp/w/s/a.jpg',W=int(2000/len(ts)),H=int(2000/len(ts)*1.6),h=1.95,c=(0,.88,.05))
