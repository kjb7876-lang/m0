"""strip.py bNN 동작 시작 끝 칸수 [출력] : 한 동작을 잘게 나눠 두 줄로(영웅 자리 포함). 고친 동작이 이어지는지 볼 때"""
import subprocess,json,os,sys
from PIL import Image,ImageDraw
import numpy as np
N,c=sys.argv[1:3];a,b=map(float,sys.argv[3:5]);n=int(sys.argv[5]);O=sys.argv[6] if len(sys.argv)>6 else f'/tmp/w/st_{N}_{c}.jpg';T=[round(a+(b-a)*i/(n-1),3) for i in range(n)];C,SP,CY=400,4.4,1.25
pre=f'/tmp/w/cc/st{N}_{os.getpid()}_';subprocess.run(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',pre,json.dumps([dict(clip=c,t=T)]),str(C),str(SP),str(CY)],cwd='/tmp/gt',check=True)
w=-(-n//2);W=Image.new('RGB',(w*C,2*C),(74,71,79));d=ImageDraw.Draw(W);H={'b68':(.75,1.0),'b69':(.88,1.2),'b70':(1.0,1.32),'b71':(.74,.97),'b72':(.82,1.02),'b75':(.91,1.19),'b76':(.93,1.22)}.get(N[:3],(.92,1.25));k=C/SP
for i,t in enumerate(T):
    f=f'{pre}0_{i}.png';q=Image.open(f).convert('RGBA').resize((C,C));os.remove(f);x,y=i%w*C,i//w*C;g=C/2+CY*np.cos(np.radians(18))*k
    if c[-1]=='S':d.rectangle([x+C/2+(H[0]-.15)*k,y+g-H[1]*k,x+C/2+(H[0]+.15)*k,y+g],fill=(150,132,80))
    W.paste(q,(x,y),q);d.line([(x,y+g),(x+C,y+g)],fill=(150,150,150));d.text((x+5,y+4),f'{c} {t}',fill='yellow')
W.save(O,quality=88);print(O,W.size)
