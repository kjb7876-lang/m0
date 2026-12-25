# 서문·S-01·S-02 광장·길 깔개: 손전등 빛줄기 · 문에서 흘러온 빛길 · 실이 도는 고리 · 엎지른 차 · 큰 땀 · 레이스 깔개 · 달림줄 · 수영 줄 · 젖은 발자국 · 배수구 · 건널목 · 은행잎 · 닳은 돌
from decals_xb import *
from decals_s4 import _uv,_aa,_im,_grid,_sole
import cv2
ALLX={}
def reg(f): ALLX[f.__name__]=f;return f
def beam(name,deg,c=(255,238,196),L=8.0,seed=141):
    """바닥에 누운 손전등의 빛줄기: 불빛 가운데가 희고 끝은 스러진다. 가운데 동그란 고리 자국"""
    w,h,x,y=_grid(L,L);a=math.radians(deg);u,v=x-L/2,y-L/2;p=u*math.cos(a)+v*math.sin(a)+3.3;q=-u*math.sin(a)+v*math.cos(a);n=noise(w,h,30,seed);R=.10+.30*np.maximum(p,0);m=np.clip((R-np.abs(q))/(.10+.10*np.maximum(p,0)),0,1);m=m*m*(3-2*m)*np.clip(p/.25,0,1)*np.clip((6.4-p)/3.6,0,1);core=np.exp(-(q/(R*.42+.02))**2);rg=.16*np.exp(-((np.abs(q)-R*.62)/(.05*R+.01))**2);rgb=np.array(c,'f4')[None,None]*np.ones((h,w,1),'f4');save(rgb*(.92+.12*n)[...,None],m*(.30+.40*core+rg)*(.85+.25*n),name)
@reg
def beam0(): beam('xc_beam0',70)
@reg
def beam1(): beam('xc_beam1',20,(255,230,184),seed=142)
def roadlight(name,c0,c1,L=22,k=34,seed=143,wd=(1.5,3.6)):
    """왼쪽 위 문에서 길을 따라 흘러내린 빛: 문턱에서 가장 진하고 아래로 갈수록 넓고 옅다"""
    N=int(L*k);y,x=np.mgrid[0:N,0:N].astype('f4')/k;p=(x+y)/Z2;q=(x-y)/Z2;n=noise(N,N,60,seed);n2=noise(N,N,14,seed+1);t=np.clip(p/(L*Z2*.62),0,1);R=wd[0]+(wd[1]-wd[0])*t;e=np.abs(q)+.35*(n-.5);m=np.clip((R-e)/(.45+1.5*t),0,1);m=m*m*(3-2*m)*(1-t)**1.15*np.clip(p/1.2,0,1);g=np.clip(e/R,0,1)[...,None];rgb=np.array(c0,'f4')*(1-g)+np.array(c1,'f4')*g;save(rgb*(.9+.14*n2)[...,None],m*.66,name)
def doorlight(name,c0,c1,W=9,H=16,k=40,seed=143,wd=(1.0,3.5)):
    """북쪽 벽의 열린 문에서 곧장 길로 쏟아진 빛: 문턱에서 진하고 아래로 갈수록 넓고 옅다. 문살 그림자 없이 한 덩이"""
    w,h,x,y=_grid(W,H);q=np.abs(x-W/2);n=noise(w,h,60,seed);n2=noise(w,h,14,seed+1);t=np.clip(y/(H*.97),0,1);R=wd[0]+(wd[1]-wd[0])*t;e=q+.30*(n-.5);m=np.clip((R-e)/(.18+1.5*t),0,1);m=m*m*(3-2*m)*(1-t)**1.05*np.clip((y-.05)/.25,0,1);g=np.clip(e/R*.6+t*.5,0,1)[...,None];rgb=np.array(c0,'f4')*(1-g)+np.array(c1,'f4')*g;save(rgb*(.92+.12*n2)[...,None],m*.56,name)
