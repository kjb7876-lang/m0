# 4부 바닥·벽: 젖은 풀밭(중립 지역) · 고블린 숲길 · 폭풍 속 성벽 · 갯마을 모래밭 · 약초 마을 마당 · 예배당 · 두 아이의 꿈이 만난 자리
from t_p5 import *

def tufts(s,n,rs,pal,l=(.07,.17),w=.016,dirs=None,dh=.010,k=3):
    """풀포기: 한 뿌리에서 서너 가닥이 부채처럼 퍼진다"""
    for _ in range(n):
        x,y=rs.uniform(0,T,2);a0=rs.uniform(0,6.28) if dirs is None else rs.uniform(*dirs);c=int(rs.choice(pal))
        for j in range(k):
            a=a0+(j-(k-1)/2)*rs.uniform(.25,.50);q=rs.uniform(*l);s.line([(x,y),(x+q*.55*math.cos(a),y+q*.55*math.sin(a)),(x+q*math.cos(a+.22),y+q*math.sin(a+.22))],w*rs.uniform(.7,1.2),c,dh,1,.008)
def leaves(s,n,rs,pal,r=(.03,.06)):
    for _ in range(n):
        x,y=rs.uniform(.05,T-.05,2);a=rs.uniform(0,6.28);l=rs.uniform(*r);q=l*.42;s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+q*math.cos(a+1.57),y+q*math.sin(a+1.57)),(x-l*math.cos(a),y-l*math.sin(a)),(x-q*math.cos(a+1.57),y-q*math.sin(a+1.57))]),np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.85,1.12),0,1),.010,.008)
def pebbles(s,n,rs,pal,r=(.03,.09),dh=.03):
    for _ in range(n):
        x,y=rs.uniform(.06,T-.06,2);q=rs.uniform(*r);P=[(x+q*rs.uniform(.82,1.12)*math.cos(a),y+q*rs.uniform(.70,.98)*math.sin(a)) for a in np.linspace(0,6.28,10)[:-1]];s.add(s.mask(P),np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.88,1.10),0,1),dh*q/.06,q*.55,.95)
def wet(s,seed,lo=.60,col=0x2a3238,amt=.70,sc=1.5):
    """물이 고인 자리: 하늘빛이 얇게 비친다"""
    n=fbm(sc,seed,6);k=np.clip((n-lo)/.05,0,1)*amt;r=fbm(20,seed+4,3,(5,1))[...,None];c=rgb(col)*(.80+.5*r);s.c=s.c*(1-k[...,None])+c*k[...,None];s.h=s.h*(1-k*.92)-k*.004;e=np.clip(1-np.abs(n-lo-.012)/.014,0,1)*amt*.45;s.c=s.c*(1-e[...,None])+rgb(0x9aa6ae)*e[...,None];return s
# ── last304 젖은 풀밭 ──
G4=(0x7f8f58,0x6b7d4a,0x93a067,0x586b40)
def n_grass():
    """젖은 풀밭: 눌린 풀결과 토끼풀, 군데군데 고인 물"""
    s=Surf(0x47542f,401);ph(s,'leafy_grass',2.25,0x5d6c42,.30,.95,.05);n=fbm(2.2,5,5);k=np.clip((n-.50)/.22,0,1)[...,None];s.c=s.c*(1-k*.45)+rgb(0x8a8a58)*k*.45*(.6+.8*fbm(60,6,2)[...,None]);rs=np.random.RandomState(41)
    tufts(s,300,rs,G4,(.08,.19),.017);[s.disc(*rs.uniform(.1,T-.1,2),rs.uniform(.016,.026),0xcfd0bd,.010,.010) for _ in range(34)];pebbles(s,9,rs,(0x878a86,0x74786f),(.04,.10));wet(s,71,.66,0x3a454c,.72);s.dirt(.16,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=94,con=1.13)
