# 사몽 S-03·S-04 의 광장·길 여섯 곳 바닥·벽: 도장 마당 · 선수 입장 통로 · 단풍 든 뒷길 · 잘린 탑의 바닥 · 승강기 갱도 · 우편함 복도
from l_s1 import *
from l_s2 import drips,chips,polish
from l_xb import stones,scuff
def yardearth(seed,mean):
    """도장 마당 바닥: 다져진 마사토. 비질한 결이 엇갈리고 발로 비빈 반달 자국, 드문 잔돌"""
    s=Surf(0x9a8a74,seed);yy,xx=YX();s.tone(.82+.30*fbm(7,seed,5));s.tone(.90+.20*fbm(150,seed+1,3));r=np.random.RandomState(seed)
    w=np.sin((xx*.55+yy*1.0+.10*np.sin(xx*2.8))*38)*np.clip((fbm(3,seed+2,3)-.42)/.12,0,1);s.h+=.0035*w;s.tone(1+.045*w)
    for _ in range(26):
        x,y=r.uniform(.2,T-.2),r.uniform(.2,T-.2);a=r.uniform(0,6.28);q=r.uniform(.16,.34);P=[(x+q*math.cos(a+t),y+q*math.sin(a+t)) for t in np.linspace(0,r.uniform(1.0,2.2),9)];s.line(P,.045,0x7d6d59,-.010,.55,.02)
    stones(s,150,.016,.036,(0xb3a894,0x8b8172,0xa39783),seed+3,.012);s.dirt(.24,2.6,4,0x54493c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def yardwall(seed,mean):
    """도장 마당 벽: 돌 굽 위의 세로 널담, 그 위 흰 회벽과 검은 도리. 회벽에 주먹이 남긴 옅은 금"""
    s=Surf(0xb9b3a6,seed,wall=True);yy,xx=YW();s.tone(.88+.18*fbm(8,seed,5));r=np.random.RandomState(seed);H=1.72
    n=13
    for i in range(n): x=i*T/n;s.box(x+.008,.44,x+T/n-.008,H,rgb((0x5b4636,0x513e31,0x65503d,0x4a392e)[r.randint(4)])*r.uniform(.94,1.06),.030,.014)
    yb=(yy<H)&(yy>.44);g=fbm(16,seed+3,4,(6,1));s.tone(np.where(yb,.84+.32*g,1.0))
    for y in(.62,1.50): s.box(0,y,T,y+.10,0x3b2c23,.055,.02)
    x=0
    while x<T-.02: w=min(r.uniform(.55,.95),T-x);s.box(x+.012,0,x+w-.012,.42,rgb((0x7b7770,0x6c6963,0x87827a)[r.randint(3)]),.05,.05);x+=w
    s.box(0,H,T,H+.13,0x33261f,.07,.02);s.box(0,3.06,T,3.24,0x33261f,.08,.03);[s.box(p-.075,H,p+.075,3.1,0x3a2c23,.05,.02) for p in(.02,T/2,T-.02)]
    s.cracks(3,seed+1,.012,.9,0x77705f,area=(.4,1.95,T-.4,2.9)) if 0 else s.cracks(2,seed+1,.010,.8,0x8a8373);drips(s,((1.2,.09,3.0,2.0),(3.4,.12,3.0,1.9)),seed,0x6b6355,.35);s.dirt(.24,2.4,3,0x2b241d,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def corridorslab(seed,mean):
    """입장 통로 바닥: 물청소로 닳은 회색 에폭시 콘크리트, 비스듬히 남은 노란 안전선 토막과 낡은 테이프 자리"""
    s=Surf(0x8a8d92,seed);s.tone(.84+.26*fbm(6,seed,5));s.tone(.94+.12*fbm(120,seed+1,3));r=np.random.RandomState(seed)
    for p in(0,T/2): s.box(0,p-.016,T,p+.016,0x4d4f53,-.02,.006);s.box(p-.016,0,p+.016,T,0x4d4f53,-.02,.006)
    m=np.clip((fbm(10,seed+2,5)-.58)/.10,0,1);mixm(s,m*.30,0x6f6c6a)
    for x,y,l,a in((.6,.9,.6,.785),(3.2,1.5,.5,.785),(1.4,3.4,.7,.785),(3.9,3.9,.4,.785)):
        P=[(x-l*math.cos(a)/2,y-l*math.sin(a)/2),(x+l*math.cos(a)/2,y+l*math.sin(a)/2)];s.line(P,.075,0xc3b9a0,.004,.55,.01)
    scuff(s,34,seed+5,0x3b3c40,(.2,.8),.013,.42);s.cracks(3,seed+1,.010,1.2,0x55565a);s.dirt(.26,2.8,3,0x2c2e33,lo=.48,hi=.94);return s.finish(mean=mean,ao=.45)
def understand(seed,mean):
    """입장 통로 벽: 관람석 밑의 노출 콘크리트. 층층이 물러나는 계단 밑면, 거푸집 자국, 허리까지 짙은 칠"""
    s=Surf(0x85868a,seed,wall=True);yy,xx=YW();s.tone(.86+.22*fbm(8,seed,5));w=T/3
    for i in range(4): s.box(i*w-.008,1.30,i*w+.008,T,0x55565a,-.018,.006)
    for y in(2.10,2.90,3.70): s.box(0,y,T,y+.20,0x9a9b9e,.07,.03);s.box(0,y-.10,T,y,0x47484c,-.02,.02)
    [s.disc((i+.5)*w+q,y,.034,0x4a4b4f,-.022,.01) for i in range(3) for q in(-.36,.36) for y in(1.62,2.52)]
    s.box(0,.0,T,1.22,0x3a4048,.012,.01);s.box(0,1.22,T,1.30,0xb7b1a2,.016,.008);n=fbm(34,seed+4,4);mixm(s,np.clip((n-.70)/.03,0,1)*(yy<1.24)*.70,0x777a7e);s.tone(np.where(yy<1.22,.84+.30*fbm(7,seed+6,5,(3,1)),1.0));s.box(0,0,T,.16,0x24272c,.05,.02)
    drips(s,((.7,.10,2.9,2.0),(2.2,.13,2.1,1.5),(3.7,.09,2.9,2.1)),seed,0x3f4044,.42);s.cracks(3,seed+1,.012,1.4,0x4d4e52);s.dirt(.22,2.4,3,0x1f2126,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def raked(seed,mean):
    """뒷길 바닥: 갈퀴로 고른 흰 잔자갈. 물결 고랑과 드문 이끼"""
    s=Surf(0x9b978c,seed);r=np.random.RandomState(seed);stones(s,2600,.020,.042,(0xc2bdb0,0xb3aea2,0xd0cbbe,0xa59f93,0x94908a),seed,.010);yy,xx=YX()
    k=2*math.pi/T;w=np.sin((yy*8+0*xx)*k+.9*np.sin(xx*k*1)+.35*np.sin(xx*k*2+1));s.h+=.010*w;s.tone(1+.055*w);m=np.clip((fbm(5,seed+2,5)-.60)/.09,0,1);mixm(s,m*.45,0x6e7560);s.dirt(.20,3,3,0x56524a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def tilecapwall(seed,mean):
    """뒷길 벽: 진흙 켜 사이에 기와 조각을 줄지어 박은 토담, 아래는 막돌"""
    s=Surf(0xa08a6c,seed,wall=True);yy,xx=YW();s.tone(.84+.26*fbm(12,seed,5));r=np.random.RandomState(seed);y=0;j=0
    while y<.80:
        h=r.uniform(.22,.30);x=-r.uniform(0,.3)
        while x<T: w=r.uniform(.30,.58);s.box(x+.014,y+.012,x+w-.014,min(.84,y+h)-.012,rgb((0x77746c,0x69665f,0x858179)[r.randint(3)])*r.uniform(.92,1.08),.045,.06);x+=w
        y+=h
    for j in range(7):
        y=1.08+j*.42;o=(j%2)*.15
        for i in range(-1,15):
            x=o+i*.31;P=[(x+.13*math.cos(t),y+.075*math.sin(t)) for t in np.linspace(0,math.pi,9)];P+=[(x+.085*math.cos(t),y+.034*math.sin(t)) for t in np.linspace(math.pi,0,9)];s.add(s.mask(P),rgb((0x4a4b4e,0x3f4043,0x585a5d)[r.randint(3)]),.030,.012)
        s.line([(0,y+.21+.02*math.sin(j)),(T,y+.21+.02*math.sin(j))],.018,0x7d6a51,-.012,.6)
    s.dirt(.26,2.4,3,0x40352a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def terrazzo(seed,mean):
    """잘린 탑 바닥: 놋쇠 줄로 나눈 인조대리석 원반층. 흙빛 바탕에 굵은 돌 조각, 무너지며 난 금"""
    s=Surf(0x8f8a84,seed);r=np.random.RandomState(seed);stones(s,1500,.018,.060,(0xc3bcb0,0x5f5a57,0xa39a8d,0x7d5f52,0xd5cec1,0x4a4b50),seed,.0,.8);s.tone(.90+.14*fbm(7,seed+1,5))
    for p in(0,T/2):
        s.box(0,p-.014,T,p+.014,0xa5854a,.004,.005);s.box(p-.014,0,p+.014,T,0xa5854a,.004,.005)
    s.cracks(5,seed+2,.018,1.7,0x3a3634);scuff(s,18,seed+4,0x57524e,(.2,.7),.010,.3);s.dirt(.24,2.8,3,0x3c3835,lo=.48,hi=.94);return s.finish(mean=mean,ao=.35)
def cutfloors(seed,mean):
    """잘린 탑 벽: 열여섯 층의 단면. 콘크리트 슬래브 사이로 층마다 다른 벽지·타일·널이 한 켜씩 드러났다"""
    s=Surf(0x77746f,seed,wall=True);yy,xx=YW();r=np.random.RandomState(seed);b=[(.12,.92),(1.12,1.92),(2.12,2.92),(3.12,3.92)]
    for k,(a,c) in enumerate(b):
        m=((yy>=a)&(yy<c)).astype(np.float32)
        if k==0:
            s.grid(T/18,.16,mask=m,pal=(0x9fa8a4,0x929c98,0xabb3ae),gap=.012,dh=.008,bevel=.008,y0=a,y1=c,var=.05);[s.box(i*T/18+.01,a+.16*j+.01,(i+1)*T/18-.01,a+.16*(j+1)-.01,0x4f4d4a,-.02,.006) for i,j in((3,1),(4,1),(4,2),(11,3),(12,3),(15,0))]
        elif k==1:
            s.box(0,a,T,c,0x8b5a4c,0,.01);[s.box(i*T/16+.03,a,i*T/16+.12,c,0xa87666,0,.006,.7) for i in range(16)];mixm(s,np.clip((fbm(20,seed+5,5)-.64)/.04,0,1)*m*.85,0x8f8a82)
        elif k==2:
            for i in range(20): s.box(i*T/20+.006,a,(i+1)*T/20-.006,c,rgb((0x66523f,0x5a4838,0x715b47)[r.randint(3)]),.015,.008)
        else: s.box(0,a,T,c,0x5f7a72,0,.01)
        s.tone(np.where(m>0,1-.34*np.clip((yy-(c-.30))/.30,0,1),1.0))
        for x in((.9,2.6),(1.7,3.8),(.4,3.1),(2.2,3.5))[k]: s.box(x-.05,a,x+.05,c,0x55524e,.04,.02)
    for y in(.0,1.0,2.0,3.0,4.0):
        n=fbm(20,seed+int(y)+7,3,(1,1))[int(S*.5)];
        for i in range(24): x=i*T/24;h=.12+.05*n[int(x*U)%S];s.box(x-.01,y-.08,x+T/24+.01,y+h,rgb(0x9b9892)*r.uniform(.94,1.05),.075,.03)
        [s.disc(x,y+.03,.022,0x5a3423,.095,.01) for x in np.arange(.18,T,.42)]
    drips(s,((.8,.10,3.0,1.3),(2.9,.13,2.0,1.4),(4.0,.08,1.0,.8)),seed,0x3e3a36,.42);s.dirt(.24,2.4,3,0x28241f,lo=.48,hi=.94);return s.finish(mean=mean,ao=1.0)
def pitgrate(seed,mean):
    """갱도 바닥: 기름 먹은 검은 콘크리트 위로 물 빠지는 홈이 가늘게 줄지었고 네모 덮개가 드문드문"""
    s=Surf(0x4c4f54,seed);s.tone(.78+.40*fbm(6,seed,5));s.tone(.92+.16*fbm(130,seed+1,3));r=np.random.RandomState(seed)
    for i in range(14): y=(i+.5)*T/14;s.line([(0,y),(T,y)],.022,0x2a2c30,-.014,.8,.01)
    for x,y in((.35,.65),(2.75,2.35),(1.5,3.75)):
        s.box(x,y,x+1.05,y+.75,0x6a6d72,.012,.02);[s.box(x+.08+.105*i,y+.08,x+.13+.105*i,y+.67,0x141518,-.05,.006) for i in range(9)];[s.disc(x+a,y+b,.024,0x8c8f94,.01,.008) for a in(.045,1.005) for b in(.045,.705)]
    m=np.clip((fbm(4,seed+4,4)-.55)/.14,0,1);mixm(s,m*.45,0x25262a);mixm(s,np.clip((fbm(14,seed+6,5)-.70)/.08,0,1)*.42,0x5c4638);s.dirt(.28,2.6,3,0x15161a,lo=.46,hi=.94);return s.finish(mean=mean,ao=.7)
def shaftblock(seed,mean):
    """갱도 벽: 구멍 뚫린 시멘트 블록, 층마다 지나가는 콘크리트 보, 기름 흐른 자국"""
    s=Surf(0x515357,seed,wall=True);s.grid(T/7,T/18,pal=(0x7b7d80,0x707276,0x85878a,0x686a6e),gap=.030,dh=.024,bevel=.016,off=.5,var=.08);h=T/18;r=np.random.RandomState(seed)
    for y in(7*h,16*h): s.box(0,y,T,y+1.55*h,0x8f9092,.07,.03);[s.disc(x,y+.75*h,.032,0x3b3d41,-.03,.01) for x in np.arange(.3,T,.6)]
    for i,j in((1,2),(4,5),(5,11),(2,12),(0,14)): x=i*T/7+(T/14 if j%2 else 0);[s.box(x+.09+.22*q,j*h+.05,x+.24+.22*q,(j+1)*h-.05,0x1d1e21,-.05,.02) for q in(0,1)]
    drips(s,((.8,.13,3.6,3.2),(2.0,.10,1.7,1.5),(3.1,.15,3.6,2.6),(4.1,.08,1.7,1.4)),seed,0x1f2023,.55);drips(s,((2.6,.06,3.6,1.8),),seed+3,0x6b4330,.45);s.dirt(.28,2.4,3,0x1a1b1f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.9)
def hexmosaic(seed,mean):
    """우편함 복도 바닥: 크림색 육각 잔타일, 짙은 풀빛 꽃무늬가 줄지었다. 발길에 닳은 가운데"""
    s=Surf(0x5b574c,seed);r=np.random.RandomState(seed);nx=26;w=T/nx;ny=30;h=T/ny;R=w*.545
    for j in range(ny+1):
        for i in range(-1,nx+1):
            x=(i+(.5 if j%2 else 0))*w;y=j*h;ci,cj=(i+(1 if 0 else 0))%13,j%10;dx=(x-(6.5*w if (j//10)%2==0 else 0)+T)%(13*w)-6.5*w;dy=(j%10-5)*h;d=math.hypot(dx,dy);c=0x3d5b4c if d<w*.5 else(0xb2894c if d<w*1.35 else(0x4d6f5d if d<w*2.3 else (0xcfc7b0,0xc6bea6,0xd7cfb9)[r.randint(3)]));s.add(s.mask([(x+R*math.sin(k*1.0472),y+R*math.cos(k*1.0472)*1.02) for k in range(6)]),rgb(c)*r.uniform(.94,1.05),.010,.010)
    s.tone(.90+.14*fbm(6,seed+1,5));s.cracks(3,seed+1,.010,1.1,0x6b6555);scuff(s,20,seed+4,0x857c68,(.2,.7),.010,.3);s.dirt(.24,2.8,3,0x4d4738,lo=.48,hi=.94);return s.finish(mean=mean,ao=.45)
def stairhall(seed,mean):
    """우편함 복도 벽: 허리까지 윤기 나는 청록 칠, 붉은 갈색 가름줄, 위는 누렇게 바랜 회벽. 창이 없던 자리에 습기 얼룩"""
    s=Surf(0xc4b897,seed,wall=True);yy,xx=YW();s.tone(.88+.18*fbm(8,seed,5));H=1.36;s.box(0,0,T,H,0x4f7f78,.012,.01);m=(yy<H).astype(np.float32);s.tone(np.where(m>0,.90+.20*fbm(5,seed+2,4),1.0));mixm(s,np.clip((fbm(36,seed+4,4)-.71)/.03,0,1)*m*.85,0xb7ad92)
    s.box(0,H,T,H+.085,0x8a4b38,.020,.01);s.box(0,H+.12,T,H+.145,0x8a4b38,.006,.006,.8);s.box(0,0,T,.18,0x3a3330,.05,.02)
    for x,y,q in((1.1,2.7,.55),(3.3,2.3,.42)): s.stain(x,y,q,0x8f8260,.40,seed+int(x*9));s.stain(x+.1,y-.1,q*.6,0xa3966f,.35,seed+int(x*7))
    s.cracks(4,seed+1,.010,1.2,0x8a7f63);drips(s,((2.2,.09,3.6,1.9),(4.0,.07,3.6,1.6)),seed,0x8a7b58,.35);s.dirt(.22,2.4,3,0x3f3a2c,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
LOOKS={'xd_yard':lambda:(E(yardearth(1101,118)),yardwall(1102,118)),'xd_corridor':lambda:(E(corridorslab(1111,112)),understand(1112,112)),'xd_raked':lambda:(E(raked(1121,146)),tilecapwall(1122,120)),
 'xd_cuttower':lambda:(E(terrazzo(1131,122)),cutfloors(1132,118)),'xd_shaft':lambda:(E(pitgrate(1141,84)),shaftblock(1142,98)),'xd_mailhall':lambda:(E(hexmosaic(1151,142)),stairhall(1152,144))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    POP={'xd_yard':(1.2,1.25),'xd_corridor':(1.3,1.3),'xd_raked':(1.1,1.2),'xd_cuttower':(1.25,1.35),'xd_shaft':(1.3,1.3),'xd_mailhall':(.80,1.25)}
    def job(k):
        from PIL import Image,ImageEnhance as IE
        try:
            look(k,*LOOKS[k]());f=f'/tmp/wc/bl/tiles/{k}.webp';im=Image.open(f).convert('RGB');a,b=POP[k];w,h=im.size;im.paste(IE.Color(im.crop((0,0,w//2,h))).enhance(a),(0,0));im.paste(IE.Color(im.crop((w//2,0,w,h))).enhance(b),(w//2,0));im.save(f,quality=90,method=6);print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
