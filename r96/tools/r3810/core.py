"""R3810 두 발 몹 짓기 도구: 뼈대·거리장·겉면·얇은 천. 몹마다 mob_*.py 가 이것을 불러 모양만 적는다. 앞 +Z, 몹의 오른쪽 -X, 단위 m. 외부 모델 파일은 쓰지 않는다."""
import numpy as np,sys
from scipy.ndimage import map_coordinates,gaussian_filter
from skimage.measure import marching_cubes
import bpy
V=lambda *a:np.array(a,float)
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
rg=np.random.default_rng(7)
J={};NAMES=[];IX={};HAND={};TOE={};CH=[];PARTS=[];BS={}
def human(hip=.90,spine=1.02,chest=1.16,neck=1.375,head=1.45,sx=.175,sy=1.325,el=(.355,1.105,-.03),wr=(.515,.900,.015),tx=.095,ty=.875,kn=(.115,.480,.030),an=(.125,.095,-.02),toe=.17,fingers=False,palm=.075,sz=-.015):
    J.update({'root':(None,V(0,0,0)),'hips':('root',V(0,hip,0)),'spine':('hips',V(0,spine,0)),'chest':('spine',V(0,chest,-.01)),'neck':('chest',V(0,neck,0)),'head':('neck',V(0,head,.02))})
    for s,n in ((1,'L'),(-1,'R')):
        m=V(s,1,1);J.update({'ua'+n:('chest',V(s*sx,sy,sz)),'fa'+n:('ua'+n,V(*el)*m),'ha'+n:('fa'+n,V(*wr)*m),'th'+n:('hips',V(s*tx,ty,0)),'si'+n:('th'+n,V(*kn)*m),'ft'+n:('si'+n,V(*an)*m)})
        d=nz(J['ha'+n][1]-J['fa'+n][1]);HAND[n]=J['ha'+n][1]+d*palm;TOE[n]=J['ft'+n][1]+V(0,-an[1]+.025,toe)
        if fingers:J['k1'+n]=('ha'+n,J['ha'+n][1]+d*.085);J['k2'+n]=('k1'+n,J['ha'+n][1]+d*.130);J['tb'+n]=('ha'+n,J['ha'+n][1]+d*.03+V(0,0,.03))
def weapon():J['wp']=('haR',HAND['R'].copy())
def chain(name,par,pts,mode='free',K=95.,C=6.,g=.32,**kw):
    p=par
    for i in range(len(pts)-1):J[f'{name}{i}']=(p,V(*pts[i]));p=f'{name}{i}'
    CH.append((name,len(pts)-1,V(*pts[-1]),dict(mode=mode,K=K,C=C,g=g,**kw)))
def ring(n,y0,rx,rz,L,out=(.045,.085),name='sk',K=70.,C=7.5,g=.45):
    for i in range(n):
        a=2*np.pi*(i+.5)/n;o=V(np.sin(a),0,np.cos(a));b=V(o[0]*rx,y0,o[2]*rz);chain(f'{name}{i}_','hips',[b,b+o*out[0]+V(0,-L*.47,0),b+o*out[1]+V(0,-L,0)],'skirt',K,C,g)
def done():
    NAMES[:]=list(J);IX.clear();IX.update({n:i for i,n in enumerate(NAMES)})
    BS.clear();BS.update({'hips':(J['hips'][1]+V(0,.06,0),J['hips'][1]+V(0,-.06,0),.10),'spine':(J['spine'][1]+V(0,-.04,0),J['spine'][1]*.3+J['chest'][1]*.7,.10),'chest':(J['chest'][1],J['chest'][1]*.2+J['neck'][1]*.8,.12),'neck':(J['neck'][1],J['head'][1],.05)})
    for n in 'LR':BS.update({'ua'+n:(J['ua'+n][1],J['fa'+n][1],.055),'fa'+n:(J['fa'+n][1],J['ha'+n][1],.05),'ha'+n:(J['ha'+n][1],HAND[n]+nz(HAND[n]-J['ha'+n][1])*.02,.035),'th'+n:(J['th'+n][1],J['si'+n][1],.075),'si'+n:(J['si'+n][1],J['ft'+n][1],.055),'ft'+n:(J['ft'+n][1]+V(0,-.03,0),TOE[n],.04)})
def cr(P,x):
    i=min(int(x),len(P)-2);f=x-i;p=[P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]];return .5*(2*p[1]+(p[2]-p[0])*f+(2*p[0]-5*p[1]+4*p[2]-p[3])*f*f+(3*p[1]-p[0]-3*p[2]+p[3])*f**3)
