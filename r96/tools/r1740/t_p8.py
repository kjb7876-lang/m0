# 8부 바닥·벽: 지역마다 한 벌. (바닥 왼쪽, 벽 오른쪽) → bl/tiles/<이름>.webp, 방별 벽은 bl/decal
from tk2 import *
from t_end import wallfile
def veins(s,P,w,c,dh=.012,mix=1):
    """검은 신경선: 굵은 줄기 → 가는 가지"""
    for k,(pts,q) in enumerate(P):s.line(pts,w*q*1.7,rgb(c)*.55,dh*.4,.55*mix);s.line(pts,w*q,c,dh,mix,.01)
def wander(rs,x,y,a,l,st=.12,b=.30):
    p=[(x,y)];t=0
    while t<l:a+=rs.uniform(-b,b);x+=math.cos(a)*st;y+=math.sin(a)*st;p.append((x,y));t+=st
    return p
# 하나로 묶인 악몽: 신도들을 뉘어 둔 회당. 짙은 자두빛 돌판 사이 홈으로 검은 신경선이 흐른다
def c1floor():
    s=Surf(0x4a4048,71);ph(s,'marble_01',2.25,0x57495a,.0,.8,.006);s.grid(1.125,pal=(0x5a4c5a,0x4f4350,0x635462),gap=.05,dh=.02,bevel=.03,grout=.30,mask=np.full((S,S),.70,np.float32));rs=np.random.RandomState(3)
    for y in(1.125,3.375):s.line([(0,y),(T,y)],.085,0x191219,-.03);s.line([(0,y+.004),(T,y+.004)],.034,0x8a2a28,.012)
    s.line([(2.25,0),(2.25,T)],.060,0x191219,-.03);s.disc(2.25,1.125,.13,0x2a2028,.02,.03);s.disc(2.25,1.125,.08,0xa03430,.012,.02);s.disc(2.25,3.375,.13,0x2a2028,.02,.03);s.disc(2.25,3.375,.08,0xa03430,.012,.02)
    s.cracks(3,5,.016,1.2,dark=.5);s.dirt(.22,2.4,3);s.tone(.86+.28*fbm(2,6,4));return s.finish(sat=.95,mean=84,con=1.18)
def c1wall():
    s=Surf(0x5c4a58,72,wall=True);ph(s,'painted_plaster_wall',2.25,0x6e5a68,.05,.9,.01)
    for i in range(3):x=i*1.5;s.box(x+.12,.44,x+1.38,2.42,0x614e5d,-.018,.03);s.box(x-.07,.24,x+.07,2.62,0x3b2f3a,.045,.02)
    s.box(0,0,T,.24,0x2c232b,.05,.02);s.box(0,.24,T,.29,0x8a6c42,.05,.01);s.box(0,2.60,T,2.72,0x3b2f3a,.05,.02)
    rs=np.random.RandomState(5);P=[]
    for x in(.75,2.25,3.75):
        P.append(([(x+.10*math.sin(q*5+x),.30+q*2.32) for q in np.linspace(0,1,22)],1))
        for k in range(4):y=.6+.5*k;P.append((wander(rs,x+.10*math.sin((y-.3)/2.32*5+x),y,(.5 if k%2 else 2.6),.55),.45))
    veins(s,P,.040,0x201520)
    # 흑장미단의 휘장: 핏빛 천에 검은 장미
    q=[(1.86,2.40),(2.64,2.40),(2.64,.92),(2.25,.66),(1.86,.92)];m=s.mask(q);s.add(m,0x8e2422,0,.012,set_h=.03)
    for x in(2.02,2.25,2.48):s.line([(x,2.36),(x+.012,1.0)],.034,0x6c1a1a,-.006,.6)
    for a,b in zip(q[1:],q[2:]+q[:1]):s.line([a,b],.026,0xa8803c,.008)
    s.line([(1.78,2.42),(2.72,2.42)],.055,0x6a4e2e,.03,1,.015)
    bl=0x120a0e;rim=0x8a2a2a;cx,cy=2.25,1.78;s.line([(cx,cy-.12),(cx+.015,cy-.40),(cx-.01,1.02)],.026,bl,.004)
    for sx,y in((1,1.34),(-1,1.22)):s.add(s.mask([(cx,y-.06),(cx+sx*.07,y+.05),(cx+sx*.20,y+.10),(cx+sx*.13,y-.02)]),bl,.004)
    for n,R,r,t0 in((6,.150,.105,.2),(5,.095,.085,.7),(4,.045,.062,.1)):
        for i in range(n):
            a=math.pi*2*i/n+t0;x,y=cx+R*math.cos(a),cy+R*math.sin(a);s.disc(x,y,r+.012,rim,.003,.004);s.disc(x,y,r,bl,.003,.01)
    s.disc(cx,cy,.030,rim,.003,.004);s.disc(cx,cy,.018,bl,.002,.004)
    s.dirt(.22,2.6,6);feet(s,.30);return s.finish(sat=.95,mean=104,con=1.15)
