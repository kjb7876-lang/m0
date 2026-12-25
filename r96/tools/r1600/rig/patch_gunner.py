# patch_g.py out.bin clip… : bake the named clips of the gunner and put them into the shipped motion file; every other clip stays byte for byte
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'):os.environ[k]='1'
import sys,json,struct;OUT=sys.argv[1];C=sys.argv[2:];sys.argv=['x','gunner'];sys.path[:0]=['/tmp/w/rig','/tmp/w/h']
import numpy as np,time,bake_motion as B
B.START.update(Q=.06,W=.08,E=0,R=.06,Dash=.05,Death=.08)
import gunner_moves as M
src=open('/tmp/wt-fix/r96/runtime-text/assets/r1600/gunner-motion.bin','rb').read();n=struct.unpack('<I',src[4:8])[0];H=json.loads(src[8:8+n]);S=H['stride'];D=np.frombuffer(src[8+n:],'<i2').reshape(-1,S);FPS=dict(M.PLAN);t0=time.time()
C=C or ['chain','R']+[f'Rec{i}' for i in range(1,8)];B.ready=M.ready;R={}
for c in C:
    M.ready(c);R[c]=B.one((c,FPS[c]));h=H['clips'][c];A=D[h['at']:h['at']+h['n']+1];_,h2,F,q,o=R[c];same=F.shape==A.shape and int(np.abs(F.astype(int)-A).max());print(c,round(time.time()-t0),'shape',F.shape,A.shape,'다른 값',same,{k:(h.get(k),h2.get(k)) for k in h2 if h.get(k)!=h2.get(k) and k!='at'},flush=True)
out=[];off=0
for k,h in H['clips'].items():
    if k in R:h={**h,**R[k][1]};F=R[k][2]
    else:F=D[h['at']:h['at']+h['n']+1]
    h['at']=off;off+=len(F);out.append(F);H['clips'][k]=h
js=json.dumps(H,separators=(',',':')).encode();js+=b' '*((-len(js))%4);open(OUT,'wb').write(src[:4]+struct.pack('<I',len(js))+js+np.concatenate(out).astype('<i2').tobytes());print('바이트',len(src),os.path.getsize(OUT))
