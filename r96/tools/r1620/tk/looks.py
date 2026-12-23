# 바닥·벽 생성 함수 모음(재료별). 굵은 이음(≥.04칸)·넓고 옅은 띠만 쓴다 — 가는 진한 줄은 게임에서 점선으로 부서진다.
from tilekit import *
def _shade(s,k,seed,oct=5,amt=.12,st=(1,1)): s.tone(1-amt/2+amt*fbm(k,s.seed+seed,oct,st));return s
# ---------------- 바닥
def flag(seed,pal,mean,n=5,gap=.055,var=.06,moss=None,crack=2,dirt=.25,base=None,round_=.05):
    """크기가 다른 네모 판석: n×n 칸을 1×1·2×1·1×2·2×2 로 묶는다"""
    s=Surf(base if base is not None else 0x55504a,seed);q=T/n;used=np.zeros((n,n),bool)
    for j in range(n):
        for i in range(n):
            if used[j,i]:continue
            w,h=[(1,1),(2,1),(1,2),(2,2),(1,1)][s.rs.randint(5)]
            while i+w>n or j+h>n or used[j:j+h,i:i+w].any(): w,h=(1,h) if w>1 else (1,1)
            used[j:j+h,i:i+w]=True;x0,y0,x1,y1=i*q+gap/2,j*q+gap/2,(i+w)*q-gap/2,(j+h)*q-gap/2;c=round_;p=[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)];s.add(s.mask(p),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-var,var)),.016,.04)
    _shade(s,7,2,4,.14)
    if moss:
        k=np.clip((blur(s.h,.05)*-1+.012)/.012,0,1)*np.clip((fbm(3,seed+9)-.35)/.4,0,1);s.c=s.c*(1-k[...,None]*.75)+rgb(moss)*k[...,None]*.75
    if crack:s.cracks(crack,1,.03,1.0,dark=.62)
    s.dirt(dirt,2.4,1,lo=.45,hi=.95);return s.finish(mean=mean,ao=.75)
def cobble(seed,pal,mean,r=.30,gap=.05,var=.08,moss=None):
    """둥근 자갈돌"""
    s=Surf(0x4a463f,seed);n=int(T/(2*r));q=T/n
    for j in range(n+1):
        for i in range(n+1):
            x=(i+(.5 if j%2 else 0))*q;y=j*q;a=np.linspace(0,6.283,14,endpoint=False);k=s.rs.uniform(.86,1.05,14);s.add(s.mask([(x+math.cos(t)*(q/2-gap/2)*u,y+math.sin(t)*(q/2-gap/2)*.92*u) for t,u in zip(a,k)]),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-var,var)),.03,.12)
    if moss:
        k=np.clip((.02-blur(s.h,.03))/.02,0,1)*np.clip((fbm(3,seed+9)-.3)/.4,0,1);s.c=s.c*(1-k[...,None]*.8)+rgb(moss)*k[...,None]*.8
    _shade(s,6,3,4,.16);return s.finish(mean=mean,ao=.8)
def planks(seed,pal,mean,w=.5,gap=.05,axis='x',grain=.14,dirt=.25,ends=(1.6,3.0),stain=None):
    s=Surf(0x3c2a20,seed);s.boards(w,pal,axis,gap,ends,.014,grain,var=.07);_shade(s,6,2,4,.14);s.dirt(dirt,2.5,1,lo=.45,hi=.9)
    if stain:s.dirt(.55,2.0,7,stain,lo=.62,hi=.9)
    return s.finish(mean=mean,ao=.65)
