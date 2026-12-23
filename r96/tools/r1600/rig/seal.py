"""last cleaning pass, judged by the real runtime poses: crumbs nobody can see go, openings somebody can look into are closed"""
import sys;sys.path.insert(0,'/tmp/w/rig');sys.path.insert(0,'/tmp/w/tex')
import numpy as np,time
from multiprocessing import Pool
from soft import *
import live
from crumbs import parts
from holes import loops,triangulate
VIEWS=[(y,e) for e in (0,32) for y in (0,45,90,135,180,225,270,315)]+[(20,65),(200,65),(110,-15),(290,-15)]
G={}
def _init(V,F,o,w):G.update(V=V,F=F,o=o,w=w,ps=live.load()[0],R=live.rest())
def _job(ks):
    V,F,o,w=G['V'],G['F'],G['o'],G['w'];fr=np.zeros(len(F),np.int64);bk=fr.copy()
    for k in ks:
        P=live.skin(V,o,w,G['ps'][k],G['R']) if k>=0 else V;c=(P.min(0)+P.max(0))/2;n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
        for yaw,el in VIEWS:
            i,b,z,(r,u,f)=view(P,F,yaw,el,2.4,c,800,800);h=i[i>=0];s=(n[h]@f)>0;fr+=np.bincount(h[~s],minlength=len(F));bk+=np.bincount(h[s],minlength=len(F))
    return fr,bk
def seen(V,F,o,w,step=6):
    n=live.load()[1]['n'];ks=[-1]+list(range(0,n,step))
    with Pool(4,_init,(V,F,o,w)) as p:R=p.map(_job,[ks[i::12] for i in range(12)],chunksize=1)
    return sum(r[0] for r in R),sum(r[1] for r in R)
def used(d,UV,extra=()):
    F=d['F'];u=np.unique(F);m=np.full(len(d['V']),-1);m[u]=np.arange(len(u));d['F']=m[F]
    for k in ('V','o','w','lab'):d[k]=d[k][u]
    return d
def cut(d,UV,keep):
    for k in ('F','L','src','bar'):d[k]=d[k][keep]
    return used(d,UV),UV[keep]
def weight_mean(d,ids,q):
    W=np.zeros(d['R'].shape[0]);
    for i,a in zip(ids,q):np.add.at(W,d['o'][i],d['w'][i]*a)
    o=np.argsort(-W)[:4];w=W[o];return o,w/w.sum()
def cap(d,UV,L,at):
    """close one opening. small: a flat patch. large: a low dome that follows the rim"""
    V=d['V'];P=V[L];ln=np.linalg.norm(P-np.roll(P,-1,0),axis=1).sum();uvr=np.array([at[v][1] for v in L]);lab=at[L[0]][0]
    if ln<.14 and len(L)<=48:
        T=triangulate(P);f=np.array([(L[k],L[j],L[i]) for i,j,k in T]);u=np.array([(uvr[k],uvr[j],uvr[i]) for i,j,k in T]);return dict(F=f,UV=u,V=np.zeros((0,3)),o=np.zeros((0,4),int),w=np.zeros((0,4)),lab=lab)
    c=P.mean(0);n=np.cross(P-c,np.roll(P,-1,0)-c).sum(0);n=-n/(np.linalg.norm(n)+1e-12);r=np.linalg.norm(P-c,axis=1).mean();nv=len(V);NV=[];O=[];W=[];F=[];U=[];m=len(L);prev=list(L)
    for a in (28,58):
        s,h=np.cos(np.radians(a)),np.sin(np.radians(a))*.45*r;ring=[]
        for i in range(m):
            near=[(i+q)%m for q in (-2,-1,0,1,2)];o,w=weight_mean(d,[L[q] for q in near],[.1,.2,.4,.2,.1]);ring.append(nv+len(NV));NV.append(c+(P[i]-c)*s+n*h);O.append(o);W.append(w)
        for i in range(m):
            j=(i+1)%m;F+=[(prev[j],prev[i],ring[i]),(prev[j],ring[i],ring[j])];U+=[(uvr[j],uvr[i],uvr[i]),(uvr[j],uvr[i],uvr[j])]
        prev=ring
    o,w=weight_mean(d,L,[1/m]*m);t=nv+len(NV);NV.append(c+n*.45*r);O.append(o);W.append(w)
    for i in range(m):j=(i+1)%m;F.append((prev[j],prev[i],t));U.append((uvr[j],uvr[i],uvr[i]))
    return dict(F=np.array(F),UV=np.array(U),V=np.array(NV),o=np.array(O),w=np.array(W),lab=lab)
