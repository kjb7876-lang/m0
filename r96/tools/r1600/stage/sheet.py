# inspection sheet: python3 sheet.py hero.json panels_dir out.jpg [old_new.jpg ...]
import sys,json
from PIL import Image,ImageDraw,ImageFont
cfg=json.load(open(sys.argv[1]));D=sys.argv[2];out=sys.argv[3]
W,PAD=2600,26;F=lambda s,b='Bold':ImageFont.truetype(f'/tmp/w/font/NanumGothic{b}.ttf',s)
BG=(20,20,22);INK=(232,228,220);DIM=(160,156,150);ACC=tuple(cfg['accent'])
def grad(w,h):
    g=Image.new('RGB',(1,256));p=g.load();st=[(0,(103,106,112)),(.62,(140,143,148)),(.88,(163,164,166)),(1,(138,139,141))]
    for y in range(256):
        t=y/255
        for (a,c),(b,d) in zip(st,st[1:]):
            if a<=t<=b:
                k=(t-a)/(b-a);p[0,y]=tuple(round(c[i]+(d[i]-c[i])*k) for i in range(3));break
    return g.resize((w,h),Image.BILINEAR)
def load(n):return Image.open(f'{D}/{n}.png').convert('RGBA')
def fit(im,scale):return im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
S=Image.new('RGB',(W,6000),BG);d=ImageDraw.Draw(S)
def text(x,y,s,f,c=INK,a='la'):d.text((x,y),s,font=f,fill=c,anchor=a)
def head(x,y,s,note=''):
    f=F(30,'ExtraBold');text(x,y,s,f,ACC);
    if note:text(x+d.textlength(s,font=f)+16,y+9,note,F(20,''),DIM)
def F2(*a):return F(*a)
_F=F
def F(s,b='Bold'):return _F(s,b if b else '')
def cell(im,x,y,w,h,cx=.5,cy=1,label=None,sub=None):
    # paste a transparent render centred in a gradient cell, clipped
    c=grad(w,h);c.paste(im,(round(w*cx-im.width/2),round(h*cy-im.height)),im);S.paste(c,(x,y));dd=ImageDraw.Draw(S)
    if label:text(x+w/2,y+h+8,label,F(22),INK,'ma')
    if sub:text(x+w/2,y+h+36,sub,F(18,''),DIM,'ma')
# header
text(PAD,22,cfg['title'],F(58,'ExtraBold'));tw=d.textlength(cfg['title'],font=F(58,'ExtraBold'));text(PAD+tw+22,46,cfg['sub'],F(26,''),DIM);text(W-PAD,28,cfg['right1'],F(22,''),DIM,'ra');text(W-PAD,56,cfg['right2'],F(26),ACC,'ra')
d.rectangle((PAD,102,W-PAD,105),fill=ACC);y=126
# turnaround with a height ruler
tw,th=1700,1110;g=grad(tw,th);gd=ImageDraw.Draw(g);px=640;pm=px*th/ (2.88*px) if 0 else th/2.80;base=th-86
for k in range(0,23):
    yy=base-k*.1*pm
    if yy<10:break
    big=k%5==0;gd.line((0,yy,tw if big else 26,yy),fill=(196,197,199) if big else (190,191,193),width=1)
    if k%2==0:gd.text((32,yy-3),f'{k*10}',font=F(17,''),fill=(228,228,228),anchor='ls')
gd.text((32,20),'cm',font=F(17,''),fill=(228,228,228))
for i,(n,l) in enumerate(cfg['turn']):
    im=load(n);s=pm/(im.height/2.88);m=fit(im,s);cx=[.234,.385,.555,.785][i]*tw;fy=(im.height*(.5+1.30/2.88*__import__('math').cos(__import__('math').radians(4))))*s
    g.paste(m,(round(cx-m.width/2),round(base-fy)),m);gd.text((cx,th-14),l,font=F(24),fill=(30,30,32),anchor='ms')
