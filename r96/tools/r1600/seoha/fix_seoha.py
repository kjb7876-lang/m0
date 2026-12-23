# halo fully apart, holes it leaves are closed, halo set back behind the hair
import sys;sys.path.insert(0,'/tmp/w/h');sys.path.insert(0,'/tmp/w/rig')
import numpy as np
from see import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
D='/tmp/w/h/seoha/';d=np.load(D+'sub.npz');V,F,src=d['V'].copy(),d['F'],d['src'];w=np.load(D+'weld.npz');col=w['col'][src] if len(w['col'])==len(w['F']) else w['col'];L=np.load(D+'L.npy').copy()
c=V[F].mean(1);x,y,z=c.T;rg=col[:,0]-col[:,1];lum=col.mean(1);H=np.array([.010,1.478]);r=np.hypot(x-H[0],y-H[1])
print('halo z',np.percentile(z[L==4],[0,1,50,99,100]),'r',np.percentile(r[L==4],[0,1,99,100]))
m=(L==3)&(z<-.112)&(z>-.168)&(r>.125)&(r<.31)
print('tail faces in halo slab',m.sum(),'rg',np.round(np.percentile(rg[m],[5,25,50,75,95]),3),'lum',np.round(np.percentile(lum[m],[5,25,50,75,95]),3))
rx=x-H[0];knob=(L==3)&(z<-.108)&(z>-.172)&(np.abs(y-H[1])<.055)&(rx>.150)
L[knob]=4;ringb=(L==3)&(z<-.112)&(z>-.166)&(r>.15)&(r<.205)&(y<1.36)&(lum<.13)&(rg<.022);L[ringb]=4
def loose(sel,minf):
    k=np.flatnonzero(sel);f=F[k];_,g=np.unique(f,return_inverse=True);g=g.reshape(-1,3);M=coo_matrix((np.ones(len(f)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(g.max()+1,)*2);_,l=cc(M,directed=False);ct=np.bincount(l[g[:,0]]);return k[ct[l[g[:,0]]]<minf],ct
for lab in(3,4):
    q,ct=loose(L==lab,60);print(lab,'islands',np.sort(ct)[::-1][:12],'moved',len(q));L[q]=-1 if lab==4 else L[q]
def boundary(sel):
    f=F[sel];e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);k=e[:,0]*10**6+e[:,1];rv=e[:,1]*10**6+e[:,0];return e[~np.isin(k,rv)]
def loops(e):
    nx={};
    for a,b in e:nx.setdefault(a,[]).append(b)
    out=[]
    while nx:
        s=next(iter(nx));l=[s];c_=s
        while True:
            if c_ not in nx:break
            n=nx[c_].pop();
            if not nx[c_]:del nx[c_]
            if n==s:break
            l.append(n);c_=n
        out.append(l)
    return out
for lab in(3,4):
    ls=loops(boundary(L==lab));print(lab,'loops',sorted([(len(l),*np.round(V[l].mean(0),3)) for l in ls],reverse=True)[:14])

# ---- thin scraps that the halo left on the hair
def thick(q,sel):
    T=V[F[np.flatnonzero(sel)]];e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];fn=np.cross(V[F[q,1]]-V[F[q,0]],V[F[q,2]]-V[F[q,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-15;out=np.full(len(q),.5)
    for k in range(len(q)):
        o=c[q[k]]-fn[k]*1e-4;dd=-fn[k];h=np.cross(dd,e2);a=(e1*h).sum(1);a=np.where(np.abs(a)<1e-12,1e-12,a);s_=o-T[:,0];u=(s_*h).sum(1)/a;qq=np.cross(s_,e1);v=(qq@dd)/a;t=(e2*qq).sum(1)/a;ok=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>1e-4);out[k]=t[ok].min() if ok.any() else .5
    return out
near=np.zeros(len(F),bool)
for q_,R_ in(((.196,1.408,-.136),.075),((.17,1.292,-.135),.045),((.14,1.288,-.139),.03),((.168,1.44,-.119),.03),((.188,1.37,-.139),.03),((.13,1.548,-.139),.02)):near|=np.linalg.norm(c-np.array(q_),axis=1)<R_
q=np.flatnonzero((L==3)&near);t_=thick(q,L==3);far=np.linalg.norm(c[q]-np.array([.196,1.40,-.140]),axis=1)<.045;bad=q[(t_<np.where(far,.040,.020))|(t_>.3)];L[bad]=-1
from parts import adj
a_,b_,e_=adj(F,len(V))
for _ in range(6):   # crumbs and jagged teeth around the cut
    T_=L==3;nb=np.bincount(a_,T_[b_],len(F))+np.bincount(b_,T_[a_],len(F));k=T_&near&(nb<2);L[k]=-1
q,ct=loose(L==3,200);L[q]=-1;print('scraps',len(bad),'islands',np.sort(ct)[::-1][:5])
# ---- halo: the good half mirrored
hs=np.flatnonzero((L==4)&(c[:,0]<H[0]+.004));print('halo half',len(hs))
np.savez(D+'step1.npz',L=L,hs=hs)
if __name__=='__main__':
    pal=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.45,.75,.7],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3],[1,0,0]]);t=L==3
    clay(V,F[t],pal[L[t]],[(0,0,.45,(.16,1.42,-.1)),(90,0,.45,(.16,1.42,-.1)),(180,0,.45,(.16,1.42,-.1)),(135,0,.45,(.16,1.42,-.1))],'/tmp/w/s/a.jpg',W=520,H=520,cols=4)
