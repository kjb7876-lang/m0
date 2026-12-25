# what the spear heroes share: a two-handed shaft whose hands may slide, the ready clip and small helpers
from cast import *
def newa(c,T,cyc=False):
    m=Motion(c,T,cyc=cyc,lead={} if cyc else dict(pel=.022,pr=.026,sp=.013,g=.003));m.smooth=cyc;return m
def loc(yaw,x,y,z):
    """hero-frame offset from the chest -> chest frame, for a chest turned by yaw"""
    a=np.radians(yaw);return (x*np.cos(a)-z*np.sin(a),y,x*np.sin(a)+z*np.cos(a))
def checkw(m,n=40):
    w=dict(miss=0,twist=0,dev=0,leg=0,ext=0,wrist=0);at={}
    for t in np.linspace(0,m.T,n,endpoint=not m.cyc):
        i=m.solve(t)[2]
        for k in'LR':
            for a,b in(('miss',i['miss'+k]),('twist',abs(i['twist'+k])),('dev',i['dev'+k]),('leg',i['legmiss'+k]),('ext',i['ext'+k]),('wrist',i['wrist'+k])):
                if b>w[a]:w[a]=b;at[a]=f'{k}@{t:.2f}'
    return ' '.join((f'{k} {v:.3f}' if v<2 else f'{k} {v:.0f}')+at.get(k,'') for k,v in w.items())

def relief(m,fps=120,near=.10):
    """where the front arm is too short the hand gives way along the shaft, towards the other hand, and comes back softly"""
    if m.freehand.get('L'):return
    from scipy.ndimage import maximum_filter1d,gaussian_filter1d
    from scipy.interpolate import CubicSpline
    w=m.c.w;n=int(round(m.T*fps));tt=np.arange(n+(0 if m.cyc else 1))/fps;d=np.zeros(len(tt));left=0.
    for i,t in enumerate(tt):
        q=m.sample(t);q['fast']=1;base=float(q.get('slL',0.));lo=-(w['gL']-w['gR']+base-float(q.get('slR',0.))-near);f=lambda x:float(m.c.solve(dict(q,slL=base+x))[2]['missL'])
        if f(0.)<.002:continue
        X=np.linspace(0,min(lo,0.),13);M=[f(x) for x in X];j=int(np.argmin(M));j=next((k for k in range(13) if M[k]<max(.003,M[j]+.001)),j);d[i]=X[j];left=max(left,M[j])
    if not d.any():return
    md='wrap' if m.cyc else 'nearest';d=-gaussian_filter1d(maximum_filter1d(-d,int(.05*fps)|1,mode=md),.018*fps,mode=md)
    if not m.cyc:e=np.clip(np.minimum(tt,m.T-tt)/.05,0,1);d*=e
    if m.cyc:tt=np.r_[tt,m.T];d=np.r_[d,d[0]]
    g=CubicSpline(tt,d,bc_type='periodic' if m.cyc else 'natural');m.give=lambda t:float(g(t%m.T if m.cyc else np.clip(t,0,m.T)));print('front hand gives way up to %.2f m, still short by %.3f m'%(-d.min(),left))

def built(m,e0=(1,0,0)):
    """build, then settle the face of the blade: it leaves the ready stance and comes back to it the same way round, any odd half turn is worked off on the way back"""
    m.build();relief(m);e0=np.array(e0,float);off=lambda t:float(angle_about(m.W(t)[:,1],m.W(t)[:,0],e0))
    if m.cyc:
        if m.W(0.)[:,0]@e0<0:m.ra=m.ra+np.pi
        return m
    m.ra=m.ra+np.radians(off(0.));d=off(m.T-1e-6)
    if abs(d)>1:m.drill=list(getattr(m,'drill',()))+[(m.T*m.settle[0],m.T*m.settle[1],d) if hasattr(m,'settle') else (max(.45*m.T,m.T-.42),m.T-.03,d)]
    return m
def grip(m,t):return m.W(t),{s:tuple(float(x) for x in m.ch2['hand'+s](t)) for s in'LR' if 'hand'+s in m.ch2}
def parity(m):
    """edge at the end against the edge at the start (loops) - must be +1"""
    return float(m.W(m.T-1e-6)[:,0]@m.W(0.)[:,0])
