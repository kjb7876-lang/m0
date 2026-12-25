# 2부 바닥 그림(투명 판): 검은 태양, 얼음 밑 전선, 여섯 뿔 별, 숯 자국, 무대 조명, 위 주름, 깨진 거울, 흩어진 편지, 창틈 아침빛, 일흔두 인장, 겹친 파형, 기도문
from d_p3 import *
GO,WH,TE2,RD2=0xc79c50,0xe6e8ea,0x86e0d2,0xb04238
def SCR(u,v): return ((u+v)*.7071,(-u+v)*.7071)   # 화면 오른쪽 u, 아래 v
def rot(P,a,x=0,y=0,s=1.): c,q=math.cos(a)*s,math.sin(a)*s;return [(x+u*c-v*q,y+u*q+v*c) for u,v in P]
def rad(p,seed): x,y=grd(p);r=np.hypot(x,y);return x,y,r,np.arctan2(y,x),lambda s,k,o=5:cv2.resize(fbm(s,seed+k,o),(p.K,p.K))
def crk(p,P,w,c0=0x0a0d11,c1=None,a=.9):
    p.line(P,w,c0,a,.6)
    if c1:p.line(P,w*.36,c1,a,.6)
def crack(rs,x,y,a,n,l,j=.55):
    P=[(x,y)]
    for _ in range(n):a+=rs.uniform(-j,j);d=l*rs.uniform(.6,1.2);P.append((P[-1][0]+d*math.cos(a),P[-1][1]+d*math.sin(a)))
    return P,a
# ── ep1b09
def sun():
    """검은 태양: 눈밭에 박힌 검은 원반과 갈래갈래 뻗은 빛살. 살마다 거미 다리처럼 한 번 꺾인다"""
    p=Pad(seed=201);rs=np.random.RandomState(3);x,y,r,t,R=rad(p,201)
    for i in range(24):
        a=i*math.pi/12+rs.uniform(-.03,.03);L=(.94,.72)[i%2]*rs.uniform(.94,1.0);b=a+(.10 if i%4<2 else -.10);k=.40+(L-.40)*.52
        for w,c in((.034,0x5c6d7e),(.022,0x0c0e13)):p.fill([pol(.38,a-w),pol(k,b-w*.95),pol(L,a),pol(k,b+w*.95),pol(.38,a+w)],c,.95)
    circ(p,0,0,.405,0x5c6d7e);circ(p,0,0,.385,0x0a0b10);p.ring(.330,.010,0x3a4656);p.ring(.300,.005,0x3a4656)
    for i in range(7):a=i*2*math.pi/7;P,_=crack(rs,*pol(.10,a),a,4,.055,.5);crk(p,P,.012,0x2a3440,0x86b2d2,.9)
    circ(p,0,0,.085,0x86b2d2,.9);circ(p,0,0,.070,0x07080b);p.wear(.16,.20,9,.02);p.save('p2-sun',.95)
