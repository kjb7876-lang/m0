"""개·늑대·여우 공용: 옆 원화를 그대로 비춘 몸통(trunk)·머리(skull)·다리(leg)·발(paw)·꼬리(tail)·귀(ear)·털 다발(tufts), 그리고 공용 동작(Gait).
K = 옆 원화 좌표를 3D 로 바꾸는 자(Px): z=(x-X0)/200, y=(FY-y)/200. 앞 +Z, 오른쪽 -X."""
from quad import *
from cloth import planar
from scipy.interpolate import PchipInterpolator as PC
class Px:
    def __init__(s,X0,FY,k=200.):s.X0,s.FY,s.k=X0,FY,k
    def __call__(s,x,y,w=0.):return V(w,(s.FY-y)/s.k,(x-s.X0)/s.k)
    def inv(s,p):return (s.X0+p[2]*s.k,s.FY-p[1]*s.k)
def rigc(hip,chest,neck,head,nose,F,B,tails=((),),jaw=None,ears=None,extra=()):
    """tails = 꼬리마다 점 목록(첫 꼬리 t0.., 둘째 g0..), jaw=(시작,끝), ears=(뿌리,끝) 은 +X 로"""
    ex=list(extra)
    if jaw:ex.append(('jaw',jaw[0],jaw[1],'head'))
    if ears:
        for s in 'RL':m=V(SX[s],1,1);ex.append(('ear'+s,V(*ears[0])*m,V(*ears[1])*m,'head'))
    for n,T in zip('tgq',tails):
        for i in range(len(T)-1):ex.append((n+str(i),T[i],T[i+1],'hips' if i==0 else n+str(i-1)))
    R=rigq(hip,chest,neck,head,nose,F,B,extra=ex);R.digi=('FR','FL','BR','BL');R.tn={n:len(T)-1 for n,T in zip('tgq',tails)};return R
def w_chain(R,names,pa,z=None,k=.35):
    """사슬 무게: 0~1 자리 → 뼈. 이음매마다 k 만큼 섞는다"""
    n=len(names)
    def w(t):
        q=[(0.,pa),(k/n*.6,names[0])]
        for i in range(1,n):q+=[((i-k*.5)/n,names[i-1]),((i+k*.5)/n,names[i])]
        return ramp(t,q)
    return w
def trunk(M,R,Q,S,name,st,wz,top=None,front=None,nu=26,nv=26,g=1.,ao=.45,sq=.92,belly=.86,relief=.006,fn=None,tag='trunk',dens=1.9,bump=None,caps=(.03,.02),tilt=0.,pw=3.):
    """세로로 자른 고리를 이은 몸통. st=[(x 화소, 등 y, 배 y, 반폭 m)…] 뒤→앞, wz(p) 무게. top=(그림,층,p→화소) 등 위쪽 그림, front 는 앞가슴 그림.
    돌려주는 surf(x,y,s) 는 겉면 점과 바깥 방향(털 다발 심을 자리)"""
    st=np.array(st,float);t=np.r_[0,np.cumsum(np.abs(np.diff(st[:,0])))];t/=t[-1];f=[PC(t,st[:,i]) for i in range(4)];tv=np.linspace(0,1,nv);th=np.linspace(0,2*math.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);se=lambda v:np.sign(v)*np.abs(v)**sq
    def ring(v):
        x,a,b,w=[float(q(v)) for q in f];return x,Q(x,a)[1],Q(x,b)[1],w
    for i,v in enumerate(tv):
        x,yt,yb,w=ring(v);yc,h=(yt+yb)/2,(yt-yb)/2;s_,c_=np.sin(th),np.cos(th);k=1. if bump is None else bump(th,v);wd=w*np.where(c_<0,1-(1-belly)*np.clip(-c_,0,1)**1.2,1.);P[i,:,0]=se(s_)*wd*k;P[i,:,1]=yc+se(c_)*h*k;P[i,:,2]=Q(x,0)[2]+tilt*se(c_)*h;O[i]=np.stack([s_/w,c_/h,0*s_],1)*.1
    for e,i0 in ((caps[0],0),(caps[1],-1)):
        if e:
            c=P[i0].mean(0)+V(0,0,-e if i0==0 else e);r=(P[i0]*.02+c*.98)[None];P=np.concatenate([r,P]) if i0==0 else np.concatenate([P,r]);o=np.tile(V(0,0,-1 if i0==0 else 1),(1,nu+1,1));O=np.concatenate([o,O]) if i0==0 else np.concatenate([O,o])
    P[:,-1]=P[:,0];M.add(P,lambda p,i,j:wz(p),Paint('leg1'),nz(O),True,dens,tag);L=[(S,name,lambda p:Q.inv(p),lambda n:abs(n[0])+.05)]
    if top:L.append((*top,lambda n:max(0,n[1])**1.5*1.05))
    if front:L.append((*front,lambda n:max(0,n[2])**1.2))
    planar(M,L,g=g,ao=ao,relief=relief,fn=fn,pw=pw)
    def surf(x,y,s,k=1.):
        v=float(np.interp(x,f[0](np.linspace(0,1,80)),np.linspace(0,1,80)));_,yt,yb,w=ring(v);yc,h=(yt+yb)/2,(yt-yb)/2;yy=(Q.FY-y)/Q.k;c=float(np.clip((yy-yc)/h,-.985,.985));b=math.sqrt(1-c*c);w2=w*(1-(1-belly)*max(0,-c)**1.2);n=nz(V(s*b/w,c/h,0));return V(s*b**sq*w2*k,yc+np.sign(c)*abs(c)**sq*h,(x-Q.X0)/Q.k),n
    return surf
