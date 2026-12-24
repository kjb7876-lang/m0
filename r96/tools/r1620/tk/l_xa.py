# R1636 역행 R-01·R-03·R-04 덧구역 아홉 곳의 바닥·벽
from l_ra import *
from l_rd import cobbles
def _yx(): yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;return yy,xx
def ballast(seed,mean):
    """전차대 둘레의 자갈밭: 잘고 모난 철길 자갈, 기름에 젖은 얼룩, 군데군데 침목 토막이 묻혔다"""
    s=cobbles_(seed,(0x5f6864,0x555e5b,0x6b726c,0x4d5553,0x776f62),mean,n=820,base=0x23282a,gap=.018)
    s.dirt(.42,2.2,3,0x15191b,lo=.52,hi=.86);s.dirt(.22,5,9,0x5b4632,lo=.60,hi=.92);return s.finish(mean=mean,ao=.9,edge=.35)
def cobbles_(seed,pal,mean,n,base,gap):
    from scipy.spatial import cKDTree
    s=Surf(base,seed);rs=s.rs;m=S//2;yy,xx=np.mgrid[0:m,0:m].astype(np.float32);G=np.stack([xx,yy],-1).reshape(-1,2)*(T/m);P=rs.uniform(0,T,(n,2))
    for _ in range(2):
        _,i=cKDTree(P,boxsize=T).query(G);D=(G-P[i]+T/2)%T-T/2;c=np.bincount(i,minlength=n)+1e-6;P=(P+np.stack([np.bincount(i,D[:,k],n)/c for k in(0,1)],-1)*.7)%T
    G2=(G+np.stack([fbm(22,seed+k,3,n=m).ravel()-.5 for k in(1,2)],-1)*.035)%T;d,i=cKDTree(P,boxsize=T).query(G2,k=2);e=(d[:,1]-d[:,0])/2;up=lambda a:cv2.resize(a.reshape(m,m).astype(np.float32),(S,S),interpolation=cv2.INTER_LINEAR)
    E=up(e);col=np.array([rgb(int(rs.choice(pal)))*(1+rs.uniform(-.14,.14)) for _ in range(n)],np.float32)[i[:,0]];col=np.stack([up(col[:,k]) for k in range(3)],-1);a=np.clip((E-gap)/.010,0,1);dome=np.clip((E-gap)/.05,0,1);s.c=s.c*(1-a[...,None])+col*a[...,None];s.h+=.018*dome*(2-dome);return s