@reg
def thresholdlight(): doorlight('xc_thresholdlight',(255,240,208),(226,184,118))
@reg
def dawnroad(): doorlight('xc_dawnroad',(255,220,186),(216,140,122),W=11,seed=145,wd=(1.35,4.4))
@reg
def threadring(W=34,name='xc_threadring',k=30,seed=147):
    """실패에서 풀려 나와 다과회를 한 바퀴 도는 붉은 실: 군데군데 고리를 짓고, 잔디에 땀으로 꿰였다"""
    S=3;N=int(W*k);K2=k*S;sh=Image.new('L',(N*S,)*2,0);im=Image.new('RGBA',(N*S,)*2,(0,0,0,0));ds,d=ImageDraw.Draw(sh),ImageDraw.Draw(im);r=np.random.RandomState(seed);c=W/2;P=[]
    for t in np.linspace(0,1,1500):
        a=1.05+t*6.283*1.93;R=2.6+(13.6-2.6)*min(1,t/.30)**.8+.45*math.sin(a*5.0)+.22*math.sin(a*11.3+1)+(.9*(t-.62) if t>.62 else 0);P.append([c+R*math.cos(a),c+R*math.sin(a)])
    Q=[]
    for i,p in enumerate(P):   # 고리
        Q.append(p)
        if i%211==150 and i<1400:
            b=P[i+1];th=math.atan2(b[1]-p[1],b[0]-p[0]);R=r.uniform(.45,.75);s=r.choice((-1,1));o=(p[0]-s*R*math.sin(th),p[1]+s*R*math.cos(th));Q+=[[o[0]+R*(1-.15*q)*math.cos(th-s*1.571+s*q*6.283),o[1]+R*(1-.15*q)*math.sin(th-s*1.571+s*q*6.283)] for q in np.linspace(0,1,40)]
    ds.line([((x+.05)*K2,(y+.07)*K2) for x,y in Q],fill=150,width=int(.20*K2),joint='curve');d.line([(x*K2,y*K2) for x,y in Q],fill=(104,16,24,255),width=int(.150*K2),joint='curve');d.line([((x-.02)*K2,(y-.025)*K2) for x,y in Q],fill=(164,36,42,255),width=int(.075*K2),joint='curve')
    L=0;hide=Image.new('L',(N*S,)*2,255);dh=ImageDraw.Draw(hide)
    for i in range(1,len(Q)):
        (x0,y0),(x1,y1)=Q[i-1],Q[i];l=math.hypot(x1-x0,y1-y0);L+=l
        if int(L/.055)!=int((L-l)/.055): t=math.atan2(y1-y0,x1-x0)+1.0;d.line([((x1-.06*math.cos(t))*K2,(y1-.06*math.sin(t))*K2),((x1+.06*math.cos(t))*K2,(y1+.06*math.sin(t))*K2)],fill=(74,10,18,255),width=int(.016*K2))
        if L>40 and L%1.5<.42: dh.ellipse([(x1-.13)*K2,(y1-.13)*K2,(x1+.13)*K2,(y1+.13)*K2],fill=0)
    f=lambda i:np.asarray(i.resize((N,N),Image.LANCZOS)).astype('f4');a=f(im);H=f(hide)/255;s_=cv2.GaussianBlur(f(sh),(0,0),k*.05)/255*.75*H;A=a[...,3]/255*H;o=A+s_*(1-A);n=noise(N,N,24,seed);rgb=np.where(o[...,None]>.004,(a[...,:3]*A[...,None]+np.array((10,16,8))*(s_*(1-A))[...,None])/np.maximum(o,.004)[...,None],0);save(rgb*(.86+.2*n)[...,None],o*.97,name)
