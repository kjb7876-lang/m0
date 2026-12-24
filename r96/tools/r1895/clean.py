"""clean.py : 원화에 남은 흰 바탕 찌꺼기 지우기. 2D 시트 가운데 흰 바탕에서 오려 낸 판은 틈새(지팡이와 몸 사이, 고리 안, 자락 사이)에 밝은 회색이 남아 있다.
dehalo(im, keep=[다각형…], seed=[(x,y)…]) : 투명한 곳에서 이어진 밝은 무채색을 지우고, 그 둘레 두세 점은 흰색이 섞인 만큼 덜어 내어 제 색으로 되돌린다"""
import math
import numpy as np,cv2
def poly(P,sh):
    m=np.zeros(sh,np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*8).astype(np.int32)],255,cv2.LINE_AA,3);return m/255.
def dehalo(im,keep=(),seed=(),lo=128,ch=20,white=214.,rim=5,near=150,box=None):
    im=im.copy();c=im[...,:3];al=im[...,3];mn=c.min(-1);mx=c.max(-1);sat=mx-mn;H,W=al.shape
    g=cv2.GaussianBlur(mn,(0,0),1.);light=(mn>lo)&(sat<ch)&(al>8)
    for P in keep:light&=poly(P,(H,W))<.5
    if box is not None:q=np.zeros((H,W),bool);q[box[1]:box[3],box[0]:box[2]]=True;light&=q
    out=(al<=60)
    # 투명한 곳에 닿은 밝은 덩어리만 지운다(갑옷의 밝은 면은 먹선으로 막혀 있다). seed 는 막힌 틈의 한 점
    n,L=cv2.connectedComponents(light.astype(np.uint8),connectivity=4);t=np.zeros(n,bool);e=cv2.dilate(out.astype(np.uint8),np.ones((3,3),np.uint8))>0;t[np.unique(L[e&light])]=True;t[0]=False
    for x,y in seed:
        k=L[max(y-4,0):y+5,max(x-4,0):x+5];k=k[k>0]
        if len(k):t[np.bincount(k).argmax()]=True
    M=t[L];bad=M.astype(np.uint8)
    # 둘레: 흰색이 섞인 만큼 알파를 덜고 색을 되돌린다
    D=cv2.distanceTransform(1-bad,cv2.DIST_L2,5);ring=(D>0)&(D<=rim)&(al>8)
    for P in keep:ring&=poly(P,(H,W))<.5
    k9=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*rim+3,2*rim+3));safe=(~M)&(D>rim)&(al>200);src=np.where(safe[...,None],c,0).astype(np.float32);wt=safe.astype(np.float32);s=rim*.8
    f=cv2.GaussianBlur(src,(0,0),s);w=cv2.GaussianBlur(wt,(0,0),s);F=f/np.maximum(w,1e-4)[...,None];ok=w>.004
    lf=F@np.array([.30,.59,.11],np.float32);lc=c@np.array([.30,.59,.11],np.float32);mix=np.clip((lc-lf-8)/np.maximum(white-lf,20),0,1)*np.clip(1-(sat-26)/40,0,1);mix=np.where(ring&ok,mix,0)
    a2=al*(1-mix);un=np.clip((c-white*mix[...,None])/np.maximum(1-mix,.25)[...,None],0,255);c2=np.where((ring&ok)[...,None],un,c);a2[M]=0
    im[...,:3]=c2;im[...,3]=a2;return im,M
def plug(im,zones,lo=120,ch=34,grow=2):
    """옷자락 틈으로 비친 흰 바탕(가는 흰 줄)을 둘레의 옷 빛깔로 메운다. zones: 살필 다각형"""
    c=im[...,:3];mn=c.min(-1);sat=c.max(-1)-mn;H,W=mn.shape;z=np.zeros((H,W),bool)
    for P in zones:z|=poly(P,(H,W))>.5
    m=(z&(mn>lo)&(sat<ch)&(im[...,3]>8)).astype(np.uint8);m=cv2.dilate(m,np.ones((2*grow+1,)*2,np.uint8))*z.astype(np.uint8);o=im.copy();o[...,:3]=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),m,4,cv2.INPAINT_TELEA);return o,m