def tufts(M,Q,S,name,surf,L,W,seed=1,jit=.35,sides=(1,-1),lift=.10,wd=.30,g=1.04,thick=.006,nu=3,prof=(.75,1.,.8,.06),off=-.004,sh=(.72,.4),dens=1.5,curl=-.10,hw=None,tag='fur',lock=False,lw=.030):
    """원화 결을 따라 누운 털 다발. L=[(x,y,각(도, 화면에서 0=오른쪽·90=아래), 길이 화소)…]. 결 그림은 그 자리의 원화를 그대로 쓴다"""
    r=np.random.default_rng(seed)
    def fn(c,H,W_,hm,wm,rs):t=np.linspace(0,1,H)[:,None,None];return c*(sh[0]+(1-sh[0])*np.clip(t/sh[1],0,1))
    for x,y,a,ln in L:
        for m in sides:
            q=lambda k:float(r.uniform(-k,k));ln2=ln*(1+q(jit*.5));an=math.radians(a+q(14));x2,y2=x+q(3),y+q(2.5);p,n=surf(x2,y2,m);d=V(n[0]*lift*1.0,-math.sin(an),math.cos(an))+n*lift;d=nz(d-n*(d@n)*.75);h=(hw or ln*wd)*(1+q(jit*.5));e=np.array([math.cos(an),math.sin(an)]);p0=np.array([x2,y2])
            if lock:   # 굵은 가닥 털: 눕다가 끝이 살짝 뜬다
                L_=ln2/200;pp=np.array([p+d*L_*t+n*(-.010+L_*(.10+curl*-1.2)*t**2) for t in (0,.35,.7,1.)]);w0=lw*(L_/.14)**.5;limb(M,pp,{'S':(S,name,[(*(p0+e*ln2*.9*t),6*(1-.5*t)) for t in (0,.35,.7,1.)])},W(p),front=n,nu=6,nv=5,wide=[w0*.8,w0,w0*.72,.004],deep=[w0*.30,w0*.42,w0*.30,.003],g=g*(1+q(.07)),fn=fn,tag=tag,dens=1.3,cap=(.008,.008));continue
            leaf(M,S,name,p0,p0+e*ln2*.95,h*.8,p+n*off,d,n,ln2/200,h/200,W(p),curl=curl+q(.08),camber=.30,prof=prof,g=g*(1+q(.07)),thick=thick,tag=tag,dens=dens,nu=nu,fn=fn)
def line(pts,n,ang,ln,t0=0.,t1=1.):
    """꺾은선 위에 n 개를 고르게: tufts 에 넣을 목록. ang·ln 은 수 또는 (처음,끝)"""
    p=np.array(pts,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];o=[];f=lambda v,t:v if np.isscalar(v) else float(np.interp(t,np.linspace(0,1,len(v)),v))
    for t in np.linspace(t0,t1,n):s=t*d[-1];o.append((float(np.interp(s,d,p[:,0])),float(np.interp(s,d,p[:,1])),f(ang,t),f(ln,t)))
    return o
