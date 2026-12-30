"""옆그림 한 장짜리 원화(사몽·사몽역행 R3451~)로 두 발 몹을 조립하는 부품들. man.py 위에 얹는다."""
import man
from man import *
from dcv import dart
_t=T_=lambda q:(q[0],488-q[1]*KG,q[2])
def noise(h,w,s,seed=0,k=1.):
    g=gf(np.random.default_rng(seed).normal(size=(h,w)),s,mode='wrap');return g/(g.std()+1e-9)*k
def fab(c,seed=0,h=96,w=192,a=.10,s=(5,9),grain=.05):
    """물감 바른 결: 큰 얼룩 + 잔결"""
    q=1+noise(h,w,s,seed,a)+noise(h,w,1.1,seed+1,grain);return (None,np.clip(np.array(c,float)[None,None]*q[...,None],0,255))
def mat(A,x0,y0,x1,y1,n=4,m=2,k=1.,ev=.6):
    """원화의 네모를 고르게 펴서 거울 타일로"""
    q=cv2.resize(A[1][y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);q=np.clip(even(q,ev,(12,12)),0,255);return tile((None,q),0,0,q.shape[1],q.shape[0],n,m,k)
def mean(T,v,c=.17):
    """밝기를 v 로 맞추고 얼룩의 세기를 c 까지로 눌러 결만 남긴다"""
    q=T[1]*v/max(np.median(T[1].mean(2)),8);m=q.reshape(-1,3).mean(0);m=m*(v/m.mean());d=q-m;s=d.mean(2).std()/v;return (None,np.clip(m+d*min(1.,c/max(s,1e-3)),0,255))
def rod(a,T,P,r,b,n=10,m=12,fl=1.,side=(1,0,0),wt=None,**k):
    if len(P)>2 and len(r)==len(P):   # 굵기를 점의 자리에 맞춘다(고르게 나눈 자리로 다시 잰다)
        from scipy.interpolate import PchipInterpolator as Pc
        q=np.array([pt(x) for x in P]);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1)+1e-6)];u/=u[-1];r=list(np.maximum(.1,Pc(u,r)(np.linspace(0,1,max(n,12)))))
    h,w=T[1].shape[:2];n0=len(a.P);a.rod(T,[(2,h/2),(w-3,h/2)],[h/2-1]*2,P,r,b,n=n,m=m,side=side,flat=fl,w=min(900,k.pop('w',w)),h=min(260,k.pop('h',h)),**k)
    if wt:a.W[-len(a.P[-1]):]=[wt(q) for q in a.P[-1]]
def ball(a,T,c,r,b,ax=(0,1,0),sq=1.,n=8,m=10,fl=1.):
    """c m, 반지름 r m, ax 축 방향 납작함 sq"""
    c=np.asarray(c,float);ax=nzv(ax);t=np.linspace(-1,1,n);sd=(1,0,0) if abs(ax[0])<.8 else (0,0,1);rod(a,T,[_t(c+ax*u*r*sq) for u in t],[max(.12,np.sqrt(max(0,1-u*u)))*r*KG for u in t],b,n=n+1,m=m,side=sd,fl=fl,w=120,h=80)
def loop(a,T,c,ax,rx_,rz_,r,b,n=18,m=6,wt=None,ph=0.):
    """닫힌 고리: r 굵기(화소)"""
    ax=nzv(ax);u=nzv(V(1,0,0)-ax*ax[0]) if abs(ax[0])<.95 else V(0,0,1);v=np.cross(u,ax);rod(a,T,[_t(np.asarray(c,float)+u*rx_*np.cos(t)+v*rz_*np.sin(t)) for t in np.linspace(0,2*np.pi,n)+ph],[r]*n,b,n=n+4,m=m,side=tuple(ax),wt=wt)
