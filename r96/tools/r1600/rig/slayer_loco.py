# Slayer: run (6.74 m/s, sword on the right shoulder, left arm pumping) and guard idle
from slayer_combo import *
V=6.74
class RunLeg:
    """ball of the foot travels exactly with the ground while planted; swing is one smooth curve joined with the same speed"""
    def __init__(s,ctrl,side,T,v,ph,duty=.20,z0=.38,x=.075,yaw=4,swing=None):
        s.c,s.k,s.T,s.v,s.ph,s.d=ctrl,side,T,v,ph,duty;s.sg=1 if side=='L' else -1;s.x=x*s.sg;s.yaw=yaw*s.sg;s.z0=z0
        b=ctrl.tail('Foot_'+side);a=ctrl.p('Foot_'+side);s.ank=a;s.ball=np.array([b[0],0,b[2]])
        s.pit=CubicSpline([0,.05,.10,.15,duty,.33,.45,.55,.65,.76,.87,.95,1.],[-4,0,2,22,56,78,62,38,18,2,-13,-9,-4],bc_type='periodic')
        A0=s.stance(0);A1=s.stance(duty);dp=1e-3;D0=(s.stance(dp)-A0)/dp;D1=(A1-s.stance(duty-dp))/dp
        sw=swing or [(.33,.0,.40,-.66),(.45,.0,.55,-.44),(.55,.0,.555,-.12),(.65,.0,.50,.18),(.76,.0,.42,.44),(.87,.0,.27,.52)]
        t=[duty]+[k[0] for k in sw]+[1.];P=[A1]+[np.array([s.x+k[1]*s.sg,k[2],k[3]]) for k in sw]+[A0];s.sw=CubicSpline(t,np.array(P),bc_type=((1,D1),(1,D0)))
    def stance(s,u):
        """ankle for phase u inside the contact"""
        p=np.array([s.x,0,s.z0-s.v*s.T*u]);F=rot((0,1,0),s.yaw)@rot((1,0,0),float(s.pit(u)));return p+F@(s.ank-s.ball)
    def __call__(s,t):
        u=((t/s.T)+s.ph)%1.;st=u<s.d;a=s.stance(u) if st else s.sw(u);return a,float(s.pit(u)),(1. if st else max(0.,1-(u-s.d)/.06)),u
def run(c=None,T=.59,v=V):
    c=c or Ctrl(rig);m=Motion(c,T,cyc=True);m.smooth=True;R=RunLeg(c,'R',T,v,0.);L=RunLeg(c,'L',T,v,.5)
    def legs(t,q):
        for k,l in(('L',L),('R',R)):
            a,p,ct,u=l(t);q['a'+k]=a;q['h'+k+'l']=p;q['f'+k]=(0,0,l.yaw);q['t'+k]=-max(0,p)*ct*.9
    m.extra.append(legs);m.freehand['L']=1
    N=12
    for i in range(N):
        p=i/N;t=p*T;w=2*np.pi*p;w2=2*w
        # low at mid stance (p=.11), high in flight; pelvis turns with the leading leg, chest answers
        m.key(t,pel=(.012*np.sin(w),-.112-.034*np.cos(w2-2*2*np.pi*.10),-.032),pr=(11*np.cos(w-.25),13+1.5*np.cos(w2-1.2),3.5*np.sin(w-.1)),sp=(-19*np.cos(w-.42)-5,11+2.0*np.cos(w2-1.9),-4*np.sin(w-.2)),
          hd=(-2*np.cos(w-.5),-1+1.5*np.cos(w2-2.4),1.5*np.sin(w-.3)),g=(-.185,-.135+.010*np.cos(w2-2.6),.205+.006*np.cos(w2-2.2)),b=(-.20,.50+.045*np.cos(w2-3.2),-.86),e=(.1,.88,.5),eR=(.75,-.75,-.1),
          # left arm pumps opposite to the left leg: forward when the right foot is forward
          fpL=(.265-.115*(.5+.5*np.cos(w-.18)),-.27+.125*np.cos(w-.18)+.04*np.cos(2*(w-.18)),.055+.275*np.cos(w-.18)),ftL=(8+10*np.cos(w-.18),0,0,0),fistL=(58,72,30,40),eL=(.45,-.35,-.9),kL=2.,kR=2.)
    return m