def links(im,p,q,n,size=(3.4,4.6),col=((58,44,30),(150,118,72),(214,186,132))):
    """끊기거나 흐린 사슬을 고리 n 개로 다시 그려 잇는다(네 배로 그려 줄임)"""
    H,W=im.shape[:2];x0,y0=int(min(p[0],q[0])-14),int(min(p[1],q[1])-14);x1,y1=int(max(p[0],q[0])+15),int(max(p[1],q[1])+15);k=6;L=np.zeros(((y1-y0)*k,(x1-x0)*k,4),np.uint8);t=np.array(q,float)-np.array(p,float);ang=math.degrees(math.atan2(t[1],t[0]))+90
    for i in range(n):
        c=np.array(p,float)+t*(i+.5)/n;cc=(int((c[0]-x0)*k),int((c[1]-y0)*k));a=np.linalg.norm(t)/n*.68;b=(size[0] if i%2 else size[0]*.45)*.5
        cv2.ellipse(L,cc,(int((b+1.1)*k),int((a+.9)*k)),ang,0,360,(*col[0],255),-1,cv2.LINE_AA);cv2.ellipse(L,cc,(int(b*k),int(a*k)),ang,0,360,(*col[1],255),-1,cv2.LINE_AA)
        if i%2:cv2.ellipse(L,cc,(int(b*.42*k),int(a*.55*k)),ang,0,360,(*col[0],255),-1,cv2.LINE_AA)
        cv2.ellipse(L,(cc[0]-int(.5*k),cc[1]-int(.6*k)),(max(int(b*.30*k),1),max(int(a*.34*k),1)),ang,0,360,(*col[2],255),-1,cv2.LINE_AA)
    L=L.astype(np.float32);P=cv2.resize(np.dstack([L[...,:3]*L[...,3:]/255,L[...,3]]),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);o=im.copy();r=o[y0:y1,x0:x1];al=r[...,3:]/255;pa=P[...,3:]/255;A=pa+al*(1-pa);r[...,:3]=np.where(A>1e-3,(P[...,:3]+r[...,:3]*al*(1-pa))/np.maximum(A,1e-3),r[...,:3]);r[...,3]=A[...,0]*255;return o
def glass(im,c,r,tex,a=.94,rot=0.,crystal=None):
    """고리 안에 달 유리를 깐다: 비었거나 흰 자리만 채우고 고리·수정의 선은 위에 남긴다. tex: 정사각 RGB"""
    H,W=im.shape[:2];y,x=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot(x-c[0],y-c[1]);k=np.clip(r-d+.5,0,1)[...,None]*a;t=math.radians(rot);u=(x-c[0])/r;v=(y-c[1])/r;n=tex.shape[0];tx=(u*math.cos(t)-v*math.sin(t))*.5+.5;ty=(u*math.sin(t)+v*math.cos(t))*.5+.5
    T=cv2.remap(tex.astype(np.float32),(tx*(n-1)).astype(np.float32),(ty*(n-1)).astype(np.float32),cv2.INTER_AREA if n>3*r else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);T=T*(1-.42*np.clip((d/r-.72)/.28,0,1)[...,None])   # 테 쪽은 그늘
    al=im[...,3:]/255.;A=al+k*(1-al);o=im.copy();o[...,:3]=np.where(A>1e-3,(im[...,:3]*al+T*k*(1-al))/np.maximum(A,1e-3),im[...,:3]);o[...,3]=A[...,0]*255;return o
if __name__=='__main__':
    import sys;sys.path.insert(0,'/tmp/bk')
    import prep
    from PIL import Image
    n,k,i,out=sys.argv[1:5];rev=int(sys.argv[5]) if len(sys.argv)>5 else None
    a=prep.cell(n,k,int(i),rev=rev).astype(np.float32);b,M=dehalo(a);bg=np.array((60,140,70),np.float32);S=lambda x:(x[...,:3]*x[...,3:]/255+bg*(1-x[...,3:]/255)).astype(np.uint8);m=np.repeat((M*255).astype(np.uint8)[...,None],3,2);Image.fromarray(np.concatenate([S(a),S(b),m],1)[150:950]).save(out,quality=90)
