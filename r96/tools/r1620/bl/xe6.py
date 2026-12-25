# 사몽 S-06 광장·길 조형물: 추락한 원반과 찢긴 외피 · 탐조등 · 음파 나팔 · 멈춘 로봇 팔 · 매달린 빈 골격 · 부품 상자 · 압인문 · 정지등 · 유도등 · 벙커 입구 · 얼음덩이 · 끌썰매 · 감지기 기둥
from s1e import *
from s5z1 import snow,snowbar,PAINT

_C0=C;_CA={}
def C(n,c=None,*a,**k):
    """같은 이름을 다시 부르면 처음 빛깔 그대로"""
    if c is None: c,a,k=_CA[n]
    else: _CA[n]=(c,a,dict(k))
    return _C0(n,c,*a,**k)
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
HUL=lambda n='xe6h',c=(.165,.180,.200):mat(n,color=c,rough=.28,noise=.35,nscale=5,grime=.45,edge=.55)
DRK=lambda n='xe6d',c=(.040,.044,.052):mat(n,color=c,rough=.6,noise=.35,nscale=7,grime=.4,edge=.45)
GRN=lambda n='xe6g',c=(.105,.125,.098):PAINT(n,c,rough=.7,noise=.35,nscale=6,grime=.6,edge=.5)
GRY=lambda n='xe6y',c=(.215,.225,.225):PAINT(n,c,rough=.6,noise=.35,nscale=6,grime=.55,edge=.45)
ORG=lambda n='xe6o',c=(.40,.150,.035):PAINT(n,c,rough=.5,noise=.35,nscale=6,grime=.6,edge=.5)
IRN=lambda n='xe6i',c=(.075,.078,.086):IRON(n,c,.55)
CYN=lambda n='xe6c',e=1.6:GLOW(n,(.35,.90,1.0),e)
WRM=lambda n='xe6w',e=1.8:GLOW(n,(1.0,.72,.38),e)
GRL=lambda n='xe6gl',e=2.0:GLOW(n,(.40,1.0,.62),e)
RDL=lambda n='xe6r',e=2.0:GLOW(n,(1.0,.16,.08),e)
ICE=lambda n='xe6ic',c=(.24,.40,.50):mat(n,color=c,rough=.18,noise=.40,nscale=3,edge=.75)
CON=lambda n='xe6cn',c=(.235,.238,.238):PAINT(n,c,rough=.95,noise=.45,nscale=6,grime=.6,edge=.35)
def vc(r,h,at,m,seg=24): return vcyl(r,h,at,m,seg=seg)
def saucer():
    """추락한 원반: 비스듬히 박힌 매끈한 원반. 한쪽 테가 찢겨 갈비뼈 같은 속이 드러났고 둘레 등은 거의 꺼졌다"""
    h=HUL();h2=HUL('xe6h2',(.120,.132,.150));d=DRK();R=2.75
    with group() as g:
        def prof(p):
            q=np.hypot(p[:,0],p[:,1]);a=np.arctan2(p[:,1],p[:,0]);t=np.clip(q/R,0,1.2);th=.50*np.sqrt(np.clip(1-t**2.4,0,1))+.045;return np.maximum((np.abs(p[:,2])-th)*.8,q-R)
        tear=lambda p:-( (np.arctan2(p[:,1],p[:,0])-.95+.10*np.sin(p[:,2]*19)+.07*np.sin(np.hypot(p[:,0],p[:,1])*8))**2/.42**2+((np.hypot(p[:,0],p[:,1])-2.75)/1.25)**2-1)*.5
        solid(F(prof).cut(F(lambda p:-tear(p))),(-R-.05,-R-.05,-.60),(R+.05,R+.05,.60),.045,h,'hull',2)
        solid(F(lambda p:np.maximum(prof(p)+.10,-9)).cut(F(lambda p:-tear(p)-.12)) ,(-R,-R,-.5),(R,R,.5),.055,d,'core',1)
        for k in range(7):
            a=.60+k*.115;tube([(1.25*math.cos(a),1.25*math.sin(a),.05),(1.95*math.cos(a),1.95*math.sin(a),.32-.04*(k%3)),(2.52*math.cos(a+.02*(k%2)),2.52*math.sin(a),.12)],.045,h2,8,6,r_end=.022);tube([(1.30*math.cos(a),1.30*math.sin(a),-.05),(2.45*math.cos(a),2.45*math.sin(a),-.16)],.040,h2,8,4,r_end=.020)
        tube([(1.75*math.cos(a),1.75*math.sin(a),.20) for a in np.linspace(.52,1.36,12)],.035,h2,8);[tube([(1.4*math.cos(a),1.4*math.sin(a),.0),(1.9*math.cos(a+.05),1.9*math.sin(a+.05),-.05),(2.3*math.cos(a+.02),2.3*math.sin(a+.02),-.30)],.016,C('xe6wi%d'%i,c),6,6) for i,(a,c) in enumerate(((.70,(.30,.09,.05)),(.92,(.05,.16,.22)),(1.16,(.26,.20,.05))))]
        lathe([(.0,.34),(.62,.30),(.80,.16),(.98,.0),(.98,-.02),(.0,-.02)],(0,0,.42),h2,40);lathe([(.0,.44),(.30,.40),(.48,.27),(.55,.12),(.0,.12)],(0,0,.62),mat('xe6gs',color=(.050,.110,.140),rough=.08,noise=.2,edge=.6),36);star3=[tube([(.0,.10,1.05),(.18*math.cos(a),.10+.26*math.sin(a),.96-.05*abs(math.sin(a)))],.006,HUL('xe6ck',(.5,.56,.60)),5) for a in(.4,1.5,2.7,3.9)]
        for r_,z in((1.42,.485),(2.18,.345)): lathe([(r_,0),(r_+.02,.010),(r_+.045,0)],(0,0,z),d,60)
        for k in range(24):
            a=k*6.2832/24
            if .45<a<1.50: continue
            m=CYN('xe6c1',1.6) if k in(9,10,16) else d;q=1.80;box(.20,.075,.02,(q*math.cos(a),q*math.sin(a),.435),m,.006,math.degrees(a)+90,(0,0))
        for k in range(8):
            a=k*.7854+.2
            if .45<a<1.5: continue
            tube([(1.05*math.cos(a),1.05*math.sin(a),.505),(1.38*math.cos(a),1.38*math.sin(a),.485)],.010,d,5);tube([(2.24*math.cos(a+.1),2.24*math.sin(a+.1),.33),(2.70*math.cos(a+.1),2.70*math.sin(a+.1),.08)],.010,d,5)
    M=Matrix.Translation((0,0,.72))@Matrix.Rotation(math.radians(13),4,'X')@Matrix.Rotation(math.radians(-9),4,'Y')
    for o in g.objs:o.matrix_world=M@o.matrix_world
    c=CON('xe6rb',(.115,.115,.120));r=np.random.RandomState(5)
    for i in range(26):
        a=r.uniform(0,6.2832);q=2.55+r.uniform(-.15,.55);s=r.uniform(.12,.34);x,y=q*math.cos(a),q*math.sin(a);solid(rbox((x,y,s*.35),(s,s*r.uniform(.6,1),s*.5),.03).cut(F(lambda p,a=a,x=x,y=y,s=s:s*.55-(p[:,0]-x)*math.cos(a+1)-(p[:,1]-y)*math.sin(a+1)-(p[:,2]-s*.3)*.8)),(x-s-.05,y-s-.05,0),(x+s+.05,y+s+.05,s+.1),max(.018,s/9),c,'rb',1)
    solid(ell((0,0,-.05),(2.75,2.75,.42)).disp(lambda p:.10*np.sin(p[:,0]*3.1+1)*np.sin(p[:,1]*2.7)+.05*np.sin(p[:,0]*8+p[:,1]*6)),(-3,-3,-.01),(3,3,.50),.05,CON('xe6mb',(.070,.068,.070)),'mound',2)
