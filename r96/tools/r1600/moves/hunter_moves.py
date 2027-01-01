# Hunter: side-on archer. every shot is drawn with the back and let go cleanly: the drawing hand flies behind, the coat follows late.
# author space is mirrored (bow in the 'R' hand); bake_archer.py turns it round
from bowkit import *
H=Shot('hunter');c=H.c;rig=H.rig
T=.39;HIT=.12;F=360
FR,FL=(-.085,.215,14),(.120,-.150,62)
HOOK=(50,78,30,34);OPEN=(6,12,4,6);SOFT=(20,30,14,16);GRIPF=(40,66,34,40)
# eL: elbow of the drawing arm (outside, up, back)
EL=(.75,.10,-.75);ER=(.70,-.55,-.10)
def key_(m):
    """K(t, gw=...): bow hand in the hero's frame from the chest; the chest yaw of the same key (or Y=) turns it into the chest frame"""
    st=dict(Y=0.)
    def K(t,gw=None,Y=None,fw=None,**k):
        if 'pr' in k and 'sp' in k:st['Y']=k['pr'][0]+k['sp'][0]
        y=st['Y'] if Y is None else Y;y=y-360*round(y/360)
        if gw is not None:k['g']=loc(y,*gw)
        if fw is not None:k['fpL']=loc(y,*fw)
        m.key(t,**k)
    return K
# ready: side on, bow low before the front thigh, the arrow already on the string
G=dict(pel=(.004,-.070,-.010),pr=(31,2,1),sp=(16,5,1),hd=(4,3,0),bw=(10,38,24),dr=.045,on=1,eR=(.75,-.40,-.45),eL=(.70,-.25,-.65),fistL=HOOK,fistR=GRIPF,fpL=(.2,-.3,.1),ftL=(0,0,0,0),shrug=0,kL=6,kR=6)
GG=(-.120,-.250,.300)
def g_(m,t,yaw=0,**o):
    K=key_(m);q={k:(np.array(v,float) if np.ndim(v) else v) for k,v in G.items()};q['pr']=q['pr']+[yaw,0,0];q['hd']=q['hd']+[yaw,0,0];q['bw']=q['bw']+[yaw,0,0];q.update(o);K(t,gw=GG,**q)
def feet(m):return m.foot('L',*FL),m.foot('R',*FR)
def newb(T_,cyc=False):
    m=Archer(c,T_,cyc=cyc,lead={} if cyc else dict(pel=.018,pr=.022,sp=.010,hd=0.));m.smooth=cyc;return m
FULL=dict(pel=(.0,-.085,.045),pr=(56,1,-1),sp=(32,2,-2),hd=(12,2,0),bw=(0,0,12),dr=.56,on=1,eR=(.70,-.60,.05),eL=(1,.2,.1),fistL=HOOK,fistR=GRIPF,shrug=0,shL=(.02,.01,-.02),shR=(.02,0,0),kL=6,kR=6,ftL=(0,0,0,0))
FG=(.050,.055,.630)
def shift(a,b):return tuple(np.array(a,float)+np.array(b,float))
def shot(m,K,t0,yaw=0,pel=(0,0,0),lean=0,tor=0,cant=12,aim=0,gy=0.,pelF=None,cantF=None,hdp=2,fly=(.15,.08,-.50),grab=True,late=0.,bodyF=None,pitch=0.,first=True,sit=(0,0,0),wind=0.,drive=0.,wt=.052):
    """one arrow: anchor at .10, let go at .12, the hand flies behind, comes home and closes on the string at .335.
    lean: pelvis roll (- = towards the target), tor: extra chest roll, cant/aim of the bow, gy lifts the bow hand. yaw: whole turns already made. sit: how far she sinks back into the draw (R4141). wind: she leans away while she draws, drive: she leans into the arrow after it has gone, wt: when the wind-up is deepest (R4394)"""
    B=shift((0,-.085,.045),pel);Y=lambda y:(yaw+y);w=lambda y:y+yaw;R=lambda y,p,r:(Y(y),p+pitch,r+lean);S=lambda y,p,r:(y,p,r+tor)
    cf=cant+16 if cantF is None else cantF;E=t0
    K(E+wt,pel=shift(shift(B,(0,-.004,-.018)),sit),pr=R(50,1,-1+wind),sp=S(26,2,-2+wind*.3),hd=(w(12),hdp,0),gw=(.030,.030+gy,.570),bw=(w(0),aim+2,cant),dr=.330,on=1,eR=(.70,-.60,.05),eL=(1,.05,.15),fistL=HOOK,shL=(.01,.01,.0),shR=(.01,0,0))
    K(E+.100,pel=B,pr=R(56,1,-1),sp=S(32,2,-2),hd=(w(12),hdp,0),gw=(.050,.055+gy,.628),bw=(w(0),aim,cant),dr=.550,on=1,eL=(1,.2,.1),fistL=HOOK,shL=(.02,.01,-.02),shR=(.02,0,0),shrug=0)
    K(E+.118,pel=B,pr=R(56,1,-1),sp=S(32,2,-2),gw=(.050,.055+gy,.630),bw=(w(0),aim,cant),dr=.560,on=1,fistL=HOOK)
    K(E+.130,on=0,dr=.560,fistL=(20,30,16,20))
    K(E+.150,pel=shift(B,(0,.004,.008)),pr=R(58,1,-1),sp=S(35,0,-2),gw=(.050,.060+gy,.640),bw=(w(0),aim-3,cant),fw=(fly[0]*.6,.10,-.36),fistL=OPEN,ftL=(0,0,-25,0),eL=(1,.1,-.1),shL=(.03,.01,-.04))
    p=shift(B,(0,.010,-.020)) if pelF is None else pelF
    K(E+.200,pel=p,pr=R(60,1,-1-drive),sp=S(36,-1,-2-drive*.3),hd=(w(11),hdp,0),gw=(.035,.010+gy*.6,.600),bw=(w(-4),aim+12,cf),dr=.0,fw=fly,fistL=OPEN,ftL=(0,0,-30,0),eL=(1,-.1,-.3),shL=(.03,.01,-.04))
    if grab:
        K(E+.262,pr=R(50,2,-drive*.7),sp=S(22,3,0),gw=(-.010,-.050+gy*.3,.470),bw=(w(-3),aim+17,cf),fw=(.235,-.130,-.120),ftL=(0,0,0,0),fistL=SOFT,eL=(.95,-.35,-.40),shL=(.01,0,0))
        K(E+.310,pr=R(43,3,1),sp=S(13,4,1),hd=(w(9),hdp+2,0),gw=(-.045,-.080+gy*.2,.385),bw=(w(0),aim+15,cf*.6+cant*.4),on=0,fw=(.120,-.050,.120),fistL=(24,40,18,22),eL=(.85,-.35,-.50))
        K(E+.336,on=1,dr=.0,pr=R(41,3,1),sp=S(11,4,1),gw=(-.045,-.075+gy*.2,.375),fistL=HOOK,shL=(0,0,.01))
