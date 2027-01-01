# Seoha: time mage. bare hands; the body leads, the hand arrives last and stops dead.
from cast import *
H=Hero('seoha','/tmp/w/rig/seoha-clean.npz');c=H.c
T=.51;HIT=.16;F=360
FL,FR=(.105,.17,10),(-.135,-.13,-34)
OPEN=(8,14,4,6);SOFT=(16,24,10,12);FLAT=(-4,2,-4,0);CLAW=(22,34,14,16)
from ctrl import ypr
_new=new
def new(c,T,cyc=False):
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
PALM=lambda tw=0,p=-48,r=0:(tw,0,p,r)        # palm shown to the target
# ready: weight on the back leg, right palm raised in front of the chest, left hand low and open behind
G=dict(pel=(-.015,-.045,-.03),pr=(-24,0,-1),sp=(-6,2,-1),hd=(3,3,0),eR=(.75,-.65,-.15),eL=(.75,-.45,-.45),fpR=(-.13,-.045,.285),ftR=(0,0,-30,0),fistR=(10,16,6,8),fpL=(.27,-.30,.04),ftL=(-10,0,-8,0),fistL=(14,20,8,10),shrug=0,kL=6,kR=8)
def g_(m,t,yaw=0,**o):
    q={k:np.array(v,float) for k,v in G.items()};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];pose(m,t,q,**o)
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def chain():
    m=new(c,T*4,cyc=True);m.smooth=False;m.lead=LEAD;m.wrap=F;K=lambda i,t,**k:m.key(i*T+t,**k)
    g_(m,0)
    # 1 right palm: the arm is cocked behind the ear while the left hand takes aim, then the whole body falls into a long lunge and the back arm answers (R2574)
    K(0,.070,pel=(-.045,-.075,-.115),pr=(-54,-6,-6),sp=(-30,-15,-6),hd=(4,6,0),wR=(-.14,.14,-.32),ftR=(20,0,-30,0),fistR=CLAW,eR=(.75,-.20,-.70),ftL=PALM(0,-40),fistL=OPEN,eL=(.75,-.65,-.1));K(0,.052,wL=(.02,.04,.51),at=((-46,-4,-5),(-26,-10,-5)));K(0,.100,wL=(.17,-.13,.36),at=((-28,2,-2),(-8,-2,-2)));K(0,.145,eL=(.45,-.10,-.90),wL=(.31,-.25,.05),at=((10,13,0),(18,14,2)))
    K(0,.158,pel=(.022,-.175,.205),pr=(22,12,1),sp=(30,11,3),hd=(0,9,0),wR=(-.06,.02,.53),ftR=PALM(-6),fistR=FLAT,eR=(.7,-.7,-.1),shrug=1);K(0,.195,wL=(.30,-.09,-.33),at=((24,15,1),(32,14,3)),ftL=(-10,0,-10,0),fistL=SOFT);K(0,.245,eL=(.55,.75,-.35),wL=(.24,.09,-.49),at=((26,16,1),(34,14,3)))
    K(0,.215,pel=(.026,-.188,.225),pr=(26,14,1),sp=(34,12,3),wR=(-.06,.01,.54));K(0,.330,pel=(.018,-.145,.165),pr=(16,11,1),sp=(22,11,2),hd=(0,4,0),wR=(-.08,-.02,.46),ftR=PALM(-6,-50),fistR=OPEN,wL=(.38,-.10,-.26),shrug=0);K(0,.400,wL=(.32,-.33,-.03),eL=(.45,-.10,-.90),at=((4,9,0),(8,9,2)))
    # 2 the front foot is drawn in and both hands gather low at the right hip; then the left arm is swept open at shoulder height with the whole body behind it (R2574)
    K(1,-.060,pel=(-.005,-.130,.088),pr=(0,6,0),sp=(2,6,1),hd=(0,4,0),fpL=(.08,-.27,.20),ftL=(20,0,0,0),fistL=SOFT,eL=(.6,-.7,.1),fpR=(-.20,-.08,.26),ftR=(0,0,-20,0),eR=(.75,-.6,-.2))
    K(1,.055,pel=(-.040,-.280,-.085),pr=(-50,12,4),sp=(-36,17,5),hd=(4,0,0),wL=(-.27,-.25,.06),ftL=(35,0,0,0),fistL=CLAW,wR=(-.12,.00,-.46),ftR=(0,0,-10,0),eR=(.35,.75,-.55))
    K(1,.112,pr=(-34,9,0),sp=(-18,10,0),wL=(-.20,-.12,.34))
    K(1,.158,pel=(.024,-.222,.170),pr=(-6,8,-4),sp=(8,6,-7),hd=(0,4,0),wL=(.040,.02,.50),ftL=PALM(-10,-50),fistL=FLAT,eL=(.8,-.5,-.1),wR=(-.32,.05,-.38),ftR=(-10,0,-10,0),fistR=SOFT,eR=(.40,.85,-.30),shrug=1)
    K(1,.230,pel=(.060,-.030,.225),pr=(20,-1,-6),sp=(28,-10,-10),wL=(.39,.10,.25));K(1,.290,wL=(.46,.10,-.02),fistL=OPEN);K(1,.345,pel=(.030,-.080,.130),pr=(12,4,-1),sp=(18,2,-3),hd=(0,3,0),wL=(.42,-.02,.06),ftL=(-10,0,-30,0),wR=(-.32,-.12,-.26),eR=(.45,.55,-.70),shrug=0)
    # 3 low, then the right hand cuts upward and the heels leave the floor
    K(2,-.045,pel=(-.010,-.120,.020),pr=(-26,6,-1),sp=(-4,8,-2),hd=(2,3,0),fpL=(.20,-.08,.30),fpR=(-.28,-.34,.02))
    K(2,.070,pel=(-.020,-.235,-.010),pr=(-36,14,-4),sp=(-22,18,-6),hd=(4,-6,0),fpR=(-.22,-.385,.10),ftR=(-20,0,0,0),fistR=CLAW,eR=(.8,-.4,-.4),fpL=(.09,-.06,.36),ftL=PALM(0,-40),eL=(.75,-.6,-.1))
    K(2,.118,fpR=(-.13,-.18,.335))
    K(2,.158,pel=(.020,-.040,.085),pr=(6,0,3),sp=(14,-4,4),hd=(0,-2,0),fpR=(-.055,.085,.385),ftR=PALM(0,-30),fistR=FLAT,eR=(.85,-.4,-.1),fpL=(.28,-.20,.0),ftL=(-10,0,-10,0),fistL=SOFT,eL=(.7,-.3,-.7),shrug=1.5)
    K(2,.225,pel=(.030,.012,.085),pr=(24,-3,5),sp=(22,-10,6),hd=(8,-6,0),fpR=(-.130,.300,.215),ftR=PALM(0,-20),fistR=OPEN,fpL=(.31,-.20,-.06))
    # 4 the uppercut carries her off the floor: the turn is done in the air, arms open like a dial; she comes down coiled and both palms leave with the stamp
    K(2,.330,pel=(.050,.100,.110),pr=(96,-2,3),sp=(26,-6,3),hd=(128,2,0),fpR=(-.345,.105,.09),ftR=(-20,0,-20,0),eR=(.9,-.2,-.35),fpL=(.33,-.06,.06),eL=(.9,-.25,-.3),fistL=OPEN,shrug=0)
    K(2,.430,pel=(.055,.105,.130),pr=(218,0,2),sp=(18,-2,2),hd=(262,3,0),fpR=(-.345,.09,.08),fpL=(.33,.03,.09))
    K(3,.030,pel=(.040,-.060,.100),pr=(318,8,0),sp=(6,12,0),hd=(352,4,0),fpR=(-.19,-.16,.14),ftR=(20,0,-20,0),fistR=CLAW,eR=(.7,-.4,-.7),fpL=(.19,-.16,.14),ftL=(20,0,-20,0),fistL=CLAW,eL=(.7,-.4,-.7))
    K(3,.086,pel=(.020,-.170,-.010),pr=(350,-3,0),sp=(-4,-6,0),hd=(F,6,0),fpR=(-.175,-.08,.130),fpL=(.175,-.08,.130))
    K(3,.158,pel=(.0,-.212,.256),pr=(F-6,16,0),sp=(0,18,0),hd=(F,-1,0),fpR=(-.062,.150,.275),ftR=PALM(-4,-50),fistR=FLAT,eR=(.85,-.5,.0),fpL=(.062,.150,.275),ftL=PALM(-4,-50),fistL=FLAT,eL=(.85,-.5,.0),shrug=1.5)
    K(3,.215,pel=(.0,-.285,.295),pr=(F-6,18,0),sp=(0,21,0),fpR=(-.055,.190,.255),fpL=(.055,.190,.255));K(3,.310,pel=(-.004,-.235,.235),pr=(F-10,14,0),sp=(-1,15,0),hd=(F+1,5,0),fpR=(-.09,.05,.32),ftR=PALM(-4,-44),fistR=OPEN,fpL=(.12,.02,.29),ftL=PALM(-4,-40),fistL=OPEN,shrug=0)
    K(3,.430,pel=(-.010,-.090,.050),pr=(F-19,3,-.5),sp=(-4,4,0),fpL=(.22,-.21,.17),ftL=(-10,0,-20,0),eL=(.75,-.5,-.4),eR=(.75,-.6,-.15),fpR=(-.12,-.045,.31))
    for t in(0.,):m.key(t,kL=6,kR=8)
    m.key(2*T+.3,kL=4,kR=4);m.key(3*T+.16,kL=8,kR=10)
    yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0]);L,R=feet(m)
    L.step(.035,.155,.115,.500,6,h=.13,heel=16);R.pivot(.08,.20,-22);R.heel((0,0),(.07,0),(.158,34),(.33,26),(.45,0),(T+.06,0),(T+.158,30),(T+.30,24),(T+.40,8),(2*T+.07,6),(2*T+.158,34),(2*T+.225,44),(2*T+.27,10),(2*T+.30,0),(3*T+.10,0),(3*T+.17,30),(3*T+.34,14),(3*T+.42,0),(4*T,0))
    L.step(T-.075,T+.040,.095,.215,4,h=.03);R.step(T-.02,T+.075,-.150,-.120,-40,h=.03);L.step(T+.062,T+.156,.150,.470,14,h=.06,heel=14);L.step(2*T-.06,2*T+.05,.115,.250,8,h=.035)
    L.heel((0,0),(2*T+.07,0),(2*T+.17,22),(2*T+.25,34),(3*T+.0,30),(3*T+.09,0),(4*T,0))
    a,b=2*T+.235,3*T+.060;L.spin(a+.02,b,yaw,about=(.05,.13),h=.20,heel=34,to=(.115,.230));R.spin(a,b-.010,yaw,about=(.05,.13),h=.27,heel=44,to=(-.150,-.120))
    L.step(3*T+.076,3*T+.156,.125,.560,F+4,h=.075,heel=10);R.pivot(3*T+.080,3*T+.160,F-26);L.step(3*T+.325,3*T+.455,*FL[:2],F+FL[2],h=.05);R.step(3*T+.400,3*T+.505,*FR[:2],F+FR[2],h=.035)
    return m
