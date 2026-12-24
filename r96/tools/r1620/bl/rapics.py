"""R-01 장 그림 속 그림: 도겸의 화폭들. 모두 직접 그린 그림이다(남의 그림을 베끼지 않는다). python3 rapics.py → /tmp/w/tex_ra/*.png"""
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
OUT='/tmp/w/tex_ra/'
def cv(W,H,c): return Image.new('RGB',(W,H),c)
def rgb(c): return ((c>>16)&255,(c>>8)&255,c&255)
def strokes(im,flow,n,L,w,seed=0,jit=16,step=3):
    """바탕 그림의 색을 집어 흐름장을 따라 두꺼운 붓 자국으로 다시 칠한다"""
    rs=np.random.RandomState(seed);W,H=im.size;src=np.asarray(im).astype(int);o=im.copy();d=ImageDraw.Draw(o)
    for _ in range(n):
        x,y=rs.uniform(0,W),rs.uniform(0,H);c=src[int(y),int(x)]+rs.randint(-jit,jit+1)+rs.randint(-6,7,3);P=[(x,y)]
        for _ in range(L):
            a=flow(x,y);x+=step*math.cos(a);y+=step*math.sin(a)
            if not(0<=x<W and 0<=y<H):break
            P.append((x,y))
        if len(P)>1: d.line(P,fill=tuple(int(v) for v in np.clip(c,0,255)),width=int(w*rs.uniform(.6,1.25))+1,joint='curve')
    return o
def ridge(im,k=.55):
    """물감 두께: 밝기 기울기로 아주 옅은 도드라짐"""
    a=np.asarray(im).astype('f4');g=a.mean(2);e=(np.roll(g,1,0)-np.roll(g,-1,0)+np.roll(g,1,1)-np.roll(g,-1,1))*k*.5;return Image.fromarray(np.clip(a+np.clip(e,-26,26)[...,None],0,255).astype('uint8'))
def swirlf(cs,base=0):
    def f(x,y):
        vx,vy=math.cos(base),math.sin(base)*.3
        for cx,cy,r,s in cs:
            dx,dy=x-cx,y-cy;q=math.hypot(dx,dy)+1e-3;k=math.exp(-(q/r)**2)*3*s;vx+=-dy/q*k;vy+=dx/q*k
        return math.atan2(vy,vx)
    return f
def stars(W=420,H=330,seed=1):
    """잿빛 학교 위에서 소용돌이치는 노란 별"""
    im=cv(W,H,rgb(0x24344f));d=ImageDraw.Draw(im);cs=[(W*.24,H*.27,58,1),(W*.62,H*.20,46,-1),(W*.84,H*.42,40,1),(W*.44,H*.50,34,-1)]
    for k,(x,y,r,s) in enumerate(cs):
        for q,c in((1.0,0x4c5f63),(.78,0x8d8a4a),(.56,0xc9a83c),(.34,0xeed27a),(.15,0xfff2c0)): d.ellipse((x-r*q,y-r*q,x+r*q,y+r*q),fill=rgb(c))
    d.rectangle((0,H*.80,W,H),fill=rgb(0x8d95a0));d.polygon([(W*.16,H*.86),(W*.16,H*.62),(W*.86,H*.62),(W*.86,H*.86)],fill=rgb(0x3a3d44));[d.rectangle((W*(.20+.085*i),H*.67,W*(.25+.085*i),H*.76),fill=rgb(0xd9b34a if i in(2,5) else 0x1d2230)) for i in range(8)]
    im=strokes(im,lambda x,y:swirlf(cs)(x,y) if y<H*.62 else (0 if y>H*.80 else math.pi/2),5200,9,6,seed,14);return ridge(im)
