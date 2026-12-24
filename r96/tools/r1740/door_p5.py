# 5부 문 열: 아카데미움 · 예순여섯 수문장 · 모래시계 홀 · 닫힌 층 · 검은 공방 · 뉴런 게이트 · 망각의 묘지 · 의식장 · 봉인 회랑 · 세이렌의 작업장
from door import *
import math
BR,BD,IV,NV,INK=0xc09a4e,0x6d5524,0xcfc5aa,0x2d3d61,0x14131a
P=lambda x,y,r,a:(x+r*math.cos(a),y+r*math.sin(a))
def ring(s,x,y,r,w,c,dh=.02,bev=.02,g=0,a0=0,a1=2*math.pi): s.line([P(x,y,r,a) for a in np.linspace(a0,a1,72)],w,c,dh,1,bev)
def dial(s,x,y,r,face=IV,rim_=BR,t=(10,8),n=12):
    s.disc(x,y,r*1.14,INK,.03,.02);s.disc(x,y,r*1.09,rim_,.03,.04);s.disc(x,y,r*.93,INK,-.02,.02);s.disc(x,y,r*.90,face,.01,.01)
    for i in range(n):a=math.pi/2-i*2*math.pi/n;s.line([P(x,y,r*(.66 if i%3==0 else .74),a),P(x,y,r*.83,a)],r*(.085 if i%3==0 else .05),INK,0)
    if t:
        h,m=t;a=math.pi/2-m*math.pi/30;s.line([(x,y),P(x,y,r*.70,a)],r*.06,INK,.01,1,.01);a=math.pi/2-(h+m/60)*math.pi/6;s.line([(x,y),P(x,y,r*.46,a)],r*.10,INK,.01,1,.01);s.disc(x,y,r*.10,rim_,.02,.02)
def runes(s,x0,x1,y,c,rs,h=.05,gap=.05,g=0):
    x=x0
    while x<x1-.03:
        l=min(rs.uniform(.06,.17),x1-x);s.box(x,y,x+l,y+h,c,-.004,.006,g);x+=l+gap
def pulls(s,y=1.42,c=BR,d=.20,l=.62):
    for q in(-1,1):s.box(M+q*d-.045,y-l/2,M+q*d+.045,y+l/2,INK,.03,.02);s.box(M+q*d-.028,y-l/2+.02,M+q*d+.028,y+l/2-.02,c,.04,.02)
def k01():
    """아카데미움: 남빛 널문, 놋쇠 세 시간의 눈금판(두 짝에 걸친다)과 책등 무늬"""
    s=Surf(0x3a3a40,501,wall=True)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0xa89d84,.03,.03);R(s,X,.16,.20,2.16,H-.18,NV,-.015,.02)
        for q in((.26,.32,1.12,1.10),(1.22,.32,2.08,1.10),(.26,H-.72,1.12,H-.28),(1.22,H-.72,2.08,H-.28)):R(s,X,*q,0x223050,-.02,.02);R(s,X,q[0]+.06,q[1]+.06,q[2]-.06,q[3]-.06,0x3b4f7a,.02,.03)
        for y in(1.16,H-.80):R(s,X,.16,y,2.16,y+.07,BR,.03,.02)
        bolts(s,[(X(.24+.32*i),1.195) for i in range(6)],.02,0xe6cd8c)
    both(f);y=1.80;dial(s,M,y,.62,t=(9,40))
    for x,t in((M-1.42,(3,15)),(M+1.42,(6,30))):dial(s,x,y,.36,t=t)
    s.line([(M-1.02,y),(M-.72,y)],.05,BR,.02,1,.02);s.line([(M+.72,y),(M+1.02,y)],.05,BR,.02,1,.02);seam(s,w=.03);pulls(s,.72,l=.52);s.dirt(.16,2.6,4);save(s,'kair01',sat=1.0,mean=92,con=1.12)
