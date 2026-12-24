# 6부 바닥 그림(투명 판): 붉은 실 이음매, 서양 창기사 문장, 무속 창술사 문장, 쌍둥이 문장, 붉은 융단, 멍석, 봉인, 그을음, 창빛, 서로 다른 두 하늘
from d_p7 import *
RED,BR,ST=0xb23a2c,0xc09a4e,0x9aa4b2
def circ(p,x,y,r,c,al=1,n=48): p.fill([(x+r*math.cos(t),y+r*math.sin(t)) for t in np.linspace(0,2*math.pi,n,endpoint=False)],c,al)
def at(a,r=0,x=0,y=0,k=1.0):
    """(u,v) 를 a 만큼 돌려 (x,y) 에: v 는 창끝 쪽"""
    c,s=math.cos(a),math.sin(a);return lambda u,v:(x+k*(u*c-v*s),y+k*(u*s+v*c))
def spear(p,F,L,col,edge,w=.034,kind='w'):
    """창 한 자루(위에서 본 모양)"""
    p.line([F(0,-L),F(0,L*.70)],w,edge);p.line([F(0,-L),F(0,L*.70)],w*.55,col)
    if kind=='w':P=[(0,L),(.052,L*.80),(.030,L*.66),(-.030,L*.66),(-.052,L*.80)];p.fill([F(-.075,L*.52),F(.075,L*.52),F(.028,L*.66),F(-.028,L*.66)],edge)
    else:P=[(0,L),(.040,L*.86),(.034,L*.70),(-.034,L*.70),(-.040,L*.86)];p.fill([F(-.030,L*.66),F(.030,L*.66),F(.070,L*.46),F(.020,L*.52),F(0,L*.42),F(-.020,L*.52),F(-.070,L*.46)],RED)
    p.fill([F(u*1.35,(v-L*.82)*1.12+L*.82) for u,v in P],edge);p.fill([F(*q) for q in P],col);p.line([F(0,L*.70),F(0,L*.94)],w*.30,edge)
    p.fill([F(-.026,-L-.03),F(.026,-L-.03),F(.026,-L+.04),F(-.026,-L+.04)],edge)
def rose(p,x,y,r,c1=RED,c2=0x7a211c):
    circ(p,x,y,r*1.14,0x14100f)
    for i in range(5):a=i*2*math.pi/5+.3;circ(p,x+r*.52*math.cos(a),y+r*.52*math.sin(a),r*.52,c1 if i%2 else 0xc44a38)
    circ(p,x,y,r*.50,c2);p.line([(x+r*(.10+.030*t)*math.cos(t*1.25),y+r*(.10+.030*t)*math.sin(t*1.25)) for t in np.linspace(0,11,60)],r*.09,0xd8705a)
def briar(p,r,n=10,amp=.045,col=0x3a4a3c,seed=1):
    """장미 덩굴 테"""
    P=[(( r+amp*math.sin(n*t))*math.cos(t),(r+amp*math.sin(n*t))*math.sin(t)) for t in np.linspace(0,2*math.pi,320)];Q=[((r-amp*math.sin(n*t))*math.cos(t),(r-amp*math.sin(n*t))*math.sin(t)) for t in np.linspace(0,2*math.pi,320)]
    for z in(P,Q):p.line(z,.024,0x15171a);p.line(z,.013,col)
    for i in range(n*2):
        t=(i+.5)*math.pi/n;s=1 if i%2 else -1;p.fill([pol(r+s*.040,t-.022),pol(r+s*.092,t+.02),pol(r+s*.040,t+.030)],0x15171a)
def west():
    """잔혹동화의 창기사: 창과 장미 덩굴(지름 8칸)"""
    p=Pad(seed=61);p.fill([pol(.95,t) for t in np.linspace(0,6.2832,96,endpoint=False)],0x3b4553);p.ring(.935,.036,0x15181d);p.ring(.935,.020,ST);p.ring(.60,.026,0x15181d);p.ring(.60,.014,ST);briar(p,.765,10)
    for i in range(5):a=i*2*math.pi/5-math.pi/2;rose(p,.765*math.cos(a),.765*math.sin(a),.078)
    p.fill([pol(.585,t) for t in np.linspace(0,6.2832,80,endpoint=False)],0x545f70)
    for i in range(8):a=i*math.pi/4;p.fill([pol(.10,a-.42),pol(.57,a),pol(.10,a+.42)],0x3d4756 if i%2 else 0x6a7688)
    F=at(math.pi*.75);spear(p,F,.86,0xd6dce4,0x14171c,.040);rose(p,0,0,.125);p.wear(.34,.27,8,0);p.save('p6-west',.95)