def leg(M,R,k,S,name,bandS,wide,deep,up=V(0,0,0),g=1.,ao=.45,nu=14,nv=22,fn=None,tag='leg',dens=1.7,top=.12,views=None,bump=None,flip=False):
    """어깨(골반) 위 → 팔꿈치(무릎) → 발목 → 발. bandS = 옆 원화의 띠(위→아래), wide 옆굵기·deep 앞뒤굵기(m)"""
    h,kn,a,t=R.LG[k];pa='chest' if k[0]=='F' else 'hips';e=V(a[0]*.4+t[0]*.6,max(.045,t[1]+.015),a[2]*.5+t[2]*.5) if a[1]<.2 else V(t[0],t[1]+.035,t[2]-.085);C=np.array([h+Y*top+up,h,h*.45+kn*.55,kn,kn*.5+a*.5,a,e]);n=300;q=cat(C,np.linspace(0,len(C)-1,n));d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];d/=d[-1];T=lambda i:float(np.interp(i,np.linspace(0,len(C)-1,n),d));th,tk,ta=T(1),T(3),T(5);C2=np.array([[np.interp(v,d,q[:,i]) for i in range(3)] for v in np.linspace(0,1,14)]);w=lambda v:ramp(v,[(th*.55,pa),(th+.10,'u'+k),(tk-.07,'u'+k),(tk+.05,'l'+k),(ta-.05,'l'+k),(ta+.03,'f'+k)])
    limb(M,C2,{'S':(S,name,bandS),**(views or {})},w,front=Z,nu=nu,nv=nv,wide=wide,deep=deep,g=g,ao=ao,fn=fn,tag=tag,cap=(.03,.01),dens=dens,bump=bump);return C2
def paw(M,R,k,A,name,uv,w=.052,L=.13,h=.060,g=1.,toes=4,claw=None,back=.055,toeuv=None,tag='paw',size=1.):
    """발: 납작한 몸 + 발가락 + (발톱=(그림,층,p0,p1,반폭)). uv = 옆 원화의 띠(뒤→앞)"""
    a,t=R.LG[k][2:];F={'f'+k:1.};c=V(t[0],0,t[2]-L*.62);W=np.array([.55,.92,1.,.92,.55])*w;H=np.array([.62,1.,.98,.80,.42])*h*.5
    limb(M,[c+V(0,H[i]+.004,-back+(L*.82+back)*q) for i,q in enumerate(np.linspace(0,1,5))],{'S':(A,name,uv)},F,front=Y,nu=12,nv=8,wide=W,deep=H,g=g,tag=tag,cap=(.01,.01),dens=1.8,sq=.9)
    for i in range(toes):
        u=(i-(toes-1)/2)/((toes-1)/2);r=w*.36;b=c+V(u*w*.72,h*.42,L*(.55-.06*u*u));e=b+V(u*w*.18,-h*.16,L*(.40-.07*u*u));tu=toeuv or (uv[-2],uv[-1]);limb(M,[b,b*.45+e*.55+V(0,h*.10,0),e+V(0,-h*.02,-.004),e+V(0,-h*.10,.012)],{'S':(A,name,[(*tu[0][:2],tu[0][2]*.45),((tu[0][0]+tu[1][0])/2,(tu[0][1]+tu[1][1])/2,tu[0][2]*.5),(*tu[1][:2],tu[1][2]*.5)])},F,front=Y,nu=8,nv=6,wide=[r*.9,r*1.1,r,r*.5],deep=[r*.9,r*1.05,r*.95,r*.45],g=g*1.08,tag='toe',cap=(0,.006),dens=1.6)
        if claw:tube(M,[e+V(0,.002,.004),e+V(u*.003,.0,.020),e+V(u*.004,-h*.16,.034)],[.0075,.006,.0015],lambda t_,F=F:F,Paint('leg1'),nu=6,nv=5,tag='claw',tip=1.);claw and tone(M,claw)
def tone(M,c):
    """마지막 조각을 원화의 한 띠로 칠한다. c=(그림,층,p0,p1,반폭,밝기)"""
    q=M.parts[-1];n,m=q['P'].shape[:2];a,b=np.array(c[2],float),np.array(c[3],float);d=nz(b-a);x=np.array([-d[1],d[0]]);u=1-np.abs(np.linspace(-1,1,m));u=u*2-1;G=(a+np.outer(np.linspace(0,1,n),b-a))[:,None]+u[None,:,None]*x*c[4];q['paint']=art([(c[0],c[1],G,np.ones((n,m)))],c[5] if len(c)>5 else 1.,.35)
