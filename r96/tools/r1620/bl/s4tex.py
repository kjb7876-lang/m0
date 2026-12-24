# S-04(창 없는 탑) 초상화·칠판·감시 화면·규칙판·영수증 그림
from s5tex import *
import cv2,os
def paintly(im,seed=1,k=7,st=.18):
    """붓자국: 결 방향으로 뭉개고 물감 두께를 얹는다"""
    a=np.asarray(im.convert('RGB'));a=cv2.bilateralFilter(a,9,60,60);a=cv2.stylization(a,sigma_s=26,sigma_r=.42);H,W=a.shape[:2];r=R(seed);n=cv2.GaussianBlur(r.rand(H,W).astype('f4'),(0,0),1.6);n=cv2.filter2D(n,-1,np.eye(13,dtype='f4')/13);n=(n-n.mean())/n.std();return Image.fromarray(np.clip(a.astype('f4')*(1+st*.45*n[...,None])+4*n[...,None],0,255).astype('u1'))
def head(d,x,y,s,skin,hair=None,shade=(0,0,0)):
    """눈코 자리가 그늘로만 읽히는 얼굴"""
    d.ellipse((x-46*s,y-60*s,x+46*s,y+62*s),fill=skin);d.pieslice((x-46*s,y-60*s,x+46*s,y+62*s),-80,80,fill=tuple(int(c*.72) for c in skin))
    for q in(-1,1): d.ellipse((x+q*19*s-11*s,y-10*s,x+q*19*s+11*s,y+6*s),fill=tuple(int(c*.34) for c in skin))
    d.line([(x+2*s,y-2*s),(x+7*s,y+20*s),(x-2*s,y+22*s)],fill=tuple(int(c*.5) for c in skin),width=max(2,int(4*s)))
    if hair: d.chord((x-52*s,y-72*s,x+52*s,y+66*s),204,336,fill=hair);d.polygon([(x-52*s,y-20*s),(x-38*s,y-56*s),(x-38*s,y+2*s),(x-46*s,y+16*s)],fill=hair)
