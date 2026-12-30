# R3615 사몽 소품 다시 굽기: 옛 모형(JOBS)을 새 겉면·빛으로. bake.py OUT names.json  (I/OF 로 나눔, F=1 다시)
import sys,os,json,time,random,importlib,math
sys.path[:0]=['/tmp/ws/bl']
import numpy as np,iso,paint,bpy
from iso import *
O,L=sys.argv[1],json.load(open(sys.argv[2]));JM=json.load(open('/tmp/ws/jobs.json'));i,n=int(os.environ.get('I',0)),int(os.environ.get('OF',1));os.makedirs(O,exist_ok=True)
for j,k in enumerate(L):
    if j%n!=i or os.path.exists(f'{O}/{k}.png') and not os.environ.get('F'):continue
    if time.time()>float(os.environ.get('END','9e18')):break   # 정한 시각이 지나면 새 물건을 시작하지 않는다
    try:
        M=importlib.import_module(JM[k][-1]);J=getattr(M,'JOBS',None) or M.J;fn,kw=J[k] if isinstance(J[k],tuple) else (J[k],{});kw=dict(kw)
        kw.pop('slice',None)   # 긴 물건은 통째로 굽고, 자르기는 묶을 때 옛 조각 자리대로
        t=time.time();random.seed(7);np.random.seed(7);reset();light();fn();iso.shoot(k,k=2,ss=2,samples=int(os.environ.get('S17',24)),out=O)
        img,me,_=paint.finish(k,src=O,dst=O);os.remove(f'{O}/{k}.exr');print('NEW %-24s %dx%d %.1fs'%(k,me['w'],me['h'],time.time()-t),flush=True)
    except BaseException as e:
        import traceback;print('FAIL',k,repr(e)[:200],flush=True)
