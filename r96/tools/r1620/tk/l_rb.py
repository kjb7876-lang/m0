# R-02 장(두 의자와 세 컵) 바닥·벽 아홉 벌: 대합실 · 성문 앞(유화) · 시멘트 복도 · 화형식당 · 7층 복도 · 거울의 식탁 · 역 앞 광장 · 그림 속 성길 · 호텔과 골목
from l_s2 import *
def strokes(s,n,pal,L,W,seed,ang=lambda x,y,r:r.uniform(0,3.1),dh=.010,mix=.55,var=.10):
    """유화 붓자국: 짧고 두꺼운 물감 줄을 겹쳐 얹는다"""
    r=np.random.RandomState(seed)
    for _ in range(n):
        x,y=r.uniform(0,T),r.uniform(0,T);a=ang(x,y,r);l=r.uniform(*L);w=r.uniform(*W);c=np.clip(rgb(pal[r.randint(len(pal))])*r.uniform(1-var,1+var),0,1);b=r.uniform(-.25,.25);P=[(x+math.cos(a+b*t)*l*(t-.5),y+math.sin(a+b*t)*l*(t-.5)) for t in np.linspace(0,1,7)]
        s.line(P,w,c,r.uniform(.3,1)*dh,mix);k=r.uniform(-.3,.3);s.line([(p[0]+k*w*math.sin(a),p[1]-k*w*math.cos(a)) for p in P],w*.14,np.clip(c*1.16,0,1),dh*.5,mix*.6)
# 1 대합실 ---
def waitfloor(seed,mean):
    """대합실 바닥: 바싹 마른 상앗빛 자기 타일, 사이사이 옥빛 작은 네모. 줄눈은 때로 메워졌다"""
    s=Surf(0x4d4f47,seed);n=9;w=T/n;r=s.rs;s.grid(w,pal=(0x9b9883,0x94917c,0xa3a08c),gap=.022,dh=.010,bevel=.012,var=.06,crack=.03)
    for i in range(n+1):
        for j in range(n+1):
            if (i+j)%2==0: q=.092;s.add(s.mask([(i*w-q,j*w),(i*w,j*w-q),(i*w+q,j*w),(i*w,j*w+q)]),rgb(0x3c665c)*r.uniform(.9,1.08),.006,.010)
    s.tone(.86+.24*fbm(14,seed+1,4));scuff(s,26,seed+2,0x45463c,(.15,.7),.011,.4);s.cracks(4,seed+3,.012,1.5,0x34352e);s.dirt(.26,2.4,3,0x2c2d26,lo=.46,hi=.92);return s.finish(mean=mean,ao=.55)
def subway(seed,mean):
    """대합실 벽: 흰 유약 벽돌 타일을 엇갈려 붙이고, 허리에 옥빛 두 줄. 떨어진 타일 자리와 물때"""
    s=Surf(0x5e6460,seed,wall=True);r=s.rs;h=T/18;w=T/8
    for j in range(18):
        for i in range(-1,9):
            x=i*w+(w/2 if j%2 else 0);c=(0x9fa8a0,0x98a199,0xa8b0a7)[r.randint(3)]
            if r.uniform()<.018: s.box(x+.01,j*h+.01,x+w-.01,(j+1)*h-.01,0x57544a,-.012,.01);continue
            if j in(5,6): c=0x2f6358 if j==5 else 0x3d7568
            s.box(max(0,x+.012),j*h+.011,min(T,x+w-.012),(j+1)*h-.011,rgb(c)*r.uniform(.94,1.06),.022,.020)
    s.box(0,0,T,h*.9,0x33423e,.045,.02);drips(s,((.6,.09,2.9,1.9),(1.7,.13,2.95,1.4),(3.3,.10,2.8,2.1),(4.1,.07,2.6,1.2)),seed,0x584a34,.50);s.tone(.90+.16*fbm(10,seed+4,4));s.dirt(.22,2.4,3,0x2c2f2a,lo=.48,hi=.94);return s.finish(mean=mean,ao=.7)
