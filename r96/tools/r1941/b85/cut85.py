"""나눈 원화에서 조각 그림을 떠낸다: 앞치마는 가려졌던 윗부분을 제 천으로 이어 온장을 만든다. 결과 T[name]=(RGB float, 알파 0~1)"""
import sys;sys.path[:0]=['/tmp/pup','/tmp/s85']
import numpy as np,cv2,pickle,math
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,binary_erosion,binary_dilation,binary_fill_holes,label as cc
a,nm,lab=pickle.load(open('/tmp/s85/seg.pkl','rb'));I={n:i for i,n in enumerate(nm)};RGB=a[...,:3].copy();T={}
def mask(*ns,fill=True):
    m=np.isin(lab,[I[n] for n in ns]);l,k=cc(m)
    if k>1:z=np.bincount(l.ravel());z[0]=0;m=np.isin(l,np.where(z>z.max()*.05)[0])
    return binary_fill_holes(m) if fill else m
def soft(m,s=.9):return np.clip((gaussian_filter(m.astype(np.float32),s)-.5)*1.7+.5,0,1)
def bleed(c,m):i=edt(~m,return_distances=False,return_indices=True);return c[i[0],i[1]]
def box(m,p=3):ys,xs=np.where(m);return max(0,ys.min()-p),ys.max()+p+1,max(0,xs.min()-p),xs.max()+p+1
def piece(n,ms,p=3,sub=()):
    m=mask(*ms)
    for s in sub:m&=~mask(s)
    y0,y1,x0,x1=box(m,p);m=m[y0:y1,x0:x1];c=bleed(RGB[y0:y1,x0:x1],binary_erosion(m,iterations=1));T[n]=(c.astype(np.float32),soft(m));return T[n]
def inpaint(c,known,want):
    """모르는 곳을 가까운 천 색으로 매끈하게 잇고 천 결을 얹는다"""
    k=known.astype(np.float32);o=c*k[...,None];acc=None
    for s in(3,8,20,46):
        w=gaussian_filter(k,s);v=np.stack([gaussian_filter(o[...,i],s) for i in range(3)],-1)/np.maximum(w,1e-4)[...,None];q=np.clip(w/.35,0,1)[...,None];acc=v if acc is None else acc*Q+v*(1-Q);Q=np.clip(q if acc is v else np.maximum(Q,q),0,1)
    f=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(~known&want).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32);f=np.stack([gaussian_filter(f[...,i],3) for i in range(3)],-1);r=c.copy();u=~known;r[u]=f[u];return r
rs=np.random.RandomState(85)
LUM=np.array([.3,.59,.11],np.float32);disk=lambda r:(np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r+.3)
def pure(c,m,kind,grow=1.4,op=2):
    """이웃 조각이 묻어 온 얼룩을 색으로 골라 깎고, 제 먹선 한두 점만 남긴다"""
    l=c@LUM;core=binary_erosion(m,iterations=7);med=np.median(c[core],0);ml=med@LUM;r,g,b=c[...,0],c[...,1],c[...,2]
    if kind=='pale':ok=(l>ml*.60)&((r-g)<70+.0*l)
    elif kind=='red':ok=((r-g)>.36*r)&(l>16)
    elif kind=='leaf':ok=(g>r*.90)&(l>22)
    elif kind=='cloth':ok=np.abs(c-med).max(-1)<62
    elif kind=='gold':ok=(l>44)
    elif kind=='any':ok=l>ml*.45
    ok&=m;ok=cv2.morphologyEx(binary_fill_holes(ok).astype(np.uint8),cv2.MORPH_OPEN,disk(op).astype(np.uint8))>0;L_,k=cc(ok)
    if k>1:z=np.bincount(L_.ravel());z[0]=0;ok=L_==z.argmax()
    ok=binary_fill_holes(ok);return (edt(~ok)<=grow)&m if grow else ok