def n_bank():
    """풀밭 가장자리 흙둑: 묻힌 돌과 늘어진 뿌리, 윗자락의 풀"""
    s=Surf(0x57503f,402,wall=True);ph(s,'brown_mud_03',2.25,0x6a6049,.18,.8,.05);rs=np.random.RandomState(42)
    for y,h in((.02,.52),(.50,.46),(.98,.42),(1.42,.40),(1.84,.36)):
        x=-rs.uniform(0,.5)
        while x<T:
            l=rs.uniform(.45,.95);
            if rs.rand()<.72:
                X,Y=x+l/2,y+h/2;P=[(X+l*.47*rs.uniform(.86,1.05)*math.cos(a),Y+h*.44*rs.uniform(.86,1.05)*math.sin(a)) for a in np.linspace(0,6.28,11)[:-1]];s.add(s.mask(P),np.clip(rgb(int(rs.choice((0x7f8074,0x707268,0x8c8c7e))))*rs.uniform(.9,1.08),0,1),.06,.07,.95)
            x+=l
    for _ in range(16):
        x=rs.uniform(0,T);y=2.35;P=[(x,y)]
        for _ in range(7):x+=rs.uniform(-.10,.10);y-=rs.uniform(.12,.24);P.append((x,y))
        s.line(P,rs.uniform(.022,.042),0x40341f,.02,1,.016)
    s.box(0,2.30,T,T,0x55653a,.05,.05);tufts(s,0,rs,G4)
    for _ in range(230):x=rs.uniform(0,T);y=2.42+rs.uniform(-.06,.3);l=rs.uniform(.18,.46);s.line([(x,y),(x+rs.uniform(-.06,.06),y-l*.6),(x+rs.uniform(-.10,.10),y-l)],.020,int(rs.choice(G4)),.012,1,.01)
    feet(s,.42);s.dirt(.18,2.4,6);return s.finish(sat=1.02,mean=88,con=1.15)
def n_heath():
    """둑 위 웃자란 풀과 히스"""
    s=Surf(0x4a5533,403);ph(s,'sparse_grass',2.25,0x5f6a40,.25,1.0,.06);rs=np.random.RandomState(43);tufts(s,520,rs,(0x8a9558,0x9a9d62,0x6d7c48,0x77704a),(.12,.28),.020,k=4,dh=.016);[s.disc(*rs.uniform(.1,T-.1,2),rs.uniform(.020,.034),int(rs.choice((0x8d6f86,0x9d8497))),.014,.012) for _ in range(60)];s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.0,mean=100,con=1.16)
def n_path():
    """수레가 지나간 진흙 길: 바퀴 자국과 발자국에 고인 물"""
    s=Surf(0x5b4c38,404);ph(s,'brown_mud_leaves_01',2.25,0x6d5c44,.22,.95,.05);rs=np.random.RandomState(44);pebbles(s,40,rs,(0x8a8273,0x776f62,0x98907f),(.025,.075));tufts(s,46,rs,G4,(.06,.13),.014);wet(s,75,.60,0x434d54,.78,1.8);s.dirt(.18,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=92,con=1.15)
# ── last305 고블린 숲길 ──
def o_floor():
    """어두운 숲 바닥: 묵은 잎과 이끼, 드러난 뿌리"""
    s=Surf(0x3c3a28,411);ph(s,'forest_leaves_03',2.25,0x5b5138,.30,.95,.05);rs=np.random.RandomState(51);m=fbm(2.2,9,6);k=(np.clip((m-.52)/.10,0,1)*.80)[...,None];s.c=s.c*(1-k)+(rgb(0x3f5030)*(.6+.8*fbm(70,8,2)[...,None]))*k
    for _ in range(9):
        x,y=rs.uniform(0,T,2);a=rs.uniform(0,6.28);P=[(x,y)]
        for _ in range(15):a+=rs.uniform(-.45,.45);x+=.13*math.cos(a);y+=.13*math.sin(a);P.append((x,y))
        s.line(P,rs.uniform(.040,.075),0x54452f,.04,1,.03)
    leaves(s,130,rs,(0x9a7038,0x7b5a30,0x6a6a3a,0x8f4f2c));tufts(s,70,rs,(0x6d7a44,0x586a3c),(.07,.15),.015);pebbles(s,12,rs,(0x74766f,0x666a62),(.04,.11));s.tone(.84+.30*fbm(1.6,6,4));return s.finish(sat=1.02,mean=84,con=1.16)
