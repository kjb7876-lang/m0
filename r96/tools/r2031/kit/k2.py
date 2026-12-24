"""새 몹 공방(R2031~) — lib.py(격자 조각·그늘·그림판)와 proj.py(원화 투영) 위의 묶음 도구.
몹 하나 = 원화 폴더 하나. 앞 +Z, 몹의 오른쪽 -X, 1 m = 원화 200 화소, 바닥 = 원화 fl 줄."""
import os,math
import swt_shim
from lib import *
from lib import tube as _tube,loft as _loft
from proj import View,orth,fit,texpos,at
from swatch import Art,sharpen,spline,lum
pi=math.pi;SX={'R':-1,'L':1}
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
AS=ROOT+'/r96/runtime-text/assets/'
def mir(p,s):return np.asarray(p,float)*V(SX[s],1,1)
def el(x,y,rx,ry=None,n=32):ry=ry or rx;return [(x+rx*math.cos(a),y+ry*math.sin(a)) for a in np.linspace(0,2*pi,n)[:-1]]
class Mob:
    def __init__(s,art,seed=1,cx=256,fl=484,side=-38,sp=5,fp=4,bp=6,cs=None,cb=None,files=('walk_down4','walk_side6','walk_up4'),fr=(0,0,0),k=200.):
        A=(art if art[0]=='/' else AS+art)+'/';s.F,s.S,s.B=[Art(A+f+'.webp',512,i) for f,i in zip(files,fr)];s.cx,s.fl,s.k=cx,fl,k;s.R=Rig();s.M=Model(seed);s.SW={'leg1':np.full((8,8,3),90,np.uint8)};s.rs=np.random.RandomState(seed);s.WID={}
        s.VW={'F':View(s.F,0,fp),'S':View(s.S,side,sp,1),'B':View(s.B,180,bp)};c={'F':cx,'S':cs or cx,'B':cb or cx};s.PX={v:(k,c[v],k,fl) for v in 'FSB'}
    def both(s,yaw,pitch,art=None):
        """옆 원화 한 장뿐인 몹: 오른쪽은 원화 그대로, 왼쪽은 원화를 뒤집어 비춘다. lay2 로 층을 뜬다"""
        import copy;a=art or s.S;f=copy.copy(a);f.rgb,f.al,f.fill=a.rgb[:,::-1].copy(),a.al[:,::-1].copy(),a.fill[:,::-1].copy();s.VW={'S':View(a,-yaw,pitch),'F':View(f,yaw,pitch)}
    def lay2(s,name,keep,cut=(),soft=10,patch=None):
        fl=lambda Q:[[(511-x,y) for x,y in q] for q in Q];s.VW['S'].lay(name,keep,cut,soft=soft,patch=patch);s.VW['F'].lay(name,fl(keep),fl(cut),soft=soft,patch=(-patch[0],patch[1]) if patch else None)
    def E(s,x,y,z=0.):return V((x-s.cx)/s.k,(s.fl-y)/s.k,z)
    def bone(s,n,h,t,p=None):return s.R.add(n,np.asarray(h,float),np.asarray(t,float),p)
    def lay(s,name,F=None,S=None,B=None,cF=(),cS=(),cB=(),soft=10,patch={},box={}):
        for v,q,c in (('F',F,cF),('S',S,cS),('B',B,cB)):
            if q:s.VW[v].lay(name,q,c,soft=soft,patch=patch.get(v),box=box.get(v))
    def mark(s):return len(s.M.parts)
    def paint(s,name,i0=None,parts=None,T='fit',q=1,g=1.,ao=.5,top=.35,pw=3.,fn=None,vs=None,bias={},tint=(1,1,1)):
        """i0 부터 지금까지 지은 조각을 한 묶음으로 원화의 name 자리에 맞춰 비춘다"""
        P=parts or s.M.parts[(len(s.M.parts)-1 if i0 is None else i0):];VW={v:s.VW[v] for v in (vs or s.VW) if name in s.VW[v].L}
        T=fit(P,VW,name,q) if T=='fit' else {v:s.PX[v] for v in VW} if T=='px' else {v:t for v,t in T.items() if v in VW}
        for p in P:p['paint']=orth(p,VW,name,T,g=g,ao=ao,top=top,pw=pw,fn=fn,bias=bias,tint=tint)
        return T
    def strip(s,name,art,pts,size=(64,256),lo=.75,hi=1.4,edge=True):
        """원화에서 가운데 줄을 따라 곧게 편 띠. pts (x,y,반폭). 실제 좌우 윤곽 폭도 WID 에 적는다"""
        a={'F':s.F,'S':s.S,'B':s.B}.get(art,art);W,H=size;Q,L=spline([tuple(map(float,p)) for p in pts],H);C=Q[:,:2];h=np.maximum(Q[:,2],1.);Tn=np.gradient(C,axis=0);Tn/=np.linalg.norm(Tn,axis=1,keepdims=True)+1e-9;Nn=np.stack([-Tn[:,1],Tn[:,0]],1);E_=[]
        for sg in (1,-1):
            e=np.zeros(H)
            for i in range(H):
                l=h[i]*lo
                if edge:
                    for r in np.arange(h[i]*lo,h[i]*hi+.01,.25):
                        x,y=C[i]+sg*Nn[i]*r
                        if a.al[int(np.clip(round(y),0,511)),int(np.clip(round(x),0,511))]<128:break
                        l=r
                else:l=h[i]
                e[i]=l
            E_.append(cv2.GaussianBlur(e[:,None],(1,0) if False else (1,5),0)[:,0])
        u=(np.arange(W)+.5)/W;o=E_[0][:,None]*np.clip(1-2*u,0,1)*.94-E_[1][:,None]*np.clip(2*u-1,0,1)*.94;x=C[:,:1]+Nn[:,:1]*o;y=C[:,1:]+Nn[:,1:]*o
        s.SW[name]=sharpen(np.clip(cv2.remap(a.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2);s.WID[name]=(E_[0]/s.k,E_[1]/s.k,L/s.k)
    # ---------- 모양 ----------
    def tube(s,C,r,W,nu=7,nv=None,up=None,flat=1.,tag='tube',dens=1.,bump=None,tip=None,paint=None):
        if callable(r):r=[r(x) for x in np.linspace(0,1,13)]
        if np.ndim(r)==0:r=[r,r]
        if getattr(W,'pos',0):
            i=_tube(s.M,[np.asarray(c,float) for c in C],r,lambda t:{'root':1.},paint or Paint('leg1'),nu=nu,nv=nv or max(3,3*len(C)-2),up=up,flat=flat,tag=tag,dens=dens,bump=bump,tip=tip);q=s.M.parts[-1];q['W']=[[W(p) for p in r_] for r_ in np.asarray(q['P'])];return i
        return _tube(s.M,[np.asarray(c,float) for c in C],r,W if callable(W) else (lambda t:W),paint or Paint('leg1'),nu=nu,nv=nv or max(3,3*len(C)-2),up=up,flat=flat,tag=tag,dens=dens,bump=bump,tip=tip)
    def sweep(s,C,AXs,AYs,S,sec,W,tag='sweep',dens=1.,cap=(1,1),nb=0.,paint=None):
        """sec 단면(닫힌 다각형, 첫 점=끝 점 자동), C 가운데 줄, S 줄마다 (가로, 세로) 배율. cap 앞뒤를 막는다"""
        sec=np.asarray(sec,float);sec=np.vstack([sec,sec[:1]]);C=[np.asarray(c,float) for c in C];n=len(C);S=[(q,q) if np.ndim(q)==0 else q for q in S]
        AXs=[np.asarray(AXs,float)]*n if np.ndim(AXs)==1 else AXs;AYs=[np.asarray(AYs,float)]*n if np.ndim(AYs)==1 else AYs;rows=[(C[i],AXs[i],AYs[i],S[i],0,i/(n-1)) for i in range(n)]
        if cap[0]:d=nz(C[0]-C[1]);rows=[(C[0]+d*1e-4,AXs[0],AYs[0],(1e-3,1e-3),d,0.),(C[0],AXs[0],AYs[0],(S[0][0]*.999,S[0][1]*.999),d,0.)]+rows
        if cap[1]:d=nz(C[-1]-C[-2]);rows+=[(C[-1],AXs[-1],AYs[-1],(S[-1][0]*.999,S[-1][1]*.999),d,1.),(C[-1]+d*1e-4,AXs[-1],AYs[-1],(1e-3,1e-3),d,1.)]
        nv,nu=len(rows),len(sec);P=np.zeros((nv,nu,3));O=np.zeros_like(P);Wl=[]
        for i,(c,ax,ay,k,d,t) in enumerate(rows):
            o=np.outer(sec[:,0]*k[0],ax)+np.outer(sec[:,1]*k[1],ay);P[i]=c+o;O[i]=nz(o)*(.25 if np.ndim(d) else 1)+(d if np.ndim(d) else 0);Wl.append(t)
        i=s.M.add(P,W if (isinstance(W,dict)) else (lambda p,i,j:W(p)) if getattr(W,'pos',0) else [[W(t)]*nu for t in Wl],paint or Paint('leg1'),O,True,dens,tag,nb=nb);return i
    def box(s,c,h,W,A=np.eye(3),bev=.18,taper=(1,1),tag='box',dens=1.,paint=None,ax=2):
        """모 깎은 상자. h 반폭(가로,세로,깊이), A 세 축(줄), taper 끝(+깊이) 쪽 가로세로 배율, 길이 방향 = 셋째 축"""
        c=np.asarray(c,float);a,b,d=h;m=min(a,b,d)*bev*2;ex,ey,ez=A;k=lambda t:(1+(taper[0]-1)*t,1+(taper[1]-1)*t)
        u,v=1-m/a,1-m/b;sec=[(-u,-1),(u,-1),(1,-v),(1,v),(u,1),(-u,1),(-1,v),(-1,-v)];r=[];S=[]
        for z,q in ((-d,0),(-d+m,1),(d-m,1),(d,0)):t=(z+d)/(2*d);kx,ky=k(t);r.append(c+ez*z);S.append((a*kx*(1 if q else 1-m/a),b*ky*(1 if q else 1-m/b)))
        return s.sweep(r,ex,ey,S,sec,W,tag,dens,paint=paint)
    def lathe(s,c,d,pts,W,nu=14,up=None,tag='lathe',dens=1.,sq=1.,nb=.1,paint=None):
        """돌려 깎기: c 시작점, d 축 방향, pts [(축 따라 간 거리, 반지름)]"""
        c=np.asarray(c,float);d=nz(d);up=np.asarray(up,float) if up is not None else (Y if abs(d[1])<.9 else Z);a=nz(np.cross(up,d));b=np.cross(d,a);n=len(pts);P=np.zeros((n,nu+1,3));O=np.zeros_like(P);p=np.array(pts,float)
        for i in range(n):
            t0,t1=p[max(0,i-1)],p[min(n-1,i+1)];dt,dr=t1-t0;m=math.hypot(dt,dr)+1e-9
            for j in range(nu+1):q=2*pi*(j%nu)/nu;e=a*math.sin(q)+b*math.cos(q)*sq;P[i,j]=c+d*p[i,0]+e*max(p[i,1],1e-4);O[i,j]=e*(dt/m)-d*(dr/m)+1e-3*e
        return s.M.add(P,W if isinstance(W,dict) else (lambda p,i,j:W(p)),paint or Paint('leg1'),O,True,dens,tag,nb=nb)
    def loft(s,rings,W,nu=16,nv=None,p=2.,disp=None,tag='loft',dens=1.,cap=(0,0),paint=None,nb=0.,arc=None):
        """rings [(중심, 가로반폭, 앞뒤반폭[, 가로축, 앞축])] 각 0 = 앞축. p 는 네모진 정도(2 = 타원). disp(th,t)→배율"""
        rings=[(np.asarray(r[0],float),r[1],r[2],r[3] if len(r)>3 else X,r[4] if len(r)>4 else Z) for r in rings];n=len(rings);nv=nv or 2*n-1;t=np.linspace(0,n-1,nv);C=cat([r[0] for r in rings],t);Q=np.maximum(cat([[r[1],r[2]] for r in rings],t),.001);AX=nz(cat([r[3] for r in rings],t));AY=nz(cat([r[4] for r in rings],t));lo,hi=arc or (-pi,pi);th=np.linspace(lo,hi,nu+1);c_,s_=np.cos(th),np.sin(th);k0=(np.abs(c_)**p+np.abs(s_)**p)**(-1/p);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
        for i in range(nv):k=k0*(1. if disp is None else disp(th,i/(nv-1)));o=np.outer(s_*k*Q[i,0],AX[i])+np.outer(c_*k*Q[i,1],AY[i]);P[i]=C[i]+o;O[i]=np.outer(s_/Q[i,0],AX[i])+np.outer(c_/Q[i,1],AY[i]);O[i]=nz(O[i])
        T=nz(np.gradient(C,axis=0));dr=np.gradient(Q.mean(1));ds=np.linalg.norm(np.gradient(C,axis=0),axis=1)+1e-6
        for i in range(nv):O[i]=nz(O[i]-T[i]*np.clip(dr[i]/ds[i],-3,3))
        if arc is None:P[:,-1]=P[:,0]
        W_=W if isinstance(W,dict) else (lambda p,i,j:W(p)) if getattr(W,'pos',0) else [[W(i/(nv-1))]*(nu+1) for i in range(nv)]
        return s.M.add(P,W_,paint or Paint('leg1'),O,arc is None,dens,tag,nb=nb)
    def ball(s,c,r,W,A=np.eye(3),nv=9,nu=14,t=(0,1),disp=None,tag='ball',dens=1.,paint=None):
        """타원 공. A 세 축(줄), 둘째 축이 극. disp(방향)→바깥으로 밀기(m)"""
        c=np.asarray(c,float);r=np.broadcast_to(np.asarray(r,float),(3,));P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);A=np.asarray(A,float)
        for i,a in enumerate(np.linspace(t[0]*pi,t[1]*pi,nv)):
            for j in range(nu+1):b=2*pi*(j%nu)/nu;d=V(math.sin(a)*math.sin(b),math.cos(a),math.sin(a)*math.cos(b));n=nz(d/r);q=d*r+(n*disp(d) if disp else 0);P[i,j]=c+q@A;O[i,j]=n@A
        return s.M.add(P,W if isinstance(W,dict) else (lambda p,i,j:W(p)),paint or Paint('leg1'),O,True,dens,tag)
    def seg(s,name,ctrl,W,up,nv=14,nu=8,tag='limb',rk=1.,flat=.95,dens=1.4,gain=1.,ao=.45,top=.5,vd=None,mirx=False,back=.72,end=None,rmin=.004,fn=None):
        """원화에서 편 띠(strip)의 좌우 윤곽을 그대로 폭으로 쓰는 팔다리. up = 띠의 한가운데가 보는 쪽"""
        el_,er,_=s.WID[name];el_,er=(er,el_) if mirx else (el_,er);t=np.linspace(0,1,nv);path=cat(np.asarray(ctrl,float),t*(len(ctrl)-1));l=np.maximum(np.interp(t,np.linspace(0,1,len(el_)),el_)*rk,rmin);r=np.maximum(np.interp(t,np.linspace(0,1,len(er)),er)*rk,rmin)
        if end:l[-1]=r[-1]=end
        Tn=nz(np.gradient(path,axis=0));th=np.linspace(0,2*pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
        for i in range(nv):a=nz(np.cross(Tn[i],up));b=np.cross(a,Tn[i]);c,s_=np.cos(th),np.sin(th);w=np.where(c>0,r[i],l[i]);h=(l[i]+r[i])/2*flat;o=np.outer(c*w,a)+np.outer(s_*h,b);P[i]=path[i]+o;O[i]=o+1e-6*b
        P[:,-1]=P[:,0];c0=s.SW[name].astype(np.float32);c0=c0[:,::-1] if mirx else c0
        def f(o,H,W_,hm,wm,rr):
            u=(np.arange(W_)+.5)/W_;bk=u>.5;u=np.where(u<.5,1-2*u,2*u-1);v=(np.arange(H)+.5)/H;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.4);q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_LINEAR)
            q=q*np.where(bk,back,1.)[None,:,None]*(1 if vd is None else np.interp(v,np.linspace(0,1,len(vd)),vd)[:,None,None])*gain;return fn(q,u,v) if fn else q
        return s.M.add(P,W if isinstance(W,dict) else (lambda p,i,j:W(p)) if getattr(W,'pos',0) else [[W(x)]*(nu+1) for x in t],Paint('leg1',fn=f,grain=0,ao=ao,top=top),O,True,dens,tag)
    def skirt(s,rows,W,hem,nu=40,arc=(-pi,pi),fold=None,tag='cloth',dens=1.2,lining=.45,thick=.010,paint=None,p=2.):
        """해진 천 통. rows [(높이, 가로반폭, 앞뒤반폭, 중심x, 중심z)] 위→아래, hem(th)→끝에서 위로 올라가는 길이(m), fold(th,t)→배율. 안감도 붙인다"""
        n=len(rows);R_=np.array(rows,float);nv=max(6,2*n-1);t=np.linspace(0,n-1,nv);Q=cat(R_,t);th=np.linspace(*arc,nu+1);full=abs(arc[1]-arc[0]-2*pi)<1e-6;h=np.array([hem(a) for a in th]);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
        if full:h[-1]=h[0]
        c_,s_=np.cos(th),np.sin(th);k0=(np.abs(c_)**p+np.abs(s_)**p)**(-1/p)
        for i in range(nv):
            v=i/(nv-1);k=k0*(1. if fold is None else fold(th,v));P[i,:,0]=Q[i,3]+s_*k*Q[i,1];P[i,:,1]=Q[i,0]+h*v**2;P[i,:,2]=Q[i,4]+c_*k*Q[i,2];O[i]=np.stack([s_,0*s_+.12,c_],-1)
        if full:P[:,-1]=P[:,0]
        w=W if isinstance(W,dict) else (lambda p,i,j:W(p));a=s.M.add(P,w,paint or Paint('leg1'),O,full,dens,tag)
        if lining:s.M.add(P-O*V(1,0,1)*thick,w,Paint('lining',gain=lining,ao=.3,len_=.5,wid=.4),-O,full,.35,'lining')
        return a