# 교주가 기다리는 전쟁: 살을 기르던 배양 공장. 물때 낀 흰 타일과 배수 격자, 붉은 줄
def c2floor():
    s=Surf(0x80807a,73);ph(s,'concrete_floor_02',2.25,0x86857e,.1,1.0,.008);s.grid(.5625,pal=(0x8d8c84,0x7f7e77,0x96958c),gap=.026,dh=.010,bevel=.012,grout=.45,mask=np.full((S,S),.72,np.float32))
    s.box(0,2.02,T,2.48,0x33343a,-.05,.02)
    for i in range(30):s.box(i*.15+.03,2.05,i*.15+.105,2.45,0x55585e,.045,.01)
    s.stain(1.0,1.0,.55,0x6a2f24,.38,3);s.stain(3.5,3.6,.62,0x5e2c22,.34,5);s.stain(3.2,.6,.36,0x54432c,.34,7);s.cracks(3,6,.018,1.2,dark=.5);s.dirt(.24,2.6,4);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.9,mean=104,con=1.14)
def c2wall():
    s=Surf(0xa2a49c,74,wall=True);ph(s,'painted_plaster_wall',2.25,0xaaaca3,.1,.8,.008);s.grid(.375,pal=(0xb4b6ad,0xa7a9a0,0xbabcb3),gap=.022,dh=.014,bevel=.012,grout=.48,x0=0,x1=T,y0=0,y1=1.52,mask=np.full((S,S),1,np.float32));s.box(0,1.50,T,1.60,0x8a2f28,.02,.01)
    for y,r,c in((2.02,.085,0x6d6f70),(2.30,.055,0x7a4a34)):s.box(0,y-r,T,y+r,c,.075,r);[s.box(x-.05,y-r-.03,x+.05,y+r+.03,0x4d4f52,.095,.02) for x in(.6,2.1,3.6)]
    s.box(0,0,T,.16,0x4b4d4e,.04,.02)
    for x,y,r in((.6,1.98,.26),(3.62,1.30,.30),(2.1,.55,.22)):s.stain(x,y-.2,r,0x6b3a22,.34,int(x*9))
    s.dirt(.26,2.4,6,stretch=(.6,1.8));feet(s,.32);return s.finish(sat=.9,mean=122,con=1.13)
# 돌아오는 현실의 기억: 서로 다른 두 현실이 한 건물로 이어 붙었다
def c5floor():
    s=Surf(0x6f6a63,75);ph(s,'concrete_floor_02',2.25,0x77726a,.1,1,.008);s.tone(.86+.28*fbm(2,6,4));s.cracks(4,4,.024,1.6,dark=.5);s.dirt(.22,2.6,3);return s.finish(sat=.9,mean=94,con=1.12)
