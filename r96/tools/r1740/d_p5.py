# 5부 바닥 그림(투명 판): 세 시간의 눈금판, 최초명령 회로, 검은 모래, 모래 수로, 모래 소용돌이, 명령 영역, 신경, 의식 고리, 금 간 바닥, 회랑 융단, 창빛, 숫자판, 시곗바늘, 금빛 모래, 비석 봉인
from d_p6 import *
BRS,BRD,NV,IV,AM,CY,INK=0xb8954f,0x6d5628,0x32466e,0xcfc5a8,0xe8ab4c,0x79c3f0,0x131218
def clockring(p,r,n=60,col=BRS,w=.010,l=(.030,.055),major=5,back=INK):
    p.ring(r,w*3.2,back,.9);p.ring(r,w,col)
    for i in range(n):a=2*math.pi*i/n;q=l[1] if i%major==0 else l[0];p.line([pol(r,a),pol(r-q,a)],w*(2.0 if i%major==0 else 1.1),col)
def cmdtext(p,r,seed,col,w=.022,dens=.80,a0=0,a1=6.2832,back=INK):
    """둥글게 적힌 명령문: 길고 짧은 토막"""
    rs=np.random.RandomState(seed);a=a0
    if back is not None:p.ring(r,w*2.1,back,.85,a0,a1)
    while a<a1-.03:
        l=min(rs.uniform(.035,.13)/max(.3,r)*.8,a1-a);
        if rs.rand()<dens:p.line([pol(r,t) for t in np.linspace(a,a+l*.80,6)],w,col)
        a+=l
def sandtex(p,seed,c0=0x14121a,c1=0x322d3c,fl=0xe0b050,nf=200,wave=16):
    g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);n=cv2.resize(fbm(4,seed,5),(p.K,p.K));f=cv2.resize(fbm(200,seed+4,2),(p.K,p.K));w=.5+.5*np.sin((x*.8+y*.6)*wave*3.1+n*13);k=np.clip(.30+.42*w+.40*(f-.5)+.30*(n-.5),0,1)[...,None];return rgb(c0)*(1-k)+rgb(c1)*k
def sand(name,seed,r=.70,sy=.72,gold=0,n=768):
    """바람에 쓸려 와 앉은 모래: 가장자리가 풀린 덩이와 물결, 섞인 빛 알갱이"""
    p=Pad(N=n,seed=seed);rs=p.rs;g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);a0=rs.uniform(0,3.14);u=x*math.cos(a0)+y*math.sin(a0);v=-x*math.sin(a0)+y*math.cos(a0);q=np.hypot(u/r,v/(r*sy));N1=cv2.resize(fbm(3.2,seed+1,6),(p.K,p.K));N2=cv2.resize(fbm(14,seed+2,4,(3,1)),(p.K,p.K));d=q+(N1-.5)*1.05+(N2-.5)*.22
    p.a=np.clip((1.02-d)/.30,0,1)**.85*np.clip((.99-np.maximum(np.abs(x),np.abs(y)))/.10,0,1);p.c=(sandtex(p,seed,0x7a5a26,0xc79d54,0xffe0a0,0,13) if gold else sandtex(p,seed)).astype(np.float32);e=np.clip(1-np.abs(d-.80)/.10,0,1)[...,None]*.35;p.c=p.c*(1-e)+rgb(0xe2bd78 if gold else 0x4a4458)*e
    for _ in range(150):
        t,rr=rs.uniform(0,6.28),rs.uniform(0,r)**1.0;X,Y=rr*math.cos(t),rr*math.sin(t);i,j=int((Y*.5+.5)*p.K),int((X*.5+.5)*p.K)
        if p.a[i,j]>.75:circ(p,X,Y,rs.uniform(.0028,.0065),0xfff0c4 if gold else 0xe2b25a,rs.uniform(.5,1),8)
    p.save(name,.96,84)