def run(T_=.59):
    m=new(c,T_,cyc=True);k=.88;m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.060,yaw=2,k=k),RunLeg(c,'L',T_,V,.5,z0=.395,x=.060,yaw=2,k=k)));N=12
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;a=np.cos(w-.18);b=np.cos(w-.18+np.pi)
        arm=lambda s,k,z:dict([('fp'+z,(k*(.235-.085*(.5+.5*s)),-.275+.105*s+.035*np.cos(2*(w-.18)),.06+.25*s)),('ft'+z,(12+10*s,0,-6,0)),('fist'+z,(24,34,14,18)),('e'+z,(.42,-.35,-.9))])
        m.key(p*T_,pel=(.010*np.sin(w),-.085-.032*np.cos(w2-2*2*np.pi*.10),-.030),pr=(10*np.cos(w-.25),12+1.5*np.cos(w2-1.2),3.2*np.sin(w-.1)),sp=(-20*np.cos(w-.42),9+2.0*np.cos(w2-1.9),-3.6*np.sin(w-.2)),hd=(-2*np.cos(w-.5),1+1.5*np.cos(w2-2.4),1.5*np.sin(w-.3)),kL=2.,kR=2.,**arm(a,1,'L'),**arm(b,-1,'R'))
    return m
def idle(T_=3.2):
    m=new(c,T_,cyc=True);N=10;d=lambda *a:np.array(a,float);P={k:np.array(v,float) for k,v in G.items()};z=lambda f,o:np.sin(f-o)+np.sin(o)     # every wave is 0 at the seam
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        pose(m,i*T_/N,P,pel=P['pel']+d(.010*s1,-.012*br,.006*s1),pr=P['pr']+d(1.6*s1,.6*br,.8*s1),sp=P['sp']+d(-1.8*z(w,.4),-2.4*br,.7*s1),hd=P['hd']+d(1.4*z(w,.7),.8*br,0),shrug=1.2*br,
          fpR=P['fpR']+d(.006*z(w,.5),.016*br,.008*z(w,.9)),ftR=P['ftR']+d(5*z(w,.8),0,-7*br,0),fistR=P['fistR']+d(7*br,9*br,4*br,4*br),fpL=P['fpL']+d(.005*z(w,.9),.014*br,-.012*z(w,.6)),ftL=P['ftL']+d(4*z(w,1.),0,4*br,0),fistL=P['fistL']+d(5*br,8*br,3*br,3*br))
    feet(m);return m
