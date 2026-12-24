# 2부 그림 조각: 화면마다 똑같은 회장 얼굴 · 겹친 두 파형 · 긁힌 사진 · 졸업 사진 · 꺼지다 만 텔레비전
from PIL import Image,ImageDraw,ImageFilter
import math,random
O='/tmp/w/r17/p2/'
def face(W=360,H=300):
    """빗어 넘긴 머리, 흰 정장 깃, 입만 웃는 얼굴"""
    S=2;im=Image.new('RGB',(W*S,H*S),(8,26,32));d=ImageDraw.Draw(im);u=S;cx=W/2;q=lambda P:[((cx+x)*u,y*u) for x,y in P];A,B,C,D=(150,232,232),(96,176,184),(46,100,110),(18,50,60)
    for i in range(0,H,10):d.rectangle((0,i*u,W*u,(i+4)*u),fill=(10,34,42))
    d.polygon(q([(-150,H),(-118,246),(-46,222),(46,222),(118,246),(150,H)]),fill=A);d.polygon(q([(-40,222),(40,222),(0,H)]),fill=D);d.polygon(q([(-46,220),(-14,H),(-84,H)]),fill=B);d.polygon(q([(46,220),(14,H),(84,H)]),fill=B);d.polygon(q([(-9,232),(9,232),(13,H),(-13,H)]),fill=C)
    d.polygon(q([(-30,186),(30,186),(32,232),(0,246),(-32,232)]),fill=C);d.ellipse([(cx-68)*u,38*u,(cx+68)*u,212*u],fill=A);d.pieslice([(cx-72)*u,26*u,(cx+72)*u,176*u],188,352,fill=D);d.polygon(q([(-70,96),(-60,58),(0,48),(60,58),(70,96),(48,74),(-20,68),(-52,80)]),fill=D)
    for s in(-1,1):
        d.polygon(q([(s*14,110),(s*52,104),(s*54,110),(s*16,117)]),fill=D);d.ellipse([(cx+s*33-15)*u,122*u,(cx+s*33+15)*u,134*u],fill=D);d.ellipse([(cx+s*33-4)*u,124*u,(cx+s*33+4)*u,132*u],fill=(230,255,255));d.polygon(q([(s*66,120),(s*76,126),(s*70,154),(s*62,150)]),fill=B)
    d.polygon(q([(-4,130),(6,162),(-9,164)]),fill=B);d.line(q([(-34,176),(-18,186),(0,189),(18,186),(34,176)]),fill=D,width=6*u);d.polygon(q([(40,80),(66,110),(62,170),(30,206),(50,150)]),fill=B)
    im.resize((W,H),Image.LANCZOS).save(O+'face.png')
def wave(W=640,H=300):
    """귀환자와 응답이 없는 사람: 겹치다 어긋나는 두 파형"""
    S=2;im=Image.new('RGB',(W*S,H*S),(7,20,26));d=ImageDraw.Draw(im)
    for x in range(0,W,40):d.line((x*S,0,x*S,H*S),fill=(18,52,60),width=2)
    for y in range(10,H,40):d.line((0,y*S,W*S,y*S),fill=(18,52,60),width=2)
    f=lambda x,p,k:H/2-math.sin(x/21+p)*46*math.exp(-((x-W*.45)/210)**2)*(1+.6*math.sin(x/57+k))-(70*math.exp(-((x-250-p*22)/9)**2)-34*math.exp(-((x-270-p*22)/8)**2))
    for p,k,c in((.9,1.2,(238,140,96)),(0,0,(126,240,226))):d.line([(x*S,f(x,p,k)*S) for x in range(0,W,2)],fill=c,width=9)
    im.resize((W,H),Image.LANCZOS).save(O+'wave.png')
def photo(W=300,H=380):
    """벽에 걸린 사진: 여자의 얼굴만 여러 번 긁혀 있다"""
    S=2;im=Image.new('RGB',(W*S,H*S),(176,160,134));d=ImageDraw.Draw(im);u=S;q=lambda P:[(x*u,y*u) for x,y in P]
    for i in range(H):d.line((0,i*u,W*u,i*u),fill=tuple(int(a+(b-a)*i/H) for a,b in zip((190,176,150),(140,122,100))),width=u)
    d.polygon(q([(48,H),(66,282),(118,252),(182,252),(234,282),(252,H)]),fill=(108,52,50));d.polygon(q([(122,250),(178,250),(150,296)]),fill=(214,186,160));d.ellipse([84*u,70*u,216*u,276*u],fill=(62,42,36));d.ellipse([104*u,96*u,196*u,232*u],fill=(220,192,166));d.pieslice([100*u,78*u,200*u,190*u],180,360,fill=(62,42,36))
    d.line(q([(130,200),(150,208),(170,200)]),fill=(150,70,64),width=5*u);r=random.Random(5)
    for _ in range(30):x,y,a=r.uniform(112,188),r.uniform(110,214),r.uniform(-.9,.9)+r.choice((0,1.2));l=r.uniform(26,58);d.line(q([(x-l*math.cos(a),y-l*math.sin(a)),(x+l*math.cos(a),y+l*math.sin(a))]),fill=r.choice(((244,236,220),(238,228,210),(34,38,70))),width=r.choice((4,6,8)))
    im.resize((W,H),Image.LANCZOS).save(O+'photo.png')
def grad(W=300,H=220):
    """졸업 사진: 나란히 선 세 사람, 가운데만 동그라미"""
    S=2;im=Image.new('RGB',(W*S,H*S),(150,166,160));d=ImageDraw.Draw(im);u=S
    d.rectangle((0,150*u,W*u,H*u),fill=(112,104,80))
    for x,c,hair in((78,(66,72,92),(40,32,30)),(150,(128,56,54),(72,46,36)),(222,(222,220,210),(34,30,30))):
        d.ellipse([(x-24)*u,54*u,(x+24)*u,112*u],fill=hair);d.ellipse([(x-18)*u,64*u,(x+18)*u,110*u],fill=(222,192,164));d.polygon([((x+a)*u,b*u) for a,b in((-34,H),(-30,126),(-10,112),(10,112),(30,126),(34,H))],fill=c)
    d.ellipse([112*u,42*u,188*u,124*u],outline=(196,54,44),width=7*u);im.resize((W,H),Image.LANCZOS).save(O+'grad.png')
def tv(W=240,H=180):
    """밤새 켜 둔 텔레비전: 색 띠와 지직거리는 줄"""
    r=random.Random(3);im=Image.new('RGB',(W,H),(60,84,92));d=ImageDraw.Draw(im)
    for i,c in enumerate(((150,158,150),(150,142,78),(74,140,140),(84,138,82),(136,82,130),(136,68,62),(66,76,128))):d.rectangle((i*W/7,0,(i+1)*W/7,H*.70),fill=c)
    for y in range(0,H,3):k=r.uniform(.72,1.1);b=im.crop((0,y,W,y+3)).point(lambda v:min(255,int(v*k)));im.paste(b,(int(r.gauss(0,2.4)),y))
    d.rectangle((0,H*.70,W,H),fill=(30,38,46));im.filter(ImageFilter.GaussianBlur(.6)).save(O+'tv.png')
if __name__=='__main__':
    face();wave();photo();grad();tv();o=Image.new('RGB',(1500,390),(40,40,40));x=4
    for n in('face','wave','photo','grad','tv'):
        i=Image.open(O+n+'.png');i.thumbnail((300,380));o.paste(i,(x,4));x+=300
    o.save(O+'all.jpg')