def swirl(name,seed,c0=0x0b0a0e,c1=0x3b3546,arm=0xe0ad54,deep=0x030304):
    """구덩이 속: 아래로 빨려 드는 모래 소용돌이(바깥은 물결, 가운데는 어둠)"""
    p=Pad(N=768,seed=seed);g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);r=np.hypot(x,y)+1e-4;a=np.arctan2(y,x);n=cv2.resize(fbm(5,seed,5),(p.K,p.K));f=cv2.resize(fbm(160,seed+3,2),(p.K,p.K));w=.5+.5*np.sin(a*5+9*np.log(r+.06)*1.7+n*3.2);w2=.5+.5*np.sin(a*13+22*np.log(r+.06)+n*5);k=np.clip((.15+.60*w+.22*w2+.28*(f-.5))*np.clip((r-.06)/.75,0,1)**.7,0,1)[...,None];p.c=(rgb(c0)*(1-k)+rgb(c1)*k).astype(np.float32);z=np.clip((.30-r)/.22,0,1)[...,None];p.c=p.c*(1-z)+rgb(deep)*z;p.a[:]=1;rs=p.rs
    for i in range(3):
        a0=2*math.pi*i/3+rs.uniform(-.3,.3);R=np.linspace(.96,.16,40);P=[pol(q,a0-1.55*math.log(q+.06)*1.15) for q in R];p.line(P,.010,arm,.65,.7)
        for _ in range(26):q=rs.uniform(.18,.94);X,Y=pol(q,a0-1.55*math.log(q+.06)*1.15+rs.uniform(-.13,.13));circ(p,X,Y,rs.uniform(.004,.009),arm,rs.uniform(.5,1),8)
    p.save(name,1.0,84)
def dial3():
    """세 시간의 눈금판(지름 12칸): 바깥 크로노스(고른 눈금), 가운데 카이로스(한 틈만 벌어진 고리), 안쪽 아이온(감기는 나선)"""
    p=Pad(seed=81);p.fill([pol(.965,t) for t in np.linspace(0,6.2832,120,endpoint=False)],0x8f866f,.55);clockring(p,.945,60,BRS,.0075,(.030,.060));p.ring(.80,.030,INK,.9);p.ring(.80,.013,BRS)
    for i in range(12):a=i*math.pi/6;p.text(('Ⅻ Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ Ⅵ Ⅶ Ⅷ Ⅸ Ⅹ Ⅺ').split()[i] if 0 else str(i or 12),*pol(.868,a-math.pi*.75),.080,0x2a2620,1,45,1.75)
    p.fill([pol(.775,t) for t in np.linspace(0,6.2832,110,endpoint=False)],NV,.92);cmdtext(p,.715,5,IV,.012,.8,back=None);p.ring(.655,.012,BRS)
    g=-math.pi/4;p.line([pol(.56,t) for t in np.linspace(g+.30,g+2*math.pi-.30,110)],.072,INK);p.line([pol(.56,t) for t in np.linspace(g+.31,g+2*math.pi-.31,110)],.044,AM);p.fill([pol(.47,g-.055),pol(.655,g),pol(.47,g+.055),pol(.40,g)],0xffe2a0)
    p.ring(.44,.012,BRS);p.line([pol(.030+.375*(t/18.85),t) for t in np.linspace(0,18.85,220)],.026,INK);p.line([pol(.030+.375*(t/18.85),t) for t in np.linspace(0,18.85,220)],.013,0x9fc0e6)
    p.wear(.22,.24,9,.02);p.save('p5-dial',.97)
def core():
    """최초명령 회로(지름 13칸): 상아빛 바닥에 새긴 남빛 고리와 놋쇠 회로, 바깥을 두른 명령문"""
    p=Pad(seed=82);p.ring(.94,.050,INK,.9);p.ring(.94,.030,NV);cmdtext(p,.94,6,IV,.012,.85,back=None);p.ring(.86,.010,BRS);p.ring(.52,.044,INK,.9);p.ring(.52,.026,NV);p.ring(.44,.009,BRS)
    for i in range(12):
        a=i*math.pi/6;q=.5*math.pi/12
        P=[pol(.545,a),pol(.64,a),pol(.70,a+(.14 if i%2 else -.14)),pol(.835,a+(.14 if i%2 else -.14))];p.line(P,.030,INK,.85);p.line(P,.014,BRS);circ(p,*P[-1],.022,INK);circ(p,*P[-1],.014,AM if i%3==0 else BRS);circ(p,*P[1],.012,BRS)
    p.fill([pol(.42,t) for t in np.linspace(0,6.2832,90,endpoint=False)],NV,.90);p.ring(.33,.012,AM,1,.35,2.0);p.ring(.33,.012,AM,1,2.45,4.1);p.ring(.33,.012,AM,1,4.55,6.2);cmdtext(p,.255,9,IV,.010,.8,back=None);p.ring(.18,.010,BRS)
    p.wear(.24,.24,11,.02);p.save('p5-core',.96)