CALM=dict(pel=(-.030,-.018,.0),pr=(-10,0,-3.5),sp=(2,-2,3.5),hd=(0,3,1),eR=(.95,-.1,-.45),eL=(.6,-.3,-.8),fpR=(-.200,-.330,.085),ftR=(-50,0,20,0),fistR=(34,40,18,14),fpL=(.235,-.400,.045),ftL=(6,0,0,0),fistL=(18,28,12,14),shrug=0,kL=5,kR=5)
def calm(T_=4.8):
    m=new(c,T_,cyc=True);N=16;P={k:np.array(v,float) for k,v in CALM.items()};d=lambda *a:np.array(a,float)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        pose(m,i*T_/N,P,pel=P['pel']+d(.008*s1,-.006*b2,.004*np.sin(w-.5)),pr=P['pr']+d(1.6*s1,0,.6*s1),sp=P['sp']+d(-1.4*np.sin(w-.5),-1.8*b2,-.6*s1),hd=P['hd']+d(10*look,-1.2*b2,1.4*np.sin(w-.6)),shrug=1.3*b2,
          fpR=P['fpR']+d(-.003*b2,.006*b2,0),fpL=P['fpL']+d(.004*np.sin(w-.8),.008*b2,.012*np.sin(w-1.)),fistL=P['fistL']+d(5*b2,8*b2,3*b2,3*b2))
    m.foot('L',.120,.120,16);m.foot('R',-.090,-.020,-14);return m
