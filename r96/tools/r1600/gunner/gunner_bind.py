import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from mesh import *;from parts import *;from bind import *;from skel import *;import gunner_cfg as C
from scipy.spatial import cKDTree
d=np.load('/tmp/w/h/gunner2/parts.npz');V,F,P=d['V'].astype(float),d['F'],d['P'];nm=[str(x) for x in d['names']];mat=d['L'];nv=len(V);J=C.J
LAB=['COAT','CLIN','SKIN','HAIR','SUIT','STRAP','PANTS','GLOVE','BOOTS','TECH','TEAL','GLASS'];M2={**{k:i for i,k in enumerate(LAB)},'SOLE':8,'TORSO':4};L=np.array([M2[m] for m in mat])
vp=np.full(nv,-1);[vp.__setitem__(F[:,k],P) for k in range(3)];lab=np.zeros(nv,int);[lab.__setitem__(F[:,k],L) for k in range(3)]
is_=lambda f:np.isin(vp,[i for i,n in enumerate(nm) if f(n)]);one=lambda *n:is_(lambda x:x in n)
x,y,z=V.T
# ---- coat strands: from the waist seam to the hem, four a side
from paintlib import bvh,cast;from settle import settle
fa_=lambda *a:np.isin(P,[i for i,n in enumerate(nm) if n in a]);
print('settle',[settle(V,F,fa_('yoke'),fa_('lapelL','lapelR'),bvh,cast,gap=.0045),settle(V,F,fa_('coat'),fa_('lapelL','lapelR'),bvh,cast,gap=.0035),settle(V,F,fa_('linc'),fa_('coat'),bvh,cast,gap=.0035,field=fa_('coat'))]);x,y,z=V.T      # facing and coat stay under the lapels
co_=one('skirtL_out','skirtR_out');th=np.degrees(np.arctan2(x,z-.004*0));import gunner_coat as GC
UL=[.085,.36,.64,.90];HT=[[1.005,.86,.70,.53,.335],[1.005,.86,.70,.54,.375],[1.005,.86,.70,.56,.415],[1.005,.87,.735,.59,.450]];extra=[]      # four lines a side (share of the panel from the front edge to the spine); the last one bends where the slit begins
q0=V[co_];ln=lambda q,s:GC.line(np.clip(np.arctan2(q[:,0]*s+1e-7,q[:,2]),-.2,np.pi),q[:,1]);u0={s:np.where(q0[:,0]*s>-1e-6,ln(q0,s),9.) for s in(1,-1)}
for s,k in((1,'L'),(-1,'R')):
    for i,a in enumerate(UL):
        pts=[]
        for h in HT[i]:
            aw=np.abs(u0[s]-a);w=np.exp(-(aw/.05)**2-((q0[:,1]-h)/.03)**2);w*=w>1e-4
            if w.sum()<.2:j=np.argsort(aw/.05+np.abs(q0[:,1]-h)/.03)[:6];w=np.zeros(len(q0));w[j]=1
            c=(q0*w[:,None]).sum(0)/w.sum();pts.append(np.array([c[0],h,c[2]]))
        for j in range(4):extra.append((f'Skirt_{k}{i}_{j}','Pelvis' if j==0 else f'Skirt_{k}{i}_{j-1}',pts[j],pts[j+1]))
_st=np.load('/tmp/w/h/gunner_strands.npz');_ks={str(n):(p_,t_) for n,p_,t_ in zip(_st['names'],_st['pos'],_st['tail'])};extra=[(n,q,*(_ks[n] if n in _ks else (p0,p1))) for n,q,p0,p1 in extra]          # R2901: the hem changed its shape, the strands keep the very joints the motions and the cloth were tuned on
for n,h,t in C.WIRES:extra.append((n,'Head',v(*h),v(*t)))
B,ix=build(J,dict(extra=extra));b=Bind(V,F,B,ix);W=b.W;_sm=b.smooth
def keep(*a,**k):_sm(*a,**k);W[:]=b.W;b.W=W     # smoothing makes a new table: put it back into the one this script writes to
b.smooth=keep
def sd(p,a,b_):u=np.clip(((p-a)@(b_-a))/((b_-a)@(b_-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b_-a)),axis=1)
S_,E_,W_,H=J['shoulder'],J['elbow'],J['wrist'],J['hip']
def torso(p):
    w=np.zeros((len(p),len(B)));t1=ss(.935,1.055,p[:,1]);t2=ss(1.04,1.18,p[:,1]);w[:,ix['Pelvis']]=1-t1;w[:,ix['Spine_Low']]=t1*(1-t2);w[:,ix['Spine_Chest']]=t1*t2;return w
