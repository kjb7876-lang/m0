"""python3 build.py 이름 : 조각 → 뼈대 → 동작 → /tmp/bk/out/이름/k0.glb (미리보기 /이름/k0.glb)"""
import sys,os;sys.path.insert(0,'/tmp/bk')
import bk,importlib
n=sys.argv[1];B=bk.Boss(n);m=B.m;fr=importlib.import_module(getattr(m,'FRAME','walker'));mo=getattr(m,'MO',None) or getattr(fr,getattr(m,'FRAME','walker'))(getattr(m,'MOVE',{}))
q=bk.Model(B);q.save(mo);ln=f'/tmp/gt/{n}'
if not os.path.islink(ln):os.symlink(B.out,ln)
if 'pack' in sys.argv:bk.pack(B)
