# 2부 띠(가로로 되풀이, 2:1): 검은 신호선, 갈라진 얼음길, 실타래와 붉은 깔개, 탄 자국, 기름 끌린 길, 검은 물마루, 거울 가루 길, 쓰레기 사이 길, 기도문 줄
from f_p3 import *
def sig():
    """검은 신호선 세 가닥: 가운데 한 가닥만 푸른빛이 흐른다"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x0a0b0e)
    for q,r,k,wb,ph in((-.42,.17,0x23262f,.10,0),(.42,.17,0x1c1f27,.10,2.6),(.0,.24,0x2c303b,.07,1.2)):tubes(c,a,q,r,k,wb,ph)
    yy=.0+.07*np.sin(2*np.pi*u+1.2)+.028*np.sin(4*np.pi*u+2.4);g=np.clip(1-np.abs(v-yy)/.040,0,1);c+=(rgb(0x9fc0ff)-c)*g[...,None]
    for x in(w*.18,w*.68):bar(c,a,x-17,x+17,h*.16,h*.84,0x0b0c10,1);bar(c,a,x-12,x+12,h*.18,h*.82,0xa88c50,1,.6)
    save('p2-sig',c,a*.98);e=np.clip(1-np.abs(v-yy)/.22,0,1)**2*(.30+.70*np.clip(wrapn(5,1.2,261,3)*2.4-.8,0,1));save('p2-sig-glow',np.zeros((h,w,3),np.float32)+rgb(0x86a8ff),e)
def icep():
    """발 디딘 만큼 갈라진 얼음길: 눈이 다져진 자리와 이어진 금"""
    rs=np.random.RandomState(8);a,d=edge(271,.80,.22);n=wrapn(8,4,272,5);c=rgb(0x2f4152)*(.74+.52*n)[...,None];K=np.zeros((h,w),np.uint8);L=np.zeros((h,w),np.uint8)
    for q in range(3):
        y=h*(.30+.20*q);P=[(x,y+rs.uniform(-.10,.10)*h) for x in np.linspace(0,w,15)];P[-1]=(w,P[0][1]);cv2.polylines(K,[np.int32(P)],False,255,15,cv2.LINE_AA);cv2.polylines(L,[np.int32(P)],False,255,5,cv2.LINE_AA)
        for i in range(2,13,3):x,y_=P[i];b=rs.choice((-1,1));Q=[(x,y_),(x+rs.uniform(20,50),y_+b*rs.uniform(30,60)),(x+rs.uniform(40,90),y_+b*rs.uniform(70,120))];cv2.polylines(K,[np.int32(Q)],False,255,9,cv2.LINE_AA);cv2.polylines(L,[np.int32(Q)],False,255,3,cv2.LINE_AA)
    k=(K/255.*.9)[...,None];c=c*(1-k)+rgb(0x0e151c)*k;k=(L/255.*.95)[...,None];c=c*(1-k)+rgb(0x9fd6ee)*k;save('p2-icepath',c,a*(.80+.16*(K/255.)))
def carpet():
    """붉은 깔개 길: 금 테 두 줄과 한가운데 이어진 하얀 실"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x1c0708);bar(c,a,-4,w+4,h*.06,h*.94,0x240a0c,1);bar(c,a,-4,w+4,h*.08,h*.92,0x86242a,1)
    for y in(.15,.85):bar(c,a,-4,w+4,h*y-7,h*y+7,0x2a0d0c,1);bar(c,a,-4,w+4,h*y-4,h*y+4,0xc79a4c,1)
    for i in range(8):
        x=(i+.5)*w/8
        for s_ in(-1,1):poly(c,a,[(x-24,h*(.5+s_*.21)),(x,h*(.5+s_*.27)),(x+24,h*(.5+s_*.21)),(x,h*(.5+s_*.15))],0xa8763c,.8)
    F=wrapn(160,80,281,2);N=wrapn(5,3,282,4);c*=(.76+.26*F+.24*N)[...,None]
    for ph,am,cc in((0,.05,0xe9e2d2),(2.2,.07,0xbdb3a2)):yy=am*np.sin(2*np.pi*u+ph)+am*.5*np.sin(6*np.pi*u+ph);g=np.clip(1-np.abs(v-yy)/.018,0,1);sh=np.clip(1-np.abs(v-yy-.03)/.03,0,1)*.5;c*=(1-sh*(1-g))[...,None];c+=(rgb(cc)-c)*g[...,None]
    save('p2-carpet',c,a*.97)