def disc(a,A,e,rr,at,M,b,T=6,back=None,tri=420,R=3):
    """원화의 타원 e=(가운데 x,y, 반지름 x,y)을 둥근 판으로. rr m"""
    x,y,p,q=e;t=np.linspace(0,2*np.pi,28,endpoint=False);leaf(a,A,[(int(round(x+p*np.cos(u))),int(round(y+q*np.sin(u)))) for u in t],T,b,at,(x,y),M=np.asarray(M)@np.diag([rr*KG/p,rr*KG/q,1.]),R=R,tri=tri,back=back)
def fist(a,T,c,ax,b,s=1,r=.042,f=4.6):
    """자루를 쥔 주먹: c m 가운데, ax 자루 방향"""
    c=np.asarray(c,float);ax=nzv(ax);ball(a,T,c,r*1.25,b,ax=ax,sq=1.15,n=7,m=9)
    for i in range(4):loop(a,T,c+ax*(i-1.5)*.028,ax,r*1.32,r*1.25,f,b,n=11,m=5)
    rod(a,T,[_t(c+V(-s*.035,.035,.02)),_t(c+V(-s*.055,.0,.05)),_t(c+V(-s*.02,-.02,.065))],[f*1.2,f*1.2,f*.8],b,n=6,m=6)
def shoe(a,T,x,z,b,L=.24,w=11,y=478,up=0,sole=None,tw=0.):
    """발목에서 앞코까지"""
    s=np.sign(x) or 1;rod(a,T,[(x,y-22,z-.02),(x,y-8,z-.015),(x+s*tw*.3,y-2,z+L*.40),(x+s*tw,y+2-up,z+L*.85)],[w*.80,w*1.05,w*.98,w*.80],b,n=11,m=12,fl=.95,side=(1,0,0));rod(a,T,[(x,y-4,z-.075),(x,y-4,z+.02)],[w*.72,w*.9],b,n=5,m=10,fl=.95)
    if sole:rod(a,sole,[(x,y+6,z-.09),(x,y+7,z+L*.35),(x+s*tw,y+7,z+L*.95)],[w*.85,w*1.04,w*.72],b,n=9,m=10,fl=.38,side=(1,0,0))
def skel(R,G,J,AR,LG):
    w=body(R,J,AR,LG)
    for n,q in (('L',1),('R',-1)):G.append((n,.5,q))
    return w
def both(D):return D if isinstance(D,dict) else {'L':D,'R':D}
def arm(a,T1,T2,AR,r,n,m=11,cap=None):
    """r = 어깨·위팔·팔꿈치·아래팔·손목 화소"""
    q=1 if n=='L' else -1;P=[(x*q,y,z) for x,y,z in AR[n]];mid=lambda p,o,t:tuple(np.array(p)*(1-t)+np.array(o)*t)
    rod(a,T1,[P[0],mid(P[0],P[1],.45),mid(P[0],P[1],1.02)],[r[0],r[1],r[2]],'ua'+n,n=9,m=m);rod(a,T2,[mid(P[1],P[2],-.04),mid(P[1],P[2],.35),P[2]],[r[2]*1.02,r[3],r[4]],'fa'+n,n=9,m=m);return [V(p[0],Y(p[1]),p[2]) for p in P]
def limb(a,T,LG,r,n,m=11,fl=1.):
    q=1 if n=='L' else -1;P=[(x*q,y,z) for x,y,z in LG[n]];mid=lambda p,o,t:tuple(np.array(p)*(1-t)+np.array(o)*t);L=[P[0],mid(P[0],P[1],.5),P[1],mid(P[1],P[2],.45),P[2]]
    rod(a,T,L,r,'th'+n,n=16,m=m,fl=fl);rew(a,L,['th'+n,'si'+n,'ft'+n],(2,4));return [V(p[0],Y(p[1]),p[2]) for p in P]
def prof(cy,cw,cd,cz=None):
    cz=cz or [0]*len(cy);return lambda y:(np.interp(y,cy,cw),np.interp(y,cy,cd),np.interp(y,cy,cz))