def marble(seed,pal,mean,n=3,line=0x8a7a5a,vein=.10,inlay=None,gap=.05,ring=None):
    """매끈한 돌판: 옅은 결, 넓은 이음, 칸마다 원형 상감(ring)"""
    s=Surf(line,seed);q=T/n
    for j in range(n):
        for i in range(n): s.add(s.mask(s.rect(i*q+gap/2,j*q+gap/2,(i+1)*q-gap/2,(j+1)*q-gap/2)),rgb(int(pal[(i+j)%len(pal)]))*(1+s.rs.uniform(-.03,.03)),.008,.03)
    v=fbm(3,seed+4,6);k=np.clip(1-np.abs(v-.5)/.05,0,1)*np.clip((fbm(2,seed+8)-.4)/.3,0,1);s.tone(1-vein*k);_shade(s,4,2,4,.10)
    if ring:
        for x,y in ((T/2,T/2),): s.disc(x,y,ring[0],ring[1],.004,.02,.85);s.disc(x,y,ring[0]-ring[2],pal[0],.004,.02,.9)
    s.dirt(.16,2.2,1,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def lino(seed,pal,mean,n=4,line=0x6f746c,guide=None,scuff=.10):
    """비닐 장판 타일. guide=[(색, 세로자리, 폭)…] 는 병원 길안내 띠"""
    s=Surf(line,seed);q=T/n;g=.05
    for j in range(n):
        for i in range(n): s.add(s.mask(s.rect(i*q+g/2,j*q+g/2,(i+1)*q-g/2,(j+1)*q-g/2)),rgb(int(pal[(i+j)%len(pal)]))*(1+s.rs.uniform(-.03,.03)),.008,.03)
    for c,y,w in guide or []: s.box(0,y-w/2,T,y+w/2,c,.003,.02,.8)
    _shade(s,5,2,4,.12);n_=fbm(14,seed+5,3,(3,1));s.tone(1-scuff*np.clip((n_-.68)/.2,0,1));s.dirt(.24,2.2,1,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def asphalt(seed,mean,col=0x54565c,wet=.35,crack=3,line=None):
    s=Surf(col,seed);s.tone(.80+.40*fbm(90,seed+1,2));_shade(s,4,2,5,.26);w=np.clip((fbm(2.0,seed+6,5)-.52)/.12,0,1)*wet;s.c=s.c*(1-w[...,None])+rgb(0x23262e)*w[...,None];s.lum+=.10*w*np.clip((fbm(5,seed+7,3,(3,1))-.5)/.3,0,1);s.cracks(crack,1,.035,1.5,dark=.5);return s.finish(mean=mean,ao=.7,hi=.3)
def snow(seed,mean,col=0xdfe5ee,shade=0xa9b4c8,ground=None):
    s=Surf(col,seed);h=fbm(2.2,seed+1,4);g=cv2.Sobel(blur(h,.05),cv2.CV_32F,1,1,ksize=3)*30;s.c=s.c*(1-(k:=np.clip((.55-h)/.45,0,1)*.75)[...,None])+rgb(shade)*k[...,None];s.tone(1+np.clip(g,-.05,.05));s.tone(.97+.06*fbm(26,seed+3,3))
    if ground:
        m=np.clip((fbm(3.2,seed+5,5)-.70)/.06,0,1)*.7;s.c=s.c*(1-m[...,None])+rgb(ground)*m[...,None]
    return s.finish(mean=mean,ao=.2,hi=.4)
def grass(seed,mean,pal=(0x4d5a3e,0x5b6847,0x414d36),soil=0x4a3f33,fleck=None,soilamt=.6):
    s=Surf(pal[0],seed);a=fbm(3,seed+1,5);b=fbm(9,seed+2,4);s.c=rgb(pal[0])*(1-a[...,None])+rgb(pal[1])*a[...,None];k=np.clip((b-.55)/.3,0,1)*.6;s.c=s.c*(1-k[...,None])+rgb(pal[2])*k[...,None]
    # 짧은 풀 붓자국: 굵고 옅게
    for _ in range(520):
        x,y=s.rs.uniform(0,T,2);l=s.rs.uniform(.10,.20);t=s.rs.uniform(-.5,.5);s.line([(x,y),(x+t*l,y-l)],.035,rgb(int(s.rs.choice(pal)))*s.rs.uniform(1.05,1.35),0,.55)
    m=np.clip((fbm(2.4,seed+5,5)-.62)/.12,0,1)*soilamt;s.c=s.c*(1-m[...,None])+rgb(soil)*m[...,None]
    if fleck:
        for _ in range(fleck[1]): x,y=s.rs.uniform(.1,T-.1,2);r=s.rs.uniform(.03,.05);s.disc(x,y,r,fleck[0],0,0,.8,r*.7)
    _shade(s,5,3,4,.16);return s.finish(mean=mean,ao=.4,hi=.5)
def soil(seed,mean,col=0x6b5a48,pal=(0x7a6853,0x5b4b3c),peb=70,wet=0):
    s=Surf(col,seed);a=fbm(4,seed+1,6);s.c=rgb(pal[0])*(1-a[...,None])+rgb(pal[1])*a[...,None];s.tone(.9+.2*fbm(30,seed+2,3))
    for _ in range(peb): x,y=s.rs.uniform(0,T,2);r=s.rs.uniform(.04,.11);s.disc(x,y,r,rgb(col)*s.rs.uniform(1.1,1.4),.02,.04,.9,r*.75)
    if wet: w=np.clip((fbm(2,seed+6,5)-.5)/.14,0,1)*wet;s.c=s.c*(1-w[...,None])+rgb(0x2b2c30)*w[...,None]
    return s.finish(mean=mean,ao=.6,hi=.4)
def iron(seed,mean,pal=(0x6a6c70,0x5e6065,0x74757a),n=2,rivet=0x8f8a80,rust=.35,brass=None):
    """큰 철판: 테두리 띠와 못, 넓은 녹 얼룩"""
    s=Surf(0x33343a,seed);q=T/n;g=.06
    for j in range(n):
        for i in range(n):
            x0,y0,x1,y1=i*q+g/2,j*q+g/2,(i+1)*q-g/2,(j+1)*q-g/2;c=rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.05,.05));s.add(s.mask(s.rect(x0,y0,x1,y1)),c,.014,.04);s.add(s.mask(s.rect(x0+.22,y0+.22,x1-.22,y1-.22)),c*1.07,.010,.05)
            for a in np.linspace(.11,q-g-.11,5):
                for px,py in((x0+a,y0+.11),(x0+a,y1-.11),(x0+.11,y0+a),(x1-.11,y0+a)): s.disc(px,py,.045,brass or rivet,.02,.03,.9)
    s.dirt(rust,2.6,3,0x6e4630,lo=.50,hi=.85);_shade(s,5,2,4,.16);return s.finish(mean=mean,ao=.8)
