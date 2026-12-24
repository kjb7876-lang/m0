# 8부 문 여섯: 지역의 장면에서 온 문
from door import *
def bind():
    """하나로 묶인 악몽: 검은 옻칠 회당 문. 두 짝에 걸친 검은 장미, 핏빛 줄기, 금 테"""
    s=Surf(0x2b2026,301,wall=True);ph(s,'painted_plaster_wall',2.0,0x33262d,.0,.6,.006)
    def f(X,d):
        R(s,X,.10,.12,2.20,H-.10,0x3c2a32,.03,.03);R(s,X,.26,.30,2.10,.98,0x2c1f26,-.03,.03);R(s,X,.34,.38,2.02,.90,0x4a323b,.02,.04)
        R(s,X,.26,1.12,2.10,H-.24,0x2a1d24,-.03,.03)
        for q in((.26,.30,2.10,.98),(.26,1.12,2.10,H-.24)):
            a=[(q[0],q[1]),(q[2],q[1]),(q[2],q[3]),(q[0],q[3]),(q[0],q[1])]
            for u,v in zip(a,a[1:]):s.line([(X(u[0]),u[1]),(X(v[0]),v[1])],.035,0xc08f46,.018,1,.012)
        for y in(.20,1.05,H-.17):bolts(s,[(X(x),y) for x in(.18,.75,1.45,2.12)],.026,0xc79a52)
        R(s,X,2.02,1.30,2.14,1.72,0xb0803c,.03,.02);s.disc(X(2.08),1.44,.055,0x1a1013,.01,.01)
        # 가시 줄기
        P=[(X(.36+.16*math.sin(t*5)+t*.35),1.18+t*1.45) for t in np.linspace(0,1,30)];s.line(P,.050,0x9c2a2a,.02,1,.015)
        for i in(4,9,14,19,24):
            x,y=P[i];k=.13*(1 if i%2 else -1)*d;s.add(s.mask([(x,y-.02),(x+k,y+.10),(x+k*1.5,y+.02),(x+k*.6,y-.05)]),0x7c2024,.012,.01)
    both(f)
    cx,cy=M,2.02
    cir=lambda x,y,r:s.mask([(x+r*math.cos(t),y+r*.94*math.sin(t)) for t in np.linspace(0,2*math.pi,40,endpoint=False)])
    for j,(n,Rr,r,t0) in enumerate(((7,.36,.250,.2),(6,.255,.205,.75),(5,.155,.155,.3),(3,.065,.105,.9))):
        for i in range(n):
            a=2*math.pi*i/n+t0;x,y=cx+Rr*math.cos(a),cy+Rr*math.sin(a);s.add(cir(x,y,r+.016),0x8a2628,.0,.004,set_h=.05+.02*j);s.add(cir(x,y,r),0x2c1219,.030,.10,set_h=.045+.02*j);s.add(cir(x-.03*math.cos(a),y-.03*math.sin(a),r*.74),0x160a0f,.0,.05,.75)
    s.disc(cx,cy,.055,0x8a2628,.006,.01);s.disc(cx,cy,.036,0x160a0f,.004,.01);seam(s,0x070405,.024);s.dirt(.18,3,4);save(s,'cult01',sat=1.15,mean=84,con=1.22)
