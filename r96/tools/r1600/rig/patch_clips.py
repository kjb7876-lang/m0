# patch_n.py hero out.bin new,clips [check,clips] : bake the named clips from the hero's own moves and put them into the shipped motion file; every other clip stays byte for byte. the check clips are baked only to prove that the source still gives the shipped values
import os
for k in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS'):os.environ[k]='1'
import sys,json,struct,time;t0=time.time();HERO,OUT=sys.argv[1:3];C=[c for c in sys.argv[3].split(',') if c];P=[c for c in (sys.argv[4] if len(sys.argv)>4 else '').split(',') if c]
sys.argv=['bake_motion.py',HERO];sys.path[:0]=[p for p in (os.environ.get('MV'),'/tmp/w/rig','/tmp/w/h') if p]
import importlib
if os.environ.get('MV'):importlib.import_module('slayer_skill' if HERO=='slayer' else HERO+'_moves')
import numpy as np,bake_motion as B;FPS=dict(B.PLAN)
src=open(os.environ.get('BASE',f'/tmp/wt-fix/r96/runtime-text/assets/r1600/{HERO}-motion.bin'),'rb').read();n=struct.unpack('<I',src[4:8])[0];H=json.loads(src[8:8+n]);S=H['stride'];D=np.frombuffer(src[8+n:],'<i2').reshape(-1,S);R={}
for c in P+C:
    r=B.one((c,FPS[c]));h=H['clips'][c];X=D[h['at']:h['at']+h['n']+1];F=r[2];same=int((F.astype(int)!=X).sum()) if F.shape==X.shape else 'shape';hd={k:(h.get(k),v) for k,v in r[1].items() if k!='at' and h.get(k)!=v};print(HERO,c,'검사' if c in P else '새로',round(time.time()-t0),F.shape,X.shape,'다른 값',same,'머리',str(hd)[:200],flush=True)
    if c in C:R[c]=r
out=[];off=0
for k,h in H['clips'].items():
    if k in R:h={**h,**R[k][1]};F=R[k][2]
    else:F=D[h['at']:h['at']+h['n']+1]
    h['at']=off;off+=len(F);out.append(F);H['clips'][k]=h
C_=H.pop('clips')
if os.environ.get('LIFT'):H['lift']=1   # the steps of this hero are drawn with the foot really coming up: the rig keeps their height (R2574)
H['clips']=C_;js=json.dumps(H,separators=(',',':')).encode();js+=b' '*((-len(js))%4);open(OUT,'wb').write(src[:4]+struct.pack('<I',len(js))+js+np.concatenate(out).astype('<i2').tobytes());print(HERO,'바이트',len(src),8+len(js)+sum(f.size*2 for f in out))
