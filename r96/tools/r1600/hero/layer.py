# two-layer cloth: the lining takes the bone weights of the cloth right in front of it and keeps a few millimetres behind it,
# so that a folded skirt never shows its lining through the outside.  python3 layer.py <hero> <label id> [gap m]
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from scipy.spatial import cKDTree
def run(d,lab,gap=.0045,top=.95):
    V,F,L=d['V'].copy(),d['F'],d['L'];n=len(V);fs=np.flatnonzero(L==lab);P=V[F[fs]];fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);A=np.linalg.norm(fn,axis=1)+1e-15
    w=np.unique(np.round(V*16384).astype(int),axis=0,return_inverse=True)[1].reshape(-1);N=np.zeros((w.max()+1,3));[np.add.at(N,w[F[fs][:,k]],fn) for k in range(3)];N=N[w];N/=np.linalg.norm(N,axis=1)[:,None]+1e-15
    c=P.mean(1);r=np.c_[c[:,0],0*c[:,0],c[:,2]];r/=np.linalg.norm(r,axis=1)[:,None]+1e-9;fr=(fn/A[:,None]*r).sum(1);outf=fr>.15;inf=fr<-.15
    vo=np.zeros(n,bool);vo[F[fs[outf]].reshape(-1)]=1;vi=np.zeros(n,bool);vi[F[fs[inf]].reshape(-1)]=1;vi&=~vo&(V[:,1]<top);print('outer faces',outf.sum(),'lining faces',inf.sum(),'lining corners',vi.sum())
    # nearest point of the outside, by dense samples on its faces
    T=V[F[fs[outf]]];ids=F[fs[outf]];rng=np.random.default_rng(1);k=max(1,int(np.ceil((A[outf].mean()*.5)/(.004**2))));K=np.array([[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]]);S=np.einsum('sk,fkc->fsc',K,T).reshape(-1,3);tr=cKDTree(S)
    iv=np.flatnonzero(vi);dd,j=tr.query(V[iv]);f,s=j//len(K),j%len(K);B=K[s]
    on=(fn[outf]/A[outf][:,None])[f];sep=((S[j]-V[iv])*on).sum(1);print('lining lies behind by mm: p5 %.1f p50 %.1f p95 %.1f'%tuple(np.percentile(sep,[5,50,95])*1e3),'far',(dd>.03).sum())
    use=dd<.03;push=np.clip(gap-sep,0,.012)*use;V[iv]-=on*push[:,None];print('pushed',(push>0).sum(),'max mm',push.max()*1e3)
    o,wt=d['o'].copy(),d['w'].copy()
    for a,q in enumerate(iv):
        if not use[a]:continue
        W={}
        for b in range(3):
            v=ids[f[a],b]
            for x,y in zip(d['o'][v],d['w'][v]):W[int(x)]=W.get(int(x),0)+float(y)*B[a,b]
        t=sorted(W.items(),key=lambda z:-z[1])[:4];t+=[(0,0.)]*(4-len(t));q_=sum(y for _,y in t);o[q]=[x for x,_ in t];wt[q]=[y/q_ for _,y in t]
    # corners stored twice must stay together
    for a in (V,):
        pass
    m=np.zeros(w.max()+1,int)-1;m[w[iv]]=iv
    d=dict(d);d['V']=V;d['o']=o;d['w']=wt;return d
if __name__=='__main__':
    h=sys.argv[1];d=run(dict(np.load(f'/tmp/w/rig/{h}-rig.npz')),int(sys.argv[2]),*(float(x) for x in sys.argv[3:]));np.savez(f'/tmp/w/rig/{h}-rig2.npz',**d)
