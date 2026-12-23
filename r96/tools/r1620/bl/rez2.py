# R-05 조형물 둘째 묶음: 승강장과 무너진 계단에 놓이는 것
from rez1 import *
J=JOBS={}
def both(n,f,**kw): J[n+'_n']=(lambda:grp(f),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90),dict(kw))
def face(n,f,rot=-45,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot),dict(kw))
ENAM=lambda n='enm',c=(.50,.48,.42),**k:C(n,c,.38,noise=k.pop('noise',.35),nscale=5,grime=k.pop('grime',.6),edge=.3,**k)
def scr(x0,z0,w,h,y,m,seed=0,n=26,r=.004):
    """칼로 긁어 지운 자국: 짧은 사선 여러 줄"""
    rs=np.random.RandomState(seed)
    for i in range(n): x=x0+w*rs.rand();z=z0+h*rs.rand();a=rs.uniform(-.5,.5)+.9;l=rs.uniform(.05,.13);tube([(x,y,z),(x+l*math.cos(a),y,min(z0+h,z+l*math.sin(a)))],r,m,5)
def pillar(broken=False):
    """승강장 기둥: 리벳 박은 철골 기둥과 가로대. 아래는 짙은 칠"""
    s=rusty(PAINT('pc',(.10,.12,.115)),.58,.66,3.0,2);d=rusty(PAINT('pd',(.040,.062,.055)),.60,.68,3.0,5);c=CONC('pb',(.26,.255,.25))
    box(.62,.62,.14,(0,0,0),c,.02);box(.46,.46,.07,(0,0,.14),d,.01);H=3.05
    for y in(-.15,.15): box(.30,.030,H-.2,(0,y,.2),s,.004);box(.31,.034,.95,(0,y,.2),d,.004)
    box(.032,.28,H-.2,(0,0,.2),s,.004)
    for z in np.arange(.42,H-.1,.24):
        for x in(-.115,.115): solid(ell((x,.168,z),(.020,.014,.020)),(x-.03,.15,z-.03),(x+.03,.19,z+.03),.006,s if z>1.15 else d,'rv',0)
    for sg in(-1,1):
        tube([(sg*.10,0,H-.62),(sg*.42,0,H-.20),(sg*.80,0,H-.03)],.030,s,8,8);box(.80,.24,.05,(sg*.48,0,H-.03),s,.006)
    box(.46,.46,.075,(0,0,H-.045),s,.008)
def cpillar(broken=False):
    """콘크리트 기둥. broken = 철갑탄에 허리가 부서져 철근만 남았다"""
    c=CONC('cp',(.27,.265,.26));y=C('cy',(.36,.27,.07),.8,noise=.55);k=C('ck',(.045,.045,.05),.85);r=rusty(IRON('rb3',(.14,.075,.05),.8),.4,.6,4,1)
    if not broken:
        sh=rbox((0,0,1.475),(.33,.33,1.475),.025);dkh=C('ho',(.055,.052,.05),.95,noise=.1,grime=0);HO=((1.55,.12,.085),(1.84,-.10,.065),(1.30,-.17,.055),(2.12,.16,.05))
        for z,x,q in HO: sh=sh.cut(ell((x,.345,z),(q,.09,q)).disp(lambda p:.010*np.sin(p[:,0]*70)*np.sin(p[:,2]*61)),.006)
        solid(sh,(-.36,-.36,-.01),(.36,.36,2.98),.016,c,'sh',1);[vcyl(q*.62,.012,(x,.268,z),dkh,seg=14) for z,x,q in HO];box(.80,.80,.12,(0,0,0),c,.02)
        for i in range(4): box(.672,.672,.10,(0,0,.30+i*.20),y if i%2==0 else k,.006)
        return
    a=rbox((0,0,.70),(.33,.33,.70),.02);nz=lambda p:.075*np.sin(p[:,0]*13+1)*np.sin(p[:,1]*11+2)+.040*np.sin(p[:,0]*29+p[:,1]*23)
    f=F(lambda p:np.maximum(a.fn(p),p[:,2]-.92-nz(p)-.75*p[:,0]+.30*p[:,1]));solid(f,(-.38,-.38,-.01),(.38,.38,1.42),.016,c,'low',1);box(.80,.80,.12,(0,0,0),c,.02)
    for i,(x,yy,h) in enumerate(((-.22,-.22,.60),(.22,-.22,.95),(-.22,.22,.45),(.22,.22,.85),(0,.24,.70),(.24,0,.98))): w=.07*(-1)**i;tube([(x,yy,.4),(x+w*.3,yy,h+.25),(x+w+.05,yy+.05,h+.52),(x+w*2.4+.10,yy+.14,h+.66)],.016,r,7,8)
    for i in range(2): box(.672,.672,.10,(0,0,.30+i*.20),y if i%2==0 else k,.006)
    rub((.06,.40),.50,13,c,5);rub((-.42,.10),.24,4,c,8)
