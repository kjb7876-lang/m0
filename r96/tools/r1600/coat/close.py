import sys;sys.path.insert(0,'/tmp/w/rig')
from slayer_combo import *
def gap(m):
    A,B=m.W(0.),m.W(m.T-1e-9);return np.degrees(np.arccos(np.clip((np.trace(A.T@B)-1)/2,-1,1)))
for name,H in (('hold',[(3*T+.33,(0,1,.36)),(3*T+.52,(0,1,.36))]),('hold+down45',[(3*T+.33,(0,1,.36)),(3*T+.52,(0,1,.36)),(4*T+.12,(.7,.7,0))]),('hold+down-45',[(3*T+.33,(0,1,.36)),(3*T+.52,(0,1,.36)),(4*T+.12,(-.7,.7,0))]),('tilt+',[(3*T+.33,(.35,1,.36)),(3*T+.52,(.5,1,.36)),(4*T+.12,(.8,.5,0))]),('tilt-',[(3*T+.33,(-.35,1,.36)),(3*T+.52,(-.5,1,.36)),(4*T+.12,(-.8,.5,0))])):
    m=chain()
    for t,e in H:m.key(t,e=tuple(e)+(1.,))
    m.build();print(name,round(gap(m),1),'S4 hold',m.W(3*T+.4)[:,0].round(2),'S5 thrust',m.W(4*T+.25)[:,0].round(2),'rip',m.W(4*T+.38)[:,0].round(2),'S6',m.W(5*T+.26)[:,0].round(2),'max roll rate deg/frame',round(np.degrees(np.abs(np.diff(m.ra)).max()*4),1))
