# R1636 역행 덧구역 깔개: 전차대와 선로 · 청록 물감 줄기 · 온실 볕 · 샹들리에 자국 · 흩어진 판결문 · 시선 · 먹물 · 마지막 빈칸 · 쇳물 홈 · 개나리 꽃잎과 사방치기
from decals_s4 import *
from decals_s4 import _uv,_aa,_im,_grid
import cv2
A8=lambda im,w,h:np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def lit3(H,k=1.0):
    dy,dx=np.gradient(H);return np.clip((dx*.7+dy*.7)*k,-1,1)
def sleepers(d,k,pts,seed,half=1.02):
    """침목: (x,y,각도) 자리마다 낡은 나무 토막"""
    r=np.random.RandomState(seed)
    for x,y,a in pts:
        c=r.uniform(.8,1.15);L=half+r.uniform(-.06,.06);b=.135;ca,sa=math.cos(a),math.sin(a);R=lambda p,q:((x+p*ca-q*sa)*k,(y+p*sa+q*ca)*k);d.polygon([R(-b-.03,-L-.03),R(b+.05,-L-.03),R(b+.05,L+.05),R(-b-.03,L+.05)],fill=(14,14,15,210));d.polygon([R(-b,-L),R(b,-L),R(b,L),R(-b,L)],fill=(int(86*c),int(70*c),int(56*c),255))
        for _ in range(4): q=r.uniform(-b*.8,b*.8);d.line([R(q,-L+.05),R(q+r.uniform(-.02,.02),L-.05)],fill=(int(50*c),int(40*c),int(32*c),200),width=max(1,int(.018*k)))
        d.line([R(-b,-L),R(-b,L)],fill=(int(128*c),int(108*c),int(88*c),220),width=max(1,int(.022*k)))