def rub(at,R,n,c,seed=0,rb=None):
    """부서진 콘크리트 조각 더미"""
    rs=np.random.RandomState(seed)
    for i in range(n):
        a=rs.rand()*6.28;r=R*math.sqrt(rs.rand());s=rs.uniform(.10,.30)*(1.25-.6*r/R);x,y=at[0]+r*math.cos(a),at[1]+r*math.sin(a)*.8
        k=rs.randint(4,7);P=[(s*rs.uniform(.65,1.05)*math.cos(t),s*rs.uniform(.65,1.05)*math.sin(t)) for t in np.sort(rs.rand(k)*.6+np.arange(k)*6.28/k)]
        prism(P,s*rs.uniform(.45,.85),(x,y,0),c,.018,rs.uniform(0,360));o=bpy.context.scene.objects[-1];o.matrix_world=o.matrix_world@Matrix.Rotation(rs.uniform(-.22,.22),4,'X')@Matrix.Rotation(rs.uniform(-.2,.2),4,'Y')
def sign():
    """역명판: 역 이름이 칼로 긁혀 지워졌다"""
    e=ENAM();d=PAINT('sd',(.035,.050,.060));p=rusty(PAINT('sp',(.09,.10,.10)),.6,.68,3,4);k=C('sk',(.13,.125,.12),.9);b=C('sb',(.055,.055,.06),.8)
    for x in(-.86,.86): lathe([(.09,0),(.09,.03),(.036,.06),(.036,2.02),(.05,2.04),(.0,2.08)],(x,0,0),p,14)
    box(1.96,.075,.74,(0,0,1.18),d,.01);box(1.88,.020,.66,(0,.040,1.22),e,.006);box(1.88,.012,.11,(0,.054,1.30),d,.0);prism([(0,0),(.17,.045),(0,.09)],.010,(.66,.052,1.31),e,.0,axis='y')
    for x in(-.50,-.17,.16,.49): box(.20,.006,.24,(x,.052,1.50),b,.003)
    scr(-.64,1.47,1.26,.30,.057,e,3,60,.0075);scr(-.62,1.48,1.20,.28,.060,k,8,26,.0045)
def clock():
    """승강장 시계: 양면, 유리 한쪽이 깨지고 바늘이 멈췄다"""
    p=rusty(PAINT('kp',(.055,.070,.068)),.62,.70,3,6);e=C('kf',(.58,.55,.46),.45,noise=.3,grime=.45);k=C('kk',(.03,.03,.034),.6);b=BRASS('kb',(.40,.29,.13))
    lathe([(.20,0),(.20,.05),(.12,.09),(.07,.16),(.055,.30),(.050,2.05),(.075,2.08),(.075,2.12),(.0,2.14)],mat=p,seg=22);vcyl(.40,.20,(0,-.10,2.52),p,seg=40);vcyl(.355,.012,(0,.10,2.52),e,seg=40)
    tube([(.375*math.cos(a),.115,2.52+.375*math.sin(a)) for a in np.linspace(0,6.283,41)],.022,b,8)
    for i in range(12): a=i*math.pi/6;q=.045 if i%3==0 else .022;tube([(.31*math.sin(a),.118,2.52+.31*math.cos(a)),((.31-q*1.4)*math.sin(a),.118,2.52+(.31-q*1.4)*math.cos(a))],.009 if i%3==0 else .006,k,6)
    tube([(0,.124,2.52),(-.13,.124,2.60)],.013,k,6);tube([(0,.128,2.52),(.10,.128,2.77)],.009,k,6);vcyl(.022,.02,(0,.118,2.52),k,seg=14)
    for a in(.2,1.1,2.3,4.0): tube([(.02,.130,2.50),(.16*math.cos(a),.130,2.52+.16*math.sin(a)),(.33*math.cos(a+.15),.130,2.52+.33*math.sin(a+.15))],.0028,C('cr',(.30,.29,.27),.5),5)
    tube([(-.02,0,2.92),(.0,0,2.98)],.03,p,8)