def paper(seed,mean,col=0xeae4d6,edge=0xb9ae98,pencil=.0):
    """도화지: 넓은 종이 결과 옅은 접힌 자국"""
    s=Surf(col,seed);_shade(s,3,1,5,.10);s.tone(.985+.03*fbm(60,seed+2,2))
    for a in(T*.5,): s.box(0,a-.05,T,a+.05,edge,0,0,.35);s.box(a-.05,0,a+.05,T,edge,0,0,.35)
    s.dirt(.20,2.2,3,0x8d8678,lo=.55,hi=.95);return s.finish(mean=mean,ao=.3,hi=.3)
def checker(seed,a,b,mean,n=4,gap=.045,dirt=.25,crack=1):
    s=Surf(0x4a4640,seed);s.grid(T/n,None,(a,b),gap,.012,.03,0,.04,True,grout=.8);_shade(s,5,2,4,.12);s.cracks(crack,1,.03,1.0,dark=.6);s.dirt(dirt,2.2,1,lo=.48,hi=.95);return s.finish(mean=mean,ao=.7)
def carpet(seed,mean,col,pat,line=None,step=1.125,dirt=.25):
    """무늬 양탄자: 마름모 안 둥근 꽃"""
    s=Surf(col,seed);n=int(round(T/step))
    for j in range(n+1):
        for i in range(n+1):
            x,y=i*step,j*step;d=step*.5;s.add(s.mask([(x,y-d),(x+d,y),(x,y+d),(x-d,y)]),pat,0,0,.35) if (i+j)%2 else None;s.disc(x,y,.17,line or pat,0,0,.55);s.disc(x+step/2,y+step/2,.09,line or pat,0,0,.45)
    s.tone(.95+.10*fbm(70,seed+1,2));_shade(s,4,2,4,.14);s.dirt(dirt,2.2,1,lo=.5,hi=.95);return s.finish(mean=mean,ao=.3,hi=.3)