def war():
    """교주가 기다리는 전쟁: 배양 공장의 고무 테 철문. 둥근 유리창 안에 붉은 배양액"""
    s=Surf(0x8b8f86,302,wall=True);ph(s,'painted_plaster_wall',2.2,0x949a90,.0,.8,.006)
    def f(X,d):
        R(s,X,.08,.10,2.18,H-.08,0x9ca298,.03,.03);R(s,X,.08,.10,2.18,.62,0x6d726c,.012,.012)
        for i in range(9):Pg(s,X,[(.10+.26*i,.70),(.23+.26*i,.70),(.36+.26*i,.86),(.23+.26*i,.86)] if .36+.26*i<2.3 else [(.1,.7),(.1,.7),(.1,.7)],0xa8362c,.002,.004)
        s.line([(X(.09),.68),(X(2.17),.68)],.018,0x2a2826,-.004);s.line([(X(.09),.88),(X(2.17),.88)],.018,0x2a2826,-.004)
        x,y=X(1.12),2.02;s.disc(x,y,.50,0x33363a,.03,.04);s.disc(x,y,.40,0x9e2c1e,-.03,.03);s.disc(x-.04,y+.02,.30,0xc84a2c,0,.05);s.disc(x-.05,y+.05,.17,0xe8804a,0,.05)
        # 유리에 눌린 손
        if d>0:
            for q,l,w in((-.62,.155,.040),(-.28,.205,.044),(.02,.215,.044),(.30,.185,.040),(1.05,.135,.042)):
                bx,by=x+.05+.075*math.sin(q-.25),y-.16+.075*math.cos(q-.25);s.line([(bx,by),(bx+l*.55*math.sin(q-.25),by+l*.55*math.cos(q-.25)),(bx+l*math.sin(q-.12),by+l*math.cos(q-.12))],w,0x5a180f,0,.72)
            s.disc(x+.05,y-.18,.088,0x5a180f,0,.01,.72);s.line([(x+.06,y-.22),(x+.12,y-.38)],.10,0x5a180f,0,.6)
        s.line([(x-.30,y+.10),(x-.12,y+.30)],.035,0xffd8b0,0,.35)
        bolts(s,[(x+.45*math.cos(a),y+.45*math.sin(a)) for a in np.linspace(0,2*math.pi,9)[:-1]],.026,0xc0c4bc)
        R(s,X,1.86,1.22,1.96,1.98,0xc8ccc4,.035,.03);R(s,X,1.80,1.18,2.02,1.28,0x55595a,.03,.02);R(s,X,1.80,1.92,2.02,2.02,0x55595a,.03,.02)
        for y0 in(.30,1.45,H-.42):R(s,X,.02,y0,.30,y0+.18,0x5a5e5e,.03,.02)
        R(s,X,2.12,0,2.24,H,0x1c1d1f,.02,.03)
    both(f);seam(s);s.stain(1.0,.95,.34,0x7a4022,.4,3);s.stain(3.6,1.3,.30,0x7a4022,.35,5);s.dirt(.30,2.6,4);save(s,'cult02',sat=1.1,mean=112,con=1.18)
def real():
    """다른 현실: 왼쪽은 집의 나무문, 오른쪽은 병실의 흰 철문. 가운데가 흰 금으로 맞물린다"""
    s=Surf(0x6a4630,303,wall=True);s.boards(.32,pal=(0x7a5236,0x6c472e,0x875d3e),axis='y',ends=(9,10),dh=.012)
    s.box(.10,.12,2.20,H-.10,None,.02,.03)
    for q in((.32,.30,1.98,1.22),(.32,1.42,1.98,H-.28)):s.box(*q,0x5a3a26,-.03,.03);s.box(q[0]+.10,q[1]+.10,q[2]-.10,q[3]-.10,0x8a603e,.028,.05)
    s.disc(1.98,1.32,.085,0x5a4020,.02,.02);s.disc(1.98,1.32,.062,0xd2a454,.03,.04)
    m=s.mask(s.rect(M,0,T,H));ph(s,'painted_plaster_wall',2.2,0xb9c2c4,.0,.5,.004,m=m);s.add(m,None,0,0,set_h=.0)
    s.box(2.32,.12,T-.10,H-.10,0xc2cbcd,.03,.03);s.box(2.32,.12,T-.10,.52,0x8c989c,.012,.01);s.box(3.02,1.62,3.80,2.62,0x5c686c,.02,.03);s.box(3.10,1.70,3.72,2.54,0x2c3c4a,-.03,.02)
    for i in range(1,5):s.line([(3.10+.124*i,1.70),(3.10+.124*i,2.54)],.010,0x5a6c78,.002)
    for i in range(1,6):s.line([(3.10,1.70+.14*i),(3.72,1.70+.14*i)],.010,0x5a6c78,.002)
    s.box(2.46,1.20,2.96,1.30,0xe0e6e6,.035,.03);s.box(2.46,1.10,2.60,1.40,0x6a7478,.02,.02);s.line([(2.40,.98),(T-.14,.98)],.075,0x4f7f96,.003)
    rs=np.random.RandomState(8);P=[(M+rs.uniform(-.13,.13)*(1 if i%2 else -1)*.9,y) for i,y in enumerate(np.linspace(0,H,17))]
    s.line(P,.20,0x20150f,-.02,.85);s.line(P,.115,0xf0e6d4,.014,1,.02);s.line(P,.03,0xffffff,.006);s.box(M-.006,0,M+.006,H,0x1a1210,-.02)
    s.dirt(.22,2.6,4);save(s,'cult05',sat=1.05,mean=104,con=1.2)