def timetable(W=2.5,H=1.28):
    """열차 안내판: 칸마다 넘김 글자판이 빈 채로 멈췄다. 한 줄만 시각이 서로 다르게 남았다"""
    d=PAINT('td',(.030,.034,.040));k=C('tk',(.055,.057,.062),.55,noise=.2);e=C('te',(.44,.42,.36),.7);s=IRON('ts');am=mat('tam',color=(.35,.20,.05),rough=.5,emit=(1.0,.52,.14,.55))
    box(W,.16,H,(0,0,0),d,.012);box(W-.10,.02,.16,(0,.085,H-.21),k,.0);box(W+.10,.21,.07,(0,0,H-.02),s,.012);box(W+.06,.20,.06,(0,0,-.03),s,.012)
    [box(.13,.008,.05,(x,.098,H-.155),e,.0) for x in(-.95,-.10,.70)]
    for r in range(5):
        z=H-.40-r*.185
        for q in range(15):
            x=-W/2+.12+q*.162+(.0 if q<4 else .03 if q<11 else .06);box(.14,.022,.150,(x,.082,z),k,.004);box(.14,.004,.006,(x,.095,z+.073),s,.0)
            if r==2 and q in(0,1,2,3,11,12,13): box(.06,.004,.012,(x,.096,z+.03+.09*((q*5)%2)),am,.0);box(.012,.004,.09,(x+.03*(-1)**q,.096,z+.03),am,.0)
def booth():
    """매표소: 나무 칸막이, 반원 창구, 안쪽에 켜 둔 등"""
    w=W1('bw',(.23,.13,.095));d=W1('bw2',(.16,.095,.07));b=BRASS();g=mat('bg',color=(.05,.06,.065),rough=.12,noise=.2,grime=.3);l=mat('bl2',color=(.42,.27,.12),rough=.6,emit=(1.0,.58,.24,.65));W=1.55;D=1.0;H=2.35
    box(W,D,1.02,(0,0,0),w,.012);box(W+.10,D+.12,.06,(0,0,1.02),d,.012);box(W,D,.34,(0,0,H-.34),w,.012);box(W+.18,D+.18,.07,(0,0,H),d,.014);box(W-.06,D-.06,H-1.4,(0,-.02,1.05),l,.0)
    for x in(-W/2+.05,-.26,.26,W/2-.05): box(.07,.07,H-1.36,(x,D/2-.035,1.05),d,.006)
    for y in(-D/2+.05,.0): box(.07,.07,H-1.36,(W/2-.035,y,1.05),d,.006);box(.07,.07,H-1.36,(-W/2+.035,y,1.05),d,.006)
    for x in(-.52,.52): box(.42,.02,.92,(x,D/2-.03,1.07),g,.0)
    prism([(-.22,.0)]+[(.22*math.cos(a),.26+.22*math.sin(a)) for a in np.linspace(math.pi,0,13)]+[(.22,.0)],.02,(0,D/2-.045,1.09),l,.0,axis='y');box(.44,.02,.44,(0,D/2-.03,1.58),g,.0)
    for x in(-.17,-.085,0,.085,.17): tube([(x,D/2-.012,1.30),(x,D/2-.012,1.55)],.008,b,6)
    for i in range(3): box(.40,.012,.70,(-.50+.50*i,D/2+.004,.18),d,.006)
    box(.62,.03,.17,(0,D/2+.01,H-.26),ENAM('be'),.006);scr(-.24,H-.24,.44,.12,D/2+.028,C('bk2',(.06,.06,.06),.9),5,22,.004);box(.40,.16,.03,(0,D/2+.10,1.06),b,.006)
def gate(n=2):
    """개찰구: 세 갈래 회전 막대가 든 낮은 기둥들"""
    s=rusty(PAINT('gs',(.070,.082,.082)),.58,.67,3,8);t=STEEL('gt',(.24,.25,.25),.45);r=mat('gr',color=(.22,.02,.02),rough=.4,emit=(.8,.05,.03,.6))
    for i in range(n+1):
        x=(i-n/2)*.98;box(.26,1.05,.92,(x,0,0),s,.03);box(.28,1.07,.05,(x,0,.92),t,.02);box(.10,.03,.05,(x,.53,.74),r,.004);box(.27,1.06,.06,(x,0,.0),IRON(),.01)
        if i<n:
            for a in(0,2.094,4.189): tube([(x+.13,.10,.72),(x+.26,.10,.72),(x+.26+.38*max(.3,math.cos(a)),.10+.30*math.sin(a),.72+.36*(-.55 if a else .05))],.022,t,10,6)
