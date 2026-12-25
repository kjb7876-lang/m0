# 한 물건의 숨쉬기 8칸을 그린다(이미 그린 칸은 건너뜀)
import sys, os, time; sys.path.insert(0,'/tmp/r1640/art')
import importlib
from lib import reset,camera,rig,render
mod=importlib.import_module(sys.argv[1]); names=sys.argv[2].split(','); N=int(sys.argv[3]) if len(sys.argv)>3 else 8; res=int(os.environ.get('RES','448')); sm=int(os.environ.get('SM','36'))
elev=28 if sys.argv[1].startswith('cut') else 30
for n in names:
    fn,sc,tg=mod.OBJ[n]; os.makedirs('/tmp/r1640/art/raw/%s'%n,exist_ok=True)
    for i in range(N):
        f='/tmp/r1640/art/raw/%s/%02d.png'%(n,i)
        if os.path.exists(f) and os.path.getsize(f)>2000: continue
        t=time.time(); reset(res,sm,seed=1); camera(sc,tg,elev); rig(k=360,r=300,fill=34); fn(i/N); render(f); print(n,i,round(time.time()-t,1),flush=True)
for n in names:# 실이 끊기는 물건은 부서지는 10칸도 모형으로 그린다(8번부터)
    for i,k in enumerate(getattr(mod,'SNAP',{}).get(n,())):
        f='/tmp/r1640/art/raw/%s/%02d.png'%(n,N+i)
        if os.path.exists(f) and os.path.getsize(f)>2000: continue
        fn,sc,tg=mod.OBJ[n]; t=time.time(); reset(res,sm,seed=1); camera(sc,tg,elev); rig(k=360,r=300,fill=34); fn(0,k); render(f); print(n,N+i,round(time.time()-t,1),flush=True)