def frame(y,z=(0,0,1)):
    """세로축 y, 앞쪽이 z 에 가까운 틀(열 = x,y,z)"""
    y=nz(V(*y));z=V(*z);z=nz(z-y*(z@y));return np.stack([np.cross(y,z),y,z],1)
class Grid:
    def __init__(s,lo,hi,h):
        s.lo,s.h=V(*lo),h;s.n=np.ceil((V(*hi)-s.lo)/h).astype(int)+1;s.ax=[(s.lo[i]+h*np.arange(s.n[i])).astype(np.float32) for i in range(3)];s.F={}
    def box(s,lo,hi):
        a=np.clip(np.floor((np.asarray(lo)-s.lo)/s.h).astype(int),0,s.n-1);b=np.clip(np.ceil((np.asarray(hi)-s.lo)/s.h).astype(int)+1,1,s.n);return tuple(slice(x,y) for x,y in zip(a,b))
    def P(s,b):return np.meshgrid(*[s.ax[i][b[i]] for i in range(3)],indexing='ij',sparse=True)
    def add(s,k,lo,hi,f,sm=.02,cut=False,pad=.06):
        if k not in s.F:s.F[k]=np.full(s.n,.12,np.float32)
        b=s.box(np.asarray(lo)-pad-sm,np.asarray(hi)+pad+sm);d=np.broadcast_to(f(*s.P(b)),s.F[k][b].shape).astype(np.float32);o=s.F[k][b];sm=max(sm,1e-4)
        if cut:d=-d;h=np.clip(.5-.5*(o-d)/sm,0,1);s.F[k][b]=o*(1-h)+d*h+sm*h*(1-h)
        else:h=np.clip(.5+.5*(o-d)/sm,0,1);s.F[k][b]=np.minimum(o,o*(1-h)+d*h-sm*h*(1-h))
    def cone(s,k,a,b,ra,rb,sm=.02,sq=(1,1,1),fold=None,cut=False):
        a,b=np.asarray(a,float),np.asarray(b,float);u=b-a;L2=max(u@u,1e-9);r=max(ra,rb);q=1/np.array(sq)
        def f(x,y,z):
            t=np.clip(((x-a[0])*u[0]+(y-a[1])*u[1]+(z-a[2])*u[2])/L2,0,1);dx,dy,dz=(x-a[0]-u[0]*t)*q[0],(y-a[1]-u[1]*t)*q[1],(z-a[2]-u[2]*t)*q[2];d=np.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*t)
            if fold is not None:d=d-fold(t,np.arctan2(dx+dz*.6,dz-dx*.6+dy*.3))
            return d*min(sq)
        s.add(k,np.minimum(a,b)-r*max(sq),np.maximum(a,b)+r*max(sq),f,sm,cut)
    def cyl(s,k,a,b,ra,rb=None,sm=.004,rd=.004,fr=None,cut=False,sq=(1,1),n=0,hollow=0):
        """끝이 납작한 원기둥(뿔대). n>2 면 n각 기둥, hollow 면 속이 빈 두께"""
        a,b=np.asarray(a,float),np.asarray(b,float);L=np.linalg.norm(b-a);R=frame(b-a,fr if fr is not None else ((0,0,1) if abs(nz(b-a)[2])<.9 else (0,1,0)));rb=ra if rb is None else rb;r=max(ra,rb)*max(sq)
        def f(x,y,z):
            X=[(x-a[0])*R[0,i]+(y-a[1])*R[1,i]+(z-a[2])*R[2,i] for i in range(3)];X[0]=X[0]/sq[0];X[2]=X[2]/sq[1];t=np.clip(X[1]/L,0,1);rr=ra+(rb-ra)*t
            if n>2:g=np.arctan2(X[0],X[2]);w=2*np.pi/n;g=np.abs((g+w/2)%w-w/2);q=np.hypot(X[0],X[2])*np.cos(g)-rr*np.cos(w/2)
            else:q=np.hypot(X[0],X[2])-rr
            if hollow:q=np.abs(q+hollow/2)-hollow/2
            q=q*min(sq);e=np.abs(X[1]-L/2)-L/2;return np.minimum(np.maximum(q+rd,e+rd),0)+np.hypot(np.maximum(q+rd,0),np.maximum(e+rd,0))-rd
        s.add(k,np.minimum(a,b)-r*1.2,np.maximum(a,b)+r*1.2,f,sm,cut)
    def slab(s,k,c,R,h,rd=.006,tp=(0,0),ch=0.,sm=.004,cut=False,bow=0.):
        """둥근 모서리 상자. R 틀, h 반쪽 크기, tp 위로 갈수록 좁아지는 비(x,z), ch 옆모서리 깎기, bow 앞뒤로 휘기"""
        c=np.asarray(c,float);h=np.asarray(h,float);r=np.linalg.norm(h)*(1+max(map(abs,tp)))
        def f(x,y,z):
            X=[(x-c[0])*R[0,i]+(y-c[1])*R[1,i]+(z-c[2])*R[2,i] for i in range(3)];t=X[1]/h[1];zz=X[2]+bow*(X[0]/h[0])**2*h[0] if bow else X[2];w=h[0]*(1-tp[0]*np.clip(t,-1,1));d=h[2]*(1-tp[1]*np.clip(t,-1,1))
            q=[np.abs(X[0])-w+rd,np.abs(X[1])-h[1]+rd,np.abs(zz)-d+rd];o=np.sqrt(sum(np.maximum(i,0)**2 for i in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-rd
            if ch:o=np.maximum(o,(np.abs(X[0])-w+np.abs(zz)-d+ch)*.7071)
            return o
        s.add(k,c-r,c+r,f,sm,cut)
    def plane(s,*ks,p,n,sm=.006):
        """점 p 에서 n 쪽을 평평하게 깎아 낸다"""
        n=nz(V(*n));X=s.P((slice(None),)*3);d=sum((X[i]-p[i])*n[i] for i in range(3)).astype(np.float32)
        for k in ks:o=s.F[k];h=np.clip(.5-.5*(o-d)/sm,0,1);s.F[k]=np.where(o>.05,np.maximum(o,np.minimum(d,.12)),o*(1-h)+d*h+sm*h*(1-h)).astype(np.float32)
    def lathe(s,k,c,prof,sm=.004,sq=(1,1),fold=None,cut=False):
        """세로축 둘레로 돌린 모양. prof [(y,반지름)…] 아래→위"""
        Y=np.array([p[0] for p in prof],float);R=np.array([p[1] for p in prof],float);r=R.max()*max(sq)
        def f(x,y,z):
            a,b=(x-c[0])/sq[0],(z-c[2])/sq[1];h=y-c[1];q=np.hypot(a,b)-np.interp(h,Y,R)
            if fold is not None:q=q-fold(np.arctan2(a,b),h)
            return np.maximum(q*.86,np.maximum(Y[0]-h,h-Y[-1]))*min(sq)
        s.add(k,V(c[0]-r,c[1]+Y[0],c[2]-r),V(c[0]+r,c[1]+Y[-1],c[2]+r),f,sm,cut)
    def band(s,src,k,mask,th,sm=.003):
        """src 겉면 위에 mask(x,y,z)<0 인 자리만 th 만큼 덧댄 판·띠"""
        X=s.P((slice(None),)*3);m=mask(*X).astype(np.float32);d=np.maximum(np.min([s.F[i] for i in ([src] if isinstance(src,str) else src)],0)-th,m);o=s.F.get(k);s.F[k]=np.minimum(d,.12).astype(np.float32) if o is None else np.minimum(o,d).astype(np.float32)
    def ball(s,k,c,r,sm=.004,sq=(1,1,1)):s.cone(k,c,np.asarray(c)+V(0,1e-4,0),r,r,sm,sq)
    def tube(s,k,P,R,sm=.006,tw=0,m=7):
        P=[np.asarray(p,float) for p in P];n=(len(P)-1)*m;t=np.linspace(0,len(P)-1,n+1);C=np.array([cr(P,x) for x in t]);r=np.interp(t,range(len(P)),R)
        for i in range(n):s.cone(k,C[i],C[i+1],r[i]*(1+tw*(i%2)),r[i+1]*(1+tw*((i+1)%2)),sm)
        return C
    def at(s,k,p,o=1):return map_coordinates(s.F[k],((p-s.lo)/s.h).T,order=o,mode='nearest')
    def surf(s,keys,y,a,c=(0,0),hi=.34):
        r=np.linspace(.03,hi,140);p=np.stack([c[0]+np.sin(a)*r,np.full(140,y),c[1]+np.cos(a)*r],1);d=np.min([s.at(k,p) for k in keys],0);i=np.where(d<0)[0];return r[i[-1]]+s.h*.5 if len(i) else .1
def wr(am,fr,ph,c=1.,lo=0.,hi=1.,sl=1.2):   # 옷 주름
    def f(t,a):
        s=np.sin(fr*.42*t+sl*1.5*np.sin(a+ph)+.5*np.sin(3*a+7*t+ph)+ph);g=np.clip(.55+.75*np.sin(a*1.+3.1*t*(1 if ph%2<1 else -1)+ph*2.3),0,1);return am*1.5*(np.exp(-((t-c)/.36)**2)+.22)*(g*(.55-1.5*np.abs(s)**.7)+.25*np.sin(2*a+5*t+ph))
    return f
def surfm(g,keys,tris):
    F=np.min([g.F[k] for k in keys],0);w=np.argwhere(F<g.h*2);a=np.maximum(w.min(0)-2,0);b=np.minimum(w.max(0)+3,F.shape);P,T,_,_=marching_cubes(F[tuple(slice(x,y) for x,y in zip(a,b))],0.,spacing=(g.h,)*3);P=P+g.lo+a*g.h;T=T[:,::-1]
    if np.einsum('ij,ij',np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),P[T].mean(1)-P.mean(0))<0:T=T[:,::-1]
    me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],T.tolist());o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,tris/len(T));d=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P2=np.array([v.co[:] for v in d.vertices]);T2=np.array([p.vertices[:] for p in d.polygons]);bpy.data.objects.remove(o);return P2,T2,F
