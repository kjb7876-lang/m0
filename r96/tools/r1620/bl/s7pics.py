# S-07 검은 거울 여섯 장: 유품마다 비친 나의 모습. 창백한 그림자 둘이 짙은 유리 속에 서 있다
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
W,H=420,820;S=3
def cap(d,a,b,ra,rb,f):
    a=np.array(a,float);b=np.array(b,float);v=b-a;l=np.linalg.norm(v) or 1;n=np.array((-v[1],v[0]))/l
    d.polygon([tuple((p*S).tolist()) for p in(a+n*ra,b+n*rb,b-n*rb,a-n*ra)],fill=f)
    for p,r in((a,ra),(b,rb)): d.ellipse([(p[0]-r)*S,(p[1]-r)*S,(p[0]+r)*S,(p[1]+r)*S],fill=f)
def person(d,x,y,h,arms,f,lean=0,hood=True,cloak=1.0,headx=0,sit=False):
    """x = 발 가운데, y = 바닥, h = 키. arms = [(팔꿈치dx,dy),(손dx,dy)]… 는 키를 1 로 본 값(어깨 기준)"""
    u=h;hip=(x+lean*.35*u,y-.50*u);sh=(x+lean*u,y-.80*u)
    if sit: hip=(x,y-.32*u);sh=(x+lean*u,y-.62*u);cap(d,hip,(x+.20*u,y-.32*u),.075*u,.06*u,f);cap(d,(x+.20*u,y-.32*u),(x+.20*u,y-.02*u),.055*u,.045*u,f)
    else:
        for s in(-1,1): cap(d,(hip[0]+s*.045*u,hip[1]),(x+s*.075*u,y-.02*u),.062*u,.036*u,f)
        d.polygon([(p[0]*S,p[1]*S) for p in((sh[0]-.10*u,sh[1]),(sh[0]+.10*u,sh[1]),(x+.155*u*cloak,y-.17*u),(x+.08*u,y-.20*u),(x+.02*u,y-.15*u),(x-.06*u,y-.21*u),(x-.155*u*cloak,y-.16*u))],fill=f)
    cap(d,hip,sh,.085*u,.10*u,f);cap(d,(sh[0]-.08*u,sh[1]),(sh[0]+.08*u,sh[1]),.045*u,.045*u,f);hx=sh[0]+(lean*.5+headx)*u;hy=sh[1]-.125*u;cap(d,(sh[0],sh[1]-.03*u),(hx,hy),.035*u,.035*u,f);d.ellipse([(hx-.062*u)*S,(hy-.075*u)*S,(hx+.062*u)*S,(hy+.075*u)*S],fill=f)
    if hood: d.polygon([(p[0]*S,p[1]*S) for p in((hx-.075*u,hy+.05*u),(hx-.070*u,hy-.045*u),(hx-.01*u,hy-.105*u),(hx+.065*u,hy-.050*u),(hx+.075*u,hy+.05*u),(sh[0]+.10*u,sh[1]+.01*u),(sh[0]-.10*u,sh[1]+.01*u))],fill=f)
    for k,(e,q) in enumerate(arms):
        s=-1 if e[0]<0 else 1;a=(sh[0]+s*.085*u,sh[1]+.01*u);E=(a[0]+e[0]*u,a[1]+e[1]*u);Q=(a[0]+q[0]*u,a[1]+q[1]*u);cap(d,a,E,.036*u,.030*u,f);cap(d,E,Q,.030*u,.020*u,f);d.ellipse([(Q[0]-.026*u)*S,(Q[1]-.026*u)*S,(Q[0]+.026*u)*S,(Q[1]+.026*u)*S],fill=f)
    return sh
def paint(name,fn,seed):
    rs=np.random.RandomState(seed);im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im);fn(d);fg=im.resize((W,H),Image.LANCZOS)
    yy,xx=np.mgrid[0:H,0:W].astype('f4');n=np.asarray(Image.fromarray((rs.rand(14,8)*255).astype('u1')).resize((W,H),3)).astype('f4')/255;n2=np.asarray(Image.fromarray((rs.rand(90,46)*255).astype('u1')).resize((W,H),3)).astype('f4')/255
    base=np.stack([16+20*n,19+23*n,27+31*n],-1)*(1.15-.55*np.abs(xx/W-.5)*1.6)[...,None];A=np.asarray(fg).astype('f4');a=A[...,3:]/255
    glow=np.asarray(Image.fromarray((a[...,0]*255).astype('u1')).filter(ImageFilter.GaussianBlur(26))).astype('f4')/255
    im=base+glow[...,None]*np.array((40,48,62));shade=(.90+.16*n)*(1.14-.62*np.clip((yy-H*.30)/(H*.62),0,1));im=im*(1-a)+A[...,:3]*shade[...,None]*a
    # 유리에 비스듬히 지나는 빛
    for c,w,v in((.62,.050,.12),(.74,.020,.10),(1.18,.07,.07)): t=xx/W+(yy/H)*.55;im+=np.clip(1-np.abs(t-c)/w,0,1)[...,None]*255*v*np.array((.8,.9,1.0))
    Image.fromarray(np.clip(im,0,255).astype('u1')).save('/tmp/w/tex_ra/%s.png'%name)