@reg
def teaspill(W=6,H=4.4,name='xc_teaspill',seed=149):
    """엎지른 홍차: 짙은 호박빛 물이 잔디에 고이고, 가장자리에 젖은 테와 찻잎"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,26,seed);n2=noise(w,h,60,seed+1);q=np.hypot(u*1.05+.10*np.sin(v*5),v*1.1)+.75*(n-.5);m=np.clip((.60-q)/.05,0,1);wet=np.clip((.80-q)/.20,0,1);g=np.clip(.55-(u+v)*.35,0,1);rgb=np.array((58,30,14),'f4')*(1-g[...,None])+np.array((132,78,36),'f4')*g[...,None];dy,dx=np.gradient(q);rim=np.exp(-((q-.57)/.030)**2)*np.clip(-(dx+dy)/np.maximum(np.hypot(dx,dy),1e-6)*.8,0,1);rgb+=rim[...,None]*np.array((104,72,50));gl=np.clip((n2-.62)/.1,0,1)*m*np.clip(.6-(u+v),0,1);rgb+=gl[...,None]*np.array((60,42,28))
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.maximum(m*.90,wet*.42)*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.10,0,1)*255]).astype('u1'),'RGBA');d=ImageDraw.Draw(im);r=np.random.RandomState(seed);k=w/W
    for _ in range(26): a=r.uniform(0,6.28);R=r.uniform(.05,.42);X,Y=(W/2+R*W/2*math.cos(a)),(H/2+R*H/2*math.sin(a));t=r.uniform(0,3.1);l=r.uniform(.06,.12);d.line([((X-l*math.cos(t))*k,(Y-l*math.sin(t))*k),((X+l*math.cos(t))*k,(Y+l*math.sin(t))*k)],fill=(120,78,44,190),width=max(2,int(.05*k)))
    b=np.asarray(im).astype('f4');save(b[...,:3],b[...,3]/255,name)
@reg
def bigstitch(d=8.0,name='xc_bigstitch',k=46,seed=151):
    """길을 꿰맨 큰 바느질 땀(이어 붙인다): 가운데 갈라진 솔기를 굵은 무명실이 엇갈려 여몄고 양옆에 홑땀이 따라간다"""
    S=d*Z2;W=6.6;w,h,x,q=strip(S,W,k);n=pn(w,h,30,seed);n2=pn(w,h,90,seed+1);j=.10*np.sin(x/S*6.283*3)+.05*np.sin(x/S*6.283*7+1);v=q-j;rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4')
    pk=np.exp(-(v/.55)**2);rgb+=np.array((26,14,14),'f4');al=np.maximum(al,pk*.46);g=np.clip((.085+.05*n-np.abs(v))/.03,0,1);al=np.maximum(al,g*.94);rgb=np.where((g>.3)[...,None],np.array((10,5,7),'f4'),rgb)
    N=12;p=S/N;ph=(x/p)%1
    def th(cx,cy,a,l,wd,col):
        nonlocal rgb,al
        dx=((x-cx+S/2)%S)-S/2;dy=q-cy;u=dx*math.cos(a)+dy*math.sin(a);t=-dx*math.sin(a)+dy*math.cos(a);bow=.05*np.sin(np.clip(u/l,-1,1)*3.14);t=t-bow;e=np.sqrt(np.maximum(np.abs(u)-l,0)**2+t**2);sh=np.clip((wd*1.7-np.sqrt(np.maximum(np.abs(u-.05)-l,0)**2+(t-.07)**2))/.08,0,1)*.62;m=np.clip((wd-e)/.022,0,1);tw=.80+.30*np.sin((u*1.0+t*1.4)*30);c=np.array(col,'f4')*(tw*(.88+.18*n2)*(1-.42*np.clip(t/wd,-1,1)))[...,None]
        keep=m<=0;rgb=np.where((keep&(sh>al*.98))[...,None],np.array((14,8,9),'f4'),rgb);al=np.where(keep,np.maximum(al,sh),al);rgb=rgb*(1-m[...,None])+c*m[...,None];al=np.maximum(al,m*.98);hole=np.minimum(np.hypot(u-l,t),np.hypot(u+l,t));ho=np.clip((.075-hole)/.03,0,1);rgb=rgb*(1-.8*ho[...,None]);al=np.maximum(al,ho*.9)
    for i in range(N):
        cx=(i+.5)*p;th(cx,0,1.05,.58,.075,(196,176,136));th(cx,0,-1.05,.58,.075,(214,196,154))
    M=16
    for s in(-1,1):
        for i in range(M): th((i+.5+(.25 if s>0 else 0))*S/M,s*2.55,0,.21,.050,(150,52,54))
    diag(rgb,al,d+W/Z2+.2,name,k)
@reg
def lacerunner(d=8.0,name='xc_lacerunner',k=52,seed=153):
    """길을 따라 깔린 흰 레이스(이어 붙인다): 둥근 꽃 구멍이 이어지고 양 끝은 부채꼴. 걸음에 가운데가 바랬다"""
    S=d*Z2;W=5.6;w,h,x,q=strip(S,W,k);n=pn(w,h,40,seed);n2=pn(w,h,120,seed+1);N=22;p=S/N;hw=1.86;u=((x/p)%1-.5)*p;e=np.abs(q)-hw;sc=np.hypot(u,np.abs(q)-hw);body=(np.abs(q)<hw)|(sc<p*.52);a=body.astype('f4')
    def cut(m): 
        nonlocal a
        a=np.minimum(a,1-m)
    disc=lambda cx,cy,R,P=p:np.clip((R-np.hypot(((x-cx+P/2)%P)-P/2,q-cy))/.018,0,1)
    # 가장자리: 부채꼴 안에 작은 구멍 부챗살, 띠
    for s in(-1,1):
        cut(disc(p/2,s*(hw+.10),.085));[cut(disc(p/2+.155*math.sin(t),s*(hw-.02+.165*math.cos(t)),.026)) for t in(-1.2,-.6,0,.6,1.2)];cut(disc(0,s*(hw-.16),.050));cut(disc(p/2,s*(hw-.16),.050));P2=S/11
        for cx in(0,): 
            for i in range(8): t=i*.785;cut(disc(P2/2+.27*math.cos(t),s*1.12+.27*math.sin(t),.085,P2))
            cut(disc(P2/2,s*1.12,.075,P2));[cut(disc(0,s*1.12+o,.055,P2)) for o in(-.34,-.12,.12,.34)]
    P3=S/8
    for i in range(12): t=i*.5236;cut(disc(P3/2+.44*math.cos(t),.44*math.sin(t),.080,P3))
    for i in range(6): t=i*1.047;cut(disc(P3/2+.20*math.cos(t),.20*math.sin(t),.070,P3))
    [cut(disc(0,o,.060,P3)) for o in(-.42,-.21,0,.21,.42)]
    edge=cv2.GaussianBlur(a,(0,0),k*.03);dy,dx_=np.gradient(edge);li=np.clip(-(dx_*0+dy)*k*.10,-.4,.4);wear=1-.30*np.exp(-(q/.9)**2)*np.clip((n-.35)/.3,0,1);dirt=.80+.20*n;thr=.93+.07*np.sin(x*2*math.pi/S*round(S*14))*np.sin(q*88);rgb=np.array((206,198,178),'f4')*(dirt*thr*(.95+.10*n2)*(1+li))[...,None]
    st=np.exp(-((n2*.0+n-.72)/.03)**2)*.0;sh=np.roll(np.roll(cv2.GaussianBlur(a,(0,0),k*.05),int(.06*k),0),int(.03*k),1)*.42;A=a*wear*.94;o=A+sh*(1-A);rgb=(rgb*A[...,None]+np.array((22,14,10))*(sh*(1-A))[...,None])/np.maximum(o,.01)[...,None];diag(rgb,o,d+W/Z2+.2,name,k)
@reg
def trackring(W=40,name='xc_trackring',k=30,seed=155):
    """운동장의 흰 달림줄: 네 줄이 둥글게 돌고 한쪽에 출발선. 발에 밟혀 군데군데 지워졌다"""
    N=int(W*k);y,x=np.mgrid[0:N,0:N].astype('f4')/k-W/2;n=noise(N,N,40,seed);n2=noise(N,N,9,seed+1);n3=noise(N,N,140,seed+2);e=(np.abs(x)**2.6+np.abs(y)**2.6)**(1/2.6)+.05*(n3-.5);al=np.zeros((N,N),'f4')
    for R in(14.0,15.5,17.0,18.5): al=np.maximum(al,np.clip((.085+.05*(n2-.5)-np.abs(e-R))/.035,0,1))
    a=np.arctan2(y,x);st=(np.abs(y-2.0)<.085)&(e>14)&(e<18.5)&(x>0);al=np.maximum(al,st.astype('f4'))
    for i in range(3): X=14.75+1.5*i;al=np.maximum(al,np.clip((.06-np.abs(np.hypot(x-X,y-2.9)-.26))/.03,0,1)*(np.arctan2(y-2.9,x-X)<2.2-.4*i))
    wear=np.clip((n-.30)/.16,0,1)*(.55+.45*np.clip((n2-.25)/.2,0,1));dust=np.zeros_like(al)
    for R in(14.0,15.5,17.0,18.5): dust=np.maximum(dust,np.exp(-((e-R)/.22)**2)*.16)
    rgb=np.ones((N,N,3),'f4')*np.array((214,212,202));save(rgb*(.86+.16*n2)[...,None],np.maximum(al*wear*.86,dust*wear),name)
@reg
def lanes(d=8.0,name='xc_lanes',k=44,seed=157):
    """수영장 바닥의 줄(이어 붙인다): 짙은 남빛 타일 줄 셋. 가운데 줄은 흰 테. 타일 몇 장은 빠졌다"""
    S=d*Z2;W=9.4;w,h,x,q=strip(S,W,k);n=pn(w,h,50,seed);T_=S/50;r=np.random.RandomState(seed);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4')
    for c,m in((-3.4,1),(0,2),(3.4,1)):
        for j in range(-m,m+1):
            i=np.floor(x/T_).astype(int)%50;R=r.uniform(.82,1.12,50);miss=(r.rand(50)<.06);ex=np.abs(((x/T_)%1)-.5)*T_;ey=np.abs(q-c-j*T_);t=(ex<T_*.5-.014)&(ey<T_*.5-.014)&~miss[i];hl=np.clip(.5+(((x/T_)%1)-.5)*-.5+(-(q-c-j*T_)/T_)*.5,0,1);edge=(m==2 and abs(j)==2);col=np.array((168,184,182) if edge else (30,66,104),'f4');rgb=np.where(t[...,None],col*(R[i]*(.78+.40*hl)*(.88+.2*n))[...,None],rgb);al=np.where(t,.93,al);g=(ey<T_*.5)&~t;rgb=np.where(g[...,None],np.array((52,62,64),'f4')*np.where(miss[i],1.35,1)[...,None],rgb);al=np.where(g,.80,al)
    diag(rgb,al,d+W/Z2+.2,name,k)
WET=lambda a,b,sz,st,sp,c,am,ph:((a+b,st,sz,sp,c,0,am,ph),)
@reg
def wetsmall(): homesteps(name='xc_wetsmall',k=50,seed=161,TR=((-1.70,1.75,1.62,.28,(9,24,30),0,.30,.4),))
@reg
def wetbig(): homesteps(name='xc_wetbig',k=46,seed=163,TR=((1.75,2.85,2.70,.46,(7,18,24),1,.22,1.4),))
@reg
def drain(W=5,name='xc_drain',seed=165):
    """바닥 배수구: 둥근 쇠살 덮개, 빨려 내려가다 마른 물때가 소용돌이로 남았다"""
    w,h,x,y=_grid(W,W);u,v=x-W/2,y-W/2;q=np.hypot(u,v);a=np.arctan2(v,u);n=noise(w,h,30,seed);n2=noise(w,h,80,seed+1);sw=.5+.5*np.sin(a*3+q*5.2+n*2);st=np.clip((2.3-q)/1.3,0,1)*np.clip((q-.6)/.2,0,1);rgb=np.ones((h,w,3),'f4')*np.array((30,44,42),'f4');al=st*(.20+.42*sw)*(.7+.5*n2)
    ri=(q<.92);rgb=np.where(ri[...,None],np.array((104,112,110),'f4')*(.62+.4*n2)[...,None]*(1-.28*(u+v))[...,None],rgb);al=np.where(ri,.97,al);hole=(q<.76)&(np.abs(((u+3)/.19)%1-.5)<.30);rgb=np.where(hole[...,None],np.array((6,9,11),'f4'),rgb);sc=np.minimum.reduce([np.hypot(u-.84*math.cos(t),v-.84*math.sin(t)) for t in(.5,2.07,3.64,5.21)])<.045;rgb=np.where(sc[...,None],np.array((40,44,44),'f4'),rgb);ed=(np.abs(q-.93)<.035);rgb=np.where(ed[...,None],np.array((20,26,27),'f4'),rgb);al=np.where(ed,.95,al);save(rgb,al*np.clip((2.45-q)/.2,0,1),name)
@reg
def crosswalk(name='xc_crosswalk',k=44,seed=167):
    """길을 가로지르는 건널목: 흰 띠 여섯, 닳아 보도블록이 비친다. 앞뒤에 멈춤 줄"""
    S=6.2;W=9.0;w,h,x,q=strip(S,W,k);n=noise(w,h,30,seed);n2=noise(w,h,110,seed+1);b=np.abs(((q+W/2)/1.28)%1-.5)<.27;b&=(np.abs(q)<4.35)&(x>1.0)&(x<S-1.0);e=np.abs((((q+W/2)/1.28)%1-.5)*1.28);wear=np.clip((n-.28)/.14,0,1)*(.6+.4*np.clip((n2-.3)/.2,0,1));sl=((np.abs(x-.32)<.10)|(np.abs(x-S+.32)<.10))&(np.abs(q)<4.35);al=(b|sl).astype('f4')*wear;al=cv2.GaussianBlur(al,(0,0),.8);diag(np.ones((h,w,3),'f4')*np.array((206,204,196))*(.84+.18*n2)[...,None],al*.84,S/Z2+W/Z2+.2,name,k)
@reg
def ginkgo(W=6,H=4.6,name='xc_ginkgo',seed=169):
    """밤이슬에 젖은 은행잎이 바람에 쓸려 모였다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(78):
        x,y=W/2+r.normal(0,W*.19),H/2+r.normal(0,H*.17)
        if not(.3<x<W-.3 and .3<y<H-.3): continue
        a=r.uniform(0,6.28);R=r.uniform(.10,.17);c=((176,136,44),(150,112,38),(196,160,70),(122,92,40))[r.randint(4)];f=lambda t,q:((x+q*math.cos(a+t))*k,(y+q*math.sin(a+t))*k);d.polygon([(p[0]+.02*k,p[1]+.03*k) for p in [f(0,0)]+[f(t,R*(1+.10*math.sin(t*9))) for t in np.linspace(-.95,.95,11)]],fill=(20,16,10,150));d.polygon([f(0,0)]+[f(t,R*(1+.10*math.sin(t*9)-(.30 if abs(t)<.08 else 0))) for t in np.linspace(-.95,.95,11)],fill=(*c,255));[d.line([f(0,0),f(t,R*.92)],fill=tuple(int(v*.78) for v in c)+(255,),width=max(1,int(.008*k))) for t in(-.6,-.3,.3,.6)];d.line([f(0,0),f(3.14,R*.7)],fill=tuple(int(v*.7) for v in c)+(255,),width=max(1,int(.016*k)))
    _im(im,W,H,name,seed,.72,.95)
