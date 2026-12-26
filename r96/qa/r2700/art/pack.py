# 구운 칸을 시트로 묶는다: 투사체 8칸 144px 한 줄, 솟음·맞음 12칸 192px 6x2. 맞음 뒤에는 재질 색 먼지를 깐다
import sys,os;sys.path.insert(0,'/tmp/r1640/art');sys.path.insert(0,'/tmp/fx27')
import numpy as np
from post import finish
from PIL import Image
R='/tmp/fx27/raw/';O='/tmp/fx27/out/'
D=dict(stamp=(1,1),thornrose=(.86,1.0),glob=(.78,.85),spore=(.86,.9),candy=(.92,.85),vial=(.9,.8),clockhand=(1.05,1),mirror=(1.05,1),syringe=(1.05,1),paper=(1,1),scream=(.95,.9),e_snake=(1.22,.95),needle=(.72,1.1),fork=(.78,1.05),dart=(.85,1.05),serpent=(.82,1.05))
DUST=dict(wood='#3a2e22',rose='#2a1016',bone='#8a8272',glass='#5a727e',vial='#2a4a38',paper='#8a7f68',metal='#4a4038',ember='#2a1814',ink='#1c1822',acid='#3c4a1e',blood='#3a0e12',thread='#8a8474',ice='#4a3c66')
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def noise(seed,n):
    r=np.random.default_rng(seed);o=np.zeros((n,n),np.float32)
    for k,a in ((4,1),(8,.6),(16,.4),(32,.22)): o+=a*(np.asarray(Image.fromarray((r.random((k,k))*255).astype('uint8')).resize((n,n),3),np.float32)/255-.5)
    return o
def dust(k,n,col,seed):
    y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j];t=1-(1-(k+.5)/12)**2.4;d=np.sqrt((x-.08)**2+y*y)/(.25+.60*t);N=noise(seed,n);N2=np.roll(N,(int(k*2),-int(k*3)),(0,1))
    v=np.clip(1-d+N2*.62,0,1);al=np.clip((v-.10-.50*(k/11)**1.3)*2.6,0,1)*(.62*(1-(k/11)**1.8));c=hx(col)[None,None]*(.62+.9*np.clip(v+N*.5,0,1))[...,None];return np.dstack([np.clip(c,0,1),al])
def over(a,b): # b 위에 a
    A,B=a[...,3:],b[...,3:];al=A+B*(1-A);c=(a[...,:3]*A+b[...,:3]*B*(1-A))/np.maximum(al,1e-4);return np.dstack([c,al])
def fade(a,f): # 맞은 순간 뒤로는 가운데(영웅 몸 자리)를 옅게
    y,x=np.mgrid[-1:1:a.shape[0]*1j,-1:1:a.shape[1]*1j];m=np.clip(1.5-np.hypot(x/.34,y/.62),0,1);a[...,3]*=1-m*(0 if f<2 else .30 if f<3 else .55);return np.clip(a,0,1)
# 풀밭·돌바닥에 묻히던 초록·가는 물건에 짙은 테를 두른다(R2702)
RIM={'glob','spore','needle','dart','fork','serpent','herb'}
def rim(im):
    from PIL import ImageFilter
    al=im.getchannel('A');big=al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7));o=Image.merge('RGBA',[Image.new('L',im.size,v) for v in (15,12,10)]+[big.point(lambda v:int(v*.88))]);o.alpha_composite(im);return o
tot=0
for n in sorted(os.listdir(R)):
    if len(sys.argv)>1 and n not in sys.argv[1].split(','): continue
    k=n[:2];N=12 if k in('e_','h_') else 8;C=192 if N==12 else 144
    if not all(os.path.exists(R+n+'/%02d.png'%f) for f in range(N)): print('빠짐',n);continue
    g,s=D.get(n,(1,.95));cols=6 if N==12 else 8;W=Image.new('RGBA',(C*cols,C*(N//cols)))
    for f in range(N):
        im=finish(R+n+'/%02d.png'%f,C,gamma=g,sat=s,contrast=1.10)
        if k=='h_':
            a=np.asarray(im,np.float32)/255;im=Image.fromarray((fade(over(a,dust(f,C,DUST[n[2:]],len(n)*7+3)),f)*255+.5).astype('uint8'),'RGBA')
        if n in RIM: im=rim(im)
        W.paste(im,(f%cols*C,f//cols*C))
    p=O+n.replace('h_','h_')+'.webp';W.save(p,quality=80,alpha_quality=88 if C==144 else 70,method=6);tot+=os.path.getsize(p)
print('합',tot)
