"""Lauren, the back: layered silver plates in a V, a lit spine, a silver belt, a violet coat with lit signs and pointed tails (after the 2D back and the portrait)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('lauren');SK,BODY,CHEST,COL=0,1,9,4
bump=lambda a,c,w:np.clip(1-np.abs(a-c)/w,0,1);mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
def warp(V):
    A=np.degrees(np.arctan2(np.abs(V[:,0]),V[:,2]));D=.110*bump(A,156,20)-.020*bump(A,178,8)-.035*bump(A,130,18)+.075*bump(A,104,20);t=ss(.72,.33,V[:,1])**1.3;Q=V.copy();Q[:,1]-=D*t;rad=unit(V*[1,0,1]);return Q+rad*(.016*bump(A,156,24)*t-.018*np.exp(-((V[:,1]-.79)/.085)**2)*ss(55,85,A)*ss(178,160,A))[:,None]
s.bake();P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);sg=np.where(x>=0,1,-1);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy();l0=lum(o)
put=lambda t,c:globals().__setitem__('o',mix(o,np.asarray(c)*np.ones(3),np.clip(t,0,1)));lit=lambda t,c:globals().__setitem__('em',np.maximum(em,np.clip(t,0,1)[:,None]*np.asarray(c)))
ang=np.degrees(np.arctan2(ax,z));k=(pt==SK)|(pt==COL);sk=pt==SK;out=(N*unit(P*[1,0,1])).sum(1);lin=sk&(out<.05)&(y<.98);cl=sk&~lin
n1,n2=noise3(P,14.,3),noise3(P,38.,4);vert=noise3(np.stack([ang*sg/4.4,y*.9,0*x],1),1.,8);vert2=noise3(np.stack([ang*sg/1.8,y*1.4,0*x],1),1.,9);fold=np.clip(.55*vert+.35*vert2,-1.2,1.2)
VIO=np.array([.185,.085,.330]);DRK=np.array([.070,.058,.110]);SIL=np.array([.60,.58,.66]);GL=np.array([.70,.42,1.]);EM=np.array([.42,.16,.85]);LINC=np.array([.135,.060,.270])
sat=(o.max(1)-o.min(1))/(o.max(1)+.02);gold=k&(o[:,1]>o[:,2]*1.04)&(o[:,0]>o[:,2]*1.2)&(l0>.20);pink=~np.isin(pt,[2,3])&(sat>.32)&(o[:,0]>o[:,1]*1.45)&(o[:,0]>o[:,2]*.95)&~gold
from scipy.ndimage import binary_dilation
G=np.zeros(s.m.shape,bool);G[s.m]=gold;G=binary_dilation(G,iterations=2)&s.m;gold=G[s.m]&k
base=np.median(l0[cl&pink&(y<.9)]);rel=np.where(gold,1.,np.clip(l0/base,.45,1.9));low=ss(.98,.75,y)*cl;shd=(rel**.85*(1+.15*fold*low-.20*ss(.25,.95,-fold)*low))[:,None]
kk=pink|gold;o=np.where(kk[:,None],np.where(lin[:,None],LINC,VIO)*shd,o)
o=np.where((k&~kk)[:,None],o*np.array([.80,.80,1.12]),o)
climb=ss(.24,.0,np.clip(y-.34,0,1)-.05*vert-.03*vert2)*cl*(y<.75);o=mix(o,o*np.array([.36,.34,.50]),.75*climb)
# signs: the old curls, now lit violet
Gd=distance_transform_edt(~(G&s.m))[s.m];gm=np.where(gold,1.,np.clip(1-Gd/6.,0,1)*.0);put(gm*(y<.95)*(pt==SK),GL*.92);lit(gm*(y<.95)*(pt==SK)*.95,EM);halo=np.clip(1-Gd/9.,0,1)*cl*~gold;put(halo*.30,GL*.35);lit(halo*.16,EM)
gc=gold&(pt==COL);put(gc*1.,SIL*.9)
# hem: dark band, lit line
E=rim(s,SK);Ea=np.degrees(np.arctan2(np.abs(E[:,0]),E[:,2]));E=E[E[:,1]<.90];Ea=np.degrees(np.arctan2(np.abs(E[:,0]),E[:,2]));low=np.array([E[np.abs(Ea-q)<6,1].min(initial=9) for q in np.arange(0,181,3)]);E=E[(Ea>172)|(Ea<60)|(E[:,1]<low[np.clip(Ea/3,0,60).astype(int)]+.045)|((Ea>164)&(E[:,1]<.60))];de,_=cKDTree(E).query(P,distance_upper_bound=.3,workers=4);de=np.where(np.isfinite(de),de,.3)
on=cl&(y<.90);put(ss(.0300,.0275,de)*on*~gold,DRK*(1+.25*n2[:,None]));put(line(de-.0335,.0028)*on*~gold,SIL*(1+.2*n2[:,None]));rgh[:,2]=np.maximum(rgh[:,2],.6*line(de-.0335,.0028)*on)
# back of the bodice
b=np.isin(pt,[BODY,CHEST])&(z<-.015)&(ax<.165)&(y>.965)&(y<1.45)&(N[:,2]<.35);w=b*ss(.965,.985,y);lb=np.clip(l0/np.median(l0[b]),.55,1.7);o=mix(o,np.array([.135,.085,.225])*lb[:,None],w*.92)
for c0 in(.052,.094):put(line(ax-(c0+.10*np.abs(y-1.06)),.0020)*b*.9,DRK*.5);put(line(ax-(c0+.10*np.abs(y-1.06))-.0048,.0013)*b*.6,[.30,.24,.42])
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=np.clip(em,0,1);s.O[s.m]=rgh
# ---- plates --------------------------------------------------------------------------------------
s.grow(170);PL,SP,BT,BK=s.room(220,150),s.room(70,150),s.room(300,34),s.room(110,90);B=[BODY,CHEST]
for sx in(1,-1):
    for y0,w,wd,h in((1.112,.088,.034,.010),(1.157,.104,.036,.0115),(1.204,.116,.040,.013)):
        U=np.linspace(0,1,9);X=.0185+(w-.0185)*U;up=1.0*(X-.0185);G=[]
        for v in(1,.5,0):G.append(np.stack([X+(1-v)*.010*U**3,y0+up+wd*v*(1-.35*U**2)+(1-v)*.010*U**3],1))
        slab(s,np.stack(G)*[sx,1],np.outer([.0045,h,.0045],np.linspace(1,.7,9)),PL,B,stiff=.02,sink=.003)
poly(s,[(0,1.262),(.0165,1.205),(.0125,1.06),(0,1.018),(-.0125,1.06),(-.0165,1.205)],.0215,SP,B,bevel=.005)
nu=11;xs=np.linspace(-.132,.132,nu);wx=1-.75*ss(.075,.132,np.abs(xs));slab(s,np.stack([np.stack([-xs,.988+yy*wx+.05*np.abs(xs)],1) for yy in(.012,0,-.012)]),np.outer([.0050,.0080,.0050],np.ones(nu)),BT,B,stiff=.02,sink=.003)
poly(s,[(0,1.022),(.030,1.006),(.024,.974),(0,.944),(-.024,.974),(-.030,1.006)],.0165,BK,B+[SK],bevel=.005)
print('pieces',len(s.F)-s.nf0)
def Pp(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
def pl(u,v):
    e=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v));c=np.ones(u.shape+(3,))*SIL*(.70+.42*(1-v))[...,None];c=Pp(c,ss(.10,.075,e)*(1-ss(.055,.03,e))*.75,DRK*2.2);return Pp(c,ss(.045,.02,e)*.6,[.88,.86,.94])
def sp(u,v):
    X=np.abs(u-.5)*2;c=np.ones(u.shape+(3,))*SIL*(.95-.35*v)[...,None];c=Pp(c,ss(.62,.56,X),DRK*.8);d=X/.36+np.abs(v-.34)/.24;c=Pp(c,ss(1.05,.95,d),GL);return Pp(c,line(X,.10)*ss(.60,.64,v)*ss(.92,.88,v),GL)
gsp=lambda u,v:np.clip(ss(1.05,.85,np.abs(u-.5)*2/.36+np.abs(v-.34)/.24)+line(np.abs(u-.5)*2,.10)*ss(.60,.64,v)*ss(.92,.88,v),0,1)[...,None]*EM
s.fill(PL,pl,rough=.34,metal=.75);s.fill(SP,sp,gsp,.36,.6)
s.fill(BT,lambda u,v:Pp(np.ones(u.shape+(3,))*SIL*(.92-.35*v)[...,None],line(v-.5,.10)*.8,DRK),rough=.36,metal=.7)
s.fill(BK,lambda u,v:Pp(Pp(np.ones(u.shape+(3,))*SIL*(1.0-.3*v)[...,None],ss(.62,.56,np.abs(u-.5)*2/1.+np.abs(v-.42)/.9),DRK*.7),ss(1.05,.92,np.abs(u-.5)*2/.34+np.abs(v-.42)/.26),GL),lambda u,v:ss(1.05,.85,np.abs(u-.5)*2/.34+np.abs(v-.42)/.26)[...,None]*EM,.34,.7)
# ---- cut -----------------------------------------------------------------------------------------
s.weld();V=s.V;kv=np.zeros(len(V),bool);kv[np.unique(s.F[s.L==SK])]=True;k=kv&(V[:,1]<.94);V1=np.where(k[:,None],warp(V),V);s.renormal(V1,k);print('lowest',V1[k,1].min().round(3));seal(s,sweep=False);s.save(84)
