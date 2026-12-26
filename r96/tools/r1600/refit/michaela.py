"""Michaela, the back: black armour with a lit rose cross, white plates over the loins, a dark waist, wine coloured lining, cut tails (after her 2D back and the portrait)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('michaela');COAT,BODY,HEAD,TAIL,VL,GL,GR,PL,PR,VR,PACK=range(11)
# ---- the lopsided pack goes, the hole it hid is closed with the cloth of the other side ----
q=s.V[s.F].mean(1);SHO,ELB=np.array([.128,1.292,-.006]),np.array([.236,1.092,-.004]);dr=unit(ELB-SHO);inn=np.array([dr[1],-dr[0],0])
def box(p,m=0.,o=0.):
    d=p-SHO;w=d-(d@dr)[:,None]*dr;return (p[:,0]>.030-m)&(p[:,0]<.215+m+o)&(p[:,1]>1.055-m)&((p[:,1]<1.262+m)|((p[:,0]>.080-m)&(p[:,1]<1.352+m)))&(p[:,2]<.040+m)&(w@inn>-.026-m-o-.03*(p[:,1]>1.262))
# her left side and the inside of the left arm had been cut and capped for the pack: that whole corner is taken from the other side
drop=(box(q,.002)&np.isin(s.L,[COAT,BODY]))|(s.L==PACK);mp0=mirror_patch(s,drop,np.isin(s.L,[COAT,BODY])&(q[:,0]<0),lambda p:box(p,0.),rings=2);print('out',drop.sum(),'in',len(s.F)-mp0)
print('faces',len(s.F))
s.bake();P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);sg=np.where(x>=0,1,-1);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy()
bump=lambda a,c,w:np.clip(1-np.abs(a-c)/w,0,1)
def warp(V):
    A=np.degrees(np.arctan2(np.abs(V[:,0]),V[:,2]));D=.115*bump(A,118,30)**1.1-.045*bump(A,176,26)+.012*bump(A,150,12)-.015*bump(A,84,14);t=ss(.76,.42,V[:,1])**1.3;Q=V.copy();Q[:,1]-=D*t;rad=unit(V*[1,0,1])
    return Q+rad*(.018*bump(A,118,30)*ss(.50,.28,Q[:,1])*t-.017*np.exp(-((V[:,1]-.80)/.085)**2)*ss(55,85,A)*ss(178,160,A))[:,None]
INK=np.array([.058,.058,.070]);INK2=np.array([.115,.115,.135]);WINE=np.array([.330,.095,.175]);ROSE=np.array([.90,.34,.56]);WH=np.array([.80,.80,.83])
ang=np.degrees(np.arctan2(ax,z));kc=pt==COAT;out=(N*unit(P*[1,0,1])).sum(1);lin=kc&(out<.05)&(y<.98);cl=kc&~lin;mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
n1,n2=noise3(P,14.,3),noise3(P,38.,4);vert=noise3(np.stack([ang*sg/4.6,y*1.0,0*x],1),1.,18);vert2=noise3(np.stack([ang*sg/1.8,y*1.5,0*x],1),1.,19)
E=rim(s,COAT);Ea=np.degrees(np.arctan2(np.abs(E[:,0]),E[:,2]));E=E[(E[:,1]<.95)&((Ea>166)|(E[:,1]<.60)|(Ea<50))];de,_=cKDTree(E).query(P,distance_upper_bound=.3,workers=4);de=np.where(np.isfinite(de),de,.3)
l0=lum(o);print('white of the coat',np.median(o[cl&(y<.8)&(y>.55)],0).round(3),'lining',np.median(o[lin],0).round(3))
sk=ss(1.02,.76,y)*cl*(l0>.35);fold=np.clip(.55*vert+.35*vert2,-1.2,1.2);o*=(1+.07*fold*sk)[:,None];dp=.26*ss(.20,.95,-fold)*sk;o=mix(o,o*np.array([.45,.42,.60]),dp)
climb=ss(.17,.0,np.clip(y-.40,0,1)-.04*vert-.03*vert2)*cl*(l0>.35)*(y<.75);o=mix(o,o*np.array([.62,.42,.54]),.62*climb)
k=lin&(l0>.22);o=np.where(k[:,None],WINE[None]*(np.clip(l0/np.median(l0[k]),.6,1.4)*(1+.12*vert))[:,None],o)
r=line(de-.0345,.0026)*cl*(y<.90)*((ang>160)|(y<.62)|(ang<45));o=mix(o,ROSE*.86,.9*r)
# small cross sewn on each side tail
Pw=warp(P);kk=cl&(z<0)&(np.abs(ang-138)<4)&(np.abs(y-.555)<.012);c0=np.array([np.abs(Pw[kk,0]).mean(),Pw[kk,1].mean(),Pw[kk,2].mean()]);n0=unit((N[kk]*np.c_[sg[kk],np.ones((kk.sum(),2))]).mean(0));u0=unit(np.array([0,1,0])-n0*n0[1]);e0=np.cross(u0,n0);q=np.stack([np.abs(Pw[:,0]),Pw[:,1],Pw[:,2]],1)-c0;u,v=np.abs(q@e0),np.abs(q@u0);box=lambda a,b,w,h:np.maximum(a-w,b-h)
cr=np.minimum(box(u,v,.0105,.034),box(u,v,.034,.0105));fz=cl*(z<0);o=mix(o,INK2,ss(.0068,.0052,cr)*fz);o=mix(o,ROSE,ss(.0008,-.0008,cr)*fz)
# ---- pieces ------------------------------------------------------------------------------------
s.C[s.m]=o;s.E[s.m]=em;s.O[s.m]=rgh;s.grow(300);SH,CO,PB,LU=s.room(400,290),s.room(180,180),s.room(96,120),s.room(160,48);print('rooms',SH,CO,PB,LU,'strip',s.shelf)
s.even=True
wy=[(1.300,.030,.052),(1.285,.066,.070),(1.255,.092,.095),(1.215,.106,.110),(1.160,.110,.114),(1.105,.104,.108),(1.060,.092,.096),(1.020,.072,.080),(.985,.046,.05),(.950,.020,.022),(.925,.002,.002)];YY=np.array([a for a,_,_ in wy]);WW=np.array([b for _,b,_ in wy]);ys=np.r_[1.300,1.285,1.255,1.215,1.175,1.135,1.095,1.06,1.02,.985,.95,.925];nu=13;wd=np.interp(-ys,-YY,WW);wd[-1]=.004
# the sides stop where the cloth turns away from the back
def reach(a):
    xs=np.arange(.02,.125,.003);p,n,_=on_cloth(s,np.c_[-xs,np.full(len(xs),a)],[COAT],0.,lost=True);ok=(np.abs(p[:,0]+xs)<1e-4)&(np.abs(p[:,2])<1)&(n[:,2]<-.42);k=np.flatnonzero(~ok);return xs[k[0]-1] if len(k) and k[0]>0 else xs[-1]
rc=np.array([reach(a) for a in ys]);rc=np.minimum(rc,np.minimum(np.r_[rc[1:],9]+.012,np.r_[9,rc[:-1]]+.012));wd=np.minimum(wd,rc-.002);wd[-1]=.004;print('half widths',wd.round(3))
X=np.stack([np.stack([-np.linspace(-1,1,nu)*w,np.full(nu,a)],1) for a,w in zip(ys,wd)]);H=np.full(X.shape[:2],.0085);H[:,0]=H[:,-1]=.0050;H[0]=H[-1]=.0050
slab(s,X,H,SH,[COAT],stiff=.014,sink=.003,turn=True)
yt,yb=ys[0],ys[-1]
for sx in(1,-1):      # straps over the shoulders
    pts=[(.070,1.268),(.072,1.300),(.075,1.325),(.080,1.345)];Q=[]
    for a,b in pts:Q.append([[sx*(a-t*.0125*sx),b] for t in(-1,0,1)])
    slab(s,np.array(Q),np.tile([.0055,.0080,.0055],(4,1)),PB,[COAT,BODY],sink=.002)
oc=np.array([(-.030,.047),(.030,.047),(.047,.026),(.047,-.030),(.026,-.050),(-.026,-.050),(-.047,-.030),(-.047,.026)]);poly(s,oc+[0,1.212],.023,CO,[COAT],bevel=.006)
for i,(yy,w) in enumerate(((1.128,.054),(1.094,.047),(1.060,.039))):poly(s,[(-w,yy+.010),(w,yy+.010),(w*.90,yy-.012),(w*.25,yy-.016),(-w*.25,yy-.016),(-w*.90,yy-.012)],.0155,LU,[COAT],bevel=.0035)
print('pieces',len(s.F)-s.nf0,'tris, all',len(s.F))
rimx=[np.r_[X[0],X[1:,-1],X[-1][::-1],X[::-1,0]]];m=back_mask(rimx,s,blur=.008)*(z<0)*np.isin(pt,[COAT,BODY])*(y>.88);o=s.C[s.m0()] if hasattr(s,'m0') else o;o=mix(o,o*np.array([.42,.40,.50]),np.clip(m,0,1));mm=np.zeros((s.H,S),bool);mm[:S]=s.m[:S];s.C[mm]=o
def pic_shell(u,v):
    Y=yt+(yb-yt)*np.interp(v,np.linspace(0,1,len(ys)),(ys-yt)/(yb-yt));w=np.interp(-Y,-ys,wd);X_=(u-.5)*2*w;a=np.abs(X_);e=np.minimum((w-a),np.minimum(yt-Y,.05));c=np.ones(u.shape+(3,))*INK*(1.15+.5*np.clip((Y-1.0)/.3,0,1))[...,None]
    def put(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    # ribs of the quilted sides, dark seams, light rolled edge
    q=np.sin((Y*1.0+a*.55)*2*np.pi/.024);c=c*(1+.32*np.clip(q,-1,1)*(a>.056)*(Y>1.03)*(Y<1.25))[...,None]
    c=put(c,line(a-.054,.0016)*(Y>1.0),INK*.35);c=put(c,line(a-.0575,.0014)*(Y>1.0),[.26,.26,.30]);d=(Y-1.035)-(-a*.55);c=put(c,line(d,.0018),INK*.35);c=put(c,line(d+.0035,.0014)*.8,[.26,.26,.30])
    c=put(c,ss(.0048,.0030,e),[.33,.33,.38]);c=put(c,line(e-.0070,.0011)*.8,INK*.4)
    for yy in(1.005,.978,.952):t=np.hypot(X_,Y-yy);c=put(c,ss(.0050,.0042,t),[.52,.52,.57]);c=put(c,ss(.0022,.0016,t),INK)
    t=ss(.0052,.0040,np.maximum(a-.0,np.abs(Y-1.155)-.0*0));return c
s.fill(SH,lambda u,v:pic_shell(v,u),rough=.48,metal=.25)
def cross(X_,Y,w,h):a,b=np.abs(X_),np.abs(Y);return np.minimum(np.maximum(a-w,b-h),np.maximum(a-h,b-w))
def pic_core(u,v):
    X_,Y=(.5-u)*2,(.5-v)*2;d=cross(X_,Y,.165,.56);e=np.maximum(np.maximum(np.abs(X_),np.abs(Y)),(np.abs(X_)+np.abs(Y))*.70);c=np.ones(u.shape+(3,))*(WH*(1.02+.10*Y[...,None]))
    def put(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    c=put(c,ss(.84,.80,e),INK*1.2);c=put(c,line(e-.80,.018),[.02,.02,.03]);c=put(c,ss(.10,.07,d),[.25,.05,.12]);c=put(c,ss(.02,-.02,d),[1.,.62,.78]);c=put(c,ss(-.07,-.13,d),[1.,.90,.95])
    for a in(-1,1):
        for b in(-1,1):t=np.hypot(X_-a*.60,Y-b*.60);c=put(c,ss(.060,.045,t),[.50,.50,.55])
    return c
def glow_core(u,v):
    X_,Y=(.5-u)*2,(.5-v)*2;d=cross(X_,Y,.165,.56);return (ss(.02,-.05,d)*.95+.28*np.exp(-np.clip(d,0,9)/.10)*(d<.45))[...,None]*np.array([.95,.26,.52])
s.fill(CO,pic_core,glow_core,.40,.3)
s.fill(PB,lambda u,v:(INK*1.25*(1+.5*(1-np.abs(u-.5)*2)))[...,None]*0+np.where((np.abs(u-.5)>.40)[...,None],INK*.5,INK2*1.05)+(line(v-.62,.045)+line(v-.42,.045))[...,None]*np.array([.36,.36,.40]) if False else np.clip(np.where((np.abs(u-.5)>.40)[...,None],INK*.6,INK2*1.05)+(line(v-.62,.05)+line(v-.40,.05))[...,None]*np.array([.34,.34,.38]),0,1),rough=.5,metal=.2)
s.fill(LU,lambda u,v:WH*(1.04-.30*v)[...,None]*(1-.55*line(np.abs(u-.5)-.33,.012))[...,None]*(1-.8*ss(.05,.03,np.hypot((np.abs(u-.5)-.42)*3.3,v-.42)))[...,None],rough=.42,metal=.1)
# ---- cut of the skirt ---------------------------------------------------------------------------
s.even=False;s.weld();V=s.V;kv=np.zeros(len(V),bool);kv[np.unique(s.F[s.L==COAT])]=True;k=kv&(V[:,1]<.96)&(np.abs(V[:,0])<.36);V1=np.where(k[:,None],warp(V),V);s.renormal(V1,k);print('lowest cloth',V1[k,1].min().round(3));seal(s);s.save()