def mats(seed,mean,col=0xb7ab86,edge=0x3d4a3c,w=1.5,h=2.25):
    """다다미·대련 매트: 넓은 판과 천 테두리"""
    s=Surf(edge,seed);nx,ny=int(T/w),int(T/h)
    for j in range(ny):
        for i in range(nx): s.add(s.mask(s.rect(i*w+.05,j*h+.05,(i+1)*w-.05,(j+1)*h-.05)),rgb(col)*(1+s.rs.uniform(-.05,.05)),.012,.05)
    s.tone(.95+.10*fbm(40,seed+1,2,(6,1)));_shade(s,4,2,4,.14);s.dirt(.22,2.2,1,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
# ---------------- 벽(바닥이 y=0)
def block(seed,pal,mean,h=.62,w=(.8,1.3),gap=.06,base=0x4b463f,moss=None,cap=None,crack=2,drip=.12,top=.4):
    """돌덩이 벽: 줄마다 어긋난 큰 돌"""
    s=Surf(base,seed,wall=True);y=0;r=0
    while y<T:
        x=-s.rs.uniform(0,w[1]);
        while x<T:
            l=s.rs.uniform(*w);c=.045;x0,x1,y0,y1=x+gap/2,x+l-gap/2,y+gap/2,y+h-gap/2;s.add(s.mask([(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.07,.07)),.03,.06);x+=l
        y+=h
    _shade(s,6,2,4,.16);s.tone(1-drip*np.clip((fbm(3,seed+4,4,(1,4))-.5)/.4,0,1))
    if moss:
        g=np.clip(1-(np.linspace(T,0,S,dtype=np.float32)/1.1),0,1)[:,None];k=np.clip(g*1.3-(1-fbm(5,seed+9))*.8,0,1)*.8;s.c=s.c*(1-k[...,None])+rgb(moss)*k[...,None]
    if crack:s.cracks(crack,1,.03,1.2,dark=.6)
    if cap:s.box(0,cap[0],T,cap[0]+cap[1],cap[2],.05,.05)
    return s.finish(mean=mean,ao=.8,top=top)
def brick(seed,pal,mean,h=.20,w=.62,gap=.045,base=0x6d655c,plaster=None,drip=.15):
    """벽돌: 굵은 줄눈. plaster=(색, 높이, 양) 이면 위쪽에 남은 회반죽"""
    s=Surf(base,seed,wall=True)
    for j in range(int(T/h)+1):
        for i in range(-1,int(T/w)+2): x=i*w+(w/2 if j%2 else 0);s.add(s.mask(s.rect(x+gap/2,j*h+gap/2,x+w-gap/2,(j+1)*h-gap/2)),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.08,.08)),.012,.025)
    _shade(s,6,2,4,.18);s.tone(1-drip*np.clip((fbm(3,seed+4,4,(1,4))-.5)/.4,0,1))
    if plaster:
        g=np.clip((np.linspace(T,0,S,dtype=np.float32)-plaster[1])/.5,-1,1)[:,None];k=np.clip((fbm(2.4,seed+7,5)+g*.5-(1-plaster[2]))/.05,0,1);s.c=s.c*(1-k[...,None])+(rgb(plaster[0])*(.92+.16*fbm(5,seed+8))[...,None])*k[...,None];s.h=s.h*(1-k)+.02*k
    return s.finish(mean=mean,ao=.7,top=.3)
