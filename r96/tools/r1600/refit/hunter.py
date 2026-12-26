"""Hunter, the back: black leather with crimson plates on the shoulder blades, a black hood round the neck, leather tails under the belt, and a torn red cloth that reaches the middle of her back (after her 2D back and the portrait)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('hunter');CL,BODY,HEAD,HAIR,COL,QV=0,1,2,3,4,9;mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
s.bake();P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy();l0=lum(o)
put=lambda t,c:globals().__setitem__('o',mix(o,np.asarray(c)*np.ones(3),np.clip(t,0,1)))
BL=np.array([.088,.074,.080]);CR=np.array([.235,.026,.038]);CD=np.array([.130,.016,.024]);BR=np.array([.120,.074,.054]);SIL=np.array([.56,.55,.58]);RED=np.array([.270,.020,.030])
n1,n2,n3=noise3(P,14.,3),noise3(P,42.,4),noise3(P,110.,5);cloth=~np.isin(pt,[HEAD,HAIR]);sat=(o.max(1)-o.min(1))/(o.max(1)+.02)
red=cloth&(sat>.38)&(o[:,0]>o[:,1]*1.75)&(o[:,2]>o[:,1]*.80);brown=cloth&(sat>.28)&(o[:,0]>o[:,1]*1.18)&(o[:,1]>o[:,2]*1.12)
rel=lambda m:np.clip(l0/np.median(l0[m]),.45,2.0)
leather=(1+.10*n2+.06*n3)
# crimson stays on the shoulders, the fore arms, the knees, the collar and the plates; the rest of the red becomes black leather
body=pt==BODY;keep=np.isin(pt,[COL,5,6,7,8])|(body&(y>.40)&(y<.50))|((pt==QV)&(y>.90)&(x>.19));kr=red&keep&(pt!=CL);kb=red&~keep&(pt!=CL)
o=np.where(kr[:,None],CR*(rel(kr)**.9*leather)[:,None],o);o=np.where(kb[:,None],BL*(rel(kb)**.9*leather)[:,None],o);o=np.where(brown[:,None],BR*(rel(brown)**.95)[:,None],o)
strap=body&((y>.70)&(y<.80))&red;o=np.where(strap[:,None],CR*rel(strap)[:,None],o)
rgh[:,1]=np.where(kb|kr,.46,rgh[:,1])
old=pt==CL;vs=noise3(np.stack([z*34,y*1.6,x*34],1),1.,41);o[old]=(RED*(np.clip(l0/np.median(l0[old]),.5,1.7)*(1+.16*vs))[:,None])[old];ink=ss(.80,.44,y+.05*vs)*old*.95;put(ink,[.030,.010,.015])
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=np.clip(em,0,1);s.O[s.m]=rgh
def nearest(V,part,k=24,r=.03):
    f=np.isin(s.L[:s.nf0],part);v=np.unique(s.F[:s.nf0][f]);d,i=cKDTree(s.V[v]).query(V,k=k);w=np.exp(-(d/r)**2)+1e-6;J=np.zeros((len(V),len(s.names)))
    for q in range(k):[np.add.at(J,(np.arange(len(V)),s.JO[v[i[:,q]],t]),w[:,q]*s.W[v[i[:,q]],t]/255.) for t in range(4)]
    return J/J.sum(1,keepdims=True)
s.grow(230);B=[BODY,QV]
# ---- plates on the shoulder blades ---------------------------------------------------------------
PL=s.room(260,220);PB=[BODY,7,8]
for sx in(1,-1):
    U=np.linspace(0,1,8);G=[]
    top=np.interp(U,[0,.75,1],[1.300,1.322,1.292]);bot=np.interp(U,[0,.22,1],[1.168,1.118,1.236]);X=.0165+U*.098
    for v in np.linspace(0,1,6):G.append(np.stack([X*(1-.10*v*U),top+(bot-top)*v],1))
    H=np.full((6,8),.0125);H[0]=H[-1]=.0055;H[:,0]=.0075;H[:,-1]=.0045;slab(s,np.stack(G)*[sx,1],H,PL,PB,stiff=.02,sink=.003)
def plate(u,v):
    e=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v));c=np.ones(u.shape+(3,))*CR*(1.15-.45*v)[...,None];Pp=lambda c,t,k:c*(1-np.clip(t,0,1)[...,None])+np.asarray(k)*np.clip(t,0,1)[...,None]
    q=v-.18*np.abs(u-.45)*1.2
    for k in(.30,.56,.80):c=Pp(c,line(q-k,.012),CD*.35);c=Pp(c,ss(k-.10,k,q)*(q<k)*.45,CD*.6);c=Pp(c,line(q-k-.022,.009)*.5,[.62,.16,.18])
    c=Pp(c,ss(.075,.060,e),BL*.55);return Pp(c,ss(.048,.036,e),SIL*(1.05-.35*v)[...,None])
s.fill(PL,plate,rough=.42,metal=.25)
# ---- hood lying round the neck -------------------------------------------------------------------
HD=s.room(520,200);nt,ns=40,12;th=np.linspace(0,2*np.pi,nt+1);ph=np.linspace(0,2*np.pi,ns+1);Tn,Ph=np.meshgrid(th,ph,indexing='ij');bk=(1-np.cos(Tn))/2;bk2=np.clip(bk,0,1)**2.2;fold=np.sin(Tn*7+1.1*np.sin(Ph*2))*.0032+np.sin(Tn*3+Ph*3)*.0026
cy=1.352+.018*bk-.030*bk2;ry=.026+.040*bk2+fold;rx=.021+.013*bk2+fold;a0,b0=.098+.010*bk,.086+.010*bk;tilt=.55*bk2
u_,v_=np.cos(Ph)*rx,np.sin(Ph)*ry;r_=u_*np.cos(tilt)-v_*np.sin(tilt)*.5;V=np.stack([np.sin(Tn)*(a0+r_),cy+v_*np.cos(tilt)*1.0+u_*np.sin(tilt)*.3-.020*np.cos(Tn)**2*(np.cos(Tn)>0),np.cos(Tn)*(b0+r_)-.012],-1).reshape(-1,3)
I=np.arange((nt+1)*(ns+1)).reshape(nt+1,ns+1);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();F=np.r_[np.c_[a,b,c],np.c_[a,c,d]]
V=V.reshape(nt+1,ns+1,3);V[-1]=V[0];V[:,-1]=V[:,0];V=V.reshape(-1,3);fc=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);cen=np.repeat(V.reshape(nt+1,ns+1,3).mean(1),ns+1,0)
if (fc*(V[F].mean(1)-cen[F].mean(1))).sum()<0:F=F[:,::-1]
Nn=np.zeros_like(V);[np.add.at(Nn,F[:,k],np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])) for k in range(3)];Nn=Nn.reshape(nt+1,ns+1,3);Nn[0]=Nn[-1]=Nn[0]+Nn[-1];Nn[:,0]=Nn[:,-1]=Nn[:,0]+Nn[:,-1];Nn=unit(Nn.reshape(-1,3))
x0,y0,w,h=HD;uv=np.c_[(x0+1+Tn.ravel()/2/np.pi*(w-2))/S,(y0+1+Ph.ravel()/2/np.pi*(h-2))/s.H];s.add(V,F,uv,skin4(nearest(V,[BODY],48,.06)),N=Nn)
def hood(u,v):
    p=np.stack([u*9,v*2.2,0*u],-1).reshape(-1,3);a=noise3(p,1.,21).reshape(u.shape);b=noise3(p*[4,1.4,1],1.,22).reshape(u.shape);t=.95+.34*a+.16*b;return (np.array([.082,.072,.082])*t[...,None])
s.fill(HD,hood,rough=.82)
# ---- leather tails under the belt ----------------------------------------------------------------
TL,TR=s.room(120,190),s.room(120,190);ST_=s.room(260,30);BK=s.room(100,90)
for k,(c0,w_,y1,h_) in enumerate(((.112,.056,.862,.009),(.066,.062,.812,.0125))):
    yt=.968;U=np.linspace(-1,1,5);G=[]
    for v in np.linspace(0,1,7):
        ww=w_/2*(1.0+.10*v)*(1-ss(.72,1.,v)*.86);G.append(np.stack([c0*(1+.10*v)+U*ww,yt+(y1-yt)*v+0*U],1))
    G=np.stack(G);H=np.outer(np.linspace(1,1.35,7),[.55,.95,1.,.95,.55])*h_;slab(s,G,H,TR if k else TL,[BODY],stiff=.035,sink=.002)
def tail(base):
    def f(u,v):
        e=np.minimum(np.minimum(u,1-u)*.6,np.minimum(1-v,1)*1.2);t=1.1-.5*v+.10*noise3(np.stack([u*6,v*9,0*u],-1).reshape(-1,3),1.,31).reshape(u.shape);c=base*t[...,None];Pp=lambda c,t,k:c*(1-np.clip(t,0,1)[...,None])+np.asarray(k)*np.clip(t,0,1)[...,None]
        c=Pp(c,line(e-.085,.012)*.6,base*.35);return Pp(c,ss(.05,.035,e),SIL*.62)
    return f
s.fill(TL,tail(BL*1.05),rough=.46);s.fill(TR,tail(CR*.92),rough=.46)
xs=np.linspace(-.135,.135,13);slab(s,np.stack([np.stack([-xs,.978+q+.02*np.abs(xs)],1) for q in(.0135,0,-.0135)]),np.outer([.012,.0185,.012],np.ones(13)),ST_,[BODY],stiff=.03,sink=.003)
s.fill(ST_,lambda u,v:BL*.75*(1.25-.6*v)[...,None]*np.where(np.abs(v-.5)>.34,.55,1.)[...,None]+SIL*.8*(line((u*13)%1-.5,.10)*line(v-.5,.16))[...,None],rough=.40,metal=.2)
poly(s,[(0,1.012),(.026,.996),(.021,.962),(0,.932),(-.021,.962),(-.026,.996)],.0285,BK,[BODY],bevel=.005)
s.fill(BK,lambda u,v:(lambda d:np.where((d<.42)[...,None],np.array([.62,.03,.05]),np.where((d<.60)[...,None],BL*.5,SIL*(1.05-.35*v)[...,None])))(np.abs(u-.5)*2/.62+np.abs(v-.42)/.55),lambda u,v:np.where((np.abs(u-.5)*2/.62+np.abs(v-.42)/.55<.40)[...,None],np.array([.55,.02,.03]),0),.34,.7)
# ---- the torn cloth reaches the middle of the back -----------------------------------------------
RC=s.room(420,220);nc,nr=36,12;U=np.linspace(0,1,nc);rng=np.random.default_rng(5);zz=np.array([.0,.35,.1,.55,.2,.05,.45,.15,.75,.3,.08,.5,.2,.9,.35,.12,.4,.0]);jag=np.interp(U*17,np.arange(18),zz);hang=.540-.050*np.sin(U*np.pi*.9+.2)+.115*jag+.04*(1-U)**2
Gx,Gy,Gz=[],[],[]
for v in np.linspace(0,1,nr):
    X=np.interp(U,[0,1],[.040,-.172]);yy=.950+(hang-.950)*v;q=(.950-yy)/.5;X2=X*(1+.22*q)-.012*q;wave=np.sin(U*15+1.0)*.010*q+np.sin(U*31+v*2)*.004*q;Gx.append(X2);Gy.append(yy);Gz.append(wave+q*0)
Gx,Gy,Gz=np.stack(Gx),np.stack(Gy),np.stack(Gz);base,_,Jb=on_cloth(s,np.c_[Gx[0]*1.,np.full(nc,.930)],[BODY],0.);zb=base[:,2]
q=(.950-Gy)/.5;Z=zb[None]-.012-.100*ss(0,1,q)-.030*q+Gz;Z=np.minimum(Z,-.098-.075*ss(0,1,q)+Gz);Z[0]=zb-.004;O=np.stack([Gx,Gy,Z],-1);n_=np.array([0,.25,-1.]);n_/=np.linalg.norm(n_);In=O-n_*.0055
nm=s.names.index;ch=[nm(f'Skirt_R3_{i}') for i in range(4)];ys=np.array([.823,.710,.596,.480]);J=np.zeros((nr*nc,len(s.names)));yy=Gy.ravel()
f=np.clip(np.interp(-yy,-np.r_[.93,ys],np.arange(5.)),0,4);lo_=np.minimum(np.floor(f).astype(int),3);fr=f-lo_;idx=[nm('Pelvis')]+ch;J[np.arange(len(J)),np.array(idx)[lo_]]+=1-fr;J[np.arange(len(J)),np.array(idx)[lo_+1]]+=fr
pv=np.concatenate([O.reshape(-1,3),In.reshape(-1,3)]);m=nr*nc;I=np.arange(m).reshape(nr,nc);a,b,c,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F1=np.r_[np.c_[a,b,c],np.c_[a,c,d]]
if (np.cross(pv[F1[:,1]]-pv[F1[:,0]],pv[F1[:,2]]-pv[F1[:,0]])@n_).sum()<0:F1=F1[:,::-1]
ring=np.r_[I[0,:],I[1:,-1],I[-1,-2::-1],I[-2:0:-1,0]];rn=np.roll(ring,-1);W1=np.r_[np.c_[ring,rn,rn+m],np.c_[ring,rn+m,ring+m]];cen=O.reshape(-1,3).mean(0)
hf=set(map(tuple,np.r_[F1[:,[0,1]],F1[:,[1,2]],F1[:,[2,0]]].tolist()));W1=W1[:,::-1] if (int(ring[0]),int(rn[0])) in hf else W1
x0,y0,w,h=RC;Ug,Vg=np.meshgrid(U,np.linspace(0,1,nr));uv=np.c_[(x0+1+Ug.ravel()*(w-2))/S,(y0+1+((.950-Gy.ravel())/.56)*(h-2))/s.H];s.add(pv,np.r_[F1,F1[:,::-1]+m,W1],np.r_[uv,uv],skin4(np.r_[J,J]))
def rag(u,v):
    p=np.stack([u*16,v*1.6,0*u],-1).reshape(-1,3);a=noise3(p,1.,41).reshape(u.shape);b=noise3(p*[3,1.5,1],1.,42).reshape(u.shape);t=(1+.42*a+.16*b)*(1.02-.10*v);c=RED*t[...,None];k=ss(.30,.92,v+.09*a+.05*b)[...,None]*.95;return c*(1-k)+np.array([.030,.010,.015])*k
s.fill(RC,rag,rough=.8)
# the old cloth takes the same dip in ink
s.weld();seal(s,sweep=False);s.save(84)