def chain():
    m=newb(T*4,cyc=True);m.smooth=False;m.lead=dict(pel=.018,pr=.020,sp=.010,hd=0.);m.wrap=F;K=key_(m)
    def link(t,yaw=0,pel=(0,-.085,.0),cant=16,pr=(44,2,1),sp=(17,4,1),gw=(-.015,-.030,.450),aim=8,dr=.110):
        K(t,pel=pel,pr=(yaw+pr[0],pr[1],pr[2]),sp=sp,hd=(yaw+10,3,0),gw=gw,bw=(yaw,aim,cant),dr=dr,on=1,eR=(.72,-.50,-.20),eL=(.85,-.20,-.35),fistL=HOOK)
    link(0,cant=18,pel=(.002,-.080,.0))
    K(.028,pel=(.002,-.080,.0),pr=(44,2,1),sp=(17,4,1))
    shot(m,K,0,wt=.064,sit=(0,-.080,-.085),wind=13,drive=17,cant=12,cantF=38,pelF=(.004,-.150,.178))
    link(T,cant=42,pel=(-.006,-.130,.030),pr=(46,4,-1),sp=(18,6,-1))
    shot(m,K,T,sit=(0,-.060,-.130),drive=6,pel=(-.012,-.180,.080),lean=-11,tor=-9,cant=70,gy=-.02,cantF=84,pitch=4,pelF=(-.012,-.270,.225))
    link(2*T,cant=34,pel=(.004,-.105,.0),pr=(46,1,3),sp=(18,1,3),gw=(-.015,.020,.440),aim=2)
    shot(m,K,2*T,pel=(.012,.045,-.135),lean=9,tor=6,cant=-6,aim=5,gy=.060,cantF=-2,pitch=-4,pelF=(.010,-.050,-.080),grab=False,hdp=5)
    # 4  the coat opens in a full turn while the next arrow is set, and it is let go from a long, low stance
    t=3*T
    K(t-.120,pel=(.020,-.070,-.030),pr=(150,2,2),sp=(14,3,1),hd=(172,3,0),g=loc(20,-.080,-.050,.360),bw=(145,22,40),on=0,dr=0,fpL=loc(10,.200,-.080,.060),ftL=(0,0,0,0),fistL=SOFT,eL=(.9,-.35,-.40),eR=(.75,-.45,-.30),shL=(0,0,0),shR=(0,0,0))
    K(t-.075,pr=(222,2,2),sp=(10,4,1),hd=(256,3,0),g=loc(6,-.060,-.090,.350),bw=(219,24,52),on=0,fpL=loc(6,.060,-.060,.180),fistL=(24,40,18,22),eL=(.85,-.35,-.50))
    K(t-.050,on=1,dr=.0,fistL=HOOK)
    link(t,yaw=F-62,pel=(.010,-.130,.040),cant=46,pr=(54,4,0),sp=(20,6,0),gw=(-.020,-.045,.430),aim=10,dr=.100);m.K['hd'][-1]=(t,(F-14,4,0));m.K['bw'][-1]=(t,(F-18,12,46))
    shot(m,K,t,yaw=F,pel=(.0,-.205,.120),lean=-4,tor=-2,cant=28,gy=.0,cantF=46,pitch=2,sit=(0,-.030,-.130),wind=19,drive=18,pelF=(.0,-.300,.220))
    yaw=lambda x:float(m.ch['pr'](x+m.lead['pr'])[0]);R=m.foot('R',-.085,.225,24);L=m.foot('L',.115,-.150,70)
    R.step(.015,.105,-.085,.290,26,h=.045,heel=10);L.pivot(.03,.12,82);L.heel((0,0),(.05,0),(.12,16),(.24,10),(.33,0),(T+.03,0),(T+.12,34),(T+.28,24),(2*T-.02,4),(2*T+.0,0),(4*T-.02,0),(4*T,0))
    R.step(T-.035,T+.085,-.095,.400,20,h=.05,heel=12);L.step(T+.02,T+.10,.125,-.200,76,h=.03)
    # hop back
    L.step(2*T-.055,2*T+.060,.110,-.265,84,h=.05);R.step(2*T-.010,2*T+.095,-.070,.170,22,h=.07,heel=26);R.heel((0,0),(2*T+.06,0),(2*T+.11,30),(2*T+.20,26),(3*T-.13,20),(3*T-.10,0),(4*T,0))
    a,b=3*T-.150,3*T+.010;R.spin(a,b,yaw,h=.0,heel=22);L.spin(a+.005,b,yaw,about=(-.02,.05),h=.10,heel=30)
    R.step(3*T+.012,3*T+.100,-.095,.420,F+22,h=.055,heel=12);L.step(3*T+.012,3*T+.095,.130,-.300,F+80,h=.035);L.heel((3*T+.06,0),(3*T+.12,34),(3*T+.26,28),(4*T-.09,6))
    R.step(4*T-.105,4*T-.005,-.085,.225,F+24,h=.045);L.step(4*T-.125,4*T-.03,.115,-.150,F+70,h=.035)
    return m