def char():
    """불길이 지나간 자국: 숯이 된 깔개, 가장자리의 가는 불씨"""
    n=wrapn(5,2.4,291,5);n2=wrapn(22,11,292,4);F=wrapn(130,64,293,2);d=np.abs(v)+(n-.5)*.60+(n2-.5)*.20;c=rgb(0x15110e)*(.6+.9*n2)[...,None];s_=np.clip((n2-.56)/.10,0,1)*np.clip((.50-d)/.2,0,1);c=c+(rgb(0x7f7871)*(.7+.5*F)[...,None]-c)*(s_*.6)[...,None];em=np.clip(1-np.abs(d-.60)/.022,0,1)*np.clip((n2-.45)*6,0,1);c+=(rgb(0xef7c36)-c)*(em*.9)[...,None];save('p2-char',c,np.clip((.76-d)/.16,0,1)*.94)
def mop():
    """대걸레가 지나간 길: 그을음 사이로 드러난 깨끗한 줄"""
    n=wrapn(3,40,301,4);n2=wrapn(6,3,302,4);yy=.05*np.sin(2*np.pi*u);c=np.zeros((h,w,3),np.float32)+rgb(0xa7776a);a=np.clip((.60-np.abs(v-yy)-(n2-.5)*.10)/.05,0,1)*(.16+.34*np.clip(n*1.7-.35,0,1));e=np.clip(1-np.abs(np.abs(v-yy)-.60)/.05,0,1)*.45;c=np.where((e>a)[...,None],rgb(0x1b1412),c);save('p2-mop',c,np.maximum(a,e))
def crest():
    """검은 바다의 물마루: 말려 올라간 흰 거품과 그 앞의 깊은 골"""
    n=wrapn(6,3,311,5);n2=wrapn(40,20,312,4);yy=-.18+.10*np.sin(2*np.pi*u)+.05*np.sin(6*np.pi*u+1)+.16*(n-.5);d=v-yy;a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x0a1016)
    back=np.clip(1+d/.55,0,1)*(d<0);front=np.clip(1-d/.62,0,1)*(d>=0);a=np.maximum(back*.70,front*.88);k=np.clip(1-np.abs(d+.06)/.22,0,1);c+=(rgb(0x4d6b7c)-c)*(k*.75)[...,None];f=np.clip(1-np.abs(d)/.085,0,1)*np.clip(1.5-np.abs(n2-.5)/.16,0,1);c+=(rgb(0xdceaf0)-c)*(np.clip(f,0,1)*.92)[...,None];g=np.clip((n2-.60)/.04,0,1)*np.clip(1-d/.40,0,1)*(d>0);c+=(rgb(0xb9d0da)-c)*(g*.7)[...,None];save('p2-wave',c,a)
def glass():
    """유리 가루 길: 양옆으로 쓸어 둔 거울 조각"""
    rs=np.random.RandomState(14);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x55606a)
    for _ in range(150):
        s_=rs.choice((-1,1));Y=h*(.5+.5*s_*(.62+rs.normal(0,.13)));X=rs.uniform(0,w);r=rs.uniform(7,26);q=np.sort(rs.uniform(0,6.28,4));P=[(X+r*math.cos(t),Y+r*.8*math.sin(t)) for t in q];poly(c,a,[(x+3,y+5) for x,y in P],0x14171b,.7);poly(c,a,P,int(rs.choice((0x9fb2c2,0xc4d2dc,0x7288a0,0xe6eef2))),1)
    save('p2-glass',c,a*.95)