def shard(k=0):
    """찢겨 나간 원반 외피: 바닥에 비스듬히 꽂힌 굽은 판. 0 큰 삼각 1 말린 띠 2 갈비뼈가 붙은 조각"""
    h=HUL();h2=HUL('xe6h2',(.120,.132,.150));d=DRK();c=CON('xe6rb',(.115,.115,.120))
    if k<2:                                            # 원반 테두리에서 부채꼴로 뜯긴 조각: 둥근 바깥 테·등 자국·들쭉날쭉한 안쪽
        A,R1,R0,tl=((.62,2.70,1.35,24),(.50,2.70,1.75,-38))[k];jag=lambda u:.16*abs(((u*5.3+.2)%1)-.5)*2+.10*math.sin(u*23+k)
        def P(u,q,o=0):                                  # u: -1~1 테를 따라, q: 반지름
            a=u*A;x=q*math.sin(a);z=q*math.cos(a)-R0*math.cos(A)+.02;y=-.16*(q-R0)**2-.34*(z)*(1 if k==0 else .9)+o;t=math.radians(tl);xx=x*math.cos(t)-z*math.sin(t);zz=x*math.sin(t)+z*math.cos(t);return(xx,y,zz-(.34 if k==0 else .10))
        g_=lambda u,v:P(2*u-1,R0+jag(u)+(R1-R0-jag(u))*v);grid(g_,44,20,h,.050,'pl');tube([P(u,R1,-.02) for u in np.linspace(-1,1,26)],.060,h2,10);[tube([P(u,q,.035) for u in np.linspace(-.97,.97,24)],.012,d,5) for q in(R1-.62,)];[tube([P(u,q,.035) for q in np.linspace(R0+.25,R1-.10,8)],.012,d,5) for u in(-.52,.10,.66)]
        for i,u in enumerate(np.linspace(-.82,.82,6 if k==0 else 5)): tube([P(u-.055,R1-.30,.045),P(u+.055,R1-.30,.045)],.040,CYN('xe6c2',1.1) if i==1 else d,8)
        for u in np.linspace(-.8,.8,6): a=P(u,R0+.22,-.02);b=P(u+.03,R0-.16-.10*abs(math.sin(u*9)),-.05);tube([a,b],.026,h2,7,4,r_end=.014)
        if k==0: tube([P(.2,R0+.1,.02),(.42,.30,.42),(.70,.42,.04),(.95,.62,.03)],.020,C('xe6wq',(.28,.08,.05)),6,6)
    else:
        for j in range(5): x=-.72+j*.36;tube([(x,-.12,0),(x+.03,-.02,.62),(x+.02,.20,1.15-.12*abs(j-2)),(x+.10,.46,1.42-.16*abs(j-2))],.042,h2,8,6,r_end=.022)
        for z in(.40,.85): tube([(-.78,-.05+z*.12,z),(.80,-.05+z*.12,z+.04)],.028,h2,7)
        f=lambda u,v:(-.82+1.15*u+.10*math.sin(v*8),-.18+.10*v+.30*v*v,.02+1.02*v*(1-.22*math.sin(u*8+1)**2));grid(f,20,16,h,.045,'sk');tube([(.5,.0,.6),(.72,.22,.40),(.66,.45,.04),(.9,.62,.03)],.020,C('xe6wq',(.28,.08,.05)),6,6)
    r=np.random.RandomState(k+4)
    for i in range(9): a=r.uniform(0,6.28);q=r.uniform(.35,.85);s=r.uniform(.06,.16);box(s*1.6,s,s,(q*math.cos(a),q*.55*math.sin(a),-.01),c,.02,r.uniform(0,90),(r.uniform(-15,15),r.uniform(-15,15)))