def raillines(d,k,P,g=.62):
    """레일 두 줄: 어두운 그림자, 녹슨 옆구리, 닳아 빛나는 머리"""
    P=np.array(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=np.stack([-T[:,1],T[:,0]],1)
    for s in(-g,g):
        Q=P+N*s;Z=lambda o,w,c:d.line([tuple(v) for v in (Q+np.array(o))*k],fill=c,width=max(1,int(w*k)),joint='curve');Z((.05,.06),.17,(10,11,12,190));Z((0,0),.135,(92,58,40,255));Z((-.012,-.014),.070,(150,158,158,255));Z((-.028,-.030),.022,(214,222,220,255))
def track(L=8,W=2.6,name='xa_track',seed=1):
    im,d,k=_aa(L,W);n=11;sleepers(d,k,[((i+.5)*L/n,W/2,0) for i in range(n)],seed);raillines(d,k,[(x,W/2) for x in np.linspace(-.1,L+.1,20)]);_im(im,L,W,name,seed,.80,1.0)
def trackdiag(L=13,name='xa_trackdiag',seed=2,step=10):
    """대각선 선로 한 토막: 한 변 13칸 안에서 (1.5,1.5)→(11.5,11.5). 10칸씩 밀어 이어 붙인다"""
    im,d,k=_aa(L,L);n=19;q=math.pi/4;sleepers(d,k,[(1.5+(i+.5)*step/n,)*2+(q,) for i in range(n)],seed);raillines(d,k,[(x,x) for x in np.linspace(1.45,1.5+step+.05,30)]);_im(im,L,L,name,seed,.80,1.0)
def trackanti(L=13,name='xa_trackanti',seed=4,step=10):
    """맞은편 대각선 선로: (11.5,1.5)→(1.5,11.5)"""
    im,d,k=_aa(L,L);n=19;q=-math.pi/4;sleepers(d,k,[(11.5-(i+.5)*step/n,1.5+(i+.5)*step/n,q) for i in range(n)],seed);raillines(d,k,[(1.5+step-t,1.5+t) for t in np.linspace(-.05,step+.05,30)]);_im(im,L,L,name,seed,.80,1.0)
def turntable(W=15,name='xa_turntable',seed=3):
    """전차대: 콘크리트 테두리의 둥근 구덩이, 안쪽 원형 레일, 한가운데 축 위로 가로지른 다리. 다리에는 널과 레일 두 줄, 양 끝에 바퀴 자국"""
    im,d,k=_aa(W,W);c=W/2;r=np.random.RandomState(seed);E=lambda R,f,o=(0,0):d.ellipse(((c-R+o[0])*k,(c-R+o[1])*k,(c+R+o[0])*k,(c+R+o[1])*k),fill=f)
    E(7.30,(20,22,23,230),(.06,.08));E(7.26,(126,122,112,255));E(7.18,(142,138,127,255));E(6.62,(70,68,64,255))
    for i in range(48): a=2*math.pi*i/48;d.line([((c+6.62*math.cos(a))*k,(c+6.62*math.sin(a))*k),((c+7.26*math.cos(a))*k,(c+7.26*math.sin(a))*k)],fill=(84,81,74,255),width=int(.035*k))
    E(6.55,(22,24,25,255));E(6.45,(38,41,41,255))
    for i in range(900): a=r.uniform(0,6.283);q=6.3*math.sqrt(r.rand());z=r.uniform(.03,.10);g=int(r.uniform(34,74));x,y=c+q*math.cos(a),c+q*math.sin(a);d.ellipse(((x-z)*k,(y-z*.8)*k,(x+z)*k,(y+z*.8)*k),fill=(g,g+3,g+2,255))
    for R in(5.95,): 
        for o,w,col in(((.05,.06),.18,(8,9,10,255)),((0,0),.14,(96,60,42,255)),((-.012,-.014),.075,(150,156,156,255))): d.arc(((c-R+o[0])*k,(c-R+o[1])*k,(c+R+o[0])*k,(c+R+o[1])*k),0,360,fill=col,width=int(w*k))
    for i in range(10): a=2*math.pi*i/10+.3;x,y=c+5.95*math.cos(a),c+5.95*math.sin(a);d.ellipse(((x-.16)*k,(y-.16)*k,(x+.16)*k,(y+.16)*k),fill=(58,56,52,255))
    # 구덩이 안쪽 그늘(왼쪽 위 테두리가 드리운다)
    a=np.array(im);h=a.shape[0];yy,xx=np.mgrid[0:h,0:h].astype('f4')/k-c;q=np.hypot(xx,yy);sh=np.clip((q-5.2)/1.3,0,1)*np.clip(-(xx+yy)/7,0,1)*(q<6.56)*.72;a[...,:3]=(a[...,:3]*(1-sh)[...,None]).astype('u1');im=Image.fromarray(a);d=ImageDraw.Draw(im)
    b=1.55;d.rectangle(((c-6.42)*k,(c-b+.16)*k,(c+6.42)*k,(c+b+.24)*k),fill=(8,9,10,215))
    d.rectangle(((c-6.46)*k,(c-b)*k,(c+6.46)*k,(c+b)*k),fill=(52,58,56,255))
    n=34
    for i in range(n):
        x0=c-6.40+i*12.8/n;g=r.uniform(.82,1.12);d.rectangle((x0*k,(c-b+.12)*k,(x0+12.8/n-.035)*k,(c+b-.12)*k),fill=(int(104*g),int(86*g),int(68*g),255));d.line([(x0*k,(c-b+.12)*k),(x0*k,(c+b-.12)*k)],fill=(int(138*g),int(118*g),int(94*g),255),width=int(.03*k))
    for y in(c-b,c+b-.12): d.rectangle(((c-6.46)*k,y*k,(c+6.46)*k,(y+.13)*k),fill=(44,82,76,255));[d.ellipse(((x-.035)*k,(y+.03)*k,(x+.035)*k,(y+.10)*k),fill=(140,146,136,255)) for x in np.arange(c-6.3,c+6.4,.42)]
    raillines(d,k,[(x,c) for x in np.linspace(c-6.5,c+6.5,20)])
    E(.46,(60,62,60,255));E(.36,(118,112,96,255));E(.14,(50,48,44,255));_im(im,W,W,name,seed,.82,1.0,40)
def diagband(L,step,name,fn,seed):
    """대각선 띠: (1.5,1.5) 에서 step 칸. 양 끝은 다음 토막과 겹친다. fn(s=따라간 거리 0..1, v=가운데서 떨어진 칸, x, y, 잡음) → rgb, alpha"""
    w,h,x,y=_grid(L,L);s=((x-1.5)+(y-1.5))/2/step;v=(y-x)/math.sqrt(2);rgb,al=fn(s,v,x,y,w,h);D=(s*step);e=np.clip((D+1.05)/.5,0,1)*np.clip((step+1.05-D)/.5,0,1);save(rgb,al*sm(e),name)
def tealpaint(q,vv,al_,n,n2,w,h,seed,wob):
    """청록 물감 칠: q = 가운데 0 … 가장자리 1, vv = 붓 폭 안의 자리(-1..1), al_ = 물감이 닿은 자리. 가운데는 짙고 고르고, 가장자리로 갈수록 얇아져 바닥이 비친다. 붓 결은 흐름을 따라 아주 옅게"""
    r=np.random.RandomState(seed+40);T=np.convolve(r.rand(260),np.ones(3)/3,'same');br=np.interp(np.clip((vv+wob*.05+1.3)/2.6,0,1)*259,np.arange(260),T)-.5
    th=sm(np.clip((1-q)/.38,0,1));edge=np.exp(-((1-q)/.055)**2)*.5                                       # 마르며 가장자리에 모인 가는 물띠
    rgb=np.array((58,146,134),'f4')*(1-th)[...,None]+np.array((22,102,96),'f4')*th[...,None];rgb=rgb*(.86+.26*n+.12*(n2-.5)+.26*br*th)[...,None];rgb=rgb*(1-.30*edge)[...,None]
    gl=np.clip((noise(w,h,58,seed+7)-.60)/.16,0,1)*np.clip((br-.10)/.12,0,1)*th;rgb+=(gl*.42)[...,None]*np.array((62,88,82),'f4')     # 젖은 자리의 약한 하늘빛
    return rgb,al_*np.clip(.60+.36*th+.20*edge+.10*(n2-.5),0,.97)
def tealstream(k=0,seed=5):
    """도화지 위를 흐르는 청록 물감 줄기: 굽이와 폭이 다른 두 토막. 양 끝은 같은 자리에서 만난다"""
    tau=2*math.pi
    def fn(s,v,x,y,w,h):
        n=noise(w,h,40,seed+k);n2=noise(w,h,90,seed+1);n3=noise(w,h,14,seed+2);s0=s;s=np.clip((s-.092)/.816,0,1);e=np.sin(math.pi*s)       # 다음 토막과 겹치는 앞뒤 1.1 칸은 곧은 띠로 두어 가장자리가 어긋나지 않는다
        c=(.95*np.sin(tau*s)*e+.35*np.sin(tau*2*s)*e) if k==0 else (-1.25*np.sin(tau*s*.5)**2+.45*np.sin(tau*1.5*s)*e);hw=1.05+((.45*np.sin(tau*s*.5+.4)*e-.15*np.sin(tau*2*s)*e) if k==0 else (-.38*e+.55*np.exp(-((s-.70)/.10)**2)))+(.16*(n-.5)+.10*(n3-.5))*e;vv=(v-c)/hw;q=np.abs(vv);m=np.clip((1-q)*hw/.04,0,1)
        for sx_,vy,R in((((.30,1.9,.34),(.36,2.4,.16),(.74,-2.2,.26)) if k==0 else ((.22,1.5,.20),(.52,-2.3,.30),(.57,-2.75,.13)))): d=np.hypot((s0-sx_)*12*math.sqrt(2),v-vy)/(R*(1+.25*(n2-.5)));q=np.minimum(q,d);m=np.maximum(m,np.clip((1-d)*R/.04,0,1))        # 튄 방울
        return tealpaint(np.clip(q,0,1),vv,m,n,n2,w,h,seed,np.sin(tau*2*s))
    diagband(15,12,'xa_tealstream%d'%k,fn,seed)
BX=(10.6,4.2,16.8,23.2)                                      # 꺾인 물감 그림이 놓이는 자리(왼쪽 위 x, y, 너비, 높이): sets/z_xa.py 와 같다
def tealbend(name='xa_tealbend',seed=5):
    """드럼 주둥이에서 쏟아진 물감이 웅덩이를 이루고 크게 꺾여 길로 접어들 때까지를 한 장에 그린다. 끝은 다음 줄기와 같은 자리·같은 폭으로 만난다"""
    W,H=BX[2:];w,h,x,y=_grid(W,H);n=noise(w,h,40,seed);n2=noise(w,h,90,seed+1);n3=noise(w,h,14,seed+2);X=x+BX[0];Y=y+BX[1]
    P=np.array(cr_([(17.05,6.5),(16.75,7.5),(15.9,8.9),(14.7,10.5),(13.95,12.3),(14.35,14.2),(16.0,15.9),(18.1,17.2),(19.9,19.1),(21.7,21.7),(23.4,23.4),(25.2,25.2),(26.3,26.3)],14));d_=np.linalg.norm(np.diff(P,axis=0),axis=1);L=np.r_[0,np.cumsum(d_)];end=L[-1]-1.1*math.sqrt(2);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    f=L/end;hw=np.interp(f,[0,.05,.14,.24,.36,.50,.62,.76,.90,1.0,2],[.46,.66,1.05,1.55,1.75,1.30,1.02,1.28,1.05,1.05,1.05]);best=np.full((h,w),9.,'f4');vv=np.zeros((h,w),'f4');along=np.zeros((h,w),'f4');wid=np.ones((h,w),'f4')
    for i in range(len(P)):
        dx=X-P[i,0];dy=Y-P[i,1];d=np.hypot(dx,dy);g=d<best+0;best=np.where(g,d,best);vv=np.where(g,(-dx*T[i,1]+dy*T[i,0]),vv);along=np.where(g,L[i],along);wid=np.where(g,hw[i],wid)
    wid=cv2.GaussianBlur(wid.astype('f4'),(0,0),K*.12);fr=np.clip((end-1.55-along)/2.5,0,1);wid=wid+(.26*(n-.5)+.12*(n3-.5))*fr;q=best/wid;m=np.clip((1-q)*wid/.04,0,1)
    for a,b,R in((18.7,8.0,.30),(19.2,8.7,.15),(12.1,9.6,.24),(12.0,14.6,.30),(11.75,15.5,.14),(17.9,14.9,.22),(20.9,17.7,.27),(19.0,21.6,.20)): d=np.hypot(X-a,Y-b)/(R*(1+.25*(n2-.5)));q=np.minimum(q,d);m=np.maximum(m,np.clip((1-d)*R/.04,0,1))
    rgb,al=tealpaint(np.clip(q,0,1),vv/wid,m,n,n2,w,h,seed,np.sin(along*.9));D=((X-25.2)+(Y-25.2))/2;save(rgb,al*np.where(along>end-4,sm(np.clip((1.05-D)/.5,0,1)),1),name)
def sketch(k=0,W=9.5):
    """아이 손으로 크게 그린 크레용 그림(길 위에서 똑바로 보이게 45도 돌리고 세로로 늘인다): 0 집과 해 1 기차 2 해바라기 3 돛단배"""
    im,d,ks=_aa(W,W);r=np.random.RandomState(40+k);c=W/2;Q=1.62;T=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(T);X=lambda p:((c+p[0]*1.22)*ks,(c-p[1]*Q*1.22)*ks)
    def ln(P,col,w=.085,cl=0):
        P=[(a+r.uniform(-.03,.03),b+r.uniform(-.02,.02)) for a,b in P];P=P+[P[0]] if cl else P;F=[]
        for a,b in zip(P,P[1:]): n=max(2,int(math.hypot(a[0]-b[0],a[1]-b[1])/.12));F+=[(a[0]+(b[0]-a[0])*i/n+r.normal(0,.010),a[1]+(b[1]-a[1])*i/n+r.normal(0,.008)) for i in range(n)]
        F.append(P[-1])
        for q in range(4): o=r.uniform(-.026,.026,2);d.line([X((a+o[0],b+o[1])) for a,b in F],fill=(*col,225),width=max(1,int(1.75*w*ks*(.75-.12*q))),joint='curve')
    def fill(x0,y0,x1,y1,col,n=16):                                               # 비스듬히 문지른 색칠
        for i in range(n): t=i/(n-1);y=y0+(y1-y0)*t;ln([(x0+r.uniform(0,.12),y),(x1-r.uniform(0,.12),y+.09)],col,.055)
    circ=lambda x,y,R,n=22:[(x+R*math.cos(t),y+R*math.sin(t)) for t in np.linspace(0,2*math.pi,n)]
    K_=(58,54,62);RD=(176,62,50);YL=(206,154,48);BL=(62,92,150);GN=(82,120,70);TL=(34,120,110)
    if k==0:
        fill(-1.25,-1.15,1.05,.05,(196,150,104),9);ln([(-1.35,-1.25),(1.15,-1.25),(1.15,.15),(-1.35,.15)],K_,cl=1);ln([(-1.6,.15),(-.1,1.25),(1.4,.15)],RD,.12);ln([(-.35,-1.25),(-.35,-.45),(.25,-.45),(.25,-1.25)],K_);ln([(-1.05,-.35),(-.62,-.35),(-.62,-.05),(-1.05,-.05)],BL,cl=1);ln([(.5,-.35),(.9,-.35),(.9,-.05),(.5,-.05)],BL,cl=1)
        ln([(.62,.72),(.62,1.25),(.9,1.25),(.9,.50)],K_);ln([(.76+.12*math.sin(t*5)+t*.35,1.35+t*.55) for t in np.linspace(0,1.3,14)],(120,114,120),.07);ln(circ(-1.95,1.55,.36),YL,.11);[ln([(-1.95+.5*math.cos(a),1.55+.5*math.sin(a)),(-1.95+.78*math.cos(a),1.55+.78*math.sin(a))],YL,.08) for a in np.linspace(0,5.6,9)];ln([(-2.3,-1.32),(-1.0,-1.40),(.6,-1.34),(2.2,-1.42)],GN,.10)
    elif k==1:
        for i,cx in enumerate((-1.75,-.25,1.25)): col=(TL,RD,YL)[i];fill(cx-.58,-.45,cx+.58,.35,col,7);ln([(cx-.66,-.55),(cx+.66,-.55),(cx+.66,.45),(cx-.66,.45)],K_,cl=1);[ln([(cx+u-.15,.0),(cx+u+.15,.0),(cx+u+.15,.28),(cx+u-.15,.28)],K_,.05,cl=1) for u in(-.30,.30)];[ln(circ(cx+u,-.72,.17,12),K_,.07) for u in(-.36,.36)]
        ln([(-1.1,-.3),(-.9,-.3)],K_);ln([(.4,-.3),(.6,-.3)],K_);ln([(-2.6,-.95),(2.4,-.95)],K_,.07);[ln([(x,-1.02),(x-.08,-1.24)],K_,.06) for x in np.linspace(-2.5,2.3,13)];ln([(-2.15,.45),(-2.15,.85),(-1.92,.85),(-1.92,.45)],K_);[ln(circ(-2.0+.42*i,1.12+.22*i,.17+.07*i,12),(124,118,124),.07) for i in range(3)]
    elif k==2:
        ln([(0,-1.9),(.10,-1.0),(-.02,-.1),(.04,.45)],GN,.13);[ln([(.02,y),(.55*s,y+.32),(.95*s,y+.16),(.50*s,y-.08),(.02,y)],GN,.09) for s,y in((1,-1.15),(-1,-.75))]
        for a in np.linspace(0,2*math.pi,14)[:-1]: u=(math.cos(a),math.sin(a));n=(-u[1],u[0]);o=(.04,1.05);ln([(o[0]+u[0]*.42+n[0]*.10,o[1]+u[1]*.42+n[1]*.10),(o[0]+u[0]*.98,o[1]+u[1]*.98),(o[0]+u[0]*.42-n[0]*.10,o[1]+u[1]*.42-n[1]*.10)],YL,.12)
        fill(-.24,.80,.32,1.32,(104,66,40),7);ln(circ(.04,1.05,.40),(92,58,36),.10);ln([(-1.5,-1.95),(-.6,-1.88),(.5,-1.98),(1.6,-1.90)],(120,92,60),.10)
    else:
        fill(-1.15,-.75,.95,-.40,(150,96,60),5);ln([(-1.6,-.25),(1.5,-.25),(1.05,-.90),(-1.15,-.90)],K_,cl=1);ln([(0,-.25),(0,1.75)],K_,.10);fill(.15,.0,.95,.45,(196,190,176),6);ln([(.12,1.6),(1.45,-.02),(.12,-.02)],BL,.09,cl=1);ln([(-.12,1.25),(-1.10,-.02),(-.12,-.02)],RD,.09,cl=1);[ln([(-2.3+t*4.6,y+.10*math.sin(t*22+y*4)) for t in np.linspace(0,1,40)],BL,.08) for y in(-1.05,-1.35,-1.65)]
        ln([(-2.0,-2.0),(-1.6,-1.82),(-1.25,-2.0),(-1.6,-2.18)],TL,.08,cl=1);ln([(-1.25,-2.0),(-1.0,-1.84),(-1.0,-2.16)],TL,.08,cl=1)
    im.alpha_composite(T.rotate(45,resample=Image.BICUBIC));w,h,x,y=_grid(W,W);a=A8(im,w,h);n=noise(w,h,90,60+k);save(a[...,:3],a[...,3]/255*np.clip((n-.10)/.30,.30,1)*.95,'xa_sketch%d'%k)
def cr_(P,n=16):
    Q=[tuple(2*a-b for a,b in zip(P[0],P[1]))]+list(P)+[tuple(2*a-b for a,b in zip(P[-1],P[-2]))];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t**3) for p,q,r,s in zip(a,b,c,d)))
    return o+[P[-1]]
