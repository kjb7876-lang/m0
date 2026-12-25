# 맘몬 두 지역 바닥 그림(투명 판): 여우 얼굴 동전 문장 · 갈래가 한 점으로 모이는 문양 · 흩어진 지폐 · 튄 동전 · 스며든 서리 · 칼날 자국 · 눈에 덮인 담요 · 눈밭의 동전 · 맞잡은 손
from d_p1 import *
GO1,GO2,GO3=0xc49c54,0xe4c47e,0x6a5026
def fox(p,x,y,s,c,al=1.,a=0,eye=None):
    """화면에서 바로 선 여우 얼굴"""
    P=[(-.60,-.72),(-.44,-.06),(-.52,.10),(0,.78),(.52,.10),(.44,-.06),(.60,-.72),(.20,-.34),(-.20,-.34)];p.fill([tuple(np.add(F((u*math.cos(a)-v*math.sin(a))*s,(u*math.sin(a)+v*math.cos(a))*s),(x,y))) for u,v in P],c,al)
    if eye is not None:[p.fill([tuple(np.add(F(u*s,v*s),(x,y))) for u,v in((q*.10,.08),(q*.30,-.06),(q*.34,.02),(q*.16,.14))],eye,al) for q in(-1,1)]
def cn(p,x,y,r,a=0,face=True):
    circ(p,x+r*.16,y+r*.20,r*1.06,0x07080a,.55);circ(p,x,y,r,GO3);circ(p,x,y,r*.90,GO1);circ(p,x,y,r*.74,0xa07c3c)
    if face:fox(p,x,y,r*.62,GO3,1,a)
def seal():
    """금고의 문장: 커다란 동전. 둘레의 작은 동전 스물넷도 모두 같은 면이다"""
    p=Pad(N=1280,seed=441);circ(p,0,0,.965,0x0c0d10,.72);p.ring(.950,.030,GO3);p.ring(.950,.013,GO2);p.ring(.735,.026,GO3);p.ring(.735,.011,GO2)
    for i in range(24):a=i*math.pi/12;cn(p,*pol(.842,a),.074)
    circ(p,0,0,.700,0x2a2d33,.95);circ(p,0,0,.560,GO3);circ(p,0,0,.540,0x6f5a36);circ(p,0,0,.470,0x4c3a1e);[p.line([pol(.480,k*math.pi/36),pol(.532,k*math.pi/36)],.009,0x9a8358,.75) for k in range(72)]
    for k in range(8):a=k*math.pi/4+math.pi/8;p.line([pol(.570,a),pol(.692,a)],.020,GO3);p.line([pol(.570,a),pol(.692,a)],.008,GO2)
    fox(p,0,0,.400,0x15120d);fox(p,0,0,.365,GO1);fox(p,0,0,.300,0x9a7638);[p.fill([F(q*.040,.034),F(q*.115,-.026),F(q*.132,.006),F(q*.062,.054)],0x120e0a) for q in(-1,1)];p.line([F(0,.08),F(0,.205)],.010,GO3);p.fill([F(-.030,.205),F(.030,.205),F(0,.250)],0x120e0a);p.wear(.12,.20,9,.02);p.save('mm-seal',.96)