d_=lambda *a:np.array(a,float)
def idle(T_=3.0):
    m=newb(T_,cyc=True);N=10;K=key_(m);z=lambda f,o:np.sin(f-o)+np.sin(o)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);br=.5-.5*np.cos(w)
        K(i*T_/N,Y=52,pel=G['pel']+d_(.009*s1,-.011*br,.007*s1),pr=G['pr']+d_(1.6*s1,.6*br,.7*s1),sp=G['sp']+d_(-1.6*z(w,.4),-2.1*br,.6*s1),hd=G['hd']+d_(1.4*z(w,.7),.7*br,0),gw=GG+d_(.004*z(w,.5),.012*br,.008*z(w,.8)),bw=G['bw']+d_(1.6*z(w,.8),-2.2*br,1.5*z(w,.5)),dr=.045+.012*br,on=1,
          eR=G['eR'],eL=G['eL'],fistL=HOOK,fistR=GRIPF,fpL=G['fpL'],ftL=(0,0,0,0),shrug=1.0*br,kL=6,kR=6,shL=(0,0,0),shR=(0,0,0))
    feet(m);return m
def calm(T_=4.8):
    """the bow hangs at her side, a slow look around, the free hand at rest (R2587: held out from the hip with the string turned outward, nothing runs through the body, also on the way in and out)"""
    m=newb(T_,cyc=True);N=16;K=key_(m)
    for i in range(N):
        w=2*np.pi*i/N;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        K(i*T_/N,Y=16,pel=(.024+.007*s1,-.018-.005*b2,.003*np.sin(w-.5)),pr=(20+1.4*s1,0,3+.5*s1),sp=(-4-1.2*np.sin(w-.5),-2-1.6*b2,-3-.5*s1),hd=(4+11*look,3-1.2*b2,1.2*np.sin(w-.6)),shrug=1.1*b2,gw=(-.34,-.38+.006*b2,.23+.006*np.sin(w-.9)),bw=(35+2*np.sin(w-.7),30+1.6*np.sin(w-1.),-6+1.2*np.sin(w-.6)),dr=0,on=0,
          eR=(.7,-.4,-.7),eL=(.6,-.3,-.8),fw=(.262,-.400+.007*b2,.030+.010*np.sin(w-1.)),ftL=(6,0,0,0),fistL=(18+4*b2,28+6*b2,12,14),fistR=GRIPF,kL=5,kR=5)
    m.foot('R',-.098,.105,-4);m.foot('L',.112,-.030,34);return m
