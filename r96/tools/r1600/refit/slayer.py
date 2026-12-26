"""the slayer's front at the size of the game (one texel of the screen = 1 cm): the face sank into olive hair and the legs were one flat dark mass. after the 2D front: black hair, a face in the light, black trousers with lit folds, steel on boots and shins, embers in the cracks.
only the picture changes (repaint.mjs): the shape, the coat and the blade stay as they are"""
import sys;sys.path.insert(0,'/tmp/w/r30')
import kit;kit.S=2192
from kit import *
s=Hero('slayer').bake();COAT,LEGS,HEAD,GL,GR,PL,PR,CHEST=range(8)
P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);o=s.C[s.m].copy();c0=o.copy();em=s.E[s.m].copy()
mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None];INK=np.array([.040,.036,.042])
def put(t,c):
    global o
    c=np.asarray(c,float);o=mix(o,c if c.ndim==2 else np.tile(c,(len(P),1)),np.clip(t,0,1))
rel=lambda k,p=.6:np.where(k,lum(o)/np.median(lum(o[k])),1.)**p
n2=noise3(P,38.,4);fold=noise3(P*[1,.28,1]+[0,3,0],46.,31);fine=noise3(P,130.,32);l=lum(c0)
hot=np.clip((c0[:,0]-1.6*np.maximum(c0[:,1],c0[:,2])-.05)/.10,0,1)      # the embers and the red rags keep their colour
# ---- head: black hair with a cold light on the strands, a pale face
hd=pt==HEAD;skin=hd&(c0[:,0]-c0[:,2]>.055)&(l>.17)&(z>-.03)&(y<1.625);hair=hd&~skin&(y>1.50)
q=ss(.085,.26,l+.010*n2);put(hair*1.,(np.array([.040,.036,.046])[None]*(1-q[:,None])+np.array([.205,.200,.235])[None]*q[:,None])*np.clip(rel(hair,.45),.6,1.45)[:,None])
t_=np.clip(l/.60,.2,1.3);k=skin&(y>1.50);put(k*ss(.15,.34,l)*.95,np.clip(c0/np.maximum(l,.05)[:,None]*(.820*t_**.70)[:,None]*np.array([1.01,.995,.985]),0,1))
# ---- legs: axis of each leg, angle round it (0 = front)
lg=pt==LEGS;ay=np.linspace(0,.95,39);K=lg&(x>.01);S_=[K&(np.abs(y-v)<.02) for v in ay];ax_=np.array([np.median(x[q]) for q in S_]);az_=np.array([(np.percentile(z[q],3)+np.percentile(z[q],97))/2 for q in S_]);cx,cz=np.interp(y,ay,ax_),np.interp(y,ay,az_)
an=np.degrees(np.arctan2(ax-cx,z-cz));front=np.exp(-((an-8)/50.)**2);cool=1-hot
# trousers: black with a breath of cold, the plane that looks at the camera is lighter, long folds
k=lg&(y>.405);put(k*ss(1.0,.95,y)*cool,np.array([.070,.069,.077])[None]*(.48+1.15*front)[:,None]*np.clip(rel(k,.60),.55,1.7)[:,None]*(1+.08*fine)[:,None])
put(k*ss(.45,1.35,fold)*(.25+.75*front)*.60*cool,[.215,.210,.228]);put(k*ss(-.6,-1.5,fold)*.5*cool,INK*.7)
# greaves and boots: steel. a broad lit plane down the shin, dark sides
g=lg&(y<=.405);pl=np.clip(rel(g,.95),.35,2.3);m_=np.exp(-((an-4)/32.)**2);put(g*ss(.405,.395,y)*cool,(np.array([.085,.082,.096])*(1-m_)[:,None]+np.array([.235,.230,.250])*m_[:,None])*pl[:,None]*(1+.06*fine)[:,None])
put(line(y-.392,.0050)*g*(z>cz-.02)*cool,[.52,.50,.53]);put(line(y-.379,.0040)*g*cool,INK*.6)
put(g*(y<.024),INK*.8);put(line(y-.028,.0026)*g*.8,[.36,.34,.37])
# a crack of embers down the shin: long enough to be seen
w=.0062*(1+.5*noise3(P,60.,7));u=ax-cx-.006-.011*np.sin(y*46.)-.006*np.sin(y*97.+1.);lo=ss(.150,.175,y)*ss(.352,.330,y)*g*(z>cz);c=ss(w,w*.45,np.abs(u))*lo;put(ss(w*2.4,w*1.1,np.abs(u))*lo*.85,[.10,.016,.012]);put(c,[1.,.30,.16]);em+=np.array([.95,.13,.05])[None]*(c*.95)[:,None]
b_=ss(.0050,.0025,np.abs(u-.55*(y-.262))) *ss(.262,.268,y)*ss(.318,.300,y)*g*(z>cz);put(b_,[1.,.28,.14]);em+=np.array([.85,.11,.04])[None]*(b_*.9)[:,None]
# the coat: charcoal, not olive
k=pt==COAT;put(k*.85*cool,np.clip((c0*.45+.55*l[:,None])*np.array([1.03,.985,1.06]),0,1))
# breast plate and gloves: one step lighter in the middle
k=pt==CHEST;put(k*.9*cool,np.clip(c0*np.array([1.42,1.40,1.46]),0,.85));k=(pt==GL)|(pt==GR);put(k*.75*cool,np.clip(c0*np.array([1.14,1.18,1.28]),0,.9))
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=np.clip(em,0,1);s.save(84)
# ---- the end of the grip was a black disc: a red stone in a gold ring, like the one in the guard. the picture of the sword is laid along its length (u), so rings round the axis are bands of u
A,E=[np.asarray(Image.open(f'{R}raw/swd-{k}.webp').convert('RGB'),np.float32)/255 for k in('map','emi')]
def band(I,a,b,c,t=1.):
    H,W=I.shape[:2];u,v=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H);k=(ss(a-.0006,a+.0006,u)*ss(b+.0006,b-.0006,u)*(np.abs(v-.5)<.075))[...,None]*t;I[:]=I*(1-k)+np.asarray(c)*k
band(A,.0,.0255,[.10,.095,.105]);band(A,.0205,.0240,[.62,.45,.20]);band(A,.0,.0200,[.60,.030,.030]);band(A,.0,.0150,[.95,.20,.14]);band(E,.0,.0200,[.42,.02,.01]);band(E,.0,.0150,[.80,.10,.05]);band(A,.0300,.0420,[.30,.29,.31],.8)
for k,I in(('map',A),('emi',E)):Image.fromarray((np.clip(I,0,1)*255+.5).astype(np.uint8)).save(f'{R}out/swd-{k}.webp','WEBP',quality=88,method=4)