def ice(name,seed):
    """눈이 걷힌 얼음: 밑으로 지나는 검은 전선 다발과 방사로 간 금"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);n,n2,f=R(2.4,0),R(9,2,4),R(40,4,3);d=r+(n-.5)*.46+(n2-.5)*.12;m=np.clip((.70-d)/.05,0,1);ed=np.clip(1-np.abs(d-.72)/.06,0,1)
    c=rgb(0x3f5363)*np.ones((p.K,p.K,1),np.float32)*(.72+.5*n[...,None]);p.c=c.astype(np.float32);p.a=m.astype(np.float32)
    a0=rs.uniform(-.3,.3)+math.pi/4
    for q in range(5):o=(q-2)*.20+rs.uniform(-.04,.04);P=rot([(u,o+.07*math.sin(u*4+q*2)) for u in np.linspace(-1,1,40)],a0);p.line(P,.060,0x1c262f,.75);p.line(P,.044,0x0b0e12,.9);p.line([(u-.008,v-.008) for u,v in P],.008,0x4d6474,.8)
    for i in range(9):
        a=i*2*math.pi/9+rs.uniform(-.2,.2);P,b=crack(rs,rs.uniform(-.05,.05),rs.uniform(-.05,.05),a,6,.13,.35);crk(p,P,.014,0xc9dcea,None,.85);Q,_=crack(rs,*P[3],b+rs.choice((-.8,.8)),3,.09,.3);crk(p,Q,.009,0xb6ccdc,None,.8)
    p.a=np.maximum(p.a*m,ed*.92).astype(np.float32);k=(ed*.95)[...,None];p.c=(p.c*(1-k)+rgb(0xdde6ee)*k).astype(np.float32);p.c*=(.88+.22*f[...,None]);p.a*=np.clip((.985-r)/.08,0,1);p.save(name,.95,84)
def drift(name,seed):
    """바람에 쌓인 눈 둔덕"""
    p=Pad(N=512,seed=seed);x,y,r,t,R=rad(p,seed);u,v=x*.7071-y*.7071,x*.7071+y*.7071;n,n2=R(2.2,0),R(16,2,3);d=np.hypot(u/.95,v/.72)+(n-.5)*.42;h_=np.clip(1-d,0,1);gx=cv2.Sobel(cv2.GaussianBlur(h_,(0,0),9),cv2.CV_32F,1,1,ksize=5);l=np.clip(.62+(-(u*.2)-v*.9)*.55+(n2-.5)*.20,0,1.1);p.c=((rgb(0x7c8c9d)*(1-l[...,None])+rgb(0xd8e2ea)*l[...,None])).astype(np.float32);p.a=(np.clip(h_/.20,0,1)*np.clip((.985-r)/.06,0,1)).astype(np.float32);p.save(name,.92,84)
# ── ep1b08
def hexa():
    """여섯 뿔 별: 대리석에 새긴 금줄, 꼭짓점마다 전극 받침, 일곱 신호가 가운데로"""
    p=Pad(seed=211);p.ring(.95,.040,INK,.95);p.ring(.95,.018,GO);p.ring(.885,.008,GO)
    for i in range(72):a=i*math.pi/36;p.line([pol(.900,a),pol(.935 if i%6 else .955,a)],.009 if i%6 else .016,GO,.9)
    V=[pol(.80,k*math.pi/3+math.pi/12) for k in range(6)]
    for o in(0,1):
        T_=[V[o],V[o+2],V[o+4]]
        for w,c in((.064,INK),(.040,0x7d5f2c),(.024,0xe0b868)):p.line(T_+[T_[0]],w,c)
    p.line([pol(.462,k*math.pi/3+math.pi/12+math.pi/6) for k in range(7)],.012,GO,.8)
    for v in V:circ(p,*v,.098,INK);circ(p,*v,.084,0x8b7440);circ(p,*v,.066,0x15171c);circ(p,*v,.042,0xb9c2cc);circ(p,*v,.018,0x20242a)
    for k in range(7):
        a=k*2*math.pi/7+.2;P=[pol(r_,a+.16*math.sin(r_*22+k)*(r_-.13)) for r_ in np.linspace(.44,.13,16)];p.line(P,.030,INK);p.line(P,.010,0x7f93b8,.9)
    circ(p,0,0,.150,INK);circ(p,0,0,.130,GO);circ(p,0,0,.112,0x101218)
    for s_ in(-1,1):   # 가운데: 두 반구로 나뉜 뇌 모양
        q=[(s_*(.012+.075*abs(math.sin(t))**.7),.086*math.cos(t)) for t in np.linspace(0,math.pi,24)];p.fill(rot(q,-math.pi/4),0xb7a08c);[p.line(rot([(s_*(.020+.055*k_/6),.055-.028*j+.010*math.sin(k_*1.9+j)) for k_ in range(7)],-math.pi/4),.007,0x5a4438) for j in range(5)]
    p.wear(.14,.20,11,.02);p.save('p2-hexa',.96)
# ── ep1b07
def burn(name,seed):
    """타 들어간 자리: 숯 바닥, 재로 뜬 가장자리, 아직 식지 않은 가는 불씨"""
    p=Pad(N=768,seed=seed);x,y,r,t,R=rad(p,seed);n,n2,n3,f=R(2.2,0),R(8,2,5),R(26,4,4),R(90,6,2);d=r+(n-.5)*.55+(n2-.5)*.20;c=rgb(0x14110f)*(.55+.95*n3[...,None]);ash=np.clip((n2-.55)/.12,0,1)*np.clip((.55-d)/.2,0,1);c=c*(1-ash[...,None]*.62)+rgb(0x8d8780)*ash[...,None]*.62*(.7+.5*f[...,None])
    em=np.clip(1-np.abs(d-.600)/.020,0,1)*np.clip((n3-.42)*5,0,1);c=c+(rgb(0xf0803a)-c)*(em*.9)[...,None];br=np.clip(1-np.abs(d-.68)/.10,0,1);c=c+(rgb(0x3a2116)-c)*(br*.7*(1-em))[...,None]
    p.c=c.astype(np.float32);p.a=(np.clip((.80-d)/.18,0,1)*(.90+.1*n3)*np.clip((.985-r)/.10,0,1)).astype(np.float32);p.save(name,.95,84)
def ash(name,seed):
    """빗자루가 지나간 재: 고르게 쓸린 결"""
    p=Pad(N=512,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);n=R(3,0);u,v=x*.7071-y*.7071,x*.7071+y*.7071;st=.5+.5*np.sin((v+.10*np.sin(u*3))*62+n*5);p.c=(rgb(0x4e4843)+(rgb(0xa39c94)-rgb(0x4e4843))*(st*.7+.3*n)[...,None]).astype(np.float32);p.a=(np.clip((1-np.hypot(u/.95,v/.78)-(n-.5)*.5)/.30,0,1)*(.45+.45*st)*np.clip((.985-r)/.08,0,1)).astype(np.float32);p.save(name,.8,82)
def crest():
    """그을린 호텔 문장: 월계관, 열쇠, 세 아이 몫의 빈 접시 셋"""
    p=Pad(seed=213);circ(p,0,0,.95,0x2a1512,.90);p.ring(.93,.030,INK);p.ring(.93,.014,GO);p.ring(.80,.010,GO)
    for i in range(48):
        a=i*math.pi/24;s_=1 if i%2 else -1;q=[(.0,.0),(.050,.018),(.085,.0),(.050,-.018)];p.fill(rot(q,a+math.pi/2+s_*.5,*pol(.865,a)),0x9a7638)
    for k in range(3):
        a=k*2*math.pi/3+math.pi/4;c=pol(.50,a);circ(p,*c,.215,INK);circ(p,*c,.198,0xb9ab92);circ(p,*c,.150,0x9b8d76);circ(p,*c,.138,0xc7baa2);p.line([(c[0]-.09,c[1]+.02),(c[0]+.02,c[1]-.09)],.010,0x7d705c)
    f=SCR
    for w,c in((.060,INK),(.034,GO)):
        p.line([f(-.10,0),f(.22,0)],w,c);p.line([f(.20,0),f(.20,.12)],w,c);p.line([f(.12,0),f(.12,.09)],w,c);p.line([f(-.175+.075*math.cos(t),.105*math.sin(t)) for t in np.linspace(0,6.2832,40)],w,c)
    p.wear(.34,.26,9,.03);x,y,r,t,R=rad(p,213);b=np.clip((R(2.4,0)-.56)/.08,0,1)[...,None]*.86;p.c=p.c*(1-b)+rgb(0x181310)*b;p.save('p2-crest',.95)
# ── ep1b05
def stage():
    """무대 한가운데: 웃는 가면과 그 위로 내려온 실 열 가닥, 둘레의 전구"""
    p=Pad(seed=215);circ(p,0,0,.95,0x3d0f12,.80);p.ring(.93,.040,INK);p.ring(.93,.020,GO);p.ring(.80,.010,GO)
    for i in range(28):a=i*math.pi/14;circ(p,*pol(.865,a),.026,INK);circ(p,*pol(.865,a),.018,0xffdca0 if i%5 else 0x6a4c3a)
    f=lambda u,v:SCR(u*.98,v*1.22-.02)
    for k in range(10):u=(k-4.5)*.125;P=[f(u*1.15,-.63+abs(u)*.45),f(u*.70,-.30)];p.line(P,.014,INK,.9);p.line(P,.006,0xe8e2d4,.9)
    F=[f(.40*math.cos(t)*(1-.16*max(0,math.sin(t))),.10+.50*math.sin(t)) for t in np.linspace(0,6.2832,70,endpoint=False)];p.fill([(x*1.05,y*1.05) for x,y in F],INK);p.fill(F,0xe9dfcc)
    for s_ in(-1,1):
        p.fill([f(s_*.17+.105*math.cos(t),-.05+.060*math.sin(t)-.035*math.cos(t*2)) for t in np.linspace(0,6.2832,30,endpoint=False)],0x1a0c0d);p.line([f(s_*(.06+.11*q),-.19-.045*math.sin(q*math.pi)) for q in np.linspace(0,1.9,12)],.018,0x5a2a26);p.fill([f(s_*.255+.050*math.cos(t),.16+.050*math.sin(t)) for t in np.linspace(0,6.2832,24,endpoint=False)],0xc9665a,.7)
    p.fill([f(-.25+.5*q,.24+.13*math.sin(q*math.pi)) for q in np.linspace(0,1,24)]+[f(.25-.5*q,.24+.27*math.sin(q*math.pi)) for q in np.linspace(0,1,24)],0x2a0c0e);[p.line([f(-.20+.4*q,.24+.15*math.sin((q*.8+.1)*math.pi)),f(-.20+.4*q,.24+.24*math.sin((q*.8+.1)*math.pi))],.010,0xe9dfcc) for q in np.linspace(.08,.92,8)]
    p.line([f(.0,.0),f(-.030,.14),f(.025,.145)],.012,0x8a7864);p.wear(.18,.20,9,.02);p.save('p2-stage',.95)
def spot():
    """무대 조명 자리: 가장자리가 또렷한 옅은 빛 원"""
    p=Pad(N=512,seed=216);x,y,r,t,R=rad(p,216);n=R(3,0);p.c=(rgb(0xffc9a0)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip((.94-r)/.05,0,1)*(.34+.30*np.clip(r/.94,0,1)**4+.10*(n-.5))).astype(np.float32);p.save('p2-spot',.9,84)
# ── ep1b04
def gut(name,seed):
    """위장이 된 바닥: 굵은 위 주름 몇 줄이 나란히 굽이치고 한가운데 묽은 위액이 고였다. 젖은 윤기는 세 군데만. 둘레에는 들려 깨진 타일(피는 없다)"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);n,n2,n3,f=R(2.1,0),R(6,2,4),R(1.7,7,3),R(60,4,2);d=r+(n-.5)*.60+(n2-.5)*.10;m=np.clip((.74-d)/.05,0,1)
    a=.9+seed*.21;u=x*math.cos(a)+y*math.sin(a);v=-x*math.sin(a)+y*math.cos(a);q=(v/(.62+.38*np.clip(np.abs(u),0,1))+.17*np.sin(3.1*u+seed)+.42*(n3-.5))*4.3;k=np.abs(np.cos(q*math.pi/2*1.0))**.55;cr=np.clip(1-k/.40,0,1)**1.3;sd=np.sign(np.sin(q*math.pi))
    c=rgb(0x52342f)+(rgb(0x8f6a5f)-rgb(0x52342f))*(k**1.4)[...,None];c=c*(1-.50*cr+.07*sd*(1-cr))[...,None]
    P=np.hypot(u/.46,v/.27)+(n-.5)*.75+(n2-.5)*.22;pl=np.clip((.72-P)/.05,0,1);rim_=np.clip(1-np.abs(P-.78)/.10,0,1);c=c*(1-.42*rim_)[...,None];c=c+(rgb(0x77724a)*(.78+.34*n2)[...,None]-c)*(pl*.90)[...,None];lt=np.clip(1-np.abs(P-.64)/.045,0,1)*np.clip((n3-.40)*5,0,1);c=c+(rgb(0xd2cd9c)-c)*(lt*.65)[...,None]
    for bx,by,br in((-.10,.03,.036),(.08,-.05,.026),(.16,.05,.020)):w_=np.hypot(u-bx,v-by);c=c+(rgb(0xcac493)-c)*(np.clip(1-np.abs(w_-br)/.009,0,1)*.75*pl)[...,None]
    for u0,v0 in((-.42,-.34),(.38,-.42),(.10,.50)):g=np.clip(1-np.sqrt(((u-u0)/.19)**2+((v-v0)/.16)**2),0,1)*np.clip((k-.86)/.12,0,1);c=c+(rgb(0xeedccf)-c)*(g**.7*.72)[...,None]
    ed=np.clip(1-np.abs(d-.74)/.06,0,1);c=c*(1-(ed*.80)[...,None])+rgb(0x231b18)*(ed*.80)[...,None]
    p.c=(c*(.92+.16*f[...,None])).astype(np.float32);p.a=np.clip(np.maximum(m,np.clip((.82-d)/.10,0,1)*.70)*np.clip((.985-r)/.08,0,1),0,1).astype(np.float32)
    for i in range(34):
        a=i*2*math.pi/34+rs.uniform(-.05,.05);T_=[q for q in np.linspace(.2,.95,60) if d[min(p.K-1,int((q*math.sin(a)+1)*p.K/2)),min(p.K-1,int((q*math.cos(a)+1)*p.K/2))]<.76];q=min(.93,(max(T_) if T_ else .6)+rs.uniform(-.02,.05));u,v=q*math.cos(a),q*math.sin(a);s_=rs.uniform(.026,.052);b=rs.uniform(0,1.57);P=[(u+s_*rs.uniform(.75,1.1)*math.cos(b+z*1.571),v+s_*rs.uniform(.75,1.1)*math.sin(b+z*1.571)) for z in range(4)];p.fill([(e+.010,g+.014) for e,g in P],INK,.7);p.fill(P,(0xa3947c,0x8d7f69,0xb7a88f)[i%3]);p.line([P[0],P[1]],.006,0xd6cab2,.7)
    p.save(name,.96,84)
