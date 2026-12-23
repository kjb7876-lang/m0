import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from mesh import *;from parts import *;from bind import *;from skel import *;import seoha_cfg as C
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.spatial import cKDTree
D='/tmp/w/h/seoha/';d=np.load(D+'body4.npz');V,F,L=d['V']-[C.DX,0,0],d['F'],d['L'];nv=len(V)
C.J['elbow']=v(.240,1.096,-.006);C.J['shoulder']=v(.140,1.278,-.006);C.J['pauldron']=v(.152,1.315,-.004)
COAT,BODY,HEAD,TAIL,HALO,GL,GR,PL,PR=range(9)
cnt=np.zeros((nv,9))
for k in range(3):np.add.at(cnt,(F[:,k],L),1)
lab=np.full(nv,COAT)
for q in(COAT,BODY,TAIL,HEAD,GL,GR,PL,PR,HALO):lab[cnt[:,q]>0]=q
x,y,z=V.T;coat=lab==COAT;th=np.degrees(np.arctan2(x,z));r=np.hypot(x,z)
# ---- coat strands
ANG=[34,78,120,160];HT=[.915,.735,.585,.440,.300];extra=[]
sk=coat&(y<.97)&(np.abs(x)<.33)&(r>.09)
for s,k in((1,'L'),(-1,'R')):
    for i,a in enumerate(ANG):
        pts=[]
        for h in HT:
            m=sk&(np.abs(((th*s-a)+180)%360-180)<16)&(np.abs(y-h)<.04)
            if m.sum()<4:
                e=np.abs(((th*s-a)+180)%360-180)+400*np.abs(y-h)+1e3*~sk;m=np.zeros(nv,bool);m[np.argsort(e)[:8]]=True;print('sparse',k,i,h,np.sort(e)[:8].round(1))
            q=V[m];pts.append(np.array([q[:,0].mean(),h,q[:,2].mean()]))
        for j in range(len(pts)):
            if pts[j] is None:pts[j]=pts[j-1]*2-pts[j-2] if j>1 else None;pts[j][1]=HT[j]
        for j in range(4):extra.append((f'Skirt_{k}{i}_{j}','Pelvis' if j==0 else f'Skirt_{k}{i}_{j-1}',pts[j],pts[j+1]))
# ---- long hair: centre line and chain
tv=np.flatnonzero(lab==TAIL);T=V[tv]
P=np.array([(.010,1.560,-.040),(.040,1.625,-.058),(.095,1.60,-.085),(.135,1.45,-.12),(.195,1.30,-.15),(.205,1.15,-.17),(.135,1.03,-.17),(-.02,.96,-.18),(-.146,.93,-.17),(-.226,.85,-.17),(-.206,.72,-.16)])
def resample(P,n):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,P[:,k]) for k in range(3)],1),s[-1]
def project(p,Q):
    a,b=Q[:-1],Q[1:];u=b-a;t=np.clip(np.einsum('nmk,mk->nm',p[:,None]-a[None],u)/(u*u).sum(1),0,1);c=a[None]+t[...,None]*u[None];dd=np.linalg.norm(p[:,None]-c,axis=2);j=dd.argmin(1);return j+t[np.arange(len(p)),j],dd.min(1)
Q,_=resample(P,41)
for it in range(6):
    u,dd=project(T,Q);R=Q.copy()
    for i in range(1,40):
        w=np.exp(-((u-i)/1.2)**2)*(dd<.085)
        if w.sum()>3:R[i]=.5*R[i]+.5*((T*w[:,None]).sum(0)/w.sum())
    for _ in range(2):R[1:-1]=.25*R[:-2]+.5*R[1:-1]+.25*R[2:]
    Q,Ln=resample(R,41)
np.save(D+'tailQ.npy',Q);NT=10;K,Ln=resample(Q,NT+1);print('hair length',round(Ln,3));print(np.round(K,3))
for i in range(NT):extra.append((f'Tail_{i}','Head' if i==0 else f'Tail_{i-1}',K[i],K[i+1]))
extra+=[('Halo','Spine_Chest',v(C.HALO[0],C.HALO[1],C.HALO[2]),v(C.HALO[0],C.HALO[1]+.2,C.HALO[2]))]
for n,h,t in C.WIRES:extra.append((n,'Head',v(*h),v(*t)))
B,ix=build(C.J,dict(extra=extra));b=Bind(V,F,B,ix);W=b.W;allv=np.arange(nv)
def sd(p,a,b_): u=np.clip(((p-a)@(b_-a))/((b_-a)@(b_-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b_-a)),axis=1)
S_,E_,W_=C.J['shoulder'],C.J['elbow'],C.J['wrist']
def torso(sel):
    p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(.90,1.03,p[:,1]);t2=ss(1.02,1.17,p[:,1]);w[:,ix['Pelvis']]=1-t1;w[:,ix['Spine_Low']]=t1*(1-t2);w[:,ix['Spine_Chest']]=t1*t2;return w