# ready guard: hilt at the right ribs, blade leaning back and out over the right shoulder. the face stays clear from every side
GUARD=dict(pel=(-.02,-.10,-.04),pr=(-37,3,-2),sp=(0,5,-2),hd=(2,5,0),g=(-.235,-.18,.14),b=(-.42,.74,-.53),e=(.45,.67,.58),eR=(.85,-.5,-.15),eL=(.55,-.8,.1))
FEET=dict(L=(.13,.36,8),R=(-.20,-.13,-44))
def idle(c=None,T=3.2):
    """ready: weight rocks between the feet, chest breathes, the heavy blade answers late"""
    c=c or Ctrl(rig);m=Motion(c,T,cyc=True);m.smooth=True;G={k:np.array(v,float) for k,v in GUARD.items()};d=lambda *a:np.array(a);N=10
    for i in range(N):
        p=i/N;t=p*T;w=2*np.pi*p;s1=np.sin(w);br=.5-.5*np.cos(w)
        m.key(t,pel=G['pel']+d(.012*s1,-.014*br,.006*s1),pr=G['pr']+d(1.4*s1,.7*br,.8*s1),sp=G['sp']+d(-1.8*(np.sin(w-.4)-np.sin(-.4)),-2.6*(.5-.5*np.cos(w-.35)-(.5-.5*np.cos(-.35))),.6*s1),hd=G['hd']+d(1.6*(np.sin(w-.7)-np.sin(-.7)),.8*br,0),
          g=G['g']+d(.004*s1,.011*(np.cos(-.6)-np.cos(w-.6))*.5,.004*s1),b=U(G['b']+d(.022*(np.sin(w-.8)-np.sin(-.8)),0,.032*(np.sin(w-.6)-np.sin(-.6)))),eR=G['eR'],eL=G['eL'],shrug=1.0*br)
        m.key(t,e=tuple(U(G['e']))+(1.,))
    m.foot('L',*FEET['L']);m.foot('R',*FEET['R']);return m
def calm(c=None,T=4.8):
    """nobody around: upright, the greatsword hangs from the right hand with the point near the ground (as in the hero's portrait), left arm loose, a slow look around"""
    c=c or Ctrl(rig);m=Motion(c,T,cyc=True);m.smooth=True;m.freehand['L']=1;N=16
    for i in range(N):
        p=i/N;t=p*T;w=2*np.pi*p;s1=np.sin(w);b2=.5-.5*np.cos(2*w);look=np.sin(w-.35)+.32*np.sin(2*w+.4)
        m.key(t,pel=(-.016+.016*s1,-.018-.007*b2,.004*np.sin(w-.5)),pr=(-13+2.0*s1,1.2,-1.4+1.2*s1),sp=(4-1.6*np.sin(w-.5),1.5-2.4*(.5-.5*np.cos(2*w-.35)),1.2-1.0*s1),hd=(9*look,8-1.4*b2,1.2*np.sin(w-.6)),
          g=(-0.375,-0.49+.007*(.5-.5*np.cos(2*w-.6)),0.1+.008*np.sin(w-.9)),b=(-0.4+.018*np.sin(w-1.1),-0.545,0.74+.024*np.sin(w-1.3)),e=(-.42,.76,.34,1.),eR=(.6,-.25,-.7),
          fpL=(.285+.004*np.sin(w-.8),-.545+.008*(.5-.5*np.cos(2*w-.7)),.050+.014*np.sin(w-1.0)),ftL=(14,0,0,0),fistL=(26,38,20,26),eL=(.5,-.25,-.85),shrug=1.4*b2,kL=5.,kR=6.)
    m.foot('L',.125,.080,12);m.foot('R',-.155,-.070,-26);return m
if __name__=='__main__':
    from opt import tune,st_
    which=sys.argv[1]
    if which=='run':
        m=run();m.build();m.swivel(fps=40);st_.summary(m);strip(m,[m.T*x for x in np.arange(10)/10],['side','game'],'/tmp/w/s/run.jpg',w=400,h=400,cols=5,tr=False)
    else:
        m=(idle if which=='idle' else calm)();m.build();m.swivel(fps=20);st_.summary(m);strip(m,[0.],[(y,30,3.0,.95,.0) for y in range(0,360,45)],f'/tmp/w/s/{which}.jpg',w=300,h=380,cols=8,tr=False)
