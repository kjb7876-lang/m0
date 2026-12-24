"""cover.py bNN [clip…] : 옆에서 칠 때 보스가 영웅을 얼마나 가리는지 잰다 → /tmp/w/cov_bNN.jpg (노란 사람 = 영웅 자리, 게임 화면에서 잰 것)
 HERO="가운데 x,키" (m). 게임에서는 보스 그림이 영웅 위에 그려지니, 닿는 순간(.86~1.1)에 노란 사람의 머리와 몸이 절반 넘게 보여야 한다.
 가림 = 사람 넓이 가운데 덮인 비율, 머리 = 위쪽 1/3 만. 무기 끝(가장 앞) 과 영웅 자리도 함께 적는다."""
import subprocess,json,os,sys
from PIL import Image,ImageDraw
import numpy as np
N=sys.argv[1];CL=sys.argv[2:] or ['atk1S','atk2S'];HX,HH=map(float,os.environ.get('HERO',{'b68':'.77,1.05','b69':'.87,1.2','b70':'.9,1.2','b71':'.9,1.2','b72':'.97,1.3'}.get(N,'.92,1.25')).split(','));T=[.70,.82,.86,.94,1.10,1.30];C,SP,CY=420,4.6,1.2
os.makedirs('/tmp/w/cc',exist_ok=True);pre=f'/tmp/w/cc/cv{N}_{os.getpid()}_'
if not os.path.exists(f'/tmp/gt/{N}'):os.symlink(f'/tmp/{N}/out',f'/tmp/gt/{N}')
subprocess.run(['node','/tmp/my/rgba9.mjs',f'/{N}/root.glb',pre,json.dumps([dict(clip=c,t=T) for c in CL]),str(C),str(SP),str(CY)],cwd='/tmp/gt',check=True)
k=C/SP;X=lambda x:C/2+x*k;Y=lambda y:C/2-(y-CY)*np.cos(np.radians(18))*k
def man(o):
    d=ImageDraw.Draw(o);h=HH
    d.ellipse([X(HX-.13),Y(h),X(HX+.13),Y(h-.28)],fill=255);d.polygon([(X(HX-.10),Y(h-.24)),(X(HX+.10),Y(h-.24)),(X(HX+.21),Y(h*.62)),(X(HX+.17),Y(0)),(X(HX-.17),Y(0)),(X(HX-.21),Y(h*.62))],fill=255);return o
M=np.asarray(man(Image.new('L',(C,C))))>0;top=M.copy();top[int(Y(HH*2/3)):]=False
W=Image.new('RGB',(C*len(T),C*len(CL)),(74,71,79));d=ImageDraw.Draw(W);bad=0
for r,c in enumerate(CL):
    for i,t in enumerate(T):
        q=Image.open(f'{pre}{r}_{i}.png').convert('RGBA').resize((C,C));os.remove(f'{pre}{r}_{i}.png');a=np.asarray(q)[...,3]>110
        cov=float((a&M).sum()/M.sum());hd=float((a&top).sum()/top.sum());xs=np.where(a.any(0))[0];tip=(xs.max()-C/2)/k if len(xs) else 0
        g=Image.new('RGB',(C,C),(74,71,79));g.paste((236,206,110),(0,0),Image.fromarray((M*255).astype('uint8')));g.paste(q,(0,0),q);W.paste(g,(i*C,r*C));d.line([(i*C,r*C+Y(0)),((i+1)*C,r*C+Y(0))],fill=(150,150,150))
        d.text((i*C+6,r*C+4),f'{c} {t}  가림 {cov:.2f} 머리 {hd:.2f}'.encode('ascii','ignore').decode()+f' cover {cov:.2f} head {hd:.2f} tip {tip:.2f}',fill='yellow')
        if .85<t<1.12:print(f'{c} {t:.2f}: 가림 {cov:.2f} 머리 {hd:.2f} 무기 끝 {tip:.2f} m');bad+=(cov>.6 or hd>.6)
W.save(f'/tmp/w/cov_{N}.jpg',quality=88);print('그림',f'/tmp/w/cov_{N}.jpg','너무 가린 칸',bad)