def pbench(W=1.9,c=(.27,.165,.11)):
    """승강장 긴 의자: 주철 다리와 나무 살"""
    w=W1('pw',c);i=IRON('pi',(.045,.055,.055),.6)
    for x in(-W/2+.16,W/2-.16): tube([(x,.24,.0),(x,.20,.22),(x,.22,.42)],.028,i,8,6);tube([(x,-.24,.0),(x,-.18,.24),(x,-.20,.44),(x,-.30,.92)],.028,i,8,6);tube([(x,.22,.42),(x,-.20,.42)],.026,i,8);tube([(x,-.20,.62),(x,.02,.66),(x,.20,.60),(x,.21,.44)],.020,i,8,6)
    for k in range(4): box(W,.095,.035,(0,.19-k*.115,.44),w,.008)
    for k in range(3): box(W,.03,.095,(0,-.235-k*.030,.58+k*.125),w,.008,0,(-13,0))
def bags():
    """두고 간 짐: 가죽 가방 둘, 보퉁이, 벗겨진 신 한 짝"""
    l=tm('lt','brown_leather',.5,color=(.30,.185,.12),rough=.6,bump=.3,noise=.4,grime=.6,edge=.4);l2=tm('lt2','brown_leather',.5,color=(.13,.13,.14),rough=.6,bump=.3,noise=.4,grime=.6,edge=.4);b=BRASS();c=M('bo',(.24,.21,.175),.95,nscale=14,noise=.5);k=C('sh',(.05,.04,.035),.6)
    for (w,d,h,x,y,m,r,z) in((.78,.24,.52,-.10,-.05,l,8,0),(.62,.42,.20,.46,.16,l2,-22,0)):
        with group() as g:
            box(w,d,h,(0,0,0),m,.035)
            for q in(-w*.30,w*.30): box(.045,d+.012,h+.012,(q,0,-.002),l2 if m is l else l,.004);box(.05,.02,.05,(q,d/2+.006,h*.70),b,.004)
            tube([(-.10,0,h),(-.09,0,h+.07),(.09,0,h+.07),(.10,0,h)],.016,l2,8,6)
        move(g.objs,(x,y,z),r)
    f=ell((-.66,.16,.17),(.27,.24,.20)).u(ell((-.66,.16,.38),(.07,.06,.07)),.10).cut(rbox((0,0,-.5),(3,3,.5),.001));solid(f.disp(lambda p:.012*np.sin(p[:,0]*31+p[:,2]*20)*np.sin(p[:,1]*27)),(-1.0,-.14,-.01),(-.32,.46,.50),.012,c,'bundle',2)
    for a in(.5,2.4,4.2): tube([(-.66,.16,.40),(-.66+.08*math.cos(a),.16+.07*math.sin(a),.48),(-.66+.15*math.cos(a),.16+.13*math.sin(a),.43)],.028,c,8,5,.006)
    with group() as g: shoe(k,C('sh2',(.20,.16,.12),.8))
    move(g.objs,(.12,.52,0),40)
def buffer():
    """선로 끝 차막이: 낡은 줄무늬 가로대와 완충기"""
    i=rusty(IRON('bi',(.09,.09,.095),.6),.55,.66,3,2);y=C('by',(.42,.30,.08),.7,noise=.5);k=C('bk3',(.04,.04,.045),.8);w=tm('bt','medieval_wood',.7,color=(.26,.20,.16),rough=.9,bump=.5,noise=.4,grime=.6)
    for s in(-1,1): tube([(-.55,s*.42,.0),(.10,s*.42,.92)],.050,i,8);tube([(.12,s*.42,.0),(.12,s*.42,1.0)],.050,i,8);vcyl(.10,.26,(.18,s*.42,.74),i,axis='x',seg=18);vcyl(.17,.05,(.42,s*.42,.74),i,axis='x',seg=24)
    box(.16,1.6,.30,(.10,0,.60),w,.015)
    for j in range(8): box(.172,.10,.308,(.10,-.70+j*.2,.596),y if j%2==0 else k,.004,0)
    lathe([(.05,0),(.06,.03),(.10,.05),(.10,.20),(.05,.23),(.0,.24)],(.10,0,.90),mat('br',color=(.20,.03,.025),rough=.3,emit=(.8,.07,.04,.45)),18)
