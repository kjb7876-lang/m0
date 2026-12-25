# 1부 띠(가로로 되풀이, 2:1): 색유리 빛 길, 갈라진 차선, 흰 왕궁 깔개, 옥빛 안내선, 심전도 줄, 빨려 가는 돌조각, 채찍 자국, 재에 묻힌 사슬, 묘지 길, 널다리, 동굴 모랫길, 판돌 길, 검은 뿌리
from f_p2 import *
def blk(img,al,X,Y,L,Hh,c,rs,al_=1.):
    P=[(X-L*rs.uniform(.86,1.05),Y-Hh*rs.uniform(.8,1.05)),(X+L*rs.uniform(.7,1.0),Y-Hh*rs.uniform(.9,1.1)),(X+L*rs.uniform(.9,1.08),Y+Hh*rs.uniform(.2,.6)),(X+L*rs.uniform(.6,.95),Y+Hh*rs.uniform(.85,1.05)),(X-L*rs.uniform(.8,1.02),Y+Hh*rs.uniform(.8,1.0))];poly(img,al,[(x_+5,y_+8) for x_,y_ in P],0x0c0c10,.6);poly(img,al,P,c,al_);poly(img,al,[(X+(x_-X)*.78-3,Y+(y_-Y)*.74-5) for x_,y_ in P],min(0xffffff,c+0x121212),.75)
def glassr():
    """색유리 빛이 이어진 길: 마름모 유리 조각과 금빛 납줄"""
    rs=np.random.RandomState(3);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x1a1e2c);bar(c,a,-4,w+4,h*.08,h*.92,0x1a1e2c,.92);n=16;A=(0x5a78c8,0x7f68b8,0x4f94b4,0xb08a48,0xa86a54)
    for i in range(n):
        for j in range(3):
            for o in(0,1):
                X,Y=(i+.5+o*.5)*w/n,h*(.27+.23*j+o*.115)
                if Y>h*.80:continue
                q=.46;L,M=w/n*q,h*.115*.92;poly(c,a,[(X-L,Y),(X,Y-M),(X+L,Y),(X,Y+M)],A[(i+j*2+o*3+rs.randint(2))%5],.92);poly(c,a,[(X-L*.5,Y-2),(X,Y-M*.6),(X+L*.3,Y-M*.2)],0xdfe6ff,.28)
    for y in(.115,.885):bar(c,a,-4,w+4,h*y-8,h*y+8,0x14161f,1);bar(c,a,-4,w+4,h*y-4,h*y+4,0xc9a862,1)
    N=wrapn(6,3,501,4);save('p1-glass',c*(.80+.36*N)[...,None],a*.94)
def lane():
    """갈라진 찻길: 가운데 노란 두 줄, 양옆 흰 줄, 끊어진 자리와 금"""
    rs=np.random.RandomState(5);n=wrapn(7,4,511,5);g=wrapn(120,60,512,2);c=rgb(0x2b2f37)+(rgb(0x4a505b)-rgb(0x2b2f37))*(.35*n+.65*g)[...,None];a,d=edge(513,.96,.08,(.05,.03));m=np.clip((wrapn(9,6,514,5)-.34)/.08,0,1)
    for y,cc,t in((-.07,0xd0a040,.030),(.07,0xd0a040,.030),(-.80,0xc6c8c4,.034),(.80,0xc6c8c4,.034)):k=np.clip((t-np.abs(v-y))/.008,0,1)*m;c+=(rgb(cc)*(.8+.25*g[...,None])-c)*(k*.92)[...,None]
    for y in(-.42,.42):
        k=np.clip((.026-np.abs(v-y))/.008,0,1)*np.clip((np.sin(2*np.pi*u*3+y)-.0)/.05,0,1)*m;c+=(rgb(0xc6c8c4)-c)*(k*.85)[...,None]
    K=np.zeros((h,w),np.uint8)
    for i in range(7):
        X,Y=rs.uniform(0,w),h*rs.uniform(.1,.9);P=[(X,Y)];b=rs.uniform(0,6.28)
        for _ in range(9):b+=rs.uniform(-.6,.6);P.append((P[-1][0]+34*math.cos(b),P[-1][1]+34*math.sin(b)))
        for k_ in(-1,0,1):cv2.polylines(K,[np.int32([(x_+k_*w,y_) for x_,y_ in P])],False,255,6,cv2.LINE_AA)
    c*=(1-.72*K/255.)[...,None];save('p1-lane',c,a*.96)
