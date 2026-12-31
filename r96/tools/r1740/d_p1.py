# 1부 바닥 그림(투명 판): 갈라진 가면, 손바닥의 J, 창빛, 되풀이하던 문장, 깨진 봉인, 하얗게 타 버린 자리, 감싸는 날개, 형광등 잔상, 겹친 얼굴, 소용돌이, 일곱 기둥, 솟는 흙, 문장, 남겨진 그림자, 북쪽, 하늘 비친 물, 거미줄, 악마화 나무
from d_p2 import *
from PIL import ImageFont,ImageDraw
F=SCR
def E(u,v,ru,rv=None,n=36,a=0): rv=rv or ru;c,q=math.cos(a),math.sin(a);return [F(u+ru*math.cos(t)*c-rv*math.sin(t)*q,v+ru*math.cos(t)*q+rv*math.sin(t)*c) for t in np.linspace(0,6.2832,n,endpoint=False)]
def big(P,k,c=(0,0)): return [(c[0]+(x-c[0])*k,c[1]+(y-c[1])*k) for x,y in P]
def leaf(p,a,r0,l,w,c,c1=None,al=1,x=0,y=0):
    """뾰족한 깃·잎 하나"""
    f=lambda r_,q:(x+r_*math.cos(a)-q*math.sin(a),y+r_*math.sin(a)+q*math.cos(a));P=[f(r0+l*k,w*math.sin(math.pi*k**.8)) for k in np.linspace(0,1,12)]+[f(r0+l*k,-w*math.sin(math.pi*k**.8)) for k in np.linspace(1,0,12)];p.fill(P,c,al)
    if c1 is not None:p.line([f(r0+l*.08,0),f(r0+l*.92,0)],.006,c1,al*.8)
def crest(p,R,c,back=INK,x=0,y=0,rot_=0):
    """수호자의 문장(갑옷·깃발·방패와 같은 그림): 고리, 곧은 빛줄기, 두 날개"""
    f=lambda u,v:tuple(np.add(F((u*math.cos(rot_)-v*math.sin(rot_))*R,(u*math.sin(rot_)+v*math.cos(rot_))*R),(x,y)))
    for w,cc in((.115,back),(.062,c)):
        p.line([f(math.cos(t),math.sin(t)) for t in np.linspace(0,6.2832,100)],w*R,cc);p.line([f(0,-.80),f(0,.80)],w*1.5*R,cc)
        for s_ in(-1,1):
            for k in range(4):p.line([f(s_*.10,-.05+k*.16),f(s_*(.40-.03*k),-.22+k*.13),f(s_*(.74-.10*k),-.50+k*.17)],w*(1.3-.12*k)*R,cc)
    p.fill([f(0,-.98),f(.10,-.74),f(0,-.60),f(-.10,-.74)],c)
# ── ep1a11 천사의 가면
def mask():
    """갈라진 천사의 가면: 왼쪽은 흰 얼굴과 흰 깃, 오른쪽은 검게 물든 얼굴과 뿔. 둘레에 저마다 다른 표정의 작은 얼굴들"""
    p=Pad(seed=301);p.ring(.95,.034,INK,.92);p.ring(.95,.014,0xc9a862);p.ring(.70,.012,0x6f7fb8,.8)
    for i in range(30):   # 깃: 왼쪽은 희고 오른쪽으로 갈수록 먹빛
        a=i*math.pi/15;u=(math.cos(a)-math.sin(a))*.7071;k=np.clip(.5-u*1.1,0,1);c=rgb(0x1a1b26)*(1-k)+rgb(0xd8dce6)*k;leaf(p,a,.715,.215,.060,INK);leaf(p,a,.725,.195,.046,int(c[0]*255)<<16|int(c[1]*255)<<8|int(c[2]*255),0x6f7488)
    H=lambda s_:[F(s_*x_,y_) for x_,y_ in((0,-.56),(.16,-.55),(.30,-.46),(.37,-.28),(.37,-.06),(.32,.16),(.22,.36),(.10,.50),(0,.56))]
    p.fill(big(H(-1)+H(1)[::-1],1.07),INK);p.fill(H(-1),0xe4e2da);p.fill(H(1),0x2b2836)
    for s_,c,d in((-1,0x3b3f52,0xb9b8b4),(1,0xff8a4a,0x5a4a5e)):
        p.fill([F(s_*.17+.105*math.cos(t),-.08+(.036 if s_<0 else .050)*math.sin(t)-(.0 if s_<0 else .028*s_*math.cos(t))) for t in np.linspace(0,6.2832,26,endpoint=False)],c);p.line([F(s_*(.06+.24*q),-.185-.035*math.sin(q*3.1)) for q in np.linspace(0,1,9)],.016,d);p.line([F(s_*.02,-.05),F(s_*.05,.12),F(s_*.0,.15)],.012,d);p.line([F(s_*.20,.02),F(s_*.24,.20)],.010,d)
    p.fill([F(-.15+.30*q,.27+.035*math.sin(q*3.14)) for q in np.linspace(0,1,14)]+[F(.15-.30*q,.27-.022*math.sin(q*6.28)) for q in np.linspace(0,1,14)],0x5a3038)
    p.fill([F(.16,-.54),F(.30,-.47),F(.42,-.66),F(.40,-.80),F(.30,-.66)],INK);p.fill([F(.19,-.54),F(.28,-.485),F(.385,-.66),F(.385,-.75),F(.30,-.64)],0x6a5a72)
    C=[F(0,-.56),F(-.03,-.44),F(.03,-.30),F(-.02,-.16),F(.03,.0),F(-.02,.14),F(.02,.30),F(-.015,.42),F(0,.56)];p.line(C,.050,INK);p.line(C,.022,0xffd890)
    for i in range(12):
        a=i*math.pi/6+.13;x_,y_=pol(.575,a);k=i%4;p.fill([(x_+.062*math.cos(t),y_+.062*math.sin(t)) for t in np.linspace(0,6.28,20)],INK);p.fill([(x_+.050*math.cos(t),y_+.050*math.sin(t)) for t in np.linspace(0,6.28,20)],(0xd2cfc8,0xa7a4ae,0x6b6678,0xc0bcc0)[k])
        g=lambda u,v:tuple(np.add(F(u,v),(x_,y_)));[p.line([g(s_*.030,-.012),g(s_*.010,-.012+(.008,-.008,0,.006)[k])],.010,INK) for s_ in(-1,1)];p.line([g(-.018,.020),g(0,.020+(.010,-.012,0,.016)[k]),g(.018,.020)],.010,INK)
    p.wear(.12,.20,9,.02);p.save('p1-mask',.95)
def jmark():
    """손바닥에 떠오른 J 의 문양"""
    p=Pad(N=512,seed=302);x,y,r,t,R=rad(p,302);p.c=(rgb(0xffe2a0)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip(1-r/.95,0,1)**1.8*.42).astype(np.float32);p.ring(.60,.020,0xffe6b0,.95);p.ring(.68,.008,0xffd890,.9)
    J=[F(.16,-.34),F(.16,.16)]+[F(.16-.17+.17*math.cos(q),.16+.17*math.sin(q)) for q in np.linspace(0,2.7,16)]
    for w,c in((.120,0x6a4a1c),(.082,0xfff3d0)):p.line(J,w,c);p.line([F(.02,-.34),F(.30,-.34)],w*.8,c)
    p.save('p1-jmark',.95)
def winl(name,A):
    """바닥에 드리운 창빛: 뾰족창 색유리 그대로"""
    p=Pad(N=768,seed=303);rs=np.random.RandomState(9);P=[(-.90,-.36),(.46,-.36)]+[(.46+.46*math.sin(q),-.36*math.cos(q)) for q in np.linspace(0,math.pi,16)]+[(.46,.36),(-.90,.36)];m=np.zeros((p.K,p.K),np.uint8);cv2.fillPoly(m,[p.px(P)],255,cv2.LINE_AA,4)
    for i in range(-7,8):
        for j in range(-3,4):
            for o in(0,1):
                cx,cy=(i+.5*o)*.17,(j+.5*o)*.17;p.fill([(cx+.082,cy),(cx,cy+.082),(cx-.082,cy),(cx,cy-.082)],int(A[rs.randint(len(A))]),1)
    p.a=np.maximum(p.a*.95,.10);g=cv2.GaussianBlur(m,(0,0),7).astype(np.float32)/255;x,y=grd(p);p.a=(p.a*g*np.clip((1.0-x)/1.1,.35,1)).astype(np.float32)
    for q in(-.18,.18):p.a*=1-.85*np.clip(1-np.abs(y-q)/.016,0,1)
    for q in(-.45,.0,.45):p.a*=1-.85*np.clip(1-np.abs(x-q)/.016,0,1)
    p.save(name,.62,84)
