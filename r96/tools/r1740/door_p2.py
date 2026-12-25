# 2부 문 열: 얽힌 폐허 문 · 여섯 뿔 금문 · 그을린 호텔 문 · 붉은 막 · 주방 여닫이문 · 티 없는 흰 문 · 테이프로 막은 문 · 인장 수문 · 관찰실 미닫이 · 예배당 나무문
from door_p3 import *
def m09():
    """얽힌 폐허: 왼 짝은 호텔 문과 예배당 문, 오른 짝은 수술실 문과 서버 문을 전선으로 묶었다"""
    s=Surf(0x15181d,801,wall=True);rs=np.random.RandomState(3);q=(.05,1.14,2.25,3.36,T-.05);h_=H-.05
    s.box(q[0],.06,q[1]-.02,h_,0x6a3a34,.03,.03);[s.box(q[0]+.14,a,q[1]-.16,b,0x54291f,-.01,.03) for a,b in((.24,.98),(1.16,h_-.20))];s.disc(q[1]-.14,1.08,.055,0xc79a4c,.06,.05);s.box(q[0]+.36,1.80,q[0]+.72,2.02,0xc79a4c,.02,.02)
    planks(s,q[1]+.02,q[2]-.03,.06,h_,3,0x5f5a52,rs);s.line([(1.70,1.10),(1.70,2.25)],.12,0x1a1a1e,.03);s.line([(1.70,1.12),(1.70,2.23)],.075,0xb09a6a,.03);s.line([(1.40,1.86),(2.0,1.86)],.12,0x1a1a1e,.03);s.line([(1.42,1.86),(1.98,1.86)],.075,0xb09a6a,.03)
    s.box(q[2]+.03,.06,q[3]-.02,h_,0x86a09d,.03,.02);s.disc(2.80,1.80,.30,0x4c5c5c,.03,.02);s.disc(2.80,1.80,.23,0x18262a,-.03,.02);s.line([(2.68,1.70),(2.86,1.94)],.035,0x51707a,0,.8);s.box(2.42,.92,3.20,1.02,0xb9c8c6,.05,.03);s.box(2.42,.16,3.20,.56,0x708785,.01,.02)
    s.box(q[3]+.02,.06,q[4],h_,0x2d343d,.03,.02)
    for j in range(9):z=.18+j*.265;s.box(3.48,z,T-.17,z+.20,0x434c58,.03,.012);[s.disc(3.58+k*.10,z+.10,.024,int(rs.choice((0x74e6d0,0x74c0ff,0xffa060))),.004,.006) for k in range(3)];s.box(3.92,z+.06,T-.24,z+.14,0x171b20,-.01,.006)
    for y0,a in((.80,.16),(1.34,-.18),(2.06,.12)):P_=[(x,y0+a*math.sin(x*1.5+y0*3)+.05*math.sin(x*4)) for x in np.linspace(0,T,50)];s.line(P_,.15,0x08090b,.06,1,.03);s.line(P_,.10,0x23272e,.05,1,.05);s.line([(x,y+.026) for x,y in P_],.014,0x7f92a4,.004)
    P_=[(0,H)]+[(x,H-.16-.10*abs(math.sin(x*2.7+.4))-.04*math.sin(x*7)) for x in np.linspace(0,T,70)]+[(T,H)];s.add(s.mask(P_),0xc6d0da,.08,.08);P_=[(0,0)]+[(x,.10+.09*abs(math.sin(x*2.1+1))) for x in np.linspace(0,T,60)]+[(T,0)];s.add(s.mask(P_),0xbdc8d2,.10,.07)
    seam(s,w=.04);s.dirt(.18,2.6,4);save(s,'ep1b09',sat=.95,mean=84,con=1.16)