def east():
    """무속 몽세의 창술사: 삼태극과 방울, 오방색 띠(지름 8칸)"""
    p=Pad(seed=62);p.fill([pol(.95,t) for t in np.linspace(0,6.2832,96,endpoint=False)],0x5c2a20);p.ring(.935,.036,0x18100d);p.ring(.935,.020,BR);C=(0x3b6a94,0xb23a2c,0xd2a83c,0xd9d3c2,0x2a2a30)
    for i in range(20):a0=i*math.pi/10;p.fill([pol(.70,a0+.02),pol(.88,a0+.02),pol(.88,a0+math.pi/10-.02),pol(.70,a0+math.pi/10-.02)],C[i%5])
    for r in(.69,.89):p.ring(r,.026,0x18100d);p.ring(r,.013,BR)
    for i in range(16):a=i*math.pi/8;circ(p,*pol(.615,a),.034,0x18100d);circ(p,*pol(.615,a),.023,BR)
    R=.535;p.fill([pol(R+.02,t) for t in np.linspace(0,6.2832,80,endpoint=False)],0x18100d)
    for k,c in enumerate((0xb23a2c,0x34618c,0xd2a83c)):
        a=k*2*math.pi/3;n=40
        # 삼태극: 바깥 호 + 안으로 말리는 반원 둘
        arc=[pol(R,a+t) for t in np.linspace(0,2*math.pi/3,n)];h=R/2;b=a+2*math.pi/3
        c1=[(h*math.cos(b)+h*math.cos(b-t),h*math.sin(b)+h*math.sin(b-t)) for t in np.linspace(0,math.pi,n)];c0=[(h*math.cos(a)+h*math.cos(a-t),h*math.sin(a)+h*math.sin(a-t)) for t in np.linspace(0,math.pi,n)][::-1]
        p.fill(arc+c1+c0,c)
    F=at(math.pi*.75);spear(p,F,.86,0xe2ddcf,0x18100d,.040,'k');p.wear(.34,.27,9,0);p.save('p6-east',.95)
