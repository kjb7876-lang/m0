"""시간수문장 무리(순서표 101~148) 공용: 다리 없이 떠 있는 찢긴 법복 몸. 원화가 같은 틀(투구·어깨·겹소매·두 겹 자락·뒤로 날리는 가닥)이라 그 틀을 함수로 두고,
몹마다 원화 띠와 치수, 투구·어깨 장식·무기만 따로 짓는다. 1 m = 원화 200 화소, 땅 y=488, 앞 +Z, 오른쪽 -X."""
from flo import *
pi=math.pi;KG=200.;yy=lambda y:(488-y)/KG
fo=lambda k,a,s:(lambda th,v:1+a*np.sin(k*th+s)*smooth(v/.4)+a*.5*np.sin((2*k+1)*th+s*3)*v)
def grig(hips=1.24,arms=None,weapon=None,z=0.,tail=((0,1.12,-.03),(0,.86,-.16),(0,.58,-.32),(0,.26,-.46)),neck=1.58,top=1.80,extra=(),**k):
    a,b,c,d=tail;return rig(hips=hips,spine=hips+.08,chest=hips+.18,neck=neck,top=top,arms=arms,weapon=weapon,z=z,extra=[('t0',a,b,'hips'),('t1',b,c,'t0'),('t2',c,d,'t1')]+list(extra),**k)
def w_robe(y0,L=.95):return lambda p,i=0,j=0:ramp((y0-p[1])/L,[(.02,'hips'),(.22,'t0'),(.40,'t0'),(.58,'t1'),(.70,'t1'),(.96,'t2')])
w_tail=lambda t:ramp(t,[(.04,'hips'),(.26,'t0'),(.52,'t1'),(.90,'t2')])
def robe(M,V_,C,wd,dp,W,jag=.36,g=1.,bf=(7,.07,.3),nu=44,nv=12,arc=None,tag='cloth',gap=.014,dens=1.45,gin=.26,**k):
    """둘러 입은 자락 한 겹. V_ = {'F':(그림,층,띠)…}, C = 가운데 줄(위→밑단)"""
    limb(M,C,V_,W,nu=nu,nv=nv,arc=arc,wide=wd,deep=dp,bump=fo(*bf),jag=jag,g=g,ao=.45,tag=tag,dens=dens,**k);inner(M,gap,gin,tag+'in',.35)
def wisps(M,L,W=w_tail,g=1.):
    """뒤와 밑으로 날리는 가닥. L = [(그림, 층, 원화 띠[(x,y,반폭)…], 3D 줄, 겉면 쪽, 굵기 배율)…]"""
    for A,n,bd,P,out,k in L:rag(M,A,n,bd,P,[max(.010,q[2]*k/KG) for q in bd[:-1]]+[.004],out,W,g,nv=13,nu=5,thick=.012,wave=.018,gb=.5,dens=1.3)
def sleeve(M,R,s,V_,wd,dp,t=(-.02,.35,.75,1.),jag=.30,g=1.,out=.02,**k):
    """어깨에서 팔꿈치로 벌어지는 소매 한 겹. t = 어깨(0)~팔꿈치(1) 자리"""
    a,e,w=R.AR[s];q=SX[s];C=[a+(e-a)*x+V(q*out*(i/len(t)),0,0) for i,x in enumerate(t)];limb(M,C,V_,w_slv(R,s),nu=26,nv=9,wide=wd,deep=dp,bump=fo(5,.05,1.+(s=='L')),jag=jag,g=g,ao=.45,tag='sleeve',dens=1.6,**k);inner(M,.012,.26,'sleevein',.35,2)
def forearm(M,R,s,V_,wd=(.050,.048,.044,.036),dp=(.052,.050,.046,.036),g=1.1,steps=(.35,.62,.85),amp=.14):
    a,e,w=R.AR[s];limb(M,[a*.12+e*.88,e*.80+w*.20,e*.40+w*.60,w],V_,w_slv(R,s),nu=14,nv=13,wide=wd,deep=dp,steps=steps,amp=amp,g=g,tag='fore',dens=1.7)
def ribbon(M,P,r,W,A,name,p0,p1,g=1.,nu=6,hw=3.,tag='trim',flat=1.,up=None,tip=.9,nv=None,dens=1.8):
    """장식 줄·뿔: 굵기가 변하는 관"""
    P=[np.asarray(p,float) for p in P];tb(M,P,list(r),W,A,name,p0,p1,g=g,nu=nu,nv=nv or max(8,len(P)*3),hw=hw,tag=tag,tip=tip,dens=dens,flat=flat,up=up)