def o_bank():
    """숲 둑: 얽힌 뿌리와 이끼 낀 바위, 가시덤불 윗자락"""
    s=Surf(0x4a402e,412,wall=True);ph(s,'brown_mud_leaves_01',2.25,0x5a4c36,.2,.9,.05);rs=np.random.RandomState(52)
    for _ in range(11):
        X,Y,l,h=rs.uniform(0,T),rs.uniform(.15,1.7),rs.uniform(.3,.62),rs.uniform(.22,.42);P=[(X+l*rs.uniform(.86,1.05)*math.cos(a),Y+h*rs.uniform(.86,1.05)*math.sin(a)) for a in np.linspace(0,6.28,11)[:-1]];s.add(s.mask(P),np.clip(rgb(int(rs.choice((0x6d7068,0x5e625a,0x7a7c70))))*rs.uniform(.9,1.08),0,1),.07,.08,.95)
    m=fbm(3,19,5);k=(np.clip((m-.58)/.08,0,1)*.7)[...,None];s.c=s.c*(1-k)+rgb(0x53683a)*k
    for _ in range(20):
        x=rs.uniform(0,T);y=2.5;P=[(x,y)]
        for _ in range(9):x+=rs.uniform(-.17,.17);y-=rs.uniform(.12,.32);P.append((x,max(0,y)))
        s.line(P,rs.uniform(.035,.085),int(rs.choice((0x5a4830,0x4a3b28,0x665338))),.05,1,.035)
    s.box(0,2.36,T,T,0x3c4a2a,.06,.06)
    for _ in range(26):
        x=rs.uniform(0,T);y=rs.uniform(2.2,2.6);P=[(x,y)];a=rs.uniform(-.6,.6)-1.0
        for _ in range(8):a+=rs.uniform(-.5,.5);x+=.10*math.cos(a);y+=.10*math.sin(a);P.append((x,y))
        s.line(P,.020,0x3a4a28,.02,1,.012)
    leaves_at=[(rs.uniform(.05,T-.05),rs.uniform(2.0,2.75)) for _ in range(120)]
    for x,y in leaves_at:a=rs.uniform(0,6.28);l=rs.uniform(.04,.08);s.add(s.mask([(x+l*math.cos(a),y+l*math.sin(a)),(x+l*.45*math.cos(a+1.57),y+l*.45*math.sin(a+1.57)),(x-l*math.cos(a),y-l*math.sin(a)),(x-l*.45*math.cos(a+1.57),y-l*.45*math.sin(a+1.57))]),int(rs.choice((0x5f7040,0x4c5e34,0x72804a))),.012,.01)
    feet(s,.42);return s.finish(sat=1.02,mean=82,con=1.17)
def o_top():
    s=Surf(0x3c4228,413);ph(s,'forest_leaves_03',2.25,0x55563a,.25,1.0,.06);rs=np.random.RandomState(53);m=fbm(2.4,9,6);k=(np.clip((m-.44)/.12,0,1)*.8)[...,None];s.c=s.c*(1-k)+(rgb(0x46582f)*(.6+.8*fbm(70,8,2)[...,None]))*k;tufts(s,330,rs,(0x72804a,0x5f7040,0x86824e),(.12,.26),.020,k=4,dh=.016);leaves(s,60,rs,(0x9a7038,0x7b5a30));s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.0,mean=96,con=1.17)
def o_path():
    """늑대와 고블린이 다져 놓은 숲길"""
    s=Surf(0x54432f,414);ph(s,'brown_mud_leaves_01',2.25,0x66533a,.25,.95,.05);rs=np.random.RandomState(54);leaves(s,60,rs,(0x9a7038,0x7b5a30,0x8f4f2c));pebbles(s,26,rs,(0x7d776b,0x6a665c),(.03,.08))
    for _ in range(16):
        x,y,a=rs.uniform(.2,T-.2),rs.uniform(.2,T-.2),rs.uniform(0,6.28);s.disc(x,y,.050,0x35291c,-.02,.02)
        for j in(-.8,-.27,.27,.8):s.disc(x+.085*math.cos(a+j),y+.085*math.sin(a+j),.020,0x35291c,-.015,.012)
    s.dirt(.18,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=88,con=1.16)
