# 서문·S-01·S-02 광장·길 깔개: 손전등 빛줄기 · 문에서 흘러온 빛길 · 실이 도는 고리 · 엎지른 차 · 큰 땀 · 레이스 깔개 · 달림줄 · 수영 줄 · 젖은 발자국 · 배수구 · 건널목 · 은행잎 · 닳은 돌
from decals_xb import *
from decals_s4 import _uv,_aa,_im,_grid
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
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLX): ALLX[n]()