def shell(a,T,cy,cw,cd,cz,w,n=16,m=20):
    """몸통·치마: 높이마다 반폭 cw·반깊이 cd(m)"""
    rod(a,T,[(0,y,z) for y,z in zip(cy,cz)],[x*KG for x in cw],'hips',n=n,m=m,fl=(k:=float(np.mean(np.array(cd)/np.array(cw)))),wt=w);return prof(cy,cw,[x*k for x in cw],cz)
def put(a,f,pc,g,y,b,k,rr=0,out=.012,curl=-.25,tri=120,T_=3.,flip=1,sp=.22,lean=.10,w=None):
    """몸 둘레 g 도(0 앞) 높이 y 에 원화 조각을 늘어뜨린다"""
    r=np.radians(g);x,d,z=f(y);p=V(np.sin(r)*x,Y(y),z+np.cos(r)*d);n=nzv(V(np.sin(r)/x,0,np.cos(r)/d));leaf(a,pc[0],pc[1],T_,b,p+n*out,pc[2],M=k*frame(n+V(0,lean,0),V(np.sin(r)*sp,-1,np.cos(r)*sp))@rz(rr*flip)@np.diag([flip,1.,1]),R=3,tri=tri,curl=curl,w=w)
def hem(a,R,f,pcs,y,gs,k,on='hips',tag='hm',ln=.3,**kw):
    """제 뼈로 흔들리는 자락들. pcs = [(그림,다각형,기준점,돌림)…]"""
    H=[]
    for i,g in enumerate(gs):
        b='%s%d'%(tag,i);r=np.radians(g);x,d,z=f(y);p=V(np.sin(r)*x,Y(y),z+np.cos(r)*d);R.add(b,p,p+V(np.sin(r)*.08,-ln,np.cos(r)*.08),on);H.append((b,g));pc=pcs[i%len(pcs)];put(a,f,pc[:3],g,y,b,k*(1. if i%2 else 1.08),rr=pc[3] if len(pc)>3 else 0,out=.014 if i%2 else .032,flip=1 if g>=0 or len(pcs)<2 else -1,**kw)
    return H
wv=lambda a_,ph,T_,n=8:[(T_*i/n,(a_*np.sin(2*np.pi*(i/n+ph)),0,a_*.5*np.cos(2*np.pi*(i/n+ph)))) for i in range(n+1)]
def swing(X,H,i_=2.4,w_=7,atk=(12,-20,9),d=26,WT=1.):
    for nm in ('Idle','Walk','Attack','Death'):X.setdefault(nm,{})
    for i,(b,g) in enumerate(H):
        r=np.radians(g);u=V(-np.cos(r),0,np.sin(r));X['Idle'][b]=wv(i_,i*.13,2.8);X['Walk'][b]=[(t,(v[0]-w_*.5*abs(np.cos(r))*(1 if np.cos(r)<0 else -.3)*-1,v[1],v[2])) for t,v in wv(w_,i*.17,WT)];X['Attack'][b]=[(0,0),(.40,(atk[0],0,0)),(.52,(atk[1],0,0)),(.66,(atk[2],0,0)),(1.,0)];X['Death'][b]=[(0,0),(.4,tuple(u*d*.55)),(.85,tuple(u*d)),(1.6,tuple(u*d))]
    return X
def reg(D):
    beast.SP.update({k:(f,k) for k,f in D.items()});return D
def go(D):
    reg(D);beast.clips=clips2;beast.KP={**KM};beast.make(sys.argv[1],sys.argv[2])
def sheet(T,k=1.):
    """결을 512 화판에 가득 깔아 다각형 조각(칼날·톱니·종이)을 오려 낼 바탕"""
    q=T[1];h,w=q.shape[:2];q=np.tile(np.concatenate([q,q[::-1]]),(int(np.ceil(256/h))+1,int(np.ceil(512/w))+1,1))[:512,:512]*k;return np.ones((512,512),bool),np.clip(q,0,255).astype(np.float32)