def goal():
    """작전의 변곡점: 요새 방폭문. 붉은 화살표가 푸른 화살표로 되돌아간다"""
    s=Surf(0x5e6a6e,304,wall=True);ph(s,'painted_plaster_wall',2.0,0x66737a,.0,.9,.008)
    def f(X,d):
        R(s,X,.06,.08,2.20,H-.06,0x6c7a80,.03,.03)
        for y in(.18,1.02,1.98,H-.36):R(s,X,.06,y,2.20,y+.20,0x4c585e,.03,.025);bolts(s,[(X(x),y+.10) for x in(.20,.70,1.20,1.70,2.08)],.028,0xa8b2b4)
        R(s,X,.16,.40,.30,H-.40,0x55626a,.02,.02);R(s,X,1.96,.40,2.10,H-.40,0x55626a,.02,.02)
    both(f)
    # 왼쪽 붉은 화살(들어오던 명령) / 오른쪽 푸른 화살(되돌린 명령)
    s.add(s.mask([(.48,1.40),(1.30,1.40),(1.30,1.24),(1.84,1.52),(1.30,1.80),(1.30,1.64),(.48,1.64)]),0xa03a30,.002,.004)
    s.add(s.mask([(4.02,1.40),(3.20,1.40),(3.20,1.24),(2.66,1.52),(3.20,1.80),(3.20,1.64),(4.02,1.64)]),0x3f7898,.002,.004)
    chip=np.clip((fbm(18,8,4)-.62)/.05,0,1)[...,None];s.c=s.c*(1-chip*.8)+rgb(0x66747a)*chip*.8
    cx,cy=M,2.52;s.disc(cx,cy,.36,0x353e43,.045,.05);s.disc(cx,cy,.27,0x7f8d92,.0,.04)
    for k in range(3):a=math.pi/2+k*2.094;s.line([(cx,cy),(cx+.30*math.cos(a),cy+.30*math.sin(a))],.07,0x3a4348,.02,1,.02)
    s.disc(cx,cy,.085,0xd0a040,.03,.04);seam(s,0x0c0f11,.03);s.cracks(3,5,.012,.8,dark=.5);s.stain(1.6,.6,.25,0x7a4a2a,.35,4);s.dirt(.28,2.6,4);save(s,'cult06',sat=1.15,mean=100,con=1.2)
