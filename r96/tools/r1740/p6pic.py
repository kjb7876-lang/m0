# 6부 그림판: 두 창문 너머 서로 다른 하늘, 일월오봉 병풍, 첫 장면 모니터
import numpy as np,math,random
from PIL import Image,ImageDraw,ImageFilter
D='/tmp/w/r17/p6/';S=3
def grad(w,h,cs):
    t=np.linspace(0,1,h)[:,None];ks=np.linspace(0,1,len(cs));a=np.stack([np.interp(t[:,0],ks,[c[i] for c in cs]) for i in range(3)],-1);return Image.fromarray(np.repeat(a[:,None,:],w,1).astype(np.uint8))
def noise(w,h,s,seed):
    r=np.random.RandomState(seed);o=np.zeros((h,w),np.float32)
    for k,a in((1,1),(2,.5),(4,.25),(8,.12)):o+=a*np.asarray(Image.fromarray((r.rand(max(2,int(h/s*k)),max(2,int(w/s*k)))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255
    return o/1.87
def ridge(d,w,h,y,amp,seed,c,step=6):
    r=random.Random(seed);ph=[r.uniform(0,6.3) for _ in range(4)];P=[(x,h*(y-amp*(.5*math.sin(x/w*7+ph[0])+.3*math.sin(x/w*15+ph[1])+.2*math.sin(x/w*31+ph[2])))) for x in range(0,w+step,step)];d.polygon(P+[(w,h),(0,h)],fill=c);return P
def castle(d,x,y,s,c,win=None):
    for dx,w,h in((-1.5,.5,1.5),(-.75,.62,2.3),(0,.8,3.1),(.85,.55,2.0),(1.55,.45,1.3)):
        X=x+dx*s;d.rectangle((X-w*s/2,y-h*s,X+w*s/2,y),fill=c);d.polygon([(X-w*s*.72,y-h*s),(X,y-h*s-w*s*1.7),(X+w*s*.72,y-h*s)],fill=c);d.line([(X,y-h*s-w*s*1.7),(X,y-h*s-w*s*2.1)],fill=c,width=max(1,int(s*.05)));d.polygon([(X,y-h*s-w*s*2.1),(X+s*.28,y-h*s-w*s*2.0),(X,y-h*s-w*s*1.9)],fill=c)
        if win:
            for k in range(int(h*1.4)):d.rectangle((X-s*.05,y-h*s+s*.28+k*s*.55,X+s*.05,y-h*s+s*.46+k*s*.55),fill=win)
    d.rectangle((x-1.9*s,y-.8*s,x+1.9*s,y),fill=c)
def skyw(w=620,h=900):
    """잔혹동화의 밤: 초승달과 가시 성"""
    im=grad(w,h,[(10,16,44),(24,38,88),(54,76,140),(122,136,184),(170,166,190)]);n=noise(w,h,240,3);a=np.asarray(im,np.float32);a=a*(.78+.44*n[...,None]);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im);r=random.Random(4)
    for _ in range(90):x,y,q=r.uniform(0,w),r.uniform(0,h*.62),r.choice((1,1,1.6,2.4));d.ellipse((x-q,y-q,x+q,y+q),fill=(232,236,255))
    m=Image.new('L',(w,h),0);e=ImageDraw.Draw(m);e.ellipse((w*.52,h*.10,w*.86,h*.10+w*.34),fill=255);e.ellipse((w*.44,h*.075,w*.77,h*.075+w*.33),fill=0);gl=m.filter(ImageFilter.GaussianBlur(26)).point(lambda v:min(255,int(v*1.6)));im.paste((214,206,170),(0,0),gl.point(lambda v:v*4//10));im.paste((255,244,206),(0,0),m);d=ImageDraw.Draw(im)
    ridge(d,w,h,.72,.05,2,(58,66,112));castle(d,w*.38,h*.76,w*.085,(34,38,74),(255,206,120));ridge(d,w,h,.80,.045,7,(26,28,56));r=random.Random(8)
    for i in range(7):
        x=w*(i+.2)/6.6;P=[(x+r.uniform(-8,8)+math.sin(k*.9+i)*w*.04,h*(1-.055*k)) for k in range(7)];d.line(P,fill=(12,12,26),width=9)
        for k in range(1,7):q=P[k];d.polygon([(q[0]-5,q[1]),(q[0]+26*(1 if k%2 else -1),q[1]-16),(q[0]+5,q[1]-10)],fill=(12,12,26))
    im.save(D+'skyw.png')
def pine(d,x,y,s,c,lean=.4):
    P=[(x+lean*s*math.sin(k*.42)*k*.34,y-s*.42*k) for k in range(8)]
    for a,b,q in zip(P[:-1],P[1:],range(8)):d.line([a,b],fill=c,width=max(2,int(s*(.26-.026*q))))
    for k,sx,wd in((3,1,1.2),(4,-1,1.4),(5,1,1.1),(6,-1,.9),(7,1,.9)):
        q=P[k];cx=q[0]+sx*s*.55;d.line([q,(cx,q[1]-s*.1)],fill=c,width=max(2,int(s*.07)))
        for j in range(5):ox=(j-2)*wd*s*.24;d.ellipse((cx+ox-s*.30,q[1]-s*(.40-.05*abs(j-2)),cx+ox+s*.30,q[1]+s*.02),fill=c)
def skyk(w=620,h=900):
    """무속 몽세의 새벽: 붉은 해와 겹친 산, 소나무"""
    im=grad(w,h,[(72,26,34),(150,48,42),(218,108,62),(244,176,104),(236,196,150)]);n=noise(w,h,260,9);a=np.asarray(im,np.float32);a=a*(.80+.40*n[...,None]);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));m=Image.new('L',(w,h),0);ImageDraw.Draw(m).ellipse((w*.16,h*.24,w*.52,h*.24+w*.36),fill=255);im.paste((255,214,150),(0,0),m.filter(ImageFilter.GaussianBlur(34)).point(lambda v:v*6//10));im.paste((250,84,52),(0,0),m);d=ImageDraw.Draw(im)
    for y,amp,s,c in((.60,.06,3,(178,92,84)),(.68,.07,5,(132,62,68)),(.77,.06,11,(84,40,52)),(.87,.05,14,(42,22,34))):ridge(d,w,h,y,amp,s,c)
    pine(d,w*.78,h*.92,w*.105,(24,14,22),-.5)
    for x,y in((.60,.20),(.68,.235),(.55,.255)):
        x*=w;y*=h;d.line([(x-26,y-8),(x-9,y-13),(x,y),(x+9,y-13),(x+26,y-8)],fill=(52,22,28),width=4)
    im.save(D+'skyk.png')
def obong(w=1500,h=860):
    """일월오봉: 붉은 해와 흰 달, 다섯 봉우리, 두 폭포, 물결, 소나무"""
    im=grad(w,h,[(40,58,92),(70,96,128),(118,136,140)]);a=np.asarray(im,np.float32)*(.86+.28*noise(w,h,300,5)[...,None]);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    for x,c in((.24,(238,232,214)),(.76,(226,58,40))):d.ellipse((w*x-62,h*.20-62,w*x+62,h*.20+62),fill=c,outline=(212,176,96),width=6)
    for x,hh,ww,c in((.13,.44,.22,(44,96,92)),(.87,.44,.22,(44,96,92)),(.31,.56,.24,(38,82,88)),(.69,.56,.24,(38,82,88)),(.50,.72,.26,(34,70,82))):
        P=[];n=26
        for i in range(n+1):t=i/n*2-1;P.append((w*(x+ww/2*t*1.12),h*(.86-hh*(1-abs(t)**1.7)*(1+.05*math.sin(i*1.9)))))
        d.polygon(P+[(P[-1][0],h),(P[0][0],h)],fill=c);d.line(P,fill=(206,172,96),width=6)
        for k in(.72,.46):d.line([(w*x+(q[0]-w*x)*k,h*.86-(h*.86-q[1])*k) for q in P[3:-3]],fill=tuple(int(v*1.5) for v in c),width=5)
    for x in(.405,.595):d.polygon([(w*x-9,h*.50),(w*x+9,h*.50),(w*x+20,h*.86),(w*x-20,h*.86)],fill=(222,230,224))
    d.rectangle((0,h*.86,w,h),fill=(34,62,84))
    for j in range(3):
        for i in range(24):x=w*(i+.5*(j%2))/23;y=h*(.90+.045*j);d.arc((x-36,y-22,x+36,y+26),180,360,fill=(206,220,214),width=5)
    for x,l in((.055,.35),(.945,-.35)):
        d.line([(w*x,h*.92),(w*x+l*40,h*.70),(w*x-l*20,h*.50)],fill=(132,54,38),width=22)
        for k,(ox,oy) in enumerate(((-.03,.50),(.035,.56),(-.02,.64),(.03,.70))):d.ellipse((w*(x+ox)-74,h*oy-34,w*(x+ox)+74,h*oy+30),fill=(30,74,52),outline=(120,150,90),width=4)
    im.save(D+'obong.png')
def first(w=640,h=420):
    """모니터: 맨 처음의 풍경(비 젖은 길, 갈라진 나무, 홀로 선 사람)이 되풀이된다"""
    im=grad(w,h,[(14,24,30),(28,58,62),(74,112,104)]);d=ImageDraw.Draw(im);ridge(d,w,h,.66,.05,3,(18,36,40));d.polygon([(w*.42,h*.66),(w*.56,h*.66),(w*.92,h),(w*.10,h)],fill=(38,66,68))
    for s in(-1,1):
        P=[(w*(.72+.012*s*k),h*(.80-.085*k)) for k in range(6)];d.line(P,fill=(6,12,14),width=16)
        for k in(2,3,4,5):d.line([P[k],(P[k][0]+s*w*.085,P[k][1]-h*.13),(P[k][0]+s*w*.13,P[k][1]-h*.11)],fill=(6,12,14),width=6)
    d.ellipse((w*.462,h*.50,w*.498,h*.57),fill=(4,8,10));d.polygon([(w*.450,h*.82),(w*.466,h*.565),(w*.494,h*.565),(w*.512,h*.82)],fill=(4,8,10));d.polygon([(w*.45,h*.84),(w*.51,h*.84),(w*.60,h),(w*.44,h)],fill=(26,46,48))
    for y in range(0,h,6):d.line([(0,y),(w,y)],fill=(16,30,34),width=1)
    d.rectangle((w*.05,h*.06,w*.33,h*.15),fill=(180,40,34));from PIL import ImageFont;d.text((w*.065,h*.062),'처음부터',font=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',30),fill=(250,240,226));im.save(D+'first.png')
if __name__=='__main__':
    skyw();skyk();obong();first();o=Image.new('RGB',(1500,560),(40,40,44))
    for i,(n,b) in enumerate((('skyw',(380,551)),('skyk',(380,551)))):o.paste(Image.open(D+n+'.png').resize(b),(i*390,0))
    o.paste(Image.open(D+'obong.png').resize((700,400)),(790,0));o.paste(Image.open(D+'first.png').resize((240,157)),(790,403));o.save('/tmp/w/r17/em.jpg')