# ── last301 폭풍 속 성벽 ──
SL=(0x656c78,0x5a616d,0x717884,0x4f5662)
def b_floor():
    """성벽 위 판석: 빗물이 번들거리고 틈에 소금기가 앉았다"""
    s=Surf(0x2f343d,421);rs=np.random.RandomState(61);y=0
    for h in(.90,.72,1.05,.83,1.0):
        x=-rs.uniform(0,.7)
        while x<T:
            l=rs.uniform(.85,1.55);a,b=max(0,x),min(T,x+l);x+=l
            if b-a<.06:continue
            c=np.clip(rgb(int(rs.choice(SL)))*rs.uniform(.90,1.08),0,1);s.add(s.mask(s.rect(a+.020,y+.020,b-.020,min(T,y+h)-.020)),c,.032*rs.uniform(.6,1.4),.045,.95)
        y+=h
    ph(s,'castle_wall_slates',2.25,0x646b77,.0,.45,.01,m=(np.full((S,S),.35,np.float32),(0,S,0,S)));s.cracks(5,6,.020,1.2,dark=.42);n=fbm(3,9,5);k=np.clip((n-.62)/.1,0,1)[...,None]*.45;s.c=s.c*(1-k)+rgb(0x4c584c)*k;wet(s,81,.58,0x39434f,.72,1.6);s.dirt(.18,2.6,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.04,mean=88,con=1.17)
def b_wall():
    """바닷바람에 깎인 성벽: 큰 돌, 화살 틈, 소금 얼룩, 이 빠진 성가퀴 띠"""
    s=Surf(0x33373f,422,wall=True);rs=np.random.RandomState(62);stones(s,SL,rs,(.62,.56,.52,.50),dh=.055,bev=.06,gap=.028,lens=(.75,1.5));g=fbm(50,4,3);s.tone(.88+.24*g);s.box(0,0,T,.34,0x4a515c,.08,.06)
    for x in(1.125,3.375):
        s.box(x-.24,.86,x+.24,2.02,0x7a818d,.05,.04);s.box(x-.050,.98,x+.050,1.90,0x0e1116,-.12,.02);s.box(x-.17,1.38,x+.17,1.48,0x0e1116,-.12,.02)
    s.box(0,2.20,T,2.42,0x757c88,.085,.04);[s.box(i*.5+.10,2.06,i*.5+.36,2.22,0x5b626e,.07,.03) for i in range(9)]
    for i in range(5):
        if i!=3:s.box(max(0,i*1.0-.05),2.42,min(T,i*1.0+.56),2.86,0x6a717d,.07,.05)
    s.box(0,2.86,T,T,0x5a616d,.03,.03);n=fbm(3.0,33,6,(1,.35));k=(np.clip((n-.62)/.10,0,1)*.38)[...,None];s.c=s.c*(1-k)+rgb(0xaeb6bb)*k;m=fbm(2.6,37,6);k=(np.clip((m-.62)/.08,0,1)*.5)[...,None];s.c=s.c*(1-k)+rgb(0x41503f)*k;s.cracks(6,8,.022,1.3,dark=.38);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.40);return s.finish(sat=1.04,mean=92,con=1.17)
def b_sea():
    """성벽 아래의 검은 바다"""
    s=Surf(0x0d141c,423);x=np.linspace(0,T,S,dtype=np.float32)[None];y=np.linspace(0,T,S,dtype=np.float32)[:,None];n=fbm(1.6,3,6);n2=fbm(5,5,5,(2,1));w=.5+.5*np.sin((y*2.2+n*4.6)*2.6+x*.25);v=np.clip(.12+.55*w**2+.35*(n2-.45),0,1)[...,None];s.c=rgb(0x070c12)*(1-v)+rgb(0x2b3d4c)*v;f=np.clip((w-.90)/.08,0,1)*np.clip((fbm(9,7,4)-.50)/.10,0,1);s.c=s.c*(1-f[...,None]*.75)+rgb(0xaebcc4)*f[...,None]*.75;return np.clip(s.c,0,1)
