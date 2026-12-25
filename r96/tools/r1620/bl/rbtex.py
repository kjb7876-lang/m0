# R-02(맘몬의 대합실 — 두 의자와 세 컵) 그림: 성문 물감칠 · 행복한 거실 · 검은 창 · 거울 넷 · 안내판 · 노선도 · 불길과 연기 · 눈보라 · 식탁보 장부 · 이름표
import sys
from s2tex import *
from s2tex import _hand
OUT=globals().get('OUT','/tmp/w/tex_ra/')
def nz(W,H,s,seed): r=np.random.RandomState(seed);return np.asarray(Image.fromarray((r.rand(max(2,H//s+2),max(2,W//s+2))*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255
def arr(im): return np.asarray(im.convert('RGB')).astype('f4')
def sv(a,n): (Image.fromarray(np.clip(a,0,255).astype('u1')) if isinstance(a,np.ndarray) else a.convert('RGB')).save(OUT+n+'.png');print(n,flush=True)
def drip(im,seed,cols,n=9,y0=0,L=(.2,.6),w=(5,12)):
    """위에서 흘러내린 물감 줄"""
    d=ImageDraw.Draw(im);r=np.random.RandomState(seed);W,H=im.size
    for i in range(n):
        x=r.uniform(.05,.95)*W;l=r.uniform(*L)*H;q=r.uniform(*w);c=cols[r.randint(len(cols))];d.line([(x,y0),(x+r.uniform(-3,3),y0+l)],fill=c,width=int(q));d.ellipse((x-q*.75,y0+l-q,x+q*.75,y0+l+q*.9),fill=c)
    return im
def living():
    """모든 선택이 옳았던 뒤: 부부가 차를 마시고 부모님과 어린 동생이 소파에서 웃는 거실, 창밖은 평화로운 도시"""
    W,H=1100,720;im=Image.new('RGB',(W,H),(196,168,122));d=ImageDraw.Draw(im);d.rectangle((0,500,W,H),fill=(150,104,66));[d.line([(x,500),(x*1.6-330,H)],fill=(126,84,52),width=4) for x in range(0,W+1,90)]
    d.rectangle((330,70,790,360),fill=(232,190,128));
    for i,(x,h) in enumerate(((350,120),(410,170),(470,96),(530,190),(600,140),(660,210),(720,120))): d.rectangle((x,360-h,x+48,360),fill=((168,128,110),(150,116,112),(184,140,112))[i%3]);[d.rectangle((x+8+q*14,360-h+14+j*24,x+15+q*14,360-h+24+j*24),fill=(248,220,150)) for q in range(3) for j in range(int(h/26))]
    d.ellipse((620,92,690,162),fill=(255,236,184));[d.line([(x,70),(x,360)],fill=(110,74,50),width=10) for x in(330,560,790)];d.rectangle((324,62,796,366),outline=(110,74,50),width=12)
    for x0,x1 in((262,336),(784,858)): d.polygon([(x0,40),(x1,40),(x1-8,430),(x0+8,430)],fill=(168,74,58));[d.line([(x,46),(x+(4 if x0<400 else -4),426)],fill=(136,54,44),width=5) for x in range(x0+14,x1-6,18)]
    d.rounded_rectangle((590,392,1010,560),30,fill=(92,116,104));d.rounded_rectangle((572,452,1028,596),26,fill=(108,134,120));[d.line([(x,462),(x,560)],fill=(82,104,92),width=5) for x in(716,872)]
    def man(x,y,s,cl,sk=(222,180,146),hr=(58,42,36),smile=1):
        d.polygon([(x-52*s,y+150*s),(x-46*s,y+66*s),(x-22*s,y+44*s),(x+22*s,y+44*s),(x+46*s,y+66*s),(x+52*s,y+150*s)],fill=cl);d.ellipse((x-29*s,y-34*s,x+29*s,y+38*s),fill=sk);d.chord((x-33*s,y-42*s,x+33*s,y+30*s),186,354,fill=hr);[d.arc((x+q*12*s-6,y-2*s,x+q*12*s+6,y+8*s),190,350,fill=(70,44,36),width=3) for q in(-1,1)];smile and d.arc((x-13*s,y+6*s,x+13*s,y+27*s),15,165,fill=(150,54,46),width=4)
    man(656,392,1.0,(126,96,132),hr=(150,144,140));man(790,384,1.05,(74,88,120),hr=(120,116,114));man(926,410,.84,(212,160,64))
    d.ellipse((150,566,420,634),fill=(118,70,42));d.rectangle((272,600,298,690),fill=(96,56,34));man(134,440,1.12,(60,86,112));man(430,444,1.08,(186,92,88),hr=(72,44,34));[d.ellipse((x-22,572,x+22,590),fill=(240,232,214)) for x in(236,334)];[d.line([(x,566),(x+6,546),(x-3,528)],fill=(240,226,200),width=4) for x in(236,334)]
    a=arr(paintly(im,3));yy,xx=np.mgrid[0:H,0:W];g=np.exp(-(((xx-560)/520)**2+((yy-240)/330)**2));a=a*(.80+.34*g)[...,None]*np.array((1.06,1.0,.86));im=Image.fromarray(np.clip(a,0,255).astype('u1'));drip(im,4,((86,62,40),(60,44,36),(120,82,50)),8,H-150,(.10,.2),(6,13));sv(im,'rb_living')
def paintgate():
    """물감으로 그린 성벽 돌: 붓 자국이 남은 돌 위로 물감이 흐른다"""
    W=H=720;im=Image.new('RGB',(W,H),(84,72,62));d=ImageDraw.Draw(im);r=np.random.RandomState(2)
    for j in range(9):
        x=-60+(j%2)*50
        while x<W: w=r.uniform(90,140);c=np.array(((150,132,108),(134,116,96),(162,140,110),(120,108,98))[r.randint(4)])*r.uniform(.9,1.08);d.rounded_rectangle((x+4,j*80+4,x+w-4,j*80+76),12,fill=tuple(int(v) for v in c));x+=w
    a=arr(paintly(im,5,st=.3));sv(drip(Image.fromarray(np.clip(a,0,255).astype('u1')),6,((70,58,60),(96,40,40),(58,66,84)),10,0,(.12,.5)),'rb_stones')
def windark():
    """빛이 꺼진 아파트 창: 창살 뒤는 검고, 유리에 옅은 하늘만 비친다. lit = 노란 불, 심장 박동처럼 번지는 둥근 빛"""
    for n in('rb_dark0','rb_dark1','rb_lit'):
        W,H=420,560;im=Image.new('RGB',(W,H),(13,16,24));d=ImageDraw.Draw(im)
        if n!='rb_lit':
            d.polygon([(0,H*.72),(W*.7,0),(W,0),(W,H*.10),(0,H)] if n[-1]=='0' else [(0,H*.3),(W*.35,0),(W*.6,0),(0,H*.62)],fill=(26,33,47))
            if n[-1]=='1': d.polygon([(W*.56,H),(W*.52,H*.62),(W*.62,H*.52),(W*.76,H*.52),(W*.86,H*.64),(W*.88,H)],fill=(5,6,10));d.ellipse((W*.60,H*.34,W*.78,H*.54),fill=(5,6,10))
            a=arr(im.filter(ImageFilter.GaussianBlur(5)))
        else:
            yy,xx=np.mgrid[0:H,0:W];q=np.hypot((xx-W*.5)/W,(yy-H*.55)/H);a=np.zeros((H,W,3),'f4')+np.array((206,142,48),'f4')*(np.clip(1.12-q*1.15,0,1))[...,None]+np.array((34,24,6),'f4')*(.5+.5*np.cos(q*30))[...,None]*np.clip(1-q*1.4,0,1)[...,None]
        sv(a,n)
def board():
    """안내판 넷: 지워진 역 이름 · 물감이 녹은 노선도 · 행선지가 사라진 출발 안내 · 매표 안내"""
    W,H=900,230;im=Image.new('RGB',(W,H),(198,198,188));d=ImageDraw.Draw(im);d.rectangle((0,H-54,W,H),fill=(46,92,84));d.text((W//2,84),'환  승  역',font=F(104),fill=(32,34,40),anchor='mm');im=worn(im,3,.75,(170,168,158));sv(drip(im,8,((32,34,40),(46,92,84)),7,100,(.15,.4),(5,9)),'rb_station')
    W,H=900,620;im=Image.new('RGB',(W,H),(190,188,172));d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline=(60,62,66),width=8);L=[((60,140),(320,140),(470,290),(840,290)),((90,520),(300,330),(560,330),(780,110)),((180,70),(180,420),(400,540),(820,540)),((640,60),(640,470),(500,570))];C_=((54,98,132),(152,62,52),(70,112,74),(176,132,54))
    for P,c in zip(L,C_):
        d.line(P,fill=c,width=17,joint='curve')
        for p,q in zip(P,P[1:]):
            for t in(0,.33,.66,1): x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;d.ellipse((x-13,y-13,x+13,y+13),fill=(226,224,210),outline=(40,42,46),width=5)
        for x in np.random.RandomState(c[0]).uniform(90,800,5): y0=min(p[1] for p in P)+40;d.line([(x,y0+60),(x,y0+60+np.random.RandomState(int(x)).uniform(50,170))],fill=c,width=9)
    sv(worn(im,6,.5,(150,146,130)),'rb_route')
    W,H=1200,420;im=Image.new('RGB',(W,H),(16,18,22));d=ImageDraw.Draw(im);d.rectangle((0,0,W,62),fill=(38,44,50));[d.text((x,31),t,font=F(38),fill=(214,210,190),anchor='mm') for x,t in((130,'시각'),(500,'행선지'),(980,'비고'))]
    for j,(a,b,c) in enumerate((('23:59','돌아올 사람','지연'),('24:00','기다리는 사람','지연'),('--:--','',''),('--:--','','결행'),('25:13','','지연'))): y=98+j*66;d.rectangle((14,y-28,W-14,y+30),fill=(26,29,34));[d.text((x,y),t,font=F(44),fill=(236,176,64) if t!='결행' else (214,72,52),anchor='mm') for x,t in((130,a),(500,b),(980,c)) if t]
    [d.line([(x,62),(x,H)],fill=(8,9,12),width=8) for x in(250,790)];sv(im,'rb_depart')
    W,H=700,150;im=Image.new('RGB',(W,H),(40,78,72));ImageDraw.Draw(im).text((W//2,H//2),'표 파는 곳',font=F(88),fill=(222,216,190),anchor='mm');sv(worn(im,4,.5),'rb_ticket')
def arch():
    """성문 위 푯말: 돌아올 사람 / 기다리는 사람. 핏빛 글씨가 흘러내린다"""
    for n,t in(('rb_come','돌아올 사람'),('rb_wait','기다리는 사람')): W,H=760,190;im=paperbg(W,H,(176,150,110),len(t),.28);_hand(im,t,60 if len(t)>6 else 110,84,104,(134,20,20),seed=len(t),wob=.5);sv(drip(im,len(t),((134,20,20),(110,16,18)),7,104,(.12,.36),(4,8)),n)
    W,H=900,120;im=Image.new('RGB',(W,H),(150,112,48));ImageDraw.Draw(im).text((W//2,H//2-4),'모든 선택이 옳았던 뒤',font=F(74),fill=(44,28,14),anchor='mm');sv(im,'rb_plate')
def mirrors():
    """거울 넷: 왼쪽은 경성(총을 든 장교와 끌려가는 여인), 오른쪽은 호텔(배지를 뺏는 손과 여인). 두 여인의 자취는 가운데 테두리에서 한 몸으로 녹는다"""
    for k in(0,1):
        W,H=520,880;bg=((52,40,34),(36,46,56))[k];im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
        if k==0:
            [d.rectangle((x,150,x+70,420),fill=(82,60,40)) for x in(60,170)];d.rectangle((0,620,W,H),fill=(44,32,28));d.ellipse((330,60,400,130),fill=(200,150,84))
        else: [d.rectangle((x,110,x+16,H),fill=(48,60,72)) for x in range(40,W,96)];d.rectangle((0,640,W,H),fill=(40,40,48));d.rectangle((300,90,460,300),fill=(150,164,172))
        ink=((26,24,20),(20,24,32))[k];x=(170,340)[k]
        d.polygon([(x-95,H),(x-82,400),(x-34,350),(x+34,350),(x+82,400),(x+95,H)],fill=ink);d.ellipse((x-46,232,x+46,352),fill=((148,118,92),(150,130,116))[k]);d.chord((x-58,212,x+58,330),180,360,fill=ink);k==0 and d.rectangle((x-70,262,x+70,280),fill=ink)
        s=1 if k==0 else -1;d.line([(x+s*70,430),(x+s*150,500),(x+s*200,470)],fill=ink,width=40,joint='curve')
        wx=W-90 if k==0 else 90;w_=((150,60,56),(142,150,156))[k];d.polygon([(wx-70,H),(wx-50,470),(wx-22,420),(wx+22,420),(wx+50,470),(wx+70,H)],fill=w_);d.ellipse((wx-34,322,wx+34,424),fill=(196,168,148));d.chord((wx-42,306,wx+42,420),170,370,fill=(34,26,28))
        a=arr(paintly(im,7+k));h_=nz(W,H,80,k+3);xx=np.arange(W)[None,:]/W;e=np.clip((xx-.62)/.38,0,1) if k==0 else np.clip((.38-xx)/.38,0,1);a=a*(1-.62*e[...,None]*h_[...,None])+np.array((70,30,34),'f4')*(.62*e*h_)[...,None]
        im=Image.fromarray(np.clip(a,0,255).astype('u1'));d=ImageDraw.Draw(im,'RGBA');d.polygon([(60,0),(170,0),(20,H//2),(0,H//2),(0,120)],fill=(220,230,240,26));sv(im,'rb_mir%d'%k)
    W,H=900,640;im=Image.new('RGB',(W,H),(30,24,24));d=ImageDraw.Draw(im);[d.rectangle((60+i*140,60,60+i*140+90,200+(i%3)*24),fill=(64,42,30)) for i in range(6)];[d.ellipse((90+i*140,110,122+i*140,180),fill=((92,60,34),(48,66,52))[i%2]) for i in range(6)]
    d.polygon([(560,0),(W,0),(W,230),(700,260),(600,170)],fill=(44,50,42));d.polygon([(640,120),(560,240),(470,330),(440,410),(470,430),(520,360),(505,450),(530,458),(560,372),(560,470),(586,472),(600,372),(616,448),(640,440),(636,340),(720,230)],fill=(206,172,146))
    r=np.random.RandomState(5)
    for i in range(9): x,y=r.uniform(330,650),r.uniform(470,600);t=r.uniform(-.5,.5);q=[(x+math.cos(t+a)*l,y+math.sin(t+a)*l) for a,l in((.4,46),(2.74,46),(3.54,46),(5.88,46))];d.polygon(q,fill=(224,212,182));d.line([(x-22,y-4),(x+20,y+4)],fill=(70,54,48),width=4)
    sv(paintly(im,9),'rb_barmir')
def views():
    """문 너머: 불타는 관사 · 연기 찬 7층 복도 · 눈보라 치는 경성의 밤 · 흐린 성 안뜰"""
    W,H=420,800;yy,xx=np.mgrid[0:H,0:W].astype('f4');n=nz(W,H,60,3)*.6+nz(W,H,22,4)*.4;f=np.clip((yy/H*1.25-.18+.75*(n-.5)),0,1)[...,None];a=np.array((34,10,8),'f4')*(1-f)+np.array((214,82,20),'f4')*f;h=np.clip((f-.62)/.38,0,1);a=a*(1-h)+np.array((250,196,92),'f4')*h
    im=Image.fromarray(a.astype('u1'));d=ImageDraw.Draw(im);d.rectangle((40,60,W-40,86),fill=(20,8,8));[d.line([(x,60),(x+q,H-160)],fill=(20,8,8),width=16) for x,q in((90,8),(230,-6),(330,10))];d.line([(30,H-330),(W-60,H-560)],fill=(20,8,8),width=24);sv(im,'rb_vfire')
    m=(nz(W,H,90,8)*.55+nz(W,H,34,9)*.45);a=np.array((20,21,25),'f4')*(.5+m[...,None]*1.5);im=Image.fromarray(np.clip(a,0,255).astype('u1'));g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g);d.rectangle((W//2-52,150,W//2+52,196),fill=(36,150,84));d.ellipse((120,560,330,760),fill=(120,40,12));a=arr(im)+arr(g.filter(ImageFilter.GaussianBlur(26)))*1.1;sv(a,'rb_vsmoke')
    r=np.random.RandomState(11);im=Image.new('RGB',(W,H),(26,36,58));d=ImageDraw.Draw(im);d.polygon([(0,330),(150,290),(150,H),(0,H)],fill=(16,20,32));d.polygon([(W,280),(290,330),(290,H),(W,H)],fill=(18,23,36));d.rectangle((40,430,84,500),fill=(214,150,70));d.rectangle((336,420,376,480),fill=(190,130,64));d.polygon([(150,H-190),(290,H-190),(W,H),(0,H)],fill=(120,136,166))
    [d.line([(x,y),(x+l,y+l*.42)],fill=(196,210,232),width=int(r.uniform(2,6))) for x,y,l in zip(r.uniform(-20,W,170),r.uniform(0,H,170),r.uniform(6,34,170))];sv(im.filter(ImageFilter.GaussianBlur(.8)),'rb_vsnow')
    im=Image.new('RGB',(W,H),(128,112,92));d=ImageDraw.Draw(im);d.rectangle((0,0,W,300),fill=(150,140,120));d.polygon([(60,420),(60,170),(120,170),(120,120),(180,120),(180,170),(300,170),(300,90),(370,90),(370,420)],fill=(96,82,72));d.polygon([(0,420),(W,420),(W,H),(0,H)],fill=(104,96,70));d.polygon([(170,420),(250,420),(360,H),(60,H)],fill=(160,140,106));sv(paintly(im,12),'rb_vyard')
def cloth():
    """식탁보: 새빛호텔의 공실 장부와 장교의 수사 기록이 한 장으로 이어졌다(줄은 비스듬히 눕혀 화면과 나란한 네모가 생기지 않게)"""
    W,H=1400,560;im=paperbg(W,H,(196,186,160),5,.16);d=ImageDraw.Draw(im);r=np.random.RandomState(6)
    for j in range(11):
        y=30+j*48;x=40+r.uniform(0,60)
        while x<W-160: l=r.uniform(60,150);d.line([(x,y+r.uniform(-3,3)),(x+l,y+r.uniform(-3,3))],fill=((84,74,66),(118,40,36))[int(r.uniform()<.14)],width=6);x+=l+r.uniform(24,60)
    [_hand(im,t,x,y,54,(128,28,26),seed=x,rot=-4) for t,x,y in(('공실',120,150),('공실',620,330),('7층',980,140),('공실',1120,430),('명단',330,440))];sv(im,'rb_cloth')
    W,H=420,150;[sv((lambda im:(ImageDraw.Draw(im).rectangle((6,6,W-6,H-6),outline=(120,96,60),width=5),_hand(im,t,60,72,76,(40,30,30),seed=i,wob=.4),im)[2])(paperbg(W,H,(210,200,176),i+2,.12)),'rb_name%d'%i) for i,t in enumerate(('이 름','다 음','손 님','지 현','서 윤'))]
    W,H=600,420;im=paperbg(W,H,(188,182,164),9,.14);d=ImageDraw.Draw(im);d.text((W//2,46),'새빛일보',font=F(56),fill=(34,32,34),anchor='mm');d.line([(20,84),(W-20,84)],fill=(40,38,40),width=5);d.rectangle((40,110,270,330),fill=(110,106,100));d.ellipse((118,140,192,232),fill=(190,184,170));d.chord((108,126,202,240),180,360,fill=(40,38,40));d.polygon([(80,330),(104,260),(206,260),(230,330)],fill=(60,58,60));[d.line([(300,120+j*24),(560-(j*37)%70,120+j*24)],fill=(80,76,74),width=7) for j in range(12)];sv(im,'rb_news')
    for i,t in enumerate(('701','704','707')): W,H=220,130;im=Image.new('RGB',(W,H),(146,112,54));ImageDraw.Draw(im).text((W//2,H//2-4),t,font=F(84),fill=(38,26,16),anchor='mm');sv(im,'rb_no%d'%i)
    W,H=760,560;im=Image.new('RGB',(W,H),(84,88,80));d=ImageDraw.Draw(im);d.rectangle((0,380,W,H),fill=(150,140,126));d.polygon([(300,410),(320,250),(440,250),(460,410)],fill=(170,190,190));r=np.random.RandomState(3)
    for i in range(130): a=r.uniform(-2.7,-.45);l=r.uniform(20,190);x,y=380+l*math.cos(a)*1.1,262+l*math.sin(a);q=r.uniform(9,19);d.ellipse((x-q,y-q,x+q,y+q),fill=((150,120,176),(184,156,204),(122,92,150),(98,120,82),(214,200,224))[r.randint(5)])
    d.text((640,520),'Manet',font=F(40),fill=(50,44,44),anchor='mm');sv(paintly(im,8),'rb_still')
if __name__=='__main__': [f() for f in(living,paintgate,windark,board,arch,mirrors,views,cloth)]
