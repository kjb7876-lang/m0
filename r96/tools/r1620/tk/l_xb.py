# 사몽역행 R-05·R-06·R-07 과 엔딩의 광장·길 열두 곳 바닥·벽: 기관차 회차장 · 끊긴 철길 굴 · 대피 승강장 · 위인전 서고 · 활자 인쇄소 · 빈 화폭의 길 · 꺼진 교차로 · 검은 공방 · 별 정원 오르막 · 문들의 뜰 · 밤의 침대 길 · 흰빛 귀환로
from l_s1 import *
from l_s2 import drips,chips,polish
def stones(s,n,lo,hi,pal,seed,dh=.02,el=.75):
    r=np.random.RandomState(seed)
    for _ in range(n):
        x,y=r.uniform(-.02,T+.02),r.uniform(-.02,T+.02);q=r.uniform(lo,hi);a=r.uniform(0,3.1);k=r.randint(6,9);R=r.uniform(.75,1.15,k);P=[(x+q*R[i]*math.cos(a+i*6.283/k),y+q*el*R[i]*math.sin(a+i*6.283/k)) for i in range(k)];s.add(s.mask(P),rgb(pal[r.randint(len(pal))])*r.uniform(.85,1.12),dh*r.uniform(.6,1.2),q*.55)
def setts(seed,mean):
    """회차장 바닥: 부채꼴 없이 엇갈려 깐 검푸른 화강암 네모돌, 기름이 밴 이음과 석탄 가루"""
    s=Surf(0x23262a,seed);s.grid(T/14,T/18,pal=(0x5e6670,0x545b65,0x6a717a,0x5a5c62,0x666059),gap=.030,dh=.020,bevel=.035,off=.5,var=.10);s.tone(.90+.18*fbm(9,seed,4))
    for x,y,q in((.9,1.2,.55),(3.3,3.4,.7),(2.6,.6,.35)): s.stain(x,y,q,0x1c1d20,.42,seed+int(x*9))
    s.dirt(.24,3.2,3,0x17181b,lo=.48,hi=.94);return s.finish(mean=mean,ao=.75)
