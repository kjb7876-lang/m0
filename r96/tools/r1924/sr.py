"""512 칸 원화를 2.5배로 키우며 결을 되살린다: 같은 디자인의 큰 원화(concept 1024)를 본보기로, 흐린 조각과 닮은 자리를 찾아 그 자리의 가는 결만 옮겨 온다(본보기 초해상).
sr.py [보기 …] : src.json 의 칸 → art/{보기}.png. S 는 큰 원화 그대로 두고 밝기 분포만 시트(게임에 쓰이는 그림)에 맞춘다."""
import sys,json,os,time;sys.path[:0]=['/tmp/b','/tmp/my']
import numpy as np,cv2
from PIL import Image
from scipy.spatial import cKDTree
from up import bleed
from scipy.ndimage import distance_transform_edt as edt
D='/tmp/b71';LW=np.array([.3,.59,.11],np.float32);K=2.5
def lum(a):return a[...,:3]@LW
def cell(q):
    im=Image.open(__import__('os').path.join(__import__('os').environ.get('SW_ART',''),q[0])).convert('RGBA');w=im.width/q[2];return np.asarray(im.crop((round(q[1]*w),0,round(q[1]*w+w),im.height))).astype(np.float32).copy()
def rs(x,wh,down=False):return cv2.resize(x,wh,interpolation=cv2.INTER_AREA if down else cv2.INTER_LANCZOS4)
def tone():
    """큰 원화를 게임 크기로 줄였을 때의 밝기 분포가 시트 첫 칸과 같아지는 밝기 표"""
    c=cell([D+'/src/concept.png',0,1]);s=cell([D+'/src/atk_side6.png',0,6]);t=c.copy();t[...,:3]*=t[...,3:]/255;w=int(round(1024*357/923));w=cv2.resize(t,(w,w),interpolation=cv2.INTER_AREA);w[...,:3]/=np.maximum(w[...,3:]/255,1e-3)
    P=[1,5,10,20,30,40,50,60,70,80,90,95,99];q=lambda a:np.percentile(lum(a[a[...,3]>200]),P);src=np.r_[0,q(w),255];dst=np.r_[0,q(s),255];return src,dst
def apply_tone(a,T,k=1.):
    L=lum(a);N=np.interp(L,*T);N=L+(N-L)*k;o=a.copy();o[...,:3]=np.clip(a[...,:3]*(N/np.maximum(L,1))[...,None]*np.array([1.012,.995,.985],np.float32),0,255);return o
def pat(L,ys,xs,r):
    H,W=L.shape;o=np.arange(-r,r+1);Y=np.clip(ys[:,None,None]+o[None,:,None],0,H-1);X=np.clip(xs[:,None,None]+o[None,None,:],0,W-1);return L[Y,X].reshape(len(ys),-1)
def exemplar(T,r=4,step=2):
    c=apply_tone(bleed(cell([D+'/src/concept.png',0,1])),T);z=892/923;n=int(round(1024*z/K)*K)
    F=[];G=[]
    for sc in(1.,.82):
        m=int(round(n*sc/10)*10);h=cv2.resize(c,(m,m),interpolation=cv2.INTER_AREA);lo=rs(rs(h[...,:3],(int(m/K),int(m/K)),True),(m,m));Lh,Ll=lum(h),lum(lo);al=h[...,3]
        for fx in(0,1):
            for ang in(0,28,-28):
                f=lambda x:x[:,::-1] if fx else x
                A,B,C=f(Lh),f(Ll),f(al)
                if ang:M=cv2.getRotationMatrix2D((m/2,m/2),ang,1.);A,B,C=[cv2.warpAffine(np.ascontiguousarray(q),M,(m,m),flags=cv2.INTER_CUBIC) for q in(A,B,C)]
                ys,xs=np.where(cv2.erode((C>240).astype(np.uint8),np.ones((3,3)))>0);k=((ys+xs*3)%(step*2+1)==0)|0 if step>1 else np.ones(len(ys),bool);k=k.astype(bool);ys,xs=ys[k],xs[k];p=pat(B,ys,xs,r);hi=pat(A-B,ys,xs,2);mu=p.mean(1,keepdims=True);sd=p.std(1,keepdims=True)+7;F.append(((p-mu)/sd).astype(np.float32));G.append((hi/sd).astype(np.float32))
    F=np.concatenate(F);G=np.concatenate(G);w=np.exp(-(np.mgrid[-r:r+1,-r:r+1]**2).sum(0).ravel()/(2*2.4**2)).astype(np.float32);C=((F*w).T@(F*w))/len(F);e,V=np.linalg.eigh(C);V=V[:,::-1][:,:14];return (cKDTree((F*w)@V),G,w,V,r)