def k04():
    """금역의 관문: 현무암 두 짝. 예순여섯 수문장을 뜻하는 예순여섯 눈이 감겨 있고 하나만 떠 있다"""
    s=Surf(0x3c3e49,502,wall=True);rs=np.random.RandomState(4)
    both(lambda X,d:(R(s,X,.05,.08,2.20,H-.06,0x555866,.04,.05),R(s,X,.18,.22,2.10,H-.20,0x474a57,-.02,.03)))
    n=0
    for j in range(6):
        for i in range(11):
            x=.34+i*.382;y=.44+j*.42
            if abs(x-M)<.12:x=M
            on=(j,i)==(3,5);c=0xffcf70 if on else 0x8f7440;w=.13 if not on else .19
            s.add(s.mask([(x-w,y),(x-w*.4,y+w*.42),(x+w*.4,y+w*.42),(x+w,y),(x+w*.4,y-w*.42),(x-w*.4,y-w*.42)]),0x23242c,-.012,.012)
            if on:s.disc(x,y,.085,c,.02,.02);s.disc(x,y,.03,INK,0,.005)
            else:s.line([(x-w*.72,y+.012),(x,y-.022),(x+w*.72,y+.012)],.030,c,.012,1,.008)
            n+=1
    assert n==66;s.cracks(5,8,.022,1.4,dark=.4);seam(s,w=.03);s.add(s.mask([(M-.34,1.70),(M-.14,1.87),(M+.14,1.87),(M+.34,1.70),(M+.14,1.53),(M-.14,1.53)]),INK,.02,.02);s.add(s.mask([(M-.27,1.70),(M-.11,1.82),(M+.11,1.82),(M+.27,1.70),(M+.11,1.58),(M-.11,1.58)]),0xb98a3c,.02,.02);s.disc(M,1.70,.115,0xffd88a,.03,.02);s.disc(M,1.70,.05,INK,0,.005);runes(s,.24,T-.24,H-.17,0xa8863f,rs);s.dirt(.22,2.6,4);save(s,'kair04',sat=1.04,mean=82,con=1.14)
def k05():
    """모래시계 홀: 두 짝이 만나 유리 모래시계 하나가 된다"""
    s=Surf(0x5d4527,503,wall=True)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0x8a6a40,.03,.03);R(s,X,.15,.18,2.16,H-.16,0x6b4f2e,-.015,.02)
        for i in range(3):R(s,X,.24+i*.30,.30,.24+i*.30+.20,H-.28,0x2b2620,-.03,.02);R(s,X,.265+i*.30,.33,.24+i*.30+.175,H-.31,0x4a4252,.0,.01);R(s,X,.265+i*.30,.33,.24+i*.30+.175,.33+(.5,1.1,.8)[i],0xc79a52,.004,.01)
    both(f);y0,y1,ym=.36,H-.34,(H+.02)/2;w=.84
    s.box(M-w-.10,y0-.16,M+w+.10,y0+.02,BR,.06,.03);s.box(M-w-.10,y1-.02,M+w+.10,y1+.16,BR,.06,.03)
    L=[(M-w,y0),(M+w,y0),(M+w*.92,y0+.45),(M+.11,ym-.10),(M+.11,ym+.10),(M+w*.92,y1-.45),(M+w,y1),(M-w,y1),(M-w*.92,y1-.45),(M-.11,ym+.10),(M-.11,ym-.10),(M-w*.92,y0+.45)]
    s.add(s.mask(L),0x1d1a20,.03,.03);s.add(s.mask([(M+(x-M)*.92,ym+(y-ym)*.96) for x,y in L]),0x39405a,-.01,.03)
    s.add(s.mask([(M-w*.86,y0+.05),(M+w*.86,y0+.05),(M+w*.80,y0+.40),(M+.16,y0+.72),(M-.10,y0+.74),(M-w*.80,y0+.40)]),0xd6a657,.012,.03);s.add(s.mask([(M-.055,ym-.06),(M+.055,ym-.06),(M+w*.52,ym+.62),(M-w*.52,ym+.62)]),0xd6a657,.012,.03);s.box(M-.022,y0+.70,M+.022,ym,0xe6bd70,.01,.01)
    for x in(M-w-.02,M+w+.02):s.line([(x,y0),(x,y1)],.075,BR,.05,1,.03)
    seam(s,w=.018);s.dirt(.18,2.6,4);save(s,'kair05',sat=1.0,mean=88,con=1.13)
