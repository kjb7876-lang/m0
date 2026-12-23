import sys;sys.path.insert(0,'/tmp/w/rig')
import numpy as np
from mesh import *;from parts import *;from bind import *;from skel import *;import slayer_cfg as C
d=np.load('/tmp/w/rig/slayer-sub.npz');V,F=d['V'],d['F'];L0=np.load('/tmp/w/rig/seg22.npy')
COAT,PANTS,HEAD,GL,GR,PL,PR=0,1,2,3,4,5,6;BREAST=[8,12,16,22,24]
L=spread(L0,V,F,[COAT,PANTS,HEAD,GL,GR,PL,PR]+BREAST);L=np.where(np.isin(L,BREAST),7,L)
# lining scraps inside the skirt went to whatever touched them: anything outside the legs' own shell below the hip is coat
nv=len(V);cnt=np.zeros((nv,8));
for k in range(3):np.add.at(cnt,(F[:,k],L),1)
# priority for shared vertices: plates first so that they stay rigid
lab=np.full(nv,COAT)
for q in(COAT,PANTS,7,HEAD,GL,GR,PL,PR):lab[cnt[:,q]>0]=q
np.savez('/tmp/w/rig/slayer-lab.npz',L=L,lab=lab)
# ---- skirt strands -------------------------------------------------
x,y,z=V.T;coat=lab==COAT;th=np.degrees(np.arctan2(x,z));r=np.hypot(x,z)
ANG=[40,78,118,160];HT=[.955,.735,.565,.405,.235];extra=[];NS=[]
sk=coat&(y<1.0)&(np.abs(x)<.40)&(r>.10)
for s,k in((1,'L'),(-1,'R')):
    for i,a in enumerate(ANG):
        pts=[]
        for h in HT:
            m=sk&(np.abs(((th*s-a)+180)%360-180)<16)&(np.abs(y-h)<.035)
            if m.sum()<4:pts.append(None);continue
            q=V[m];pts.append(np.array([q[:,0].mean(),h,q[:,2].mean()]))
        for j in range(len(pts)):
            if pts[j] is None:pts[j]=pts[j-1]*2-pts[j-2];pts[j][1]=HT[j]
        for j in range(4):
            n=f'Skirt_{k}{i}_{j}';extra.append((n,'Pelvis' if j==0 else f'Skirt_{k}{i}_{j-1}',pts[j],pts[j+1]));NS.append(n)
extra+=[('Hood','Spine_Chest',v(0,1.42,-.10),v(0,1.55,-.15))]
for n,h,t in(('Hair_F',(0,1.70,.03),(0,1.62,.12)),('Hair_L',(.05,1.68,0),(.12,1.58,.0)),('Hair_R',(-.05,1.68,0),(-.12,1.58,.0)),('Hair_B',(0,1.68,-.04),(0,1.56,-.11))):extra.append((n,'Head',v(*h),v(*t)))
B,ix=build(C.J,dict(extra=extra));b=Bind(V,F,B,ix);W=b.W;allv=np.arange(nv)
def sd(p,a,b_): u=np.clip(((p-a)@(b_-a))/((b_-a)@(b_-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b_-a)),axis=1)
# ---- torso / sleeves / skirt (coat) --------------------------------
def torso(sel):
    p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(.93,1.075,p[:,1]);t2=ss(1.06,1.22,p[:,1]);w[:,ix['Pelvis']]=1-t1;w[:,ix['Spine_Low']]=t1*(1-t2);w[:,ix['Spine_Chest']]=t1*t2;return w
sel=np.where(lab==COAT)[0];w=torso(sel);p=V[sel]
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];S=C.J['shoulder'];d_=unit(C.J['elbow']-S);t=(q-S)@d_
    # clavicle carries the shoulder yoke
    c=.75*ss(.05,.17,q[:,0])*ss(1.27,1.36,q[:,1])*ss(1.50,1.44,q[:,1]);w*=(1-c)[:,None];w[:,ix['Clavicle_'+k]]+=c
    E_,W_=C.J['elbow'],C.J['wrist'];ds=np.minimum(sd(q,S,E_),sd(q,E_,W_));arm=ss(-.035,.085,t)*ss(.150,.196,q[:,0]);low=(q[:,1]<1.268)&(q[:,0]>.165)&(ds<.10);arm=np.where(low,1,arm);arm=np.where(((q[:,1]<1.22)&(q[:,0]<.165))|(ds>.125),0,arm)
    a=b.chain(sel,['Arm_'+k,'Forearm_'+k,'Weapon_Socket_'+k],[.055,.02],['Elbow_'+k,None]);w=w*(1-arm)[:,None]+a*arm[:,None]