def soft(im):
    """비치는 가장자리 밖으로 색을 부드럽게 번지게 한다(가장자리 색이 깨끗하므로 원화의 반투명 색을 그대로 쓴다)"""
    a=im.copy();w=(a[...,3]/255).astype(np.float32);w=np.where(w<.06,0,w);n=a[...,:3]*w[...,None];o=a[...,:3].copy();todo=w<.25;acc=w.copy();col=n.copy()
    for s_ in(.8,1.6,3.2,6.4):
        b=cv2.GaussianBlur(n,(0,0),s_);k=cv2.GaussianBlur(w,(0,0),s_);m=todo&(k>.02);o[m]=(b/np.maximum(k,1e-4)[...,None])[m];todo&=~m
    if todo.any():i=edt(todo,return_distances=False,return_indices=True);o[todo]=o[i[0],i[1]][todo]
    a[...,:3]=o;return a
def up(im,E,gain=1.15,mix=.16):
    a=soft(im);H=int(im.shape[0]*K);c=rs(a[...,:3],(H,H));al=cv2.resize(im[...,3],(H,H),interpolation=cv2.INTER_CUBIC);L=lum(c);t,G,w,V,r=E;m=al>20;ys,xs=np.where(m);k=(ys%2==0)&(xs%2==0);ys,xs=ys[k],xs[k];p=pat(L,ys,xs,r);mu=p.mean(1,keepdims=True);sd=p.std(1,keepdims=True)+7;q=((p-mu)/sd*w)@V;d,i=t.query(q,k=2,eps=.4,workers=2);g=G[i];W2=1/(d+.25)**2;W2/=W2.sum(1,keepdims=True);g=(g*W2[...,None]).sum(1)*sd;n=np.zeros((H,H),np.float64);s=np.zeros((H,H),np.float64);o=np.arange(-2,3);g=g.reshape(len(ys),5,5);kw=np.exp(-(o[:,None]**2+o[None]**2)/(2*1.1**2))
    for a_ in range(5):
        for b_ in range(5):Y=np.clip(ys+o[a_],0,H-1);X=np.clip(xs+o[b_],0,H-1);np.add.at(s,(Y,X),g[:,a_,b_]*kw[a_,b_]);np.add.at(n,(Y,X),kw[a_,b_])
    hb=(s/np.maximum(n,1e-6)).astype(np.float32);o=c+hb[...,None]*gain;o=o+mix*(o-cv2.GaussianBlur(o,(0,0),1.3));al=cv2.GaussianBlur(al,(0,0),.7);al=np.clip((al-114)*1.9+128,0,255);return np.dstack([np.clip(o,0,255),np.clip(al,0,255)]).astype(np.uint8)
def patch(v,o):
    """시트에 남은 흰 바탕 찌꺼기(가지 사이 구멍)를 둘레의 결로 메운다"""
    if v=='F':
        m=np.zeros(o.shape[:2],np.uint8);b=(o[620:665,440:490,:3].min(2)>150).astype(np.uint8);m[620:665,440:490]=cv2.dilate(b,np.ones((5,5),np.uint8));o=o.copy();o[...,:3]=cv2.inpaint(o[...,:3].copy(),m,4,cv2.INPAINT_TELEA)
    return o
if __name__=='__main__':
    J=json.load(open(D+'/src.json'));T=tone();t0=time.time();E=None;vs=sys.argv[1:] or list(J)
    for v in vs:
        q=J[v];im=cell(q)
        if im.shape[0]>=1000:
            a=bleed(im);n=1280;c3=rs(a[...,:3],(n,n));al=cv2.resize(a[...,3],(n,n),interpolation=cv2.INTER_CUBIC);o=np.dstack([np.clip(c3,0,255),np.clip(al,0,255)]);o=apply_tone(o,T);o=np.clip(o,0,255).astype(np.uint8)
        else:
            if E is None:E=exemplar(T);print('본보기 조각',E[1].shape,round(time.time()-t0,1))
            o=up(im,E)
        o=patch(v,o)
        Image.fromarray(o,'RGBA').save(D+f'/art/{v}.png',compress_level=1);print(v,round(time.time()-t0,1),'초',flush=True)
