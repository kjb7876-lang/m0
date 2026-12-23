# R-07 뒤쪽 구역 조형물 ①: 설원과 호텔(8) · 카이로 회랑(7) · 두 사람의 성(6)
from lib2 import *
from kit import _mesh
from lib1 import *
from figs import sit,head,shoes,M,SKIN
J=JOBS={}
def both(n,f,**kw): J[n+'_n']=(lambda:grp(f),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90),dict(kw))
SNOW=lambda:mat('snow',color=(.30,.335,.39),rough=.95,noise=.22,nscale=4,grime=.45)
def drift(lo,hi,h=.16,seed=0,cut=None):
    """물건 밑에 쌓인 눈: 낮고 둥근 덩어리 하나"""
    rs=np.random.RandomState(seed);f=None
    for k in range(7):
        x=rs.uniform(lo[0],hi[0]);y=rs.uniform(lo[1],hi[1]);q=ell((x,y,-.02),(rs.uniform(.24,.42),rs.uniform(.18,.30),h*rs.uniform(.7,1.05)));f=q if f is None else f.u(q,.10)
    if cut: f=f.cut(cut,.02)
    solid(f.cut(rbox((0,0,-.5),(4,4,.5),.001)),(lo[0]-.5,lo[1]-.4,-.02),(hi[0]+.5,hi[1]+.4,h+.10),.018,SNOW(),'snow',3)
# ---- 8 설원과 호텔 ------------------------------------------------------------------------------
def snowdoor():
    """눈밭에 홀로 선 객실 문: 살짝 열린 채 문턱에 눈이 쌓였다"""
    door('hotel',34);drift((-.75,-.12),(.75,.26),.17,3);solid(ell((0,.0,2.12),(.56,.12,.05)).cut(rbox((0,0,1.6),(2,2,.505),.001)),(-.7,-.2,2.05),(.7,.2,2.22),.012,SNOW(),'cap',2)
def snowlamp():
    """호텔 앞 가스등: 쇠기둥 + 네모 유리 등갓, 지붕에 눈"""
    i=IRON('li',(.06,.065,.08));g=GLOW('lg',(.80,.52,.24),.75);lathe([(.17,0),(.17,.05),(.12,.09),(.07,.16),(.05,.24),(.038,.30),(.034,1.70),(.055,1.73),(.034,1.77)],mat=i,seg=20)
    tube([(-.16,0,1.60),(.16,0,1.60)],.014,i,8);prism([(-.10,-.10),(.10,-.10),(.10,.10),(-.10,.10)],.03,(0,0,1.79),i,.004)
    v=[(sx*r,sy*r,z) for z,r in((1.83,.085),(2.12,.125)) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];_mesh('glass',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],g,False)
    for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)): tube([(sx*.088,sy*.088,1.82),(sx*.129,sy*.129,2.13)],.011,i,6)
    lathe([(.19,0),(.185,.02),(.07,.15),(.03,.18),(.03,.22),(0,.25)],(0,0,2.12),i,4,rot=45,smooth=False);solid(ell((0,0,2.20),(.17,.17,.07)).cut(rbox((0,0,2.0),(1,1,.185),.001)),(-.2,-.2,2.15),(.2,.2,2.30),.012,SNOW(),'cap',2);drift((-.12,-.10),(.12,.12),.09,5)
def dishtable():
    """호텔 모퉁이 탁자: 흰 보를 씌운 둥근 상 위에 깨진 접시"""
    w=C('cl',(.56,.55,.52),.9,nscale=10);po=C('po',(.70,.70,.68),.25,noise=.1);b=C('rim',(.13,.18,.34),.35,noise=.1)
    solid(cone(.02,.70,.40,.37,wave=.030,n=9,seed=2),(-.5,-.5,.0),(.5,.5,.72),.012,w,'cloth');disc(.385,.70,w,.018)
    def plate(at,rot,a0,a1,r=.15,tilt=0):
        with group() as g:
            grid(lambda u,v:((r*(.05+.95*v))*math.cos(math.radians(a0+(a1-a0)*u)),(r*(.05+.95*v))*math.sin(math.radians(a0+(a1-a0)*u)),.030*max(0,v-.55)**1.0),26,7,po,.008,'plate');tube([(r*.93*math.cos(math.radians(q)),r*.93*math.sin(math.radians(q)),.020) for q in np.linspace(a0+3,a1-3,24)],.004,b,5)
        for o in g.objs:o.matrix_world=Matrix.Translation((at[0],-at[1],at[2]))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(tilt),4,'X')@o.matrix_world
    plate((-.12,.02,.725),0,20,178);plate((-.10,.055,.725),0,190,262);plate((-.155,.06,.725),0,272,372);plate((.15,-.10,.725),30,0,360,.13);plate((.15,-.10,.742),75,0,300,.13);plate((.16,.14,.728),200,10,120,.14,8)