def twin():
    """라우렌 쌍둥이 기사의 문장: 나란한 창 두 자루, 그리고 비어 있는 셋째 자리(지름 10칸)"""
    p=Pad(seed=63);p.fill([pol(.95,t) for t in np.linspace(-math.pi*.25,math.pi*.75,60)],0x5c3226);p.fill([pol(.95,t) for t in np.linspace(math.pi*.75,math.pi*1.75,60)],0x3b4553)
    p.ring(.93,.040,0x15120f);p.ring(.93,.022,BR);p.ring(.66,.030,0x15120f);p.ring(.66,.015,BR);p.fill([pol(.64,t) for t in np.linspace(0,6.2832,90,endpoint=False)],0x29292e)
    for i in range(15):   # 셋째 자리만 비어 있는 마디
        a=math.pi*.75+math.pi*2*i/15
        k=i%5
        for d,c in((0,0xc9ced6),(.13,0xc9ced6),(.26,None)):
            q=[pol(.73,a+d-.045),pol(.865,a+d-.045),pol(.865,a+d+.045),pol(.73,a+d+.045)]
            if k:continue
            if c:p.fill(q,0x15120f);p.fill([pol(.745,a+d-.034),pol(.85,a+d-.034),pol(.85,a+d+.034),pol(.745,a+d+.034)],c)
            else:p.line(q,.014,0xc9ced6,.9,closed=True)
    A=math.pi*.75
    for o,kd,c in((-.20,'w',0xd6dce4),(.20,'k',0xe2ddcf)):spear(p,at(A,0,o*math.cos(A),o*math.sin(A)),.55,c,0x100e0f,.040,kd)
    F=at(A);P=[(-.030,-.55),(-.030,.34),(-.058,.44),(0,.58),(.058,.44),(.030,.34),(.030,-.55)];Q=[F(*q) for q in P]+[F(*P[0])]
    for a,b in zip(Q[:-1],Q[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,int(L/.055))
        for i in range(n):
            t0,t1=i/n,(i+.55)/n;p.line([(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0),(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)],.012,0x9b948a,.9)
    for i in range(9):   # 두 성을 꿰맨 붉은 실: 이음선을 따라
        for s in(-1,1):
            r=.68+.03*i
            if r>.92:continue
            c=at(math.pi*.75+math.pi/2*0,0);q=s*r;u=(q*math.cos(-math.pi*.25),q*math.sin(-math.pi*.25));p.line([(u[0]-.022,u[1]-.022),(u[0]+.030,u[1]+.014)],.013,0xd0402e)
    p.wear(.26,.25,10,0);p.save('p6-twin',.96)
def tilerep(name,fn,W,H,al=1.0,q=88):
    """한 방향으로 되풀이되는 띠(가로 W 가 한 번)"""
    K=3;c=np.zeros((H*K,W*K,3),np.float32);a=np.zeros((H*K,W*K),np.float32)
    class B:
        def m(s,P,w=0,closed=False):
            m=np.zeros((H*K,W*K),np.uint8)
            for d in(-1,0,1):
                Q=np.round((np.float32(P)+np.float32([d*W,0]))*K*16).astype(np.int32)
                if w:cv2.polylines(m,[Q],closed,255,max(1,int(round(w*K))),cv2.LINE_AA,4)
                else:cv2.fillPoly(m,[Q],255,cv2.LINE_AA,4)
            return m.astype(np.float32)/255
        def put(s,m,col,al=1):
            nonlocal c,a;m=m*al;c=c*(1-m[...,None])+rgb(col)*m[...,None];a=np.maximum(a,m)
        def line(s,P,w,col,al=1): s.put(s.m(P,w),col,al)
        def fill(s,P,col,al=1): s.put(s.m(P),col,al)
        def cut(s,m): nonlocal a;a=a*(1-m)
    fn(B(),W,H);o=np.dstack([c,a*al]);p=o.copy();p[...,:3]*=p[...,3:];r=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA);A=r[...,3:];C=np.where(A>1/255,r[...,:3]/np.maximum(A,1/255),0)
    Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=q,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
def seam():
    """두 성의 바닥을 꿰맨 붉은 실(3칸마다 되풀이, 폭 1칸): 맞물린 돌 틈과 엇갈린 땀"""
    def f(b,W,H):
        h=H/2;s=H*.10;P=[(0,h-s),(W*.17,h-s),(W*.17,h+s),(W*.36,h+s),(W*.36,h-s*.6),(W*.55,h-s*.6),(W*.55,h+s*1.1),(W*.78,h+s*1.1),(W*.78,h-s),(W,h-s)]
        b.line(P,H*.17,0x0d0b0d,.62);b.line(P,H*.075,0x050406)
        for i in range(8):
            x=(i+.5)*W/8;d=W*.020*(-1 if i%2 else 1);A,B_=(x-W*.018+d,H*.17),(x+W*.030+d,H*.83);b.line([(A[0]+3,A[1]+4),(B_[0]+3,B_[1]+4)],H*.085,0x0a0808,.55);b.line([A,B_],H*.080,0x5a1712);b.line([A,B_],H*.052,0xc23c2c);b.line([(A[0]+(B_[0]-A[0])*.12-1,A[1]+(B_[1]-A[1])*.12),(A[0]+(B_[0]-A[0])*.62-1,A[1]+(B_[1]-A[1])*.62)],H*.018,0xef8068,.9)
            for q in(A,B_):b.fill([(q[0]+H*.062*math.cos(t),q[1]+H*.062*math.sin(t)) for t in np.linspace(0,6.28,16)],0x08070a)
    tilerep('p6-seam',f,384,128)