def fork():
    """어느 길을 골라도: 가장자리 열두 갈래가 갈라졌다 만나며 모두 가운데 한 구멍으로 떨어진다"""
    p=Pad(N=1280,seed=442);circ(p,0,0,.955,0x101216,.62);p.ring(.940,.026,GO3);p.ring(.940,.011,GO2)
    def seg(A,B,w=1.):P=[tuple(np.add(np.multiply(A,1-t),np.multiply(B,t))) for t in np.linspace(0,1,6)];p.line(P,.046*w,0x0a0b0d);p.line(P,.030*w,GO3);p.line(P,.014*w,GO2)
    R=((.86,12,0),(.66,12,.5),(.47,6,0),(.28,3,.5));N=[[pol(r,(k+o)*2*math.pi/n+.26) for k in range(n)] for r,n,o in R]
    for k in range(12):seg(N[0][k],N[1][k]);seg(N[0][k],N[1][(k-1)%12])
    for k in range(12):q=min(range(6),key=lambda j:np.hypot(*np.subtract(N[1][k],N[2][j])));seg(N[1][k],N[2][q],1.05)
    for k in range(6):q=min(range(3),key=lambda j:np.hypot(*np.subtract(N[2][k],N[3][j])));seg(N[2][k],N[3][q],1.15)
    for k in range(3):seg(N[3][k],(0,0),1.3)
    for L,r in zip(N,(.040,.030,.038,.046)):[(circ(p,*q,r*1.35,0x0a0b0d),circ(p,*q,r*1.05,GO1),circ(p,*q,r*.55,0x2b2212)) for q in L]
    circ(p,0,0,.170,0x0a0b0d);circ(p,0,0,.150,GO1);circ(p,0,0,.118,0x050506);p.wear(.12,.20,11,.02);p.save('mm-fork',.96)
def notes(name,seed,n):
    """흩어진 지폐: 몇 장은 바닥에 날이 박혀 얇은 그늘을 낸다"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed)
    for i in range(n):
        c=pol(.80*math.sqrt(rs.uniform(.02,1)),rs.uniform(0,6.28));a=rs.uniform(0,6.28);w,h_=.150,.072;b=rs.uniform(-.02,.02);P=[(-w,-h_),(0,-h_+b),(w,-h_),(w,h_),(0,h_+b),(-w,h_)];g=(0x9aa88a,0x86967a,0xaab59a)[i%3];p.fill(rot(P,a,c[0]+.016,c[1]+.020),0x07080a,.6);p.fill(rot(P,a,*c),0x5c6a54);p.fill(rot([(u*.95,v*.90) for u,v in P],a,*c),g);p.line(rot([(u*.84,v*.72) for u,v in P]+[(-w*.84,-h_*.72)],a,*c),.006,0x5f6f58,.9);p.fill(rot([(.040*math.cos(t),.046*math.sin(t)) for t in np.linspace(0,6.28,20)],a,*c),0x6b7a62);fox(p,*c,.026,0x3e4a3a,.9,a-math.pi/4*0);[p.fill(rot([(q*w*.72-.016,-.018),(q*w*.72+.016,-.018),(q*w*.72+.016,.018),(q*w*.72-.016,.018)],a,*c),0x6b7a62,.9) for q in(-1,1)]
    p.save(name,.96)
def coins(name,seed,n,snow=False):
    """튀어 오르다 떨어진 동전들"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed)
    if snow:
        x,y,r,t,R=rad(p,seed);q=R(3,0)
    for i in range(n):c=pol(.84*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28));r_=rs.uniform(.040,.056);cn(p,*c,r_,rs.uniform(0,6.28))
    if snow:   # 눈이 반쯤 덮는다
        m=np.clip((q-.52)/.10,0,1);k=(m*(p.a>.05))[...,None];p.c=(p.c*(1-k)+rgb(0xc2d0e0)*k).astype(np.float32);p.a=(p.a*(1-.45*m)).astype(np.float32)
    p.save(name,.96)
def frost(name,seed):
    """틈에서 번진 서리: 깃털 같은 결정이 바깥으로 뻗는다"""
    p=Pad(N=768,seed=seed);x,y,r,t,R=rad(p,seed);rs=np.random.RandomState(seed);n,n2=R(2.4,0),R(12,2,5);d=r+(n-.5)*.60+(n2-.5)*.16;m=np.clip((.72-d)/.46,0,1);p.c=(rgb(0xb8cee6)*(.80+.30*n2[...,None])).astype(np.float32);p.a=(m**1.2*.66).astype(np.float32)
    for i in range(26):
        a=i*2*math.pi/26+rs.uniform(-.12,.12);L=rs.uniform(.50,.90);P=[pol(.05+L*q,a+.10*math.sin(q*4+i)) for q in np.linspace(0,1,9)];p.line(P,.010,0xe4effa,.75)
        for j in range(2,8):
            for s_ in(-1,1):b=math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0])+s_*.85;l=.11*(1-j/9)*rs.uniform(.7,1.3);p.line([P[j],(P[j][0]+l*math.cos(b),P[j][1]+l*math.sin(b))],.007,0xdce9f6,.65)
    p.a*=np.clip((.985-r)/.10,0,1);p.save(name,.95,84)