def c5wall():
    """복도: 두 벽돌이 어긋나 만나는 이음매"""
    s=Surf(0x7a5a4a,76,wall=True);s.grid(.375,.14,pal=(0x8f5a48,0x7f4e3e,0x9a6450),gap=.022,dh=.022,bevel=.014,off=.5,grout=.42,x0=0,x1=2.25,y0=0,y1=T);s.grid(.5,.25,pal=(0x8f918d,0x82847f,0x9b9d98),gap=.024,dh=.022,bevel=.014,off=.5,grout=.42,x0=2.25,x1=T,y0=0,y1=T)
    rs=np.random.RandomState(4);P=[(2.25+rs.uniform(-.12,.12),y) for y in np.linspace(0,T,34)];s.line(P,.16,0x59514a,-.03);s.line(P,.10,0xa79b86,.045,1,.02);s.box(0,0,T,.18,0x3d3631,.04,.02);s.dirt(.24,2.6,6);feet(s,.30);return s.finish(sat=.9,mean=108,con=1.12)
def c5a():
    """붉은 벽돌 교실 같은 현실: 아랫단 널, 크림 회벽"""
    s=Surf(0xb3a284,77,wall=True);ph(s,'beige_wall_001',2.25,0xbfae8e,.1,.8,.008);s.box(0,0,T,1.02,0x6f4c34,.02,.01)
    for i in range(15):s.box(i*.3+.012,.18,i*.3+.288,.96,0x7a5439,.012,.012)
    s.box(0,.97,T,1.08,0x5a3b28,.05,.02);s.box(0,0,T,.18,0x4a3020,.045,.02);s.dirt(.18,2.4,6);feet(s,.24);return s.finish(sat=.95,mean=126,con=1.1)
def c5b():
    """잿빛 콘크리트 현실: 거푸집 자국과 볼트 구멍"""
    s=Surf(0x8b8f90,78,wall=True);ph(s,'concrete_wall_006',2.25,0x92989a,.0,1.1,.010)
    for i in range(2):
        x=i*2.25;s.box(x+.01,0,x+.03,T,0x5b6062,-.02,.005)
        for y in(.5,1.6,2.45):
            for dx in(.35,1.9):s.disc(x+dx,y,.045,0x474b4d,-.03,.012)
    s.box(0,1.36,T,1.38,0x62676a,-.015,.004);s.box(0,0,T,.14,0x3f4446,.03,.01);s.stain(1.2,1.9,.42,0x5a5f60,.4,3);s.dirt(.2,2.4,6,stretch=(.6,2));feet(s,.28);return s.finish(sat=.8,mean=118,con=1.12)
# 처음 세웠던 목표: 저항군이 두 갈래로 나뉜 지하 작전로. 콘크리트와 갈래 번호띠
def c6floor():
    s=Surf(0x6a7072,79);ph(s,'concrete_floor_02',2.25,0x6c7375,.0,1.1,.008)
    for k in(0,2.25):s.line([(k,0),(k,T)],.035,0x2e3335,-.02);s.line([(0,k),(T,k)],.035,0x2e3335,-.02)
    for x,y in((.35,.35),(2.6,.35),(.35,2.6),(2.6,2.6)):s.disc(x,y,.035,0x3b4143,-.015,.008)
    s.cracks(4,9,.020,1.4,dark=.5);s.stain(3.3,1.3,.5,0x3f4547,.38,2);s.stain(1.2,3.4,.44,0x4b4338,.30,3);s.dirt(.22,2.4,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.9,mean=88,con=1.15)