# ── last302 갯마을 ──
def j_sand():
    """젖은 모래밭: 물결이 남긴 결, 조개껍데기, 부서진 기와 조각"""
    s=Surf(0x6d6452,431);ph(s,'coast_sand_01',2.25,0x8b8069,.20,.9,.05);rs=np.random.RandomState(71);x=np.linspace(0,T,S,dtype=np.float32)[None];y=np.linspace(0,T,S,dtype=np.float32)[:,None];n=fbm(1.5,4,5);r=np.sin((y*1.0+x*.25+n*1.6)*13);s.h+=r*.010;s.tone(1+.055*r);pebbles(s,36,rs,(0x8d8a82,0x6f6d68,0xa39e90),(.02,.05))
    for _ in range(20):X,Y=rs.uniform(.1,T-.1,2);a=rs.uniform(0,6.28);l=.045;s.add(s.mask([(X+l*math.cos(a+t),Y+l*math.sin(a+t)) for t in(-1.2,-.6,0,.6,1.2)]+[(X-l*.6*math.cos(a),Y-l*.6*math.sin(a))]),0xd8cfba,.014,.012)
    for _ in range(9):X,Y=rs.uniform(.2,T-.2,2);a=rs.uniform(0,6.28);l=rs.uniform(.07,.13);s.add(s.mask([(X+l*math.cos(a+t)*q,Y+l*math.sin(a+t)*q) for t,q in((0,1),(1.3,.8),(2.6,1.1),(4.2,.7),(5.3,.95))]),0x3e4148,.025,.02)
    wet(s,83,.60,0x46505c,.62,1.4);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.0,mean=102,con=1.12)
def j_yard():
    """마을 마당: 다져진 흙과 박힌 막돌"""
    s=Surf(0x5f5544,432);ph(s,'dry_ground_01',2.25,0x7b6f59,.15,.7,.04);rs=np.random.RandomState(72);pebbles(s,30,rs,(0x8a867a,0x77746a,0x9a9484),(.05,.16),.028);pebbles(s,60,rs,(0x8a867a,0x68655c),(.015,.035));tufts(s,34,rs,(0x7a7f56,0x656a48),(.05,.11),.013);s.dirt(.22,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.0,mean=98,con=1.14)
def dolstone(s,rs,y0,y1,pal,big=(.24,.44)):
    """막돌 쌓기: 크기가 다른 둥근 돌"""
    y=y0
    while y<y1-.05:
        h=min(rs.uniform(.20,.34),y1-y);x=-rs.uniform(0,.3)
        while x<T:
            l=rs.uniform(*big);X,Y=x+l/2,y+h/2+rs.uniform(-.02,.02);P=[(X+l*.50*rs.uniform(.88,1.0)*abs(math.cos(a))**.8*np.sign(math.cos(a)),Y+h*.50*rs.uniform(.88,1.0)*abs(math.sin(a))**.8*np.sign(math.sin(a))) for a in np.linspace(0,6.28,13)[:-1]];s.add(s.mask(P),np.clip(rgb(int(rs.choice(pal)))*rs.uniform(.88,1.10),0,1),.05*rs.uniform(.7,1.2),.05,.95);x+=l
        y+=h
def giwacap(s,y=2.18):
    """담 위에 얹은 기와"""
    s.box(0,y,T,y+.10,0x4a3a2a,.05,.03);s.box(0,y+.10,T,y+.62,0x33363d,.05,.03)
    for i in range(15):x=i*.30+.15;s.box(x-.075,y+.12,x+.075,y+.62,0x474b54,.055,.045);s.disc(x,y+.13,.082,0x565a63,.03,.025);s.disc(x,y+.13,.040,0x3a3d45,.004,.01)
    s.box(0,y+.58,T,y+.74,0x3c4048,.075,.05);s.box(0,y+.74,T,T,0x2b2e35,.03,.03)