def seg(p,a,b):u=b-a;t=np.clip(((p-a)@u)/(u@u),0,1);return np.linalg.norm(p-a-t[:,None]*u,axis=1)
def top4(W):
    s=np.argsort(-W,1)[:,4:];np.put_along_axis(W,s,0,1);W[W<.02]=0;return W/W.sum(1,keepdims=True)
def one(P,b):W=np.zeros((len(P),len(NAMES)));W[:,IX[b]]=1;return W
def wbody(P,tau=.016,skip=()):
    W=np.zeros((len(P),len(NAMES)));K_=[k for k in BS if k not in skip];D=np.stack([seg(P,*BS[k][:2])-BS[k][2] for k in K_],1)
    for n,s in (('L',1),('R',-1)):
        for j,k in enumerate(K_):
            if k[-1]==n and k[:2] in('th','si','ft'):D[:,j]+=np.maximum(0,-s*P[:,0])*3
    E=np.exp(-(D-D.min(1,keepdims=True))/tau)
    for j,k in enumerate(K_):W[:,IX[k]]=E[:,j]
    return top4(W)
def part(g,keys,tris,w,kind,den=1.,**k):
    """거리장 → 겉면 한 덩이. w 는 뼈 이름(단단한 조각)이나 자리→무게 함수"""
    P,T,F=surfm(g,keys,tris);PARTS.append(dict(P=P,T=T,W=one(P,w) if isinstance(w,str) else w(P),g=g,kind=kind,den=den,**k));return PARTS[-1]