def path():
    """쓰레기 더미 사이로 겨우 난 길: 닳은 널과 양옆에 밀린 종이"""
    rs=np.random.RandomState(15);n=wrapn(6,3,321,5);a=np.clip((.60-np.abs(v)-(n-.5)*.20)/.14,0,1)*.40;c=np.zeros((h,w,3),np.float32)+rgb(0xa08e66);c*=(.80+.35*wrapn(120,60,322,2))[...,None]
    for _ in range(64):
        s_=rs.choice((-1,1));Y=h*(.5+.5*s_*(.68+rs.normal(0,.10)));X=rs.uniform(0,w);r=rs.uniform(16,34);t=rs.uniform(0,3.14);e=rs.uniform(.55,.8);f=lambda p,q:(X+r*(p*math.cos(t)-q*e*math.sin(t)),Y+r*(p*math.sin(t)+q*e*math.cos(t)));P=[f(-1,-1),f(1,-1),f(1,1),f(-1,1)];poly(c,a,[(x+4,y+6) for x,y in P],0x15120b,.6);poly(c,a,P,int(rs.choice((0xc9bfa2,0xb0a688,0x8a8d86,0x7c5a3c))),1);poly(c,a*0,[f(-.7,-.35),f(.6,-.35),f(.6,-.15),f(-.7,-.15)],0x6d6656,.7);poly(c,a*0,[f(-.7,.15),f(.4,.15),f(.4,.35),f(-.7,.35)],0x6d6656,.7)
    save('p2-path',c,a*.95)