def run(T_=.59):
    """the bow is carried low along the way she runs, the free arm drives (R2587: a hand's breadth further forward, the string clears the chest)"""
    m=newb(T_,cyc=True);k=.88;PT=[-4,0,0,9,40,72,62,38,18,2,-13,-9,-4];SW=[(.33,.0,.360,-.594),(.45,.0,.495,-.396),(.55,.0,.500,-.108),(.65,.0,.450,.165),(.76,.0,.372,.400),(.87,.0,.243,.498),(.945,.0,.150,.476)];m.extra.append(legs_of(RunLeg(c,'R',T_,V,0.,z0=.395,x=.060,yaw=2,swing=SW,pit=PT),RunLeg(c,'L',T_,V,.5,z0=.395,x=.060,yaw=2,swing=SW,pit=PT)));N=12;K=key_(m)
    for i in range(N):
        p=i/N;w=2*np.pi*p;w2=2*w;b=np.cos(w-.18+np.pi);a=np.cos(w-.18);y=10*np.cos(w-.25)-20*np.cos(w-.42)
        K(p*T_,Y=y*.55,pel=(.010*np.sin(w),-.090-.032*np.cos(w2-4*np.pi*.10),-.030),pr=(10*np.cos(w-.25),13+1.5*np.cos(w2-1.2),3.2*np.sin(w-.1)),sp=(-20*np.cos(w-.42),10+2.0*np.cos(w2-1.9),-3.6*np.sin(w-.2)),hd=(-2*np.cos(w-.5),1+1.5*np.cos(w2-2.4),1.5*np.sin(w-.4)),shrug=0,kL=0,kR=0,
          gw=(-.298,-.265+.018*np.cos(w2-.5),.198+.085*a),bw=(-25+3*np.sin(w-.4),53-9*a+3*np.cos(w2-1.1),11+3*np.sin(w-.3)),dr=0,on=0,eR=(.62,-.35,-.75),fpL=(k*(.235-.085*(.5+.5*b)),-.275+.105*b+.035*np.cos(2*(w-.18)),.06+.25*b),ftL=(12+10*b,0,-6,0),fistL=(24,34,14,18),fistR=GRIPF,eL=(.42,-.35,-.9))
    return m
def Guard(T_=1.6):
    """the bow is thrown across as a bar, the forearm of the drawing arm backs it"""
    m=newb(T_,cyc=True);N=8;K=key_(m)
    for i in range(N):
        w=2*np.pi*i/N;br=.5-.5*np.cos(w);s1=np.sin(w)
        K(i*T_/N,Y=26,pel=(.004+.004*s1,-.185-.010*br,-.020),pr=(18+s1,6,1),sp=(8,9-1.5*br,1),hd=(2,8,0),gw=(-.095,.010+.006*br,.345),bw=(6,-4+1.5*br,58+2*s1),dr=0,on=0,eR=(.85,-.45,.0),eL=(.80,-.55,.10),fw=(.105,.060+.006*br,.255),ftL=(-30,0,-14,0),fistL=(44,70,30,34),fistR=GRIPF,shrug=1.6+.5*br,kL=10,kR=10)
    m.foot('R',-.115,.235,10);m.foot('L',.140,-.175,48);return m
def full(K,t,y=0,cant=12,aim=0,pel=(0,-.085,.045),lean=0,tor=0,gy=0,pitch=0,dr=.555,**o):
    K(t,**{**dict(pel=pel,pr=(y+56,1+pitch,-1+lean),sp=(32,2,-2+tor),hd=(y+12,2,0),gw=(.050,.055+gy,.628),Y=88,bw=(y,aim,cant),dr=dr,on=1,eR=(.70,-.60,.05),eL=(1,.2,.1),fistL=HOOK,shL=(.02,.01,-.02),shR=(.02,0,0),shrug=0),**o})
def go(K,t,fw=(.15,.08,-.50),**o):
    """let go at t"""
    K(t+.012,on=0,fistL=(20,30,16,20));K(t+.036,**{**dict(fw=(fw[0]*.6,.10,-.36),Y=93,fistL=OPEN,ftL=(0,0,-25,0),eL=(1,.1,-.1),shL=(.03,.01,-.04)),**o})