@reg
def treadwear(W=8,H=5.6,name='xc_treadwear',seed=171):
    """점판암에 남은 세월: 물결처럼 흐르는 돌결, 걸음에 닳아 희끗해진 자리와 얕은 파임, 모서리 깨진 조각"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,40,seed);n2=noise(w,h,110,seed+1);n3=noise(w,h,14,seed+2);f=y+.55*np.sin(x*.62+1.1*n*2)+.9*(n-.5);vein=np.clip(1-np.abs(((f*1.7)%1)-.5)/.075,0,1)*np.clip((n3-.30)/.2,0,1);fine=np.clip(1-np.abs(((f*6.1+.4*n2)%1)-.5)/.13,0,1)*.45;ed=np.clip((1-np.hypot(u,v)-.22*(n-.5))/.40,0,1);ed=ed*ed*(3-2*ed);pol=np.clip((n-.42)/.25,0,1)
    li=np.array((150,160,162),'f4');dk=np.array((24,29,33),'f4');wl=pol*.24+vein*.20*(n2>.4);wd=fine*.34+vein*.34*(n2<=.55)+np.clip((.38-n)/.16,0,1)*.34;t=(wl/(wl+wd+1e-3))[...,None];rgb=li*t+dk*(1-t);save(rgb,np.clip(wl+wd,0,.72)*ed,name)
# ---- 길을 잇는 깔개(심사 앞 다듬기) ---------------------------------------------------------------------------
def rootq(x,s):
    """뿌리 갱도 줄기가 길 가운데서 떨어진 거리(칸). x = (t-11)*√2 (따라간 거리), s = ±1 (화면 왼쪽 +, 오른쪽 -). z_xc.py 의 마디 자리도 이 식을 쓴다"""
    return s*(5.75+.62*math.sin(x*.21+1.3*s)+.30*math.sin(x*.53+2.1*s)-2.9*max(0,min(1,(x-58)/9))**1.6)
@reg
def rootrun(k=36,seed=181):
    """길 양옆을 따라 위에서 코어까지 이어진 굵은 뿌리: 다섯 가닥이 꼬이며 굵어졌다 가늘어지고, 갈라진 바닥 틈에 반쯤 묻혔다. 곁뿌리가 옆으로 긴다"""
    S=48*Z2;W=18.0;w,h,x,q=strip(S,W,k);n=noise(w,h,30,seed);n2=noise(w,h,90,seed+1);n3=noise(w,h,9,seed+2);H=np.zeros((h,w),'f4');tone=np.ones((h,w),'f4');gap=np.zeros((h,w),'f4');r=np.random.RandomState(seed)
    def stamp(cx,cy,R,z,c):
        x0,x1=int((cx-R)*k),int((cx+R)*k)+2;y0,y1=int((cy-R+W/2)*k),int((cy+R+W/2)*k)+2;X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(w,x1),min(h,y1)
        if X1<=X0 or Y1<=Y0: return
        d=(x[Y0:Y1,X0:X1]-cx)**2+(q[Y0:Y1,X0:X1]-cy)**2;v=np.where(d<R*R,z+np.sqrt(np.maximum(R*R-d,0)),0);b=H[Y0:Y1,X0:X1];m=v>b;b[m]=v[m];tone[Y0:Y1,X0:X1][m]=c
    def thin(P,R0,R1,c):
        L=[math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]) for i in range(len(P)-1)];T=sum(L);a=0
        for i,l in enumerate(L):
            for j in range(int(l/.03)+1): f=j/(int(l/.03)+1);t=(a+f*l)/T;stamp(P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f,R0+(R1-R0)*t,.02*(1-t),c)
            a+=l
    for s in(-1,1):
        for i in range(int(S/.055)):
            X=i*.055;f=min(1,(X+.2)/3.2);g=1.0+.16*math.sin(X*.9+s)+.10*math.sin(X*2.3);f*=1-.86*max(0,min(1,(X-57)/10.4))**1.5;Y=rootq(X,s)
            for j in range(5):
                ph=j*1.2566+X*(.95 if j%2 else .72)*(1 if s>0 else -1);R=(.225,.205,.185,.165,.15)[j]*g*f*(1+.10*math.sin(X*3.1+j*2));stamp(X,Y+.25*g*f*math.cos(ph),max(.02,R),.14*f*(1+math.sin(ph)),(1,.80,1.14,.90,.74)[j])
        X=1.2
        while X<S-1.0:
            for o in(-1,1):
                if r.rand()<.2: continue
                Y=rootq(X,s)+o*.30;l=r.uniform(.8,2.1);a=r.uniform(.15,.95);P=[(X,Y),(X+l*.25*math.cos(a),Y+o*l*.32),(X+l*.62*math.cos(a)+r.uniform(-.15,.15),Y+o*l*.66),(X+l*math.cos(a),Y+o*l)];thin(P,.10,.022,r.choice((.82,1,1.12)));B=P[2];thin([P[1],(P[1][0]+l*.42,P[1][1]+o*l*.12),(P[1][0]+l*.62,P[1][1]+o*l*.05)],.055,.014,.9)
                if l>1.3: thin([B,(B[0]-l*.12,B[1]+o*l*.24),(B[0]-l*.10,B[1]+o*l*.44)],.045,.012,.86)
            X+=r.uniform(1.0,1.7)
        d=np.abs(q-np.vectorize(lambda X:rootq(X,s))(x[0])[None,:]);gap=np.maximum(gap,np.clip((.62+.55*(n-.5)*1.6+.30*(n2-.5)-d)/.16,0,1)*np.clip(x/2.4,0,1)*np.clip((66.4-x)/5,0,1))
    m=H>.004;ho=cv2.GaussianBlur(H,(0,0),k*.022);dy,dx=np.gradient(ho*k);nz=1/np.sqrt(dx*dx+dy*dy+1);lit=np.clip((dx*.62-dy*.42+.72)*nz,0,1.3)          # 빛은 화면 왼쪽 위
    bark=.80+.28*n2+.16*np.sin((q*9+n*5)*3.0)*(n3>.3);rgb=np.array((96,76,69),'f4')*(tone*bark*(.30+.98*lit))[...,None];rgb*=(1-.30*np.clip((n-.55)/.2,0,1)*np.array((.4,.7,.9)))[...] if 0 else 1
    a=cv2.GaussianBlur(m.astype('f4'),(0,0),.8);sh=cv2.GaussianBlur(np.roll(np.roll(H,int(.13*k),1),-int(.09*k),0),(0,0),k*.09);sh=np.clip(sh/.30,0,1)*.62;soil=gap*.88;und=np.maximum(sh,soil);sc=np.array((17,12,11),'f4')*(1+.7*n3)[...,None]
    al=a+und*(1-a);out=(rgb*a[...,None]+sc*(und*(1-a))[...,None])/np.maximum(al,.004)[...,None];al*=np.clip(x/.4,0,1)*np.clip((S-.35-x)/1.1,0,1)
    for i in range(3):
        e=int(.06*k);p0,p1=int(i*16*Z2*k)-e,int((i+1)*16*Z2*k)+e;pad=lambda A,c:np.concatenate([np.zeros((h,max(0,-p0))+((3,) if c else ()),'f4'),A[:,max(0,p0):min(w,p1)],np.zeros((h,max(0,p1-w))+((3,) if c else ()),'f4')],1);diag(pad(out,1),pad(al,0),16+W/Z2+.4,'xc_rootrun%d'%i,k)
@reg
def guardline(d=8.0,name='xc_guardline',k=44,seed=183):
    """지하 통로의 바닥 표시(이어 붙인다): 닳은 노란 두 줄이 문 쪽을 가리키는 꺾쇠를 끼고 이어진다. 가운데는 오간 군화에 닦여 희끗하다"""
    S=d*Z2;W=9.4;w,h,x,q=strip(S,W,k);n=pn(w,h,34,seed);n2=pn(w,h,110,seed+1);n3=pn(w,h,14,seed+2);al=np.zeros((h,w),'f4')
    for s in(-1,1):
        v=np.abs(q-s*3.35);al=np.maximum(al,np.clip((.105-v)/.03,0,1));v=np.abs(q-s*3.70);al=np.maximum(al,np.clip((.035-v)/.02,0,1)*.9)
    p=S/2;u=((x+p/2)%p)-p/2
    for o in(-.42,.10): e=u-o-np.abs(q)*.62;al=np.maximum(al,np.clip((.13-np.abs(e))/.03,0,1)*(np.abs(q)<1.05))
    wear=np.clip((n-.34)/.14,0,1)*(.50+.50*np.clip((n2-.30)/.2,0,1));al=al*wear*.84;rgb=np.array((178,142,66),'f4')*(.72+.42*n2)[...,None]
    pol=np.exp(-(q/2.3)**2)*np.clip((n3-.28)/.35,0,1)*.17*(.6+.8*n2);dirt=np.clip((.42-n)/.2,0,1)*.30*np.exp(-((np.abs(q)-3.5)/1.0)**2);t=al+(1-al)*(pol+dirt);bg=(np.array((168,172,164),'f4')*pol[...,None]+np.array((18,20,19),'f4')*dirt[...,None])/np.maximum(pol+dirt,.003)[...,None];out=(rgb*al[...,None]+bg*(t-al)[...,None])/np.maximum(t,.004)[...,None];diag(out,t,d+W/Z2+.2,name,k)
def crackroot(name,seed,W=7.0,H=4.6):
    """바닥판 틈으로 비친 뿌리: 들쭉날쭉 벌어진 금 속에 검은 흙과 가는 뿌리, 그 안에서 새는 붉은 기운은 아주 옅다"""
    S=3;k=46;im=Image.new('L',(int(W*k),int(H*k)),0);d=ImageDraw.Draw(im);r=np.random.RandomState(seed);R=[]
    def walk(x,y,a,l,wd,dep):
        P=[(x,y)];
        for i in range(int(l/.22)): a+=r.uniform(-.55,.55);x+=.22*math.cos(a);y+=.22*math.sin(a);P.append((x,y));f=1-i/(l/.22);d.line([(P[-2][0]*k,P[-2][1]*k),(x*k,y*k)],fill=255,width=max(1,int(wd*f*k)));[walk(x,y,a+r.choice((-1,1))*r.uniform(.6,1.2),l*.42,wd*.6,dep+1) for _ in range(1) if dep<2 and r.rand()<.22]
        R.append((P,wd))
    a0=r.uniform(.2,.5)
    walk(W/2,H/2,a0,2.6,.26,0);walk(W/2,H/2,a0+3.1,2.6,.26,0);walk(W/2,H/2,a0+1.7,1.5,.18,1)
    w,h,x,y=_grid(W,H);im=im.resize((w,h),Image.LANCZOS);m=cv2.GaussianBlur(np.asarray(im).astype('f4')/255,(0,0),1.0);n=noise(w,h,60,seed);n2=noise(w,h,130,seed+1);dy,dx=np.gradient(cv2.GaussianBlur(m,(0,0),2.2));rgb=np.array((13,10,10),'f4')*np.ones((h,w,1),'f4');al=m*.94
    im2=Image.new('L',(w,h),0);d2=ImageDraw.Draw(im2);kk=w/W
    for P,wd in R:
        Q=[(a_[0]*kk+math.sin(i*1.3)*.05*kk,a_[1]*kk+math.cos(i*1.1)*.05*kk) for i,a_ in enumerate(P)]
        if len(Q)>4: d2.line(Q[:int(len(Q)*.8)],fill=255,width=max(2,int(wd*.36*kk)),joint='curve')
    ro=cv2.GaussianBlur(np.asarray(im2).astype('f4')/255,(0,0),1.6);ry,rx=np.gradient(cv2.GaussianBlur(ro,(0,0),1.6));li=np.clip(.55+(rx+ry)*5,.2,1.25);rm=np.clip(ro*1.6,0,1)*(m>.15);rgb=rgb*(1-rm[...,None])+np.array((112,82,74),'f4')*(li*(.8+.4*n2))[...,None]*rm[...,None]
    lip=np.clip(-(dx+dy)*14,0,1)*(1-m)*.55;rgb=np.where((lip>al)[...,None],np.array((150,152,146),'f4'),rgb);al=np.maximum(al,lip);stain=np.clip(cv2.GaussianBlur(m,(0,0),kk*.22)*1.1,0,1)*.42;rgb=np.where((stain>al)[...,None],np.array((22,18,17),'f4'),rgb);al=np.maximum(al,stain);save(rgb,al*np.clip(np.minimum.reduce([x,y,W-x,H-y])/.4,0,1),name)
@reg
def rootcrack0(): crackroot('xc_rootcrack0',185)
@reg
def rootcrack1(): crackroot('xc_rootcrack1',187)
@reg
def postmark(W=3.4,H=3.0,name='xc_postmark',seed=189):
    """밤마다 같은 자리에 선 이의 자국: 닳아 둥글게 닦인 바닥, 나란한 두 군화 자국과 비벼 끈 담뱃재 같은 검은 점"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,30,seed);n2=noise(w,h,90,seed+1);q=np.hypot(u,v)+.35*(n-.5);wear=np.clip((.86-q)/.5,0,1)*.30;rgb=np.array((158,160,150),'f4')*(.7+.5*n2)[...,None];S=3;kk=w/W;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));D=ImageDraw.Draw(im)
    for o,g,al_ in((.0,1,215),(.0,-1,205)): _sole(D,kk*S,W/2+.02+.16*g,H/2-.16*g,math.pi*1.25+.12*g,.40,(20,20,19,al_),1,g)
    f=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=f[...,3]/255*(.6+.5*n2);r=np.random.RandomState(seed);dot=np.zeros((h,w),'f4')
    for _ in range(9): X,Y=W/2+r.normal(.4,.35),H/2+r.normal(.3,.3);dot=np.maximum(dot,np.clip((r.uniform(.02,.045)-np.hypot(x-X,y-Y))/.012,0,1)*.7)
    A=np.clip(np.maximum(A,dot),0,1);t=A+wear*(1-A);save((np.array((19,19,18),'f4')*A[...,None]+rgb*(wear*(1-A))[...,None])/np.maximum(t,.004)[...,None],t,name)
