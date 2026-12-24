# S-06 화면·종이 그림: 꺼진 관제 화면, 반으로 갈린 큰 화면, 도약 발판 설계 홀로그램, 겹친 서명, 사흘 칠판, 바다 그림, 사격 표적, 도어록
import numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT='/tmp/w/tex_ra/';F=lambda s:ImageFont.truetype('/tmp/w/bl/font.ttf',s);R=np.random.RandomState
def glowed(im,r=6,a=.9):
    b=im.filter(ImageFilter.GaussianBlur(r));return Image.fromarray(np.clip(np.asarray(im).astype('f4')+a*np.asarray(b).astype('f4'),0,255).astype('u1'))
def scan(im,s=.10):
    a=np.asarray(im).astype('f4');a*=(1-s*(np.arange(a.shape[0])%4<2))[:,None,None];return Image.fromarray(a.astype('u1'))
def grid_(d,w,h,st,c):
    for x in range(0,w,st): d.line([(x,0),(x,h)],fill=c,width=1)
    for y in range(0,h,st): d.line([(0,y),(w,y)],fill=c,width=1)
def wave(d,x0,x1,y,a,c,seed,w=3):
    r=R(seed);p=r.uniform(0,6,4);d.line([(x,y+a*(.6*math.sin(x*.05+p[0])+.4*math.sin(x*.13+p[1])*math.sin(x*.011+p[2]))) for x in range(x0,x1,3)],fill=c,width=w)
def dead(k):
    W,H=420,280;im=Image.new('RGB',(W,H),(7,10,14));d=ImageDraw.Draw(im);grid_(d,W,H,42,(14,20,27));r=R(k)
    if k==0: d.line([(0,150),(W,150)],fill=(150,20,16),width=5);d.rectangle((250,120,296,180),fill=(5,6,8));d.text((26,24),'신호 없음',font=F(40),fill=(110,22,18))
    elif k==1: [wave(d,10,W-10,60+46*i,12,(24,70+10*i,84),k*9+i,3) for i in range(4)];d.line([(250,0),(230,H)],fill=(4,5,7),width=16)
    else:
        for i in range(8): d.rectangle((24,22+30*i,24+r.randint(60,320),34+30*i),fill=((96,18,15) if i%3==0 else (26,44,54)))
    scan(glowed(im,5,.7)).save(OUT+'s6dead%d.png'%k)