def roundhouse(seed,mean):
    """원형 차고 벽: 그을린 벽돌, 기관차 칸마다 둥근 아치, 굳게 닫힌 청록 널문. 문 위로 번진 그을음"""
    s=Surf(0x3a2c27,seed,wall=True);rs=s.rs;h=.15;w=.375
    for j in range(31):
        for i in range(-1,13): x=i*w+(w/2 if j%2 else 0);s.add(s.mask(s.rect(x+.010,j*h+.010,x+w-.010,(j+1)*h-.010)),rgb((0x6e4438,0x633c32,0x784c3e,0x5a3a33)[int(rs.randint(4))])*(1+rs.uniform(-.07,.07)),.010,.015)
    s.tone(.94+.12*fbm(5,seed+1,4));a=np.linspace(0,np.pi,24)
    for cx in(T/4,3*T/4):
        out=[(cx-.92,0),(cx+.92,0)]+[(cx+.92*math.cos(t),1.42+.92*math.sin(t)) for t in a];inn=[(cx-.76,0),(cx+.76,0)]+[(cx+.76*math.cos(t),1.42+.76*math.sin(t)) for t in a]
        s.add(s.mask(out),0x8a7d6c,.040,.03);s.add(s.mask(inn),0x16191a,-.060,.05)
        for q in range(8):                                                                       # 널문 두 짝
            x0=cx-.74+q*.185;x1=x0+.172;top=1.42+math.sqrt(max(0,.74**2-(x0+.086-cx)**2));s.add(s.mask(s.rect(x0+.004,.03,x1,top)),rgb((0x33524d,0x2d4a46,0x3a5b55)[q%3])*(1+rs.uniform(-.06,.06)),.020,.012)
        for y in(.42,1.30): s.box(cx-.74,y,cx-.03,y+.09,0x24302e,.030,.02);s.box(cx+.03,y,cx+.74,y+.09,0x24302e,.030,.02)
        for k in range(9): t=np.pi*k/8;s.line([(cx+.78*math.cos(t),1.42+.78*math.sin(t)),(cx+.90*math.cos(t),1.42+.90*math.sin(t))],.018,0x4a4038,-.01,.8)
    s.box(0,2.62,T,2.82,0x6f6558,.050,.04);s.box(0,2.82,T,T,0x453630,.02,.02);yy,xx=_yx();Y=T-yy
    for cx in(T/4,3*T/4): m=np.exp(-((xx-cx)/.62)**2)*np.clip((Y-2.0)/.5,0,1)*np.clip((3.3-Y)/.9,0,1)*(.45+.55*fbm(7,seed+4,4))*.62;s.c=s.c*(1-m[...,None])+rgb(0x141312)*m[...,None]
    s.dirt(.28,2.4,3,0x1c1a18,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def sheetroad(seed,mean):
    """도화지 길: 네 칸짜리 거친 도화지를 겹쳐 깔았다. 연필로 그은 옅은 발자국 테와 접힌 귀퉁이"""
    s=Surf(0x9a9383,seed);rs=s.rs;H_=[(0,0,2.55,2.35),(2.30,0,T,1.95),(0,2.20,1.95,T),(1.80,1.85,T,T)]
    for k,(x0,y0,x1,y1) in enumerate(H_): s.add(s.mask(s.rect(x0+.01,y0+.01,x1-.01,y1-.01)),rgb((0xd8d2c1,0xd1cab8,0xdcd6c6,0xcdc6b4)[k]),0,.02,1);s.add(s.mask(s.rect(x0+.01,y0+.01,x1-.01,y1-.01)),None,.010,.02)
    n=fbm(90,seed+1,3);s.tone(.955+.075*n);s.tone(.95+.08*fbm(4,seed+2,4));PEN=0x5d5a55
    def foot(x,y,a,z=1.0,al=.55):
        ca,sa=math.cos(a),math.sin(a);R=lambda p,q:(x+(p*ca-q*sa)*z,y+(p*sa+q*ca)*z);t=np.linspace(0,2*np.pi,40);r=lambda v:.105*(1+.18*math.cos(v))-.025*math.exp(-((math.cos(v)+.15)/.35)**2)
        s.line([R(.30*math.cos(v),r(v)*math.sin(v)) for v in t],.013,PEN,0,al);s.line([R(.29*math.cos(v)+.012,r(v)*1.05*math.sin(v)-.010) for v in t],.007,PEN,0,al*.6)
    for x,y,a in((.75,.70,.5),(1.35,1.35,.7),(3.3,.8,2.2),(2.9,1.4,2.0),(.9,3.2,-.6),(3.1,3.5,1.1),(3.7,2.75,1.3)): foot(x,y,a)
    for _ in range(9): x,y=rs.uniform(.3,T-.9),rs.uniform(.3,T-.3);l=rs.uniform(.25,.6);s.line([(x,y),(x+l*.5,y+rs.uniform(-.05,.05)),(x+l,y+rs.uniform(-.08,.08))],.008,PEN,0,.35)
    s.dirt(.16,3,3,0x6b6353,lo=.55,hi=.95);return s.finish(mean=mean,ao=.6,edge=.35)
def canvasback(seed,mean):
    """캔버스 뒷면을 이어 세운 벽: 생천, 나무 틀과 가운데 버팀대, 모서리 쐐기, 접어 박은 못자국, 앞면 물감이 배어 나온 얼룩"""
    s=Surf(0x3a2f26,seed,wall=True);rs=s.rs;P=((.03,1.47,3.02),(1.53,2.67,2.72),(2.73,T-.03,2.92));w=.15
    for k,(x0,x1,H) in enumerate(P):
        s.box(x0,.05,x1,H,(0xa3957a,0x988a70,0xab9d82)[k],.010,.02);a=(x0+x1)/2
        for r in((x0,.05,x1,.05+w),(x0,H-w,x1,H),(x0,.05,x0+w,H),(x1-w,.05,x1,H),(a-w/2,.05,a+w/2,H),(x0,H*.52,x1,H*.52+w)): s.box(*r,rgb((0x8a6642,0x7d5b3a,0x94704a)[int(rs.randint(3))])*(1+rs.uniform(-.05,.05)),.045,.03)
        for cx,cy in((x0+w,.05+w),(x1-w,.05+w),(x0+w,H-w),(x1-w,H-w)): s.disc(cx,cy,.030,0x5a4028,.012,.01)
        for y in np.arange(.28,H-.2,.24):
            for x in(x0+.035,x1-.035): s.disc(x,y,.014,0x4a4440,.010,.01)
    g=fbm(120,seed+5,2,(1,2));s.tone(.95+.08*g)
    for x,y,r,c in((.52,2.2,.26,0x3d8f86),(2.35,.95,.22,0x3d8f86),(3.25,2.1,.30,0x7b4a44),(4.05,.95,.20,0x3f5f86)): s.stain(x,y,r,c,.34,seed=int(x*10))
    for x0,l in((.60,.50),(2.32,.34)): s.line([(x0,2.05 if x0<1 else .85),(x0+.01,(2.05 if x0<1 else .85)-l)],.040,0x3d8f86,.006,.6)
    s.dirt(.24,2.6,3,0x2f281f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def gardenbrick(seed,mean):
    """온실 바닥: 둘씩 짝지어 돌려 깐 붉은 벽돌, 틈마다 이끼와 흙"""
    s=Surf(0x3d4430,seed);rs=s.rs;q=.5625;n=8
    for j in range(n):
        for i in range(n):
            for k in(0,1):
                r=(i*q,j*q+k*q/2,(i+1)*q,j*q+(k+1)*q/2) if (i+j)%2 else (i*q+k*q/2,j*q,i*q+(k+1)*q/2,(j+1)*q);s.add(s.mask(s.rect(r[0]+.016,r[1]+.016,r[2]-.016,r[3]-.016)),rgb((0x8a5a45,0x7d5140,0x96664e,0x74503f)[int(rs.randint(4))])*(1+rs.uniform(-.06,.06)),.018,.03)
    m=np.clip((fbm(7,seed+3,5)-.56)/.12,0,1)*np.clip((fbm(40,seed+4,3)-.30)/.3,0,1)*.80;s.c=s.c*(1-m[...,None])+rgb(0x5a6b3e)*m[...,None];s.tone(.94+.12*fbm(4,seed+1,4));s.dirt(.24,3,6,0x2c2a22,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def glasswall(seed,mean):
    """온실 벽: 벽돌 허리벽 위로 흰 쇠창살과 흐린 유리. 유리 너머로 비치는 잎, 성에 낀 칸, 깨져 어두운 칸"""
    s=Surf(0x6f8a86,seed,wall=True);rs=s.rs;h=.14;w=.375
    for j in range(5):
        for i in range(-1,13): x=i*w+(w/2 if j%2 else 0);s.add(s.mask(s.rect(x+.010,j*h+.010,x+w-.010,(j+1)*h-.010)),rgb((0x7b5243,0x6f4a3d,0x855b4a)[int(rs.randint(3))])*(1+rs.uniform(-.06,.06)),.012,.02)
    s.box(0,.70,T,.82,0xc6c8bc,.045,.03);p=T/6;R=((.86,1.62),(1.70,2.46),(2.54,3.10))
    for i in range(6):
        for j,(y0,y1) in enumerate(R):
            k=rs.randint(10);x0,x1=i*p+.045,(i+1)*p-.045;c=(0x7f9c96,0x8aa8a0,0x748f8c)[int(rs.randint(3))];s.add(s.mask(s.rect(x0,y0,x1,y1)),rgb(c)*(1+rs.uniform(-.05,.05)),-.02,.02)
            if k<4:                                                                                  # 잎 그림자
                for _ in range(5):
                    a=rs.uniform(x0+.1,x1-.1);b=rs.uniform(y0+.05,y0+.35);t=rs.uniform(1.0,2.1);l=rs.uniform(.20,.42);s.line([(a,b),(min(x1-.03,max(x0+.03,a+l*.5*math.cos(t))),min(y1-.03,b+l*.55*math.sin(t))),(min(x1-.03,max(x0+.03,a+l*math.cos(t))),min(y1-.03,b+l*math.sin(t)))],.055,0x486352,0,.55)
            elif k==4: q=[(x0,y0),(x1,y0),(x1,y0+.30),(x0+.42,y0+.18),(x0+.30,y1-.12),(x0,y1-.30)];s.add(s.mask(q),0x10181a,-.015,.01)
            elif k>7: s.stain((x0+x1)/2,y1-.1,.36,0xc9d8d6,.55,seed=i*7+j)
            s.line([(x0+.06,y1-.10),(x0+.26,y1-.34)],.030,0xc4d6d2,0,.35)
    for i in range(7): x=i*p;s.box(max(0,x-.042),.80,min(T,x+.042),T,0xc2c5b8,.050,.03)
    for y in(1.62,2.46): s.box(0,y,T,y+.08,0xb9bcb0,.045,.03)
    s.box(0,3.02,T,3.14,0xc6c8bc,.055,.03);k=np.clip((fbm(18,seed+7,5,(1,3))-.64)/.05,0,1);yy,xx=_yx();k*=np.clip((T-yy-.8)*4,0,1);s.c=s.c*(1-k[...,None]*.55)+rgb(0x6a4a34)*k[...,None]*.55;s.dirt(.18,2.6,3,0x2c3630,lo=.52,hi=.95);return s.finish(mean=mean,ao=.7)
def ballmarble(seed,mean):
    """무너진 관람석의 무대 바닥: 상아빛과 먹빛 대리석 바둑판, 닳은 광택과 실금"""
    s=Surf(0x4a463f,seed);s.grid(T/4,pal=(0xb9ae98,0x39343a),gap=.022,dh=.008,bevel=.02,var=.03,chk=True,grout=.5)
    v=np.abs(fbm(5,seed+3,5)-.5);m=np.clip(1-v/.018,0,1)*.32;s.c=s.c*(1-m[...,None])+rgb(0x8a7c70)*m[...,None];s.tone(.95+.09*fbm(4,seed+2,4));s.cracks(3,5,.014,1.6,dark=.4);s.dirt(.24,3,3,0x2b2325,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def velvetbox(seed,mean):
    """무너진 관람석의 벽: 핏빛 벨벳 주름, 금칠 벗겨진 기둥과 아치 띠, 아래는 흠집 난 난간"""
    s=Surf(0x5a2028,seed,wall=True);yy,xx=_yx();Y=T-yy;f=.5+.5*np.sin(xx*2*np.pi/T*18+1.2*np.sin(Y*1.4)+2.0*(fbm(3,seed+1,3)-.5));s.c=(rgb(0x2c0e15)*(1-f[...,None])+rgb(0x86303a)*f[...,None]);s.h+=.05*f
    for i in range(3):                                                                              # 드림천
        x0=i*T/3
        for q in range(5): a=np.linspace(0,1,18);s.line([(x0+T/3*t,2.72-.10*q-(.30+.05*q)*4*t*(1-t)*.62) for t in a],.075,(0x8f3640,0x6a232d)[q%2],.020,.9,.03)
        s.line([(x0+T/3*t,2.24-(.54)*4*t*(1-t)*.62) for t in np.linspace(0,1,18)],.030,0xb08a46,.030,.95,.01)
    s.box(0,0,T,.16,0x33211e,.05,.03);s.box(0,.16,T,.86,0x4a2a24,.045,.03);s.box(0,.84,T,.97,0x9c7a42,.070,.03)
    for i in range(18): x=(i+.5)*T/18;s.box(x-.052,.24,x+.052,.78,0x8c6d3c,.050,.05);s.disc(x,.52,.068,0xa9874c,.060,.05)
    for i in range(3): x=(i+.0)*T/3;[s.box(max(0,q-.13),0,min(T,q+.13),T,0x8a6b3a,.085,.05) for q in(x,x+T if i==0 else x)];[s.box(max(0,q-.18),2.50,min(T,q+.18),2.70,0xa9874c,.100,.04) for q in(x,x+T if i==0 else x)]
    s.box(0,2.86,T,3.02,0x9c7a42,.080,.04);k=np.clip((fbm(15,seed+5,5)-.62)/.05,0,1);gold=np.clip((s.c[...,1]-s.c[...,2]-.10)/.08,0,1)*k;s.c=s.c*(1-gold[...,None]*.7)+rgb(0x3d2c22)*gold[...,None]*.7;s.dirt(.26,2.6,3,0x1d1013,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def greenlino(seed,mean):
    """판결문 서고의 바닥: 짙은 풀빛 리놀륨, 수레바퀴에 닳은 두 줄, 이음 쇠띠"""
    s=Surf(0x3f4f45,seed);s.tone(.93+.13*fbm(70,seed+1,3));s.dirt(.30,26,2,0x5a6b5e,lo=.55,hi=.9);n=fbm(6,seed+3,4);yy,xx=_yx()
    for x in(1.0,3.5): m=np.exp(-((xx-x-.12*np.sin(yy*2*np.pi/T))/.26)**2)*(.45+.55*n)*.42;s.c=s.c*(1-m[...,None])+rgb(0x7d8571)*m[...,None]
    for y in(0,T/2): s.box(0,max(0,y-.030),T,min(T,y+.030),0x7a7050,.010,.02);[s.disc((i+.5)*T/9,y if y else .012,.014,0x3a3528,.004,.01) for i in range(9)]
    s.cracks(2,4,.012,1.2,dark=.45);s.dirt(.24,3,3,0x161d19,lo=.5,hi=.95);return s.finish(mean=mean,ao=.5)
def filewall(seed,mean):
    """판결문 서고의 벽: 바닥부터 서류 서랍과 묶음 선반이 번갈아 찼다. 놋 손잡이, 이름표, 삐져나온 종이"""
    s=Surf(0x2a221c,seed,wall=True);rs=s.rs;n=4;W=T/n
    for i in range(n):
        x0=i*W+.045;x1=(i+1)*W-.045;y=.16
        if i%2==0:                                                                                   # 서랍 칸
            for j in range(8):
                for k in(0,1):
                    a=x0+k*(x1-x0)/2+.012;b=a+(x1-x0)/2-.024;o=rs.rand()<.10;s.box(a,y,b,y+.335,rgb((0x5e4634,0x553f2f,0x684e3a)[int(rs.randint(3))])*(1+rs.uniform(-.06,.06)),.030 if not o else .060,.02);cx=(a+b)/2;s.box(cx-.10,y+.19,cx+.10,y+.275,0xc4b795,.010,.01);s.box(cx-.075,y+.07,cx+.075,y+.115,0xa1834a,.030,.02)
                    if o: s.box(a+.05,y+.30,b-.05,y+.37,0xd2c8ae,.02,.01)
                y+=.355
        else:                                                                                        # 묶음 선반
            for j in range(5):
                s.box(x0,y,x1,y+.56,0x15110f,-.050,.04);x=x0+.02
                while x<x1-.07:
                    w=rs.uniform(.05,.12);h=rs.uniform(.34,.48);t=rs.rand();c=(0xb9ad92,0xa3977d,0xc7bca2,0x5a2f2c,0x3a4742)[int(rs.choice(5,p=(.30,.26,.22,.12,.10)))]
                    if t<.90: s.box(x,y+.02,min(x1-.02,x+w),y+.02+h,rgb(c)*(1+rs.uniform(-.08,.08)),.020,.015);(t<.5) and s.box(x,y+.16,min(x1-.02,x+w),y+.20,0x7a2f2a,.024,.01)
                    x+=w+.008
                s.box(x0-.01,y+.545,x1+.01,y+.60,0x6a4e38,.045,.02);y+=.60
    for i in range(n+1): s.box(max(0,i*W-.05),0,min(T,i*W+.05),T,0x6f523b,.060,.03)
    s.box(0,0,T,.16,0x4a3629,.060,.03);s.box(0,3.02,T,3.20,0x6f523b,.070,.04);s.dirt(.24,2.6,3,0x17120f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def _facets(s,seed,n,pal,stroke=.10,x0=0,y0=0,ledge=0):
    from scipy.spatial import cKDTree
    rs=np.random.RandomState(seed);m=S//2;yy,xx=np.mgrid[0:m,0:m].astype(np.float32)*(T/m);P=rs.uniform(0,T,(n,2));ang=rs.uniform(0,np.pi,n);G=np.stack([xx,yy],-1).reshape(-1,2)
    d,i=cKDTree(P,boxsize=T).query(G,k=2);e=((d[:,1]-d[:,0])/2).reshape(m,m);i0=i[:,0];D=(G-P[i0]+T/2)%T-T/2;a=ang[i0];u=D[:,0]*np.cos(a)+D[:,1]*np.sin(a);v=-D[:,0]*np.sin(a)+D[:,1]*np.cos(a);col=np.array([rgb(int(rs.choice(pal)))*(1+rs.uniform(-.10,.10)) for _ in range(n)],np.float32)[i0]
    st=np.sin(v*46+3.0*np.sin(u*2.2+a*5))*.5+.5;g=np.clip(.5+u*.55,0,1);k=(.80+.34*g)*(1-stroke/2+stroke*st);c=(col*k[:,None]).reshape(m,m,3);up=lambda q:cv2.resize(q.astype(np.float32),(S,S),interpolation=cv2.INTER_LINEAR);return up(c),up(e),up((u*np.array([rs.uniform(-1,1) for _ in range(n)])[i0]).reshape(m,m))
def bluefloor(seed,mean):
    """푸른 물감으로 칠한 골목 바닥: 크고 작은 면이 어긋나게 맞물리고 면마다 붓결 방향이 다르다"""
    s=Surf(0x2a4a86,seed);c,e,t=_facets(s,seed,34,(0x3f68ac,0x355a9c,0x4f7cbc,0x2b4a86,0x6a94c8,0x7ea4cc),.16);s.c=c;k=np.clip(1-e/.016,0,1);s.c=s.c*(1-k[...,None]*.8)+rgb(0x142448)*k[...,None]*.8;s.h+=.012*np.clip(e/.03,0,1)+.010*t;s.tone(.93+.13*fbm(4,seed+2,4));s.dirt(.22,3,3,0x101c38,lo=.52,hi=.95);return s.finish(mean=mean,ao=.6,sat=1.15)
def bluewall(seed,mean):
    """푸른 골목의 벽: 한 집의 앞면과 옆면이 한 화폭에 조각조각 붙었다. 창이 면마다 어긋나 기울었다"""
    s=Surf(0x2a4a86,seed,wall=True);rs=s.rs;c,e,t=_facets(s,seed+3,15,(0x44679f,0x39588e,0x5a82b4,0x2c4577,0x7d9cc0,0x52779f),.12);s.c=c;k=np.clip(1-e/.020,0,1);s.c=s.c*(1-k[...,None]*.85)+rgb(0x101c3a)*k[...,None]*.85;s.h+=.030*t+.02*np.clip(e/.05,0,1)
    for cx,cy,a,w,h in((.72,1.45,.10,.36,.56),(1.95,1.80,-.13,.42,.44),(3.05,1.35,.16,.32,.66),(3.95,1.95,-.08,.34,.46)):
        ca,sa=math.cos(a),math.sin(a);R=lambda p,q:(cx+p*ca-q*sa,cy+p*sa+q*ca);Q=lambda w,h:[R(-w,-h),R(w,-h),R(w*.92,h),R(-w,h*.94)];s.add(s.mask(Q(w/2+.07,h/2+.07)),0xa9c0d6,.030,.03);s.add(s.mask(Q(w/2,h/2)),0x0d1730,-.045,.03);s.line([R(0,-h/2),R(-.01,h/2)],.035,0x8fa9c6,.03);s.line([R(-w/2,.02),R(w/2,-.02)],.035,0x8fa9c6,.03)
    for x,l in((1.35,1.1),(2.62,.7),(4.25,.9)): s.line([(x,3.1),(x+.02,3.1-l*.6),(x,3.1-l)],.050,0x8fb0d8,.010,.7)
    s.box(0,0,T,.18,0x1a2a50,.04,.03);s.dirt(.22,2.6,3,0x0d1730,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7,sat=1.15)
def genko(seed,mean):
    """원고지 바닥: 붉은 칸이 줄지어 가고 줄 사이에 덧줄 칸이 있다. 옅게 비치는 뒷장 글씨, 지우개 자국"""
    s=Surf(0xd6cdb8,seed);rs=s.rs;s.tone(.96+.07*fbm(80,seed+1,3));s.tone(.95+.08*fbm(4,seed+2,4));q=T/6;R=0xa8332c;p=q*.80
    for j in range(6):
        y0=j*q+.03;y1=y0+p
        s.line([(0,y0),(T,y0)],.026,R,0,.80);s.line([(0,y1),(T,y1)],.026,R,0,.80);s.line([(0,y1+(q-p)*.94),(T,y1+(q-p)*.94)],.010,R,0,.45)
        for i in range(7): x=i*T/6;s.line([(x,y0),(x,y1)],.022,R,0,.74)
        for i in range(6):
            if rs.rand()<.20:                                                                        # 뒷장에서 비친 글자
                cx,cy=(i+.5)*T/6,(y0+y1)/2
                for _ in range(4): a=rs.uniform(-.2,.2);b=rs.uniform(-.2,.2);v=rs.rand()<.5;l=rs.uniform(.12,.26);s.line([(cx+a-(l/2)*v,cy+b-(l/2)*(1-v)),(cx+a+(l/2)*v,cy+b+(l/2)*(1-v))],.040,0x7f786e,0,.30)
    for x,y in((1.6,2.3),(3.5,.9)): s.stain(x,y,.34,0xe2dccb,.55,seed=int(x*9))
    s.dirt(.18,3,3,0x7a6c58,lo=.55,hi=.95);return s.finish(mean=mean,ao=.4,edge=.2)
def inkwall(seed,mean):
    """원고 광장의 벽: 낡은 종이 회벽 위로 먹물이 위에서부터 흘러내렸다. 굵기도 길이도 제각각, 아래에는 고인 자국"""
    s=Surf(0xc4b9a2,seed,wall=True);rs=s.rs;s.tone(.94+.10*fbm(24,seed+1,4));s.tone(.95+.08*fbm(4,seed+2,4));yy,xx=_yx();Y=T-yy
    for x in(1.5,3.0): s.box(x-.010,0,x+.010,T,0x8d8069,-.006,.01)
    top=2.35+.55*fbm(9,seed+3,5,(1,1))[S//2][None,:];m=np.clip((Y-top)/.03,0,1);s.c=s.c*(1-m[...,None]*.96)+rgb(0x17151c)*m[...,None]*.96
    for i in range(34):
        x=rs.uniform(0,T);l=rs.uniform(.15,1.0)**1.0*rs.choice((.6,1.0,1.9));w=rs.uniform(.020,.085);y0=2.75;y1=max(.32,y0-.35-l)
        for d in(-T,0,T):
            if -.2<x+d<T+.2: s.line([(x+d,y0),(x+d+rs.uniform(-.015,.015),(y0+y1)/2),(x+d,y1)],w,0x17151c,.008,.95);s.disc(x+d,y1,w*.80,0x17151c,.012,.02,.95)
    b=.20+.20*fbm(8,seed+6,4)[S//3][None,:];m=np.clip((b-Y)/.03,0,1);s.c=s.c*(1-m[...,None]*.94)+rgb(0x17151c)*m[...,None]*.94;s.box(0,2.98,T,3.12,0x5c5042,.045,.03);s.dirt(.18,2.6,3,0x5a4c3c,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def forgeplate(seed,mean):
    """검은 공방의 바닥: 무늬 철판을 못 박아 이었다. 쇳가루와 그을음, 판 틈으로 새는 붉은 열기"""
    s=Surf(0x2a2624,seed);rs=s.rs;q=T/2
    for j in range(2):
        for i in range(2):
            x0,y0=i*q+.030,j*q+.030;x1,y1=x0+q-.060,y0+q-.060;s.box(x0,y0,x1,y1,rgb((0x565454,0x4e4c4d,0x5d5a58)[(i+2*j)%3]),.020,.03)
            for a in range(9):
                for b in range(9):
                    cx,cy=x0+.20+a*(q-.46)/8,y0+.20+b*(q-.46)/8;v=(a+b)%2;s.line([(cx-.055*(1-v),cy-.055*v),(cx+.055*(1-v),cy+.055*v)],.034,None,.010,1,.012)
            for cx,cy in((x0+.09,y0+.09),(x1-.09,y0+.09),(x0+.09,y1-.09),(x1-.09,y1-.09),((x0+x1)/2,y0+.09),((x0+x1)/2,y1-.09)): s.disc(cx,cy,.045,0x7a736a,.016,.03)
    yy,xx=_yx();g=np.minimum(np.abs(((xx+q/2)%q)-q/2),np.abs(((yy+q/2)%q)-q/2));m=np.clip(1-g/.028,0,1)*np.clip((fbm(5,seed+8,3)-.48)/.2,0,1);s.c=s.c*(1-m[...,None])+rgb(0xd8641e)*m[...,None]
    s.dirt(.34,3,3,0x6b3d26,lo=.55,hi=.95);s.dirt(.42,2.4,7,0x121011,lo=.50,hi=.90);return s.finish(mean=mean,ao=.9,edge=.6)
def firebrick(seed,mean):
    """검은 공방의 벽: 그을린 내화벽돌, 붉게 달아 갈라진 줄눈, 쇠띠와 큰 못"""
    s=Surf(0x1c1817,seed,wall=True);rs=s.rs;h=.25;w=.5625;yy,xx=_yx();Y=T-yy;hot=np.clip((fbm(4,seed+9,4)-.56)/.16,0,1)*np.clip((2.5-Y)/.8,0,1);s.c=s.c*(1-hot[...,None])+(rgb(0xb23c10)*(1-hot[...,None]*.5)+rgb(0xf08a2c)*hot[...,None]*.5)*hot[...,None]
    for j in range(19):
        for i in range(-1,9):
            x=i*w+(w/2 if j%2 else 0);g=.014+.010*rs.rand();cx=int(np.clip((x+w/2)/T*S,0,S-1));cy=int(np.clip((T-(j+.5)*h)/T*S,0,S-1));t=hot[cy,cx];c=rgb((0x4c413c,0x443a37,0x564842,0x3b3332)[int(rs.randint(4))])*(1+rs.uniform(-.08,.08));s.add(s.mask(s.rect(x+g,j*h+g,x+w-g,(j+1)*h-g)),c*(1-t*.25)+rgb(0x7c3018)*t*.35,.028,.03)
    for y in(.18,2.62): s.box(0,y,T,y+.20,0x34312f,.060,.03);[s.disc((i+.5)*T/8,y+.10,.050,0x6d655c,.075,.03) for i in range(8)]
    s.dirt(.30,2.2,3,0x0e0c0c,lo=.48,hi=.92);return s.finish(mean=mean,ao=.8,sat=1.1)
def yardcement(seed,mean):
    """옛집 마당: 손으로 바른 시멘트, 비질 자국, 땜질한 네모, 틈에 난 풀"""
    s=Surf(0x9a9486,seed);rs=s.rs;s.tone(.95+.09*fbm(60,seed+1,3));s.tone(.93+.12*fbm(4,seed+2,5));yy,xx=_yx();b=np.sin((yy+.35*np.sin(xx*1.4))*2*np.pi/.055+4*fbm(6,seed+3,3));s.tone(1+.025*b)
    s.box(2.55,.55,3.75,1.62,0xa9a292,.006,.02);s.box(.35,2.75,1.35,3.55,0x8c8678,-.004,.02)
    for a in(T/2,): s.line([(a+.01*k%2,k*T/8) for k in range(9)],.026,0x5a564a,-.010);s.line([(k*T/8,a) for k in range(9)],.026,0x5a564a,-.010)
    s.cracks(3,6,.014,1.7,dark=.45)
    for _ in range(30):
        t=rs.uniform(0,T);x,y=(T/2+rs.uniform(-.03,.03),t) if rs.rand()<.5 else (t,T/2+rs.uniform(-.03,.03))
        for q in range(4): a=rs.uniform(0,6.3);l=rs.uniform(.05,.11);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.016,(0x6d7d42,0x596a38,0x84914e)[int(rs.randint(3))],.006,.9)
    s.dirt(.20,3,3,0x5a5446,lo=.55,hi=.95);return s.finish(mean=mean,ao=.55)
def homewall(seed,mean):
    """옛집 담장과 벽: 아래는 바랜 옥빛 칠, 위는 크림빛 회벽, 담 위에는 붉은 기와 한 줄. 빗물 자국과 아이의 낙서"""
    s=Surf(0xc9bd9e,seed,wall=True);rs=s.rs;s.tone(.95+.09*fbm(22,seed+1,4));s.box(0,0,T,1.18,0x7fa394,.004,.02);s.box(0,1.15,T,1.20,0x5d7c70,.006,.01);k=np.clip((fbm(9,seed+5,5)-.64)/.04,0,1);yy,xx=_yx();Y=T-yy;k*=np.clip((1.18-Y)*20,0,1);s.c=s.c*(1-k[...,None]*.85)+rgb(0xa79f8b)*k[...,None]*.85;s.h-=k*.006
    s.box(0,0,T,.16,0x7c776a,.030,.03);PEN=0x7a5a48                                                    # 낙서: 집, 해, 둥근 그릇
    L=lambda pts,c=PEN:s.line(pts,.020,c,0,.60)
    L([(.62,1.42),(.62,1.72),(.80,1.90),(.98,1.72),(.98,1.42),(.62,1.42)]);L([(.76,1.42),(.76,1.58),(.86,1.58),(.86,1.42)]);t=np.linspace(0,2*np.pi,18);L([(1.32+.10*math.cos(a),1.86+.10*math.sin(a)) for a in t],0xa8663a);[L([(1.32+.14*math.cos(a),1.86+.14*math.sin(a)),(1.32+.20*math.cos(a),1.86+.20*math.sin(a))],0xa8663a) for a in np.linspace(0,2*np.pi,8,endpoint=False)]
    L([(3.02+.17*math.cos(a),1.56+.13*math.sin(a)) for a in np.linspace(np.pi,2*np.pi,12)]+[(3.02-.17,1.56)],0x5a6f86)
    s.box(0,2.60,T,2.70,0x8a7f68,.035,.03);n=15;w=T/n
    for i in range(n): x=(i+.5)*w;s.box(x-w*.47,2.70,x+w*.47,3.12,rgb((0x96523c,0x8a4a37,0xa05b43)[i%3])*(1+rs.uniform(-.05,.05)),.050,.10);s.disc(x,2.74,w*.36,0x7c4030,.075,.05,1,ry=.07)
    for x,l in((.35,1.0),(1.9,.6),(2.5,1.3),(4.1,.8)): g=np.exp(-((xx-x)/.09)**2)*np.clip((Y-(2.6-l))/.4,0,1)*np.clip((2.62-Y)/.05,0,1)*.26;s.c=s.c*(1-g[...,None])+rgb(0x5e5646)*g[...,None]
    s.cracks(2,6,.012,1.2,dark=.5);s.dirt(.16,2.6,3,0x5a5040,lo=.52,hi=.95);return s.finish(mean=mean,ao=.6)
def flat8(f,k=.85,rounds=3):
    """구름 얼룩 없애기: 8칸으로 나눈 밝기가 고르게(이어 붙는 그림이라 감아서 흐린 밝기로 나눈다)"""
    from PIL import Image
    p=f'/tmp/w/bl/tiles/{f}.webp';im=np.asarray(Image.open(p).convert('RGB')).astype('f4').copy();o=im[:,:1024]
    for _ in range(rounds):
        L=o@np.array([.299,.587,.114],'f4');b=cv2.GaussianBlur(np.tile(L,(3,3)),(0,0),46)[1024:2048,1024:2048];o=o*((b.mean()/b)**k)[...,None]
    if f=='blackforge': o=o*(86/float((o@np.array([.299,.587,.114],'f4')).mean()))
    im[:,:1024]=np.clip(o,0,255);Image.fromarray(im.astype(np.uint8)).save(p,quality=92,method=6)
FLAT=('turntable','bluefacets','blackforge')
LOOKS={
 'turntable':lambda:(even(ballast(6361,84)),roundhouse(6362,122)),
 'paperroad':lambda:(even(sheetroad(6363,122)),canvasback(6364,136)),
 'springglass':lambda:(even(gardenbrick(6365,92)),glasswall(6366,146)),
 'fallenbox':lambda:(even(ballmarble(6367,96)),velvetbox(6368,118)),
 'verdictfiles':lambda:(even(greenlino(6369,84)),filewall(6370,122)),
 'bluefacets':lambda:(even(bluefloor(6371,100)),bluewall(6372,124)),
 'genkoplaza':lambda:(even(genko(6373,132)),inkwall(6374,142)),
 'blackforge':lambda:(even(forgeplate(6375,78)),firebrick(6376,104)),
 'oldhomeyard':lambda:(even(yardcement(6377,112)),homewall(6378,152)),
}
if __name__=='__main__':
    import multiprocessing as mp,time
    want=sys.argv[1:] or list(LOOKS)
    def job(k): t=time.time();look(k,*LOOKS[k]());print(k,round(time.time()-t,1),flush=True)
    for i in range(0,len(want),2):
        ps=[mp.Process(target=job,args=(k,)) for k in want[i:i+2]];[p.start() for p in ps];[p.join() for p in ps]
    [flat8(k) for k in want if k in FLAT]
    sheet([k for k in LOOKS if __import__('os').path.exists(f'/tmp/w/bl/tiles/{k}.webp')],'/tmp/w/out/tkxa.jpg',cols=3,w=640,h=370)