def photo():
    """긁힌 사진: 벽에 기대 세운 액자. 두 사람 가운데 한 얼굴이 긁혀 지워졌다"""
    f=W1('fr',(.16,.09,.06));p=C('sep',(.42,.36,.29),.8,noise=.2);d=C('sil',(.10,.085,.075),.8,noise=.1);c=C('skn',(.52,.45,.37),.7,noise=.1);s=C('scr',(.74,.72,.67),.7,noise=0,grime=0)
    with group() as g:
        frame3(.62,.78,.055,.05,f,b=.008);box(.62,.012,.78,(0,-.005,0),p,.0)
        for x,h_ in((-.13,.33),(.13,.36)):
            grid(lambda u,v,x=x,h_=h_:(x+(.10+.035*(1-v))*(u*2-1),.004,.055+h_*v),9,5,d,.004,'body');solid(ell((x,.006,h_+.135),(.062,.010,.078)),(x-.08,-.01,h_+.04),(x+.08,.03,h_+.23),.007,c if x<0 else p,'face',1)
        for k in range(9):
            a=k*.55;tube([(.13-.085*math.cos(a)+.01*k%.03,.018,.495-.075*math.sin(a+.6)),(.13+.09*math.cos(a+.35),.018,.495+.085*math.sin(a))],.0035,s,5)
    for o in g.objs:o.matrix_world=Matrix.Translation((0,.0,.045))@Matrix.Rotation(math.radians(9),4,'X')@o.matrix_world
def goldsafe():
    """부서진 금빛 금고: 문이 한쪽 돌쩌귀에 매달려 벌어지고 속은 비었다"""
    b=mat('gb',color=(.42,.265,.065),rough=.40,metal=.5,noise=.4,nscale=7,grime=.6,edge=.4);d=C('in',(.018,.018,.022),.8);t=BRASS('gt',(.66,.47,.18))
    W,D,H=.74,.60,.82
    for at,s in(((0,-D/2+.03,.05),(W,.06,H)),((-W/2+.04,0,.05),(.08,D,H)),((W/2-.04,0,.05),(.08,D,H)),((0,0,.05),(W,D,.08)),((0,0,H-.03),(W,D,.08))): box(*s,at,b,.016)
    box(W-.16,.02,H-.16,(0,-D/2+.07,.13),d,.0);box(W-.14,D-.10,.02,(0,.0,.44),t,.003)
    for x in(-.29,.29):
        for y in(-.22,.22): cyl(.045,.055,(x,y,0),t,14)
    with group() as g:
        box(W-.06,.075,H-.06,(W/2-.03,0,0),b,.014);box(W-.22,.02,H-.22,(W/2-.03,.045,.08),t,.006);box(W-.27,.022,H-.27,(W/2-.03,.048,.105),b,.006);cyl(.075,.04,(W/2-.03,.055,.42),t,24,axis='y');bpy.context.scene.objects[-1].location.y-=.04
        for a in range(4): q=a*math.pi/2+.4;tube([(W/2-.03,.12,.42),(W/2-.03+.15*math.cos(q),.12,.42+.15*math.sin(q))],.014,t,8);
    for o in g.objs:o.matrix_world=Matrix.Translation((-W/2+.03,-(D/2+.05),.09))@Matrix.Rotation(math.radians(-62),4,'Z')@Matrix.Rotation(math.radians(7),4,'Y')@o.matrix_world
