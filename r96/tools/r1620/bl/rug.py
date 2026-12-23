# 깔개 그림(바닥에 붙는 판): rug(out, w칸, h칸, …) — 바랜 장미빛 융단, 검은 실로 꿰맨 가장자리
import numpy as np,cv2,sys
from PIL import Image
sys.path.insert(0,'/tmp/w/bl');from paint import kuwahara
def fbm(h,w,s,seed,oct=5):
    rs=np.random.RandomState(seed);o=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(oct):
        n=max(2,int(s*2**i));g=rs.rand(max(2,int(n*h/w)+2),n+2).astype(np.float32);o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.55
    o/=t;return (o-o.min())/(o.max()-o.min())
def rug(out,W=18,H=6.2,px=52,base=(168,74,78),dark=(92,38,44),gold=(214,176,120),seed=3):
    w,h=int(W*px),int(H*px);y,x=np.mgrid[0:h,0:w].astype(np.float32);d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/px;c=np.ones((h,w,3),np.float32)*np.array(base,np.float32)
    def band(a,b,col,k=1.0):
        m=np.clip((d-a)*px,0,1)*np.clip((b-d)*px,0,1)*k;c[:]=c*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
    band(.0,.42,dark);band(.42,.47,gold,.85);band(.62,.65,gold,.6)
    # 안쪽 무늬: 마름모 격자 안 작은 꽃(어둡게)
    u=(x/px)*1.1;v=(y/px)*1.1;a=(u+v)%2-1;b=(u-v)%2-1;lat=np.minimum(np.abs(a),np.abs(b));m=(np.clip((.035-lat)/.02,0,1)*(d>.75))[...,None]*.55;c=c*(1-m)+np.array(dark)*m
    r=np.hypot((a),(b));ang=np.arctan2(b,a);pet=np.clip((.30+.09*np.cos(5*ang)-np.hypot(np.abs(a)-1,np.abs(b)-1)*0-r)/.04,0,1)*(d>.8);m=pet[...,None]*.5;c=c*(1-m)+np.array((208,112,108))*m;m=(np.clip((.10-r)/.04,0,1)*(d>.8))[...,None]*.6;c=c*(1-m)+np.array(gold)*m
    n=fbm(h,w,5,seed);n2=fbm(h,w,60,seed+1,3);c*= (.72+.40*n+.16*n2)[...,None];wear=np.clip((fbm(h,w,3,seed+7)-.62)/.25,0,1)[...,None]*.45;g=c.mean(-1,keepdims=True);c=c*(1-wear)+(g*1.05+10)*wear
    im=np.dstack([np.clip(c/255,0,1),np.ones((h,w))]).astype(np.float32);im=kuwahara(im,2);c=(im[...,:3]*255).astype(np.uint8)
    # 가장자리 꿰맨 땀
    st=c.copy();s=int(.16*px);
    for i in range(int(.10*px),w-int(.1*px),s):
        for yy in(int(.13*px),h-int(.13*px)): cv2.line(st,(i,yy-3),(i+4,yy+3),(12,9,11),2,cv2.LINE_AA)
    for i in range(int(.10*px),h-int(.1*px),s):
        for xx in(int(.13*px),w-int(.13*px)): cv2.line(st,(xx-3,i),(xx+3,i+4),(12,9,11),2,cv2.LINE_AA)
    # 가장자리는 조금 울퉁불퉁하게 잘린 천(알파)
    e=d*px-1.5-2.2*fbm(h,w,40,seed+3,3);A=(np.clip(e,0,1)*255).astype(np.uint8);Image.fromarray(np.dstack([st,A])).save(out,quality=86,method=6);print(out,w,h)
if __name__=='__main__':
    import os;os.makedirs('/tmp/w/bl/decal',exist_ok=True);rug('/tmp/w/bl/decal/rose-rug.webp');rug('/tmp/w/bl/decal/rose-runner.webp',10,2.6,60,seed=5)
