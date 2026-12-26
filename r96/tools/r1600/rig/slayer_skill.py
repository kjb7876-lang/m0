# Slayer: skills, dash, guard, death and the way back to guard after each stroke. all start and end on the idle guard.
from slayer_loco import *
eR0,eL0=(.75,-.6,-.25),(.55,-.8,.1)
_G=None
def guardpose():
    """channel values of the ready guard (slayer_loco.GUARD) at rest"""
    global _G
    if _G is None:_G={k:np.array(U(v) if k in('b','e') else v,float) for k,v in GUARD.items()}
    return _G
_gc=None
def guardclip():
    """the ready loop solved alone: every skill leaves from this grip and comes back to it"""
    global _gc
    if _gc is None:_gc=idle();_gc.wrap=0.;_gc.grip0=None;_gc.build();_gc.swivel(fps=30)
    return _gc
def at_guard(m,t,yaw=0,**over):
    G=guardpose();d={k:np.array(v) for k,v in G.items() if k!='e'};d['pr']=d['pr']+[yaw,0,0];d['hd']=d['hd']+[yaw,0,0];d.update(over);m.key(t,**d);m.key(t,e=tuple(G['e'])+(1.,))
def feet_guard(m):return m.foot('L',.13,.36,8),m.foot('R',-.20,-.13,-44)
LEAD=dict(pel=.022,pr=.026,sp=.013,g=.003)
def new(T,c=None):return Motion(c or Ctrl(rig),T,lead=LEAD)
F=360
def tuck(m,k,win,piv,amt):
    """the free foot is drawn in towards the pivot while the body turns"""
    f=m.feet[k]
    def g(t):
        x,z,y,l,p=f(t);u=(t-win[0])/(win[1]-win[0])
        if 0<u<1:q=1-amt*np.sin(np.pi*u)**.8;x=piv[0]+(x-piv[0])*q;z=piv[1]+(z-piv[1])*q
        return x,z,y,l,p
    m.feet[k]=g
def ball_state(m,k,t):
    """ball position, yaw, lift and pitch of a foot of a built motion"""
    f=m.feet[k];bx,bz,y,l,p=f(t);r=np.radians(y);c,s=np.cos(r),np.sin(r);return bx+c*f.d[0]+s*f.d[1],bz-s*f.d[0]+c*f.d[1],y,l,p
# way back to the guard after stroke 1..5: (length, blade and body keys on the way, steps)
REC=[(.62,[(.15,dict(b=(.93,-.12,.05),g=(.16,-.24,.32),pel=(.06,-.24,.10),pr=(34,8,4),sp=(18,14,4),hd=(-2,8,0),eR=(.4,-.85,.1),eL=(.8,-.5,-.2))),(.27,dict(b=(.62,.34,.71),g=(.06,-.14,.42),pel=(.03,-.17,.05),pr=(8,5,1),sp=(10,8,1))),(.38,dict(b=(.02,.90,.43),g=(-.07,-.08,.34),pel=(.0,-.13,.0),pr=(-16,3,-1),sp=(5,4,-1),hd=(-2,6,0),eR=(.7,-.6,-.2),eL=(.6,-.75,.1)))],[('L',.10,.27),('R',.28,.46)]),
     (.44,[(.18,dict(b=(-.60,.62,-.50),g=(-.17,-.03,.21),pel=(-.05,-.13,.0),pr=(-38,3,-3),sp=(-12,5,-3)))],[('L',.06,.21),('R',.22,.37)]),
     (.42,[(.16,dict(b=(-.08,.99,.02),g=(-.08,.02,.30),pel=(-.01,-.16,.01),pr=(-18,5,-1),sp=(0,5,-1)))],[('R',.04,.19),('L',.20,.35)]),
     (.58,[(.16,dict(b=(.12,.30,.95),g=(-.05,-.17,.40),pel=(-.03,-.20,-.01),pr=(-22,7,-1),sp=(-2,9,-1),hd=(0,8,0),eR=(.75,-.6,-.2),eL=(.6,-.8,.1))),(.32,dict(b=(.02,.90,.43),g=(-.09,-.08,.33),pel=(-.02,-.14,-.02),pr=(-26,4,-2),sp=(3,6,-2)))],[('L',.10,.26),('R',.28,.44)]),
     (.58,[(.15,dict(b=(.62,.36,.70),g=(.06,-.14,.42),pel=(.03,-.19,.08),pr=(14,6,2),sp=(14,7,2),hd=(-3,7,0),eR=(.5,-.8,-.05),eL=(.75,-.6,-.15))),(.31,dict(b=(.02,.91,.42),g=(-.08,-.08,.34),pel=(.0,-.13,.0),pr=(-14,3,-1),sp=(6,5,-1)))],[('L',.12,.27),('R',.28,.44)])]