def rubble(k=0):
    """무너진 천장 조각: 벽돌만 한 콘크리트와 휜 철근, 깨진 천창 유리"""
    c=CONC('ru',(.265,.26,.255));r=rusty(IRON('rb4',(.14,.075,.05),.8),.4,.6,4,1);g=mat('gl',color=(.34,.42,.45),rough=.08,noise=.1,edge=.6);rs=np.random.RandomState(40+k)
    prism([(-.70,-.36),(.18,-.46),(.72,-.10),(.44,.32),(-.30,.42),(-.78,.10)],.20,(-.05,-.10,.12),c,.03,k*50);o=bpy.context.scene.objects[-1];o.matrix_world=o.matrix_world@Matrix.Rotation(-.30,4,'X')@Matrix.Rotation(.16*(-1)**k,4,'Y')
    rub((.05,.10),.95,10,c,20+k)
    for i in range(4): x=-.5+.32*i;tube([(x,-.30,.30),(x+.05,-.52,.52+.08*(i%2)),(x+.12*(-1)**i,-.62,.78+.10*(i%3))],.015,r,6,6)
    for i in range(5): a=rs.rand()*6.28;q=.55+.45*rs.rand();s=rs.uniform(.08,.16);prism([(0,0),(s,s*.2),(s*.5,s*1.1)],.010,(q*math.cos(a),q*math.sin(a)*.8,.01),g,.0,rs.uniform(0,360))
def stairrub():
    """무너진 비상계단: 위쪽이 끊겨 기운 층계와 철근, 숨을 만한 그늘"""
    c=CONC('sr',(.235,.23,.225));r=rusty(IRON('rb5',(.14,.075,.05),.8),.4,.6,4,1);h=rusty(PAINT('hr',(.26,.21,.06)),.58,.66,3,3);d=C('dk5',(.02,.02,.022),.95,noise=0,grime=0);n=8;W=1.75
    with group() as g:
        for i in range(n): box(W-(.0 if i<6 else .22*(i-5)),.29,.16,(-(0 if i<6 else .11*(i-5)),.0-.27*i,.19*i),c,.016)
        prism([(.14,-.02),(-.27*n+.12,.19*n-.12),(-.27*n+.12,.19*n-.34),(.14,-.26)],W-.10,(-(W-.10)/2,0,.02),c,.01,axis='x')
        for i,x in enumerate((-.72,-.40,-.05,.30)): tube([(x,-.27*n+.20,.19*n-.18),(x+.02,-.27*n-.06,.19*n-.02+.07*(i%2)),(x+.08*(-1)**i,-.27*n-.24,.19*n+.02-.18*(i%3))],.016,r,6,6)
        for x in(-W/2+.06,): tube([(x,.0,.95),(x,-1.35,1.90),(x+.16,-1.72,1.84),(x+.42,-1.90,1.52)],.026,h,8,8);[tube([(x,-.27*i,.17+.19*i),(x,-.27*i,.98+.19*i)],.018,h,7) for i in(0,2,4)]
    for o in g.objs:o.matrix_world=Matrix.Translation((0,-.62,.02))@Matrix.Rotation(math.radians(4),4,'Y')@o.matrix_world
    rub((.75,.15),.70,9,c,7);rub((-.65,-1.9),.60,7,c,9)
def railing():
    """휜 난간. 빈 외투 소매가 걸려 있다"""
    s=rusty(PAINT('ra',(.13,.15,.15)),.56,.66,3,9);cl=M('cs5',(.185,.165,.135),.95,nscale=15,noise=.5);X=np.linspace(-1.25,1.25,7);off=lambda x:.30*math.exp(-((x-.25)/.45)**2)
    for z in(.42,.96): tube([(x,off(x)*z,z-.25*off(x)*z) for x in np.linspace(-1.3,1.3,18)],.030 if z>.9 else .020,s,9)
    for x in X: tube([(x,0,0),(x,off(x)*.45,.46),(x,off(x)*.95,.96-.24*off(x))],.022,s,8,5);box(.13,.13,.025,(x,0,0),s,.004)
    # 난간에 걸쳐진 외투: 앞뒤로 늘어지고 소매 하나가 빈 채 늘어졌다
    y0=off(.25)*.95;zt=.96-.25*off(.25)+.035;cl=M('cs5',(.105,.085,.065),.95,nscale=15,noise=.5);cf=M('cs6',(.060,.048,.040),.95,nscale=15,noise=.4)
    def cd(u,v):
        x=.25+(u-.5)*(.62+.16*abs(v-.42));q=(v-.42)*1.35;fold=.028*math.sin(u*17+v*3)*min(1,abs(q)*2.2);rr=.055
        if abs(q)<.09: a=q/.09*1.45;return(x,y0+rr*math.sin(a),zt+rr*math.cos(a)-rr+.012*math.sin(u*13))
        sg=1 if q>0 else -1;d=abs(q)-.09;return(x+.03*math.sin(v*5+u*4),y0+sg*(rr+.012+.05*d)+fold,zt-rr-d-(.05*math.sin(u*6.2+1) if v in(0.,1.) else 0))
    grid(cd,40,44,cl,.016,'coat')
    def sl(u,v):
        a=u*2*math.pi;w=.082-.016*v+.010*math.sin(9*v+1);cx=.60+.05*math.sin(2.6*v)-.05*v;cy=y0+.10+.03*math.sin(2.2*v);z=zt-.10-.66*v;return(cx+w*math.cos(a)*(1+.10*math.sin(11*v+a)),cy+w*.48*math.sin(a),z+.02*math.cos(a))
    grid(sl,26,34,cl,.014,'sleeve',True)
    def cu(u,v): a=u*2*math.pi;w=.072;return(.60+.05*math.sin(2.6)-.05+w*math.cos(a),y0+.10+.03*math.sin(2.2)+w*.50*math.sin(a),zt-.745-.055*v+.02*math.cos(a))
    grid(cu,26,4,cf,.014,'cuff',True)