def Q():
    """three piercing shots: right, left, then the whole body behind the right hand"""
    T_=.92;m=new(c,T_);K=m.key;g_(m,0)
    K(.045,pel=(-.03,-.09,-.06),pr=(-38,3,-3),sp=(-22,4,-3),hd=(4,4,0),fpR=(-.19,-.10,.130),ftR=(0,0,-10,0),fistR=FLAT,eR=(.7,-.4,-.6),fpL=(.10,-.08,.33),ftL=PALM(0,-20),fistL=FLAT)
    K(.110,pel=(.0,-.10,.06),pr=(6,5,0),sp=(20,6,1),fpR=(-.03,.01,.400),ftR=(0,0,-6,0),ftL=(0,0,-6,0),eR=(.75,-.65,-.1),shrug=1);K(.140,fpL=(.165,-.12,.150),eL=(.7,-.4,-.55))
    K(.215,pel=(.0,-.11,.09),pr=(-26,5,0),sp=(-16,7,-1),hd=(0,4,0),fpL=(.03,.01,.400),eL=(.75,-.65,-.1))
    K(.275,pel=(-.02,-.19,.04),pr=(-52,4,-4),sp=(-32,2,-5),fpR=(-.190,-.07,.115),eR=(.65,-.3,-.7),fpL=(.06,-.01,.375))
    K(.345,pel=(.03,-.290,.300),pr=(24,13,3),sp=(26,14,3),hd=(0,6,0),fpR=(-.005,.015,.408),fistR=FLAT,eR=(.75,-.65,-.05),shrug=1.5);K(.420,fpL=(.31,-.10,-.10),ftL=(-10,0,-10,0),fistL=OPEN,eL=(.75,-.1,-.65))
    K(.400,pel=(.03,-.305,.320),pr=(26,14,3),sp=(29,15,3));K(.560,pel=(.028,-.285,.290),pr=(22,12,3),sp=(25,12,3),hd=(0,5,0),fpR=(-.015,.005,.400),fpL=(.30,-.14,-.10),shrug=.5)
    K(.740,pel=(.0,-.11,.06),pr=(-10,5,0),sp=(4,5,0),hd=(2,4,0),fpR=(-.10,-.05,.33),ftR=(0,0,-20,0),fistR=OPEN,fpL=(.29,-.27,.0),shrug=0)
    g_(m,T_);L,R=feet(m);L.step(.050,.115,.115,.300,6,h=.035);L.step(.255,.345,.130,.760,4,h=.07,heel=14);R.pivot(.27,.36,-14);R.heel((0,0),(.05,0),(.11,16),(.215,8),(.27,4),(.345,42),(.56,40),(.70,14),(.76,0),(T_,0));L.step(.60,.76,*FL,h=.06);R.step(.755,.875,*FR,h=.035);return m