def j_wall():
    """갯마을 돌담: 막돌과 흙, 위에는 이 빠진 기와"""
    s=Surf(0x5a4f3c,433,wall=True);ph(s,'brown_mud_03',2.25,0x6b5e48,.1,.7,.03);rs=np.random.RandomState(73);dolstone(s,rs,.0,1.52,(0x7d7f80,0x6b6e70,0x8d8d88,0x74705f));s.box(0,1.50,T,2.20,0x84745a,.03,.03);ph(s,'brown_mud_03',2.25,0x8a795d,.1,.5,.02,m=(lambda q:(q[0]*.8,q[1]))(s.mask(s.rect(0,1.52,T,2.18))));[s.disc(rs.uniform(.1,T-.1),rs.uniform(1.6,2.1),rs.uniform(.03,.07),0x77736a,.03,.03) for _ in range(26)];giwacap(s);s.cracks(4,8,.018,1.0,dark=.4);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.38);return s.finish(sat=1.02,mean=96,con=1.15)
def j_dune():
    """담 너머 언덕: 모래에 뿌리내린 갯풀과 솔잎"""
    s=Surf(0x5a5840,434);ph(s,'aerial_beach_01',2.25,0x6e6a4e,.15,.7,.04);rs=np.random.RandomState(74);tufts(s,420,rs,(0x7f8458,0x969468,0x68704a,0x8a7c54),(.12,.26),.018,k=4,dh=.016);s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.0,mean=100,con=1.15)
# ── last303 약초 마을 ──
def i_floor():
    """약초를 널던 마당: 고운 흙, 흩어진 약재와 마른 잎"""
    s=Surf(0x625642,441);ph(s,'dry_ground_01',2.25,0x857760,.12,.6,.03);rs=np.random.RandomState(81);pebbles(s,40,rs,(0x8a867a,0x77746a),(.02,.06));leaves(s,90,rs,(0x8c7a48,0x6f7a4a,0x9a6b3c,0xb09a64),(.025,.055))
    for _ in range(26):x,y=rs.uniform(.1,T-.1,2);a=rs.uniform(0,6.28);l=rs.uniform(.05,.10);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],.022,int(rs.choice((0xb49a6c,0x9c7f52))),.012,1,.012)
    m=fbm(2.4,9,6);k=(np.clip((m-.58)/.10,0,1)*.6)[...,None];s.c=s.c*(1-k)+(rgb(0x55633f)*(.6+.8*fbm(70,8,2)[...,None]))*k;tufts(s,60,rs,(0x7a8453,0x616c45),(.06,.13),.014);s.dirt(.20,2.4,3);s.tone(.86+.28*fbm(1.6,6,4));return s.finish(sat=1.02,mean=98,con=1.13)
def i_wall():
    """약초 마을 담: 흙벽에 줄지어 매단 약초 다발"""
    s=Surf(0x6b5d46,442,wall=True);ph(s,'brown_mud_03',2.25,0x8b7a5e,.1,.6,.03);rs=np.random.RandomState(82);dolstone(s,rs,.0,.86,(0x7d7f7c,0x6b6e6a,0x8d8d84));
    for x in(0,1.5,3.0,4.5):s.box(max(0,x-.10),.80,min(T,x+.10),2.20,0x5a432c,.05,.03)
    s.box(0,1.98,T,2.08,0x5a432c,.055,.02)
    for i in range(12):
        x=.30+i*.36
        if min(abs(x-q) for q in(0,1.5,3.0,4.5))<.16:continue
        c=int((0x6d7a48,0x8c7a48,0x7d5c3a,0x55683e)[i%4]);L=rs.uniform(.46,.66);s.line([(x,2.0),(x,1.92)],.022,0xb39b68,.02)
        for _ in range(16):a=rs.uniform(-.13,.13);s.line([(x+a*.2,1.90),(x+a*.8,1.90-L*.6),(x+a*1.2,1.90-L*rs.uniform(.8,1.05))],.026,np.clip(rgb(c)*rs.uniform(.8,1.2),0,1),.030,1,.02)
        s.box(x-.05,1.78,x+.05,1.86,0xb39b68,.04,.02)
    giwacap(s);s.cracks(4,8,.018,1.0,dark=.4);s.dirt(.22,2.4,6,stretch=(.6,1.9));feet(s,.36);return s.finish(sat=1.04,mean=98,con=1.15)
