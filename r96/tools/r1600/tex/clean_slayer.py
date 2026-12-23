from clean import *
from slayer_skill import *
import pickle,os
t0=time.time();r0=np.load('/tmp/w/rig/slayer-rig.npz');d={k:r0[k] for k in r0.files};V,F=d['V'],d['F'];nv=len(V)
def poses():
    """every clip, a few instants each, plus the coat thrown open in every direction"""
    ms=[(cached(),[i*T+x for i in range(6) for x in(.12,.25,.40)])]
    for n,ts in(('run',(0,.15,.3,.45)),):
        m=run();m.build();ms.append((m,ts))
    for n,f in ALL.items():
        m=f();m.build();ms.append((m,np.linspace(.08,m.T*.96,6 if n in('R','Death','Q') else 4)))
    out=[r0['V']]
    sk=[i for i,n in enumerate(rig.names) if n.startswith('Skirt_')];rng=np.random.default_rng(3)
    for m,ts in ms:
        for t in ts:
            q=m.sample(t);q['fast']=0;R,P,_=m.c.solve(q)
            for flare in(0,1):
                if flare:
                    R2,P2=R.copy(),P.copy();a=rng.uniform(0,360);k=rng.uniform(18,55);w=rot((np.cos(np.radians(a)),0,np.sin(np.radians(a))),k)
                    for i in sk:
                        p=rig.par[i];n=rig.names[i];out_=U(np.array([rig.tail_(i)[0],0,rig.tail_(i)[2]])) if False else None
                        j=int(n[-1]);x=rig.pos[i]*[1,0,1];x=x/(np.linalg.norm(x)+1e-9);ax=np.cross([0,1,0],x);open_=rot(ax,-(k*.35 if j==0 else 6.)) ;loc=rig.R[p].T@rig.R[i];R2[i]=R2[p]@loc@(rig.R[i].T@open_@(w if j==0 else np.eye(3))@rig.R[i]);P2[i]=P2[p]+R2[p]@rig.R[p].T@(rig.pos[i]-rig.pos[p])
                    out.append(rig.skin(R2,P2))
                else:out.append(rig.skin(R,P))
    return out
pc='/tmp/w/tex/slayer-poses.pkl'
if os.path.exists(pc):PS=pickle.load(open(pc,'rb'))
else:PS=[p.astype(np.float32) for p in poses()];pickle.dump(PS,open(pc,'wb'))
print('poses',len(PS),round(time.time()-t0,1),'s')
keep=np.ones(len(F),bool)
s=comps(F,nv);keep&=s>=400;print('loose bits removed',(~keep).sum())
_,first=np.unique(np.sort(F,1),axis=0,return_index=True);dup=np.ones(len(F),bool);dup[first]=False;keep&=~dup;print('doubled faces',dup.sum())
F1=F[keep];ids=np.flatnonzero(keep);t=time.time();bvh(V[F1]);n,A=fnormal(V,F1)
base=seen(F1,np.arange(len(F1)),[V]);cand=np.flatnonzero(base<.06);b=seen(F1,cand,PS,log=t);vis=base.copy();vis[cand]=np.maximum(vis[cand],b);print('visibility pass',round(time.time()-t,1),'s; candidates',len(cand),'never seen (<.4%)',(vis<.004).sum())
np.save('slayer-vis.npy',np.c_[ids,vis])
