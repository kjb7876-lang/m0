import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from mesh import *;from parts import *;from bind import *;from skel import *;import neon_cfg as C
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.spatial import cKDTree
D='/tmp/w/h/neon/';d=np.load(D+'body1.npz');V,F,L=d['V'],d['F'],d['L'].copy();nv=len(V);J=C.J
SKIRT,BODY,HEAD,TAIL,TABARD,GL,GR,PL,PR,LAMP,TL,TR=range(12);NL=12
c=V[F].mean(1);q=(L==SKIRT)&(c[:,1]>1.0);o=np.flatnonzero(~q&(L!=SKIRT));_,j=cKDTree(c[o]).query(c[q]);L[q]=L[o[j]];print('stray skirt',q.sum())
# the jewel stood on the forehead, eight centimetres in front of the tie: it is cut loose there and set on the tie
jv=(np.bincount(F[L==HEAD].reshape(-1),minlength=nv)>0)&(y0:=V[:,1]>1.5985)&(V[:,2]>.028);jf=(L==HEAD)&jv[F].all(1);jm=(L==HEAD)&jv[F].any(1)&~jf;u_=np.unique(F[jf]);re_=np.arange(nv);re_[u_]=nv+np.arange(len(u_));V=np.r_[V,V[u_]+[-.004,-.010,-.086]];F=F.copy();F[jf]=re_[F[jf]];kp=~jm;F,L,srcA,barA=F[kp],L[kp],d['src'][kp],d['bar'][kp];nv=len(V);print('jewel',jf.sum(),'cut',jm.sum(),V[nv-len(u_):].min(0).round(3),V[nv-len(u_):].max(0).round(3))
import fix_fill
F,L,srcA,barA,st=fix_fill.fill(V,F,L,srcA,barA,only=lambda P:P.mean(0)[1]>1.57 and np.ptp(P,0).max()<.09,lab=HEAD,maxn=60);print('jewel fills',[(a,*np.round(b,3)) for a,b in st])
cnt=np.zeros((nv,NL))
for k in range(3):np.add.at(cnt,(F[:,k],L),1)
lab=np.full(nv,SKIRT)
for q in(SKIRT,TABARD,BODY,TAIL,HEAD,GL,GR,PL,PR,TL,TR,LAMP):lab[cnt[:,q]>0]=q
x,y,z=V.T;th=np.degrees(np.arctan2(x,z));r=np.hypot(x,z);aa=np.abs(th)
# ---- skirt strands: measured from the open front edge round to the back
HT=[.920,.745,.585,.420,.265];US=np.array([.05,.36,.66,.90]);extra=[]
front=lambda h:np.interp(h,[.20,.42,.585,.745,.92],[53.5,52.8,47.5,41.8,35.]);u_=(aa-front(y))/(180-front(y))
sk=(lab==SKIRT)&(y<.97)&(r>.09)
for s,k in((1,'L'),(-1,'R')):
    for i,a in enumerate(US):
        pts=[]
        for h in HT:
            m=sk&(np.abs(u_-a)<.09)&(np.abs(y-h)<.04)&(x*s>0)
            if m.sum()<4:e=np.abs(u_-a)+4*np.abs(y-h)+1e3*~(sk&(x*s>0));m=np.zeros(nv,bool);m[np.argsort(e)[:8]]=True;print('sparse',k,i,h)
            q=V[m];pts.append(np.array([q[:,0].mean(),h,q[:,2].mean()]))
        for j in range(4):extra.append((f'Skirt_{k}{i}_{j}','Pelvis' if j==0 else f'Skirt_{k}{i}_{j-1}',pts[j],pts[j+1]))
# ---- the cloth down the front
TH=[.965,.845,.725,.605,.480];pts=[]
for h in TH:m=(lab==TABARD)&(np.abs(y-h)<.03);pts.append(np.array([0,h,z[m].mean()]))
for j in range(4):extra.append((f'Skirt_F0_{j}','Pelvis' if j==0 else f'Skirt_F0_{j-1}',pts[j],pts[j+1]))
print('front cloth',np.round(pts,3).tolist())
# ---- long hair: centre line and chain
tv=np.flatnonzero(lab==TAIL);T=V[tv]
P=np.array([(-.005,1.625,-.055),(-.020,1.670,-.105),(-.045,1.60,-.150),(-.075,1.50,-.182),(-.058,1.38,-.200),(-.050,1.27,-.200),(-.085,1.17,-.200),(-.150,1.09,-.200),(-.215,1.01,-.215),(-.262,.93,-.233),(-.288,.86,-.236),(-.278,.78,-.226),(-.255,.67,-.235)])
def resample(P,n):s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],n);return np.stack([np.interp(t,s,P[:,k]) for k in range(3)],1),s[-1]
def project(p,Q):a,b=Q[:-1],Q[1:];u=b-a;t=np.clip(np.einsum('nmk,mk->nm',p[:,None]-a[None],u)/(u*u).sum(1),0,1);c=a[None]+t[...,None]*u[None];dd=np.linalg.norm(p[:,None]-c,axis=2);j=dd.argmin(1);return j+t[np.arange(len(p)),j],dd.min(1)
Q,_=resample(P,41)
for it in range(6):
    u,dd=project(T,Q);R=Q.copy()
    for i in range(1,40):
        w=np.exp(-((u-i)/1.2)**2)*(dd<.085)
        if w.sum()>3:R[i]=.5*R[i]+.5*((T*w[:,None]).sum(0)/w.sum())
    for _ in range(2):R[1:-1]=.25*R[:-2]+.5*R[1:-1]+.25*R[2:]
    Q,Ln=resample(R,41)
