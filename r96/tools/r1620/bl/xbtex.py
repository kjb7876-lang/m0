# 역행 광장·길 그림: 여섯 화폭(손으로 새로 그린 추상 풍경, 원작을 옮기지 않는다) · 창 너머 여섯 세계 · 큰 책의 두 쪽 · 밤 창
import sys
from s1tex import *
W,H=640,680
def base(c,seed,am=.10):
    r=R(seed);n=np.asarray(Image.fromarray((r.rand(24,24)*255).astype('u1')).resize((W,H),3)).astype('f4')/255-.5;m=np.asarray(Image.fromarray((r.rand(H//4,W//4)*255).astype('u1')).resize((W,H),3)).astype('f4')/255-.5;return Image.fromarray(np.clip(np.array(c,'f4')*(1+am*2*n+am*m)[...,None],0,255).astype('u1'),'RGB')
def dab(d,x,y,a,l,w,c): d.line([(x-l*math.cos(a),y-l*math.sin(a)),(x+l*math.cos(a),y+l*math.sin(a))],fill=c,width=w)
def v(c,q): return tuple(int(max(0,min(255,k*q))) for k in c)
def c0():
    """누런 밀밭 위로 감겨 도는 바람: 굵은 노랑·남빛 붓결"""
    im=base((38,58,104),1);d=ImageDraw.Draw(im);r=R(1)
    for _ in range(1500):
        x,y=r.uniform(0,W),r.uniform(0,430);cx,cy=(200,150) if x<370 else (500,250);a=math.atan2(y-cy,x-cx)+1.57+.25;q=math.hypot(x-cx,y-cy);c=((86,122,172),(52,82,140),(120,150,176),(206,184,92))[(int(q/26)+r.randint(2))%4];dab(d,x,y,a,r.uniform(9,18),7,v(c,r.uniform(.85,1.15)))
    for _ in range(1100): x,y=r.uniform(0,W),r.uniform(420,H);dab(d,x,y,-1.35+.25*math.sin(x/60),r.uniform(12,24),7,v(((214,168,52),(186,136,40),(232,196,88),(120,96,40))[r.randint(4)],r.uniform(.9,1.1)))
    return im
def c1():
    """늘어진 시간: 텅 빈 벌판 위로 녹아 흐르는 문자판 모양의 달, 긴 그림자"""
    im=base((206,150,92),2,.05);d=ImageDraw.Draw(im);[d.line([(0,y),(W,y)],fill=(int(92+114*y/360),int(124+38*y/360),int(150-44*y/360))) for y in range(360)];d.polygon([(0,360),(150,330),(330,356),(W,338),(W,372),(0,372)],fill=(122,84,66))
    P=[(330+128*math.cos(t),220+96*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,30)]+[(452,330),(446,420),(424,468),(400,424),(392,352),(330,340),(262,344),(250,392),(232,414),(214,380),(206,300)];d.polygon([(x+16,y+10) for x,y in P],fill=(96,62,48));d.polygon(P,fill=(226,214,178));d.line(P+[P[0]],fill=(150,112,52),width=9)
    for k in range(12): t=k*math.pi/6;d.line([(330+88*math.cos(t),232+62*math.sin(t)),(330+102*math.cos(t),232+73*math.sin(t))],fill=(60,44,40),width=6)
    d.line([(330,232),(372,196)],fill=(60,44,40),width=8);d.line([(330,232),(322,286),(330,330)],fill=(60,44,40),width=7);d.polygon([(60,640),(420,490),(470,500),(140,676)],fill=(150,100,62));d.ellipse([90,500,130,520],fill=(70,50,44));return im
def c2():
    """쪼개진 얼굴: 옆모습과 앞모습이 한 얼굴에 모난 면으로"""
    im=base((112,120,122),3,.05);d=ImageDraw.Draw(im);A=(((120,80),(330,40),(330,330),(150,360)),(168,142,112)),(((330,40),(520,110),(500,330),(330,330)),(96,112,130)),(((150,360),(330,330),(330,610),(220,560)),(196,170,136)),(((330,330),(500,330),(450,540),(330,610)),(72,86,108)),(((330,190),(420,350),(330,372)),(214,188,150)),(((60,600),(220,560),(330,610),(330,680),(40,680)),(140,76,60)),(((330,610),(450,540),(600,600),(620,680),(330,680)),(84,52,50))
    for P,c in A: d.polygon(P,fill=c);d.line(list(P)+[P[0]],fill=(34,32,36),width=8)
    d.polygon([(190,210),(300,190),(300,232),(200,246)],fill=(226,220,200));d.ellipse([234,196,276,240],fill=(30,30,38));d.ellipse([390,190,476,250],fill=(226,220,200));d.ellipse([414,200,452,244],fill=(30,30,38));d.line([(180,176),(306,160)],fill=(34,32,36),width=12);d.line([(384,168),(486,186)],fill=(34,32,36),width=12);d.line([(250,470),(330,452),(420,480)],fill=(130,44,40),width=15);[d.line([(120+26*i,80-8*i),(150+26*i,190-10*i)],fill=(44,40,44),width=9) for i in range(8)];return im
def c3():
    """금빛 겹옷: 네모·소용돌이 무늬를 두른 두 사람이 이마를 맞댔다"""
    im=base((150,116,48),4);d=ImageDraw.Draw(im);r=R(4)
    for _ in range(900): x,y=r.uniform(0,W),r.uniform(0,H);q=r.uniform(2,6);d.rectangle([x-q,y-q,x+q,y+q],fill=v((204,164,76),r.uniform(.7,1.2)))
    d.polygon([(170,680),(150,330),(230,210),(330,190),(330,680)],fill=(188,146,52));d.polygon([(330,680),(330,200),(430,220),(500,360),(480,680)],fill=(206,168,78))
    for j in range(9):
        for i in range(5):
            x,y=178+i*32+(j%2)*8,300+j*42
            if x<316: d.rectangle([x,y,x+20,y+32],fill=((34,30,34),(226,214,180),(120,92,40))[(i+j)%3])
    for j in range(7):
        for i in range(3): x,y=356+i*46,300+j*54;[d.arc([x-q,y-q,x+q,y+q],0,320,fill=((150,58,50),(74,104,98),(60,72,120))[(i+j)%3],width=5) for q in(18,11,5)]
    d.ellipse([236,130,322,240],fill=(214,178,142));d.ellipse([320,140,404,246],fill=(224,192,160));d.pieslice([222,104,330,220],150,330,fill=(46,34,32));d.pieslice([318,112,424,250],210,60,fill=(128,72,40));return im
def c4():
    """물 위의 빛: 가로로 짧게 얹은 초록·보라 물감, 떠 있는 잎과 옅은 꽃"""
    im=base((78,112,110),5);d=ImageDraw.Draw(im);r=R(5)
    for _ in range(2600): x,y=r.uniform(0,W),r.uniform(0,H);k=fk(x,y);c=((88,132,122),(108,120,156),(140,156,150),(60,94,96),(150,132,166))[int(k*5)%5];dab(d,x,y,r.uniform(-.12,.12)+(1.5 if r.rand()<.22 and k>.5 else 0),r.uniform(8,20),6,v(c,r.uniform(.85,1.15)))
    for _ in range(15):
        x,y=r.uniform(60,W-60),r.uniform(160,H-50);q=r.uniform(26,58);[dab(d,x+r.uniform(-q,q),y+r.uniform(-q*.26,q*.26),0,q*.35,8,v((92,142,84),r.uniform(.8,1.2))) for _ in range(16)]
        if r.rand()<.6: [dab(d,x+r.uniform(-12,12),y-8+r.uniform(-8,6),r.uniform(-1,1),7,8,v((232,200,206),r.uniform(.9,1.08))) for _ in range(9)]
    return im
def fk(x,y): return (.5+.25*math.sin(x/70+y/140)+.25*math.sin(y/52-x/190))%1
def c5():
    """검정과 흰빛: 어두운 방, 흰 식탁보 앞에 돌아선 사람과 꽃 한 송이"""
    im=base((34,34,38),6);d=ImageDraw.Draw(im);d.rectangle([360,60,560,330],fill=(58,62,66));d.rectangle([376,76,544,314],fill=(92,98,100));d.polygon([(0,470),(W,440),(W,680),(0,680)],fill=(222,218,206));[d.line([(x,478+8*math.sin(x)),(x+r_*18,680)],fill=(182,180,172),width=9) for x,r_ in zip(range(30,640,74),(1,-1,2,0,-2,1,-1,2,0))]
    d.polygon([(130,520),(150,300),(210,232),(290,236),(340,310),(352,520)],fill=(18,18,22));d.ellipse([196,120,290,232],fill=(172,138,114));d.pieslice([184,96,302,226],160,20,fill=(20,18,20));d.rectangle([188,82,298,132],fill=(14,14,18));d.rectangle([160,126,326,144],fill=(14,14,18));d.rectangle([444,420,486,500],fill=(120,140,142));d.line([(465,420),(470,350)],fill=(70,96,62),width=7);[d.ellipse([470+20*math.cos(t)-15,340+16*math.sin(t)-13,470+20*math.cos(t)+15,340+16*math.sin(t)+13],fill=(222,166,160)) for t in np.arange(5)*1.257];return im
def rough(im,name,seed):
    a=np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(1.0))).astype('f4');n=np.asarray(Image.fromarray((R(seed).rand(H//3,W//3)*255).astype('u1')).resize((W,H),3)).astype('f4')/255;yy,xx=np.mgrid[0:H,0:W];wv=.965+.035*np.sin(xx*1.05)*np.sin(yy*1.05);a=a*(.92+.16*n)[...,None]*wv[...,None];Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+name+'.png')
def sky(t,m,b,h0=.6):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);t,m,b=[np.array(q,'f4') for q in(t,m,b)];y0=int(H*h0)
    for y in range(H): c=t+(m-t)*(y/y0) if y<y0 else m+(b-m)*((y-y0)/(H-y0));d.line([(0,y),(W,y)],fill=tuple(int(q) for q in c))
    return im,d,y0
def w0():
    """궁전 정원: 별밤 아래 성벽과 잘린 밑동"""
    im,d,y=sky((18,30,62),(64,92,120),(34,66,58));r=R(1);[d.ellipse([a-q,b-q,a+q,b+q],fill=(232,226,190)) for a,b,q in((r.uniform(0,W),r.uniform(0,y-80),r.uniform(1.5,4.5)) for _ in range(60))];d.rectangle([0,y-70,W,y],fill=(52,64,78));[d.rectangle([x,y-92,x+34,y-68],fill=(52,64,78)) for x in range(0,W,62)];d.polygon([(440,y),(440,y-210),(490,y-260),(540,y-210),(540,y)],fill=(44,54,70));d.ellipse([200,y+90,350,y+150],fill=(86,62,48));d.ellipse([214,y+80,336,y+122],fill=(146,112,80));d.line([(280,y+96),(286,y+46)],fill=(110,164,96),width=8);d.ellipse([282,y+30,316,y+52],fill=(130,186,108));return im
def w1():
    """새빛병원: 창마다 불이 꺼지고 한 칸만 밝다"""
    im,d,y=sky((30,44,72),(98,122,142),(70,80,84));d.rectangle([110,130,540,y+90],fill=(168,178,178));d.rectangle([110,130,540,152],fill=(116,128,132))
    for j in range(5):
        for i in range(7): x,z=136+i*58,176+j*62;d.rectangle([x,z,x+36,z+38],fill=(250,214,140) if (i,j)==(4,2) else (48,62,84))
    d.rectangle([290,y+20,362,y+90],fill=(40,52,70));d.rectangle([306,92,344,130],fill=(228,234,230));d.rectangle([320,96,330,126],fill=(74,132,110));d.rectangle([311,106,339,116],fill=(74,132,110));return im
def w2():
    """눈 덮인 학교: 검은 해 아래 운동장, 발자국 두 줄"""
    im,d,y=sky((92,98,116),(178,182,188),(218,224,230));d.ellipse([410,70,510,170],fill=(24,24,30));d.ellipse([398,58,522,182],outline=(196,176,150),width=6);d.rectangle([60,y-150,470,y],fill=(112,88,80));d.rectangle([50,y-164,480,y-146],fill=(232,236,240))
    for i in range(7): [d.rectangle([84+i*54,z,84+i*54+32,z+42],fill=(60,72,92)) for z in(y-132,y-74)]
    for k in range(9): t=k/8;q=5+9*t;x=300+(k%2*2-1)*(6+10*t);[d.ellipse([x+o-q,y+30+t*220-q*.7,x+o+q,y+30+t*220+q*.7],fill=(168,178,192)) for o in(-46-40*t,40+66*t)]
    return im
def w3():
    """두 사람의 성: 해 질 녘 언덕 위 두 탑, 창마다 따뜻한 불"""
    im,d,y=sky((58,48,82),(218,146,102),(70,66,54));d.polygon([(0,y+40),(160,y-20),(480,y-30),(W,y+50),(W,H),(0,H)],fill=(62,70,56))
    for x,h in((190,260),(400,310)): d.rectangle([x,y-h+60,x+90,y+4],fill=(92,80,84));d.polygon([(x-14,y-h+62),(x+45,y-h-40),(x+104,y-h+62)],fill=(98,46,50));[d.rectangle([x+34,y-h+100+q*62,x+56,y-h+134+q*62],fill=(252,206,120)) for q in range(3)]
    d.rectangle([280,y-110,400,y+4],fill=(82,72,76));d.pieslice([312,y-74,368,y+20],180,360,fill=(48,34,32));d.rectangle([312,y-28,368,y+4],fill=(48,34,32));return im
def w4():
    """끊어진 고가도로: 잿빛 새벽, 가운데가 내려앉은 다리"""
    im,d,y=sky((70,78,88),(176,164,146),(84,82,80));[d.rectangle([x,y-h,x+w,y+10],fill=c) for x,w,h,c in((30,70,150,(104,108,112)),(110,56,210,(94,98,104)),(470,80,190,(98,102,108)),(560,60,130,(108,112,116)))];d.polygon([(0,y-60),(250,y-34),(262,y-8),(0,y-20)],fill=(58,60,64));d.polygon([(W,y-70),(410,y-40),(396,y-12),(W,y-26)],fill=(58,60,64));[d.rectangle([x,y-30,x+30,y+130],fill=(74,76,80)) for x in(90,520)];d.polygon([(250,y+130),(350,y+60),(430,y+140)],fill=(66,66,68));[d.line([(252,y-20),(280+12*k,y+4+10*k)],fill=(48,40,38),width=4) for k in range(4)];return im
def w5():
    """오로라의 설원: 푸른 밤 눈벌판과 초록 빛 띠"""
    im,d,y=sky((14,22,48),(36,70,96),(176,198,214));L=Image.new('RGBA',(W,H),(0,0,0,0));e=ImageDraw.Draw(L)
    for x in range(0,W,5): a=170+60*math.sin(x/90)+26*math.sin(x/37);e.line([(x,a),(x+10,a+150+40*math.sin(x/50))],fill=(96,226,168,120),width=7);b=100+40*math.sin(x/70+2);e.line([(x,b),(x+8,b+90)],fill=(120,140,230,90),width=7)
    L=L.filter(ImageFilter.GaussianBlur(9));im=im.convert('RGBA');im.alpha_composite(L);im=im.convert('RGB');d=ImageDraw.Draw(im);d.polygon([(0,y+10),(180,y-40),(330,y),(480,y-56),(W,y+4),(W,y+30),(0,y+30)],fill=(150,172,194));d.rectangle([290,y+20,350,y+60],fill=(60,58,62));d.polygon([(280,y+24),(320,y-8),(360,y+24)],fill=(226,234,240));d.rectangle([312,y+34,328,y+52],fill=(252,206,120));return im
def pages():
    """거대한 위인전의 두 쪽: 큰 붉은 첫 글자, 뭉개진 글줄, 종이 아이 모양으로 오려 낸 구멍"""
    w,h=1240,800;im=Image.new('RGB',(w,h),(224,214,190));d=ImageDraw.Draw(im);r=R(9)
    for s in(0,1):
        x0,x1=(70,560) if s==0 else (680,1170);d.rectangle([x0-22,40,x1+22,h-40],outline=(150,60,52),width=5)
        if s==0: d.rectangle([x0,70,x0+120,200],fill=(150,42,38));[d.line([(x0+20,90+k*24),(x0+100-10*k,96+k*24)],fill=(232,214,180),width=9) for k in range(4)]
        for j,y in enumerate(range(74,h-70,25)):
            a=x0+(140 if s==0 and y<206 else 0);b=x1-(r.uniform(60,260) if j%7==6 else 0)
            if s==1 and 250<y<620: a=x0+300
            x=a
            while x<b-10: l=r.uniform(24,74);d.line([(x,y),(min(b,x+l),y)],fill=v((62,52,46),r.uniform(.8,1.2)),width=9);x+=l+10
        if s==1:
            for q in range(2):
                cx,cy=x0+76+q*132,430;d.ellipse([cx-34,cy-150,cx+34,cy-82],fill=(26,18,18));d.polygon([(cx-30,cy-84),(cx+30,cy-84),(cx+96,cy-50),(cx+90,cy-26),(cx+36,cy-40),(cx+40,cy+60),(cx+50,cy+150),(cx+14,cy+150),(cx,cy+70),(cx-14,cy+150),(cx-50,cy+150),(cx-40,cy+60),(cx-36,cy-40),(cx-90,cy-26),(cx-96,cy-50)],fill=(26,18,18))
    d.rectangle([w//2-10,0,w//2+10,h],fill=(150,136,112));im=im.filter(ImageFilter.GaussianBlur(1.2));im.save(OUT+'xbpages.png')
def moon():
    """밤 창: 낮게 뜬 보름달과 지붕들"""
    im,d,y=sky((16,26,58),(74,102,146),(30,40,62),.72);d.ellipse([370,120,490,240],fill=(236,232,210));[d.ellipse([a,b,a+4,b+4],fill=(214,220,226)) for a,b in((80,90),(180,190),(250,60),(560,90),(520,300),(130,300),(300,250))];[d.polygon([(x,H),(x,y-h),(x+w/2,y-h-34),(x+w,y-h),(x+w,H)],fill=(22,28,46)) for x,w,h in((-20,170,10),(130,150,60),(280,190,0),(440,120,70),(540,160,20))];[d.rectangle([x,z,x+16,z+22],fill=(232,186,104)) for x,z in((190,y-20),(490,y-30))];im.save(OUT+'xbmoon.png')
if __name__=='__main__':
    for i,f in enumerate((c0,c1,c2,c3,c4,c5)): rough(f(),'xbcanvas%d'%i,i)
    for i,f in enumerate((w0,w1,w2,w3,w4,w5)): f().filter(ImageFilter.GaussianBlur(1.6)).save(OUT+'xbworld%d.png'%i)
    pages();moon()
    S=Image.new('RGB',(7*220,2*240));[S.paste(Image.open(OUT+n+'.png').convert('RGB').resize((214,232)),(i%7*220,i//7*240)) for i,n in enumerate(['xbcanvas%d'%i for i in range(6)]+['xbpages']+['xbworld%d'%i for i in range(6)]+['xbmoon'])];S.save('/tmp/w/x_tex.jpg')