@reg
def curbway(d=8.0,name='xc_curbway',k=46,seed=191,top=0):
    """학교 앞길(이어 붙인다): 양쪽에 화강석 연석과 노란 점자 블록 한 줄, 연석 안쪽에 바람이 몰아 둔 은행잎. 가운데는 비었다"""
    S=d*Z2;W=13.4;w,h,x,q=strip(S,W,k);n=pn(w,h,30,seed);n2=pn(w,h,110,seed+1);n3=pn(w,h,12,seed+2);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4');r=np.random.RandomState(seed)
    N=10;T_=S/N;i=np.floor(x/T_).astype(int)%N;R=r.uniform(.84,1.08,N)
    for s in(-1,1):
        v=(q-s*5.45);m=np.abs(v)<.19;jo=np.abs(((x/T_)%1)-.5)>.486;hl=np.clip(.62+v*-1.5*1,.3,1.1);c=np.array((150,149,144),'f4')*(R[i]*hl*(.74+.42*n2))[...,None];c=np.where(jo[...,None],c*.35,c);rgb=np.where(m[...,None],c,rgb);al=np.where(m,.95,al);sd=np.exp(-((v+ .30)/.13)**2)*(v<-.19)*.55;rgb=np.where((sd>al)[...,None],np.array((12,13,16),'f4'),rgb);al=np.maximum(al,sd)
        # 점자 블록
        M=round(S/.62);t=S/M;y0=s*4.35;e=(np.abs(q-y0)<t/2)&(np.abs(((x/t)%1)-.5)<.478);j=np.floor(x/t).astype(int)%M;B=r.uniform(.80,1.08,M);ms=(r.rand(M)<.07);a_=((x/t)%1)*4;b_=((q-y0+t/2)/t*4);dq=np.hypot(a_%1-.5,b_%1-.5);dl=np.where(dq<.30,1.0+.35*np.clip(-(a_%1-.5)*1.0-(b_%1-.5)*-1.0,-.5,.5)*2,.80);dl=np.where((dq>=.30)&(dq<.40),.60,dl);c=np.array((176,140,62),'f4')*(B[j]*dl*(.62+.52*n))[...,None];wr=np.clip((n3-.22)/.2,.35,1);ok=e&~ms[j];rgb=np.where(ok[...,None],c,rgb);al=np.where(ok,.80*wr,al)
    if top:          # 길머리: 연석이 바깥으로 둥글게 돌아 끝난다(점자 블록은 그 앞에서 멎는다). 잘린 단면이 없다
        X0=S*top;R0=1.02;gate=np.clip((x-X0)/.03,0,1);rgb0=rgb;al=al*gate;cs=np.abs(q)-(5.45+R0);rr=np.hypot(x-X0,cs);an=np.arctan2(-(x-X0),-cs)/(math.pi/2);m=(x<=X0)&(cs<=0)&(np.abs(rr-R0)<.19);jo=np.abs(((an*2)%1)-.5)>.475;c=np.array((150,149,144),'f4')*((.92-.10*np.sign(rr-R0)*np.sign(q))*(.74+.42*n2))[...,None];c=np.where(jo[...,None],c*.35,c);rgb=np.where(m[...,None],c,rgb);al=np.where(m,.95,al)
        sd=np.exp(-((rr-R0-.30)/.13)**2)*((x<=X0)&(cs<=0)&(rr>R0+.19))*.45;rgb=np.where((sd>al)[...,None],np.array((12,13,16),'f4'),rgb);al=np.maximum(al,sd)
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(al,0,1)*255]).astype('u1'),'RGBA');Q=3;lay=Image.new('RGBA',(w*Q,h*Q),(0,0,0,0));D=ImageDraw.Draw(lay);kk=k*Q
    for _ in range(620):
        s=r.choice((-1,1));X=r.uniform(0,S);g=.5+.5*math.sin(X/S*6.283*2+s*1.1);
        if r.rand()>.18+.82*g: continue
        Y=W/2+s*(5.12-abs(r.normal(0,.30+.42*g)));a=r.uniform(0,6.28);R_=r.uniform(.09,.155);c=((176,136,44),(150,112,38),(196,160,70),(122,92,40))[r.randint(4)]
        if top and X<S*top+.5+abs(r.normal(0,.5)): continue
        for X_ in((X,) if top else (X-S,X,X+S)):
            if not -.3<X_<S+.3: continue
            f=lambda t,l,o=0:((X_+l*math.cos(a+t)+o)*kk,(Y+l*math.sin(a+t)+o)*kk);P=lambda o:[f(0,0,o)]+[f(t,R_*(1+.10*math.sin(t*9)-(.30 if abs(t)<.08 else 0)),o) for t in np.linspace(-.95,.95,9)];D.polygon(P(.022),fill=(16,13,10,150));D.polygon(P(0),fill=(*c,255));D.line([f(0,0),f(3.14,R_*.7)],fill=tuple(int(v*.7) for v in c)+(255,),width=max(1,int(.016*kk)))
    im=Image.alpha_composite(im,lay.resize((w,h),Image.LANCZOS));f=np.asarray(im).astype('f4');diag(f[...,:3],f[...,3]/255,d+W/Z2+.2,name,k,ext=1)
def headcut(n,q):
    """이어 붙이는 여분(ext)이 길머리 바깥에 남긴 실선을 지운다"""
    p='/tmp/w/bl/decal/'+n+'.webp';im=Image.open(p).convert('RGBA');f=np.asarray(im).copy();h,w=f.shape[:2];y,x=np.mgrid[0:h,0:w];f[(x/w+y/h)/2<q]=0;Image.fromarray(f,'RGBA').save(p,quality=90,method=6,alpha_quality=100)
@reg
def curbtop(): curbway(name='xc_curbway_top',top=.45);headcut('xc_curbway_top',.344)
@reg
def schoolsteps(): homesteps(name='xc_schoolsteps',k=46,seed=193,TR=((-1.95,1.02,.92,.17,(26,27,32),1,.26,.7),(-.35,.92,.86,.15,(30,30,34),0,.30,3.1),(1.35,1.08,.98,.17,(24,25,30),1,.24,1.9),(2.55,.88,.80,.14,(32,32,36),0,.20,5.0)))
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLX): ALLX[n]()
