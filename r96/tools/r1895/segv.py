import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np,cv2,time
from PIL import Image
B=bk.Boss(sys.argv[1])
for v in (sys.argv[2].split(",") if "," in sys.argv[2] else sys.argv[2]):
    t=time.time();n,l=B.split(v);a=B.art(v);im=(a[...,:3]*(a[...,3:]/255.)+np.array((70,210,100))*(1-a[...,3:]/255.)).astype(np.uint8)
    pal=np.array([[255,255,255],[255,60,60],[60,160,255],[255,200,0],[200,80,255],[0,220,220],[255,120,0],[120,255,60],[255,60,200],[60,60,255],[0,160,80],[160,100,0],[255,150,150],[140,140,255],[210,255,120],[90,0,90]])
    o=im.copy();m=l>0;o[m]=(im[m]*.6+pal[l[m]%16]*.4).astype(np.uint8);e=np.zeros(l.shape,bool);e[:-1]|=l[:-1]!=l[1:];e[:,:-1]|=l[:,:-1]!=l[:,1:];o[e]=(255,0,255)
    Image.fromarray(o[170:930,120:904]).resize((1568,1520),Image.LANCZOS).save(f'/tmp/my/seg_{sys.argv[1]}_{v}.jpg',quality=90);print(v,n,round(time.time()-t,1))