def melt_(w,h,seed,hot):
    """달아오른 쇳물 빛깔: hot 1 = 밝은 노랑, 0 = 붉게 식은 가장자리. 군데군데 검은 껍질"""
    n=noise(w,h,16,seed);n2=noise(w,h,60,seed+1);cr=np.clip((n-.58)/.10,0,1)*np.clip(.95-hot*.35,0,1);m=np.array((232,86,18),'f4')*(1-hot[...,None])+np.array((255,192,88),'f4')*hot[...,None];m=m*(.86+.22*n2)[...,None];return m*(1-cr)[...,None]+np.array((44,20,14),'f4')*cr[...,None]
def iron_(w,h,seed,ed,x,y):
    n2=noise(w,h,60,seed+1);r=np.array((70,65,62),'f4')*(.8+.4*n2)[...,None];return r+np.clip(1-np.abs(ed-.05)/.04,0,1)[...,None]*52
def moltenseg(W=2.0,H=6,name='xa_moltenseg',seed=16):
    """쇳물 홈 한 토막(위아래로 이어진다): 쇠 테 두 줄 사이로 쇳물이 흐른다"""
    w,h,x,y=_grid(W,H);a=np.abs(x-W/2);ed=W/2-.02-a;gut=np.clip((.58-a)/.04,0,1);rgb=iron_(w,h,seed,ed,x,y);rv=np.clip((.055-np.hypot(((y*1.5)%1-.5)/1.5,a-.79))/.02,0,1);rgb+=rv[...,None]*44;rgb*=(1-.55*np.clip(1-np.abs(a-.62)/.05,0,1))[...,None];hot=np.clip(1-a/.62,0,1);save(rgb*(1-gut)[...,None]+melt_(w,h,seed,hot)*gut[...,None],np.clip(ed/.03,0,1),name)