def plaster(seed,up,mean,low=None,rail=None,base=None,lowh=1.2,railh=.22,stain=.14,crack=0,drip=.12,pil=None):
    """회벽(위) + 아래칠 + 띠 + 걸레받이. pil=(색, 폭, 간격) 이면 벽기둥"""
    s=Surf(up,seed,wall=True);s.tone(.95+.10*fbm(4,seed+1,5));s.tone(1-drip*np.clip((fbm(2.2,seed+4,4,(1,3))-.55)/.4,0,1))
    if low is not None:s.box(0,0,T,lowh,low,.004,.04)
    s.dirt(stain,3,5,lo=.5,hi=.95)
    if crack:s.cracks(crack,2,.035,1.6,dark=.6,area=(0,1.2,T,3.2))
    if rail is not None:s.box(0,lowh-railh/2,T,lowh+railh/2,rail,.016,.08)
    if base is not None:s.box(0,0,T,.22,base,.012,.05)
    if pil:
        c,w,st=pil
        for x in np.arange(st/2,T,st): s.box(x-w/2,0,x+w/2,T,c,.05,.06);s.box(x-w/2-.05,0,x+w/2+.05,.34,rgb(c)*.88,.03,.04)
    return s.finish(mean=mean,ao=.6)
def panel(seed,mean,wood,dark,paper_=None,hh=1.35,n=4,rail=None,book=None):
    """나무 판벽(아래) + 천·벽지(위). paper_=(색, 줄무늬색)"""
    s=Surf(paper_[0] if paper_ else wood,seed,wall=True);q=T/n
    if paper_:
        for i in range(n*2):
            if i%2:s.box(i*q/2,hh,(i+1)*q/2,T,paper_[1],0,0,.55)
        s.tone(.95+.10*fbm(4,seed+1,5))
    s.box(0,0,T,hh,wood,0,0);top=hh if paper_ else T
    for i in range(n):
        x=i*q;ys=[(.32,hh-.16)] if paper_ else [(.32,1.25),(1.45,2.9),(3.05,4.4)]
        for a,b in ys: s.box(x+.12,a,x+q-.12,b,dark,-.03,.03);s.box(x+.22,a+.10,x+q-.22,b-.10,rgb(wood)*1.07,.035,.04)
    s.box(0,0,T,.22,rgb(dark)*.9,.05,.03)
    if paper_:s.box(0,hh-.07,T,hh+.09,rail or dark,.06,.03)
    g=fbm(7,seed+3,4,(1,6));s.tone(.93+.14*g);s.dirt(.18,3,2,lo=.5,hi=.95);return s.finish(mean=mean,ao=.75)
def metal(seed,mean,pal=(0x7b7f86,0x6f737a),n=3,band=None,rust=.3,rivet=0xa09a8e,pipe=None,h=1.55):
    """철판 벽: 세로 판, 못 줄, 아래 띠, 배관(pipe=(색, 높이…))"""
    s=Surf(0x3a3d44,seed,wall=True);q=T/n;g=.07;y=0;j=0
    while y<T:
        for i in range(n):
            x0,x1,y0,y1=i*q+g/2,(i+1)*q-g/2,y+g/2,y+h-g/2;c=rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.05,.05));s.add(s.mask(s.rect(x0,y0,x1,y1)),c,.02,.05)
            for a in np.linspace(.13,q-g-.13,4):
                for py in(y0+.12,y1-.12): s.disc(x0+a,py,.045,rivet,.02,.03,.9)
        y+=h;j+=1
    s.dirt(rust,2.4,3,0x75482e,lo=.5,hi=.85);s.tone(1-.2*np.clip((fbm(3,seed+4,4,(1,5))-.55)/.4,0,1))
    if band:s.box(0,band[0],T,band[0]+band[1],band[2],.012,.03,.9)
    for c,y in pipe or []: s.box(0,y-.10,T,y+.10,c,.10,.10);[s.box(x-.07,y-.14,x+.07,y+.14,rgb(c)*.8,.05,.03) for x in np.arange(.6,T,1.5)]
    return s.finish(mean=mean,ao=.8,top=.7)