def sunflowers(W=300,H=390,seed=2):
    """꽃병 없는 해바라기: 고개를 숙인 큰 꽃 셋과 빈 의자 등받이"""
    im=cv(W,H,rgb(0x5d7a76));d=ImageDraw.Draw(im);d.rectangle((0,H*.70,W,H),fill=rgb(0x7a5a2e))
    for x0,y0,x1,y1 in((.30,.36,.42,.98),(.66,.30,.55,.98),(.50,.60,.50,.98)): d.line((W*x0,H*y0,W*x1,H*y1),fill=rgb(0x4d5a28),width=9)
    rs=np.random.RandomState(seed)
    for x,y,r in((.30,.34,64),(.68,.28,58),(.50,.58,52)):
        X,Y=W*x,H*y
        for ring,(q,c) in enumerate(((1.0,0xb87d1c),(.82,0xdca42a),(.66,0xeec04a))):
            for i in range(22): a=6.283*i/22+ring*.14+rs.uniform(-.06,.06);R=r*q*rs.uniform(.92,1.1);d.polygon([(X+r*.30*math.cos(a-.16),Y+r*.30*math.sin(a-.16)),(X+R*math.cos(a),Y+R*math.sin(a)),(X+r*.30*math.cos(a+.16),Y+r*.30*math.sin(a+.16))],fill=rgb(c))
        d.ellipse((X-r*.42,Y-r*.42,X+r*.42,Y+r*.42),fill=rgb(0x2a1a10));[d.ellipse((X+r*.34*math.cos(t)-2,Y+r*.34*math.sin(t)-2,X+r*.34*math.cos(t)+2,Y+r*.34*math.sin(t)+2),fill=rgb(0x7a4a1c)) for t in np.linspace(0,6.28,16)]
    im=strokes(im,lambda x,y:math.sin(x*.03)+1.2+y*.004,2600,5,5,seed,12);return ridge(im)
