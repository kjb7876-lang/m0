# 금빛 재질이 겉넓이의 몇 할인가
import sys,os,json,importlib,random
sys.path[:0]=['/tmp/ws/bl']
import numpy as np,look3d,iso,bpy
from iso import *
JM=json.load(open('jobs.json'));L=[k for k in json.load(open('goldlist.json')) if not os.path.exists(f'gold/{k}.png')];i=int(os.environ['I']);R={}
o=look3d.gold;S=[0]
def g(c,m):
    r=o(c,m);S[0]=r;return r
look3d.gold=g;om=look3d.mat
def mm(*a,**k):
    S[0]=0;x=om(*a,**k)
    if S[0]:x['gd']=1
    return x
for j,k in enumerate(L):
    if j%4!=i:continue
    try:
        M=importlib.import_module(JM[k][-1])
        for m in list(sys.modules.values()):
            if getattr(m,'__file__',None) and '/tmp/ws/bl' in str(m.__file__) and getattr(m,'mat',None) is om:m.mat=mm
        J=getattr(M,'JOBS',None) or M.J;v=J[k];random.seed(7);np.random.seed(7);reset();(v[0] if isinstance(v,tuple) else v)()
        t=gd=0
        for ob in bpy.context.scene.objects:
            if ob.type not in('MESH','CURVE'):continue
            d=ob.dimensions;a=d[0]*d[1]+d[1]*d[2]+d[0]*d[2];t+=a
            if ob.data.materials and ob.data.materials[0] and ob.data.materials[0].get('gd'):gd+=a
        R[k]=[round(gd/max(t,1e-6),3),round(gd,3)]
    except BaseException as e:print('BAD',k,repr(e)[:80])
json.dump(R,open(f'ga{i}.json','w'))