def rec(i):
    ch=cached();te=(i+1)*.69;TT,keys,steps=REC[i];q={k:np.array(ch.ch[k](te+ch.lead.get(k,0.)),float) for k in('pel','pr','sp','hd','g','eR','eL')}
    w=360*np.round(q['pr'][0]/360)
    for k in('pr','hd'):q[k]=q[k]-[w,0,0]
    q['hd'][0]=(q['hd'][0]+180)%360-180
    m=new(TT);m.key(0,b=ch.path(te),**q);m.key(0,e=tuple(ch.W(te)[:,0])+(1.,))
    for t,kw in keys:m.key(t,**kw)
    at_guard(m,TT);end=dict(L=(.13,.36,8),R=(-.20,-.13,-44))
    for k in'LR':
        x,z,y,l,p=ball_state(ch,k,te);y-=360*np.round(y/360);f=m.foot(k,x,z,y)
        for s,a,b in steps:
            if s==k:f.step(a,b,*end[k],h=.06,heel=16);f.heel((0,p),(max(.03,a),p*.6),(a+.05,0),(TT,0))
    return m
def Q():
    """whole turn to the left, then the blade is thrown forward: the tornado leaves at .32"""
    T=1.0;m=new(T);K=m.key;at_guard(m,0)
    K(.07,pel=(-.08,-.24,-.05),pr=(-50,6,-4),sp=(-34,6,-3),hd=(-2,6,0),g=(-.15,-.09,.27),b=(-.72,.10,-.69),eR=(.9,-.4,-.2),eL=(.7,-.6,.3))
    K(.135,pel=(.0,-.21,.10),pr=(24,8,5),sp=(6,8,3),hd=(30,6,0),b=(-.55,-.02,.83),g=(-.05,-.14,.46))
    K(.175,b=(.55,-.02,.83));K(.205,pel=(.06,-.17,.20),pr=(130,8,5),sp=(14,8,3),hd=(150,4,0),b=(.98,.0,-.15),g=(.0,-.14,.48))
    K(.24,b=(.40,.02,-.92));K(.27,pel=(.06,-.17,.20),pr=(246,6,3),sp=(4,6,2),hd=(300,4,0),b=(-.62,.04,-.78),g=(-.04,-.14,.46))
    K(.31,b=(-.88,.02,.48),g=(-.05,-.15,.46))
    K(.335,pel=(.04,-.28,.24),pr=(F+4,11,4),sp=(10,14,4),hd=(F+0,10,0),g=(.0,-.13,.475),b=(-.02,-.02,1.),eR=(.6,-.75,-.1),eL=(.7,-.7,-.1))
    K(.375,b=(.76,-.03,.65),g=(.09,-.14,.46))
    K(.44,pel=(.07,-.31,.27),pr=(F+36,12,7),sp=(28,16,7),hd=(F+2,8,2),g=(.14,-.16,.36),b=(.96,-.02,-.27),eR=(.35,-.9,.1),eL=(.8,-.5,-.3))
    K(.60,pel=(.07,-.28,.22),pr=(F+38,11,6),sp=(27,14,6),hd=(F,8,0),g=(.14,-.16,.32),b=(.90,.0,-.44))
    K(.76,pel=(.02,-.18,.10),pr=(F+6,6,2),sp=(12,8,2),hd=(F,7,0),g=(.0,-.10,.40),b=(.45,.55,.70));K(.88,b=(-.10,.92,.30),g=(-.10,-.07,.28))
    at_guard(m,T,F);yaw=lambda t:float(m.ch['pr'](t+m.lead['pr'])[0])
    L,R=feet_guard(m);L.spin(.09,.31,yaw);R.spin(.10,.325,yaw,about=(.13,.36),h=.14,heel=34);L.step(.24,.345,.14,.66,F+4,h=.10);R.pivot(.34,.46,F-20)
    L.step(.66,.80,.13,.36,F+8,h=.07);R.pivot(.7,.9,F-44);tuck(m,'R',(.10,.325),(.13,.36),.34);R.heel((0,0),(.09,22),(.10,0),(.33,0),(.40,30),(.6,28),(.8,4),(T,0));return m