def chain(M,P,W,n,A,name,p0,p1,g=1.05,sz=1.):
    c=cat(np.array(P,float),np.linspace(0,len(P)-1,n));T=nz(np.gradient(c,axis=0))
    for i in range(n):
        t=T[i];h=nz(np.cross(t,Z));h=h if i%2 else nz(np.cross(t,h));L,w_=.040*sz,.022*sz;tb(M,[c[i]+t*L*math.cos(q)+h*w_*math.sin(q) for q in np.linspace(0,2*pi,8)],[.0095*sz]*8,W(i/(n-1)) if callable(W) else W,A,name,p0,p1,g=g,nu=4,nv=8,hw=3.,tag='chain',tip=None,dens=1.4)
def orb(M,c,r,W,A,name,cen,rad,g=1.4,nu=22,tag='gem',squash=1.):
    """빛나는 구슬: 원화의 동그라미를 앞·옆에 그대로"""
    q=np.linspace(.12,pi-.12,11);c=np.asarray(c,float);at={'at':cen,'p':(c[0],c[1]),'k':(rad/r,rad/r)};az={'at':cen,'p':(c[2],c[1]),'k':(rad/r,rad/r)}
    limb(M,[c+Y*r*math.cos(v) for v in q],{'F':(A,name,at),'S':(A,name,az)},W,nu=nu,nv=16,wide=[r*math.sin(v) for v in q],deep=[r*squash*math.sin(v) for v in q],g=g,ao=.05,top=.2,tag=tag,cap=(.003,.003),dens=3.)
def blade(M,rows,G0,k,c,W,A,name,thick=.018,g=1.2,axis='z',tag='blade',dens=2.4,flip=1):
    """납작한 날(초승달·도끼·칼). rows = 원화 윤곽을 등 → 날로 나눈 줄들(같은 점 수), G0 = 손잡이 자리 화소, k = 화소/m, c = 그 자리의 3D 점. axis 'z' = 옆에서 보이는 날, 'x' = 앞에서 보이는 날"""
    rows=[np.array(q,float) for q in rows];n=len(rows);nu=max(9,2*len(rows[0])-1);G=np.array([cat(q,np.linspace(0,len(q)-1,nu)) for q in rows]);h=-(G[...,1]-G0[1])/k;b=(G[...,0]-G0[0])/k*flip;c=np.asarray(c,float);tk=thick*np.interp(np.linspace(0,1,n),[0,.35,1],[.75,1.,.12])[:,None]*np.ones((1,nu));tk[:,0]*=.4;tk[:,-1]*=.25
    for sg in (1,-1):
        P=np.stack([c[0]+sg*tk,c[1]+h,c[2]+b],-1) if axis=='z' else np.stack([c[0]+b,c[1]+h,c[2]+sg*tk],-1);o=V(sg,0,0) if axis=='z' else V(0,0,sg);r=(sg>0)==(axis=='z')
        cen=G.mean((0,1));g_=cen+(G-cen)*.94;quad(M,g_ if r else g_[:,::-1],P if r else P[:,::-1],W,A,name,o,g=g,ao=.15,tag=tag,dens=dens)
def petal(M,C,V_,W,wide,deep,g=1.1,front=Z,nu=14,nv=12,tag='horn',ao=.2,**k):limb(M,C,V_,W,front=front,nu=nu,nv=nv,wide=wide,deep=deep,g=g,ao=ao,tag=tag,dens=k.pop('dens',2.),**k)
def pole(M,x,z,ys,rs,A,n,px,W,g=1.2,nu=10,dens=2.4,tag='staff',top=488.,back=None,**k):
    """곧게 선 자루(지팡이·창대·촛대): ys = 원화의 높이, rs = 반폭 화소, px = 원화의 자루 가운데 x"""
    P=[V(x,(top-y)/KG,z) for y in ys];st=[(px,y,max(r,.8)) for y,r in zip(ys,rs)];w=[max(r,.4)/KG for r in rs];limb(M,P,{'F':(A,n,st),'S':(A,n,st)},W,nu=nu,nv=k.pop('nv',2*len(ys)),wide=w,deep=w,g=g,ao=.15,tag=tag,dens=dens,**k)
def spikes(M,o,L,W,A,name,g=1.15,both=True,**k):
    """어깨·깃의 뾰족한 잎판 다발. L = [(밑동, 뻗는 쪽, 겉면, 길이, 폭, 원화 잎(밑동, 끝, 반폭))…] — 오른쪽 기준, both 면 왼쪽도"""
    for s in ((-1,1) if both else (-1,)):
        for b,d,u,l,w,st in L:
            m=lambda v:V(v[0]*-s,v[1],v[2]);leaf(M,o+m(b) if o is not None else m(b),m(d),m(u),l,w,W(s) if callable(W) else W,A,name,st,g,**dict(dict(droop=.12,curl=.06,thick=.012,dens=1.8,tag='collar'),**k))