def moltenjoint(W=2.7,name='xa_moltenjoint',seed=17):
    """홈이 꺾이는 자리의 쇠 받이통: 네모 쇠틀 안에 쇳물이 고였다"""
    w,h,x,y=_grid(W,W);q=np.maximum(np.abs(x-W/2),np.abs(y-W/2));ed=W/2-.02-q;gut=np.clip((.88-q)/.04,0,1);rgb=iron_(w,h,seed,ed,x,y);
    for i in(-1,1):
        for j in(-1,1): rgb+=np.clip((.075-np.hypot(x-W/2-i*1.09,y-W/2-j*1.09))/.02,0,1)[...,None]*56
    rgb*=(1-.55*np.clip(1-np.abs(q-.92)/.05,0,1))[...,None];hot=np.clip(1-np.hypot(x-W/2,y-W/2)/1.05,0,1);save(rgb*(1-gut)[...,None]+melt_(w,h,seed,hot)*gut[...,None],np.clip(ed/.03,0,1),name)
def coverplate(W=2.7,name='xa_coverplate',seed=19):
    """쇳물 홈을 건너는 쇠 덮개: 미끄럼막이 돋을무늬, 네 귀 나사, 밟고 다녀 닳은 가운데"""
    w,h,x,y=_grid(W,W);ed=np.minimum(np.minimum(x,W-x),np.minimum(y,W-y))-.02;rgb=iron_(w,h,seed,ed,x,y);u,v=(x+y)*.7071,(x-y)*.7071;q=.30;a=np.floor(u/q)+np.floor(v/q);du,dv=(u%q)-q/2,(v%q)-q/2;odd=(a%2==0);dl=np.where(odd,np.hypot(du*.42,dv*1.5),np.hypot(du*1.5,dv*.42));t=np.clip((.050-dl)/.018,0,1)*(ed>.24);sh=np.clip((.050-np.roll(np.roll(dl,3,0),3,1))/.018,0,1)*(ed>.24)*(1-t)
    wear=np.clip(1.15-np.hypot(x-W/2,y-W/2)/1.1,0,1)*(.6+.5*noise(w,h,40,seed));rgb=rgb*(1+.25*wear)[...,None];rgb=rgb*(1-.45*sh)[...,None]+(t*(30+34*wear))[...,None]
    for i in(-1,1):
        for j in(-1,1): e=np.hypot(x-W/2-i*1.12,y-W/2-j*1.12);rgb=rgb*(1-.5*np.clip(1-np.abs(e-.10)/.03,0,1))[...,None]+np.clip((.085-e)/.02,0,1)[...,None]*46
    rgb*=(1-.40*np.clip(1-np.abs(ed-.20)/.035,0,1))[...,None];save(np.clip(rgb,0,255),np.clip(ed/.03,0,1),name)