def plates():
    """쏟아 버린 음식: 엎어진 국물, 작은 접시와 깨진 조각"""
    p=Pad(N=768,seed=218);rs=np.random.RandomState(12);x,y,r,t,R=rad(p,218);n,n2=R(2.6,0),R(14,2,4);d=r+(n-.5)*.72+(n2-.5)*.08;ed=np.clip(1-np.abs(d-.56)/.05,0,1)
    p.c=(rgb(0x2c1a10)*(.8+.5*n2)[...,None]);p.c=(p.c+(rgb(0x6f4c2a)-p.c)*(ed*.6)[...,None]).astype(np.float32);p.a=(np.clip((.60-d)/.04,0,1)*.86).astype(np.float32)
    def dish(cx,cy,q,cut=None):
        T_=np.linspace(0,2*math.pi,40) if cut is None else np.linspace(cut+.55,cut+5.75,34);P=[(cx+q*math.cos(k),cy+q*math.sin(k)) for k in T_]+([] if cut is None else [(cx+q*.35*math.cos(cut+.9),cy+q*.35*math.sin(cut+.9)),(cx+q*.12*math.cos(cut+3),cy+q*.12*math.sin(cut+3))]);p.fill([(u+.012,v+.016) for u,v in P],INK,.8)
        for k,c in((1,0xc9c5b6),(.70,0x8f8b7e),(.64,0xd6d3c6)):p.fill([(cx+(u-cx)*k,cy+(v-cy)*k) for u,v in P],c)
    for cx,cy,q,k in((-.42,-.20,.100,None),(-.36,-.12,.100,None),(-.30,-.03,.096,None),(.34,-.34,.110,1.2),(.16,.30,.104,None),(.26,.38,.104,4.0),(-.44,.42,.092,None),(.56,.14,.088,2.6),(.02,-.52,.090,None)):dish(cx,cy,q,k)
    for _ in range(26):a,q=rs.uniform(0,6.28),rs.uniform(.12,.84);c=pol(q,a);s_=rs.uniform(.02,.05);P=[(c[0]+s_*rs.uniform(.6,1)*math.cos(b),c[1]+s_*rs.uniform(.6,1)*math.sin(b)) for b in np.sort(rs.uniform(0,6.28,4))];p.fill([(u+.006,v+.008) for u,v in P],INK,.6);p.fill(P,(0xc4c0b2,0xd6d3c6)[_%2])
    for _ in range(30):c=pol(rs.uniform(.05,.55),rs.uniform(0,6.28));circ(p,*c,rs.uniform(.014,.026),(0x8a5a2c,0x5f7038,0xa8482e)[_%3])
    p.save('p2-plates',.93)