def vinylwin():
    """검은 비닐이 뜯긴 호텔 창(벽걸이): 뜯긴 자리로 눈빛이 들어온다"""
    f=W1('wf',(.20,.13,.10));g=GLOW('sn',(.17,.22,.30),.22);k=mat('vin',color=(.012,.012,.016),rough=.22,noise=.25,nscale=9);frame3(1.10,1.25,.08,.10,f,.0,sill=True);box(1.08,.012,1.23,(0,.0,.02),g,.0)
    box(.045,.03,1.23,(0,.018,.02),f,.004);box(1.08,.03,.045,(0,.018,.66),f,.004)
    def v(u,q):
        z=1.25-1.24*q;edge=.52-1.10*max(0,(q-.12))**.8*(.72+.10*math.sin(q*19)+.06*math.sin(q*43));x=-.52+(edge+.52)*u;return(x,.055+.012*math.sin(u*17+q*5)*q+.05*q*max(0,u-.72),z)
    grid(v,46,40,k,.006,'vinyl')
J['rg_snowlamp']=(snowlamp,{});J['rg_dishtable']=(dishtable,{});both('rg_snowdoor',snowdoor);both('rg_photo',photo);both('rg_goldsafe',goldsafe);both('rg_vinylwin',vinylwin)
# ---- 7 카이로 회랑 ------------------------------------------------------------------------------
def entrytable():
    """들머리 상: 맑은 물이 든 잔 셋, 다리 하나에 흰 실이 감겼다"""
    w=W1('et',(.26,.17,.12));t=C('th',(.78,.76,.72),.9,noise=.1)
    box(1.20,.46,.05,(0,0,.76),w,.012);box(1.06,.36,.10,(0,0,.67),w,.008)
    for x in(-.52,.52):
        for y in(-.17,.17): lathe([(.030,0),(.034,.03),(.022,.10),(.028,.35),(.020,.42),(.034,.50),(.034,.68)],(x,y,0),w,14)
    for x in(-.32,0,.32): glass((x,.02,.81),1.05,.72)
    for k in range(7): ring(.037+.002*(k%2),.29+k*.013,.0065,t,(.52,.17),18)
    tube([(.56,.17,.30),(.60,.20,.18),(.585,.22,.04),(.66,.26,.006)],.0055,t,6,8)
def keeper():
    """잠든 문지기: 걸상에 앉아 고개를 떨군 남자"""
    w=W1('st',(.24,.15,.10));cyl(.21,.045,(0,0,.45),w,24)
    for a in(45,135,225,315): q=math.radians(a);tube([(.10*math.cos(q),.10*math.sin(q),.45),(.17*math.cos(q),.17*math.sin(q),.0)],.020,w,8)
    sit('man',(.085,.095,.115),(.40,.36,.28),(.06,.055,.05),'part',scale=.92,seed=71,smile=False,tilt=(5,0,30),collar=False)
def tired():
    """긴 의자 끝에 앉은 지친 사람: 두 손을 무릎에 얹고 고개를 숙였다"""
    w=W1('bn',(.25,.155,.10))
    for k in range(3): box(1.9,.125,.035,(0,-.14+k*.14,.43),w,.008)
    for z in(.62,.78): box(1.9,.03,.11,(0,-.245-(z-.6)*.12,z),w,.008)
    for x in(-.86,.86): box(.06,.44,.43,(x,0,0),w,.010);box(.06,.05,.90,(x,-.235,0),w,.008,tilt=(4,0))
    with group() as g: sit('woman',(.16,.19,.24),(.50,.47,.42),(.10,.075,.06),'bob',scale=.92,seed=72,smile=False,collar=False,tilt=(0,8,24))
    move(g.objs,(.42,.02,-.01),90)
def lectern():
    """족보가 펼쳐진 독서대"""
    w=W1('lc',(.22,.13,.09));b=BRASS();box(.50,.42,.06,(0,0,0),w,.012);lathe([(.09,0),(.06,.05),(.045,.12),(.055,.48),(.045,.52),(.075,.90)],(0,0,.05),w,16)
    with group() as g: box(.66,.50,.035,(0,0,0),w,.008);box(.66,.03,.06,(0,.25,0),b,.004);book((0,0,.036),.29,.40,.075,(.20,.045,.04),0,True)
    for o in g.objs:o.matrix_world=Matrix.Translation((0,0,.96))@Matrix.Rotation(math.radians(24),4,'X')@o.matrix_world
