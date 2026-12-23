"""both sides of the coat move as one sheet: weights are read from the middle of the cloth, not from each side"""
import sys;sys.path.insert(0,'/tmp/w/rig');sys.path.insert(0,'/tmp/w/tex')
import numpy as np
from bind import ss
from soft import bvh,cast
from scipy.spatial import cKDTree
def vnormal(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,F[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-15)
def middle(V,F,sel,far=.022):
    """for every chosen vertex: the point half way to the sheet behind it"""
    N=vnormal(V,F);bvh(V[F]);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-15
    t,h=cast(V[sel]-N[sel]*4e-4,-N[sel],far);ok=(h>=0)&((N[sel]*fn[np.maximum(h,0)]).sum(1)<-.2);d=np.where(ok,t+4e-4,0.);return V[sel]-N[sel]*(d/2)[:,None],d,N
def coat_weights(p,ix,nb,ANG=(40,78,118,160),HT=(.955,.735,.565,.405,.235)):
    """hip and skirt part of the coat as a smooth function of the place alone"""
    yy=p[:,1];w=np.zeros((len(p),nb));t1=ss(.93,1.075,yy);t2=ss(1.06,1.22,yy);w[:,ix['Pelvis']]=1-t1;w[:,ix['Spine_Low']]=t1*(1-t2);w[:,ix['Spine_Chest']]=t1*t2
    f=ss(.985,.85,yy);a=np.degrees(np.arctan2(p[:,0],p[:,2]));sg=np.where(p[:,0]>=0,1,-1);aa=np.abs(a);sw=np.zeros((len(p),8));kn=np.array(ANG,float)
    for i in range(4):
        lo=kn[i-1] if i else -1;hi=kn[i+1] if i<3 else 200.;g=np.where(aa<kn[i],1 if i==0 else ss(lo,kn[i],aa),1-ss(kn[i],hi,aa) if i<3 else 1.)
        if i==3:
            o=.5*ss(150,180,aa)*ss(.60,.72,yy);sw[:,3]+=np.where(sg>0,g*(1-o),g*o);sw[:,7]+=np.where(sg>0,g*o,g*(1-o))
        else:sw[:,i]+=np.where(sg>0,g,0);sw[:,i+4]+=np.where(sg<0,g,0)
    sw/=sw.sum(1)[:,None];u=[ss(HT[j]+.055,HT[j]-.055,yy) for j in(1,2,3)];seg=np.stack([1-u[0],u[0]*(1-u[1]),u[0]*u[1]*(1-u[2]),u[0]*u[1]*u[2]],1);w*=(1-f)[:,None]
    for si,k in enumerate('LR'):
        for i in range(4):
            for j in range(4):w[:,ix[f'Skirt_{k}{i}_{j}']]+=f*sw[:,si*4+i]*seg[:,j]
    return w
def top4(W):
    W=np.where(W<.004,0,W);o=np.argsort(-W,1,kind='stable')[:,:4];w=np.take_along_axis(W,o,1);return o,w/w.sum(1)[:,None]
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2];d0=np.load(src);d={k:d0[k] for k in d0.files};V,F=d['V'],d['F'];names=[str(n) for n in d['names']];ix={n:i for i,n in enumerate(names)};lab=d['lab']
    r=np.hypot(V[:,0],V[:,2]);arm=np.array([n.startswith(('Arm_','Forearm_','Elbow_','Weapon_Socket_','Clavicle_')) for n in names]);sleeve=(d['w']*arm[d['o']]).sum(1)>.02;sel=np.flatnonzero((lab==0)&(V[:,1]<1.0)&(np.abs(V[:,0])<.40)&(r>.08)&~sleeve);print('sleeve vertices left alone',sleeve[(lab==0)&(V[:,1]<1.0)].sum());m,t,N=middle(V,F,sel);print('skirt vertices',len(sel),'paired',(t>0).mean().round(3),'thickness mm',np.percentile(t[t>0]*1000,[5,50,95]).round(1))
    # a vertex on the rim has no partner of its own: take the middle of its neighbours
    W=coat_weights(m,ix,len(names));T=cKDTree(m);D,I=T.query(m,k=12);g=np.exp(-(D/.010)**2);g/=g.sum(1)[:,None];W=np.einsum('nk,nkb->nb',g,W[I])
    # above the skirt keep the old weights, fade over 6 cm
    old=np.zeros_like(W);np.add.at(old,(np.arange(len(sel))[:,None],d['o'][sel]),d['w'][sel]);k=ss(1.0,.94,m[:,1])[:,None];W=old*(1-k)+W*k
    # bones are chosen for the pair, so both sides always share the same four
    D,I=T.query(m,k=6);near=D<.004;P=np.einsum('nk,nkb->nb',near/near.sum(1)[:,None],W[I]);o,_=top4(P);w=np.take_along_axis(W,o,1);w=np.maximum(w,0);w/=w.sum(1)[:,None];d['o'][sel]=o;d['w'][sel]=w;np.savez(dst,**d);print('saved',dst)