def tapeb():
    """관찰실 안내선: 청록 줄과 화살표 없는 고른 눈금, 가운데 잔잔한 파형"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x2b3c42);bar(c,a,-4,w+4,h*.12,h*.88,0x33464d,.92);[bar(c,a,-4,w+4,h*y-7,h*y+7,0x6fd0c4,1) for y in(.18,.82)]
    x=np.arange(w);U=(x/w*2)%1;y=.5-(.20*np.exp(-((U-.5)/.030)**2)-.10*np.exp(-((U-.555)/.035)**2)-.05*np.exp(-((U-.44)/.03)**2)+.04*np.exp(-((U-.68)/.05)**2));K=np.zeros((h,w),np.uint8);cv2.polylines(K,[np.int32(np.stack([x,y*h],1))],False,255,20,cv2.LINE_AA);k=(K/255.)[...,None];c=c*(1-k)+rgb(0x152227)*k;K[:]=0;cv2.polylines(K,[np.int32(np.stack([x,y*h],1))],False,255,9,cv2.LINE_AA);k=(K/255.)[...,None];c=c*(1-k)+rgb(0x9ff0e2)*k;save('p2-line',c,a)
def pray():
    """기도문 줄과 그 위를 가로지르는 전선"""
    rs=np.random.RandomState(17);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x201c1a);bar(c,a,-4,w+4,h*.10,h*.90,0x2b2624,.88);[bar(c,a,-4,w+4,h*y-5,h*y+5,0xb99a62,1) for y in(.14,.86)]
    for y in(.30,.70):
        X=10
        while X<w-60:l=rs.uniform(24,90);bar(c,a,X,min(w-14,X+l),h*y-15,h*y+15,0xd8c79c,.85);X+=l+22
    tubes(c,a,0,.10,0x20232b,.20,.6);yy=.20*np.sin(2*np.pi*u+.6)+.08*np.sin(4*np.pi*u+1.2);g=np.clip(1-np.abs(v-yy)/.020,0,1);c+=(rgb(0x8fb4d8)-c)*g[...,None];save('p2-pray',c,a)
def bank():
    """길 양옆으로 이어진 쓰레기 둔덕: 가운데가 두껍고 가장자리는 흩어진다"""
    rs=np.random.RandomState(67);n=wrapn(5,2.4,311,5);n2=wrapn(22,11,312,4);d=np.abs(v)+(n-.5)*.62+(n2-.5)*.16;c=rgb(0x1c1812)*(.7+.7*n2)[...,None];a=(np.clip((.74-d)/.20,0,1)*.62).astype(np.float32);c=c.astype(np.float32);K=h*.55
    I=sorted(((rs.uniform(0,w),h*.5+h*.5*np.clip(rs.normal(0,.30),-.66,.66)) for _ in range(125)),key=lambda q:-abs(q[1]-h*.5))
    def put(P,q,al=1.,sh=.05):
        for dx in(-w,0,w):
            Q=[(x+dx,y) for x,y in P]
            if max(x for x,_ in Q)<-60 or min(x for x,_ in Q)>w+60:continue
            if sh:poly(c,a,[(x+K*sh,y+K*sh*1.1) for x,y in Q],0x0a0908,.60)
            poly(c,a,Q,q,al)
    for i,(cx,cy) in enumerate(I):
        t_=rs.uniform(0,6.28);C,S_=math.cos(t_),math.sin(t_);f=lambda L:[(cx+K*(x*C-y*S_),cy+K*(x*S_+y*C)) for x,y in L];k=i%6;ch=lambda *q:int(rs.choice(q))
        if k in(0,3):x,y=rs.uniform(.14,.24),rs.uniform(.10,.17);put(f([(-x,-y),(x,-y*.9),(x*.96,y),(-x,y)]),ch(0xcfc4a2,0xb3a98c,0xded3b2,0xa59d86));put(f([(-x*.7,-y*.25),(x*.6,-y*.25),(x*.6,-y*.12),(-x*.7,-y*.12)]),0x5a5546,.8,0)
        elif k==1:put(f([(-.17,-.08),(.17,-.08),(.17,.08),(-.17,.08)]),ch(0xb8583c,0x5f8894,0xb0b6b9,0xc09c42));put(f([(.12,-.08),(.17,-.08),(.17,.08),(.12,.08)]),0xb0b2ae,1,0)
        elif k==2:put(f([(-.26,-.19),(.26,-.19),(.26,.19),(-.26,.19)]),0x3a3835);put(f([(-.22,-.15),(.03,-.15),(.03,.15),(-.22,.15)]),0xb4a884,1,0);put(f([(.07,-.15),(.22,-.15),(.22,-.02),(.07,-.02)]),0x693c28,1,0);put(f([(.07,.02),(.22,.02),(.22,.15),(.07,.15)]),0x4a5532,1,0)
        elif k==4:
            P=[(.34*rs.uniform(.7,1.05)*math.cos(b),.28*rs.uniform(.7,1.05)*math.sin(b)) for b in np.linspace(0,5.7,11)];put(f(P),ch(0x4a4c55,0x566872,0x8b9296),1,.08)
            for q in(1,4,7,9):x,y=P[q];put(f([(x*.86,y*.86),(x*.86+.022,y*.86+.030),(.03,.01),(-.01,-.02)]),0x23252a,.62,0)
            put(f([(x*.62-.03,y*.62-.03) for x,y in P[6:10]]+[(-.02,-.02)]),0xc3cad0,.38,0);put(f([(-.065,-.03),(-.02,-.075),(.03,-.06),(.07,-.02),(.03,.045),(-.04,.04)]),0x1f2126,1,.03);put(f([(-.03,-.02),(.01,-.045),(.04,-.01),(.0,.02)]),0x8a939a,.9,0)
        else:put(f([(-.055,-.18),(.055,-.18),(.055,.06),(.03,.12),(.03,.20),(-.03,.20),(-.03,.12),(-.055,.06)]),ch(0x64885a,0x7a5c40,0x93a8ad))
    save('p2-bank',c,a*np.clip((1-np.abs(v))/.06,0,1))
ALL=dict(bank=bank,sig=sig,icep=icep,carpet=carpet,char=char,mop=mop,crest=crest,glass=glass,path=path,line=tapeb,pray=pray)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