np.save(D+'tailQ.npy',Q);NT=10;K,Ln=resample(Q,NT+1);print('hair length',round(Ln,3),np.round(K,3).tolist())
for i in range(NT):extra.append((f'Tail_{i}','Head' if i==0 else f'Tail_{i-1}',K[i],K[i+1]))
for n,h,t in C.WIRES:extra.append((n,'Head',v(*h),v(*t)))
lp=V[lab==LAMP];top=lp[lp[:,1]>lp[:,1].max()-.03].mean(0);extra.append(('Lamp','Pelvis',top,v(top[0],lp[:,1].min(),lp[:,2].mean())));print('lamp hangs from',np.round(top,3))
B,ix=build(J,dict(extra=extra));b=Bind(V,F,B,ix);W=b.W
def sd(p,a,b_): u=np.clip(((p-a)@(b_-a))/((b_-a)@(b_-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b_-a)),axis=1)
S_,E_,W_=J['shoulder'],J['elbow'],J['wrist']
def torso(sel):
    p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(.93,1.05,p[:,1]);t2=ss(1.04,1.18,p[:,1]);w[:,ix['Pelvis']]=1-t1;w[:,ix['Spine_Low']]=t1*(1-t2);w[:,ix['Spine_Chest']]=t1*t2;return w
# ---- skirt
sel=np.where(lab==SKIRT)[0];w=torso(sel);p=V[sel];yy=p[:,1];f=ss(.945,.84,yy);uu=u_[sel];sg=np.where(p[:,0]>=0,1,-1);sw=np.zeros((len(sel),8))
for i in range(4):
    lo=US[i-1] if i else -1;hi=US[i+1] if i<3 else 1.2;wgt=np.where(uu<US[i],1 if i==0 else ss(lo,US[i],uu),1-ss(US[i],hi,uu) if i<3 else 1.)
    if i==3:o=.5*ss(.80,1.,uu)*ss(.72,.82,yy);o=np.maximum(o,.5*ss(.90,1.,uu));sw[:,3]+=np.where(sg>0,wgt*(1-o),wgt*o);sw[:,7]+=np.where(sg>0,wgt*o,wgt*(1-o))
    else:sw[:,i]+=np.where(sg>0,wgt,0);sw[:,i+4]+=np.where(sg<0,wgt,0)
sw/=sw.sum(1)[:,None]
def segw(yy,HT):
    seg=np.zeros((len(yy),4));u=[ss(HT[j]+.05,HT[j]-.05,yy) for j in(1,2,3)];seg[:,0]=1-u[0];seg[:,1]=u[0]*(1-u[1]);seg[:,2]=u[0]*u[1]*(1-u[2]);seg[:,3]=u[0]*u[1]*u[2];return seg
seg=segw(yy,HT);w*=(1-f)[:,None]
for si,k in enumerate('LR'):
    for i in range(4):
        for j in range(4):w[:,ix[f'Skirt_{k}{i}_{j}']]+=f*sw[:,si*4+i]*seg[:,j]