def leaf(C,Wd,N,bones,kind,sd,fold=.25,th=.004,nu=1,jag=0.,den=1.2):
    """가운데 줄 C, 반폭 Wd, 겉쪽 N, bones(t)->{뼈:무게}. 두 겹 판"""
    C=np.asarray(C,float);n=len(C);T_=nz(np.gradient(C,axis=0));N=nz(np.broadcast_to(N,C.shape)-T_*np.einsum('ij,ij->i',np.broadcast_to(N,C.shape),T_)[:,None]);S=np.cross(T_,N);r_=np.random.default_rng(sd);U=np.linspace(-1,1,2*nu+1);A=[];uv=[];W=[]
    for side in (1,-1):
        for i in range(n):
            for u in U:
                q=C[i]+S[i]*u*Wd[i]*(1+(r_.uniform(-jag,jag) if abs(u)==1 and side==1 else 0))+N[i]*(-abs(u)*Wd[i]*fold+side*th*(1-abs(u)**4)*min(1,Wd[i]/.01));A.append(q);uv.append((u,i/(n-1)));w=np.zeros(len(NAMES))
                for b,x in bones(i/(n-1)).items():w[IX[b]]=x
                W.append(w)
    A=np.array(A);m=len(U);e=[i*m+j for i in range(n) for j in(0,m-1)];A[n*m:][e]=A[e];_two(A,n,m,np.array(W),np.array(uv),np.array([(u*Wd[int(round(t*(n-1)))],t*np.linalg.norm(np.diff(C,axis=0),axis=1).sum()) for u,t in uv]),kind,sd,den,N.mean(0))
