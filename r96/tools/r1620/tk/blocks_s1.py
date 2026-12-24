# 코어 곁의 기둥(P-1): 금 간 콘크리트에 강철 띠, 바닥에서 감아 오른 검은 뿌리
from blocks_s6 import *
def path(P,n=60):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,d[-1],n);Q=np.stack([np.interp(t,d,P[:,j]) for j in(0,1)],1)
    for _ in range(6): Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    return [tuple(q) for q in Q]
def band(Q,W0,W1,off=0,seed=0):
    Q=np.array(Q);T=np.gradient(Q,axis=0);T/=np.maximum(1e-6,np.hypot(*T.T))[:,None];N=np.stack([-T[:,1],T[:,0]],1);n=len(Q);u=np.linspace(0,1,n);w=(W0+(W1-W0)*u)*(1+.10*np.sin(np.arange(n)*.55+seed)+.06*np.sin(np.arange(n)*1.3+seed*2));C=Q+N*(off*w)[:,None];return [tuple(p) for p in C+N*w[:,None]/2]+[tuple(p) for p in (C-N*w[:,None]/2)[::-1]]
def vine(s,P,w0,w1,seed=0):
    """굵기가 변하는 뿌리 한 가닥: 양쪽 가장자리를 이은 한 면"""
    Q=path(P,90);s.add(s.mask(band(Q,w0*1.25,w1*1.25,0,seed)),rgb(0x0b0a0d),.020,.05);s.add(s.mask(band(Q,w0,w1,0,seed)),rgb(0x221d23),.090,.06);s.add(s.mask(band(Q,w0*.22,w1*.22,.24,seed)),rgb(0x453e46),.012,.03);s.add(s.mask(band(Q,w0*.10,w1*.10,-.18,seed)),rgb(0x0f0d11),-.012,.02)
def ribside(seed=381):
    s=Surf(0x4a4c50,seed,wall=True);s.tone(.82+.32*fbm(5,seed,5))
    for x in(1.10,2.20): s.box(x-.016,.30,x+.016,H-.28,0x2a2c30,-.02,.01)
    for y in(1.40,2.50): s.box(0,y-.016,W,y+.016,0x2a2c30,-.02,.01)
    [s.disc(x,y,.040,0x26282c,-.014,.02) for x in(.30,.82,1.38,1.92,2.48,3.0) for y in(.72,1.95,3.05)]
    for x in(0,W-.20): s.box(x,0,x+.20,H,0x555a60,.045,.04)
    s.box(0,0,W,.30,0x34373c,.070,.05);s.box(0,H-.28,W,H,0x44484e,.070,.05);s.box(0,2.02,W,2.24,0x50555c,.050,.04);[s.disc(x,2.13,.045,0x7a8088,.018,.02) for x in np.linspace(.25,W-.25,7)]
    s.line(path([(2.75,3.4),(2.55,3.0),(2.66,2.7),(2.42,2.35)]),.016,0x1c1d20,-.02,.9);s.line(path([(.55,1.9),(.72,1.6),(.60,1.25)]),.014,0x1c1d20,-.02,.9)
    vine(s,[(-.1,.05),(.55,.55),(1.05,1.25),(1.75,1.65),(2.05,2.45),(2.70,2.95),(3.4,3.15)],.30,.12,1);vine(s,[(2.95,-.05),(2.60,.62),(1.90,1.00),(1.35,1.55),(.62,1.95),(.25,2.75)],.20,.06,4);vine(s,[(1.25,-.05),(1.42,.50),(1.18,.95)],.13,.06,7);vine(s,[(2.02,2.40),(1.60,2.75),(1.72,3.20)],.09,.03,9)
    s.dirt(.24,2.3,3,0x111216,lo=.46,hi=.95);out(s,'s1_ribside',W,H,(206,212,222),84)
def ribtop(seed=382):
    s=Surf(0x46494e,seed);c=W/2;s.box(0,0,W,W,0x46494e,.0,.02);s.tone(.84+.28*fbm(6,seed,4))
    for r in((0,0,W,.20),(0,W-.20,W,W),(0,0,.20,W),(W-.20,0,W,W)): s.box(*r,0x555a60,.050,.05)
    [s.disc(x,y,.05,0x7a8088,.018,.02) for x in(.10,W/2,W-.10) for y in(.10,W/2,W-.10) if not x==y==W/2]
    vine(s,[(3.4,3.15),(2.6,2.75),(1.9,1.9),(1.45,1.1),(.55,.7),(-.1,.55)],.16,.10,2);vine(s,[(.2,3.4),(.7,2.6),(1.5,2.2),(2.2,2.3)],.10,.03,5);vine(s,[(1.9,1.9),(2.5,1.3),(2.6,.6)],.08,.025,8)
    s.dirt(.24,2.3,3,0x111216,lo=.45,hi=.95);out(s,'s1_ribtop',W,W,(206,212,222),76)
if __name__=='__main__': [f() for f in(ribside,ribtop)]
