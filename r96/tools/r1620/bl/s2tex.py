# S-02(밤의 학교) 칠판 · 사진 · 게시물 · 창 · 초상 · 표지 그림
import sys
from s4tex import *
FNT=dict()
def _hand(im,s,x,y,sz,c,seed=0,rot=0,wob=1.0,gap=.90,xmax=None):
    """손글씨: 글자마다 기울기와 높이가 조금씩 다르다"""
    r=np.random.RandomState(seed);f=F(int(sz));t=0;xmax=xmax or im.size[0]-10
    for ch in s:
        if ch==' ': t+=sz*.42;continue
        if x+t+sz>xmax: break
        n=int(sz);m=Image.new('L',(n*2,n*2),0);ImageDraw.Draw(m).text((n,n),ch,font=f,fill=255,anchor='mm',stroke_width=max(1,int(n*.022)));m=m.rotate(-rot+r.uniform(-8,8)*wob,resample=Image.BICUBIC);q=Image.new('RGB',m.size,c[:3]);a=c[3]/255 if len(c)>3 else 1;im.paste(q,(int(x+t+sz*.5-n),int(y+math.tan(math.radians(rot))*t+r.uniform(-.07,.07)*sz*wob-n)),m.point(lambda v:int(v*a)));t+=sz*gap*r.uniform(.94,1.04)
def _green(W,H,seed,haze=.5):
    """칠판 바탕: 짙은 풀빛, 지우개가 지나간 뿌연 띠"""
    im=paperbg(W,H,(34,56,46),seed,.25);a=np.asarray(im).astype('f4');r=R(seed+50);L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L)
    for _ in range(16): x,y=r.uniform(0,W),r.uniform(0,H);l=r.uniform(W*.15,W*.5);d.line([(x-l/2,y+r.uniform(-20,20)),(x,y+r.uniform(-14,14)),(x+l/2,y+r.uniform(-20,20))],fill=int(r.uniform(16,40)),width=int(r.uniform(26,64)))
    L=np.asarray(L.filter(ImageFilter.GaussianBlur(9))).astype('f4')/255*haze;return Image.fromarray(np.clip(a*(1-L[...,None])+np.array((166,178,168),'f4')*L[...,None],0,255).astype('u1'))