def sootbrick(seed,mean):
    """기관고 벽: 그을음 앉은 붉은 벽돌, 사람 키만큼 흰 회칠을 했다가 벗겨진 띠, 돌 받침"""
    s=Surf(0x3b2b26,seed,wall=True);s.grid(T/9,T/24,pal=(0x8a5342,0x7a4838,0x965e4a,0x6c4235),gap=.026,dh=.016,bevel=.012,off=.5,var=.09);yy,xx=YW();n=fbm(14,seed+2,5);m=np.clip((n-.40)/.10,0,1)*np.clip((1.62-yy)/.06,0,1)*np.clip((yy-.42)/.04,0,1);mixm(s,m*.72,0xaaa79c)
    s.box(0,0,T,.42,0x62605c,.05,.03);[s.box(x-.008,0,x+.008,.42,0x37352f,-.02,.01) for x in np.arange(.75,T,1.5)];s.box(0,1.62,T,1.70,0x46302a,.03,.015);s.tone(1-.42*np.clip((yy-2.0)/1.6,0,1));drips(s,((.9,.12,3.0,1.5),(2.7,.09,2.9,1.2),(3.9,.13,3.0,1.8)),seed,0x1f1a19,.45);s.dirt(.20,2.4,3,0x1b1513,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
def ballast(seed,mean):
    """철길 굴 바닥: 모난 자갈. 녹물이 스민 누런 자리"""
    s=Surf(0x2d2a27,seed);stones(s,1500,.050,.095,(0x736d67,0x6a6662,0x7b766f,0x6b6259,0x62605f),seed,.016);stones(s,460,.085,.15,(0x7d766e,0x6c6864,0x8b867e,0x73665a),seed+1,.030);s.dirt(.30,3.5,3,0x6a4a30,lo=.62,hi=.95);s.dirt(.22,5,4,0x1c1a19,lo=.5,hi=.95);return s.finish(mean=mean,ao=.9)
def tunnelseg(seed,mean):
    """굴 벽: 볼트로 죈 콘크리트 조각판, 전선 두 줄, 배수 홈과 허연 석회 물때"""
    s=Surf(0x7f7d76,seed,wall=True);s.tone(.86+.22*fbm(9,seed,5));w=T/3
    for i in range(4):
        x=i*w;s.box(x-.05,0,x+.05,T,0x5f5e59,.035,.02);s.box(x-.012,0,x+.012,T,0x2c2b29,-.03,.004);[s.disc(x+q*.17,y,.040,0x4b4a47,-.022,.01) or s.disc(x+q*.17,y,.018,0x26221f,.012,.006) for q in(-1,1) for y in(.5,1.35,2.2,3.0)]
    s.box(0,1.86,T,1.90,0x55544f,-.02,.008);[s.line([(0,y),(T,y)],.040,c,.035,1,.018) for y,c in((2.52,0x23262a),(2.64,0x4a2a22))];[s.box(x-.03,2.44,x+.03,2.74,0x60625f,.05,.01) for x in np.arange(w/2,T,w/2)]
    s.box(0,0,T,.24,0x4b4a46,.05,.02);drips(s,((.8,.14,2.9,2.2),(2.1,.09,1.9,1.4),(3.5,.16,3.0,2.5)),seed,0xb0aa98,.42);drips(s,((1.4,.07,2.5,1.6),(4.1,.08,2.5,1.3)),seed+3,0x5b3522,.40);s.cracks(3,seed+3,.012,1.5,0x3b3a37);s.dirt(.24,2.4,3,0x22211f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def octtile(seed,mean):
    """대피 승강장 바닥: 흰 여덟모 타일 사이에 청록 작은 네모, 수많은 발에 잿빛으로 닳았다"""
    s=Surf(0x55605c,seed);w=T/12;r=s.rs
    for j in range(13):
        for i in range(13):
            x,y=i*w,j*w;q=w*.5-.010;c=q*.42;co=rgb((0xc2c4ba,0xb7bab1,0xcaccc2)[r.randint(3)])*r.uniform(.94,1.05);s.add(s.mask([(x-q+c,y-q),(x+q-c,y-q),(x+q,y-q+c),(x+q,y+q-c),(x+q-c,y+q),(x-q+c,y+q),(x-q,y+q-c),(x-q,y-q+c)]),co,.010,.012)
            X,Y=x+w/2,y+w/2;e=w*.19;s.add(s.mask([(X,Y-e),(X+e,Y),(X,Y+e),(X-e,Y)]),0x2f6b66,.010,.010)
    s.cracks(4,seed+1,.010,1.2,0x50554f);scuff(s,26,seed+5,0x4c504c,(.2,.8),.011,.32);s.dirt(.30,3.0,3,0x3d413d,lo=.45,hi=.94);return s.finish(mean=mean,ao=.45)
def subwaytile(seed,mean):
    """승강장 벽: 유약 바른 흰 긴 타일, 눈높이의 녹색 두 줄과 검은 테, 깨져 나간 자리"""
    s=Surf(0x5c5f58,seed,wall=True);s.grid(T/12,T/27,pal=(0xc9cbc0,0xc0c3b8,0xd1d3c8,0xb8bcb1),gap=.014,dh=.012,bevel=.012,off=.5,var=.04);h=T/27;yy,xx=YW();band=lambda a,b:((yy>=a)&(yy<b)).astype(np.float32)
    s.grid(T/12,h,mask=band(9*h,11*h),pal=(0x2c6654,0x316f5b,0x28604f),gap=.014,dh=.012,bevel=.012,y0=9*h,y1=11*h,var=.06);s.box(0,8.5*h,T,9*h,0x23272a,.014,.01);s.box(0,11*h,T,11.5*h,0x23272a,.014,.01);s.box(0,0,T,.20,0x33383a,.05,.02);r=np.random.RandomState(seed)
    for _ in range(9): i,j=r.randint(0,12),r.randint(2,20);x=i*T/12+(T/24 if j%2 else 0);s.box(x+.01,j*h+.01,x+T/12-.01,j*h+h-.01,0x8a8272,-.014,.004)
    drips(s,((1.1,.10,2.9,1.6),(3.2,.12,2.8,1.4)),seed,0x7d6a4c,.36);s.dirt(.20,2.4,3,0x34362f,lo=.48,hi=.94);return s.finish(mean=mean,ao=.55)
def basket(seed,mean):
    """서고 바닥: 넉 장씩 방향을 바꿔 짠 호두나무 쪽매, 이음마다 놋쇠 점"""
    s=Surf(0x1d1210,seed);w=T/6;pal=(0x6b4330,0x5c3829,0x774d37,0x644031);r=s.rs
    for j in range(6):
        for i in range(6):
            for k in range(4):
                q=w/4;a=(i*w+.004,j*w+k*q+.004,(i+1)*w-.004,j*w+(k+1)*q-.004) if (i+j)%2 else (i*w+k*q+.004,j*w+.004,i*w+(k+1)*q-.004,(j+1)*w-.004);s.box(*a,rgb(pal[r.randint(4)])*r.uniform(.92,1.08),.008,.008)
    s.tone(.88+.22*fbm(60,seed+1,2));[s.disc(i*w,j*w,.034,0xb08a45,.006,.006) for i in range(7) for j in range(7)];scuff(s,20,seed+2,0x35211a,(.2,.7),.010,.35);s.dirt(.22,2.6,3,0x140c0b,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
def spinewall(seed,mean):
    """서고 벽: 똑같은 위인전 책등이 천장까지. 검붉은 가죽에 금박 줄, 이름 자리는 긁혔다. 몇 권은 빠져 검은 틈"""
    s=Surf(0x120c0b,seed,wall=True);r=np.random.RandomState(seed);H=(T-.24)/6;s.box(0,0,T,.24,0x3c241b,.06,.03)
    for j in range(6):
        y=.24+j*H;s.box(0,y,T,y+.055,0x4b2d21,.055,.02);x=.02
        while x<T-.05:
            w=r.uniform(.105,.165);w=min(w,T-.02-x);h=H-.055-r.uniform(.05,.12)
            if r.rand()>.07:
                c=rgb((0x5e2a26,0x522522,0x6a332b,0x433029,0x3c3a30)[r.choice(5,p=(.34,.28,.2,.10,.08))])*r.uniform(.88,1.12);s.box(x+.006,y+.055,x+w-.006,y+.055+h,c,.040,.022);[s.box(x+.014,y+.055+h*q,x+w-.014,y+.055+h*q+.016,0xa88440,.003,.003,.85) for q in(.12,.22,.80,.90)];s.box(x+.030,y+.055+h*.36,x+w-.030,y+.055+h*.66,0x8f7a55,0,.004,.55)
                for _ in range(3): a=r.uniform(.38,.62);s.line([(x+.03,y+.055+h*a),(x+w-.03,y+.055+h*(a+r.uniform(-.04,.04)))],.010,0x2b1512,0,.8)
            x+=w
    s.dirt(.18,2.4,3,0x140c0a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.95)
def typebed(seed,mean):
    """인쇄소 바닥: 큰 쇠판 사이 홈마다 거꾸로 선 활자가 줄지어 박혔다"""
    s=Surf(0x24262a,seed);w=T/3;r=np.random.RandomState(seed)
    for j in range(3):
        for i in range(3): s.box(i*w+.09,j*w+.09,(i+1)*w-.09,(j+1)*w-.09,rgb((0x6b7077,0x62676f,0x747981)[r.randint(3)])*r.uniform(.95,1.05),.018,.03);[s.disc(i*w+a,j*w+b,.030,0x3e4248,-.014,.008) for a in(.20,w-.20) for b in(.20,w-.20)]
    n=36;q=T/n
    for k in range(4):
        for i in range(n):
            for ax in(0,1):
                for o in(-1,0):
                    a=(i*q+.008,k*w+o*.088+.006,(i+1)*q-.008,k*w+(o+1)*.088-.006);a=a if ax==0 else (a[1],a[0],a[3],a[2]);s.box(*a,rgb((0x9b968a,0x8d897f,0xa8a396)[r.randint(3)])*r.uniform(.9,1.08),.022,.010);cx,cy=(a[0]+a[2])/2,(a[1]+a[3])/2;[s.line([(cx+r.uniform(-.034,.034),cy+r.uniform(-.024,.024)),(cx+r.uniform(-.034,.034),cy+r.uniform(-.024,.024))],.011,0x2a2624,.002) for _ in range(3)]
    scuff(s,30,seed+3,0x3b3f45,(.2,.9),.010,.4);[s.stain(x,y,g,0x17161a,.55,seed+k) for k,(x,y,g) in enumerate(((.9,3.3,.34),(3.2,1.0,.42)))];s.dirt(.20,2.6,3,0x4a3126,lo=.60,hi=.96);return s.finish(mean=mean,ao=.7)
def newsprint(seed,mean):
    """인쇄소 벽: 교정지를 겹겹이 바른 벽. 글줄은 뭉개져 읽히지 않고 붉은 교정 줄만 또렷하다. 허리 아래는 먹 묻은 널"""
    s=Surf(0x8f866f,seed,wall=True);r=np.random.RandomState(seed)
    for k in range(34):
        w,h=r.uniform(.75,1.05),r.uniform(1.0,1.35);x,y=r.uniform(-.3,T-.5),r.uniform(.9,T-.7);a=r.uniform(-.05,.05);R=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a));s.add(s.mask([R(0,0),R(w,0),R(w,h),R(0,h)]),rgb((0xb7ae96,0xa99f86,0xc2baa3,0x9d937b)[r.randint(4)])*r.uniform(.93,1.06),.004,.004)
        for c in range(2):
            u0=.07+c*(w-.10)/2;u1=u0+(w-.10)/2-.07
            for v in np.arange(.10,h-.24,.052): s.line([R(u0,v),R(u0+(u1-u0)*(r.uniform(.3,.9) if r.rand()<.12 else 1),v)],.020,0x4b463d,0,.60)
        s.line([R(.08,h-.12),R(w-.08,h-.12)],.075,0x2c2825,0,.82)
        if r.rand()<.55: v=r.uniform(.2,h-.4);s.line([R(.05,v),R(w*.7,v+.02)],.020,0x9c2a22,0,.9);s.line([R(w*.7,v+.02),R(w*.86,v+.16)],.016,0x9c2a22,0,.8)
    H=1.02;n=12
    for i in range(n): x=i*T/n;s.box(x+.006,.18,x+T/n-.006,H,rgb((0x4a3a2e,0x423329,0x544234)[r.randint(3)]),.035,.012)
    s.box(0,H,T,H+.10,0x2f241d,.06,.02);s.box(0,0,T,.18,0x231b17,.05,.02);drips(s,((1.5,.16,2.6,1.7),(3.6,.10,2.2,1.3)),seed,0x17151a,.62);s.dirt(.22,2.4,3,0x33291d,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
def primed(seed,mean):
    """빈 화폭 바닥: 밑칠한 아마천을 팽팽히 깔았다. 올이 비치고 연필로 옅게 나눈 칸, 마른 물감 점"""
    s=Surf(0xd2ccbc,seed);yy,xx=YX();s.c*=(1+.045*np.sin(xx*U*.55)*np.sin(yy*U*.55)+.05*(fbm(150,seed,2)-.5))[...,None];g=fbm(5,seed+1,5);s.tone(.93+.11*g);br=fbm(22,seed+2,4,(6,1));s.tone(.965+.06*br)
    for p in(0,T/2): s.box(0,p-.007,T,p+.007,0x9a9384,0,.004,.55);s.box(p-.007,0,p+.007,T,0x9a9384,0,.004,.55)
    r=np.random.RandomState(seed)
    for _ in range(80): s.disc(r.uniform(.05,T-.05),r.uniform(.05,T-.05),r.uniform(.010,.034),(0xc8a23a,0xb0574a,0x4d78a8,0xc79b3c,0x5c9a86,0x7d6aa3)[r.randint(6)],.004,.006,.62)
    s.box(0,-.02,T,.03,0xaaa391,-.01,.01,.7);s.box(-.02,0,.03,T,0xaaa391,-.01,.01,.7);s.dirt(.14,3,3,0x8c8472,lo=.5,hi=.96);return s.finish(mean=mean,ao=.4)
def stretcher(seed,mean):
    """화실 벽: 희게 칠한 널과 그림 걸이 봉, 그림을 떼어 낸 네모 자리(옅은 얼룩)"""
    s=Surf(0xc9c5b8,seed,wall=True);s.tone(.92+.12*fbm(8,seed,5));n=9
    for i in range(n): x=i*T/n;s.box(x+.006,.24,x+T/n-.006,T,rgb((0xcac6b9,0xc4c0b3,0xd0ccc0)[s.rs.randint(3)]),.012,.010)
    s.box(0,0,T,.24,0xa39d8d,.05,.02);s.box(0,2.52,T,2.60,0x8d6a45,.06,.02);[s.box(x-.02,2.40,x+.02,2.60,0x9c8a60,.05,.01) for x in np.arange(.5,T,1.0)]
    for x0,y0,x1,y1 in((.55,1.0,1.45,2.1),(2.9,.95,3.9,1.9)): s.box(x0,y0,x1,y1,0xdad7cc,0,.01,.45);s.line([(x0,y0),(x1,y0),(x1,y1),(x0,y1),(x0,y0)],.018,0x9b9584,0,.45)
    drips(s,((2.2,.05,1.5,1.0),),seed,0x4d78a8,.45);drips(s,((4.1,.05,1.9,1.3),),seed+2,0xb0574a,.45);drips(s,((.25,.05,1.3,.9),),seed+4,0xc8a23a,.5);s.dirt(.16,2.4,3,0x7d7666,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def wetroad(seed,mean):
    """교차로 바닥: 밤비에 젖은 아스팔트. 굵은 골재, 때운 네모 자리, 이음을 메운 역청 줄"""
    s=Surf(0x3a4049,seed);r=np.random.RandomState(seed);s.tone(.82+.34*fbm(170,seed,2));stones(s,1700,.008,.020,(0x6d747e,0x59606a,0x828891,0x2e3238),seed+1,.004,1)
    s.box(2.4,.5,4.0,1.9,0x31363e,.004,.02,.85);s.line([(0,3.1),(1.2,3.2),(2.6,3.05),(T,3.15)],.045,0x191b20,.004,.9,.02);s.line([(1.4,0),(1.5,1.4),(1.35,3.1),(1.5,T)],.040,0x191b20,.004,.9,.02);wet=np.clip((fbm(4,seed+4,4)-.52)/.2,0,1);mixm(s,wet*.40,0x1f2732);s.dirt(.16,3,3,0x14171c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def shopbase(seed,mean):
    """교차로 벽: 문 닫은 상가의 아랫도리 — 자줏빛 작은 타일, 글자를 떼어 낸 간판 띠, 빗물 자국"""
    s=Surf(0x3c3a42,seed,wall=True);s.grid(T/24,T/24,pal=(0x6d5f6e,0x625564,0x776878,0x5b5060),gap=.018,dh=.008,bevel=.010,var=.07,y0=.26,y1=2.05);s.box(0,2.05,T,2.72,0x7d8085,.05,.03);s.box(0,2.05,T,2.11,0x4a4d52,.07,.02);s.box(0,2.66,T,2.72,0x4a4d52,.07,.02);r=np.random.RandomState(seed)
    for i in range(7): x=.35+i*.6;s.box(x,2.22,x+.40,2.56,0x8e9196,0,.01,.7);[s.disc(x+q,y,.012,0x2e2f33,-.01,.004) for q in(.06,.34) for y in(2.28,2.50)]
    s.box(0,2.72,T,T,0x55585e,.0,.02);s.box(0,0,T,.26,0x46484d,.05,.02);drips(s,((.7,.12,2.1,1.7),(1.9,.09,2.7,2.0),(3.4,.15,2.1,1.6)),seed,0x23262c,.5);s.dirt(.24,2.4,3,0x1b1c21,lo=.46,hi=.92);return s.finish(mean=mean,ao=.6)
def rivetfloor(seed,mean):
    """검은 공방 바닥: 미끄럼 막이 마름모가 돋은 쇠판, 대갈못 줄, 녹과 기름"""
    s=Surf(0x3a3634,seed);w=T/3;n=18;q=T/n
    for j in range(n):
        for i in range(n):
            x,y=(i+.5)*q,(j+.5)*q;a=.785 if (i+j)%2 else -.785;l,t=q*.36,q*.11;P=[(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)) for u,v in((-l,0),(-l*.5,-t),(l*.5,-t),(l,0),(l*.5,t),(-l*.5,t))];s.add(s.mask(P),0x5b5654,.016,.02)
    for k in range(4): p=k*w;s.box(p-.085,0,p+.085,T,0x4a4543,.010,.02);s.box(0,p-.085,T,p+.085,0x4a4543,.010,.02)
    for k in range(4):
        for i in range(12): [s.disc(X,Y,.028,0x77706b,.022,.02) for X,Y in((k*w,(i+.5)*T/12),((i+.5)*T/12,k*w))]
    s.dirt(.26,9,3,0x6a4630,lo=.55,hi=.98);s.dirt(.30,3,5,0x141212,lo=.50,hi=.92);scuff(s,22,seed+2,0x8a837d,(.1,.5),.008,.35);return s.finish(mean=mean,ao=.8)
def boilerwall(seed,mean):
    """검은 공방 벽: 대갈못으로 이은 보일러 판, 구리 관 두 줄, 관 아래 푸른 녹"""
    s=Surf(0x3c3836,seed,wall=True);w=T/3;s.tone(.85+.22*fbm(10,seed,5));r=np.random.RandomState(seed)
    for j,(y0,y1) in enumerate(((.24,1.5),(1.5,2.75),(2.75,T))):
        for i in range(-1,4): x=i*w+(w/2 if j%2 else 0);s.box(x+.02,y0+.02,x+w-.02,y1-.02,rgb((0x4d4845,0x443f3d,0x565049)[r.randint(3)]),.022,.02);[s.disc(x+p,y,.026,0x716a64,.02,.018) for p in np.arange(.12,w-.05,.25) for y in(y0+.10,y1-.10)]
    for y,q in((2.08,.062),(1.90,.040)): s.line([(0,y),(T,y)],q*2,0x8c5638,.075,1,.05);s.line([(0,y+q*.35),(T,y+q*.35)],q*.5,0xc08058,0,.6)
    for x in(.6,2.1,3.6): s.box(x-.07,1.80,x+.07,2.20,0x6e4530,.095,.02)
    drips(s,((.6,.10,1.85,1.3),(2.1,.12,1.85,1.5),(3.6,.09,1.85,1.1)),seed,0x4c8172,.50);s.box(0,0,T,.24,0x252220,.06,.03);s.dirt(.42,3.5,3,0x6b3c22,lo=.58,hi=.92);s.dirt(.22,2.4,5,0x121010,lo=.48,hi=.94);return s.finish(mean=mean,ao=.9)
def nightlawn(seed,mean):
    """별 정원 바닥: 밤의 푸른 잔디. 짧은 풀결과 토끼풀 무더기, 드문 흰 들꽃"""
    s=Surf(0x24423f,seed);s.tone(.72+.5*fbm(90,seed,3));r=np.random.RandomState(seed)
    for _ in range(9000):
        x,y=r.uniform(0,T),r.uniform(0,T);a=-1.57+r.uniform(-.7,.7);l=r.uniform(.04,.10);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.010,rgb((0x3f6e62,0x35605a,0x4c7f69,0x2d5350)[r.randint(4)])*r.uniform(.85,1.15),.004,.85)
    for k in range(9):
        cx,cy=r.uniform(.3,T-.3),r.uniform(.3,T-.3)
        for _ in range(34): x,y=cx+r.normal(0,.17),cy+r.normal(0,.13);[s.disc(x+.022*math.cos(t),y+.022*math.sin(t),.019,rgb(0x5a8f74)*r.uniform(.8,1.15),.006,.01) for t in(0,2.1,4.2)]
    for _ in range(26): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);[s.disc(x+.026*math.cos(t),y+.022*math.sin(t),.016,0xb9c4c0,.006,.008) for t in np.arange(5)*1.257];s.disc(x,y,.012,0xc9a94a,.008,.006)
    s.dirt(.22,3,3,0x14282b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def ivystone(seed,mean):
    """별 정원 벽: 이끼 낀 막돌 담을 담쟁이가 위에서 덮어 내린다"""
    s=Surf(0x363c3f,seed,wall=True);r=np.random.RandomState(seed);y=0;j=0
    while y<T:
        h=r.uniform(.30,.44);x=-r.uniform(0,.4)
        while x<T: w=r.uniform(.40,.80);s.box(x+.012,y+.012,x+w-.012,min(T,y+h)-.012,rgb((0x7b8486,0x6d7679,0x868d8c,0x62706e)[r.randint(4)])*r.uniform(.9,1.08),.030,.05);x+=w
        y+=h
    s.tone(.90+.18*fbm(16,seed+1,4));yy,xx=YW();n=fbm(5,seed+3,4)
    for _ in range(3000):
        x,y=r.uniform(0,T),T-abs(r.normal(0,1.25));ix,iy=min(S-1,int(x*U)),min(S-1,max(0,int((T-y)*U)))
        if y<.25 or n[iy,ix]<.62-.30*(y/T): continue
        q=r.uniform(.045,.085);a=r.uniform(-.5,.5)-1.57;P=[(x+q*u*math.cos(a)-q*v*math.sin(a),y+q*u*math.sin(a)+q*v*math.cos(a)) for u,v in((1,0),(.35,.42),(-.2,.75),(-.5,.3),(-.75,0),(-.5,-.3),(-.2,-.75),(.35,-.42))];s.add(s.mask(P),rgb((0x2f5648,0x3b6a55,0x284a42,0x4a7a5c)[r.randint(4)])*r.uniform(.85,1.15),.022,.02)
    s.dirt(.24,2.4,3,0x142023,lo=.48,hi=.94);return s.finish(mean=mean,ao=.9)
def goldmend(seed,mean):
    """문들의 뜰 바닥: 깨졌다가 금빛으로 이어 붙인 흰 돌판"""
    s=Surf(0xb9b6ad,seed);s.grid(T/3,pal=(0xcfccc2,0xc6c3b9,0xd6d3ca),gap=.022,dh=.010,bevel=.02,var=.035);s.tone(.93+.11*fbm(7,seed,5));m=fbm(6,seed+1,6,(1,2));v=np.clip(1-np.abs(m-.5)/.012,0,1)*.28;mixm(s,v,0x8f8c86);r=np.random.RandomState(seed)
    def seam(x,y,a,l,w):
        P=[(x,y)];t=0
        while t<l: q=r.uniform(.12,.26);a+=r.uniform(-.55,.55);x+=q*math.cos(a);y+=q*math.sin(a);P.append((x,y));t+=q
        s.line(P,w*1.9,0x8c7340,0,.55);s.line(P,w,0xd0a44c,.010,1,.008);return P
    for x,y,a in((.3,.6,.4),(2.6,4.3,-1.2),(4.2,2.0,2.7)):
        P=seam(x,y,a,3.0,.032)
        for i in(3,6,9):
            if i<len(P): seam(*P[i],a+r.choice((-1,1))*r.uniform(.7,1.2),r.uniform(.6,1.2),.022)
    s.dirt(.14,3,3,0x7d786c,lo=.5,hi=.96);return s.finish(mean=mean,ao=.5)
def ghostdoor(seed,mean):
    """문들의 뜰 벽: 떼어 낸 문의 자리만 옅게 남은 회벽, 아래는 돌 굽"""
    s=Surf(0xc4beb1,seed,wall=True);s.tone(.90+.14*fbm(9,seed,5));s.box(0,0,T,.34,0x9c978b,.05,.03);[s.box(x-.008,0,x+.008,.34,0x6d695f,-.02,.008) for x in np.arange(.9,T,1.8)]
    for x,w,h,c in((.45,.95,2.05,0xd4cfc3),(1.95,.85,1.90,0xb3ab9c),(3.3,.90,2.15,0xd0cabd)): s.box(x,.34,x+w,.34+h,c,-.006,.02,.55);s.line([(x,.34),(x,.34+h),(x+w,.34+h),(x+w,.34)],.022,0x8a8374,0,.55);s.disc(x+w-.14,.34+.98,.026,0x8a8374,-.01,.01,.8)
    s.box(0,2.92,T,3.0,0xa9a395,.05,.02);s.cracks(4,seed+1,.010,1.3,0x8d8675);drips(s,((1.6,.10,2.9,1.3),(3.05,.08,2.9,1.0)),seed,0x8f8771,.30);s.dirt(.16,2.4,3,0x716a5b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def nightlino(seed,mean):
    """침대 길 바닥: 짙은 쪽빛 장판에 흰 줄 상감, 왁스에 비친 달빛"""
    s=Surf(0x36496a,seed);s.tone(.93+.14*fbm(8,seed,5));s.tone(.96+.08*fbm(170,seed+1,2))
    for p in(0,T/2):
        for a,b in((p-.05,p+.05),): s.box(a,0,b,T,0x56668a,0,.006,.80);s.box(0,a,T,b,0x56668a,0,.006,.80)
    for x in(0,T/2,T):
        for y in(0,T/2,T): s.add(s.mask([(x,y-.17),(x+.17,y),(x,y+.17),(x-.17,y)]),0x7d86a0,0,.006,.9)
    yy,xx=YX();s.tone(1+.20*np.exp(-((yy-xx)/.9)**2)*fbm(5,seed+3,3));scuff(s,24,seed+2,0x22304a,(.2,.7),.010,.35);s.dirt(.18,2.6,3,0x18233a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.4)
def nightward(seed,mean):
    """침대 길 벽: 아래는 우윳빛 널, 위는 별 무늬를 옅게 찍은 남빛 벽지"""
    s=Surf(0x4a5f84,seed,wall=True);s.tone(.90+.14*fbm(9,seed,5));r=np.random.RandomState(seed);H=1.22
    for j in range(9):
        for i in range(8): x,y=(i+(.5 if j%2 else 0))*T/8+.1,H+.24+j*.36;q=.045;s.add(s.mask([(x+q*(1 if k%2==0 else .34)*math.cos(k*.785),y+q*(1 if k%2==0 else .34)*math.sin(k*.785)) for k in range(8)]),0xb9bfa8,0,.004,.55)
    n=12
    for i in range(n): x=i*T/n;s.box(x+.006,.20,x+T/n-.006,H,rgb((0xb9b8aa,0xb1b0a2,0xc1c0b3)[r.randint(3)]),.028,.014)
    s.box(0,H,T,H+.10,0x98998e,.06,.02);s.box(0,0,T,.20,0x7f8078,.05,.02);s.dirt(.18,2.4,3,0x1f2a40,lo=.5,hi=.95);return s.finish(mean=mean,ao=.65)
def bleached(seed,mean):
    """귀환로 바닥: 빛에 바랜 흰 널. 널 틈으로 옅은 금빛"""
    s=Surf(0xb79f6c,seed);s.boards(T/9,(0xd9d5ca,0xd1ccc0,0xe0dcd2,0xcbc7bc),axis='y',gap=.016,ends=(1.6,3.2),dh=.010,grain=.07,var=.03);s.tone(.95+.08*fbm(6,seed+1,4));r=np.random.RandomState(seed)
    for _ in range(18): s.disc(r.uniform(.1,T-.1),r.uniform(.1,T-.1),r.uniform(.016,.028),0xa79f8e,-.002,.006,.6,ry=r.uniform(.03,.05))
    s.dirt(.10,3,3,0x9a927f,lo=.5,hi=.96);return s.finish(mean=mean,ao=.45)
def drapery(seed,mean):
    """귀환로 벽: 천장에서 바닥까지 늘어진 흰 휘장. 부드러운 세로 주름"""
    s=Surf(0xd4d2ca,seed,wall=True);yy,xx=YW();r=np.random.RandomState(seed);f=np.zeros((S,S),np.float32)
    for k,(n,a) in enumerate(((5,.5),(9,.35),(16,.22))): f+=a*np.sin(xx*2*math.pi*n/T+.55*np.sin(yy*1.1+k)+r.uniform(0,6)*0)
    s.h+=.10*f;s.tone(1+.17*f);g=np.gradient(f,axis=1)*U/9;s.tone(1-.16*np.clip(g,-1.4,1.4));s.tone(1-.30*np.clip((.30-yy)/.30,0,1));s.tone(.96+.07*fbm(40,seed,3,(1,8)));s.box(0,0,T,.10,0xb9ac86,0,.02,.65);s.dirt(.10,2.4,3,0x8e8a7c,lo=.5,hi=.96,stretch=(1,3));return s.finish(mean=mean,ao=.35)
LOOKS={'xb_roundhouse':lambda:(E(setts(901,98)),sootbrick(902,108)),'xb_ballast':lambda:(E(ballast(911,98)),tunnelseg(912,112)),'xb_evactile':lambda:(E(octtile(921,132)),subwaytile(922,142)),'xb_spinehall':lambda:(E(basket(931,88)),spinewall(932,84)),
 'xb_typebed':lambda:(E(typebed(941,104)),newsprint(942,122)),'xb_primed':lambda:(E(primed(951,164)),stretcher(952,164)),'xb_wetroad':lambda:(E(wetroad(961,84)),shopbase(962,98)),'xb_blackiron':lambda:(E(rivetfloor(971,82)),boilerwall(972,86)),
 'xb_starlawn':lambda:(E(nightlawn(981,92)),ivystone(982,98)),'xb_goldmend':lambda:(E(goldmend(991,158)),ghostdoor(992,152)),'xb_nightlino':lambda:(E(nightlino(1001,96)),nightward(1002,116)),'xb_dawnboard':lambda:(E(bleached(1011,174)),drapery(1012,172))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    POP={'xb_roundhouse':(1.25,1.35),'xb_ballast':(1.25,1.2),'xb_evactile':(1.35,1.45),'xb_spinehall':(1.3,1.45),'xb_typebed':(1.3,1.3),'xb_primed':(1.4,1.3),'xb_wetroad':(1.35,1.45),'xb_blackiron':(1.45,1.45),'xb_starlawn':(1.15,1.5),'xb_goldmend':(1.5,1.2),'xb_nightlino':(.95,1.15),'xb_dawnboard':(1.35,1.1)}
    def job(k):
        from PIL import Image,ImageEnhance as IE
        try:
            look(k,*LOOKS[k]());f=f'/tmp/w/bl/tiles/{k}.webp';im=Image.open(f).convert('RGB');a,b=POP[k];w,h=im.size;im.paste(IE.Color(im.crop((0,0,w//2,h))).enhance(a),(0,0));im.paste(IE.Color(im.crop((w//2,0,w,h))).enhance(b),(w//2,0));im.save(f,quality=90,method=6);print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
