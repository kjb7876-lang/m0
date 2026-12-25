"""coverf.py bNN [clip:t,t,…] : 앞(F)·뒤(B)에서 칠 때 영웅 자리(노란 사람)와 겹쳐 본다 → /tmp/w/covf_bNN.jpg. HERO="앞으로 떨어진 거리,키" """
import subprocess,json,os,sys
from PIL import Image,ImageDraw
import numpy as np
N=sys.argv[1];HZ,HH=map(float,os.environ.get('HERO','.9,1.2').split(','));C,SP,CY=420,float(os.environ.get('SP','4.6')),1.2;T0=[.70,.82,.86,.94,1.10,1.30]
CL=[(a.split(':')[0],[float(x) for x in a.split(':')[1].split(',')] if ':' in a else T0) for a in sys.argv[2:]] or [('atk1F',T0),('atk2F',T0),('atk1B',T0),('atk2B',T0)]
os.makedirs('/tmp/w/cc',exist_ok=True);pre=f'/tmp/w/cc/cf{N}_{os.getpid()}_';yaw=dict(S=90,F=0,B=180)
subprocess.run(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',pre,json.dumps([dict(clip=c,t=t,yaw=yaw[c[-1]]) for c,t in CL]),str(C),str(SP),str(CY)],cwd='/tmp/gt',check=True)
k=C/SP;c18=np.cos(np.radians(18));t18=np.tan(np.radians(18));X=lambda x:C/2+x*k;n=max(len(t) for _,t in CL);W=Image.new('RGB',(C*n,C*len(CL)),(74,71,79));d=ImageDraw.Draw(W)
for r,(c,T) in enumerate(CL):
    z=HZ*(1 if c[-1]=='F' else -1);Y=lambda y:C/2-(y-z*t18-CY)*c18*k
    for i,t in enumerate(T):
        f=f'{pre}{r}_{i}.png';q=Image.open(f).convert('RGBA').resize((C,C));os.remove(f);m=Image.new('L',(C,C));e=ImageDraw.Draw(m);h=HH
        e.ellipse([X(-.13),Y(h),X(.13),Y(h-.28)],fill=255);e.polygon([(X(-.10),Y(h-.24)),(X(.10),Y(h-.24)),(X(.21),Y(h*.62)),(X(.17),Y(0)),(X(-.17),Y(0)),(X(-.21),Y(h*.62))],fill=255)
        M=np.asarray(m)>0;a=np.asarray(q)[...,3]>110;cov=float((a&M).sum()/M.sum());g=Image.new('RGB',(C,C),(74,71,79));man=lambda:g.paste((236,206,110),(0,0),m.point(lambda v:v*3//4))
        g.paste(q,(0,0),q)
        if c[-1]=='F':man()
        W.paste(g,(i*C,r*C));d.text((i*C+6,r*C+4),f'{c} {t} over {cov:.2f}',fill='yellow')
W.save(f'/tmp/w/covf_{N}.jpg',quality=88);print(f'/tmp/w/covf_{N}.jpg')
