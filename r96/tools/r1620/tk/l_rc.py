# R-03 구역 바닥·벽
from l_rd import *
def fallenwall(seed,mean):
    """발밑에 바닥처럼 누운 대련장 벽: 회벽 판, 가로로 지나는 나무 허리띠와 걸레받이, 세로 졸대, 실금"""
    s=Surf(0xa59f92,seed);s.tone(.94+.10*fbm(26,seed+1,3));s.tone(.94+.10*fbm(4,seed+2,4))
    for x in(.0,T/2): s.box(x-.045,0,x+.045,T,0x8d867a,.012,.02,.8)
    s.box(0,.70,T,1.02,0x6f5138,.030,.03);s.box(0,1.00,T,1.05,0x8a6848,.034,.02);s.box(0,3.06,T,3.20,0x755740,.024,.03)
    s.cracks(3,5,.016,1.5,dark=.42);s.dirt(.20,2.4,3,0x6c6257,lo=.52,hi=.95);return s.finish(mean=mean,ao=.6)
def boardcliff(seed,mean):
    """수직으로 솟은 대련장 마룻바닥: 넓은 윤기 나는 마루널, 흰 경기 선 두 줄, 발자국에 닳은 자리"""
    s=Surf(0x3c281c,seed,wall=True);s.boards(.45,(0xa9784e,0x9c6d46,0xb48357),'x',.018,(5.2,7.6),.010,.16,var=.09)
    s.box(0,1.86,T,2.02,0xd8d2c4,.003,.01,.88);s.box(1.02,0,1.18,1.90,0xd8d2c4,.003,.01,.86)
    n=fbm(16,seed+5,3,(4,1));s.tone(1-.12*np.clip((n-.62)/.2,0,1));s.tone(.95+.08*fbm(3,seed+3,3));s.box(0,0,T,.16,0x4a3326,.030,.03);s.dirt(.22,2.4,3,0x3a271d,lo=.52,hi=.95);return s.finish(mean=mean,ao=.7)
def wetalley(seed,mean):
    """빗물이 번들거리는 시멘트 골목: 넓은 콘크리트 판, 땜질 자국, 고랑 따라 흐르는 물빛"""
    s=Surf(0x5c6168,seed);s.tone(.86+.28*fbm(80,seed+1,2));s.tone(.93+.13*fbm(5,seed+2,4))
    for v in(0,T/2): s.box(0,v-.028,T,v+.028,0x343941,-.020,.02);s.box(v-.028,0,v+.028,T,0x343941,-.020,.02)
    s.box(2.55,.42,3.75,1.62,0x4c5057,.006,.03,.85);w=np.clip((fbm(2.4,seed+6,5,(1.6,1))-.50)/.10,0,1);s.c=s.c*(1-w[...,None]*.50)+rgb(0x222a36)*w[...,None]*.50;g=np.clip((fbm(7,seed+7,3,(5,1))-.60)/.16,0,1)*w;s.c+=g[...,None]*rgb(0x5d7a9c)*.30
    s.cracks(2,1,.020,1.6,dark=.45);return s.finish(mean=mean,ao=.6,hi=.3)
def paintedalley(seed,mean):
    """푸른 물감으로 종이 위에 그린 골목 벽: 아래는 붉은 벽돌, 위는 시멘트, 전선 그림자. 종이와 종이 사이엔 좁은 빈틈"""
    s=Surf(0x74808e,seed,wall=True);yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;rs=s.rs
    for j in range(7):
        y=.10+j*.205
        for i in range(-1,9):
            x=i*.56+(j%2)*.28+.02;s.add(s.mask(s.rect(max(0,x),y,min(T,x+.52),y+.17)) if min(T,x+.52)>max(0,x) else (np.zeros((1,1),np.float32),(0,1,0,1)),rgb((0x7a4f49,0x6e4742,0x84574f)[rs.randint(3)])*(1+rs.uniform(-.05,.05)),.010,.02)
    s.box(0,1.52,T,1.62,0x5b6470,.030,.03);s.tone(.93+.14*fbm(7,seed+4,4,(1,4)))
    b=np.clip((yy-1.5)/1.4,0,1)*.45+.22;s.c=s.c*(1-b[...,None])+s.c.mean(-1,keepdims=True)*rgb(0x6f93cc)*1.75*b[...,None]                                    # 위로 갈수록 푸른 물감이 짙다
    d=np.clip((fbm(12,seed+5,4,(1,9))-.60)/.18,0,1);s.c=s.c*(1-d[...,None]*.42)+rgb(0x34507e)*d[...,None]*.42                                                  # 흘러내린 물감
    for x in(.0,T/2): s.box(x-.075,0,x+.075,T,0x1d2c49,-.030,.02);s.box(x-.115,0,x-.075,T,0xd9d6cb,.020,.01);s.box(x+.075,0,x+.115,T,0xd9d6cb,.020,.01)            # 종이 모서리와 틈
    return s.finish(mean=mean,ao=.7)