def carpet():
    """알현실 융단(3칸마다 되풀이, 폭 2.2칸): 붉은 바탕, 금실 테, 장미"""
    def f(b,W,H):
        b.fill([(-9,H*.04),(W+9,H*.04),(W+9,H*.96),(-9,H*.96)],0x2a0d0d);b.fill([(-9,H*.055),(W+9,H*.055),(W+9,H*.945),(-9,H*.945)],0x8c2a24)
        for y in(.12,.88):b.line([(-9,H*y),(W+9,H*y)],H*.030,0xc09a4e)
        for y in(.17,.83):b.line([(-9,H*y),(W+9,H*y)],H*.010,0xc09a4e,.8)
        for i in range(2):
            x=W*(.25+.5*i);b.line([(x+math.cos(t)*H*.21,H/2+math.sin(t)*H*.21) for t in np.linspace(0,6.2832,40)],H*.018,0xc09a4e,.9)
            for k in range(5):a=k*1.2566;b.fill([(x+H*.085*math.cos(a)+H*.065*math.cos(t),H/2+H*.085*math.sin(a)+H*.065*math.sin(t)) for t in np.linspace(0,6.28,20)],0xc9543f if k%2 else 0xb8402f)
            b.fill([(x+H*.055*math.cos(t),H/2+H*.055*math.sin(t)) for t in np.linspace(0,6.28,20)],0x5a1614)
            for s in(-1,1):b.line([(x+W*.25+s*H*.0,H*.30),(x+W*.25+s*H*.07,H*.5),(x+W*.25,H*.70)],H*.014,0xc09a4e,.8)
        n=np.asarray(Image.fromarray((fbm(60,71,3)*255).astype(np.uint8)).resize((W*3,H*3)),np.float32)/255;b.put((np.clip((n-.55)/.2,0,1))*b.m([(-9,H*.055),(W+9,H*.055),(W+9,H*.945),(-9,H*.945)]),0x4a1614,.35)
    tilerep('p6-carpet',f,384,282)
def mat():
    """마당에 깐 멍석(4×3칸): 짚 결과 오방색 테"""
    p=Pad(N=768,seed=66);C=(0x3b6a94,0xb23a2c,0xd2a83c,0xd9d3c2,0x2e2c30);p.fill([(-.94,-.72),(.94,-.70),(.95,.71),(-.93,.70)],0x2b2117);p.fill([(-.92,-.70),(.92,-.68),(.93,.69),(-.91,.68)],0xb09a64)
    for i in range(46):y=-.66+i*.029;p.line([(-.90,y),(.91,y+.012)],.008,0x7d6a40,.85)
    for i in range(24):x=-.88+i*.077;p.line([(x,-.67),(x+.004,.66)],.006,0x8d7a4a,.6)
    for i in range(20):
        x=-.90+i*.0905
        for y in(-.655,.605):p.fill([(x,y),(x+.0905,y+.001),(x+.0905,y+.055),(x,y+.055)],C[i%5],.95)
    for y in(-.595,.595):p.line([(-.91,y),(.92,y+.01)],.012,0x2b2117,.9)
    for i in range(30):
        x=-.92+i*.0635
        for y,s in((-.70,-1),(.69,1)):p.line([(x,y),(x+p.rs.uniform(-.012,.012),y+s*p.rs.uniform(.03,.075))],.008,0xa28d58,.9)
    p.wear(.26,.25,11,0);p.save('p6-mat',.96)
