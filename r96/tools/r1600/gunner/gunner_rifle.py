# the memory arc rifle: the game's own model, tidied (small screws and slats made simple, grip ridges on both sides), cut in the middle plane, one half unwrapped and mirrored.
# frame of the Weapon bone: x up, y along the barrel, z to the hero's left; origin = the pistol grip in the fist
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
import numpy as np
from rifle_load import load
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
SC=.82
V0,F0,M0,NM=load();u,inv=np.unique(np.round(V0*1e5).astype(int),axis=0,return_inverse=True);W=u/1e5;G=inv.reshape(-1)[F0]
_,l=cc(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(len(u),len(u))));fl=l[G[:,0]]
MAT={n:i for i,n in enumerate(['black','graph','carbon','deep','pearl','teal','glass','core'])}
key={0:'black',1:'graph',2:'carbon',3:'deep',4:'pearl',5:'teal',6:'glass',7:'core'}
P=[];T=[];K=[];C=[];n=0;comp=0
def add(v,f,k):
    global n,comp
    P.append(np.asarray(v,float));T.append(np.asarray(f,int)+n);K.append(np.full(len(f),MAT[k]));C.append(np.full(len(f),comp));n+=len(v);comp+=1
def bolt(lo,hi):
    """a flat screw head with a bevelled rim and a slot-free, slightly sunk face"""
    c=(lo+hi)/2;r=(hi[0]-lo[0])/2;a=np.arange(12)*np.pi/6;z0,z1=(lo[2],hi[2]) if c[2]>0 else (hi[2],lo[2]);s=np.sign(z1-z0)
    ring=lambda rr,z:np.stack([c[0]+rr*np.cos(a),c[1]+rr*np.sin(a),np.full(12,z)],1);R=[ring(r,z0),ring(r,z1-s*.002),ring(r*.80,z1),ring(r*.52,z1),ring(r*.44,z1-s*.0016)];v=np.concatenate(R+[[[c[0],c[1],z1-s*.0016]]]);f=[]
    for i in range(4):
        for j in range(12):q=(j+1)%12;f+=[[i*12+j,i*12+q,(i+1)*12+q],[i*12+j,(i+1)*12+q,(i+1)*12+j]]
    f+=[[48+j,48+(j+1)%12,60] for j in range(12)];f=np.array(f);return v,(f if s>0 else f[:,::-1])
def slat(p):
    """a slanted bar with a bevelled face, from the four corners of the old rounded one"""
    from scipy.spatial import ConvexHull
    q=p[:,:2];h=q[ConvexHull(q).vertices];best=None
    for a in np.radians(np.arange(0,180,1.)):
        for b in np.radians(np.arange(20,161,4.)):
            d=np.array([np.cos(a),np.sin(a)]);e=np.array([np.cos(a+b),np.sin(a+b)]);nd=np.array([-d[1],d[0]]);ne=np.array([-e[1],e[0]]);A=h@nd;B=h@ne;ar=np.ptp(A)*np.ptp(B)/abs(np.sin(b))
            if best is None or ar<best[0]:best=(ar,nd,ne,A.min(),A.max(),B.min(),B.max())
    _,nd,ne,a0,a1,b0,b1=best;X=lambda s,t:np.linalg.solve(np.stack([nd,ne]),[s,t]);c4=np.array([X(a0,b0),X(a1,b0),X(a1,b1),X(a0,b1)]);m=c4.mean(0)
    e0,e1=c4[1]-c4[0],c4[2]-c4[1]
    if e0[0]*e1[1]-e0[1]*e1[0]<0:c4=c4[::-1]
    z=p[:,2];s=np.sign(z.mean());z0,z1=(z.min(),z.max()) if s>0 else (z.max(),z.min());inn=c4+(m-c4)/np.linalg.norm(m-c4,axis=1)[:,None]*.0022
    v=np.r_[np.c_[c4,np.full(4,z0)],np.c_[c4,np.full(4,z1-s*.0010)],np.c_[inn,np.full(4,z1)]];f=[]
    for i in(0,4):
        for j in range(4):k=(j+1)%4;f+=[[i+j,i+k,i+4+k],[i+j,i+4+k,i+4+j]]
    f+=[[8,9,10],[8,10,11]];f=np.array(f);return v,(f if s>0 else f[:,::-1])
for c in np.unique(fl):
    fs=np.flatnonzero(fl==c);k=key[int(M0[fs[0]])];q,ix=np.unique(G[fs],return_inverse=True);v=W[q];f=ix.reshape(-1,3);ext=np.ptp(v,0)
    if k=='black' and len(fs)==168:v,f=bolt(v.min(0),v.max(0))
    elif k=='glass' and len(fs)==108 and ext[1]<.03:v,f=slat(v)
    if k=='graph' and len(fs)==32:add(v*[1,1,-1],f[:,::-1],k)          # the ridges of the grip on the other side too
    add(v,f,k)
P,T,K,C=(np.concatenate(a) for a in(P,T,K,C))
# into the weapon frame: x up, z to the left
P=P*[-1,1,-1]*SC
# ---- cut at z=0 and keep the left half; the cut runs through closed shells, so both halves meet edge to edge
def clip(P,T,A):
    z=P[:,2];z=np.where(np.abs(z)<1e-7,0,z);P=P.copy();P[:,2]=z;out=[];att=[];new={};extra=[];N=len(P)
    def cutp(a,b):
        k=(min(a,b),max(a,b))
        if k not in new:t=z[k[0]]/(z[k[0]]-z[k[1]]);p=P[k[0]]*(1-t)+P[k[1]]*t;p[2]=0;new[k]=N+len(extra);extra.append(p)
        return new[k]
    for f,a in zip(T,A):
        s=z[f]>=0
        if s.all():
            if (z[f]==0).all():continue
            out.append(list(f));att.append(a);continue
        if not (z[f]>0).any():continue
        poly=[]
        for i in range(3):
            a_,b_=f[i],f[(i+1)%3]
            if z[a_]>=0:poly.append(a_)
            if (z[a_]>0 and z[b_]<0) or (z[a_]<0 and z[b_]>0):poly.append(cutp(a_,b_))
        for i in range(1,len(poly)-1):out.append([poly[0],poly[i],poly[i+1]]);att.append(a)
    return np.r_[P,np.array(extra).reshape(-1,3)],np.array(out),np.array(att)
H,HF,HA=clip(P,T,np.stack([K,C],1));q,ix=np.unique(HF,return_inverse=True);H=H[q];HF=ix.reshape(-1,3);HK,HC=HA.T
ar=np.linalg.norm(np.cross(H[HF[:,1]]-H[HF[:,0]],H[HF[:,2]]-H[HF[:,0]]),axis=1);ok=ar>1e-12;HF,HK,HC=HF[ok],HK[ok],HC[ok]
if __name__=='__main__':
    print('whole',len(T),'half',len(HF),'bounds',H.min(0).round(3),H.max(0).round(3),'by material',np.bincount(HK));np.savez('/tmp/w/tex/gunner-rifle-half.npz',V=H,F=HF,K=HK,C=HC)
