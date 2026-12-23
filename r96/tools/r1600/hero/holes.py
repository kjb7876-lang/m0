# close every small hole and cap the hidden ends, on the grid the file is stored with. adds faces and their atlas corners, moves nothing that shows
import numpy as np
from collections import defaultdict
S=16384.
def weld(V):_,w=np.unique(np.round(V*S).astype(int),axis=0,return_inverse=True);return w.reshape(-1)
def border(V,F):
    w=weld(V);G=w[F];ok=(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,2]!=G[:,0]);f=np.flatnonzero(ok);e=np.concatenate([G[f][:,[a,b]] for a,b in((0,1),(1,2),(2,0))]);src=np.concatenate([np.stack([F[f,a],F[f,b],f,np.full(len(f),a),np.full(len(f),b)],1) for a,b in((0,1),(1,2),(2,0))])
    u,i,c=np.unique(np.sort(e,1),axis=0,return_index=True,return_counts=True);k=i[c==1];return w,e[k],src[k]
def groups(E):
    adj=defaultdict(list)
    for j,(a,b) in enumerate(E):adj[a].append(j);adj[b].append(j)
    seen=set();out=[]
    for j in range(len(E)):
        if j in seen:continue
        st=[j];g=[]
        while st:
            q=st.pop()
            if q in seen:continue
            seen.add(q);g.append(q);st+=[t for v in E[q] for t in adj[v]]
        out.append(g)
    return out,adj
def close(d,UV,big=100,tol=.012):
    d=dict(d);added=0
    for it in range(6):
        V,F=d['V'],d['F'];w,E,src=border(V,F);gs,adj=groups(E);nf=[];nu=[];nl=[];nv=[];no=[];nw=[];nb=[];moved=0;left=0
        for g in gs:
            if len(g)>big:left+=len(g);continue
            vs=set(E[g].reshape(-1));simple=all(len([j for j in adj[v] if j in set(g)])==2 for v in vs) and len(g)>=3
            if simple:
                P=np.array([V[src[j,0]] for j in g]);
                if len(g)==3:
                    # follow the loop against the direction of the neighbours
                    nx={E[j][0]:j for j in g}
                    if len(nx)<3:
                        c=list({E[j][k]:(j,k) for j in g for k in(0,1)}.values());nf.append([src[j,k] for j,k in c]);nu.append([UV[src[j,2],src[j,3+k]] for j,k in c]);nl.append(d['L'][src[g[0],2]]);nb.append(np.eye(3));continue      # a slit left by a vanished sliver
                    j=g[0];a=[];
                    for _ in range(3):a.append(j);j=nx.get(E[j][1],None)
                    if None in a:left+=3;continue
                    c=[a[2],a[1],a[0]];nf.append([src[q,0] for q in c]);nu.append([UV[src[q,2],src[q,3]] for q in c]);nl.append(d['L'][src[a[0],2]]);nb.append(np.eye(3));continue
                m=len(V)+len(nv);r=[src[j,0] for j in g];nv.append(P.mean(0));W=defaultdict(float)
                for i in r:
                    for o,q in zip(d['o'][i],d['w'][i]):W[int(o)]+=float(q)
                t=sorted(W.items(),key=lambda q:-q[1])[:4];t+=[(0,0.)]*(4-len(t));s=sum(q for _,q in t);no.append([o for o,_ in t]);nw.append([q/s for _,q in t]);uc=np.mean([UV[src[j,2],src[j,3]] for j in g],0) if len(g)<9 else UV[src[g[0],2],src[g[0],3]]
                for j in g:nf.append([src[j,1],src[j,0],m]);nu.append([UV[src[j,2],src[j,4]],UV[src[j,2],src[j,3]],uc]);nl.append(d['L'][src[j,2]]);nb.append(np.eye(3))
            else:
                # a slit: pull its ends together if they are close, else lay one sliver across it
                far=[j for j in g if np.linalg.norm(V[src[j,0]]-V[src[j,1]])>=tol]
                pv=next((v for v in vs if len([j for j in adj[v] if j in set(g)])>1),None)
                if far and pv is not None and len(g)<7:
                    a,b=[j for j in adj[pv] if j in set(g)][:2];en=lambda j,k:(src[j,k],UV[src[j,2],src[j,3+k]]);p0=en(a,0 if E[a][0]!=pv else 1);p1=en(a,0 if E[a][0]==pv else 1);p2=en(b,0 if E[b][0]!=pv else 1)
                    nf.append([p0[0],p1[0],p2[0]]);nu.append([p0[1],p1[1],p2[1]]);nl.append(d['L'][src[a,2]]);nb.append(np.eye(3));continue
                for j in g:
                    a,b=E[j];A,B=np.flatnonzero(w==a),np.flatnonzero(w==b)
                    if np.linalg.norm(V[A[0]]-V[B[0]])<tol:V=V.copy();V[B]=V[A[0]];d['V']=V;moved+=1
                    else:left+=1
        if nv:
            d['V']=np.r_[d['V'],nv];d['o']=np.r_[d['o'],np.array(no)];d['w']=np.r_[d['w'],np.array(nw)];d['lab']=np.r_[d['lab'],np.full(len(nv),1)]
        if nf:
            d['F']=np.r_[d['F'],np.array(nf)];UV=np.r_[UV,np.array(nu)];d['L']=np.r_[d['L'],np.array(nl)];d['src']=np.r_[d['src'],np.full(len(nf),-1)];d['bar']=np.r_[d['bar'],np.array(nb)];added+=len(nf)
        print('pass',it,'borders',len(E),'new faces',len(nf),'pulled',moved,'left',left)
        if not nf and not moved:break
    return d,UV
