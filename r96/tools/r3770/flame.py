# Dots 가 그린 혼불(SW-2D-R3770, soul-fire-a/b.png, 8×2 × 512)을 보스의 빛깔로 옮긴다: python flame.py <원본 폴더> [이름…] → /tmp/r3770/<이름>_f.npy, 그다음 fx.py 로 묶는다.
# 그림의 밝기(먹 테두리 → 깊은 빛 → 가운데 → 가장 뜨거운 빛)만 빛깔표에 얹고 결과 붓질은 그대로 둔다. 먹 연기는 빛깔을 띠지 않는다. 이름마다 두 벌 가운데 하나를 골라 폭·키·휘는 정도를 달리한다
import numpy as np, sys, re, os
from PIL import Image
from scipy.ndimage import map_coordinates as mc
here=os.path.dirname(os.path.abspath(__file__)); src=open(here+'/soul.py').read(); PAL=eval(re.search(r"INK,DEEP,MID,HOT=(\{.*?\})\[name\]",src,re.S).group(1)); N=512; O=256
#        벌 폭   키   휨  씨
SHAPE={'soul':('a',1.0,1.0,0,0),'violet':('b',.86,1.10,.020,1),'marsh':('b',1.10,.92,.045,2),'blood':('a',1.16,.90,.018,3),'amber':('a',1.04,1.04,.012,4),'abyss':('b',1.18,1.06,.026,5),'ward':('b',.78,1.12,.006,6),'grace':('a',1.12,1.0,.030,7),'moon':('b',.96,1.08,.012,8),'visage':('a',1.08,.98,.040,9),'sea':('b',1.14,1.0,.034,10),'mold':('a',1.14,.90,.036,11),'venom':('b',.84,1.12,.050,12),'flesh':('b',1.20,.94,.030,13),'bone':('b',.92,1.06,.030,15),'rose':('a',.96,1.08,.024,14)}
KEEP={'soul'}                                                # 첫 보스는 원화의 푸른 빛 그대로
def build(name,sheets):
    v,sx,sy,wig,k=SHAPE[name]; S=sheets[v]; ink,deep,mid,hot=[np.array(c,np.float32) for c in PAL[name]]; out=[]
    y,x=np.mgrid[0:N,0:N].astype(np.float32); FY=461.
    for i in range(16):
        f=S[i//8*N:i//8*N+N,i%8*N:i%8*N+N].astype(np.float32)/255; p=f.copy(); p[...,:3]*=p[...,3:]
        h=(FY-y)/N; bend=wig*N*np.sin(h*7.5+k*1.7-i*.22)*np.clip(h*3,0,1); X=256+(x-256-bend)/sx; Y=FY+(y-FY)/sy; p=np.dstack([mc(p[...,c],[Y,X],order=1,mode='constant') for c in range(4)])
        p=p.reshape(O,2,O,2,4).mean((1,3)); a=p[...,3:]; c=p[...,:3]/np.maximum(a,1e-3)
        if name not in KEEP:
            t=np.clip(c@np.array([.18,.34,.48],np.float32),0,1); sat=(c.max(-1)-c.min(-1)); fire=np.clip((sat-.10)/.22,0,1); t=np.clip((t-.05)/.80,0,1)**1.12; q=np.interp(t,[0,.27,.66,1],[0,1,2,3])[...,None]
            ramp=np.where(q<1,ink+(deep-ink)*q,np.where(q<2,deep+(mid-deep)*(q-1),mid+(hot-mid)*(q-2))); g=c.mean(-1,keepdims=True); smoke=g*(.72+.28*mid/mid.max())*.85; c=smoke+(ramp-smoke)*np.maximum(fire[...,None],np.clip((t[...,None]-.75)*4,0,1)*(sat[...,None]>.03))
        if name=='visage':                                # 흰 바닥에서 갈리게 밑동은 검붉게
            w=np.clip((np.arange(O)[:,None,None]/O-.52)/.34,0,1)*.78; c=c*(1-w)+c.mean(-1,keepdims=True)*np.array([1.10,.30,.32],np.float32)*w
        edge=np.clip(np.minimum.reduce([np.arange(O)[None].repeat(O,0),O-1-np.arange(O)[None].repeat(O,0),np.arange(O)[:,None].repeat(O,1)])/7.,0,1)[...,None]   # 칸 가장자리에서 잘려 보이지 않게
        out.append((np.clip(np.dstack([c,a*edge]),0,1)*255+.5).astype(np.uint8))
    return np.stack(out)
if __name__=='__main__':
    d=sys.argv[1]; sheets={k:np.asarray(Image.open('%s/soul-fire-%s.png'%(d,k)).convert('RGBA')) for k in 'ab'}
    for n in sys.argv[2:] or [*SHAPE,'dust']:
        if n=='dust':                                     # 돌먼지(dust-burst.png)는 빛깔을 바꾸지 않고 크기만 줄인다
            q=np.asarray(Image.open('%s/dust-burst.png'%d).convert('RGBA')).astype(np.float32)/255; q[...,:3]*=q[...,3:]; o=[q[i//8*N:i//8*N+N,i%8*N:i%8*N+N].reshape(O,2,O,2,4).mean((1,3)) for i in range(16)]; np.save('/tmp/r3770/dust_f.npy',np.stack([(np.clip(np.dstack([c[...,:3]/np.maximum(c[...,3:],1e-3),c[...,3]]),0,1)*255+.5).astype(np.uint8) for c in o])); print(n); continue
        np.save('/tmp/r3770/%s_f.npy'%n,build(n,sheets)); print(n)