def turn(m,c,deg):
    if not deg:return m,c
    H,W=m.shape;A=cv2.getRotationMatrix2D((W/2,H/2),deg,1);co,si=abs(A[0,0]),abs(A[0,1]);w=int(W*co+H*si)+4;h=int(H*co+W*si)+4;A[0,2]+=w/2-W/2;A[1,2]+=h/2-H/2
    return cv2.warpAffine(m.astype(np.float32),A,(w,h),flags=cv2.INTER_LINEAR)>.5,cv2.warpAffine(c.astype(np.float32),A,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def apron(n,ms,ext=.40,top=.80,rot=0,sub=(),trim=4,kind='pale',shift=0.):
    """보이는 아랫부분 + 위로 이은 천. ext: 보이는 높이의 몇 배를 위로 더 잇나, top: 윗변 폭(가장 넓은 곳에 견주어), rot: 비스듬히 달린 것을 곧게 세우는 각"""
    m=mask(*ms)
    for s in sub:m&=~mask(s,fill=False)
    y0,y1,x0,x1=box(m,6);m=m[y0:y1,x0:x1];c=RGB[y0:y1,x0:x1];m=pure(c,m,kind);c=bleed(c,m);m,c=turn(m,c,rot);y0,y1,x0,x1=box(m,2);m=m[y0:y1,x0:x1];c=c[y0:y1,x0:x1];h=len(m);e=int(h*ext);M=np.zeros((h+e,m.shape[1]),bool);M[e:]=m;C=np.zeros((h+e,m.shape[1],3),np.float32);C[e:]=c
    W=M.sum(1);yw=int(np.argmax(gaussian_filter(W.astype(float),4)*(np.arange(len(M))>e)));xs=np.where(M[yw])[0];L,R=xs.min(),xs.max();mid=(L+R)/2+shift;hw=(R-L)/2*top;H=len(M)
    F=np.zeros(M.shape,np.uint8);cv2.fillPoly(F,[np.array([(mid-hw,0),(mid+hw,0),(R,yw),(L,yw)],np.int32)],1);full=(F>0)|M;full[yw+1:]=M[yw+1:]
    d=edt(M);yy=np.arange(H)[:,None];l=C@LUM;med=np.median(C[M&(d>14)],0);ml=med@LUM
    known=M&((d>trim)|(yy>yw));known&=~((l<ml*.80)&(yy<yw)&(d<22));odd=gaussian_filter((np.abs(C-med).max(-1)>46).astype(np.float32),2.)>.5;known&=~(odd&(yy<e+h*.45)) if n not in('a4','a5','a1') else True
    f=known.astype(np.float32);o=C*f[...,None];acc=np.broadcast_to(med,C.shape).copy()
    for s_ in(34,15,6,2.2):
        w=gaussian_filter(f,s_)[...,None];v=np.stack([gaussian_filter(o[...,i],s_) for i in range(3)],-1)/np.maximum(w,1e-4);k=np.clip((w-.06)/.30,0,1);acc=acc*(1-k)+v*k
    acc*=(1-.20*np.clip((yw-yy)/max(1,yw),0,1)**1.3)[...,None]   # 윗 앞치마 밑으로 들어갈수록 조금 그늘지게
    g=gaussian_filter(rs.normal(0,1,M.shape),.8)*4.+gaussian_filter(rs.normal(0,1,M.shape),(7,1.2))*9;near=np.clip(edt(~known)/3,0,1)[...,None];C=C*(1-near)+(acc+g[...,None])*near;T[n]=(np.clip(C,0,255).astype(np.float32),soft(full));return T[n]
def recolor(n,src,to,dash=(214,168,120),k=1.,sat=.0):
    """크림색 천을 다른 물감으로: 밝기 주름은 그대로 두고 색만 바꾼다. 붉은 실은 밝은 실로"""
    c,m=T[src];r=(c[...,0]-c[...,1])/np.maximum(c[...,0],1);red=np.clip((gaussian_filter(r,.6)-.42)/.16,0,1)[...,None];med=np.median(c[(m>.9)&(red[...,0]<.1)],0);q=c/med;q=q*(1-.0)+0;l=q.mean(-1,keepdims=True);b=np.array(to,np.float32)*(l**k)*(1-.25)+np.array(to,np.float32)*q*.25;o=b*(1-red)+np.array(dash,np.float32)*red*np.clip(l+.45,.6,1.1);T[n]=(np.clip(o,0,255).astype(np.float32),m);return T[n]
# ---- 앞치마 온장
apron('a1',['p1'],ext=.10,top=.66);apron('a2',['p2'],ext=.22,rot=-9);apron('a3',['p3'],ext=.40);apron('a4',['p4'],ext=.36);apron('a5',['p5'],ext=.26,rot=-13,kind='any');apron('a6',['p6'],ext=.30);apron('a7',['p7'],ext=.50);apron('a8',['p8'],ext=.45);apron('a10',['p10'],ext=.36,kind='cloth');apron('a11',['p11'],ext=.60,sub=('str1',),kind='cloth');apron('a15',['p15'],ext=.30,rot=-12)
recolor('o7','a7',(126,120,92));recolor('o3','a3',(134,126,98));recolor('b7','a6',(92,106,118));recolor('b3a','a3',(98,110,120));recolor('r6','a6',(158,52,50),dash=(222,150,110));recolor('r8a','a8',(150,48,48));recolor('g2','a2',(186,168,146));recolor('g8','a8',(196,176,150))
KIND=dict(pale='c2 c9 c10 p14 sleR cufR sleL cufL cape bodice'.split(),red='r1 r7 r8 r11 r12 r13 b3 b4 bowR bowL sash nbow loop loop2 tail1 tail2 str1 str2 str5 str7 p21'.split(),leaf='l1 l3 l5 l7 l8 l9 l11 l15 l16 l18 l19'.split(),none='b5 b6 sciss spoon str3'.split())
for kd,ns in KIND.items():
    for n in ns:
        piece(n,[n],p=5)
        if kd!='none':
            m=mask(n);y0,y1,x0,x1=box(m,5);m=pure(RGB[y0:y1,x0:x1],m[y0:y1,x0:x1],kd,op=1 if kd!='pale' else 2);b=box(m,3);q=m[b[0]:b[1],b[2]:b[3]];T[n]=(bleed(RGB[y0:y1,x0:x1],binary_erosion(m) if m.sum()>200 else m)[b[0]:b[1],b[2]:b[3]].astype(np.float32),soft(q))
if __name__=='__main__':
    from PIL import ImageDraw
    ns=list(T);W=1500;x=y=sh=0;S=Image.new('RGB',(W,2200),(120,124,150));d=ImageDraw.Draw(S)
    for n in ns:
        c,m=T[n];h,w=m.shape
        if x+w+8>W:x=0;y+=sh+16;sh=0
        im=Image.fromarray(np.dstack([np.clip(c,0,255),m*255]).astype(np.uint8));S.paste(im,(x+4,y+14),im);d.text((x+4,y+1),f'{n} {w}x{h}',fill=(255,255,0));x+=w+8;sh=max(sh,h)
    S=S.crop((0,0,W,y+sh+20));S.save('/tmp/s85/ref/cut.jpg',quality=90);print(S.size,len(ns));pickle.dump(T,open('/tmp/s85/cut.pkl','wb'))