CL0,CL1=.070,.172
def arms(sel,base):
    p=V[sel]
    for s,k in((1,'L'),(-1,'R')):
        q=p*[s,1,1];d_=unit(E_-S_);t=(q-S_)@d_
        cl=.75*ss(CL0,CL1,q[:,0])*ss(1.20,1.29,q[:,1])*ss(1.43,1.38,q[:,1]);base*=(1-cl)[:,None];base[:,ix['Clavicle_'+k]]+=cl
        ds=np.minimum(sd(q,S_,E_),sd(q,E_,W_));arm=ss(-.035,.060,t)*ss(.128,.172,q[:,0]);low=(q[:,1]<1.19)&(q[:,0]>.195);arm=np.where(low,1,arm);arm=np.where(((q[:,1]<1.17)&(q[:,0]<.165))|(ds>.12)|(q[:,0]<.12),0,arm)
        a=b.chain(sel,['Arm_'+k,'Forearm_'+k,'Weapon_Socket_'+k],[.040,.02],['Elbow_'+k,None]);base=base*(1-arm)[:,None]+a*arm[:,None]
    return base
def near(sel,src,k=10,s=.02):
    """weights of the cloth or body right behind"""
    i=np.flatnonzero(src);t=cKDTree(V[i]);dd,j=t.query(V[sel],k);w=np.exp(-((dd-dd[:,:1])/s)**2);w/=w.sum(1)[:,None];return np.einsum('nk,nkb->nb',w,W[i][j])
def rigid(sel,w=None):
    u=(W[sel] if w is None else w).mean(0);W[sel]=u/u.sum()
idx=lambda m:np.flatnonzero(m)
# ---- turtleneck
sel=idx(one('torso'));W[sel]=arms(sel,torso(V[sel]));b.smooth(one('torso'),4,.5)
sel=idx(one('collar'));p=V[sel];t=ss(1.330,1.395,p[:,1])*.55;W[sel]=torso(p)*(1-t)[:,None];W[sel,ix['Neck']]+=t
# ---- trousers and boots
sel=idx(one('trousers')|is_(lambda n:n.startswith('boot') or n.startswith('sole')));p=V[sel];w=np.zeros((len(sel),len(B)));base=torso(p)
for s,k in((1,'L'),(-1,'R')):
    q=p*[s,1,1];side=ss(-.012,.012,q[:,0]);leg=b.chain(sel,['Thigh_'+k,'Shin_'+k,'Foot_'+k,'Toe_'+k],[.055,.030,.030],['Knee_'+k,None,None],[0,.005,0]);n=unit(v(.35,-1,-.10));t=(q-H)@n;hw=ss(-.050,.055,t)*side;w+=leg*hw[:,None];base*=(1-hw)[:,None]
W[sel]=w+base;b.smooth(one('trousers'),3,.5)
for s,k in((1,'L'),(-1,'R')):
    m=idx(is_(lambda n:n in('bcuff'+k,'sa'+k,'sc'+k)));W[m]=0;W[m,ix['Shin_'+k]]=1
    m=idx(one('sb'+k));W[m]=near(m,one('boot'+k));rigid(m)
for i,n in enumerate(nm):
    if n.startswith('bk') and not n.startswith('bkl'):
        m=idx(vp==i);c=V[m].mean(0);k='L' if c[0]>0 else 'R'
        if c[1]>.2:W[m]=0;W[m,ix['Shin_'+k]]=1
        else:W[m]=W[idx(one('sb'+k))][0]