sel=np.where(lab==COAT)[0];w=torso(sel);p=V[sel]
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];d_=unit(E_-S_);t=(q-S_)@d_
    c=.75*ss(.045,.13,q[:,0])*ss(1.18,1.26,q[:,1])*ss(1.40,1.33,q[:,1]);w*=(1-c)[:,None];w[:,ix['Clavicle_'+k]]+=c
    ds=np.minimum(sd(q,S_,E_),sd(q,E_,W_));arm=ss(-.03,.07,t)*ss(.112,.150,q[:,0]);low=(q[:,1]<1.17)&(q[:,0]>.150)&(ds<.075);arm=np.where(low,1,arm);arm=np.where(((q[:,1]<1.13)&(q[:,0]<.140))|(ds>.105)|(q[:,1]<.98),0,arm)
    a=b.chain(sel,['Arm_'+k,'Forearm_'+k,'Weapon_Socket_'+k],[.045,.02],['Elbow_'+k,None]);w=w*(1-arm)[:,None]+a*arm[:,None]
yy=p[:,1];m=(yy<.95)&(np.abs(p[:,0])<.33);f=np.where(m,ss(.935,.82,yy),0.)
a=np.degrees(np.arctan2(p[:,0],p[:,2]));sg=np.where(p[:,0]>=0,1,-1);aa=np.abs(a);sw=np.zeros((len(sel),8));kn=np.array(ANG,float)
for i in range(4):
    lo=kn[i-1] if i else -1;hi=kn[i+1] if i<3 else 200.;wgt=np.where(aa<kn[i],1 if i==0 else ss(lo,kn[i],aa),1-ss(kn[i],hi,aa) if i<3 else 1.)
    if i==3:o=.5*ss(150,180,aa)*ss(.72,.82,yy);sw[:,3]+=np.where(sg>0,wgt*(1-o),wgt*o);sw[:,7]+=np.where(sg>0,wgt*o,wgt*(1-o))
    else: sw[:,i]+=np.where(sg>0,wgt,0);sw[:,i+4]+=np.where(sg<0,wgt,0)
sw/=sw.sum(1)[:,None];seg=np.zeros((len(sel),4));u=[ss(HT[j]+.05,HT[j]-.05,yy) for j in(1,2,3)];seg[:,0]=1-u[0];seg[:,1]=u[0]*(1-u[1]);seg[:,2]=u[0]*u[1]*(1-u[2]);seg[:,3]=u[0]*u[1]*u[2]
w*=(1-f)[:,None]
for si,k in enumerate('LR'):
    for i in range(4):
        for j in range(4): w[:,ix[f'Skirt_{k}{i}_{j}']]+=f*sw[:,si*4+i]*seg[:,j]