def portraits():
    """5층 아린의 초상화 여섯: 유리벽 뒤의 배달부 · 웃는 가면이 갈라지는 여자 · 판돈을 쥔 남자 · 멈추지 못하는 남자 · 식탁에 묶인 여자 · 빈 의자"""
    W,H=600,780;B=((36,42,48),(52,44,34),(44,26,26),(30,36,46),(48,40,38),(26,26,30))
    for k in range(6):
        im=paperbg(W,H,B[k],k+2,.5);d=ImageDraw.Draw(im);sk=(186,158,132);cx=W//2
        if k==0:
            d.polygon([(120,H),(170,420),(250,360),(350,360),(430,420),(480,H)],fill=(46,58,66));head(d,cx,270,1.5,sk,(70,66,70));d.chord((196,150,404,372),200,340,fill=(84,96,106));d.rectangle((180,520,420,690),fill=(196,184,150));[d.line(p,fill=(150,44,34),width=6) for p in(((200,660),(250,600),(300,630),(390,545)),)];[d.line([(180,520+q*34),(420,520+q*34)],fill=(150,142,120),width=2) for q in range(1,5)];[d.line([(180+q*48,520),(180+q*48,690)],fill=(150,142,120),width=2) for q in range(1,5)]
            g=Image.new('RGB',(W,H),(120,160,176));m=Image.new('L',(W,H),44);q=ImageDraw.Draw(m);q.polygon([(60,0),(190,0),(30,H),(0,H),(0,300)],fill=110);q.polygon([(420,0),(470,0),(300,H),(250,H)],fill=90);im=Image.composite(g,im,m);d=ImageDraw.Draw(im);[d.ellipse((x-24,y-30,x+24,y+30),fill=(150,180,190)) for x,y in((148,480),(452,470))]
        if k==1:
            d.polygon([(90,H),(150,430),(240,370),(360,370),(450,430),(510,H)],fill=(190,150,40));d.rectangle((210,500,390,H),fill=(126,116,98));head(d,cx,270,1.5,(214,196,172),(96,66,48));d.arc((cx-52,270,cx+52,360),20,160,fill=(120,30,30),width=11);r=R(3);p=(cx+30,185)
            for q in range(9): n=(p[0]+r.uniform(-30,34),p[1]+r.uniform(14,34));d.line([p,n],fill=(28,20,20),width=7);p=n
        if k==2:
            d.polygon([(80,H),(140,420),(240,370),(360,370),(460,420),(520,H)],fill=(74,30,32));head(d,cx,262,1.5,sk,(84,62,62));[d.ellipse((x-34,y-16,x+34,y+16),fill=c,outline=(30,20,18),width=4) for x,y,c in((300,640,(170,130,50)),(300,618,(150,40,36)),(300,596,(170,130,50)),(300,574,(200,190,170)))];d.polygon([(180,600),(262,560),(262,660),(170,690)],fill=sk);d.polygon([(420,600),(338,560),(338,660),(430,690)],fill=sk)
        if k==3:
            for q in range(6): c=tuple(int(v*(1-.12*q)) for v in(150,160,170));x=430-62*q;d.polygon([(x-60,690),(x-20,470),(x+40,470),(x+70,560),(x+10,620),(x+30,740)],fill=c);d.ellipse((x-14,370,x+66,470),fill=c);d.line([(x+30,500),(x+100,560),(x+130,520)],fill=c,width=26)
            [d.polygon([(0,740+q*4),(W,730+q*8),(W,H),(0,H)],fill=(18-q,18-q,22-q)) for q in range(2)]
        if k==4:
            d.polygon([(110,560),(160,400),(240,356),(360,356),(440,400),(490,560)],fill=(94,104,96));head(d,cx,256,1.4,(200,180,160),(92,72,62));d.ellipse((60,500,540,700),fill=(200,196,186));d.ellipse((190,550,410,650),fill=(170,164,152));d.line([(60,600),(180,540)],fill=(60,50,44),width=20);d.line([(540,600),(420,540)],fill=(60,50,44),width=20)
        if k==5:
            d.polygon([(0,560),(W,560),(W,H),(0,H)],fill=(40,38,42));d.rectangle((210,270,390,500),outline=(150,140,126),width=22);[d.line([(210,330+q*56),(390,330+q*56)],fill=(150,140,126),width=14) for q in range(3)];d.polygon([(190,500),(410,500),(440,560),(160,560)],fill=(168,156,138));[d.line(p,fill=(130,120,108),width=20) for p in(((180,560),(172,710)),((420,560),(428,710)),((230,560),(236,660)),((370,560),(364,660)))]
        paintly(im,k+5).save(OUT+'s4port%d.png'%k)
def wedding():
    """그 결혼사진: 옆자리 사내의 얼굴에만 그늘이 졌다"""
    W,H=900,640;im=paperbg(W,H,(150,140,126),3,.2);d=ImageDraw.Draw(im);d.rectangle((0,430,W,H),fill=(112,102,92));[d.ellipse((x-60,y-70,x+60,y+50),fill=c) for x,y,c in((80,260,(170,160,150)),(190,200,(180,166,158)),(720,210,(174,162,152)),(830,280,(166,154,146)),(60,380,(180,170,160)),(840,400,(178,168,158)))]
    d.polygon([(250,H),(300,380),(350,330),(440,330),(480,400),(560,H)],fill=(226,220,210));head(d,395,250,1.05,(206,180,158),(52,38,32));d.polygon([(330,190),(395,150),(460,190),(520,520),(470,540),(450,250),(340,250),(290,480),(262,460)],fill=(236,232,226));head(d,395,250,.95,(206,180,158),(52,38,32))
    d.polygon([(470,H),(490,360),(545,310),(650,310),(710,370),(730,H)],fill=(34,36,42));d.polygon([(575,310),(598,420),(622,310)],fill=(220,216,208));head(d,598,220,1.1,(92,78,72),(22,20,22));d.ellipse((544,160,652,292),fill=(38,32,34));[d.ellipse((440+q*16,470+(q%2)*18,474+q*16,504+(q%2)*18),fill=c) for q,c in enumerate(((170,60,60),(200,190,176),(170,60,60),(206,196,182)))]
    v=np.clip(1.15-np.hypot(*np.mgrid[-1:1:H*1j,-1:1:W*1j])*.55,0,1)[...,None];Image.fromarray((np.asarray(im).astype('f4')*v).astype('u1')).save(OUT+'s4wed.png')
