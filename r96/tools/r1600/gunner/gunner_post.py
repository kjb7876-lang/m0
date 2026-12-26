# take away what the coat, the hood and the boots always hide, close the open rims, fit the face. reads the bound mesh, writes the final one
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig']
import numpy as np
from paintlib import *
from lid import dark,lids
from holes import close
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
d=dict(np.load('/tmp/w/rig/gunner-rig.npz'));V,F,P=d['V'],d['F'],d['P'];pn=[str(q) for q in d['pn']];UV=np.load('/tmp/w/tex/gunner-uv.npy')
of=lambda *a:np.isin(P,[i for i,q in enumerate(pn) if q in a or q.split('.')[0] in a])
# pull shut the pinholes at the poles of the spun shapes (shoulder glass, its lens, the crown of the hood) and the slit where the hood's two ends meet: at game size they show as black dots
def gather(k):V[k]=V[k].mean(0);d['o'][k]=d['o'][k[0]];d['w'][k]=d['w'][k[0]]
def groups(k,r):
    from scipy.spatial import cKDTree as KD
    q=KD(V[k]).query_pairs(r,output_type='ndarray');_,g=cc(coo_matrix((np.ones(len(q)),(q[:,0],q[:,1])),shape=(len(k),len(k))),directed=False);return [k[g==i] for i in range(g.max()+1) if (g==i).sum()>1]
hv=np.unique(F[of('hood_out','hood_in')]);cr=hv[(np.hypot(V[hv,0],V[hv,2]+.0247)<.0062)&(V[hv,1]>1.6)];top=V[cr,1]>V[cr,1].mean();gather(cr[top]);gather(cr[~top])
fs=hv[(np.abs(V[hv,0])<.0013)&(V[hv,1]>1.55)&(V[hv,2]>-.02)&~np.isin(hv,cr)]
for k in groups(fs,.0019):gather(k);V[k,0]=0
for q in('orbL','orbR','lenL','lenR'):
    v_=np.unique(F[of(q)]);c_=V[v_].mean(0);e_=F[of(q)];g_=np.unique(np.round(V*8192).astype(int),axis=0,return_inverse=True)[1].reshape(-1);t_=np.sort(np.concatenate([g_[e_][:,[0,1]],g_[e_][:,[1,2]],g_[e_][:,[2,0]]]),1);u_,n_=np.unique(t_,axis=0,return_counts=True);b_=v_[np.isin(g_[v_],u_[n_==1])]
    for k in groups(b_,.0006):
        if np.ptp(V[k],0).max()<.004:gather(k)
X=V[F];flat=(np.linalg.norm(X[:,0]-X[:,1],axis=1)<1e-7)|(np.linalg.norm(X[:,1]-X[:,2],axis=1)<1e-7)|(np.linalg.norm(X[:,2]-X[:,0],axis=1)<1e-7);wall=of('hood_out','hood_in')&np.isin(F,fs).all(1)&(np.abs(X[...,0]).max(1)<1e-7);drop=flat|wall;print('pinched away',int(flat.sum()),'wall',int(wall.sum()))
for q in('F','L','P','src','bar'):d[q]=d[q][~drop]
UV=UV[~drop];F,P=d['F'],d['P']
C=V[F].mean(1);N=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
i=np.arange(200)+.5;ph=np.arccos(1-2*i/200);th=np.pi*(1+5**.5)*i;D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1);D=D[D[:,1]>-.25]          # nobody looks up from the floor
w=np.unique(np.round(V*4096).astype(int),axis=0,return_inverse=True)[1].reshape(-1);G=w[F];cut=np.zeros(len(F),bool)
def hide(names,cover,rings,where=None,need=1):
    """faces of these parts that no direction sees past the cover; a margin of a few rings stays"""
    bvh(V[F[of(*cover)]]);k=of(*names)
    if where is not None:k&=where
    k=np.flatnonzero(k);seen=np.zeros(len(k))
    for q in D:
        j=np.flatnonzero(N[k]@q>.05);h=cast((C[k[j]]+N[k[j]]*.0015).astype(np.float32),np.tile(q,(len(j),1)).astype(np.float32));h=h[0] if isinstance(h,tuple) else h;seen[j]+=~(h<9)
    cand=np.zeros(len(F),bool);cand[k]=True;kv=np.zeros(w.max()+1,bool);kv[G[k[seen>=need]]]=True
    for _ in range(rings):kv2=kv.copy();a=cand&kv[G].any(1);kv2[G[a]]=True;kv=kv2
    r=cand&~kv[G].any(1);cut[r]=True;print('hidden',names[0],r.sum(),'of',len(k))
coat=('coat','lapelL','lapelR','plkL','plkR','yoke','collarc_out','hood_out','skirtL_out','skirtR_out','wband','belt','collar','trousers')
hide(('torso',),coat,3,need=int(__import__('os').environ.get('NEED','14')));hide(('haircap','head'),('hood_out','collarc_out','collar','hair','yoke','lapelL','lapelR'),2);hide(('coat','yoke'),('hood_out','collarc_out','lapelL','lapelR','orbL','orbR','orrL','orrR','skirtL_out','skirtR_out','wband'),2)
hide(('trousers',),('bootL','bootR','bcuffL','bcuffR'),2,C[:,1]<.33);hide(('bootL','bootR'),('bcuffL','bcuffR','soleL','soleR','saL','saR','scL','scR','sbL','sbR'),1);hide(('trousers',),('torso','belt','coat'),2,C[:,1]>.90)
cut|=of('torso')&((np.abs(C[:,0])>float(__import__('os').environ.get('XW','.112')))|(C[:,2]<.0))          # the shirt ends 3 cm under the open coat: nothing of it is left under the arms
cut|=of('linc')&((np.abs(C[:,0])>.100)|(C[:,2]<.045))          # so does the coat's lining: only the strip behind the front edge is ever seen
cut|=(of('belt')|of('trousers')&(C[:,1]>.905))&(C[:,2]<-.012)          # belt and waist of the trousers behind the hips: always under the coat, which leans with the back while they stay with the pelvis
G2=w[F];keep=~cut
# scraps left alone go too
g=np.unique(G2[keep],return_inverse=True)[1].reshape(-1,3);n=g.max()+1;_,q=cc(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(n,n)));q=q[g[:,0]];_,iv,c=np.unique(q,return_inverse=True,return_counts=True);kf=np.flatnonzero(keep);sc=(c[iv]<40)&np.isin(P[kf],[pn.index(t) for t in('torso','trousers','head','haircap','yoke','coat','linc','belt')]);keep[kf[sc]]=False;print('scraps',int(sc.sum()))
for q in('F','L','P','src','bar'):d[q]=d[q][keep]
UV=UV[keep]
from face_fit import fit;j=np.unique(d['F'][d['P']==pn.index('head')]);d['V'][j,1]=fit(d['V'][j])      # nose and lips down to where the picture has them
uvd,v=dark('gunner',UV,d['L'],(4,6));print('dark spot',uvd.round(4),v)
m0=len(d['F']);d,UV=lids(d,UV,uvd,split=True,flip=(1,),sink=.03);d,UV=close(d,UV);d['P']=np.r_[d['P'],np.full(len(d['F'])-len(d['P']),pn.index('torso'))]
np.savez('/tmp/w/rig/gunner-clean.npz',**d);np.save('/tmp/w/tex/gunner-uv-final.npy',UV);print('faces',len(d['F']),len(UV),'verts used',len(np.unique(d['F'])))