def m08():
    """최상층 금문: 상아빛 두 짝에 걸친 여섯 뿔 별, 전극 여섯"""
    s=Surf(0x2a2620,802,wall=True);leaf(s,0xa39d8e)
    for a in(.05,2.28):
        for r_,c in((.10,0xb08d4c),(.14,0x8c8678),(.30,0xb08d4c),(.33,0x9d9788)):s.box(a+r_,.06+r_,a+2.17-r_,H-.05-r_,c,.012,.02)
    y=H/2+.02;s.disc(M,y,1.10,0x15161b,.03,.02);s.disc(M,y,1.05,0xb08d4c,.03,.03);s.disc(M,y,.97,0x1c1e25,-.01,.02);V=[P(M,y,.86,k*math.pi/3+math.pi/2) for k in range(6)]
    for o in(0,1):t=[V[o],V[o+2],V[o+4]];s.line(t+[t[0]],.11,0x0c0d10,.02,1,.02);s.line(t+[t[0]],.070,0xe0b868,.03,1,.03)
    for v in V:s.disc(*v,.125,0x0c0d10,.03,.02);s.disc(*v,.10,0xb9c2cc,.04,.05);s.disc(*v,.040,0x1a1c22,-.01,.01)
    for k in range(7):a=k*2*math.pi/7+.3;s.line([P(M,y,r_,a+.2*math.sin(r_*9+k)) for r_ in np.linspace(.40,.14,9)],.030,0x7f93b8,.01)
    s.disc(M,y,.16,0x0c0d10,.03,.02);s.disc(M,y,.125,0x9fc0ff,.03,.04)
    for q in(-1,1):s.box(M+q*1.42-.035,.92,M+q*1.42+.035,1.92,0xc79a4c,.08,.04);[s.disc(M+q*1.42,v,.06,0xe0b868,.05,.04) for v in(.92,1.92)]
    seam(s,w=.03);s.dirt(.14,2.6,4);save(s,'ep1b08',sat=1.05,mean=104,con=1.14)
def m07():
    """그을린 호텔 문: 번호가 지워진 황동 판, 불길이 핥고 간 두 짝"""
    s=Surf(0x1c1310,803,wall=True)
    def f(X,d):
        R(s,X,.05,.06,2.21,H-.05,0x6a4030,.03,.03)
        for y0,y1 in((.22,.98),(1.16,H-.22)):
            for x0 in(.20,1.18):R(s,X,x0,y0,x0+.84,y1,0x3f241a,-.02,.03);R(s,X,x0+.07,y0+.07,x0+.77,y1-.07,0x5d3728,.02,.04)
        R(s,X,.92,1.98,1.36,2.22,0xb98f4a,.03,.03);R(s,X,1.00,2.06,1.28,2.14,0x5a4424,-.004,.006);s.disc(X(2.0),1.08,.085,0xc79a4c,.08,.07)
    both(f);x=np.linspace(0,1,s.c.shape[1],dtype=np.float32)[None]*T;y=np.linspace(1,0,s.c.shape[0],dtype=np.float32)[:,None]*H;n=cv2.resize(fbm(2.4,51,6),(s.c.shape[1],s.c.shape[0]));n2=cv2.resize(fbm(18,53,4),(s.c.shape[1],s.c.shape[0]))
    u=np.maximum(np.clip(1.2-np.abs(x-1.0)/(.5+.35*y/H),0,1),np.clip(1.2-np.abs(x-3.9)/(.35+.45*y/H),0,1));k=np.clip(u*1.35+(n-.5)*1.5-.22,0,1);s.c=(s.c*(1-(k*.93)[...,None])+rgb(0x14100e)*(.7+.7*n2)[...,None]*(k*.93)[...,None]).astype(np.float32);e=np.clip(1-np.abs(k-.32)/.08,0,1)*np.clip((n2-.45)*5,0,1);s.c=(s.c+(rgb(0xe8742e)-s.c)*(e*.7)[...,None]).astype(np.float32)
    seam(s,w=.04);s.dirt(.20,2.6,4);save(s,'ep1b07',sat=.86,mean=58,con=1.18)
