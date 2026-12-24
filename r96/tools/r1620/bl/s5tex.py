# S-05(1930년대 경성) 간판·종이·유리창 그림
from s6tex import *
def paperbg(W,H,c=(206,194,166),seed=1,st=.10):
    r=R(seed);n=np.asarray(Image.fromarray((r.rand(H//24+2,W//24+2)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;g=r.rand(H,W).astype('f4');a=np.array(c,'f4')[None,None]*(1-st+st*1.6*n[...,None])*(.96+.08*g[...,None]);return Image.fromarray(np.clip(a,0,255).astype('u1'))
def worn(im,seed=1,amt=.55,c=(30,24,20)):
    """칠이 벗겨지고 때가 탄 간판"""
    W,H=im.size;r=R(seed);n=np.asarray(Image.fromarray((r.rand(H//10+2,W//10+2)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;m=np.clip((n-.70)/.10,0,1)*amt;a=np.asarray(im).astype('f4');a=a*(1-m[...,None])+np.array(c,'f4')*m[...,None];return Image.fromarray(a.astype('u1'))
def signs():
    """상점 간판 넷: 양장점 · 다방 · 전당포 · 사진관. 오른쪽에서 왼쪽으로 쓰던 때라 글자를 거꾸로 놓지는 않고 널찍이 벌려 쓴다"""
    for k,(t,bg,fg) in enumerate((('양 장 점',(58,30,34),(214,188,132)),('다   방',(34,46,42),(206,196,164)),('전 당 포',(40,34,30),(196,170,120)),('사 진 관',(36,40,54),(206,204,196)))):
        W,H=900,220;im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline=fg,width=6);d.text((W//2,H//2-6),t,font=F(136),fill=fg,anchor='mm');worn(im,k+3,.6).save(OUT+'s5sign%d.png'%k)
def beer():
    """술집 벽의 맥주 그림: 잔을 든 여인의 옆모습. 붉은 입술만 또렷하다"""
    W,H=520,760;im=paperbg(W,H,(150,132,98),4,.16);d=ImageDraw.Draw(im);d.rectangle((18,18,W-18,H-18),outline=(70,44,34),width=8);d.ellipse((96,70,W-96,398),fill=(176,150,92))
    ink=(38,28,30);sk=(214,190,158);d.polygon([(150,640),(186,430),(238,380),(312,380),(372,440),(404,640)],fill=(62,30,38));d.polygon([(238,392),(244,330),(300,330),(310,392),(276,430)],fill=sk);d.ellipse((212,182,322,346),fill=sk)
    d.pieslice((190,146,340,330),170,372,fill=ink);d.ellipse((186,210,244,310),fill=ink);d.arc((232,244,262,262),200,340,fill=ink,width=5);d.arc((280,244,310,262),200,340,fill=ink,width=5);d.polygon([(252,306),(266,300),(280,306),(292,300),(272,320)],fill=(176,26,30))
    d.line([(372,460),(420,390),(404,320)],fill=sk,width=34,joint='curve');d.polygon([(372,210),(444,210),(434,330),(384,330)],fill=(196,140,44));d.ellipse((366,190,450,228),fill=(230,222,200));d.text((W//2,696),'달 맥 주',font=F(82),fill=(76,28,28),anchor='mm');worn(im,9,.35,(90,76,56)).save(OUT+'s5beer.png')
def tramlight():
    """성에 낀 유리창 너머로 지나가는 마지막 전차: 노란 칸 불빛과 푸른 불꽃"""
    W,H=900,620;im=Image.new('RGB',(W,H),(9,13,22));a=Image.new('RGB',(W,H));d=ImageDraw.Draw(a);d.rectangle((40,250,W-40,470),fill=(24,34,38))
    for i in range(6): x=70+i*132;d.rectangle((x,276,x+104,372),fill=(214,156,72) if i!=3 else (150,104,52));(d.ellipse((x+34,300,x+66,336),fill=(40,30,26)),d.rectangle((x+24,336,x+76,372),fill=(40,30,26))) if i in(1,4) else None
    d.rectangle((40,384,W-40,398),fill=(120,96,60));d.line([(0,150),(W,150)],fill=(30,36,48),width=5);d.line([(420,250),(470,150)],fill=(60,66,76),width=8)
    r=R(4)
    for i in range(16): t=r.uniform(-2.8,-.2);l=r.uniform(30,120);d.line([(470,150),(470+l*math.cos(t)*.5,150-l*.5*abs(math.sin(t))+r.uniform(-8,8)),(470+l*math.cos(t),150-l*abs(math.sin(t)))],fill=(120,190,255),width=4)
    d.ellipse((448,128,492,172),fill=(210,236,255));a=glowed(a.filter(ImageFilter.GaussianBlur(5)),26,.9);im=Image.fromarray(np.clip(np.asarray(im).astype('f4')+np.asarray(a).astype('f4'),0,255).astype('u1'))
    y,x=np.mgrid[0:H,0:W].astype('f4');n=np.asarray(Image.fromarray((r.rand(40,58)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;q=np.minimum(np.minimum(x,W-x)/170,np.minimum(y,H-y)/150);f=np.clip(1.05-q+.5*(n-.5),0,1)[...,None]*.62;b=np.asarray(im).astype('f4');b=b*(1-f)+np.array((116,134,150),'f4')*f
    im=Image.fromarray(b.astype('u1'));d=ImageDraw.Draw(im)
    for i in range(60):
        cx,cy=(r.choice([r.uniform(0,110),r.uniform(W-110,W)]),r.uniform(0,H)) if i%2 else (r.uniform(0,W),r.choice([r.uniform(0,80),r.uniform(H-90,H)]));l=r.uniform(12,38)
        for q in range(3): t=q*math.pi/3+r.rand();d.line([(cx-l*math.cos(t),cy-l*math.sin(t)),(cx+l*math.cos(t),cy+l*math.sin(t))],fill=(170,186,198),width=2)
    im.save(OUT+'s5tram.png')
def wanted():
    """게시판의 전단: 얼굴이 지워진 사람들. 이름 칸은 비어 있다"""
    W,H=900,640;im=Image.new('RGB',(W,H),(66,50,38));d=ImageDraw.Draw(im);[d.line([(0,y),(W,y)],fill=(50,37,28),width=4) for y in range(80,H,92)];r=R(6)
    for i,(x,y,w,h,a) in enumerate(((40,40,250,330,-3),(320,30,250,340,2),(600,54,250,320,-1),(70,400,300,200,3),(420,396,420,210,-2))):
        p=paperbg(w,h,(204,190,158) if i!=4 else (196,176,138),i+3,.14);q=ImageDraw.Draw(p)
        if i<3: q.rectangle((34,64,w-34,h-88),fill=(120,110,94));q.ellipse((w//2-38,92,w//2+38,182),fill=(54,48,44));q.polygon([(w//2-72,h-88),(w//2-48,200),(w//2+48,200),(w//2+72,h-88)],fill=(54,48,44));q.text((w//2,34),'수 배',font=F(46),fill=(140,28,24),anchor='mm');q.line([(50,h-44),(w-50,h-44)],fill=(70,62,54),width=5)
        else: q.text((w//2,40),('야간 통행 금지','신고하는 자에게 상금')[i-3],font=F(38 if i==4 else 34),fill=(60,40,34),anchor='mm');[q.line([(26,84+26*j),(w-26-30*(j%3),84+26*j)],fill=(104,94,80),width=5) for j in range((h-100)//26)]
        im.paste(p.rotate(a,expand=False,fillcolor=(66,50,38)),(x,y));d.ellipse((x+w//2-6,y+4,x+w//2+6,y+16),fill=(150,140,120))
    im.save(OUT+'s5wanted.png')
def tracemap():
    """두 사람의 행적: 지현의 붉은 줄과 쫓던 사내의 먹줄이 세 군데에서 겹쳐 하나가 된다"""
    W,H=1100,760;im=paperbg(W,H,(196,182,148),8,.14);d=ImageDraw.Draw(im);r=R(2);st=(150,136,106)
    for i in range(9): d.line([(60+i*122+r.uniform(-16,16),30),(60+i*122+r.uniform(-30,30),H-30)],fill=st,width=6 if i%3 else 12)
    for j in range(6): d.line([(30,70+j*124+r.uniform(-14,14)),(W-30,70+j*124+r.uniform(-24,24))],fill=st,width=6 if j%2 else 12)
    d.line([(0,560),(260,520),(560,610),(820,540),(W,590)],fill=(146,158,160),width=30,joint='curve')
    J=[(330,470),(600,330),(840,190)];A=[(110,650),(200,560),J[0],(450,420),J[1],(700,300),J[2],(960,110)];B=[(120,130),(210,300),J[0],(480,500),J[1],(740,220),J[2],(1000,250)]
    d.line(A,fill=(150,26,24),width=11,joint='curve');d.line(B,fill=(26,24,28),width=11,joint='curve');[d.ellipse((x-13,y-13,x+13,y+13),fill=c) for P,c in((A,(150,26,24)),(B,(26,24,28))) for x,y in P]
    for i,(x,y) in enumerate(J): d.ellipse((x-46,y-46,x+46,y+46),outline=(24,20,22),width=9);d.text((x+58,y-58),('첫째','둘째','셋째')[i],font=F(40),fill=(36,28,28))
    for x,y in((360,70),(560,560),(860,430),(70,360),(820,600)): d.rectangle((x,y,x+118,y+70),fill=(220,208,178),outline=(120,106,84),width=3);[d.line([(x+12,y+18+16*j),(x+100-18*(j%2),y+18+16*j)],fill=(80,72,64),width=4) for j in range(3)]
    d.rectangle((6,6,W-6,H-6),outline=(74,54,40),width=12);im.save(OUT+'s5map.png')
def news():
    """호외: 굵은 계급과 가짜 이름, 흐린 망점 사진. 사람의 얼굴은 알아볼 수 없다"""
    W,H=640,860;im=paperbg(W,H,(202,194,174),3,.10);d=ImageDraw.Draw(im);k=(34,32,34);d.rectangle((20,20,W-20,H-20),outline=k,width=4);d.rectangle((W-150,34,W-34,300),fill=k);d.text((W-92,104),'호',font=F(104),fill=(206,198,178),anchor='mm');d.text((W-92,226),'외',font=F(104),fill=(206,198,178),anchor='mm')
    d.text((40,40),'비밀결사 소탕',font=F(62),fill=k);d.text((40,118),'장교 특진 결정',font=F(54),fill=k);[d.line([(40,206+22*j),(W-176-20*(j%3),206+22*j)],fill=(94,90,88),width=6) for j in range(4)]
    X0,Y0,X1,Y1=40,320,W-40,640;p=Image.new('L',(X1-X0,Y1-Y0),120);q=ImageDraw.Draw(p);q.rectangle((0,0,X1-X0,120),fill=78);q.rectangle((40,176,250,226),fill=206);q.rectangle((300,186,520,238),fill=214);p=p.filter(ImageFilter.GaussianBlur(9));a=np.asarray(p).astype('f4')/255;yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];dot=(np.sin(xx*.62)*np.sin(yy*.62)*.5+.5)
    v=np.where(a>dot*.9+.05,192,44).astype('u1');v=np.asarray(Image.fromarray(v).filter(ImageFilter.GaussianBlur(1.2)));im.paste(Image.fromarray(np.stack([v,(v*.97).astype('u1'),(v*.90).astype('u1')],-1)),(X0,Y0));d.rectangle((X0,Y0,X1,Y1),outline=k,width=4)
    for c in range(3): [d.line([(40+c*192,664+18*j),(40+c*192+168-22*((j+c)%3),664+18*j)],fill=(100,96,92),width=5) for j in range(9)]
    im.save(OUT+'s5news.png')
def report():
    """뒤집어 둔 보고서: 덜 마른 먹이 뒷면으로 번졌다"""
    W,H=560,760;im=paperbg(W,H,(212,202,176),5,.08);a=Image.new('L',(W,H),0);d=ImageDraw.Draw(a);r=R(7)
    for j in range(12): d.line([(W-60,90+j*48),(W-60-r.randint(260,420),90+j*48)],fill=70,width=9)
    for x,y,q in((300,330,54),(352,352,38),(262,372,30),(318,398,22),(392,318,14),(240,322,12)): d.ellipse((x-q,y-q,x+q,y+q),fill=235)
    a=a.filter(ImageFilter.GaussianBlur(7));m=np.asarray(a).astype('f4')[...,None]/255;b=np.asarray(im).astype('f4');im=Image.fromarray((b*(1-m)+np.array((24,22,34),'f4')*m).astype('u1'));im.save(OUT+'s5report.png')
def order():
    """특진 사령장: 이름 칸에 새로 받은 이름이 굵게 적혔고 그 밑의 옛 이름은 지워졌다"""
    W,H=760,540;im=paperbg(W,H,(210,196,160),6,.10);d=ImageDraw.Draw(im);d.rectangle((26,26,W-26,H-26),outline=(140,104,52),width=9);d.rectangle((42,42,W-42,H-42),outline=(140,104,52),width=3);d.text((W//2,110),'특 진 사 령',font=F(76),fill=(44,34,30),anchor='mm');[d.line([(110,206+44*j),(W-110-60*(j%2),206+44*j)],fill=(96,82,68),width=6) for j in range(3)]
    d.rectangle((110,360,420,416),fill=(38,30,30));d.ellipse((560,350,664,454),outline=(166,32,28),width=9);d.rectangle((590,382,634,424),fill=(166,32,28));im.save(OUT+'s5order.png')
def label():
    """서류 다발의 꼬리표"""
    W,H=420,300;im=paperbg(W,H,(188,170,130),2,.14);d=ImageDraw.Draw(im);d.rectangle((10,10,W-10,H-10),outline=(80,60,44),width=6);[d.line([(50,80+50*j),(W-50-40*j,80+50*j)],fill=(70,58,50),width=9) for j in range(4)];im.save(OUT+'s5label.png')
def tramno():
    """전차 앞머리의 행선판: 막차"""
    W,H=520,160;im=Image.new('RGB',(W,H),(26,28,32));d=ImageDraw.Draw(im);d.text((W//2,H//2-4),'막  차',font=F(110),fill=(226,196,128),anchor='mm');glowed(im,8,.7).save(OUT+'s5tramno.png')
def seal():
    """교주의 인장만 도려낸 약속 증서: 매듭 한가운데가 뚫렸다"""
    W,H=560,760;im=paperbg(W,H,(200,186,152),9,.12);d=ImageDraw.Draw(im);[d.line([(60,80+44*j),(W-60-50*(j%3),80+44*j)],fill=(70,58,54),width=7) for j in range(10)];d.ellipse((190,540,370,720),outline=(150,24,24),width=8);d.polygon([(214,560),(352,556),(362,690),(206,704)],fill=(10,8,9));im.save(OUT+'s5seal.png')
ALL=[signs,beer,tramlight,wanted,tracemap,news,report,order,label,tramno,seal]
if __name__=='__main__': [f() for f in ALL]