def gate():
    """사몽의 문턱: 세 자아를 새긴 상앗빛 문. 금 원 셋이 이음매에서 맞물린다"""
    s=Surf(0x8c7458,305,wall=True);ph(s,'marble_01',2.25,0x967e62,.0,.7,.004)
    def f(X,d):
        R(s,X,.08,.10,2.20,H-.08,0xa08868,.03,.03);A=[(X(x),y) for x,y in arch(.30,.28,2.02,H-.26,.62)];s.add(s.mask(A),0x5e4a36,-.03,.03);B=[(X(x),y) for x,y in arch(.38,.36,1.94,H-.34,.58)];s.add(s.mask(B),0x86704f,.018,.05)
        s.line(A+[A[0]],.040,0xd8aa50,.02,1,.015);s.line([(X(.08),.18),(X(2.20),.18)],.045,0xd8aa50,.012,1,.01);s.line([(X(.08),H-.13),(X(2.20),H-.13)],.045,0xd8aa50,.012,1,.01)
        x,y=X(1.16),.86;s.disc(x,y,.30,0xd8aa50,.012,.01);s.disc(x,y,.262,0x7a6448,.0,.02);s.disc(x,y,.13,0xb23a30 if d>0 else 0x4a5ea0,.014,.05)
        R(s,X,1.98,1.24,2.10,1.66,0xd8aa50,.035,.025)
    both(f);cx,cy=M,1.98
    for r,w in((.62,.050),(.50,.022)):s.line([(cx+r*math.cos(a),cy+r*math.sin(a)) for a in np.linspace(0,2*math.pi,60)],w,0xe2b458,.022,1,.015)
    for k,c in enumerate((0xb23a30,0x4a5ea0,0xdca040)):
        a=math.pi/2+k*2.094;x,y=cx+.27*math.cos(a),cy+.27*math.sin(a);s.disc(x,y,.17,0xe2b458,.016,.01);s.disc(x,y,.135,c,.010,.06)
    seam(s,0x140e0a,.028);s.dirt(.20,2.8,4);save(s,'cult03',sat=1.12,mean=112,con=1.2)
def dream():
    """교주의 사몽: 살처럼 부푼 벽돌문을 신경 다발이 꿰매 놓았다"""
    s=Surf(0x5a3038,306,wall=True);ph(s,'painted_plaster_wall',1.8,0x5c2e36,.0,.9,.01);nz=fbm(5,9,4);s.h+=(nz-.5)*.12;s.tone(.70+.55*nz)
    def f(X,d):
        R(s,X,.08,.10,2.18,H-.08,None,.04,.10)
        for q in((.28,.26,2.00,1.30),(.28,1.52,2.00,H-.26)):Pg(s,X,arch(q[0],q[1],q[2],q[3],.34),0x40202a,-.05,.08);Pg(s,X,arch(q[0]+.13,q[1]+.12,q[2]-.13,q[3]-.12,.28),0x70363e,.05,.16)
    both(f);rs=np.random.RandomState(12)
    from t_p8 import veins,wander
    P=[(wander(rs,x,y,a,l),w) for x,y,a,l,w in((.05,.2,1.0,2.6,1),(.05,2.7,-.6,2.4,.9),(T-.05,.3,2.2,2.6,1),(T-.05,2.8,3.7,2.3,.9),(1.1,.0,1.5,1.6,.5),(3.4,.0,1.6,1.7,.5),(.6,H,-1.3,1.5,.5),(3.9,H,-1.9,1.5,.5))]
    veins(s,P,.060,0xc23a3c,.03);seam(s,0x14060a,.06)
    for y in np.linspace(.30,H-.30,7):
        s.line([(M-.30,y-.05),(M-.10,y+.03),(M+.10,y-.03),(M+.30,y+.05)],.060,0xd0484a,.04,1,.025);s.disc(M-.30,y-.05,.045,0x2a0c12,-.01,.01);s.disc(M+.30,y+.05,.045,0x2a0c12,-.01,.01)
    s.dirt(.20,3,4);save(s,'cult04',sat=1.0,mean=80,con=1.22)
ALL=dict(cult01=bind,cult02=war,cult05=real,cult06=goal,cult03=gate,cult04=dream)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board(list(ALL),'/tmp/w/r17/sheets/doors.jpg')
