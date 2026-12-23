import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig']
import numpy as np
from holes import close
d=dict(np.load('/tmp/w/rig/neon-rig2.npz'));d,UV=close(d,np.load('/tmp/w/tex/neon-uv.npy'));
# scraps of a few dozen faces that sat inside the neck and the fist
from holes import weld
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
F=d['F'];G=weld(d['V'])[F];n=G.max()+1;l=cc(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(n,n)),False)[1][G[:,0]];s=np.bincount(l);q=s[l]>=110;print('scraps',sorted(s[(s>0)&(s<110)].tolist()))
for k in('F','L','src','bar'):d[k]=d[k][q]
UV=UV[q]
# where two parts were cut apart along the triangles the line was a saw: it becomes an even curve
def even(d,pairs,box,n):
    V,F,L=d['V'],d['F'],d['L'];g=weld(V);G=g[F];e=np.sort(np.r_[G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]],1);la=np.r_[L,L,L];key=e[:,0].astype(np.int64)*(g.max()+1)+e[:,1];o=np.argsort(key,kind='stable');key,la,e=key[o],la[o],e[o]
    P=np.zeros((g.max()+1,3));P[g]=V;nb={}
    for j in np.flatnonzero((key[1:]==key[:-1])&(la[1:]!=la[:-1])):
        if tuple(sorted((int(la[j]),int(la[j+1])))) in pairs and box(P[e[j]].mean(0)):
            for a,b in(e[j],e[j][::-1]):nb.setdefault(int(a),set()).add(int(b))
    P0=P.copy();ks=[k for k,v in nb.items() if len(v)>=2]
    for _ in range(n):
        new={k:.5*P[k]+.5*np.mean([P[b] for b in nb[k]],0) for k in ks}
        for k,p in new.items():P[k]=p
    # the ring next to the line follows it, so no triangle folds over
    mv=P-P0;hit=np.linalg.norm(mv,axis=1)>1e-6;S=mv.copy();ring=np.zeros(len(P),bool);A=np.r_[e,e[:,::-1]]
    for it in range(3):
        s=np.zeros_like(P);c=np.zeros(len(P));np.add.at(s,A[:,0],S[A[:,1]]);np.add.at(c,A[:,0],1);t=s/np.maximum(c,1)[:,None];q=~hit;S[q]=t[q]*.8
    d['V']=V+S[g].astype(V.dtype);print('even',sorted(pairs),'corners',len(ks),'max mm',(np.linalg.norm(mv,axis=1).max()*1e3).round(1));return d
d=even(d,{(0,1)},lambda p:p[2]<.04,24)
d=even(d,{(1,10),(1,11),(0,10),(0,11)},lambda p:True,10)
# the free rims of the hip plates: a few even steps, so the lid behind them stays behind them
def rims(d,labs,n):
    V=d['V'].copy();w,E,src=border(V,d['F']);P=np.zeros((w.max()+1,3));P[w]=V;nb={}
    for (a,b),s in zip(E,src):
        if d['L'][s[2]] in labs:nb.setdefault(int(a),set()).add(int(b));nb.setdefault(int(b),set()).add(int(a))
    ks=[k for k,v in nb.items() if len(v)==2];P0=P.copy();sharp=set()
    for k in ks:                      # real corners of a plate stay: the rim turns there also when it is walked three steps each way
        a,b=nb[k];pa,pb=k,k
        for _ in range(3):
            na=[q for q in nb.get(a,()) if q!=pa];nc=[q for q in nb.get(b,()) if q!=pb]
            if na:pa,a=a,na[0]
            if nc:pb,b=b,nc[0]
        u,v=P[a]-P[k],P[b]-P[k];c=u@v/(np.linalg.norm(u)*np.linalg.norm(v)+1e-12)
        if c>-.5 and min(np.linalg.norm(u),np.linalg.norm(v))>.018:sharp.add(k)
    for _ in range(n):
        new={k:.5*P[k]+.25*sum(P[q] for q in nb[k]) for k in ks if k not in sharp}
        for k,x in new.items():P[k]=x
    d['V']=P[w].astype(V.dtype);print('rims',len(ks),'corners kept',len(sharp),'max mm',(np.linalg.norm(P-P0,axis=1).max()*1e3).round(1));return d
from holes import border
d=rims(d,(10,11),10);d=rims(d,(0,1),6)
from lid import dark,lids
uvd,v=dark('neon',UV,d['L'],(0,1));print('dark spot',uvd.round(4),v);d,UV=lids(d,UV,uvd,own=lambda l,c:l in(0,10,11) or l==1 and .78<c[1]<1.10,split=True);d,UV=close(d,UV)
np.savez('/tmp/w/rig/neon-clean.npz',**d);np.save('/tmp/w/tex/neon-uv-final.npy',UV);print('faces',len(d['F']),len(UV))
