# S-01 장(찻잔 안의 집)·사몽 서문 바닥 깔개
from PIL import ImageFilter
from decals_s4 import *
from decals_s4 import _im,_uv,_sole,_aa,_grid,_rot
import decals_rg as RGK,decals_re as REK
from PIL import ImageChops
def blur_(im,px): return im.filter(ImageFilter.GaussianBlur(px))
def flips(name,*ax):
    """같은 그림의 뒤집은 본(엔진 깔개는 돌리기만 된다)"""
    im=Image.open(f'{RGK.OUT}/{name}.webp');im.transpose(Image.FLIP_LEFT_RIGHT).save(f'{RGK.OUT}/{name}b.webp',quality=88,method=6)
def handle(W=19,H=13,name='s1_handle',seed=3):
    """머리 위 거대한 찻잔 손잡이의 그림자: 귀 모양으로 휜 두 겹 곡선, 위아래로 잔에 붙는 자리는 넓게 번진다"""
    im,d,k=_aa(W,H,36,2);P=[]
    for t in np.linspace(0,1,90):
        a=-math.pi*.62+t*math.pi*1.24;R=1+.10*math.cos(2*a);P.append((W*.36+W*.42*R*math.cos(a),H*.5+H*.40*R*math.sin(a)))
    P=[(.2,H*.16),(W*.10,H*.13)]+P+[(W*.10,H*.87),(.2,H*.84)]
    for i in range(len(P)-1):
        t=i/(len(P)-1);w=(1.35+.85*abs(2*t-1)**2.2)*k;d.line([(P[i][0]*k,P[i][1]*k),(P[i+1][0]*k,P[i+1][1]*k)],fill=(12,9,10,255),width=int(w));d.ellipse([P[i+1][0]*k-w/2,P[i+1][1]*k-w/2,P[i+1][0]*k+w/2,P[i+1][1]*k+w/2],fill=(12,9,10,255))
    Q=[(P[i][0]-(P[i][0]-W*.36)*.30,H*.5+(P[i][1]-H*.5)*.66) for i in range(18,len(P)-18)]
    d.line([(p*k,q*k) for p,q in Q],fill=(12,9,10,255),width=int(.42*k),joint='curve')
    s=blur_(im,.30*k);w,h=int(W*36),int(H*36);a=np.asarray(s.resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;y,x=np.mgrid[0:h,0:w].astype('f4')/36;e=np.clip(np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))/1.0,0,1);save(np.zeros((h,w,3),'f4')+np.array((14,10,12)),a*.46*e,name)
def _hand(d,k,x,y,a,s,c,left=1,spread=.24):
    """타일 아래에서 짚은 손바닥: 손바닥과 벌린 손가락 다섯"""
    ca,sa=math.cos(a),math.sin(a);T=lambda p,q:((x+(p*ca-q*sa)*s)*k,(y+(p*sa+q*ca)*s)*k)
    d.polygon([T(.13*math.cos(t)*(1+.12*math.cos(2*t)),.125*math.sin(t)) for t in np.linspace(0,6.283,26)],fill=c);d.line([T(-.10,0),T(-.36,.02)],fill=c,width=int(.115*s*k))
    for q,(b,l) in enumerate(((-.40,.20),(-.14,.245),(.10,.235),(.34,.19),(1.05*left,.155))):
        o=(.10*math.cos(b),.105*math.sin(b)) if q<4 else (.0,.10*left);e=(o[0]+l*math.cos(b*1.15),o[1]+l*math.sin(b*1.15));w=.050 if q<4 else .056;d.line([T(*o),T(*e)],fill=c,width=int(w*s*k));r=w*s*k/2;X,Y=T(*e);d.ellipse([X-r,Y-r,X+r,Y+r],fill=c)
