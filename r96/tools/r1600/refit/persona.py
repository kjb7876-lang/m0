"""Persona, the front: black leather jacket with a zip instead of a bare green shirt, slim trousers, tall buckled boots with a pointed toe, dark straps with silver, a blacker cloak (after his portrait and the 2D front)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('persona');CLOAK,LINE,SKIN,HAIR,SHIRT,LEA,TROU,GLOVE,BOOT,POUCH,MET=range(11)
bump=lambda a,c,w:np.clip(1-np.abs(a-c)/w,0,1);mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
low=np.isin(s.L,[TROU,BOOT])|(np.isin(s.L,[LEA,MET])&(s.V[s.F].mean(1)[:,1]<.40));lv=np.zeros(len(s.V),bool);lv[np.unique(s.F[low])]=True
# ---- the axis of the leg and of the foot, her left side, the right is its mirror ----
W0=s.V[lv&(s.V[:,0]>0)];ay=np.arange(.10,.84,.04);ax_=[];az_=[]
for a in ay:
    k=np.abs(W0[:,1]-a)<.03;q=W0[k];x0,x1=np.percentile(q[:,0],[4,96]);z0,z1=np.percentile(q[:,2],[4,96]);ax_.append((x0+x1)/2);az_.append((z0+z1)/2)
az_[0]=az_[1]=az_[2]
sole=W0[W0[:,1]<.05][:,[0,2]];fc=sole.mean(0);d=np.linalg.svd(sole-fc,full_matrices=False)[2][0];d=d*np.sign(d[1]);e=np.array([d[1],-d[0]]);tt=(sole-fc)@d;t0,t1=tt.min(),tt.max();print('foot from',t0.round(3),t1.round(3),'turned',np.degrees(np.arctan2(d[0],d[1])).round(1),'width',np.ptp((sole-fc)@e).round(3))
def slim(V):
    Q=V.copy();sx=np.where(V[:,0]>=0,1,-1);x,y,z=np.abs(V[:,0]),V[:,1],V[:,2];cx,cz=np.interp(y,ay,ax_),np.interp(y,ay,az_)
    f=np.interp(y,[.10,.16,.24,.31,.36,.42,.50,.60,.70,.80],[1,.95,.90,.80,.84,.86,.86,.88,.94,1]);up=ss(.10,.15,y);f=1-(1-f)*up;x2,z2=cx+(x-cx)*f,cz+(z-cz)*f
    # foot: narrower, a pointed toe, a lower nose
    u=(np.stack([x2,z2],1)-fc);a,b=u@d,u@e;fo=ss(.15,.085,y);t=np.clip((a-t0)/(t1-t0),0,1);w=np.interp(t,[0,.25,.5,.72,.88,1],[.80,.76,.80,.80,.70,.56]);b2=b*(1-(1-w)*fo);a2=a-.006*fo*ss(.75,1.,t)*np.exp(-(b/.03)**2);p=fc+a2[:,None]*d+b2[:,None]*e
    y2=y-.016*fo*ss(.55,.95,t)*ss(.03,.09,y);Q[:,0]=np.maximum(p[:,0],np.minimum(x,.004))*sx;Q[:,1]=y2;Q[:,2]=p[:,1];return Q
def flat(V):      # the front of the trousers falls straight from the belt
    Q=V.copy();x,y,z=V.T;zt=np.interp(y,[.70,.78,.84,.90,.95],[.062,.076,.094,.112,.128])-3.2*np.abs(x)**2;k=(z>.02)&(y>.70)&(y<.95)&(np.abs(x)<.12);m=ss(.70,.76,y)*ss(.12,.085,np.abs(x))*k;Q[:,2]=np.where(z>zt,z+(zt-z)*.9*m,z);return Q
tr=np.zeros(len(s.V),bool);tr[np.unique(s.F[s.L==TROU])]=True
def shape(V,lv,tr):Q=np.where(tr[:,None],flat(V),V);return np.where(lv[:,None],slim(Q),Q)
s.bake();P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy();l0=lum(o)
rel=lambda k,g=1.:np.clip(l0/np.median(l0[k]),.35,2.6)**g
n1,n2,n3=noise3(P,14.,3),noise3(P,38.,4),noise3(P,90.,5);put=lambda t,c:globals().__setitem__('o',mix(o,np.asarray(c)*np.ones(3),np.clip(t,0,1)))
BLK=np.array([.062,.056,.064]);LEAT=np.array([.162,.104,.078]);SIL=np.array([.52,.50,.50]);RED=np.array([.46,.030,.050])
# ---- jacket --------------------------------------------------------------------------------
k=pt==SHIRT;o[k]=BLK*1.15*rel(k,.55)[k][:,None]*(1+.10*n2[k])[:,None];tors=k&(ax<.15)&(y>.90);fr=tors&(z>.0)
sleeve=k&(ax>.135)
put(ss(.0135,.0115,ax)*fr,BLK*.55);teeth=np.sin(y*2*np.pi/.0085)>0;put(ss(.0050,.0040,ax)*fr,np.where(teeth[:,None],SIL*.95,SIL*.35));put(line(ax-.0165,.0013)*fr*.8,[.20,.17,.18])
pn=np.abs(ax-(.050+.10*np.clip(y-1.0,0,.3)));put(line(pn,.0020)*fr*.85,BLK*.35);put(line(pn-.0050,.0013)*fr*.7,[.19,.165,.18])
for yy in(.985,1.055,1.125):put(line(y-yy+.10*ax,.0022)*fr*(ax>.018)*(ax<.12)*.8,BLK*.35);put(line(y-yy+.10*ax-.0045,.0013)*fr*(ax>.018)*(ax<.12)*.6,[.19,.165,.18])
rgh[k,1]=.46
# ---- leather straps, belt, buckles --------------------------------------------------------
k=pt==LEA;o[k]=LEAT*rel(k,.8)[k][:,None]*(1+.12*n2[k])[:,None];k=pt==POUCH;o[k]=LEAT*.9*rel(k,.7)[k][:,None];k=pt==MET;o[k]=np.where((ax[k]<.05)|(y[k]<.45)|(y[k]>.96),1.,.50)[:,None]*SIL*np.clip(rel(k,1.)[k],.3,1.6)[:,None]*np.array([1.02,.97,.93]);rgh[k,1]=np.minimum(rgh[k,1],.38)
# ---- trousers ------------------------------------------------------------------------------
k=pt==TROU;tw=k&(y<.93);cx,cz=np.interp(y,ay,ax_),np.interp(y,ay,az_);an=np.degrees(np.arctan2(ax-cx,z-cz));o[k]=BLK*.98*rel(k,.60)[k][:,None]*(1+.09*n2[k])[:,None]*np.array([1.,.97,1.04])
R_=np.hypot(ax-cx,z-cz);ar=lambda c:np.abs((an-c+180)%360-180)*np.pi/180*R_
put(line(ar(96),.0022)*tw*.9,BLK*.32);put(line(ar(96)-.0055,.0014)*tw*(y>.34)*.7,[.20,.175,.19]);put(line(ar(-14),.0016)*tw*(y>.52)*(y<.80)*.55,BLK*.35)
for yy,c in((.560,1),(.452,1)):put(line(y-yy-.012*np.cos(np.radians(an)),.0024)*tw*(np.abs(an)<82)*.85,BLK*.32);put(line(y-yy-.012*np.cos(np.radians(an))-.0055,.0014)*tw*(np.abs(an)<82)*.7,[.20,.175,.19])
kn=tw*ss(.462,.475,y)*ss(.548,.535,y)*(np.abs(an)<80);o=mix(o,o*1.55,.75*kn);rib=np.sin(y*2*np.pi/.0145)*kn;o*=(1+.22*rib)[:,None];rgh[k,1]=.50
# ---- boots ---------------------------------------------------------------------------------
k=pt==BOOT;o[k]=BLK*.74*rel(k,.55)[k][:,None]*(1+.10*n2[k])[:,None]*np.array([1.,.98,1.06]);rgh[k,1]=.36
so=k&(y<.026);o[so]=np.array([.040,.034,.038])*(1+.2*n2[so])[:,None];put(line(y-.029,.0022)*k*.8,[.24,.20,.20])
u=np.stack([ax,z],1)-fc;a,b=u@d,u@e;tf=(a-t0)/(t1-t0);cap=k&(y<.12);put(line(tf-.70-.9*b*b/.004*.05,.012)*cap*(y>.03)*.8,BLK*.30);sh=cap*ss(.72,.80,tf)*ss(.035,.05,y);o=mix(o,o*1.7,.55*sh)
lace=k&(y>.055)&(y<.125)&(np.abs(b)<.026)&(tf>.30)&(tf<.72);put(line(((a*1.0+y*.6)%.0135)-.0067,.0022)*lace*.8,[.26,.22,.22])
put(line(ar(96),.0018)*k*(y>.13)*.8,BLK*.3)
sc=k*ss(.9,1.7,n2+.4*n1);o=mix(o,o*1.9,.5*sc)
# ---- gloves --------------------------------------------------------------------------------
k=pt==GLOVE;o[k]=BLK*1.02*rel(k,.75)[k][:,None]*(1+.10*n2[k])[:,None];rgh[k,1]=.42
# ---- cloak: blacker, the red of the tattered edges stays ------------------------------------
k=pt==CLOAK;redn=np.clip((o[:,0]-.5*(o[:,1]+o[:,2]))/(o[:,0]+.02),0,1);o=mix(o,o*np.array([.62,.54,.62]),k*ss(.62,.12,redn+.10*n2))
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=em;s.O[s.m]=rgh
# ---- straps round the boots ------------------------------------------------------------------
s.grow(60);BD=s.room(330,34);segs=11
def band(sd,yy,wd,h,tilt):
    k=np.flatnonzero(np.isin(s.L[:s.nf0],[BOOT]));bvh(s.V[s.F[k]]);a=np.linspace(0,2*np.pi,segs+1);c=np.array([np.interp(yy,ay,ax_)*sd,0,np.interp(yy,ay,az_)]);dr=np.stack([np.sin(a)*sd,0*a,np.cos(a)],1);R=[]
    for dy,hh in((wd/2,h),(-wd/2,h),(0,-.004)):
        yv=yy+dy+tilt*np.cos(a);O=c+dr*.10+np.stack([0*a,yv,0*a],1);t,i=cast(O,-dr);assert (i>=0).all() and (t<.1).all();R.append((O-dr*(t-hh)[:,None],k[i],O-dr*t[:,None]))
    V=np.concatenate([r[0] for r in R]);J=np.zeros((len(V),len(s.names)))
    for q,(fi,pp) in enumerate(zip(np.concatenate([r[1] for r in R]),np.concatenate([r[2] for r in R]))):
        T=s.V[s.F[fi]];w=1/(np.linalg.norm(T-pp,axis=1)+1e-4)**2;w/=w.sum()
        for v_,ww in zip(s.F[fi],w):np.add.at(J[q],s.JO[v_],s.W[v_]/255*ww)
    J=soften(J,np.c_[V[:,0],V[:,2]],.05);m=segs+1;V[m-1],V[2*m-1],V[3*m-1]=V[0],V[m],V[2*m];J[[m-1,2*m-1,3*m-1]]=J[[0,m,2*m]]
    u_=np.linspace(0,1,m);x0,y0,w,hh=BD;uv=np.concatenate([np.c_[(x0+.5+u_*(w-1))/S,np.full(m,(y0+vv*hh)/s.H)] for vv in(.04,.96,.5)]);F=[]
    for q in range(segs):
        for A,B in((0,1),(1,2),(2,0)):p0,p1,q0,q1=A*m+q,A*m+q+1,B*m+q,B*m+q+1;F+=[(p0,q0,q1),(p0,q1,p1)]
    F=np.array(F);f0=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);F=F if f0@dr[0]>0 else F[:,::-1];s.add(V,F,uv,skin4(J),L=LEA)
if '-nob' not in sys.argv:
    for sd in(1,-1):
        for yy,tl in((.165,.004),(.212,.004),(.259,.004)):band(sd,yy,.019,.0060,tl)
def pic(u,v):
    e=np.minimum(v,1-v);c=np.ones(u.shape+(3,))*LEAT*.80*(1+.10*np.sin(u*40))[...,None]
    def put_(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    c=put_(c,ss(.16,.08,e),LEAT*.45);c=put_(c,line(e-.24,.05)*(np.sin(u*2*np.pi*60)>-.2)*.8,[.24,.17,.13])
    for u0 in(.13,):U,Vv=np.abs(u-u0)/.040,np.abs(v-.5)/.46;b=np.maximum(U,Vv);c=put_(c,ss(1.02,.96,b),SIL*1.0);c=put_(c,ss(.72,.64,b),LEAT*.4);c=put_(c,ss(.16,.10,Vv)*(U<1.0),SIL*1.15)
    return c
s.fill(BD,pic,rough=.42,metal=.2)
# ---- move ------------------------------------------------------------------------------------
s.weld();lv=np.r_[lv,np.ones(len(s.V)-len(lv),bool)];tr=np.r_[tr,np.zeros(len(s.V)-len(tr),bool)];V1=shape(s.V,lv,tr);k=np.linalg.norm(V1-s.V,axis=1)>1e-6;s.renormal(V1,k);print('moved',k.sum(),'most',np.linalg.norm(V1-s.V,axis=1).max(),'tris',len(s.F));seal(s,sweep=False);s.save()