S.paste(g,(PAD,y))
# right column: face and details
rx=PAD+tw+20;rw=W-PAD-rx;im=load('face0');fh=560;m=fit(im,rw/im.width*1.0);cell(m,rx,y,rw,fh,.5,1)
dw=(rw-14)//2;dh=(th-fh-14-14-2*0)//2;yy=y+fh+14
for i,(n,l) in enumerate(cfg['detail']):
    im=load(n);m=fit(im,max(dw/im.width,dh/im.height));xx=rx+(i%2)*(dw+14);y2=yy+(i//2)*(dh+14);cell(m,xx,y2,dw,dh,.5,1);dd=ImageDraw.Draw(S);w=dd.textlength(l,font=F(19))+16;dd.rectangle((xx,y2+dh-30,xx+w,y2+dh),fill=(20,20,22));text(xx+8,y2+dh-26,l,F(19))
y+=th+26
# original picture | before | after
if len(sys.argv)>4:
    head(PAD,y,cfg['ba'][0],cfg['ba'][1]);y+=46;h=560;x=PAD
    for p,l in zip(sys.argv[4:],cfg['balabels']):
        m=Image.open(p).convert('RGB');m=m.resize((round(m.width*h/m.height),h),Image.LANCZOS);S.paste(m,(x,y));text(x+m.width/2,y+h+8,l,F(22),INK,'ma');x+=m.width+12
    y+=h+52
# run strip
head(PAD,y,cfg['run'][0],cfg['run'][1]);y+=46;n=8;cw=(W-2*PAD)//n;ch=330;g=grad(cw*n,ch)
for i in range(n):
    im=load(f'run{i}');m=fit(im,ch*1.10/im.height*1.12);g.paste(m,(round((i+.5)*cw-m.width/2),round(ch-m.height*.925)),m)
S.paste(g,(PAD,y));y+=ch+28
# every stroke at the same moments: strokes side by side, or two strokes a row with their moments in sequence (cutpair)
NS=len(cfg['cutnames']);head(PAD,y,cfg['cuts'][0],cfg['cuts'][1]);y+=46;cw=(W-2*PAD-(NS-1)*12)//NS;ch=372
if cfg.get('cutpair'):
    M=cfg['cutrows'];cw=(W-2*PAD-14-2*(len(M)-1)*3)//(2*len(M))
    for i in range(NS):
        x0=PAD+(i%2)*(len(M)*(cw+3)+11)
        for j,(k,l) in enumerate(M):
            im=load(f'{k}{i}');m=fit(im,ch/im.height*1.16);c=grad(cw,ch);c.paste(m,(round(cw*.5-m.width/2),round(ch*.985-m.height*.93)),m);S.paste(c,(x0+j*(cw+3),y));dd=ImageDraw.Draw(S)
            if i<2:dd.rectangle((x0+j*(cw+3),y,x0+j*(cw+3)+dd.textlength(l,font=F(19))+16,y+30),fill=(20,20,22));text(x0+j*(cw+3)+8,y+4,l,F(19))
        text(x0+len(M)*(cw+3)/2,y+ch+8,cfg['cutnames'][i],F(22),INK,'ma')
        if i%2 or i==NS-1:y+=ch+50
for r,(k,l) in enumerate([] if cfg.get('cutpair') else cfg['cutrows']):
    for i in range(NS):
        im=load(f'{k}{i}');m=fit(im,ch/im.height*1.16);x=PAD+i*(cw+12);c=grad(cw,ch);c.paste(m,(round(cw*.5-m.width/2),round(ch*.985-m.height*.93)),m);S.paste(c,(x,y));dd=ImageDraw.Draw(S)
        if i==0:dd.rectangle((x,y,x+dd.textlength(l,font=F(19))+16,y+30),fill=(20,20,22));text(x+8,y+4,l,F(19))
        if r==len(cfg['cutrows'])-1:text(x+cw/2,y+ch+8,cfg['cutnames'][i],F(22),INK,'ma')
    y+=ch+(6 if r<len(cfg['cutrows'])-1 else 52)
# skills
def strip(title,items,cw,ch,x,y,k=1.0):
    if title:head(x,y,title[0],title[1]);y+=46
    for grp in items:
        for j,nn in enumerate(grp['f']):
            im=load(nn);m=fit(im,ch/im.height*1.12*k);c=grad(cw,ch);c.paste(m,(round(cw*grp.get('cx',.5)-m.width/2),round(ch-m.height*.93)),m);S.paste(c,(x,y));x+=cw+3
        text(x-(cw+3)*len(grp['f'])/2,y+ch+8,grp['l'],F(22),INK,'ma');x+=9
    return y+ch+50
sk=cfg['skills'];y=strip(sk[0],sk[1][:2],420,372,PAD,y);y=strip(None,sk[1][2:],420,372,PAD,y)
y2=strip(cfg['pose'][0],cfg['pose'][1],206,330,PAD,y)
# notes + palette to the right of poses
nx=PAD+cfg['posew'];head(nx,y,'재질과 색');yy=y+48
for i,(hexc,name) in enumerate(cfg['palette']):
    xx=nx+(i%2)*330;y3=yy+(i//2)*44;c=tuple(int(hexc[k:k+2],16) for k in(1,3,5));d=ImageDraw.Draw(S);d.rectangle((xx,y3,xx+58,y3+32),fill=c,outline=(90,90,90));text(xx+70,y3+5,name,F(20,''));
yy+=((len(cfg['palette'])+1)//2)*44+10
for l in cfg['notes']:text(nx,yy,l,F(20,''),DIM);yy+=30
y=max(y2,yy)+6
text(PAD,y,cfg['foot'],F(18,''),DIM);y+=40
S=S.crop((0,0,W,y));S.save(out,quality=90);print(S.size,__import__('os').path.getsize(out))
