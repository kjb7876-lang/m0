# 4부 문 다섯: 중립 지역(반은 서양 성, 반은 우리 문) · 고블린 숲길(통나무와 장미) · 폭풍 속 성벽(쇠살문) · 갯마을(부적 붙은 대문) · 약초 마을(창호 약방)
from door_p5 import *
from dress import cr
OK,OD,IR,IL=0x5b4229,0x3c2b1b,0x3a3d45,0x6c717c
def rnd(s,X,P,w,c,g=0,dh=.02): s.line([(X(x),y) for x,y in P],w,c,dh,1,.02) if not g else s.line([(X(x),y) for x,y in P],w,c,dh,1,.02)
def planks(s,x0,x1,y0,y1,n,c,rs):
    for i in range(n):
        a=x0+(x1-x0)*i/n;b=x0+(x1-x0)*(i+1)/n;k=rs.uniform(.86,1.12);q=tuple(int(min(255,v*k)) for v in(c>>16&255,c>>8&255,c&255));s.box(a+.012,y0,b-.012,y1,(q[0]<<16)|(q[1]<<8)|q[2],.02,.025)
        for _ in range(5):x=rs.uniform(a+.03,b-.03);y=rs.uniform(y0,y1-.5);s.line([(x,y),(x+rs.uniform(-.012,.012),y+rs.uniform(.25,.6))],.007,0x1e150d,-.006)
def talis(s,x,y,w,h,c,ink_,rot=0,seed=1):
    rs=np.random.RandomState(seed);q=lambda u,v:(x+u*math.cos(rot)-v*math.sin(rot),y+u*math.sin(rot)+v*math.cos(rot));s.add(s.mask([q(-w/2-.012,-h/2-.012),q(w/2+.012,-h/2-.012),q(w/2+.012,h/2+.012),q(-w/2-.012,h/2+.012)]),0x120d0b,.008,.008);s.add(s.mask([q(-w/2,-h/2),q(w/2,-h/2),q(w/2,h/2),q(-w/2,h/2)]),c,.014,.008)
    P=[q((-1)**i*w*.28,h*.36-i*h*.13) for i in range(6)];s.line(P,.020,ink_,.002);s.line([q(0,h*.42),q(0,-h*.36)],.014,ink_,.002);s.line([q(-w*.30,-h*.32),q(w*.30,-h*.32)],.020,ink_,.002)
def k304():
    """중립 지역: 왼쪽 짝은 쇠띠 두른 성문, 오른쪽 짝은 창호문. 맞닿은 틈에서 푸른 빛이 샌다"""
    s=Surf(0x3a332b,601,wall=True);rs=np.random.RandomState(4);planks(s,.05,2.22,.08,H-.06,5,OK,rs)
    for y in(.46,1.50,H-.52):s.box(.05,y,2.14,y+.17,0x14151a,.02,.02);s.box(.05,y+.02,2.12,y+.15,IR,.03,.03);bolts(s,[(.22+.30*i,y+.085) for i in range(7)],.026,0x9ba1ad)
    s.line([P(1.12,1.98,.23,a) for a in np.linspace(0,6.2832,40)],.055,IR,.04,1,.03)
    s.box(2.28,.08,T-.05,H-.06,0x6e2f22,.02,.03);s.box(2.40,.98,T-.17,H-.20,0x1a1210,-.02,.01);s.box(2.42,1.0,T-.19,H-.22,0xd8b987,-.005,.01)
    for i in range(1,7):x=2.42+(T-2.61)*i/7;s.box(x-.022,1.0,x+.022,H-.22,0x4a2119,.03,.012)
    for j in range(1,6):y=1.0+(H-1.22)*j/6;s.box(2.42,y-.022,T-.19,y+.022,0x4a2119,.03,.012)
    s.box(2.40,.20,T-.17,.86,0x5a261c,-.015,.02);cx=(2.40+T-.17)/2
    for i,c in enumerate((0x2f6a5c,0xc89a44,0x8a2f26)):ring(s,cx,.53,.25-.075*i,.045,c,.02)
    s.disc(cx,.53,.05,0xe0c884,.02,.02);s.line([P(2.62,1.42,.10,a) for a in np.linspace(0,6.2832,30)],.035,0x8c6f34,.04,1,.02)
    Q=[(M+.035*math.sin(i*2.3),i*H/9) for i in range(10)];s.line(Q,.11,0x0a0d14,-.04,1,.02);s.line(Q,.045,0xbfe2ff,.01,1,.02);s.dirt(.18,2.6,4);save(s,'last304',sat=1.02,mean=92,con=1.14)