def boards():
    """4층 식사 규칙판과 공터의 출입 금지 판"""
    W,H=800,980;im=paperbg(W,H,(196,190,172),2,.12);d=ImageDraw.Draw(im);d.rectangle((26,26,W-26,H-26),outline=(110,34,30),width=12);d.text((W//2,130),'식사 규칙',font=F(120),fill=(110,34,30),anchor='mm')
    for i,t in enumerate(('앉은 자는 먹는다','비운 척하지 않는다','먼저 일어나지 않는다','남긴 자는 버린다')): d.text((80,290+i*150),'%d'%(i+1),font=F(80),fill=(110,34,30),anchor='mm');d.text((140,290+i*150),t,font=F(66),fill=(46,40,38),anchor='lm')
    d.line([(60,890),(W-60,890)],fill=(120,110,96),width=6);worn(im,4,.45,(120,112,98)).save(OUT+'s4rule.png')
    W,H=900,620;im=Image.new('RGB',(W,H),(188,178,150));d=ImageDraw.Draw(im);[d.polygon([(x,0),(x+70,0),(x+20,110),(x-50,110)],fill=(34,32,30)) for x in range(-40,W+60,140)];[d.polygon([(x,H-110),(x+70,H-110),(x+20,H),(x-50,H)],fill=(34,32,30)) for x in range(-40,W+60,140)];d.text((W//2,H//2-30),'출입 금지',font=F(190),fill=(134,34,28),anchor='mm');d.text((W//2,H//2+120),'사유지',font=F(70),fill=(50,44,40),anchor='mm');worn(im.resize((W//3,H//3)),9,.42,(120,92,66)).resize((W,H),Image.BICUBIC).save(OUT+'s4keepout.png')
def screens():
    """경비실 감시 화면: 텅 빈 복도 넷, 그중 하나에 겹겹이 선 사람 그림자"""
    for k in range(2):
        W,H=640,440;im=Image.new('RGB',(W,H),(14,18,18));d=ImageDraw.Draw(im)
        for i in range(4):
            x,y=(i%2)*W//2,(i//2)*H//2;w,h=W//2-8,H//2-8;g=(70,92,86) if i!=(1 if k==0 else 2) else (92,96,88);d.rectangle((x+4,y+4,x+w,y+h),fill=tuple(c//4 for c in g));q=(x+w//2+4,y+h//2-14)
            d.polygon([(x+4,y+h),(q[0]-30,q[1]+30),(q[0]+30,q[1]+30),(x+w,y+h)],fill=tuple(c//2 for c in g));d.rectangle((q[0]-30,q[1]-26,q[0]+30,q[1]+30),fill=tuple(int(c*.8) for c in g));[d.line([(a,b),(q[0]+(30 if a>q[0] else -30),q[1]+(30 if b>q[1] else -26))],fill=tuple(int(c*.6) for c in g),width=2) for a,b in((x+4,y+4),(x+w,y+4))]
            if i==(1 if k==0 else 2): [(d.ellipse((q[0]+u*26-13,q[1]-8+abs(u)*7,q[0]+u*26+13,q[1]+20+abs(u)*7),fill=(8,10,10)),d.rectangle((q[0]+u*26-19,q[1]+18+abs(u)*7,q[0]+u*26+19,y+h-6),fill=(8,10,10))) for u in(-3,-2,-1,0,1,2,3)]
        a=np.asarray(im).astype('f4');a[::4]*=.7;Image.fromarray(np.clip(a*1.6,0,255).astype('u1')).save(OUT+'s4cctv%d.png'%k)
def chalk():
    """9층 민재의 칠판: 사람을 점으로 바꾼 궤적과 끝없는 수식. 한 점만 벼랑을 넘지 않고 멈춰 있다"""
    for k in range(2):
        W,H=1200,680;im=paperbg(W,H,(34,46,42),k+5,.35);d=ImageDraw.Draw(im);r=R(k+11);ch=(188,196,186)
        if k==0:
            d.line([(90,590),(1110,590)],fill=ch,width=4);d.line([(90,590),(90,70)],fill=ch,width=4)
            for q in range(6):
                p=[(90+u*170,560-60*q*math.sin(.4+u*.5+q)*.5-u*(26+q*12)) for u in range(7)]
                if q==2: p=p[:4]
                d.line(p,fill=ch if q!=2 else (214,120,90),width=4);[d.ellipse((x-9,y-9,x+9,y+9),fill=ch if q!=2 else (214,120,90)) for x,y in p]
            d.ellipse((560,300,680,420),outline=(214,120,90),width=6)
        else:
            f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf',50) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf') else F(50)
            for i,t in enumerate(('P(n+1) = f(P(n), 0)','Σ (x − xo)² → 0 ?','lim t→∞  F(t) = 0','16 − 1 = 15','∂F/∂t ≠ 0','xo ≠ x')): d.text((70+(i%2)*560,90+(i//2)*190),t,font=f,fill=ch if i!=5 else (214,120,90))
            d.line([(60,H-70),(W-60,H-70)],fill=ch,width=3)
        n=np.asarray(Image.fromarray((r.rand(40,70)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;a=np.asarray(im).astype('f4')+18*np.clip(n-.45,0,1)[...,None];Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'s4chalk%d.png'%k)
def papers():
    """8층 심판의 문서(과오만 빽빽하고 오른쪽은 비었다) · 배달 영수증 · 휴대전화 화면 · 천에 놓인 이름 · 지수의 크레용 그림"""
    W,H=820,560;im=paperbg(W,H,(200,192,170),6,.1);d=ImageDraw.Draw(im);d.line([(W//2,20),(W//2,H-20)],fill=(150,140,120),width=5);r=R(2);[d.line([(50,70+i*30),(W//2-40-r.uniform(0,60),70+i*30)],fill=(54,48,48) if i else (140,34,30),width=7 if i else 10) for i in range(15)];[d.line([(W//2+40,80+i*42),(W//2+40+r.uniform(120,300),80+i*42)],fill=(60,80,120),width=6) for i in range(4)];im.save(OUT+'s4record.png')
    W,H=360,760;im=paperbg(W,H,(214,210,198),8,.06);d=ImageDraw.Draw(im);d.text((W//2,70),'배달 영수증',font=F(52),fill=(50,48,48),anchor='mm');[d.line([(36,140+i*40),(W-36-(i%3)*60,140+i*40)],fill=(110,106,100),width=6) for i in range(9)];d.text((W//2,560),'수령 완료',font=F(66),fill=(40,70,130),anchor='mm');im.save(OUT+'s4receipt.png')
    W,H=420,820;im=Image.new('RGB',(W,H),(10,16,26));d=ImageDraw.Draw(im);d.text((W//2,190),'23:47',font=F(140),fill=(226,236,240),anchor='mm');d.rounded_rectangle((36,340,W-36,560),24,fill=(34,60,80));[d.line([(66,390+i*44),(W-80-(i%2)*70,390+i*44)],fill=(150,180,196),width=10) for i in range(4)];d.rounded_rectangle((36,640,W-36,740),30,fill=(70,140,90));im.save(OUT+'s4phone.png')
    W,H=900,640;im=paperbg(W,H,(206,198,184),4,.05);d=ImageDraw.Draw(im);r=R(7)
    for i,t in enumerate(('지연','성호','태경','민재','세라','은서','도윤','아린',' 수아')):
        x,y=150+(i%3)*300,120+(i//3)*200;q=Image.new('L',(300,150));ImageDraw.Draw(q).text((150,75),t,font=F(100),fill=255,anchor='mm');q=np.asarray(q);yy,xx=np.mgrid[0:150,0:300];st=((xx+yy)%9<7);m=Image.fromarray(((q>90)&st).astype('u1')*255);im.paste((158,10,16),(x-150,y-75),m)
    p=(820,590);[(d.line([p,(p[0]-r.uniform(20,60),p[1]+r.uniform(-20,20))],fill=(150,24,28),width=4)) for _ in range(4)];im.save(OUT+'s4names.png')
    W,H=700,520;im=paperbg(W,H,(212,206,190),9,.08);d=ImageDraw.Draw(im);r=R(5)
    def cr(p,c,w=10): [d.line([(x+r.uniform(-3,3),y+r.uniform(-3,3)) for x,y in p],fill=c,width=w) for _ in range(2)]
    cr([(120,420),(120,240),(230,150),(340,240),(340,420),(120,420)],(150,60,40));cr([(200,420),(200,330),(260,330),(260,420)],(90,60,40));cr([(480,420),(480,310),(440,360)],(60,80,150));cr([(480,310),(530,360)],(60,80,150));d.ellipse((450,230,510,300),outline=(60,80,150),width=9);cr([(40,430),(660,436)],(70,120,60),14);d.ellipse((560,50,640,130),outline=(200,150,40),width=12);im.save(OUT+'s4kid.png')
def lights():
    """승강기 층수 창의 빈 의자 · 16층 거울 위로 떠오른 붉은 글 · 층 번호판"""
    W,H=420,220;im=Image.new('RGB',(W,H),(8,9,12));a=Image.new('RGB',(W,H));d=ImageDraw.Draw(a);c=(226,232,236);d.line([(170,40),(170,180)],fill=c,width=9);d.line([(170,112),(250,112),(250,180)],fill=c,width=9);d.line([(170,44),(210,44)],fill=c,width=9) if 0 else None;[d.line([(170,56+q*22),(182,56+q*22)],fill=c,width=6) for q in range(2)];a=glowed(a,12,.9);Image.fromarray(np.clip(np.asarray(im).astype('f4')+np.asarray(a).astype('f4'),0,255).astype('u1')).save(OUT+'s4lift.png')
    W,H=1100,900;y,x=np.mgrid[0:H,0:W].astype('f4');r=R(3);n=np.asarray(Image.fromarray((r.rand(9,11)*255).astype('u1')).resize((W,H),Image.BICUBIC)).astype('f4')/255;b=np.stack([40+34*n,50+40*n,56+44*n],-1);b+=26*np.clip(1-np.abs((x-y*.6-120)/90),0,1)[...,None]+16*np.clip(1-np.abs((x-y*.6-420)/50),0,1)[...,None]
    a=Image.new('RGB',(W,H));d=ImageDraw.Draw(a);[d.text((W//2,250+i*190),t,font=F(150),fill=(230,40,34),anchor='mm') for i,t in enumerate(('한 사람만','남는다'))];[d.line([(q,300+(q%3)*130),(q+r.uniform(-3,3),380+(q%3)*130+r.uniform(30,190))],fill=(200,30,28),width=int(r.uniform(4,9))) for q in range(260,860,47)];a=glowed(a,14,.8);im=Image.fromarray(np.clip(b+np.asarray(a).astype('f4'),0,255).astype('u1'));im.save(OUT+'s4mirror.png')
    for n in(2,3,4,5,6,7,8,9,10,11,12,13,14,15,16):
        W=300;im=paperbg(W,W,(56,60,62),n,.3);d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,W-14),outline=(168,164,150),width=8);d.text((W//2,W//2-6),str(n),font=F(170 if n<10 else 140),fill=(206,200,180),anchor='mm');worn(im,n,.5,(40,38,36)).save(OUT+'s4fl%d.png'%n)
if __name__=='__main__':
    import os
    for f in(portraits,wedding,boards,screens,chalk,papers,lights): f();print(f.__name__)
