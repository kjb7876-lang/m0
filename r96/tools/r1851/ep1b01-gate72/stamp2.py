# 방향마다(옆·앞·뒤) 고리 자리가 조금 달라 따로 뽑는다 → 원화 이름마다 가림막 1024
import sys,glob,numpy as np,cv2
from PIL import Image
from scipy.ndimage import label,binary_closing,binary_dilation,binary_fill_holes
z=np.load('/tmp/b2/16/stamp.npz');SH=dict(zip(z['names'],z['shift']));A={}
for s,n in (('walk_side6',6),('walk_down4',4),('walk_up4',4),('atk_side6',6),('atk_down6',6),('atk_up6',6)):
    f=sorted(glob.glob(f'/tmp/a2/SW-2D-R1395_004_{s}*.png'))[-1];a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32);C=a.shape[1]//512
    for i in range(n):c=a[(i//C)*512:(i//C)*512+512,(i%C)*512:(i%C)*512+512];A[f'{s}:{i}']=np.dstack([c[...,:3]*c[...,3:]/255,c[...,3]])
G={g:[k for k in A if g in k] for g in ('side','down','up4')};G['up']=[k for k in A if '_up' in k];del G['up4'];O={}
for g,K in G.items():
    r=SH[K[0]];B=np.stack([np.roll(A[k],(SH[k][1]-r[1],SH[k][0]-r[0]),(0,1)) for k in K]);m=np.median(B,0);d=np.abs(B-m).max(-1);q=((d<26).mean(0)>=.7)&(m[...,3]>30)
    yy,xx=np.mgrid[0:512,0:512];q&=~((np.abs(xx-256)<(70 if g!='side' else 76))&(yy<446)&(yy>100));q=binary_closing(q,np.ones((5,5)));l,n=label(q);c=np.bincount(l.ravel());c[0]=0;q=np.isin(l,np.where(c>70)[0]);q=binary_fill_holes(binary_closing(q,np.ones((5,5))));
    # 인장 렌즈 자리(1024 자리)를 넉넉히 덮은 곳만 인정하고, 옷자락과 겹치는 아래 셋은 렌즈 꼴로 직접 그린다
    D={'side':0,'down':-12,'up':-12}[g]
    def lens(a,b,w,k=1.):
        a,b=np.array(a,float),np.array(b,float);c=(a+b)/2;u=(b-a)/2;h=np.hypot(*u);u=u/h;v=np.array([-u[1],u[0]]);t=np.linspace(-1,1,25);e=h*k;W=(w*k)*(1-t*t)**.62;return np.vstack([c+u*e*t[:,None]+v*W[:,None],(c+u*e*t[:,None]-v*W[:,None])[::-1]])
    m0=np.zeros((512,512),np.uint8);R0=[((430,148),(388,196)),((372,192),(333,250)),((322,243),(286,297)),((270,295),(250,358)),((226,360),(220,445)),((194,446),(196,540)),((204,550),(205,625)),((226,628),(230,710)),((592,148),(632,196)),((648,192),(688,248)),((702,242),(732,297)),((745,295),(776,357)),((787,360),(810,432)),((822,445),(830,542)),((806,550),(812,628)),((785,628),(778,708)),((747,712),(722,790))]
    for a,b in R0:cv2.fillPoly(m0,[np.round(lens((a[0]+D,a[1]),(b[0]+D,b[1]),30,1.35)*8).astype(np.int32)],1,shift=4)
    q&=m0>0;m1=np.zeros((512,512),np.uint8)
    for a,b,w in (((400,895),(427,946),13),((508,903),(508,976),25),((592,896),(573,946),12))+(tuple((a,b,13) for a,b in R0[8:11])+(((372,192),(333,250),13),) if g=='side' else ()):cv2.fillPoly(m1,[np.round(lens(a,b,w,1.05)*8).astype(np.int32)],1,shift=4)
    q=binary_dilation(q|(m1>0),iterations=1);print(g,label(q)[1],q.sum());O[g]=(q,r)
M={}
for k in A:
    g='side' if 'side' in k else 'down' if 'down' in k else 'up';q,r=O[g];M[k]=np.roll(q,(-(SH[k][1]-r[1]),-(SH[k][0]-r[0])),(0,1))
np.savez_compressed('/tmp/b2/16/ring.npz',**{k.replace(':','_'):v for k,v in M.items()})
T=[]
for k in ('atk_side6:1','atk_side6:4','walk_side6:5','walk_side6:4','walk_down4:0','atk_down6:4','walk_up4:0','atk_up6:4'):
    a=A[k];b=a[...,:3]+115*(1-a[...,3:]/255);q=M[k];b[q]=b[q]*.4+np.array([255,60,60])*.6;T.append(b)
Image.fromarray(np.vstack([np.hstack(T[:4]),np.hstack(T[4:])]).clip(0,255).astype(np.uint8)).save('/tmp/b2/look/ring.jpg',quality=88)