def under(k_=0):
    """타일 아래 떠는 사람들: 유약 밑으로 비치는 창백한 손과 얼굴, 입김이 서린 자리"""
    W,H=4.4,3.6;name='s1_under%d'%k_;im,d,k=_aa(W,H);r=np.random.RandomState(5+k_);c=(186,192,198,255)
    L=((1.10,.95,.5,2.0,1),(1.75,2.6,-1.0,1.85,-1),(3.3,1.15,2.5,2.0,1),(3.35,2.60,3.7,1.8,-1)) if k_==0 else ((.85,2.75,-.6,1.8,1),(3.60,2.80,3.8,1.8,-1))
    for q in L: _hand(d,k,*q[:4],c,q[4])
    if k_:
        for x,y,s,t in((1.40,1.25,1.35,-.16),(3.05,1.45,1.25,.20)):   # 얼굴 둘: 꺼진 눈, 이를 부딪는 입
            def E(u,v,a,b,f): P=[((x+((u+a*math.cos(q))*math.cos(t)-(v+b*math.sin(q))*math.sin(t))*s)*k,(y+((u+a*math.cos(q))*math.sin(t)+(v+b*math.sin(q))*math.cos(t))*s)*k) for q in np.linspace(0,6.283,30)];d.polygon(P,fill=f)
            E(0,0,.40,.54,c);[E(u,-.10,.095,.075,(34,36,44,255)) for u in(-.165,.165)];E(0,.10,.035,.09,(128,132,140,255));E(0,.27,.17,.10,(26,26,32,255));[E(-.115+.058*q,.215,.024,.034,(206,206,198,255)) for q in range(5)];[E(-.09+.058*q,.325,.022,.030,(198,198,190,255)) for q in range(4)]
    im=blur_(im,.022*k);w,h,x,y,u,v=_uv(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,24,seed=k_+2);n2=noise(w,h,60,seed=9);g=np.asarray(blur_(im,.20*k).resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;q=np.hypot(u,v)+.4*(n2-.5);fog=np.clip((.92-q)/.5,0,1)*.40
    m=a[...,3]/255*(.62+.30*n);rgb=np.array((92,100,110),'f4')*(1-m[...,None])+a[...,:3]*m[...,None];save(rgb,np.clip(np.maximum(m*.86,np.maximum(fog*(.5+.6*n),g*.36)),0,.90)*np.clip((1.05-q)/.16,0,1),name)
def rug(W=7.4,H=5.6,name='s1_rug',seed=8):
    """작은 거실의 깔개: 빛바랜 장밋빛 바탕, 크림색 테와 장미 넝쿨, 가운데 큰 장미. 한 귀퉁이를 검은 실로 기웠다"""
    im,d,k=_aa(W,H);B=lambda m,c,r=.10:d.rounded_rectangle([m*k,m*k,(W-m)*k,(H-m)*k],int(r*k),fill=c)
    [d.line([((.16 if s<0 else W-.16)*k,y*k),((.02 if s<0 else W-.02)*k,(y+.03)*k)],fill=(150,138,116,255),width=int(.035*k)) for s in(-1,1) for y in np.arange(.24,H-.2,.085)]
    B(.14,(70,34,40,255));B(.24,(150,138,114,255));B(.34,(96,44,50,255));B(.86,(150,138,114,255));B(.93,(112,60,62,255));B(1.02,(122,72,70,255))
    def rose(x,y,r,c0=(150,62,70),c1=(84,26,36)):
        for a in(.3,2.4,4.4): d.polygon([((x+math.cos(a)*r*(.8+1.1*t)-math.sin(a)*r*.36*math.sin(t*math.pi)*q)*k,(y+math.sin(a)*r*(.8+1.1*t)+math.cos(a)*r*.36*math.sin(t*math.pi)*q)*k) for q,T_ in((1,np.linspace(0,1,8)),(-1,np.linspace(1,0,8))) for t in T_],fill=(86,96,74,255))
        for j,(rr,n) in enumerate(((1,6),(.70,5),(.40,4))):
            for i in range(n): b=i*6.283/n+j*.6;cx,cy=x+math.cos(b)*r*rr*.5,y+math.sin(b)*r*rr*.5;R=r*rr*.52;f=j/2.6;s=1+.10*((i%2)*2-1);d.ellipse([(cx-R)*k,(cy-R)*k,(cx+R)*k,(cy+R)*k],fill=tuple(int(min(255,(p*(1-f)+q*f)*s)) for p,q in zip(c0,c1))+(255,))
    P=[(.60+(W-1.2)*t,.60+.07*math.sin(t*26)) for t in np.linspace(0,1,80)];Q=[(.60+.07*math.sin(t*20),.60+(H-1.2)*t) for t in np.linspace(0,1,60)]
    for L in(P,[(x,H-y) for x,y in P],Q,[(W-x,y) for x,y in Q]): d.line([(x*k,y*k) for x,y in L],fill=(98,106,82,255),width=int(.035*k))
    for i in range(7): x=.95+(W-1.9)*i/6;rose(x,.60,.135);rose(x,H-.60,.135)
    for i in range(1,5): y=.60+(H-1.2)*i/5;rose(.60,y,.135);rose(W-.60,y,.135)
    d.ellipse([(W/2-1.45)*k,(H/2-1.0)*k,(W/2+1.45)*k,(H/2+1.0)*k],fill=(150,138,114,255));d.ellipse([(W/2-1.37)*k,(H/2-.93)*k,(W/2+1.37)*k,(H/2+.93)*k],fill=(104,52,56,255));rose(W/2,H/2,.50);[rose(W/2+q*.92,H/2+.05*q,.22) for q in(-1,1)]
    [d.line([((W-1.9+.17*i-.05)*k,(H-1.55+.12*i-.09)*k),((W-1.9+.17*i+.05)*k,(H-1.55+.12*i+.09)*k)],fill=(16,12,13,255),width=int(.030*k)) for i in range(8)];d.line([((W-1.9)*k,(H-1.55)*k),((W-1.9+.17*7)*k,(H-1.55+.12*7)*k)],fill=(16,12,13,255),width=int(.022*k))
    _im(im,W,H,name,seed,.74,.98,30)
def teapool(W=4.6,H=3.6,name='s1_teapool',seed=11):
    """식은 찻물: 갈색 얇은 웅덩이, 짙은 가장자리와 벽등이 어린 자리"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,46,seed);n2=noise(w,h,14,seed+1);q=np.hypot(u,v)+.24*(n-.5)+.04*(n2-.5);m=np.clip((.78-q)/.035,0,1);rim=np.exp(-((q-.755)/.020)**2);gl=np.clip((np.sin(u*5+v*3.5+n*5)-.80)/.2,0,1)*m;rgb=np.array((88,56,30),'f4')*(.85+.3*n)[...,None]*(1-.5*rim[...,None])+gl[...,None]*np.array((84,74,58));save(rgb,np.maximum(m*.46,rim*.60)*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.06,0,1),name)
def petals(W=4.2,H=3.0,name='s1_petals',seed=4):
    """잘려 흩어진 꽃잎과 짧게 끊긴 검은 실"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(52):
        R=r.rand()**.65;a=r.rand()*6.283;x,y=W/2+(W/2-.3)*R*math.cos(a),H/2+(H/2-.3)*R*math.sin(a);t=r.uniform(0,6.28);l,b=r.uniform(.09,.16),r.uniform(.055,.09);c=((196,120,128),(176,96,108),(212,150,152),(152,82,96))[r.randint(4)];P=[(l*(1-.18*math.cos(q)**8)*math.cos(q),b*math.sin(q)*(1+.35*math.cos(q))) for q in np.linspace(0,6.283,20)];f=lambda dx,dy:[((x+p*math.cos(t)-q*math.sin(t)+dx)*k,(y+p*math.sin(t)+q*math.cos(t)+dy)*k) for p,q in P];d.polygon(f(.016,.022),fill=(14,12,12,150));d.polygon(f(0,0),fill=c+(255,));X=f(0,0);d.line([X[0],X[10]],fill=tuple(int(v*.72) for v in c)+(255,),width=int(.010*k))
    for i in range(7): x,y=r.uniform(.8,W-.8),r.uniform(.6,H-.6);a=r.uniform(0,6.28);d.line([((x+.22*t*math.cos(a+t*1.2))*k,(y+.22*t*math.sin(a+t*1.2))*k) for t in np.linspace(0,1.4,9)],fill=(16,13,14,255),width=int(.020*k))
    _im(im,W,H,name,seed,.78,.95)
def _gravel(m,edge,x,y,w,h,seed,name):
    n=noise(w,h,7,seed);n2=noise(w,h,60,seed+1);r=np.random.RandomState(seed);spk=r.rand(h,w).astype('f4');spk=np.asarray(Image.fromarray((spk*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8))).astype('f4')/255;spk=(spk-spk.mean())/spk.std();rgb=np.array((122,112,100),'f4')*(.80+.22*n+.10*(n2-.5)+.085*spk)[...,None];brick=edge[...,None]*np.array((92,62,54),'f4')*(.82+.35*n)[...,None];e=edge[...,None]>.02;rgb=np.where(e,brick+rgb*(1-edge[...,None]),rgb);save(rgb,np.clip(np.maximum(m,edge),0,1)*.96,name)
def gravel(W=5.0,H=9.0,name='s1_gravel',seed=6):
    """자갈길 한 토막: 가장자리에 벽돌을 비스듬히 박았다(세로로 이어 붙인다)"""
    w,h,x,y=_grid(W,H);a=np.abs(x-W/2);j=(np.abs(((y/.30+a*.6)%1)-.5)*2);m=np.clip((2.12-a)/.03,0,1);edge=np.clip((.13-np.abs(a-2.22))/.02,0,1)*np.clip((.90-j)/.12,0,1);_gravel(m,edge,x,y,w,h,seed,name)
def gravelring(W=28,H=28,name='s1_gravelring',seed=7):
    """꽃밭을 도는 둥근 자갈길: 위아래가 곧은 길과 이어진다"""
    K=38;w,h=int(W*K),int(H*K);y,x=np.mgrid[0:h,0:w].astype('f4')/K;q=np.hypot(x-W/2,y-H/2);a=np.arctan2(y-H/2,x-W/2);R=11.6;d=np.abs(q-R);j=np.abs(((a*q/.30)%1)-.5)*2;gap=(np.abs(x-W/2)<2.12)&(q>R);m=np.clip((2.12-d)/.04,0,1);edge=np.clip((.13-np.abs(d-2.22))/.03,0,1)*np.clip((.90-j)/.14,0,1)*(~gap);_gravel(m,edge,x,y,w,h,seed,name)
def threadseam(W=11,H=1.8,name='s1_threadseam',seed=5):
    """잔디를 여민 검은 실: 벌어진 땅을 큰 땀으로 꿰맸다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);f=lambda x:H/2+.22*math.sin(x*.9)+.08*math.sin(x*2.3);X=np.linspace(.4,W-.4,80);wd=lambda x:.13*math.sin(math.pi*(x-.4)/(W-.8))**.6
    d.polygon([(x*k,(f(x)-wd(x))*k) for x in X]+[(x*k,(f(x)+wd(x))*k) for x in X[::-1]],fill=(22,17,14,255))
    for x in np.arange(.8,W-.6,.42): dy=.42+r.uniform(-.05,.05);dx=r.uniform(-.06,.06);y=f(x);d.line([((x-dx)*k,(y-dy)*k),((x+dx+.05)*k,(y+dy)*k)],fill=(12,10,11,255),width=int(.075*k));d.line([((x-dx-.016)*k,(y-dy)*k),((x+dx+.034)*k,(y+dy)*k)],fill=(62,56,58,255),width=int(.018*k));[d.ellipse([(x+q*dx+(.05 if q>0 else 0)-.05)*k,(y+q*dy-.05)*k,(x+q*dx+(.05 if q>0 else 0)+.05)*k,(y+q*dy+.05)*k],fill=(20,16,14,255)) for q in(-1,1)]
    _im(im,W,H,name,seed,.8,.96)
def hemlight(W=5.4,H=3.4,name='s1_hemlight',seed=2):
    """식탁보 밑단 틈으로 새어 든 불빛: 레이스 무늬가 비친 따뜻한 빛 자락"""
    w,h,x,y=_grid(W,H);v=y/H;c=W/2;u=(x-c)/(W*.40*(1+.20*v));m=np.clip((1-np.abs(u))/.14,0,1)*np.clip(v/.03,0,1)*np.clip((1-v),0,1)**1.5;t=((x-c)/(1+.20*v))/.42;hole=np.hypot((t%1)-.5,(v*H-.55)/.42);m*=1-.55*np.clip((.26-hole)/.06,0,1);sc=np.abs(((t+.5)%1)-.5)*2;m*=np.clip((v*H-.16*sc**2)/.10,0,1);n=noise(w,h,40,seed);save(np.array((222,176,112),'f4')*(.86+.2*n)[...,None],m*.58*(.8+.3*n),name)
def quilt(W=15,H=15,name='s1_quilt',seed=9):
    """앞치마 조각을 둥글게 기운 깔개: 바깥 두 겹은 조각, 안쪽은 짙은 천. 이음매마다 검은 땀"""
    im,d,k=_aa(W,H,60,2);r=np.random.RandomState(seed);c=W/2;pal=((118,98,92),(96,102,108),(128,118,102),(102,62,66),(86,94,80),(122,106,82),(98,84,96),(74,78,86));A=lambda R,a:((c+R*math.cos(a))*k,(c+R*math.sin(a))*k)
    for R0,R1,n in((5.35,7.25,30),(3.75,5.35,21)):
        a=.1
        for i in range(n):
            b=a+6.2832/n*(1+(.18 if i%3==0 else -.09));b=6.3832 if i==n-1 else b;w0=r.uniform(-.10,.10);C=pal[(i*3+r.randint(3))%8];P=[A(R0+w0,t) for t in np.linspace(a,b,8)]+[A(R1+(r.uniform(-.14,.10) if R1>7 else 0),t) for t in np.linspace(b,a,8)];d.polygon(P,fill=C+(255,));k_=r.randint(4)
            if k_==0: [d.line([A(R0+.1,t),A(R1-.1,t)],fill=tuple(int(v*1.2) for v in C)+(255,),width=int(.045*k)) for t in np.linspace(a,b,9)[1:-1]]
            elif k_==1: [d.arc([(c-q)*k,(c-q)*k,(c+q)*k,(c+q)*k],math.degrees(a)+.5,math.degrees(b)-.5,fill=tuple(int(v*.72) for v in C)+(255,),width=int(.05*k)) for q in np.arange(R0+.25,R1-.1,.28)]
            elif k_==2: [d.ellipse([A(q,t)[0]-.055*k,A(q,t)[1]-.055*k,A(q,t)[0]+.055*k,A(q,t)[1]+.055*k],fill=tuple(int(v*1.25) for v in C)+(255,)) for q in np.arange(R0+.3,R1-.2,.4) for t in np.linspace(a,b,6)[1:-1]]
            for q in np.arange(R0+.12,R1-.1,.21): x,y=A(q,b);e=b+math.pi/2;d.line([(x-.09*k*math.cos(e),y-.09*k*math.sin(e)),(x+.09*k*math.cos(e),y+.09*k*math.sin(e))],fill=(14,10,12,255),width=int(.040*k))
            d.line([A(R0,b),A(R1-.1,b)],fill=(20,14,16,255),width=int(.022*k));a=b
    d.ellipse([(c-3.82)*k,(c-3.82)*k,(c+3.82)*k,(c+3.82)*k],fill=(54,38,44,255));d.ellipse([(c-3.35)*k,(c-3.35)*k,(c+3.35)*k,(c+3.35)*k],outline=(116,100,78,255),width=int(.05*k))
    for R,n in((5.35,150),(3.78,104)): [d.line([A(R-.10,t),A(R+.10,t+.012)],fill=(14,10,12,255),width=int(.040*k)) for t in np.linspace(0,6.283,n)]
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,30,seed);n2=noise(w,h,90,seed+1);save(a[...,:3]*(.70+.28*n+.10*n2)[...,None],a[...,3]/255*.97,name)
def ripple(W=12,H=12,name='s1_ripple',seed=3):
    """코어에서 번지는 자장가의 울림: 되감기는 자리마다 끊긴 푸른 고리"""
    w,h,x,y=_grid(W,H);c=W/2;q=np.hypot(x-c,y-c);a=np.arctan2(y-c,x-c);n=noise(w,h,40,seed);al=np.zeros((h,w),'f4')
    for i,R in enumerate((1.9,2.7,3.5,4.35,5.25)):
        gap=np.clip((np.abs(((a-.8-i*.55)+math.pi)%(2*math.pi)-math.pi)-.38)/.10,0,1);wv=R+.022*np.sin(a*(7+3*i));m=np.exp(-((q-wv)/(.045+.012*i))**2);g=np.exp(-((q-wv)/.24)**2)*.34;al=np.maximum(al,(m+g)*gap*(1-.15*i))
    rgb=np.array((112,152,196),'f4')*(.85+.25*n)[...,None];save(rgb,np.clip(al,0,1)*.50*np.clip((c-q)/.5,0,1),name)
def rootspread(W=9,H=8,name='s1_rootspread',seed=12):
    """코어 받침에서 뻗어 바닥 틈으로 들어가는 마른 검은 뿌리"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);S=[]
    def walk(x,y,a,w,n,dep):
        P=[(x,y)]
        for i in range(n):
            a+=r.uniform(-.30,.30);x+=.22*math.cos(a);y+=.22*math.sin(a)
            if not(.25<x<W-.25 and .25<y<H-.25): break
            P.append((x,y))
            if dep<2 and r.rand()<.16: walk(x,y,a+r.choice((-1,1))*r.uniform(.5,1.0),w*.6,int(n*.6),dep+1)
        S.append((P,w))
    for i in range(11): walk(W/2+.9*math.cos(i*.571),H/2+.9*math.sin(i*.571),i*.571+r.uniform(-.2,.2),r.uniform(.14,.24),17,0)
    for col,q,dy in(((10,8,8,190),1.25,.05),((36,28,26,255),1.0,0),((74,60,54,255),.30,-.05)):
        for P,w in S:
            n=len(P)
            for i in range(n-1): ww=max(.02,w*(1-.85*i/max(1,n)))*q;o=dy*w*4;d.line([(P[i][0]*k,(P[i][1]+o)*k),(P[i+1][0]*k,(P[i+1][1]+o)*k)],fill=col,width=max(1,int(ww*k)));d.ellipse([(P[i][0]-ww/2)*k,(P[i][1]+o-ww/2)*k,(P[i][0]+ww/2)*k,(P[i][1]+o+ww/2)*k],fill=col)
    _im(im,W,H,name,seed,.78,.95)
def doorlight(W=6.4,H=9,name='s1_doorlight',seed=1):
    """활짝 열린 문에서 흘러든 바깥 빛: 문턱에서 넓어지며 옅어진다"""
    w,h,x,y=_grid(W,H);v=y/H;u=(x-W/2)/(W*.25*(1+.85*v));m=np.clip((1-np.abs(u))/.10/(1+2*v),0,1)*np.clip(v/.012,0,1)*np.clip(1-v,0,1)**1.25;n=noise(w,h,50,seed);save(np.array((214,220,222),'f4')*(.9+.12*n)[...,None],m*.60*(.86+.2*n),name)
def sixroads(W=42,H=42,name='s1_sixroads',seed=14):
    """서로 다른 여섯 빛깔의 길이 굽이굽이 돌아 결국 같은 자리로 모인다: 뿌리 속을 지나는 빛"""
    K=27;w,h=int(W*K),int(H*K);ss=2;im=Image.new('RGBA',(w*ss,h*ss),(0,0,0,0));dk=Image.new('RGBA',(w*ss,h*ss),(0,0,0,0));k=K*ss;d=ImageDraw.Draw(im);e=ImageDraw.Draw(dk);c=W/2;C=((196,70,62),(206,150,66),(104,158,92),(82,156,178),(96,112,196),(158,88,172))
    for i in range(6):
        a0=-math.pi/2+math.pi/6+i*math.pi/3;P=[]
        for t in np.linspace(0,1,150): R=1.55+(c-2.0)*(1-t);a=a0+.42*math.sin((1-t)*math.pi*1.5+i*.9)*(1-t)**.5;P.append((c+R*math.cos(a),c+R*math.sin(a)))
        for j in range(len(P)-1):
            t=j/len(P);W0=.72-.22*t;p,q=P[j],P[j+1];e.line([(p[0]*k,p[1]*k),(q[0]*k,q[1]*k)],fill=(20,15,14,255),width=int(W0*k));e.ellipse([(p[0]-W0/2)*k,(p[1]-W0/2)*k,(p[0]+W0/2)*k,(p[1]+W0/2)*k],fill=(20,15,14,255));b=.30+.10*math.sin(j*.35+i);d.line([(p[0]*k,p[1]*k),(q[0]*k,q[1]*k)],fill=C[i]+(255,),width=int(b*k));d.ellipse([(p[0]-b/2)*k,(p[1]-b/2)*k,(p[0]+b/2)*k,(p[1]+b/2)*k],fill=C[i]+(255,))
    n=noise(w,h,20,seed);n2=noise(w,h,90,seed+1);y,x=np.mgrid[0:h,0:w].astype('f4')/K;A=np.asarray(dk.resize((w,h),Image.LANCZOS)).astype('f4');L=np.asarray(blur_(im,.045*k).resize((w,h),Image.LANCZOS)).astype('f4');G=np.asarray(blur_(im,.42*k).resize((w,h),Image.LANCZOS)).astype('f4');q=np.hypot(x-c,y-c);f=np.clip((c-q)/4.5,0,1)
    m=L[...,3:]/255*(.35+.75*n[...,None]);col=L[...,:3];rgb=A[...,:3]*(.8+.4*n[...,None])*(1-m)+col*m;ga=G[...,3]/255;al=np.maximum(A[...,3]/255*.74,ga*.26);rgb=np.where((A[...,3:]>40),rgb,G[...,:3]*.8);save(rgb,al*f*(.80+.25*n2),name)
def floordoor(W=4.6,H=5.4,name='s1_floordoor',seed=2):
    """바닥 한가운데 열린 좁은 문: 쇠를 두른 굵은 문틀, 옆으로 젖혀 누운 널문, 어둠으로 내려가는 닳은 돌계단. 첫 단에만 흰 빛이 닿는다"""
    k=104;ss=3;q=k*ss;w,h=int(W*k),int(H*k);im=Image.new('RGBA',(int(W*q),int(H*q)),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.RandomState(seed);R=lambda a,b,c,e,f:d.rectangle([a*q,b*q,c*q,e*q],fill=f);P=lambda p,f:d.polygon([(x*q,y*q) for x,y in p],fill=f)
    G=Image.new('L',im.size,0);g=ImageDraw.Draw(G);GP=lambda p,f=255:g.polygon([(x*q,y*q) for x,y in p],fill=f)      # 나뭇결이 얹힐 곳
    sh=Image.new('L',im.size,0);s=ImageDraw.Draw(sh);s.rectangle([.50*q,.42*q,3.12*q,5.12*q],fill=190);s.polygon([(x*q,y*q) for x,y in((3.06,.60),(4.46,.92),(4.46,5.26),(3.06,5.02))],fill=200);sh=sh.filter(ImageFilter.GaussianBlur(.10*q))
    # 문틀: 굵은 각재 넷, 모서리는 쇠띠
    A=(.42,.34,2.98,4.96);T=.34
    for a,b,c,e,v in((A[0],A[1],A[2],A[1]+T,1.12),(A[0],A[3]-T,A[2],A[3],.86),(A[0],A[1]+T,A[0]+T,A[3]-T,1.0),(A[2]-T,A[1]+T,A[2],A[3]-T,.90)):
        R(a,b,c,e,tuple(int(z*v) for z in(104,86,72))+(255,));GP(((a,b),(c,b),(c,e),(a,e)));R(a,b,c,b+.028,tuple(int(z*v*1.32) for z in(104,86,72))+(255,));R(a,e-.030,c,e,tuple(int(z*v*.42) for z in(104,86,72))+(255,))
    for x,y,u,v in((A[0],A[1],1,1),(A[2],A[1],-1,1),(A[0],A[3],1,-1),(A[2],A[3],-1,-1)):
        for L,m in(((.62,.10),0),((.10,.62),1)): a,b=x+u*.10,y+v*.10;c,e=a+u*L[0],b+v*L[1];a,c=min(a,c),max(a,c);b,e=min(b,e),max(b,e);R(a,b,c,e,(58,62,68,255));R(a,b,c,b+.018,(122,128,136,255));[d.ellipse([(X-.026)*q,(Y-.026)*q,(X+.026)*q,(Y+.026)*q],fill=(148,152,158,255)) for X,Y in(((a+c)/2 if m else a+(c-a)*f,(b+e)/2 if not m else b+(e-b)*f) for f in(.25,.75))]
    # 통로: 단마다 좁아지며 깊어진다
    x0,x1,y0,y1=A[0]+T,A[2]-T,A[1]+T,A[3]-T;R(x0,y0,x1,y1,(5,5,8,255));n=9;y=y1;f0=1.0
    for i in range(n):
        t=i/(n-1);dp=(y1-y0)/n*(1.24-.50*t);f=max(0,1-t*1.32)**1.35;inx=.030+.062*i;c=tuple(int(v*f+6) for v in(172,172,166));a,b=x0+inx,x1-inx;yy=max(y0,y-dp)
        P(((x0,y),(a,y),(a,yy),(x0,yy)),tuple(int(v*f*.42+5) for v in(120,112,104))+(255,));P(((b,y),(x1,y),(x1,yy),(b,yy)),tuple(int(v*f*.26+5) for v in(120,112,104))+(255,))
        R(a,yy+.075,b,y,c+(255,));R(a,yy,b,yy+.075,tuple(int(v*f*.36+5) for v in(172,172,166))+(255,));R(a,yy+.075,b,yy+.095,tuple(min(255,int(v*f*1.20+8)) for v in(172,172,166))+(255,))
        for z in range(2): cx=r.uniform(a+.15,b-.15);P(((cx,yy+.075),(cx+.10,yy+.075),(cx+.05,yy+.075+.05*(1+r.rand()))),tuple(int(v*f*.5+6) for v in(172,172,166))+(255,))
        y=yy
    for a,b,c,e,v in((x0,y0,x1,y0+.12,150),(x0,y0,x0+.09,y1,120)): R(a,b,c,e,(0,0,0,v)) if 0 else None
    # 젖혀 누운 널문: 널 다섯, 가로 띠쇠 둘, 고리 손잡이
    B=((3.08,.50),(4.36,.80),(4.36,5.10),(3.08,4.88));pt=lambda u,v:(B[0][0]+(B[1][0]-B[0][0])*u,(B[0][1]+(B[1][1]-B[0][1])*u)*(1-v)+(B[3][1]+(B[2][1]-B[3][1])*u)*v)
    P(B,(30,24,20,255))
    for i in range(5): a,b=i/5+.012,(i+1)/5-.012;v=(1.10,.94,1.04,.90,1.0)[i];Q=[pt(a,.006),pt(b,.006),pt(b,.994),pt(a,.994)];P(Q,tuple(int(z*v) for z in(126,102,82))+(255,));GP(Q);P([pt(a,.006),pt(a+.022,.006),pt(a+.022,.994),pt(a,.994)],tuple(int(z*v*1.28) for z in(126,102,82))+(255,))
    for v in(.17,.80):
        P([pt(-.05,v),pt(.93,v),pt(.97,v+.022),pt(.93,v+.046),pt(-.05,v+.046)],(54,58,64,255));P([pt(-.05,v),pt(.93,v),pt(.93,v+.007),pt(-.05,v+.007)],(128,134,142,255));[d.ellipse([(X-.030)*q,(Y-.030)*q,(X+.030)*q,(Y+.030)*q],fill=(150,154,160,255)) for X,Y in(pt(u,v+.023) for u in(.10,.35,.60,.85))]
    X,Y=pt(.80,.50);[d.ellipse([(X-R_)*q,(Y-R_)*q,(X+R_)*q,(Y+R_)*q],outline=c,width=int(W_*q)) for R_,c,W_ in((.175,(34,32,30,255),.075),(.165,(168,146,100,255),.040))];d.ellipse([(X-.05)*q,(Y-.21)*q,(X+.05)*q,(Y-.11)*q],fill=(150,130,92,255))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');gm=np.asarray(G.resize((w,h),Image.LANCZOS)).astype('f4')/255;sd=np.asarray(sh.resize((w,h),Image.LANCZOS)).astype('f4')/255
    y,x=np.mgrid[0:h,0:w].astype('f4')/k;n1=noise(w,h,60,seed);n2=noise(w,h,14,seed+1);gr=.5+.5*np.sin((x*46+n1*9+np.sin(y*1.7)*1.2))
    rgb=a[...,:3]*(.86+.22*n1)[...,None];rgb*=(1-gm*(.24*gr*(.5+.8*n2)))[...,None];rgb*=(1-.16*np.clip(n2-.55,0,1)*2)[...,None];al=a[...,3]/255;o=np.maximum(al,sd*.62*(1-al)+al)
    rgb=np.where((al>.02)[...,None],rgb*np.minimum(1,al/np.maximum(o,.01))[...,None],np.array((6,5,6),'f4'));save(rgb,o,name)
def void(W=4.6,H=4.6,name='s1_void',seed=21):
    """불빛이 아직 닿지 않아 나타나지 않은 바닥: 가장자리 돌이 낱알로 부서져 떨어지는 어둠"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,22,seed);n2=noise(w,h,60,seed+1);q=np.maximum(np.abs(u),np.abs(v))*.55+np.hypot(u,v)*.45+.34*(n-.5)+.24*(n2-.5);m=np.clip((.74-q)/.022,0,1);rim=np.exp(-((q-.765)/.026)**2);rgb=np.array((9,10,14),'f4')*(1-rim[...,None])+np.array((148,152,160),'f4')*rim[...,None];al=np.maximum(m*.98,rim*.62);r=np.random.RandomState(seed)
    for i in range(34): a=r.rand()*6.283;R=r.uniform(.30,.70);cx,cy=W/2*(1+R*math.cos(a)),H/2*(1+R*math.sin(a));s=r.uniform(.03,.10)*(.4+R);t=r.uniform(0,3);dx,dy=(x-cx)*math.cos(t)+(y-cy)*math.sin(t),-(x-cx)*math.sin(t)+(y-cy)*math.cos(t);b=np.clip((s-np.maximum(np.abs(dx),np.abs(dy)*1.4))/.012,0,1)*m;rgb=rgb*(1-b[...,None])+np.array((88,92,100),'f4')*(.35+.9*R)*b[...,None]
    save(rgb,al*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.05,0,1),name)
def beam(W=6.6,H=3.8,name='s1_beam',seed=3):
    """떨어진 손전등의 흰 빛줄기: 왼쪽 끝에서 퍼져 나가며 옅어진다"""
    w,h,x,y=_grid(W,H);t=x/W;v=(y-H/2)/(H*(.045+.42*t));m=np.clip((1-np.abs(v))/.16,0,1)*np.clip(t/.02,0,1)*np.clip(1-t,0,1)**1.1;core=np.exp(-(v/.55)**2)*np.clip(1-t*1.2,0,1);n=noise(w,h,40,seed);save(np.array((226,230,232),'f4')*(.9+.12*n)[...,None],np.clip(m*(.40+.32*core),0,.8)*(.86+.18*n),name);flips(name)
def pursue(W=7,H=2.2,name='s1_pursue',seed=8):
    """등 뒤에 바짝 따라붙은 발자국: 맨발 여럿이 겹쳐 앞으로 쏠린다. 뒤쪽은 어둠에 지워진다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    def bare(x,y,a,s,c,side):
        ca,sa=math.cos(a),math.sin(a);T=lambda p,q:((x+(p*ca-q*side*sa)*s)*k,(y+(p*sa+q*side*ca)*s)*k);d.polygon([T(*p) for p in((-.16,-.045),(-.12,-.065),(-.04,-.045),(.05,-.070),(.13,-.075),(.16,-.02),(.14,.05),(.06,.060),(-.04,.040),(-.12,.055),(-.17,.02))],fill=c)
        for i,(p,q,R) in enumerate(((.205,-.055,.028),(.215,-.012,.021),(.205,.022,.019),(.185,.050,.017),(.155,.072,.015))): X,Y=T(p,q);R*=s*k;d.ellipse([X-R,Y-R,X+R,Y+R],fill=c)
    for L in range(4):
        y0=.42+.45*L;ph=r.uniform(0,.4)
        for i in range(12): t=i/11;x=.3+ph+t*(W-1.1);bare(x,y0+(.10 if i%2 else -.10)+r.uniform(-.05,.05),r.uniform(-.16,.16),r.uniform(.92,1.12),(20,20,27,int((40+200*t)*(1 if (i+L)%5 else .5))),1 if i%2 else -1)
    _im(im,W,H,name,seed,.8,.86);flips(name)
def blackpaint(W=4.2,H=3.0,name='s1_blackpaint',seed=7):
    """덧칠하다 흘린 검은 칠: 끈적한 웅덩이와 붓을 끈 자국, 튄 방울"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,30,seed);q=np.hypot((x-1.5)/1.05,(y-1.35)/.72)+.55*(n-.5);m=np.clip((.86-q)/.035,0,1);r=np.random.RandomState(seed)
    for y0,x0,x1 in((1.05,2.0,3.9),(1.45,2.1,3.6),(1.95,1.6,3.7)): t=np.clip((x-x0)/(x1-x0),0,1);b=np.clip((.13-.05*t-np.abs(y-y0-.10*np.sin(x*2+y0)))/.02,0,1)*(x>x0)*(x<x1);br=np.clip((np.sin((y-y0)*150+n*6)*.5+.5-(t*1.15-.25))/.2,0,1);m=np.maximum(m,b*br)
    for i in range(22): cx,cy=r.uniform(.3,W-.3),r.uniform(.25,H-.25);s=r.uniform(.012,.05);m=np.maximum(m,np.clip((s-np.hypot(x-cx,y-cy))/.012,0,1))
    gl=np.clip((np.sin(u*6-v*4+n*5)-.70)/.3,0,1)*m;save(np.array((12,11,14),'f4')+gl[...,None]*np.array((26,27,32)),m*.95,name)
def landlight(W=6,H=6,name='s1_dustring',seed=5):
    """먼지 쌓인 마루에 오래 놓여 있던 것의 자리: 둥글게 덜 앉은 먼지와 끌린 자국"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,40,seed);n2=noise(w,h,10,seed+1);q=np.hypot(u,v);m=np.clip((.60-q)/.02,0,1);rim=np.exp(-((q-.66+.05*(n-.5))/.085)**2);save(np.where((m>.5)[...,None],np.array((34,26,22),'f4'),np.array((150,142,128),'f4')*(.8+.3*n)[...,None]),np.maximum(m*.40,rim*(.30+.35*n2))*np.clip((1-q)/.1,0,1),name)
ALL=[handle,lambda:[under(k) for k in(0,1)],rug,teapool,petals,gravel,gravelring,threadseam,hemlight,quilt,ripple,rootspread,doorlight,sixroads,floordoor,void,beam,pursue,blackpaint,landlight]
if __name__=='__main__':
    want=sys.argv[1:]
    for f in ALL:
        if not want or f.__name__ in want or(f.__name__=='<lambda>' and 'under' in want): f()