def k06():
    """닫힌 층: 멈춘 승강기 문. 숲의 뿌리가 틈으로 비집고 들어왔다"""
    s=Surf(0x3d4348,504,wall=True)
    def f(X,d):
        R(s,X,.05,.05,2.22,H-.50,0x7d868a,.03,.03)
        for i in range(7):R(s,X,.12+i*.30,.10,.12+i*.30+.022,H-.56,0x5b6468,-.01,.008)
        R(s,X,.05,.05,2.22,.26,0x5a6165,.02,.02);R(s,X,.10,1.28,2.20,1.46,0x555c60,.02,.02)
        for i in range(8):Pg(s,X,[(.12+i*.26,1.30),(.24+i*.26,1.30),(.34+i*.26,1.44),(.22+i*.26,1.44)],0xc99a3a,.004,.004)
    both(f);s.box(0,H-.50,T,H,0x33383c,.05,.03);s.box(M-.92,H-.41,M+.92,H-.10,0x101215,-.03,.02)
    for i in range(6):s.disc(M-.70+i*.28,H-.255,.070,0x3c2a26 if i!=2 else 0xff5a3c,.01,.01)
    seam(s,w=.07);rs=np.random.RandomState(9)
    for x,a,l,w in((M,-.5,1.5,.15),(M,-2.5,1.5,.13),(M,-1.2,1.1,.10),(M,.35,.9,.09),(M,2.8,.9,.10),(M,-1.9,1.2,.09)):
        Q=[(x,2.05)];y=2.05;n=11
        for i in range(n):a+=rs.uniform(-.30,.30);x+=l/n*math.cos(a);y+=l/n*math.sin(a);Q.append((x,y))
        for i in range(n):s.line(Q[i:i+2],w*(1-.75*i/n),0x5d4a38,.05*(1-.6*i/n),1,.04)
    s.dirt(.28,2.6,4);save(s,'kair06',sat=1.0,mean=86,con=1.13)
def k07():
    """검은 공방: 대갈못 박은 검은 철문, 가운데 잠금 바퀴와 굵은 빗장"""
    s=Surf(0x24262b,505,wall=True)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0x3a3e45,.04,.03)
        for y0,y1 in((.18,.98),(1.08,2.04),(2.14,H-.18)):R(s,X,.16,y0,2.14,y1,0x474c54,.02,.03);bolts(s,[(X(x),y) for x in np.linspace(.25,2.05,7) for y in(y0+.08,y1-.08)],.026,0x8f959c)
        R(s,X,.10,1.46,1.52,1.66,0x70675a,.06,.03);R(s,X,.32,1.38,.50,1.74,0x2a2d33,.07,.02);R(s,X,1.10,1.38,1.28,1.74,0x2a2d33,.07,.02)
    both(f);y=1.56;s.disc(M,y,.72,INK,.03,.02);s.disc(M,y,.69,0x53585f,.03,.03);ring(s,M,y,.52,.13,0x16171b,.03,.02);ring(s,M,y,.52,.095,0xb08a4a,.05,.04)
    for i in range(6):a=i*math.pi/3+.2;s.line([(M,y),P(M,y,.50,a)],.09,0x16171b,.02,1,.01);s.line([(M,y),P(M,y,.50,a)],.058,0xb08a4a,.04,1,.02)
    s.disc(M,y,.15,0x8a6c38,.06,.05);seam(s,w=.024);[s.box(x-.30,.40,x+.30,.72,0x1a1310,-.03,.02) for x in(1.12,T-1.12)];[s.box(x-.26+.13*i,.43,x-.20+.13*i,.69,0xff8a3a,.0,.006) for i in range(4) for x in(1.12,T-1.12)];s.dirt(.24,2.6,4);save(s,'kair07',sat=1.0,mean=70,con=1.16)