def seal():
    """성문 앞을 묶은 봉인: 두 겹 테, 부적 글획, 쇠사슬 넷(지름 11칸)"""
    p=Pad(seed=67);D,R=0x120b0a,0xc8402c
    for r,w in((.93,.040),(.80,.026),(.42,.026)):p.ring(r,w,D,.9);p.ring(r,w*.48,R)
    for i in range(24):
        a=i*math.pi/12;q=[pol(.835,a-.05),pol(.835,a+.02),pol(.865,a-.03),pol(.865,a+.05),pol(.900,a-.02)] if i%2 else [pol(.835,a),pol(.900,a),pol(.875,a+.05),pol(.850,a+.05)];p.line(q,.022,D,.9);p.line(q,.012,R)
    for i in range(4):
        a=i*math.pi/2+math.pi/4
        for k in range(9):
            r=.44+k*.043;F=at(a-math.pi/2,0,*pol(r,a));P=[F((.017 if k%2 else .032)*math.cos(t),.030*math.sin(t)) for t in np.linspace(0,6.2832,18)];p.line(P,.021,D);p.line(P,.011,0x9aa2a8)
        c=pol(.62,a+math.pi/4);F=at(a+math.pi/4-math.pi/2,0,*c);p.fill([F(-.075,-.13),F(.075,-.13),F(.075,.13),F(-.075,.13)],D);p.fill([F(-.063,-.118),F(.063,-.118),F(.063,.118),F(-.063,.118)],0xd9c06a);p.line([F(-.035,.09),F(.035,.075),F(-.03,.04),F(.035,.01),F(-.03,-.03),F(.02,-.055),F(0,-.095)],.017,0xa8281e)
    for i in range(3):a=i*2*math.pi/3-math.pi/2;q=[pol(.36,a+t*4*math.pi/3) for t in(0,1)];p.line(q,.036,D,.9);p.line(q,.017,R)
    for q in([(-.12,-.14),(.12,-.14)],[(0,-.20),(0,.20)],[(-.14,0),(.14,0)],[(-.11,.16),(.11,.16)]):p.line(q,.044,D,.9);p.line(q,.024,R)
    p.wear(.34,.28,12,0);p.save('p6-seal',.95)
def cut():
    """끊어진 봉인: 세 토막 난 테와 떨어진 부적(지름 11칸)"""
    p=Pad(seed=68);D,R=0x120b0a,0xa83626
    for r,w in((.90,.036),(.78,.022)):
        for a0,a1 in((.2,1.75),(2.35,3.75),(4.2,5.75)):p.ring(r,w,D,.8,a0,a1);p.ring(r,w*.45,R,.8,a0,a1)
    for i in range(18):
        a=i*math.pi/9
        if any(a0<a<a1 for a0,a1 in((.2,1.75),(2.35,3.75),(4.2,5.75))):q=[pol(.81,a-.04),pol(.81,a+.03),pol(.84,a-.03),pol(.87,a+.04)];p.line(q,.016,R,.8)
    for x,y,a in((-.35,.20,.5),(.30,-.28,-.9),(.10,.42,1.9),(-.42,-.42,2.6)):
        F=at(a,0,x,y);p.fill([F(-.07+.02,-.12+.02),F(.07+.02,-.12+.02),F(.07+.02,.12+.02),F(-.07+.02,.12+.02)],0x0c0a0a,.5);p.fill([F(-.07,-.12),F(.07,-.115),F(.068,.05),F(.02,.08),F(.03,.12),F(-.07,.118)],0xcdb45e);p.line([F(-.035,.07),F(.035,.045),F(-.03,.01),F(.03,-.03),F(0,-.09)],.015,0xa8281e)
    rs=p.rs
    for i in range(16):
        a=rs.uniform(0,6.28);r=rs.uniform(.15,.72);F=at(rs.uniform(0,3.1),0,*pol(r,a));P=[F(.028*math.cos(t),.017*math.sin(t)) for t in np.linspace(0,6.2832,18)];p.line(P,.017,D);p.line(P,.009,0x8c949a)
    p.wear(.42,.30,13,0);p.save('p6-cut',.92)
def beamw(name,col,seed):
    """창으로 든 빛이 바닥에 드리운 창살 그림자"""
    p=Pad(N=512,seed=seed);
    if name.endswith('w'):
        for s in(-1,1):p.fill([(s*.06,.86),(s*.40,.86),(s*.40,-.30),(s*.34,-.55),(s*.20,-.76),(s*.06,-.86)] if 1 else [],col,1)
        for y in(-.35,.05,.45):p.lay(np.zeros((p.K,p.K),np.float32),0,0)
        g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g)
        for v in(-.36,.04,.44):p.a*=1-np.clip(1-np.abs(y-v)/.022,0,1)
        for u in(-.23,.23):p.a*=1-np.clip(1-np.abs(x-u)/.012,0,1)
    else:
        for i in range(6):
            for j in range(6):x0,y0=-.72+i*.245,-.72+j*.245;p.fill([(x0,y0),(x0+.205,y0),(x0+.205,y0+.205),(x0,y0+.205)],col,1)
    p.a=cv2.GaussianBlur(p.a,(0,0),p.K*.008);g=np.linspace(1,.25,p.K,dtype=np.float32)[:,None];p.a*=g;p.save(name,.9)
