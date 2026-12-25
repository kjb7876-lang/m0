"""첫 번째 나팔 원화 손질: 칸을 떼고, 줄이 어긋나 아래 칸으로 넘어간 두건을 제자리에 잇고, 부스러기를 지운다. → OUT/raw/<이름>.png (512 칸 좌표 그대로)"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import numpy as np,shutil
from paths952 import OUT,ART,SRC,HERE
from PIL import Image
from scipy import ndimage as ni
D=os.path.abspath(SRC)+'/';CA=os.path.join(HERE,'../../runtime-text/assets/r1464/s14-first-trumpet/cast/atk_side6.webp');os.makedirs(OUT+'/raw',exist_ok=True);shutil.copyfile(D+'concept.png',ART+'/S.png')
def cell(f,i):return np.asarray(Image.open(f if f[0]=='/' else D+f).convert('RGBA').crop((i*512,0,i*512+512,512))).astype(np.float32).copy()
def comps(a,t=20):l,n=ni.label(a[...,3]>t,np.ones((3,3)));z=np.bincount(l.ravel());z[0]=0;return l,z
def main_only(a,keep=.02,dil=2):
    """가장 큰 덩어리(와 거기 바로 붙은 것)만 남긴다"""
    l,z=comps(a);m=l==z.argmax();m=ni.binary_dilation(m,iterations=dil);o=a.copy();o[~m]=0;return o
def strip(a):
    """칸 아래에 넘어온 다음 줄의 윗부분"""
    l,z=comps(a);b=z.argmax();ys=np.where((l==b).any(1))[0];rows=np.where((a[...,3]>120).any(1))[0];yb=rows.max();o=a.copy();o[l==b]=0;o[:ys.min()]=0
    lo=[];
    for k in np.nonzero(z)[0]:
        if k==b:continue
        y=np.where((l==k).any(1))[0]
        if y.max()<yb-2:lo.append(k)
    for k in lo:o[l==k]=0
    return o,yb
def stitch(top,body,name):
    s,yb=strip(top);b=main_only(body);al=b[...,3]>120;yt=np.where(al.any(1))[0].min();best=None
    # 잘린 두 줄의 색과 알파가 가장 잘 맞는 가로·세로 자리
    for ov in range(-1,4):
        for dx in range(-70,71):
            e=0;n=0
            for k in range(2):
                r=np.roll(s[yb-2-k],dx,0);q=b[yt+2+k-0];m=(r[:,3]>120)|(q[:,3]>120);e+=np.abs(r[m]-q[m]).mean(-1).sum()+90*((r[:,3]>120)^(q[:,3]>120)).sum();n+=m.sum()
            e/=max(n,1)
            if best is None or e<best[0]:best=(e,dx)
        break
    dx=best[1];best=None
    for dy in range(-6,7):   # 세로 이음: 겹치는 줄에서 가장 덜 튀는 자리
        off=yt-yb-1+dy;S=np.zeros_like(s);ys=np.arange(512);src=ys-off;ok=(src>=0)&(src<512);S[ok]=np.roll(s,dx,1)[src[ok]];r0=S[yt+dy-2] if dy<=0 else S[yt-2];q0=b[yt+1];m=(r0[:,3]>120)&(q0[:,3]>120);e=np.abs(r0[m,:3]-q0[m,:3]).mean() if m.any() else 1e9
        if best is None or e<best[0]:best=(e,dy,off)
    dy=0;off=yt-yb-1+1;S=np.zeros_like(s);ys=np.arange(512);src=ys-off;ok=(src>=0)&(src<512);S[ok]=np.roll(s,dx,1)[src[ok]]
    o=b.copy();cut=yt+1;k=np.clip((cut+.5-ys)/1.5+.5,0,1)[:,None,None];A=S[...,3:]*k;B=b[...,3:]*(1-k)
    o[:cut]=S[:cut]*1.;o[cut:]=b[cut:]
    y0,y1=cut-4,cut+3      # 잘리며 옅어진 줄은 위아래 성한 줄을 이어 메운다
    for y in range(y0+1,y1):t=(y-y0)/(y1-y0);A0,A1=o[y0,:,3:],o[y1,:,3:];w=A0*(1-t)+A1*t;c=(o[y0,:,:3]*A0*(1-t)+o[y1,:,:3]*A1*t)/np.maximum(w,1);k=np.clip((o[y,:,3:]-w*.0)/255,0,1);keep=(o[y,:,3:]>=250);o[y]=np.where(keep,o[y],np.concatenate([c,w],1))
    print(name,'이음 dx',dx,'윗줄',yt,'아랫줄',yb,best[:2]);return main_only(o)
def taper(a,L=16):
    """칸 끝에서 뚝 잘린 천 자락을 뾰족하게 오므린다"""
    a=a.copy();x0=np.where((a[...,3]>60).any(0))[0].min()
    for x in range(x0,x0+L):
        l,n=ni.label(a[:,x,3]>40);k=((x-x0+.6)/L)**.62
        for i in range(1,n+1):
            y=np.where(l==i)[0];c=y.mean();h=(y.max()-y.min()+1)/2
            if h<1.2:continue
            m=np.clip(h*k-np.abs(y-c)+.5,0,1);a[y,x,3]*=m
    return main_only(a)
R={}
R['SA']=main_only(cell('atk_side6.png',2));R['SB']=main_only(cell(CA,3));R['SC']=main_only(cell(CA,1));R['SL']=main_only(cell(CA,2));R['SD']=main_only(cell('death_side6.png',1));R['SH']=main_only(cell('hit_side3.png',0))
R['F']=stitch(cell('atk_up6.png',1),cell('atk_down6.png',1),'F');R['FA']=stitch(cell('atk_up6.png',2),cell('atk_down6.png',2),'FA')
R['B']=stitch(cell('atk_side6.png',1),cell('atk_up6.png',1),'B');R['BA']=stitch(cell('atk_side6.png',2),cell('atk_up6.png',2),'BA')
for n in ('SA','FA','BA'):R[n]=taper(R[n])
for n,a in R.items():
    ys,xs=np.where(a[...,3]>60);print(n,(xs.min(),ys.min(),xs.max(),ys.max()));Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+f'/raw/{n}.png')