def Q():
    """five arrows run off the string while the bow fans across the field"""
    T_=.86;m=newb(T_);K=key_(m);g_(m,0);R0=.10;P=.092
    PEL=lambda k:(-.010+.007*k,-.335+.062*k,.015+.034*k);LN=lambda k:(17.4,4,-6,-13,-20)[k];CN=lambda k:66-14*k      # R4393 the volley climbs: she starts folded low behind a flat bow and every arrow lifts her, ends tall and driven at the target behind an upright bow
    full(K,.084,y=-8,cant=CN(0),pel=shift(PEL(0),(0,.010,-.004)),lean=LN(0),dr=.49);full(K,R0,y=-9,cant=CN(0),pel=PEL(0),lean=LN(0),dr=.51)
    for k in range(5):
        t=R0+k*P;y=-9+4.5*k;go(K,t,fw=(.20,.07,-.34),pel=PEL(k))
        if k<4:
            K(t+.040,on=0,pel=shift(PEL(k),(0,.010,-.030)));K(t+.052,on=1,dr=.27,Y=74,pr=(y+51,1,-1+LN(k)+(6,11,14,11)[k]),sp=(24,3,1),hd=(y+12,2,0),gw=(.030,.040,.560),bw=(y+2,1,CN(k+.5)),fistL=HOOK,eL=(1,.1,.1),shL=(.01,.01,0));K(t+P-.006,on=1,dr=.49,Y=86,pel=PEL(k+1),pr=(y+59,1,-1+LN(k+1)),sp=(30,2,-2),gw=(.048,.052,.618),bw=(y+5,0,CN(k+1)),fistL=HOOK)
    te=R0+4*P;K(te+.10,pel=(.030,-.065,-.035),pr=(78,-5,-1),sp=(42,-9,-2),hd=(16,-3,0),gw=(.020,.000,.585),bw=(6,14,14),dr=0,on=0,fw=(.16,.03,-.48),fistL=OPEN,ftL=(0,0,-30,0),eL=(1,-.1,-.3))
    K(te+.21,pel=(.008,-.095,.0),pr=(48,2,0),sp=(20,4,0),hd=(8,3,0),gw=(-.050,-.120,.420),bw=(8,28,28),on=0,fw=(.205,-.150,-.050),ftL=(0,0,0,0),fistL=SOFT,eL=(.9,-.35,-.4),shL=(0,0,0),shR=(0,0,0));K(T_-.075,on=0,fw=(.090,-.120,.160),fistL=(24,40,18,22),eL=(.8,-.35,-.5));K(T_-.045,on=1,dr=.0,Y=54,gw=(-.105,-.215,.330),fistL=HOOK);g_(m,T_)
    L,R=feet(m);R.step(.0,.085,-.100,.430,16,h=.055,heel=8);L.step(.0,.080,.130,-.290,76,h=.03);L.heel((0,0),(.08,0),(.14,22),(te,26),(te+.15,6),(te+.2,0),(T_,0));L.step(te+.14,te+.27,*FL,h=.035);R.step(te+.22,te+.35,*FR,h=.04);return m
def W_():
    """the springing thorn: down on one knee, the bow laid flat, one heavy arrow just above the ground; then she tears the bow up out of the earth and the thorn comes with it"""
    T_=.82;m=newb(T_);K=key_(m);g_(m,0)
    full(K,.076,cant=74,pel=(.004,-.300,.050),lean=-6,tor=-5,dr=.54,gy=.0,pitch=3);full(K,.094,cant=76,pel=(.004,-.330,.055),lean=-6,tor=-6,dr=.57,pitch=3)
    go(K,.094,pel=(.004,-.375,.040));K(.170,pel=(.004,-.410,-.020),pr=(66,5,-8),sp=(38,4,-8),hd=(12,2,0),gw=(.030,-.010,.610),bw=(-5,8,94),dr=0,on=0,fw=(.24,.10,-.54),fistL=OPEN,ftL=(0,0,-30,0),eL=(1,-.1,-.3))
    K(.225,pel=(.004,-.395,-.030),pr=(66,6,-7),sp=(37,6,-7),hd=(12,2,0),gw=(.020,-.050,.590),bw=(-6,14,92),fw=(.27,.04,-.52),shrug=0)
    K(.345,pel=(.006,-.185,-.020),pr=(58,-3,3),sp=(28,-8,3),hd=(11,-8,0),gw=(-.030,.330,.480),bw=(-8,-42,34),fw=(.33,-.08,-.44),shrug=.6)
    K(.430,pel=(.006,-.075,-.020),pr=(56,-5,5),sp=(27,-12,5),hd=(11,-14,0),gw=(-.040,.520,.260),bw=(-10,-62,2),fw=(.35,-.10,-.42),shrug=1)
    K(.500,pel=(.006,-.070,-.015),pr=(55,-4,5),sp=(26,-11,5),hd=(11,-13,0),gw=(-.045,.520,.240),bw=(-10,-62,0),fw=(.35,-.12,-.40),shrug=1)
    K(.620,pel=(.006,-.100,-.010),pr=(43,3,1),sp=(20,4,1),hd=(7,2,0),gw=(-.080,.010,.420),bw=(2,6,20),on=0,fw=(.225,-.190,-.080),ftL=(0,0,0,0),fistL=SOFT,eL=(.9,-.35,-.4),shL=(0,0,0),shR=(0,0,0),shrug=0);K(.690,on=0,fw=(.100,-.130,.150),fistL=(24,40,18,22),eL=(.8,-.35,-.5));K(.725,on=1,dr=0,Y=54,gw=(-.110,-.220,.320),fistL=HOOK);g_(m,T_)
    L,R=feet(m);R.step(.0,.085,-.105,.330,12,h=.03,heel=6);L.step(.0,.090,.120,-.260,40,h=.04,heel=30)
    R.step(.100,.205,-.100,.270,14,h=.012,heel=-8,land=0);L.step(.104,.215,.125,-.330,46,h=.012,heel=50)
    L.heel((0,0),(.05,20),(.10,52),(.24,58),(.34,34),(.43,12),(.50,10),(.58,0),(T_,0));R.heel((0,0),(.24,0),(.40,8),(.50,6),(.56,0),(T_,0));L.step(.54,.67,*FL,h=.035);R.step(.62,.75,*FR,h=.035);return m