def k08():
    """뉴런 게이트: 살결 막 두 짝에 돌기가 뻗고, 가운데 세포체가 푸르게 뛴다"""
    s=Surf(0x35304c,506,wall=True);n=fbm(5,5,5);s.c=rgb(0x37304f)*(1-n[...,None])+rgb(0x5f5480)*n[...,None];s.h=(fbm(7,6,4)-.5)*.06;rs=np.random.RandomState(5)
    both(lambda X,d:[s.line([(X(.10+i*.24),.05),(X(.16+i*.24),H*.5),(X(.10+i*.24),H-.05)],.10,0x6d6190,.03,1,.05) for i in range(7)])
    y=1.56
    def den(x,y,a,l,w,lv=0):
        Q=[(x,y)];n=10
        for i in range(n):a+=rs.uniform(-.24,.24);x+=l/n*math.cos(a);y+=l/n*math.sin(a);Q.append((x,y))
        for i in range(n):s.line(Q[i:i+2],w*1.25*(1-.6*i/n),0x1a1626,.01,1,.01)
        for i in range(n):s.line(Q[i:i+2],w*(1-.6*i/n),0x9c8cc4,.05,1,.03);lv==0 and s.line(Q[i:i+2],w*.20,0x8fd8ff,.002,1)
        if lv<2:
            for q in(5,8):den(*Q[q],a+rs.choice((-1,1))*rs.uniform(.5,.9),l*.5,w*.5,lv+1)
    for i in range(8):den(M,y,i*math.pi/4+.2,1.35,.15)
    s.disc(M,y,.52,0x1a1626,.03,.03);s.disc(M,y,.48,0x8576b0,.06,.12);s.disc(M,y,.24,0x1c2a4a,-.02,.03);s.disc(M,y,.17,0x9fe0ff,.02,.05);seam(s,w=.03);s.dirt(.20,2.6,4,color=0x12111d);save(s,'kair08',sat=1.05,mean=84,con=1.14)
def k09():
    """망각의 묘지: 이름판이 빼곡한 돌문. 이름마다 푸른 줄로 지워졌다"""
    s=Surf(0x4a4c53,507,wall=True);rs=np.random.RandomState(6)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0x74767f,.04,.04);R(s,X,.15,.18,2.14,H-.16,0x5c5e67,-.02,.02)
        for j in range(4):
            for i in range(2):
                x0,y0=.26+i*.94,.34+j*.62;R(s,X,x0,y0,x0+.84,y0+.48,0x8b8d94,.025,.02)
                for k in range(3):R(s,X,x0+.12,y0+.10+.12*k,x0+.12+rs.uniform(.36,.60),y0+.135+.12*k,0x3b3c43,-.006,.006)
                if (i+j)%3!=1:s.line([(X(x0+.06),y0+.12),(X(x0+.78),y0+.36)],.040,0x62aee4,.004,1,.004)
    both(f);y=1.62;s.disc(M,y,.40,INK,.04,.02);s.disc(M,y,.36,0x7d7f88,.04,.04);s.line([(M,y+.20),(M,y-.06)],.10,0x26272d,-.02,1,.01);s.disc(M,y+.10,.09,0x26272d,-.02,.01);seam(s,w=.03);s.cracks(4,8,.020,1.2,dark=.45);n=fbm(2.4,12,6);k=np.clip((n-.60)/.1,0,1)[...,None]*.5;s.c=s.c*(1-k)+rgb(0x414a3e)*k;s.dirt(.24,2.6,4);save(s,'kair09',sat=1.0,mean=88,con=1.13)
def k10():
    """붕괴 의식장: 여섯 고리가 겹친 자줏빛 문. 고리 하나는 이미 끊어졌다"""
    s=Surf(0x3b3240,508,wall=True)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0x5f5264,.04,.04);R(s,X,.16,.20,2.16,H-.18,0x4a3f50,-.02,.02)
        for y in(.30,H-.36):R(s,X,.24,y,2.12,y+.08,0x9a7a40,.02,.02)
    both(f);y=1.56
    for i in range(6):
        a=math.pi/2-i*math.pi/3;x,yy=P(M,y,.62,a);r=.44;br=i==2
        ring(s,x,yy,r,.115,INK,.02,.02,0,*((.6,5.2) if br else (0,2*math.pi)));ring(s,x,yy,r,.075,0xd0a656 if not br else 0x8c4a38,.04,.03,0,*((.65,5.15) if br else (0,2*math.pi)))
    s.disc(M,y,.20,INK,.03,.02);s.disc(M,y,.165,0xffb860,.02,.03);runes(s,.30,T-.30,.18,0xc49a50,np.random.RandomState(3));s.cracks(5,8,.024,1.4,dark=.4);seam(s,w=.03);s.dirt(.22,2.6,4);save(s,'kair10',sat=1.04,mean=84,con=1.15)