def c6wall():
    s=Surf(0x7b8486,80,wall=True);ph(s,'concrete_wall_006',2.25,0x828c8f,.0,1.0,.010);s.box(0,0,T,.20,0x363d40,.05,.02)
    for x in(0,2.25,4.5):s.box(x-.10,.2,x+.10,2.7,0x5a6467,.05,.03)
    s.box(0,1.62,T,1.74,0x9c3a34,0,0);s.box(0,1.46,T,1.58,0x3d7fa0,0,0)
    for y,r in((2.18,.05),(2.34,.035),(2.46,.035)):s.box(0,y-r,T,y+r,0x474f52,.06,r)
    for x in(1.1,3.3):s.box(x-.05,2.10,x+.05,2.54,0x30373a,.08,.015)
    s.tone(1-.18*np.clip((fbm(5,4,4)-.55)*5,0,1));s.dirt(.22,2.6,6);feet(s,.30);return s.finish(sat=.9,mean=112,con=1.12)
# 사몽의 문턱: 세 층의 자아를 거두는 방. 검은 돌에 금 선을 박았다
def c3floor():
    s=Surf(0x3c3834,81);ph(s,'marble_01',2.25,0x46403c,.0,1.0,.006);s.grid(2.25,pal=(0x4a443f,0x3f3a36),chk=True,gap=.03,dh=.012,bevel=.02,grout=.35,mask=np.full((S,S),.60,np.float32));g=0xb48a3e
    for cx,cy in((0,0),(T,0),(0,T),(T,T),(2.25,2.25)):
        for r in(.98,.86):t=np.linspace(0,2*math.pi,60);s.line([(cx+r*math.cos(a),cy+r*math.sin(a)) for a in t],.022 if r>.9 else .012,g,.006)
    s.line([(0,2.25),(1.27,2.25)],.020,g,.006);s.line([(3.23,2.25),(T,2.25)],.020,g,.006);s.line([(2.25,0),(2.25,1.27)],.020,g,.006);s.line([(2.25,3.23),(2.25,T)],.020,g,.006)
    for k in range(3):a=k*2*math.pi/3-math.pi/2;s.disc(2.25+.62*math.cos(a),2.25+.62*math.sin(a),.13,g,.008,.01);s.disc(2.25+.62*math.cos(a),2.25+.62*math.sin(a),.09,(0x7a2c2a,0x9a7a34,0x4a4478)[k],.002,.01)
    s.cracks(2,3,.014,1.0,dark=.5);s.dirt(.18,2.4,3);s.tone(.86+.28*fbm(2,6,4));return s.finish(sat=1.05,mean=78,con=1.2)
def c3wall():
    s=Surf(0x5a4b3a,82,wall=True);ph(s,'marble_01',2.25,0x5d5046,.0,.9,.006);g=0xa98242
    for i in range(3):
        x=i*1.5+.75;s.box(x-.55,.42,x+.55,2.0,0x4a4038,-.025,.03);t=np.linspace(0,math.pi,24);s.add(s.mask([(x+.55*math.cos(a),2.0+.45*math.sin(a)) for a in t]),0x4a4038,-.025,.03);s.line([(x-.55,.42),(x-.55,2.0)]+[(x-.55*math.cos(a),2.0+.45*math.sin(a)) for a in t]+[(x+.55,.42)],.035,g,.02)
        s.box(i*1.5-.09,.26,i*1.5+.09,2.7,0x6b5d50,.05,.03)
    s.box(0,0,T,.26,0x2f2823,.055,.02);s.box(0,.26,T,.31,g,.05,.01);s.box(0,2.62,T,2.72,g,.05,.01);s.dirt(.22,2.6,6);feet(s,.28);return s.finish(sat=1,mean=106,con=1.14)
# 교주의 사몽: 뒤집힌 제단이 매달린 어둠. 검은 살결 돌에 붉은 핏줄
def c4floor():
    s=Surf(0x35292d,83);ph(s,'rock_wall_08',2.8,0x43333a,.0,.9,.03);rs=np.random.RandomState(8);P=[]
    for k in range(7):P.append((wander(rs,rs.uniform(0,T),rs.uniform(0,T),rs.uniform(0,6.3),2.6,.12,.35),1 if k<3 else .5))
    veins(s,P,.040,0x7a2430,.012);s.tone(.80+.40*fbm(1.8,6,4));s.dirt(.2,2.4,3);return s.finish(sat=1,mean=70,con=1.22)
