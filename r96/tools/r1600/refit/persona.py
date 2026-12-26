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
# ---- R2910: seen from the front at the size of the game the legs were one flat dark mass. After the 2D front: black leather that catches the light, silver plates on the knees, a strap round one thigh, silver buckles --------
def lit(k,c):o[k]=c if c.ndim==2 else c[None]
STL=np.array([.60,.585,.60]);hl=lambda t,c:put(t,np.asarray(c));side=x>0
an2=(np.degrees(np.arctan2(ax-cx,z-cz))+180)%360-180;fold=noise3(P*[1,.30,1]+[0,.25*np.sin(y[0]),0],52.,11);fine=noise3(P*[1,.22,1],120.,12)
# trousers: charcoal, long folds with a lit ridge, the plane that faces the camera is lighter
k=tw;front=np.exp(-((an2-6)/52.)**2);base=np.array([.112,.103,.122]);b_=base*(.50+1.02*front)[:,None]*np.clip(rel(k,.55),.6,1.5)[:,None]*(1+.10*fine)[:,None]
o=mix(o,b_,k*1.);hl(k*ss(.55,1.5,fold)*(.30+.70*front)*.62,[.250,.232,.262]);put(k*ss(-.6,-1.6,fold)*.55,BLK*.55)
put(line(ar(96),.0022)*k*.9,BLK*.32);put(line(ar(96)-.0055,.0014)*k*(y>.34)*.8,[.30,.27,.29]);put(line(ar(-14),.0016)*k*(y>.52)*(y<.80)*.7,BLK*.35);put(line(ar(-14)-.0045,.0013)*k*(y>.56)*(y<.80)*.7,[.27,.24,.27])
# knee: the biker ribs catch the light one by one, a stitched seam above and below
kn=k*ss(.458,.468,y)*ss(.552,.542,y)*ss(74,60,np.abs(an2));rp=np.sin((y+.010*np.cos(np.radians(an2)))*2*np.pi/.0150);put(kn*ss(-.1,-.8,rp)*.85,BLK*.42);put(kn*ss(.25,.95,rp)*np.exp(-((an2-4)/40.)**2)*.80,[.345,.320,.350])
for yy in(.455,.556):q=np.abs(y-yy+.010*np.cos(np.radians(an2)));put(k*(np.abs(an2)<86)*line(q,.0030),BLK*.35);put(k*(np.abs(an2)<86)*line(q-.0052,.0014)*(np.sin(an2*1.1)>-.3)*.9,[.38,.35,.37])
# boots: black, not brown; a narrow light down the shin and over the toe, a pale welt; every strap on them is black with silver
k=pt==BOOT;fr2=np.exp(-((an2-4)/38.)**2);o=mix(o,np.array([.066,.062,.076])*(.80+.45*fr2)[:,None]*np.clip(rel(k,.55),.6,1.5)[:,None]*(1+.10*n2)[:,None],k*1.)
put(k*(y>.12)*np.exp(-(ar(3)/.0075)**2)*.85*(1+.3*n2),[.40,.385,.42]);put(k*(y>.12)*ss(.75,1.5,fold)*.42,[.23,.215,.25]);put(line(y-.300,.0026)*k*.8,[.34,.32,.35])
put(k*(y<.026),np.array([.040,.036,.042]));put(line(y-.029,.0024)*k*.95,[.40,.37,.38])
tc=k*(y<.12)*(y>.032);put(tc*line(tf-.715+.05*(b/.04)**2,.010),BLK*.25);put(tc*line(tf-.742+.05*(b/.04)**2,.006)*.8,[.27,.25,.28]);put(tc*ss(.76,.83,tf)*np.exp(-((b+.008)/.013)**2)*ss(.035,.052,y)*.9,[.52,.505,.54])
put(line(((a*1.0+y*.6)%.0135)-.0067,.0022)*lace*.95,[.38,.35,.37]);rgh[k,1]=.28
k=(pt==LEA)&(y<.40);o=mix(o,np.array([.124,.098,.082])*np.clip(rel(k,.7),.5,1.8)[:,None],k*1.)
# the hood throws its shadow over the brow
k=(pt==SKIN)&(z>.03);o=mix(o,o*np.array([.50,.50,.60]),k*ss(1.468,1.500,y)*.9)
# the light of the eyes leaks through the fringe: seen from above that is all there is of the face
eye=np.hypot((ax-.029)/.0160,(y-1.507-.62*(z-.077))/.0135);k=(pt==HAIR)&(z>.055);em+=((np.exp(-eye**2)*k)[:,None]*np.array([.42,.80,1.]))*1.;put(k*np.exp(-eye**2)*.9,[.80,.93,1.])
# jacket, gloves, straps: one step out of the black
k=pt==SHIRT;o=mix(o,o*1.38,k*ss(.36,.10,ax)*.9);gl=pt==GLOVE;o=mix(o,o*1.42,gl*1.);put(gl*ss(.7,1.6,n2+.35*n1)*.45,[.27,.245,.265])
k=(pt==LEA)&(y>.40);o=mix(o,o*1.48,k*1.);k=pt==MET;o=mix(o,np.clip(o*1.45,0,.92),k*1.)
k=gl*ss(.893,.899,y)*ss(.921,.915,y);put(k,STL*(.40+.42*ss(.900,.914,y)+.10*n2)[:,None]);k=gl*(line(y-.890,.0022)+line(y-.924,.0022));put(k,BLK*.3)
# the red of the torn edges of the cloak glows a little more
k=pt==CLOAK;redn=np.clip((o[:,0]-.5*(o[:,1]+o[:,2]))/(o[:,0]+.02),0,1);o=mix(o,np.clip(o*np.array([1.50,1.20,1.22]),0,.78),k*ss(.25,.62,redn)*(z>-.02))
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=em;s.O[s.m]=rgh
# ---- straps round the boots ------------------------------------------------------------------
s.grow(165);BD=s.room(330,34);TA=s.room(330,150);TL=s.room(120,70);segs=11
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
    e=np.minimum(v,1-v);c=np.ones(u.shape+(3,))*np.array([.225,.178,.155])*(1+.10*np.sin(u*40))[...,None]
    def put_(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    c=put_(c,ss(.16,.08,e),LEAT*.35);c=put_(c,line(e-.24,.05)*(np.sin(u*2*np.pi*60)>-.2)*.9,[.36,.30,.27])
    for u0 in(.36,.62,.86):c=put_(c,ss(1.05,.75,np.hypot((u-u0)/.013,(v-.5)/.20)),STL*1.05)
    for u0 in(.10,):U,Vv=np.abs(u-u0)/.062,np.abs(v-.5)/.48;b=np.maximum(U,Vv);c=put_(c,ss(1.02,.96,b),STL*1.12);c=put_(c,ss(.72,.64,b),LEAT*.35);c=put_(c,ss(.18,.10,Vv)*(U<1.0),STL*1.2)
    return c
s.fill(BD,pic,rough=.42,metal=.2)
# ---- the tails of the coat (R2910): the 2D coat goes on below the belt, two torn tails lie over the thighs, black above and blood red at the torn hem. they ride on the thighs like the trousers under them --------
RAG=np.array([.012,-.026,.018,-.012,.030,-.022,.010,-.030,.022,-.010,.026,-.004])
def tails():
    nu,nv=12,7;fk=np.flatnonzero(s.L[:s.nf0]==TROU);T=s.V[s.F[fk]];bvh(T);v_=np.linspace(0,1,nv)**.9;u_=np.linspace(0,1,nu);H0=s.H
    met=np.unique(s.F[(s.L==MET)&(s.V[s.F].mean(1)[:,1]>.60)&(s.V[s.F].mean(1)[:,1]<.925)]);met=met[np.abs(s.V[met,0])>.055];mt=s.V[met].copy();mc=np.stack([mt[q].mean(0) for q in cKDTree(mt).query_ball_point(mt,.014)])
    for sd in(1,-1):
        yb=.580-.075*u_+RAG*(1. if sd>0 else -1.)+.012*np.sin(u_*5+sd);Y=.936+(yb[None]-.936)*v_[:,None];th=np.radians((-18+20*v_)[:,None]*(1-u_)+(92+12*v_)[:,None]*u_);cx=np.interp(Y,[.55,.72,.90],[np.interp(.60,ay,ax_),np.interp(.72,ay,ax_),.080]);cz=np.interp(Y,[.55,.80,.92],[np.interp(.60,ay,az_),np.interp(.80,ay,az_),0.])
        d=np.stack([np.sin(th)*sd,0*th,np.cos(th)],2);c=np.stack([cx*sd,Y,cz],2);lo=np.array([0,1.,0])*np.minimum(0,.895-Y)[...,None];t,i=cast((c+lo+d*.4).reshape(-1,3),-d.reshape(-1,3));miss=(i<0)|(t>.36);print('tail',sd,'rays through a gap under the pouch and the belt',np.argwhere(miss.reshape(nv,nu)).tolist());g_=np.stack(np.meshgrid(np.arange(nv)*1.5,np.arange(nu),indexing='ij'),2).reshape(-1,2);ok_=np.flatnonzero(~miss);near=ok_[cKDTree(g_[ok_]).query(g_)[1]];t=t[near];i=i[near];rad=(.4-t).reshape(nv,nu)
        k=np.array([.25,.5,.25]);rad=np.pad(rad,((0,0),(1,1)),'edge');rad=rad[:,:-2]*k[0]+rad[:,1:-1]*k[1]+rad[:,2:]*k[2];rad=np.maximum.accumulate(rad,0);off=.006+.010*np.clip(v_/.2,0,1)+.020*v_**1.6;fold=.0045*np.cos(u_*2*np.pi*3.)[None]*v_[:,None];ro=rad+off[:,None]+fold;ri=ro-.0045
        # the chains hang over the cloth: every link goes out as a whole
        w=np.flatnonzero(mc[:,0]*sd>0);cx1=np.interp(mc[w,1],Y[::-1].mean(1),cx[::-1].mean(1));cz1=np.interp(mc[w,1],Y[::-1].mean(1),cz[::-1].mean(1));dx,dz=mc[w,0]*sd-cx1,mc[w,2]-cz1;ang=np.arctan2(dx,dz);rr=np.hypot(dx,dz);from scipy.interpolate import griddata
        need=griddata(np.c_[th.ravel()*.12,Y.ravel()],ro.ravel(),np.c_[ang*.12,mc[w,1]],'linear');go=np.clip(np.nan_to_num(need+.0065-rr,nan=0.),0,.05);s.V[met[w]]+=np.stack([np.sin(ang)*sd,0*ang,np.cos(ang)],1)*go[:,None];print('links moved',(go>0).sum(),'most',go.max().round(3))
        f=fk[i];pp=(c+lo+d*(ro*0+(.4-t).reshape(nv,nu))[...,None]).reshape(-1,3);J=np.zeros((nu*nv,len(s.names)))
        for q in range(nu*nv):
            Tq=s.V[s.F[f[q]]];w=1/(np.linalg.norm(Tq-pp[q],axis=1)+1e-4)**2;w/=w.sum()
            for a,b in zip(s.F[f[q]],w):np.add.at(J[q],s.JO[a],s.W[a]/255*b)
        t_=ss(.88,.72,Y.reshape(-1))[:,None];th1=np.zeros(len(s.names));th1[s.names.index('Thigh_'+('L' if sd>0 else 'R'))]=1;J=J*(1-t_)+th1*t_;xy=np.c_[(th*.12).reshape(-1),Y.reshape(-1)];J=soften(J,xy,.045)
        out,inn=[(c+d*q[...,None]).reshape(-1,3) for q in(ro,ri)];I=np.arange(nu*nv).reshape(nv,nu);a,b,e,g=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[a,b,e],np.c_[a,e,g]]
        fl=(np.cross(out[F[:,1]]-out[F[:,0]],out[F[:,2]]-out[F[:,0]])*d.reshape(-1,3)[F[:,0]]).sum()<0;F=F[:,::-1] if fl else F;U,Vv=np.meshgrid(u_,v_)
        uv=lambda R:np.c_[(R[0]+.5+Vv.ravel()*(R[2]-1))/S,(R[1]+.5+U.ravel()*(R[3]-1))/H0]
        ring=np.r_[I[0,:],I[1:,-1],I[-1,-2::-1],I[-2:0:-1,0]];m=len(ring);k_=np.arange(m);j_=(k_+1)%m;P=np.r_[out[ring],inn[ring]];W=np.r_[np.c_[k_,j_,m+j_],np.c_[k_,m+j_,m+k_]];cen=out.mean(0);W=W[:,::-1] if ((P[W].mean(1)-cen)*np.cross(P[W[:,1]]-P[W[:,0]],P[W[:,2]]-P[W[:,0]])).sum()<0 else W
        s.add(out,F,uv(TA),skin4(J),L=CLOAK);s.add(inn,F[:,::-1],uv(TL),skin4(J),L=LINE);s.add(P,W,np.r_[uv(TA)[ring],uv(TA)[ring]],skin4(np.r_[J[ring],J[ring]]),L=CLOAK)