def cart(up=0):
    """중량 자재 운반 대차: 낮고 두꺼운 강철판, 파란 응답등, 옆구리의 유압 지지대"""
    y=rusty(PAINT('cy5',(.34,.235,.055)),.60,.68,3,7);k=IRON('ck5',(.055,.058,.062),.55);t=C('ty5',(.020,.020,.023),.85);s=STEEL('cs6',(.38,.39,.39),.3);b=mat('cb',color=(.05,.18,.40),rough=.3,emit=(.16,.52,1.0,1.7));L=2.5
    box(L,1.20,.16,(0,0,.34),k,.02);box(L+.04,1.24,.06,(0,0,.50),y,.012);box(L-.20,1.02,.02,(0,0,.56),k,.004)
    for i in range(6): box(.04,1.02,.012,(-L/2+.35+i*.36,0,.578),y,.002)
    for x in(-.85,-.28,.28,.85):
        for q in(-1,1): vcyl(.20,.13,(x,q*.58-(0 if q<0 else .06),.20),t,seg=24);vcyl(.09,.15,(x,q*.58-(0 if q<0 else .06)+(.0),.20),k,seg=14)
    box(.36,1.10,.34,(-L/2+.16,0,.56),y,.03);box(.20,.70,.05,(-L/2+.14,0,.90),k,.01);lathe([(.05,0),(.055,.02),(.055,.10),(.0,.14)],(-L/2+.14,.34,.95),b,18);box(.012,.40,.05,(-L/2-.03,0,.72),b,.004);box(.30,.012,.04,(-L/2+.16,.556,.74),b,.004)
    a=math.radians((8,52)[up]);P=(.62,.70,.62);E=(P[0]-1.15*math.cos(a),P[1],P[2]+1.15*math.sin(a));vcyl(.13,.20,(P[0],P[1]-.10,P[2]),k,seg=20);tube([P,E],.062,y,10);tube([(P[0]-.10,P[1],P[2]-.08),(P[0]-.62*math.cos(a)-.02,P[1],P[2]+.62*math.sin(a)-.10)],.040,k,10);tube([(P[0]-.40*math.cos(a),P[1],P[2]+.40*math.sin(a)-.09),(P[0]-.80*math.cos(a),P[1],P[2]+.80*math.sin(a)-.02)],.026,s,10)
    with group() as g: box(.34,.26,.05,(0,0,0),k,.01);box(.05,.26,.12,(-.17,0,0),k,.008);vcyl(.07,.24,(.05,-.12,-.02),k,seg=16)
    move(g.objs,(E[0]-.06,E[1],E[2]-.02))
both('re_pillar',pillar);J['re_cpillar']=(lambda:grp(cpillar),{});J['re_cpillarb']=(lambda:grp(cpillar,True),{});both('re_sign',sign);both('re_clock',clock);both('re_timetable',timetable);both('re_booth',booth);both('re_gate',gate);both('re_pbench',pbench);face('re_bags',bags,0);both('re_buffer',buffer)
for i in(0,1): J['re_rubble%d'%i]=((lambda i=i:grp(rubble,i)),{})
both('re_stairrub',stairrub);both('re_railing',railing);both('re_cart',cart)