def m05():
    """붉은 막: 금 끈으로 묶어 양옆으로 걷다 만 휘장, 그 틈의 어둠과 실 다섯 가닥"""
    s=Surf(0x0c0607,804,wall=True);W_=s.c.shape[1];H_=s.c.shape[0];x=np.linspace(0,1,W_,dtype=np.float32)[None]*T;y=np.linspace(1,0,H_,dtype=np.float32)[:,None]*H
    for k in range(5):X=M+(k-2)*.13;s.line([(X,0),(X+.02*math.sin(k),H-.3)],.016,0xd9d0bc,.004)
    for sd in(-1,1):
        U=np.abs(x-M);g=.10+.62*np.exp(-((y-1.02)/.42)**2)+.10*np.clip((1.0-y),0,1);m=((x-M)*sd>=0)&(U>g);t=(U-g)/(T/2-g+1e-3);p=.5+.5*np.sin(t*math.pi*2*6.5+.6*np.sin(y*2.2));c=rgb(0x3e0a10)+(rgb(0xb32e30)-rgb(0x3e0a10))*(p**1.4)[...,None];s.c=np.where(m[...,None],c,s.c).astype(np.float32);s.h=np.where(m,s.h+.06+p*.05,s.h).astype(np.float32)
        e=np.clip(1-np.abs(U-g-.03)/.03,0,1)*((x-M)*sd>=0);s.c=(s.c+(rgb(0xc79a4c)-s.c)*e[...,None]).astype(np.float32);Z=[(M+sd*(.70+u*1.5),1.02+.10*math.sin(u*math.pi)-.02) for u in np.linspace(0,1,20)];s.line(Z,.15,0x2a0c0d,.05,1,.03);s.line(Z,.10,0xc79a4c,.05,1,.05);s.disc(M+sd*2.05,1.02,.12,0xe0b868,.06,.08);s.add(s.mask([(M+sd*2.0,.95),(M+sd*2.12,.95),(M+sd*2.17,.55),(M+sd*1.95,.55)]),0xb0843c,.05,.04)
    s.box(0,H-.36,T,H,0x5a1a16,.10,.05);[s.add(s.mask([(i*T/6,H-.30),((i+1)*T/6,H-.30)]+[((i+1-t)*T/6,H-.34-.20*math.sin(math.pi*t)) for t in np.linspace(0,1,14)]),0x9a262a,.06,.05) for i in range(6)];s.line([(0,H-.06),(T,H-.06)],.05,0xc79a4c,.04);s.line([(0,H-.31),(T,H-.31)],.03,0xc79a4c,.03)
    s.dirt(.16,2.6,4);save(s,'ep1b05',sat=.90,mean=62,con=1.18)
def m04():
    """주방 여닫이문: 강철 두 짝, 둥근 창 너머로 붉은 주름"""
    s=Surf(0x24282a,805,wall=True);leaf(s,0x99a2a4)
    def f(X,d):
        R(s,X,.18,.18,2.06,.86,0x7f898b,.02,.03);[R(s,X,.24,.26+i*.11,2.0,.30+i*.11,0x6a7476,-.004,.008) for i in range(5)]
        s.disc(X(1.13),1.78,.56,0x3a4244,.03,.02);s.disc(X(1.13),1.78,.51,0xbcc6c6,.05,.05);s.disc(X(1.13),1.78,.40,0x3a1615,-.07,.03)
        for j in range(5):yy=1.52+j*.13;L=math.sqrt(max(0,.36**2-(yy-1.78)**2));s.line([(X(1.13-L+2*L*u),yy+.030*math.sin(u*9+j*2)) for u in np.linspace(0,1,18)],.075,0x9a5048,.03,1,.03)
        bolts(s,[P(X(1.13),1.78,.455,k*math.pi/4+.39) for k in range(8)],.030,0x6a7476);R(s,X,1.90,1.02,2.06,1.62,0xc8d0d0,.05,.03)
    both(f)
    for x_,y_,r_ in((.5,.9,.3),(3.4,1.1,.34)):s.stain(x_,y_,r_,0x4a3420,.30,int(x_*9),drip=1)
    seam(s,w=.03);s.dirt(.18,2.6,4,stretch=(.6,1.9));save(s,'ep1b04',sat=1.02,mean=108,con=1.14)
def m03():
    """티 없는 집의 문: 흰 널 두 짝, 가늘게 금 간 거울 하나"""
    s=Surf(0x4c5058,806,wall=True)
    def f(X,d):
        R(s,X,.05,.06,2.21,H-.05,0xc6c4bc,.03,.03)
        for y0,y1 in((.22,.92),):
            for x0 in(.22,1.18):R(s,X,x0,y0,x0+.82,y1,0x9c9a93,-.02,.03);R(s,X,x0+.06,y0+.06,x0+.76,y1-.06,0xbab8b0,.02,.04)
        R(s,X,.22,1.10,2.0,H-.22,0x9c9a93,-.01,.03);R(s,X,.34,1.20,1.88,H-.32,0x8a94a0,.0,.01);R(s,X,.38,1.24,1.84,H-.36,0xaebcc8,.01,.01);s.disc(X(2.10),1.02,.060,0xd7c08a,.07,.05)
    both(f)
    for a in(.0,.18,.36):
        for z in(0,2.28):s.line([(z+.60+a,1.30),(z+1.05+a,2.12)],.030,0xd3dde4,0,.6)
    c=(3.5,1.80)
    for a in np.linspace(0,6.283,8)[:-1]:p2=P(*c,.22,a+.2);p3=P(*c,.44,a+.05);s.line([c,p2,p3],.016,0x23282f,-.006)
    seam(s,w=.025);s.dirt(.08,2.6,4);save(s,'ep1b03',sat=1.0,mean=124,con=1.12)