def zone(name,col,seed,sym):
    """수문장의 명령 영역(지름 9칸): 켜지고 꺼지는 눈금과 금지 표지"""
    p=Pad(N=768,seed=seed);p.ring(.93,.042,INK,.85);p.ring(.93,.020,col);cmdtext(p,.83,seed,col,.026,.82)
    for i in range(36):
        a=i*math.pi/18
        if i%9<6:p.line([pol(.735,a),pol(.775,a)],.022,col,.95)
    p.ring(.44,.030,INK,.85);p.ring(.44,.014,col)
    # 가운데 그림은 반 바퀴 돌려도 같다(길 안내 화살표로 읽히지 않게): 멈춤 = 일직선으로 멎은 두 바늘, 기다림 = 선 모래시계, 흐름 = 누운 모래시계
    q=lambda x,y,t:(x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t));A=math.pi/4
    if sym=='stop':
        for r in(0,math.pi):
            t=A+r;P=[(.05,-.018),(.17,-.034),(.20,0),(.17,.034),(.05,.018)];p.line([q(.0,0,t),q(.33,0,t)],.040,INK,.9);p.line([q(.0,0,t),q(.33,0,t)],.018,col);p.fill([q(x*1.35,y*1.35,t) for x,y in P],col)
        circ(p,0,0,.060,INK);circ(p,0,0,.042,col);circ(p,0,0,.016,INK)
    else:
        t=A if sym=='wait' else -A
        for r in(0,math.pi):
            p.fill([q(x,y,t+r) for x,y in((.02,0),(.27,-.17),(.27,.17))],INK,.9);p.fill([q(x,y,t+r) for x,y in((.05,0),(.245,-.130),(.245,.130))],col);p.fill([q(x,y,t+r) for x,y in((.11,-.030),(.205,-.082),(.205,.082),(.11,.030))],INK,.55);p.line([q(.29,-.20,t+r),q(.29,.20,t+r)],.034,INK,.9);p.line([q(.29,-.20,t+r),q(.29,.20,t+r)],.018,col)
    p.wear(.34,.28,seed+3,.02);p.save(name,.92)