def feather():
    """떨어진 깃털: 흰 것과 검게 물든 것"""
    p=Pad(N=768,seed=304);rs=np.random.RandomState(5)
    for i in range(26):
        q,a=.86*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28);x_,y_=pol(q,a);l=rs.uniform(.12,.20);b=rs.uniform(0,6.28);dk=i%3==2;leaf(p,b,-l*.5,l*1.04,.036,INK,None,.7,x_+.010,y_+.012);leaf(p,b,-l*.5,l,.030,0x23222e if dk else (0xdfe1e6,0xc2c5cf)[i%2],0x6f7488,1,x_,y_)
        if i%3==1:leaf(p,b,.0,l*.5,.026,0x3a3846,None,.8,x_,y_)
    p.save('p1-feather',.94)
# ── ep1a10 밤 도심
def words():
    """되풀이하던 문장: 분필 글씨가 겹겹이 원을 그리며 안으로 감기고, 가운데는 비어 있다"""
    p=Pad(seed=311);W=0xc9ccd0;f0='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
    KO=[f for f in __import__('glob').glob('/usr/share/fonts/**/*',recursive=True) if any(k in f for k in('Nanum','NotoSansCJK','NotoSansKR','NotoSerifCJK'))];fn=KO[0] if KO else f0
    def ring(r,txt,h_,col,al,a0):
        n=max(1,int(round(2*math.pi*r/(h_*1.02))));s_=(txt*9)[:n]
        for i,ch in enumerate(s_):
            if ch==' ':continue
            a=a0+i*2*math.pi/n;S=int(h_*p.K/2*1.7);G=ImageFont.truetype(fn,int(h_*p.K/2));im=Image.new('L',(S,S),0);ImageDraw.Draw(im).text((S/2,S/2),ch,font=G,fill=255,anchor='mm');im=im.rotate(-math.degrees(a)-90,resample=Image.BICUBIC);t=np.asarray(im).astype(np.float32)/255;x_,y_=pol(r,a);X,Y=int((x_*.5+.5)*p.K-S/2),int((y_*.5+.5)*p.K-S/2);m=np.zeros((p.K,p.K),np.float32);m[Y:Y+S,X:X+S]=t;p.lay(m,col,al)
    x,y,r,t,R=rad(p,311);p.c=(rgb(0x14171d)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip((.98-r)/.12,0,1)*.62).astype(np.float32)
    ring(.875,'이번이 진짜 마지막이다  ',.135,W,.95,.2);ring(.715,'마음만 먹으면 끊을 수 있다  ',.120,0xa9adb4,.92,1.1);ring(.570,'나는 다른 사람과 다르다  ',.108,0x8f949c,.9,2.3);ring(.440,'이번이 진짜 마지막이다  ',.096,0x777c86,.9,.6);ring(.325,'한 번만 더 ',.084,0x626772,.9,3.0)
    circ(p,0,0,.235,0x0f1217);circ(p,0,0,.205,0xe6ece4);circ(p,0,0,.180,0x2f7f5e)
    for w,c in((.066,0xf2f6ee),):p.line([F(0,-.10),F(0,.10)],w,c);p.line([F(-.10,0),F(.10,0)],w,c)   # 가운데: 구급 상자의 십자(도움을 청하는 자리)
    p.wear(.26,.24,9,.03);p.save('p1-words',.95)
def vial():
    """달빛을 되비추는 빈 약병과 유리 조각"""
    p=Pad(N=768,seed=312);rs=np.random.RandomState(7);x,y,r,t,R=rad(p,312);p.c=(rgb(0x9fc4e8)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip(1-r/.9,0,1)**2*.20).astype(np.float32)
    for i in range(16):
        c=pol(.80*math.sqrt(rs.uniform(.02,1)),i*2.4);a=rs.uniform(0,6.28);f=lambda L:rot(L,a,*c,1.15);p.fill([(u+.010,v+.014) for u,v in f([(-.085,-.032),(.085,-.032),(.085,.032),(-.085,.032)])],INK,.6);p.fill(f([(-.085,-.032),(.045,-.032),(.045,.032),(-.085,.032)]),(0x6f8ea6,0x86a6bc,0x5f7c94)[i%3]);p.fill(f([(-.050,-.032),(.010,-.032),(.010,.032),(-.050,.032)]),0xd5d9d6);p.fill(f([(.045,-.018),(.085,-.018),(.085,.018),(.045,.018)]),(0xb9853c,0x8f99a4)[i%2]);p.line(f([(-.078,-.020),(.040,-.020)]),.008,0xf0f8ff,.95)
    for _ in range(44):c=pol(.9*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28));s_=rs.uniform(.012,.034);P=[(c[0]+s_*rs.uniform(.5,1)*math.cos(b),c[1]+s_*rs.uniform(.5,1)*math.sin(b)) for b in np.sort(rs.uniform(0,6.28,3))];p.fill(P,(0xbfe0f4,0x86a6bc,0xeaf6ff)[_%3],.95)
    p.save('p1-vial',.95)
def moon():
    """물웅덩이에 뜬 달"""
    p=Pad(N=768,seed=313);x,y,r,t,R=rad(p,313);u,v=(x-y)*.7071,(x+y)*.7071;n,n2=R(2.4,0),R(14,2,3);d=np.hypot(u/.92,v/.70)+(n-.5)*.36;m=np.clip((.86-d)/.02,0,1);w=np.sin((v+(n2-.5)*.05)*40+np.sin(u*6)*1.2);c=rgb(0x141f30)+(rgb(0x33506e)-rgb(0x141f30))*np.clip(.45+.4*n+.10*w,0,1)[...,None]
    q=np.hypot(u-.08+.012*np.sin(v*46),(v+.10)*1.0);k=np.clip((.25-q)/.012,0,1)*(1-.55*np.clip((np.sin(v*46+1.2)-.86)/.1,0,1)*np.clip((q-.12)/.1,0,1));g=np.clip(1-q/.70,0,1)**2*.55;c=c+(rgb(0x9fbfe2)-c)*g[...,None];c=c+(rgb(0xf2f4ea)*(.86+.2*n2[...,None])-c)*k[...,None];
    e=np.clip(1-np.abs(d-.845)/.022,0,1);c=c+(rgb(0x7f93a8)-c)*(e*.7)[...,None];p.c=c.astype(np.float32);p.a=(m*.94).astype(np.float32);rs=np.random.RandomState(8);[circ(p,*F(*z),rs.uniform(.006,.012),0xdfeaf6,.8) for z in rs.uniform(-.55,.55,(16,2)) if math.hypot(z[0]-.08,z[1]+.1)>.32];p.save('p1-moon',.95)
# ── ep1a09b 결전의 날
def seal():
    """풀려 버린 봉인: 금빛 큰 고리가 다섯 토막으로 끊어지고 사이로 흰빛이 갈라진다"""
    p=Pad(seed=321);rs=np.random.RandomState(4);x,y,r,t,R=rad(p,321);p.c=(rgb(0xfff4d2)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip(1-r/.62,0,1)**1.6*.75).astype(np.float32);Gd,Gk=0xc39a48,0x6f5626
    for k in range(5):
        a0,a1=k*2*math.pi/5+.10,(k+1)*2*math.pi/5-.08;o=pol(.030+.022*(k%2),(a0+a1)/2);A=np.linspace(a0,a1,40)
        for r_,w,c in((.84,.200,INK),(.84,.172,0xd9d3c0),(.915,.022,Gd),(.765,.022,Gd),(.60,.050,INK),(.60,.026,Gd)):p.line([(o[0]+r_*math.cos(q),o[1]+r_*math.sin(q)) for q in A],w,c)
        for j in range(7):
            b=a0+.08+(a1-a0-.16)*j/6;c_=(o[0]+.84*math.cos(b),o[1]+.84*math.sin(b));g=lambda L:rot(L,b+math.pi/2,*c_);z=(j*3+k)%4
            if z==0:p.line(g([(-.034,.030),(0,-.034),(.034,.030)]),.015,Gk)
            elif z==1:p.line(g([(0,-.038),(0,.038)]),.015,Gk);p.line(g([(-.026,-.010),(.026,-.010)]),.013,Gk)
            elif z==2:p.line(g([(-.030,-.030),(.030,-.030),(-.030,.030),(.030,.030)]),.013,Gk)
            else:p.line([(c_[0]+.030*math.cos(q),c_[1]+.030*math.sin(q)) for q in np.linspace(0,6.28,20)],.013,Gk);circ(p,*c_,.010,Gk)
        for j in range(5):b=a0+(a1-a0)*(j+.5)/5;p.line([(o[0]+q*math.cos(b),o[1]+q*math.sin(b)) for q in(.63,.74)],.010,Gd,.9)
    for k in range(5):
        a=k*2*math.pi/5+.01;P,_=crack(rs,*pol(.12,a),a,9,.098,.16);p.line(P,.060,0x8f8468,.7,.5);p.line(P,.030,0xfffbea,.98,.5)
    crest(p,.34,Gd);C=[F(.02,-.40),F(-.05,-.20),F(.06,-.02),F(-.04,.18),F(.03,.40)];p.line(C,.052,INK);p.line(C,.026,0xfffbea)
    p.wear(.12,.20,9,.02);p.save('p1-seal',.95)