def k02():
    """봉인 회랑: 따뜻한 집의 양여닫이. 젖빛 유리 너머로 노을, 손잡이에는 멈춤 매듭"""
    s=Surf(0x4a3222,509,wall=True)
    def f(X,d):
        R(s,X,.05,.08,2.20,H-.06,0x7b5638,.03,.03);R(s,X,.20,.22,2.06,1.02,0x5f4028,-.02,.02);R(s,X,.30,.32,1.96,.92,0x8a6242,.025,.04)
        A=lambda g:[(X(.20+g),1.16+g),(X(2.06-g),1.16+g)]+[(X(1.13+(.93-g)*math.cos(t)),H-.24-.60+(.60-g)*math.sin(t)) for t in np.linspace(0,math.pi,18)]
        s.add(s.mask(A(0)),0x4f3420,-.02,.02);s.add(s.mask(A(.07)),0xd9a866,-.01,.01,.95)
        for x in(.66,1.13,1.60):s.line([(X(x),1.20),(X(x),H-.34)],.045,0x6a4930,.03,1,.02)
        for y in(1.62,2.06,2.46):s.line([(X(.26),y),(X(2.0),y)],.045,0x6a4930,.03,1,.02)
    both(f);seam(s,w=.026)
    for q in(-1,1):s.box(M+q*.12-.05,1.30,M+q*.12+.05,1.74,BD,.04,.02);s.disc(M+q*.12,1.60,.062,BR,.05,.05)
    s.line([(M-.12,1.52),(M,1.38),(M+.12,1.52)],.055,0x8c3b30,.05,1,.03);s.line([(M,1.38),(M-.10,1.05)],.050,0x8c3b30,.04,1,.03);s.line([(M,1.38),(M+.09,1.02)],.050,0x8c3b30,.04,1,.03);s.disc(M,1.40,.060,0xa84a3c,.05,.04)
    s.dirt(.16,2.6,4);save(s,'kair02',sat=1.0,mean=92,con=1.12)
def k03():
    """세이렌의 작업장: 톱니로 맞물려 닫히는 시계 문, 붉은 바늘"""
    s=Surf(0x3a3644,510,wall=True);y=1.56
    both(lambda X,d:(R(s,X,.05,.08,2.20,H-.06,0x565064,.04,.04),R(s,X,.15,.18,2.16,H-.16,0x443f50,-.02,.02)))
    def gear(x,y,r,n,c,off=0):
        for a,b,cc,dh in((1.05,0,INK,.02),(1,0,c,.04)):
            Q=[]
            for i in range(n):
                t=2*math.pi*i/n+off
                for u,k in((-.26,.86),(-.17,1),(.17,1),(.26,.86)):Q.append(P(x,y,r*a*k,t+u*2*math.pi/n))
            s.add(s.mask(Q),cc,dh,.02)
        s.disc(x,y,r*.56,0x2c2934,-.03,.02)
        for i in range(5):s.line([(x,y),P(x,y,r*.62,off+i*2*math.pi/5)],r*.12,c,.03,1,.02)
        s.disc(x,y,r*.17,c,.05,.04)
    for x,yy,r,n,o in((.72,2.46,.46,14,.1),(T-.72,2.46,.46,14,.2),(.74,.68,.50,16,.0),(T-.74,.68,.50,16,.15)):gear(x,yy,r,n,0xa88748,o)
    dial(s,M,y,.86,face=0xb9b2bd,t=None)
    for a,l,w in((math.pi/2-.9,.66,.055),(math.pi/2+2.2,.42,.085)):s.line([P(M,y,.14,a+math.pi),P(M,y,l,a)],w*1.6,INK,.01,1,.01);s.line([P(M,y,.14,a+math.pi),P(M,y,l,a)],w,0xd23c30,.02,1,.02)
    s.disc(M,y,.10,0x8c2a22,.03,.03);seam(s,w=.024);s.dirt(.20,2.6,4);save(s,'kair03',sat=1.05,mean=86,con=1.14)
ALL=dict(kair01=k01,kair04=k04,kair05=k05,kair06=k06,kair07=k07,kair08=k08,kair09=k09,kair10=k10,kair02=k02,kair03=k03)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    board([n for n in ALL if os.path.exists(f'{OUT}/{n}.webp')],'/tmp/w/r17/sheets/doors5.jpg',cols=4)