def _chalk(im,g,seed=1,eat=.5):
    """분필 결: 글씨 층 g 를 바탕 im 위에 끊어 얹는다"""
    r=R(seed);W,H=im.size;n=np.asarray(Image.fromarray((r.rand(H//5+2,W//5+2)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;a=np.asarray(im).astype('f4');b=np.asarray(g).astype('f4');m=np.clip((b-a).max(-1)/70,0,1)*(1-eat*np.clip((n-.55)/.25,0,1));return Image.fromarray(np.clip(a*(1-m[...,None])+b*m[...,None],0,255).astype('u1'))
CH=(220,226,216)
def roll():
    """재적 30 이 적힌 교실 칠판: 귀퉁이에 재적·출석·결석, 나머지는 지워지고 희미한 자국만"""
    W,H=1500,640;b=_green(W,H,3,.62);g=b.copy();d=ImageDraw.Draw(g);d.line([(1130,30),(1130,H-30)],fill=CH,width=5)
    for i,(t,v) in enumerate((('재적','30'),('출석','30'),('결석','0'))): _hand(g,t,1160,120+i*150,82,CH,i+3,wob=.5);_hand(g,v,1335,120+i*150,104 if i==0 else 86,CH,i+9,wob=.4,gap=.60,xmax=1560)
    d.ellipse((1322,46,1484,198),outline=(214,180,120),width=7);_hand(g,'떠든 사람',1160,565,46,(200,206,196),4,wob=.6);_hand(g,'오늘의 할 일',60,80,60,(176,184,174,120),5);[_hand(g,t,80,190+i*96,56,(150,162,152,70),6+i) for i,t in enumerate(('실내화 가지런히','귀가 확인서 내기','서로 이름 불러 주기'))];_chalk(b,g,4).save(OUT+'s2roll.png')
def plain():
    """빈 교실 칠판 두 가지: 셈하다 만 것 · 날짜와 주번만 남은 것"""
    for k in range(2):
        W,H=1400,600;b=_green(W,H,7+k,.75);g=b.copy();d=ImageDraw.Draw(g)
        if k==0:
            for i,t in enumerate(('3 x + 7 = 31','3 x = 24','x = 8')): _hand(g,t,90,130+i*130,74,CH,i+2,wob=.5,gap=.62)
            d.polygon([(860,470),(1220,470),(1220,150)],outline=CH,width=6);d.arc((820,430,920,510),318,360,fill=CH,width=5);_hand(g,'a',1030,520,54,CH,3);_hand(g,'b',1250,320,54,CH,4)
        else:
            _hand(g,'주번',1200,110,64,CH,2,wob=.5);d.line([(1180,170),(1360,170)],fill=CH,width=4);d.rectangle((1186,190,1352,300),outline=(200,206,196),width=4);_hand(g,'조용히',120,300,150,(206,212,202,190),6);[d.line([(120+i*36,420),(150+i*36,372)],fill=CH,width=7) for i in range(9)]
        _chalk(b,g,5+k).save(OUT+'s2plain%d.png'%k)
S_='은재는 먼저 돌아갔다'
def full():
    """같은 문장으로 가득 찬 칠판 넷: 갈수록 겹치고 커지고 거칠어진다"""
    for k in range(4):
        W,H=1300,600;b=_green(W,H,20+k,.8);g=b.copy();r=R(30+k);y=30 if k else 46
        n=(5,5,6,6)[k];st=(H-30)/n
        for i in range(n):
            sz=st*(.86,.98,1.12,1.30)[k]*r.uniform(.88,1.12);x=r.uniform(-20,40);q=0
            while x<W-60: _hand(g,S_,x,y+i*st+r.uniform(-4,4),sz,(*CH,(255,150,235,120,245,200)[(i+k)%6]),k*100+i*7+q,rot=r.uniform(-1.2,1.2)*(1+k),wob=.7+.25*k,xmax=W+40);x+=sz*9.5;q+=1
        if k==3: _hand(g,'은재는',240,300,330,(236,238,230),77,rot=-4)
        _chalk(b,g,40+k,.40).save(OUT+'s2full%d.png'%k)
def photo():
    """학급 단체 사진: 서른한 명. 서른 명이 이쪽으로 고개를 돌려 얼굴이 희고, 맨 뒷줄 구석의 한 아이만 앞을 본 채 흐리다"""
    W,H=1100,720;im=paperbg(W,H,(132,122,104),3,.2);d=ImageDraw.Draw(im);d.rectangle((0,0,W,300),fill=(96,92,84));[d.rectangle((x,40,x+110,250),fill=(70,72,72)) for x in range(40,W,170)];d.rectangle((0,560,W,H),fill=(108,98,82));n=0;r=R(5)
    for row,(cnt,y,s) in enumerate(((11,232,.60),(10,352,.68),(10,480,.78))):
        for i in range(cnt):
            x=W/2+(i-(cnt-1)/2)*(W-120)/cnt;odd=(row==0 and i==cnt-1);c=(58,60,70) if (i+row)%2 else (66,58,64);d.polygon([(x-46*s,y+150*s),(x-50*s,y+76*s),(x-22*s,y+52*s),(x+22*s,y+52*s),(x+50*s,y+76*s),(x+46*s,y+150*s)],fill=c);d.polygon([(x-14*s,y+52*s),(x,y+84*s),(x+14*s,y+52*s)],fill=(206,200,186));t=0 if odd else r.uniform(-7,7)
            d.ellipse((x-34*s+t,y-46*s,x+34*s+t,y+50*s),fill=(118,112,100) if odd else (226,216,194));d.chord((x-38*s+t,y-56*s,x+38*s+t,y+44*s),196,344,fill=(40,36,36))
            if odd: d.ellipse((x-40*s,y-60*s,x+40*s,y+60*s),outline=None);[d.line([(x-30*s,y-20*s+q*9),(x+30*s,y-26*s+q*9)],fill=(150,144,130),width=3) for q in range(6)]
            else: [d.ellipse((x+t+q*13*s-5*s,y-4*s,x+t+q*13*s+5*s,y+8*s),fill=(24,20,22)) for q in(-1,1)]
            n+=1
    assert n==31;d.rectangle((0,650,W,H),fill=(180,172,150));d.text((W//2,684),'졸 업 기 념',font=F(46),fill=(60,52,44),anchor='mm');a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.1))).astype('f4');yy,xx=np.mgrid[-1:1:H*1j,-1:1:W*1j];Image.fromarray(np.clip(a*np.clip(1.18-np.hypot(xx,yy)*.42,0,1)[...,None],0,255).astype('u1')).save(OUT+'s2photo.png')
def frames():
    """교훈 액자 · 월중 행사판 · 학급 게시판 · 알림판 · 반 표지 · 문 이름표"""
    W,H=900,420;im=paperbg(W,H,(208,198,170),4,.16);d=ImageDraw.Draw(im);d.text((W//2,H//2-10),'정 직',font=F(250),fill=(34,28,30),anchor='mm');d.rectangle((790,300,850,372),fill=(150,34,30));im.save(OUT+'s2motto.png')
    W,H=1300,760;im=paperbg(W,H,(48,70,60),5,.2);d=ImageDraw.Draw(im);d.text((W//2,60),'월 중 행 사',font=F(70),fill=(222,218,196),anchor='mm')
    for i in range(8): d.line([(40+i*174,120),(40+i*174,H-30)],fill=(170,176,164),width=4)
    for j in range(6): d.line([(40,120+j*122),(W-42,120+j*122)],fill=(170,176,164),width=4)
    r=R(3);w='일월화수목금토';[d.text((127+i*174,146),w[i],font=F(38),fill=(222,130,118) if i==0 else (214,216,204),anchor='mm') for i in range(7)]
    for j in range(5):
        for i in range(7):
            n=j*7+i-2
            if 1<=n<=30: d.text((60+i*174,186+j*110),str(n),font=F(34),fill=(196,200,188),anchor='lm');(r.rand()<.38 and _hand(im,('교직원 회의','체육 대회','학급 회의','환경 미화','시험')[r.randint(5)],56+i*174,232+j*110,30,(206,190,140),n,wob=.4,xmax=40+(i+1)*174))
    x,y=40+4*174,120+2*122;d.rectangle((x+8,y+4,x+168,y+118),outline=(206,60,50),width=9);im.save(OUT+'s2plan.png')
    W,H=1300,700;im=paperbg(W,H,(94,70,48),6,.25);d=ImageDraw.Draw(im);d.rectangle((0,0,W,96),fill=(68,96,84));d.text((W//2,50),'우리들의 솜씨',font=F(62),fill=(226,218,188),anchor='mm');r=R(8)
    for i in range(12):
        x,y=40+(i%6)*206,130+(i//6)*276;c=((206,196,166),(188,200,206),(212,186,176),(196,206,176))[i%4];p=paperbg(176,236,c,i+3,.12);q=ImageDraw.Draw(p)
        if i%3==0: q.polygon([(20,160),(88,60),(156,160)],fill=(150,84,66));q.rectangle((40,160,136,220),fill=(196,176,130));q.rectangle((74,180,102,220),fill=(96,66,48))
        elif i%3==1: q.ellipse((44,40,132,128),fill=(222,190,158));q.ellipse((64,74,76,88),fill=(30,26,28));q.ellipse((100,74,112,88),fill=(30,26,28));q.chord((40,30,136,120),190,350,fill=(46,38,36));q.polygon([(40,230),(60,136),(116,136),(136,230)],fill=(76,92,130))
        else: [q.line([(24,46+j*26),(152-20*(j%3),46+j*26)],fill=(96,90,84),width=5) for j in range(7)]
        im.paste(p.rotate(r.uniform(-3,3),fillcolor=(94,70,48)),(x,y));d.ellipse((x+82,y+2,x+96,y+16),fill=(196,60,48))
    d.rectangle((40+5*206,130+276,40+5*206+180,130+276+240),fill=(94,70,48));d.rectangle((40+5*206+6,410,40+5*206+170,640),outline=(66,48,34),width=3);im.save(OUT+'s2craft.png')
    W,H=1200,720;im=paperbg(W,H,(38,62,56),9,.2);d=ImageDraw.Draw(im);r=R(12);d.rectangle((0,0,W,84),fill=(28,44,42));d.text((W//2,44),'알 림',font=F(58),fill=(220,214,190),anchor='mm')
    for i,(x,y,w,h,t) in enumerate(((40,120,300,400,'가정 통신문'),(380,110,260,340,'분실물'),(690,130,460,300,'하교 시간 안내'),(400,480,320,200,'우유 급식'),(770,470,340,210,'당직표'),(60,550,260,140,'주번'))):
        p=paperbg(w,h,((208,200,174),(198,190,160),(214,206,184),(182,196,190),(206,198,170),(200,180,170))[i],i+2,.12);q=ImageDraw.Draw(p);q.text((w//2,38),t,font=F(40),fill=(44,38,40),anchor='mm');[q.line([(24,80+26*j),(w-24-30*(j%3),80+26*j)],fill=(112,106,98),width=5) for j in range((h-100)//26)];im.paste(p.rotate(r.uniform(-2,2),fillcolor=(38,62,56)),(x,y));d.ellipse((x+w//2-7,y+4,x+w//2+7,y+18),fill=(200,64,50))
    im.save(OUT+'s2notice.png')
    for t,n in(('1-1','11'),('1-2','12'),('2-1','21'),('2-2','22'),('교무실','staff'),('음악실','music'),('보건실','sick'),('자료실','arch'),('방송실','air')):
        W,H=420,170;im=paperbg(W,H,(196,190,170),3,.12);d=ImageDraw.Draw(im);d.rectangle((0,0,W,22),fill=(34,74,66));d.rectangle((0,H-22,W,H),fill=(34,74,66));d.text((W//2,H//2),t,font=F(104 if '-' in t else 92),fill=(34,38,46),anchor='mm');im.save(OUT+'s2sg%s.png'%n)
    W,H=360,150;im=Image.new('RGB',(W,H),(26,120,70));d=ImageDraw.Draw(im);d.text((230,H//2),'비상구',font=F(66),fill=(224,246,228),anchor='mm');d.ellipse((56,24,78,46),fill=(224,246,228));[d.line(p,fill=(224,246,228),width=11,joint='curve') for p in(((66,50),(60,86),(82,100),(78,130)),((60,86),(44,104),(26,100)),((64,58),(86,72),(98,62)),((64,58),(46,66),(38,82)))];im.save(OUT+'s2exit.png')
    W,H=760,240;im=Image.new('RGB',(W,H),(150,16,16));d=ImageDraw.Draw(im);d.rectangle((10,10,W-10,H-10),outline=(255,120,96),width=8);d.text((W//2,H//2),'방 송 중',font=F(150),fill=(255,214,190),anchor='mm');im.save(OUT+'s2onair.png')
    W,H=700,120;im=paperbg(W,H,(150,120,66),4,.2);d=ImageDraw.Draw(im);d.text((W//2,H//2),'졸업생 일동 기증',font=F(74),fill=(60,40,24),anchor='mm');im.save(OUT+'s2donor.png')
def mirror():
    """기증 거울에 비친 모습: 낡은 교복을 입은 어른. 얼굴은 어둡다"""
    W,H=560,1100;y,x=np.mgrid[0:H,0:W].astype('f4');g=np.array((52,66,70),'f4')*(1.25-.7*y/H)[...,None];im=Image.fromarray(np.clip(g,0,255).astype('u1'));d=ImageDraw.Draw(im);d.rectangle((40,120,150,700),fill=(74,92,94));d.rectangle((60,140,130,680),fill=(34,44,50));cx=300
    d.polygon([(cx-150,H),(cx-140,560),(cx-100,470),(cx-36,430),(cx+36,430),(cx+100,470),(cx+140,560),(cx+150,H)],fill=(30,34,46));d.polygon([(cx-34,430),(cx,560),(cx+34,430)],fill=(150,150,146));d.line([(cx,560),(cx,H)],fill=(18,20,28),width=5);[d.ellipse((cx+10,y0,cx+24,y0+14),fill=(150,124,66)) for y0 in range(610,1000,96)];head(d,cx,330,1.45,(120,108,98),(24,22,26));d.rectangle((cx-150,900,cx-118,H),fill=(120,108,98))
    d=ImageDraw.Draw(im,'RGBA');d.polygon([(0,200),(180,0),(270,0),(0,320)],fill=(190,214,220,34));d.polygon([(W,640),(W,760),(200,H),(100,H)],fill=(190,214,220,26));im=im.filter(ImageFilter.GaussianBlur(2.2));im.save(OUT+'s2mirror.png')
def glass():
    """유리문 두 칸: 어두운 유리에 비친 희미한 어른의 그림자와 달빛 한 줄기 · 소화전 문짝"""
    for k,(W,H) in enumerate(((413,592),(644,592))):
        y,x=np.mgrid[0:H,0:W].astype('f4');g=np.array((34,48,56),'f4')*(1.25-.6*y/H)[...,None];im=Image.fromarray(np.clip(g,0,255).astype('u1'));a=Image.new('L',(W,H),0);d=ImageDraw.Draw(a)
        if k==1: d.ellipse((290,120,382,240),fill=150);d.polygon([(336-28,232),(336+28,232),(336+34,262),(336+120,300),(336+140,H),(336-140,H),(336-120,300),(336-34,262)],fill=150)
        b=Image.new('L',(W,H),0);d=ImageDraw.Draw(b);d.polygon([(W*.62,0),(W*.80,0),(W*.34,H),(W*.16,H)],fill=60);d.polygon([(W*.86,0),(W*.90,0),(W*.44,H),(W*.40,H)],fill=44)
        a=np.asarray(a.filter(ImageFilter.GaussianBlur(9))).astype('f4')/255;b=np.asarray(b.filter(ImageFilter.GaussianBlur(3))).astype('f4')/255;o=np.asarray(im).astype('f4');o=o*(1-a[...,None])+np.array((12,16,22),'f4')*a[...,None];o+=b[...,None]*np.array((130,156,176),'f4');Image.fromarray(np.clip(o,0,255).astype('u1')).save(OUT+'s2glass%d.png'%k)
    W,H=900,620;y,x=np.mgrid[0:H,0:W].astype('f4');im=Image.fromarray(np.clip(np.array((22,28,36),'f4')*(1.3-.5*y/H)[...,None],0,255).astype('u1'));d=ImageDraw.Draw(im);[d.polygon([(a,0),(a+w,0),(a+w+14,H),(a-10,H)],fill=c) for a,w,c in((0,70,(40,46,50)),(70,60,(34,40,44)),(130,48,(42,48,52)),(760,60,(36,42,46)),(820,80,(42,48,52)))];d=ImageDraw.Draw(im,'RGBA');d.polygon([(420,0),(520,0),(300,H),(200,H)],fill=(120,146,170,26));d.polygon([(560,0),(590,0),(370,H),(340,H)],fill=(120,146,170,20));im.filter(ImageFilter.GaussianBlur(2)).save(OUT+'s2room.png')
    W,H=320,400;im=paperbg(W,H,(206,164,30),4,.10);d=ImageDraw.Draw(im);d.polygon([(W//2,50),(W//2+92,206),(W//2-92,206)],outline=(28,24,22),width=16);d.line([(W//2,104),(W//2,160)],fill=(28,24,22),width=16);d.ellipse((W//2-9,172,W//2+9,190),fill=(28,24,22));d.text((W//2,268),'바닥',font=F(70),fill=(28,24,22),anchor='mm');d.text((W//2,340),'젖음 주의',font=F(56),fill=(28,24,22),anchor='mm');im.save(OUT+'s2wet.png')
    W,H=420,500;im=paperbg(W,H,(176,34,28),3,.14);d=ImageDraw.Draw(im);[d.text((W//2+q*112,190),t,font=F(118),fill=(236,226,214),anchor='mm') for q,t in((-1,'소'),(0,'화'),(1,'전'))];d.line([(70,280),(W-70,280)],fill=(226,206,190),width=5);d.text((W//2,330),'119',font=F(66),fill=(236,226,214),anchor='mm');im.save(OUT+'s2hyd.png')
def windows():
    """복도 창 너머의 밤: 구름 사이 달빛, 검은 운동장과 철봉 · 방송실 녹음 부스의 유리"""
    for k in range(2):
        W,H=900,620;y,x=np.mgrid[0:H,0:W].astype('f4');mx,my=(640,150) if k==0 else (180,110);g=np.array((26,38,62),'f4')*(1.15-.5*y/H)[...,None];q=np.hypot(x-mx,y-my);g+=np.exp(-(q/170)**2)[...,None]*np.array((92,108,132),'f4');g+=np.clip((44-q)/6,0,1)[...,None]*np.array((150,152,140),'f4');r=R(k+3);n=np.asarray(Image.fromarray((r.rand(9,14)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;g*=(.72+.45*n)[...,None];im=Image.fromarray(np.clip(g,0,255).astype('u1'));d=ImageDraw.Draw(im);d.rectangle((0,430,W,H),fill=(12,16,24))
        if k==0: [d.rectangle((x0,330,x0+12,520),fill=(8,10,16)) for x0 in(120,260,400)];d.line([(120,336),(412,336)],fill=(8,10,16),width=9);d.polygon([(520,430),(560,300),(600,260),(660,290),(700,250),(760,310),(800,430)],fill=(9,13,20))
        else: d.polygon([(420,430),(420,240),(860,240),(860,430)],fill=(11,14,22));[d.rectangle((450+i*98,270,510+i*98,340),fill=(22,30,44)) for i in range(4)];d.rectangle((548,270,608,340),fill=(150,120,66))
        im.save(OUT+'s2night%d.png'%k)
    W,H=1300,560;y,x=np.mgrid[0:H,0:W].astype('f4');im=Image.fromarray(np.clip(np.array((22,24,28),'f4')*(1.3-.6*y/H)[...,None],0,255).astype('u1'));d=ImageDraw.Draw(im);[d.line([(x0,40),(x0,H)],fill=(34,34,38),width=6) for x0 in range(30,W,62)];d.rectangle((0,400,W,H),fill=(48,36,28));d.line([(610,400),(610,250),(720,190)],fill=(120,118,112),width=10);d.ellipse((700,150,770,226),fill=(64,64,68));d.ellipse((708,158,762,218),fill=(98,98,100));d.polygon([(820,420),(1010,400),(1040,450),(850,476)],fill=(196,188,162));d.polygon([(330,H),(350,420),(400,370),(480,370),(530,420),(550,H)],fill=(14,14,17));d.ellipse((392,250,488,380),fill=(16,16,19))
    d=ImageDraw.Draw(im,'RGBA');d.polygon([(0,220),(260,0),(420,0),(0,400)],fill=(180,190,200,26));d.polygon([(900,H),(1200,0),(1260,0),(1000,H)],fill=(180,190,200,20));im.save(OUT+'s2studio.png')
def composers():
    """작곡가 초상 넷: 곱슬 가발 · 헝클어진 머리 · 안경 · 수염. 눈 자리는 그늘이다"""
    for k in range(4):
        W,H=460,580;im=paperbg(W,H,((52,44,38),(44,40,44),(40,46,46),(54,42,36))[k],k+4,.4);d=ImageDraw.Draw(im);cx=W//2;sk=((188,162,138),(178,152,130),(184,160,142),(172,146,124))[k];d.polygon([(40,H),(80,440),(170,390),(290,390),(380,440),(420,H)],fill=((70,40,40),(34,36,46),(40,44,40),(48,38,34))[k]);d.polygon([(190,390),(230,470),(270,390)],fill=(200,194,178))
        if k==0: [d.ellipse((cx+q*98-46,150+j*62,cx+q*98+46,240+j*62),fill=(176,170,158)) for q in(-1,1) for j in range(3)];d.ellipse((cx-104,80,cx+104,240),fill=(176,170,158));head(d,cx,250,1.35,sk)
        if k==1: r=R(4);[d.polygon([(cx+110*math.cos(a),230-120*math.sin(a)),(cx+(160+r.uniform(0,46))*math.cos(a+.12),230-(166+r.uniform(0,40))*math.sin(a+.12)),(cx+110*math.cos(a+.3),230-120*math.sin(a+.3))],fill=(74,66,62)) for a in np.arange(-.5,3.5,.24)];d.ellipse((cx-104,100,cx+104,330),fill=(74,66,62));head(d,cx,252,1.35,sk)
        if k==2: head(d,cx,250,1.40,sk,(60,48,40));[d.ellipse((cx+q*28-26,218,cx+q*28+26,268),outline=(30,26,24),width=6) for q in(-1,1)];[d.ellipse((cx+q*66-22,250,cx+q*66+22,330),fill=(60,48,40)) for q in(-1,1)]
        if k==3: head(d,cx,238,1.35,sk,(96,88,80));d.polygon([(cx-62,270),(cx+62,270),(cx+50,380),(cx,420),(cx-50,380)],fill=(110,102,92));d.line([(cx-22,300),(cx+22,300)],fill=(70,50,46),width=6)
        paintly(im,k+9).save(OUT+'s2comp%d.png'%k)
def music():
    """오선 칠판: 같은 음표 하나가 끝없이 되풀이된다"""
    W,H=1400,560;b=_green(W,H,12,.6);g=b.copy();d=ImageDraw.Draw(g)
    for q in(110,350): [d.line([(40,q+i*28),(W-40,q+i*28)],fill=CH,width=4) for i in range(5)];d.line([(70,q-24),(70,q+136)],fill=CH,width=6);d.arc((50,q+26,112,q+90),20,330,fill=CH,width=6);d.arc((58,q-40,104,q+30),120,420,fill=CH,width=6)
    for q in(110,350): [(d.ellipse((x-20,q+68,x+18,q+98),fill=CH),d.line([(x+16,q+82),(x+16,q-14)],fill=CH,width=6)) for x in range(200,W-60,96)]
    _chalk(b,g,14).save(OUT+'s2staffbd.png')
def misc():
    """시력표 · 별자리 괘도 · 출석부 펼침 · 귀가 확인서 · 공책 · 시간표"""
    W,H=420,980;im=paperbg(W,H,(214,210,196),4,.1);d=ImageDraw.Draw(im);r=R(2);d.text((W//2,44),'시 력 표',font=F(40),fill=(50,46,46),anchor='mm')
    for j in range(9):
        s=int(92*.80**j);n=min(5,2+j//2);y=(120,240,345,440,525,600,670,735,795)[j]
        for i in range(n):
            x=W/2+(i-(n-1)/2)*(W-120)/max(2,n-.2);a=int(r.randint(4))*90;d.arc((x-s/2,y-s/2,x+s/2,y+s/2),a+26,a+334,fill=(24,22,24),width=max(3,s//5))
        d.text((30,y),'0.%d'%(j+1) if j<9 else '1.0',font=F(22),fill=(120,50,44),anchor='mm')
    d.rectangle((0,880,W,H),fill=(34,74,66));im.save(OUT+'s2eye.png')
    W,H=820,1080;im=paperbg(W,H,(26,36,62),7,.25);d=ImageDraw.Draw(im);d.ellipse((60,130,W-60,130+W-120),outline=(170,176,180),width=6);r=R(9);cx,cy,Q=W/2,130+(W-120)/2,(W-120)/2;d.text((W//2,66),'가을철 별자리',font=F(68),fill=(214,208,180),anchor='mm')
    for _ in range(120): a,z=r.uniform(0,6.28),Q*.96*r.rand()**.5;s=r.uniform(1.5,4.5);d.ellipse((cx+z*math.cos(a)-s,cy+z*math.sin(a)-s,cx+z*math.cos(a)+s,cy+z*math.sin(a)+s),fill=(196,200,206))
    for P in(((-.5,-.4),(-.2,-.45),(-.18,-.12),(-.48,-.08),(-.5,-.4)),((-.2,-.45),(.05,-.6),(.3,-.62),(.52,-.45)),((.1,.1),(.3,-.02),(.45,.2),(.62,.08),(.75,.3)),((-.6,.3),(-.35,.42),(-.1,.36),(.1,.55),(.36,.6))):
        P=[(cx+a*Q,cy+b*Q) for a,b in P];d.line(P,fill=(150,166,190),width=4);[d.ellipse((a-9,b-9,a+9,b+9),fill=(236,226,180)) for a,b in P]
    [d.line([(80,920+i*42),(W-80-60*(i%2),920+i*42)],fill=(150,156,166),width=6) for i in range(3)];im.save(OUT+'s2star.png')
    W,H=1100,720;im=paperbg(W,H,(200,190,160),6,.14);d=ImageDraw.Draw(im);d.line([(W//2,0),(W//2,H)],fill=(120,108,86),width=10);d.text((W//4,48),'출 석 부',font=F(54),fill=(44,38,40),anchor='mm');r=R(4);X=[40,190]+[190+28*i for i in range(1,12)]+[W//2+30+28*i for i in range(18)]
    for j in range(14): d.line([(40,96+j*44),(W-40,96+j*44)],fill=(150,140,118),width=3)
    for x in X: d.line([(x,96),(x,H-52)],fill=(166,156,132),width=2)
    for j in range(13):
        if j==7: continue
        d.text((114,118+j*44),('김 ○ 수','박 ○ 영','이 ○ 호','정 ○ 미','최 ○ 진')[j%5],font=F(28),fill=(56,50,52),anchor='mm')
        for x in X[1:-1]: (r.rand()<.93 and d.line([(x+6,130+j*44),(x+20,108+j*44)],fill=(70,66,80),width=3))
    y=118+7*44;d.rectangle((42,y-20,W-42,y+20),fill=(226,218,194));[d.line([(50+r.uniform(0,900),y+r.uniform(-16,16)),(120+r.uniform(0,900),y+r.uniform(-16,16))],fill=(204,194,166),width=9) for _ in range(26)];d.text((114,y),'은 재',font=F(26),fill=(188,178,152),anchor='mm');d.text((X[16]+36,y),'결석',font=F(50),fill=(186,30,28),anchor='mm');d.ellipse((X[16]-22,y-36,X[16]+96,y+36),outline=(186,30,28),width=5);im.save(OUT+'s2rollbook.png')
    W,H=520,700;im=paperbg(W,H,(196,176,126),5,.2);d=ImageDraw.Draw(im);d.text((W//2,74),'귀가 확인서',font=F(66),fill=(52,42,36),anchor='mm');d.rectangle((30,130,W-30,H-40),outline=(110,92,64),width=4);[d.line([(50,220+i*70),(W-50,220+i*70)],fill=(150,130,96),width=3) for i in range(5)];_hand(im,'은재는 먼저',60,196,56,(36,34,60),3,wob=.7);_hand(im,'집으로 돌아갔다',60,268,50,(36,34,60),4,wob=.7);d.ellipse((370,540,460,630),outline=(170,40,36),width=8);im.save(OUT+'s2slip.png')
    W,H=700,480;im=paperbg(W,H,(206,204,190),8,.1);d=ImageDraw.Draw(im);d.line([(W//2,0),(W//2,H)],fill=(150,146,134),width=8);[d.line([(20,50+i*34),(W-20,50+i*34)],fill=(170,180,190),width=3) for i in range(12)];r=R(6);[d.line([(40+q*(W//2),44+i*34),(40+q*(W//2)+r.uniform(120,270),44+i*34)],fill=(70,70,84),width=6) for q in range(2) for i in range(9) if r.rand()<.8];im.save(OUT+'s2note.png')
def screens2():
    """교무실 모니터: 출석 입력 표가 떠 있고 한 칸이 비었다"""
    W,H=480,380;im=Image.new('RGB',(W,H),(20,44,60));d=ImageDraw.Draw(im);d.rectangle((0,0,W,34),fill=(60,110,130));[d.rectangle((24,56+j*32,W-24,56+j*32+24),fill=(150,186,190) if j!=5 else (24,40,50)) for j in range(9)];[d.line([(x,56),(x,336)],fill=(20,44,60),width=5) for x in(130,250,350)];a=np.asarray(im).astype('f4');a[::4]*=.8;Image.fromarray(a.astype('u1')).save(OUT+'s2crt.png')
if __name__=='__main__': [f() for f in(roll,plain,full,photo,frames,mirror,glass,windows,composers,music,misc,screens2) if len(sys.argv)<2 or f.__name__ in sys.argv[1:]]