# 2 성문 앞 ---
def paintstone(seed,mean):
    """성문 앞 바닥: 유화로 그린 넓은 돌길. 돌마다 두꺼운 붓자국, 틈은 짙은 풀빛"""
    s=Surf(0x3b3a2c,seed);strokes(s,520,(0x45432f,0x38392b,0x504a34),(.1,.35),(.04,.09),seed+9,mix=.7);r=s.rs;pal=(0x8a7a60,0x7b705c,0x988468,0x6f6a5c,0x83735c);y=0;j=0;H=(.62,.78,.70,.66,.86,.88)
    for h in H:
        x=-(j%2)*.38;k=0
        while x<T:
            w=(.92,1.14,.78,1.02,.86)[(j*2+k)%5];g=.045;q=[(x+g+r.uniform(0,.05),y+g+r.uniform(0,.04)),(x+w*.5,y+g+r.uniform(-.01,.03)),(x+w-g-r.uniform(0,.05),y+g+r.uniform(0,.04)),(x+w-g,y+h*.5),(x+w-g-r.uniform(0,.05),y+h-g-r.uniform(0,.04)),(x+w*.5,y+h-g+r.uniform(-.03,.01)),(x+g+r.uniform(0,.05),y+h-g-r.uniform(0,.04)),(x+g,y+h*.5)]
            c=rgb(pal[r.randint(5)])*r.uniform(.92,1.08);s.add(s.mask(q),c,.028,.05);a0=r.uniform(-.5,.5)
            for _ in range(13): px,py=x+r.uniform(.14,w-.14),y+r.uniform(.12,h-.12);l=r.uniform(.12,.34);s.line([(max(x+.08,px-l/2*math.cos(a0)),py-l/2*math.sin(a0)),(min(x+w-.08,px+l/2*math.cos(a0)),py+l/2*math.sin(a0))],r.uniform(.04,.08),np.clip(c*r.uniform(.84,1.2),0,1),.006,.6)
            x+=w;k+=1
        y+=h;j+=1
    s.tone(.88+.20*fbm(5,seed+1,4));s.dirt(.18,2.4,3,0x2b2620,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def paintwall(seed,mean):
    """성벽: 큰 돌을 유화로 쌓아 올렸다. 물감이 마르지 않아 군데군데 흘러내린다"""
    s=Surf(0x3f382f,seed,wall=True);r=s.rs;pal=(0x857866,0x776c5d,0x93846d,0x6d675e);H=(.62,.50,.58,.52,.60,.54,.58,.56);y=0
    for j,h in enumerate(H):
        x=-(j%2)*.46;k=0
        while x<T:
            w=(1.02,.84,1.18,.92)[(j+k)%4];c=rgb(pal[r.randint(4)])*r.uniform(.92,1.08);s.box(max(0,x+.022),y+.022,min(T,x+w-.022),y+h-.022,c,.050,.045);a0=r.uniform(-.7,.7)
            for _ in range(10): px,py=x+r.uniform(.15,w-.15),y+r.uniform(.1,h-.1);l=r.uniform(.12,.32);s.line([(px-l/2,py-l/2*math.sin(a0)),(px+l/2,py+l/2*math.sin(a0))],r.uniform(.04,.09),np.clip(c*r.uniform(.84,1.18),0,1),.008,.55)
            x+=w;k+=1
        y+=h
    drips(s,((.7,.05,2.9,1.6),(1.5,.04,2.7,1.0),(2.6,.06,2.95,2.0),(3.7,.045,2.8,1.3)),seed,0x2d2430,.62);drips(s,((2.1,.045,2.9,1.2),(4.1,.04,2.6,1.5)),seed+2,0x6a2a26,.50);s.dirt(.2,2.4,3,0x26211c,lo=.48,hi=.94);return s.finish(mean=mean,ao=.9)
# 3 시멘트 복도 ---
def rawcement(seed,mean):
    """시멘트 복도 바닥: 흙손이 반원으로 지나간 자국, 줄눈 하나 없이 갈라지고 물감이 튄 맨바닥"""
    s=Surf(0x7a7a75,seed);s.tone(.86+.24*fbm(7,seed,5));r=s.rs
    for _ in range(54):
        x,y=r.uniform(0,T),r.uniform(0,T);R=r.uniform(.35,.9);a=r.uniform(0,6.28);[s.line([(x+(R+q*.05)*math.cos(t),y+(R+q*.05)*math.sin(t)) for t in np.linspace(a,a+1.5,12)],.016,0x90908a if q%2 else 0x65655f,.002,.22) for q in range(4)]
    for _ in range(160): x,y=r.uniform(.03,T-.03),r.uniform(.03,T-.03);s.disc(x,y,r.uniform(.006,.022),0x5b5b56,-.008,.006,.7)
    for _ in range(34): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);s.disc(x,y,r.uniform(.012,.034),(0x8a5a38,0x4a3a46,0x9a7a4a)[r.randint(3)],.003,.004,.55,ry=r.uniform(.010,.03))
    s.cracks(6,seed+3,.016,1.8,0x3f3f3b);w=np.clip((fbm(3,seed+5,5)-.58)/.12,0,1);mixm(s,w*.36,0x4d5152);s.dirt(.22,2.4,3,0x2b2b28,lo=.48,hi=.93);return s.finish(mean=mean,ao=.6)
