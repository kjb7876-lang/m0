import subprocess,json,os,sys
from PIL import Image,ImageDraw,ImageChops
import numpy as np
for N in sys.argv[1:]:
    J=[dict(clip=c+v,t=[.86,.94,1.1]) for c in('atk1','atk2') for v in 'SFB'];P=[]
    for fl in('0','-9'):P.append(subprocess.Popen(['node','/tmp/my/floor9.mjs',f'/{N}/root.glb',f'/tmp/w/cc/fl{N}_{fl}_',json.dumps(J),'420','5.2','1.2'],cwd='/tmp/gt',env={**os.environ,'FL9':fl}))
    [p.wait() for p in P]
    W=Image.new('RGB',(6*420,2*420),(110,114,124));d=ImageDraw.Draw(W);o=[]
    for i,j in enumerate(J):
        w=[]
        for k in range(3):
            a,b=[Image.open(f'/tmp/w/cc/fl{N}_{f}_{i}_{k}.png').convert('RGBA') for f in('0','-9')]
            x,y=[np.asarray(q)[...,3].astype(int) for q in(a,b)];w.append(int((np.abs(x-y)>90).sum()))
            if k==0:
                for r,q in enumerate((a,b)):W.paste(q,(i*420,r*420),q)
                d.text((i*420+6,6),j['clip'],fill='yellow')
        o.append((j['clip'],w))
    print(N,o);W.save(f'/tmp/w/fl_{N}.jpg',quality=88)