def E():
    """blood dash: under the blow on the outside of one leg, the arrow never leaves the string"""
    T_=.62;m=newb(T_);K=key_(m);g_(m,0)
    K(.080,pel=(.010,-.300,.040),pr=(40,-8,6),sp=(14,-6,6),hd=(4,4,-4),gw=(-.090,-.160,.360),bw=(4,8,70),dr=.10,on=1,eR=(.85,-.35,-.2),eL=(.85,-.2,-.4))
    K(.220,pel=(.012,-.400,.030),pr=(44,-12,8),sp=(18,-9,8),hd=(4,8,-6),gw=(-.070,-.110,.400),bw=(2,2,78),dr=.16,on=1)
    K(.360,pel=(.008,-.260,.050),pr=(46,2,2),sp=(20,4,2),hd=(5,4,-1),gw=(-.080,-.150,.390),bw=(5,14,52),dr=.13,on=1);g_(m,T_)
    L,R=feet(m);R.step(.0,.085,-.080,.560,18,h=.05,heel=-20);R.heel((0,0),(.08,-16),(.24,-20),(.36,-4),(.40,0),(T_,0));L.step(.0,.090,.150,-.150,64,h=.05,heel=40);L.heel((0,0),(.05,30),(.10,64),(.26,66),(.38,24),(.44,0),(T_,0));R.step(.34,.46,*FR,h=.04);L.step(.42,.55,*FL,h=.035);return m
def R_():
    """the twisted thorn: everything into one arrow. the recoil throws her back along the ground, chest to the sky, down onto one knee;
    she holds the bow straight up while the thorns climb, then cuts it down and they fall"""
    T_=1.36;m=newb(T_);K=key_(m);g_(m,0)
    full(K,.078,cant=20,pel=(.0,-.225,.090),lean=-5,tor=-4,dr=.56,pitch=2);full(K,.100,cant=20,pel=(.0,-.245,.100),lean=-6,tor=-5,dr=.60,gw=(.050,.055,.645),pitch=2)
    go(K,.10,pel=(.0,-.240,.050),bw=(0,-10,18));K(.170,pel=(.004,-.270,-.130),pr=(66,-7,6),sp=(38,-10,6),hd=(14,-4,0),gw=(.030,.150,.560),bw=(-4,-38,14),dr=0,on=0,fw=(.19,.10,-.53),fistL=OPEN,ftL=(0,0,-30,0),eL=(1,-.1,-.3))
    K(.270,pel=(.006,-.385,-.225),pr=(68,-9,7),sp=(38,-14,8),hd=(14,-14,0),gw=(.000,.320,.440),bw=(-6,-62,8),fw=(.26,.02,-.52),shrug=1)
    K(.390,pel=(.006,-.385,-.215),pr=(62,-7,5),sp=(30,-14,6),hd=(12,-22,0),gw=(-.030,.585,.215),bw=(-14,-64,-52),fw=(.38,.02,-.44),eR=(.8,-.3,.2),ftL=(0,0,-12,0),shR=(.0,.03,0))
    K(.700,pel=(.006,-.360,-.205),pr=(60,-6,5),sp=(29,-14,6),hd=(12,-23,0),gw=(-.030,.595,.200),bw=(-15,-66,-56),fw=(.385,.00,-.43),shrug=1)
    K(.780,pel=(.006,-.350,-.195),pr=(62,-7,5),sp=(31,-16,6),hd=(12,-20,0),gw=(-.040,.550,.150),bw=(-15,-78,-50),fw=(.385,.02,-.43),shrug=1)
    K(.900,pel=(.006,-.330,-.060),pr=(52,10,1),sp=(26,14,-1),hd=(9,8,-1),gw=(-.020,-.080,.520),bw=(2,22,26),on=0,fw=(.30,-.02,-.44),ftL=(0,0,-20,0),eL=(1,-.2,-.3),shR=(0,0,0),shrug=0)
    K(1.000,pel=(.006,-.285,-.040),pr=(48,9,1),sp=(23,11,0),hd=(8,7,-1),gw=(-.040,-.140,.470),bw=(3,30,28),on=0,fw=(.27,-.13,-.30),fistL=SOFT,ftL=(0,0,-6,0),eL=(.95,-.3,-.35))
    K(1.120,pel=(.006,-.150,-.020),pr=(38,4,1),sp=(19,6,1),hd=(6,3,0),gw=(-.085,-.190,.380),bw=(6,32,26),on=0,fw=(.17,-.20,.02),ftL=(0,0,0,0),fistL=(24,40,18,22),eL=(.85,-.35,-.45),shL=(0,0,0));K(1.200,on=0,Y=54,fw=(.095,-.125,.160),eL=(.8,-.35,-.5));K(1.235,on=1,dr=0,fistL=HOOK);g_(m,T_)
    L,R=feet(m);R.step(.0,.080,-.095,.420,14,h=.05,heel=12);L.step(.0,.082,.130,-.290,76,h=.03)
    L.heel((0,0),(.08,10),(.11,30),(.16,20),(.27,50),(.90,52),(1.02,30),(1.10,6),(1.16,0),(T_,0))
    R.step(.105,.250,-.090,.110,20,h=.015,heel=-10,land=0);L.step(.110,.260,.120,-.500,46,h=.014,heel=20);R.step(1.10,1.22,*FR,h=.035);L.step(.98,1.13,*FL,h=.04);return m
