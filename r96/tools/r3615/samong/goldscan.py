import sys,os,json,importlib,random
sys.path[:0]=['/tmp/ws/bl']
import numpy as np,look3d,iso
from iso import *
hit=[0];o=look3d.gold
def g(c,m):
    r=o(c,m)
    if r:hit[0]+=1
    return r
look3d.gold=g
JM=json.load(open('jobs.json'));L=json.load(open('ord.json'));i=int(os.environ['I']);R=[]
for j,k in enumerate(L):
    if j%4!=i:continue
    hit[0]=0
    try:
        M=importlib.import_module(JM[k][-1]);J=getattr(M,'JOBS',None) or M.J;v=J[k];random.seed(7);np.random.seed(7);reset();(v[0] if isinstance(v,tuple) else v)()
    except BaseException as e:print('BAD',k,repr(e)[:80])
    if hit[0]:R.append(k)
json.dump(R,open(f'gs{i}.json','w'))
