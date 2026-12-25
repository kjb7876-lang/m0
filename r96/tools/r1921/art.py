import sys,os;sys.path.insert(0,'/tmp/b')
from up import *
P=os.path.join(os.environ['SW_ART'],'SW-2D-R1395/SW-2D-R1395_109_') # SW_ART = 원화 폴더
SRC=dict(S=('walk_side6',0),SP=('atk_side6',1),SA=('atk_side6',3),F=('walk_down4',0),FP=('atk_down6',1),FA=('atk_down6',3),B=('walk_up4',0),BP=('atk_up6',1),BA=('atk_up6',3))
for v,(f,i) in SRC.items():
    im=Image.open(P+f+'_r1.png').convert('RGBA').crop((i*512,0,i*512+512,512));bb=im.getbbox()
    u=np.asarray(up(im,2.5)).astype(np.float32);z=cv2.resize(bleed(np.asarray(im).astype(np.float32))[...,:3],(1280,1280),interpolation=cv2.INTER_LANCZOS4);u[...,:3]=np.clip(u[...,:3]*.62+z*.38,0,255)
    Image.fromarray(u.astype(np.uint8),'RGBA').save(f'art/{v}.png',compress_level=1);print(v,bb,[round(x*2.5) for x in bb])