def c4wall():
    s=Surf(0x4a3a40,84,wall=True);ph(s,'rock_wall_08',2.8,0x57444c,.0,1.0,.05);rs=np.random.RandomState(9)
    for i in range(9):x=.25+i*.5+rs.uniform(-.08,.08);s.box(x-.07,0,x+.07,T,0x503d46,.05,.07,.6)
    P=[([(x+.12*math.sin(q*6+x*3),.05+q*2.9) for q in np.linspace(0,1,26)],1) for x in(.6,1.9,3.1,4.1)]
    for x in(.6,1.9,3.1,4.1):
        for k in range(3):y=.7+.7*k;P.append((wander(rs,x+.12*math.sin((y-.05)/2.9*6+x*3),y,rs.choice([.4,2.7]),.6),.45))
    veins(s,P,.038,0x7e2632,.02);s.dirt(.2,2.6,6);feet(s,.34);return s.finish(sat=1,mean=92,con=1.2)
# 남겨진 몽세: 새벽빛 도는 옅은 돌길과 잔디
def v0floor():
    s=Surf(0x8e8a76,85);ph(s,'forrest_ground_01',2.25,0x73794e,.25,.9,.02);n=fbm(2.2,14,5);k=np.clip((n-.34)/.10,0,1);s.grid(.9,.62,pal=(0xa9a494,0x9a9585,0xb4af9f),gap=.07,dh=.03,bevel=.05,off=.4,grout=.5,var=.09,mask=k);s.dirt(.14,2.4,3);s.tone(.90+.20*fbm(2,6,4));return s.finish(sat=1,mean=116,con=1.12)
def v0wall():
    s=Surf(0x9a927e,86,wall=True);s.grid(.75,.38,pal=(0xaaa28e,0x9b937f,0xb6ae9a),gap=.05,dh=.04,bevel=.05,off=.5,grout=.42,var=.10);s.dirt(.4,2.2,8,color=0x66704a,lo=.52,hi=.8);s.box(0,0,T,.16,0x6b6a50,.03,.03);s.dirt(.18,2.4,6);feet(s,.26);return s.finish(sat=1,mean=120,con=1.12)
LOOKS={'p8bind':(c1floor,c1wall),'p8war':(c2floor,c2wall),'p8real':(c5floor,c5wall),'p8goal':(c6floor,c6wall),'p8gate':(c3floor,c3wall),'p8dream':(c4floor,c4wall),'p8left':(v0floor,v0wall)}
WALLS={'c5-w-a':c5a,'c5-w-b':c5b}
# 게임 안 수묵 필터가 채도를 절반쯤 덜어 낸다 → 그만큼 미리 올려 둔다(밝기는 조금만)
VIV={'p8bind':(2.0,1.22),'p8war':(1.7,1.12),'p8real':(1.8,1.12),'p8goal':(1.6,1.20),'p8gate':(1.9,1.25),'p8dream':(2.1,1.30),'p8left':(1.8,1.05)}
def vivid(o,n):
    sat,gain=VIV[n];L=(o*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True);mx=o.max(-1,keepdims=True);S=(mx-o.min(-1,keepdims=True))/np.maximum(mx,.05);w=np.clip(1-(S-.22)*3.2,0,1);return np.clip((L+(o-L)*(1+(sat-1)*w))*(1+(gain-1)*np.maximum(w,.35)),0,1)
if __name__=='__main__':
    a=sys.argv[1:] or list(LOOKS)+list(WALLS)
    for n in a:
        if n in LOOKS:look(n,vivid(LOOKS[n][0](),n),vivid(LOOKS[n][1](),n))
        else:wallfile(n,WALLS[n]())
    show([n for n in LOOKS if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p8.jpg',cols=3)