def runner():
    """흰 왕궁 깔개: 금 테와 날개 무늬, 끝이 그을렸다"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x3a3630);bar(c,a,-4,w+4,h*.07,h*.93,0x3a3630,1);bar(c,a,-4,w+4,h*.09,h*.91,0x55677f,1)
    for y in(.15,.85):bar(c,a,-4,w+4,h*y-10,h*y+10,0x2e3a4a,1);bar(c,a,-4,w+4,h*y-6,h*y+6,0xd0a850,1)
    for i in range(4):
        X=(i+.5)*w/4
        for s_ in(-1,1):
            for k in range(5):   # 접힌 날개: 겹친 깃 다섯
                r0,ang=30,s_*(.30+.26*k);L=128-15*k;dx,dy=math.cos(ang),math.sin(ang);W_=15;bx,by=X+8,h*.5+s_*(8+k*5);f=lambda t,o:(bx+dx*L*t-dy*o,by+dy*L*t+dx*o);Q=[f(t,W_*math.sin(math.pi*t**.6)) for t in np.linspace(0,1,9)]+[f(t,-W_*math.sin(math.pi*t**.6)) for t in np.linspace(1,0,9)];poly(c,a,[(X+(x_-X)*1.03,y_+4) for x_,y_ in Q],0x24303e,.75);poly(c,a,Q,(0xe8e0ca,0xd2c8aa)[k%2],1)
        poly(c,a,[(X-66,h*.5),(X-30,h*.5-20),(X+16,h*.5),(X-30,h*.5+20)],0x2e3a4a,1);poly(c,a,[(X-60,h*.5),(X-30,h*.5-14),(X+8,h*.5),(X-30,h*.5+14)],0xd0a850,1)
    F=wrapn(150,76,521,2);N=wrapn(5,3,522,4);c*=(.78+.22*F+.20*N)[...,None];n=wrapn(4,2.4,523,5);b=np.clip((np.abs(v)+(n-.5)*.9-.72)/.10,0,1);c+=(rgb(0x1c1814)-c)*(b*.85)[...,None];save('p1-runner',c,a*(1-.35*b)*.97)
def mint():
    """진료실 안내선: 옥빛 두 줄 사이로 이어진 화살촉"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x2f4a40)
    for y in(.24,.76):bar(c,a,-4,w+4,h*y-17,h*y+17,0x2f4a40,.95);bar(c,a,-4,w+4,h*y-11,h*y+11,0x8fd0ba,1)
    for i in range(8):
        X=(i+.5)*w/8
        for q,cc in((1.25,0x2f4a40),(1.0,0xf0d488)):poly(c,a,[(X-9*q,h*.5-26*q),(X+9*q,h*.5-26*q),(X+9*q,h*.5+26*q),(X-9*q,h*.5+26*q)],cc,1);poly(c,a,[(X-26*q,h*.5-9*q),(X+26*q,h*.5-9*q),(X+26*q,h*.5+9*q),(X-26*q,h*.5+9*q)],cc,1)
    m=np.clip((wrapn(12,8,531,5)-.26)/.10,0,1);save('p1-mint',c*(.84+.24*wrapn(60,40,532,3))[...,None],a*(.30+.70*m))