W[sel]=w
# ---- plates, cords and the pouch: one island moves as one piece with the coat it hangs on
fc=F[L==COAT];un,g=np.unique(fc,return_inverse=True);g=g.reshape(-1,3);M=coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(len(un),)*2);nc,l=cc(M,directed=False);sz=np.bincount(l);main=sz.argmax();mv=un[l==main];mv=mv[lab[mv]==COAT];tr=cKDTree(V[mv]);rigid_g=np.zeros(nv,bool);print('coat islands',np.sort(sz)[::-1][:16])
for c_ in range(nc):
    if c_==main or sz[c_]<5:continue
    vv=un[l==c_];vv=vv[lab[vv]==COAT]
    if not len(vv):continue
    top=vv[np.argsort(-V[vv][:,1])[:max(3,len(vv)//4)]];_,nn=tr.query(V[top],8);wm=W[mv[nn.ravel()]].mean(0);W[vv]=wm/wm.sum();rigid_g[vv]=True
# ---- body suit, trousers, boots
sel=np.where(lab==BODY)[0];p=V[sel];base=torso(sel);tn=ss(1.325,1.375,p[:,1]);base*=(1-tn)[:,None];base[:,ix['Neck']]+=tn;w=np.zeros((len(sel),len(B)));H=C.J['hip']
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];side=ss(-.014,.014,q[:,0]);leg=b.chain(sel,['Thigh_'+k,'Shin_'+k,'Foot_'+k,'Toe_'+k],[.055,.026,.030],['Knee_'+k,None,None],[0,.005,0])
    n=unit(v(.35,-1,-.10));t=(q-H)@n;hipw=ss(-.050,.055,t)*side;w+=leg*hipw[:,None];base*=(1-hipw)[:,None]
W[sel]=w+base
# ---- head
sel=np.where(lab==HEAD)[0];p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(1.350,1.405,p[:,1]+.35*np.clip(p[:,2],-.02,.09));w[:,ix['Neck']]=1-t1;w[:,ix['Head']]=t1;W[sel]=w
C.hair(V,sel,W,ix,ss)
# ---- long hair
sel=tv;u,_=project(V[sel],resample(Q,161)[0]);u=u/160*NT;w=np.zeros((len(sel),len(B)));i=np.arange(NT)
s0=u[:,None]-(i[None]+.5);kk=np.exp(-(s0/.52)**2);kk/=kk.sum(1)[:,None]+1e-12;root=ss(.35,.0,u)
for j in range(NT):w[:,ix[f'Tail_{j}']]=kk[:,j]*(1-root)
w[:,ix['Head']]=root;W[sel]=w
W[lab==HALO]=0;W[lab==HALO,ix['Halo']]=1
for q,k in((PL,'L'),(PR,'R')):sel=np.where(lab==q)[0];W[sel]=0;W[sel,ix['Pauldron_'+k]]=1
# ---- gauntlets and hands
fing=['Index','Middle','Ring','Pinky']
for q,k,s in((GL,'L',1),(GR,'R',-1)):
    sel=np.where(lab==q)[0];p=V[sel]*[s,1,1];w=np.zeros((len(sel),len(B)));wr=C.J['wrist'];fa=unit(wr-C.J['elbow']);pl=(p-wr)@fa
    isplate=C.plate(p,pl,wr);w[isplate,ix['Forearm_'+k]]=1;hs=~isplate
    K1,K2,K3=[np.array([C.J[f+n] for f in fing]) for n in'123'];T1,T2,T3=C.J['Thumb1'],C.J['Thumb2'],C.J['Thumb3']
    dt=np.minimum(sd(p,T1,T2),sd(p,T2,T3));df=np.stack([np.minimum(sd(p,K1[i],K2[i]),sd(p,K2[i],K3[i])) for i in range(4)],1);i=df.argmin(1);thumb=(dt<df.min(1))&C.isthumb(p);hand=np.zeros_like(w)
    a=p-K1[i];dd=K2[i]-K1[i];dd/=np.linalg.norm(dd,axis=1)[:,None];t1=ss(-.010,.010,(a*dd).sum(1));a2=p-K2[i];d2=K3[i]-K2[i];d2/=np.linalg.norm(d2,axis=1)[:,None];h2=d2+dd;h2/=np.linalg.norm(h2,axis=1)[:,None];t2=ss(-.008,.008,(a2*h2).sum(1))
    hand[:,ix['Weapon_Socket_'+k]]=1-t1
    for j,f_ in enumerate(fing):m=i==j;hand[m,ix[f'{f_}1_{k}']]=(t1*(1-t2))[m];hand[m,ix[f'{f_}2_{k}']]=(t1*t2)[m]
    td=unit(T2-T1);tt=ss(-.004,.016,(p-T1)@td);te=unit(T3-T2);tu=ss(-.008,.008,(p-T2)@unit(te+td));th_=np.zeros_like(w);th_[:,ix['Weapon_Socket_'+k]]=1-tt;th_[:,ix['Thumb1_'+k]]=tt*(1-tu);th_[:,ix['Thumb2_'+k]]=tt*tu
    hand=np.where(thumb[:,None],th_,hand);w[hs]=hand[hs];W[sel]=w
rigid=np.isin(lab,[PL,PR,HALO])|(np.isin(lab,[GL,GR])&(W.max(1)>.999))|rigid_g
bad=W.sum(1)<.99;assert not bad.any(),(bad.sum(),np.bincount(lab[bad]))
b.smooth(np.ones(nv,bool),3,.5,pin=rigid);o,wt=b.top4();print('bones',len(B),'max infl err',float(1-np.take_along_axis(b.W,o,1).sum(1).min()))
np.savez('/tmp/w/rig/seoha-rig.npz',V=V,F=F,o=o,w=wt,lab=lab,L=L,src=d['src'],bar=d['bar'],names=np.array([q['name'] for q in B]),par=np.array([q['pi'] for q in B]),pos=np.array([q['pos'] for q in B]),R=np.array([q['R'] for q in B]),tail=np.array([q['tail'] for q in B]))