def drain():
    """둥근 배수구: 격자 덮개, 그 밑의 어둠"""
    p=Pad(N=512,seed=219);circ(p,0,0,.94,INK,.9);circ(p,0,0,.88,0x8a9090);circ(p,0,0,.76,0x1a1c1c)
    for k in range(-3,4):u=k*.20;L=math.sqrt(max(0,.74**2-u*u));p.line([(u,-L),(u,L)],.066,0x6d7373);p.line([(-L,u),(L,u)],.040,0x5a6060)
    for i in range(8):circ(p,*pol(.82,i*math.pi/4),.026,0x3a3e3e)
    p.wear(.22,.26,9,.03);p.save('p2-drain',.95,84)
# ── ep1b03
def rug():
    """줄이 맞은 깔개: 네모 테 세 겹과 한가운데 뱀 한 마리가 제 꼬리를 문다"""
    p=Pad(seed=221);sq=lambda r_:[(-r_,-r_),(r_,-r_),(r_,r_),(-r_,r_)]
    p.fill(sq(.95),0x23272f);p.fill(sq(.93),0x4d5a6c);p.fill(sq(.84),0xb9b2a2);p.fill(sq(.81),0x3b4656);p.fill(sq(.62),0xa9a292);p.fill(sq(.60),0x56657a)
    for q in range(4):
        for i in range(9):u=(i-4)*.175;P=rot([(u-.045,-.715),(u,-.760),(u+.045,-.715),(u,-.670)],q*math.pi/2);p.fill(P,0xb9b2a2);p.fill([(sum(z[0] for z in P)/4*.6+a*.4,sum(z[1] for z in P)/4*.6+b*.4) for a,b in P],0x3b4656)
    for w,c in((.120,0x101217),(.088,0x2a2d36)):p.line([pol(.36,t_) for t_ in np.linspace(.35,6.05,90)],w,c)
    for i in range(34):a=.45+i*.165;p.line([pol(.335,a),pol(.360,a+.05),pol(.385,a)],.010,0x6b7488)
    h_=pol(.36,.20);p.fill(rot([(.10,0),(.05,.062),(-.06,.045),(-.06,-.045),(.05,-.062)],-math.pi/2+.2,*h_),0x101217);p.fill(rot([(.085,0),(.045,.046),(-.05,.034),(-.05,-.034),(.045,-.046)],-math.pi/2+.2,*h_),0x33363f);[circ(p,h_[0]+u,h_[1]+v,.010,0xe3c25a) for u,v in((-.024,-.018),(.024,-.018))]
    p.wear(.10,.20,9,0);p.save('p2-rug',.97)
