# 게임에서 2D 와 새 3D 의 보이는 크기를 셈으로 견줌: python3 kit/fit.py [종류…] → 옆·앞 그림의 폭·높이 비(3D/2D)
import re,sys,json,subprocess,os
from PIL import Image
T=open('/home/user/m0/r96/client-source/mob-3d-hf-r1410.js').read();RT='/home/user/m0/r96/runtime-text/';rows=[]
for m in re.finditer(r"^ (\w+):\{glb:'(assets/r20\d\d/[^']+)',name:'([^']+)',size:/([^/]+)/,eye:(\d+)(?:,turn:(\d+))?(?:,fit:([\d.]+))?",T,re.M):
    if len(sys.argv)>1 and m[1] not in sys.argv[1:]:continue
    d=[p for r in ('r1395','r1394','r1452') for p in [RT+'assets/'+r+'/'] if os.path.isdir(p) for p in [p+x for x in os.listdir(p) if m[4] in p+x or m[4] in '/'+x or m[4].strip('/') in x]]
    if not d:continue
    b={}
    for s in ('walk_side6','walk_down4'):
        im=Image.open(d[0]+'/'+s+'.webp').convert('RGBA').split()[3];H=im.height;bb=im.crop((0,0,H,H)).point(lambda v:255 if v>40 else 0).getbbox();b[s]=[bb[2]-bb[0],bb[3]-bb[1]]
    rows.append(dict(k=m[1],glb=RT+m[2],eye=int(m[5]),turn=int(m[6] or 0),fit=float(m[7] or 1),b=b))
json.dump(rows,open('/tmp/w/k/fit.json','w'))
print(subprocess.run(['node','/tmp/w/kit/fit.cjs'],capture_output=True,text=True).stdout)