# skirt
yy=p[:,1];m=(yy<.98)&(np.abs(p[:,0])<.40);f=np.where(m,ss(.975,.86,yy),0.)
a=np.degrees(np.arctan2(p[:,0],p[:,2]));sg=np.where(p[:,0]>=0,1,-1);aa=np.abs(a);sw=np.zeros((len(sel),8))
kn=np.array(ANG,float)
for i in range(4):
    lo=kn[i-1] if i else -1;hi=kn[i+1] if i<3 else 200.;wgt=np.where(aa<kn[i],1 if i==0 else ss(lo,kn[i],aa),1-ss(kn[i],hi,aa) if i<3 else 1.);
    if i==3:   # across the back seam blend with the other side above the slit
        o=.5*ss(150,180,aa)*ss(.60,.72,yy);sw[:,3]+=np.where(sg>0,wgt*(1-o),wgt*o);sw[:,7]+=np.where(sg>0,wgt*o,wgt*(1-o))
    else: sw[:,i]+=np.where(sg>0,wgt,0);sw[:,i+4]+=np.where(sg<0,wgt,0)
sw/=sw.sum(1)[:,None]
seg=np.zeros((len(sel),4));hh=HT;u=[ss(hh[j]+.05,hh[j]-.05,yy) for j in(1,2,3)];seg[:,0]=1-u[0];seg[:,1]=u[0]*(1-u[1]);seg[:,2]=u[0]*u[1]*(1-u[2]);seg[:,3]=u[0]*u[1]*u[2]
w*=(1-f)[:,None]
for si,k in enumerate('LR'):
    for i in range(4):
        for j in range(4): w[:,ix[f'Skirt_{k}{i}_{j}']]+=f*sw[:,si*4+i]*seg[:,j]
# hood / collar
hz=ss(1.41,1.54,yy)*ss(-.02,-.10,p[:,2])*.8;w*=(1-hz)[:,None];w[:,ix['Hood']]+=hz
W[sel]=w
# ---- breast plates -------------------------------------------------
sel=np.where(lab==7)[0];w=torso(sel);W[sel]=w
# ---- trousers and boots --------------------------------------------
sel=np.where(lab==PANTS)[0];p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(.95,1.06,p[:,1]);base=np.zeros_like(w);base[:,ix['Pelvis']]=1-t1;base[:,ix['Spine_Low']]=t1
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];side=ss(-.018,.018,q[:,0]);H=C.J['hip'];leg=b.chain(sel,['Thigh_'+k,'Shin_'+k,'Foot_'+k,'Toe_'+k],[.062,.030,.035],['Knee_'+k,None,None],[0,.005,0])
    n=unit(v(.35,-1,-.10));t=(q-H)@n;hipw=ss(-.055,.060,t)*side;w+=leg*hipw[:,None];base*=(1-hipw)[:,None]
