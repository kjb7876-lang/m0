# 9칸짜리 바깥 바닥: 이어지는 4.5칸 그림 한 장(A)과 그것을 뒤집고 밀어 둔 짝(B)을 9칸 주기의 얼룩 가면으로 섞는다 → 같은 웅덩이·풀덤불이 줄지어 되풀이되지 않는다. 쓰기: python3 g_wide.py p4-g-sand …
import sys,numpy as np
sys.path.insert(0,'/tmp/w/r17')
from PIL import Image
from g_tile import fbmw
D='/tmp/w/bl/decal/'
def wide(n,N=1152,seed=0):
    im=Image.open(D+n+'.webp').convert('RGB').resize((N//2,N//2),Image.LANCZOS);a=np.asarray(im,np.float32)/255;
    if n.endswith('yard'):# 넓은 그늘은 가면에 잘려 자국이 남으므로 먼저 편다
        import cv2;p=h2=N//4;L=np.pad(a.mean(2),((p,p),(p,p)),mode='wrap');L=cv2.GaussianBlur(L,(0,0),N*.05)[p:-p,p:-p];a=np.clip(a*((L.mean()/L)**.85)[...,None],0,1)
    A=np.tile(a,(2,2,1))
    h=N//2;V=[np.roll(a[:,::-1],(int(h*.37),int(h*.21)),(0,1)),np.roll(a[::-1],(int(h*.62),int(h*.55)),(0,1)),np.roll(a[::-1,::-1],(int(h*.18),int(h*.71)),(0,1))]
    o=A
    for i,v in enumerate(V):
        f=fbmw(2.2,900+seed*7+i,4,n=N);fine=fbmw(26,950+seed*7+i,3,n=N);k=np.clip((f+(fine-.5)*.16-(.56+.02*i))/.05,0,1);k=k*k*(3-2*k);o=o*(1-k[...,None])+np.tile(v,(2,2,1))*k[...,None]
    Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(D+n+'.webp',quality=76,method=6);print(n,o.shape)
if __name__=='__main__':
    for i,n in enumerate(sys.argv[1:]):wide(n,seed=i)