def aptcement(seed,mean):
    """아파트 복도 벽: 거친 시멘트 벽에 허리 아래만 풀빛 칠, 군데군데 부풀어 벗겨졌다"""
    s=Surf(0x8d8c86,seed,wall=True);yy,xx=YW();s.tone(.84+.24*fbm(12,seed,5));s.h+=(.014*fbm(70,seed+1,3)).astype(np.float32);H=1.18;f=fbm(7,seed+4,5);m=((yy<H)&(f<.74)).astype(np.float32);mixm(s,m*.90,0x566055);s.h+=(.012*m).astype(np.float32);s.box(0,H-.02,T,H+.035,0x3c443c,.012,.004,.85);s.box(0,0,T,.16,0x3a3a36,.05,.02)
    drips(s,((.9,.16,2.95,2.5),(2.4,.10,2.9,1.5),(3.7,.18,2.95,2.2)),seed,0x4e4f4c,.52);s.cracks(5,seed+3,.016,1.7,0x474641);chips(s,24,(.1,.2,T-.1,1.1),0x8d8c86,seed+6,(.03,.09));s.dirt(.24,2.4,3,0x2a2a26,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 4 화형식당 ---
def hexkitchen(seed,mean):
    """화형식당 바닥: 상앗빛 육각 타일에 검붉은 꽃점. 재와 그을음이 줄눈에 앉았다"""
    s=Surf(0x4a4540,seed);r=s.rs;R=T/18/math.sqrt(3)*1.0;w=T/18;h=T/16*1.0
    for j in range(17):
        for i in range(19):
            x=i*w+(w/2 if j%2 else 0);y=j*h;c=0x97907f if not((i+(j//2))%3==0 and j%2==0) else (0x5c2f2c if (i//3+j//2)%2 else 0x35322f);q=[(x+w*.5/math.cos(math.pi/6)*.93*math.cos(math.pi/6+k*math.pi/3),y+h*.62*.96*math.sin(math.pi/6+k*math.pi/3)) for k in range(6)];s.add(s.mask(q),rgb(c)*r.uniform(.91,1.08),.010,.014)
    s.tone(.84+.26*fbm(9,seed+1,5));k=np.clip((fbm(4,seed+6,5)-.60)/.12,0,1);mixm(s,k*.40,0x2a2624);scuff(s,18,seed+2,0x34302b,(.15,.6),.012,.4);s.dirt(.28,2.4,3,0x25211e,lo=.45,hi=.92);return s.finish(mean=mean,ao=.6)
def tavernwall(seed,mean):
    """화형식당 벽: 아래는 술집의 검붉은 나무 판, 위는 그을린 황토 회벽, 경계에 접시 턱"""
    s=Surf(0x9a8662,seed,wall=True);yy,xx=YW();s.tone(.84+.24*fbm(8,seed,5));H=1.46;s.box(0,0,T,H,0x4a2a22,.02,.01);g=fbm(7,seed+1,5,(1,9));m=(yy<H).astype(np.float32);s.c*=(1-m*(.34*g))[...,None];n=5
    for i in range(n):
        x=i*T/n;s.box(x+.07,.26,x+T/n-.07,1.24,0x54312a,.035,.03);s.box(x+.15,.36,x+T/n-.15,1.14,0x48281f,-.022,.02)
    s.box(0,H-.04,T,H+.10,0x5d382c,.085,.025);s.box(0,H+.10,T,H+.13,0x2e1a15,.02,.01);s.box(0,0,T,.20,0x301b17,.055,.02);s.tone(1-.42*np.clip((yy-2.0)/1.1,0,1)*(.55+.45*fbm(6,seed+3,4)));s.cracks(4,seed+3,.014,1.3,0x5b4b34,area=(0,1.7,T,3.2));s.dirt(.2,2.4,3,0x211712,lo=.48,hi=.94);return s.finish(mean=mean,ao=.8)
# 5 7층 복도 ---
def soothcarpet(seed,mean):
    """7층 복도 양탄자: 짙은 풀빛 바탕에 금빛 마름꽃, 재가 내려앉고 군데군데 눌어붙었다"""
    s=Surf(0x33483f,seed);r=s.rs;s.c*=(.80+.36*fbm(230,seed+1,2))[...,None];n=4;w=T/n
    for i in range(-1,n+1):
        for j in range(-1,n+1):
            for ox,oy,c,k in((0,0,0x8c7440,1.0),(.5,.5,0x6a5a38,.72)):
                x,y=(i+ox)*w+w/2,(j+oy)*w+w/2
                for q in range(8): a=q*math.pi/4;R=w*(.27 if q%2==0 else .18)*k;s.add(s.mask([(x+R*.30*math.cos(a-.42),y+R*.30*math.sin(a-.42)),(x+R*.72*math.cos(a-.20),y+R*.72*math.sin(a-.20)),(x+R*math.cos(a),y+R*math.sin(a)),(x+R*.72*math.cos(a+.20),y+R*.72*math.sin(a+.20)),(x+R*.30*math.cos(a+.42),y+R*.30*math.sin(a+.42))]),c,.004,.006,.72)
                s.disc(x,y,w*.055*k,0x7a2f2a,.004,.006,.8)
    k=np.clip((fbm(4,seed+6,5)-.57)/.10,0,1);mixm(s,k*.62,0x1b1a18);s.h-=(.010*k).astype(np.float32);mixm(s,np.clip((fbm(30,seed+8,4)-.62)/.2,0,1)*.34,0x7d7a72);s.dirt(.2,2.4,3,0x141512,lo=.48,hi=.94);return s.finish(mean=mean,ao=.6)
def sootpaper(seed,mean):
    """7층 복도 벽: 호텔의 물푸레빛 벽지와 흰 징두리. 천장에서부터 검은 그을음이 내려앉고 이음매가 말려 일어났다"""
    s=Surf(0x7d8a76,seed,wall=True);yy,xx=YW();H=1.02;n=6;w=T/n
    for i in range(n):
        s.box(i*w-.004,H,i*w+.004,T,0x66725f,-.002,.003,.8)
        for j in range(8):
            x,y=i*w+w/2,1.30+j*.46+(.23 if i%2 else 0)
            for a in(-.7,0,.7): s.add(s.mask([(x,y-.08),(x+.10*math.sin(a)-.035,y+.04),(x+.17*math.sin(a),y+.15*math.cos(a)),(x+.10*math.sin(a)+.035,y+.04)]),0x93a088,.003,.004,.7)
    s.box(0,0,T,H,0xa09c8c,.02,.01);[(s.box(i*T/4+.08,.28,(i+1)*T/4-.08,.88,0xaca897,.022,.02),s.box(i*T/4+.15,.35,(i+1)*T/4-.15,.81,0x9b9786,-.016,.015)) for i in range(4)];s.box(0,H-.03,T,H+.09,0xb0ab99,.07,.02);s.box(0,0,T,.18,0x6d6a5e,.05,.02)
    k=np.clip((yy-1.35-.75*(fbm(5,seed+4,5)-.5)*2)/1.35,0,1);mixm(s,k*.90,0x171614);mixm(s,np.clip((fbm(6,seed+7,5)-.60)/.14,0,1)*.42,0x25221f);s.dirt(.2,2.4,3,0x1c1a17,lo=.48,hi=.94);return s.finish(mean=mean,ao=.7)
# 6 거울의 식탁 ---
def mirrorparquet(seed,mean):
    """거울의 식탁 바닥: 거울처럼 닦은 검붉은 마루. 마름모로 짠 판마다 가는 놋쇠 줄이 박혔다"""
    s=Surf(0x2a1a18,seed);r=s.rs;n=3;w=T/n;pal=(0x5a322a,0x4e2b25,0x673a2f,0x442520)
    for i in range(-1,n+1):
        for j in range(-1,n+1):
            for ox in(0,.5):
                cx,cy=(i+ox)*w+w/2,(j+ox)*w+w/2
                for q in range(4):
                    t0,t1=q/4,(q+1)/4;A=lambda t,b:(cx+w/2*((t+b)-1),cy+w/2*(t-b));g=.012;s.add(s.mask([A(t0+g,g),A(t1-g,g),A(t1-g,1-g),A(t0+g,1-g)] if ox==0 else [A(g,t0+g),A(1-g,t0+g),A(1-g,t1-g),A(g,t1-g)]),rgb(pal[r.randint(4)])*r.uniform(.92,1.08),.006,.006)
    s.tone(.86+.24*fbm(24,seed+3,4,(3,1)));k=np.clip((fbm(3,seed+5,4)-.5)/.3,0,1);mixm(s,k*.13,0x8b7f88);scuff(s,16,seed+2,0x1d1210,(.2,.8),.010,.4);s.dirt(.16,2.4,3,0x140c0b,lo=.5,hi=.95);return s.finish(mean=mean,ao=.45)
def glasspanel(seed,mean):
    """거울의 식탁 벽: 검자줏빛 판벽 사이에 흐린 거울 판을 끼웠다. 놋쇠 쫄대, 거울마다 은이 벗겨진 얼룩"""
    s=Surf(0x3d2630,seed,wall=True);yy,xx=YW();s.tone(.86+.22*fbm(9,seed,5));n=3;w=T/n
    for i in range(n):
        x=i*w;s.box(x+.22,.98,x+w-.22,2.84,0x8d7040,.040,.02);s.box(x+.29,1.05,x+w-.29,2.77,0x5b6872,-.030,.012);m=((xx>x+.29)&(xx<x+w-.29)&(yy>1.05)&(yy<2.77)).astype(np.float32);k=np.clip(((xx-x)*.9+(yy-1.05)*.55-.55)/.10,0,1)*np.clip((1.05-((xx-x)*.9+(yy-1.05)*.55-.0))/.10,0,1);mixm(s,m*k*.40,0x8896a0);mixm(s,m*np.clip((fbm(12,seed+i,4)-.62)/.10,0,1)*.62,0x2e2a30)
        s.box(x+.22,.26,x+w-.22,.86,0x4b2f39,.026,.03);s.box(x+.30,.34,x+w-.30,.78,0x3d2630,-.018,.02);s.box(x-.05,0,x+.05,T,0x2e1c25,.05,.02)
    s.box(0,.88,T,.96,0x8d7040,.05,.015);s.box(0,0,T,.18,0x24161d,.055,.02);s.dirt(.18,2.4,3,0x150e12,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
# 7 역 앞 광장 ---
def fansetts(seed,mean):
    """역 앞 광장: 부채꼴로 깐 작은 화강암 돌, 비에 씻긴 잿빛"""
    s=Surf(0x3e4144,seed);r=s.rs;W=T/2;pal=(0x7b7f82,0x6e7376,0x888b8c,0x757472);cov=np.zeros((S,S),np.float32)
    for row in range(-1,5):
        for col in range(-1,4):
            cx=col*W+(W/2 if row%2 else 0);cy=row*W/2+W/2
            for k in range(8):
                R0,R1=W*.7072*(k/8)+.02,W*.7072*((k+1)/8)-.012;m=max(1,int(R1*1.571/.24))
                for q in range(m):
                    a0,a1=-math.pi*.75+math.pi/2*q/m,-math.pi*.75+math.pi/2*(q+1)/m;e=.012/max(.1,R1);P=[(cx+R0*math.cos(a0+e),cy+W/4+R0*math.sin(a0+e)),(cx+R1*math.cos(a0+e),cy+W/4+R1*math.sin(a0+e)),(cx+R1*math.cos(a1-e),cy+W/4+R1*math.sin(a1-e)),(cx+R0*math.cos(a1-e),cy+W/4+R0*math.sin(a1-e))];M=s.mask(P);s.add(M,rgb(pal[r.randint(4)])*r.uniform(.88,1.10),.020,.030);y0,y1,x0,x1=M[1];cov[y0:y1,x0:x1]=np.maximum(cov[y0:y1,x0:x1],cv2.dilate(M[0],np.ones((13,13),np.uint8)))
    g=T/20   # 부채 사이에 남는 자리는 같은 돌을 작게 채운다
    for j in range(20):
        for i in range(-1,20):
            x=i*g+(g/2 if j%2 else 0);m,(y0,y1,x0,x1)=s.mask(s.rect(max(0,x+.012),j*g+.010,min(T,x+g-.012),(j+1)*g-.010));k=m*(1-cov[y0:y1,x0:x1])
            if k.sum()>.35*max(1,m.sum()): s.add((k,(y0,y1,x0,x1)),rgb(pal[r.randint(4)])*r.uniform(.84,1.0),.018,.025)
    s.tone(.86+.22*fbm(6,seed+1,5));w=np.clip((fbm(3,seed+5,5)-.62)/.10,0,1);mixm(s,w*.34,0x46525a);s.dirt(.24,2.4,3,0x24272a,lo=.46,hi=.92);return s.finish(mean=mean,ao=.9)
def stationbrick(seed,mean):
    """광장을 두른 역사 담: 붉은 벽돌에 흰 돌띠 두 줄, 밑동은 큰 화강암"""
    s=Surf(0x57504a,seed,wall=True);r=s.rs;n=30;h=T/n;w=T/11
    for j in range(n):
        for i in range(-1,12): x=i*w+(w/2 if j%2 else 0);s.box(max(0,x+.010),j*h+.009,min(T,x+w-.010),(j+1)*h-.009,rgb((0x7e4a3e,0x744339,0x8a5446,0x69403a)[r.randint(4)])*r.uniform(.9,1.08),.014,.010)
    for y in(1.62,2.50): s.box(0,y,T,y+.17,0x9d9a8d,.045,.02)
    for i in range(4): s.box(i*T/4+.012,0,(i+1)*T/4-.012,.66,rgb(0x7d7c76)*r.uniform(.94,1.06),.060,.035)
    drips(s,((.8,.12,2.5,1.4),(2.6,.10,1.62,1.0),(3.8,.14,2.5,1.7)),seed,0x37302b,.46);s.tone(.90+.16*fbm(8,seed+4,4));s.dirt(.24,2.4,3,0x25211e,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 8 그림 속 성길 ---
def paintearth(seed,mean):
    """성으로 가는 흙길: 황토와 올리브를 두껍게 찍어 바른 붓자국. 수레 자국은 물감이 밀린 골이다"""
    s=Surf(0x7a6a48,seed);strokes(s,1500,(0x8a7650,0x7d6a46,0x958058,0x6e6444,0x84703f),(.22,.60),(.05,.12),seed+1,ang=lambda x,y,r:.35*math.sin(x*1.4)+r.uniform(-.35,.35),dh=.012,mix=.62);f=fbm(4,seed+5,5);r=np.random.RandomState(seed+2)
    for _ in range(1500):
        x,y=r.uniform(0,T),r.uniform(0,T)
        if f[min(S-1,int(y*U)),min(S-1,int(x*U))]>.60: a=r.uniform(-2.2,-.9);l=r.uniform(.08,.22);s.line([(x,y),(x+l*math.cos(a),y+l*math.sin(a))],r.uniform(.03,.055),rgb((0x5d6640,0x4e5a3a,0x6f7547)[r.randint(3)]),.010,.75)
    s.tone(.90+.18*fbm(9,seed+7,4));s.dirt(.16,2.4,3,0x37301f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def paintparapet(seed,mean):
    """성길의 낮은 돌담: 유화로 쌓은 둥근 막돌, 위 턱은 넓은 덮개돌"""
    s=Surf(0x3c372c,seed,wall=True);r=s.rs;pal=(0x8b8068,0x7c745f,0x988b6e,0x6b675a)
    for j in range(13):
        x=-(j%2)*.17;y=j*T/13
        while x<T: w=r.uniform(.30,.54);c=rgb(pal[r.randint(4)])*r.uniform(.9,1.1);h=T/13;s.add(s.mask([(x+w/2+(w/2-.018)*math.copysign(abs(math.cos(t))**.7,math.cos(t)),y+h/2+(h/2-.014)*math.copysign(abs(math.sin(t))**.7,math.sin(t))) for t in np.arange(14)*.4488]),c,.050,.05);s.line([(x+w*.25,y+h*.62),(x+w*.7,y+h*.68)],.045,np.clip(c*1.14,0,1),.006,.5);x+=w
    s.box(0,1.16,T,1.42,0x988c72,.09,.03);[s.box(i*T/5-.008,1.16,i*T/5+.008,1.42,0x4a4436,-.03,.01) for i in range(5)];strokes(s,260,(0x8b8068,0x6b675a,0x5d6640),(.1,.3),(.03,.07),seed+3,mix=.35);s.dirt(.18,2.4,3,0x27231a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.9)
# 9 호텔과 골목 ---
def snowalley(seed,mean):
    """호위 길: 경성 골목의 다져진 눈. 밟힌 자리마다 네모난 박석이 드러나고 얼음이 끼었다"""
    s=Surf(0x3f434a,seed);r=s.rs;s.grid(T/7,pal=(0x6e7077,0x62656d,0x797a80),gap=.045,dh=.020,bevel=.030,var=.09);s.tone(.86+.20*fbm(40,seed+1,3));snowlay(s,seed+2,.30,.52,c=0x9aa6b6,amt=.88,dh=.026,f0=4);k=np.clip((fbm(5,seed+7,4)-.66)/.10,0,1);mixm(s,k*.36,0x6e8294);s.dirt(.14,2.4,3,0x272c34,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
def hotelskirt(seed,mean):
    """호위 길의 낮은 벽: 호텔 복도의 검붉은 징두리 판과 놋쇠 손잡이대. 위쪽은 눈이 얹혔다"""
    s=Surf(0x7a3a36,seed,wall=True);yy,xx=YW();s.c*=(.80+.24*fbm(7,seed+1,5,(1,8)))[...,None];n=5
    for i in range(n): x=i*T/n;s.box(x+.06,.24,x+T/n-.06,.98,0x86433c,.034,.03);s.box(x+.14,.33,x+T/n-.14,.89,0x6e322f,-.022,.02);s.disc(x+T/n/2,.61,.10,0x9a7640,.012,.02,.9);s.disc(x+T/n/2,.61,.05,0x6e322f,-.010,.01,.9)
    s.box(0,1.06,T,1.16,0x9a7640,.07,.03);s.box(0,1.28,T,T,0xa9b4c2,.05,.05);s.box(0,0,T,.18,0x3d1f1e,.055,.02);s.dirt(.18,2.4,3,0x20100f,lo=.5,hi=.95);return s.finish(mean=mean,ao=.8)
LOOKS={'rb_waithall':lambda:(E(waitfloor(901,108)),subway(902,122)),'rb_castle':lambda:(E(paintstone(911,102)),paintwall(912,104)),'rb_aptcement':lambda:(E(rawcement(921,104)),aptcement(922,110)),'rb_grillhall':lambda:(E(hexkitchen(931,104)),tavernwall(932,96)),
 'rb_hotelseven':lambda:(E(soothcarpet(941,82)),sootpaper(942,96)),'rb_mirrorhall':lambda:(E(mirrorparquet(951,80)),glasspanel(952,88)),'rb_stationsquare':lambda:(E(fansetts(961,100)),stationbrick(962,100)),'rb_paintroad':lambda:(E(paintearth(971,106)),paintparapet(972,106)),'rb_snowhotel':lambda:(E(snowalley(981,116)),hotelskirt(982,96))}
if __name__=='__main__':
    import multiprocessing as mp
    want=sys.argv[1:] or list(LOOKS)
    def job(k):
        try: look(k,*LOOKS[k]());print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
    with mp.get_context('fork').Pool(2) as p: p.map(job,want,1)