def gs(L,m=2):
    """원화 세로 띠 [(x,y,반폭)…] → quad 용 화소 격자"""
    return np.array([[(x+w*u,y) for u in np.linspace(-1,1,m)] for x,y,w in L],float)
def plane(G0,k,c,d):
    """원화의 한 자리(G0 화소)를 3D 점 c 에 놓고, 원화 오른쪽을 d 쪽으로 세운 판. (화소 → 3D 점, 화소 방향 → 3D 방향, 판의 겉면 쪽)"""
    d=nz(np.asarray(d,float));c=np.asarray(c,float);f=lambda q:c+d*((q[0]-G0[0])/k)+Y*((G0[1]-q[1])/k);g=lambda a,b:d*((b[0]-a[0])/k)+Y*((a[1]-b[1])/k);n=nz(np.cross(d,Y));return f,g,n
def shards(M,pl,L,W,A,name,g=1.3,k=KG,thick=.016,tag='gem',lift=.0,**q):
    """판 위에 원화의 조각(밑동, 끝, 반폭 화소)을 한 장씩 세운다: 수정 날개·칼날 다발"""
    f,h,n=pl
    for i,(a,b,w) in enumerate(L):
        v=h(a,b);leaf(M,f(a)+n*(lift*(i%2*2-1)),v,n,float(np.linalg.norm(v)),w/k*1.15,W,A,name,(a,b,w),g,**dict(dict(droop=0.,curl=0.,thick=thick,dens=2.3,tag=tag,shape=(.45,.95,1.,.70,.05)),**q))
def sickle(M,pl,rows,W,A,name,thick=.018,g=1.2,tag='blade',dens=2.4,k=KG):
    """초승달 날 한 장: rows = 원화 윤곽을 등 → 날로 나눈 줄들(같은 점 수)"""
    f,h,n=pl;nu=max(9,2*len(rows[0])-1);G=np.array([cat(np.array(q,float),np.linspace(0,len(q)-1,nu)) for q in rows]);P=np.array([[f(q) for q in r] for r in G]);tk=thick*np.interp(np.linspace(0,1,len(rows)),[0,.35,1],[.75,1.,.12])[:,None]*np.ones((1,nu));tk[:,0]*=.4;tk[:,-1]*=.25
    cen=G.mean((0,1));g_=cen+(G-cen)*.94
    for s in (1,-1):quad(M,g_ if s>0 else g_[:,::-1],(P+n*(tk*s)[...,None]) if s>0 else (P+n*(tk*s)[...,None])[:,::-1],W,A,name,n*s,g=g,ao=.15,tag=tag,dens=dens)
def tatter(M,R,s,A,STS,g=1.1,n=7,rings=((.10,.115,.24,.100),(.42,.105,.24,.095)),tag='sleeve',W=None,top=.0):
    """소매 대신 팔을 두른 해진 천 조각. rings = (어깨 0~팔꿈치 1 자리, 두른 반지름, 길이, 폭)… , STS = 원화 잎(밑동, 끝, 반폭)…"""
    a,e,w=R.AR[s];q=SX[s];d=nz(e-a);r=nz(np.cross(d,Z));f=np.cross(r,d);k=0;WA=W or w_slv(R,s)
    for t,rr,l,wd in rings:
        c=a+(e-a)*t
        for i in range(n):
            th=2*pi*(i+.5*(k%2))/n;o=r*math.sin(th)+f*math.cos(th);st=STS[k%len(STS)];leaf(M,c+o*rr*.8+Y*top,d*.55-Y*.75+o*.42+V(q*.10,0,-.12),o,l*(1+.12*((k*5)%3-1)),wd,WA(c,0,0) if callable(WA) else WA,A,'all',st,g,droop=.0,curl=-.10,thick=.011,nv=5,tag=tag,dens=1.6,shape=(.75,1.,.95,.7,.08));k+=1
    limb(M,[a+V(q*.01,.02,0),a+(e-a)*.35,a+(e-a)*.8,e],{'F':(A,'all',[STS[0][0]+(STS[0][2],),STS[0][1]+(STS[0][2],)]*2)},w_slv(R,s),nu=14,nv=7,wide=[.075,.085,.070,.052],deep=[.080,.092,.075,.054],g=g*.6,tag='sleevein',dens=.7)