def melt(name,seed=7):
    """네모 그림의 바깥을 물 고인 자리처럼 울퉁불퉁한 둥근 테로 푼다"""
    im=np.asarray(Image.open(OUT+name+'.webp').convert('RGBA')).astype(np.float32)/255;K=im.shape[0];q=np.linspace(-1,1,K,dtype=np.float32);X,Y=np.meshgrid(q,q);t=np.arctan2(Y,X);r=np.hypot(X,Y);rs=np.random.RandomState(seed);e=.86+sum(rs.uniform(.012,.035)*np.sin(k*t+rs.uniform(0,6.28)) for k in(2,3,5,7,11));a=np.clip((e-r)/.10,0,1);im[...,3]*=a*a*(3-2*a)
    Image.fromarray((im*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=86,method=6)
def nerve():
    """직결된 신경(지름 13칸): 세포체에서 뻗은 돌기, 한 가닥만 끊겨 있다"""
    p=Pad(seed=84);rs=p.rs;D,F,L=0x100d1a,0x6d5f94,CY
    def d(x,y,a,l,w,lv=0,cut=0):
        P=[(x,y)];n=12
        for i in range(n):a+=rs.uniform(-.17,.17);x+=l/n*math.cos(a);y+=l/n*math.sin(a);P.append((x,y))
        Q=P[:6]+P[9:] if cut else P
        for seg in((P[:6],P[8:]) if cut else (P,)):p.line(seg,w*1.7,D,.92,.5);p.line(seg,w,F,1,.5);p.line(seg,max(.004,w*.26),L if lv<2 else 0x8f86b8,.95,.4)
        if lv<2:
            for q,s_ in((6,1),(9,-1),(11,1)):
                if cut and q==6:continue
                d(*P[q],a+s_*rs.uniform(.5,.95),l*rs.uniform(.42,.58),w*.50,lv+1)
    for k in range(9):d(0,0,2*math.pi*k/9+rs.uniform(-.12,.12),rs.uniform(.50,.58),.046,0,k==2)
    circ(p,0,0,.165,D);circ(p,0,0,.140,F);circ(p,0,0,.075,0x2a2742);circ(p,0,0,.034,L);p.a*=np.clip((.99-np.hypot(*np.meshgrid(np.linspace(-1,1,p.K,dtype=np.float32),np.linspace(-1,1,p.K,dtype=np.float32))))/.08,0,1);p.save('p5-nerve',.95)
def rite():
    """붕괴 의식의 바닥(지름 13칸): 여섯 명령 고리가 하나로 맞물리고 가운데로 모래 물길이 든다"""
    p=Pad(seed=85);G=0xc08a3a;p.ring(.95,.046,INK,.92);p.ring(.95,.024,G);cmdtext(p,.875,8,AM,.020,.86)
    for i in range(6):
        a=i*math.pi/3;x,y=pol(.53,a);P=[(x+.265*math.cos(t),y+.265*math.sin(t)) for t in np.linspace(0,6.2832,70)];p.line(P,.050,INK,.92);p.line(P,.028,G if i%2 else 0x8a6a34);p.line(P,.008,0xffd890,.9);circ(p,x,y,.075,INK,.9);circ(p,x,y,.052,0x2c2733);p.line([(x-.026,y),(x+.026,y)],.012,AM) if i%2 else p.line([(x,y-.026),(x,y+.026)],.012,AM)
        b=a+math.pi/6;L=[pol(q,b+.10*math.sin(q*9)) for q in np.linspace(.84,.22,16)];p.line(L,.042,INK,.92);p.line(L,.020,0x3b3546)
    p.ring(.20,.034,INK,.95);p.ring(.20,.016,G);circ(p,0,0,.125,INK);p.wear(.26,.24,13,.02);p.save('p5-rite',.96)
def fissure(name,seed,col=AM):
    """무너져 가는 바닥: 가운데서 뻗은 금, 틈으로 새는 빛, 떨어져 나간 조각"""
    p=Pad(N=768,seed=seed);rs=p.rs
    def w(a,l,wd,x=0,y=0,lv=0):
        P=[(x,y)];t=0
        while t<l:s_=rs.uniform(.05,.10);a+=rs.uniform(-.5,.5);x+=s_*math.cos(a);y+=s_*math.sin(a);t+=s_;P.append((x,y))
        p.line(P,wd,0x0b090c,.95,.85);p.line(P,wd*.36,col,.95,.9)
        if lv<2 and len(P)>5:
            for q in(2,4):w(a+rs.choice([-1,1])*rs.uniform(.6,1.1),l*.45,wd*.5,*P[q],lv+1)
    for k in range(6):w(2*math.pi*k/6+rs.uniform(-.3,.3),rs.uniform(.55,.80),.060)
    for k in range(10):
        t,r=rs.uniform(0,6.28),rs.uniform(.06,.55);x,y=pol(r,t);q=rs.uniform(.03,.07);p.fill([(x+q*rs.uniform(.6,1.1)*math.cos(b),y+q*rs.uniform(.6,1.1)*math.sin(b)) for b in np.linspace(0,6.28,6)[:-1]],0x0b090c,.9)
    p.save(name,.95)
def tomb():
    """묘지의 봉인(지름 9칸): 기억을 지우라는 명령, 끊긴 사슬 한 줄"""
    p=Pad(N=768,seed=87);B=0x8fb8e6;p.ring(.93,.040,INK,.85);p.ring(.93,.017,B);cmdtext(p,.81,14,B,.024,.8)
    for a0 in(.3,1.87,3.44,5.01):
        n=7
        for i in range(n):
            if a0>5 and i in(3,):continue
            r=.24+.50*i/(n-1);x,y=pol(r,a0);c,s_=math.cos(a0),math.sin(a0);E=[(x+.050*math.cos(t)*c-.026*math.sin(t)*s_*(1 if i%2 else .4),y+.050*math.cos(t)*s_+.026*math.sin(t)*c*(1 if i%2 else .4)) for t in np.linspace(0,6.2832,24)];p.line(E,.026,INK,.9);p.line(E,.013,0x9a9ca6)
    p.ring(.20,.034,INK,.9);p.ring(.20,.016,B);p.line([(0,-.10),(0,.10)],.026,B);p.wear(.38,.30,15,.02);p.save('p5-tomb',.90)
class Band:
    """가로로 되풀이되는 띠. W×H(점), 좌표도 점"""
    def __init__(b,W,H,seed=1): b.W,b.H=W,H;b.c=np.zeros((H*2,W*6,3),np.float32);b.a=np.zeros((H*2,W*6),np.float32);b.rs=np.random.RandomState(seed)
    def lay(b,m,col,al): m=m.astype(np.float32)/255*al;b.c=b.c*(1-m[...,None])+rgb(col)*m[...,None];b.a=np.maximum(b.a,m)
    def fill(b,P,col,al=1.0):
        m=np.zeros((b.H*2,b.W*6),np.uint8);[cv2.fillPoly(m,[np.round((np.float32(P)+[k*b.W,0])*2*16).astype(np.int32)],255,cv2.LINE_AA,4) for k in(0,1,2)];b.lay(m,col,al)
    def line(b,P,w,col,al=1.0):
        m=np.zeros((b.H*2,b.W*6),np.uint8);[cv2.polylines(m,[np.round((np.float32(P)+[k*b.W,0])*2*16).astype(np.int32)],False,255,max(1,int(w*2)),cv2.LINE_AA,4) for k in(0,1,2)];b.lay(m,col,al)
    def save(b,name,al=.96,q=86):
        o=np.dstack([b.c,b.a*al])[:,b.W*2:b.W*4];p=o.copy();p[...,:3]*=p[...,3:];r=cv2.resize(p,(b.W,b.H),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0);Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=q,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
def per(W,H,sx,sy,seed,o=4):
    """가로로 이어지는 얼룩"""
    rs=np.random.RandomState(seed);r=np.zeros((H,W),np.float32);a=1;t=0
    for i in range(o):
        gx,gy=max(2,int(sx*2**i)),max(2,int(sy*2**i));g=rs.rand(gy+3,gx).astype(np.float32);g=np.concatenate([g,g[:,:3]],1);xs=(np.arange(W)/W*gx).astype(np.float32);ys=(np.arange(H)/H*gy).astype(np.float32);r+=a*cv2.remap(g,np.tile(xs,(H,1)),np.tile(ys[:,None],(1,W)),cv2.INTER_LINEAR);t+=a;a*=.55
    return r/t
def chan():
    """모래 수로(4칸마다, 폭 1.6칸): 돌홈 속을 흐르는 검은 모래와 섞인 빛"""
    b=Band(512,205,5);W,H=512,205;b.fill([(-9,H*.05),(W+9,H*.05),(W+9,H*.95),(-9,H*.95)],0x0d0c11)
    for y in(.05,.86):
        for i in range(4):x=i*W/4;b.fill([(x+3,H*y),(x+W/4-3,H*y),(x+W/4-3,H*(y+.09)),(x+3,H*(y+.09))],(0x6a6d7b,0x5d606e,0x656876,0x585b69)[i])
    n=per(W*2,H*2,4,2,3);f=per(W*2,H*2,120,60,4,2);yy=np.linspace(0,1,H*2,dtype=np.float32)[:,None];xx=np.arange(W*2)/(W*2)*2*math.pi;w=.5+.5*np.sin(xx[None,:]*3+yy*26+n*9);k=np.clip(.18+.50*w+.36*(f-.5),0,1)[...,None];s_=np.tile((rgb(0x15131b)*(1-k)+rgb(0x443d52)*k),(1,3,1));m=(np.clip((yy-.155)/.03,0,1)*np.clip((.845-yy)/.03,0,1))[...,None];b.c=(b.c*(1-m)+s_*m).astype(np.float32)
    for _ in range(46):x,y=b.rs.uniform(0,W),b.rs.uniform(H*.2,H*.8);l=b.rs.uniform(3,15);b.line([(x,y),(x+l,y+b.rs.uniform(-1,1))],b.rs.uniform(1.6,3.0),0xe4b05a,b.rs.uniform(.5,1))
    b.save('p5-chan')
def cmdline():
    """명령줄(4칸마다, 폭 .9칸)"""
    b=Band(512,116,6);W,H=512,116;b.fill([(-9,H*.08),(W+9,H*.08),(W+9,H*.92),(-9,H*.92)],0x111015,.80)
    for y in(.12,.88):b.line([(-9,H*y),(W+9,H*y)],4,0xa8803a)
    x=6
    while x<W-20:l=b.rs.uniform(14,58);l=min(l,W-8-x);b.fill([(x,H*.36),(x+l,H*.36),(x+l,H*.64),(x,H*.64)],0xf0b654 if b.rs.rand()<.8 else 0xd0503a);x+=l+13
    b.save('p5-cmd')
def runner():
    """봉인 회랑의 융단(3칸마다, 폭 2.4칸): 깊은 청록 바탕, 멎은 시계 무늬"""
    b=Band(480,384,7);W,H=480,384;b.fill([(-9,H*.03),(W+9,H*.03),(W+9,H*.97),(-9,H*.97)],0x14201f);b.fill([(-9,H*.045),(W+9,H*.045),(W+9,H*.955),(-9,H*.955)],0x2f5a56)
    for y in(.11,.89):b.line([(-9,H*y),(W+9,H*y)],9,0xb8954f)
    for y in(.155,.845):b.line([(-9,H*y),(W+9,H*y)],3,0xb8954f,.8)
    for i in range(8):
        x=(i+.5)*W/8
        for y in(.075,.925):b.fill([(x-9,H*y),(x,H*y-7),(x+9,H*y),(x,H*y+7)],0xb8954f,.9)
    for cx,R,c in((W*.25,82,0x3f7069),(W*.75,82,0x3f7069)):
        E=lambda r,n=44:[(cx+r*math.cos(t),H/2+r*math.sin(t)) for t in np.linspace(0,6.2832,n)];b.fill(E(R),0x1c302e);b.fill(E(R-7),c);b.line(E(R-16),3,0xb8954f)
        for k in range(12):a=k*math.pi/6;b.line([(cx+(R-20)*math.cos(a),H/2+(R-20)*math.sin(a)),(cx+(R-32)*math.cos(a),H/2+(R-32)*math.sin(a))],4 if k%3 else 7,0xd9c08a)
        b.line([(cx,H/2),(cx-30,H/2-30)],7,0xd9c08a);b.line([(cx,H/2),(cx+38,H/2-14)],5,0xd9c08a)
    n=np.tile(per(W*2,H*2,60,60,8,3),(1,3));b.c*=(.84+.32*n)[...,None];b.save('p5-rug',.97)
def winlight():
    """멎은 오후 햇빛: 창살 그림자(폭 2.2칸, 길이 4칸)"""
    p=Pad(N=512,seed=90);P=pol;A=[(-.62,.95),(.62,.95),(.62,-.40)]+[(.62*math.cos(t),-.40-.52*math.sin(t)) for t in np.linspace(0,math.pi,16)]+[(-.62,-.40)];p.fill(A,0xffd89a,1)
    m=np.ones((p.K,p.K),np.float32);q=np.zeros((p.K,p.K),np.uint8)
    for x in(-.21,.21):cv2.line(q,tuple(int(v) for v in p.px([(x,-1)])[0]),tuple(int(v) for v in p.px([(x,1)])[0]),255,int(.05*p.K/2),cv2.LINE_AA,4)
    for y in(-.42,.02,.46):cv2.line(q,tuple(int(v) for v in p.px([(-1,y)])[0]),tuple(int(v) for v in p.px([(1,y)])[0]),255,int(.034*p.K/2),cv2.LINE_AA,4)
    y=np.linspace(-1,1,p.K,dtype=np.float32)[:,None];p.a=cv2.GaussianBlur(p.a*(1-q.astype(np.float32)/255*.82),(0,0),p.K*.008)*np.clip((1.0-y)/1.5,.0,1)**.7;p.save('p5-sun',.9,84)
def numerals():
    """바닥 숫자판 한 장(4×3칸): Ⅰ~Ⅻ"""
    p=Pad(N=1024,seed=91);R='XII I II III IIII V VI VII VIII IX X XI'.split();rs=p.rs
    for i,q in enumerate(R):
        cx=-1+(i%4+.5)*.5;cy=-1+(i//4+.5)*2/3;w={'I':.040,'V':.120,'X':.120};L=sum(w[c] for c in q)+.018*(len(q)-1);k=min(1.25,.40/L);x=cx-L*k/2;h=.215
        for c in q:
            z=w[c]*k;W=.034
            def st(P,wd):p.line(P,wd+.022,INK,.92);p.line(P,wd,BRS)
            if c=='I':st([(x+z/2,cy-h),(x+z/2,cy+h)],W)
            if c=='V':st([(x+.012,cy-h),(x+z/2,cy+h)],W);st([(x+z-.012,cy-h),(x+z/2,cy+h)],W*.6)
            if c=='X':st([(x+.012,cy-h),(x+z-.012,cy+h)],W);st([(x+z-.012,cy-h),(x+.012,cy+h)],W*.6)
            x+=z+.018*k
        for s_ in(-1,1):p.line([(cx-L*k/2-.012,cy+s_*h),(cx+L*k/2+.012,cy+s_*h)],.044,INK,.92);p.line([(cx-L*k/2,cy+s_*h),(cx+L*k/2,cy+s_*h)],.022,BRS)
    p.wear(.30,.26,16,0);p.save('p5-num',.95)
def hand(name,w,tip,seed):
    """시곗바늘(가로로 눕힌 그림: 길이 = 폭 전체, 세로 = 길이의 1/4)"""
    p=Pad(N=1024,seed=seed);f=lambda x,y:(x,y);P=[(-.96,-w*.45),(-.96,w*.45),(-.2,w*.7),(.34,w*.9),(.46,w*2.0),(.66,w*2.1),(.78,w*.9),(.97,0),(.78,-w*.9),(.66,-w*2.1),(.46,-w*2.0),(.34,-w*.9),(-.2,-w*.7)];p.fill([(x,y*1.0+(.012 if y>0 else -.012)*2) for x,y in P],INK,.95);p.fill(P,0x8a6d38);p.fill([(-.90,-w*.16),(.30,-w*.30),(.30,w*.30),(-.90,w*.16)],0x2b2530);p.fill([(.44,0),(.56,w*1.25),(.70,0),(.56,-w*1.25)],0x2b2530);[p.line([(x,-w*.45),(x+.03,w*.45)],.008,0xc9a860) for x in np.linspace(-.8,.2,9)];p.wear(.20,.22,seed,0)
    o=np.dstack([p.c,p.a*.97]);h=p.K//4;o=o[p.K//2-h//2:p.K//2+h//2];q=o.copy();q[...,:3]*=q[...,3:];r=cv2.resize(q,(1024,256),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0);Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=86,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
ALL=dict(swg=lambda:swirl('p5-swirl-g',163,0x5c4018,0xc49a52,0xffe8ae,0x2a1c0a),dial=dial3,core=core,sa=lambda:sand('p5-sand-a',101),sb=lambda:sand('p5-sand-b',118,.74,.60),sc=lambda:sand('p5-sand-c',131,.66,.86),ga=lambda:sand('p5-gold-a',141,.72,.70,1),gb=lambda:sand('p5-gold-b',152,.70,.84,1),swirl=lambda:swirl('p5-swirl',161),za=lambda:zone('p5-zone-a',0xb8945a,171,'stop'),zb=lambda:zone('p5-zone-b',0x86a0b4,175,'wait'),zc=lambda:zone('p5-zone-c',0x9c7460,179,'go'),nerve=nerve,rite=rite,fa=lambda:fissure('p5-fis-a',181),fb=lambda:fissure('p5-fis-b',187),tomb=tomb,chan=chan,cmd=cmdline,rug=runner,sun=winlight,num=numerals,hh=lambda:hand('p5-hand-h',.11,0,191),hm=lambda:hand('p5-hand-m',.075,0,193),soma=lambda:(swirl('p5-abyss',165,0x0a0912,0x2d2848,CY,0x040308),melt('p5-abyss')))
if __name__=='__main__':
    for n in([a for a in sys.argv[1:] if a!='-s'] or ([] if '-s' in sys.argv else ALL)):ALL[n]()
    if '-s' in sys.argv:
        L='p5-dial p5-core p5-zone-a p5-zone-b p5-zone-c p5-nerve p5-rite p5-fis-a p5-fis-b p5-tomb p5-sand-a p5-sand-b p5-sand-c p5-gold-a p5-gold-b p5-swirl p5-abyss p5-chan p5-cmd p5-rug p5-sun p5-num p5-hand-h p5-hand-m'.split();o=Image.new('RGB',(6*330,5*330),(104,106,108))
        for i,n in enumerate(L):
            if os.path.exists(OUT+n+'.webp'):m=Image.open(OUT+n+'.webp').convert('RGBA');m.thumbnail((324,324),Image.LANCZOS);o.paste(m,((i%6)*330,(i//6)*330),m)
        o.save('/tmp/w/r17/sheets/d_p5.jpg',quality=88)