def cuts():
    """칼날 지폐가 스치고 간 자리: 한 방향의 깊은 홈들"""
    p=Pad(N=768,seed=447);rs=np.random.RandomState(7)
    for i in range(11):
        v_=-.62+.125*i+rs.uniform(-.03,.03);u0=rs.uniform(-.62,-.15);l=rs.uniform(.42,.95)*math.sqrt(max(.1,1-v_*v_));P=[(u0+l*q,v_+.05*q) for q in np.linspace(0,1,12)];W=[.018*math.sin(math.pi*q**.7) for q in np.linspace(0,1,12)];p.fill([F(u,v+w) for(u,v),w in zip(P,W)]+[F(u,v-w) for(u,v),w in list(zip(P,W))[::-1]],0x08090b,.95);p.line([F(u,v+.020) for u,v in P],.007,0x98a4b4,.8)
    p.save('mm-cuts',.95)
def hands():
    """놓지 않은 손: 눈 위에 남은 큰 손자국과, 그 안에 포개진 작은 손자국"""
    p=Pad(N=1024,seed=448);x,y,r,t,R=rad(p,448);n,n2=R(2.4,0),R(14,2,4);d=r+(n-.5)*.26;p.c=(rgb(0xc4d2e4)*(.86+.20*n2[...,None])).astype(np.float32);p.a=(np.clip((.86-d)/.22,0,1)*.80).astype(np.float32);p.ring(.90,.012,0x8398b2,.7)
    def hd(s,c,al,ox,oy,a):
        T=lambda P:[tuple(np.add(F(*q),(0,0))) for q in rot(P,a,ox,oy,s)]
        p.fill(T([(.26*math.cos(k),.10+.30*math.sin(k)) for k in np.linspace(0,6.28,30,endpoint=False)]),c,al)
        for i,(u,l,b) in enumerate(((-.21,.44,-.16),(-.075,.54,-.05),(.065,.52,.05),(.195,.42,.15))):L=[(u+b*q*.5,-.06-l*q) for q in np.linspace(0,1,8)];p.fill(T([(q[0]-.062*(1-.25*k),q[1]) for q,k in zip(L,np.linspace(0,1,8))]+[(L[-1][0]+.046*math.cos(k),L[-1][1]-.046*math.sin(k)) for k in np.linspace(3.14,0,8)]+[(q[0]+.062*(1-.25*k),q[1]) for q,k in list(zip(L,np.linspace(0,1,8)))[::-1]]),c,al)
        L=[(.22+.24*q,.16-.24*q) for q in np.linspace(0,1,6)];p.fill(T([(q[0]-.045,q[1]-.045) for q in L]+[(q[0]+.045,q[1]+.045) for q in L[::-1]]),c,al)
    hd(1.0,0x7388a4,.95,.012,.030,-.10);hd(.96,0x8fa4be,1,0,0,-.10);hd(.60,0x53688a,.95,.030,.060,.06);hd(.565,0x6a80a0,1,.020,.036,.06);p.save('mm-hands',.95)