def blade(a,S,poly,piv,b,at,M,T=4,edge=1.6,**k):
    """날: 가장자리가 밝게 갈린 판"""
    m=np.zeros((512,512),np.uint8);cv2.fillPoly(m,[np.array(poly,np.int32)],1);e=edt(m>0);q=S[1]*(1+(edge-1)*np.exp(-(e/4.5)**2))[...,None];leaf(a,(S[0],np.clip(q,0,255).astype(np.float32)),poly,T,b,at,piv,M=M,**{**dict(R=max(3,T*1.6),tri=200),**k})
def gear(a,T,c,ax,R_,n,b,th=.05,r=8,sp=4,hub=None):
    """톱니바퀴: 테·이·살·굴대"""
    ax=nzv(ax);u=nzv(V(0,1,0)-ax*ax[1]) if abs(ax[1])<.9 else V(1,0,0);v=np.cross(ax,u);c=np.asarray(c,float);i=a.tex(cv2.resize(np.clip(T[1],0,255).astype(np.uint8),(96,64)))
    loop(a,T,c,ax,R_,R_,r,b,n=30,m=7);loop(a,T,c,ax,R_*.62,R_*.62,r*.6,b,n=20,m=5)
    for k in range(n):t=2*np.pi*k/n;d=u*np.cos(t)+v*np.sin(t);oboxi(a,c+d*(R_+r/KG+.012),np.stack([np.cross(ax,d),d,ax],1),V(np.pi*R_/n*.62,.026,th*.62),i,b,j=.0)
    for k in range(sp):t=2*np.pi*k/sp+.4;d=u*np.cos(t)+v*np.sin(t);rod(a,T,[_t(c),_t(c+d*R_)],[r*.8,r*.6],b,n=4,m=6)
    ball(a,hub or T,c,R_*.24,b,ax=ax,sq=.8)
def bolt(a,T,p,b,r=.014,ax=(0,0,1)):ball(a,T,p,r,b,ax=ax,sq=.7,n=4,m=6)

def mix(T,c,k=.5):return (None,np.clip(T[1]*(1-k)+np.array(c,float)*k,0,255))
def fr(n,up=(0,1,0),roll=0.):
    """겉면 방향 n, 위쪽 up → 조각을 세우는 행렬"""
    return frame(n,-np.asarray(up,float))@rz(roll)
def oval(a,S,rx_,ry_,at,n,b,roll=0.,T=3.,tri=90,**k):
    """겉면에 붙는 타원 조각(눈, 뚜껑, 창)"""
    q=100;t=np.linspace(0,2*np.pi,20,endpoint=False);leaf(a,S,[(int(256+q*np.cos(u)),int(256+q*np.sin(u))) for u in t],T,b,np.asarray(at,float),(256,256),M=fr(n,roll=roll)@np.diag([rx_*KG/q,ry_*KG/q,1.]),R=max(3,T),tri=tri,step=6.,**k)
def pipe(a,T,P,r,b,n=None,m=8,**k):
    """m 좌표 점들을 잇는 관"""
    rod(a,T,[_t(p) for p in P],[r]*len(P) if np.isscalar(r) else r,b,n=n or max(6,3*len(P)),m=m,**k)
def ribs(a,T,P0,P1,r0,r1,k,b,th=4.,m=6,n=13):
    """두 점 사이를 감는 고리 여러 겹(굵기 r m)"""
    P0,P1=np.asarray(P0,float),np.asarray(P1,float)
    for i in range(k):u=(i+.5)/k;R_=r0*(1-u)+r1*u;loop(a,T,P0*(1-u)+P1*u,P1-P0,R_,R_,th,b,n=n,m=m)
