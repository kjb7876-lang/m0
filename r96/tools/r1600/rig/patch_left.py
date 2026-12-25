# patch_left.py hero : put the clips with the corrected left wrist into the shipped motion file; Death and every other number stay byte for byte
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'):os.environ[k]='1'
import sys,json,struct;HERO=sys.argv[1];OUT=sys.argv[2];sys.argv=['x',HERO];sys.path[:0]=['/tmp/w/rig','/tmp/w/h']
import numpy as np,importlib.util as U,time,multiprocessing as mp
import bake_motion as B
def L(p,n):
    s=U.spec_from_file_location(n,p);m=U.module_from_spec(s);s.loader.exec_module(m);return m
M={'was':L(f'/tmp/w/h/{HERO}_moves.v_before_left.py','was'),'now':L(f'/tmp/w/h/{HERO}_moves.py','now')}
src=open(os.environ.get('BASE') or f'/tmp/wt-fix/r96/runtime-text/assets/r1600/{HERO}-motion.bin','rb').read();n=struct.unpack('<I',src[4:8])[0];H=json.loads(src[8:8+n]);S=H['stride'];D=np.frombuffer(src[8+n:],'<i2').reshape(-1,S)
FPS=dict(M['now'].PLAN);FPS.setdefault('Rec1',50)
def job(a):
    k,c=a;B.ready=M[k].ready;return k,c,B.one((c,FPS.get(c,50)))
if __name__=='__main__':
    t0=time.time();C=[c for c in H['clips'] if c!='Death' and c in M['now'].ALL and c in (os.environ.get('ONLY') or c).split(',')];J=[('now',c) for c in C]+[('was',c) for c in C if c in('Guard','idle','calm','W','Dash')]
    R={}
    for a in J:
        M[a[0]].ready(a[1]);k,c,r=job(a);R[(k,c)]=r;print(a,round(time.time()-t0),flush=True)
    for c in C:
        h=H['clips'][c];A=D[h['at']:h['at']+h['n']+1];_,h2,F,q,o=R[('now',c)];assert F.shape==A.shape,(c,F.shape,A.shape)
        w=R.get(('was',c));cols=np.unique(np.where(F!=A)[1]);print(c,'예전 것을 다시 구우면',None if w is None else ('바이트까지 같음' if (w[2]==A).all() else f'다름 {np.abs(w[2].astype(int)-A).max()}'),'바뀐 칸',sorted({B.MAIN[i//4] if i//4<len(B.MAIN) else ('무기' if i//4<len(B.MAIN)+2 else f'값{i-4*(len(B.MAIN)+2)}') for i in cols}))
    out=[];off=0
    for k,h in H['clips'].items():
        F=R[('now',k)][2] if ('now',k) in R else D[h['at']:h['at']+h['n']+1];assert h['at']==off;off+=len(F);out.append(F)
    open(OUT,'wb').write(src[:8+n]+np.concatenate(out).astype('<i2').tobytes());print('초',round(time.time()-t0),'바이트',len(src),os.path.getsize(OUT))