def searchlight():
    """탐조등: 바퀴 달린 받침 위 큰 원통 등. 유리는 멀쩡하지만 빛이 가물거린다"""
    g=GRN();i=IRN();k=C('xe6t',(.030,.030,.032),.9)
    box(1.15,.80,.12,(0,0,.32),g,.02);[(cyl(.24,.12,(s*.62-.06,y,.24),k,22,axis='x'),cyl(.10,.14,(s*.62-.07,y,.24),i,14,axis='x')) for s in(-1,1) for y in(-.26,.26)];tube([(0,-.4,.38),(0,-.95,.20),(0,-1.20,.06)],.030,i,8,4)
    cyl(.26,.14,(0,0,.44),i,24);[box(.10,.24,.98,(s*.56,0,.56),g,.02) for s in(-1,1)];box(1.20,.26,.10,(0,0,.56),g,.02);[cyl(.075,.10,(s*.66-.05,0,1.34),i,16,axis='x') for s in(-1,1)]
    with group() as q:
        solid(cap((0,-.26,0),(0,.20,0),.46,.50).cut(F(lambda p:.30-p[:,1])),(-.56,-.80,-.56),(.56,.34,.56),.026,g,'drum',2);vc(.515,.07,(0,.29,0),i,36);vc(.455,.03,(0,.345,0),mat('xe6gl2',color=(.40,.50,.54),rough=.08,noise=.2,edge=.6,emit=(.70,.90,1.0,1.1)),36);[box(.020,.03,.90,(x,.375,-.45),i,.0) for x in(-.24,0,.24)];[box(.05,.36,.05,(s*.30,-.36,.38),i,.01) for s in(-1,1)];lathe([(.0,0),(.12,0),(.14,.10),(.0,.12)],(0,-.10,.46),i,16)
    for o in q.objs:o.matrix_world=Matrix.Translation((0,0,1.36))@Matrix.Rotation(math.radians(-24),4,'X')@o.matrix_world
def sonichorn(k=0):
    """음파 포대: 귀를 찢던 네모 나팔 넷을 묶은 받침. 진동막이 터져 조용하다. k=1 은 나팔 하나가 떨어졌다"""
    g=GRN();i=IRN();d=DRK()
    box(1.55,1.0,.16,(0,-.1,0),i,.02);box(.34,.34,.62,(0,-.18,.14),g,.02);[tube([(s*.66,.30,.14),(s*.20,-.10,.74)],.035,i,8) for s in(-1,1)]
    def horn():
        A=[(-.10,-.10),(.10,-.10),(.10,.10),(-.10,.10)];B=[(-.40,-.31),(.40,-.31),(.40,.31),(-.40,.31)];V=[];Fc=[];n=8
        for j in range(n+1):
            t=j/n;e=t**1.9
            for (a,b),(c,dd) in zip(A,B): V.append((a+(c-a)*e,-.62+.98*t,b+(dd-b)*e))
        for j in range(n):
            for q in range(4): u=(q+1)%4;Fc.append((j*4+q,j*4+u,(j+1)*4+u,(j+1)*4+q))
        from kit import _mesh
        o=_mesh('horn',V,Fc,g,False);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.03;m.offset=1
        [box(.86,.05,.05,(0,.35,z),i,.008) for z in(-.35,.30)];[box(.05,.05,.70,(x,.35,-.35),i,.008) for x in(-.405,.405)];vc(.17,.26,(0,-.86,0),d,20);box(.60,.02,.46,(0,-.10,-.23),C('xe6bk',(.010,.011,.013)),.0)
        tube([(-.14,.10,-.10),(-.02,.16,.02),(.10,.12,.10)],.018,C('xe6mm',(.36,.20,.13)),6)
    L=[(-.43,.98),(.43,.98),(-.43,1.68),(.43,1.68)]
    for n,(x,z) in enumerate(L):
        if k and n==3: continue
        with group() as q: horn()
        move(q.objs,(x,.02,z),(-6 if x>0 else 6))
    box(1.75,.10,.08,(0,-.30,1.33),i,.01);[box(.08,.10,1.55,(s*.86,-.30,.55),i,.01) for s in(-1,1)]
    if k:
        with group() as q: horn()
        for o in q.objs:o.matrix_world=Matrix.Translation((.78,-.80,.30))@Matrix.Rotation(math.radians(38),4,'Z')@Matrix.Rotation(math.radians(14),4,'Y')@Matrix.Scale(.92,4)@o.matrix_world
        tube([(.43,-.2,1.60),(.60,.05,1.2),(.72,.30,.70),(.80,.5,.35)],.020,C('xe6wq',(.28,.08,.05)),6,6)
    tube([(-.5,-.4,.16),(-.9,-.1,.05),(-1.05,.4,.03),(-.8,.7,.03)],.028,d,7,6)