def concrete(seed,mean,col=0xa9a69f,seam=1.5,hole=True,stain=.22,crack=2,low=None):
    """노출 콘크리트: 거푸집 이음과 콘 자국"""
    s=Surf(col,seed,wall=True);s.tone(.9+.2*fbm(5,seed+1,6))
    for x in np.arange(0,T+.1,seam): s.box(x-.03,0,x+.03,T,rgb(col)*.80,-.01,.02,.7)
    for y in(1.12,2.25,3.38): s.box(0,y-.03,T,y+.03,rgb(col)*.80,-.01,.02,.7)
    if hole:
        for x in np.arange(seam/4,T,seam/2):
            for y in(.56,1.68,2.81,3.94): s.disc(x,y,.05,rgb(col)*.62,-.02,.03,.8)
    s.tone(1-stain*np.clip((fbm(3,seed+4,4,(1,4))-.45)/.4,0,1));s.cracks(crack,1,.03,1.4,dark=.55)
    if low:s.box(0,0,T,low[0],low[1],.004,.03,.85)
    return s.finish(mean=mean,ao=.7,top=.5)
def tilewall(seed,mean,pal=(0xcfd6d2,0xc3ccc8),n=8,h=2.2,up=0xb9b6aa,grout=.72,stripe=None):
    """타일 벽(아래) + 회벽(위)"""
    s=Surf(up,seed,wall=True);s.tone(.93+.14*fbm(4,seed+1,5));q=T/n;m=np.zeros((S,S),np.float32);m[int(S-h*U):]=1;s.c=s.c*(1-m[...,None])+rgb(pal[0])*.55*m[...,None]
    for j in range(int(round(h/q))):
        for i in range(n): s.add(s.mask(s.rect(i*q+.022,j*q+.022,(i+1)*q-.022,(j+1)*q-.022)),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.04,.04)),.010,.02)
    s.box(0,h-.05,T,h+.08,stripe or rgb(pal[0])*.7,.02,.03);s.dirt(.28,2.6,3,lo=.48,hi=.95);s.tone(1-.16*np.clip((fbm(3,seed+4,4,(1,5))-.5)/.4,0,1));return s.finish(mean=mean,ao=.65)
def curtain(seed,mean,col,dark=None,fold=.45,rod=None):
    """길게 늘어진 장막: 굵은 주름"""
    s=Surf(col,seed,wall=True);x=np.linspace(0,T,S,dtype=np.float32);w=fbm(2,seed+1,3)*.10;yy=np.zeros((S,S),np.float32)+x;f=.5+.5*np.sin((yy+w)*2*np.pi/fold);s.h+=.06*f;s.tone(.62+.46*f);s.tone(.95+.10*fbm(5,seed+2,4,(1,4)));s.box(0,0,T,.12,rgb(col)*.5,0,0,.8)
    return s.finish(mean=mean,ao=.4,top=0)
def books(seed,mean,wood=0x6a4a34,pal=(0x7a3b34,0x44546a,0x5a6a4a,0x8a7044,0x4b3a52,0x3d4a44),h=.74,gapn=3):
    """책장 벽: 굵은 칸과 책등(넓은 책)"""
    s=Surf(rgb(wood)*.35,seed,wall=True)
    for j in range(int(T/h)+1):
        x=.05;y=j*h+.10
        while x<T:
            w=s.rs.uniform(.10,.20);k=s.rs.uniform(.62,.94)*(h-.16);s.add(s.mask(s.rect(x+.012,y,x+w-.012,y+k)),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-.15,.15)),.04,.03);x+=w+(s.rs.uniform(.12,.3) if s.rs.rand()<.10 else 0)
        s.box(0,j*h,T,j*h+.10,wood,.09,.03)
    for i in range(4): s.box(i*T/3-.07,0,i*T/3+.07,T,wood,.10,.03)
    _shade(s,5,2,4,.14);return s.finish(mean=mean,ao=.8)