def W_():
    """the closed hour is pulled apart: she folds down over it, both hands locked at the heart, and bursts up tearing it open; the weight lands in a wide low stance, both palms still holding the two halves away"""
    T_=.98;m=new(c,T_);K=m.key;g_(m,0)
    K(.070,pel=(-.01,-.225,-.02),pr=(-18,20,0),sp=(-6,24,0),hd=(0,20,0),fpR=(.060,-.12,.265),ftR=(20,0,-20,0),fistR=CLAW,eR=(.85,-.4,.2),fpL=(-.050,-.16,.240),ftL=(20,0,-20,0),fistL=CLAW,eL=(.85,-.4,.2),shrug=1)
    K(.115,pel=(-.01,-.290,-.03),pr=(-16,24,0),sp=(-4,28,0),hd=(0,22,0),fpR=(.080,-.12,.250),fpL=(-.070,-.16,.232));K(.165,pel=(.0,-.150,.02),pr=(-9,6,0),sp=(-2,4,0),hd=(0,4,0),fpR=(-.17,.02,.300),fpL=(.17,.00,.290))
    K(.220,pel=(.0,-.030,.075),pr=(-4,-9,0),sp=(0,-22,0),hd=(0,-20,0),fpR=(-.375,.170,.09),ftR=PALM(0,-46),fistR=FLAT,eR=(.9,-.25,-.25),fpL=(.375,.170,.09),ftL=PALM(0,-46),fistL=FLAT,eL=(.9,-.25,-.25),shrug=2)
    K(.280,pel=(.0,-.040,.080),pr=(-3,-9,0),sp=(0,-24,0),hd=(0,-20,0),fpR=(-.385,.190,.03),fpL=(.385,.190,.03))
    K(.370,pel=(.0,-.215,.060),pr=(-3,4,0),sp=(0,2,0),hd=(0,6,0),fpR=(-.395,.020,.10),fpL=(.395,.020,.10),shrug=0);K(.420,pel=(.0,-.245,.055),pr=(-3,6,0),sp=(0,5,0),hd=(0,7,0),fpR=(-.395,.000,.11),fpL=(.395,.000,.11))
    K(.620,pel=(.0,-.225,.050),pr=(-4,5,0),sp=(0,3,0),hd=(0,5,0),fpR=(-.390,.000,.10),fpL=(.390,.000,.10),fistR=OPEN,fistL=OPEN)
    K(.800,pel=(-.008,-.085,-.005),pr=(-16,1,-1),sp=(-4,1,0),hd=(2,3,0),fpR=(-.24,-.05,.24),ftR=PALM(0,-36),eR=(.75,-.65,-.15),fpL=(.33,-.17,.07),ftL=(-8,0,-20,0),eL=(.75,-.45,-.45))
    g_(m,T_);L,R=feet(m);L.step(.130,.330,.215,.330,16,h=.075,heel=22);R.step(.140,.345,-.235,-.215,-40,h=.075,heel=24);L.heel((0,0),(.05,4),(.11,14),(.135,10),(.33,0),(T_,0));R.heel((0,0),(.05,8),(.11,24),(.14,18),(.345,14),(.42,10),(.66,20),(.76,0),(T_,0));L.step(.66,.80,*FL,h=.05);R.step(.78,.91,*FR,h=.045);return m