def sil(name,seed,pose):
    """하얗게 타 버린 자리: 대리석에 남은 수호자의 모양. 둘레는 그을리고 안은 흰 재"""
    p=Pad(N=768,seed=seed);x,y,r,t,R=rad(p,seed);n,n2=R(3,0),R(26,2,4);m=np.zeros((p.K,p.K),np.uint8)
    def cap(a,b,w):cv2.line(m,*[tuple(int(q) for q in p.px([F(*z)])[0]) for z in(a,b)],255,int(w*p.K/2),cv2.LINE_AA,4)
    pl=lambda P:cv2.fillPoly(m,[p.px([F(*q) for q in P])],255,cv2.LINE_AA,4)
    if pose==0:   # 검을 치켜든 채
        L=[((.13,-.30),(.33,-.10),.088),((.33,-.10),(.38,-.34),.080),((-.13,-.30),(-.32,-.12),.088),((-.32,-.12),(-.22,.05),.078),((-.07,.16),(-.13,.44),.120),((-.13,.44),(-.15,.74),.090),((.07,.16),(.17,.42),.120),((.17,.42),(.20,.72),.090)];h_=(0,-.50);pl([(-.17,-.36),(.17,-.36),(.12,.0),(.15,.20),(-.15,.20),(-.12,.0)]);pl([(-.15,-.34),(-.34,.30),(-.46,.62),(-.20,.52),(-.12,.10)])
    else:   # 방패를 든 채 물러서며
        L=[((-.15,-.24),(-.36,-.10),.088),((-.36,-.10),(-.50,-.02),.080),((.11,-.26),(.34,-.20),.088),((.34,-.20),(.52,-.34),.076),((-.05,.18),(-.22,.42),.120),((-.22,.42),(-.20,.72),.090),((.09,.18),(.25,.40),.120),((.25,.40),(.40,.66),.090)];h_=(-.03,-.45);pl([(-.18,-.31),(.15,-.32),(.12,.02),(.16,.22),(-.12,.22),(-.13,.0)]);pl([(.12,-.28),(.30,.24),(.48,.44),(.22,.46),(.08,.12)])
    [cap(*z) for z in L];pl([(h_[0]+.105*math.sin(t),h_[1]-.13*math.cos(t)) for t in np.linspace(0,6.2832,40)]);pl([(h_[0]-.022,h_[1]-.12),(h_[0]+.022,h_[1]-.12),(h_[0]+.09,h_[1]-.24),(h_[0]-.02,h_[1]-.20)]);m=np.uint8(np.clip((cv2.GaussianBlur(m,(0,0),p.K*.012).astype(np.float32)-118)*14,0,255))
    if pose==0:pl([(.355,-.34),(.405,-.34),(.44,-.86),(.415,-.93),(.385,-.86)]);pl([(.30,-.36),(.46,-.36),(.46,-.325),(.30,-.325)])
    else:pl([(-.72,-.26),(-.48,-.22),(-.42,.02),(-.52,.26),(-.70,.12)])
    g=cv2.GaussianBlur(m,(0,0),1.5).astype(np.float32)/255;sh=cv2.GaussianBlur(cv2.resize(g,(p.K//4,p.K//4)),(0,0),16);sh=cv2.resize(sh,(p.K,p.K));s2=np.clip(sh*2.2+(n-.5)*.35-.10,0,1);k=np.clip(g*1.3-np.clip((n2-.66)/.10,0,1)*.45,0,1)
    p.c=(rgb(0x39322b)*(1-k[...,None])+rgb(0xf6f2e6)*(.90+.14*n2[...,None])*k[...,None]).astype(np.float32);p.a=(np.maximum(s2*.74,k*.97)*np.clip((.985-r)/.08,0,1)).astype(np.float32)
    rs=np.random.RandomState(seed);[circ(p,*F(rs.normal(.0,.40),rs.normal(-.1,.36)),rs.uniform(.006,.016),0xf4efe0,.9) for _ in range(60)];p.save(name,.95,84)
def rootc():
    """대리석을 밀어 올린 악마화 뿌리"""
    p=Pad(seed=324);rs=np.random.RandomState(11)
    for i in range(9):
        a=i*2*math.pi/9+rs.uniform(-.2,.2);P,b=crack(rs,*pol(.03,a),a,9,.115,.34);p.line([(u+.012,v+.016) for u,v in P],.120,INK,.6,.75);p.line(P,.104,0x17131a,1,.78);p.line(P,.062,0x3a2f3a,1,.78);p.line([(u-.012,v-.012) for u,v in P],.018,0x6d5a68,.9,.8)
        for s_ in(-1,1):
            q=P[4+(s_>0)];Q,_=crack(rs,*q,b+s_*rs.uniform(.6,1.0),4,.085,.35);p.line(Q,.052,0x17131a,1,.8);p.line(Q,.026,0x3a2f3a,1,.8)
    circ(p,0,0,.150,0x17131a);circ(p,0,0,.115,0x3a2f3a);circ(p,0,0,.070,0x8a2c30);circ(p,0,0,.036,0xff9a6a)
    for i in range(16):
        c=pol(rs.uniform(.30,.86),rs.uniform(0,6.28));s_=rs.uniform(.05,.09);b=rs.uniform(0,1.5);P=[(c[0]+s_*rs.uniform(.7,1.1)*math.cos(b+q),c[1]+s_*rs.uniform(.7,1.1)*math.sin(b+q)) for q in(0,1.5,2.9,4.4)];p.fill([(u+.012,v+.016) for u,v in P],INK,.6);p.fill(P,(0xc9c4b4,0xb3aea0)[i%2]);p.line([P[0],P[1]],.008,0xf0ecdf)
    p.save('p1-rootc',.95)
# ── ep1a09 주사실
def embrace():
    """끌어안는 빛: 가운데 작은 약병을 두 날개가 감싼다. 깃은 모두 수액 줄로 이어져 있다"""
    p=Pad(seed=331);x,y,r,t,R=rad(p,331);p.c=(rgb(0xffe0a0)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip(1-r/.95,0,1)**1.5*.62).astype(np.float32);p.ring(.94,.028,0x3f5a50,.95);p.ring(.94,.012,0xdcc07c);p.ring(.86,.006,0xdcc07c,.9)
    for s_ in(-1,1):
        for lay,(n,r0,l,w,c) in enumerate(((11,.40,.42,.070,0xf1e8cf),(9,.30,.32,.060,0xe2d3ac),(7,.21,.22,.050,0xcdb884))):
            for i in range(n):
                q=i/(n-1);b=-2.62+q*2.55;cu,cv_=s_*(.06+.0*q),.10;a_=(math.pi-b if s_<0 else b)
                P0=(cu+s_*r0*math.cos(b)*.92,cv_+r0*math.sin(b)*.92);dr=(s_*math.cos(b+.40),math.sin(b+.40))
                nx=(-dr[1],dr[0]);G=lambda k,o:F(P0[0]+dr[0]*l*k+nx[0]*o,P0[1]+dr[1]*l*k+nx[1]*o);Q=[G(k,w*math.sin(math.pi*k**.7)) for k in np.linspace(0,1,10)]+[G(k,-w*math.sin(math.pi*k**.7)) for k in np.linspace(1,0,10)];p.fill(big(Q,1.10,G(.5,0)),0x4e5a48,.85);p.fill(Q,c);p.line([G(.05,0),G(.90,0)],.008,0x6fa594,.95)
        T=[F(s_*u,v) for u,v in((.09,.02),(.26,-.20),(.44,-.46),(.30,-.66),(.10,-.72),(.0,-.60))];p.line(T,.020,0x3f5a50,.9);p.line(T,.009,0xbfe6d8)
    circ(p,*F(0,.06),.215,0x3f5a50);circ(p,*F(0,.06),.195,0xfff0c8);f=lambda u,v:F(u,v+.06)
    p.fill([f(-.085,-.06),f(.085,-.06),f(.085,.14),f(-.085,.14)],0x3a4a44);p.fill([f(-.070,-.045),f(.070,-.045),f(.070,.126),f(-.070,.126)],0xe9f4ee);p.fill([f(-.070,.03),f(.070,.03),f(.070,.10),f(-.070,.10)],0xe0b25a);p.fill([f(-.055,-.12),f(.055,-.12),f(.055,-.06),f(-.055,-.06)],0x6c7a86);p.wear(.10,.20,9,.02);p.save('p1-embrace',.95)
def rx():
    """쏟아진 처방지와 약병 뚜껑"""
    p=Pad(N=768,seed=332);rs=np.random.RandomState(8)
    for i in range(15):
        c=pol(.72*math.sqrt(rs.uniform(.02,1)),i*2.4);a=rs.uniform(0,6.28);w,h_=.125,.165;f=lambda u,v:rot([(u,v)],a,*c)[0];P=[f(-w,-h_),f(w,-h_),f(w,h_),f(-w,h_)];p.fill([(u+.012,v+.016) for u,v in P],INK,.55);p.fill(P,(0xe4e2d2,0xd3d6c8,0xc6cfc4)[i%3]);p.fill([f(-w*.8,-h_*.86),f(w*.8,-h_*.86),f(w*.8,-h_*.60),f(-w*.8,-h_*.60)],0x6fa594);[p.line([f(-w*.76,-h_*.42+q*h_*.21),f(w*(.76-.3*(q%2)),-h_*.42+q*h_*.21)],.009,0x7f8a80) for q in range(6)]
    for i in range(22):c=pol(.88*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28));circ(p,c[0]+.008,c[1]+.010,.026,INK,.6);circ(p,*c,.024,(0xd0a24c,0xd9dcd4,0x86b0a2)[i%3]);circ(p,*c,.013,0xf4f2e6 if i%2 else 0x8a6a30)
    p.save('p1-rx',.94)
# ── ep1a08 처음 눈을 뜬 병실
def after():
    """형광등의 잔상: 눈을 감아도 남는 흰 네모, 어긋난 겹마다 보랏빛과 풀빛 테"""
    p=Pad(N=768,seed=341);g=np.zeros((p.K,p.K),np.float32);C=np.zeros((p.K,p.K,3),np.float32)
    for o,s_,c,al in(((-.10,.08),1.10,0x8a6aa8,.34),((.08,-.06),1.05,0x7fa890,.34),((0,0),1.0,0xf6faf6,.90)):
        m=np.zeros((p.K,p.K),np.uint8);cv2.fillPoly(m,[p.px([(o[0]+u*s_,o[1]+v*s_) for u,v in((-.72,-.40),(.72,-.40),(.72,.40),(-.72,.40))])],255,cv2.LINE_AA,4);k=cv2.GaussianBlur(cv2.resize(m,(p.K//4,p.K//4)).astype(np.float32)/255,(0,0),5);k=cv2.resize(k,(p.K,p.K))*al;C=C*(1-k[...,None])+rgb(c)*k[...,None];g=g+(1-g)*k
    x,y=grd(p);n=cv2.resize(fbm(3,341,4),(p.K,p.K));
    for q in(-.20,.0,.20):g*=1-.45*np.clip(1-np.abs(y-q)/.018,0,1)
    p.c=(C/np.maximum(g,.05)[...,None]).clip(0,1).astype(np.float32);p.a=(g*(.80+.3*n)).clip(0,1).astype(np.float32);p.save('p1-after',.80,84)
def dual():
    """겹친 얼굴: 왼쪽은 붉은 어둠 속 뿔 달린 얼굴, 오른쪽은 마스크를 쓴 의료진. 한가운데 가는 심전도 줄"""
    p=Pad(seed=342);rs=np.random.RandomState(3);p.ring(.95,.034,INK,.9);H=lambda s_,r_:[F(s_*r_*math.sin(q),-r_*math.cos(q)) for q in np.linspace(0,math.pi,60)];p.fill(H(-1,.94),0x3d2530);p.fill(H(1,.94),0xb9c4c0);p.ring(.93,.012,0xd9dfda)
    for i in range(7):v=-.72+i*.24;p.line([F(.02,v),F(math.sqrt(max(0,.92**2-v*v)),v)],.009,0x93a39e);u=.12+i*.13;L=math.sqrt(max(0,.92**2-u*u));p.line([F(u,-L),F(u,L)],.009,0x93a39e)
    for k in range(3):
        for j in range(4):x0=-.80+k*.22+j*.045;v0=-.36+k*.30;L=.30-.03*j;p.line([F(x0,v0),F(x0-.05,v0+L)],.018,0x1b0f16,.95,.7)
    L_=[(0,-.52),(-.17,-.50),(-.31,-.38),(-.36,-.16),(-.34,.08),(-.26,.30),(-.12,.48),(0,.54)];R_=[(-u,v) for u,v in L_];FL=[F(*q) for q in L_];FR=[F(*q) for q in R_]
    p.fill([F(-.15,-.49),F(-.29,-.40),F(-.46,-.56),F(-.50,-.80),F(-.38,-.66)],0x140c12);p.fill([F(-.18,-.49),F(-.27,-.43),F(-.42,-.57),F(-.46,-.72),F(-.36,-.62)],0x7a5a5e)
    p.fill(big(FL,1.06),0x140c12);p.fill(FL,0x5e3a42);p.fill(big(FR,1.05),0x5b6a66);p.fill(FR,0xd9c4b0);p.fill([F(0,-.535),F(.17,-.51),F(.31,-.39),F(.355,-.20),F(.0,-.24)],0x7fb0a4);p.line([F(0,-.24),F(.355,-.20)],.014,0x5b8a7e)
    p.fill([F(0,.10),F(.335,.06),F(.27,.30),F(.12,.49),F(0,.55)],0xeaf2ee);[p.line([F(0,.18+q*.09),F(.29-.05*q,.15+q*.09)],.009,0xa9bcb4) for q in range(3)]
    p.fill([F(-.08,-.05),F(-.27,-.14),F(-.24,.0),F(-.12,.03)],0xffa060);p.fill([F(-.15,-.05),F(-.20,-.09),F(-.19,-.01)],0x2a1016);p.fill(E(.17,-.06,.070,.030),0xf6f3ea);circ(p,*F(.17,-.06),.024,0x3a4a4c);p.line([F(.08,-.13),F(.26,-.13)],.014,0x6b5444)
    [p.fill([F(-.24+q*.055,.30),F(-.20+q*.055,.30),F(-.22+q*.055,.38)],0xd9c9b0) for q in range(4)];p.line([F(0,.28),F(-.26,.27)],.016,0x1b0f16)
    P=[];[P.append(F(.055*w_,v)) for v,w_ in((-.93,0),(-.62,0),(-.58,.6),(-.55,-2.4),(-.50,2.2),(-.46,0),(-.10,0),(-.06,.8),(-.03,-2.8),(.03,2.6),(.07,0),(.42,0),(.46,.6),(.49,-2.4),(.54,2.2),(.58,0),(.93,0))];p.line(P,.042,INK);p.line(P,.019,0x9af0d0);p.wear(.12,.20,9,.02);p.save('p1-dual',.95)
# ── dist06 추락
def vortex():
    """검은 소용돌이: 깨진 소환진 조각이 휘감겨 들어가고, 가장자리에 잿불이 남았다"""
    p=Pad(seed=351);rs=np.random.RandomState(6);x,y,r,t,R=rad(p,351);n=R(4,0);sp=np.sin(t*5+np.log(r+.06)*7.5+(n-.5)*1.6);k=np.clip(sp*.5+.5,0,1)**1.4;ed=np.clip((.92-r)/.30,0,1);c=rgb(0x08060d)+(rgb(0x5d4a80)-rgb(0x08060d))*(k*np.clip((r-.10)/.4,0,1))[...,None];hot=np.clip((sp-.90)/.10,0,1)*np.clip((r-.16)/.2,0,1)*np.clip((.86-r)/.2,0,1);c=c+(rgb(0xffa45a)-c)*(hot*.70)[...,None];p.c=c.astype(np.float32);p.a=(np.clip(ed*1.3,0,1)*(.80+.2*(1-k))).astype(np.float32)
    circ(p,0,0,.165,0x050308);circ(p,0,0,.10,0x000000)
    for i in range(11):   # 고리 조각
        a0=i*2*math.pi/11+rs.uniform(-.1,.1);r_=(.88,.70)[i%2]-rs.uniform(0,.05);l=rs.uniform(.24,.40);tw=.10;A=np.linspace(0,1,14);P=lambda dr:[pol(r_+dr-tw*q,a0+l*q) for q in A];p.line(P(0),.108,INK);p.line(P(0),.088,0x6d6078);p.line(P(.030),.012,0xe08a4a);p.line(P(-.030),.012,0xe08a4a)
        for q in(.25,.5,.75):b=a0+l*q;c_=pol(r_-tw*q,b);p.line(rot([(-.018,-.018),(.018,.004),(-.012,.020)],b,*c_),.011,0xffc890)
    for _ in range(34):
        q,a=rs.uniform(.22,.94),rs.uniform(0,6.28);c_=pol(q,a);s_=rs.uniform(.014,.040)*(.5+q*.6);P=[(c_[0]+s_*rs.uniform(.6,1.1)*math.cos(b),c_[1]+s_*rs.uniform(.6,1.1)*math.sin(b)) for b in np.sort(rs.uniform(0,6.28,5))];p.fill([(u+.006,v+.009) for u,v in P],INK,.7);p.fill(P,(0x7d6f8a,0x5d5168,0x94869c)[_%3])
    p.save('p1-vortex',.96)
def rift(name,seed):
    """찢긴 바닥: 뜯겨 나간 돌판 가장자리와 그 밑의 보랏빛 허공"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);A=np.linspace(0,6.2832,26,endpoint=False);Q=[pol(rs.uniform(.52,.78),a) for a in A];p.fill(big(Q,1.12),0x15111c,.9);p.fill(big(Q,1.07),0x7d6f8a);p.fill(big(Q,1.02),0x3a3144);m=np.zeros((p.K,p.K),np.uint8);cv2.fillPoly(m,[p.px(big(Q,.97))],255,cv2.LINE_AA,4);n=R(3,0);sp=np.sin(t*3+np.log(r+.08)*6+(n-.5)*3);c=rgb(0x06040b)+(rgb(0x4d3f78)-rgb(0x06040b))*(np.clip(sp*.5+.5,0,1)*np.clip(r/.7,0,1)*.9)[...,None];k=(m.astype(np.float32)/255)[...,None];p.c=(p.c*(1-k)+c*k).astype(np.float32);p.a=np.maximum(p.a,k[...,0]*.98)
    for i in range(9):a=i*2*math.pi/9+rs.uniform(-.2,.2);P,_=crack(rs,*pol(.74,a),a,3,.075,.4);crk(p,P,.022,0x0d0a12,0xe07a3a if i%3==0 else None,.9)
    [circ(p,*pol(rs.uniform(.05,.55),rs.uniform(0,6.28)),rs.uniform(.005,.012),0xcabfe8,.9) for _ in range(20)]
    for i in range(9):c_=pol(rs.uniform(.12,.50),rs.uniform(0,6.28));s_=rs.uniform(.03,.075);P=[(c_[0]+s_*rs.uniform(.6,1.1)*math.cos(b),c_[1]+s_*rs.uniform(.6,1.1)*math.sin(b)) for b in np.sort(rs.uniform(0,6.28,6))];p.fill([(u+.010,v+.022) for u,v in P],0x2a2234);p.fill(P,(0x7d6f8a,0x64586f)[i%2])
    p.save(name,.96)
# ── dist05 일곱 기둥
def seven():
    """일곱 기둥의 인장: 일곱 받침이 사슬로 이어져 가운데 자물쇠를 죈다"""
    p=Pad(seed=361);p.ring(.95,.044,INK,.95);p.ring(.95,.020,0xb06a34);p.ring(.60,.026,INK);p.ring(.60,.011,0xb06a34);V=[pol(.775,k*2*math.pi/7+math.pi*.25) for k in range(7)]
    for o in(2,3):
        for k in range(7):a,b=V[k],V[(k+o)%7];p.line([a,b],.030,INK,.95);p.line([a,b],.011,0xd8844a if o==3 else 0x7d4a2c)
    for k,(x_,y_) in enumerate(V):
        circ(p,x_,y_,.150,INK);circ(p,x_,y_,.132,0x5d504a);circ(p,x_,y_,.108,0x2a2220);a=k*2*math.pi/7+math.pi*.25;g=lambda L:rot(L,a,x_,y_);p.fill(g([(-.085,-.030),(.085,-.018),(.085,.018),(-.085,.030)]),0xff8a3c);p.fill(g([(-.070,-.012),(.070,-.006),(.070,.006),(-.070,.012)]),0xffe6b0)
        for j in range(1,6):q=pol(.60-j*.065,a);h_=j%2;p.line([(q[0]+(.034 if h_ else .012)*math.cos(z)*math.cos(a)-(.012 if h_ else .026)*math.sin(z)*math.sin(a),q[1]+(.034 if h_ else .012)*math.cos(z)*math.sin(a)+(.012 if h_ else .026)*math.sin(z)*math.cos(a)) for z in np.linspace(0,6.28,20)],.016,0x9c8f86)
    circ(p,0,0,.235,INK);circ(p,0,0,.215,0x6b5d55);circ(p,0,0,.185,0x352b28);circ(p,*F(0,-.03),.052,0xffa050);p.fill([F(-.030,0),F(.030,0),F(.048,.115),F(-.048,.115)],0xffa050);p.wear(.16,.20,9,.02);p.save('p1-seven',.95)
# ── dist04 시체들이 되살아난 밤
def rise(name,seed):
    """안에서 밀어 올린 흙: 벌어진 구덩이와 둘레로 쏟아진 흙덩이"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);u,v=(x-y)*.7071,(x+y)*.7071;n,n2,f=R(2.6,0),R(12,2,4),R(90,4,2);d=np.hypot(u/.92,v/.80)+(n-.5)*.34+(n2-.5)*.10;pit=np.clip((.36-d)/.10,0,1);rim=np.clip(1-np.abs(d-.50)/.17,0,1);out=np.clip((.92-d)/.30,0,1);lit=np.clip(.55-v*.9-u*.25+(n2-.5)*.6,0,1);c=rgb(0x4d4238)*np.ones((p.K,p.K,1),np.float32);c=c+(rgb(0x8f8878)-c)*(rim*lit*.8)[...,None];c=c+(rgb(0x2a231e)-c)*(rim*(1-lit)*.6)[...,None];c=c+(rgb(0x0b0908)-c)*pit[...,None];p.c=(c*(.70+.6*f[...,None])).astype(np.float32);p.a=(np.maximum(np.maximum(pit,rim*.95),out*.55)*np.clip((.985-r)/.10,0,1)).clip(0,1).astype(np.float32)
    for i in range(26):
        q,a=rs.uniform(.42,.90),rs.uniform(0,6.28);c_=F(q*math.cos(a)*.95,q*math.sin(a)*.82);s_=rs.uniform(.018,.055);P=[(c_[0]+s_*rs.uniform(.7,1.1)*math.cos(b),c_[1]+s_*rs.uniform(.7,1.1)*math.sin(b)) for b in np.linspace(0,6.28,8)[:-1]];p.fill([(z+.010,w+.014) for z,w in P],INK,.6);p.fill(P,(0x6d6354,0x5a5044,0x7f8784)[i%3]);p.fill(big([(z-.006,w-.008) for z,w in P],.5,c_),(0x8a7f6c,0x756a5a,0x9aa29e)[i%3],.8)
    p.save(name,.95,84)
def crestg(dim=False):
    """흙에 묻혀 있던 동료들의 문장: 깨진 돌판에 새긴 수호자의 문장에 달빛이 고인다. dim(R4113) = 문장을 돌보다 어둡게 새긴 판(싸움터 한가운데용: 달빛 색 창이 세로 막대로 보였다)"""
    p=Pad(seed=372);rs=np.random.RandomState(5);x,y,r,t,R=rad(p,372);A=np.linspace(0,6.2832,40,endpoint=False);Q=[pol(.93*rs.uniform(.965,1.0),a) for a in A];p.fill(Q,INK,.95);p.fill(big(Q,.975),0x66757a);p.fill(big(Q,.955),0x4f5e63);n=R(4,0);f=R(80,2,2);p.c=(p.c*(.78+.30*n+.20*f)[...,None]).astype(np.float32);p.ring(.80,.012,0x8fa6ac,.9)
    for i in range(36):a=i*math.pi/18;p.line([pol(.83,a),pol(.88 if i%3 else .905,a)],.012,0x8fa6ac,.85)
    crest(p,.70,*((0x39474c,0x2a363b) if dim else (0xbfe2ea,0x1b2428)))
    if dim:p.ring(.70,.0805,0x1b2428);p.ring(.70,.0434,0xbfe2ea)
    for i in range(5):a=i*1.26+.4;P,b=crack(rs,*pol(.10,a),a,8,.115,.30);crk(p,P,.026,0x12181a,None,.95)
    m=np.clip((R(2.2,7)-.58)/.06,0,1)*np.clip((r-.45)/.2,0,1);p.c=(p.c*(1-m[...,None])+rgb(0x3f4a38)*(.6+.8*R(60,9,2)[...,None])*m[...,None]).astype(np.float32);p.wear(.14,.20,9,0);p.save('p1-crest-dim' if dim else 'p1-crest',.95)
# ── dist03 무너진 성
def summon():
    """소환진에 남겨진 그림자: 자리를 옮겨도 사람의 그림자 하나가 그대로 남아 있다"""
    p=Pad(seed=381);circ(p,0,0,.955,0x15100e,.60);p.ring(.94,.040,INK,.9);p.ring(.94,.018,0xe08848);p.ring(.78,.012,0xe08848,.95);p.ring(.40,.010,0xe08848,.9);V=[pol(.78,k*2*math.pi/7+math.pi/4) for k in range(7)]
    for k in range(7):a,b=V[k],V[(k+3)%7];p.line([a,b],.024,INK,.9);p.line([a,b],.010,0xe08848,.95)
    cmdtext(p,.860,7,0xffc890,.030,.86)
    for v_ in V:circ(p,*v_,.056,INK);circ(p,*v_,.044,0xe08848);circ(p,*v_,.028,0x1a1210)
    m=np.zeros((p.K,p.K),np.uint8);cap=lambda a,b,w:cv2.line(m,*[tuple(int(q) for q in p.px([F(*z)])[0]) for z in(a,b)],255,int(w*p.K/2),cv2.LINE_AA,4);cap((0,-.30),(.02,.12),.20);cap((-.07,-.28),(-.20,.06),.075);cap((.08,-.28),(.22,-.02),.075);cap((-.03,.12),(-.09,.62),.10);cap((.05,.12),(.14,.62),.10);cap((.22,-.02),(.34,.56),.040);cv2.fillPoly(m,[p.px(E(.0,-.50,.095,.115))],255,cv2.LINE_AA,4);cv2.fillPoly(m,[p.px([F(-.14,-.34),F(.14,-.34),F(.20,.30),F(-.18,.30)])],255,cv2.LINE_AA,4)
    k=cv2.GaussianBlur(m,(0,0),4).astype(np.float32)/255;p.lay(cv2.GaussianBlur(m,(0,0),26).astype(np.float32)/255,0x0a0706,.75);p.lay(k,0x050303,.97);p.wear(.14,.20,9,.02);p.save('p1-summon',.95)
def shade():
    """한쪽으로 길게 누운 기둥 그림자"""
    p=Pad(N=512,seed=382);x,y=grd(p);n=cv2.resize(fbm(6,382,4),(p.K,p.K));e=.24+.10*(x*.5+.5);p.c[:]=rgb(0x0d0a09);p.a=(np.clip((e-np.abs(y)-(n-.5)*.03)/(.03+.10*(x*.5+.5)),0,1)*np.clip((x+.97)/.04,0,1)*np.clip((.97-x)/1.3,0,1)**.7*.86).astype(np.float32);p.save('p1-shade',.95,84)
def ashd(name,seed):
    """바람에 쌓인 재 둔덕"""
    p=Pad(N=512,seed=seed);x,y,r,t,R=rad(p,seed);u,v=x*.7071-y*.7071,x*.7071+y*.7071;n,n2=R(2.2,0),R(16,2,3);d=np.hypot(u/.95,v/.72)+(n-.5)*.42;h_=np.clip(1-d,0,1);w=np.sin((v+.10*np.sin(u*3)+n*.2)*44);l=np.clip(.60+(-(u*.2)-v*.9)*.55+(n2-.5)*.24+w*.09,0,1.1);p.c=((rgb(0x5a534e)*(1-l[...,None])+rgb(0xb9b1a8)*l[...,None])).astype(np.float32);rs=np.random.RandomState(seed);p.a=(np.clip(h_/.22,0,1)*np.clip((.985-r)/.06,0,1)).astype(np.float32)
    for _ in range(9):c_=pol(rs.uniform(0,.5),rs.uniform(0,6.28));circ(p,*c_,.012,0xff8a44)
    p.save(name,.92,84)
# ── dist02 늪지대의 뿔악마
def north():
    """북쪽을 가리키는 돌: 넷 가운데 북쪽 바늘만 빛나고 나머지는 이끼에 덮였다"""
    p=Pad(seed=391);rs=np.random.RandomState(4);x,y,r,t,R=rad(p,391);A=np.linspace(0,6.2832,36,endpoint=False);Q=[pol(.94*rs.uniform(.965,1.0),a) for a in A];p.fill(Q,INK,.95);p.fill(big(Q,.975),0x6f8684);p.fill(big(Q,.95),0x52686a);n=R(4,0);f=R(90,2,2);p.c=(p.c*(.78+.30*n+.20*f)[...,None]).astype(np.float32);p.ring(.82,.022,0x1c2a2c,.95);p.ring(.82,.009,0x9ac6be,.95);p.ring(.50,.012,0x1c2a2c,.9)
    for i in range(32):a=i*math.pi/16;p.line([pol(.735 if i%4 else .69,a),pol(.80,a)],.012,0x9ac6be if i%4==0 else 0x1c2a2c,.95)
    for k,(a,c,l) in enumerate(((math.pi/2,0x33484a,.58),(math.pi,0x33484a,.58),(-math.pi/2,0x33484a,.58),(0,0xc8fff0,.80))):
        f_=lambda u,v:F(u*math.cos(a)-v*math.sin(a),-(v*math.cos(a)+u*math.sin(a)));P=[f_(0,l),f_(.120,.09),f_(0,.0),f_(-.120,.09)];p.fill(big(P,1.10,f_(0,l*.4)),INK);p.fill(P,c);p.fill([f_(0,l),f_(.120,.09),f_(0,.0)],int(0x86d8c6) if k==3 else 0x273a3c)
    circ(p,0,0,.105,INK);circ(p,0,0,.086,0x9ac6be);circ(p,0,0,.050,0x1c2a2c)
    m=np.clip((R(2.4,7)-.52)/.05,0,1)*np.clip((x+y)*2.2+.55,0,1);g=R(60,9,2);p.c=(p.c*(1-m[...,None])+rgb(0x5d7a4c)*(.55+.9*g[...,None])*m[...,None]).astype(np.float32);p.wear(.10,.20,9,0);p.save('p1-north',.95)
def sky(name,seed,face=0):
    """가라앉은 수면: 구름 낀 하늘이 비치거나, 그 아래 눈 감은 동료의 얼굴이 떠오른다"""
    p=Pad(N=768,seed=seed);x,y,r,t,R=rad(p,seed);u,v=(x-y)*.7071,(x+y)*.7071;n,n2=R(2.4,0),R(5,3,5);d=np.hypot(u/.94,v/.76)+(n-.5)*.30;m=np.clip((.88-d)/.05,0,1);c=rgb(0x16343c)+(rgb(0x3f7f88)-rgb(0x16343c))*np.clip(.5-v*.5,0,1)[...,None]
    if not face:cl=np.clip((n2-.48)/.30,0,1)**1.3;c=c+(rgb(0xc4dcdc)-c)*(cl*.62)[...,None]
    w=np.sin((np.hypot(u,v*1.3)+(n-.5)*.10)*44)*np.clip((np.hypot(u,v)-.45)/.3,0,1);c=c+(rgb(0xa9d4d2)-c)*(np.clip((w-.72)/.28,0,1)*.55)[...,None];p.c=c.astype(np.float32);p.a=(m*(.86+.1*n)).astype(np.float32)
    if face:
        rs=np.random.RandomState(seed);B=lambda P,q:cv2.GaussianBlur(cv2.fillPoly(np.zeros((p.K,p.K),np.uint8),[p.px(P)],255,cv2.LINE_AA,4),(0,0),q).astype(np.float32)/255
        HA=[F(u,v_) for u,v_ in((.30,-.02),(.34,-.24),(.22,-.46),(-.02,-.52),(-.28,-.44),(-.48,-.30),(-.66,-.32),(-.74,-.16),(-.60,-.06),(-.70,.06),(-.50,.10),(-.34,.08),(-.28,.26),(-.20,.0),(.0,-.10),(.20,-.10))]
        p.lay(B(HA,14),0x0c1e22,.92)
        for k in range(20):q0=k/19;P=[F(.26-.16*q0-t*(.62+.30*rs.rand()),-.36+.40*q0*.9-.12*math.sin(t*2.4+q0*2)+.10*t*t) for t in np.linspace(0,1,14)];p.line(P,.016,(0x2b4a4c,0x16302f)[k%2],.85,.8)
        FC=[F(u,v_) for u,v_ in((0,-.34),(.15,-.32),(.245,-.20),(.255,-.02),(.215,.16),(.12,.32),(0,.385),(-.12,.32),(-.215,.16),(-.255,-.02),(-.245,-.20),(-.15,-.32))];p.lay(B(FC,5),0x7f9f98,.97);p.lay(B(big(FC,.72,F(.02,-.04)),22),0xb4cbc2,.75)
        for s_ in(-1,1):p.line([F(s_*(.045+.135*q),-.045+.030*math.sin(q*3.1)) for q in np.linspace(0,1,9)],.016,0x1f3436);p.line([F(s_*(.045+.145*q),-.13-.022*math.sin(q*3.1)) for q in np.linspace(0,1,9)],.016,0x46625f);p.lay(B([F(s_*.11+.075*math.cos(t),-.075+.045*math.sin(t)) for t in np.linspace(0,6.28,20)],9),0x4a6a68,.55)
        p.line([F(.014,-.05),F(.030,.085),F(-.004,.105)],.012,0x4f706c);p.line([F(-.065,.205),F(-.02,.196),F(0,.202),F(.02,.196),F(.065,.205)],.016,0x3a5655);p.line([F(-.035,.243),F(.035,.243)],.009,0x557672)
        [p.line([F(u0-t*.5,v0-.05*math.sin(t*3)+.05*t) for t in np.linspace(0,1,10)],.014,0x16302f,.8,.85) for u0,v0 in((.20,-.30),(.12,-.33),(.22,-.24))]
        g=cv2.resize(fbm(8,seed+8,4,(1,3)),(p.K,p.K));w=np.sin((v+(n-.5)*.1)*50+np.sin(u*5));p.c=(p.c+(rgb(0x2c5c60)-p.c)*(.20+.22*g)[...,None]+(rgb(0xa9d4d2)-p.c)*(np.clip((w-.86)/.14,0,1)*.28)[...,None]).astype(np.float32);p.a*=np.clip(m*1.2,0,1)
    p.save(name,.95,84)
# ── dist01 거미동굴
def web(sword=True):
    """거미줄 진: 여덟 가닥 굵은 줄, 겹겹의 가로줄, 가운데 흰 날개와 보라검"""
    p=Pad(seed=401);rs=np.random.RandomState(5);circ(p,0,0,.95,0x17121e,.55);n=16;A=[i*2*math.pi/n+math.pi/4+rs.uniform(-.03,.03) for i in range(n)];W,Wk=0xd6cfe2,0x0f0c14
    RR=[.20,.29,.38,.48,.58,.69,.80,.91] if sword else [.055,.11,.17,.24,.32,.40,.49,.58,.69,.80,.91]
    for w,c in((.024,Wk),(.010,W)):
        for i,a in enumerate(A):p.line([(0,0),pol(.96,a)],w*(1.7 if i%2==0 else 1),c,.96)
        for j,r_ in enumerate(RR):
            for i in range(n):
                a,b=A[i],A[(i+1)%n]+(2*math.pi if i==n-1 else 0);p.line([pol(r_*(1-.16*math.sin(math.pi*q)),a+(b-a)*q) for q in np.linspace(0,1,8)],w,c,.94)
    for _ in range(46):i=rs.randint(n);circ(p,*pol(RR[rs.randint(len(RR))],A[i]),rs.uniform(.010,.018),0xf2ecfa)
    if not sword:p.wear(.08,.20,9,.02);return p.save('p1-web-bare',.95)  # R4099: 보스가 서는 한가운데의 납작한 칼과 날개가 푸른 기둥처럼 보여 싸움을 가렸다 → 거미줄만
    for s_ in(-1,1):
        for k in range(7):
            b=-1.35+k*.27;P0=(s_*.05,-.02+k*.018);l=.40-.030*k;dr=(s_*math.cos(b),math.sin(b));nx=(-dr[1],dr[0]);w=.036;G=lambda q,o:F(P0[0]+dr[0]*l*q+nx[0]*o,P0[1]+dr[1]*l*q+nx[1]*o);Q=[G(q,w*math.sin(math.pi*q**.7)) for q in np.linspace(0,1,10)]+[G(q,-w*math.sin(math.pi*q**.7)) for q in np.linspace(1,0,10)];p.fill(big(Q,1.12,G(.5,0)),Wk);p.fill(Q,(0xe8e4f0,0xc9c3d8)[k%2])
    S=[F(0,-.50),F(.050,-.38),F(.040,.20),F(-.040,.20),F(-.050,-.38)];p.fill(big(S,1.14),Wk);p.fill(S,0xb48af0);p.fill([F(0,-.50),F(.050,-.38),F(.040,.20),F(0,.20)],0x7f56c4);p.fill([F(-.13,.20),F(.13,.20),F(.13,.25),F(-.13,.25)],0xd8b060);p.fill([F(-.022,.25),F(.022,.25),F(.022,.42),F(-.022,.42)],0x4a3450);circ(p,*F(0,.44),.034,0xd8b060);p.wear(.08,.20,9,.02);p.save('p1-web',.95)
def silk(name,seed):
    """바닥에 엉겨 붙은 거미줄"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);n=11;A=np.sort([i*2*math.pi/n+rs.uniform(-.16,.16) for i in range(n)]);L=[rs.uniform(.70,.95) for _ in A];x,y,r,t,R=rad(p,seed);p.c[:]=rgb(0xb9b0c6);p.a=(np.clip(1-r/.8,0,1)**1.5*.26).astype(np.float32)
    for a,l in zip(A,L):p.line([(0,0),pol(l,a)],.022,0x17121e,.7);p.line([(0,0),pol(l,a)],.010,0xd6cfe2,.95)
    for r_ in(.16,.30,.45,.62,.80):
        for i in range(n):
            j=(i+1)%n;a,b=A[i],A[j]+(6.2832 if j==0 else 0);q0,q1=r_*L[i],r_*L[j]
            if rs.rand()<.14:continue
            P=[pol((q0+(q1-q0)*q)*(1-.18*math.sin(math.pi*q)),a+(b-a)*q) for q in np.linspace(0,1,8)];p.line(P,.018,0x17121e,.6);p.line(P,.008,0xd6cfe2,.92)
    p.save(name,.92)
def bones():
    """부딪쳐 떨어진 뼈"""
    p=Pad(N=768,seed=404);rs=np.random.RandomState(6)
    for i in range(24):
        c=pol(.84*math.sqrt(rs.uniform(.01,1)),i*2.4);a=rs.uniform(0,6.28);l=rs.uniform(.08,.17);q=(0xcfc4aa,0xb8ad94,0xded4bc)[i%3];f=lambda u,v:rot([(u,v)],a,*c)[0]
        for o,cc,k in(((.010,.014),INK,1.25),((0,0),q,1.)):
            g=lambda u,v:tuple(np.add(f(u,v),o));al=.65 if cc==INK else 1;p.line([g(-l,0),g(l,0)],.030*k,cc,al);[circ(p,*g(s_*l,z*.018),.024*k,cc,al) for s_ in(-1,1) for z in(-1,1)]
        p.line([f(-l*.8,-.006),f(l*.8,-.006)],.007,0xf2ead6,.8)
    p.save('p1-bones',.94)
# ── dist00 악마화 나무의 정원
def tree():
    """악마화 나무의 뿌리 자리: 붉게 뛰는 중심에서 굵은 뿌리가 판돌을 가르며 뻗는다"""
    p=Pad(seed=411);rs=np.random.RandomState(9);p.ring(.94,.030,INK,.7);p.ring(.94,.012,0xb8b49c);p.ring(.86,.008,0xb8b49c,.8);[p.line([pol(.865,i*math.pi/18),pol(.935,i*math.pi/18)],.009,0xb8b49c,.8) for i in range(36)]
    for i in range(8):a=i*math.pi/4+math.pi/8;leaf(p,a,.60,.24,.058,INK);leaf(p,a,.61,.22,.046,0xb8b49c,0x6d6a58);leaf(p,a+.24,.66,.15,.034,0x8f8c76);leaf(p,a-.24,.66,.15,.034,0x8f8c76)
    for i in range(11):
        a=i*2*math.pi/11+rs.uniform(-.15,.15);P,b=crack(rs,*pol(.06,a),a,9,.108 if i%2 else .085,.30);p.line([(u+.014,v+.018) for u,v in P],.140,0x0a0a08,.6,.75);p.line(P,.122,0x14130f,1,.78);p.line(P,.076,0x37322b,1,.78);p.line([(u-.014,v-.014) for u,v in P],.020,0x7d7462,.9,.8)
        for s_ in(-1,1):Q,_=crack(rs,*P[4+(s_>0)],b+s_*rs.uniform(.6,1.0),4,.075,.35);p.line(Q,.054,0x14130f,1,.8);p.line(Q,.028,0x37322b,1,.8)
    circ(p,0,0,.215,0x14130f);circ(p,0,0,.180,0x37322b)
    for k in range(6):a=k*math.pi/3;P,_=crack(rs,*pol(.05,a),a,3,.050,.4);p.line(P,.026,0xb0403a,.95,.6)
    circ(p,0,0,.092,0x7a1f24);circ(p,0,0,.064,0xd8564a);circ(p,-.014,-.014,.030,0xffb494);p.wear(.06,.20,9,.02);p.save('p1-tree',.96)
def up_(P,x=0,y=0,k=1.):
    """똑바로 그린 그림(오른쪽 +x, 위 +y)을 화면에서 바로 서 보이게 바닥 방향으로 돌린다"""
    q=.70711*k;return [((x+u)*q-(y+v)*q,-(x+u)*q-(y+v)*q) for u,v in P]
def world():
    """날개에 안긴 세상: 천사들이 돌보던 세상의 문장을 악마화 나무의 뿌리가 한쪽부터 삼킨다"""
    p=Pad(N=1280,seed=431);rs=np.random.RandomState(12);W=0xd6dad6;W2=0x8d9695;D=0x39434a;B=0x6f8fb4
    p.ring(.95,.034,INK,.7);p.ring(.95,.016,W);p.ring(.835,.010,W,.9);p.ring(.80,.005,W2,.9)
    for i in range(24):
        a=i*math.pi/12;P=[(.865*math.cos(a-.045),.865*math.sin(a-.045)),(.92*math.cos(a),.92*math.sin(a)),(.865*math.cos(a+.045),.865*math.sin(a+.045)),(.848*math.cos(a),.848*math.sin(a))];p.fill(P,W if i%2==0 else B,.95)
    # 세상: 경선과 위선이 도는 둥근 바탕
    circ(p,0,0,.300,INK,.8);circ(p,0,0,.284,0x3f5670);circ(p,0,0,.262,0x55718f);
    for k in(-.62,0,.62):p.line(up_([(.262*math.sin(t)*k,.262*math.cos(t)) for t in np.linspace(0,math.pi,30)]),.009,W,.9);p.line(up_([(-.262*math.sin(t)*k,-.262*math.cos(t)) for t in np.linspace(0,math.pi,30)]),.009,W,.9) if k else None
    for v in(-.13,0,.13):r=math.sqrt(max(0,.262**2-v*v));p.line(up_([(-r+2*r*i/16,v+.030*math.sin(math.pi*i/16)*(1 if v<=0 else -1)) for i in range(17)]),.009,W,.9)
    p.ring(.284,.014,W)
    # 양쪽에서 감싸 안는 날개: 깃 세 켜
    for q in(-1,1):
        for r,(R0,n,l,w,c,c2) in enumerate(((.40,11,.36,.046,W,W2),(.375,9,.24,.040,0xb9c2c4,W2),(.35,7,.15,.034,W,None))):
            for i in range(n):
                t=(i+.3)/n;a=math.radians(-62+138*t);x,y=R0*math.cos(a),R0*math.sin(a)*1.02;b=a-math.radians(20+44*(1-t))*(1 if 1 else 0);L=l*(.72+.42*math.sin(math.pi*t));P=[]
                for j in range(9):u=j/8;v=w*math.sin(math.pi*min(1,u*.86+.10))**.6;P.append((L*u,v))
                P=P+[(u,-v) for u,v in P[::-1]];Q=[(q*(x+u*math.cos(b)-v*math.sin(b)),y+u*math.sin(b)+v*math.cos(b)) for u,v in P];Q=[(u,v) if math.hypot(u,v)<.79 else (u*.79/math.hypot(u,v),v*.79/math.hypot(u,v)) for u,v in Q];p.fill(up_([(u+.008,v-.010) for u,v in Q]),INK,.75);p.fill(up_(Q),c);p.line(up_([Q[0],Q[8]]),.006,c2 or W2,.9)
    # 위의 별빛
    for k,(l,w) in enumerate(((.17,.040),(.09,.030))):
        for i in range(4):a=i*math.pi/2+k*math.pi/4+math.pi/2;P=[(l*math.cos(a),.575+l*math.sin(a)),(w*math.cos(a+.9),.575+w*math.sin(a+.9)),(0,.575),(w*math.cos(a-.9),.575+w*math.sin(a-.9))];p.fill(up_(P),0xf0ead0)
    # 뿌리: 화면 위쪽(나무가 있는 쪽)에서 들어와 오른쪽 날개를 덮는다
    for i,(x,y,a,n,w) in enumerate(((.60,.76,-2.35,11,.100),(.86,.42,-2.75,10,.086),(.28,.93,-1.85,9,.078),(.93,.05,2.95,8,.066))):
        P,b=crack(rs,x,y,a,n,.105,.34);Q=lambda P,u=0,v=0:up_([(s_+u,t+v) for s_,t in P]);p.line(Q(P,.010,-.014),w*1.18,0x0a0a08,.55,.78);p.line(Q(P),w,0x14130f,1,.80);p.line(Q(P),w*.62,0x37322b,1,.80);p.line(Q(P,-.008,.012),w*.16,0x7d7462,.9,.8)
        for j in(3,5,7):
            if j<len(P):R_,_=crack(rs,*P[j],a+(-1)**j*rs.uniform(.6,1.1),5,.070,.4);p.line(Q(R_),w*.42,0x14130f,1,.82);p.line(Q(R_),w*.22,0x37322b,1,.82)
    p.wear(.08,.22,9,.02);p.save('p1-world',.95)
def petals():
    """재빛 장미 꽃잎과 떨어진 흰 깃"""
    p=Pad(N=768,seed=412);rs=np.random.RandomState(10)
    for i in range(52):
        c=pol(.88*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28));a=rs.uniform(0,6.28);s_=rs.uniform(.026,.046);q=(0x8d5a62,0x6d5560,0xa88a8a,0x3a3038)[i%4];P=rot([(s_*math.cos(t),s_*.68*math.sin(t)*(1 if math.cos(t)<.7 else .5)) for t in np.linspace(0,6.28,16)],a,*c);p.fill([(u+.008,v+.010) for u,v in P],INK,.6);p.fill(P,q);p.fill(big(P,.5,c),min(0xffffff,q+0x1c1816),.7)
    for i in range(7):c=pol(.70*math.sqrt(rs.uniform(0,1)),rs.uniform(0,6.28));l=rs.uniform(.13,.19);b=rs.uniform(0,6.28);leaf(p,b,-l*.5,l*1.04,.038,INK,None,.7,c[0]+.010,c[1]+.012);leaf(p,b,-l*.5,l,.031,0xe4e4e0,0x8a8a88,1,*c)
    p.save('p1-petals',.93)
def sap(name,seed):
    """배어 나와 굳은 호박빛 나무진: 가장자리는 짙은 갈색, 속은 맑은 금빛, 위쪽에 하늘 한 줄"""
    p=Pad(N=512,seed=seed);x,y,r,t,R=rad(p,seed);n,n2=R(2.6,0),R(9,2,4);d=r+(n-.5)*.66+(n2-.5)*.08;m=np.clip((.62-d)/.035,0,1);h_=np.clip((.62-d)/.18,0,1);u,v=(x-y)*.7071,(x+y)*.7071;gl=np.clip(1-np.abs(d-.50)/.045,0,1)*np.clip(-v*1.4-u*.5+.35,0,1);c=rgb(0x5a3418)+(rgb(0xb07a34)-rgb(0x5a3418))*np.clip(h_*(.55+.7*n),0,1)[...,None];c=c+(rgb(0xffeabc)-c)*(gl*.80)[...,None];p.c=c.astype(np.float32);p.a=(m*.80).astype(np.float32);p.save(name,.95,84)
ALL=dict(webbare=lambda:web(False),world=world,mask=mask,jmark=jmark,winla=lambda:winl('p1-winl-a',(0x7fa8ff,0x9f8cff,0x6fd0f0,0xc8d6ff)),winlb=lambda:winl('p1-winl-b',(0xffc060,0xff9a58,0xffe090,0xe8806a)),feather=feather,words=words,vial=vial,moon=moon,seal=seal,sila=lambda:sil('p1-sil-a',322,0),silb=lambda:sil('p1-sil-b',323,1),rootc=rootc,embrace=embrace,rx=rx,after=after,dual=dual,vortex=vortex,rifta=lambda:rift('p1-rift-a',352),riftb=lambda:rift('p1-rift-b',356),seven=seven,risea=lambda:rise('p1-rise-a',371),riseb=lambda:rise('p1-rise-b',375),crestg=crestg,crestdim=lambda:crestg(True),summon=summon,shade=shade,ashda=lambda:ashd('p1-ashd-a',383),ashdb=lambda:ashd('p1-ashd-b',386),north=north,skya=lambda:sky('p1-sky-a',392),skyb=lambda:sky('p1-sky-b',396),facea=lambda:sky('p1-face',393,1),web=web,silka=lambda:silk('p1-silk-a',402),silkb=lambda:silk('p1-silk-b',403),bones=bones,tree=tree,petals=petals,sapa=lambda:sap('p1-sap-a',413),sapb=lambda:sap('p1-sap-b',415))
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