def castbed(W=6.2,H=4.2,name='xa_castbed',seed=18):
    """거푸집 모래판: 검은 모래에 파인 여섯 주괴 자리. 셋은 아직 벌겋고 셋은 식었다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,26,seed);n2=noise(w,h,90,seed+1);ed=np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))-.02;fr=ed<.26;rgb=np.array((54,46,40),'f4')*(.66+.5*n2+.2*n)[...,None];rgb=np.where(fr[...,None],iron_(w,h,seed,ed,x,y),rgb);rgb*=(1-.5*np.clip(1-np.abs(ed-.30)/.06,0,1))[...,None]
    for i in range(6):
        cx,cy=(1.35+1.75*(i%3)),(1.32+1.56*(i//3));q=np.maximum(np.abs(x-cx)-.56,np.abs(y-cy)-.46);g=np.clip(-q/.04,0,1);rim=np.clip(1-np.abs(q-.05)/.06,0,1);rgb*=(1-.5*rim*((x-cx)+(y-cy)<0))[...,None];rgb+=(rim*((x-cx)+(y-cy)>0))[...,None]*36
        c=melt_(w,h,seed+i,np.clip(-q/.5,0,1)) if i in(0,1,4) else np.array((96,88,84),'f4')*(.72+.4*n2)[...,None]+(np.clip(1-np.abs(q+.07)/.03,0,1))[...,None]*40;rgb=rgb*(1-g)[...,None]+c*g[...,None]
    save(rgb,np.clip(ed/.03,0,1),name)
def soilbed(k=0,seed=21):
    """길 따라 놓인 낮은 화단: 벽돌 테, 검은 흙, 줄지어 돋은 해바라기 새순(0) / 눈 덮여 마른 줄기만 남은 것(1). 양 끝도 벽돌로 막힌다"""
    W,H=7.6,2.7;w,h,x,y=_grid(W,H);r=np.random.RandomState(seed+k);u=x-.05;v=y-H/2;L=W-.10;n=noise(w,h,30,seed+k);n2=noise(w,h,90,seed+5);n3=noise(w,h,9,seed+9);HW=1.28;ed=np.minimum(np.minimum(HW-np.abs(v),u),L-u);al=np.clip(ed/.03,0,1);brick=(ed<.34)
    along=np.where(np.minimum(u,L-u)<.34,v,u);bi=np.floor(along/.46);jo=np.abs(along/.46-bi-.5)*.46;tone=((np.sin(bi*12.9898+np.sign(v)*3)*43758.5)%1);B=np.array((176,112,86),'f4')*(.78+.36*tone)[...,None];B*=np.where((jo>.205)|(ed<.02)|(ed>.31),.45,1)[...,None];B+=np.clip(1-np.abs(ed-.05)/.03,0,1)[...,None]*34
    so=np.array((92,66,46),'f4')*(.62+.75*n2)[...,None];so*=(1-.55*np.clip(1-(ed-.34)/.30,0,1)*(v+0<0))[...,None];ridge=.5+.5*np.cos(v*2*math.pi/.62);so*=(.70+.46*ridge)[...,None];rgb=np.where(brick[...,None],B,so)
    im=Image.new('RGBA',(w*4,h*4),(0,0,0,0));d=ImageDraw.Draw(im);k_=K*4;G=((88,132,58),(112,156,68),(70,108,52)) if k==0 else ((104,86,56),(86,70,48),(120,100,66))
    for row in(-.62,0,.62):
        for t in np.arange(.75,L-.6,.62):
            q=t+r.uniform(-.10,.10);vv=row+r.uniform(-.07,.07);X=.05+q;Y=H/2+vv
            if r.rand()<(.08 if k==0 else .45): continue
            c=G[r.randint(3)];z=r.uniform(.21,.31);d.ellipse(((X-z*.7+.03)*k_,(Y-z*.6+.05)*k_,(X+z*.7+.03)*k_,(Y+z*.6+.05)*k_),fill=(16,12,9,110))
            for j in range(5 if k==0 else 3): b=2*math.pi*j/5+r.uniform(-.3,.3);ca,sa=math.cos(b),math.sin(b);d.polygon([((X+(p*ca-o*sa)*z)*k_,(Y+(p*sa+o*ca)*z)*k_) for p,o in((0,0),(.55,.26),(1.15,.0),(.55,-.26))],fill=(*c,255));d.line([(X*k_,Y*k_),((X+ca*z*.95)*k_,(Y+sa*z*.95)*k_)],fill=tuple(min(255,v_+34) for v_ in c)+(255,),width=max(1,int(.014*k_)))
            if k==0 and r.rand()<.34: b=.085;d.ellipse(((X-b*1.5)*k_,(Y-b*1.5)*k_,(X+b*1.5)*k_,(Y+b*1.5)*k_),fill=(226,176,52,255));d.ellipse(((X-b*.6)*k_,(Y-b*.6)*k_,(X+b*.6)*k_,(Y+b*.6)*k_),fill=(92,58,30,255))
    a=A8(im,w,h);m=a[...,3:]/255;rgb=rgb*(1-m)+a[...,:3]*m
    if k: sn=sm((n3*.62+n*.38-.42)/.12)*.93;H=cv2.GaussianBlur(sn.astype('f4'),(0,0),K*.10);g=lit3(H,K*.22);W_=np.array((198,206,216),'f4')*(.90+.12*n2)[...,None]*(1-.34*np.clip(-g,0,1))[...,None];rgb=rgb*(1-sn[...,None])+W_*sn[...,None]
    save(rgb,al,'xa_soilbed' if k==0 else 'xa_soilbedsnow')
def sunpatch(W=6,H=7,name='xa_sunpatch',seed=7):
    """온실 유리로 비껴든 노란 볕: 창살 그림자가 세로 넷·가로 셋, 잎 그림자가 얼룩진다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,40,seed);n2=noise(w,h,16,seed+1);v=y/H;u=(x-W/2-(v-.5)*1.3)/(W*.33*(1+.18*v));m=np.clip((1-np.abs(u))/.10,0,1)*np.clip(v/.06,0,1)*np.clip((1-v)/.30,0,1);bar=1-.80*np.clip((.060-np.abs((u*2+.5)%1-.5))/.03,0,1);hb=1-.72*np.clip((.045-np.abs((v*3.4)%1-.5))/.02,0,1);leaf=1-.55*sm((n2-.60)/.08);save(np.array((255,214,128),'f4')*(.86+.16*n)[...,None],m*bar*hb*leaf*.46,name)
def impact(W=13,name='xa_impact',seed=8):
    """샹들리에가 떨어진 자리: 대리석이 움푹 깨지고 금이 사방으로 뻗었다. 먼지 고리와 금박 부스러기"""
    im,d,k=_aa(W,W);r=np.random.RandomState(seed);c=W/2;w,h,x,y=_grid(W,W);q=np.hypot(x-c,y-c);n=noise(w,h,22,seed);n2=noise(w,h,60,seed+1);dust=sm((5.6-q+1.6*(n-.5))/3.4)*.34
    for i in range(17):
        a=2*math.pi*i/17+r.uniform(-.13,.13);L=r.uniform(3.4,6.1);t=1.2;P=[(c+t*math.cos(a),c+t*math.sin(a))]
        while t<L:
            t+=r.uniform(.25,.55);a+=r.uniform(-.17,.17);P.append((c+t*math.cos(a),c+t*math.sin(a)))
            if r.rand()<.28: b=a+r.choice((-1,1))*r.uniform(.5,1.0);z=r.uniform(.5,1.3);X,Y=P[-1];d.line([(X*k,Y*k),((X+z*.5*math.cos(b))*k,(Y+z*.5*math.sin(b))*k),((X+z*math.cos(b+.2))*k,(Y+z*math.sin(b+.2))*k)],fill=(14,11,13,220),width=int(.030*k),joint='curve')
        for j in range(len(P)-1): f=1-j/len(P);d.line([(P[j][0]*k,P[j][1]*k),(P[j+1][0]*k,P[j+1][1]*k)],fill=(14,11,13,240),width=max(1,int((.018+.075*f)*k)));d.line([(P[j][0]*k+.035*k,P[j][1]*k+.035*k),(P[j+1][0]*k+.035*k,P[j+1][1]*k+.035*k)],fill=(196,186,168,110),width=max(1,int(.020*k)))
    for i in range(46): a=r.uniform(0,6.283);q_=r.uniform(.3,2.9);z=r.uniform(.12,.42);X,Y=c+q_*math.cos(a),c+q_*math.sin(a);N=r.randint(4,7);t0=r.uniform(0,6);P=[((X+z*r.uniform(.6,1)*math.cos(t0+2*math.pi*j/N))*k,(Y+z*r.uniform(.6,1)*math.sin(t0+2*math.pi*j/N))*k) for j in range(N)];g=((150,140,122),(52,46,52),(124,116,102))[r.randint(3)];d.polygon([(p[0]+.05*k,p[1]+.06*k) for p in P],fill=(10,8,10,200));d.polygon(P,fill=(*g,255))
    for i in range(70): a=r.uniform(0,6.283);q_=r.uniform(1.2,6.0);X,Y=c+q_*math.cos(a),c+q_*math.sin(a);z=r.uniform(.03,.09);d.polygon([((X-z)*k,Y*k),(X*k,(Y-z*.6)*k),((X+z*.8)*k,(Y+z*.2)*k)],fill=(206,154,62,235))
    a=A8(im,w,h);al=a[...,3]/255;o=np.maximum(al,dust);rgb=(a[...,:3]*al[...,None]+np.array((150,136,122),'f4')*((1-al)*dust)[...,None])/np.maximum(o,1e-3)[...,None];save(rgb*(.85+.2*n2)[...,None],o,name)