def E():
    """a slip through time: the body lies on the air, coat and hair behind, then the heel bites and the palm closes the moment"""
    T_=.66;m=new(c,T_);K=m.key;g_(m,0)
    K(.055,pel=(-.01,-.16,.03),pr=(-26,18,-2),sp=(-10,14,-2),hd=(0,-6,0),fpR=(-.24,-.25,.02),ftR=(-10,0,0,0),fistR=SOFT,eR=(.6,-.2,-.75),fpL=(.25,-.26,-.10),ftL=(-10,0,0,0),eL=(.6,-.2,-.75))
    K(.115,pel=(.0,-.225,.12),pr=(-22,32,-3),sp=(-8,20,-3),hd=(0,-20,0),fpR=(-.27,-.20,-.20),fpL=(.27,-.22,-.21));K(.175,pel=(.0,-.215,.10),pr=(-20,24,-3),sp=(-10,14,-3),hd=(0,-8,0),fpR=(-.27,-.19,-.10),fpL=(.27,-.22,-.16));K(.220,fpR=(-.20,-.13,.150),eR=(.7,-.4,-.5))
    K(.265,pel=(.01,-.175,.0),pr=(-2,-3,2),sp=(14,-1,3),hd=(0,3,0),fpR=(-.03,-.02,.392),ftR=PALM(-4),fistR=FLAT,eR=(.75,-.6,-.1),fpL=(.33,-.10,-.03),ftL=(-10,0,-20,0),fistL=OPEN,eL=(.8,-.3,-.5),shrug=1)
    K(.330,pel=(.01,-.160,-.02),pr=(0,-5,2),sp=(17,-2,3),fpR=(-.025,-.02,.398));K(.480,pel=(.0,-.112,.0),pr=(-14,0,0),sp=(4,1,0),hd=(2,3,0),fpR=(-.09,-.035,.34),ftR=PALM(0,-46),fistR=OPEN,fpL=(.30,-.23,.02),shrug=0)
    g_(m,T_);L,R=feet(m);L.step(.02,.115,.120,.520,4,h=.07,heel=16);R.step(.015,.10,-.125,-.400,-16,h=.05,heel=40);R.heel((0,0),(.015,0),(.10,50),(.18,44),(.27,16),(.33,4),(.38,0),(T_,0));R.pivot(.2,.3,-24);R.step(.345,.46,*FR,h=.045);L.step(.43,.55,*FL,h=.045);return m