def Dash():
    """a gliding side step, bow and arrow drawn in"""
    T_=.48;m=newb(T_);K=key_(m);g_(m,0)
    K(.055,pel=(.010,-.180,.030),pr=(46,10,4),sp=(16,8,4),hd=(3,0,0),gw=(-.110,-.205,.290),bw=(6,34,40),dr=.03);K(.145,pel=(.008,-.215,.075),pr=(48,17,4),sp=(16,12,4),hd=(3,-6,0),gw=(-.105,-.180,.300),bw=(4,26,48),dr=.04)
    K(.290,pel=(.008,-.125,.0),pr=(38,5,2),sp=(17,5,2),hd=(4,3,0),gw=(-.115,-.235,.300),bw=(9,36,28),dr=.045);g_(m,T_)
    L,R=feet(m);R.step(.02,.120,-.105,.430,12,h=.06);L.step(.03,.145,.140,-.330,58,h=.045,heel=30);L.step(.23,.34,*FL,h=.04);R.step(.31,.43,*FR,h=.04);return m
def Death():
    """struck through; the arrow falls from the string, the bow's foot finds the ground and holds her on her knees for a breath. then it tips over in front of her and she goes down behind it: the bow arm stretched over the bow, the drawing hand beside her face"""
    from fallkit import Fall
    T_=2.4;m=newb(T_);m.late=[];K=key_(m);g_(m,0,on=0,fpL=(-.1397,-.0783,.0198));F_=Fall(c,knee=.070);V=H.bow.verts(NK,0.);SOFTY=(24,38,20,24)      # fpL: where the drawing hand is on the string in the guard. it is off the string from the first moment: struck down in the middle of a shot it need not go back there first
    own=m.sample
    def sample(t):
        q=own(t)
        for f in m.late:f(t,q)
        return q
    m.sample=sample
    K(.095,dr=.03);K(.118,pel=(.0,-.070,-.120),pr=(26,-9,-3),sp=(4,-17,-4),hd=(-4,-18,-4),gw=(-.200,-.060,.240),bw=(-6,10,14),dr=0,fw=(.150,.020,.240),fistL=OPEN,ftL=(-20,0,0,0),shrug=2)
    K(.260,pel=(.0,-.180,-.050),pr=(18,8,2),sp=(4,12,3),hd=(0,12,2),gw=(-.190,-.150,.290),bw=(-4,8,10),fw=(.050,-.160,.200),fistL=SOFTY,eL=(.75,-.6,.1),shrug=1)
    F_.go(K,T_,yaw=(8,-12),roll=(2,-10),x=(0,-.012),spy=(3,-2),spr=(2,-3),hd=[(0,14,-3),(2,28,-3),(4,40,3),(8,54,4),(8,70,4),(6,83,4),(6,79,4),(6,83,4),(6,83,4)],more={
     0:dict(gw=(-.19,-.26,.28),bw=(-4,4,4),fw=(.030,-.130,.175),ftL=(-10,0,30,0),eR=(.8,-.5,-.1)),1:dict(gw=(-.19,-.24,.30),bw=(-4,4,0),dr=0.,on=0.),2:dict(gw=(-.16,-.10,.42),fw=(.10,-.04,.28),fistL=(10,18,8,10)),3:dict(gw=(-.12,.10,.44),fw=(.14,.02,.30),eL=(.95,-.2,-.1),eR=(.95,-.1,-.1)),5:dict(fistL=(0,14,6,10),shrug=0),8:dict(fistL=(4,20,8,12),fistR=GRIPF)})
    F_.weapon(m,V,[(.30,(-.18,None,.42),(90,-84,180),-.004),(.42,(-.18,None,.44),(90,-86,180),-.012),(.54,(-.22,None,.50),(60,-80,180),-.012),(.66,(-.26,None,.70),(40,-62,180),-.008),(.78,(-.24,None,1.00),(40,-32,180),-.004),(.90,(-.24,None,1.20),(46,-6,180),0),(.98,(-.25,None,1.26),(52,0,180)),(1.10,(-.25,None,1.27),(52,0,180)),(T_,(-.25,None,1.27),(52,0,180))],.22,.42)      # it tips ahead of her, never across her head
    F_.head(m,.80,1.02,(60,-6,6));F_.palm(m,'L',.68,.88,.27,1.05,-34,pitch=12,slide=(.02,.04,1.04))
    L,R=feet(m);F_.feet(m,L,R,first='R');return m
