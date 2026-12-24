# S-07 커다란 유품의 글씨: 출석부 두 쪽(떠넘긴 날들)·영수증(감사와 찬양)·약병 유리에 비친 나
import numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F=lambda s:ImageFont.truetype('/tmp/w/bl/font.ttf',s);rs=np.random.RandomState(5)
def aged(w,h,c,seed=1):
    r=np.random.RandomState(seed);n=np.asarray(Image.fromarray((r.rand(h//90+2,w//90+2)*255).astype('u1')).resize((w,h),3)).astype('f4')/255;g=np.asarray(Image.fromarray((r.rand(h//5,w//5)*255).astype('u1')).resize((w,h),3)).astype('f4')/255
    yy,xx=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/60;v=(.86+.14*np.clip(e,0,1))*(.90+.14*n)*(.97+.05*g);return Image.fromarray(np.clip(np.array(c)[None,None]*v[...,None],0,255).astype('u1'))
def star(d,x,y,r,f): d.polygon([(x+(r if i%2==0 else r*.45)*math.sin(i*math.pi/5),y-(r if i%2==0 else r*.45)*math.cos(i*math.pi/5)) for i in range(10)],fill=f)
W,H=760,980
for k in range(2):
    im=aged(W,H,(214,204,176),3+k);d=ImageDraw.Draw(im);ink=(44,40,44);red=(168,40,34);d.text((60,46),('책임 출석부','맡긴 사람')[k],font=F(64),fill=ink);d.line([(50,136),(W-50,136)],fill=ink,width=5)
    for j in range(12):
        y=172+j*63;d.line([(50,y+52),(W-50,y+52)],fill=(120,112,104),width=2)
        if k==0:
            d.text((62,y),'%d일'%(3+j*2),font=F(38),fill=ink)
            for q in range(4): star(d,250+q*62,y+24,20,(202,160,60) if (j+q)%3 else (150,140,120))
            d.line([(520+rs.randint(-6,6),y+10),(694,y+40)],fill=red,width=6)
        else:
            w=rs.randint(150,240);d.rounded_rectangle([62,y+8,62+w,y+42],6,fill=(52,48,54));d.text((360,y),'대신 짐',font=F(38),fill=red if j%3==1 else ink);d.polygon([(600,y+14),(660,y+14),(660,y+4),(694,y+25),(660,y+46),(660,y+36),(600,y+36)],fill=red if j%3==1 else (110,100,98))
    im.save('/tmp/w/tex_ra/s7roll%d.png'%k)
W,H=560,1280;im=aged(W,H,(226,220,202),9);d=ImageDraw.Draw(im);ink=(38,36,42);d.text((W//2,70),'배달 영수증',font=F(66),fill=ink,anchor='mm')
for y in(130,140): d.line([(40,y),(W-40,y)],fill=ink,width=3)
for i,(a,b) in enumerate((('구원','1'),('동정','1'),('눈물 닦음','3'),('업고 뛴 길','1'),('대신 싸움','2'))): y=170+i*74;d.text((48,y),a,font=F(46),fill=ink);d.text((W-48,y),b,font=F(46),fill=ink,anchor='ra')
d.line([(40,560),(W-40,560)],fill=ink,width=3);d.text((48,590),'돌려받을 것',font=F(48),fill=ink);d.text((W//2,730),'감사와 찬양',font=F(82),fill=(170,34,30),anchor='mm')
d.rectangle([44,810,W-44,1010],outline=ink,width=6);d.text((W//2,910),'9999',font=F(196),fill=(20,18,24),anchor='mm',stroke_width=5,stroke_fill=(20,18,24))
x=60
while x<W-60: w=rs.randint(3,11);d.rectangle([x,1070,x+w,1190],fill=ink);x+=w+rs.randint(4,11)
im.save('/tmp/w/tex_ra/s7receipt.png')
# 약병 표면: 아직 고르지 않은 이에게 정답을 밀어 넣는 나(거울 5 를 유리 곡면에 맞게 휘어 옮긴 것)
m=Image.open('/tmp/w/tex_ra/mirror5.png').convert('RGB').crop((0,150,420,770));a=np.asarray(m).astype('f4');h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w];u=(xx/w-.5)*2;s=(np.arcsin(np.clip(u*.96,-1,1))/1.29+1)/2*(w-1);b=a[yy,np.clip(s,0,w-1).astype(int)]
b=b*np.array((.88,1.06,1.06))+np.array((26,38,40));v=np.clip((1-np.abs(u))*3.2,0,1)[...,None];b=b*(.55+.45*v)+np.array((120,146,148))*(1-v)*.45
for c,wd,k in((-.72,.06,90),(.60,.035,70)): b+=np.clip(1-np.abs(u-c)/wd,0,1)[...,None]*k
Image.fromarray(np.clip(b,0,255).astype('u1')).save('/tmp/w/tex_ra/s7vial.png')
# 술잔 겉면: 위는 맑은 유리, 바닥에 고인 술 속 두 눈동자
W,H=900,640;yy,xx=np.mgrid[0:H,0:W].astype('f4');u=(xx/W-.5)*2;v=yy/H;b=np.stack([92+20*v,118+10*v,128+8*v],-1)*(1.10-.42*np.abs(u)[...,None]);liq=np.clip((v-.47)/.02,0,1)[...,None];b=b*(1-liq)+np.array((34,16,24))*(1.25-.5*np.abs(u)[...,None])*liq
for c,wd,k in((-.66,.05,110),(-.50,.020,60),(.64,.03,80)): b+=np.clip(1-np.abs(u-c)/wd,0,1)[...,None]*k*(1-.45*liq)
g=Image.fromarray(np.clip(b,0,255).astype('u1'));d=ImageDraw.Draw(g);d.ellipse([-40,int(H*.47)-16,W+40,int(H*.47)+16],fill=(74,30,42))
for x in(320,560):
    P=[(x-92+184*t,440-54*math.sin(math.pi*t)) for t in np.linspace(0,1,21)]+[(x+92-184*t,440+42*math.sin(math.pi*t)) for t in np.linspace(0,1,21)];d.polygon(P,fill=(196,196,196),outline=(16,10,14));d.ellipse([x-48,392,x+48,484],fill=(5,4,7));d.ellipse([x-24,406,x-8,422],fill=(222,224,230))
d.ellipse([560,60,680,104],fill=(150,30,44));d.line([(566,82),(676,82)],fill=(96,20,32),width=5);g.filter(ImageFilter.GaussianBlur(.8)).save('/tmp/w/tex_ra/s7glass.png')
s=Image.new('RGB',(1500,620));x=0
for n in('s7roll0','s7roll1','s7receipt','s7vial','s7glass'): q=Image.open('/tmp/w/tex_ra/%s.png'%n);q=q.resize((int(q.width*600/q.height),600));s.paste(q,(x,0));x+=q.width+12
s.save('/tmp/w/out/s7tex.jpg',quality=85)