def pitsky(name,src,disc,to,k,seed):
    """구덩이 너머로 보이는 하늘(네모 판). 화면에서 바로 서 보이게 마름모에 맞춰 눕힌다"""
    m=Image.open(f'/tmp/w/r17/p6/{src}.png').convert('RGB');W,H=1240,620;bg=np.asarray(m.crop((0,382,620,692)).resize((W,H),Image.LANCZOS),np.float32)/255
    x0,y0,r=disc;R_=int(r*1.35);d=np.asarray(m.crop((x0-R_,y0-R_,x0+R_,y0+R_)).resize((int(R_*2*k),)*2,Image.LANCZOS),np.float32)/255;n=d.shape[0];cx,cy=int(to[0]*W),int(to[1]*H);X,Y=cx-n//2,cy-n//2
    g=np.linspace(-1,1,n,dtype=np.float32);q=np.hypot(*np.meshgrid(g,g));lum=d.max(2);a=np.clip((lum-.72)/.16,0,1)*np.clip((1-q)/.2,0,1);sy=slice(max(0,Y),min(H,Y+n));sx=slice(max(0,X),min(W,X+n));e=d[sy.start-Y:sy.stop-Y,sx.start-X:sx.stop-X];w=a[sy.start-Y:sy.stop-Y,sx.start-X:sx.stop-X,None];bg[sy,sx]=bg[sy,sx]*(1-w)+e*w
    if src=='skyw':
        rs=np.random.RandomState(seed)
        for _ in range(70):
            x,y=rs.randint(0,W),rs.randint(0,int(H*.55));cv2.circle(bg,(x,y),int(rs.choice((1,2,2,3))),(.95,.95,.9),-1,cv2.LINE_AA)
    N=1024;u,v=np.meshgrid(np.linspace(0,1,N,dtype=np.float32),np.linspace(0,1,N,dtype=np.float32));o=cv2.remap(bg,((u-v+1)/2*(W-1)),((u+v)/2*(H-1)),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR);f=cv2.resize(fbm(6,seed,4),(N,N));e=np.minimum(np.minimum(u,1-u),np.minimum(v,1-v));a=np.clip((e*2+.12*(f-.5))/.16,0,1)[...,None]
    Image.fromarray((np.clip(np.dstack([o,a]),0,1)*255+.5).astype(np.uint8),'RGBA').save(OUT+name+'.webp',quality=86,method=6);print(name,os.path.getsize(OUT+name+'.webp')//1024,'KB')
def record():
    """펼쳐 놓은 입단 기록: 나란한 두 이름 사이의 시꺼먼 줄(지름 5칸)"""
    p=Pad(seed=69);sheets(p,[(-.52,-.40,-.5,.30),(.55,-.42,.7,.28),(-.50,.52,2.0,.27),(.56,.46,-.9,.28)],ink=0x3b3a40,red=None,paper=0xd8cfb4,lines=7,hand=True)
    c,s=math.cos(-math.pi/4),math.sin(-math.pi/4);R=lambda u,v:(u*c-v*s,u*s+v*c);p.fill([R(-.44,-.56),R(.50,-.54),R(.49,.62),R(-.43,.60)],0x121114,.6);p.fill([R(-.48,-.60),R(.46,-.58),R(.45,.58),R(-.47,.56)],0xe9e1c8);p.line([R(-.42,-.46),R(.40,-.445)],.020,0x7a2c24)
    for v in(-.34,-.24,.30,.40):p.line([R(-.36+t*(.62 if v<.35 else .40),v+.012*math.sin(t*34+v*20)) for t in np.linspace(0,1,40)],.016,0x3b3a40,.9)
    for v,w in((-.10,.5),(.17,.5)):   # 읽히는 두 이름
        for k in range(3):x=-.30+k*.22;p.line([R(x,v-.045),R(x+.12,v-.050),R(x+.10,v+.012)],.026,0x1d1c22);p.line([R(x+.02,v+.045),R(x+.14,v+.040)],.026,0x1d1c22);p.line([R(x+.16,v-.05),R(x+.16,v+.05)],.022,0x1d1c22)
    for k in range(5):p.line([R(-.36+.02*k,.030+(k-2)*.014),R(-.05,.022+(k-2)*.016),R(.36-.03*(k%3),.034+(k-2)*.013)],.036,0x07070a)   # 먹물로 덧그은 셋째 줄
    circ(p,*R(.38,.05),.022,0x07070a);circ(p,*R(.43,.09),.012,0x07070a);p.wear(.10,.20,14,0);p.save('p6-record',.98)
def burnt(name,seed):
    """불이 붙었다 꺼진 자리: 가운데가 짙고 바깥으로 옅어지는 그을음, 방사로 뻗친 재, 부러진 화살과 숯 조각"""
    p=Pad(N=768,seed=seed);g=np.linspace(-1,1,p.K,dtype=np.float32);x,y=np.meshgrid(g,g);a=np.arctan2(y,x);q=np.hypot(x,y);rs=np.random.RandomState(seed)
    sp=np.zeros_like(q)
    for i in range(26):
        c=rs.uniform(-math.pi,math.pi);w=rs.uniform(.05,.16);l=rs.uniform(.55,.95);d=np.abs((a-c+math.pi)%(2*math.pi)-math.pi);sp=np.maximum(sp,np.exp(-(d/w)**2)*np.clip((l-q)/.45,0,1)*rs.uniform(.5,1))
    n=cv2.resize(fbm(3.2,seed,6),(p.K,p.K));f=cv2.resize(fbm(22,seed+5,4),(p.K,p.K));r=q+(n-.5)*.34
    core=np.clip((.62-r)/.42,0,1)**.8;p.a=np.clip(core*.90+sp*.42,0,.92)*np.clip((.98-q)/.12,0,1)*(.86+.28*f);p.c=rgb(0x241a15)*(1-core[...,None])+rgb(0x120e0d)*core[...,None]
    ash=np.clip((f-.56)/.16,0,1)*np.clip(core*1.6,0,1)*.42;p.c=p.c*(1-ash[...,None])+rgb(0x6d655f)*ash[...,None]
    for i in range(9):
        t,rr=rs.uniform(0,6.28),rs.uniform(.08,.50);cx,cy=rr*math.cos(t),rr*math.sin(t);F=at(rs.uniform(0,6.28),0,cx,cy);w,l=rs.uniform(.014,.024),rs.uniform(.05,.12);p.fill([F(-l,-w),F(l*.8,-w*1.2),F(l,0),F(l*.7,w),F(-l*.9,w*1.1)],0x0b0909);p.line([F(-l*.7,-w*.3),F(l*.5,-w*.2)],.010,0x5a4a40)
    for i in range(26):t,rr=rs.uniform(0,6.28),rs.uniform(.03,.42);circ(p,rr*math.cos(t),rr*math.sin(t),rs.uniform(.005,.010),0xd8602c,rs.uniform(.6,1),10)
    p.save(name,1.0,84)
ALL=dict(record=record,west=west,east=east,twin=twin,seam=seam,carpet=carpet,mat=mat,seal=seal,cut=cut,sa=lambda:burnt('p6-burn-a',144),sb=lambda:burnt('p6-burn-b',152),bw=lambda:beamw('p6-beam-w',0xa9c2ec,1),bk=lambda:beamw('p6-beam-k',0xffc890,2),skw=lambda:pitsky('p6-sky-w','skyw',(445,196,110),(.605,.33),.80,5),skk=lambda:pitsky('p6-sky-k','skyk',(211,328,112),(.45,.40),1.15,6))
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    L=['p6-record','p6-west','p6-east','p6-twin','p6-seal','p6-cut','p6-mat','p6-burn-a','p6-beam-w','p6-beam-k','p6-seam','p6-carpet','p6-sky-w','p6-sky-k'];o=Image.new('RGB',(5*384,3*384),(104,106,108))
    for i,n in enumerate(L):
        if os.path.exists(OUT+n+'.webp'):m=Image.open(OUT+n+'.webp').convert('RGBA');m.thumbnail((380,380),Image.LANCZOS);o.paste(m,((i%5)*384,(i//5)*384),m)
    o.save('/tmp/w/r17/sheets/d_p6.jpg',quality=88)