def shards():
    """깨진 거울: 가운데에서 튄 날 선 조각들, 조각마다 다른 하늘빛"""
    p=Pad(seed=222);rs=np.random.RandomState(6)
    for i in range(58):
        a=rs.uniform(0,6.28);q=abs(rs.normal(0,.40));
        if q>.90:continue
        c=pol(q,a);s_=rs.uniform(.045,.150)*(1.15-.55*q);b=a+rs.uniform(-.5,.5);P=rot([(s_*1.25,0),(rs.uniform(-.2,.3)*s_,s_*rs.uniform(.25,.5)),(-s_*rs.uniform(.6,1.),rs.uniform(-.2,.2)*s_),(rs.uniform(-.2,.3)*s_,-s_*rs.uniform(.25,.5))],b,*c)
        k=rs.choice((0x9fb2c2,0xc4d2dc,0x7288a0,0xdfe8ee));p.fill([(u+.012,v+.012) for u,v in P],INK,.75);p.fill(P,0xf2f6f8);p.fill([(c[0]+(u-c[0])*.86,c[1]+(v-c[1])*.86) for u,v in P],k);p.line([P[0],P[2]],.005,0xffffff,.7)
    p.save('p2-shards',.95)
# ── ep1b02
def papers():
    """흩어진 이력서와 읽지 않은 편지"""
    p=Pad(seed=224);rs=np.random.RandomState(9)
    for i in range(24):
        c=pol(rs.uniform(.05,.80),i*2.4+rs.uniform(-.3,.3));a=rs.uniform(0,6.28);e=i%4==0;w,h_=(.135,.090) if e else (.100,.140);f=lambda u,v:rot([(u,v)],a,*c)[0];P=[f(-w,-h_),f(w,-h_),f(w,h_),f(-w,h_)];p.fill([(u+.012,v+.014) for u,v in P],INK,.55);p.fill(P,(0xc9bfa2,0xd8d0b8,0xbdb18f)[i%3])
        if e:p.line([f(-w,-h_),f(0,.015),f(w,-h_)],.010,0x8a7d5e);p.fill([f(w*.55,h_*.3),f(w*.85,h_*.3),f(w*.85,h_*.8),f(w*.55,h_*.8)],0xa6493a)
        else:
            p.fill([f(-w*.72,-h_*.78),f(-w*.18,-h_*.78),f(-w*.18,-h_*.22),f(-w*.72,-h_*.22)],0x6d6a60);[p.line([f(-w*.70 if q>2 else 0,-h_*.7+q*h_*.22),f(w*(.72-.25*(q%2)),-h_*.7+q*h_*.22)],.009,0x7a725c) for q in range(7)]
    p.wear(.10,.24,9,.02);p.save('p2-papers',.93)
