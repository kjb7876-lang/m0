"""손목의 검은 매듭·뒤로 당겨지는 끈·찌를 때만 돋는 분홍 바늘. 그림은 그림판의 빈 칸(1776,1392 56×144)에 그린다."""
import sys;sys.path[:0]=['/tmp/s98','/tmp/h3','/tmp/kn4']
import numpy as np,cv2,math
from kit import nz,smooth,Mesh,normals,quads
BX=(1778,1394,140)
def tex(png):
    rs=np.random.RandomState(4);png=png.copy();x0,y0,h=BX;v=np.linspace(0,1,h)[:,None]
    # 끈: 숯빛 삼베, 세로 올, 가장자리는 닳아 밝고 끝은 갈라진다
    w=30;u=np.linspace(-1,1,w)[None,:];f=cv2.GaussianBlur(rs.uniform(-1,1,(h,w)).astype(np.float32),(0,0),sigmaX=.55,sigmaY=7);f/=np.abs(f).max();g=cv2.GaussianBlur(rs.uniform(-1,1,(h,w)).astype(np.float32),(0,0),3.5);g/=np.abs(g).max();wv=.5+.5*np.sin(v*h*.9)
    l=.62+.55*f+.25*g+.10*wv+.55*np.clip(np.abs(u)-.72,0,1)*3;c=np.array([42,33,36.])*l[...,None];rose=np.clip((v-.55)*1.6+.5*g,0,1)[...,None];c=c*(1-.45*rose)+np.array([92,40,44.])*l[...,None]*.45*rose
    a=np.full((h,w),255,np.uint8);cut=np.interp(np.arange(w),[0,4,8,12,16,20,24,29],[.80,.97,.85,1.0,.82,.99,.88,.95]);a[v[:,0][:,None]>cut[None,:]]=0
    png[y0:y0+h,x0:x0+w,:3]=np.clip(c,6,255);png[y0:y0+h,x0:x0+w,3]=a
    # 밧줄: 꼬인 결
    X,Y=np.meshgrid(np.arange(11),np.arange(h));t=np.sin((Y+X*1.5)*2*np.pi/9);l=.55+.55*np.clip(t,-.7,1);png[y0:y0+h,x0+31:x0+42,:3]=np.clip(np.array([50,39,42.])*l[...,None],8,255);png[y0:y0+h,x0+31:x0+42,3]=255
    # 바늘: 뿌리는 옅은 상아, 끝으로 갈수록 분홍 빛
    c=np.array([232,214,204.])*(1-v)[...,None]+np.array([255,120,160.])*v[...,None];c=np.repeat(c,11,1)*(.72+.38*np.exp(-((np.arange(11)-5)/3.2)**2))[None,:,None];png[y0:y0+h,x0+43:x0+54,:3]=np.clip(c,0,255);png[y0:y0+h,x0+43:x0+54,3]=255
    return png
S=2048.
def uv(col,u,v):
    x0,y0,h=BX;a,b={'rib':(1,29),'rope':(32,41),'ndl':(44,53)}[col];return np.stack([(x0+a+(b-a)*np.clip(u,0,1))/S,(y0+1.5+(h-3)*np.clip(v,0,1))/S],-1)
def tube(M,C,r,W,col,nu=6,tag='',v=(0,1),fl=1.,up=None):
    """가운데 줄 C 를 따라 굵기 r 인 관. W(i) = 무게"""
    C=np.asarray(C,float);n=len(C);T=nz(np.gradient(C,axis=0));u=np.array([0,1,0.]) if up is None else np.asarray(up,float);u=nz(np.cross(T[0],u) if abs(T[0]@u)<.95 else np.cross(T[0],[1,0,0]));P=[];Nn=[];U=[];Wt=[];th=np.linspace(0,2*np.pi,nu+1);r=np.broadcast_to(r,(n,))
    for i in range(n):
        u=nz(u-T[i]*(u@T[i]));b=np.cross(T[i],u);d=np.outer(np.cos(th),u)+np.outer(np.sin(th),b)*fl;P.append(C[i]+d*r[i]);Nn.append(nz(d));U.append(uv(col,1-np.abs(np.linspace(-1,1,nu+1)),np.full(nu+1,v[0]+(v[1]-v[0])*i/(n-1))));Wt+=[W(i/(n-1))]*(nu+1)
    P=np.vstack(P);Nn=np.vstack(Nn);F=quads(n,nu+1);
    if (normals(P,F)*Nn).sum()<0:F=F[:,[0,2,1]]
    M.add(P,F,np.vstack(U),Wt,Nn,tag=tag)