def sheets(k0=0,W=6,H=5,N=24):
    """흩어진 판결문: 흰 장과 검은 장이 겹치고, 몇 장에는 붉은 도장이 찍혔다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(80+k0)
    for i in range(N):
        x,y=W/2+r.normal(0,W*.19),H/2+r.normal(0,H*.19)
        if N>24: t=r.uniform(-1,1);q=r.normal(0,1.05);x=W/2+t*W*.36+q*.72;y=H/2+t*H*.36-q*.72+.9*math.sin(t*3+k0);x=min(W-.75,max(.75,x));y=min(H-.75,max(.75,y));a=r.uniform(0,math.pi);w,h=.62,.88;ca,sa=math.cos(a),math.sin(a);R=lambda p,q,o=0:((x+p*ca-q*sa+o)*k,(y+p*sa+q*ca+o)*k);b=r.rand()<.30;d.polygon([R(-w/2,-h/2,.045),R(w/2,-h/2,.045),R(w/2,h/2,.045),R(-w/2,h/2,.045)],fill=(10,11,10,150));g=r.uniform(.86,1.04);d.polygon([R(-w/2,-h/2),R(w/2,-h/2),R(w/2,h/2),R(-w/2,h/2)],fill=(int(34*g),int(32*g),int(34*g),255) if b else (int(196*g),int(186*g),int(158*g),255))
        for j in range(7):
            q=-h/2+.16+j*.09;L=w*r.uniform(.45,.78);d.line([R(-w/2+.08,q),R(-w/2+.08+L,q)],fill=(150,54,46,220) if b else (70,64,58,200),width=max(1,int(.022*k)))
        if not b and r.rand()<.40: X,Y=R(w*.18,h*.26);z=.115*k;d.ellipse((X-z,Y-z,X+z,Y+z),outline=(176,34,26,235),width=int(.030*k));d.line([(X-z*.5,Y),(X+z*.5,Y)],fill=(176,34,26,235),width=int(.028*k));d.line([(X,Y-z*.5),(X,Y+z*.5)],fill=(176,34,26,235),width=int(.028*k))
    _im(im,W,H,'xa_sheets%d'%k0,k0+5,.86,.98)
def viewspot(W=11,name='xa_viewspot',seed=9):
    """시선 셋이 만나는 자리: 증인마다 선 자리에서 그은 흰빛 붓줄이 한 점으로 모이고, 거기에는 아무도 없다"""
    im,d,k=_aa(W,W);r=np.random.RandomState(seed);c=W/2
    def st(a,b,w0,w1,col):
        N=60
        for q in range(9):
            o=(q-4)/4;P=[]
            for i in range(N): t=i/(N-1);w_=w0+(w1-w0)*t;x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t;L=math.hypot(b[0]-a[0],b[1]-a[1]);nx,ny=-(b[1]-a[1])/L,(b[0]-a[0])/L;e=o*w_/2+.05*math.sin(t*5+a[0]);P.append(((x+nx*e)*k,(y+ny*e)*k))
            s,e=int(r.uniform(0,.06)*N),int((1-r.uniform(0,.10))*N);d.line(P[s:e],fill=(*col,int(r.uniform(150,235))),width=max(1,int((w0/7)*k)),joint='curve')
    for a in((.7,2.2),(8.9,.9),(1.5,9.7)): st(a,(c+(a[0]-c)*.17,c+(a[1]-c)*.17),.20,.42,(196,216,240))
    for q in range(5): R=.86+.035*q;d.arc(((c-R)*k,(c-R)*k,(c+R)*k,(c+R)*k),r.uniform(0,60),r.uniform(300,350),fill=(208,226,246,210),width=int(.040*k))
    _im(im,W,W,name,seed,.74,.80)
def inkburst(W=15,name='xa_inkburst',seed=10,B=(16,14,22),G_=(96,96,116),S_=(52,54,72)):
    """박힌 만년필에서 터진 먹물: 가운데 웅덩이, 사방으로 튄 줄기와 방울, 젖은 광택"""
    w,h,x,y=_grid(W,W);f_=W/15;x=x/f_;y=y/f_;c=7.5;r=np.random.RandomState(seed);dx,dy=x-c,y-c;q=np.hypot(dx,dy);a=np.arctan2(dy,dx);n=noise(w,h,30,seed);R=2.35+.35*np.sin(a*3+1)+.25*np.sin(a*5+2)+.40*(n-.5);m=np.clip((R-q)/.05,0,1)
    for i in range(23):
        t=2*math.pi*i/23+r.uniform(-.10,.10);L=r.uniform(3.0,6.6);b=r.uniform(.10,.30);da=np.angle(np.exp(1j*(a-t)));o=q*da;wd=b*np.clip(1-(q-1.8)/(L-1.8),0,1)**.8+.02;m=np.maximum(m,np.clip((wd-np.abs(o))/.045,0,1)*(np.abs(da)<1.2)*(q>1.5)*(q<L));X,Y=c+L*math.cos(t),c+L*math.sin(t);z=b*r.uniform(.55,1.0);m=np.maximum(m,np.clip((z-np.hypot(x-X,y-Y))/.04,0,1))
        for _ in range(2): e=L+r.uniform(.25,.75);f=t+r.uniform(-.09,.09);X,Y=c+e*math.cos(f),c+e*math.sin(f);z=r.uniform(.04,.12);m=np.maximum(m,np.clip((z-np.hypot(x-X,y-Y))/.03,0,1)*(max(abs(X-c),abs(Y-c))<c-.2))
    H=cv2.GaussianBlur(m.astype('f4'),(0,0),K*.10);g=lit3(H,K*.30);sh=np.clip(np.sin(dx*1.3+dy*.9+3*n)-.80,0,1)*2.2*(q<2.1);rgb=np.zeros((h,w,3),'f4')+np.array(B,'f4');rgb+=np.clip(g,0,1)[...,None]*np.array(G_)+sh[...,None]*np.array(S_);save(rgb,m*.97,name)
def cubeface(W=13,name='xa_cubeface',seed=31):
    """바닥에 그린 커다란 얼굴: 왼쪽은 앞모습, 오른쪽은 옆모습. 푸른 물감의 면들이 한 얼굴 안에서 어긋난다(길 위에서 똑바로 보인다)"""
    im,d,ks=_aa(W,W);c=W/2;r=np.random.RandomState(seed);T=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(T);Z=1.62;X=lambda p:((c+p[0]*1.62)*ks,(c-p[1]*Z*1.30)*ks)
    C_=((14,24,66),(26,54,122),(46,92,170),(92,140,204),(158,190,226),(206,218,232));K_=(10,12,30)
    F_=(([(-.9,2.1),(.6,2.2),(1.5,1.5),(1.7,.6),(2.35,-.2),(1.65,-.45),(1.85,-.9),(1.55,-1.1),(1.7,-1.4),(1.1,-2.1),(-.4,-2.2),(-1.5,-1.3),(-1.9,0),(-1.7,1.3)],2),([(-1.9,0),(-1.7,1.3),(-.9,2.1),(.6,2.2),(1.5,1.5),(.4,1.35),(-.9,1.2),(-1.3,.3)],0),([(-.9,1.2),(.4,1.35),(.2,.5),(-1.3,.42)],4),([(.4,1.35),(1.5,1.5),(1.7,.6),(.9,.55),(.2,.5)],1),([(-1.3,.42),(.2,.5),(0,-.3),(-.1,-.9),(-1.42,-1.2),(-1.9,0)],3),([(.2,.5),(.9,.55),(2.35,-.2),(1.65,-.45),(.5,-.5),(0,-.3)],5),([(.5,-.5),(1.65,-.45),(1.85,-.9),(1.55,-1.1),(.6,-1.3),(-.1,-.9),(0,-.3)],1),([(-1.42,-1.2),(-.1,-.9),(.6,-1.3),(1.55,-1.1),(1.7,-1.4),(1.1,-2.1),(-.4,-2.2)],4),([(-1.42,-1.2),(-.75,-1.04),(-.4,-2.2)],2),([(-.4,-2.2),(1.1,-2.1),(1.3,-2.9),(-.9,-2.9)],0))
    for P,k in F_:
        d.polygon([X(p) for p in P],fill=(*C_[k],255));xs=[p[0] for p in P];ys=[p[1] for p in P];M=Image.new('L',im.size,0);ImageDraw.Draw(M).polygon([X(p) for p in P],fill=255);O=Image.new('RGBA',im.size,(0,0,0,0));o=ImageDraw.Draw(O);a=r.uniform(-.9,.9)
        for _ in range(26):                                                                  # 면마다 다른 쪽으로 그은 붓자국
            x0,y0=r.uniform(min(xs),max(xs)),r.uniform(min(ys),max(ys));l=r.uniform(.4,1.1);q=r.choice((-1,1))*r.randint(8,26);o.line([X((x0,y0)),X((x0+l*math.cos(a),y0+l*math.sin(a)))],fill=tuple(int(min(255,max(0,v+q))) for v in C_[k])+(150,),width=int(r.uniform(.05,.15)*ks))
        O.putalpha(Image.fromarray(np.minimum(np.asarray(O)[...,3],np.asarray(M))));T.alpha_composite(O);d=ImageDraw.Draw(T);d.line([X(p) for p in P+P[:1]],fill=(*K_,255),width=int(.10*ks),joint='curve')
    L=lambda P,w=.10:d.line([X(p) for p in P],fill=(*K_,255),width=int(w*ks),joint='curve');E=[(-1.15,.10),(-.80,.36),(-.40,.34),(-.12,.08),(-.45,-.14),(-.85,-.12),(-1.15,.10)]
    d.polygon([X(p) for p in E],fill=(226,232,238,255));L(E);x,y=X((-.62,.12));d.ellipse((x-.36*ks,y-.42*ks,x+.36*ks,y+.42*ks),fill=(*K_,255));L([(-1.25,.62),(-.75,.78),(-.10,.66)],.15)
    E=[(.72,.22),(1.42,.36),(1.38,-.02),(.72,.22)];d.polygon([X(p) for p in E],fill=(226,232,238,255));L(E);x,y=X((1.24,.16));d.ellipse((x-.22*ks,y-.34*ks,x+.22*ks,y+.34*ks),fill=(*K_,255));L([(.70,.66),(1.52,.80)],.15)
    L([(.05,.45),(-.14,-.42),(.28,-.56)],.12);L([(-.62,-1.42),(-.28,-1.30),(.06,-1.38),(.42,-1.28),(.86,-1.42)],.13);L([(-.50,-1.44),(.10,-1.62),(.78,-1.46)],.09);L([(1.62,-.88),(1.20,-.92)],.10)
    im.alpha_composite(T.rotate(45,resample=Image.BICUBIC));w,h,x,y=_grid(W,W);a=A8(im,w,h);n=noise(w,h,70,seed);n2=noise(w,h,20,seed+1);save(a[...,:3]*(.86+.22*n)[...,None],a[...,3]/255*np.clip((n*.6+n2*.4-.14)/.22,.25,1)*.93,name)
def facetwash(k=0,W=20,n=150):
    """푸른 물감으로 칠한 바닥 조각: 면마다 농도와 붓결 방향이 다르고, 가장자리로 갈수록 칠하지 않은 면이 많아진다"""
    from scipy.spatial import cKDTree
    w,h,x,y=_grid(W,W);r=np.random.RandomState(61+k);p=r.rand(n,2)*W;wx=(noise(w,h,120,60+k)-.5)*.5;wy=(noise(w,h,120,62+k)-.5)*.5;d,i=cKDTree(p).query(np.stack([(x+wx).ravel(),(y+wy).ravel()],1),k=2);i0=i[:,0].reshape(h,w);e=((d[:,1]-d[:,0])/2).reshape(h,w)
    C_=np.array(((22,44,104),(34,70,146),(52,98,178),(84,132,204),(120,164,220),(28,56,124)),'f4');q=r.randint(0,6,n);R_=np.hypot(p[:,0]-W/2,p[:,1]-W/2)/(W/2);A_=np.where(R_+r.uniform(-.16,.16,n)<.74,r.uniform(.42,.74,n)*np.clip(1.25-R_*.6,.4,1),0);A_=np.where((R_>.30)&(r.rand(n)<.16),0,A_);t=r.uniform(0,3.14,n)[i0]
    st=noise(w,h,60,63+k);u=(x*np.cos(t)+y*np.sin(t));v=(-x*np.sin(t)+y*np.cos(t));br=.5+.5*np.sin(v*17+3*noise(w,h,160,64+k)*6.28+u*.7);c=C_[q][i0]*(.86+.20*br+.10*(st-.5))[...,None];edge=np.clip(e/.045,0,1);save(np.clip(c,0,255),A_[i0]*edge*(.80+.20*br)*np.clip((noise(w,h,40,65+k)+.45),.6,1),'xa_facetwash%d'%k)
def sunwash(W=18):
    """봄볕이 번진 마당 흙: 노란 빛이 얼룩얼룩하게 스민다"""
    w,h,x,y=_grid(W,W);d=np.hypot(x-W/2,y-W/2)/(W/2)+.42*(noise(w,h,190,71)-.5)+.16*(noise(w,h,60,72)-.5);a=np.clip((.86-d)/.55,0,1);a=a*a*(3-2*a);n=noise(w,h,90,73);c=np.stack([226+18*n,176+22*n,92+26*n],-1);save(c,a*.46*(.80+.35*noise(w,h,26,74)),'xa_sunwash')
def genkosheet(k=0,W=17):
    """커다란 원고지 한 장: 누런 종이에 붉은 칸이 줄지어 있고, 줄 사이엔 좁은 덧줄 칸. 가장자리는 해지고 종이 결이 비친다"""
    w,h,x,y=_grid(W,W);r=np.random.RandomState(81+k);n1=noise(w,h,170,81+k);n2=noise(w,h,40,82+k);n3=noise(w,h,9,83+k);rgb=np.array((206,190,152),'f4')*(.84+.18*n1+.10*n2+.05*(n3-.5))[...,None];q=1.02;p=1.42;X=x-1.36;Y=y-.89;IN=(X>-.05)&(Y>-.03)&(X<14.34)&(Y<15.25)
    row=np.floor(Y/p);fy=Y-row*p;fx=X%q;ln=lambda d,t:np.clip((t-np.abs(d))/.014,0,1)
    g=np.maximum(ln(np.minimum(fx,q-fx),.026)*(fy<q),np.maximum(ln(fy,.028),ln(fy-q,.028)))*IN*(X<q*14.02);g=np.maximum(g,IN*np.maximum(ln(X,.05),ln(X-q*14,.05)));g=np.maximum(g,ln(np.maximum(np.abs(x-W/2)-(W/2-.62),np.abs(y-W/2)-(W/2-.62)),.022)*.8);rgb=rgb*(1-(g*.78)[...,None])+np.array((158,40,34),'f4')*(g*.78)[...,None]
    e=np.minimum(np.minimum(x,W-x),np.minimum(y,W-y))-.10-.30*np.clip(n2-.40,0,1)-.10*n3;rgb*=(.80+.20*np.clip(e/.5,0,1))[...,None];save(np.clip(rgb,0,255),np.clip(e/.05,0,1)*.90,'xa_genkosheet%d'%k)
def lastbox(W=6.4,name='xa_lastbox',seed=11):
    """마지막 빈칸: 새 종이처럼 하얗고 붉은 테가 굵다. 귀퉁이의 작은 쉼표 자국 하나 없이 비어 있다"""
    im,d,k=_aa(W,W);a,b=.55,W-.55;d.rectangle((a*k,a*k,b*k,b*k),fill=(226,218,198,255));r=np.random.RandomState(seed)
    for o,wd in((0,.13),(.26,.035)):
        for (x0,y0),(x1,y1) in(((a+o,a+o),(b-o,a+o)),((b-o,a+o),(b-o,b-o)),((b-o,b-o),(a+o,b-o)),((a+o,b-o),(a+o,a+o))): d.line([(x0*k,y0*k),(x1*k,y1*k)],fill=(184,44,36,255),width=int(wd*k));d.ellipse(((x0-wd/2)*k,(y0-wd/2)*k,(x0+wd/2)*k,(y0+wd/2)*k),fill=(184,44,36,255))
    _im(im,W,W,name,seed,.90,1.0,60)
def strikeline(W=12,H=2.6,name='xa_strikeline',seed=12):
    """먹으로 쓰다 두 줄로 그어 지운 문장"""
    im,d,k=_aa(W,H);f=ImageFont.truetype('/tmp/w/bl/font.ttf',int(1.42*k));r=np.random.RandomState(seed);x=.55
    for ch in '모든 이야기가':
        if ch==' ': x+=.55;continue
        t=Image.new('L',(int(2.2*k),int(2.2*k)),0);ImageDraw.Draw(t).text((1.1*k,1.1*k),ch,font=f,fill=255,anchor='mm',stroke_width=int(.022*k));t=t.rotate(r.uniform(-5,5),resample=Image.BICUBIC);L=Image.new('RGBA',t.size,(20,17,24,0));L.putalpha(t);im.alpha_composite(L,(int((x-.35)*k),int((H/2-1.1+r.uniform(-.06,.06))*k)));x+=1.50
    for y0,y1 in((1.10,1.22),(1.52,1.44)): P=[((.35+(W-.7)*t)*k,(y0+(y1-y0)*t+.05*math.sin(t*9))*k) for t in np.linspace(0,1,40)];d.line(P,fill=(170,36,30,240),width=int(.105*k),joint='curve')
    _im(im,W,H,name,seed,.80,.94)
def petals(W=11,H=6,name='xa_petals',seed=13):
    """봄바람에 쓸려 온 개나리 꽃잎: 한쪽으로 길게 흩어진다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(210):
        t=r.rand();x=.5+t*(W-1);y=H/2+(r.normal(0,.62)+.75*math.sin(t*5.2))*(.55+.7*t);y=min(H-.3,max(.3,y));a=r.uniform(0,6.283);z=r.uniform(.075,.13);c=((224,172,44),(236,190,72),(204,148,34))[r.randint(3)]
        for j in range(4 if r.rand()<.45 else 1): b=a+j*1.571;ca,sa=math.cos(b),math.sin(b);P=[((x+(p*ca-q*sa)*z)*k,(y+(p*sa+q*ca)*z)*k) for p,q in((0,0),(.55,.30),(1.25,.0),(.55,-.30))];d.polygon([(p[0]+.02*k,p[1]+.025*k) for p in P],fill=(40,34,20,90));d.polygon(P,fill=(*c,255))
    _im(im,W,H,name,seed,.86,1.0)