def k305():
    """고블린 숲길: 껍질 붙은 통나무를 엮고 장미 덩굴이 파고들었다"""
    s=Surf(0x2a2119,602,wall=True);rs=np.random.RandomState(7);x=.03
    while x<T-.06:
        w=min(rs.uniform(.24,.34),T-.03-x);top=H-rs.uniform(.03,.22);c=(0x4d3a27,0x5b452e,0x413121)[rs.randint(3)];s.box(x+.008,.02,x+w-.008,top,c,.09,w*.42);s.line([(x+w*.32,.1),(x+w*.30,top-.2)],.018,0x79603f,.01)
        for _ in range(6):y=rs.uniform(.1,top-.3);s.line([(x+w*rs.uniform(.2,.8),y),(x+w*rs.uniform(.2,.8),y+rs.uniform(.10,.24))],.014,0x20170f,-.012)
        x+=w
    for y in(.62,H-.86):
        s.box(.0,y,T,y+.20,0x33261a,.10,.08);s.box(.0,y+.02,T,y+.18,0x6a5136,.05,.07)
        for i in range(8):
            x=.28+.56*i
            for q in(-1,1):s.line([(x-.09*q,y-.05),(x+.09*q,y+.25)],.050,0x17110c,.03,1,.02);s.line([(x-.09*q,y-.05),(x+.09*q,y+.25)],.032,0xa8895a,.03,1,.02)
    for k in range(4):
        L=[(rs.uniform(-.1,.2)+j*T/7,.35+.42*k+.34*math.sin(j*1.3+k*1.9)+(.55 if k>1 else 0)) for j in range(8)];Lc=cr(L,8) if 'cr' in globals() else L;s.line(Lc,.066,0x120c0a,.05,1,.02);s.line(Lc,.040,0x4c3527,.04,1,.02)
        for j in range(3,len(L)*7,5):
            i=min(len(Lc)-2,j);x,y=Lc[i];a=rs.uniform(0,6.28);s.add(s.mask([(x,y),(x+.11*math.cos(a-.4),y+.11*math.sin(a-.4)),(x+.19*math.cos(a),y+.19*math.sin(a)),(x+.11*math.cos(a+.4),y+.11*math.sin(a+.4))]),(0x3f5230,0x566a3a,0x33442a)[rs.randint(3)],.02,.015)
    for x,y,r in((.52,.60,.17),(1.34,1.36,.20),(2.02,.46,.14),(2.78,1.62,.19),(3.42,.72,.17),(4.06,1.42,.15),(.98,2.18,.14),(3.62,2.22,.15)):
        for i,(q,c) in enumerate(((1.12,0x160a0b),(1.0,0x5c1a1e),(.74,0x7d272a),(.48,0x963a38),(.24,0x5c1a1e))):s.add(s.mask([(x+r*q*(1+.13*math.sin(5*a+i))*math.cos(a+i*.5),y+r*q*(1+.13*math.sin(5*a+i))*math.sin(a+i*.5)) for a in np.linspace(0,6.283,26)[:-1]]),c,.025,.02)
    seam(s,w=.05);s.dirt(.24,2.6,5);save(s,'last305',sat=1.04,mean=84,con=1.14)
def k301():
    """폭풍 속 성벽: 검은 참나무 위에 쇠살을 내렸다. 가운데 여섯 날개"""
    s=Surf(0x20242d,603,wall=True);rs=np.random.RandomState(9);planks(s,.05,2.22,.08,H-.06,4,0x343843,rs);planks(s,2.28,T-.05,.08,H-.06,4,0x343843,rs)
    for i in range(8):x=.30+i*(T-.60)/7;s.box(x-.075,.04,x+.075,H-.02,0x0d0f14,.03,.02);s.box(x-.050,.04,x+.050,H-.02,IL,.05,.045)
    for y in(.42,1.06,H-.98,H-.36):s.box(.02,y-.07,T-.02,y+.07,0x0d0f14,.03,.02);s.box(.02,y-.045,T-.02,y+.045,0x59606d,.05,.04);bolts(s,[(.30+i*(T-.60)/7,y) for i in range(8)],.036,0xa9b2c2)
    y=1.55;s.disc(M,y,.80,0x0b0d12,.05,.02);s.disc(M,y,.75,0x2b3444,.04,.05);ring(s,M,y,.68,.035,0xa9b2c2,.03)
    for k in range(6):
        a0=math.pi/6+k*math.pi/3
        for j,q in enumerate((-.30,-.15,0,.15,.30)):r1=.60-.07*abs(j-2);a=a0+q;s.add(s.mask([P(M,y,.17,a0+q*.3-.05),P(M,y,.40,a-.055),P(M,y,r1,a),P(M,y,.40,a+.055),P(M,y,.17,a0+q*.3+.05)]),(0xb9c3d4,0x8996ab)[j%2],.03,.02)
        s.line([P(M,y,.14,a0+math.pi/6),P(M,y,.70,a0+math.pi/6)],.030,0x0b0d12,-.03,1,.01)
    s.disc(M,y,.13,0x0b0d12,.03,.02);s.disc(M,y,.085,0x7f93b8,.03,.04);seam(s,w=.03);s.dirt(.20,2.6,4,stretch=(.6,1.9));save(s,'last301',sat=1.0,mean=84,con=1.16)