# ---- plates on the legs: each one rides on a single bone; the knee cap shares the bend, the straps go with the cloth
for s,k in((1,'L'),(-1,'R')):
    for n,t in(('thp',0.),('thl',0.),('shp',1.),('knp',.5)):m=idx(one(n+k));W[m]=0;W[m,ix['Thigh_'+k]]=1-t;W[m,ix['Shin_'+k]]=t
    # the cloth under the knee cap turns exactly with the cap: otherwise a deep bend pushes it out through the steel
    m=idx(one('trousers')&(V[:,0]*s>.002)&(V[:,1]>.385)&(V[:,1]<.552));q_=V[m];y_=q_[:,1];dx=q_[:,0]*s-np.interp(y_,[.08,.45,.84],[.110,.099,.096]);dz=q_[:,2]-np.interp(y_,[.08,.45,.84],[-.008,.004,.008]);f_=(y_-.392)/.153
    u_=np.abs((np.arctan2(dx,dz)-np.radians(6))*.078/np.interp(f_,[0,.22,.78,1],[.030,.052,.052,.032]));k_=(ss(1.45,1.0,u_)*ss(-.02,.16,f_)*ss(1.02,.84,f_))[:,None];cap_=np.zeros((1,W.shape[1]));cap_[0,ix['Thigh_'+k]]=.5;cap_[0,ix['Shin_'+k]]=.5;W[m]=W[m]*(1-k_)+cap_*k_
    for n in('ksa','ksb','ths'):m=idx(one(n+k));W[m]=near(m,one('trousers'),16,.02)
m=idx(is_(lambda n:n.split('.')[0] in('belt','buckle')));W[m]=0;W[m,ix['Pelvis']]=1
# ---- lit seam and its rails lie on the suit
m=idx(one('light','railL','railR'));W[m]=near(m,one('torso'),24,.02)
# ---- coat: torso and sleeves in one skin; lapels, collar and lining go with it
sel=idx(one('coat'));W[sel]=arms(sel,torso(V[sel]));b.smooth(one('coat'),14,.5)
for n in('yoke','collarc_out','lapelL','lapelR'):m=idx(one(n));W[m]=arms(m,torso(V[m]));b.smooth(one(n),5,.5)          # the layers at the neck share one rule, so they never slide through each other
b.smooth(one('lapelL','lapelR'),4,.5)
m=idx(one('lapelL','lapelR'));t=ss(1.315,1.265,V[m][:,1])[:,None];W[m]=W[m]*(1-t)+near(m,one('coat'),6,.012)*t      # on the chest the lapel moves with the very cloth under it
m=idx(one('collarc_in'));W[m]=near(m,one('collarc_out'),3,.01)
m=idx(one('linc'));W[m]=near(m,one('coat'),3,.006)
for k in'LR':m=idx(one('slv'+k));W[m]=0;W[m,ix['Forearm_'+k]]=1
# ---- the long lower half: goes with the jacket at the waist, hangs on the strands below; across the spine the two halves are one cloth down to the slit
sel=idx(co_);p=V[sel];yy=p[:,1];w=np.zeros((len(sel),len(B)));A4=np.array(UL);left=np.isin(vp[sel],[nm.index('skirtL_out')])
def strand(k,i,yy):
    h=np.array(HT[i]);u=[ss(h[j]+.06,h[j]-.06,yy) for j in(1,2,3)];return np.stack([1-u[0],u[0]*(1-u[1]),u[0]*u[1]*(1-u[2]),u[0]*u[1]*u[2]],1)
for s,k,k2 in((1,'L','R'),(-1,'R','L')):
    q=left if s>0 else ~left;a=ln(p,s);one_=.5*ss(A4[3]-.10,1.,a)*ss(GC.SLIT-.110,GC.SLIT-.004,yy)                                # share of the strand on the other side of the spine
    for i in range(4):
        lo=A4[i-1] if i else -999;hi=A4[i+1] if i<3 else 999;sw=np.where(a<A4[i],1. if i==0 else ss(lo,A4[i],a),1. if i==3 else 1-ss(A4[i],hi,a));seg=strand(k,i,yy)
        for j in range(4):
            w[:,ix[f'Skirt_{k}{i}_{j}']]+=q*sw*seg[:,j]*(1-one_)
            if i==3:w[:,ix[f'Skirt_{k2}{i}_{j}']]+=q*sw*seg[:,j]*one_