def i_top():
    s=Surf(0x4c5236,443);ph(s,'sparse_grass',2.25,0x616844,.2,1.0,.05);rs=np.random.RandomState(83);tufts(s,420,rs,(0x7f8a55,0x96985f,0x657348),(.11,.24),.018,k=4,dh=.016);[s.disc(*rs.uniform(.1,T-.1,2),rs.uniform(.022,.036),int(rs.choice((0xd8d2bd,0xc9b06a,0x9a86a8))),.014,.012) for _ in range(70)];s.tone(.84+.32*fbm(1.8,6,4));return s.finish(sat=1.02,mean=100,con=1.15)
# ── restLast3 끼어든 시간(예배당) ──
def u_floor():
    """예배당 바닥: 닳은 흑백 마름모 타일"""
    s=Surf(0x3a3634,451);rs=np.random.RandomState(91);d=1.125
    for i in range(-1,5):
        for j in range(-1,5):
            for o,c in((0,0xa79d8a),(.5,0x55525a)):
                x,y=(i+o)*d,(j+o)*d;q=d/2-.018;s.add(s.mask([(x,y-q),(x+q,y),(x,y+q),(x-q,y)]),np.clip(rgb(c)*rs.uniform(.90,1.07),0,1),.014,.02,.95)
    ph(s,'marble_01',2.25,0x857d70,.0,.5,.0,m=(np.full((S,S),.30,np.float32),(0,S,0,S)));s.cracks(5,5,.018,1.2,dark=.45);s.dirt(.24,2.6,3);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.0,mean=96,con=1.15)
def u_wall():
    """예배당 벽: 회벽과 나무 징두리, 뾰족 창틀 감"""
    s=Surf(0x8b8272,452,wall=True);ph(s,'painted_plaster_wall',2.25,0x9c9382,.05,.8,.008);s.box(0,0,T,1.02,0x3c2c20,.05,.03);s.boards(.32,(0x4b3727,0x412f21,0x553f2d),'y',.014,None,.014,.2,y0=.10,y1=.94);s.box(0,.94,T,1.06,0x5d4632,.075,.02);s.box(0,0,T,.12,0x33251a,.07,.02)
    for x in(0,2.25,4.5):a,b=max(0,x-.16),min(T,x+.16);s.box(a,1.06,b,2.56,0xa89f8d,.07,.05);s.box(max(0,x-.24),2.36,min(T,x+.24),2.58,0xb5ac99,.09,.03)
    for x in(1.125,3.375):s.add(s.mask(arch(x,1.20,1.02,1.18,1.0,14)),0x6e6658,-.035,.03);s.line([(x,1.42),(x,2.08)],.045,0x4a4338,.012,1,.012);s.line([(x-.17,1.86),(x+.17,1.86)],.045,0x4a4338,.012,1,.012)
    s.box(0,2.56,T,2.80,0x5d4632,.08,.03);flake(s,31,.64,0x77705f,1.1,2.5);s.cracks(4,8,.016,1.1,dark=.45);s.dirt(.24,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.02,mean=98,con=1.15)
# ── restU2 환도 자아의 탄생 ──
def r_floor4():
    """두 꿈이 맞닿은 바닥: 색 바랜 놀이방 널과 한지 장판이 엇갈린다"""
    s=Surf(0x4a4038,461);s.boards(.375,(0x8a7358,0x7c674f,0x957d61),'x',.016,None,.012,.2,var=.08);rs=np.random.RandomState(95)
    for x,y in((.0,2.25),(2.25,.0)):
        s.box(x+.03,y+.03,x+2.22,y+2.22,0xa8925f,.010,.012);[s.line([(x+.03,y+.03+k*.55),(x+2.22,y+.03+k*.55)],.012,0x7d6a42,-.004) for k in range(1,4)];[s.line([(x+.03+k*.73,y+.03),(x+.03+k*.73,y+2.22)],.012,0x7d6a42,-.004) for k in(1,2)]
    s.cracks(3,5,.014,1.0,dark=.5);s.dirt(.22,2.6,3);s.tone(.88+.24*fbm(1.6,6,4));return s.finish(sat=1.0,mean=98,con=1.13)
