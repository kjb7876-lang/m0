# S-07 바닥 깔개: 만찬장 융단 · 유품으로 이끄는 흔적 여섯(붉은 실·별 딱지·뜯긴 올·영수증 띠·엎지른 술·흩어진 알약) · 되돌아온 그림자 · 헛벤 칼자국 · J 의 인장
from decals_ra import *
from decals_ra import _aa,_out,_rot,_grid
def feastrug(W=21.0,H=5.6,name='feastrug',seed=5):
    """긴 식탁 밑의 검자줏빛 융단: 두 겹 테와 가는 금실, 닳은 자리"""
    im,d,k=_aa(W,H,48,2);B=lambda m,c:d.rounded_rectangle([m*k,m*k,(W-m)*k,(H-m)*k],int(.05*k),fill=c)
    for m,c in((0,(44,14,26,255)),(.10,(168,118,46,255)),(.145,(64,16,36,255)),(.42,(168,116,44,255)),(.45,(128,22,54,255)),(.62,(92,16,42,255))): B(m,c)
    n=int((W-.6)/.42)
    for i in range(n):
        x=.3+(i+.5)*(W-.6)/n
        for y in(.285,H-.285): d.polygon([((x-.10)*k,y*k),(x*k,(y-.075)*k),((x+.10)*k,y*k),(x*k,(y+.075)*k)],fill=(204,146,56,255))
    m=int((H-.9)/.42)
    for i in range(m):
        y=.45+(i+.5)*(H-.9)/m
        for x in(.285,W-.285): d.polygon([(x*k,(y-.10)*k),((x-.075)*k,y*k),(x*k,(y+.10)*k),((x+.075)*k,y*k)],fill=(204,146,56,255))
    for i in range(int(W/1.5)):
        for j in range(3):
            x=1.4+i*1.5+(j%2)*.75;y=1.35+j*1.45
            if x<W-1: 
                for t in range(6): a=t*math.pi/3;d.ellipse([(x+.19*math.cos(a)-.10)*k,(y+.19*math.sin(a)-.10)*k,(x+.19*math.cos(a)+.10)*k,(y+.19*math.sin(a)+.10)*k],fill=(150,36,70,255))
                d.ellipse([(x-.07)*k,(y-.07)*k,(x+.07)*k,(y+.07)*k],fill=(210,150,60,255))
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');q=noise(w,h,30,seed);q2=noise(w,h,130,seed+1);th=.94+.06*np.sin(y*K*2.1);rgb=a[...,:3]*(.80+.22*q+.16*q2)[...,None]*th[...,None];save(rgb,a[...,3]/255*.98,name)
def _trail(name,W,H,draw,seed,sh=.34):
    """왼쪽에서 오른쪽으로 유품 쪽을 향해 이어지는 자취 + 얇은 그림자"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);draw(d,k,r);w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');m=a[...,3]/255;s=np.roll(np.roll(m,3,0),2,1)*(1-m);n=noise(w,h,16,seed);rgb=a[...,:3]*(.88+.2*n)[...,None];rgb=np.where((m<.02)[...,None],np.array((8,7,10)),rgb);save(rgb,np.maximum(m,s*sh),name)
def threadtrail(W=6.4,H=1.8):
    def f(d,k,r):
        P=[(x,H/2+.18+.34*math.sin(x*1.35)+.12*math.sin(x*3.4+1)) for x in np.linspace(.15,W-.15,180)];P=P[:110]+[(P[110][0]+.36*math.sin(t),P[110][1]-.36+.36*math.cos(t)) for t in np.linspace(0,6.283,46)]+P[110:]
        d.line([(x*k,y*k) for x,y in P],fill=(142,34,36,255),width=int(.058*k),joint='curve');d.line([((x-.008)*k,(y-.012)*k) for x,y in P],fill=(188,66,60,255),width=int(.018*k),joint='curve')
    _trail('threadtrail',W,H,f,3)
def _star(d,k,x,y,r,c,a): d.polygon([((x+(r if i%2==0 else r*.46)*math.sin(i*math.pi/5+a))*k,(y-(r if i%2==0 else r*.46)*math.cos(i*math.pi/5+a))*k) for i in range(10)],fill=c)
def startrail(W=6.4,H=1.8):
    def f(d,k,r):
        for i in range(17): x=.3+i*(W-.6)/16+r.uniform(-.1,.1);y=H/2+r.uniform(-.55,.55);q=r.uniform(.12,.19);a=r.uniform(-.6,.6);c=((206,160,62,255),(150,120,58,255),(120,112,104,255))[i%3];_star(d,k,x,y,q*1.16,(232,222,196,255),a);_star(d,k,x,y,q,c,a)
    _trail('startrail',W,H,f,4)
def fibretrail(W=6.4,H=1.8):
    def f(d,k,r):
        for i in range(13):
            x=.4+i*(W-.8)/12;y=H/2+r.uniform(-.5,.5);a=r.uniform(-.7,.7);l=r.uniform(.24,.46);w=r.uniform(.10,.18);P=[(-l/2,-w/2),(l*.1,-w*.6),(l/2,-w*.3),(l*.42,w*.2),(l*.5,w*.5),(-l*.1,w*.42),(-l/2,w*.55),(-l*.38,0)];c,s=math.cos(a),math.sin(a);Q=[((x+p*c-q*s)*k,(y+p*s+q*c)*k) for p,q in P];d.polygon(Q,fill=(17,15,19,255),outline=(92,86,98,255))
            for t in range(3): u=(t-1)*w*.3;d.line([((x+l*.45*c-u*s)*k,(y+l*.45*s+u*c)*k),((x+(l*.45+.13)*c-(u+.03)*s)*k,(y+(l*.45+.13)*s+(u+.03)*c)*k)],fill=(150,144,140,255),width=int(.014*k))
    _trail('fibretrail',W,H,f,5)
def papertrail(W=6.4,H=1.8):
    def f(d,k,r):
        F=ImageFont.truetype(FONT,int(.30*k));w=.44;c=lambda x:H/2+.24*math.sin(x*1.1+.4);X=np.linspace(.1,W-.1,80);d.polygon([(x*k,(c(x)-w/2)*k) for x in X]+[(x*k,(c(x)+w/2+.02*math.sin(x*40))*k) for x in X[::-1]],fill=(204,196,176,255))
        [d.line([(x*k,(c(x)+q*(w/2-.03))*k) for x in X],fill=(150,142,126,255),width=int(.014*k)) for q in(-1,1)]
        for i in range(15): x=.38+i*.40;d.text((x*k,c(x)*k),str(r.randint(1,10)) if i%5 else '+',font=F,fill=(160,40,34,255) if i%5==0 else (46,42,46,255),anchor='mm')
    _trail('papertrail',W,H,f,6)
def winetrail(W=6.4,H=1.8,seed=7):
    """엎지른 술: 유리잔 쪽으로 갈수록 넓게 고인다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,40,seed);n2=noise(w,h,14,seed+1);t=x/W;R=.10+.50*t**1.4;c=H/2+.18*np.sin(x*1.5);rr=np.clip((x-(W-1.1))/1.0,0,1);dd=(R*np.sqrt(1-rr**2)-np.abs(y-c)+(n-.5)*.42*(1-.6*rr))*np.clip(x/.35,0,1)-.02;m=np.clip(dd/.022,0,1);rim=np.clip(1-np.abs(dd-.035)/.035,0,1);gl=np.clip(1-np.abs(dd-.11-.04*n2)/.018,0,1)*np.clip((c-y)*5,0,1);rgb=np.array((66,14,24))*(.8+.4*n2)[...,None]*(1-.35*rim)[...,None]+gl[...,None]*np.array((130,110,120));save(rgb,m*.88,'winetrail')