def quilt():
    """눈이 쌓인 담요: 기운 조각보 한 자락이 눈 밑으로 사라진다"""
    p=Pad(N=768,seed=449);x,y,r,t,R=rad(p,449);rs=np.random.RandomState(9);n,n2=R(2.4,0),R(12,2,4)
    for i in range(-5,5):
        for j in range(-4,4):c=(0x7a4038,0x8a7458,0x4e5866,0x66503f,0x8c5a48,0x6d7266)[(i*5+j*3)%6];q=[(i*.15,j*.17),((i+1)*.15,j*.17),((i+1)*.15,(j+1)*.17),(i*.15,(j+1)*.17)];q=[F(u+.03*math.sin(v*5),v+.03*math.sin(u*6)) for u,v in q];p.fill(q,c);p.line(q+[q[0]],.007,0xcabfa4,.7)
    p.c*=(.78+.34*n2)[...,None];m=np.clip((r+(n-.5)*.75-.36)/.10,0,1);k=m[...,None];p.c=(p.c*(1-k)+rgb(0xc2d0e2)*(.86+.2*n2[...,None])*k).astype(np.float32);p.a=(np.maximum(p.a,m)*np.clip((.90-r-(n2-.5)*.12)/.16,0,1)).astype(np.float32);p.save('mm-quilt',.95,84)