w/=w.sum(1)[:,None];f=ss(.990,.905,yy)[:,None];jk=near(sel,one('coat')&(V[:,1]<1.10)&(np.abs(V[:,0])<.21),8,.012);W[sel]=w*f+jk*(1-f)
for k in'LR':
    m=idx(one('skirt'+k+'_in'));t=cKDTree(V[idx(one('skirt'+k+'_out'))]);_,j=t.query(V[m]);W[m]=W[idx(one('skirt'+k+'_out'))[j]]
for k in'LR':                                                                                           # front band: leaves the lapel and goes on with the skirt
    m=idx(one('plk'+k));wa=near(m,one('lapel'+k),3,.004);wb=near(m,one('skirt'+k+'_out'),4,.008);t=ss(1.008,.965,V[m][:,1])[:,None];W[m]=wa*(1-t)+wb*t
# ---- shoulder orbs: rigid, between the shoulder blade and the upper arm
for k in'LR':
    m=idx(one('orb'+k,'orr'+k,'len'+k,'ler'+k));W[m]=0;W[m,ix['Pauldron_'+k]]=1
def same(m):
    i=idx(m);t=cKDTree(V[i]);_,j=t.query(V[i],6);dd=np.linalg.norm(V[i][j]-V[i][:,None],axis=2)<.0075;w=(W[i][j]*dd[:,:,None]).sum(1)/dd.sum(1)[:,None];W[i]=w
# ---- R2901: yoke, harness and half belt lie on the coat, the core and the buckles sit still on it; lames go with the upper arm, bracers with the forearm, greaves with the shin
mo=one('mant_out');sel=idx(mo);W[sel]=near(sel,one('coat'),30,.030);b.smooth(mo,8,.5);m=idx(one('mant_in'));W[m]=near(m,one('mant_out'),3,.006)
for n in('hrnL','hrnR','hrbL','hrbR','spine'):m=idx(one(n));W[m]=near(m,one('mant_out','coat'),16,.012);b.smooth(one(n),3,.5)
m=idx(one('halfb'));W[m]=near(m,one('coat','skirtL_out','skirtR_out'),20,.016);b.smooth(one('halfb'),3,.5)
for n in('hbk0','hbk1','hbk2'):m=idx(one(n));W[m]=near(m,one('halfb'),12,.02);rigid(m)
m=idx(one('core','corr'));W[m]=near(m,one('mant_out'),24,.03);rigid(m)
for k in'LR':
    for i in(0,1):m=idx(one('lam%d%s'%(i,k)));W[m]=near(m,one('coat'),16,.02);rigid(m)
    m=idx(one('lam2'+k));W[m]=0;W[m,ix['Arm_'+k]]=1
    m=idx(one('brc'+k,'brl'+k));W[m]=0;W[m,ix['Forearm_'+k]]=1
    m=idx(one('grv'+k));W[m]=0;W[m,ix['Shin_'+k]]=1
# ---- hood: turns with the head, its hem stays on the coat
h_=one('hood_out','hood_in');sel=idx(h_);t=ss(1.345,1.475,V[sel][:,1]+.05*ss(-.02,.10,V[sel][:,2]));w=near(sel,one('coat'),24,.035)
for k in'LR':
    for q in('Arm_','Forearm_','Elbow_','Weapon_Socket_'):w[:,ix['Clavicle_'+k]]+=w[:,ix[q+k]];w[:,ix[q+k]]=0