ME=(176,184,198,255);YOU=(120,126,142,255);DIM=(74,80,96,255);GOLD=(206,164,84,255);RED=(176,52,46,255);INK=(20,22,30,255)
B=700
def m0(d):  # 고마워하지 않는 이에게서 돌아선 등
    person(d,138,B+40,470,[((-.10,.13),(.05,.17)),((.08,.13),(-.06,.18))],ME,lean=-.03,headx=-.03);person(d,308,B+20,330,[((-.06,.15),(-.02,.27)),((.06,.15),(.02,.27))],YOU,hood=False,headx=.02,lean=.03)
def m1(d):  # 남의 어깨에 얹는 짐
    person(d,300,B+30,320,[((-.10,.10),(-.10,-.08)),((.10,.10),(.10,-.08))],YOU,hood=False,lean=-.05);person(d,120,B+30,500,[((-.03,.12),(.12,-.02)),((.13,.05),(.27,-.03))],ME,lean=.04)
    for i,(w,c) in enumerate(((112,DIM),(104,(92,72,52,255)),(118,DIM),(98,(60,86,78,255)),(108,(92,72,52,255)),(90,DIM))): d.rectangle([(286-w/2+((-1)**i)*4)*S,(420-i*27-24)*S,(286+w/2+((-1)**i)*4)*S,(420-i*27)*S],fill=c,outline=INK,width=S*2)
def m2(d):  # 강한 자 앞에서는 숙이고 약한 자에게만 드는 잣대
    f=(48,53,68,255);d.polygon([(p[0]*S,p[1]*S) for p in((0,B+50),(0,120),(70,60),(150,130),(176,330),(168,B+50))],fill=f);[d.ellipse([(x-9)*S,196*S,(x+9)*S,208*S],fill=(150,60,52,255)) for x in(56,98)]
    person(d,226,B+30,420,[((-.06,.13),(-.05,.27)),((.10,.02),(.22,.10))],ME,lean=.05,headx=-.05);cap(d,(372,428),(340,566),5,5,GOLD);[cap(d,(372-32*t-5,428+138*t-1),(372-32*t+4,428+138*t+1),1.6,1.6,INK) for t in np.linspace(.1,.9,8)]
    person(d,356,B+40,170,[((-.10,.05),(-.02,-.10)),((.10,.05),(.02,-.10))],YOU,hood=False,lean=.03)
def m3(d):  # 돌려받고 싶었던 감사와 찬양
    for i,(x,h) in enumerate(((46,150),(110,176),(320,176),(382,150),(78,120),(350,120))): y=B+58-(i>3)*66;c=YOU if i<4 else DIM;cap(d,(x,y),(x,y-h*.34),h*.17,h*.13,c);s=1 if x<210 else -1;cap(d,(x,y-h*.40),(x+s*h*.20,y-h*.36),h*.09,h*.085,c)
    person(d,212,B+20,520,[((-.15,.07),(-.25,-.05)),((.15,.07),(.25,-.05))],ME,cloak=1.15);d.arc([(212-74)*S,(174-78)*S,(212+74)*S,(174+78)*S],0,360,fill=GOLD,width=8*S)
def m4(d):  # 떠나는 이의 팔목
    person(d,122,B+30,480,[((.12,.07),(.27,.12)),((-.07,.14),(-.05,.27))],ME,lean=.05,headx=.02);person(d,330,B+24,400,[((-.12,.03),(-.225,-.045)),((.09,.11),(.15,.20))],YOU,hood=False,lean=.07,headx=.03)
def m5(d):  # 묻기도 전에 밀어 넣은 정답
    person(d,330,B+30,380,[((-.05,.15),(-.02,.27)),((.05,.14),(.0,.26))],YOU,hood=False,sit=True,lean=-.02);person(d,96,B+30,500,[((.11,.13),(.285,.245)),((-.06,.14),(-.05,.28))],ME,lean=.10,headx=.02)
    d.rectangle([150*S,(B-104)*S,420*S,(B-90)*S],fill=(64,58,66,255));d.rectangle([(172)*S,(B-90)*S,186*S,(B+34)*S],fill=(50,46,54,255));d.polygon([(p[0]*S,p[1]*S) for p in((236,B-106),(300,B-106),(312,B-132),(248,B-132))],fill=(226,216,190,255),outline=INK);cap(d,(262,B-119),(290,B-119),2.4,2.4,RED)
def m6(d):  # 잔 바닥에 덩그러니 남은 두 눈동자
    for r,f in((176,(58,64,82,255)),(158,(34,38,52,255)),(146,(80,88,108,255)),(138,(26,29,41,255))): d.ellipse([(210-r)*S,(400-r*.62)*S,(210+r)*S,(400+r*.62)*S],fill=f)
    for x in(148,272):
        d.polygon([(p[0]*S,p[1]*S) for p in [(x-52+104*t,400-30*math.sin(math.pi*t)) for t in np.linspace(0,1,15)]+[(x+52-104*t,400+24*math.sin(math.pi*t)) for t in np.linspace(0,1,15)]],fill=(188,192,198,255));d.ellipse([(x-25)*S,374*S,(x+25)*S,424*S],fill=(6,6,9,255));d.ellipse([(x-13)*S,383*S,(x-5)*S,391*S],fill=(214,218,226,255))
for i,f in enumerate((m0,m1,m2,m3,m4,m5,m6)): paint('mirror%d'%i,f,30+i)
im=Image.new('RGB',(W*7//2+70,H//2))
for i in range(7): im.paste(Image.open('/tmp/w/tex_ra/mirror%d.png'%i).resize((W//2,H//2)),(i*(W//2+10),0))
im.save('/tmp/w/out/m7.jpg',quality=88)