def W_():
    """he folds over the blade, the left palm runs along the edge, then he tears himself open and the blood is flung out: .25"""
    T=1.0;m=new(T);K=m.key;at_guard(m,0);G=guardpose()
    K(.10,pel=(-.04,-.24,-.03),pr=(-24,8,-2),sp=(-10,9,-2),hd=(8,8,4),g=(-.14,-.10,.36),b=(.84,.46,.28),eR=(.8,-.5,-.2),fpL=(.08,-.02,.40),ftL=(0,0,0,0),fistL=(10,14,8,6),eL=(.7,-.6,.1))
    K(.19,pel=(-.05,-.31,-.06),pr=(-36,13,-3),sp=(-20,16,-4),hd=(14,8,4),g=(-.17,-.12,.36),b=(.90,.42,.12),fpL=(.30,.06,.36),fistL=(12,18,10,8))
    K(.255,pel=(.02,-.11,.08),pr=(6,-6,3),sp=(12,-16,4),hd=(4,-6,0),g=(-.30,-.16,.27),b=(-.42,.06,.90),fpL=(.47,.18,.20),fistL=(4,6,4,4),eR=(.8,-.6,-.4),eL=(.6,-.7,-.3))
    K(.34,pel=(.03,-.04,.10),pr=(15,-12,4),sp=(22,-26,5),hd=(-6,-16,0),g=(-.40,-.17,.10),b=(-.90,-.02,.43),fpL=(.52,.18,-.02),fistL=(2,4,2,4))
    K(.56,pel=(.02,-.16,.06),pr=(10,-5,3),sp=(16,-16,4),hd=(-4,-6,0),g=(-.38,-.22,.12),b=(-.86,-.10,.50),fpL=(.50,.06,.02),fistL=(14,20,12,10))
    K(.80,pel=(-.01,-.11,-.01),pr=(-20,2,-1),sp=(2,3,-1),hd=(0,4,0),g=(-.20,-.14,.26),b=(-.32,.62,.72),fpL=(.08,-.28,.34),fistL=(30,50,30,36))
    at_guard(m,T);C,ch=m.c,None
    m.key(0,fpL=(.02,-.22,.26),fistL=(35,62,34,40));m.key(T,fpL=(.02,-.22,.26),fistL=(35,62,34,40));m.free_w=(.0,.07,.84,.98)
    L,R=feet_guard(m);L.pivot(.16,.30,18);L.step(.16,.262,.17,.50,14,h=.07);R.pivot(.2,.34,-30);L.step(.66,.80,.13,.36,8,h=.05);R.pivot(.7,.88,-44);return m
