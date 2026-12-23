"""lids that show from outside are pulled inwards: try a few depths, keep what the eye sees least of"""
import sys;sys.path.insert(0,'/tmp/w/rig');sys.path.insert(0,'/tmp/w/tex')
from seal import *
from closefan import rims,lid,count
def vn(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,F[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-15)
def variant(d,uv,l,mode,N):
    V,F=d['V'],d['F'];v=[int(F[c//3,c%3]) for c in l];P=V[v];lab=int(d['L'][l[0]//3]);n=len(v)
    if mode==0:
        T=[t for t in lid(P) if len({v[t[0]],v[t[1]],v[t[2]]})==3]
        if not T:return None
        one=uv[l[0]];return dict(F=np.array([(v[k],v[j],v[i]) for i,j,k in T]),UV=np.array([[one]*3 for _ in T]) if n>10 else np.array([(uv[l[k]],uv[l[j]],uv[l[i]]) for i,j,k in T]),V=np.zeros((0,3)),o=np.zeros((0,4),int),w=np.zeros((0,4)),lab=lab)
    # rim pulled in along the inside of the shell, then the smallest lid on the smaller rim
    dep=mode;c=P.mean(0);R=P-N[v]*dep;R=c-N[v].mean(0)*dep+(R-(c-N[v].mean(0)*dep))*.72;base=len(V);ring=[base+i for i in range(n)];o=d['o'][v].copy();w=d['w'][v].copy();one=uv[l[0]];f=[];u=[]
    for i in range(n):
        j=(i+1)%n
        if v[i]==v[j]:continue
        f+=[(v[j],v[i],ring[i]),(v[j],ring[i],ring[j])];u+=[(uv[l[j]],uv[l[i]],uv[l[i]]),(uv[l[j]],uv[l[i]],uv[l[j]])]
    for i,j,k in lid(R):f.append((ring[k],ring[j],ring[i]));u.append((one,one,one))
    return dict(F=np.array(f),UV=np.array(u),V=R,o=o,w=w,lab=lab)
if __name__=='__main__':
    src,uvp,dst,uvo=sys.argv[1:5];d0=np.load(src);d={k:d0[k] for k in d0.files};UV=np.load(uvp);uv=UV.reshape(-1,2);t0=time.time();N=vn(d['V'],d['F']);L,nf=rims(d['V'],d['F']);L=[l for l in L if len(l)>2];n0=len(d['F']);modes=[0,.008,.02,.04];score=[];made=[]
    def build(pick):
        caps=[made[pick[q]][q] for q in range(len(L))];ids=[q for q,c in enumerate(caps) if c is not None];e,U,own=add({k:v.copy() for k,v in d.items()},UV,[caps[q] for q in ids]);return e,U,np.array(ids)[own]
    for mi,m in enumerate(modes):
        made.append([variant(d,uv,l,m,N) if m==0 or len(l)>4 else None for l in L])
        if m:made[-1]=[c if c is not None else made[0][q] for q,c in enumerate(made[-1])]
        e,U,own=build([mi]*len(L));fr,bk=seen(e['V'],e['F'],e['o'],e['w'],9);score.append(np.bincount(own,3.*bk[n0:]+fr[n0:],minlength=len(L)));print('depth',m,'lid faces',len(own),'lid px front',fr[n0:].sum(),'back',bk[n0:].sum(),'all back',bk.sum(),round(time.time()-t0,1),'s',flush=True)
    S=np.array(score);S[0]-=20;pick=S.argmin(0);print('picked',np.bincount(pick,minlength=len(modes)));e,U,own=build(pick);fr,bk=seen(e['V'],e['F'],e['o'],e['w'],9);print('final faces',len(e['F']),'open/multi',count(e['F']),'lid px front',fr[n0:].sum(),'back',bk[n0:].sum(),'share back %.4f%%'%(100*bk.sum()/(fr.sum()+bk.sum())))
    worst=np.argsort(-np.bincount(own,3.*bk[n0:]+fr[n0:],minlength=len(L)))[:6]
    for q in worst:v=[int(d['F'][c//3,c%3]) for c in L[q]];print('rim',len(v),d['V'][v].mean(0).round(2),'mode',modes[pick[q]],'scores',S[:,q].astype(int))
    np.savez(dst,**e);np.save(uvo,U);np.save('/tmp/w/s/lids.npy',np.r_[np.zeros(n0,bool),np.ones(len(e['F'])-n0,bool)])