W[sel]=w+base
# soles bend at the ball only: keep the heel with the foot
# ---- head ----------------------------------------------------------
sel=np.where(lab==HEAD)[0];p=V[sel];w=np.zeros((len(sel),len(B)));t0=ss(1.43,1.475,p[:,1]+.25*np.clip(-p[:,2],0,.1)*0);t1=ss(1.475,1.535,p[:,1]+.35*np.clip(p[:,2],-.02,.09))
w[:,ix['Spine_Chest']]=1-t0;w[:,ix['Neck']]=t0*(1-t1);w[:,ix['Head']]=t0*t1
c0=v(0,1.625,.0);rr=np.linalg.norm((p-c0)/[.074,.098,.092],axis=1);col=np.load('/tmp/w/s/fcol.npy');fc=col[d['src']];vc=np.zeros((nv,3));ct=np.zeros(nv)
for k in range(3):np.add.at(vc,F[:,k],fc);np.add.at(ct,F[:,k],1)
vc/=np.maximum(ct,1)[:,None];lum=vc[sel].mean(1);hair=(lum<.16)&(p[:,1]>1.50);hw=np.where(hair,ss(1.0,1.55,rr),0)*.75
dirs=dict(Hair_F=p[:,2]-.02,Hair_B=-p[:,2]-.02,Hair_L=p[:,0],Hair_R=-p[:,0]);K=np.stack([np.clip(dirs[n],0,None)**1.5 for n in('Hair_F','Hair_B','Hair_L','Hair_R')],1);K/=K.sum(1)[:,None]+1e-9
w*=(1-hw)[:,None]
for i,n in enumerate(('Hair_F','Hair_B','Hair_L','Hair_R')):w[:,ix[n]]+=hw*K[:,i]
W[sel]=w
# ---- pauldrons, gauntlets, hands -------------------------------------
for q,k in((PL,'L'),(PR,'R')):sel=np.where(lab==q)[0];W[sel]=0;W[sel,ix['Pauldron_'+k]]=1
for q,k,s in((GL,'L',1),(GR,'R',-1)):
    sel=np.where(lab==q)[0];p=V[sel]*[s,1,1];w=np.zeros((len(sel),len(B)));wr=C.J['wrist'];hd=unit(C.J['knuckle']-wr);t=(p-wr)@hd
    # the vambrace is rigid; the hand starts under its lower rim
    fa=unit(wr-C.J['elbow']);plate=(p-wr)@fa;lat=(p-wr)@unit(v(.85,.52,0));isplate=(plate<.012+.35*np.clip(lat,0,.06));w[isplate,ix['Forearm_'+k]]=1;hs=~isplate
    fing=['Index','Middle','Ring','Pinky'];zc=np.array([C.J[f+'2'][2] for f in fing]);K1=np.array([C.J[f+'1'] for f in fing]);K2=np.array([C.J[f+'2'] for f in fing]);K3=np.array([C.J[f+'3'] for f in fing])
    T1,T2,T3=C.J['Thumb1'],C.J['Thumb2'],C.J['Thumb3']
    def segd(p,a,b_): u=np.clip(((p-a)@(b_-a))/((b_-a)@(b_-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b_-a)),axis=1),u
    dt=np.minimum(segd(p,T1,T2)[0],segd(p,T2,T3)[0]);df=np.stack([np.minimum(segd(p,K1[i],K2[i])[0],segd(p,K2[i],K3[i])[0]) for i in range(4)],1);palm=segd(p,wr,C.J['knuckle'])[0]
    i=df.argmin(1);thumb=(dt<df.min(1))&(p[:,0]<.440)&(p[:,2]>.098);hand=np.zeros_like(w)
    a=(p-K1[i]);dd=(K2[i]-K1[i]);dd/=np.linalg.norm(dd,axis=1)[:,None];t1=ss(-.012,.012,(a*dd).sum(1));a2=p-K2[i];d2=(K3[i]-K2[i]);d2/=np.linalg.norm(d2,axis=1)[:,None];t2=ss(-.009,.009,(a2*unit2(d2+dd)).sum(1)) if False else ss(-.009,.009,(a2*((d2+dd)/np.linalg.norm(d2+dd,axis=1)[:,None])).sum(1))
    hand[:,ix['Weapon_Socket_'+k]]=1-t1
    for j,f in enumerate(fing):m=i==j;hand[m,ix[f'{f}1_{k}']]=(t1*(1-t2))[m];hand[m,ix[f'{f}2_{k}']]=(t1*t2)[m]
    td=unit(T2-T1);tt=ss(-.004,.020,(p-T1)@td);te=unit(T3-T2);tu=ss(-.008,.010,(p-T2)@unit(te+td));th_=np.zeros_like(w);th_[:,ix['Weapon_Socket_'+k]]=1-tt;th_[:,ix['Thumb1_'+k]]=tt*(1-tu);th_[:,ix['Thumb2_'+k]]=tt*tu
    hand=np.where(thumb[:,None],th_,hand);w[hs]=hand[hs];W[sel]=w
b.W=W
rigid=np.isin(lab,[PL,PR])|((np.isin(lab,[GL,GR]))&(W.max(1)>.999))
assert (W.sum(1)>.99).all(),(W.sum(1)<.99).sum()
b.smooth(np.ones(nv,bool),3,.5,pin=rigid);hands=np.isin(lab,[GL,GR]);
o,wt=b.top4();print('bones',len(B),'max infl err',float(1-np.take_along_axis(b.W,o,1).sum(1).min()))
np.savez('/tmp/w/rig/slayer-rig.npz',V=V,F=F,o=o,w=wt,lab=lab,L=L,src=d['src'],bar=d['bar'],names=np.array([q['name'] for q in B]),par=np.array([q['pi'] for q in B]),pos=np.array([q['pos'] for q in B]),R=np.array([q['R'] for q in B]),tail=np.array([q['tail'] for q in B]))