def m02():
    """테이프로 막은 문: 겹겹이 붙은 고지서와 검은 비닐, 틈으로 새는 아침빛"""
    s=Surf(0x2a2114,807,wall=True);rs=np.random.RandomState(8)
    def f(X,d):
        R(s,X,.05,.06,2.21,H-.05,0x7c6a4a,.03,.03)
        for y0,y1 in((.22,1.0),(1.18,H-.22)):R(s,X,.26,y0,2.0,y1,0x564729,-.02,.03);R(s,X,.34,y0+.08,1.92,y1-.08,0x6f5e40,.02,.04)
        s.disc(X(2.02),1.09,.075,0x9a8a5c,.07,.06)
    both(f);s.add(s.mask([(.5,1.05),(2.05,1.15),(2.12,H-.28),(1.2,H-.16),(.42,H-.30)]),0x17181d,.03,.02);[s.line([(.6+q*.24,H-.34),(.66+q*.23+.05*math.sin(q*2),1.16)],.018,0x474b57,.004,.6) for q in range(6)]
    for a,b in(((.42,H-.42),(.78,H-.10)),((1.95,H-.10),(2.25,H-.40)),((.38,1.22),(.74,.96)),((1.90,.98),(2.22,1.26))):s.line([a,b],.10,0xa89a6e,.01,1,.008)
    for i in range(15):
        x_,y_,a=rs.uniform(2.5,4.2),rs.uniform(.5,2.2),rs.uniform(-.25,.25);w_,h_=rs.uniform(.13,.20),rs.uniform(.16,.24);g=lambda u,v:(x_+u*math.cos(a)-v*math.sin(a),y_+u*math.sin(a)+v*math.cos(a));s.add(s.mask([g(-w_,-h_),g(w_,-h_),g(w_,h_),g(-w_,h_)]),int(rs.choice((0xcabf9f,0xb8ab88,0xc6a08a,0xa9b0a4))),.010,.008);[s.line([g(-w_*.7,h_*(.6-.36*k)),g(w_*(.7-.3*(k%2)),h_*(.6-.36*k))],.018,0x4f4736,0,.8) for k in range(4)]
    s.line([(M,.06),(M,H-.05)],.075,0x14100a,-.02,1);s.line([(M+.004,.10),(M+.004,H-.10)],.030,0xffdf98,.0);s.stain(1.2,.6,.4,0x2e2a18,.4,5,drip=1);s.stain(3.6,.5,.4,0x2e2a18,.36,9,drip=1);s.dirt(.28,2.6,4);save(s,'ep1b02',sat=.92,mean=80,con=1.16)