def robotarm(k=0):
    """멈춘 조립 로봇 팔: 받침에서 꺾여 올라가 굳었다. 0 높이 든 채 1 바닥으로 늘어진 채 2 집게에 빈 손목을 쥔 채"""
    o=ORG();g=GRY();i=IRN();d=DRK();P=(((0,0,.62),(-.30,0,1.75),(.72,.10,2.42),(1.12,.16,1.86)),((0,0,.62),(.42,0,1.66),(1.02,.06,1.05),(1.06,.10,.46)),((0,0,.62),(-.42,0,1.55),(.42,.05,2.10),(1.12,.10,2.06)))[k]
    lathe([(.0,0),(.55,0),(.55,.07),(.44,.10),(.40,.34),(.30,.40),(.30,.52),(.0,.52)],(0,0,0),g,32);[vcyl(.04,.03,(.48*math.cos(a),.48*math.sin(a),.07),i) if 0 else cyl(.035,.03,(.49*math.cos(a),.49*math.sin(a),.07),i,8) for a in np.arange(8)*.7854]
    def seg(a,b,r0,r1,m): lo=np.minimum(a,b)-.34;hi=np.maximum(a,b)+.34;solid(cap(a,b,r0,r1).cut(F(lambda p:np.abs(p[:,1]-(a[1]+(b[1]-a[1])*.5))*-1+.0) if 0 else rbox((0,0,-9),(.1,.1,.1),.01)),lo,hi,.026,m,'arm',1)
    seg(P[0],P[1],.21,.17,o);seg(P[1],P[2],.165,.12,o)
    for q,r in zip(P[:3],(.29,.25,.18)): cyl(r,.44 if r>.2 else .36,(q[0],q[1]+(.22 if r>.2 else .18),q[2]),i,26,axis='y');cyl(r*.62,.48 if r>.2 else .40,(q[0],q[1]+(.24 if r>.2 else .20),q[2]),g,20,axis='y')
    seg(P[2],P[3],.090,.070,g);w=np.array(P[3]);dv=np.array(P[3])-np.array(P[2]);dv/=np.linalg.norm(dv);sx=np.array((dv[2],0,-dv[0]));T=lambda a,b,y=0:tuple(w+dv*a+sx*b+np.array((0,y,0)))
    solid(ell(tuple(w),(.13,.13,.13)),w-.16,w+.16,.02,i,'wr',1);[tube([T(.08,q*.06),T(.20,q*.17),T(.40,q*.13),T(.48,q*.05)],.032,i,8,4) for q in(-1,1)]
    tube([(P[0][0]-.15,-.24,.60),((P[0][0]+P[1][0])/2-.22,-.26,1.2),(P[1][0]-.06,-.24,P[1][2]+.20),((P[1][0]+P[2][0])/2,-.20,(P[1][2]+P[2][2])/2+.26),(P[2][0],-.18,P[2][2]+.14)],.032,d,8,6);[box(.26,.34,.05,(P[0][0]*.4+P[1][0]*.6-.13+.13,0,z),YELL(),.01) if 0 else None for z in(1,)]
    box(.20,.03,.12,(0,.41,.18),RDL('xe6r1',.9) if k==1 else d,.01)
    if k==2: a=T(.44,0);solid(cap(a,(a[0]+.02,a[1],a[2]-.34),.055,.040),(a[0]-.1,a[1]-.1,a[2]-.42),(a[0]+.12,a[1]+.1,a[2]+.08),.014,HUL('xe6tt',(.30,.32,.34)),'bone',1);[tube([(a[0]+.02+.022*(q-1.5),a[1],a[2]-.36),(a[0]+.02+.036*(q-1.5),a[1]+.02,a[2]-.52)],.011,HUL('xe6tt',(.30,.32,.34)),6) for q in range(4)]