def ecg():
    """바닥에 이어진 심전도 줄: 가느다란 전자음"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x1d2a2c);bar(c,a,-4,w+4,h*.16,h*.84,0x1d2a2c,.86)
    for i in range(24):bar(c,a,(i+.5)*w/24-1.5,(i+.5)*w/24+1.5,h*.18,h*.82,0x35504e,1)
    for j in range(5):bar(c,a,-4,w+4,h*(.24+.13*j)-1.5,h*(.24+.13*j)+1.5,0x35504e,1)
    for y in(.16,.84):bar(c,a,-4,w+4,h*y-5,h*y+5,0xb8c8c4,1)
    x0=np.arange(w)/w;Y=np.zeros(w)
    for o in(.17,.50,.83):
        for dx,s_,hh in((-.055,.012,-.10),(-.018,.006,.12),(0,.007,-.92),(.018,.007,.42),(.07,.018,-.17)):Y+=hh*np.exp(-((x0-o-dx)/s_)**2)
    P=[(int(x_),int(h*(.54+.30*y_))) for x_,y_ in zip(range(0,w,3),Y[::3])];K=np.zeros((h,w),np.uint8);cv2.polylines(K,[np.int32(P)],False,255,17,cv2.LINE_AA);L=np.zeros((h,w),np.uint8);cv2.polylines(L,[np.int32(P)],False,255,9,cv2.LINE_AA);k=(K/255.)[...,None];c=c*(1-k)+rgb(0x0f1818)*k;k=(L/255.)[...,None];c=c*(1-k)+rgb(0x9cf4d6)*k;save('p1-ecg',c,a*.95);G=cv2.GaussianBlur(L,(0,0),18).astype(np.float32)/255;save('p1-ecg-glow',np.zeros((h,w,3),np.float32)+rgb(0x9cf4d6),np.clip(G*1.5,0,.8))
def suck():
    """빨려 들어가는 돌조각과 불티: 한 방향으로 길게 끌린다"""
    rs=np.random.RandomState(9);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x171220);n=wrapn(2.2,30,541,4);s_=np.clip((n-.50)/.24,0,1)*np.clip((.90-np.abs(v))/.30,0,1);c+=(rgb(0x6a5890)-c)*(np.clip((n-.6)/.2,0,1)*.7)[...,None];a=np.maximum(a,s_*.72)
    for _ in range(30):X,Y=rs.uniform(0,w),h*(.5+.40*rs.normal(0,.6));Y=min(h*.9,max(h*.1,Y));r_=rs.uniform(9,30);poly(c,a,[(X+r_*.6,Y),(X-r_*5,Y-r_*.40),(X-r_*5,Y+r_*.40)],0x40365a,.45);blk(c,a,X,Y,r_,r_*.66,(0x7d6f8a,0x64586f,0x90829c)[_%3],rs)
    spots(rs,34,.8,(.006,.022),(.004,.007),c,a,0xffa050);save('p1-suck',c,a*.95)
def whip():
    """깊게 팬 채찍 자국: 말려 올라간 돌 가장자리와 아직 남은 불씨"""
    n=wrapn(6,3,551,5);n2=wrapn(26,13,552,4);yy=.13*np.sin(2*np.pi*u)+.06*np.sin(6*np.pi*u+1);d=v-yy;k=.24+.07*np.sin(4*np.pi*u+1)+(n-.5)*.16;c=np.zeros((h,w,3),np.float32)+rgb(0x120e0d);a=np.clip((k+.30-np.abs(d))/.16,0,1)*.66;pit=np.clip((k-np.abs(d))/.05,0,1);rim=np.clip(1-np.abs(np.abs(d)-k-.035)/.045,0,1)*np.where(d<0,.95,.45)*np.clip(n2*2.2-.4,0,1);c+=(rgb(0x8a7468)-c)*rim[...,None];a=np.maximum(np.maximum(a,pit),rim*.9);em=np.clip(1-np.abs(d+(n2-.5)*.10)/(.055+.05*n),0,1)*np.clip((wrapn(9,3,553,4)-.34)*4,0,1);c+=(rgb(0xff7a30)-c)*(np.clip(em*1.4,0,1))[...,None];c+=(rgb(0xffe2a0)-c)*np.clip(em*2-1.2,0,1)[...,None];save('p1-whip',c,a);save('p1-whip-glow',np.zeros((h,w,3),np.float32)+rgb(0xff7a34),np.clip(1-np.abs(d)/.50,0,1)**2*(.35+.6*np.clip((wrapn(9,3,553,4)-.34)*4,0,1)))
def chain():
    """재에 묻힌 굵은 사슬"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x2a2523);n=wrapn(6,3,561,5);a=np.clip((.66-np.abs(v)-(n-.5)*.4)/.30,0,1)*.60;m=6
    for i in range(m*2):
        X=(i+.5)*w/(m*2);fl=i%2==0;L,M=(w/m*.36,h*.17) if fl else (w/m*.33,h*.060)
        for k_ in(-1,0,1):
            q=((X+k_*w)*16,h*.5*16)
            K=np.zeros((h,w),np.uint8);cv2.ellipse(K,(int(q[0]),int(q[1])),(int((L+7)*16),int((M+7)*16)),0,0,360,255,-1,cv2.LINE_AA,4)
            if fl:cv2.ellipse(K,(int(q[0]),int(q[1])),(int((L-33)*16),int((M-33)*16)),0,0,360,0,-1,cv2.LINE_AA,4)
            z=K.astype(np.float32)/255;c+=(rgb(0x0e0b0a)-c)*z[...,None];np.maximum(a,z,out=a)
            K=np.zeros((h,w),np.uint8);cv2.ellipse(K,(int(q[0]),int(q[1])),(int(L*16),int(M*16)),0,0,360,255,-1,cv2.LINE_AA,4)
            if fl:cv2.ellipse(K,(int(q[0]),int(q[1])),(int((L-25)*16),int((M-25)*16)),0,0,360,0,-1,cv2.LINE_AA,4)
            z=K.astype(np.float32)/255;lit=np.clip(.55-(y-h*.5)/(M*2.0)*.75,0,1)[...,None];c+=((rgb(0x4e4844)*(1-lit)+rgb(0xb0a59b)*lit)-c)*z[...,None]
    n3=wrapn(14,7,563,5);k=np.clip((n3-.64)/.06,0,1)*np.clip((.70-np.abs(v)-(n-.5)*.3)/.16,0,1);c+=(rgb(0xa29a92)*(.8+.3*wrapn(80,40,564,2)[...,None])-c)*(k*.92)[...,None];a=np.maximum(a,k*.9);save('p1-chain',c,a*.98)