def skull(M,Q,S,name,ax,W,front=None,nu=22,nv=20,g=1.,ao=.35,relief=.004,sq=.9,tag='head',dens=2.6,fn=None,caps=(.02,.012),pw=3.,low=.85,up=None):
    """머리: ax=[(x,y 화소, 반높이 화소, 반폭 m)…] 뒤통수→코. 옆은 원화 그대로, 위·앞은 front=(그림,층,(p,t)→화소)"""
    ax=np.array(ax,float);n0=len(ax);tt=np.r_[0,np.cumsum(np.hypot(np.diff(ax[:,0]),np.diff(ax[:,1])))];tt/=tt[-1];f=[PC(tt,ax[:,i]) for i in range(4)];tv=np.linspace(0,1,nv);C=np.array([[float(q(v)) for q in f] for v in tv]);D=np.gradient(C[:,:2],axis=0);D/=np.linalg.norm(D,axis=1)[:,None];th=np.linspace(0,2*math.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);T=np.zeros((nv,nu+1));se=lambda v:np.sign(v)*np.abs(v)**sq
    for i in range(nv):
        x,y,h,w=C[i];nu_=np.array([D[i,1],-D[i,0]]);nu_=nu_ if nu_[1]<0 else -nu_
        for j,a in enumerate(th):
            s_,c_=math.sin(a),math.cos(a);k=1. if c_>0 else low+(1-low)*(1+c_);P[i,j]=Q(*(np.array([x,y])+nu_*se(c_)*h),se(s_)*w*k);O[i,j]=V(s_*h/200/w if 0 else s_,-nu_[1]*c_,nu_[0]*c_);T[i,j]=tv[i]
    for e,i0 in ((caps[0],0),(caps[1],-1)):
        if e:
            d=D[i0]*(-1 if i0==0 else 1);c=P[i0,:-1].mean(0)+V(0,-d[1],d[0])*e;r=(P[i0]*.02+c*.98)[None];o=np.tile(V(0,-d[1],d[0]),(1,nu+1,1));P=np.concatenate([r,P]) if i0==0 else np.concatenate([P,r]);O=np.concatenate([o,O]) if i0==0 else np.concatenate([O,o])
    P[:,-1]=P[:,0];M.add(P,(lambda p,i,j:W(p)) if callable(W) else W,Paint('leg1'),nz(O),True,dens,tag);L=[(S,name,lambda p:Q.inv(p),lambda n:abs(n[0])+.06)]
    if front:
        A,nm,fm=front;a0,a1=Q(*C[0,:2]),Q(*C[-1,:2]);dd=(a1-a0);ln=dd@dd;L.append((A,nm,lambda p:fm(p,float(np.clip((p-a0)@dd/ln,0,1))),lambda n:max(0,n[1]*.75+n[2]*.65)))
    planar(M,L,g=g,ao=ao,relief=relief,fn=fn,pw=pw);return M.parts[-1]
def ear(M,s,p0,p1,wd,W,F,name,q0,q1,hw,out,B=None,bn=None,b0=None,b1=None,bw=None,g=1.,thick=.012,camber=.55,prof=(.62,1.,.92,.60,.06),tag='ear',curl=.05,tw=0.):
    """귀 한 짝: 안쪽(앞)은 앞 원화, 바깥은 뒤 원화. p0 뿌리 가운데, p1 끝, out 안쪽 면이 보는 방향"""
    d=p1-p0;L=np.linalg.norm(d);leaf(M,F,name,q0,q1,hw,p0,d,out,L,wd,W,curl=curl,camber=-camber,prof=prof,g=g,thick=0,tag=tag,nu=7,dens=2.2,tw=tw);q=M.parts[-1];A=B or F;n=bn or name;P=q['P']-q['N']*thick;nv,nu=P.shape[:2];a,b=np.array(b0 or q0,float),np.array(b1 or q1,float);e=nz(b-a);x=np.array([-e[1],e[0]]);pr=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(prof)),prof);G=np.array([[a+(b-a)*i/(nv-1)+x*u*(bw or hw)*pr[i] for u in np.linspace(-1,1,nu)] for i in range(nv)]);M.add(P,W,art([(A,n,G,np.ones((nv,nu)))],g,.35),-q['N'],False,2.,tag)