W[sel]=w
sel=np.where(lab==TABARD)[0];yy=V[sel][:,1];f=ss(.985,.945,yy);w=torso(sel)*(1-f)[:,None];seg=segw(yy,TH)
for j in range(4):w[:,ix[f'Skirt_F0_{j}']]+=f*seg[:,j]
W[sel]=w
# hip plates hinge with the first link of the skirt below them; the lantern swings on its own hook
for q,k in((TL,'L'),(TR,'R')):sel=np.where(lab==q)[0];W[sel]=0;W[sel,ix['Pelvis']]=.45;W[sel,ix[f'Skirt_{k}0_0']]=.25;W[sel,ix[f'Skirt_{k}1_0']]=.30
W[lab==LAMP]=0;W[lab==LAMP,ix['Lamp']]=1
# ---- armour, sleeves, legs
sel=np.where(lab==BODY)[0];p=V[sel];base=torso(sel);tn=ss(1.345,1.395,p[:,1])*ss(.115,.09,np.hypot(p[:,0],p[:,2]+.01));tn*=.55;base*=(1-tn)[:,None];base[:,ix['Neck']]+=tn;w=np.zeros((len(sel),len(B)));H=J['hip']
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];d_=unit(E_-S_);t=(q-S_)@d_
    cl=.75*ss(.055,.14,q[:,0])*ss(1.18,1.26,q[:,1])*ss(1.42,1.36,q[:,1]);base*=(1-cl)[:,None];base[:,ix['Clavicle_'+k]]+=cl
    ds=np.minimum(sd(q,S_,E_),sd(q,E_,W_));arm=ss(-.035,.060,t)*ss(.120,.160,q[:,0]);low=(q[:,1]<1.20)&(q[:,0]>.195);arm=np.where(low,1,arm);arm=np.where(((q[:,1]<1.17)&(q[:,0]<.165))|(ds>.115)|(q[:,1]<1.0),0,arm)
    a=b.chain(sel,['Arm_'+k,'Forearm_'+k,'Weapon_Socket_'+k],[.045,.02],['Elbow_'+k,None]);w0=base*(1-arm)[:,None]+a*arm[:,None];base=w0
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];side=ss(-.014,.014,q[:,0]);leg=b.chain(sel,['Thigh_'+k,'Shin_'+k,'Foot_'+k,'Toe_'+k],[.055,.026,.030],['Knee_'+k,None,None],[0,.005,0])
    n=unit(v(.35,-1,-.10));t=(q-H)@n;hipw=ss(-.050,.055,t)*side*(q[:,1]<1.0);w+=leg*hipw[:,None];base*=(1-hipw)[:,None]
W[sel]=w+base
# plates of the body suit stay stiff: one island (elbow cop, arm plate, knee plate) moves as one piece
fc=F[L==BODY];un,g=np.unique(np.round(V[fc].reshape(-1,3)*1e5).astype(int),axis=0,return_inverse=True);g=g.reshape(-1,3);M=coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(len(un),)*2);nc,l=cc(M,directed=False);sz=np.bincount(l);print('body islands',np.sort(sz)[::-1][:24]);isl=np.full(nv,-1);isl[fc.reshape(-1)]=l[g.reshape(-1)];stiff=np.zeros(nv,bool)
for c_ in range(nc):
    if sz[c_]>420 or sz[c_]<4:continue
    vv=np.flatnonzero((isl==c_)&(lab==BODY))
    if len(vv):W[vv]=W[vv].mean(0);stiff[vv]=True
# ---- head
sel=np.where(lab==HEAD)[0];p=V[sel];w=np.zeros((len(sel),len(B)));t1=ss(1.370,1.425,p[:,1]+.35*np.clip(p[:,2],-.02,.09));w[:,ix['Neck']]=1-t1;w[:,ix['Head']]=t1;W[sel]=w;C.hair(V,sel,W,ix,ss)
# ---- long hair
sel=tv;u,_=project(V[sel],resample(Q,161)[0]);u=u/160*NT;w=np.zeros((len(sel),len(B)));i=np.arange(NT);s0=u[:,None]-(i[None]+.5);kk=np.exp(-(s0/.52)**2);kk/=kk.sum(1)[:,None]+1e-12;root=ss(.35,.0,u)
for j in range(NT):w[:,ix[f'Tail_{j}']]=kk[:,j]*(1-root)
w[:,ix['Head']]=root;W[sel]=w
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
rigid=np.isin(lab,[PL,PR,LAMP,TL,TR])|(np.isin(lab,[GL,GR])&(W.max(1)>.999))|stiff
bad=W.sum(1)<.99;assert not bad.any(),(bad.sum(),np.bincount(lab[bad]))
b.smooth(np.ones(nv,bool),3,.5,pin=rigid);o,wt=b.top4();print('bones',len(B),'max infl err',float(1-np.take_along_axis(b.W,o,1).sum(1).min()))
np.savez('/tmp/w/rig/neon-rig.npz',V=V,F=F,o=o,w=wt,lab=lab,L=L,src=srcA,bar=barA,names=np.array([q['name'] for q in B]),par=np.array([q['pi'] for q in B]),pos=np.array([q['pos'] for q in B]),R=np.array([q['R'] for q in B]),tail=np.array([q['tail'] for q in B]))