def shelf(seed=0,W=1.5,H=2.05):
    """족보 서가: 칸마다 같은 책등이 빼곡하고 몇 권이 빠졌다"""
    w=W1('sh',(.20,.12,.085));rs=np.random.RandomState(seed);D=.36
    for x in(-W/2+.03,W/2-.03): box(.06,D,H,(x,0,0),w,.008)
    box(W+.08,D+.05,.07,(0,0,H),w,.012);box(W,D,.09,(0,0,0),w,.008);box(W-.06,.02,H,(0,-D/2+.01,0),C('bk',(.05,.032,.026)),.0);cs=[(.17,.045,.04),(.075,.095,.10),(.15,.105,.055),(.085,.065,.085)]
    n=5
    for k in range(n):
        z=.09+k*(H-.12)/n;box(W-.10,D-.02,.035,(0,0,z+(H-.12)/n-.035),w,.004) if k<n-1 else None;x=-W/2+.075;h0=(H-.12)/n-.075
        while x<W/2-.10:
            t=rs.uniform(.040,.066)
            if rs.rand()<.10: x+=t*1.6;continue
            h=h0*rs.uniform(.82,.98);box(t-.004,.24,h,(x+t/2,.03,z+.002),C('bs%d'%(rs.randint(4)),cs[rs.randint(4)],.7),.006);box(t-.002,.006,.018,(x+t/2,.152,z+h*.74),BRASS('bl',(.50,.36,.15)),.0);x+=t
def mendchair():
    """부러진 다리를 흰 천으로 감아 고친 낡은 의자. 이 여정에서 거듭 나오는 물건이라 매듭이 또렷하다"""
    w=W1('mc',(.34,.22,.14));t=C('cl',(.74,.72,.67),.95,nscale=16,noise=.25)
    box(.46,.44,.045,(0,0,.44),w,.012)
    for x,y in((-.19,-.18),(.19,-.18),(-.19,.18)): tube([(x,y,.44),(x*1.08,y*1.08,0)],.022,w,8)
    tube([(.19,.18,.44),(.198,.187,.24)],.022,w,8);tube([(.208,.206,.245),(.214,.200,0)],.022,w,8)
    for x in(-.19,.19): tube([(x,-.19,.44),(x,-.215,.75),(x,-.235,.97)],.021,w,8,6)
    for z in(.66,.80,.93): box(.36,.018,.055,(0,-.205-(z-.66)*.10,z),w,.006)
    for z in(.18,): tube([(-.2,.19,z),(-.2,-.19,z)],.012,w,6);tube([(-.2,-.19,z),(.2,-.19,z)],.012,w,6)
    solid(cap((.200,.192,.155),(.204,.196,.330),.046,.043).disp(lambda p:.004*np.sin(p[:,2]*150+p[:,0]*50)),(.14,.13,.10),(.27,.26,.38),.006,t,'wrap',1)
    for q in(((.225,.215,.29),(.29,.25,.32),(.335,.27,.25)),((.225,.215,.28),(.27,.28,.27),(.29,.32,.17))): tube(q,.01,t,8,6,flat=(.046,.012))
    solid(ell((.232,.222,.288),(.034,.034,.028)),(.17,.16,.23),(.30,.29,.35),.005,t,'knot',1)