def arcplate(M,c,e1,e2,cen,r0,r1,a0,a1,W,A,name,rad=None,thick=.012,g=1.2,tag='gold',k=KG,dens=2.4,ry=1.):
    """고리의 한 토막(시계판 조각·후광). c = 고리 가운데, e1 = 원화 오른쪽, e2 = 위, cen = 원화의 가운데 화소, r0·r1 = 안팎 반지름 화소, a = 위에서 잰 각(도, 원화 오른쪽이 +)"""
    e1,e2=nz(np.asarray(e1,float)),nz(np.asarray(e2,float));n=nz(np.cross(e1,e2));nu=max(4,int(abs(a1-a0)/9)+1);th=np.radians(np.linspace(a0,a1,nu));R_=np.linspace(r0,r1,3);G=np.array([[(cen[0]+r*math.sin(t),cen[1]-r*ry*math.cos(t)) for t in th] for r in R_]);P=np.array([[np.asarray(c,float)+(e1*r*math.sin(t)+e2*r*math.cos(t))/k for t in th] for r in R_]);tk=np.array([.35,1.,.35])[:,None]*thick*np.ones((1,nu));cg=G.mean((0,1));G=cg+(G-cg)*.93
    for s in (1,-1):
        p=P+n*(tk*s)[...,None];quad(M,G if s>0 else G[:,::-1],p if s>0 else p[:,::-1],W,A,name,n*s,g=g*(1 if s>0 else .8),ao=.15,tag=tag,dens=dens)
def pads(M,s,b,L,k=1.,g=1.,W=None,A=None,**q):
    """어깨 갑옷의 날개판들: L = [(뻗는 쪽, 겉면, 길이, 폭, 원화 잎, 밝기)…](오른쪽 기준 x 는 바깥이 +)"""
    PW=W or {'chest':.8,'arm'+('R' if s<0 else 'L'):.2}
    for d,u,l,w,st,g_ in L:leaf(M,b,V(d[0]*s,d[1],d[2]),V(u[0]*s,u[1],u[2]),l*k,w*k,PW,A,'all',st,g_*g,**dict(dict(droop=.10,curl=.10,thick=.016,tag='pad',dens=1.9),**q))
    return PW
def planeR(G0,k,c,d,u):
    """비스듬히 그려진 무기를 곧게 세운 판: u = 원화에서 자루가 뻗는 쪽(화소, 끝 쪽) → 3D 의 위(+Y), 원화에서 그 오른쪽 → d"""
    d=nz(np.asarray(d,float));c=np.asarray(c,float);u=np.asarray(u,float);u=u/np.linalg.norm(u);w=np.array([-u[1],u[0]]);t=lambda v:d*(v@w)/k+Y*(v@u)/k;f=lambda q:c+t(np.asarray(q,float)-np.asarray(G0,float));g=lambda a,b:t(np.asarray(b,float)-np.asarray(a,float));return f,g,nz(np.cross(d,Y))
def rod(M,pl,L,W,A,name,g=1.2,k=KG,nu=9,tag='staff',dens=2.4,tip=None,hw=3.):
    """판 위의 자루: L = [(원화 x, y, 반폭 화소)…]"""
    tb(M,[pl[0](q[:2]) for q in L],[max(q[2]/k,.002) for q in L],W,A,name,L[0][:2],L[-1][:2],g=g,nu=nu,nv=max(8,2*len(L)),hw=hw,tag=tag,tip=tip,dens=dens)
def hemleaves(M,PL,L,W,g=1.25,r=(.145,.118),y=1.235,out=(.62,.60),back=.12,**q):
    """허리에서 겹쳐 내려오는 큰 단 자락. L = [(둘레 각(0 앞, + 왼쪽), 길이, 폭, PL 번호)…]"""
    for a,l,w,i in L:
        d=V(math.sin(a),0,math.cos(a));A,st=PL[i];leaf(M,V(d[0]*r[0],y,d[2]*r[1]),V(d[0]*out[0],-1.,d[2]*out[1]-back),V(d[0],.45,d[2]),l,w,W,A,'all',st,g,**dict(dict(droop=.04,curl=-.12,thick=.013,nv=6,tag='cape',dens=1.9,shape=(.45,.85,1.,.84,.08)),**q))
def hourglass(M,hx,W,A,x,ys,rs,g=1.5,s=1.,name='all'):
    """모래시계: ys = 원화 높이 여덟 줄(위→아래), rs = 반폭 화소"""
    c=(ys[0]+ys[-1])/2;w=[r/KG*s for r in rs];limb(M,[hx+Y*(c-y)/KG*s for y in ys],{'F':(A,name,[(x,y,r) for y,r in zip(ys,rs)])},W,nu=14,nv=2*len(ys),wide=w,deep=w,g=g,ao=.05,tag='gem',cap=(.004,.004),dens=2.8)
