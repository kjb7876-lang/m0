"""조각 다듬기(이 보스용): /tmp/my/ext.py 를 물려받아 두 가지만 바꾼다.
① 가려진 속은 뼈를 따라가는 띠(bw) 안으로만 잇는다 — 가는 가지 밑동이 둥근 혹이 되지 않는다. ② 고리 모양(뿔 사이, 낫 구멍)을 메우지 않는다."""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
import ext as E0
from ext import *
import piece as _PC
_q0=_PC.quilt
def quilt71(a,ok,fill,b=26,step=11,**k):
    """가는 가지는 26칸 조각이 안 들어간다: 작은 조각으로 다시 기운다"""
    for b_,st in((b,step),(18,8),(13,6),(9,4)):
        r=_q0(a,ok,fill,b=b_,step=st,**k)
        if r is not None:return r
    return None
_PC.quilt=quilt71
def pdist(shape,L):
    """꺾은선까지의 거리 그림"""
    H,W=shape;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);D=np.full((H,W),1e9,np.float32);L=[np.asarray(p,float) for p in L]
    for a,b in zip(L[:-1],L[1:]):
        d=b-a;t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/max(d@d,1e-6),0,1);D=np.minimum(D,np.hypot(xx-a[0]-t*d[0],yy-a[1]-t*d[1]))
    return D
def loops(z,out,lv=0):
    """구멍 있는 모양을 세로로 잘라 구멍 없는 다각형들로"""
    c,h=cv2.findContours(z.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if h is None:return out
    H=[(cv2.contourArea(c[i]),c[i]) for i in range(len(c)) if h[0][i][3]>=0];H=[q for q in H if q[0]>24]
    if H and lv<7:
        k=max(H,key=lambda q:q[0])[1];x=int(k[:,0,0].mean());a=z.copy();a[:,x+4:]=0;b=z.copy();b[:,:x-3]=0;loops(a,out,lv+1);loops(b,out,lv+1);return out
    out+=[[tuple(map(float,q[0])) for q in k[::6]] for i,k in enumerate(c) if h[0][i][3]<0 and len(k)>36];return out
def pline(L):
    L=np.asarray(L,float);d=np.hypot(*np.diff(L,axis=0).T);c=np.r_[0,np.cumsum(d)];return L,d,c
def along(L,f):
    """꺾은선 위 f(0~1) 자리와 왼손 쪽 수직"""
    L,d,c=pline(L);s=np.clip(f,0,1)*c[-1];i=np.clip(np.searchsorted(c,s,side='right')-1,0,len(d)-1);t=((s-c[i])/d[i])[...,None];u=(L[i+1]-L[i])/d[i][...,None];return L[i]+(L[i+1]-L[i])*t,np.stack([u[...,1],-u[...,0]],-1)
def graft(a,own,src,dst,hw,sg=1,asrc=None,osrc=None,k=1.):
    """가려져 없는 가지 밑동을 드러난 가지의 띠로 잇는다: 그림 띠(src 꺾은선 둘레 hw 칸)를 dst 꺾은선을 따라 구부려 붙인다. sg=-1 이면 위아래를 뒤집는다(거울처럼 접어 이을 때)"""
    A=a if asrc is None else asrc;O=own if osrc is None else osrc;H,W=own.shape;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);L,d,c=pline(dst);D=np.full((H,W),1e9,np.float32);F=np.zeros((H,W),np.float32);N=np.zeros((H,W),np.float32)
    for i in range(len(d)):
        u=(L[i+1]-L[i])/d[i];t=np.clip((xx-L[i][0])*u[0]+(yy-L[i][1])*u[1],0,d[i]);ex,ey=xx-L[i][0]-t*u[0],yy-L[i][1]-t*u[1];r=np.hypot(ex,ey);m=r<D;D=np.where(m,r,D);F=np.where(m,(c[i]+t)/c[-1],F);N=np.where(m,ex*u[1]-ey*u[0],N)
    m=D<=hw+6;P,n=along(src,F);X=(P+n*(N*sg/k)[...,None]).astype(np.float32);C=cv2.remap(np.clip(A[...,:3],0,255).astype(np.float32),X[...,0],X[...,1],cv2.INTER_CUBIC);al=cv2.remap((O&(A[...,3]>200)).astype(np.float32),X[...,0],X[...,1],cv2.INTER_LINEAR);z=m&(D<=hw)&(al>.5)&~own
    if not z.any():return a,own
    a=a.copy();e,i=edt(~z,return_indices=True);ring=(e<=6)&~own&~z;a[z,:3]=np.clip(C[z],0,255);a[z,3]=255;a[ring,:3]=a[i[0],i[1],:3][ring]*.6;a[ring,3]=0;return a,own|z