def tail(M,Q,S,name,pts,R,ch,xs,thk=.5,nu=14,nv=26,g=1.,seed=0,fl=(),tag='tail',dens=1.8,ao=.4,relief=.008,pa='hips',fn=None,k=.35,wob=.10,flw=.34,flg=1.03,cont=False,flt=.12,lock=False,lw=.034,lfn=None):
    """꼬리: pts=[(x,y,반폭 화소)…] 뿌리→끝(옆 원화), xs = 자리마다 옆으로 벌어진 값(m). fl=[(자리 0~1, 위(+1)·아래(-1), 벌어지는 각, 길이 화소)…] 갈라진 털 끝. cont = 말린 꼬리(+1 은 늘 바깥쪽 굽이)"""
    pt=np.array(pts,float);nb=R.tn[ch];names=[ch+str(i) for i in range(nb)];wf=w_chain(R,names,pa,k=k);d=np.r_[0,np.cumsum(np.hypot(np.diff(pt[:,0]),np.diff(pt[:,1])))];d/=d[-1];f=[PC(d,pt[:,i]) for i in range(3)];fx=PC(np.linspace(0,1,len(xs)),xs);r=np.random.default_rng(seed);tv=np.linspace(0,1,nv);c=lambda v:Q(float(f[0](v)),float(f[1](v)),float(fx(v)));C=np.array([c(v) for v in tv]);T=nz(np.gradient(C,axis=0));P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);ph=r.uniform(0,6.3,3)
    for i,v in enumerate(tv):
        h=float(f[2](v))/200;up=nz(np.cross(X,T[i]));up=-up if cont or up[1]<=-.2 else up;sd=nz(np.cross(T[i],up))
        for j in range(nu+1):a=2*math.pi*(j%nu)/nu;kk=1+wob*math.sin(3*a+9*v+ph[0])*math.sin(math.pi*v)+wob*.6*math.sin(5*a-14*v+ph[1]);o=up*math.cos(a)+sd*math.sin(a);P[i,j]=C[i]+up*math.cos(a)*h*kk+sd*math.sin(a)*h*thk*kk;O[i,j]=o
    W=[[wf(v) for _ in range(nu+1)] for v in tv];M.add(P,W,Paint('leg1'),O,True,dens,tag);planar(M,[(S,name,lambda p:Q.inv(p),lambda n:abs(n[0])+.3)],g=g,ao=ao,relief=relief,fn=fn)
    if lock:   # 어느 쪽에서 봐도 털 끝으로 읽히는 굵은 가닥: 꼬리 굽이를 따라 흐르다 끝이 살짝 벌어진다
        LN=float(np.linalg.norm(np.diff(C,axis=0),axis=1).sum())
        def fr(v):
            u=min(v,1.);p_=c(u);t_=nz(c(min(1,u+.015))-c(max(0,u-.015)));up=nz(np.cross(X,t_));up=-up if cont or up[1]<=-.2 else up;return p_+t_*max(0,v-1)*LN,t_,up,nz(np.cross(t_,up)),float(f[2](u))/200
        for i,(v,fi,an,ln) in enumerate(fl):
            fi=math.radians(fi+float(r.uniform(-8,8)));ln=ln/200*float(r.uniform(.88,1.12));pp=[]
            for t in (0,.25,.5,.75,1.):p_,t_,up,sd,h=fr(v+t*ln/LN);o=up*math.cos(fi)+sd*math.sin(fi);rr=math.hypot(h*math.cos(fi),h*thk*math.sin(fi));pp.append(p_+o*(rr*(.80 if t==0 else .95)+ln*math.tan(math.radians(an))*t**1.9))
            pp=np.array(pp);bd=[(*Q.inv(q_),7*(1-.6*k_/4)) for k_,q_ in enumerate(pp)];w0=lw*(ln/.22)**.5;limb(M,pp,{'S':(S,name,bd)},wf(min(1,v+.5*ln/LN)),front=o,nu=6,nv=6,wide=[w0*.8,w0,w0*.85,w0*.5,.004],deep=[w0*.35,w0*.5,w0*.42,w0*.26,.003],g=flg,fn=lfn,tag='tailfur',dens=1.5,cap=(.01,.01))
        return
    for i,(v,sg,an,ln) in enumerate(fl):
        h=float(f[2](v));x,y=float(f[0](v)),float(f[1](v));dv=np.array([float(f[0](min(1,v+.02))-f[0](max(0,v-.02))),float(f[1](min(1,v+.02))-f[1](max(0,v-.02)))]);dv/=np.linalg.norm(dv);nn=np.array([dv[1],-dv[0]]);nn=nn if cont or nn[1]<0 else -nn;nn=nn*sg;a=math.radians(an);e=dv*math.cos(a)+nn*math.sin(a);p0=np.array([x,y])+nn*h*.55-dv*ln*.12;hw=ln*flw*.5
        for m in (1,-1):P0=Q(*p0,float(fx(v))+m*h/200*thk*.42);dd=Q(*(p0+e*10))-Q(*p0);dd=nz(nz(dd)+X*m*flt);leaf(M,S,name,p0,p0+e*ln*.92,hw*.9,P0,dd,nz(X*m+0*Y),ln/200,hw/200,wf(min(1,v+.10)),curl=-.06,camber=.35,prof=(.8,1.,.75,.05),g=flg,thick=.006,tag='tailfur',dens=1.6,nu=3)
