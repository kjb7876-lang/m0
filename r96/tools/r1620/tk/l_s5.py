# S-05 장(지현과 군인, 1930년대 경성) 바닥·벽: 술집 · 눈 오는 전찻길 · 군 사무실 · 눈 내리는 골목 · 불타는 관사 · 불탄 거리
from l_s6 import *
from l_s6b import mixm
from l_re import even
def snowlay(s,seed,lo,hi,c=0xb9c3cf,amt=.92,dh=.02,f0=5):
    """쌓인 눈: 결이 고운 덩어리로 덮고 가장자리만 옅어진다"""
    f=.62*fbm(f0,seed,5)+.38*fbm(f0*4,seed+1,4);w=np.clip((f-lo)/(hi-lo),0,1);w=w*w*(3-2*w);mixm(s,w*amt,c);s.h+=(dh*w).astype(np.float32);s.c*=(1-.10*w*fbm(60,seed+2,3))[...,None];return w
# 1 술집 ---
def herring(seed,mean):
    """술집 바닥: 닳아 어두운 청어 뼈 무늬 널, 구둣발에 벗겨진 길과 술 자국"""
    s=Surf(0x3a2c24,seed);r=s.rs;w=T/12;pal=(0x6a4c38,0x5f4432,0x745541,0x553c2d)
    for a in range(-6,18):
        for b in range(-6,18):
            k=(a-b)%6
            if k==0: q=(a*w,b*w,a*w+3*w,b*w+w)
            elif k==5: q=(a*w,b*w,a*w+w,b*w+3*w)
            else: continue
            s.box(q[0]+.007,q[1]+.007,q[2]-.007,q[3]-.007,rgb(pal[r.randint(4)])*r.uniform(.9,1.1),.012,.008)
    s.tone(.84+.30*fbm(26,seed+3,4,(1,1)));f=np.clip((fbm(3,seed+4,4)-.5)/.2,0,1);mixm(s,f*.22,0x8a6f58);scuff(s,18,seed+5,0x2a1e18,(.2,.7),.010,.45)
    for _ in range(4): x,y=r.uniform(.6,T-.6),r.uniform(.6,T-.6);q=r.uniform(.09,.13);s.line([(x+q*math.cos(t),y+q*math.sin(t)) for t in np.linspace(.4,6.0,26)],.014,0x241a15,0,.55)
    s.dirt(.28,2.4,3,0x1a1310,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def barwall(seed,mean):
    """술집 벽: 허리까지 올라온 검붉은 나무 널, 그 위로 담배 연기에 전 무늬 벽지와 얇은 놋쇠 띠"""
    s=Surf(0x6c6152,seed,wall=True);r=s.rs;s.tone(.86+.24*fbm(24,seed,4))
    for i in range(12):
        for j in range(8):
            x,y=(i+.5)*T/12,1.86+(j+(i%2)*.5)*.40
            if y<T-.3: [s.line([(x+.0,y-.10),(x+.055*k,y),(x,y+.10)],.013,0x867a66,0,.55) for k in(-1,1)]
    s.box(0,0,T,1.56,0x4a3026,.06,.04);n=6
    for i in range(n): x=i*T/n;s.box(x+.06,.34,x+T/n-.06,1.34,0x3c261e,-.030,.030);s.box(x+.13,.42,x+T/n-.13,1.26,0x553629,.022,.030)
    s.box(0,1.50,T,1.64,0x5b3b2c,.085,.03);s.box(0,1.66,T,1.69,0x9b7c45,.07,.01);s.box(0,0,T,.24,0x2f1f19,.085,.03);s.box(0,T-.22,T,T,0x3b281f,.07,.04)
    for x in(.9,2.6,3.9): s.stain(x,3.7,.16,0x4a4033,.40,seed+int(x*9))
    s.dirt(.26,2.4,3,0x1d1612,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 2 계급장의 거리 ---
def tramstone(seed,mean):
    """전찻길 옆 보도: 작은 네모 돌을 부채꼴 없이 줄 맞춰 깔고, 틈마다 눈이 다져졌다"""
    s=Surf(0x3b4046,seed);s.grid(T/12,T/9,pal=(0x666b70,0x5c6166,0x70757a,0x575b61),gap=.030,dh=.020,bevel=.022,var=.12,off=.5);s.tone(.84+.28*fbm(30,seed+2,4))
    w=snowlay(s,seed+7,.26,.64,0xb3bec9,.86,.020,6);scuff(s,14,seed+4,0x565f6a,(.3,.9),.03,.35);s.dirt(.16,2.4,3,0x20242a,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def shoprow(seed,mean):
    """거리의 상점 벽: 붉은 벽돌 아랫단, 그 위 비늘판 나무벽, 판마다 얹힌 눈"""
    s=Surf(0x4b3f38,seed,wall=True);r=s.rs;rows=5;h=1.5/rows
    for j in range(rows):
        for i in range(-1,8): x=(i+(j%2)*.5)*T/7;a,b=max(0,x+.012),min(T,x+T/7-.012);(s.box(a,j*h+.012,b,(j+1)*h-.012,rgb((0x7a4a3c,0x6c4136,0x845244,0x633c33)[r.randint(4)])*r.uniform(.9,1.08),.030,.018) if b-a>.05 else None)
    s.box(0,1.50,T,1.62,0x6f6a64,.075,.03);k=8;H=(T-1.62-.2)/k
    for j in range(k): y=1.62+j*H;yy,xx=YX();m=((yy>=y)&(yy<y+H)).astype(np.float32);s.c=s.c*(1-m[...,None])+rgb((0x6a5a4c,0x62534a,0x70604f)[j%3])*m[...,None];s.h+=(m*(.06-.045*(yy-y)/H)).astype(np.float32);s.line([(0,y+.012),(T,y+.012)],.022,0x2c241f,-.01,.8);s.line([(0,y+.045),(T,y+.045)],.026,0xaeb8c4,.012,.34)
    s.tone(.84+.30*fbm(70,seed+3,4,(1,.25)));s.box(0,T-.2,T,T,0x43372f,.08,.03);s.line([(0,1.645),(T,1.645)],.05,0xb4bec9,.02,.75);s.line([(0,.03),(T,.03)],.10,0xb4bec9,.03,.8)
    s.dirt(.26,2.3,3,0x1f1b19,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 3 사무실 ---
def oilplank(seed,mean):
    """군 사무실 바닥: 기름 먹인 긴 마루, 의자 바퀴와 군홧발이 낸 길, 먹물 몇 점"""
    s=Surf(0x2b231e,seed)
    s.boards(T/9,(0x62503f,0x574638,0x6c5846),axis='y',gap=.020,ends=(1.5,2.25),dh=.014,grain=.24,var=.10);r=s.rs;f=np.clip((fbm(3,seed+2,4)-.48)/.2,0,1);mixm(s,f*.20,0x857160);scuff(s,26,seed+5,0x241c17,(.3,1.1),.014,.42)
    for _ in range(5): x,y=r.uniform(.4,T-.4),r.uniform(.4,T-.4);[s.disc(x+r.uniform(-.09,.09),y+r.uniform(-.09,.09),r.uniform(.008,.030),0x12131a,0,.002,.85) for _ in range(5)]
    s.dirt(.26,2.4,3,0x181310,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def govwall(seed,mean):
    """관청 벽: 아래는 때 탄 짙은 풀빛 칠, 위는 누렇게 뜬 회벽, 사이의 나무 띠와 못 자국"""
    s=Surf(0x9a9484,seed,wall=True);r=s.rs;s.tone(.86+.24*fbm(16,seed,5));s.cracks(3,seed+1,.012,1.3,0x5f5a50);s.box(0,0,T,1.62,0x46534a,.035,.03);yy,xx=YX();m=(yy<1.62).astype(np.float32);s.c*=(1-m*.22*fbm(14,seed+4,4))[...,None]
    s.box(0,1.58,T,1.74,0x4c392c,.075,.03);s.box(0,0,T,.26,0x3a2c23,.075,.03);s.box(0,T-.2,T,T,0x4c392c,.06,.03)
    for i in range(3): x=(i+.5)*T/3;s.box(x-.55,2.4,x+.55,3.5,0xaaa494,.004,.01,.45);s.disc(x,3.62,.022,0x2c2723,.01,.01)
    for x in(.7,2.1,3.6): s.stain(x,4.0,.14,0x6f6650,.34,seed+int(x*9))
    for _ in range(12): x,y=r.uniform(.1,T-.1),r.uniform(.3,1.5);s.line([(x,y),(x+r.uniform(-.1,.1),y+r.uniform(.05,.2))],.014,0x7d8778,-.004,.6)
    s.dirt(.24,2.4,3,0x22211c,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
# 4 눈 내리는 골목 ---
def snowlane(seed,mean):
    """골목에 쌓인 눈: 다져진 길과 바퀴 자국 두 줄, 드문드문 드러난 언 땅"""
    s=Surf(0x9aa7b5,seed);s.tone(.90+.18*fbm(15,seed,6));f=fbm(13,seed+1,5);g=np.clip((f-.64)/.20,0,1);mixm(s,g*.34,0x5f646c);s.h+=(.03*fbm(10,seed+2,5)-.018*g).astype(np.float32);yy,xx=YX()
    for x in(1.35,3.05): d=np.abs(xx-x-.05*np.sin(yy*2*math.pi/T*2));b=np.clip((.11-d)/.05,0,1)*(.45+.55*fbm(9,seed+3,3));mixm(s,b*.42,0x6d7988);s.h-=(.018*b).astype(np.float32);e=np.exp(-((d-.15)/.035)**2);mixm(s,e*.28,0xc3ccd6)
    r=s.rs
    for _ in range(60): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);s.disc(x,y,r.uniform(.012,.035),0xc9d2db,.012,.012,.7)
    s.dirt(.18,2.4,3,0x4a5563,lo=.5,hi=.95);return s.finish(mean=mean,ao=.7)
def stonewall(seed,mean):
    """골목 담: 막돌을 진흙에 물려 쌓은 돌담, 위에 얹은 기와와 눈, 스며 언 물"""
    s=Surf(0x5f584f,seed,wall=True);r=s.rs;s.tone(.82+.30*fbm(40,seed,4));y=.22;j=0
    while y<2.55:
        h=min(r.uniform(.30,.42),2.62-y);x=-r.uniform(0,.4)
        while x<T:
            w=r.uniform(.38,.80);a,b=x+.018,x+w-.018
            if b>.08 and a<T-.08:
                c=rgb((0x7f7b75,0x6e6a66,0x8b867e,0x625f5c)[r.randint(4)])*r.uniform(.88,1.1);e=lambda v,k:math.copysign(abs(v)**k,v);P=[(np.clip((a+b)/2+(b-a)/2*(1-.07*r.rand())*e(math.cos(t),.42),0,T),y+h/2+(h/2-.016)*(1-.10*r.rand())*e(math.sin(t),.42)) for t in np.linspace(0,6.283,19)[:-1]];s.add(s.mask(P),c,r.uniform(.05,.09),.05,1)
            x+=w
        y+=h;j+=1
    Y0=2.62;s.box(0,Y0,T,Y0+.12,0x564c42,.10,.03);n=9
    for i in range(n): x=(i+.5)*T/n;s.box(x-T/n/2+.01,Y0+.12,x+T/n/2-.01,Y0+.56,0x3e444c,.09,.05);s.disc(x,Y0+.19,.085,0x59616b,.05,.03);s.line([(x,Y0+.26),(x,Y0+.54)],.10,0x4d555f,.04,1,.03)
    s.box(0,Y0+.54,T,T,0xaeb9c6,.13,.07);[s.disc(x,Y0+.53,r.uniform(.06,.13),0xaeb9c6,.03,.04) for x in np.arange(.1,T,.23)];[s.line([(x,Y0),(x+.01,Y0-r.uniform(.12,.34))],.026,0x9fb2c4,.03,.75) for x in(.4,.9,1.7,2.3,3.1,3.8,4.2)]
    s.line([(0,.05),(T,.05)],.16,0xaeb9c6,.05,.9);s.dirt(.24,2.3,3,0x23221f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
# 5 불타는 관사 ---
def charplank(seed,mean):
    """타들어 가는 마루: 비늘처럼 갈라진 숯 널, 틈새에 남은 불씨, 덜 탄 자리의 붉은 나뭇결"""
    s=Surf(0x1a1513,seed);s.boards(T/8,(0x4c3a30,0x433228,0x55413a),axis='x',gap=.024,ends=(1.5,2.6),dh=.016,grain=.26,var=.12);f=fbm(9,seed+1,5);ch=np.clip((f-.42)/.34,0,1);mixm(s,ch*.80,0x262120);r=s.rs;yy,xx=YX()
    cr=np.clip(np.abs(((yy*T*2.1)%1)-.5)*2-.80+.25*fbm(40,seed+2,3),0,1)*ch;s.c*=(1-.55*np.clip(cr*3,0,1))[...,None];sm=np.clip((.055-np.abs(((yy*8/T+.5)%1)-.5))/.03,0,1);e=np.clip((fbm(14,seed+3,4)-.57)/.07,0,1)*sm*ch;mixm(s,e*.95,0xb2421a);mixm(s,np.clip(e*2-1.0,0,1),0xe88a3c)
    a=np.clip((fbm(12,seed+6,5)-.56)/.16,0,1);mixm(s,a*.16,0x6a6562);s.dirt(.24,2.4,3,0x0c0a0a,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def charroom(seed,mean):
    """불타는 방의 벽: 벽지가 말려 올라가고 욋가지가 드러났다. 아래에서 위로 번진 그을음과 불씨 테"""
    s=Surf(0x857866,seed,wall=True);r=s.rs;s.tone(.86+.22*fbm(20,seed,4))
    for i in range(9): x=(i+.5)*T/9;s.line([(x,1.4),(x,T)],.030,0x74685a,0,.5)
    s.box(0,0,T,1.30,0x4b3528,.055,.03);[s.box(i*T/6+.07,.30,(i+1)*T/6-.07,1.12,0x3d2a20,-.022,.03) for i in range(6)];s.box(0,1.26,T,1.40,0x5a4030,.08,.03)
    yy,xx=YX();b=fbm(4,seed+2,5)+.42*np.exp(-((xx-1.4)/.7)**2)+.36*np.exp(-((xx-3.6)/.6)**2)-.10;hole=np.clip((b-.60)/.02,0,1)*(yy>.4);la=((yy*11)%1<.62);col=np.where(la[...,None],rgb(0x3a2c24),rgb(0x15110f));s.c=s.c*(1-hole[...,None])+col*hole[...,None];s.h-=(.05*hole*(1-.5*la)).astype(np.float32)
    rim=np.exp(-((b-.592)/.012)**2)*(yy>.4);mixm(s,np.clip(rim,0,1)*.9,0xb4481c);char=np.clip((b-.44)/.15,0,1)*(1-hole)*(yy>.2);mixm(s,char*.78,0x1d1816);soot=np.clip((yy/T-.45)/.6+.35*(fbm(5,seed+5,4)-.5),0,1);mixm(s,soot*.62,0x15120f)
    s.box(0,0,T,.20,0x241b16,.08,.03);s.box(0,T-.22,T,T,0x1d1714,.07,.03);s.dirt(.22,2.4,3,0x0d0b0a,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
# 6 불탄 거리 ---
def cinder(seed,mean):
    """잿더미가 된 거리: 보도 돌 위로 내려앉은 재, 깨진 기와와 숯 부스러기"""
    s=Surf(0x2d2c2d,seed);s.grid(T/9,T/9,pal=(0x565351,0x4c4a49,0x5f5b58),gap=.034,dh=.018,bevel=.022,var=.12,off=.5,crack=3);s.tone(.82+.30*fbm(26,seed+2,4));f=fbm(12,seed+3,5);w=np.clip((f-.42)/.26,0,1)*.58;mixm(s,w,0x85817e);s.h+=(.018*w).astype(np.float32)
    so=np.clip((fbm(10,seed+7,4)-.56)/.16,0,1);mixm(s,so*.48,0x232122);r=s.rs
    for _ in range(110): x,y,q=r.uniform(.1,T-.1),r.uniform(.1,T-.1),r.uniform(.018,.055);a=r.uniform(0,3.1);s.add(s.mask([(x+q*math.cos(a+t)*(1.6 if k%2==0 else .8),y+q*math.sin(a+t)) for k,t in enumerate((0,1.3,3.1,4.4))]),rgb((0x1c1a1a,0x2a2624,0x6b6764)[r.randint(3)]),.018,.010,.95)
    s.dirt(.22,2.4,3,0x161415,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def charbrick(seed,mean):
    """타고 남은 벽: 그을린 벽돌, 떨어져 나간 회벽, 위로 갈수록 검은 불길 자국"""
    s=Surf(0x3d3632,seed,wall=True);r=s.rs;n=13;h=T/n
    for j in range(n):
        for i in range(-1,8): x=(i+(j%2)*.5)*T/7;a,b=max(0,x+.013),min(T,x+T/7-.013);(s.box(a,j*h+.013,b,(j+1)*h-.013,rgb((0x6e4a3e,0x614137,0x775245,0x553a32)[r.randint(4)])*r.uniform(.84,1.08),r.uniform(.022,.04),.02) if b-a>.05 else None)
    pl=np.clip((fbm(3,seed+2,5)-.55)/.02,0,1);mixm(s,pl,0x837a70);s.h+=(.035*pl).astype(np.float32);yy,xx=YX();so=np.clip(.10+.95*yy/T+.7*(fbm(4,seed+4,4,(1,.4))-.55),0,1);mixm(s,so*.72,0x191615);s.tone(.86+.26*fbm(50,seed+5,3))
    for _ in range(4): x,y=r.uniform(.4,T-.5),r.uniform(.8,T-1);s.box(x,y,x+T/7-.02,y+h-.02,0x100e0e,-.07,.02)
    s.box(0,0,T,.24,0x4d4a47,.06,.04);s.line([(0,.27),(T,.27)],.08,0x807b78,.03,.6);s.dirt(.24,2.3,3,0x12100f,lo=.46,hi=.92);return s.finish(mean=mean,ao=.85)
def E(o,k=1.):
    """가까운 얼룩까지 고르게: 넓게 한 번, 여덟 칸 크기로 한 번 더 밝기를 나눠 준다"""
    o=even(o,k);n=o.shape[0];b=cv2.GaussianBlur(np.tile(o.mean(-1),(3,3)),(0,0),n/24)[n:2*n,n:2*n];return np.clip(o*(1+.85*(b.mean()/b-1))[...,None],0,1)
LOOKS={'trambar':lambda:(E(herring(501,86),1.),barwall(502,96)),'tramstreet':lambda:(E(tramstone(511,112),1.),shoprow(512,108)),'govoffice':lambda:(E(oilplank(521,92),1.),govwall(522,112)),
 'snowalley':lambda:(E(snowlane(531,136),1.),stonewall(532,114)),'burnhouse':lambda:(E(charplank(541,86),1.),charroom(542,88)),'cinderstreet':lambda:(E(cinder(551,98),1.),charbrick(552,86))}
if __name__=='__main__':
    want=sys.argv[1:] or list(LOOKS)
    for k in want:
        try: look(k,*LOOKS[k]());print(k,'ok',flush=True)
        except Exception as e: import traceback;traceback.print_exc()
