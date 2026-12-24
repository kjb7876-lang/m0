import sys
# S-01·서문 그림: 장미 벽지 · 커튼 창 · 여섯 장면 종이 · 덧칠한 문장 · 재단 본
import numpy as np,math,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT='/tmp/w/tex_ra/';F=lambda s:ImageFont.truetype('/tmp/w/bl/font.ttf',s)
def R(s): return np.random.RandomState(s)
def aged(im,seed=1,lo=.84,edge=.14):
    W,H=im.size;r=R(seed);n=np.asarray(Image.fromarray((r.rand(H//90+3,W//90+3)*255).astype('u1')).resize((W,H),3)).astype('f4')/255;g=np.asarray(Image.fromarray((r.rand(H//5+1,W//5+1)*255).astype('u1')).resize((W,H),3)).astype('f4')/255;yy,xx=np.mgrid[0:H,0:W];e=np.clip(np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))/(.12*min(W,H)),0,1);a=np.asarray(im.convert('RGB')).astype('f4')*((1-edge+edge*e)*(lo+(1-lo)*n)*(.97+.05*g))[...,None];return Image.fromarray(np.clip(a,0,255).astype('u1'))
def rose(d,x,y,r,c0,c1,leaf,a0=.3):
    for a in(a0,a0+2.1,a0+4.2): t=np.linspace(0,1,9);d.polygon([(x+math.cos(a)*r*(.8+1.1*u)-math.sin(a)*r*.36*math.sin(u*math.pi)*q,y+math.sin(a)*r*(.8+1.1*u)+math.cos(a)*r*.36*math.sin(u*math.pi)*q) for q,T in((1,t),(-1,t[::-1])) for u in T],fill=leaf)
    for j,(rr,n) in enumerate(((1,6),(.70,5),(.40,4))):
        for i in range(n): b=i*6.283/n+j*.6;cx,cy=x+math.cos(b)*r*rr*.5,y+math.sin(b)*r*rr*.5;q=r*rr*.52;f=j/2.6;s=1+.10*((i%2)*2-1);d.ellipse([cx-q,cy-q,cx+q,cy+q],fill=tuple(int(min(255,(p*(1-f)+v*f)*s)) for p,v in zip(c0,c1)))
def paper():
    """작은 집 거실의 벽지: 세로 줄무늬와 장미 다발"""
    W,H=960,720;im=Image.new('RGB',(W,H),(176,150,136));d=ImageDraw.Draw(im)
    for i in range(8): d.rectangle([i*120,0,i*120+58,H],fill=(160,130,120));d.line([(i*120,0),(i*120,H)],fill=(124,92,84),width=3);d.line([(i*120+58,0),(i*120+58,H)],fill=(124,92,84),width=3)
    for i in range(8):
        for j in range(5): rose(d,i*120+29+(60 if j%2 else 0),70+j*145,25,(150,62,70),(88,30,40),(98,108,82),i+j*.7)
    aged(im,3).save(OUT+'s1paper.png')
def window():
    """장미 커튼 사이로 보이는 창: 바깥은 찻잔의 흰 벽뿐"""
    W,H=560,760;im=Image.new('RGB',(W,H),(196,188,172));d=ImageDraw.Draw(im);y=np.linspace(0,1,H)
    for j in range(H): d.line([(0,j),(W,j)],fill=(int(206-46*y[j]),int(198-52*y[j]),int(182-60*y[j])))
    P=[(330,0)];r=R(4)
    while P[-1][1]<H: P.append((P[-1][0]+r.uniform(-34,30),P[-1][1]+r.uniform(30,70)))
    d.line(P,fill=(70,56,48),width=6);[d.line([(p[0]-16,p[1]-7),(p[0]+16,p[1]+7)],fill=(18,14,15),width=7) for p in P[1:-1]]
    for i in range(3): rose(d,90+i*190,520+30*math.sin(i*2),44,(150,72,76),(96,40,48),(110,116,92),i)
    for x in(0,W//2-9,W-18): d.rectangle([x,0,x+18,H],fill=(92,62,50))
    for y_ in(0,H//2-9,H-18): d.rectangle([0,y_,W,y_+18],fill=(92,62,50))
    aged(im,5,.9,.10).save(OUT+'s1window.png')
SC=((126,92,84),(88,100,122),(108,112,78),(132,110,72),(116,86,108),(92,96,96))
def sheets():
    """여섯 기억의 마지막 장면: 그림은 저마다 다르지만 맨 아래 문장은 모두 같다. 덧칠한 먹이 번들거린다"""
    for k in range(6):
        W,H=420,560;im=Image.new('RGB',(W,H),(188,178,154));d=ImageDraw.Draw(im);c=SC[k];d.rectangle([28,28,W-28,372],fill=c);dk=tuple(int(v*.45) for v in c);lt=tuple(min(255,int(v*1.45)) for v in c);x,y=W//2,200
        if k==0: d.ellipse([x-54,y-120,x+54,y-20],fill=lt);d.rounded_rectangle([x-62,y-26,x+62,y+120],26,fill=dk);d.line([(x-30,y-52),(x+30,y-52)],fill=(20,16,18),width=6);[d.line([(x-26+q*13,y-62),(x-26+q*13,y-42)],fill=(20,16,18),width=5) for q in range(5)]          # 인형
        if k==1: d.rectangle([60,70,W-60,220],fill=dk);[d.rectangle([64+q*62,270,104+q*62,340],fill=lt) for q in range(5)];d.line([(100,150),(300,150)],fill=lt,width=6);d.line([(100,185),(250,185)],fill=lt,width=6)                                                      # 교실
        if k==2: d.polygon([(x-110,340),(x-60,110),(x+60,110),(x+110,340)],fill=lt);d.line([(x-50,110),(x+20,230)],fill=dk,width=16);d.line([(x+50,110),(x-20,230)],fill=dk,width=16);d.rectangle([x-86,226,x+86,250],fill=(24,20,22))                                         # 도복
        if k==3: d.rectangle([x-46,50,x+46,372],fill=dk);d.line([(28,372),(W-28,372)],fill=lt,width=8);d.ellipse([70,300,130,360],outline=lt,width=10);d.ellipse([150,300,210,360],outline=lt,width=10);d.rectangle([80,250,150,300],fill=(150,70,40))                          # 탑과 오토바이
        if k==4: d.pieslice([x-110,120,x+110,340],0,180,fill=lt);d.arc([x+70,190,x+160,290],-90,110,fill=lt,width=16);d.ellipse([x-110,210,x+110,250],fill=dk);d.ellipse([x-150,320,x+150,356],fill=lt)                                                                      # 찻잔
        if k==5: d.rectangle([28,250,W-28,372],fill=tuple(min(255,int(v*1.7)) for v in c));d.polygon([(28,250),(140,170),(230,240),(320,150),(W-28,250)],fill=dk);[d.ellipse([60+q*66,60+(q*47)%90,68+q*66,68+(q*47)%90],fill=(230,230,230)) for q in range(5)];d.rounded_rectangle([x-16,262,x+16,344],10,fill=(150,116,60))   # 설원과 탄피
        im=aged(im,20+k,.8,.2);d=ImageDraw.Draw(im);r=R(40+k)
        for q in range(3): yy=404+q*18;d.line([(34+r.randint(0,14),yy+r.randint(-3,3)),(W//2,yy+r.randint(-5,5)),(W-40+r.randint(-14,8),yy+r.randint(-3,3))],fill=(16,13,15),width=34)
        for q in range(5): x0=60+q*70+r.randint(-10,10);l=r.randint(26,84);d.line([(x0,452),(x0,452+l)],fill=(16,13,15),width=9);d.ellipse([x0-7,452+l-6,x0+7,452+l+8],fill=(16,13,15))
        d.text((W//2,424),'절대 복종하라',font=F(48),fill=(172,34,30),anchor='mm');im.save(OUT+'s1sheet%d.png'%k)
def pattern():
    """앞치마 재단 본: 누런 종이에 점선과 치수"""
    W,H=760,900;im=Image.new('RGB',(W,H),(186,166,128));d=ImageDraw.Draw(im);ink=(58,44,40)
    P=[(250,90),(510,90),(520,300),(640,380),(660,800),(100,800),(120,380),(240,300)]
    for a,b in zip(P,P[1:]+P[:1]):
        n=int(math.hypot(b[0]-a[0],b[1]-a[1])//26);[d.line([(a[0]+(b[0]-a[0])*(i+.1)/n,a[1]+(b[1]-a[1])*(i+.1)/n),(a[0]+(b[0]-a[0])*(i+.62)/n,a[1]+(b[1]-a[1])*(i+.62)/n)],fill=ink,width=7) for i in range(n)]
    d.rectangle([290,480,470,620],outline=ink,width=5);d.line([(380,100),(380,790)],fill=(150,40,38),width=4);d.arc([300,150,460,250],20,160,fill=(150,40,38),width=8);[d.line([(310+q*28,206+18*math.sin((q+.5)/6*3.14)),(316+q*28,236+18*math.sin((q+.5)/6*3.14))],fill=ink,width=5) for q in range(6)];d.text((380,850),'웃는 앞치마',font=F(52),fill=ink,anchor='mm');[d.line([(60,100+i*40),(60+(22 if i%5 else 40),100+i*40)],fill=ink,width=4) for i in range(18)];aged(im,31,.8,.2).save(OUT+'s1pattern.png')
def label():
    """약병·칠통 딱지"""
    W,H=360,220;im=Image.new('RGB',(W,H),(182,172,146));d=ImageDraw.Draw(im);d.rectangle([12,12,W-12,H-12],outline=(40,34,34),width=6);d.text((W//2,84),'덧칠용',font=F(64),fill=(40,34,34),anchor='mm');d.text((W//2,156),'먹색 6호',font=F(44),fill=(150,36,32),anchor='mm');aged(im,41,.8,.2).save(OUT+'s1paint.png')
def night():
    """머리맡에 붙여 둔 꿈 쪽지: 마지막 장면 몇 조각"""
    W,H=520,400;im=Image.new('RGB',(W,H),(178,172,156));d=ImageDraw.Draw(im);ink=(52,50,60);d.text((40,36),'어젯밤 꿈',font=F(52),fill=ink)
    for i,t in enumerate(('누군가를 만나러 가던 길','이름은 잊었다','마지막 장면만 남음')): d.text((40,130+i*78),t,font=F(38),fill=ink);d.line([(36,178+i*78),(W-36,178+i*78)],fill=(140,134,124),width=3)
    d.line([(40,232),(260,232)],fill=(150,40,36),width=6);aged(im,43,.82,.18).save(OUT+'s1note.png')
def dawn():
    """열린 문 너머의 새벽: 찬 하늘, 낮은 해무리, 빈 길과 나무 그림자, 멀리 종탑 하나"""
    W,H=520,968;im=Image.new('RGB',(W,H));px=ImageDraw.Draw(im)
    for y in range(H):
        t=y/H;a=(74,88,112);b=(214,178,140);c=(92,86,88)
        q=t/.62 if t<.62 else 1-(t-.62)/.38;q=max(0,min(1,q))**1.6;base=a if t<.62 else c;px.line([(0,y),(W,y)],fill=tuple(int(base[i]+(b[i]-base[i])*q) for i in range(3)))
    d=ImageDraw.Draw(im);r=R(77);y0=600
    d.rectangle([330,470,372,610],fill=(70,66,78));d.polygon([(322,472),(351,424),(380,472)],fill=(62,58,70));d.ellipse([343,486,359,504],fill=(196,162,128));d.rectangle([250,560,460,612],fill=(74,70,80))
    for x in range(-20,W+20,34): h=r.randint(20,54);d.ellipse([x-26,y0-h,x+30,y0+22],fill=(58,58,66))
    d.polygon([(W//2-22,y0+8),(W//2+18,y0+8),(W+60,H),(-60,H)],fill=(150,132,116));[d.line([(W//2-20-(i*i*3),y0+10+i*i*5),(W//2+18+(i*i*3),y0+10+i*i*5)],fill=(118,104,96),width=3+i//2) for i in range(2,9)]
    im=im.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(1.6));aged(im,51,.25,.06).save(OUT+'s1dawn.png') if 0 else im.save(OUT+'s1dawn.png')
def obey():
    """덧칠한 벽보: 먹줄 세 겹 위의 같은 문장, 긁어낸 자리에 드러난 저마다 다른 글씨"""
    W,H=944,688;im=Image.new('RGB',(W,H),(168,158,136));d=ImageDraw.Draw(im);ink=(74,66,64);r=R(91)
    for i,t_ in enumerate(('엄마 보고 싶어요','내 이름은','오늘은 쉬고 싶다','싫어요','집에 가도 돼','나는 웃기 싫다','네 잘못이 아니야')): d.text((40+(i*137)%330,24+i*92),t_,font=F(44+(i*7)%22),fill=(ink,(120,52,46),(54,70,92))[i%3])
    for q in range(4):
        yy=100+q*148;h=112
        for s in range(9): d.line([(18+r.randint(0,30),yy-h//2+s*13+r.randint(-6,6)),(W//3,yy-h//2+s*13+r.randint(-8,8)),(2*W//3,yy-h//2+s*13+r.randint(-8,8)),(W-24+r.randint(-40,10),yy-h//2+s*13+r.randint(-6,6))],fill=(18+r.randint(0,8),14+r.randint(0,6),17+r.randint(0,6)),width=16)
    d.text((W//2,250),'절대 복종하라',font=F(128),fill=(150,30,28),anchor='mm');d.text((W//2,540),'절대 복종하라',font=F(128),fill=(136,28,26),anchor='mm')
    base=Image.new('RGB',(W,H),(168,158,136));b=ImageDraw.Draw(base)
    for i,t_ in enumerate(('엄마 보고 싶어요','내 이름은','오늘은 쉬고 싶다','싫어요','집에 가도 돼')): b.text(((70,60),(600,96),(80,372),(640,392),(560,628))[i],t_,font=F(50),fill=((58,48,50),(120,40,36),(48,62,86))[i%3],anchor='lm')
    m=Image.new('L',(W,H),0);md=ImageDraw.Draw(m)
    for x0,y0,w in((60,60,400),(590,96,220),(70,372,390),(630,392,180),(550,628,330)):
        for s in range(7): md.line([(x0-10+r.randint(-22,10),y0-34+s*11),(x0+w+r.randint(-26,20),y0-36+s*11+r.randint(-5,5))],fill=255,width=r.randint(8,14))
    im.paste(base,(0,0),m);aged(im,93,.8,.2).save(OUT+'s1obey.png')
def outside():
    """열린 출구 너머: 안개 낀 흰 바깥. 지평선과 곧은 길만 희미하고 아무도 없다"""
    W,H=520,770;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);y0=430
    for y in range(H):
        t=y/y0 if y<y0 else 1-(y-y0)/(H-y0);t=max(0,min(1,t))**1.5;a=(136,150,160) if y<y0 else (112,116,118);d.line([(0,y),(W,y)],fill=tuple(int(a[i]+((236,238,230)[i]-a[i])*t) for i in range(3)))
    d.polygon([(W//2-14,y0+6),(W//2+14,y0+6),(W//2+190,H),(W//2-190,H)],fill=(178,178,172));[d.line([(W//2-14-(i*i*3.2),y0+8+i*i*4.4),(W//2+14+i*i*3.2,y0+8+i*i*4.4)],fill=(150,150,146),width=2+i//2) for i in range(2,9)]
    for i,x in enumerate((60,130,404,470)): h=(54,34,40,62)[i];d.rectangle([x-3,y0-h,x+3,y0+4],fill=(170,178,182));d.line([(x-14,y0-h+8),(x+14,y0-h+8)],fill=(170,178,182),width=3)
    im.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(2.6)).save(OUT+'s1outside.png')
if __name__=='__main__':
    if len(sys.argv)>1: globals()[sys.argv[1]]();sys.exit()
    paper();window();sheets();pattern();label();night()