def add(d,UV,caps):
    base=len(d['V']);own=[]
    for q,c in enumerate(caps):
        off=len(d['V'])-base;f=np.where(c['F']>=base,c['F']+off,c['F']);n=len(f);own+=[q]*n
        d['F']=np.r_[d['F'],f];d['V']=np.r_[d['V'],c['V']];d['o']=np.r_[d['o'],c['o']];d['w']=np.r_[d['w'],c['w']];d['lab']=np.r_[d['lab'],np.full(len(c['V']),d['lab'][c['F'].min()])]
        d['L']=np.r_[d['L'],np.full(n,c['lab'])];d['src']=np.r_[d['src'],np.full(n,-1)];d['bar']=np.r_[d['bar'],np.tile(np.eye(3),(n,1,1))];UV=np.r_[UV,c['UV']]
    return d,UV,np.array(own,int)
def report(tag,d,fr,bk):
    g=parts(d['F']);n=np.bincount(g);L=loops(d['F'],400);print(tag,'faces',len(d['F']),'verts',len(d['V']),'parts',len(n),'back px share %.4f%%'%(100*bk.sum()/(fr.sum()+bk.sum())),'faces seen from behind',(bk>0).sum(),'loops',len(L),flush=True);return g,n,L
if __name__=='__main__':
    src,uvp,dst,uvo=sys.argv[1:5];t0=time.time();d0=np.load(src);d={k:d0[k] for k in d0.files};UV=np.load(uvp);fr,bk=seen(d['V'],d['F'],d['o'],d['w']);g,n,_=report('start',d,fr,bk);print(round(time.time()-t0,1),'s')
    # 1 crumbs: small parts that hang on a point or an edge nobody shares
    pf=np.bincount(g,fr);kill=(n<100)&(pf<np.where(n<6,1e9,40*n));keep=~kill[g];print('crumbs removed',kill.sum(),'parts',(~keep).sum(),'faces');d,UV=cut(d,UV,keep)
    np.savez('/tmp/w/s/seal-1.npz',UV=UV,**d)
    # 2 try a lid on every opening, keep the ones that are looked at
    for it in range(3):
        fr,bk=seen(d['V'],d['F'],d['o'],d['w']);g,n,L=report(f'round {it}',d,fr,bk);at={}
        for f in range(len(d['F'])):
            for k in range(3):at.setdefault(int(d['F'][f,k]),(int(d['L'][f]),UV[f,k]))
        caps=[];V=d['V']
        for l in L:
            if len(set(l))!=len(l) or len(l)<3:continue
            P=V[l];ln=np.linalg.norm(P-np.roll(P,-1,0),axis=1).sum()
            if ln<.9 and len(l)<=120:caps.append(cap(d,UV,l,at))
        nb=len(d['F']);e={k:v.copy() for k,v in d.items()};e,U2,own=add(e,UV,caps);fr2,bk2=seen(e['V'],e['F'],e['o'],e['w']);gain=np.zeros(len(caps));
        look=np.bincount(own,fr2[nb:],minlength=len(caps));back=np.bincount(own,bk2[nb:],minlength=len(caps));use=(look>=3)&(back<=look*.5);print('  lids tried',len(caps),'looked at',int((look>=3).sum()),'kept',int(use.sum()),'faces',int(use[own].sum()),'back px before',bk.sum(),'with all lids',bk2.sum())
        k=np.r_[np.ones(nb,bool),use[own]];d,UV=cut(e,U2,k);print(round(time.time()-t0,1),'s',flush=True)
        if use.sum()==0:break
    fr,bk=seen(d['V'],d['F'],d['o'],d['w']);report('end',d,fr,bk);np.savez(dst,**d);np.save(uvo,UV);np.save('/tmp/w/s/seal-bk.npy',bk)