def split():
    """왼쪽은 내가 쥔 기계(찬 푸름), 오른쪽은 명령선(붉음). 가운데를 검은 줄이 타고 내려와 푸른 쪽을 파먹는다"""
    W,H=1500,640;im=Image.new('RGB',(W,H),(8,14,20));d=ImageDraw.Draw(im);d.rectangle((W//2,0,W,H),fill=(22,6,7));grid_(d,W,H,50,(16,26,34));r=R(3)
    for i in range(8):
        for sd in(0,1):
            x=90+i%4*160+sd*W//2;y=130+i//4*250;c=((60,150,176),(196,40,32))[sd];d.ellipse((x-46,y-46,x+46,y+46),outline=c,width=5);d.line([(x,y),(x+34*math.cos(i*1.3+sd),y+34*math.sin(i*1.3+sd))],fill=c,width=6);d.text((x-40,y+58),('제어','거부')[sd],font=F(36),fill=c)
    P=[(W//2+r.uniform(-30,30),y) for y in range(-10,H+20,40)];d.line(P,fill=(2,2,3),width=46,joint='curve')
    for i in range(11): x,y=P[1+i];X=x;Y=y;Q=[(X,Y)]; [Q.append((Q[-1][0]-r.uniform(18,54),Q[-1][1]+r.uniform(-26,26))) for _ in range(r.randint(3,8))];d.line(Q,fill=(2,2,3),width=int(r.uniform(8,20)),joint='curve')
    d.line(P,fill=(150,16,14),width=6);scan(glowed(im,9,.6)).save(OUT+'s6split.png')
def holo():
    """도약 발판 설계: 둥근 판과 겹친 고리, 눈금, 서명"""
    W=H=700;im=Image.new('RGB',(W,H),(3,14,20));d=ImageDraw.Draw(im);grid_(d,W,H,35,(6,30,40));c=(90,214,236);m=(48,140,164)
    for r_ in(300,262,206,150,84,40): d.ellipse((W/2-r_,H/2-r_,W/2+r_,H/2+r_),outline=c if r_ in(300,150) else m,width=5 if r_ in(300,150) else 3)
    for i in range(72): a=i*math.pi/36;q=300 if i%6 else 324;d.line([(W/2+282*math.cos(a),H/2+282*math.sin(a)),(W/2+q*math.cos(a),H/2+q*math.sin(a))],fill=c,width=3)
    for i in range(8): a=i*math.pi/4+.2;d.rectangle((W/2+206*math.cos(a)-24,H/2+206*math.sin(a)-24,W/2+206*math.cos(a)+24,H/2+206*math.sin(a)+24),outline=c,width=4)
    glowed(im,7,.9).save(OUT+'s6holo.png')
def sign():
    """토씨 하나 다르지 않은 두 서명: 푸른 줄(나의 이동 규약)과 붉은 줄(적 코어)이 겹쳐 한 줄이 된다"""
    W,H=900,520;im=Image.new('RGB',(W,H),(6,12,18));d=ImageDraw.Draw(im);grid_(d,W,H,45,(12,26,34));wave(d,30,W-30,120,56,(80,190,214),4,5);wave(d,30,W-30,260,56,(214,52,42),4,5);wave(d,30,W-30,410,56,(232,222,210),4,7)
    d.text((34,24),'이동 규약 서명',font=F(34),fill=(80,190,214));d.text((34,172),'적 코어 서명',font=F(34),fill=(214,52,42));d.text((34,316),'일치',font=F(42),fill=(232,222,210));scan(glowed(im,6,.7)).save(OUT+'s6sign.png')
def board():
    """사흘을 되풀이해 적은 칠판: 같은 세 칸이 몇 줄이고 지워지고 다시 적혔다"""
    W,H=1100,760;n=R(2).rand(H//20,W//20);b=np.asarray(Image.fromarray((n*255).astype('u1')).resize((W,H),3)).astype('f4')/255;im=Image.fromarray(np.clip(np.array((206,210,206))*(.90+.12*b[...,None]),0,255).astype('u1'));d=ImageDraw.Draw(im);ink=(38,44,54);red=(176,38,32)
    for j in range(5):
        y=40+j*142
        for i in range(3):
            x=60+i*340;d.rectangle((x,y,x+300,y+112),outline=ink,width=6);d.text((x+16,y+8),('사흘 전','이틀 전','하루 전')[i],font=F(50),fill=(ink if j<4 else (120,124,126)))
            wave(d,x+20,x+280,y+86,7,(96,102,108),j*3+i,4)
        if j<4: d.line([(40,y+100),(W-44,y+16)],fill=red,width=10)
    im.save(OUT+'s6board.png')
def sea():
    W,H=640,460;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    for y in range(H): t=y/H;c=np.array((232,196,150))*(1-t*1.7)+np.array((250,226,180))*t*1.7 if t<.55 else np.array((52,120,128))*(1-(t-.55))+np.array((24,66,84))*(t-.55);d.line([(0,y),(W,y)],fill=tuple(int(np.clip(v,0,255)) for v in c))
    d.ellipse((400,120,500,220),fill=(250,232,190));[d.line([(430-i*3,262+i*22),(470+i*5,262+i*22)],fill=(240,214,168),width=5) for i in range(7)]
    d.polygon([(0,H),(0,360),(150,330),(300,390),(340,H)],fill=(196,164,116));P=[(150,372),(168,300),(178,220),(214,140)];d.line(P,fill=(62,46,36),width=15,joint='curve')
    for a in(-2.9,-2.4,-1.9,-1.2,-.6,-.1,.35): d.line([(214+q*92*math.cos(a),140+q*70*math.sin(a)+q*q*40) for q in np.linspace(0,1,8)],fill=(28,62,46),width=13,joint='curve')
    im.save(OUT+'s6sea.png')
def target():
    W,H=460,640;im=Image.new('RGB',(W,H),(196,188,166));d=ImageDraw.Draw(im);d.ellipse((165,40,295,190),fill=(40,42,46));d.polygon([(150,180),(310,180),(400,300),(400,H-60),(60,H-60),(60,300)],fill=(40,42,46))
    for r_ in(170,120,72,28): d.ellipse((230-r_,360-r_,230+r_,360+r_),outline=(206,198,178),width=5)
    for x,y in((70,130),(120,520),(330,470),(300,300),(262,410),(214,340),(238,372),(226,356)): d.ellipse((x-9,y-9,x+9,y+9),fill=(236,230,214));d.ellipse((x-5,y-5,x+5,y+5),fill=(12,12,14))
    im.save(OUT+'s6target.png')
def names():
    """기밀 금고의 명단: 이름 자리마다 검은 줄, 바다 밑 좌표 점"""
    W,H=900,620;im=Image.new('RGB',(W,H),(5,13,16));d=ImageDraw.Draw(im);grid_(d,W,H,50,(9,26,30));r=R(6);d.ellipse((60,60,460,460),outline=(60,150,140),width=4);[d.arc((60+i*50,60,460-i*50,460),0,360,fill=(36,96,92),width=3) for i in range(1,4)];[d.line([(70+(i%2)*14,110+i*60),(450-(i%2)*14,110+i*60)],fill=(36,96,92),width=3) for i in range(6)]
    for i in range(11): a,q=r.uniform(0,6.28),r.uniform(20,170);x,y=260+q*math.cos(a),260+q*math.sin(a);d.ellipse((x-8,y-8,x+8,y+8),fill=(226,56,44))
    for j in range(11): y=60+j*48;d.rectangle((510,y,510+r.randint(120,220),y+22),fill=(10,10,12),outline=(70,150,140),width=2);d.rectangle((760,y+4,840,y+18),fill=(170,44,36) if j%3 else (60,140,132))
    scan(glowed(im,6,.7)).save(OUT+'s6names.png')
def keypad():
    W,H=200,320;im=Image.new('RGB',(W,H),(16,18,22));d=ImageDraw.Draw(im)
    for i,t in enumerate('123456789*0#'): x,y=44+i%3*56,56+i//3*66;d.text((x,y),t,font=F(44),fill=(150,206,232),anchor='mm')
    glowed(im,5,.8).save(OUT+'s6keypad.png')
if __name__=='__main__':
    [dead(k) for k in range(3)];split();holo();sign();board();sea();target();names();keypad()
    fs=['s6dead0','s6dead1','s6dead2','s6split','s6holo','s6sign','s6board','s6sea','s6target','s6names','s6keypad'];o=Image.new('RGB',(1500,760),(50,50,52));x=y=0;h=0
    for f in fs:
        i=Image.open(OUT+f+'.png').convert('RGB');i.thumbnail((360,245))
        if x+i.size[0]>1500: x=0;y+=253
        o.paste(i,(x,y));x+=i.size[0]+8
    o.save('/tmp/w/out/s6tex.jpg',quality=88)
def world():
    """까맣게 꺼져 가는 세계지도 위의 붉은 점"""
    W,H=1300,730;im=Image.new('RGB',(W,H),(6,12,17));d=ImageDraw.Draw(im);grid_(d,W,H,65,(13,24,31));r=R(6);B=[[(120,170),(250,110),(400,130),(430,220),(350,280),(330,350),(260,330),(200,260)],[(330,380),(420,390),(450,480),(400,620),(350,560),(340,460)],[(560,150),(650,110),(730,150),(700,230),(610,250),(570,210)],[(580,290),(700,280),(760,360),(700,500),(650,560),(610,440),(570,360)],[(740,140),(900,90),(1120,120),(1190,200),(1080,290),(1010,380),(930,330),(860,370),(800,290),(740,230)],[(1040,470),(1150,450),(1200,530),(1120,580),(1040,550)]]
    for P in B:
        Q=[]
        for i,(x,y) in enumerate(P):
            x2,y2=P[(i+1)%len(P)]
            for t in np.linspace(0,1,9)[:-1]: Q.append((x+(x2-x)*t+r.uniform(-9,9),y+(y2-y)*t+r.uniform(-9,9)))
        d.polygon(Q,fill=(18,44,54),outline=(52,116,134))
        for _ in range(9):
            a,b,c=r.dirichlet((1,1,1));i=r.randint(len(P)-2);x=a*P[0][0]+b*P[i+1][0]+c*P[i+2][0];y=a*P[0][1]+b*P[i+1][1]+c*P[i+2][1];q=r.uniform(5,12);d.ellipse((x-q,y-q,x+q,y+q),fill=(232,44,28));d.ellipse((x-q*2.4,y-q*2.4,x+q*2.4,y+q*2.4),outline=(150,26,20),width=3)
    for (a,b),(c,e) in(((390,240),(620,170)),((390,240),(900,200)),((1010,300),(650,340)),((1010,300),(420,430))): d.line([(a+(c-a)*t,b+(e-b)*t-150*math.sin(math.pi*t)) for t in np.linspace(0,1,40)],fill=(190,40,28),width=3)
    d.text((40,40),'생체 신호 없음',font=F(46),fill=(200,44,32));scan(glowed(im,8,.6)).save(OUT+'s6world.png')
def victory():
    """축포를 쏘는 화면"""
    W,H=560,420;im=Image.new('RGB',(W,H),(16,22,44));d=ImageDraw.Draw(im);r=R(2)
    for x,y,c,n in((170,150,(240,190,90),16),(390,110,(236,110,86),14),(300,220,(150,200,236),12)):
        for i in range(n): a=i*2*math.pi/n;l=r.uniform(46,82);d.line([(x+12*math.cos(a),y+12*math.sin(a)),(x+l*math.cos(a),y+l*math.sin(a))],fill=c,width=5)
    for i in range(16): x=i*36;h=r.randint(30,84);d.rectangle((x,330-h,x+32,330),fill=(9,11,20))
    d.rectangle((0,330,W,H),fill=(118,26,22));d.text((74,346),'전쟁은 끝났습니다',font=F(52),fill=(240,226,196));scan(glowed(im,6,.5),.08).save(OUT+'s6victory.png')
def datepanel():
    """전자 달력: 남은 사흘"""
    W,H=640,304;im=Image.new('RGB',(W,H),(9,6,5));d=ImageDraw.Draw(im);[d.rectangle((26+204*i,30,206+204*i,274),outline=(60,28,14),width=4) for i in range(3)];[d.text((62+204*i,58),t,font=F(130),fill=(250,130,44)) for i,t in enumerate(('사','흘','전'))];scan(glowed(im,9,.7)).save(OUT+'s6date.png')
if __name__=='__main__' and len(__import__('sys').argv)>1: world();victory();datepanel()
