# 바깥 지역 문틀: 어두운 나무 기둥 결(세로 결·옹이·갈라진 틈·모서리 그늘). 384x165 로 구워지므로 결은 굵게.
import random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
rng=np.random.default_rng(1740);W,H=1536,660
x=np.arange(W)[None,:].repeat(H,0).astype('f4');y=np.arange(H)[:,None].repeat(W,1).astype('f4')
def noise(w,h,o):
    out=np.zeros((H,W),'f4');a=1;t=0
    for k in range(o):
        n=Image.fromarray((rng.random((max(2,h<<k),max(2,w<<k)))*255).astype('uint8')).resize((W,H),Image.BICUBIC);out+=np.asarray(n,'f4')/255*a;t+=a;a*=.5
    return out/t-.5
warp=noise(6,3,3)*70
# 옹이: 둘레 결을 밀어낸다
kn=[(210,300,46),(700,470,38),(1130,190,52),(1400,540,34)]
g=x+warp
for cx,cy,r in kn:
    dx,dy=x-cx,(y-cy)*.42;d=np.sqrt(dx*dx+dy*dy)+1;g+=np.sign(dx)*r*np.exp(-(d/r/1.7)**2)*.9
rings=np.sin(g/26)*.7+np.sin(g/11+warp*.1)*.35+noise(220,3,2)*1.1
v=.35+rings*.165+noise(5,2,3)*.22
for cx,cy,r in kn:
    dx,dy=x-cx,(y-cy)*.62;d=np.sqrt(dx*dx+dy*dy);v-=np.exp(-(d/r*1.5)**4)*.22;v+=np.exp(-((d-r*.8)/7)**2)*.09;v+=np.sin(d/4.2)*np.exp(-(d/r)**2)*.05
# 기둥 넷이 나란히: 사이 틈과 둥근 면
P=W/4;u=(x%P)/P;v*=.62+.5*np.sin(np.pi*np.clip(u,0,1))**.55
im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);R=random.Random(7)
for i in range(4):
    d.rectangle([i*P-5,0,i*P+5,H],fill=230)
for _ in range(26):
    a=R.random()*W;b=R.random()*H;n=R.randint(60,220);pts=[(a+math.sin(k/16+a)*4,b+k) for k in range(0,n,8)]
    d.line(pts,fill=R.randint(120,210),width=R.choice([2,2,3,5]))
crack=np.asarray(im.filter(ImageFilter.GaussianBlur(1.1)),'f4')/255;v*=1-crack*.72
hi=np.roll(crack,-3,1);v+=np.clip(hi-crack,0,1)*.07
v+=.24*np.exp(-((u-.13)/.040)**2)*(.75+noise(3,9,3));v-=.10*np.exp(-((u-.90)/.07)**2)   # 등불 받은 모서리 한 줄, 반대쪽은 그늘
v=np.clip(v,.03,.85);c=np.stack([v*1.08,v*.86,v*.66],-1);c+=noise(9,5,3)[...,None]*np.array([.02,.035,.03])
Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).resize((768,330),Image.LANCZOS).save('/home/user/m0/r96/runtime-text/assets/r1740/doors/post-wood.webp' if 0 else '/tmp/w/post-wood.webp',quality=88)
