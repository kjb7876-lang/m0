"""발 없는 더미(점액체·촉수 뭉치) 공용: 옆·앞·뒤 원화의 윤곽 두 개로 겉면을 세우고, 원화의 밝고 어두운 결만큼 겉면을 도드라지게 한 뒤 그대로 비춰 입힌다.
굵은 줄기·뿔은 원화의 띠를 따라 겉면 위에 얹는다(cable). 동작은 뼈마다 옮김(b)·돌림(b_)만 적는다(Slug). 앞 +Z, 오른쪽 -X, 1 m = 원화 200 화소."""
from hum import *
import hum as _h
from scipy.ndimage import gaussian_filter1d as gf1
class Heap:
    """V = {'S':(그림,층,가운데 x 화소),'F':…,'B':…}. gy = 바닥 줄, tl = 위에서 내려다본 만큼 먼 쪽이 그림에서 올라가는 비율"""
    def __init__(s,M,V_,gy=486,tl=(.0,.13,.13),far=(0,0),vs=1.):
        s.M=M;s.V=V_;s.gy=gy;s.vs=vs;s.tl=dict(zip('SFB',tl));s.far=far
    def y(s,py):return (s.gy-py)/200*s.vs
    def side(s,p,x=0.):return V(x,s.y(p[1]),(p[0]-s.V['S'][2])/200)
    def front(s,p,z=0.):return V((p[0]-s.V['F'][2])/200,s.y(p[1]),z)
    def rng(s,k,py,near=None):
        ok=s.V[k][0].lay[s.V[k][1]][1];v=np.where(ok[int(np.clip(round(py),0,511))])[0]
        if near is not None:v=v[(v>=near[0])&(v<=near[1])]
        return (v[0],v[-1]) if len(v)>2 else None
    def G(s,P):
        """겉면 자리 → 세 원화의 화소"""
        py=s.gy-P[...,1]*200/s.vs;zf,zb=s.far;g={'S':np.stack([s.V['S'][2]+P[...,2]*200,py],-1)}
        if 'F' in s.V:g['F']=np.stack([s.V['F'][2]+P[...,0]*200,py-np.clip(zf-P[...,2],0,2)*200*s.tl['F']],-1)
        if 'B' in s.V:g['B']=np.stack([s.V['B'][2]-P[...,0]*200,py-np.clip(P[...,2]-zb,0,2)*200*s.tl['B']],-1)
        return g
    def K(s,N,q=1.5):
        o={'S':np.clip(np.abs(N[...,0])*q-.18,0,1)+.02}
        if 'F' in s.V:o['F']=np.clip(N[...,2]*1.25+N[...,1]*.30,0,1)
        if 'B' in s.V:o['B']=np.clip(-N[...,2]*1.25+N[...,1]*.12,0,1)
        return o
    def lum(s,k,G,sg):
        A,n=s.V[k][:2];key=(k,sg)
        if not hasattr(s,'_l'):s._l={}
        if key not in s._l:
            l=(A.lay[n][0]@np.array([.3,.59,.11],np.float32));l=cv2.resize(l,(A.h,A.h),interpolation=cv2.INTER_AREA);b=cv2.GaussianBlur(l,(0,0),sg);w=cv2.GaussianBlur(l,(0,0),sg*6);s._l[key]=np.clip((b-w)/(w*.55+9),-1,1)
        return cv2.remap(s._l[key],G[...,0].astype(np.float32),G[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    def body(s,ys,zc,W,nu=60,nv=44,rel=.045,sg=2.2,g=1.,back=1.5,face=.9,sm=1.2,fn=None,ao=.45,dens=1.6,wx=1.,near=None,tag='body',shape=None,fy=lambda y:y,grow=False,edge=None,hang=False):
        """ys = (꼭대기, 바닥) 줄, zc = 가장 넓은 자리의 옆 원화 x. back = 꼬리 쪽이 뾰족해지는 정도"""
        t=np.linspace(0,1,nv);py=ys[0]+(ys[1]-ys[0])*(1-(1-t)**1.25*1.)if False else ys[0]+(ys[1]-ys[0])*t**.92;L=[]
        for q in py:
            a=s.rng('S',q,near);b=s.rng('F',fy(q)) if 'F' in s.V else None;L.append((*(a or (np.nan,)*2),*(b or (np.nan,)*2)))
        L=np.array(L,float)
        for j in range(4):
            v=L[:,j];ok=~np.isnan(v);L[:,j]=gf1(np.interp(np.arange(nv),np.where(ok)[0],v[ok]),sm)
        if edge:L=np.stack([np.interp(py,*np.array(e,float).T) for e in edge],1)   # 윤곽을 직접 줄 때: 뒤끝·앞끝(옆 원화 x), 왼끝·오른끝(앞 원화 x) 을 (줄, x) 표로
        if grow:L[:,0]=np.minimum.accumulate(L[:,0]);L[:,2]=np.minimum.accumulate(L[:,2]);L[:,1]=np.maximum.accumulate(L[:,1]);L[:,3]=np.maximum.accumulate(L[:,3])   # 아래로 갈수록 좁아지지 않는 더미
        th=np.linspace(-np.pi,np.pi,nu+1);c,sn=np.cos(th),np.sin(th);P=np.zeros((nv,nu+1,3));x0=s.V['S'][2];f0=s.V['F'][2]
        for i in range(nv):
            a,b,l,r=L[i];m=np.clip(zc,a+(b-a)*.3,b-(b-a)*.25);z=np.where(c>0,m+(b-m)*np.abs(c)**face,m-(m-a)*np.abs(c)**(face*(1+.35*(back-1))));xx=np.where(c>0,np.sign(sn)*np.abs(sn)**face,np.sign(sn)*np.abs(sn)**(1+(back-1)*t[i]));hw=np.where(sn>0,r-f0,f0-l)*wx;P[i]=np.stack([xx*hw/200,np.full(nu+1,s.y(py[i])),(z-x0)/200],-1)
        if shape:P=shape(P,t,th)
        top=P[:1].mean(1,keepdims=True)+V(0,.004,0);bot=P[-1:]*V(.86,0,.90)+V(0,-.002,0);bot[...,2]+=P[-1,:,2].mean()*.10;bot=P[-1:]*.05+P[-1:].mean(1,keepdims=True)*.95 if hang else bot;P=np.concatenate([P[:1]*.03+top*.97,P,bot]);P[:,-1]=P[:,0]
        for _ in range(2):
            du=np.gradient(P,axis=1);du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2;N=nz(np.cross(np.gradient(P,axis=0),du)+1e-12);ct=P[:,:-1].mean((0,1));N=N*np.where(((P-ct)*N).sum()<0,-1,1)
            if _==0:G=s.G(P);K=s.K(N);d=sum(s.lum(k,G[k],sg)*K[k]**2 for k in K)/(sum(K[k]**2 for k in K)+1e-6);e=np.ones(len(P));e[0]=.2;e[-1]=0;e[-2]=.5;P=P+N*(d*rel*e[:,None])[...,None];P[:,-1]=P[:,0];P[...,1]=np.maximum(P[...,1],-.004)
        s.P,s.N=P,N;G=s.G(P);K=s.K(N);R_=[(s.V[k][0],s.V[k][1],G[k],K[k]) for k in K];s.i=s.M.add(P,W,art(R_,g,ao,.30,3.,fn),N,True,dens,tag);s.Q=P[1:-1].reshape(-1,3);s.QN=N[1:-1].reshape(-1,3);return s.i
    def trunk(s,st,wx,W,nu=48,nv=44,rel=.04,sg=2.2,g=1.,face=.85,ease=.92,x0=0.,ao=.45,dens=1.6,tag='body',main=True,views=None,q=1.5,fn=None,lay=None):
        """누운 몸통·머리·턱: 옆 원화의 띠 st=[(x,y,반높이)…] 를 등뼈 삼고 반폭 wx(m) 를 준 덩어리. 옆·앞·뒤 원화를 겉면 방향대로 비추고 결만큼 도드라지게 한다"""
        tv=np.linspace(0,1,nv);c,x,l,r=band(st,tv,200);wx=np.asarray(wx,float);w=np.interp(tv,np.linspace(0,1,len(wx)),wx);w=gf1(w,1.2);th=np.linspace(-np.pi,np.pi,nu+1);cs,sn=np.cos(th),np.sin(th);e=lambda v,p:np.sign(v)*np.abs(v)**p;P=np.zeros((nv,nu+1,3));X0=s.V['S'][2]
        for i in range(nv):u=e(cs,ease)*np.where(cs>0,r[i],l[i]);z=c[i]+np.outer(u,x[i]);P[i]=np.stack([x0+e(sn,face)*w[i],s.y(z[:,1]),(z[:,0]-X0)/200],-1)
        P[:,-1]=P[:,0];ct=P[:,:-1].mean(1)[:,None]
        for _ in range(2):
            du=np.gradient(P,axis=1);du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2;N=nz(np.cross(np.gradient(P,axis=0),du)+1e-12);N=N*np.where(((P-ct)*N).sum(-1,keepdims=True)<0,-1,1);G=s.G(P);K=s.K(N,q)
            if _==0:
                en=np.clip(np.minimum(tv,1-tv)*14,0,1);d=sum(s.lum(k,G[k],sg)*K[k]**2 for k in K)/(sum(K[k]**2 for k in K)+1e-6);P=P+N*(d*rel*en[:,None])[...,None];P[:,-1]=P[:,0]
        L=[(s.V[k][0],lay or s.V[k][1],G[k],K[k]) for k in K if views is None or k in views];i=s.M.add(P,W,art(L,g,ao,.30,3.,fn),N,True,dens,tag)
        if main:s.P,s.N=P,N;s.Q=P[1:-1].reshape(-1,3);s.QN=N[1:-1].reshape(-1,3);s.i=i
        return i
    def on(s,k,p,off=0.,sd=1):
        """원화 화소 → 겉면 위의 자리(바깥으로 off). k='S' 는 sd=+1 왼쪽/-1 오른쪽, 'F' 앞, 'B' 뒤. 윤곽 밖이면 가장자리에서 그대로 이어 나간다"""
        if k=='S':q=s.side(p);d=np.hypot(s.Q[:,1]-q[1],s.Q[:,2]-q[2]);ok=s.Q[:,0]*sd>=0;ax=0
        else:
            q=s.front(p) if k=='F' else V(-(p[0]-s.V['B'][2])/200,s.y(p[1]),0);G=s.G(s.Q)[k];d=np.hypot(*(G-np.array(p,float)).T)/200;ok=s.QN[:,2]*(1 if k=='F' else -1)>-.15;ax=2
        i=np.where(ok)[0];i=i[np.argsort(d[i])[:4]];w=1/(d[i]+.01);w/=w.sum();c=(s.Q[i]*w[:,None]).sum(0);n=nz((s.QN[i]*w[:,None]).sum(0))
        if k=='S':c=V(c[0],q[1],q[2])
        elif d[i].min()>.03:c=V(q[0],c[1]+(0 if k!='S' else 0),c[2])
        return c+n*off
    def hug(s,P,off=.02,k=1.):
        """자리들을 가장 가까운 겉면 쪽으로 k 만큼 당겨 off 만큼 띄운다"""
        o=[]
        for p in np.asarray(P,float):i=np.argsort(((s.Q-p)**2).sum(1))[:4];q=s.Q[i].mean(0)+nz(s.QN[i].mean(0))*off;o.append(p*(1-k)+q*k)
        return np.array(o)
    def cable(s,k,st,r,W,off=None,sd=1,g=1.1,nu=9,nv=22,flat=.8,tag='cable',dens=1.9,tip=False,path=None,ao=.45,bump=None,lay=None,arc=.95,fn=None,lay2=None):
        """원화의 띠 st=[(x,y,반폭)…] 를 겉면 위에 굵은 줄기로 얹는다. r = 반지름 목록(m, None 이면 원화 폭), off = 겉면에서 뜨는 높이 목록, path = 자리를 직접 줄 때"""
        A,n=s.V[k][:2];n=lay or n;tv=np.linspace(0,1,nv);c,x,l,rr=band(st,tv,200);pw=np.array([q[2] for q in st],float)/200;r=pw if r is None else np.asarray(r,float);f=lambda a:np.interp(tv,np.linspace(0,1,len(np.atleast_1d(a))),np.atleast_1d(a));off=f(0. if off is None else off)
        if path is None:C=np.array([s.on(k,c[i],off[i],sd) for i in range(nv)]);C[1:-1]=C[1:-1]*.4+(C[:-2]+C[2:])*.3;C=gf1(C,1.2,axis=0,mode='nearest')
        else:C=cat(np.asarray(path,float),np.linspace(0,len(path)-1,nv))
        Rr=f(r);T=nz(np.gradient(C,axis=0));ref=np.array([(V(sd,0,0) if k=='S' else V(0,0,1 if k=='F' else -1))]*nv);U=nz(ref-T*(ref*T).sum(1,keepdims=True)+1e-9);Xd=nz(np.cross(T,U));th=np.linspace(-np.pi,np.pi,nu+1);cs,sn=np.cos(th),np.sin(th);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);G=np.zeros((nv,nu+1,2))
        # 화면에서의 띠 가로 방향이 Xd 와 같은 쪽이 되게
        scr=np.stack([Xd[:,2],-Xd[:,1]],1) if k=='S' else np.stack([Xd[:,0]*(1 if k=='F' else -1),-Xd[:,1]],1);sg=np.sign((scr*x).sum(1).sum()) or 1
        for i in range(nv):
            q=1. if bump is None else bump(th,tv[i]);o=np.outer(sn*Rr[i]*q,Xd[i])+np.outer(cs*Rr[i]*q*flat,U[i]);P[i]=C[i]+o;O[i]=np.outer(sn,Xd[i])+np.outer(cs,U[i]);G[i]=c[i]+np.outer(np.sin(np.clip(np.abs(th),0,np.pi))*np.sign(th)*sg*(l[i]+rr[i])*.5*arc,x[i])
        P[...,1]=np.maximum(P[...,1],-.004);P[:,-1]=P[:,0]
        if tip:P[-1]=C[-1]+(P[-1]-C[-1])*.05
        w=W if callable(W) else (lambda p,i,j,W=W:W);k0=np.clip(np.abs(O@V(1,0,0)) if k=='S' else O[...,2]*(1 if k=='F' else -1),0,1)**.7+.03;GG=s.G(P);L=[(A,n,G,k0)]
        for q,v in (('F',np.clip(O[...,2]*1.1-.15,0,1)),('B',np.clip(-O[...,2]*1.1-.15,0,1)),('S',np.clip(np.abs(O[...,0])-.35,0,1))):   # 옆에서 뜬 줄기를 앞·뒤에서 보면 그쪽 원화를 비춘다
            if q!=k and q in s.V:L.append((s.V[q][0],lay2 or s.V[q][1],GG[q],v))
        return s.M.add(P,w,art(L,g,ao,.35,fn=fn),O,True,dens,tag)
    def chip(s,k,c,hw,hh,W,sk=.35,off=.018,th=.016,g=1.25,sd=1,lay='all',tilt=0.):
        """원화의 네모난 판(칩)을 겉면에 비스듬히 박는다. c = 가운데 화소, hw·hh = 반폭·반높이 화소, sk = 옆으로 기운 정도"""
        p=s.on(k,c,off,sd);i=np.argsort(((s.Q-p)**2).sum(1))[:9];n=nz(s.QN[i].mean(0)+Y*tilt);r=(Z if k=='S' else X*(1 if k=='F' else -1));r=nz(r-n*(r@n));u=nz(np.cross(n,r));u=u if u[1]>0 else -u;a=np.linspace(-1,1,4);P=np.zeros((4,4,3));G=np.zeros((4,4,2))
        for y in range(4):
            for x in range(4):q=a[x]*hw+sk*hh*-a[y];P[y,x]=p+r*(q/200)-u*(a[y]*hh/200)+n*(.004*(1-max(abs(a[x]),abs(a[y]))));G[y,x]=(c[0]+q,c[1]+a[y]*hh)
        w=W(p) if callable(W) else W;quad(s.M,G,P,w,s.V[k][0],lay,n,g,.25,.35,th,'chip',2.4,gb=.5)
        for e in ((0,slice(None)),(-1,slice(None)),(slice(None),0),(slice(None),-1)):   # 판의 옆면
            q=P[e];gq=G[e];s.M.add(np.stack([q,q-n*th]),w,art([(s.V[k][0],lay,np.stack([gq,gq]),np.ones((2,4)))],g*.8,.3,.3),np.broadcast_to(nz(q.mean(0)-p),(2,4,3)),False,1.6,'chip')
def rodr(a,d):
    t=math.radians(d);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return I3+math.sin(t)*K+(1-math.cos(t))*K@K
class Slug(Hum):
    """더미 동작. 뼈 b 마다 'b' = 옮김(m), 'b_' = 돌림(도), 'b@' = 비스듬한 축으로 돌림(축×도, 벽·유리가 넘어질 때). hip = 전체 옮김, rot = 전체 기울기(바닥의 PV 를 축으로). spr = 늘어지는 뼈 {이름:(부모,_,빠르기,감쇠,한계)} 는 'b_' 를 늦게 따라간다"""
    def __init__(s,R,spr={},pv=(0,0,0)):
        s.R=R;s.J=R.J;s.warn={};s.spr=dict(spr);s.WG=[];s.LOG={};s.LIFT={};s.pv=V(*pv);s.BASE={'hip':np.zeros(3),'rot':np.zeros(3)};s.nb=[n for n in R.order if n!='root']
        for n in s.nb:s.BASE[n]=np.zeros(3);s.BASE[n+'_']=np.zeros(3);s.BASE[n+'@']=np.zeros(3)
    def solve(s,c,y=None):
        q=y or {};R,J=s.R,s.J;G=E(*c['rot']);P={'root':J['root'].copy()};W={'root':I3}
        for n in s.nb:
            pa=R.P[n];r=c[n+'_'].copy();a=c[n+'@'];av=np.linalg.norm(a);L=I3 if av<1e-6 else rodr(a/av,av)
            if n in q:r[0]=q[n][0];r[2]=q[n][1]
            if pa=='root':P[n]=s.pv+c['hip']+G@(J[n]+c[n]-s.pv);W[n]=G@L@E(*r)
            else:P[n]=P[pa]+W[pa]@(J[n]-J[pa]+c[n]);W[n]=W[pa]@L@E(*r)
        s.P,s.W=P,W;return P,W
    def drive(s,c):return {n:[c[n+'_'][0],c[n+'_'][2]] for n in s.spr}
    def loop(s,f,T):return (lambda t:s.mk(**f(t/T))),T
def hrig(bones):
    """[(이름,(자리),(끝),부모)…]"""
    R=Rig();R.add('root',V(0,0,0),V(0,.1,0))
    for n,a,b,p in bones:R.add(n,V(*a),V(*b),p)
    return R
def blob(*L):
    """자리로 재는 무게: [(이름,(x,y,z),(폭 x,y,z))…] 가까운 뼈일수록 많이(부드러운 덩어리)"""
    B=[(n,V(*c),V(*w)) for n,c,w in L]
    def f(p,i=0,j=0):
        w={}
        for n,c,q in B:w[n]=w.get(n,0)+math.exp(-(((p-c)/q)**2).sum())+1e-9
        t=sum(w.values());w={n:v/t for n,v in w.items() if v/t>.02};t=sum(w.values());return {n:v/t for n,v in w.items()}
    return f