def slit():
    """검은 비닐 틈으로 든 아침빛 한 줄(바닥에 길게)"""
    p=Pad(N=512,seed=225);x,y,r,t,R=rad(p,225);n=R(5,0);e=.10+.16*(x*.5+.5);p.c=(rgb(0xffe0a0)*np.ones((p.K,p.K,1),np.float32)).astype(np.float32);p.a=(np.clip((e-np.abs(y+.02*np.sin(x*9)))/.035,0,1)*np.clip((x+.97)/.05,0,1)*np.clip((.97-x)/.9,0,1)**.8*(.72+.3*n)).astype(np.float32);p.save('p2-slit',.9,84)
def grime(name,seed):
    """끈적하게 눌어붙은 얼룩과 곰팡이"""
    p=Pad(N=512,seed=seed);x,y,r,t,R=rad(p,seed);n,n2,f=R(2.6,0),R(18,2,4),R(60,4,2);d=r+(n-.5)*.70+(n2-.5)*.10;ed=np.clip(1-np.abs(d-.62)/.05,0,1);c=rgb(0x2a2717)*(.7+.6*n2[...,None]);sp=np.clip((n2-.60)/.05,0,1)*np.clip((.55-d)/.1,0,1);c=c+(rgb(0x4a4c30)-c)*(sp*.6)[...,None];c=c+(rgb(0x7c6c40)-c)*(ed*.55)[...,None];p.c=(c*(.85+.3*f[...,None])).astype(np.float32);p.a=(np.clip((.66-d)/.06,0,1)*(.66+.2*n2)*np.clip((.985-r)/.08,0,1)).astype(np.float32);p.save(name,.9,82)
# ── ep1b01
def seal72():
    """일흔두 인장의 바다 문장: 둘레의 작은 인장 72개, 안쪽 세 겹 원과 세모·네모, 물결 셋"""
    p=Pad(seed=231);circ(p,0,0,.965,0x0b1016,.72);p.ring(.955,.020,GO,.95);p.ring(.735,.012,GO,.9)
    for i in range(72):
        k=i//2;R_=(.900,.795)[i%2];a=k*2*math.pi/36+(i%2)*math.pi/36;c=pol(R_,a);circ(p,*c,.044,0x8e7136);circ(p,*c,.033,0x12171d);n=3+i%4;P=[(c[0]+.022*math.cos(a+2*math.pi*j/n),c[1]+.022*math.sin(a+2*math.pi*j/n)) for j in range(n)];p.line(P+[P[0]],.007,0xe6c478)
    for r_,w in((.665,.018),(.60,.007)):p.ring(r_,w,0x9db8c6,.9)
    T3=[pol(.60,math.pi/4+k*2*math.pi/3+math.pi) for k in range(3)];p.line(T3+[T3[0]],.036,INK);p.line(T3+[T3[0]],.018,0x9db8c6);S4=[pol(.42,math.pi/4+k*math.pi/2) for k in range(4)];p.line(S4+[S4[0]],.036,INK);p.line(S4+[S4[0]],.018,GO)
    circ(p,0,0,.245,INK);circ(p,0,0,.225,0x24323e);f=SCR
    for j in(-1,0,1):p.line([f(u,j*.080+.030*math.sin(u*24+j)) for u in np.linspace(-.17,.17,40)],.020,0xcfe3ec)
    p.wear(.18,.20,9,.02);p.save('p2-seal72',.95)
def ripple(name,seed):
    """굳은 물결 고리: 한가운데가 갈라져 푸른빛이 샌다"""
    p=Pad(N=768,seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);n=R(2.4,0);w=np.sin((r+(n-.5)*.10)*46);k=np.clip((w-.35)/.65,0,1)*np.clip((.95-r)/.45,0,1);dk=np.clip((-w-.35)/.65,0,1)*np.clip((.95-r)/.45,0,1);p.c=np.where((k>dk)[...,None],rgb(0x9fbccb),rgb(0x05080b)).astype(np.float32);p.a=np.maximum(k*.60,dk*.62).astype(np.float32)
    for i in range(7):
        a=i*2*math.pi/7+rs.uniform(-.25,.25);P,b=crack(rs,0,0,a,6,.105,.45);crk(p,P,.030,0x04070a,0x74d8ee,.95);Q,_=crack(rs,*P[2],b+rs.choice((-.9,.9)),3,.08,.4);crk(p,Q,.018,0x04070a,0x74d8ee,.9)
    p.save(name,.95,84)
def foam(name,seed):
    """물마루가 부서진 흰 거품 줄"""
    p=Pad(N=512,seed=seed);x,y,r,t,R=rad(p,seed);u,v=x*.7071-y*.7071,x*.7071+y*.7071;n,n2=R(3,0),R(22,2,4);yy=v+.16*np.sin(u*4.2)+.24*(n-.5);cell=np.clip(1.25-np.abs(n2-.5)/.11,0,1);p.c=(rgb(0x7f9fae)+(rgb(0xdceaf0)-rgb(0x7f9fae))*cell[...,None]).astype(np.float32);p.a=(np.clip((.20-np.abs(yy))/.16,0,1)*np.clip((.92-np.abs(u))/.3,0,1)*(.10+.80*cell)*np.clip((.985-r)/.08,0,1)).astype(np.float32);p.save(name,.85,82)
