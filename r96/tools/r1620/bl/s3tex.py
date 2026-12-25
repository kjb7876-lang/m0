# S-03(백태강 무도 학원) 응시 서류·호명판·간판·전단·피 글씨 문 그림
from s4tex import *
def brush(t,size,W,H,col,bg,seed=1,shake=3.2):
    """붓으로 내리쓴 글씨: 획 가장자리를 물결로 흔들고 갈필(마른 붓 자국)을 낸다"""
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);d.text((W//2,H//2),t,font=F(size),fill=255,anchor='mm',stroke_width=max(2,size//26),stroke_fill=255);a=np.asarray(m).astype('f4');r=R(seed);n=lambda s:(lambda q:(q-q.mean())/q.std())(cv2.GaussianBlur(r.rand(H,W).astype('f4'),(0,0),s))
    yy,xx=np.mgrid[0:H,0:W].astype('f4');a=cv2.remap(a,xx+shake*n(9),yy+shake*n(11),cv2.INTER_LINEAR);dry=cv2.filter2D(n(1.1),-1,np.ones((3,25),'f4')/75);dry=(dry-dry.mean())/dry.std();a=np.clip(a*(1-.55*np.clip(dry-1.0,0,1)),0,255)
    return Image.composite(Image.new('RGB',(W,H),col),bg,Image.fromarray(a.astype('u1')))
def form():
    W,H=600,800;im=paperbg(W,H,(206,200,184),4,.10);d=ImageDraw.Draw(im);k=(44,42,48);d.text((W//2,84),'응 시 서 류',font=F(76),fill=k,anchor='mm');d.line([(60,140),(W-60,140)],fill=k,width=5)
    for i,(a,b) in enumerate((('이름','한시우'),('나이','스물둘'),('비상 연락처','없음'))):
        y=190+i*150;d.rectangle((60,y,W-60,y+130),outline=k,width=4);d.line([(236,y),(236,y+130)],fill=k,width=4);d.text((148,y+65),a,font=F(32 if len(a)>3 else 46),fill=k,anchor='mm');d.text((388,y+65),b,font=F(72),fill=(30,36,70),anchor='mm')
    d.line([(60,690),(W-60,690)],fill=k,width=3);d.text((W-90,736),'(인)',font=F(40),fill=k,anchor='rm');worn(im,3,.12,(180,172,150)).save(OUT+'s3form.png')
def call():
    W,H=760,520;im=Image.new('RGB',(W,H),(16,15,18));d=ImageDraw.Draw(im);d.rectangle((14,14,W-14,H-14),outline=(58,58,64),width=8);d.text((W//2,90),'다음 순번',font=F(92),fill=(214,190,150),anchor='mm');d.line([(60,158),(W-60,158)],fill=(70,62,56),width=5)
    S={'0':'abcdef','3':'abgcd','7':'abc'};G={'a':((.12,0),(.88,0)),'b':((1,.06),(1,.47)),'c':((1,.53),(1,.94)),'d':((.12,1),(.88,1)),'e':((0,.53),(0,.94)),'f':((0,.06),(0,.47)),'g':((.12,.5),(.88,.5))}
    for i,c in enumerate('037'):
        x0,y0,w,h=120+i*190,200,130,250
        for s,(p,q) in G.items(): d.line([(x0+p[0]*w,y0+p[1]*h),(x0+q[0]*w,y0+q[1]*h)],fill=(236,44,30) if s in S[c] else (44,16,16),width=26)
    im.save(OUT+'s3call.png')
def scroll():
    W,H=1100,420;bg=paperbg(W,H,(196,188,168),6,.14);brush('무도',330,W,H,(26,24,28),bg,3).save(OUT+'s3motto.png')
SHOPS=(('은하 다방',(74,34,30),(214,186,130)),('대동 전파사',(28,48,66),(206,204,190)),('남부 이발관',(196,190,176),(34,62,84)),('성심 철물',(62,66,44),(214,204,160)),('역전 당구장',(30,54,44),(214,206,184)))
def shops():
    for k,(t,b,c) in enumerate(SHOPS):
        W,H=1000,210;im=Image.new('RGB',(W,H),b);d=ImageDraw.Draw(im);d.rectangle((12,12,W-12,H-12),outline=tuple(int(v*.7+c[i]*.3) for i,v in enumerate(b)),width=7);d.text((W//2,H//2),t,font=F(148),fill=c,anchor='mm');im=worn(im,k+3,.34,tuple(int(v*.55) for v in b));a=np.asarray(im).astype('f4')
        for q in range(9): x=R(k*10+q).randint(20,W-20);a[:, x:x+R(q).randint(3,9)]*=.86
        Image.fromarray(a.astype('u1')).save(OUT+'s3shop%d.png'%k)
def posters():
    T=(('실종','사람을 찾습니다',(196,188,166),(120,30,26)),('구인','숙식 제공',(186,170,96),(40,38,40)),('셋방','보증금 상의',(170,184,186),(34,52,84)))
    for k,(a,b,bg,c) in enumerate(T):
        W,H=420,580;im=paperbg(W,H,bg,k+2,.16);d=ImageDraw.Draw(im);d.text((W//2,110),a,font=F(130),fill=c,anchor='mm');d.text((W//2,520),b,font=F(50),fill=(46,42,40),anchor='mm')
        if k==0: d.rectangle((110,200,310,460),fill=(120,116,108));head(d,210,320,1.2,(96,92,86),(26,24,26))
        else: [d.line([(60,220+i*44),(360-(i%3)*60,220+i*44)],fill=(90,86,82),width=9) for i in range(6)]
        worn(im,k+5,.4,tuple(int(v*.6) for v in bg)).save(OUT+'s3post%d.png'%k)
def vend():
    W,H=420,640;im=Image.new('RGB',(W,H),(120,38,34));d=ImageDraw.Draw(im);d.rectangle((24,24,W-24,250),fill=(224,206,170));d.text((W//2,96),'커피',font=F(120),fill=(110,40,30),anchor='mm');d.text((W//2,200),'한 잔 100원',font=F(48),fill=(70,48,40),anchor='mm')
    for i in range(3): d.rounded_rectangle((40+i*118,280,140+i*118,400),12,fill=(206,196,172));d.ellipse((66+i*118,420,114+i*118,468),fill=(206,60,44))
    d.rounded_rectangle((110,500,310,610),14,fill=(24,22,24));worn(im,8,.2,(80,30,26)).save(OUT+'s3vend.png')
def door16():
    W,H=640,1280;im=paperbg(W,H,(40,35,37),7,.45);d=ImageDraw.Draw(im)
    for y in(60,680): d.rectangle((60,y,W-60,y+540),outline=(30,26,28),width=14);d.rectangle((78,y+18,W-78,y+522),outline=(62,55,56),width=4)
    im=brush('16',500,W,H,(226,62,50),im,9,6.0);a=np.asarray(im).astype('f4');r=R(4);d=ImageDraw.Draw(im)
    for x in(168,212,372,420,470,510): l=r.randint(110,400);y=790+r.randint(-20,20);w=r.randint(6,13);d.line([(x,y-60),(x+r.randint(-3,3),y+l)],fill=(206,50,40),width=w);d.ellipse((x-w,y+l-w,x+w,y+l+w*1.4),fill=(206,50,40))
    im.save(OUT+'s3door16.png')
def dims():
    """안쪽 불빛이 비치는 젖빛 유리 둘 · 흑백 잡음 화면 둘 · 전화 상자 간판"""
    for k,(W,H) in enumerate(((260,400),(640,400))):
        r=R(k+3);yy,xx=np.mgrid[0:H,0:W].astype('f4');g=np.exp(-(((xx/W-.5)/.55)**2+((yy/H-.35)/.55)**2))*.8+.2;fold=1-.16*(np.sin(xx/W*(26 if k else 9))>.2);a=np.array((214,150,84),'f4')*(g*fold)[...,None]*(.94+.12*r.rand(H,W,1));im=Image.fromarray(np.clip(a,0,255).astype('u1'));d=ImageDraw.Draw(im)
        if k: [d.line([(q*W//4,0),(q*W//4,H)],fill=(40,28,22),width=10) for q in(1,2,3)]
        im.save(OUT+'s3dim%d.png'%k)
    for k in range(2):
        r=R(k+9);a=cv2.GaussianBlur((r.rand(150,200)*255).astype('f4'),(0,0),.9);a=(a-a.mean())*2.2+118;a[::4]*=.72
        if k: a[60:78]=a[60:78]*1.5;a[96:102]*=.4
        Image.fromarray(np.clip(np.stack([a*.80,a*.94,a],-1),0,255).astype('u1')).resize((400,300)).save(OUT+'s3static%d.png'%k)
    im=Image.new('RGB',(760,150),(196,206,200));d=ImageDraw.Draw(im);d.text((380,75),'공중전화',font=F(112),fill=(26,72,84),anchor='mm');im.save(OUT+'s3tel.png')
if __name__=='__main__': dims();form();call();scroll();shops();posters();vend();door16();print('ok')