def pilltrail(W=6.4,H=1.8):
    def f(d,k,r):
        for i in range(15):
            x=.35+i*(W-.7)/14;y=H/2+r.uniform(-.55,.55)
            if i%3==0: d.ellipse([(x-.12)*k,(y-.12)*k,(x+.12)*k,(y+.12)*k],fill=(196,192,180,255),outline=(120,116,108,255),width=int(.012*k));d.line([((x-.08)*k,y*k),((x+.08)*k,y*k)],fill=(140,136,126,255),width=int(.016*k))
            else:
                a=r.uniform(0,3.1);c,s=math.cos(a),math.sin(a);l=.13;w=int(.150*k)
                for q,col in((-1,(158,42,38,255)),(1,(202,196,180,255))): d.line([(x*k,y*k),((x+q*l*c)*k,(y+q*l*s)*k)],fill=col,width=w);d.ellipse([(x+q*l*c)*k-w/2,(y+q*l*s)*k-w/2,(x+q*l*c)*k+w/2,(y+q*l*s)*k+w/2],fill=col)
    _trail('pilltrail',W,H,f,8)
def myshadow(W=6.4,H=2.6,name='myshadow'):
    """발밑으로 되돌아온 시꺼먼 그림자: 의자에 앉은 내 모습이 길게 눕는다"""
    im,d,k=_aa(W,H);c=(5,5,8,255);y=H/2;E=lambda x0,y0,x1,y1:d.ellipse([x0*k,y0*k,x1*k,y1*k],fill=c)
    d.polygon([(p*k,q*k) for p,q in((.15,y-.28),(1.9,y-.40),(3.4,y-.52),(4.35,y-.62),(4.62,y-.30),(4.62,y+.30),(4.35,y+.62),(3.4,y+.52),(1.9,y+.40),(.15,y+.28))],fill=c);E(4.45,y-.42,5.75,y+.42);d.polygon([(p*k,q*k) for p,q in((5.3,y-.36),(6.05,y-.03),(5.3,y+.36))],fill=c)
    for q in(-1,1): d.line([(4.2*k,(y+q*.5)*k),(3.2*k,(y+q*.98)*k),(2.2*k,(y+q*.70)*k)],fill=c,width=int(.26*k),joint='curve');E(2.05,y+q*.70-.15,2.4,y+q*.70+.15)
    w,h,x,_=_grid(W,H);im=im.filter(ImageFilter.GaussianBlur(k*.045));a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;save(np.zeros((h,w,3),'f4')+np.array((6,5,9)),a*(.80-.34*x/W),name)
