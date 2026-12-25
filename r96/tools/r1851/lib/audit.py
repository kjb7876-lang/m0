"""늘어남 검사: 동작마다 여러 순간에 원화 대비 얼마나 늘어난 면이 있는지(검은 가시·번진 천) 잰다. build.py 끝에서 저절로 돈다."""
import numpy as np,math
from hum import *
def angm(a):
    c,s=np.cos(a),np.sin(a);return np.array([[c,-s],[s,c]])
def run(b,clips,meta,chains,top=8,lim=1.9,show=True):
    C=b.C;R=C.R;P,N,U,TI,W,F=C.M.arrays();S=np.concatenate(C.M.slot);H,Wd=b.at.im.shape[:2];uv=U*np.array([Wd,H]);tag=C.M.tag;nm=np.zeros(len(P),int)
    for k,(t,i,j) in enumerate(tag):nm[i:j]=k
    ix={n:i for i,n in enumerate(R.order)};J=np.zeros((len(P),4),int);w4=np.zeros((len(P),4))
    for i,x in enumerate(W):
        q=sorted(x.items(),key=lambda a:-a[1])[:4]
        for k,(n,v) in enumerate(q):J[i,k]=ix[n];w4[i,k]=v
    w4/=w4.sum(1,keepdims=True);J0=np.array([R.J[n][:2] for n in R.order]);arts=list(b.c.ART);slot={}
    CH=[dict(b=C.pc[n],**q) for n,q in chains.items()];RS={v:C.rests(v,CH) for v in arts};cn=list(chains)
    e1=uv[F[:,1]]-uv[F[:,0]];e2=uv[F[:,2]]-uv[F[:,0]];det=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];ok=np.abs(det)>1e-6;fs=S[F[:,0]];fn=nm[F[:,0]]
    # 조각마다 그림판 축척(칸/m): 쉬는 원화에서의 가운데값으로 잡는다
    out=[]
    for cl,(T,tr) in clips.items():
        m=meta[cl]
        for i in range(0,len(T),max(1,len(T)//22)):
            t=T[i];g=[q for q in m['vis'] if t>=q[0]-1e-6][-1];v=g[2];vis=np.isin(S,[*g[1]]);A=np.zeros(len(R.order));O=np.zeros((len(R.order),2));Z=np.ones(len(R.order));gw=m.get('grow') or {}
            for k,n in enumerate(R.order):
                p=R.P[n];a=0.;o=R.J[n][:2]-(R.J[p][:2] if p else 0);x=tr.get(n)
                if x is not None:
                    q=x[1][i];a=2*math.atan2(q[2],q[3])
                    if x[0] is not None:o=x[0][i][:2]
                for c9,q9 in enumerate(CH):
                    if n in q9['b']:
                        r=RS[v].get(c9)
                        if r:
                            z=q9['b'].index(n);a=r['a'][z]
                            if z==0:o=np.array(r['p'])
                            bt=m.get('bend',{}).get(cn[c9])
                            if bt:a+=math.radians(np.interp(t,[y[0] for y in bt],[y[1+z] for y in bt]))
                z0=gw.get(n);z0=1. if not z0 else float(np.interp(t,[y[0] for y in z0],[y[1] for y in z0]))      # 크기를 접어 둔 뼈(grow)는 넓이도 접힌다
                if p is None:A[k]=a;O[k]=o;Z[k]=z0
                else:pk=ix[p];A[k]=A[pk]+a;O[k]=O[pk]+Z[pk]*(angm(A[pk])@o);Z[k]=Z[pk]*z0
            c,s=np.cos(A),np.sin(A);M=np.stack([np.stack([c,-s],-1),np.stack([s,c],-1)],1)*Z[:,None,None];off=O-np.einsum('nij,nj->ni',M,J0)
            fv=vis[F[:,0]]&ok;f=F[fv];u=np.unique(f);Q=np.zeros((len(P),2));Q[u]=np.einsum('vk,vkij,vj->vi',w4[u],M[J[u]],P[u,:2])+np.einsum('vk,vki->vi',w4[u],off[J[u]])
            d1=Q[f[:,1]]-Q[f[:,0]];d2=Q[f[:,2]]-Q[f[:,0]];D=det[fv];a1,a2=e1[fv],e2[fv]
            inv=np.stack([np.stack([a2[:,1],-a2[:,0]],-1),np.stack([-a1[:,1],a1[:,0]],-1)],1)/D[:,None,None];G=np.einsum('nki,nkj->nij',np.stack([d1,d2],1),inv.transpose(0,1,2)) if 0 else np.stack([d1,d2],2)@np.linalg.inv(np.stack([a1,a2],2))
            sv=np.linalg.svd(G,compute_uv=False)[:,0];ar=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0])/2;tn=fn[fv]
            for k in np.unique(tn):
                z=tn==k;med=np.median(sv[z]);bad=z&(sv>lim*med)&(ar>0)
                if bad.any():j=np.where(bad)[0];ce=np.average(Q[f[j]].mean(1),axis=0,weights=ar[j]);bo={}
                else:continue
                for q in f[j].ravel():
                    for a_,w_ in zip(J[q],w4[q]):bo[R.order[a_]]=bo.get(R.order[a_],0)+w_
                ux=uv[f[j]].mean(1).mean(0);out.append((float(ar[j].sum()*1e4),cl,round(float(t),2),tag[k][0],float((sv[j]/med).max()),ce.round(2).tolist(),[a for a,_ in sorted(bo.items(),key=lambda x:-x[1])[:4]]))
    out.sort(reverse=True);seen=set();n=0
    if show:
        print('늘어남 검사(cm² 큰 차례, 60 넘으면 고칠 것):')
        for a,cl,t,p,k,ce,bo in out:
            if (cl,p) in seen:continue
            seen.add((cl,p));print(f'  {a:6.0f} {cl}@{t} {p} x{k:.1f} 자리{ce} 뼈{bo}');n+=1
            if n>=top:break
    return out
