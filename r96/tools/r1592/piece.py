"""나눈 번호 그림에서 관절에 쓸 조각을 만든다. 조각 둘레는 제 색을 먹빛으로 눌러 두르고(이웃 색이 묻어 흰 테가 생기지 않게), 가려져 있던 속은 원화 무늬를 거울처럼 접어 메운다."""
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1590')]
from paths import OUT,ART,HERE
from gcut import *
from scipy.ndimage import binary_opening,binary_erosion
def poly(P,shape,ss=4):
    m=np.zeros((shape[0]*1,shape[1]*1),np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(np.float32)/255
def dense(P,d=2.):
    P=np.asarray(P,float);n=len(P);o=[]
    for i in range(n):   # 닫힌 부드러운 곡선
        a,b,c,e=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n];k=max(2,int(np.linalg.norm(c-b)/d))
        for t in np.arange(k)/k:o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    return np.array(o)
def curve(P,d=2.):
    """열린 부드러운 곡선"""
    P=np.asarray(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,e=Q[i-1:i+3];k=max(2,int(np.linalg.norm(c-b)/d))
        for t in np.arange(k)/k:o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t**3))
    o.append(P[-1]);return np.array(o)
INK=np.array([16,12,13],np.float32)
def quilt(a,ok,fill,b=26,step=11,src=None,near=.0016,seed=0):
    """메울 자리를 같은 원화의 결 조각을 이어 붙여 채운다(조각보 기우기). a 색(float RGB), ok 쓸 수 있는 자리, fill 메울 자리"""
    H,W=fill.shape;im=np.clip(a,0,255).astype(np.float32).copy();known=ok.copy();todo=fill&~ok;S=(ok if src is None else ok&src).astype(np.uint8);r=b//2
    V=cv2.erode(S,np.ones((b,b),np.uint8),anchor=(0,0),borderValue=0)[:H-b+1,:W-b+1]>0      # 왼쪽 위 모서리가 여기면 조각 전체가 쓸 수 있는 자리
    if not V.any():return None
    ys,xs=np.where(V);y0,y1,x0,x1=ys.min(),ys.max()+b,xs.min(),xs.max()+b;I0=im[y0:y1,x0:x1].copy();V=V[y0:y1-b+1,x0:x1-b+1];gy,gx=np.mgrid[y0:y1-b+1,x0:x1-b+1].astype(np.float32);t=np.linspace(-1,1,b);w0=np.clip((1-np.maximum(np.abs(t)[:,None],np.abs(t)[None])) *2.2,0,1).astype(np.float32);rs=np.random.RandomState(seed)
    for _ in range(4000):
        if not todo.any():break
        d=edt(todo);c=d.copy();c[~todo]=0;c=np.where((c>0),c,9e9);k=np.argmin(np.abs(c-min(step*.55,d.max())));cy,cx=np.unravel_index(k,c.shape);yy=int(np.clip(cy-r,0,H-b));xx=int(np.clip(cx-r,0,W-b));T=im[yy:yy+b,xx:xx+b];M=known[yy:yy+b,xx:xx+b].astype(np.float32)
        if M.sum()<6:c=cv2.matchTemplate(I0,T,cv2.TM_SQDIFF)*0
        else:c=cv2.matchTemplate(I0,T,cv2.TM_SQDIFF,mask=np.repeat(M[...,None],3,2))/(3*M.sum())
        c=c+near*((gy-yy)**2+(gx-xx)**2);c=np.where(V,c,1e12);mn=c.min();q=np.argwhere(c<=mn*1.06+4.);py,px=q[rs.randint(len(q))];P_=I0[py:py+b,px:px+b]
        m=todo[yy:yy+b,xx:xx+b];K=known[yy:yy+b,xx:xx+b]&fill[yy:yy+b,xx:xx+b];al=np.where(m,1.,np.where(K,w0*.6,0.))[...,None].astype(np.float32);ed=cv2.GaussianBlur(M,(0,0),2.2)[...,None]*M[...,None]*0;im[yy:yy+b,xx:xx+b]=T*(1-al)+P_*al+ed;known[yy:yy+b,xx:xx+b]|=m;todo[yy:yy+b,xx:xx+b]=False
    return im