def E():
    """blood dash: .0-.18 one long low streak, brake, then the chain is ripped back"""
    T=.66;m=new(T);K=m.key;at_guard(m,0)
    K(.05,pel=(-.02,-.30,.02),pr=(-34,16,-3),sp=(-16,18,-3),hd=(-2,-8,0),g=(-.24,-.20,.16),b=(-.50,.10,-.86),eR=(.9,-.4,-.3),eL=(.6,-.7,.3))
    K(.12,pel=(.0,-.34,.16),pr=(-30,30,-4),sp=(-20,20,-4),hd=(-2,-20,0),g=(-.24,-.22,.12),b=(-.46,.14,-.88))
    K(.19,pel=(.0,-.33,.14),pr=(-26,20,-3),sp=(-18,14,-3),hd=(0,-6,0),g=(-.20,-.16,.22),b=(-.74,.08,-.67))
    K(.235,b=(-.62,.0,.78),g=(-.06,-.14,.44));K(.26,pel=(.03,-.32,.12),pr=(18,8,4),sp=(18,10,4),hd=(2,6,0),g=(.02,-.14,.50),b=(.10,.0,1.),eR=(.6,-.75,-.1),eL=(.7,-.7,-.1))
    K(.30,b=(.80,.04,.60),g=(.10,-.12,.42));K(.37,pel=(.03,-.27,-.02),pr=(40,2,7),sp=(28,0,7),hd=(2,4,2),g=(.16,-.08,.28),b=(.90,.18,-.40),eR=(.4,-.9,.1),eL=(.85,-.45,-.3))
    K(.50,pel=(.02,-.20,.0),pr=(16,4,3),sp=(16,5,3),hd=(0,5,0),g=(.02,-.08,.36),b=(.42,.70,.58))
    at_guard(m,T);L,R=feet_guard(m)
    L.step(.03,.185,.16,.62,6,h=.10,heel=12);R.step(.02,.10,-.18,-.42,-24,h=.05,heel=50);R.heel((0,0),(.02,0),(.10,48),(.19,40),(.30,20),(.38,10),(.45,0),(T,0));R.pivot(.2,.3,-14)
    R.step(.42,.56,-.20,-.13,-44,h=.06);L.step(.50,.63,.13,.36,8,h=.05);return m
def R_():
    """the sword climbs overhead while the crosses rise, the whole body drops with it at .55 and the blade stays in the ground; the aura rises with the body"""
    T=1.35;m=new(T);K=m.key;at_guard(m,0)
    K(.12,pel=(-.03,-.17,-.03),pr=(-26,5,-1),sp=(-4,8,-1),hd=(0,6,0),g=(-.12,-.12,.27),b=(-.20,.93,-.30),eR=(.8,-.5,-.1),eL=(.7,-.65,.1))
    K(.27,pel=(-.01,-.02,-.02),pr=(-10,-7,0),sp=(-3,-14,0),hd=(-2,-10,0),g=(-.02,.27,.22),b=(-.06,.98,-.20),eR=(.9,.0,.3),eL=(.9,.0,.3))
    K(.42,pel=(.0,.035,-.03),pr=(-4,-13,0),sp=(0,-24,0),hd=(0,-14,0),g=(.0,.34,.06),b=(-.02,.42,-.91),eR=(.9,.15,.3),eL=(.9,.15,.3))
    K(.505,pel=(.0,-.06,.08),pr=(0,3,0),sp=(0,0,0),hd=(0,10,0),g=(.0,.25,.36),b=(.0,.95,.31))
    K(.55,pel=(.0,-.33,.14),pr=(3,18,0),sp=(1,28,0),hd=(0,20,0),g=(.0,-.21,.49),b=(.0,-.27,.96),eR=(.65,-.75,-.1),eL=(.65,-.75,-.1))
    K(.60,pel=(.0,-.45,.13),pr=(4,21,0),sp=(2,34,0),hd=(0,24,0),g=(.0,-.27,.46),b=(.0,-.31,.95));K(.66,pel=(.0,-.43,.12),g=(.0,-.255,.46),b=(.0,-.30,.954));K(.88,pel=(.0,-.44,.12),pr=(3,20,0),sp=(1,32,0),hd=(0,8,0),g=(.0,-.265,.46),b=(.0,-.305,.952))
    K(1.06,pel=(-.01,-.22,.05),pr=(-10,8,0),sp=(-1,11,0),hd=(-1,4,0),g=(-.05,-.17,.42),b=(-.06,.28,.96),eR=(.75,-.6,-.2),eL=(.6,-.8,.1));K(1.21,pel=(-.02,-.13,-.02),pr=(-24,4,-1),sp=(3,6,-1),hd=(-2,6,0),g=(-.12,-.09,.30),b=(-.10,.94,.32))
    at_guard(m,T);L,R=feet_guard(m);L.step(.44,.555,.17,.60,8,h=.14,heel=26,land=10);R.pivot(.42,.55,-22);R.heel((0,0),(.10,0),(.27,8),(.42,20),(.55,40),(.66,48),(.88,46),(1.05,14),(1.12,0),(T,0));L.heel((0,0),(.555,0),(.62,10),(.88,6),(.98,0),(T,0));L.step(1.0,1.15,.13,.36,8,h=.06);R.step(1.16,1.30,-.20,-.13,-44,h=.05);return m