def r_wall4():
    """두 꿈의 벽: 별을 붙인 놀이방 벽지 한 폭과 창호 한 폭이 번갈아 선다"""
    s=Surf(0x7f7464,462,wall=True);ph(s,'painted_plaster_wall',2.25,0x6f7890,.05,.5,.004);rs=np.random.RandomState(96);s.box(0,0,T,.30,0x4b3727,.05,.03)
    for i in range(16):
        x,y=rs.uniform(.25,2.0),rs.uniform(.6,2.3);q=rs.uniform(.05,.09);s.add(s.mask([(x+(q if k%2==0 else q*.42)*math.sin(k*math.pi/5),y+(q if k%2==0 else q*.42)*math.cos(k*math.pi/5)) for k in range(10)]),0xc9b06a,.008,.008)
    s.box(2.25,.30,T,2.56,0xc9bfa2,.004,.01)
    for k in range(5):s.box(2.35+k*.44,.86,2.385+k*.44,2.46,0x4a3626,.04,.012)
    for k in range(5):s.box(2.35,.86+k*.39,4.40,.895+k*.39,0x4a3626,.04,.012)
    s.box(2.35,.38,4.40,.80,0x6b4f36,.03,.03);[s.box(a-.09,.0,a+.09,2.60,0x4b3727,.07,.04) for a in(.09,2.25,4.41)];s.box(0,2.54,T,2.80,0x4b3727,.08,.03);flake(s,33,.66,0x8f8878,.4,2.4);s.cracks(3,8,.016,1.0,dark=.45);s.dirt(.22,2.4,6,stretch=(.6,1.9));feet(s,.34);return s.finish(sat=1.04,mean=98,con=1.14)
LOOKS4={'p4n':(n_grass,n_bank),'p4o':(o_floor,o_bank),'p4b':(b_floor,b_wall),'p4j':(j_sand,j_wall),'p4i':(i_floor,i_wall),'p4u':(u_floor,u_wall),'p4r':(r_floor4,r_wall4)}
TOPS4={'p4n2':(n_path,n_heath),'p4o2':(o_path,o_top),'p4j2':(j_yard,j_dune),'p4i2':(j_yard,i_top)}   # 바깥 지역의 둘째 장: 왼쪽 길, 오른쪽 둔덕 윗면
FLOORS4={'p4-sea':b_sea}
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-s'] or ([] if '-s' in sys.argv else list(LOOKS4)+list(TOPS4)+list(FLOORS4))
    for n in a:
        if n in LOOKS4 or n in TOPS4:f,w=(LOOKS4.get(n) or TOPS4[n]);look(n,rim(f()),rim(w()) if n in TOPS4 else w())
        else:stamp(n,rim(FLOORS4[n]()))
    if '-s' in sys.argv:
        show([n for n in LOOKS4 if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')],'/tmp/w/r17/sheets/t_p4.jpg',cols=3)
        L=[n for n in TOPS4 if os.path.exists(f'/tmp/w/bl/tiles/{n}.webp')];o=Image.new('RGB',(4*484,2*484))
        for i,n in enumerate(L):
            im=Image.open(f'/tmp/w/bl/tiles/{n}.webp').convert('RGB');w=im.width//2;[o.paste(im.crop((k*w,0,k*w+w,im.height)).resize((480,480)),(i*484,k*484)) for k in(0,1)]
        o.save('/tmp/w/r17/sheets/t_p4b.jpg',quality=86)
GROUNDS={'p4-g-grass':n_grass,'p4-g-forest':o_floor,'p4-g-sand':j_sand,'p4-g-yard':i_floor}