def R_():
    """the first command: she rises off the floor with the hour in her hands and brings it down"""
    T_=1.38;m=new(c,T_);K=m.key;g_(m,0)
    K(.120,pel=(-.005,-.170,.0),pr=(-14,12,0),sp=(-3,16,0),hd=(0,12,0),fpR=(-.11,-.32,.20),ftR=(-60,0,10,0),fistR=CLAW,eR=(.8,-.4,-.3),fpL=(.13,-.33,.18),ftL=(-60,0,10,0),fistL=CLAW,eL=(.8,-.4,-.3))
    K(.270,pel=(.0,.045,.0),pr=(-6,-3,0),sp=(0,-9,0),hd=(0,-10,0),fpR=(-.20,.12,.29),ftR=(-60,0,-20,0),fistR=OPEN,fpL=(.20,.12,.29),ftL=(-60,0,-20,0),fistL=OPEN,eR=(.9,-.3,.0),eL=(.9,-.3,.0),shrug=1)
    K(.410,pel=(.0,.145,-.015),pr=(-3,-9,0),sp=(0,-17,0),hd=(0,-18,0),fpR=(-.19,.355,.10),ftR=(-40,0,-30,0),fpL=(.19,.355,.10),ftL=(-40,0,-30,0),eR=(.95,.0,.1),eL=(.95,.0,.1),shrug=3)
    K(.480,pel=(.0,.150,-.010),pr=(-2,-8,0),sp=(0,-15,0),hd=(0,-14,0),fpR=(-.15,.365,.14),fpL=(.15,.365,.14))
    K(.550,pel=(.0,-.125,.10),pr=(-2,15,0),sp=(0,21,0),hd=(0,14,0),fpR=(-.11,-.17,.36),ftR=PALM(-4,-50),fistR=FLAT,fpL=(.11,-.17,.36),ftL=PALM(-4,-50),fistL=FLAT,eR=(.85,-.45,-.1),eL=(.85,-.45,-.1),shrug=0)
    K(.610,pel=(.0,-.260,.095),pr=(-1,19,0),sp=(0,27,0),hd=(0,20,0),fpR=(-.17,-.27,.30),fpL=(.17,-.27,.30));K(.700,pel=(.0,-.245,.085),pr=(-1,17,0),sp=(0,24,0),hd=(0,13,0),fpR=(-.245,-.26,.24),ftR=PALM(-10,-46),fpL=(.245,-.26,.24),ftL=PALM(-10,-46))
    K(.900,pel=(.0,-.245,.085),pr=(-2,16,0),sp=(0,22,0),hd=(0,6,0),fpR=(-.265,-.25,.22),fpL=(.265,-.25,.22),fistR=OPEN,fistL=OPEN)
    K(1.120,pel=(-.008,-.110,.02),pr=(-14,6,0),sp=(-3,8,0),hd=(2,4,0),fpR=(-.17,-.10,.29),ftR=PALM(0,-36),fpL=(.28,-.28,.10),ftL=(-10,0,-14,0),eR=(.75,-.6,-.15),eL=(.75,-.45,-.4))
    g_(m,T_);L,R=feet(m);hop=lambda f,a,b,x,z,y:f.step(a,b,x,z,y,h=.215,heel=30,land=8);hop(L,.225,.560,.130,.300,8);hop(R,.215,.552,-.150,-.200,-30)
    R.heel((0,0),(.12,0),(.21,18),(.24,0),(.552,0),(.61,40),(.90,38),(1.05,12),(1.12,0),(T_,0));L.heel((0,0),(.12,0),(.22,14),(.25,0),(T_,0));L.step(1.03,1.17,*FL,h=.045);R.step(1.16,1.29,*FR,h=.035);return m
def Dash():
    T_=.46;m=new(c,T_);K=m.key;g_(m,0)
    K(.055,pel=(.0,-.15,.05),pr=(-24,17,-3),sp=(-8,12,-2),hd=(0,-6,0),fpR=(-.23,-.20,.0),ftR=(-10,0,0,0),fistR=SOFT,eR=(.6,-.25,-.7),fpL=(.26,-.24,-.12),eL=(.6,-.2,-.75))
    K(.150,pel=(.0,-.190,.09),pr=(-22,23,-3),sp=(-8,14,-2),hd=(0,-12,0),fpR=(-.24,-.18,-.08),fpL=(.26,-.22,-.16));K(.270,pel=(-.005,-.110,-.02),pr=(-24,4,-2),sp=(-6,4,-1),hd=(2,1,0),fpR=(-.17,-.08,.23),fistR=OPEN,ftR=(0,0,-24,0),fpL=(.28,-.26,.0),eR=(.75,-.6,-.2),eL=(.7,-.4,-.5))
    g_(m,T_);L,R=feet(m);L.step(.02,.115,.120,.400,8,h=.06);R.step(.03,.14,-.125,-.300,-24,h=.045,heel=30);R.step(.22,.33,*FR,h=.04);L.step(.30,.42,*FL,h=.04);return m
