# 쓰러진 끝 자세에서 뼈대별 높이: 어느 뼈가 높고 낮은지
import sys,os;sys.path[:0]=[os.getcwd(),'/tmp/w/kit']
import numpy as np,model,motion
from collections import defaultdict
m=model.m;e,cl=motion.clips(m);c=[x for x in cl if x[0]=='Death'][0];C=dict(c[1](c[2]));P,W=e.solve(C);J=e.J
D=defaultdict(list);T=defaultdict(list)
for i,p in enumerate(m.M.parts):
    Q=np.asarray(p['P']).reshape(-1,3);w=[a for r in p['W'] for a in r];ys=[]
    for q,a in zip(Q,w):
        x=sum(v*(W[b]@(q-J[b])+P[b]) for b,v in a.items());ys.append(x);b=max(a,key=a.get);D[b].append(x)
    ys=np.array(ys);T[p['tag'],i]=(ys[:,1].min(),ys[:,1].max(),ys[ys[:,1].argmax()])
print('뼈(최저,최고)');[print(' ',b,np.round([np.array(v)[:,1].min(),np.array(v)[:,1].max()],2),np.round(np.mean(v,0),2)) for b,v in sorted(D.items(),key=lambda kv:-max(x[1] for x in kv[1]))[:26]]
print([(k,round(v[1],2)) for k,v in sorted(T.items(),key=lambda kv:-kv[1][1])[:12]])
print('낮은',[(k,round(v[0],2)) for k,v in sorted(T.items(),key=lambda kv:kv[1][0])[:14]])