def YELL(): return PAINT('xe6ye',(.36,.27,.06))
def hangframe(k=0):
    """걸개에 매달린 빈 골격: 레일에서 내려온 갈고리에 티타늄 어깨와 갈비만 걸렸다. 머리도 이름도 없다. k 는 자세"""
    g=GRY();i=IRN();t=HUL('xe6tt',(.30,.32,.34));d=DRK();r=RDL('xe6r2',.7) if k else d
    [box(.14,.16,3.05,(s*.98,-.14,0),g,.015) for s in(-1,1)];[box(.36,.46,.10,(s*.98,-.10,0),i,.015) for s in(-1,1)];box(2.30,.22,.20,(0,-.14,2.98),g,.02);box(2.30,.05,.05,(0,.02,2.93),i,.005);box(1.8,.03,2.0,(0,-.20,.72),DRK('xe6bd',(.060,.068,.072)),.01);[box(.03,.05,2.0,(x,-.18,.72),i,.0) for x in(-.6,-.2,.2,.6)]
    box(.26,.18,.14,(0,.02,2.82),YELL(),.015);tube([(0,.04,2.84),(0,.05,2.60),(.05,.06,2.52),(0,.07,2.46),(-.05,.06,2.51)],.022,i,8,5)
    sw=(.0,.07)[k];Z=2.42;box(.10,.10,.12,(0,.06,Z-.06),t,.015);tube([(-.42,.05,Z-.16-sw),(-.20,.08,Z-.10),(.20,.08,Z-.10),(.42,.05,Z-.16+sw)],.042,t,9,6)
    for s in(-1,1):
        z=Z-.16+s*sw;lo=np.array((s*.42-.1,-.05,z-.1));solid(ell((s*.42,.05,z),(.085,.085,.085)),lo,lo+.2,.014,i,'sh',1);tube([(s*.44,.05,z-.05),(s*(.50+.03*k),.08,z-.42)],.034,t,8);cyl(.050,.12,(s*(.50+.03*k),.14,z-.46),i,14,axis='y');tube([(s*(.50+.03*k),.08,z-.50),(s*.48,.16+.05*k,z-.86)],.028,t,8);[tube([(s*.48+q*.018,.16+.05*k,z-.88),(s*.48+q*.030,.19+.05*k,z-1.02)],.009,t,5) for q in(-1.5,-.5,.5,1.5)]
    for j in range(6): z=Z-.24-j*.095;w=.25-.012*abs(j-2)*2;tube([(w*math.cos(a),.05+.15*math.sin(a),z-.03*math.sin(a)) for a in np.linspace(-.25,math.pi+.25,14)],.016,t,7)
    tube([(0,-.02,Z-.08),(0,-.03,Z-.5),(0,-.01,Z-.95)],.040,t,8,5);[cyl(.052,.05,(0,-.02,Z-.16-.10*j),i,12) for j in range(8)];solid(cap((-.15,.04,Z-1.02),(.15,.04,Z-1.02),.075).cut(ell((0,.09,Z-1.0),(.08,.10,.06)),.02),(-.28,-.08,Z-1.14),(.28,.16,Z-.90),.014,t,'pel',1)
    box(.10,.06,.07,(0,.18,Z-.42),r,.012);[tube([(s*.10,.04,Z-1.05),(s*(.13+.03*k),.10,Z-1.30-.06*(s>0))],.012,C('xe6wq',(.28,.08,.05)),5,4) for s in(-1,1)]
    box(.34,.03,.24,(.98,-.02,1.45),d,.01);box(.26,.03,.10,(.98,.0,1.55),RDL('xe6r3',1.0),.004)
def partbin(k=0):
    """부품 상자: 0 손목 관절이 담긴 철망 상자 1 어깨 구슬이 담긴 통 2 갈비 묶음이 꽂힌 틀"""
    g=GRY('xe6bn',(.140,.165,.170));i=IRN();t=HUL('xe6tt',(.30,.32,.34));r=np.random.RandomState(k);W,D,H=.62,.44,(.62,.52,.44)[k]
    box(2*W,2*D,.06,(0,0,.10),i,.01);[box(.14,.14,.10,(sx*(W-.1),sy*(D-.1),0),i,.01) for sx in(-1,1) for sy in(-1,1)];[box(.07,.07,H,(sx*(W-.02),sy*(D-.02),.10),i,.008) for sx in(-1,1) for sy in(-1,1)]
    for sy in(-1,1): [box(2*W,.035,.12 if k!=2 else .10,(0,sy*(D-.01),z),g,.006) for z in np.arange(.16,H,.17)]
    for sx in(-1,1): [box(.035,2*D,.12 if k!=2 else .10,(sx*(W-.01),0,z),g,.006) for z in np.arange(.16,H,.17)]
    box(2*W+.02,.06,.05,(0,D,H+.06),i,.006);box(2*W+.02,.06,.05,(0,-D,H+.06),i,.006);[box(.06,2*D,.05,(sx*W,0,H+.06),i,.006) for sx in(-1,1)];box(.30,.02,.16,(0,D+.03,H*.55),YELL(),.004)
    if k==0:
        for n in range(13): x,y=r.uniform(-.44,.44),r.uniform(-.28,.28);z=H-.10+r.uniform(0,.12);a=r.uniform(0,6.28);tube([(x-.10*math.cos(a),y-.10*math.sin(a),z),(x+.10*math.cos(a),y+.10*math.sin(a),z+.03)],.036,t,8);solid(ell((x+.12*math.cos(a),y+.12*math.sin(a),z+.03),(.052,.052,.052)),(x+.12*math.cos(a)-.07,y+.12*math.sin(a)-.07,z-.04),(x+.12*math.cos(a)+.07,y+.12*math.sin(a)+.07,z+.10),.012,i,'j',1);[tube([(x-.10*math.cos(a),y-.10*math.sin(a),z),(x-.22*math.cos(a+q),y-.22*math.sin(a+q),z+.02)],.010,t,5) for q in(-.25,0,.25)]
    if k==1:
        for n in range(22): x,y=r.uniform(-.48,.48),r.uniform(-.30,.30);z=H-.04+r.uniform(-.02,.14)*(1-abs(x));solid(ell((x,y,z),(.098,.098,.098)),(x-.12,y-.12,z-.12),(x+.12,y+.12,z+.12),.016,t if n%3 else i,'b',1)
    if k==2:
        for n in range(8): y=-.30+n*.086;w=.34;tube([(w*math.cos(a),y,H+.02+.42*math.sin(a)) for a in np.linspace(-.1,math.pi+.1,18)],.024,t,8)
