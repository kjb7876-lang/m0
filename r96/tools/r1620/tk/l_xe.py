# 사몽 S-05·S-06·S-07 의 광장·길 아홉 곳 바닥·벽: 눈 내리는 네거리 · 불탄 전찻길 · 관사 눈길 · 원반 구덩이 · 조립 공장 · 유도등 눈밭 · 둥근 식탁 방 · 여섯 빛 내리막 · 거울 문 길
from l_s1 import *
from l_s2 import drips,chips,polish
from l_xb import stones
from l_s6b import mixm
from l_s5 import snowlay,scuff
def quad(s,P,c,dh=.02,bv=.015,mix=1): s.add(s.mask([(max(-.2,min(T+.2,x)),max(-.2,min(T+.2,y))) for x,y in P]),c,dh,bv,mix)
def scallop(seed,mean):
    """네거리 바닥: 부채꼴로 깐 화강암 잔돌. 이음마다 눈이 다져지고 바람에 쓸린 눈이 군데군데 덮었다"""
    s=Surf(0x363c44,seed);r=s.rs;yy,xx=YX();R=T/8;D=np.full((S,S),9.,np.float32);A=np.zeros((S,S),np.float32);I=np.zeros((S,S),np.int32)
    # 비늘 무늬: 반지름 R 의 원을 반 칸씩 엇갈려 아래 줄부터 덮는다
    for j in range(18,-3,-1):
        cy=j*R*.5+R*.5
        for i in range(-1,6):
            cx=(2*i+(j%2))*R;d=np.hypot(xx-cx,yy-cy);m=d<=R*1.0;D=np.where(m,d,D);A=np.where(m,np.arctan2(yy-cy,xx-cx),A);I=np.where(m,((j%8)*5+(i%2 if 0 else (i%4))),I)
    k=5;w=R/k;ring=np.clip((D/w).astype(np.int32),0,k-1);fr=D/w-ring;n=np.maximum(4,np.round(2*math.pi*(ring+.5)*w/.115));u=(A/(2*math.pi)+.5)*n;ui=u.astype(np.int32);uf=u-ui;arc=2*math.pi*(ring+.5)*w/n
    e=np.minimum(np.minimum(fr,1-fr)*w,np.minimum(uf,1-uf)*arc);m=np.clip((e-.008)/.010,0,1);H=np.clip(e/.035,0,1);H=H*(2-H);tab=np.random.RandomState(seed).uniform(0,1,8192);t=tab[(I*977+ring*131+ui*17)%8192];t2=tab[(I*613+ring*37+ui*91+5)%8192]
    pal=np.array([rgb(c) for c in(0x747b83,0x666e78,0x80878e,0x5d656f,0x7a7770)],np.float32);c=pal[(t*5).astype(int)%5]*(.90+.18*t2)[...,None];s.c=s.c*(1-m[...,None])+c*m[...,None];s.h+=(.026*H*m).astype(np.float32);s.tone(.88+.22*fbm(40,seed+1,3))
    w=snowlay(s,seed+7,.40,.74,0xb6c1cd,.90,.030,5);j=np.clip(1-m,0,1)*np.clip((fbm(9,seed+3,4)-.32)/.2,0,1);mixm(s,j*.62,0xa7b3c0);s.dirt(.14,2.4,3,0x262b33,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def bankstone(seed,mean):
    """네거리 벽: 이음을 깊이 판 큰 화강암 덩이, 허리 돌림띠와 처마 돌림띠에 눈이 소복하다"""
    s=Surf(0x3c4046,seed,wall=True);r=s.rs;rows=7;h=(3.35-.30)/rows
    for j in range(rows):
        n=3;w=T/n
        for i in range(-1,n+1):
            x=(i+(j%2)*.5)*w;a,b=max(0,x+.030),min(T,x+w-.030)
            if b-a>.08: s.box(a,.30+j*h+.022,b,.30+(j+1)*h-.022,rgb((0x7e8288,0x73777e,0x888b8f,0x6c7178)[r.randint(4)])*r.uniform(.94,1.05),.060,.035)
    s.tone(.88+.20*fbm(60,seed+2,3));s.box(0,0,T,.30,0x5a5e65,.09,.03);s.box(0,3.35,T,3.55,0x858a90,.11,.04);s.box(0,3.55,T,3.92,0x6a6f76,.05,.03);n=14
    for i in range(n): s.box(i*T/n+.07,3.60,(i+1)*T/n-.07,3.80,0x8a8f95,.07,.03)
    s.box(0,3.92,T,T,0x8a8f95,.12,.03);drips(s,((.8,.12,3.3,1.7),(2.4,.10,3.3,1.3),(3.7,.13,3.3,1.9)),seed,0x33383f,.42)
    for y,t in((3.56,.10),(T-.06,.16),(.32,.07)): s.line([(q*T/40,y+.018*math.sin(q*.9+y*7)+.012*math.sin(q*2.3)) for q in range(41)],t,0xbcc7d3,.03,.92)
    s.dirt(.22,2.4,3,0x1e2228,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
def burntbrick(seed,mean):
    """불탄 전찻길 바닥: 두 장씩 엇갈려 깐 벽돌 길이 열에 갈라졌다. 잿가루가 쓸려 다니고 벽돌 몇 장은 깨져 나갔다"""
    s=Surf(0x232122,seed);w=T/20;r=s.rs
    for j in range(10):
        for i in range(10):
            for k in range(2):
                x,y=i*2*w,j*2*w;q=(x,y+k*w,x+2*w,y+(k+1)*w) if (i+j)%2 else (x+k*w,y,x+(k+1)*w,y+2*w);c=rgb((0x6a4d44,0x5c443d,0x745549,0x4d3e3a,0x5a5250)[r.choice(5,p=(.26,.24,.18,.18,.14))])*r.uniform(.88,1.10);dh=.018 if r.rand()>.05 else -.030;s.box(q[0]+.010,q[1]+.010,q[2]-.010,q[3]-.010,c if dh>0 else 0x1b1919,dh,.014)
    s.cracks(5,seed+2,.014,1.6,0x141213);a=.6*fbm(5,seed+3,5)+.4*fbm(18,seed+4,4);w_=np.clip((a-.46)/.16,0,1);mixm(s,w_*.62,0x8b8784);s.h+=(.014*w_).astype(np.float32);so=np.clip((fbm(6,seed+6,4)-.55)/.14,0,1);mixm(s,so*.50,0x1c1a1b)
    for _ in range(70): x,y=r.uniform(.05,T-.05),r.uniform(.05,T-.05);s.disc(x,y,r.uniform(.010,.026),(0x151314,0x9b9793)[r.randint(2)],.010,.008,.9)
    s.dirt(.18,2.4,3,0x121011,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def warptin(seed,mean):
    """불탄 거리 벽: 불길에 휘고 그을린 물결 함석. 녹과 그을음, 못이 빠져 들린 이음, 아래는 재 묻은 돌"""
    s=Surf(0x5b5450,seed,wall=True);yy,xx=YW();r=s.rs;n=26;wob=.10*np.sin(yy*1.7+1)*np.clip((yy-1)/2,0,1);f=np.sin((xx+wob*.35)*2*math.pi*n/T);s.h+=(.030*f*(yy>.62)).astype(np.float32);s.tone(1+.20*f*(yy>.62));ru=np.clip((fbm(5,seed+1,5)-.44)/.16,0,1);mixm(s,ru*.62*(yy>.62),0x7a4a34);s.tone(.90+.20*fbm(40,seed+2,3,(1,4)))
    for k,x in enumerate((0,T/3,2*T/3)): s.box(x,.62,x+.05,T,0x3a3331,.030,.012);s.line([(x+.055,.62),(x+.055,T)],.020,0x181515,-.02,.9)
    s.box(0,2.30,T,2.36,0x2a2524,.03,.012);[s.disc(x,2.42,.022,0x8d8178,.014,.01) for x in np.arange(.2,T,.34)]
    so=np.clip(.75*np.clip((yy-1.1)/2.4,0,1)+.9*(fbm(3,seed+4,4,(2,1))-.48),0,1);mixm(s,so*.78,0x181516)
    for i in range(7): x=i*T/6-.2;a,b=max(0,x+.02),min(T,x+T/6-.02+r.uniform(-.02,.02));(s.box(a,.02,b,.60+r.uniform(-.03,.02),rgb((0x5e5a57,0x524e4c,0x6a6561)[r.randint(3)]),.07,.04) if b-a>.06 else None)
    s.line([(q*T/30,.05+.02*math.sin(q)) for q in range(31)],.13,0x8c8885,.03,.8);s.dirt(.22,2.4,3,0x100e0e,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def trodden(seed,mean):
    """관사로 가는 눈길: 밤빛에 푸른 눈. 밟혀 굳은 자리와 성긴 새 눈, 눈 밑으로 비치는 마른 풀과 자갈"""
    s=Surf(0x9faec2,seed);yy,xx=YX();f=fbm(4,seed,5);g=fbm(14,seed+1,5);s.h+=(.050*f+.030*g).astype(np.float32);s.tone(.86+.20*f+.12*(g-.5));t=np.clip((fbm(6,seed+2,4)-.50)/.12,0,1);mixm(s,t*.36,0x7587a2);s.h-=(.016*t).astype(np.float32);r=s.rs
    for _ in range(46):
        x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);[s.line([(x+q*.02,y),(x+q*.02+r.uniform(-.06,.06),y-r.uniform(.05,.13))],.009,(0x5d5a4e,0x716b58)[r.randint(2)],.004,.75) for q in range(r.randint(1,4))]
    for _ in range(130): x,y=r.uniform(.05,T-.05),r.uniform(.05,T-.05);s.disc(x,y,r.uniform(.010,.030),(0xc6d0de,0x5e6674)[int(r.rand()<.28)],.014,.012,.8)
    s.tone(.97+.06*fbm(150,seed+4,1));s.dirt(.12,2.4,3,0x4d5c78,lo=.5,hi=.95);return s.finish(mean=mean,ao=.55)
def kwanbrick(seed,mean):
    """관사 담: 검붉은 벽돌을 길이·마구리로 번갈아 쌓고 흰 돌 띠를 둘렀다. 담 위에 눈이 두툼하다"""
    s=Surf(0x4a3b38,seed,wall=True);r=s.rs;rows=16;h=3.6/rows;pal=(0x87493c,0x7a4136,0x935346,0x6b382f)
    for j in range(rows):
        w=T/7 if j%2 else T/14;off=0 if j%2 else w/2
        for i in range(-1,16):
            x=i*w+off;a,b=max(0,x+.010),min(T,x+w-.010)
            if b-a>.03 and a<T: s.box(a,.24+j*h+.010,b,.24+(j+1)*h-.010,rgb(pal[r.randint(4)])*r.uniform(.90,1.08),.024,.014)
    s.box(0,0,T,.26,0x7d7f83,.07,.03);s.box(0,1.36,T,1.58,0xa6a8a9,.06,.025);s.box(0,2.94,T,3.10,0xa6a8a9,.06,.025);[s.box(x-.006,1.36,x+.006,1.58,0x5d5f63,-.02,.01) for x in np.arange(.4,T,T/5)]
    s.box(0,3.78,T,4.02,0x8e9094,.12,.04);s.line([(q*T/40,4.12+.03*math.sin(q*.7)+.015*math.sin(q*1.9)) for q in range(41)],.40,0xb4c0d1,.05,1);s.line([(q*T/40,1.60+.012*math.sin(q*.8)) for q in range(41)],.06,0xb4c0d1,.03,.9);s.line([(q*T/40,.06+.05*abs(math.sin(q*.35))) for q in range(41)],.22,0xa9b6ca,.05,.9)
    [s.line([(x,3.93),(x+.01,3.93-l)],.030,0xa9c0d8,.03,.8) for x,l in((.5,.22),(.72,.34),(1.9,.18),(2.8,.30),(3.02,.20),(3.9,.26))];s.dirt(.22,2.4,3,0x221b1f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def meltslab(seed,mean):
    """추락 자리 바닥: 열을 받아 유리처럼 번들거리는 갈라진 아스팔트, 거미줄 금, 자잘한 유리 가루"""
    s=Surf(0x33373d,seed);r=np.random.RandomState(seed);n=34;P=np.concatenate([np.stack([r.uniform(0,T,n),r.uniform(0,T,n)],1)]);yy,xx=YX();d1=np.full((S,S),9.,np.float32);d2=d1.copy();idx=np.zeros((S,S),np.int32)
    wx,wy=xx+.10*(fbm(9,seed+5,3)-.5),yy+.10*(fbm(9,seed+6,3)-.5)
    for i,(px,py) in enumerate(P):
        for ox in(-T,0,T):
            for oy in(-T,0,T):
                if not(-1.6<px+ox<T+1.6 and -1.6<py+oy<T+1.6): continue
                d=np.hypot(wx-px-ox,wy-py-oy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,i,idx);d1=np.where(m,d,d1)
    e=d2-d1;tab=r.uniform(-1,1,n);t=tab[idx];s.c*=(1+.16*t)[...,None];s.h+=(.018*np.clip(e/.05,0,1)+.010*t*np.clip(e/.05,0,1)).astype(np.float32);ck=np.clip((.026-e)/.016,0,1);mixm(s,ck*.85,0x101216);s.tone(.84+.30*fbm(150,seed,2));gl=np.clip((fbm(5,seed+2,5)-.52)/.14,0,1);mixm(s,gl*.44,0x20262f);sh=np.clip((fbm(26,seed+3,3,(3,1))-.60)/.16,0,1)*gl;mixm(s,sh*.42,0x8797a8)
    for _ in range(240): x,y=r.uniform(.03,T-.03),r.uniform(.03,T-.03);q=r.uniform(.008,.024);a=r.uniform(0,6);s.add(s.mask([(x+q*math.cos(a+k*2.1),y+q*math.sin(a+k*2.1)) for k in range(3)]),(0xa9c2cc,0x7d97a5,0xd0dde2)[r.randint(3)],.006,.004,.85)
    s.dirt(.18,3,3,0x121418,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def rebarwall(seed,mean):
    """추락 자리 벽: 충격에 깨진 콘크리트 옹벽. 떨어져 나간 자리마다 휜 철근이 드러나고 방사 줄로 금이 갔다"""
    s=Surf(0x757b82,seed,wall=True);yy,xx=YW();r=s.rs;s.tone(.84+.26*fbm(14,seed,5))
    for x in(T/3,2*T/3): s.box(x-.012,.24,x+.012,T-.25,0x34383d,-.03,.008)
    for y in(1.45,2.75): s.box(0,y-.010,T,y+.010,0x4a4f55,-.02,.006)
    f=fbm(4,seed+3,5);h=np.zeros((S,S),np.float32)
    for cx,cy,R in((1.0,2.9,.62),(3.3,1.5,.72),(2.3,3.8,.5)): h=np.maximum(h,np.clip((R*(.62+.75*f)-np.hypot(xx-cx,(yy-cy)*1.15))/.035,0,1))
    mixm(s,h*.92,0x4a4744);s.c*=(1-.30*h*fbm(40,seed+4,3))[...,None];s.h-=(.085*h).astype(np.float32);bar=np.zeros((S,S),np.float32)
    for k in range(17): bar=np.maximum(bar,np.clip((.020-np.abs(xx-k*T/16-.05*np.sin(yy*2.2+k)))/.006,0,1))
    for k in range(17): bar=np.maximum(bar,np.clip((.018-np.abs(yy-k*T/16-.04*np.sin(xx*2.6+k)))/.006,0,1))
    mixm(s,bar*h*.95,0x7a4c36);s.h+=(.050*bar*h).astype(np.float32);rim=np.exp(-((h-.5)/.3)**2);mixm(s,np.clip(rim,0,1)*.45*(h>.02)*(h<.98),0xa2a7ab);s.cracks(5,seed+4,.016,1.6,0x24272b)
    s.box(0,0,T,.24,0x53585f,.07,.03);s.box(0,T-.25,T,T,0x5e646b,.07,.03);so=np.clip((fbm(4,seed+7,4,(1,2))-.54)/.16,0,1);mixm(s,so*.45,0x1d1f24);s.dirt(.22,2.4,3,0x1a1d22,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
def epoxy(seed,mean):
    """멈춘 조립 공장 바닥: 바랜 녹회색 칠 바닥을 큰 판으로 나눈 이음, 닳은 노란 통로 줄, 배수 창살"""
    s=Surf(0x5b6b66,seed);s.tone(.90+.16*fbm(9,seed,5));s.tone(.95+.10*fbm(140,seed+1,2));s.grid(T/2,pal=(0x5f706a,0x586863),gap=.022,dh=.006,bevel=.010,var=.03,chk=True);wear=np.clip((fbm(16,seed+3,5)-.42)/.16,.15,1)
    yy,xx=YX();m=((np.abs(xx-.56)<.050)|(np.abs(xx-T+.56)<.050)).astype(np.float32);mixm(s,m*wear*.80,0xa88f3c)
    for y in(T*.25,): s.box(.95,y-.13,T-.95,y+.13,0x23282a,-.03,.02);[s.box(.99+k*.105,y-.10,1.045+k*.105,y+.10,0x7a8584,.024,.010) for k in range(int((T-1.98)/.105))]
    ch=np.clip((fbm(12,seed+6,5)-.63)/.04,0,1);mixm(s,ch*.62,0x7c7f7c);s.h-=(.006*ch).astype(np.float32);scuff(s,34,seed+4,0x2c3432,(.3,1.3),.014,.42)
    for x,y,q in((3.1,3.2,.36),(1.4,2.6,.22)): s.stain(x,y,q,0x1b2021,.45,seed+int(x*9))
    s.dirt(.22,2.6,3,0x232a2a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.65)
def ribpanel(seed,mean):
    """조립 공장 벽: 골이 진 짙은 강판 위로 굵은 관 세 줄, 아래는 검정·노랑이 닳은 충돌 막이, 꺼진 표시창"""
    s=Surf(0x47524f,seed,wall=True);yy,xx=YW();n=30;f=np.clip(np.sin(xx*2*math.pi*n/T)*2.4,-1,1);s.h+=(.016*f).astype(np.float32);s.tone(1+.08*f);s.tone(.90+.18*fbm(24,seed,4))
    for i in range(4): x=i*T/3;s.box(x-.11,.0,x+.11,T,0x59655f,.055,.025);[s.disc(x+q,y,.022,0x24292a,.012,.008) for q in(-.07,.07) for y in np.arange(.9,T,.62)]
    for y,R,c in((3.55,.13,0x8a7a4e),(3.22,.09,0x6c7a78),(3.00,.065,0x7d4b3a)):
        m=np.clip((R-np.abs(yy-y))/.012,0,1);z=np.sqrt(np.clip(1-((yy-y)/R)**2,0,1));s.c=s.c*(1-m[...,None])+rgb(c)*(.62+.55*np.clip(z+(yy-y)/R*.35,0,1.1))[...,None]*m[...,None];s.h=s.h*(1-m)+(.10+.10*z)*m;[s.box(x-.045,y-R-.03,x+.045,y+R+.03,0x363e3e,.03,.015) for x in np.arange(.55,T,1.1)]
    s.box(0,0,T,.62,0x343b3b,.06,.03);k=16
    for i in range(-1,k): a=i*T/k;P=[(a,.18),(a+T/k/2,.18),(a+T/k/2+.18,.48),(a+.18,.48)];P=[(min(T,max(0,x)),y) for x,y in P];s.add(s.mask(P),0x8d7a3c,.003,.004,.50)
    for x in(.45,1.92,3.38): s.box(x,1.70,x+.58,2.12,0x23292b,.030,.015);s.box(x+.05,1.75,x+.53,2.07,0x141a1d,-.014,.01);s.line([(x+.09,2.00),(x+.24,1.82)],.018,0x3e5054,0,.8)
    drips(s,((1.0,.08,2.9,1.4),(2.7,.10,2.9,1.7),(4.1,.07,2.9,1.2)),seed,0x5a3d2c,.45);s.dirt(.24,2.4,3,0x181c1d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
def packice(seed,mean):
    """유도등 눈밭 바닥: 다져서 닦은 활주로 얼음. 육각으로 갈라진 푸른 얼음판 사이로 흰 눈이 메워졌고 무한궤도 자국이 지난다"""
    s=Surf(0x6f93a8,seed);r=np.random.RandomState(seed);P=[];k=5
    for j in range(k):
        for i in range(k): P.append(((i+.5*(j%2)+.5+r.uniform(-.20,.20))*T/k,(j+.5+r.uniform(-.20,.20))*T/k))
    yy,xx=YX();d1=np.full((S,S),9.,np.float32);d2=d1.copy();idx=np.zeros((S,S),np.int32);wx,wy=xx+.07*(fbm(8,seed+5,4)-.5),yy+.07*(fbm(8,seed+6,4)-.5)
    for i,(px,py) in enumerate(P):
        for ox in(-T,0,T):
            for oy in(-T,0,T):
                if not(-1.5<px+ox<T+1.5 and -1.5<py+oy<T+1.5): continue
                d=np.hypot(wx-px-ox,wy-py-oy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idx=np.where(m,i,idx);d1=np.where(m,d,d1)
    e=d2-d1;t=r.uniform(-1,1,len(P))[idx];s.c*=(1+.10*t)[...,None];s.tone(.86+.26*fbm(8,seed+1,5));v=fbm(20,seed+2,5);vein=np.exp(-((v-.5)/.016)**2);mixm(s,vein*.36,0xb5d0dc);sn=np.clip((.085+.05*(fbm(20,seed+3,3)-.5)-e)/.05,0,1);dr=np.clip((fbm(5,seed+4,5)-.55)/.12,0,1);w=np.maximum(sn*.9,dr*.82);mixm(s,w,0xc2d0d8);s.h+=(.022*w+.006*np.clip(e/.2,0,1)).astype(np.float32)
    s.tone(.96+.08*fbm(150,seed+7,1));s.dirt(.14,2.4,3,0x37566a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def iceblocks(seed,mean):
    """유도등 눈밭 벽: 톱으로 켠 얼음 벽돌을 쌓은 방벽. 덩이마다 속이 비치고 이음은 다진 눈"""
    s=Surf(0xaebfca,seed,wall=True);r=s.rs;rows=6;h=(T-.32)/rows;yy,xx=YW()
    for j in range(rows):
        n=(4,3)[j%2];w=T/n
        for i in range(-1,n+1):
            x=i*w+(j%3)*w*.33;a,b=max(0,x+.026),min(T,x+w-.026)
            if b-a<.08: continue
            y0,y1=.04+j*h+.022,.04+(j+1)*h-.022;c=rgb((0x5f8aa2,0x527d96,0x6f99ae,0x487189)[r.randint(4)])*r.uniform(.92,1.08);s.box(a,y0,b,y1,c,.055,.045);s.box(a+.09,y0+.09,b-.09,y1-.09,c*.82,0,.05,.55) if b-a>.3 else None
            for _ in range(3): u=r.uniform(a+.05,max(a+.06,b-.25));v=r.uniform(y0+.06,y1-.2);l=r.uniform(.10,.24);s.line([(u,v),(u+l,v+l*.8)],r.uniform(.010,.026),0xbfdae4,0,.42)
    s.tone(.90+.20*fbm(30,seed+1,4));s.line([(q*T/40,T-.10+.03*math.sin(q*.6)) for q in range(41)],.34,0xc3d1da,.05,1);s.line([(q*T/40,.03+.04*abs(math.sin(q*.3))) for q in range(41)],.20,0xb9c9d3,.05,.95);s.dirt(.16,2.4,3,0x21414f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def framestone(seed,mean):
    """둥근 식탁 방 바닥: 검은 대리석 판마다 포도주빛 테를 두르고 모서리에 상앗빛 네모를 박았다"""
    s=Surf(0x1c1719,seed);w=T/3;v=fbm(24,seed+1,5,(2,1));vn=np.exp(-((v-.5)/.014)**2);r=s.rs
    for j in range(3):
        for i in range(3):
            x,y=i*w,j*w;s.box(x+.010,y+.010,x+w-.010,y+w-.010,rgb(0x4c272e)*r.uniform(.94,1.06),.008,.010);s.box(x+.20,y+.20,x+w-.20,y+w-.20,0x1a1517,-.002,.005);s.box(x+.225,y+.225,x+w-.225,y+w-.225,rgb((0x37343a,0x302d33,0x3e3b41)[r.randint(3)]),.008,.012)
    for j in range(4):
        for i in range(4): s.box(i*w-.115,j*w-.115,i*w+.115,j*w+.115,0x1a1517,.0,.004);s.box(i*w-.100,j*w-.100,i*w+.100,j*w+.100,0xa89f8c,.010,.010)
    mixm(s,vn*.40,0x9a8f8a);s.tone(.92+.14*fbm(100,seed+2,2));scuff(s,14,seed+3,0x1a1416,(.2,.7),.008,.3);s.dirt(.18,2.6,3,0x0e0b0c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.55)
def hallpanel(seed,mean):
    """둥근 식탁 방 벽: 검은 옻칠 널 위로 포도주빛 줄무늬 비단. 비단 틀마다 가는 금빛 테, 빈 액자 걸이 못"""
    s=Surf(0x4a1f2a,seed,wall=True);yy,xx=YW();n=36;st=(np.sin(xx*2*math.pi*n/T)>0).astype(np.float32);s.c=s.c*(1-.5*st[...,None])+rgb(0x5c2935)*.5*st[...,None];s.tone(.90+.20*fbm(70,seed+1,2,(1,5)));k=2;w=T/k
    s.box(0,0,T,1.22,0x211b1f,.030,.02);s.box(0,1.18,T,1.32,0x2d2529,.055,.03);s.box(0,1.33,T,1.355,0xa07c40,.02,.006);s.box(0,0,T,.18,0x171316,.05,.02)
    for i in range(6): x=i*T/6;s.box(x+.09,.30,x+T/6-.09,1.06,0x141013,-.016,.02);s.box(x+.14,.35,x+T/6-.14,1.01,0x2b2327,.014,.03)
    for i in range(k):
        x=i*w
        for q,c,o in((.0,0x211b1f,.045),):
            s.box(x-.13,1.36,x+.13,T-.36,c,o,.03) if i else None
        for x0,x1 in((x+.30,x+w-.30),): [s.line(L,.028,0xa07c40,.012,.95,.01) for L in([(x0,1.62),(x1,1.62),(x1,T-.62),(x0,T-.62),(x0,1.62)],)]
        for a,b in((x+.30,1.62),(x+w-.30,1.62),(x+.30,T-.62),(x+w-.30,T-.62)): s.disc(a,b,.075,0x211b1f,.02,.02);s.disc(a,b,.048,0xb08a48,.02,.02)
    s.box(0,1.36,.13,T-.36,0x211b1f,.045,.03);s.box(T-.13,1.36,T,T-.36,0x211b1f,.045,.03);s.box(0,T-.36,T,T,0x211b1f,.06,.03);s.box(0,T-.33,T,T-.30,0xa07c40,.01,.006);s.dirt(.22,2.4,3,0x0f0b0d,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def nightterrazzo(seed,mean):
    """여섯 빛 내리막 바닥: 검푸른 인조석에 여섯 빛깔 잔돌이 별처럼 박혔다. 판을 나눈 가는 은빛 줄"""
    s=Surf(0x2e3344,seed);r=np.random.RandomState(seed);s.tone(.90+.18*fbm(8,seed,4));stones(s,1300,.012,.034,(0x454c61,0x3b4155,0x525a70,0x262a39),seed+1,0,.8);stones(s,170,.014,.036,(0x9a5a52,0xa98a4c,0x5a8f78,0x5277a4,0x8a6a9e,0xb0a894),seed+2,0,.8)
    for p in(0,T/2,T): s.box(0,p-.012,T,p+.012,0x8a90a0,.006,.004,.9);s.box(p-.012,0,p+.012,T,0x8a90a0,.006,.004,.9)
    g=np.clip((fbm(4,seed+4,4)-.5)/.2,0,1);mixm(s,g*.16,0x596583);scuff(s,18,seed+5,0x191c28,(.2,.8),.008,.35);s.dirt(.16,2.8,3,0x12141e,lo=.5,hi=.95);return s.finish(mean=mean,ao=.4)
def indigodrape(seed,mean):
    """여섯 빛 내리막 벽: 남빛 장막이 겹겹이 드리웠다. 밑단에 은실 술, 위에 놋쇠 봉과 고리"""
    s=Surf(0x323a5c,seed,wall=True);yy,xx=YW();f=np.zeros((S,S),np.float32)
    for k,(n,a) in enumerate(((7,.55),(12,.30),(23,.16))): f+=a*np.sin(xx*2*math.pi*n/T+(.35+.25*k)*np.sin(yy*.9+k*2))
    s.h+=(.11*f).astype(np.float32);s.tone(1+.24*f);g=np.gradient(f,axis=1)*U/9;s.tone(1-.20*np.clip(g,-1.4,1.4));sh=np.clip((f-.55)/.3,0,1);mixm(s,sh*.26,0x6d7ba6);s.tone(.95+.10*fbm(60,seed,3,(1,10)))
    s.box(0,.34,T,.40,0x9aa0b4,.008,.01,.8);[s.line([(x,.33),(x+.012*math.sin(x*40),.10)],.020,(0x8a90a6,0x6c7390)[i%2],.012,.9) for i,x in enumerate(np.arange(.01,T,.034))];s.tone(1-.34*np.clip((.16-yy)/.16,0,1))
    s.box(0,T-.26,T,T-.20,0x9a7a45,.06,.02);[(s.disc(x,T-.24,.062,0xb39355,.05,.02),s.disc(x,T-.24,.034,0x232842,-.04,.01)) for x in np.arange(T/28,T,T/14)];s.box(0,T-.14,T,T,0x232842,.03,.02);s.dirt(.18,2.4,3,0x12152a,lo=.48,hi=.95,stretch=(1,3));return s.finish(mean=mean,ao=.6)
def silverslab(seed,mean):
    """거울 문 길 바닥: 물처럼 닦은 은회색 돌. 긴 판을 어긋나게 깔고 판마다 비친 빛이 옅게 번진다"""
    s=Surf(0x4a5561,seed);w=T/4;r=s.rs;yy,xx=YX()
    tab=[[rgb((0x7f8c99,0x74818e,0x8a96a2,0x6c7885)[r.randint(4)])*r.uniform(.96,1.04) for _ in range(4)] for _ in range(8)]   # 가장자리에서 잘린 판은 맞은쪽 토막과 같은 빛
    for j in range(8):
        for i in range(-1,5): x,y=(i+.5*(j%2))*w,j*T/8;a,b=max(0,x+.007),min(T,x+w-.007);(s.box(a,y+.007,b,y+T/8-.007,tab[j][i%4],.006,.008) if b-a>.03 else None)
    v=fbm(26,seed+1,5,(1,3));mixm(s,np.exp(-((v-.5)/.012)**2)*.32,0xc2ccd4)
    s.tone(.93+.14*fbm(4,seed+7,4))                       # 비친 빛은 줄이 아니라 넓은 얼룩으로(이어 깔아도 이음 줄이 서지 않게)
    s.tone(.95+.10*fbm(90,seed+3,2));scuff(s,14,seed+5,0x4f5b67,(.2,.6),.007,.3);s.dirt(.14,2.8,3,0x2c3641,lo=.5,hi=.95);return s.finish(mean=mean,ao=.4)
def silverpane(seed,mean):
    """거울 문 길 벽: 은을 입힌 길쭉한 유리 판을 세 단으로 이어 붙였다. 판마다 비친 하늘빛이 조금씩 다르고 이음은 가는 납 줄"""
    s=Surf(0x39434e,seed,wall=True);r=s.rs;n=6;w=T/n;yy,xx=YW();ys=(.42,1.66,2.92,T-.36)
    for i in range(n):
        for j in range(3):
            x0,x1,y0,y1=i*w+.022,(i+1)*w-.022,ys[j]+.022,ys[j+1]-.022;c=rgb((0x7d8fa0,0x6c7e90,0x8c9dac,0x5f7183,0x98a7b3)[r.randint(5)])*r.uniform(.93,1.07);s.box(x0,y0,x1,y1,c,.010,.03);m=((xx>x0+.03)&(xx<x1-.03)&(yy>y0+.03)&(yy<y1-.03)).astype(np.float32);t=((xx-x0)+(yy-y0)*.55)/(w+.7);q=r.uniform(.15,.8);s.c*=(1+m*(.26*np.clip(1-np.abs(t-q)/.10,0,1)+.14*np.clip(1-np.abs(t-q-.17)/.03,0,1)))[...,None]
    fx=fbm(34,seed+2,4);sp=np.clip((fx-.63)/.06,0,1);mixm(s,sp*.40,0x39434e);s.box(0,0,T,.42,0x4c5762,.04,.03);s.box(0,.40,T,.46,0xa9b3bb,.03,.01);s.box(0,T-.36,T,T,0x4c5762,.05,.03);s.box(0,T-.38,T,T-.33,0xa9b3bb,.03,.01);s.dirt(.16,2.4,3,0x1d252e,lo=.48,hi=.95);return s.finish(mean=mean,ao=.6)
LOOKS={'xe_tramsnow':lambda:(E(scallop(1101,116)),bankstone(1102,112)),'xe_cinderpave':lambda:(E(burntbrick(1111,92)),warptin(1112,88)),'xe_pathsnow':lambda:(E(trodden(1121,132)),kwanbrick(1122,104)),
 'xe_meltslab':lambda:(E(meltslab(1131,92)),rebarwall(1132,108)),'xe_epoxy':lambda:(E(epoxy(1141,104)),ribpanel(1142,98)),'xe_packice':lambda:(E(packice(1151,134)),iceblocks(1152,122)),
 'xe_framestone':lambda:(E(framestone(1161,88)),hallpanel(1162,90)),'xe_nightstone':lambda:(E(nightterrazzo(1171,91)),indigodrape(1172,93)),'xe_silverslab':lambda:(E(silverslab(1181,124)),silverpane(1182,126))}
POP={'xe_tramsnow':(1.2,1.2),'xe_cinderpave':(1.3,1.25),'xe_pathsnow':(1.15,1.3),'xe_meltslab':(1.3,1.25),'xe_epoxy':(1.3,1.35),'xe_packice':(1.15,1.2),'xe_framestone':(1.35,1.4),'xe_nightstone':(1.35,1.35),'xe_silverslab':(1.2,1.25)}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    def job(k):
        from PIL import Image,ImageEnhance as IE
        try:
            look(k,*LOOKS[k]());f=f'/tmp/wd/bl/tiles/{k}.webp';im=Image.open(f).convert('RGB');a,b=POP[k];w,h=im.size;im.paste(IE.Color(im.crop((0,0,w//2,h))).enhance(a),(0,0));im.paste(IE.Color(im.crop((w//2,0,w,h))).enhance(b),(w//2,0));im.save(f,quality=90,method=6);print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