def softclock(W=420,H=300,seed=3):
    """바닷가 탁자에서 흘러내리는 시계 둘과 문지방: 늘어난 발소리의 시간"""
    im=cv(W,H,rgb(0xb79a62));a=np.asarray(im).astype('f4');y=np.linspace(0,1,H)[:,None,None];sky=np.array((92,122,140),'f4')*(1-y/.42)+np.array((220,190,128),'f4')*(y/.42);a=np.where(y<.42,sky,np.array((150,112,62),'f4')*(1.15-.5*(y-.42)));im=Image.fromarray(np.clip(np.broadcast_to(a,(H,W,3)),0,255).astype('uint8'));d=ImageDraw.Draw(im)
    d.polygon([(W*.70,H*.43),(W*.80,H*.24),(W*.90,H*.30),(W,H*.18),(W,H*.45)],fill=rgb(0x8a6b42));d.polygon([(0,H*.66),(W*.36,H*.58),(W*.46,H*.70),(W*.10,H*.82),(0,H*.80)],fill=rgb(0x6b4527));d.polygon([(0,H*.80),(W*.10,H*.82),(W*.46,H*.70),(W*.46,H*.80),(W*.10,H*.95),(0,H*.95)],fill=rgb(0x3c2616))
    def clock(P,c,h):
        d.polygon([(p[0]+7,p[1]+9) for p in P],fill=rgb(0x3a2a18));d.polygon(P,fill=rgb(0xc9a14a));cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P);Q=[(cx+(p[0]-cx)*.86,cy+(p[1]-cy)*.88) for p in P];d.polygon(Q,fill=rgb(c))
        for i in range(0,len(Q),max(1,len(Q)//12)): q=Q[i];d.line((cx+(q[0]-cx)*.80,cy+(q[1]-cy)*.80,cx+(q[0]-cx)*.93,cy+(q[1]-cy)*.93),fill=rgb(0x2a2320),width=3)
        d.line((cx,cy,cx+h[0],cy+h[1]),fill=rgb(0x201a18),width=4);d.line((cx,cy,cx+h[2],cy+h[3]),fill=rgb(0x201a18),width=3)
    P=[]
    for t in np.linspace(0,6.283,40)[:-1]: x=W*.27+64*math.cos(t);y_=H*.66+24*math.sin(t);P.append((x,y_+(max(0,x-W*.33)*1.25 if x>W*.33 else 0)))
    clock(P,0xd8dcd2,(-26,-6,10,14));P=[]
    for t in np.linspace(0,6.283,40)[:-1]: x=W*.68+46*math.cos(t);y_=H*.62+34*math.sin(t);P.append((x-(y_-H*.62)*.35,y_+(34*max(0,math.sin(t))**2)))
    clock(P,0xbfd0d4,(12,-18,-16,6));d.polygon([(W*.86,H*.98),(W*.86,H*.50),(W*.97,H*.47),(W*.97,H*.98)],fill=rgb(0x2a1c14));d.polygon([(W*.875,H*.98),(W*.875,H*.53),(W*.96,H*.505),(W*.96,H*.98)],fill=rgb(0x120d0c));return ridge(im.filter(ImageFilter.GaussianBlur(.8)),.3)
def shards(W=340,H=400,seed=4):
    """여러 조각의 면으로 쪼갠 방: 손, 문, 회초리, 찻잔이 저마다 다른 각도에서 보인다"""
    rs=np.random.RandomState(seed);im=cv(W,H,rgb(0x4a5058));d=ImageDraw.Draw(im);pal=[0x7e8890,0x5d6a78,0x9a8f7a,0x6e5a48,0x3b4654,0xb0a48a,0x8a6a4e,0x2c3440,0xa8b0b0]
    pts=[(rs.uniform(0,W),rs.uniform(0,H)) for _ in range(26)]+[(0,0),(W,0),(0,H),(W,H),(W/2,0),(W/2,H),(0,H/2),(W,H/2)]
    yy,xx=np.mgrid[0:H,0:W];D=np.stack([np.abs(xx-p[0])*(1+.5*(i%3))+np.abs(yy-p[1])*(1+.4*((i+1)%3)) for i,p in enumerate(pts)]);k=D.argmin(0);s=np.sort(D,0);a=np.array([rgb(pal[i%len(pal)]) for i in range(len(pts))],'f4')[k];a*=(.86+.28*((xx+yy*(1+(k%3)))%90/90))[...,None];edge=(s[1]-s[0])<4;a[edge]=(28,26,30);im=Image.fromarray(np.clip(a,0,255).astype('uint8'));d=ImageDraw.Draw(im)
    for P,c in(([(.34,.30),(.52,.20),(.62,.34),(.56,.52),(.40,.54),(.30,.42)],0xc7a988),([(.40,.54),(.56,.52),(.60,.74),(.34,.78)],0x39496a),([(.12,.62),(.34,.58),(.30,.70),(.10,.74)],0xc7a988)): d.polygon([(W*x,H*y) for x,y in P],fill=rgb(c),outline=rgb(0x1a181c))
    d.ellipse((W*.38,H*.33,W*.46,H*.37),fill=rgb(0xf0e8d8),outline=rgb(0x1a181c),width=3);d.ellipse((W*.48,H*.29,W*.60,H*.36),fill=rgb(0xf0e8d8),outline=rgb(0x1a181c),width=3);d.line((W*.46,H*.36,W*.50,H*.46,W*.45,H*.46),fill=rgb(0x1a181c),width=4)
    for p,q in(((.70,.14),(.90,.60)),((.16,.12),(.24,.44)),((.66,.80),(.94,.72))): d.line((W*p[0],H*p[1],W*q[0],H*q[1]),fill=rgb(0x1a181c),width=5)
    return ridge(im,.35)
def goldcloak(W=320,H=400,seed=5):
    """금빛 무늬로 덮은 이불 속의 두 사람: 벌어진 상처마다 네모와 소용돌이 장식"""
    rs=np.random.RandomState(seed);im=cv(W,H,rgb(0x6d5327));d=ImageDraw.Draw(im)
    for _ in range(900): x,y=rs.uniform(0,W),rs.uniform(0,H);r=rs.uniform(1,3);d.ellipse((x-r,y-r,x+r,y+r),fill=rgb(int(rs.choice((0x9a7a34,0xb08c3c,0x57421f)))))
    B=[(W*(.5+.40*math.cos(t)*(1 if math.sin(t)<0 else 1.06)),H*(.60+.44*math.sin(t))) for t in np.linspace(0,6.283,50)];d.polygon(B,fill=rgb(0xc99a34));m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon(B,fill=255);L=cv(W,H,rgb(0xc99a34));e=ImageDraw.Draw(L)
    for j in range(16):
        for i in range(13):
            x,y=i*W/12+(j%2)*8,j*H/15;s=rs.uniform(7,13);c=int(rs.choice((0x1e1a18,0xf0dfb0,0xa8792a,0x8a3a2a,0x2c4c5a,0xe0b850)))
            if (i+j)%3: e.rectangle((x-s/2,y-s*.7,x+s/2,y+s*.7),fill=rgb(c))
            else:
                e.ellipse((x-s*.8,y-s*.8,x+s*.8,y+s*.8),outline=rgb(c),width=3);e.arc((x-s*.4,y-s*.4,x+s*.4,y+s*.4),0,270,fill=rgb(c),width=3)
    im.paste(L,(0,0),m);d=ImageDraw.Draw(im)
    for x,y,r,h in((.42,.23,26,0x2a1a14),(.58,.27,22,0x7a4426)): d.ellipse((W*x-r*1.25,H*y-r*1.35,W*x+r*1.25,H*y+r*1.0),fill=rgb(h));d.ellipse((W*x-r*.72,H*y-r*.72,W*x+r*.80,H*y+r*1.0),fill=rgb(0xd9bfa0));d.line((W*x-r*.3,H*y+2,W*x+r*.05,H*y+3),fill=rgb(0x3a2620),width=2);d.line((W*x+r*.25,H*y+3,W*x+r*.55,H*y+2),fill=rgb(0x3a2620),width=2)
    return ridge(im,.4)
def pond(W=440,H=280,seed=6):
    """백내장처럼 흐린 못: 물빛과 잎 몇 장이 형태를 잃어 간다"""
    im=cv(W,H,rgb(0x4d6e78));d=ImageDraw.Draw(im);rs=np.random.RandomState(seed)
    for _ in range(60): x,y=rs.uniform(0,W),rs.uniform(0,H);w=rs.uniform(30,110);d.ellipse((x-w,y-8,x+w,y+8),fill=rgb(int(rs.choice((0x5f8488,0x3f5c6e,0x74949a,0x6a7894,0x55705c)))))
    for x,y,w in((.20,.62,50),(.38,.74,62),(.66,.56,44),(.80,.76,58),(.54,.40,34)):
        for q in range(3): d.ellipse((W*x-w+q*22,H*y-10+q*5,W*x+w*.4+q*22,H*y+8+q*5),fill=rgb((0x6c8a50,0x7f9c5c,0x587446)[q]))
        d.ellipse((W*x-9,H*y-14,W*x+11,H*y),fill=rgb(0xd9b8c0))
    return ridge(strokes(im.filter(ImageFilter.GaussianBlur(4)),lambda x,y:.15*math.sin(x*.02+y*.05),3000,7,6,seed,12),.4)
def counter(W=360,H=340,seed=7):
    """평평한 빛의 전시장: 검은 옷의 사람이 정면을 보고, 등 뒤 거울에는 구경꾼들의 자리만 비친다"""
    im=cv(W,H,rgb(0x4b4640));d=ImageDraw.Draw(im);d.rectangle((W*.08,H*.08,W*.92,H*.60),fill=rgb(0x7f8780));d.rectangle((W*.08,H*.08,W*.92,H*.60),outline=rgb(0xa88a48),width=9);rs=np.random.RandomState(seed)
    for i in range(18): x,y=W*rs.uniform(.12,.88),H*rs.uniform(.30,.54);r=rs.uniform(7,13);d.ellipse((x-r,y-r,x+r,y+r*1.1),fill=rgb(int(rs.choice((0x5d625c,0x6a6e66,0x50544f)))));d.rectangle((x-r*1.1,y+r,x+r*1.1,H*.58),fill=rgb(0x4a4d49))
    d.rectangle((0,H*.74,W,H),fill=rgb(0xc9c2b2));d.polygon([(W*.36,H*.76),(W*.40,H*.46),(W*.60,H*.46),(W*.64,H*.76)],fill=rgb(0x181719));d.polygon([(W*.46,H*.46),(W*.54,H*.46),(W*.50,H*.60)],fill=rgb(0xe4ddcc));d.ellipse((W*.43,H*.24,W*.57,H*.46),fill=rgb(0xdcc3a4));d.pieslice((W*.41,H*.20,W*.59,H*.42),180,360,fill=rgb(0x231b17));[d.ellipse((W*x-3,H*.35-3,W*x+3,H*.35+3),fill=rgb(0x1c1614)) for x in(.475,.525)];d.line((W*.48,H*.41,W*.52,H*.41),fill=rgb(0x8a4a40),width=3)
    d.rectangle((W*.30,H*.70,W*.36,H*.76),fill=rgb(0xb98b2e));d.ellipse((W*.68,H*.66,W*.78,H*.75),fill=rgb(0xc9772c));return ridge(strokes(im,lambda x,y:.2 if y>H*.7 else 1.4,900,5,4,seed,6),.35)
def trueline(W=360,H=280,seed=8):
    """덧칠 아래 비치는 도겸의 원래 선: 골목과 마당, 등을 데우던 볕"""
    im=cv(W,H,rgb(0xb9ae98));d=ImageDraw.Draw(im);rs=np.random.RandomState(seed);k=rgb(0x2c2a2c)
    d.ellipse((W*.62,H*.10,W*.84,H*.38),fill=rgb(0xcf9f3e));im=strokes(im,lambda x,y:.3+x*.004,900,6,5,seed,8);d=ImageDraw.Draw(im)
    def ln(P,w=6): d.line([(W*x+rs.uniform(-2,2),H*y+rs.uniform(-2,2)) for x,y in P],fill=k,width=w,joint='curve')
    ln([(.08,.78),(.10,.44),(.26,.26),(.44,.44),(.45,.78)]);ln([(.04,.80),(.96,.76)]);ln([(.18,.78),(.18,.60),(.27,.60),(.27,.78)],5);ln([(.60,.77),(.62,.56),(.68,.50),(.74,.56),(.76,.77)],7);ln([(.70,.98),(.66,.86),(.80,.80)],5);ln([(.30,.98),(.44,.84),(.56,.98)],5)
    for y in(.18,.34): d.line((W*.05,H*y,W*.50,H*(y+.05)),fill=rgb(0x9a3a34),width=5)
    return ridge(im,.45)
def sill(W=420,H=360,seed=9):
    """두 도화지의 이음매: 학교 창틀에 매달린 아이의 손, 그 아래 막 그려 넣은 두꺼운 발판"""
    im=cv(W,H,rgb(0x55606a));d=ImageDraw.Draw(im);d.rectangle((0,0,W*.56,H),fill=rgb(0x4a4038));[d.line((0,H*(.12*i),W*.56,H*(.12*i)),fill=rgb(0x3a322c),width=3) for i in range(9)]
    d.rectangle((W*.10,H*.06,W*.48,H*.40),fill=rgb(0x1a2028));d.rectangle((W*.10,H*.06,W*.48,H*.40),outline=rgb(0x8a8272),width=8);d.line((W*.29,H*.06,W*.29,H*.40),fill=rgb(0x8a8272),width=6);d.rectangle((W*.07,H*.40,W*.51,H*.44),fill=rgb(0xa09682))
    sk=rgb(0xd8bfa2);co=rgb(0x2e3f5c);d.line((W*.24,H*.43,W*.27,H*.56),fill=sk,width=11);d.line((W*.35,H*.43,W*.33,H*.56),fill=sk,width=11);d.ellipse((W*.255,H*.49,W*.345,H*.60),fill=rgb(0x2a201c));d.polygon([(W*.24,H*.58),(W*.36,H*.58),(W*.37,H*.76),(W*.23,H*.76)],fill=co);d.line((W*.27,H*.76,W*.26,H*.88),fill=sk,width=10);d.line((W*.33,H*.76,W*.34,H*.88),fill=sk,width=10)
    d.polygon([(W*.16,H*.89),(W*.45,H*.87),(W*.47,H*.94),(W*.17,H*.97)],fill=rgb(0xe0a83a));[d.line((W*.18,H*(.90+.018*i),W*.45,H*(.885+.018*i)),fill=rgb((0xf0c668,0xc08a28)[i%2]),width=4) for i in range(4)]
    d.line((W*.56,0,W*.56,H),fill=rgb(0xc9b98a),width=7);d.line((W*.56,H*.10,W*.70,H*.02),fill=rgb(0xc9b98a),width=5)
    for i in range(5): x=W*(.62+.085*i);d.rectangle((x,H*(.34+.04*(i%2)),x+W*.05,H*.96),fill=rgb((0x3e4852,0x475360)[i%2]))
    d.line((W*.56,H*.62,W,H*.50),fill=rgb(0xa02c26),width=5);return ridge(strokes(im,lambda x,y:1.3 if x<W*.56 else .3,1300,5,4,seed,9),.4)
def under(W=760,H=420,seed=10):
    """이젤 뒤편: 캔버스 뒷면 천에 비치는 여섯 세계의 밑그림과 그 위로 번진 물감 자국"""
    rs=np.random.RandomState(seed);im=cv(W,H,rgb(0x8d8168));a=np.asarray(im).astype('f4');yy,xx=np.mgrid[0:H,0:W];a*=(1+.05*np.sin(xx*1.6)*np.sin(yy*1.6)+.05*rs.randn(H,W))[...,None];im=Image.fromarray(np.clip(a,0,255).astype('uint8'));d=ImageDraw.Draw(im);k=rgb(0x33302e);w=W/3;h=H/2
    def L(i,j,P,q=4): d.line([(i*w+w*x,j*h+h*y) for x,y in P],fill=k,width=q,joint='curve')
    L(0,0,[(.12,.70),(.88,.70)]);L(0,0,[(.22,.70),(.20,.94)]);L(0,0,[(.80,.70),(.82,.94)]);[L(0,0,[(x,.68),(x,.50),(x+.10,.50),(x+.10,.68)]) for x in(.24,.44,.64)]                        # 식탁
    L(1,0,[(.10,.90),(.10,.40),(.50,.18),(.90,.40),(.90,.90),(.10,.90)]);[L(1,0,[(x,.52),(x,.70),(x+.12,.70),(x+.12,.52),(x,.52)],3) for x in(.18,.40,.62)]                              # 학교
    L(2,0,[(.08,.86),(.92,.86)]);L(2,0,[(.18,.86),(.18,.20)]);L(2,0,[(.82,.86),(.82,.20)]);L(2,0,[(.06,.22),(.94,.22)],6);L(2,0,[(.36,.80),(.50,.44),(.64,.80)])                            # 대련장
    L(0,1,[(.36,.94),(.36,.12),(.64,.12),(.64,.94)]);[L(0,1,[(.36,y),(.64,y)],2) for y in np.arange(.20,.92,.09)]                                                                         # 탑
    L(1,1,[(.10,.88),(.90,.88)]);L(1,1,[(.30,.88),(.34,.50),(.26,.30),(.54,.30),(.46,.50),(.50,.88)]);[d.ellipse((w+w*x-4,h+h*y-4,w+w*x+4,h+h*y+4),fill=rgb(0xc9c2b0)) for x,y in rs.uniform(.1,.9,(26,2))]  # 술잔과 눈
    L(2,1,[(.5+.36*math.cos(t),.62+.20*math.sin(t)) for t in np.linspace(0,6.283,30)],5) if False else d.ellipse((2*w+w*.14,h+h*.42,2*w+w*.86,h+h*.82),outline=k,width=5);L(2,1,[(.30,.62),(.30,.14)]);L(2,1,[(.70,.62),(.70,.14)])                       # 원형 발판
    for i,(c,x,y) in enumerate(((0x2a6a68,.18,.40),(0xa87a2a,.46,.24),(0x7a2a28,.74,.52),(0x34506e,.60,.86),(0x2a6a68,.88,.20),(0xa87a2a,.26,.84))):
        P=[(W*x+rs.uniform(-60,60),H*y+rs.uniform(-26,26)) for _ in range(7)];q=Image.new('L',(W,H));ImageDraw.Draw(q).line(P,fill=120,width=26,joint='curve');im.paste(Image.new('RGB',(W,H),rgb(c)),(0,0),q.filter(ImageFilter.GaussianBlur(5)))
    d=ImageDraw.Draw(im)
    for i in(1,2): d.line((i*w,0,i*w+6,H),fill=rgb(0xc9b88c),width=6)
    d.line((0,h,W,h+4),fill=rgb(0xc9b88c),width=6);return im
A={'stars':stars,'sunflowers':sunflowers,'softclock':softclock,'shards':shards,'goldcloak':goldcloak,'pond':pond,'counter':counter,'trueline':trueline,'sill':sill,'under':under}
if __name__=='__main__':
    for k,f in A.items(): f().save(OUT+k+'.png')
    S=Image.new('RGB',(5*300,2*300),(20,20,20))
    for i,k in enumerate(A): q=Image.open(OUT+k+'.png');q.thumbnail((290,290));S.paste(q,((i%5)*300+5,(i//5)*300+5))
    S.save('/tmp/w/out/rapics.jpg',quality=90)