def swordcut(W=5.2,H=2.0,name='swordcut',seed=3):
    """헛벤 칼자국: 양 끝이 가늘어지는 깊은 금, 위쪽 모서리만 빛을 받는다"""
    im,d,k=_aa(W,H)
    for (a,b),(p,q),s in(((.2,.42),(4.9,1.10),.052),((.9,1.62),(4.2,.86),.040)):
        N=60;T=np.linspace(0,1,N);w=s*np.sin(np.pi*T)**.6;X=a+(p-a)*T;Y=b+(q-b)*T+.10*np.sin(np.pi*T);d.polygon([(x*k,(y-v-.018)*k) for x,y,v in zip(X,Y,w)]+[(x*k,(y+v)*k) for x,y,v in list(zip(X,Y,w))[::-1]],fill=(150,150,162,255));d.polygon([(x*k,(y-v)*k) for x,y,v in zip(X,Y,w)]+[(x*k,(y+v)*k) for x,y,v in list(zip(X,Y,w))[::-1]],fill=(9,8,12,255))
    _out(im,W,H,name,seed)
def jseal(W=2.2,H=2.2,name='jseal'):
    """손바닥의 J: 어둠 속에서 희미하게 맥동하는 인장의 빛"""
    im,d,k=_aa(W,H);c=W/2;g=(238,196,112,255);[d.ellipse([(c-R)*k,(c-R)*k,(c+R)*k,(c+R)*k],outline=g,width=int(v*k)) for R,v in((.82,.040),(.72,.016))];t=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(t).text((c*k,c*k),'J',font=ImageFont.truetype(FONT,int(1.05*k)),fill=g,anchor='mm',stroke_width=int(.03*k),stroke_fill=g);im.alpha_composite(t.rotate(45,resample=Image.BICUBIC));w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;b=np.asarray(im.filter(ImageFilter.GaussianBlur(k*.10)).resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;r=np.hypot(x-c,y-c);f=np.clip((1.08-r)/.2,0,1);save(np.zeros((h,w,3),'f4')+np.array((236,190,104)),np.clip(a*.62+b*.55,0,.80)*f,name)
ALL=[feastrug,threadtrail,startrail,fibretrail,papertrail,winetrail,pilltrail,myshadow,swordcut,jseal]
if __name__=='__main__':
    import sys;A=sys.argv[1:]
    for f in ALL:
        if not A or f.__name__ in A: f()
