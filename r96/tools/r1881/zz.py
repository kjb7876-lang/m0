"""zz.py <spec> <out.jpg> <칸> <열> "clip yaw span cy cx t1,t2" … : 고른 장면을 격자로 모아 크게 본다(sv.sh 는 줄마다 한 장면이라 세로로 길어진다)"""
import sys,subprocess,os,importlib
sys.path.insert(0,'/tmp/bk')
from PIL import Image
Z_='_zz%d'%os.getpid();s,o,c,n,*Q=sys.argv[1:];os.environ.setdefault('FLOOR',str(-getattr(importlib.import_module('spec.'+s),'MOVE',{}).get('FLOAT',0.)));c,n=int(c),int(n);T=[len(q.split()[5].split(',')) for q in Q];w=max(T)
subprocess.run(['bash','/tmp/bk/sv.sh',s,Z_,str(c),str(w),*Q],check=True,capture_output=True);im=Image.open(f'/tmp/bk/out/{s}/{Z_}.jpg');h=im.height/len(Q);L=[im.crop((i*c,int(k*h),i*c+c,int(k*h)+c)) for k,t in enumerate(T) for i in range(t)];r=(len(L)+n-1)//n;g=Image.new('RGB',(n*c,r*c),(30,30,34))
for i,x in enumerate(L):g.paste(x,(i%n*c,i//n*c))
g.save(o,quality=88);print(g.size);os.remove(f'/tmp/bk/out/{s}/{Z_}.jpg')