def grave():
    """묘지 길: 비석 조각을 박은 젖은 흙"""
    rs=np.random.RandomState(12);a,d=edge(571,.80,.20);c=dirt(572,0x2e2a28,0x6b6258);A=a.copy();X=0
    for i in range(9):
        X=(i+.5)*w/9+rs.uniform(-20,20)
        for s_ in(-1,1):blk(c,A,X+s_*20,h*(.5+s_*rs.uniform(.12,.22)),rs.uniform(44,62),rs.uniform(30,42),(0x74827f,0x64716f,0x86928f)[(i+(s_>0))%3],rs)
    g=np.clip((wrapn(8,4,573,4)-.78)/.03,0,1)*np.clip((.66-d)/.1,0,1);c+=(rgb(0x5c7c88)-c)*(g*.7)[...,None];save('p1-road-grave',c,a*.97)
def boardw():
    """늪을 건너는 널다리: 가로널과 양옆 난간목"""
    rs=np.random.RandomState(13);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x10201f);bar(c,a,-4,w+4,h*.08,h*.94,0x10201f,.55);N=22;F=wrapn(8,120,581,3)
    for i in range(N):
        X=i*w/N;o0,o1=rs.uniform(-.035,.035,2);q=(0x857a5e,0x736a52,0x958a6a,0x655d49)[rs.randint(4)]
        if i in(7,16):poly(c,a,[(X+3,h*(.10+o0)),(X+w/N-4,h*(.10+o0)),(X+w/N-6,h*.40),(X+w/N*.5,h*.46),(X+4,h*.38)],q,1);continue
        poly(c,a,[(X+3,h*(.11+o0)),(X+w/N-4,h*(.11+o0+.01)),(X+w/N-4,h*(.89+o1)),(X+3,h*(.89+o1-.01))],q,1);poly(c,a,[(X+6,h*(.13+o0)),(X+13,h*(.13+o0)),(X+13,h*(.87+o1)),(X+6,h*(.87+o1))],min(0xffffff,q+0x1c1a16),.6);[poly(c,a,[(X+w/N*.5+7*math.cos(t),h*y_+7*math.sin(t)) for t in np.linspace(0,6.28,10)],0x22221c,1) for y_ in(.20,.80)]
    for y_ in(.20,.80):pass
    c*=(.80+.34*wrapn(120,8,582,3))[...,None];m=np.clip((wrapn(7,4,583,5)-.64)/.05,0,1);c+=(rgb(0x55704a)*(.6+.8*wrapn(120,60,584,2)[...,None])-c)*(m*.88)[...,None];save('p1-road-board',c,a*.98)