w*=(1-t)[:,None];w[:,ix['Head']]+=t*.9;w[:,ix['Neck']]+=t*.1;W[sel]=w;b.smooth(h_,6,.5);same(h_)
# ---- head and hair
sel=idx(one('head'));p=V[sel];t=ss(1.385,1.425,p[:,1]+.25*np.clip(p[:,2],-.02,.09));W[sel]=0;W[sel,ix['Neck']]=1-t;W[sel,ix['Head']]=t
sel=idx(one('haircap','hair'));W[sel]=0;W[sel,ix['Head']]=1;sel=idx(one('hair'));p=V[sel];sd_=np.abs(np.degrees(np.arctan2(p[:,0],p[:,2]+.012)))
t=.7*ss(1.585,1.50,p[:,1])*ss(62,46,sd_);W[sel]*=(1-t)[:,None];W[sel,ix['Hair_F']]+=t
# ---- gloves
fing=['Index','Middle','Ring','Pinky']
for k,s in(('L',1),('R',-1)):
    sel=idx(one('glove'+k));p=V[sel]*[s,1,1];w=np.zeros((len(sel),len(B)));wr=J['wrist'];fa=unit(wr-J['elbow']);hd=unit(J['knuckle']-wr);nn=unit(fa+hd);tw=ss(-.022,.022,(p-wr)@nn)
    K1,K2,K3=[np.array([J[f+n] for f in fing]) for n in'123'];T1,T2,T3=J['Thumb1'],J['Thumb2'],J['Thumb3']
    dt=np.minimum(sd(p,T1,T2),sd(p,T2,T3));df=np.stack([np.minimum(sd(p,K1[i],K2[i]),sd(p,K2[i],K3[i])) for i in range(4)],1);i=df.argmin(1);thumb=(dt<df.min(1))&C.isthumb(p);hand=np.zeros_like(w)
    a=p-K1[i];dd=K2[i]-K1[i];dd/=np.linalg.norm(dd,axis=1)[:,None];t1=ss(-.010,.010,(a*dd).sum(1));a2=p-K2[i];d2=K3[i]-K2[i];d2/=np.linalg.norm(d2,axis=1)[:,None];h2=d2+dd;h2/=np.linalg.norm(h2,axis=1)[:,None];t2=ss(-.008,.008,(a2*h2).sum(1))
    hand[:,ix['Weapon_Socket_'+k]]=1-t1
    for j,f_ in enumerate(fing):q=i==j;hand[q,ix[f'{f_}1_{k}']]=(t1*(1-t2))[q];hand[q,ix[f'{f_}2_{k}']]=(t1*t2)[q]
    td=unit(T2-T1);tt=ss(-.004,.016,(p-T1)@td);te=unit(T3-T2);tu=ss(-.008,.008,(p-T2)@unit(te+td));th_=np.zeros_like(w);th_[:,ix['Weapon_Socket_'+k]]=1-tt;th_[:,ix['Thumb1_'+k]]=tt*(1-tu);th_[:,ix['Thumb2_'+k]]=tt*tu
    hand=np.where(thumb[:,None],th_,hand);w=hand*tw[:,None];w[:,ix['Forearm_'+k]]+=1-tw;W[sel]=w;b.smooth(one('glove'+k),2,.5)
# the two halves share their corners along the spine above the slit: one smooth surface
for t in('_out','_in'):
    m=idx(one('skirtL'+t,'skirtR'+t)&(np.abs(x)<1e-6)&(y>GC.SLIT-.03));_,g=np.unique(np.round(V[m]*2e5),axis=0,return_inverse=True);g=g.reshape(-1);first=np.zeros(g.max()+1,int);first[g[::-1]]=m[::-1];to=np.arange(nv);to[m]=first[g];F=to[F];Wm=np.zeros((g.max()+1,len(B)));np.add.at(Wm,g,W[m]);W[m]=(Wm/np.bincount(g)[:,None])[g];print('spine',t,len(m),'->',g.max()+1)
bad=W.sum(1)<.98;assert not bad.any(),(bad.sum(),[nm[i] for i in np.unique(vp[bad])])
o,wt=b.top4();print('bones',len(B),'verts',nv,'faces',len(F),'max infl err',float(1-np.take_along_axis(b.W,o,1).sum(1).min()))
out=dict(V=V,F=F,o=o,w=wt,lab=lab,L=L,P=P,pn=np.array(nm),src=np.full(len(F),-1),bar=np.zeros((len(F),3,3),np.float32),names=np.array([q['name'] for q in B]),par=np.array([q['pi'] for q in B]),pos=np.array([q['pos'] for q in B]),R=np.array([q['R'] for q in B]),tail=np.array([q['tail'] for q in B]))
np.savez('/tmp/w/rig/gunner-rig.npz',**out);np.savez('/tmp/w/rig/gunner-clean.npz',**out)
