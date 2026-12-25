"""화면의 한 점에 어느 조각이 깔려 있는지(앞→뒤): python3 who.py clip t span cy cx cell px,py … (px,py 는 pv.sh 칸 안의 자리)"""
import sys,json,math,numpy as np
from dbg import *
clip,t=sys.argv[1],float(sys.argv[2]);span,cy,cx,cell=map(float,sys.argv[3:7]);M=mats(clip,t);CE,SE=math.cos(math.radians(18)),math.sin(math.radians(18))
T=json.load(open('/tmp/b69/tags.json'));pr=g['meshes'][0]['primitives'][0];P=arr(pr['attributes']['POSITION']).astype(float);JI=arr(pr['attributes']['JOINTS_0']).astype(int);WT=arr(pr['attributes']['WEIGHTS_0']).astype(float);F=arr(pr['indices']).reshape(-1,3).astype(int)
S=np.stack([M[n]@IB[k] for k,n in enumerate(nm)]);H=np.c_[P,np.ones(len(P))];Q=np.zeros((len(P),3))
for k in range(4):Q+=WT[:,k:k+1]*np.einsum('nij,nj->ni',S[JI[:,k]],H)[:,:3]
ex=g.get('extras') or g['asset'].get('extras') or {};cl=None
def find(o):
    if isinstance(o,dict):
        if 'clips' in o:return o['clips']
        for v in o.values():
            r=find(v)
            if r:return r
    if isinstance(o,list):
        for v in o:
            r=find(v)
            if r:return r
cl=find({k:v for k,v in g.items() if k in('extras','scenes','nodes','asset')});vis=cl[clip]['vis'];cur=[q for q in vis if q[0]<=t+1e-6][-1];VS={1:'S S2',2:'N',4:'SP',5:'SA',6:'F F2',7:'F',8:'F',9:'FP FP2',10:'FA FA2',11:'FA',12:'B',13:'B',14:'BP',15:'BA'};ok={v for s in cur[1] for v in VS[s].split()};print('묶음',cur)
import os
y9=math.radians(float(os.environ.get('YAW','11.4' if cur[2][0]=='S' or cur[2]=='SU' else '0')));Q=np.c_[Q[:,0]*math.cos(y9)+Q[:,2]*math.sin(y9),Q[:,1],Q[:,2]*math.cos(y9)-Q[:,0]*math.sin(y9)]
sx=cell/2+(Q[:,0]-cx)*cell/span;sy=cell/2-((Q[:,1]-cy)*CE-Q[:,2]*SE)*cell/span
for a in sys.argv[7:]:
    px,py=map(float,a.split(','));L=[]
    for n,i0,i1 in T:
        if n.rsplit('_',1)[1] not in ok:continue
        f=F[(F[:,0]>=i0)&(F[:,0]<i1)];A,B_,C=(np.c_[sx[f[:,k]],sy[f[:,k]]] for k in range(3));d=(B_[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B_[:,1]-A[:,1])*(C[:,0]-A[:,0]);d=np.where(np.abs(d)<1e-9,1e-9,d);u=((px-A[:,0])*(C[:,1]-A[:,1])-(py-A[:,1])*(C[:,0]-A[:,0]))/d;w=((B_[:,0]-A[:,0])*(py-A[:,1])-(B_[:,1]-A[:,1])*(px-A[:,0]))/d;h=(u>=-.01)&(w>=-.01)&(u+w<=1.01)
        if h.any():k=np.argmax(h);z=(Q[f[k],2]*CE+Q[f[k],1]*SE)@[1-u[k]-w[k],u[k],w[k]];L.append((round(float(z),3),n))
    print(a,sorted(L,reverse=True))