def stampgate():
    """쇠 도장 문: 벨트가 지나던 문틀 위에서 커다란 도장이 내려오다 멎었다. 붉은 정지 손잡이만 들려 있다"""
    g=GRY('xe6sg',(.150,.170,.172));i=IRN();d=DRK();y_=YELL();W=1.35;H=2.9
    [box(.46,.62,H,(s*W,0,0),g,.03) for s in(-1,1)];[box(.62,.78,.14,(s*W,0,0),i,.02) for s in(-1,1)];box(2*W+.46,.66,.52,(0,0,H),g,.03);box(2*W+.50,.70,.08,(0,0,H+.50),i,.015)
    [box(.05,.03,2.3,(s*(W-.10),.32,.4),i,.004) for s in(-1,1)];[[prism([(-.17+a,.0),(-.03+a,.0),(.05+a,.14),(-.09+a,.14)],.012,(s*W,.325,.24+.0),y_ if j%2==0 else d,.0,axis='y') for j,a in enumerate((0,.14))] for s in(-1,1)]
    [cyl(.085,1.05,(s*.42,0,2.02),HUL('xe6tt',(.30,.32,.34)),18) for s in(-1,1)];box(1.62,.58,.34,(0,0,1.72),i,.03);box(1.30,.48,.16,(0,0,1.58),d,.015);[box(.05,.40,.05,(x,0,1.54),HUL('xe6tt',(.30,.32,.34)),.004) for x in np.linspace(-.52,.52,6)]
    [box(.13,.03,.13,(x,.345,H+.20),(RDL('xe6r4',1.6) if j==0 else d),.02) for j,x in enumerate((-.5,-.25,.0))];box(.58,.03,.26,(.60,.345,H+.13),C('xe6sc',(.012,.018,.020)),.01);tube([(.36,.37,H+.26),(.52,.37,H+.26),(.56,.37,H+.33),(.60,.37,H+.19),(.64,.37,H+.26),(.84,.37,H+.26)],.008,CYN('xe6c3',.5),5)
    box(.20,.10,.34,(W,.34,1.12),d,.015);tube([(W,.40,1.30),(W+.0,.56,1.52)],.022,i,7);solid(ell((W,.58,1.55),(.055,.055,.055)),(W-.08,.50,1.47),(W+.08,.66,1.63),.012,C('xe6rk',(.40,.035,.025),.5),'k',1);tube([(-W-.1,.33,H),(-W-.12,.36,2.0),(-W-.1,.33,.9)],.030,d,7,5)
def stoplamp():
    """정지등: 노랗고 검은 기둥 위 붉은 회전등. 이 공장에서 살아 있는 하나뿐인 불"""
    i=IRN();cyl(.26,.08,(0,0,0),i,24);[cyl(.070,.26,(0,0,.08+.26*k),YELL() if k%2==0 else DRK(),18) for k in range(6)];cyl(.12,.05,(0,0,1.64),i,20);solid(cap((0,0,1.74),(0,0,1.80),.092,.090),(-.12,-.12,1.62),(.12,.12,1.92),.012,RDL('xe6r5',2.6),'l',1);[tube([(.11*math.cos(a),.11*math.sin(a),1.68),(.11*math.cos(a),.11*math.sin(a),1.88),(0,0,1.95)],.009,i,5) for a in np.arange(4)*1.5708];box(.22,.12,.26,(0,.10,1.05),GRY(),.012);cyl(.055,.03,(0,.19,1.18),C('xe6rk',(.40,.035,.025),.5),16,axis='y')
def beacon(k=0):
    """눈밭 유도등: 얼음에 박은 낮은 세 발 기둥 위 초록 등. 갓에 눈이 얹혔고 발치에 눈이 모였다"""
    i=IRN();o=ORG('xe6bo',(.33,.125,.035));[tube([(0,0,.62),(.34*math.cos(a),.34*math.sin(a),0)],.026,i,8) for a in(.5,2.6,4.7)];cyl(.055,.62,(0,0,.35),i,14);cyl(.080,.12,(0,0,.55),o,16);cyl(.080,.10,(0,0,.78),o,16);lathe([(.0,0),(.13,0),(.13,.05),(.10,.07),(.0,.07)],(0,0,.95),i,24);lathe([(.0,0),(.100,0),(.112,.08),(.100,.20),(.0,.22)],(0,0,1.02),mat('xe6gg',color=(.10,.42,.24),rough=.15,noise=.15,edge=.4,emit=(.36,1.0,.60,2.2)),24);[tube([(.118*math.cos(a),.118*math.sin(a),1.0),(.118*math.cos(a),.118*math.sin(a),1.24)],.008,i,5) for a in np.arange(5)*1.2566];lathe([(.15,0),(.13,.03),(.0,.07)],(0,0,1.23),i,24);snow((0,0,1.27),.13,.13,.07,2+k);snow((.05,.05,-.02),.44,.36,.18,4+k);snow((-.22,.12,-.02),.28,.24,.12,6+k)