def ribbon(M,R,names,w0=.044,twist=1.7,side=1.,tag='rib',phase=0.):
    J=R.J;n=len(names);pts=np.array([J[b] for b in names]+[R.T[names[-1]]]);k=3*n+1;t=np.linspace(0,n,k);i=np.clip(t.astype(int),0,n-1);f=(t-i)[:,None];C=pts[i]*(1-f)+pts[i+1]*f;d=nz(pts[-1]-pts[0]);x=nz(np.cross(d,[0,1,0.]));y=np.cross(x,d);q=t/n;C=C+x*(.010*np.sin(q*7+phase))[:,None]+y*(.012*np.sin(q*5+1.3+phase)*q)[:,None]
    a=phase*.4+twist*q*side;ax=np.outer(np.cos(a),y)+np.outer(np.sin(a),x);nn=np.cross(ax,d);w=np.interp(q,[0,.10,.45,.85,1],[.30,.86,1.,.92,.80])*w0;P=[];U=[];W=[]
    def wt(s):
        s=np.clip(s-.5,0,n-1.);a=int(s);b=min(a+1,n-1);e=float(smooth(s-a));return {names[a]:1-e,names[b]:e} if b>a and e>.01 else {names[a]:1.}
    for i in range(k):
        for e in (-1,0,1):P.append(C[i]+ax[i]*e*w[i]*.5+nn[i]*(.0055*(1-abs(e))));U.append(uv('rib',.5+.5*e,q[i]));W.append(wt(t[i]))
    P=np.array(P);F=quads(k,3);N=normals(P,F);M.add(P,F,np.array(U),W,N,tag=tag)
def strand(M,R,names,r0,phase=0.):
    """방의 검은 줄과 같은 가는 끈: 손목에서 끝으로 갈수록 가늘어진다"""
    J=R.J;n=len(names);pts=np.array([J[b] for b in names]+[R.T[names[-1]]]);k=3*n+1;t=np.linspace(0,n,k);i=np.clip(t.astype(int),0,n-1);f=(t-i)[:,None];C=pts[i]*(1-f)+pts[i+1]*f;d=nz(pts[-1]-pts[0]);x=nz(np.cross(d,[0,1,0.]));y=np.cross(x,d);q=t/n;C=C+x*(.012*np.sin(q*7+phase)*np.minimum(1,q*5))[:,None]+y*(.014*np.sin(q*5+1.3+phase)*q)[:,None]
    def wt(e):
        s=np.clip(e*n-.5,0,n-1.);a=int(s);b=min(a+1,n-1);g=float(smooth(s-a));return {names[a]:1-g,names[b]:g} if b>a and g>.01 else {names[a]:1.}
    tube(M,C,r0*np.interp(q,[0,.06,.5,.85,1],[.9,1.,.88,.62,.18]),wt,'rope',5,'rib',(0,1))
def build(R):
    """(P,N,UV,무게,F,꼬리표)"""
    M=Mesh();J=R.J;an={}
    for k,s in (('R',-1),('L',1)):
        H=J['hand'+k];d=nz(H-J['fore'+k]);x=nz(np.cross(d,[0,1,0.]));y=np.cross(x,d);W=lambda t:{'fore'+k:.5,'hand'+k:.5}
        n=56;th=np.linspace(0,3.1*2*np.pi,n);z=np.linspace(-.046,-.004,n)+.003*np.sin(th*1.0+.7);r=.0405+.0018*np.sin(th*2.3);C=H+np.outer(z,d)+np.outer(np.cos(th)*r,x)+np.outer(np.sin(th)*r,y);tube(M,C,.0088,W,'rope',6,'knot',(0,1))
        # 매듭: 손목 뒤(바깥·뒤쪽)에 묶은 두 고리와 가운데 뭉치
        o=nz(np.array([s*.35,.55,-1.]));o=nz(o-d*(o@d));e=np.cross(o,d);c=H-d*.024+o*.050
        for q in (-1,1):
            a=np.linspace(-.4,2*np.pi-1.2,13);C=c+np.outer(np.cos(a)*.019+.017,e*q)+np.outer(np.sin(a)*.013,d)+np.outer(.006*np.sin(a*.5),o);tube(M,C,np.interp(a,[-.4,1,4,5.2],[.007,.0085,.0085,.006]),W,'rope',5,'knot',(.2,.7))
        C=c+np.outer(np.linspace(-.019,.019,6),d+e*.35);tube(M,C,[.004,.0125,.0155,.0155,.0125,.004],W,'rope',7,'knot',(.1,.4))
        for q in range(2):strand(M,R,[f'cd{k}{q}{j}' for j in range(5)],.0098-.0012*q,phase=1.7*q+(.6 if s>0 else 0))
    # 바늘: 뿌리와 끝, 두 뼈 사이에서 늘어난다
    a,b=J['ndl'],J['ndt'];q=np.array([0,.05,.16,.4,.7,.9,1.]);C=a+np.outer(q,b-a);tube(M,C,[.006,.019,.0225,.0205,.0155,.0088,.0010],lambda t:(lambda e:{'ndl':1-e,'ndt':e} if 0<e<1 else {'ndl':1.} if e<=0 else {'ndt':1.})(float(np.interp(t*6,range(7),q))),'ndl',6,'ndl')
    P,N,U,_,W,F=M.arrays();T=np.empty(len(P),object)
    for t,i,j in M.tag:T[i:j]=t
    return P,N,U,W,F,T