def planks():
    """산장 마룻바닥(보스 방 15.8×9.4칸): 갈색 널과 진한 이음선. 눈은 몇 덩이로 크게 뭉쳐 널을 덮는다(눈 자리는 비워 밑의 눈밭이 그대로 보인다)"""
    PX=84;WX,WY=15.8,9.4;w,h=int(WX*PX),int(WY*PX);rs=np.random.RandomState(61);X,Y=np.meshgrid((np.arange(w)+.5)/PX,(np.arange(h)+.5)/PX);X=X.astype(np.float32);Y=Y.astype(np.float32)
    N=lambda k,s_,o=4:cv2.resize(fbm(k,s_,o),(w,h),interpolation=cv2.INTER_CUBIC);bw=WY/14;j=np.clip((Y/bw).astype(int),0,13);c=np.zeros((h,w,3),np.float32);dk=np.zeros((h,w),np.float32);PAL=(0x826a48,0x735c3e,0x8d7552,0x675339)
    gr=cv2.resize(fbm(5,162,5),(w*3,h))[:,:w];fine=cv2.resize(np.random.RandomState(7).rand(h,w//24+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)
    for k in range(14):
        cuts_=np.r_[0,np.cumsum(rs.uniform(2.6,4.6,8))-rs.uniform(0,2.4)];b=j==k
        for q in range(len(cuts_)-1):
            m=b&(X>=cuts_[q])&(X<cuts_[q+1])
            if not m.any():continue
            c[m]=np.array(rgb(PAL[rs.randint(4)]),np.float32)*rs.uniform(.86,1.10);dk=np.maximum(dk,np.where(b,np.clip(1-np.abs(X-cuts_[q])/.050,0,1),0))
            for sx in(.16,-.16):
                x0=cuts_[q] + sx if sx>0 else cuts_[q+1]+sx
                for fy in(.28,.72):dk=np.maximum(dk,np.where(b,np.clip(1.4-np.hypot(X-x0,Y-(k+fy)*bw)/.040,0,1)*.9,0))
    e=np.minimum(Y/bw-j,1-(Y/bw-j))*bw;c*=(.80+.26*gr+.20*fine)[...,None];c*=(1+.10*np.clip(1-np.abs(Y/bw-j-.16)/.10,0,1))[...,None];dk=np.maximum(dk,np.clip(1-e/.060,0,1));c=c*(1-.88*dk[...,None])
    # 부서진 끝: 널마다 끝나는 길이가 다르고, 부러진 자리는 결을 따라 뾰족하게 갈라진다
    al=np.ones((h,w),np.float32);rs=np.random.RandomState(83);ys=np.arange(h)
    spl=lambda k,sd:np.interp(ys/PX/bw,np.linspace(0,14,14*9+1),np.random.RandomState(sd).rand(14*9+1)**2.2)*.62+np.interp(ys/PX/bw,np.linspace(0,14,14*26+1),np.random.RandomState(sd+1).rand(14*26+1))*.10
    L_=np.array([.35+1.5*rs.rand()**1.6+(1.6 if rs.rand()<.22 else 0) for _ in range(14)]);R_=np.array([.35+1.5*rs.rand()**1.6+(1.6 if rs.rand()<.22 else 0) for _ in range(14)])
    jr=np.clip((ys/PX/bw).astype(int),0,13);lo=(L_[jr]+spl(0,91))[:,None];hi=(WX-R_[jr]-spl(0,95))[:,None];d_=np.minimum(X-lo,hi-X)
    HO=[(2,10.4,4.2),(3,9.7,2.7),(4,10.6,4.2),(8,3.3,1.4),(9,2.9,2.9),(10,1.0,3.9),(12,8.2,1.8)]
    for q,(k,x0,l) in enumerate(HO):
        s0=(x0-spl(0,101+q))[:,None];s1=(x0+l+spl(0,131+q))[:,None];g=np.where(j==k,np.maximum(s0-X,X-s1),9);d_=np.minimum(d_,g)
    edge=np.minimum(Y,WY-Y);d_=np.minimum(d_,edge-.02);al=np.clip(d_/.022,0,1)
    n2=N(9,164,3);n=N(3,167,3);c*=(.62+.38*np.clip(d_/.16,0,1))[...,None]   # 부러진 끝은 속살이 어둡다
    # 끝과 구멍 둘레, 널 위에 얇게 얹힌 눈: 결을 따라 길게
    st_=np.vstack([cv2.resize(fbm(5,171+k,4,stretch=(1,.12)),(w,h))[k*h//14:(k+1)*h//14] for k in range(14)]);st_=np.vstack([st_,np.repeat(st_[-1:],h-len(st_),0)]);brk=np.clip((N(11,173,2)-.40)/.22,0,1);wd=.16+.62*n;f=np.clip((wd-d_)/wd,0,1)*.60*brk+(st_-.5)*1.15+np.clip(1-e/.10,0,1)*.10;sn=np.clip((f-.36)/.10,0,1)
    sh=np.clip((f-.20)/.14,0,1)*(1-sn);c*=(1-.30*sh)[...,None];c=c*(1-sn[...,None]*.92)+rgb(0xa9bdd6)*(.90+.16*n2[...,None])*sn[...,None]*.92
    a_=al;out=np.dstack([np.clip(c,0,1)*255,a_*255*.97]).astype(np.uint8);Image.fromarray(out).save('/tmp/w/bl/decal/mm-planks.webp',quality=86,method=6);print('mm-planks',w,h,'널',round(float((a_>.5).mean()),2),'눈',round(float((sn>.5).mean()),2))
def gem():
    """황동 길 갈림목: 두 갈래가 겹쳐 찍히던 자리를 덮는 둥근 판. 여우 발자국 하나"""
    p=Pad(N=512,seed=452);circ(p,0,0,.96,0x0a0b0d,.75);circ(p,0,0,.90,GO3);circ(p,0,0,.84,0x8d6c34);circ(p,0,0,.70,0x2a2419);p.ring(.77,.018,GO2);[p.line([pol(.72,k*math.pi/12),pol(.82,k*math.pi/12)],.018,GO3) for k in range(24)];circ(p,*F(0,-.12),.27,GO1);[circ(p,*F(u,v),.115,GO1) for u,v in((-.36,.14),(-.13,.34),(.13,.34),(.36,.14))];p.wear(.12,.20,5,.02);p.save('mm-gem',.96)
ALL=dict(seal=seal,fork=fork,na=lambda:notes('mm-notes-a',443,13),nb=lambda:notes('mm-notes-b',444,7),ca=lambda:coins('mm-coins',445,30),cs=lambda:coins('mm-coinsnow',446,20,True),fa=lambda:frost('mm-frost-a',450),fb=lambda:frost('mm-frost-b',451),cuts=cuts,hands=hands,quilt=quilt,planks=planks,gem=gem)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