J['rg_entrytable']=(entrytable,{});J['rg_lectern']=(lectern,{});J['rg_mendchair']=(mendchair,{})
both('rg_keeper',lambda:move(grp(keeper),(0,0,0),90));both('rg_tired',tired);both('rg_shelf0',lambda:shelf(1));both('rg_shelf1',lambda:shelf(5,1.2,2.05))
# ---- 6 두 사람의 성 -----------------------------------------------------------------------------
def castlegate(ang=(78,-25)):
    """무거운 두 짝 성문: 빗장이 풀려 안쪽으로 열리는 중"""
    m=tm('oak','medieval_wood',.8,color=(.46,.33,.24),rough=.8,bump=.5,noise=.4,grime=.6,edge=.3);s=tm('stone','medieval_blocks_02',.9,color=(.40,.43,.50),rough=.9,bump=.6,noise=.35,grime=.5);i=IRON();W=2.5;H=2.45
    for sx in(-1,1):
        for j in range(9): box(.42+(.07 if j%2 else 0),.52,.30,(sx*(W/2+.22),0,j*.302),s,.026)
    n=13
    for j in range(n):
        a0=math.pi*j/n;a1=math.pi*(j+1)/n;k=.42;P=[(W/2*math.cos(a),H-.22+k*W/2*math.sin(a)) for a in np.linspace(a0+.008,a1-.008,4)]+[((W/2+.34)*math.cos(a),H-.22+(k*W/2+.34)*math.sin(a)) for a in np.linspace(a1-.008,a0+.008,4)];prism(P,.54,(0,-.27,0),s,.02,axis='y')
    for sx,an in((-1,ang[0]),(1,ang[1])):
        with group() as g:
            for k in range(5):
                x0=(k+.5)*(W/2)/5;box(W/10-.012,.09,2.16,(x0,0,.02),m,.012)
            for z in(.40,1.15,1.90): box(W/2-.03,.03,.10,(W/4,.058,z),i,.006);[solid(ell((x,.078,z+.05),(.022,.014,.022)),(x-.04,.05,z),(x+.04,.11,z+.10),.007,i,'nail',0) for x in(.16,.42,.68,.94,1.14)]
            box(.10,.10,.16,(W/2-.16,.09,1.42),i,.01)
        for o in g.objs:
            R=Matrix.Rotation(math.radians(an),4,'Z');F_=Matrix.Diagonal((1 if sx<0 else -1,1,1,1));o.matrix_world=Matrix.Translation((sx*W/2,.0,0))@R@F_@o.matrix_world
def gatebar(): 
    """벗겨 내려놓은 빗장"""
    m=tm('oak2','medieval_wood',.8,color=(.40,.28,.20),rough=.8,bump=.5,noise=.4,grime=.6,edge=.3);i=IRON();box(2.3,.17,.15,(0,0,0),m,.018);[box(.10,.19,.17,(x,0,-.008),i,.006) for x in(-.95,0,.95)]
def knight(seed=0,push=True,cape=(.17,.035,.045)):
    """라우렌의 기사: 앞 = +x. 두 손으로 문을 민다(push) 또는 칼을 짚고 선다"""
    st=mat('arm',color=(.30,.32,.36),rough=.32,metal=.62,noise=.35,nscale=8,grime=.55,edge=.4);dk=M('gam',(.045,.045,.055),.85);cp=M('cape',cape,.88,nscale=12,noise=.4);gd=BRASS('tr',(.58,.42,.18));lean=.16 if push else 0
    leg=None
    for s,fx in((-1,.20 if push else .02),(1,-.22 if push else -.02)):
        q=cap((lean*.35,s*.085,.86),(fx*.6+.05,s*.098,.46),.088,.066).u(cap((fx*.6+.05,s*.098,.46),(fx,s*.10,.09),.064,.052),.01).u(ell((fx*.6+.075,s*.098,.47),(.066,.066,.070)),.01).u(cap((fx,s*.10,.05),(fx+.15,s*.105,.035),.055,.038),.02);leg=q if leg is None else leg.u(q,0)
    solid(leg,(-.36,-.22,-.01),(.44,.22,.96),.010,st,'legs',1)
    tor=cap((lean*.35,0,.90),(lean,0,1.26),.125,.150).u(ell((lean+.03,0,1.25),(.150,.185,.150)),.04);solid(tor,(-.16,-.25,.76),(.40,.25,1.46),.010,st,'cuir',1);solid(cone(.66,.96,.205,.135,cx=lean*.3,sy=1.12,wave=.012,n=10),(-.3,-.3,.64),(.35,.3,.98),.010,dk,'fauld',1)
    for z in(.94,): ring(.148,z,.014,gd,(lean*.4,0),30)
    arm=None
    for s in(-1,1):
        if push: E=(lean+.22,s*.23,1.10);H=(lean+.44,s*.17,1.24)
        else: E=(lean+.10,s*.25,1.08);H=(lean+.24,s*.03,1.02)
        q=cap((lean,s*.205,1.34),E,.058,.046).u(cap(E,H,.048,.040),.01).u(ell(H,(.050,.044,.052)),.01);arm=q if arm is None else arm.u(q,0);solid(ell((lean-.01,s*.215,1.37),(.105,.095,.085)).cut(rbox((lean,s*.215,1.27),(.2,.2,.045),.001),.01),(lean-.16,s*.215-.13,1.28),(lean+.14,s*.215+.13,1.48),.009,st,'paul',1)
    solid(arm,(-.2,-.33,.9),(.72,.33,1.44),.010,st,'arm',1)
    hx=lean+.045;he=ell((hx,0,1.60),(.110,.095,.130)).u(cap((hx,0,1.46),(hx+.01,0,1.52),.075,.08),.03).cut(rbox((hx+.10,0,1.605),(.05,.085,.011),.002),.0);solid(he,(hx-.16,-.14,1.42),(hx+.18,.14,1.76),.0075,st,'helm',1);tube([(hx+.112,0,1.50),(hx+.120,0,1.60),(hx+.075,0,1.70),(hx-.02,0,1.735),(hx-.10,0,1.67)],.010,gd,6,6);box(.03,.17,.012,(hx+.075,0,1.600),dk,.0)
    def cl(u,v):
        a=(u-.5)*2.5+math.pi;r=.165+.17*v**.9+.020*math.sin(7*a+seed)*v;return(lean*(1-v*.9)+r*math.cos(a)*1.05,r*math.sin(a)*1.18,1.40-1.24*v)
    grid(cl,44,24,cp,.012,'cape')
    if not push: tube([(lean+.26,0,1.13),(lean+.26,0,.02)],.02,st,6,flat=(.055,.014));box(.05,.26,.03,(lean+.26,0,1.00),gd,.006);cyl(.018,.13,(lean+.26,0,1.02),dk,10)