def bunkermouth():
    """벙커 입구: 눈 언덕에서 비스듬히 솟은 콘크리트 문틀. 열린 두꺼운 문 안쪽 계단참에 따뜻한 등"""
    c=CON();i=IRN();g=GRN('xe6bg',(.110,.135,.128));W=1.10;H=2.05;w=WRM('xe6bw',2.0)
    prism([(-W,0),(W,0),(W,H),(-W,H)],.03,(0,-1.0,0),C('xe6in',(.30,.19,.10),.9),.0,axis='y');[box(.04,1.0,H,(s*W,-.55,0),C('xe6in2',(.24,.155,.090),.9),.0) for s in(-1,1)];box(2*W,1.0,.04,(0,-.55,H-.02),C('xe6in2'),.0);[box(2*W,.24,.02,(0,-.12-.25*j,.10+.10*j),C('xe6st',(.32,.23,.15),.9),.0) for j in range(3)];box(2*W-.7,.05,1.35,(0,-.95,.40),C('xe6in3',(.13,.085,.055)),.01)
    solid(ell((0,-.78,1.72),(.13,.10,.10)),(-.16,-.9,1.58),(.16,-.64,1.86),.012,w,'lamp',1);tube([(0,-.78,1.82),(0,-.78,2.05)],.014,i,6)
    for s in(-1,1): solid(rbox((s*(W+.30),-.30,1.25),(.31,.62,1.28),.05) ,(s*(W+.30)-.36,-.96,-.02),(s*(W+.30)+.36,.36,2.58),.045,c,'j',1)
    solid(rbox((0,-.30,H+.34),(W+.66,.66,.36),.06),(-W-.75,-1.0,H-.06),(W+.75,.42,H+.76),.045,c,'top',1);[box(.02,1.28,.02,(x,-.28,H+.69),i,.0) for x in()]
    [prism([(-1.0+j*.42,0),(-.80+j*.42,0),(-.68+j*.42,.20),(-.88+j*.42,.20)],.014,(0,.365,H+.10),YELL(),.0,axis='y') for j in range(5)];box(.24,.05,.24,(0,.37,H+.38),GRL('xe6g2',1.6),.03);box(.34,.04,.34,(0,.355,H+.33),i,.02)
    with group() as q: box(1.02,.16,1.92,(.51,0,.06),g,.03);[box(.80,.05,.10,(.51,.09,z),i,.01) for z in(.40,1.02,1.62)];tube([(.51+.17*math.cos(a),.14,1.05+.17*math.sin(a)) for a in np.linspace(0,6.2832,25)],.022,i,7);[box(.08,.24,.16,(.0,.02,z),i,.01) for z in(.35,1.55)]
    move(q.objs,(-W-.02,.34,0),124)
    solid(rbox((0,-.40,H+.76),(W+.60,.60,.17),.16).disp(lambda p:.03*np.sin(p[:,0]*4)),(-W-.75,-1.1,H+.60),(W+.75,.3,H+1.0),.04,SNOW6(),'sn',2);[snow((s*(W+.62),.10,-.02),.62,.70,.80,3+s) for s in(-1,1)];[snow((s*(W+.72),-.55,-.02),.75,.62,1.45,7+s) for s in(-1,1)];[snow((s*(W+.15),.48,-.02),.50,.26,.26,9+s) for s in(-1,1)]
def SNOW6():
    from s5z1 import SNW
    return SNW()
def iceblock(k=0):
    """얼음덩이: 0 톱으로 켠 네모 덩이 둘이 포개졌다 1 솟은 결정 무더기"""
    m=ICE();m2=ICE('xe6ic2',(.33,.50,.59))
    if k==0:
        for (x,y,z),(a,b,c),t in(((0,0,.36),(.62,.42,.36),6),((-.12,-.04,1.0),(.44,.36,.28),-16)):
            with group() as q: solid(rbox((0,0,0),(a,b,c),.05).cut(F(lambda p:.62-p[:,0]*.7-p[:,2]*.8)).disp(lambda p:.012*np.sin(p[:,0]*9+p[:,2]*5)),(-a-.05,-b-.05,-c-.05),(a+.05,b+.05,c+.05),.026,m if z<.5 else m2,'ib',1);[tube([(u,b+.002,v),(u+.16,b+.002,v+.20)],.008,ICE('xe6wh',(.62,.74,.80)),5) for u,v in((-.3,-.1),(.05,-.18),(.2,.0))]
            move(q.objs,(x,y,z),t)
        snow((-.10,-.02,1.26),.40,.32,.12,3)
    else:
        r=np.random.RandomState(3)
        for x,y,h,rr,tx,ty in((0,0,1.75,.27,3,-4),(-.36,.12,1.15,.21,-6,-16),(.38,.08,1.30,.22,5,15),(.12,.34,.72,.18,20,6),(-.62,.02,.62,.16,-4,-28),(.66,.22,.60,.15,10,28)):
            with group() as q: lathe([(.0,0),(rr*.86,0),(rr,.18*h),(rr*.86,.72*h),(.0,h)],(0,0,0),m if h>1 else m2,6,smooth=False)
            for o in q.objs:o.matrix_world=Matrix.Translation((x,-y,-.05))@Matrix.Rotation(math.radians(tx),4,'X')@Matrix.Rotation(math.radians(ty),4,'Y')@o.matrix_world
    snow((0,.10,-.02),.90,.60,.22,5);snow((.55,.28,-.02),.42,.34,.16,8)