# ── 쉼터
def wave2():
    """겹친 두 파형: 하나는 고르고 하나는 어긋나 있다가 한가운데에서 맞물린다"""
    p=Pad(seed=241);p.ring(.94,.030,0x26343a,.9);p.ring(.94,.013,TE2);p.ring(.86,.006,TE2,.8);f=SCR
    for i in range(60):a=i*math.pi/30;p.line([pol(.875 if i%5 else .860,a),pol(.915,a)],.007,TE2,.85)
    for u in np.linspace(-.7,.7,15):L=math.sqrt(.80**2-u*u);p.line([f(u,-L),f(u,L)],.004,0x5d7d82,.45);p.line([f(-L,u),f(L,u)],.004,0x5d7d82,.45)
    W=lambda u,o,h_:h_*(math.exp(-((u-o)/.030)**2)-.45*math.exp(-((u-o-.055)/.035)**2)-.20*math.exp(-((u-o+.06)/.03)**2)+.16*math.exp(-((u-o-.17)/.05)**2))
    for col,off,h_ in((0xe7b469,.075,.36),(TE2,0,.44)):
        P=[f(u,-sum(W(u,c+off*abs(c)/.5,h_) for c in(-.50,0,.50))) for u in np.linspace(-.80,.80,400)];p.line(P,.034,0x101a1e,.95);p.line(P,.017,col)
    circ(p,0,0,.020,0xffffff,.0);p.wear(.12,.20,9,.02);p.save('p2-wave2',.95)
def prayer():
    """기도문 사이로 흐르는 전선: 글줄 고리 셋, 봉인 넷"""
    p=Pad(seed=242);p.ring(.93,.030,INK,.9);p.ring(.93,.013,0xb99a62)
    for r_,s_ in((.84,3),(.70,4),(.56,5)):cmdtext(p,r_,s_,0xe0cfa4,.026,.84)
    for k in range(6):a=k*math.pi/3+.2;P=[pol(q,a+.20*math.sin(q*12+k)) for q in np.linspace(.93,.36,30)];p.line(P,.042,INK);p.line(P,.026,0x23262e);p.line(P,.007,0x8fb4d8,.9)
    for k in range(4):c=pol(.77,k*math.pi/2+math.pi/4);circ(p,*c,.105,INK);circ(p,*c,.090,0x9c9284);circ(p,*c,.066,0x2a2826);p.line([(c[0]-.028,c[1]-.028),(c[0]+.028,c[1]+.028)],.016,0xd8c79c);p.line([(c[0]+.008-.026,c[1]-.008+.0),(c[0]+.018,c[1]-.034)],.0,0xd8c79c,0) if 0 else None
    circ(p,0,0,.37,INK);circ(p,0,0,.35,0x54504a);circ(p,0,0,.30,0x2c2a29);f=SCR
    p.line([f(0,-.22),f(0,.22)],.050,0xd8c79c);p.line([f(-.13,-.08),f(.13,-.08)],.050,0xd8c79c);p.wear(.20,.22,9,.02);p.save('p2-prayer',.95)
def rugq():
    """상담실 둥근 깔개: 잎과 꽃을 짜 넣은 바랜 양탄자, 가장자리 술"""
    p=Pad(N=768,seed=243);x,y,r,t,R=rad(p,243);f=R(150,2,2);n=R(3,5)
    for i in range(96):a=i*math.pi/48;p.line([pol(.90,a),pol(.965,a+.012)],.013,0xb9a47e)
    circ(p,0,0,.915,INK);circ(p,0,0,.905,0x6d4433);circ(p,0,0,.82,0xa98d63);circ(p,0,0,.79,0x3f4f4c);circ(p,0,0,.30,0xa98d63);circ(p,0,0,.275,0x6d4433)
    for i in range(24):a=i*math.pi/12;c=pol(.862,a);p.fill(rot([(.030,0),(0,.034),(-.030,0),(0,-.034)],a,*c),0xc3a874)
    leaf=lambda a,r0,l,w,c:p.fill([pol(r0,a)]+[(pol(r0+l*k,a)[0]-math.sin(a)*w*math.sin(math.pi*k),pol(r0+l*k,a)[1]+math.cos(a)*w*math.sin(math.pi*k)) for k in np.linspace(.1,.9,9)]+[pol(r0+l,a)]+[(pol(r0+l*k,a)[0]+math.sin(a)*w*math.sin(math.pi*k),pol(r0+l*k,a)[1]-math.cos(a)*w*math.sin(math.pi*k)) for k in np.linspace(.9,.1,9)],c)
    for i in range(12):
        a=i*math.pi/6;p.line([pol(.40+.06*math.sin(k*3.0),a+k*.52) for k in np.linspace(0,1,14)],.012,0x8f9a72);leaf(a,.42,.30,.050,0x8f9a72);leaf(a+.26,.52,.20,.038,0xb07a56);circ(p,*pol(.70,a+.26),.030,0xc3a874);circ(p,*pol(.70,a+.26),.014,0x6d4433)
    for i in range(8):leaf(i*math.pi/4,.05,.20,.055,(0xc3a874,0xb07a56)[i%2])
    circ(p,0,0,.050,0x3f4f4c);st=.5+.5*np.sin(x*p.K*.42)*np.sin(y*p.K*.42);p.c=(p.c*(.74+.16*st+.14*f+.14*n)[...,None]).astype(np.float32);p.wear(.10,.20,9,.02);p.save('p2-rugq',.96,84)