def make(a,own,PX=323.,under=(),caps=(),hole=None,R=60,D=.08,dark=.55,fade=22,back=.03,grow=1.9,ink=.55,pad=3,A=None,B=None,hard=None,maxl=130.,sat0=.85,desat=.35,name='',open=0,clean=None,fillp=(),drop=(),away=None,rimw=1.,add=(),ucopy=(),q=0,qsrc=(),qrim=2,seam=(),keep=(),inner=0):
    """a 원화(RGBA float), own 제 자리(bool). under 밑에 더 깔 다각형, caps 관절 속살 원(x,y,r), hole 비워 메울 자리"""
    H,W=own.shape;a0=a;a=a.copy();solid=a[...,3]>200
    if clean is not None:own=own&~clean(a)
    for P in add:own=own|((poly(P,(H,W))>.5)&(a[...,3]>60))   # 이웃 조각으로 잘못 나뉜 자리를 되찾는다
    for P in drop:own=own&(poly(P,(H,W))<.5)
    if away is not None:own=own&(edt(~away[0])>away[1])
    own0=own
    if open:   # 실처럼 남은 부스러기를 떼고 가장 큰 덩어리만
        k=np.hypot(*np.mgrid[-open:open+1,-open:open+1])<open+.3;c=binary_opening(own,k);l,n=cc(c);z=np.bincount(l.ravel());z[0]=0;c=l==z.argmax();own=own&(edt(~c)<=open*.8+1)
    l,n=cc(own,np.ones((3,3)))
    if n>1:z=np.bincount(l.ravel());z[0]=0;own=np.isin(l,np.where(z>=max(60,z.max()*.02))[0])
    if fillp:
        hole=np.zeros((H,W),bool) if hole is None else hole
        for P in fillp:hole=hole|(poly(P,(H,W))>.5)
    for P in keep:own=own|(own0&(poly(P,(H,W))>.5))   # 가려져 떨어져 보이는 진짜 조각(팔 뒤의 깃 끝 등)은 남긴다
    d=edt(own)-edt(~own);al=np.clip(d+grow,0,1);out=(d<=0)&(al>0)   # 제 색을 두 칸 밖까지 밀어 먹선으로
    i=edt(~(own&solid),return_distances=False,return_indices=True)
    if out.any():t=np.clip(-d/grow,0,1)[...,None];b=a[i[0],i[1],:3];b=b*(1-ink*(.35+.65*t))+INK*ink*(.35+.65*t)*.6;a[out,:3]=b[out]
    if seam:   # 거의 함께 움직이는 이웃(목, 허리)과 맞닿은 둘레는 먹으로 누르지 않고 원화 제 빛깔을 그대로 두어 이음선이 보이지 않게
        z=np.zeros((H,W),bool)
        for P in seam:z|=poly(P,(H,W))>.5
        z&=out&(a0[...,3]>200);a[z,:3]=a0[z,:3]
    edge=own&~solid;a[edge,:3]=a[i[0],i[1],:3][edge]*.8;al=al*np.clip(np.where(own,a[...,3]/255*1.2-.1,np.where(d>-2.6,1.,0)),0,1);al=np.where(out&(cv2.GaussianBlur(a[...,3],(0,0),1.)<60),0,al)
    if hole is not None:al=np.where(hole,1.,al)
    o=al*(1-(hole if hole is not None else 0));U=np.zeros((H,W),np.float32)
    for P in under:U=np.maximum(U,poly(dense(P),(H,W)))
    for x,y,r in caps:t=np.linspace(0,2*np.pi,72,endpoint=False);U=np.maximum(U,poly(np.stack([x+r*np.cos(t),y+r*np.sin(t)],1),(H,W)))
    fill=(U>.02)&(o<.6)
    if inner:fill|=out&(U>.5)      # 밑에 깐 속과 맞닿은 둘레에는 먹선을 남기지 않는다(조각 안에 점선처럼 보인다)
    if hole is not None:fill|=hole&(np.maximum(o,U)>=0)
    if fill.any():
        ys,xs=np.where(fill);q=70;y0,y1,x0,x1=max(ys.min()-q,0),min(ys.max()+q+1,H),max(xs.min()-q,0),min(xs.max()+q+1,W);s=a[y0:y1,x0:x1,:3].copy();f=fill[y0:y1,x0:x1];ok=own[y0:y1,x0:x1]&solid[y0:y1,x0:x1]&~f;h_,w_=ok.shape;e,i=edt(~ok,return_indices=True);yy,xx=np.mgrid[0:h_,0:w_];best=None
        for m_ in (2.,1.7,1.4,1.2,1.05):
            ry=np.clip(np.round(yy+(i[0]-yy)*m_).astype(int),0,h_-1);rx=np.clip(np.round(xx+(i[1]-xx)*m_).astype(int),0,w_-1);good=ok[ry,rx]
            if best is None:best=[ry.copy(),rx.copy(),good.copy()]
            else:k=good&~best[2];best[0][k]=ry[k];best[1][k]=rx[k];best[2]|=good
        ry,rx,good=best;ry=np.where(good,ry,i[0]);rx=np.where(good,rx,i[1]);g=s[ry,rx];g1=cv2.GaussianBlur(np.where(f[...,None],g,s),(0,0),1.1);g=g*.45+g1*.55;L=g.mean(-1,keepdims=True);k=1-(1-dark)*np.clip(e/fade,0,1)[...,None];sa=sat0-desat*np.clip(e/30,0,1)[...,None];g=L+(g-L)*sa;g=g*np.minimum(1,maxl/np.maximum(L,1))*k;b=a[y0:y1,x0:x1,:3];b[f]=g[f];a[y0:y1,x0:x1,:3]=b
    if q and fill.any():   # 결 조각을 이어 붙여 메운다(원화 가장자리 먹선은 재료에서 뺀다)
        ok_=binary_erosion(own&solid&~fill,iterations=qrim);sm=None
        if qsrc:
            sm=np.zeros((H,W),bool)
            for P in qsrc:sm|=poly(dense(P),(H,W))>.5
        gr=fill&(edt(fill)>=0);z9=quilt(a0[...,:3],ok_,gr|(own&solid&~ok_&(edt(~fill)<=qrim+1.5)),src=sm)
        if z9 is not None:
            e9=edt(fill);k9=(1-(1-dark)*np.clip(e9/fade,0,1))[...,None];b9=fill&(~ok_);a[b9,:3]=(z9*k9)[b9];b9=own&solid&~ok_&(edt(~fill)<=qrim+1.5);a[b9,:3]=z9[b9]
    for P,(dx,dy),m in ucopy:   # 메운 자리에 같은 원화의 다른 자리 천결을 옮겨 온다(밝기 m 배)
        q=fill&(poly(dense(P),(H,W))>.5)
        if q.any():yy,xx=np.where(q);src=a0[np.clip(yy+dy,0,H-1),np.clip(xx+dx,0,W-1),:3];a[q,:3]=src*m
    al=np.maximum(al,U)
    if U.any():e=edt(al>.5);rim=rimw*np.clip(1-e/3.2,0,1)*(o<.5)*(U>.02);a[...,:3]=a[...,:3]*(1-rim[...,None])+INK*rim[...,None]
    if hard is not None:al=al*hard
    ys,xs=np.where(al>.02);y0,y1,x0,x1=max(ys.min()-pad,0),min(ys.max()+pad+1,H),max(xs.min()-pad,0),min(xs.max()+pad+1,W);A_=al[y0:y1,x0:x1];e9=90 if seam else 0;Y0,Y1,X0,X1=max(y0-e9,0),min(y1+e9,H),max(x0-e9,0),min(x1+e9,W);sol=al[Y0:Y1,X0:X1]>.5
    if seam:   # 이음선 너머 이웃까지 한 덩어리로 보고 볼록함을 재어, 맞닿은 자리에서 결 방향(밝기)이 꺾이지 않게
        z=np.zeros((H,W),bool)
        for P in seam:z|=poly(P,(H,W))>.5
        sol=sol|(z&(a0[...,3]>200))[Y0:Y1,X0:X1]
    core=binary_opening(np.pad(sol,14),np.hypot(*np.mgrid[-9:10,-9:10])<7.2)[14:-14,14:-14];d=edt(np.pad(core,1))[1:-1,1:-1];h=np.sqrt(np.clip(1-(1-np.clip(d/R,0,1))**2,0,1))*D;h=gaussian_filter(h,3.5)[y0-Y0:y1-Y0,x0-X0:x1-X0];cap=(A_>.3)&(o[y0:y1,x0:x1]<.5);h=h-gaussian_filter((np.clip(edt(cap)/9,0,1)*back).astype(np.float32),2.)*cap
    return dict(n=name,PX=PX,x0=x0,y0=y0,im=np.dstack([a[y0:y1,x0:x1,:3],A_*255]).astype(np.float32),h=h.astype(np.float32),u=cap.astype(np.float32),A=A,B=B)   # u: 가려졌던 속(메운 자리)
def sheet(L,out,z=1.,W=2000,bg=(96,120,140)):
    x=y=rh=0;T=[];
    for n,p in L:
        im=np.clip(p['im'],0,255).astype(np.uint8);t=Image.fromarray(im,'RGBA');t=t.resize((max(1,int(t.width*z)),max(1,int(t.height*z))),Image.LANCZOS)
        if x+t.width+8>W:x=0;y+=rh+18;rh=0
        T.append((n,t,x,y));x+=t.width+8;rh=max(rh,t.height)
    o=Image.new('RGB',(W,y+rh+18),bg)
    from PIL import ImageDraw
    d=ImageDraw.Draw(o)
    for n,t,x,y in T:o.paste(t,(x,y+12),t);d.text((x+1,y),n,fill=(255,255,0))
    o.save(out,quality=90);print(o.size)