def nz(sh,seed,a,b):q=np.random.default_rng(seed).normal(size=(a,b)).astype(np.float32);return cv2.resize(q,sh[::-1],interpolation=cv2.INTER_CUBIC)
def cloth(u,v):      # u down the thigh, v round it from the front edge to the side
    def on(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    long=nz(u.shape,41,24,5);fine=nz(u.shape,42,60,14);blot=nz(u.shape,43,9,16);c=np.array([.118,.098,.128])*(1+.30*long+.13*fine)[...,None];f=.5+.5*np.cos(v*2*np.pi*3.);c=on(c*(.70+.55*f)[...,None],ss(.80,1.,f)*(.35+.4*u),[.235,.200,.250])
    t=ss(.50,.98,u+.10*long+.06*blot);c=on(c,t*.95,np.array([.345,.030,.046]));c=on(c,ss(.55,1.,t)*ss(.4,1.2,long+.4*fine)*.5,[.52,.070,.072]);c=on(c,ss(.45,1.0,t)*ss(-.3,-1.2,long)*.65,[.15,.014,.026])
    e=np.minimum(v,1-v);c=on(c,ss(.050,.030,e)*ss(.10,.3,u),[.50,.060,.070]);c=on(c,line(e-.072,.010)*ss(.06,.2,u)*.75,[.035,.026,.036]);return on(c,ss(.10,.0,u)*.6,[.04,.034,.044])
s.fill(TA,cloth,rough=.82);s.fill(TL,lambda u,v:np.array([.36,.030,.042])*(.75+.35*np.cos(v*19)+.10*nz(u.shape,44,20,8))[...,None],rough=.85)
# ---- move ------------------------------------------------------------------------------------
s.weld();lv=np.r_[lv,np.ones(len(s.V)-len(lv),bool)];tr=np.r_[tr,np.zeros(len(s.V)-len(tr),bool)];V1=shape(s.V,lv,tr);k=np.linalg.norm(V1-s.V,axis=1)>1e-6;s.renormal(V1,k);print('moved',k.sum(),'most',np.linalg.norm(V1-s.V,axis=1).max(),'tris',len(s.F));tails();seal(s,sweep=False);s.save()