def tail(a,R,T,P,r,tag,on,N=5,n=22,m=6):
    """끝이 휘청이는 줄: 뼈 N 개에 무게를 나눈다. P m 좌표"""
    c,_=curve([np.asarray(p,float) for p in P],N+1);pr=on
    for i in range(N):R.add(tag+str(i),c[i],c[i+1],pr);pr=tag+str(i)
    rod(a,T,[_t(p) for p in P],[r]*len(P) if np.isscalar(r) else r,tag+'0',n=n,m=m);d,_=curve([np.asarray(p,float) for p in P],80);W=[]
    for q in a.P[-1]:
        t=np.argmin(((d-q)**2).sum(1))/79*N-.5;i=int(np.clip(np.floor(t),0,N-1));u=float(np.clip(t-i,0,1));j=min(N-1,i+1);W.append({tag+str(i):1-u,tag+str(j):u} if j!=i and u>.01 else {tag+str(i):1.})
    a.W[-len(W):]=W;return [tag+str(i) for i in range(N)]
def aimx(X,O='L',k=1.):
    """두 손으로 총을 겨누는 몹: 치는 동작이 흔드는 반대 팔을 되돌린다"""
    X.setdefault('Attack',{});X['Attack'].update({'ua'+O:[(0,(-4,0,-6)),(.12,(-4,0,-6)),(.42,(0,0,-6)),(.50,(-22,0,-6)),(.58,(-26,0,-6)),(.76,(-8,0,-6)),(1.,0)],'fa'+O:[(0,0),(.12,(6,0,0)),(.42,0),(.50,(24,0,0)),(.58,(26,0,0)),(.76,(10,0,0)),(1.,0)]});return X
AIM=dict(aw=0,twist=5,aim=0.,windarm=(0,0,0),hitarm=(0,0,0),off=(0,0),back=.07,lunge=-.05)
QUAD=set()
def leg4(a,R,G,nm,s,P,r,T,on,n=16,m=11,**k):
    """관절 셋으로 굽는 다리 한 짝(화소 좌표 네 점 이상, 왼쪽 기준)"""
    P=[(x*s,y,z) for x,y,z in P];b=[q+nm+('L' if s>0 else 'R') for q in ('th','si','ft')];pr=on
    if T is not None:rod(a,T,P,r,b[0],n=n,m=m,**k)
    for i,q in enumerate(b):R.add(q,pt(P[i]),pt(P[i+1]),pr);pr=q
    if T is not None:rew(a,P,b,(1,2))
    G.append((nm+('L' if s>0 else 'R'),P[0][2],s));return b,[pt(p) for p in P]
def box(a,T,c,h,b,M=np.eye(3),j=.0,seed=1,uv=(0,0,1,1)):
    oboxi(a,np.asarray(c,float),M,V(*h),a.tex(cv2.resize(np.clip(T[1],0,255).astype(np.uint8),(160,120))),b,rg=np.random.default_rng(abs(seed)),j=j,uv=uv)
def look(d,up=(0,1,0)):
    """앞(+z)이 d 를 보는 행렬"""
    d=nzv(d);x=nzv(np.cross(up,d));return np.stack([x,np.cross(d,x),d],1)
def news(seed=0,h=192,w=256,c=(176,170,156),ink=(44,42,42)):
    """신문지: 큰 제목 줄, 단을 나눈 잔글씨 줄, 흐린 사진"""
    rg=np.random.default_rng(seed);q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,14,seed,.10)+noise(h,w,1.,seed+1,.04))[...,None];K=np.array(ink,float);C=np.array(c,float)
    for x0 in range(3,w-20,31):
        y=3+int(rg.integers(0,6))
        while y<h-8:
            z=rg.random()
            if z<.10:
                for x in range(x0,x0+26,5):
                    if rg.random()<.85:q[y:y+5,x:x+int(rg.integers(2,5))]=K*1.2
                y+=8
            elif z<.15:q[y:y+16,x0:x0+26]=q[y:y+16,x0:x0+26]*.72+K*.28;y+=19
            else:q[y:y+1,x0:x0+int(rg.integers(15,27))]=K*.75+C*.25;y+=3
    return None,np.clip(q,0,255)
def go(D):
    reg(D);n=sys.argv[1]
    if n in QUAD:beast.clips=quad.clips
    else:beast.clips=clips2;beast.KP={**KM}
    beast.make(n,sys.argv[2])
