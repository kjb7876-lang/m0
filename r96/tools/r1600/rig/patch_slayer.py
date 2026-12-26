# patch_slayer.py <새 파일> 동작… : 슬레이어의 고른 동작만 다시 구워 넣고 나머지는 바이트 그대로 둔다(PP=고친 원본이 든 폴더, BASE=견줄 동작 파일)
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'):os.environ[k]='1'
import sys,json,struct;OUT=sys.argv[1];C=sys.argv[2:];sys.argv=['x','slayer'];PP=os.environ.get('PP');sys.path[:0]=[*([PP] if PP else []),'/tmp/w/rig','/tmp/w/h']
import slayer_skill as M;print(M.__file__,sys.modules['slayer_loco'].__file__)
import numpy as np,time,bake_motion as B
src=open(os.environ.get('BASE','/tmp/wt-hw/r96/runtime-text/assets/r1600/slayer-motion.bin'),'rb').read();n=struct.unpack('<I',src[4:8])[0];H=json.loads(src[8:8+n]);S=H['stride'];D=np.frombuffer(src[8+n:],'<i2').reshape(-1,S);t0=time.time();R={}
FPS={k:h['n']/h['T'] for k,h in H['clips'].items()}
_r=M.ready;B.ready=lambda n:_r(n,True) if PP else _r(n)
for c in C:
    R[c]=B.one((c,FPS[c]));h=H['clips'][c];A=D[h['at']:h['at']+h['n']+1];_,h2,F,q,o=R[c];d=np.abs(F.astype(int)-A) if F.shape==A.shape else None;print(c,round(time.time()-t0),F.shape,A.shape,'다른 값',None if d is None else (int(d.max()),[int(x) for x in np.where(d.max(0)>40)[0]][:30]),flush=True)
out=[];off=0
for k,h in H['clips'].items():
    if k in R:h={**h,**R[k][1]};F=R[k][2]
    else:F=D[h['at']:h['at']+h['n']+1]
    h['at']=off;off+=len(F);out.append(F);H['clips'][k]=h
js=json.dumps(H,separators=(',',':')).encode();js+=b' '*((-len(js))%4);open(OUT,'wb').write(src[:4]+struct.pack('<I',len(js))+js+np.concatenate(out).astype('<i2').tobytes());print('바이트',len(src),os.path.getsize(OUT))
