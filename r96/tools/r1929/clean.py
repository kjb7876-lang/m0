"""원화 다듬기: 열린 칸 둘레의 뾰족한 빛 테(이펙트)를 떼고, 바위 둘레에 묻은 주황 찌꺼기를 바깥에서부터 깎아 낸다. art0(뜬 그대로) → art(깨끗한 것)"""
import sys;sys.path[:0]=['/tmp/pup']
from gcut import *
from scipy.ndimage import binary_dilation as bd,binary_opening as bo,binary_fill_holes as bf
D='/tmp/b76/'
OFF=dict(S=(330,247),SA=(189,164),F=(235,248),FA=(71,183),B=(256,249),BA=(76,156))      # 자른 그림의 왼쪽 위(씨앗·관절은 모두 자른 그림의 칸으로 적는다)
# 눈의 주황 테는 진짜 몸이라 깎지 않는다(자른 그림 칸, 다각형)
EYE=dict(S=[[(540,270),(630,270),(630,640),(556,612),(545,470)]],SA=[[(640,380),(775,380),(778,560),(730,690),(660,690)]])
DEP=dict(S=16,F=16,B=16,SA=26,FA=26,BA=26)
disk=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<r+.3
def go(v):
    a=load(D+f'art0/{v}.png');A=a[...,3];l,n=cc(A>180);z=np.bincount(l.ravel());z[0]=0;m=l==z.argmax();m=bf(m) if v in('S','F','B') else m
    c=a[...,:3];r,g,b=c[...,0],c[...,1],c[...,2];O=((r-b>95)&(r>125)&(r-g>38))|((r>185)&(b<90)&(r-g>30));O=cv2.morphologyEx(O.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0
    pr=np.zeros(m.shape,bool);ox,oy=OFF[v]
    for P in EYE.get(v,()):q=np.zeros(m.shape,np.uint8);cv2.fillPoly(q,[np.array(P,np.int32)+[ox,oy]],1);pr|=q>0
    BT=dict(S=730,F=735,B=730,SA=805,FA=812,BA=808)[v];pr[oy+BT:]=True      # 받침 돌에는 빛 테가 없다: 깎지 않는다
    X0,Y0,X1,Y1=dict(F=(390,0,425,40),FA=(555,60,590,110),BA=(585,65,625,120)).get(v,(0,0,1,1));pr[oy+Y0:oy+Y1,ox+X0:ox+X1]=True      # 꼭대기까지 이어진 회로 줄
    out=~m;F=out.copy()
    for i in range(DEP[v]):F=F|(bd(F,np.ones((3,3)))&(O|(A<150))&~pr)
    k=m&~F;k=bo(k,disk(5))|(k&pr);P9=np.pad(k,20);k=(cv2.morphologyEx(P9.astype(np.uint8),cv2.MORPH_CLOSE,disk(9).astype(np.uint8))[20:-20,20:-20]>0)&m;l,n=cc(k);z=np.bincount(l.ravel());z[0]=0;k=l==z.argmax();s=gaussian_filter(k.astype(np.float32),2.2);k=np.clip((s-.5)*3.2+.5,0,1);k=np.where(pr,np.maximum(k,(m&pr)*1.),k)
    # 깎인 둘레에 남은 주황 물은 바위 빛으로 눌러 준다
    e=edt(k>.5);w=np.clip(1-(e-2)/7,0,1)*(~pr)*O;L=c.mean(-1,keepdims=True);t=np.minimum(L,70)*np.array([1.12,.98,.86],np.float32);a[...,:3]=c*(1-.85*w[...,None])+t*.85*w[...,None]
    a[...,3]=np.minimum(255,A*1.3)*k;a[...,3][a[...,3]<20]=0;a[...,:3]=bleed(np.dstack([a[...,:3],np.where(k>.9,255,0)]))[...,:3]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA');im.save(D+f'art/{v}.png',compress_level=1);o=Image.new('RGB',im.size,(116,122,134));o.paste(im,(0,0),im);w,h={'S':(640,900),'SA':(960,970),'F':(820,900),'FA':(1140,965),'B':(780,900),'BA':(1130,970)}[v];o.crop((ox,oy,ox+w,oy+h)).save(D+f'v/a_{v}.jpg',quality=92);print(v,int(m.sum()),int((k>.5).sum()))
if __name__=='__main__':
    for v in sys.argv[1:] or OFF:go(v)