# ---------- 동작 ----------
class Gait:
    """네 발 짐승 공용 동작. 몹마다 성격 값(폭, 들기, 숙임, 꼬리)을 다르게 준다"""
    def __init__(s,R,rest={},tails=None,ears=True,jaw=0.):
        s.R=R;s.Q=Quad(R);s.rest=rest;s.ears=ears and 'earR' in R.J;s.tl=tails or {};s.jaw=jaw;s.LOG,s.LIFT=s.Q.LOG,s.Q.LIFT
    def wag(s,p,a=1.,lag=.10,up=0.,side=1.,n=1):
        """꼬리 물결: 뿌리에서 끝으로 늦게 따라간다"""
        o={}
        for c,N in s.R.tn.items():
            k=s.tl.get(c,{});ph=k.get('ph',0.);am=k.get('amp',1.)*a
            for i in range(N):o[c+str(i)]=(am*(3.5+1.5*i)*S_(n*p,ph+lag*i)+up*(1 if i==0 else .5),side*am*(4+2.5*i)*S_(n*p,ph+.22+lag*i),0)
        return o
    def tailp(s,up,yaw=0.,curl=0.):return {c+str(i):(up*s.tl.get(c,{}).get('up',1.)*(1 if i==0 else .45)+curl*i,yaw*(1 if i<2 else .6),0) for c,N in s.R.tn.items() for i in range(N)}
    def earp(s,a,b=0.):return {'earR':(a,b,0),'earL':(a,-b,0)} if s.ears else {}
    def idle(s,T=2.8,br=1.,look=1.,low=0.,add=None):
        def f(t):
            p=t/T;tw=max(0,S_(p,.55))**8;return plus(s.rest,s.wag(p,.9),s.earp(-10*tw,6*tw),dict(hip=(0,-.004*br+.007*br*S_(2*p,.05)+low,0),che=(.9*br*S_(2*p,.12),1.2*look*S_(p,.1),0),nek=(-1.6*br*S_(2*p,.25)+2*look*S_(p,.4),3.5*look*S_(p,.12),0),hed=(2.*S_(2*p,.35),5*look*S_(p,.2),2.5*look*S_(p,.4))),add(p) if add else {})
        return f,T
    def walk(s,T=.95,stride=.40,lift=.11,duty=.56,bob=.018,sway=1.,nod=1.,drop=-.015,trot=True,wag=1.3,add=None,pitch=26):
        """trot = 대각선 두 발이 함께. 아니면 네 박자 걷기"""
        PH={'BR':0,'FL':.03,'BL':.5,'FR':.53} if trot else {'BR':0,'FR':.25,'BL':.5,'FL':.75}
        def f(t):
            p=t/T;d={}
            for k,ph in PH.items():
                z,y,_=step(p+ph,stride,lift*(1. if k[0]=='F' else .85),duty);q=(p+ph)%1.
                if q<duty:u=q/duty;a=pitch*float(smooth((u-.66)/.34))-6*float(1-smooth(u/.12))
                else:u=(q-duty)/(1-duty);a=float(np.interp(u,[0,.30,.70,1.],[pitch,pitch*1.35 if k[0]=='F' else pitch*.9,4,-6]))
                r=s.rest.get(k,(0,0,0,0));d[k]=(-r[0]-.02*SX[k[1]],y-r[1],z-r[2],a-(r[3] if len(r)>3 else 0))
            return plus(s.rest,d,s.wag(p,wag,up=4,n=1),s.earp(-4-3*S_(2*p,.2)),dict(hip=(.010*sway*S_(p,.1),drop+bob*S_(2*p,.05),0),hipR=(1.3*S_(2*p,.2),3.5*sway*S_(p,.0),2.2*sway*S_(p,.1)),che=(-1.6*S_(2*p,.3),-5*sway*S_(p,.0),-2.*sway*S_(p,.1)),nek=(2.6*nod*S_(2*p,.38),1.5*sway*S_(p,.1),0),hed=(-2.0*nod*S_(2*p,.45),1.0*sway*S_(p,.2),0)),add(p) if add else {})
        return f,T
    def keyed(s,K):
        f=s.Q.keyed(K);return lambda t:plus(s.rest,f(t))
    def pounce(s,rz=.30,ry=.16,pit=-14,reach=.46,rh=.52,head=0.,jaw=26,crouch=.10,tail=1.,land=.10,b=1.):
        """웅크렸다가 튀어 올라 두 앞발과 입으로 덮치고(.50), 낮게 내려앉아 물러난다. rz 앞으로, ry 위로, pit 몸 들기, reach·rh 앞발 뻗는 앞·위"""
        J=lambda a:{'jaw':(a,0,0)} if 'jaw' in s.R.J else {}
        return s.keyed([(0,{**J(0),**s.tailp(0),**s.earp(0)}),
         (.18,dict(hip=(0,-crouch*.6,-.06*b),hipR=(3,0,0),che=(4,0,0),nek=(4,0,0),hed=(-3,0,0),**J(4),**s.tailp(-8*tail),**s.earp(-14))),
         (.35,dict(hip=(0,-crouch,-.13*b),hipR=(5,0,0),che=(6,0,0),nek=(-4,0,0),hed=(-6+head,0,0),FR=(0,0,.02,0),FL=(0,0,.05,0),BR=(0,0,.05,0),BL=(0,0,.02,0),**J(10),**s.tailp(-16*tail),**s.earp(-26))),
         (.41,dict(hip=(0,-crouch*.75,-.09*b),hipR=(-3,0,0),che=(-3,0,0),nek=(-8,0,0),hed=(-8+head,0,0),FR=(0,.10,.10,14),FL=(0,.06,.08,10),BR=(0,0,.05,4),BL=(0,0,.02,4),**J(20),**s.tailp(-10*tail),**s.earp(-28))),
         (.50,dict(hip=(0,ry,rz),hipR=(pit,0,0),che=(pit*.35,0,0),nek=(-pit*.55,0,0),hed=(-pit*.35+head,0,0),FR=(.02,rh,reach,-34),FL=(-.02,rh-.05,reach-.05,-30),BR=(0,.05,-.10,46),BL=(0,.09,-.05,50),**J(jaw),**s.tailp(12*tail),**s.earp(-30))),
         (.56,dict(hip=(0,ry*.85,rz*1.06),hipR=(pit*.70,0,0),che=(pit*.25,0,0),nek=(-pit*.35,0,0),hed=(-pit*.2+head,0,0),FR=(.02,rh*.82,reach*1.02,-24),FL=(-.02,rh*.78,reach*.97,-20),BR=(0,.09,.0,50),BL=(0,.12,.05,52),**J(jaw*.35),**s.tailp(16*tail),**s.earp(-26))),
         (.68,dict(hip=(0,-land,rz*.90),hipR=(4,0,0),che=(5,0,0),nek=(-5,0,0),hed=(4,0,0),FR=(0,0,reach*.78,0),FL=(0,0,reach*.66,0),BR=(0,0,rz*.55,8),BL=(0,0,rz*.75,8),**J(0),**s.tailp(-10*tail),**s.earp(-16))),
         (.82,dict(hip=(0,-land*.35,rz*.42),hipR=(1,0,0),che=(1,0,0),nek=(0,0,0),hed=(0,0,0),FR=(0,.05,reach*.30,10),FL=(0,0,reach*.52,0),BR=(0,0,rz*.52,0),BL=(0,.05,rz*.30,12),**J(0),**s.tailp(-3*tail),**s.earp(-4))),
         (.92,dict(hip=(0,-land*.1,rz*.10),FR=(0,0,0,0),FL=(0,.045,reach*.12,8),BR=(0,.045,rz*.12,10),BL=(0,0,0,0))),
         (1.,dict(hip=(0,0,0),hipR=(0,0,0),che=(0,0,0),nek=(0,0,0),hed=(0,0,0),FR=(0,0,0,0),FL=(0,0,0,0),BR=(0,0,0,0),BL=(0,0,0,0),**J(0),**s.tailp(0),**s.earp(0)))])
    def hit(s,T=.44,k=1.):
        J=lambda a:{'jaw':(a,0,0)} if 'jaw' in s.R.J else {}
        return s.keyed([(0,{**J(0),**s.tailp(0),**s.earp(0)}),(.07,dict(hip=(.03*k,-.03,-.09*k),hipR=(-5*k,6*k,7*k),che=(-4*k,8*k,4*k),nek=(-8*k,10*k,0),hed=(-12*k,8*k,8*k),FR=(0,.07,-.03,16),**J(16),**s.tailp(14,8),**s.earp(-26,8))),(.18,dict(hip=(.012*k,-.05,-.05*k),hipR=(3*k,2*k,2*k),che=(3*k,3*k,1*k),nek=(6*k,3*k,0),hed=(6*k,2*k,2*k),FR=(0,0,0,0),**J(3),**s.tailp(-8,-4),**s.earp(-10))),(T,dict(hip=(0,0,0),hipR=(0,0,0),che=(0,0,0),nek=(0,0,0),hed=(0,0,0),FR=(0,0,0,0),**J(0),**s.tailp(0),**s.earp(0)))]),T
    def die(s,T=1.55,h=.19,side=1,hy=None,curl=1.,neck=0.,hp=0.,roll=86.):
        """앞다리가 풀려 주저앉고 옆으로 쓰러진다. side=1 이면 오른쪽 옆구리가 땅에 닿고 배가 화면 쪽. h = 몸 반폭(누운 높이)"""
        J=lambda a:{'jaw':(a,0,0)} if 'jaw' in s.R.J else {};H0=s.R.J['hips'][1];y=h-H0;r=-side;L=lambda k:{'FR':(0,.10*curl,-.10*curl,30),'FL':(0,.16*curl,.0,40),'BR':(0,.06*curl,.10*curl,20),'BL':(0,.12*curl,.16*curl,30)} if k else {}
        E_=dict(hip=(side*.10,y,0),hipR=(0,6*side,roll*r),che=(2,-4*side,3*r),nek=(6+hp*.5,-8*side,neck*r),hed=(6+hp*.5,-6*side,4*r),body=(1.,),**L(1),**J(9),**s.tailp(-10,-5*side,2),**s.earp(-18))
        return s.keyed([(0,{**J(0),**s.tailp(0),**s.earp(0),'body':(0.,)}),(.12,dict(hip=(0,.02,-.08),hipR=(-9,0,3*r),che=(-6,0,0),nek=(-14,0,0),hed=(-14,0,6*r),body=(0.,),FR=(0,.10,.0,20),FL=(0,.03,0,8),**J(22),**s.tailp(16),**s.earp(-26))),
         (.36,dict(hip=(side*.02,-.20*(H0/.68),-.02),hipR=(7,2*side,8*r),che=(5,0,3*r),nek=(12,0,0),hed=(10,0,6*r),body=(0.,),FR=(0,0,-.10,28),FL=(0,0,-.06,30),BR=(0,0,.10,10),BL=(0,0,.12,10),**J(12),**s.tailp(6),**s.earp(-10))),
         (.60,dict(hip=(side*.07,y*.72,0),hipR=(3,4*side,roll*.535*r),che=(2,0,6*r),nek=(4,-4*side,6*r),hed=(2,0,8*r),body=(.45,),FR=(0,.05,-.08,28),FL=(0,.08,-.03,34),BR=(0,.02,.10,14),BL=(0,.05,.14,18),**J(8),**s.tailp(8,6*side),**s.earp(-8))),
         (.78,dict(E_)),(.90,{**E_,'hip':(side*.11,y+.035,0),'hipR':(0,6*side,roll*.92*r),'hed':(-2+hp*.5,-6*side,0),**s.tailp(-2,-5*side,1)}),(1.06,dict(E_)),(T,dict(E_))]),T
    def clips(s,idle,walk,atk,hit,die):return [('Idle',*idle,True),('Walk',*walk,True),('Attack',atk,1.,False),('Hit',*hit,False),('Death',*die,False)]
