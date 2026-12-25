"""원화 칸을 1024 한 장씩으로: 콘셉트는 그대로, 512 칸은 두 배로 키우며 또렷하게. 자(격자)를 그린 확인 그림도 만든다."""
import sys,os,glob,re
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
AR='/tmp/art';R1395='/home/user/m0/r96/runtime-text/assets/r1395'
def find(n,kind):
    """번호 n 의 kind(walk_side6 …, concept) 가운데 가장 높은 판"""
    L=glob.glob(f'{AR}/{n}/*_{kind}_r*.png') if kind!='concept' else glob.glob(f'{AR}/{n}/*concept_r*.png')
    if L:return max(L,key=lambda p:int(re.search(r'_r(\d+)\.png',p).group(1)))
    for d in glob.glob(f'{R1395}/{n}-*')+glob.glob(f'{R1395}/../r1377/{n}*'):   # 512 칸으로만 남은 그림
        f=f'{d}/{kind}.webp'
        if os.path.exists(f):return f
    raise FileNotFoundError((n,kind))
def cell(n,kind,i=None,size=None,rev=None):
    p=find(n,kind) if rev is None else glob.glob(f'{AR}/{n}/*_{kind}_r{rev}.png')[0]
    a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
    if i is None:return a.astype(np.uint8)
    size=size or (a.shape[0] if a.shape[0] in(384,768,1024) else 512)   # 불면귀 시트는 칸이 768(앞뒤 걷기 384), 세 방향 원화와 콘셉트는 1024
    if size==1024:return a[:,i*1024:(i+1)*1024].astype(np.uint8)   # 이미 큰 그림은 손대지 않는다
    a=a[:size,i*size:(i+1)*size];al=a[...,3:]/255;pm=np.dstack([a[...,:3]*al,a[...,3:]]);u=cv2.resize(pm,(1024,1024),interpolation=cv2.INTER_CUBIC);k=np.clip(u[...,3:]/255,1e-3,1);rgb=np.clip(u[...,:3]/k,0,255)
    g=cv2.GaussianBlur(rgb,(0,0),1.6);rgb=np.clip(rgb+.75*(rgb-g),0,255);A=np.clip((u[...,3:]-24)*255/207,0,255);return np.dstack([rgb,A]).astype(np.uint8)
def grid(a,title='',bg=(104,112,120),step=100,z=1.):
    al=a[...,3:]/255.;b=(a[...,:3]*al+np.array(bg)*(1-al)).astype(np.uint8);im=Image.fromarray(b)
    if z!=1:im=im.resize((int(im.width*z),int(im.height*z)),Image.LANCZOS)
    d=ImageDraw.Draw(im,'RGBA')
    for k in range(0,1024,step//2):
        c=(255,255,0,90) if k%step==0 else (255,255,255,34);d.line([(k*z,0),(k*z,im.height)],fill=c);d.line([(0,k*z),(im.width,k*z)],fill=c)
    for k in range(0,1024,step):
        for y in (0,im.height//2,im.height-12):d.text((k*z+2,y),str(k),fill=(255,255,0,255))
        for x in (0,im.width//2,im.width-24):d.text((x,k*z+1),str(k),fill=(0,255,255,255))
    d.text((40,14),title,fill=(255,120,120,255));return im
def sheet(L,out,cols=2,z=1.,step=100):
    T=[grid(a,t,step=step,z=z) for t,a in L];w,h=T[0].size;r=(len(T)+cols-1)//cols;o=Image.new('RGB',(w*cols,h*r))
    for i,t in enumerate(T):o.paste(t,(i%cols*w,i//cols*h))
    o.save(out,quality=88);return o.size
if __name__=='__main__':
    n=sys.argv[1];out=sys.argv[2];L=[]
    for q in sys.argv[3:]:
        if q=='c':L.append(('concept',cell(n,'concept')));continue
        k,i=q.rsplit(':',1);k={'as':'atk_side6','ad':'atk_down6','au':'atk_up6','ws':'walk_side6','wd':'walk_down4','wu':'walk_up4'}.get(k,k);L.append((f'{k}[{i}]',cell(n,k,int(i))))
    print(sheet(L,out))