def litter(name,seed):
    """쓰레기 바닥: 찌그러진 깡통, 도시락 그릇, 봉지, 종이 더미. 가운데가 두껍고 가장자리는 흩어진다"""
    p=Pad(seed=seed);rs=np.random.RandomState(seed);x,y,r,t,R=rad(p,seed);n,n2=R(2.2,0),R(16,2,4);d=r+(n-.5)*.60;p.c=(rgb(0x241f16)*(.7+.7*n2)[...,None]).astype(np.float32);p.a=(np.clip((.80-d)/.16,0,1)*.62).astype(np.float32)
    def at():
        while 1:
            q=.88*math.sqrt(rs.uniform(0,1))*rs.uniform(.80,1);a=rs.uniform(0,6.28);c=pol(q,a)
            if q<.88 and n[min(p.K-1,int((c[1]+1)*p.K/2)),min(p.K-1,int((c[0]+1)*p.K/2))]*.7+q<1.14:return c
    def shp(P,c,sh=.014,al=1):p.fill([(u+sh,v+sh*1.1) for u,v in P],INK,.62);p.fill(P,c,al)
    for i in range(250):
        c=at();a=rs.uniform(0,6.28);k=i%6;f=lambda L,s_=1.:rot([(u*s_,v*s_) for u,v in L],a,*c)
        if k in(0,3):w,h_=rs.uniform(.045,.075),rs.uniform(.03,.055);shp(f([(-w,-h_),(w,-h_*.9),(w*.96,h_),(-w,h_*1.05)]),int(rs.choice((0xa39a80,0x8d8570,0xb3aa8c,0x7f7a6c))));p.line(f([(-w*.7,-h_*.3),(w*.6,-h_*.3)]),.007,0x5f594a);p.line(f([(-w*.7,h_*.25),(w*.3,h_*.25)]),.007,0x5f594a)
        elif k==1:s_=rs.uniform(.8,1.1);q=int(rs.choice((0x8f4a34,0x4d6a72,0x8a8f92,0x9a8038)));shp(f([(-.055,-.026),(.055,-.026),(.055,.026),(-.055,.026)],s_),q);p.fill(f([(.040,-.026),(.055,-.026),(.055,.026),(.040,.026)],s_),0xb4b6b2);p.line(f([(-.045,-.010),(.034,-.010)],s_),.006,0xd0cfc4,.6)
        elif k==2:shp(f([(-.085,-.062),(.085,-.062),(.085,.062),(-.085,.062)]),0x2b2a28);[p.fill(f([(u0,v0),(u1,v0),(u1,v1),(u0,v1)]),q) for u0,v0,u1,v1,q in((-.072,-.050,.010,.050,0x8d8468),(.022,-.050,.072,-.006,0x6e3f2a),(.022,.006,.072,.050,0x4f5a36))]
        elif k==4:P=f([(.075*rs.uniform(.6,1.05)*math.cos(b),.060*rs.uniform(.6,1.05)*math.sin(b)) for b in np.linspace(0,5.7,11)]);q=int(rs.choice((0x33343a,0x3f4a52,0x6f7274)));shp(P,q,.018);p.line([P[0],((P[0][0]+c[0])/2,(P[0][1]+c[1])/2),c],.007,0x8f959a,.55);p.line([P[4],c],.006,0x8f959a,.45)
        else:shp(f([(-.018,-.060),(.018,-.060),(.018,.018),(.010,.040),(.010,.068),(-.010,.068),(-.010,.040),(-.018,.018)]),int(rs.choice((0x4f6a48,0x5a4630,0x73868a))));p.line(f([(-.008,-.05),(-.008,.012)]),.005,0xc0c8bc,.5)
    p.save(name,.94)
ALL=dict(lita=lambda:litter('p2-litter-a',251),litb=lambda:litter('p2-litter-b',257),sun=sun,icea=lambda:ice('p2-ice-a',202),iceb=lambda:ice('p2-ice-b',207),drifta=lambda:drift('p2-drift-a',203),driftb=lambda:drift('p2-drift-b',206),hexa=hexa,burna=lambda:burn('p2-burn-a',212),burnb=lambda:burn('p2-burn-b',217),ash=lambda:ash('p2-ash',214),crest=crest,stage=stage,spot=spot,guta=lambda:gut('p2-gut-a',220),gutb=lambda:gut('p2-gut-b',226),plates=plates,drain=drain,rug=rug,shards=shards,papers=papers,slit=slit,grimea=lambda:grime('p2-grime-a',227),grimeb=lambda:grime('p2-grime-b',228),seal72=seal72,ripa=lambda:ripple('p2-ripple-a',232),ripb=lambda:ripple('p2-ripple-b',233),foam=lambda:foam('p2-foam',234),wave2=wave2,prayer=prayer,rugq=rugq)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