def ball_state(m,k,t):
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c_,s_=np.cos(r),np.sin(r);return bx+c_*f.d[0]+s_*f.d[1],bz-s_*f.d[0]+c_*f.d[1],y,l,p
REC=[(.42,[('R',.05,.20),('L',.18,.32)]),(.44,[('L',.05,.20),('R',.22,.36)]),(.44,[('R',.12,.26),('L',.24,.38)]),(.42,[('R',.05,.20),('L',.18,.32)])]
def rec(i):
    """the next arrow is on the string already; she lets the bow sink"""
    ch=ready('chain');te=(i+1)*T;TT,steps=REC[i];q={k:np.array(ch.ch[k](te+ch.lead.get(k,0.)),float) for k in ch.ch if k not in('swL','swR','handL','handR')};w=360*np.round(q['pr'][0]/360)
    for k in('pr','hd','bw'):q[k]=q[k]-[w,0,0]
    for k in('hd','bw'):q[k][0]=(q[k][0]+180)%360-180
    q['on']=1.;m=newb(TT);m.key(0,**q);g_(m,TT)
    for k in'LR':
        x,z,y,l,p=ball_state(ch,k,te);y-=360*np.round(y/360);f=m.foot(k,x,z,y);E_=FL if k=='L' else FR
        for s_,a,b in steps:
            if s_==k:f.step(a,b,*E_,h=.04,heel=12);f.heel((0,p),(max(.03,a),p*.6),(a+.05,0),(TT,0))
    m.from_chain=te;return m
ALL=dict(idle=idle,calm=calm,chain=chain,run=run,Guard=Guard,Q=Q,W=W_,E=E,R=R_,Dash=Dash,Death=Death,**{f'Rec{i+1}':(lambda i=i:rec(i)) for i in range(4)})
PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45)]+[(f'Rec{i}',50) for i in range(1,5)]
META=dict(stroke=T,hit=HIT,strokes=4)
LEGACY=dict(attack='Attack_BowShot')
_R={}
def ready(n):
    if n not in _R:
        m=ALL[n]();m.build();te=getattr(m,'from_chain',None)
        if n not in('idle','calm','run','Guard','chain'):
            g0=lambda x,t:(x.W(t),{s:tuple(float(v) for v in x.ch2['hand'+s](t)) for s in'LR' if 'hand'+s in x.ch2})
            m.grip0=g0(ready('chain'),te) if te else g0(ready('idle'),0.);m.grip1=g0(ready('idle'),0.) if n!='Death' else None
            if m.grip1 is None:del m.grip1
        m.swivel(fps=40 if n in('run','chain') else 30);_R[n]=m
    return _R[n]
if __name__=='__main__':
    n=sys.argv[1] if len(sys.argv)>1 else 'chain';m=ALL[n]();m.build();ts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else np.arange(12)*m.T/12;w=dict(miss=0,ext=0,twist=0,wrist=0,leg=0,str=0);at={}
    for t in np.linspace(0,m.T,int(m.T*60),endpoint=False):
        q=m.sample(t);i=m.solve(t)[2]
        for k in'LR':
            for a,b in(('miss',i['miss'+k]),('ext',i['ext'+k]),('twist',abs(i['twist'+k])),('wrist',i['wrist'+k]),('leg',i['legmiss'+k])):
                if b>w[a]:w[a]=b;at[a]=f'{k}@{t:.2f}'
    print(n,round(m.T,3),' '.join((f'{k} {v:.3f}' if v<2 else f'{k} {v:.0f}')+at.get(k,'') for k,v in w.items()))
    vs=[tuple(float(y) for y in v.split(':')) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else [(60,25)]
    c_=len(ts)//(2 if len(ts)>7 else 1);H.sheet([(m.sample(t%m.T if m.cyc else t),y,e) for y,e in vs for t in ts],'/tmp/w/s/a.jpg',cols=c_,W=int(2000/c_),H=int(2000/c_*1.15),h=2.3,c=(0,.90,.10))
