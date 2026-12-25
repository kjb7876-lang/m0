"""prep.py 순서번호 : 원화를 자세마다 1024 한 장으로(/tmp/b2/<번호>/art). 큰 그림이 있으면 S 는 그것, 나머지는 512 칸을 두 배로 키운다.
빛깔은 게임에 나오는 2D 그림(webp)의 같은 칸에 맞춘다: 심사에서 자주 깎이는 '원화보다 어둡다'를 처음부터 막는다."""
import sys,glob,os,json;sys.path[:0]=['/tmp/b2/lib']
from boss import *
from PIL import Image
import numpy as np,cv2
def up(im):
    a=np.asarray(im.convert('RGBA')).astype(np.float32);al=a[...,3:]/255;pm=np.dstack([a[...,:3]*al,a[...,3:]]);u=cv2.resize(pm,(1024,1024),interpolation=cv2.INTER_CUBIC);k=np.clip(u[...,3:]/255,1e-3,1);rgb=np.clip(u[...,:3]/k,0,255);g=cv2.GaussianBlur(rgb,(0,0),1.6);rgb=np.clip(rgb+.75*(rgb-g),0,255);A=np.clip((u[...,3:]-24)*255/207,0,255);return np.dstack([rgb,A]).astype(np.uint8)
def lab(a):return cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
def match(a,ref):
    """a 의 밝기·색의 평균과 폭을 ref(게임 2D 칸)에 맞춘다. 먹선(아주 어두운 곳)은 그대로"""
    m=a[...,3]>200;r=ref[...,3]>200;A=lab(a);Bq=lab(ref);x,y=A[m],Bq[r]
    if min(len(x),len(y))<500:return a,None
    qs=np.linspace(2,98,33);o=A.copy();s=[]
    for i in range(3):
        p,q=np.percentile(x[:,i],qs),np.percentile(y[:,i],qs);d=np.interp(A[...,i],p,q-p);d=np.clip(d,-26,26);o[...,i]=A[...,i]+d;s.append((float(x[:,i].mean()),float(y[:,i].mean())))
    b=a.copy();b[...,:3]=cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);return b,s
def src(c,name,s,i):
    f=sorted(glob.glob(f'/tmp/a2/SW-2D-R1395_{c}_{s}_r*.png'));g=Image.open(f'{RT}{c}-{name}/{s}.webp').convert('RGBA').crop((i*512,0,i*512+512,512));return (Image.open(f[-1]).convert('RGBA').crop((i*512,0,i*512+512,512)) if f else None),g
def run(n,cells,concept=True):
    c,name=B[n];o=f'/tmp/b2/{n}/art';os.makedirs(o,exist_ok=True);rep={}
    if concept:
        f=glob.glob(f'/tmp/a2/SW-2D-R1395_{c}_{name}*_concept_r*.png');a=np.asarray(Image.open(sorted(f)[-1]).convert('RGBA'));_,g=src(c,name,*concept) if isinstance(concept,tuple) else src(c,name,'atk_side6',0);b,s=match(a,np.asarray(g));Image.fromarray(b).save(f'{o}/S.png');rep['S']=s
    for v,(s,i) in cells.items():
        p,g=src(c,name,s,i);a=up(p if p is not None else g);q=None
        if p is not None:a,q=match(a,up(g))
        Image.fromarray(a).save(f'{o}/{v}.png');rep[v]=q
    for v,q in rep.items():print(v,' '.join(f'{x:.0f}→{y:.0f}' for x,y in q) if q else 'webp 그대로')