def cave():
    """동굴 모랫길: 뼛가루와 보랏빛 자갈"""
    rs=np.random.RandomState(14);a,d=edge(591,.80,.24);c=dirt(592,0x3c3238,0x857478);pebs(rs,90,c,a*0+a,(0x8d7f92,0x73677c,0xb9ad98,0xa07848),.72,(.006,.018));k=np.clip(1-np.abs(v)/.30,0,1)*wrapn(6,2,593,4);c+=(rgb(0xa89a94)-c)*(k*.45)[...,None];save('p1-road-cave',c,a*.95)
def flag():
    """판돌 길: 이끼가 사이를 메운 정원 길"""
    rs=np.random.RandomState(15);a,d=edge(601,.84,.12,(.20,.12));c=dirt(602,0x28321c,0x4e6034);A=a*.92;S=wrapn(9,5,603,4);F=wrapn(140,70,604,3);X=0;cols=(0xaeac98,0xa09f8c,0xbcb9a4,0x929381)
    for j in range(3):
        y0,x_=h*(.215+.285*j),rs.uniform(0,90);x1=x_+w
        while x_<x1-70:
            L=min(rs.uniform(130,215),x1-x_);L=L if x1-x_-L>70 else x1-x_;blk(c,A,(x_+L/2)%w,y0,L/2-12,h*.120,int(cols[rs.randint(4)]),rs);x_+=L
    m=np.clip((S-.62)/.05,0,1)*np.clip((.80-np.abs(v))/.1,0,1);c+=(rgb(0x5f7a42)*(.55+.9*F[...,None])-c)*(m*.85)[...,None];c*=(.84+.26*F)[...,None];save('p1-road-flag',c,np.maximum(A,0)*np.clip((.95-np.abs(v))/.06,0,1)*.98)
def rootr():
    """길을 따라 기는 굵은 검은 뿌리 세 가닥"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x0f0d0b)
    for q,r,cc,wb,ph in((-.34,.15,0x2f2a24,.16,0),(.36,.13,0x292520,.15,2.4),(.0,.25,0x3a342d,.12,1.1)):tubes(c,a,q,r,cc,wb,ph)
    n=wrapn(4,40,611,4);c*=(.62+.70*n)[...,None];g=wrapn(5,3,612,4);k=np.clip((n-.86)/.08,0,1)*np.clip((g-.62)*4,0,1)*(a>.6);c+=(rgb(0x9a4a40)-c)*(k*.7)[...,None];save('p1-root',c,a*.98)
ALL=dict(glassr=glassr,lane=lane,runner=runner,mint=mint,ecg=ecg,suck=suck,whip=whip,chain=chain,grave=grave,boardw=boardw,cave=cave,flag=flag,rootr=rootr)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