def hopscotch(W=3.4,H=8.4,name='xa_hopscotch',seed=14):
    """분필로 그린 사방치기: 칸마다 다른 손놀림, 돌멩이 하나"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);C=(226,220,200)
    def ln(a,b):
        for q in range(4): o=r.uniform(-.016,.016,4);d.line([((a[0]+o[0])*k,(a[1]+o[1])*k),(((a[0]+b[0])/2+o[2])*k,((a[1]+b[1])/2+o[3])*k),((b[0]+o[1])*k,(b[1]+o[0])*k)],fill=(*C,150),width=int(.026*k),joint='curve')
    def bx(x0,y0,x1,y1): ln((x0,y0),(x1,y0));ln((x1,y0),(x1,y1));ln((x1,y1),(x0,y1));ln((x0,y1),(x0,y0))
    c=W/2;y=.4
    for i,t in enumerate((1,2,1,2,1)):
        if t==1: bx(c-.62,y,c+.62,y+1.25)
        else: bx(c-1.24,y,c,y+1.25);bx(c,y,c+1.24,y+1.25)
        y+=1.25
    P=[(c+1.24*math.cos(a),y+.95*math.sin(a)) for a in np.linspace(0,math.pi,16)];[ln(P[i],P[i+1]) for i in range(15)];d.ellipse(((c+.25)*k,(y-1.9)*k,(c+.52)*k,(y-1.68)*k),fill=(96,90,80,255));f=ImageFont.truetype('/tmp/w/bl/font.ttf',int(.62*k))
    for s,x,yy in(('1',c,1.02),('2',c-.62,2.27),('3',c+.62,2.27),('4',c,3.52)): d.text((x*k,yy*k),s,font=f,fill=(*C,190),anchor='mm')
    w,h,x,y=_grid(W,H);a=A8(im,w,h);n=noise(w,h,60,seed);save(a[...,:3],a[...,3]/255*np.clip((n-.22)/.30,0,1)*.9,name)
if __name__=='__main__':
    for f in(track,trackdiag,trackanti,turntable,lambda:tealstream(0),lambda:tealstream(1),*[lambda k=k:sketch(k) for k in range(4)],lambda:soilbed(0),lambda:soilbed(1),tealbend,moltenseg,moltenjoint,coverplate,castbed,sunpatch,impact,lambda:sheets(0),lambda:sheets(1),lambda:sheets(2,11,11,96),lambda:sheets(3,11,11,82),viewspot,inkburst,lambda:inkburst(6.4,'xa_bluesplash',44,(20,54,150),(110,140,190),(60,90,140)),cubeface,lambda:facetwash(0),lambda:facetwash(1),sunwash,lambda:genkosheet(0),lambda:genkosheet(1),lastbox,strikeline,petals,hopscotch): f()
    N=['xa_'+q for q in('track','trackdiag','turntable','tealstream0','tealstream1','sketch0','sketch1','sketch2','sketch3','soilbed','soilbedsnow','moltenseg','moltenjoint','coverplate','castbed','sunpatch','impact','sheets0','sheets1','sheets2','sheets3','viewspot','inkburst','bluesplash','cubeface','facetwash0','facetwash1','sunwash','genkosheet0','genkosheet1','lastbox','strikeline','petals','hopscotch','trackanti','tealbend')];S=Image.new('RGB',(6*330,6*330),(120,114,108))
    for i,n in enumerate(N): m=Image.open(f'{OUT}/{n}.webp').convert('RGBA');m.thumbnail((320,320));S.paste(m,(i%6*330+5,i//6*330+5),m)
    S.save('/tmp/w/out/dxa.jpg',quality=88)