def plate(g,keys,rows,bone,kind,sd=0,off=.004,th=.006,den=1.,zs=1,cu=.6):
    """앞(zs=1)에서 본 (x,y) 점들의 격자를 겉면에 붙인 얇은 판. 깃·주머니·천 조각"""
    n,m=len(rows),len(rows[0]);z=np.linspace(0,.34,180)*zs;A=[];uv=[]
    Z=[]
    for r in rows:
        for x,y in r:d=np.min([g.at(k,np.stack([np.full(180,x),np.full(180,y),z],1)) for k in keys],0);i=np.where(d<0)[0];Z.append(z[i[-1]] if len(i) else 0.)
    for s_ in (1,0):
        for i,r in enumerate(rows):
            for j,(x,y) in enumerate(r):
                e=(i in(0,n-1)) or (j in(0,m-1));A.append((x,y,Z[i*m+j]+zs*(off+(th*(cu if e else 1.) if s_ else -.006))));uv.append((2*j/(m-1)-1,i/(n-1)))
    A=np.array(A);_two(A,n,m,one(A,bone) if isinstance(bone,str) else bone(A),np.array(uv),A[:,:2].copy(),kind,sd,den,V(0,0,zs))
def _two(A,n,m,W,uv,uvw,kind,sd,den,N):
    F=[]
    for s_ in (0,1):
        o=s_*n*m
        for i in range(n-1):
            for j in range(m-1):
                a,b,c,d=o+i*m+j,o+i*m+j+1,o+(i+1)*m+j+1,o+(i+1)*m+j;q=[(a,b,c),(a,c,d)];F+=q if s_ else [x[::-1] for x in q]
    F=np.array(F);nn=np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]]);h=len(F)//2;f=(nn[:h]@N if N.ndim==1 else np.einsum('ij,ij->i',nn[:h],N[F[:h,0]]))
    if f.sum()<0:F=F[:,::-1]
    PARTS.append(dict(P=A,T=F,W=W,kind=kind,lu=uv,uvw=uvw,seed=sd,den=den,half=h))
def drape(g,keys,a0,a1,nu,nv,y0,L,gap,flare,kind,sd,name='sk',ns=8,seg0=.47,L0=.36,wav=.012,th=.005,den=1.,hang='hips',jag=0.,c=(0,0),over=0.):
    """허리에서 늘어진 천 한 장(두 겹): 각 a0~a1, 길이 L(u), 벌어짐 flare(u). 자락 뼈(name)를 따라 흔들린다"""
    A=[];W=[];uv=[];uw=[];O=[];r_=np.random.default_rng(sd);U=np.linspace(0,1,nu+1);T=np.linspace(0,1,nv+1);J_=r_.uniform(-jag,jag,nu+1)
    R0=np.array([g.surf(keys,y0,a0+(a1-a0)*u,c)-.012 for u in U]);AL=np.r_[0,np.cumsum((R0[1:]+R0[:-1])*.5*(a1-a0)/nu)]
    RO=np.array([[g.surf(keys,y0-t*L(u),a0+(a1-a0)*u,c)+(gap if t else -.012) if y0-t*L(u)>over else 0 for u in U] for t in T]) if over else np.zeros((nv+1,nu+1))
    for it in range(1,nv+1):RO[it]=np.where(RO[it]>0,np.maximum(RO[it],RO[it-1]*.985),RO[it-1]*.99)
    for side in (1,-1):
        for it,t in enumerate(T):
            for i,u in enumerate(U):
                a=a0+(a1-a0)*u;l=L(u)*(1+J_[i]);o=V(np.sin(a),0,np.cos(a));r=max(R0[i]+min(1,t*4)*(gap+.012)+flare(u)*(t*.45+t*t*.55)*l,RO[it,i])+wav*np.sin(a*9+sd+2*t)*t;e=min(1,min(u,1-u)*nu)*min(1,(1-t)*nv);A.append(V(c[0],y0,c[1])+o*(r+(th*e if side>0 else 0))+V(0,-l*t,0));O.append(o);uv.append((u*2-1,t));uw.append((AL[i]*1.2,l*t));w=np.zeros(len(NAMES));f=(a/(2*np.pi)*ns-.5)%ns;j=int(f)%ns;q=f-int(f);h=max(0.,1-t*l/.10);k=np.clip((t*l/L0-seg0+.12)/.26,0,1)
                for jj,x in ((j,1-q),((j+1)%ns,q)):w[IX[f'{name}{jj}_0']]+=x*(1-h)*(1-k);w[IX[f'{name}{jj}_1']]+=x*(1-h)*k
                w[IX[hang]]+=h;W.append(w)
    _two(np.array(A),nv+1,nu+1,top4(np.array(W)),np.array(uv),np.array(uw),kind,sd,den,np.array(O))
