# 폭풍 성벽(last301) 아래의 바다: 18×18칸이 이음매 없이 이어지는 너울. 물마루는 화면 가로로 눕고 거품은 물마루 뒤로 풀린다
import numpy as np,cv2,sys
N=1152;rs=np.random.RandomState(301);g=np.arange(N,dtype=np.float32)/N;x,y=np.meshgrid(g,g)
def noise(kx,ky,seed,o=5,rot=False):
    r=np.random.RandomState(seed);out=np.zeros((N,N),np.float32);s=0
    for i in range(o):
        X,Y=kx*2**i,ky*2**i;t=r.rand(Y,X).astype(np.float32);t=np.tile(t,(3,3));m=cv2.resize(t,(3*N,3*N),interpolation=cv2.INTER_CUBIC)[N:2*N,N:2*N];out+=m*.55**i;s+=.55**i
    return (out/s-.5)*1.9+.5
# 되풀이가 정수인 파도 여럿을 겹치고, 잡음으로 앞줄을 흐트러뜨린다(바탕 좌표를 흔들어도 이음매는 남지 않는다)
wx=(noise(5,5,1)-.5)*.13;wy=(noise(5,5,2)-.5)*.13;X,Y=x+wx,y+wy;tp=2*np.pi
def wave(a,b,p,s): t=.5+.5*np.cos(tp*(a*X+b*Y)+p);return 1-(1-t**s)
H=.46*wave(5,5,.4,2.8)+.28*wave(7,4,2.1,2.4)+.26*wave(4,8,4.0,2.4)+.13*wave(13,10,1.2,1.6)+.10*wave(9,15,3.1,1.6);H=H/H.max()+.10*(noise(44,44,5,4)-.5);H=(H-H.min())/(H.max()-H.min())
G=lambda m,s:cv2.GaussianBlur(np.tile(m,(3,3))[N-96:2*N+96,N-96:2*N+96],(0,0),s)[96:-96,96:-96]
d=1.6;gx=np.roll(H,-2,1)-np.roll(H,2,1);gy=np.roll(H,-2,0)-np.roll(H,2,0);lit=np.clip(.5-(gx+gy)*7,0,1)              # 화면 위쪽(-x-y)에서 든 빛
rgb=lambda c:np.array([(c>>16&255),(c>>8&255),(c&255)],np.float32)/255
v=np.clip(.08+.42*H**1.5+.42*(lit-.40),0,1)[...,None];c=rgb(0x0a121a)*(1-v)+rgb(0x3b5266)*v
fine=noise(80,80,9,3);lace=np.clip(1-np.abs(noise(26,26,11,3)-.5)/.085,0,1)
crest=np.clip((H-np.quantile(H,.87))/(np.quantile(H,.985)-np.quantile(H,.87)),0,1)*np.clip((noise(9,9,13)-.36)/.24,0,1)                           # 물마루에서만 부서진다
tail=np.maximum.reduce([np.roll(crest,(k,k),(0,1))*(1-k/36) for k in range(0,34,3)]);tail=G(tail,2.2)*lace*np.clip((fine-.32)/.3,0,1)             # 물마루 뒤로 흩어지는 거품 그물
f=np.clip(G(crest,.8)**1.3*np.clip((fine-.30)/.35,0,1)*.80+tail*.55,0,.74)[...,None];c=c*(1-f)+rgb(0xa9b9c4)*f
from PIL import Image
Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save('/home/user/m0/r96/runtime-text/assets/r1740/storm/p4-sea.webp',quality=84,method=6)