def Guard():
    """both palms hold the moment still in front of her"""
    T_=1.6;m=new(c,T_,cyc=True)
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);pose(m,i*T_/6,G,pel=(-.005+.004*np.sin(w),-.135-.006*b,-.045),pr=(-16,7,0),sp=(-4,8-1.5*b,0),hd=(2,8,0),fpR=(-.045,.075+.005*b,.335),ftR=PALM(0,-48),fistR=(2,6,0,2),eR=(.9,-.4,.0),fpL=(.095,-.060+.004*b,.325),ftL=PALM(0,-48),fistL=(2,6,0,2),eL=(.9,-.4,-.05),shrug=1.5)
    m.foot('L',.120,.250,8);m.foot('R',-.150,-.200,-36);return m
def Death():
    """struck back; one knee, then the other. her right hand still reaches out as if to hold the moment, then she goes down over the left arm: cheek on the ground, the right hand stretched ahead"""
    from fallkit import Fall
    T_=2.4;m=new(c,T_);K=m.key;g_(m,0);F_=Fall(c)
    K(.105,pel=(.0,-.045,-.11),pr=(-18,-9,3),sp=(6,-16,4),hd=(8,-18,4),fpR=(-.27,.02,.22),fpL=(.33,-.10,.14),fistR=CLAW,fistL=CLAW,shrug=2)
    K(.260,pel=(.0,-.190,-.05),pr=(-10,8,-2),sp=(4,12,-2),hd=(4,10,-2),fpR=(-.14,-.10,.30),ftR=(10,0,-20,0),fpL=(.24,-.24,.18),eR=(.8,-.5,-.1),shrug=1)
    F_.go(K,T_,yaw=(-4,12),roll=(0,7),spy=(6,2),spr=(0,3),hd=[(2,6,2),(4,14,3),(6,32,4),(8,52,4),(10,70,4),(12,84,4),(12,80,4),(12,84,4),(12,84,4)],more={
     0:dict(fpR=(-.09,.00,.38),ftR=PALM(-4,-44),fistR=OPEN,fpL=(.20,-.30,.22),ftL=(0,0,0,0),fistL=SOFT),1:dict(fpR=(-.07,.03,.41),eR=(.8,-.5,-.1),fpL=(.17,-.29,.25)),
     2:dict(fpR=(-.08,.09,.40),fpL=(.16,-.18,.30),fistL=OPEN),3:dict(fpR=(-.12,.20,.34),fpL=(.16,.02,.32),eL=(.95,-.2,-.1),eR=(.95,-.1,-.1)),5:dict(fistR=(0,14,6,10),fistL=(2,16,6,10),shrug=0),8:dict(fistR=(2,18,8,12),fistL=(4,20,8,12))})
    F_.head(m,.80,1.02,(62,-6,6));F_.palm(m,'L',.70,.86,.30,1.02,-28,pitch=14,slide=(.02,.05,1.02));F_.palm(m,'R',.72,.90,-.10,1.34,8,pitch=12,slide=(-.02,.06,1.06))
    L,R=feet(m);F_.feet(m,L,R,first='L');return m
ALL=dict(chain=chain,run=run,idle=idle,calm=calm,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death)
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]
META=dict(stroke=T,hit=HIT,strokes=4,hands=['R','L','R','B'])     # which hand throws each cast
LEGACY=dict(attack='Attack_EgoCast')
_R={}
def ready(n):
    if n not in _R:_R[n]=fin(ALL[n](),40 if n in('run','chain') else 30)
    return _R[n]
if __name__=='__main__':
    n=sys.argv[1];m=ALL[n]();m.build();ts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else np.arange(8)*m.T/8;print(n,m.T,check(m))
    vs=[(45,30),(-50,12)] if len(sys.argv)<4 else [tuple(float(y) for y in v.split(':')) for v in sys.argv[3].split(',')]
    strip(H,m,ts,vs,'/tmp/w/s/a.jpg',W=int(2000/len(ts)),H=int(2000/len(ts)*1.6),h=1.9,c=(0,.86,.05))
