import tracker as t,tmotion as m,numpy as np,collections
P,N,F=t.M.mesh();parts=t.M.parts;off=np.cumsum([0]+[len(p['P'].reshape(-1,3)) for p in parts]);names=t.R.order;WM=np.zeros((len(P),len(names)));k0=0
for p in parts:
    for r in p['W']:
        for w in r:
            for k,v in sorted(w.items(),key=lambda x:-x[1])[:4]:WM[k0,names.index(k)]+=v
            k0+=1
WM/=WM.sum(1,keepdims=True);E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);L0=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1);H=1.469;pi=np.searchsorted(off,E[:,0],'right')-1
m.author(t.R,False)
for n,(Ps,Ws) in m.LOG.items():
    M=np.zeros(len(E));I=np.zeros(len(E),int);e=len(Ps)-1 if n!='Death' else (len(Ps)-1)//2
    for f in np.linspace(0,e,9).astype(int):
        X=sum(WM[:,j,None]*((P-t.R.J[b])@Ws[f][b].T+Ps[f][b]) for j,b in enumerate(names));d=(np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1)-L0)/H;q=d>M;M[q]=d[q];I[q]=f
    b=np.argsort(-M)[:60];print(n,'p99.9',round(float(np.quantile(M,.999)),4),'max',round(M.max(),3),collections.Counter((parts[pi[k]]['tag'],int(I[k]),tuple(P[E[k,0]].round(1))) for k in b).most_common(7))
    c=collections.Counter();tot=0
    for f in np.linspace(0,e,8).astype(int):
        X=sum(WM[:,j,None]*((P-t.R.J[b])@Ws[f][b].T+Ps[f][b]) for j,b in enumerate(names));L=np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1);q=((L-L0)/H>.01)&(L>2*L0);tot+=q.sum();c.update((parts[i]['tag'],int(f)) for i in pi[q])
    print('  두 배로 는 변 %.3f%%'%(100*tot/(8*len(E))),c.most_common(9))