def rinse(s,v,n,p,r,ln,am):
    """덮은 조각의 밝은 뼈 테두리가 밑 조각 둘레(제 자리 안쪽 r칸, 바깥 3칸)에 묻어 있으면 덮은 조각이 흔들릴 때 흰 점으로 비어져 나온다: 안쪽 제 빛깔보다 밝은 것만 안쪽 빛깔로 되돌린다.
    ln 이 있으면 치마에 덮인 속을 경계에서 ln 칸까지 am 배에서 1배로 눌러, 조금 드러나도 그늘로 읽히게 한다(팔·낫처럼 멀리 비키는 조각 밑에는 검은 금이 남으니 하지 않는다)"""
    O=s.OR[v];N,l=s.lab(v);k=s.PX[v]/300;im=p['im'];h,w=im.shape[:2];x0,y0=p['x0'],p['y0'];l=l[y0:y0+h,x0:x0+w];up=[N.index(q) for q in O[:O.index(n)] if q in N];own=l==N.index(n);u=np.isin(l,up);us=np.isin(l,[q for q in up if N[q] in('s1','s2','s3')])
    if l.shape!=(h,w) or own.sum()<80 or not u.any():return p
    g=edt(~u);core=own&(g>r*k)&(im[...,3]>200)
    if core.sum()<60:return p
    e,i=edt(~core,return_indices=True);C=im[i[0],i[1],:3];B=im[...,:3].copy();d=edt(~own);ring=(own&(g<=r*k))|(u&(d<=3.3));q=np.clip((B.mean(-1)-C.mean(-1)-4)/18,0,1)*ring*(e<=r*k+6);B=B*(1-q[...,None])+C*.94*q[...,None]
    if ln:t=np.clip(d/(ln*k),0,1);t=t*t*(3-2*t);B=np.where((us&~own)[...,None],B*(am+(1-am)*t)[...,None],B)
    p=dict(p);p['im']=np.dstack([B,im[...,3]]).astype(np.float32);return p
class Ext71(E0.Ext):
    AX=None;BW={}
    def region(s,v,n,d,over=None,op=5):
        """n 을 덮은 조각들 안쪽으로 d 칸까지 이은 자리. 덮은 조각의 바깥 둘레에서 mg 칸 안쪽으로 물려, 카드가 살짝 돌거나 조각이 움직여도 메운 속이 밖으로 비어져 나오지 않는다"""
        O=s.OR[v];a,l=s.lab(v);k=s.PX[v]/300;up=[a.index(q) for q in O[:O.index(n)] if q in a and (over is None or q in over)];own=l==a.index(n);e=edt(~own);u=np.isin(l,up);z=u&(e<=d)
        if not z.any():return []
        o=s.opt(v,n);bw=o.get('bw');mg=o.get('mg',7)*k;z&=edt(u|own)>=np.minimum(mg,e*.5+.5)
        if bw and s.AX:
            L=o.get('ax') or s.AX(v,n)
            if L:z&=pdist(own.shape,L)<=bw*k
        for P in o.get('noin',()):z&=poly(P,z.shape)<.5   # 여기로는 잇지 않는다(낫 밑으로 길게 새는 꼬리)
        z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(op,op)))>0
        if not z.any():return []
        c,m,st,_=cv2.connectedComponentsWithStats((z|(own&(e<1)&False)).astype(np.uint8),connectivity=8);near=cv2.dilate(own.astype(np.uint8),np.ones((5,5),np.uint8))>0   # 제 몸과 맞닿지 않은 섬은 버린다
        for i in range(1,c):
            if not (near&(m==i)).any():z&=m!=i
        if not z.any():return []
        z=z|(own&(edt(~z)<=7));z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.6)>.5;return loops(z,[])
    def get(s,v,n):
        q=s.opt;drop=('bw','mg','graft','noin','ax','rinse');gr=q(v,n).get('graft',());pic,own=s.pic,s.own;rz=q(v,n).get('rinse')
        s.opt=lambda v_,n_:{k:x for k,x in q(v_,n_).items() if k not in drop};reg=s.region
        s.region=lambda v_,n_,d,over=None,op=5:_reg(s,q,v_,n_,d,over,op)
        if gr:
            a,o=pic(v),own(v,n)
            for g in gr:
                g=dict(g);w=g.pop('of',None);a,o=graft(a,o,asrc=pic(w[0]) if w else None,osrc=own(*w) if w else None,**g)
            s.pic=lambda v_:a if v_==v else pic(v_);s.own=lambda v_,n_:o if (v_,n_)==(v,n) else own(v_,n_)
        try:p=E0.Ext.get(s,v,n);return rinse(s,v,n,p,*rz) if rz else p
        finally:
            s.opt=q;s.region=reg
            if gr:del s.pic,s.own
def _reg(s,q,v,n,d,over,op):
    k=s.opt;s.opt=q
    try:return Ext71.region(s,v,n,d,over,op)
    finally:s.opt=k
def _go(q):return E0._X.one(q)