def Dash():
    """blink: a short ducking slip with the sword held close"""
    T=.46;m=new(T);K=m.key;at_guard(m,0)
    K(.06,pel=(.0,-.26,.06),pr=(-22,18,-3),sp=(-6,18,-2),hd=(-2,-8,0),g=(-.27,-.20,.17),b=(-.52,.16,-.84));K(.16,pel=(.0,-.31,.10),pr=(-26,24,-3),sp=(-10,18,-2),hd=(-2,-14,0),g=(-.29,-.22,.15),b=(-.50,.10,-.86))
    K(.28,pel=(.0,-.24,-.02),pr=(-28,6,-2),sp=(0,8,-1),hd=(-2,2,0),g=(-.24,-.15,.17),b=(-.52,.55,-.65));at_guard(m,T);L,R=feet_guard(m)
    L.step(.02,.12,.15,.52,6,h=.07);R.step(.03,.15,-.18,-.34,-30,h=.05,heel=30);R.step(.22,.34,-.20,-.13,-44,h=.05);L.step(.30,.43,.13,.36,8,h=.05);return m
def Guard():
    """blade across the body, left palm behind the flat; loops with small breathing"""
    T=1.6;m=Motion(Ctrl(rig),T,cyc=True);m.smooth=True
    for i in range(6):
        w=2*np.pi*i/6;b=.5-.5*np.cos(w);m.key(i*T/6,pel=(-.01+.004*np.sin(w),-.20-.008*b,-.03),pr=(-30,8,0),sp=(-6,8-1.5*b,0),hd=(-2,8,0),g=(-0.17,-0.1+.006*b,0.41),b=(.74,.63,.22),e=(-.5,.8,.35,.6),eR=(.8,-.55,-.1),fpL=(0.21,0.13+.006*b,0.43),ftL=(-70,0,0,0),fistL=(6,10,6,8),eL=(.85,-.45,.1))
    m.freehand['L']=1;m.foot('L',.14,.40,10);m.foot('R',-.22,-.20,-46);return m
