"""잎 사이에 갇힌 바탕 안개(희뿌연 분홍빛 얼룩)와 밝게 번진 가장자리를 찾아 지운다"""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt,label as cc,binary_dilation,binary_opening,binary_closing,uniform_filter
def haze(a,L0=104,c0=21,s0=7.0,area=14):
    q=np.clip(a[...,:3],0,255).astype(np.uint8);lb=cv2.cvtColor(q,cv2.COLOR_RGB2LAB).astype(np.float32);L=lb[...,0];c=np.hypot(lb[...,1]-128,lb[...,2]-128);on=a[...,3]>90
    m=uniform_filter(L,5);sd=np.sqrt(np.maximum(uniform_filter(L*L,5)-m*m,0));d=edt(on)
    p=on&(L>L0)&(c<c0)&(sd<s0);p=binary_opening(p,iterations=1);p=binary_dilation(p,iterations=2)&on&(L>L0-12)&(c<c0+5)&(sd<s0*1.9)
    l,n=cc(p);
    if not n:return p
    z=np.bincount(l.ravel());z[0]=0;near=np.zeros(n+1,bool);near[np.unique(l[(d<4)|((a[...,3]<246)&on)])]=1;near[0]=0
    return np.isin(l,np.where((z>=area)&near)[0])
if __name__=='__main__':
    from PIL import Image
    T=[]
    for v,b in(('S',(230,300,640,800)),('SR',(230,300,640,800)),('SA',(60,380,560,880)),('B',(300,300,700,860)),('F',(250,300,760,880)),('FA',(250,300,800,900)),('BA',(200,300,800,860))):
        a=np.asarray(Image.open(ART9+f'/_{v}.png')).astype(np.float32);h=haze(a);g=np.array([96,112,140.]);al=a[...,3:]/255;im=a[...,:3]*al+g*(1-al);im[h]=im[h]*.25+np.array([0,255,60])*.75;print(v,int(h.sum()));T.append(Image.fromarray(im.astype(np.uint8)).crop(b))
    H=560;T=[t.resize((int(t.width*H/t.height),H)) for t in T];W=[sum(t.width for t in T[:4]),sum(t.width for t in T[4:])];o=Image.new('RGB',(max(W),2*H));x=0
    for i,t in enumerate(T):
        if i==4:x=0
        o.paste(t,(x,H*(i>=4)));x+=t.width
    o.save(OUT9+'/_z.jpg',quality=90);print(o.size)