def m01():
    """인장 수문: 검은 쇠 두 짝에 큰 인장 하나, 둘레에 작은 인장 열둘, 발치에 물마루"""
    s=Surf(0x0f1317,808,wall=True);leaf(s,0x46525e);y=H/2+.10
    for a in(.05,2.28):[s.box(a+.06,z,a+2.11,z+.16,0x35404a,.04,.03) for z in(.50,H-.34)];bolts(s,[(a+.20+i*.29,z+.08) for i in range(7) for z in(.50,H-.34)],.032,0x9fb0bc)
    s.disc(M,y,1.02,0x0a0d11,.04,.02);s.disc(M,y,.97,0x9a7d42,.05,.04);s.disc(M,y,.70,0x141a20,-.02,.02)
    for k in range(12):c=P(M,y,.835,k*math.pi/6);s.disc(*c,.105,0x1a2027,.02,.01);n=3+k%4;t=[P(*c,.062,2*math.pi*j/n+k) for j in range(n)];s.line(t+[t[0]],.022,0xf0d08a,.01)
    t=[P(M,y,.56,math.pi/2+k*2*math.pi/3) for k in range(3)];s.line(t+[t[0]],.060,0x9db8c6,.02,1,.02);s.disc(M,y,.24,0x0a0d11,.02,.01);s.disc(M,y,.20,0x24323e,.02,.02);[s.line([(M+u,y+j*.08+.03*math.sin(u*22+j)) for u in np.linspace(-.15,.15,20)],.026,0xcfe3ec,.01) for j in(-1,0,1)]
    P_=[(0,0)]+[(q,.24+.18*abs(math.sin(q*2.09+.3))**1.5+.03*math.sin(q*9)) for q in np.linspace(0,T,90)]+[(T,0)];s.add(s.mask(P_),0x1f2a34,.10,.08);s.line(P_[1:-1],.045,0x9fbccb,.02,.9);seam(s,w=.035);s.dirt(.20,2.6,4,color=0x0e1216);save(s,'ep1b01',sat=1.06,mean=92,con=1.18)
def m0v():
    """관찰실 미닫이: 흰 판 두 짝, 긴 창과 두 짝에 걸친 파형"""
    s=Surf(0x3a474d,809,wall=True);leaf(s,0xaab6ba)
    def f(X,d):R(s,X,.18,.20,2.06,.90,0x98a5aa,.01,.02);R(s,X,1.52,1.10,1.92,H-.24,0x5c6a71,.03,.02);R(s,X,1.57,1.15,1.87,H-.29,0x1a2a31,-.04,.012);R(s,X,1.98,.80,2.06,1.60,0xd6dee0,.05,.03)
    both(f);s.box(.05,.96,T-.05,1.02,0x5fb0a8,.004,.004)
    for z in(.05,2.28):
        Q=[(z+.20+u*1.20,1.62+.30*math.exp(-((u-.5)/.045)**2)-.16*math.exp(-((u-.58)/.05)**2)-.06*math.exp(-((u-.41)/.04)**2)) for u in np.linspace(0,1,60)] if z<1 else [(z+.76+u*1.20,1.62+.30*math.exp(-((u-.5)/.045)**2)-.16*math.exp(-((u-.58)/.05)**2)-.06*math.exp(-((u-.41)/.04)**2)) for u in np.linspace(0,1,60)];s.line(Q,.070,0x3c4a50,.004);s.line(Q,.034,0x5fd0c0,.004)
    s.box(0,H-.14,T,H,0x4c5a61,.06,.03);seam(s,w=.03);s.dirt(.12,2.6,4,color=0x46525a);save(s,'restEp1b',sat=1.02,mean=118,con=1.12)
def m0q():
    """쉼터 나무문: 따뜻한 널 두 짝, 작은 십자 창에 등불빛"""
    s=Surf(0x2a1c12,810,wall=True);rs=np.random.RandomState(12);planks(s,.05,2.22,.06,H-.05,5,0x8a5f40,rs);planks(s,2.28,T-.05,.06,H-.05,5,0x8a5f40,rs)
    for z in(.05,2.28):
        for y_ in(.40,1.16):s.box(z,y_,z+2.17,y_+.15,0x5c3c27,.04,.03);bolts(s,[(z+.16+i*.46,y_+.075) for i in range(5)],.028,0xc2a46a)
        c=z+1.085;s.box(c-.36,1.44,c+.36,H-.22,0x4a2f1e,.04,.03);s.box(c-.28,1.52,c+.28,H-.30,0xffdc9a,-.03,.01);s.line([(c,1.52),(c,H-.30)],.085,0x4a2f1e,.04);s.line([(c-.28,2.06),(c+.28,2.06)],.075,0x4a2f1e,.04)
    for q in(-1,1):ring(s,M+q*.32,1.02,.09,.035,0xc2a46a,.06)
    seam(s,w=.03);s.dirt(.18,2.6,4);save(s,'dreamRest',sat=.90,mean=78,con=1.14)
ALL=dict(ep1b09=m09,ep1b08=m08,ep1b07=m07,ep1b05=m05,ep1b04=m04,ep1b03=m03,ep1b02=m02,ep1b01=m01,restEp1b=m0v,dreamRest=m0q)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doors2.jpg',cols=4)
