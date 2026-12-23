# every rim that is still open gets a dark lid sunk a little under the surface: looking under a collar shows shade, not the inside of the skin
import numpy as np
from collections import defaultdict
from holes import border,groups
from PIL import Image
def dark(hero,UV,L,labs):
    im=np.array(Image.open(f'/tmp/w/tex/{hero}-map.webp').convert('L')).astype(float);em=np.array(Image.open(f'/tmp/w/tex/{hero}-emi.webp').convert('L').resize(im.shape[::-1])).astype(float);h,w=im.shape
    c=UV.mean(1);x=np.clip((c[:,0]*w).astype(int),0,w-1);y=np.clip((c[:,1]*h).astype(int),0,h-1);v=im[y,x]+4*em[y,x]+1e3*~np.isin(L,labs);v=np.where(np.ptp(UV,1).max(1)*w>6,v,1e3);j=int(v.argmin());return c[j],float(v[j])
def loops(E,g):
    """rims that only touch in a corner are taken apart, so one lid never spans several openings"""
    out=defaultdict(list)
    for j in g:out[E[j][0]].append(j)
    left=[];res=[]
    while any(out.values()):
        v0=next(v for v,l in out.items() if l);path=[];at={v0:0};v=v0
        while out[v]:
            j=out[v].pop();path.append(j);v=E[j][1]
            if v in at:
                k=at[v];c=path[k:];res.append(c);path=path[:k];at={E[p][0]:i for i,p in enumerate(path)};at[v]=k
            else:at[v]=len(path)
        left+=path
    return res+([left] if left else [])
def lids(d,UV,uvd,sink=.018,own=None,split=False):
    """own(label,centre): this rim is closed in the colour of its own surface instead of in the dark"""
    d=dict(d);V,F=d['V'],d['F'];w,E,src=border(V,F);gs,_=groups(E);gs=[q for g in gs for q in loops(E,g)] if split else gs;fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-15;nv=[];no=[];nw=[];nf=[];nl=[];nu=[]
    for g in gs:
        r=[src[j,0] for j in g];n=fn[[src[j,2] for j in g]].mean(0);c=V[r].mean(0)-n*min(sink,.4*np.ptp(V[r],0).max());m=len(V)+len(nv);W=defaultdict(float)
        for i in r:
            for o,q in zip(d['o'][i],d['w'][i]):W[int(o)]+=float(q)
        t=sorted(W.items(),key=lambda q:-q[1])[:4];t+=[(0,0.)]*(4-len(t));s=sum(q for _,q in t);nv.append(c);no.append([o for o,_ in t]);nw.append([q/s for _,q in t])
        for j in g:
            a,b,f=src[j][:3];nf.append([b,a,m]);nl.append(d['L'][f]);k=list(F[f]);nu.append([UV[f][k.index(b)],UV[f][k.index(a)],UV[f].mean(0)] if own and own(d['L'][f],c) else [uvd]*3)
    k=len(nf);d['V']=np.r_[V,np.array(nv)];d['o']=np.r_[d['o'],np.array(no)];d['w']=np.r_[d['w'],np.array(nw)];d['lab']=np.r_[d['lab'],np.full(len(nv),1)];d['F']=np.r_[F,np.array(nf)];d['L']=np.r_[d['L'],np.array(nl)];d['src']=np.r_[d['src'],np.full(k,-1)];d['bar']=np.r_[d['bar'],np.tile(np.eye(3),(k,1,1))]
    print('lids',len(gs),'faces',k,'still open',len(border(d['V'],d['F'])[1]));return d,np.r_[UV,np.array(nu)]