def sled():
    """피난 끌썰매: 나무 썰매에 담요 뭉치와 물통, 아이 모자 하나. 끈은 앞으로 늘어졌다"""
    w=W1('xe6sl',(.205,.130,.080));i=IRN();b=C('xe6bl',(.165,.205,.235),.95,nscale=12,noise=.4);b2=C('xe6b2',(.260,.225,.165),.95,nscale=12,noise=.4);rd=C('xe6hd',(.34,.075,.060),.95,nscale=14,noise=.35)
    for s in(-1,1): tube([(-.85,s*.34,.06),(.70,s*.34,.05),(.98,s*.34,.16),(1.08,s*.34,.38)],.030,w,8,8,flat=(.07,.05));[tube([(x,s*.34,.07),(x,s*.30,.27)],.022,w,7) for x in(-.65,0,.62)]
    [box(1.55,.105,.035,(-.05,-.30+.12*j,.27),w,.008) for j in range(6)];tube([(1.06,-.34,.37),(1.06,.34,.37)],.024,w,8);solid(rbox((-.38,0,.46),(.40,.27,.16),.12).disp(lambda p:.02*np.sin(p[:,0]*14+p[:,1]*8)),(-.85,-.34,.28),(.08,.34,.68),.020,b,'bk',2);solid(rbox((-.42,.02,.72),(.30,.22,.12),.10).disp(lambda p:.018*np.sin(p[:,0]*17+p[:,1]*7)),(-.80,-.28,.58),(-.05,.32,.90),.018,b2,'bk2',2)
    [tube([(x,-.32,.30),(x,-.27,.62),(x,.0,.70),(x,.27,.62),(x,.33,.30)],.012,C('xe6rp',(.34,.28,.18),.95),6,5) for x in(-.55,-.20)];cyl(.135,.42,(.30,.06,.31),PAINT('xe6cn2',(.085,.150,.165)),20);cyl(.045,.05,(.30,.06,.73),i,12);lathe([(.13,0),(.145,.04),(.12,.12),(.05,.18),(.0,.19)],(.62,-.04,.31),rd,20);solid(ell((.62,-.04,.52),(.04,.04,.04)),(.56,-.10,.46),(.68,.02,.58),.010,C('xe6pm',(.55,.52,.46),.95),'pm',1)
    tube([(1.08,-.30,.38),(1.40,-.10,.10),(1.62,.15,.03),(1.50,.36,.03),(1.28,.40,.03)],.014,C('xe6rp',(.34,.28,.18),.95),6,8);tube([(1.08,.30,.38),(1.34,.30,.12),(1.62,.15,.03)],.014,C('xe6rp'),6,6);snow((-.40,.0,.80),.24,.18,.07,3);snow((0,.36,-.02),.95,.18,.10,6)
def sensormast():
    """감지기 기둥: 가는 격자 기둥 위 세 갈래 귀와 붉은 눈. 눈 언덕 너머를 엿듣는다"""
    g=GRY('xe6sm',(.170,.190,.198));i=IRN();H=3.1
    for s in(-1,1):
        for t in(-1,1): tube([(s*.17,t*.17,0),(s*.09,t*.09,H)],.020,g,7)
    for j in range(9):
        z=.10+j*.33;w=.17-.08*z/H;w2=.17-.08*(z+.33)/H
        for a in range(4): c,s_=math.cos(a*1.5708),math.sin(a*1.5708);R=lambda x,y:(x*c-y*s_,x*s_+y*c);p=R(-w,w);q=R(w2,w2);tube([(p[0],p[1],z),(q[0],q[1],z+.33)],.010,g,5)
    box(.34,.34,.24,(0,0,H),i,.02);solid(ell((0,.17,H+.12),(.07,.05,.07)),(-.09,.1,H+.03),(.09,.25,H+.21),.010,RDL('xe6r6',2.0),'eye',1)
    for a in(90,210,330):
        with group() as q: tube([(0,.12,0),(0,.42,.06)],.022,i,7);lathe([(.0,.0),(.06,.0),(.17,.07),(.26,.17),(.25,.18),(.15,.09),(.0,.04)],(0,0,0),g,26);
        for o in q.objs[1:]: o.matrix_world=Matrix.Translation((0,-.42,.06))@Matrix.Rotation(math.radians(90),4,'X')@o.matrix_world
        move(q.objs,(0,0,H+.30),a-90+45-45)
    cyl(.012,.7,(0,0,H+.24),i,6);tube([(.13,.13,H),(.20,.22,1.6),(.16,.20,.3),(.4,.5,.03)],.014,DRK(),6,6);snowbar(.36,.36,.08,(0,0,H+.24),2);snow((0,0,-.02),.62,.52,.30,5);box(.40,.26,.34,(.42,.16,0),g,.02);snow((.42,.16,.33),.20,.13,.07,3)
one('xe_saucer',saucer,0,1.32);[one('xe_shard%d'%k,lambda k=k:shard(k),(-30,-62,-60)[k]) for k in range(3)];one('xe_searchlight0',searchlight,-20);one('xe_searchlight1',searchlight,-75);one('xe_sonichorn0',lambda:sonichorn(0),-30);one('xe_sonichorn1',lambda:sonichorn(1),-60)
[one('xe_robotarm%d'%k,lambda k=k:robotarm(k),(-45,135,-45)[k]) for k in range(3)];[both('xe_hangframe%d'%k,lambda k=k:hangframe(k)) for k in(0,1)];[one('xe_partbin%d'%k,lambda k=k:partbin(k),(0,-90,0)[k]) for k in range(3)];both('xe_stampgate',stampgate);one('xe_stoplamp',stoplamp)
one('xe_beacon0',lambda:beacon(0),-45);one('xe_beacon1',lambda:beacon(3),30);both('xe_bunkermouth',bunkermouth);[one('xe_iceblock%d'%k,lambda k=k:iceblock(k),(-20,-45)[k]) for k in range(2)];one('xe_sled',sled,-150);one('xe_sensormast',sensormast)
