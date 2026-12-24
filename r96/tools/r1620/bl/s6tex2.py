# S-06 앞 열한 구역의 화면·종이·간판 그림
from s6tex import *
def log():
    """실험 기록: 도착 시각이 언제나 출발 시각보다 앞선다"""
    W,H=820,560;im=Image.new('RGB',(W,H),(214,206,186));d=ImageDraw.Draw(im);ink=(44,46,52);red=(168,40,30);d.line([(W//2,0),(W//2,H)],fill=(150,142,124),width=8)
    for s in(0,1):
        x=34+s*410;d.text((x,20),('출발','도착')[s],font=F(52),fill=ink if s==0 else red)
        for i in range(8): y=100+i*54;d.line([(x,y+44),(x+340,y+44)],fill=(180,172,152),width=2);d.text((x+4,y),('%02d일  %02d:%02d'%((14+i,9+i,12+5*i) if s==0 else (11+i,9+i,12+5*i))),font=F(38),fill=ink if s==0 else red)
    im.save(OUT+'s6log.png')
def datein():
    """날짜를 넣었다가 지운 입력 창: 커서만 깜박인다"""
    W,H=560,380;im=Image.new('RGB',(W,H),(6,14,20));d=ImageDraw.Draw(im);grid_(d,W,H,35,(10,26,34));c=(110,214,232);d.text((34,30),'도착할 날짜',font=F(46),fill=c);d.rectangle((34,120,W-34,220),outline=c,width=6)
    d.text((52,134),'__ 년 __ 월 __ 일',font=F(54),fill=(54,110,124));d.rectangle((60,140,72,202),fill=(230,240,240));d.text((34,262),'되돌릴 수 없음',font=F(44),fill=(214,60,46));scan(glowed(im,6,.7)).save(OUT+'s6datein.png')
def eye(k):
    """내 눈이 보는 것: 0 도망치는 사람들의 등 1 바리케이드 앞의 푸른 작업복. 붉은 조준선은 내 것이 아니다"""
    W,H=900,520;im=Image.new('RGB',(W,H),(4,5,7));a=Image.new('RGB',(W,H));d=ImageDraw.Draw(a)
    for y in range(H): t=y/H;d.line([(0,y),(W,y)],fill=tuple(int(v) for v in ((86,92,96) if t<.55 else (62,60,58)) if 1) if t<.55 else (int(70-20*t),int(66-20*t),int(62-18*t)))
    r=R(k+3);x=0
    while x<W: w=r.randint(60,130);h=r.randint(70,220);d.rectangle((x,290-h,x+w,300),fill=(46,48,52));[d.rectangle((x+10+i*24,290-h+14+j*32,x+22+i*24,290-h+30+j*32),fill=(30,32,36)) for i in range(max(0,(w-14)//24)) for j in range(max(0,(h-20)//32))];x+=w+r.randint(4,30)
    def man(x,y,s,c,run=1): d.ellipse((x-11*s,y-86*s,x+11*s,y-62*s),fill=c);d.polygon([(x-17*s,y-60*s),(x+17*s,y-60*s),(x+13*s,y-20*s),(x-13*s,y-20*s)],fill=c);d.line([(x-7*s,y-22*s),(x-(16 if run else 8)*s,y)],fill=c,width=int(9*s));d.line([(x+7*s,y-22*s),(x+(20 if run else 8)*s,y-(8 if run else 0)*s)],fill=c,width=int(9*s))
    if k==0: [man(230+i*95,330+(i%3)*32,1.0+.25*(i%3),(26,27,31)) for i in range(6)]
    else: d.rectangle((150,320,780,392),fill=(40,37,34));[d.rectangle((160+i*104,300+(i%2)*14,250+i*104,360),fill=(54,50,46)) for i in range(6)];man(470,360,1.7,(46,74,110),0)
    m=Image.new('L',(W,H),0);dm=ImageDraw.Draw(m);P=[(450+430*math.cos(t),260-(210 if math.sin(t)>0 else 190)*abs(math.sin(t))**.75*(1 if math.sin(t)>0 else -1)) for t in np.linspace(0,6.283,90)];dm.polygon(P,fill=255);m=m.filter(ImageFilter.GaussianBlur(7));im.paste(a,(0,0),m);d=ImageDraw.Draw(im)
    x,y=(515,300) if k==0 else (470,270);c=(226,48,36);d.ellipse((x-84,y-84,x+84,y+84),outline=c,width=6);[d.line([(x+a_*52,y+b*52),(x+a_*116,y+b*116)],fill=c,width=6) for a_,b in((1,0),(-1,0),(0,1),(0,-1))];d.text((x+100,y-110),'표적',font=F(40),fill=c);scan(glowed(im,7,.6),.08).save(OUT+'s6eye%d.png'%k)
def ulti():
    """최후통첩: 무장을 버리고 통제 구역으로"""
    W,H=1100,640;im=Image.new('RGB',(W,H),(18,7,8));d=ImageDraw.Draw(im);grid_(d,W,H,55,(34,12,13));c=(232,66,48);w=(230,214,200);d.rectangle((26,26,W-26,H-26),outline=c,width=10);d.text((W//2,130),'무장을 해제하라',font=F(118),fill=w,anchor='mm');d.text((W//2,290),'통제 구역으로 이동하라',font=F(84),fill=w,anchor='mm')
    [d.polygon([(250+i*150,430),(330+i*150,490),(250+i*150,550),(280+i*150,490)],fill=c) for i in range(4)];scan(glowed(im,10,.6)).save(OUT+'s6ulti.png')
def seamap():
    """심해에 숨은 연구소들: 별의 지도가 아니라 지구의 바다"""
    W,H=1300,680;im=Image.new('RGB',(W,H),(5,14,22));d=ImageDraw.Draw(im);grid_(d,W,H,65,(10,30,42));r=R(9)
    def land(P): d.polygon(P,fill=(18,46,48),outline=(54,112,110))
    for cx,cy,sx,sy,s in((250,220,150,120,1),(330,470,80,130,2),(640,190,110,70,3),(690,400,110,140,4),(930,210,210,120,5),(1090,500,90,60,6)): land([(cx+sx*math.cos(a)*(1+.28*math.sin(a*3+s)+.12*math.sin(a*7+s)),cy+sy*math.sin(a)*(1+.22*math.sin(a*4+s*2)+.10*math.sin(a*9))) for a in np.linspace(0,6.283,60)])
    for i,(x,y) in enumerate(((110,360),(470,330),(500,560),(820,560),(1110,330),(870,390),(180,590))): c=(230,70,50);d.ellipse((x-20,y-20,x+20,y+20),outline=c,width=5);d.ellipse((x-6,y-6,x+6,y+6),fill=c);d.line([(x+16,y-16),(x+44,y-40),(x+128,y-40)],fill=c,width=3);d.text((x+48,y-78),'제%d기지'%(i+1),font=F(30),fill=(232,196,180))
    d.text((34,24),'심해 연구소 좌표',font=F(46),fill=(150,216,226));scan(glowed(im,7,.6)).save(OUT+'s6seamap.png')
def alien():
    """외계인처럼 보이게: 두족류 외형 설계도와 지시문"""
    W,H=760,900;im=Image.new('RGB',(W,H),(30,52,78));d=ImageDraw.Draw(im);grid_(d,W,H,38,(42,68,96));c=(208,222,232);cx=300
    d.rounded_rectangle((cx-66,90,cx+66,270),36,outline=c,width=5);[d.line([(cx-34+i*17+10*math.sin(j*.9+i),130+j*13) for j in range(10)],fill=(150,180,200),width=3) for i in range(5)];d.polygon([(cx-120,290),(cx+120,290),(cx+80,500),(cx-80,500)],outline=c);[d.line([(cx-80,320+i*36),(cx+80,320+i*36)],fill=c,width=3) for i in range(5)]
    for s in(-1,1):
        d.line([(cx+s*120,300),(cx+s*176,400),(cx+s*150,520)],fill=c,width=12,joint='curve');d.line([(cx+s*50,500),(cx+s*70,640),(cx+s*56,800)],fill=c,width=12,joint='curve');[d.arc((cx+s*(150-12)-26,380+i*30,cx+s*(150-12)+26,430+i*30),0,360,fill=(150,180,200),width=3) for i in range(4)];[d.arc((cx+s*62-26,600+i*32,cx+s*62+26,650+i*32),0,360,fill=(150,180,200),width=3) for i in range(5)]
    d.text((34,24),'외형 지시서',font=F(46),fill=c)
    for i,t in enumerate(('두족류 외형','녹색 유리관','인간 무기로','보이지 않게')): d.text((500,150+i*74),t,font=F(42),fill=c);d.line([(500,200+i*74),(730,200+i*74)],fill=(150,180,200),width=2)
    d.ellipse((560,720,700,860),outline=(206,62,48),width=9);d.text((630,790),'승인',font=F(52),fill=(206,62,48),anchor='mm');im.save(OUT+'s6alien.png')
def llist():
    """살생부: 끝없이 이어지는 이름 줄과 붉은 확인 표"""
    W,H=360,1200;im=Image.new('RGB',(W,H),(216,208,190));d=ImageDraw.Draw(im);r=R(5)
    for i in range(40):
        y=16+i*29;d.rectangle((18,y,18+r.randint(70,130),y+10),fill=(70,68,66));d.rectangle((170,y,170+r.randint(50,110),y+10),fill=(110,106,100))
        if r.rand()<.55: d.line([(308,y+4),(318,y+13),(338,y-8)],fill=(176,40,30),width=5)
    im.save(OUT+'s6list.png')
def send():
    """광역 송출 창: 마지막 실행 앞에서 멎었다"""
    W,H=900,480;im=Image.new('RGB',(W,H),(6,14,18));d=ImageDraw.Draw(im);grid_(d,W,H,45,(10,26,32));c=(120,220,232);d.text((40,30),'전 주파수 송출 준비',font=F(58),fill=c)
    d.rectangle((40,150,W-40,220),outline=c,width=6);d.rectangle((52,162,W-90,208),fill=(74,160,176));d.text((W//2,320),'실행 거부',font=F(110),fill=(232,58,44),anchor='mm');d.text((40,400),'기밀 기록 전체',font=F(44),fill=(120,170,180));scan(glowed(im,8,.7)).save(OUT+'s6send.png')
def live(k):
    W,H=420,280;im=Image.new('RGB',(W,H),(6,14,20) if k==0 else (20,7,8));d=ImageDraw.Draw(im);c=(96,206,226) if k==0 else (232,72,52);grid_(d,W,H,42,(12,32,42) if k==0 else (40,14,14))
    for i in range(4): x=62+i*98;d.ellipse((x-36,54,x+36,126),outline=c,width=5);d.line([(x,90),(x+28*math.cos(i*1.9+k),90+28*math.sin(i*1.9+k))],fill=c,width=6)
    wave(d,14,W-14,206,34,c,k+2,5);scan(glowed(im,6,.8)).save(OUT+'s6live%d.png'%k)
def shopsign(k):
    W,H=900,240;bg,fg,t=(((122,52,42),(226,206,172),'행복분식'),((54,92,84),(222,222,204),'희망약국'),((64,72,104),(224,212,184),'새날사진관'),((40,40,40),(90,90,90),''),((36,66,92),(228,222,204),'소리전파사'),((206,200,184),(118,34,30),'은하이발관'))[k];im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline=fg,width=7);d.text((W//2,H//2),t,font=F(140 if len(t)<5 else 124),fill=fg,anchor='mm')
    n=R(k).rand(10,38);a=np.asarray(Image.fromarray((n*255).astype('u1')).resize((W,H),3)).astype('f4')/255;q=np.asarray(im).astype('f4');q=q*(.72+.36*a[...,None]);m=np.clip((a-.93)/.04,0,1)[...,None]*.7;q=q*(1-m)+np.array((120,112,102))*m;Image.fromarray(np.clip(q,0,255).astype('u1')).save(OUT+'s6shop%d.png'%k)
def road():
    W,H=1000,420;im=Image.new('RGB',(W,H),(30,84,66));d=ImageDraw.Draw(im);d.rounded_rectangle((16,16,W-16,H-16),26,outline=(220,224,214),width=9);d.text((60,60),'제3 대피소',font=F(116),fill=(224,228,218));d.text((60,230),'고가도로 끊김',font=F(88),fill=(224,228,218));d.line([(850,350),(850,120)],fill=(224,228,218),width=22);d.polygon([(800,140),(850,60),(900,140)],fill=(224,228,218));im.save(OUT+'s6road.png')
def zone():
    W,H=560,360;im=Image.new('RGB',(W,H),(176,162,120));d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline=(120,30,24),width=12);d.text((W//2,130),'통제 구역',font=F(108),fill=(120,30,24),anchor='mm');d.text((W//2,262),'허가 없이 나갈 수 없음',font=F(48),fill=(44,40,36),anchor='mm');im.save(OUT+'s6zone.png')
def tank():
    W,H=360,220;im=Image.new('RGB',(W,H),(190,186,170));d=ImageDraw.Draw(im);d.rectangle((8,8,W-8,H-8),outline=(50,52,50),width=7);d.text((W//2,70),'제7호 배양조',font=F(52),fill=(40,42,42),anchor='mm');d.text((40,120),'제조 책임',font=F(38),fill=(40,42,42));d.ellipse((230,112,322,204),outline=(176,40,30),width=8);d.text((276,158),'인',font=F(48),fill=(176,40,30),anchor='mm');im.save(OUT+'s6tank.png')
def serial():
    W,H=420,150;im=Image.new('RGB',(W,H),(150,146,132));d=ImageDraw.Draw(im);d.rectangle((8,8,W-8,H-8),outline=(40,42,42),width=6);d.text((W//2,75),'군수 공장 4071',font=F(52),fill=(34,36,36),anchor='mm');im.save(OUT+'s6serial.png')
def family():
    W,H=300,220;im=Image.new('RGB',(W,H),(206,192,160));d=ImageDraw.Draw(im);[(d.ellipse((x-17,y-17,x+17,y+17),fill=(120,92,70)),d.rounded_rectangle((x-26,y+18,x+26,H-10),14,fill=c)) for x,y,c in((70,72,(84,88,96)),(136,78,(140,84,72)),(196,74,(58,84,120)),(246,108,(150,130,70)))];d.rectangle((3,3,W-3,H-3),outline=(236,228,206),width=10);im.save(OUT+'s6family.png')
if __name__=='__main__':
    log();datein();eye(0);eye(1);ulti();seamap();alien();llist();send();live(0);live(1);[shopsign(k) for k in range(3)];road();zone();tank();serial();family()
    n=['log','datein','eye0','eye1','ulti','seamap','alien','list','send','live0','live1','shop0','shop1','shop2','road','zone','tank','serial','family'];im=Image.new('RGB',(5*330,4*250),(60,60,60))
    for i,k in enumerate(n): q=Image.open(OUT+'s6%s.png'%k);q.thumbnail((320,240));im.paste(q,((i%5)*330+5,(i//5)*250+5))
    im.save('/tmp/w/out/s6tex2.jpg',quality=88)
