# patch_h.py out.bin clip… : bake the named clips of the hunter and put them into the shipped motion file; every other clip stays byte for byte
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'):os.environ[k]='1'
import sys,json,struct,time;t0=time.time();OUT=sys.argv[1];C=sys.argv[2:] or ['R','W'];sys.path[:0]=['/tmp/w/rig','/tmp/w/h']
import numpy as np,bake_archer as A;B=A.BM;M=__import__('hunter_moves');FPS=dict(M.PLAN)
src=open(os.environ.get('BASE','/tmp/wt-fix/r96/runtime-text/assets/r1600/hunter-motion.bin'),'rb').read();n=struct.unpack('<I',src[4:8])[0];H=json.loads(src[8:8+n]);S=H['stride'];D=np.frombuffer(src[8+n:],'<i2').reshape(-1,S);R={}
B.ready=M.ready
for c in C:
    R[c]=B.one((c,FPS[c]));h=H['clips'][c];X=D[h['at']:h['at']+h['n']+1];_,h2,F,q,o=R[c];same=int((F.astype(int)!=X).sum()) if F.shape==X.shape else 'shape';print(c,round(time.time()-t0),F.shape,X.shape,'다른 값',same,flush=True)
out=[];off=0
for k,h in H['clips'].items():
    if k in R:h={**h,**R[k][1]};F=R[k][2]
    else:F=D[h['at']:h['at']+h['n']+1]
    h['at']=off;off+=len(F);out.append(F);H['clips'][k]=h
js=json.dumps(H,separators=(',',':')).encode();js+=b' '*((-len(js))%4);open(OUT,'wb').write(src[:4]+struct.pack('<I',len(js))+js+np.concatenate(out).astype('<i2').tobytes());print('바이트',len(src),8+len(js)+sum(f.size*2 for f in out))