def child(at=(0,0),rot=90,cloth=(.36,.16,.17),hair=(.05,.035,.03),style='bob',seed=0,girl=True,hold=0):
    """아이: 앞 = +x. hold = 손잡는 쪽(±1)"""
    with group() as g:
        sk=M('cs%d'%seed,SKIN,.6,noise=.15,grime=.4);cm=M('cc%d'%seed,cloth,.85,nscale=14,noise=.4);dk=M('cd%d'%seed,(.05,.045,.05),.8)
        t=cap((0,0,.50),(0,0,.70),.085,.082).u(cap((0,-.075,.745),(0,.075,.745),.040),.04)
        for s in(-1,1):
            E=(.01,s*.145,.60);H=(.02,s*.235,.50) if s==hold else (.05,s*.115,.475);t=t.u(cap((0,s*.095,.74),E,.036,.030).u(cap(E,H,.030,.024),.01),.012);solid(ell((H[0],H[1]+s*.008,H[2]-.022),(.024,.020,.030)),np.array(H)-.07,np.array(H)+.05,.006,sk,'hand',1)
        if girl: t=t.u(cone(.26,.58,.175,.080,wave=.014,n=8,seed=seed),.03)
        solid(t,(-.26,-.30,.24),(.26,.30,.81),.009,cm,'body');leg=None
        for s in(-1,1): q=cap((0,s*.045,.48),(.0,s*.045,.05),.048 if not girl else .034,.034 if not girl else .028);leg=q if leg is None else leg.u(q,0)
        solid(leg,(-.08,-.12,.02),(.08,.12,.55),.008,sk if girl else dk,'leg',1);shoes(-.01,.045,dk,.075);head((0,0,.80),sk,hair,style,(0,0),False,seed=seed,big=1.02)
    move(g.objs,(at[0],at[1],0),rot);return g.objs
def twokids(): child((-.20,0),90,(.30,.08,.09),(.05,.035,.03),'bob',81,True,-1);child((.22,0),90,(.12,.16,.24),(.09,.06,.04),'part',82,False,1)
both('rg_castlegate',castlegate);both('rg_gatebar',gatebar);both('rg_knight_push',lambda:move(grp(knight,0,True),(0,0,0),-90));both('rg_knight_push2',lambda:move(grp(knight,3,True,(.075,.085,.14)),(0,0,0),-90));both('rg_knight_stand',lambda:move(grp(knight,5,False),(0,0,0),90));both('rg_twokids',twokids)
