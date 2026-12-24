# 붙어 있던 점이 동작 중 벌어지는 자리 찾기: cd <칸>/t && python ../../kit/gap.py [clip…]
import sys,os,numpy as np;sys.path[:0]=[os.getcwd(),os.environ.get('M0','/home/user/m0')+'/r96/tools/r1590'];import model as m,motion as mo
from scipy.spatial import cKDTree
mo.author(m.R,False);P=[];W=[];T=[]
for k,q in enumerate(m.M.parts):
    nv,nu=q['P'].shape[:2]
    for i in range(nv):
        for j in range(nu):P.append(q['P'][i,j]);W.append(q['W'][i][j]);T.append((k,q['tag'],i,j))
P=np.array(P);J=m.R.J;bn=[b for b in J];pr=cKDTree(P).query_pairs(1e-3,output_type='ndarray');H=np.ptp(P[:,1]);o={}
WM=np.zeros((len(P),len(bn)))
for i,w in enumerate(W):
    for b,v in w.items():WM[i,bn.index(b)]=v
WM/=WM.sum(1,keepdims=True)
for c in (sys.argv[1:] or mo.LOG):
    Ps,Ws=mo.LOG[c][:2];n=len(Ps)
    for f in np.linspace(0,(n-1)*(.5 if c=='Death' else 1),9).astype(int):
        Q=sum(WM[:,k:k+1]*((P-J[b])@Ws[f][b].T+Ps[f][b]) for k,b in enumerate(bn) if WM[:,k].any());d=np.linalg.norm(Q[pr[:,0]]-Q[pr[:,1]],axis=1)/H
        for a in np.where(d>.012)[0]:
            k=(T[pr[a,0]][:2],T[pr[a,1]][:2]);v=(d[a],c,f,tuple(P[pr[a,0]].round(2)));o[k]=max(o.get(k,(0,)),v)
for k,v in sorted(o.items(),key=lambda t:-t[1][0])[:24]:print(k,v[0].round(3),*v[1:])