def k302():
    """갯마을 대문: 바닷바람에 센 널문에 붉은 부적을 겹겹이 붙이고 금줄을 쳤다"""
    s=Surf(0x3a332a,604,wall=True);rs=np.random.RandomState(12);planks(s,.05,2.22,.08,H-.06,4,0x6d5d49,rs);planks(s,2.28,T-.05,.08,H-.06,4,0x6d5d49,rs)
    for y in(.40,H-.62):s.box(.05,y,T-.05,y+.16,0x2a221a,.02,.02);s.box(.05,y+.02,T-.05,y+.14,0x4d4030,.04,.03)
    s.box(.62,1.30,T-.62,1.54,0x1a140f,.04,.02);s.box(.64,1.32,T-.64,1.52,0x7d6a50,.07,.05);[(s.box(x-.13,1.18,x+.13,1.66,0x1a140f,.05,.02),s.box(x-.11,1.20,x+.11,1.64,0x57483a,.08,.05)) for x in(1.12,T-1.12)]
    for i,(x,y,r) in enumerate(((.46,2.12,.06),(1.62,2.02,-.05),(2.86,2.14,.04),(3.98,2.04,-.07),(.40,.86,-.04),(1.66,.80,.07),(2.94,.88,-.06),(3.90,.82,.05))):talis(s,x,y,.30,.60,(0xa02f26,0xc79a4a)[i%3==1],(0xe8c67c,0x7a1f18)[i%3==1],r,i+2)
    L=[(x,H-.30-.20*math.sin(math.pi*((x*2/T)%1))) for x in np.linspace(.05,T-.05,60)];s.line(L,.10,0x17110b,.03,1,.02);s.line(L,.070,0xb59a62,.05,1,.04);[s.line([(L[i][0]-.03,L[i][1]-.03),(L[i][0]+.03,L[i][1]+.03)],.014,0x6b562f,-.01) for i in range(1,59,2)]
    for i in(6,16,24,36,44,54):x,y=L[i];s.add(s.mask([(x-.05,y-.04),(x+.05,y-.04),(x+.09,y-.20),(x+.0,y-.22),(x+.06,y-.40),(x-.05,y-.38)]),0xe2d8bf,.02,.01)
    seam(s,w=.035);s.dirt(.24,2.6,5);save(s,'last302',sat=1.02,mean=90,con=1.13)
def k303():
    """약방 문: 등불이 밴 창호 두 짝, 처마 밑에 말린 약초 두름"""
    s=Surf(0x33271c,605,wall=True);rs=np.random.RandomState(14)
    def f(X,d):
        R(s,X,.05,.06,2.21,H-.05,0x4a3220,.03,.03);R(s,X,.20,.96,2.08,H-.46,0x140e0a,-.02,.01);R(s,X,.22,.98,2.06,H-.48,0xdcb67c,-.005,.01)
        for i in range(1,8):x=.22+1.84*i/8;R(s,X,x-.018,.98,x+.018,H-.48,0x3b2718,.03,.01)
        for y in(1.18,1.26,1.34,1.66,1.74,1.82,2.14,2.22,2.30):R(s,X,.22,y-.014,2.06,y+.014,0x3b2718,.03,.01)
        for i in range(3):
            for j in range(2):x,y=.22+.62*i,.16+.37*j;R(s,X,x,y,x+.58,y+.33,0x2a1b10,.01,.01);R(s,X,x+.02,y+.02,x+.56,y+.31,0x6b4a2c,.03,.03);R(s,X,x+.19,y+.13,x+.39,y+.26,0xcdb98a,.01,.004);s.disc(X(x+.29),y+.075,.026,0xb08c46,.03,.02)
        s.line([P(X(1.86),1.50,.075,a) for a in np.linspace(0,6.2832,26)],.030,0xb08c46,.04,1,.02)
    both(f);s.box(0,H-.44,T,H-.34,0x2a1b10,.05,.03)
    for i in range(11):
        x=.24+i*(T-.48)/10;c=(0x6b7440,0x8a6a34,0x7d4a30)[i%3];s.line([(x,H-.36),(x,H-.48)],.030,0xb59a62,.03,1,.01)
        for k in range(8):a=-1.57+(k-3.5)*.13;l=rs.uniform(.30,.44);s.line([(x,H-.46),(x+l*math.cos(a),H-.46+l*math.sin(a))],.030,0x17110b,.02,1,.01)
        for k in range(8):a=-1.57+(k-3.5)*.13;l=rs.uniform(.28,.42);s.line([(x,H-.46),(x+l*math.cos(a),H-.46+l*math.sin(a))],.018,c,.02,1,.01)
    seam(s,w=.03);s.dirt(.16,2.6,4);save(s,'last303',sat=1.04,mean=98,con=1.12)
ALL=dict(last304=k304,last305=k305,last301=k301,last302=k302,last303=k303)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doors4.jpg',cols=3)