def twotone(seed,mean):
    """흑백 도복의 법정 바닥: 뼛빛 판과 먹빛 판이 번갈아 놓인 넓은 마루, 판마다 책장처럼 한쪽이 접힌 골"""
    s=Surf(0x2c2a2d,seed);q=T/2;rs=s.rs
    for j in range(2):
        for i in range(2):
            c=(0x8d877b,0x636061)[(i+j)%2];x0,y0,x1,y1=i*q+.03,j*q+.03,(i+1)*q-.03,(j+1)*q-.03;s.box(x0,y0,x1,y1,c,.014,.03)
            for k in range(1,5): y=y0+(y1-y0)*k/5;s.box(x0,y-.010,x1,y+.010,int(0x6f6a60 if c==0x8d877b else 0x474546),-.006,.01)
    s.tone(.95+.09*fbm(22,seed+1,3,(4,1)));s.tone(.95+.09*fbm(4,seed+2,3));s.dirt(.18,2.4,3,0x2a2526,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def courtwall(seed,mean):
    """재판정 벽: 짙은 호두나무 높은 허리판, 세로 기둥, 위쪽은 먹빛 천과 놋 띠"""
    s=Surf(0x4a3d3c,seed,wall=True);s.tone(.94+.10*fbm(30,seed+1,3,(1,4)))
    s.box(0,.0,T,2.04,0x5d3f2c,.010,.02)
    for i in range(4): x=i*T/4;s.box(x+.14,.42,x+T/4-.14,1.80,0x4c3223,-.016,.03);s.box(x+.22,.50,x+T/4-.22,1.72,0x6a4933,.014,.05)
    for i in range(2): x=i*T/2;s.box(x-.10,0,x+.10,T,0x563a28,.045,.03);s.box(x+T/2-.10,0,x+T/2,T,0x563a28,.045,.03) if i else None
    s.box(0,0,T,.30,0x3d291d,.050,.03);s.box(0,1.98,T,2.14,0x6d4c34,.050,.03);s.box(0,2.12,T,2.17,0xa98849,.055,.02);s.box(0,2.72,T,2.86,0x4f3625,.050,.03);s.box(0,2.70,T,2.735,0xa98849,.055,.02);s.dirt(.24,2.4,3,0x241815,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def goldmarble(seed,mean):
    """지하로 거꾸로 내려온 탑의 바닥: 검푸른 대리석과 마름모 금줄 상감"""
    s=Surf(0x33393f,seed);v=fbm(3,seed+4,6);k=np.clip(1-np.abs(v-.5)/.045,0,1)*np.clip((fbm(2,seed+8)-.4)/.3,0,1);s.tone(.95+.09*fbm(5,seed+1,4));s.c+=k[...,None]*rgb(0x6d7a80)*.20;q=T/2
    for i in range(3): s.box(0,i*q-.020,T,i*q+.020,0x1f2327,-.010,.01);s.box(i*q-.020,0,i*q+.020,T,0x1f2327,-.010,.01)
    for i in range(2):
        for j in range(2):                                                                                       # 칸마다 안으로 물린 네모 금줄(화면에서는 마름모)
            x0,y0,x1,y1=i*q+.34,j*q+.34,(i+1)*q-.34,(j+1)*q-.34
            for P in(((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0))): s.line(P,.040,0x8d7038,.004,.85)
    s.dirt(.18,2.4,3,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def invtower(seed,mean):
    """거꾸로 매달린 감정의 탑: 뒤집힌 뾰족창과 위로 붙은 문턱, 아래로 자란 흉벽, 금 테"""
    s=block(seed,(0x7d7a80,0x737077,0x88858a),mean,.42,(.7,1.2),.05,0x45434a,cap=None,crack=1,drip=.10,top=.3) if False else Surf(0x6f6c74,seed,wall=True);rs=s.rs;y=0.;r=0
    while y<T:
        x=-(r%2)*.45
        while x<T: w=.90;s.add(s.mask(s.rect(max(0,x+.02),y+.02,min(T,x+w-.02),min(T,y+.43))) if min(T,x+w-.02)>max(0,x+.02) else (np.zeros((1,1),np.float32),(0,1,0,1)),rgb(int(rs.choice((0x7d7a80,0x736f77,0x87838a))))*(1+rs.uniform(-.04,.04)),.012,.03);x+=w
        y+=.45;r+=1
    for i in range(2):
        cx=(i+.5)*T/2;w=.42;t=np.linspace(0,1,9);A=[(cx-w,2.42),(cx-w,1.25)]+[(cx-w+w*math.sin(u*math.pi/2)*1.0,1.25-.72*(1-math.cos(u*math.pi/2))**.8) for u in t]+[(cx+w-w*math.sin(u*math.pi/2),1.25-.72*(1-math.cos(u*math.pi/2))**.8) for u in t[::-1]]+[(cx+w,1.25),(cx+w,2.42)]
        g=[(cx+(p[0]-cx)*1.18,1.62+(p[1]-1.62)*1.10) for p in A];s.add(s.mask(g),0x8f7238,.030,.03);s.add(s.mask(A),0x23242c,-.040,.03);s.box(cx-.018,.62,cx+.018,2.42,0x7a6234,.020,.01);s.box(cx-w,1.60,cx+w,1.635,0x7a6234,.020,.01);s.box(cx-w-.16,2.44,cx+w+.16,2.60,0x8b878e,.050,.03)
    for i in range(4): x=(i+.5)*T/4;s.box(x-.32,.0,x+.32,.30,0x65626a,.045,.03)
    s.box(0,2.74,T,2.92,0x65626a,.045,.03);s.box(0,2.73,T,2.765,0xa88442,.050,.02);s.dirt(.24,2.4,3,0x2b2a30,lo=.5,hi=.95,stretch=(1,2));return s.finish(mean=mean,ao=.8)
def vaultfloor(seed,mean):
    """금고 바닥: 무광 검은 강철판과 놋쇠 이음매, 끌린 자국"""
    s=Surf(0x8a6c36,seed);q=T/2;rs=s.rs
    for j in range(2):
        for i in range(2):
            c=rgb((0x4b4a50,0x434248)[(i+j)%2])*(1+rs.uniform(-.03,.03));s.add(s.mask(s.rect(i*q+.045,j*q+.045,(i+1)*q-.045,(j+1)*q-.045)),c,.012,.03)
            for a in(.20,q-.20):
                for b in(.20,q-.20): s.disc(i*q+a,j*q+b,.050,0x6e5830,.014,.03)
    n=fbm(20,seed+5,3,(6,1));s.tone(1+.10*np.clip((n-.66)/.2,0,1));s.tone(.95+.09*fbm(4,seed+2,3));s.dirt(.18,2.2,3,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def depositwall(seed,mean):
    """대여 금고 벽: 놋빛 작은 문이 빈틈없이 들어찼다. 문마다 열쇠 구멍 둘과 빈 이름표, 몇은 비스듬히 열렸다"""
    s=Surf(0x2c2620,seed,wall=True);nx,ny=8,6;w,h=T/nx,(T-.30)/ny;rs=s.rs
    for j in range(ny):
        for i in range(nx):
            x0,y0=i*w+.018,.30+j*h+.018;x1,y1=x0+w-.036,y0+h-.036;c=rgb(int(rs.choice((0x8b6f3e,0x7f6538,0x957846,0x86693a))))*(1+rs.uniform(-.05,.05));s.add(s.mask(s.rect(x0,y0,x1,y1)),c,.024,.03);s.add(s.mask(s.rect(x0+.05,y0+.05,x1-.05,y1-.05)),c*1.06,-.006,.02);cx=(x0+x1)/2;s.box(cx-.10,y1-.21,cx+.10,y1-.12,0xb7ad92,.008,.01)
            for d in(-.07,.07): s.disc(cx+d,y0+.24,.036,0xb08f52,.014,.02);s.disc(cx+d,y0+.24,.014,0x15110d,-.01,.005)
    s.box(0,0,T,.30,0x3a3028,.045,.03);s.box(0,.28,T,.325,0xa88442,.050,.02);s.dirt(.26,2.4,3,0x2a1f16,lo=.5,hi=.95);return s.finish(mean=mean,ao=.9)
def _leaf(s,q,keep,seed,pal,x0=0.,y0=0.,x1=T,y1=T):
    """얇은 금박 낱장을 한 장씩 겹쳐 붙인 자리. keep 만큼만 남고 나머지는 뜯겼다(찢긴 가장자리)"""
    rs=np.random.RandomState(seed);nx,ny=round((x1-x0)/q),round((y1-y0)/q);yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U
    if s.wall: yy=T-yy
    f=fbm(26,seed+3,4);A=np.zeros((S,S),np.float32);C=np.zeros((S,S,3),np.float32)
    for j in range(ny):
        for i in range(nx):
            k=rs.rand();cx,cy=x0+(i+.5)*q,y0+(j+.5)*q;e=q/2+.012-np.maximum(np.abs(xx-cx),np.abs(yy-cy))
            if k>keep: g=rs.uniform(-1,1,2);e=np.minimum(e,(xx-cx)*g[0]+(yy-cy)*g[1]-rs.uniform(.0,.35)*q+(f-.5)*.30)
            m=np.clip(e/.012,0,1);c=rgb(int(rs.choice(pal)))*(1+rs.uniform(-.09,.09));C=C*(1-m[...,None])+c*m[...,None];A=np.maximum(A,m)
            ed=np.clip(1-np.abs(e-.012)/.012,0,1)*m;C*=(1-.16*ed)[...,None]
    s.add((A,(0,S,0,S)),None,.004,.01);s.c=s.c*(1-A[...,None])+C*A[...,None];return A
def _redscript(s,rows,seed,x0=0.,x1=T,h=.16,a=.8):
    """금박 뒷면에 눌러 쓴 붉은 심사평: 읽히지 않는 글줄(획)"""
    rs=np.random.RandomState(seed)
    for y in rows:
        x=x0+.08
        while x<x1-.2:
            if rs.rand()<.14: x+=.22;continue
            for _ in range(3): p=(x+rs.uniform(0,.11),y+rs.uniform(0,h));t=rs.randint(3);s.line([p,(p[0]+(.10,0,.07)[t],p[1]+(0,h*.6,h*.5)[t])],.018,0xa02c24,0,a)
            x+=.21
def leaffloor(seed,mean):
    """종이 왕의 바닥: 눌러 쓴 붉은 판정문 위에 금박이 낱장으로 붙었고, 여기저기 뜯겨 글씨가 드러난다"""
    s=Surf(0x6b5338,seed);s.tone(.93+.12*fbm(20,seed+1,3));_redscript(s,[.14+.28*i for i in range(16)],seed+1,a=.7);_leaf(s,.75,.70,seed,(0x9a7b43,0x927340,0xa28349,0x967843));s.tone(.95+.09*fbm(5,seed+2,3));s.dirt(.16,2.4,3,0x2e221a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.4)
def leafwall(seed,mean):
    """전시장 벽을 도배한 금박: 붉은 삭제선이 일상의 장면 자리마다 그어졌고, 아래쪽은 뜯겨 판정문이 보인다"""
    s=Surf(0x5a463a,seed,wall=True);s.tone(.93+.12*fbm(20,seed+1,3));_redscript(s,[.40+.26*i for i in range(10)],seed+1,a=.85);A=_leaf(s,.5625,.80,seed,(0xa8874a,0x9a7a42,0xb39254,0xa07f45))
    for y,x0,x1 in((2.02,.50,1.86),(1.52,2.62,4.10),(2.38,2.40,3.30)): s.line([(x0,y),(x0+(x1-x0)*.5,y+.035),(x1,y-.02)],.050,0x8e221d,0,.92)
    s.box(0,0,T,.24,0x3d2c22,.045,.03);s.box(0,2.72,T,2.88,0x4a3528,.045,.03);s.dirt(.20,2.4,3,0x33251c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
LOOKS={
 'dojowall':lambda:(even(even(fallenwall(311,104))),boardcliff(312,150)),
 'rainalley':lambda:(even(even(wetalley(321,92))),paintedalley(322,146)),
 'courtfold':lambda:(even(twotone(331,92)),courtwall(332,132)),
 'chandstair':lambda:(even(goldmarble(341,88)),invtower(342,146)),
 'goldvault':lambda:(even(vaultfloor(351,86)),depositwall(352,142)),
 'papergold':lambda:(even(even(leaffloor(361,98))),leafwall(362,150)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for k in want: p=mp.Process(target=job,args=(k,));p.start();p.join()
    sheet(want,'/tmp/w/out/tkrc.jpg',cols=3,w=700,h=400)