def Death():
    """the blow lands, both knees go one after the other, the sword sinks point first in front to the right and carries him for a breath. then its hilt drops away under him and he falls over it on his face"""
    from fallkit import Fall
    T=2.4;m=new(T);K=m.key;at_guard(m,0);F_=Fall(m.c,knee=.086);V=np.load('/tmp/w/tex/sword-mesh.npz')['V'];TIP=1.509
    K(.13,pel=(.0,-.08,-.12),pr=(-18,-8,3),sp=(10,-16,4),hd=(8,-16,4),g=(-.10,-.06,.30),b=(-.10,.88,.46))
    K(.30,pel=(.0,-.19,-.05),pr=(-16,8,-2),sp=(-2,13,-3),hd=(-2,14,-2),g=(-.10,-.16,.36),b=(-.36,.02,.93),eR=(.7,-.7,-.1),eL=(.7,-.7,-.1))
    F_.go(K,T,yaw=(-16,4),roll=(-2,6),x=(0,.008),spy=(-6,1),spr=(-2,3),hd=[(-14,16,-2),(-14,30,-2),(-10,42,2),(-2,56,4),(6,72,4),(12,84,4),(12,80,4),(12,84,4),(12,84,4)],more={
     0:dict(g=(-.04,-.18,.34),b=(-.52,-.54,.66)),1:dict(g=(-.04,-.20,.34),eR=(.8,-.5,-.1),eL=(.7,-.7,-.1)),2:dict(g=(-.04,-.24,.34)),3:dict(g=(-.04,-.30,.28),eL=(.95,-.2,-.1),eR=(.95,-.1,-.1)),5:dict(g=(-.04,-.45,.14)),8:dict(g=(-.04,-.45,.14))})
    F_.weapon(m,V,[(.30,(-.80,.06,1.22),(-36,24,0),0),(.42,(-.90,-.030,1.30),(-39,33,0),-.04),(.54,(-.90,-.030,1.31),(-39,31,0),-.04),(.66,(-.91,-.030,1.33),(-39,24,0),-.04),(.78,(-.95,-.02,1.40),(-38.5,13,0),-.03),(.90,(-1.0,.0,1.49),(-38,3,0),-.005),(.98,(-1.02,None,1.52),(-38,0,0)),(1.10,(-1.02,None,1.53),(-38,0,0)),(T,(-1.02,None,1.53),(-38,0,0))],.22,.42,at=TIP)
    F_.head(m,.80,1.02,(60,-6,6));F_.palm(m,'L',.62,.88,.33,1.03,-18,y=.066,pitch=10,slide=(.02,.04,1.04));F_.elbow(m,'R',.70,.95,(.9,.5,.1))
    L,R=feet_guard(m);F_.feet(m,L,R,first='L',t=(.19,.38,.25,.45));return m
ALL=dict(Q=Q,W=W_,E=E,R=R_,Dash=Dash,Guard=Guard,Death=Death,**{f'Rec{i+1}':(lambda i=i:rec(i)) for i in range(5)})
def ready(n,force=False):
    """tuned clip from the cache (keyed by the source files)"""
    import hashlib,pickle,os
    h=hashlib.md5(b''.join(open('/tmp/w/rig/'+f,'rb').read() for f in('slayer_skill.py','slayer_combo.py','slayer_loco.py','ctrl.py','motion.py'))).hexdigest()[:10];p=f'/tmp/w/rig/cache/k{n}-{h}.pkl'
    LOOP=('run','idle','calm','Guard')
    m=run() if n=='run' else calm() if n=='calm' else idle() if n=='idle' else ALL[n]()
    if n!='run':m.wrap=0.
    ch=cached();grip=lambda c,t:(c.W(t),{s:tuple(float(x) for x in c.ch2['hand'+s](t)) for s in'LR'})
    if n in LOOP:m.grip0=None
    else:m.grip0=grip(ch,int(n[3:])*.69) if n.startswith('Rec') else grip(guardclip(),0.);m.grip1=None if n=='Death' else grip(guardclip(),0.)
    m.build()
    if os.path.exists(p) and not force:
        m.K['g'],m.ch2=pickle.load(open(p,'rb'));m.ch['g']=Chan(m.K['g'],m.cyc,0.,m.smooth);m._roll();return m
    if n not in LOOP:relax(m,1,verbose=False)
    m._roll();m.swivel(fps=40 if n=='run' else 30);pickle.dump((m.K['g'],m.ch2),open(p,'wb'));return m
if __name__=='__main__':
    from opt import st_
    n=sys.argv[1];m=ready(n);print(n,end=' ');st_.summary(m)
    if len(sys.argv)>2:ts=[float(x) for x in sys.argv[2].split(',')];strip(m,ts,sys.argv[3].split(','),f'/tmp/w/s/k{n}.jpg',w=360,h=360,cols=len(ts))