def pos(f):f.pos=1;return f
def autoW(R,bones,pw=4.,mx=3,keep=None):
    """자리에서 가까운 뼈(마디 선분)일수록 큰 무게. keep(p)→다른 무게와 섞기"""
    S=[(b,R.J[b],R.T[b]) for b in bones]
    def f(p):
        o={}
        for b,a,c in S:d=c-a;t=np.clip((p-a)@d/(d@d+1e-12),0,1);o[b]=1/(np.linalg.norm(p-a-d*t)+.015)**pw
        q=sorted(o.items(),key=lambda x:-x[1])[:mx];z=sum(v for _,v in q);return {b:v/z for b,v in q}
    return pos(f)
def blendW(a,b,k):
    """k(p)=0 이면 a, 1 이면 b"""
    fa=a if callable(a) else (lambda p:a);fb=b if callable(b) else (lambda p:b)
    return pos(lambda p:(lambda t:mix((1-t,fa(p)),(t,fb(p))))(float(np.clip(k(p),0,1))))
def spikes(seed,n,lo,hi,pw=1.):
    """해진 끝단: 둘레에 n 개의 뾰족한 이. 값 = 끝에서 위로 올라간 길이(이 끝 0~lo, 골 hi)"""
    r=np.random.RandomState(seed);c=(np.arange(n)+r.rand(n)*.6)/n*2*pi-pi;tp=lo*r.rand(n);w=pi/n*1.05
    def f(a):
        a=(a+pi)%(2*pi)-pi;d=np.abs((a-c+pi)%(2*pi)-pi);i=int(np.argmin(d));return tp[i]+(hi-tp[i])*min(1.,d[i]/w)**pw
    return f
def flat_col(c,ao=.3,top=.3,noise=.06):
    c=np.array(c,np.float32)
    def f(o,H,W,hm,wm,r):n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),1.6);n/=n.std()+1e-6;return c[None,None]*(1+noise*n)[...,None]
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top)
def eye_paint(core,edge,k=1.):
    a,b=np.array(core,np.float32),np.array(edge,np.float32)
    def f(o,H,W,hm,wm,r):v=np.linspace(0,1,H)[:,None,None];return (a+(b-a)*np.clip(v*1.3-.1,0,1)).repeat(W,1)*k
    return Paint('leg1',fn=f,grain=0,ao=.1,top=0)
