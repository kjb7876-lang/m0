# R2700 땅에 남는 것 넉 장(독 웅덩이 하나를 색만 돌려 쓰던 자리): p_web 거미줄 깔개, p_spore 포자밭, p_void 얼굴이 떠오르는 먹 웅덩이, p_acid 끓는 점액
#  python pools.py <날기 시트 폴더> <낼 폴더>   6×2 칸, 칸 288×160. 0~4 자라남, 5~8 되풀이, 9~11 스러짐. 가운데 (144,84), 원 반지름 가로 120·세로 60
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
SRC,OUT=sys.argv[1:3];W,H,N,S=288,160,12,4;CX,CY,RX,RY=144,84,120,60
grow=lambda f:[.28,.55,.78,.92,1][f] if f<5 else 1
fade=lambda f:1 if f<9 else [.78,.48,.2][f-9]
def noise(seed,w=W,h=H):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32)
    for k,g in ((6,.5),(13,.3),(29,.2)):a+=np.asarray(Image.fromarray(r.random((k,k*w//h+1)).astype(np.float32),'F').resize((w,h),Image.BICUBIC))*g
    return a
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rad=np.hypot((xx-CX)/RX,(yy-CY)/RY)
def blot(f,seed,col,a,ragged=.55,seep=0):# 가장자리가 번져 갈라진 얼룩. seep = 되풀이 때 안쪽 결이 천천히 돎
    n=noise(seed);ang=np.arctan2((yy-CY)/RY,(xx-CX)/RX);e=.80*grow(f)+(n-.5)*ragged;m=np.clip((e-rad)/.10,0,1)
    rim=np.clip(1-abs(e-rad)/.10,0,1);v=.75+.5*np.roll(noise(seed+3),int(seep*(f%4)*6),1)
    o=np.zeros((H,W,4),np.float32)
    for i in range(3):o[...,i]=np.clip(col[i]*v+rim*col[i]*.7,0,1)
    o[...,3]=np.clip(m*a+rim*.10,0,1)*fade(f);return Image.fromarray((o*255).astype('uint8'),'RGBA')
def props(name,k):
    im=Image.open(f'{SRC}/{name}.webp').convert('RGBA');return im.crop((k%8*144,0,k%8*144+144,144))
def pack(name,fr):
    o=Image.new('RGBA',(W*6,H*2))
    for f,im in enumerate(fr):o.paste(im,(f%6*W,f//6*H))
    o.save(f'{OUT}/{name}.webp',quality=78,alpha_quality=72,method=6)
def web(f):
    r=random.Random(5);im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));sh=Image.new('RGBA',im.size,(0,0,0,0));d,ds=ImageDraw.Draw(im),ImageDraw.Draw(sh);g=grow(f);n=17
    A=[(i+r.uniform(-.28,.28))/n*math.tau for i in range(n)];L=[r.uniform(.78,1.06) for _ in A];pt=lambda a,q:((CX+math.cos(a)*RX*q)*S,(CY+math.sin(a)*RY*q)*S)
    def line(P,w,al,c=(196,190,176)):
        ds.line([(x+S*1.2,y+S*1.6) for x,y in P],fill=(16,14,12,int(al*.8)),width=int(w*S*1.5),joint='curve');d.line(P,fill=c+(int(al),),width=max(1,int(w*S)),joint='curve')
    for a,l in zip(A,L):
        P=[pt(a+math.sin(t*5+a)*.03,l*g*t/9) for t in range(10)];line(P,2.1,240)
    for ring in range(1,9):
        q=ring/8.6;r=random.Random(100+ring)
        if q>g:break
        for i in range(n):
            a,b=A[i],A[(i+1)%n]+(math.tau if i==n-1 else 0)
            if r.random()<.13 or q>min(L[i],L[(i+1)%n]):continue
            j=r.uniform(-.025,.025);P=[pt(a+(b-a)*t/6,(q+j)*(1-.17*math.sin(t/6*math.pi))) for t in range(7)];line(P,1.15+.5*(ring<3),215,(178,173,162))
    for k in range(11):# 실에 감긴 덩어리와 마른 벌레
        r=random.Random(300+k);a,q=r.random()*math.tau,r.uniform(.2,.85)
        if q>g:continue
        x,y=pt(a,q);u=r.uniform(3,7)*S;ds.ellipse((x-u,y-u*.3,x+u*1.1,y+u*.9),fill=(14,12,10,150));d.ellipse((x-u*.8,y-u*.75,x+u*.8,y+u*.45),fill=(120,112,98,240));
        for k in range(5):t=r.uniform(-.7,.7);d.line([(x-u*.75,y+u*t*.5-u*.15),(x+u*.75,y-u*t*.4-u*.15)],fill=(208,202,188,220),width=S//2)
    o=Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S*.7)),im).resize((W,H),Image.LANCZOS);b=blot(f,41,(.07,.065,.06),.62,.35);o=Image.alpha_composite(b,o)
    if fade(f)<1:o.putalpha(o.getchannel('A').point(lambda v:int(v*fade(f))))
    return o
def field(name,f,seed,cnt,lo,hi,sink,tone=(1,1,1)):
    r=random.Random(seed);P=[]
    while len(P)<cnt:
        a,q=r.random()*math.tau,math.sqrt(r.random())*.88
        x,y=CX+math.cos(a)*RX*q,CY+math.sin(a)*RY*q
        if all(math.hypot(x-u[0],(y-u[1])*1.8)>15 for u in P):P.append((x,y,q,r.uniform(lo,hi),r.randrange(8),r.random()<.5))
    o=Image.new('RGBA',(W,H),(0,0,0,0));g=grow(f);F=fade(f)
    for x,y,q,s,ph,flip in sorted(P,key=lambda u:u[1]):
        z=max(0,min(1,(g-q*.55)/.45))
        if z<=.12:continue
        u=int(s*z);c=props(name,ph+f).resize((u,u),Image.LANCZOS)
        if flip:c=c.transpose(Image.FLIP_LEFT_RIGHT)
        if tone!=(1,1,1):c=Image.merge('RGBA',[b.point(lambda v,t=t:int(v*t)) for b,t in zip(c.split(),tone+(1,))])
        cut=int(u*(1-sink)*(1 if F==1 else F+.1));c=c.crop((0,0,u,max(1,cut)));m=np.asarray(c.getchannel('A'),np.float32)*np.clip((cut-np.arange(cut))/max(3,u*.16),0,1)[:,None]*(F**.5);c.putalpha(Image.fromarray(m.astype('uint8')))
        o.alpha_composite(c,(int(max(0,x-u/2)),int(max(0,y-cut))))
    return o
pack('p_web',[web(f) for f in range(N)])
pack('p_spore',[Image.alpha_composite(blot(f,77,(.13,.15,.09),.78,.6,1),field('spore',f,3,17,30,52,.22,(.85,.88,.78))) for f in range(N)])
pack('p_void',[Image.alpha_composite(blot(f,91,(.045,.04,.06),.88,.7,1),field('scream',f,8,9,40,60,.30)) for f in range(N)])
def acid(f):# 끓는 점액: 탁한 올리브빛 웅덩이에 거품이 부풀다 터지고, 반쯤 가라앉은 덩어리
    o=blot(f,63,(.15,.17,.06),.86,.62,1);im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im);g=grow(f)
    for k in range(26):
        r=random.Random(700+k);a,q=r.random()*math.tau,math.sqrt(r.random())*.70;ph=((f if f<5 else 5+(f-5)%4)*.25+r.random())%1
        if q>g*.8:continue
        x,y=(CX+math.cos(a)*RX*q)*S,(CY+math.sin(a)*RY*q)*S;u=r.uniform(2.2,6)*S*(.35+.65*ph);al=int(255*fade(f)*(1 if ph<.85 else .35))
        d.ellipse((x-u,y-u*.75,x+u,y+u*.6),fill=(30,33,12,al),outline=(150,158,84,int(al*.8)),width=S//2);d.ellipse((x-u*.55,y-u*.55,x-u*.1,y-u*.2),fill=(214,220,150,int(al*.75)))
    return Image.alpha_composite(o,im.resize((W,H),Image.LANCZOS))
pack('p_acid',[Image.alpha_composite(acid(f),field('glob',f,21,6,34,50,.42,(.95,.95,.8))) for f in range(N)])
