# R1636 덧구역 조형물 셋째 묶음: R-04 원고지 광장 · 검은 공방 길 · 옛집 마당 길
from xak import *
J=JOBS={};both,one=fam(J)
INK=lambda n='xik':mat(n,color=(.010,.009,.016),rough=.10,noise=.08,nscale=3,grime=.1,edge=.55)
LINE=lambda n='xln':C(n,(.46,.045,.035),.85,noise=.1,grime=0)
# ---- 1 원고지 광장 -----------------------------------------------------------------------------------
def fountainpen():
    """광장 한복판에 꽂힌 만년필: 검은 옻칠 몸통, 금 고리와 금촉. 촉이 원고지를 찢고 박혔고 찢긴 종이가 둘레로 일어섰다"""
    l=mat('xpl',color=(.022,.020,.026),rough=.10,noise=.12,nscale=4,grime=.2,edge=.8);g=GD('xpg',(.66,.44,.13));H=5.3
    with group() as o_:
        lathe([(.30,1.55),(.36,1.70),(.37,2.40),(.36,2.44)],(0,0,0),l,36);lathe([(.40,2.44),(.42,2.50),(.40,2.58)],(0,0,0),g,36);lathe([(.40,2.58),(.46,3.0),(.47,4.0),(.42,4.80),(.30,5.12),(.14,5.26),(0,5.29)],(0,0,0),l,36);[lathe([(.475,z),(.495,z+.03),(.475,z+.06)],(0,0,0),g,36) for z in(3.00,3.12)];lathe([(.20,1.18),(.30,1.55)],(0,0,0),l,30)
        N=[(-.30,1.42),(-.33,1.05),(-.20,.52),(-.045,.0),(.045,.0),(.20,.52),(.33,1.05),(.30,1.42)]
        def nib(u,v): z=1.50*(1-v);w=np.interp(z,[0,.52,1.05,1.42,1.5],[.045,.20,.33,.30,.27]);a=(u-.5)*2;return (a*w,.17-.16*a*a*(w/.33)-.04*(1-z/1.5),z)
        grid(nib,17,22,g,.035,'nib');tube([(0,.185,.98),(0,.16,.04)],.014,INK(),6);cyl(.055,.05,(0,.195,1.0),INK(),14,axis='y');prism([(-.16,.10),(.16,.10),(.10,1.45),(-.10,1.45)],.10,(0,-.02,.0),INK('xik2'),.02,axis='y')
        tube([(.44,.20,4.72),(.50,.26,4.70),(.50,.27,4.0),(.49,.26,3.25)],.045,g,9,6);solid(ell((.49,.27,3.22),(.07,.06,.10)),(.38,.15,3.08),(.6,.38,3.36),.014,g,'cl',1)
    R=Matrix.Translation((0,0,-.18))@Matrix.Rotation(math.radians(-9),4,'X')@Matrix.Rotation(math.radians(10),4,'Y')
    for o in o_.objs:o.matrix_world=R@o.matrix_world
    p=PP('xpt',(.62,.58,.47));rs=np.random.RandomState(5)
    for q in range(9):                                                                         # 찢겨 일어선 종이
        a=2*math.pi*q/9+rs.uniform(-.12,.12);w=rs.uniform(.30,.44);h=rs.uniform(.55,1.05);r0=.62
        def tp(u,v,a=a,w=w,h=h): t=v;r=r0+.10*math.sin(t*1.5)-(.0)*t+.42*t*t;ww=w*(1-t)**.75;z=h*math.sin(t*1.45)*.85+.012;s=(u-.5)*2*ww;return (r*math.cos(a)-s*math.sin(a),r*math.sin(a)+s*math.cos(a),z)
        grid(tp,7,10,p,.018,'tp');[tube([tp(.5+c*.28*(1-v),v) for c in(-1,1)],.010,LINE(),5) for v in(.22,.48)]
    solid(ell((.05,.05,0),(.66,.60,.075)).disp(lambda q:.05*np.sin(np.arctan2(q[:,1],q[:,0])*5)).cut(F(lambda q:q[:,2]-.004),.01),(-.9,-.9,-.02),(.95,.95,.14),.022,INK(),'pool',1)
def inkwell(k=0):
    """사람 허리만 한 잉크병: 0 마개 열린 채 선 것 1 엎어져 먹물이 흐르는 것"""
    gl=mat('xig',color=(.055,.070,.105),rough=.06,noise=.10,nscale=3,edge=1.0);b=BR();i=INK();t=PP()
    with group() as o_:
        lathe([(.56,0),(.62,.05),(.62,.62),(.55,.76),(.30,.84),(.27,.88),(.27,1.02),(.32,1.04),(.32,1.12),(.24,1.12),(.24,.92)],(0,0,0),gl,8 if 0 else 36);lathe([(.625,.18),(.632,.20),(.632,.52),(.625,.54)],(0,0,0),t,36);lathe([(0,1.00),(.24,1.00)],(0,0,0),i,24);[lathe([(.638,z),(.641,z+.015),(.638,z+.03)],(0,0,0),LINE(),36) for z in(.24,.45)]
    if k:
        for o in o_.objs:o.matrix_world=Matrix.Translation((-.55,0,.625))@Matrix.Rotation(math.radians(90),4,'Y')@o.matrix_world
        f=ell((.62,0,.0),(.30,.30,.36)).u(ell((1.15,.12,0),(.72,.50,.075)),.18).u(ell((1.72,-.10,0),(.44,.30,.055)),.14).u(ell((1.30,.62,0),(.30,.22,.050)),.10).cut(F(lambda p:p[:,2]-.004),.01);solid(f,(.2,-.7,-.02),(2.3,1.0,.5),.022,i,'sp',2)
        with group() as c: lathe([(0,.0),(.33,.0),(.35,.03),(.35,.22),(.30,.27),(0,.28)],(0,0,0),b,30)
        move(c.objs,(-.35,1.0,0))
    else:
        for q in(.5,1.2,2.0): tube([(.31*math.cos(q),.31*math.sin(q),1.10),(.40*math.cos(q),.40*math.sin(q),.80),(.635*math.cos(q),.635*math.sin(q),.66),(.645*math.cos(q),.645*math.sin(q),.30-.1*q)],.028,i,7,5)
        with group() as c: lathe([(0,0),(.33,.0),(.35,.03),(.35,.22),(.30,.27),(0,.28)],(0,0,0),b,30)
        for o in c.objs:o.matrix_world=Matrix.Translation((.80,-.50,.16))@Matrix.Rotation(math.radians(62),4,'X')@o.matrix_world
def crumple(k=0):
    """구겨 던진 원고 뭉치: 날 선 주름이 사방으로 접히고, 붉은 원고 칸이 주름을 따라 어긋난다"""
    p=PP('xcm',(.62,.58,.48));rs=np.random.RandomState(30+k);R=(.74,.54,.40)[k];c=np.array((0,0,R*.90));v=rs.normal(size=(26,3));v/=np.linalg.norm(v,axis=1)[:,None];o=rs.uniform(-.92,.92,26);am=rs.uniform(.10,.30,26)*rs.choice((-1,1),26);v2=rs.normal(size=(40,3));v2/=np.linalg.norm(v2,axis=1)[:,None];o2=rs.uniform(-.9,.9,40);a2=rs.uniform(.10,.22,40)*rs.choice((-1,1),40)
    def rad(w): z=(np.abs(w@v.T-o)*am).sum(1)+(np.abs(w@v2.T-o2)*a2).sum(1);return R*np.clip(1.0+(z-Z0)/Z1*.115,.70,1.30)
    Z0=0;Z1=1;W=rs.normal(size=(600,3));W/=np.linalg.norm(W,axis=1)[:,None];Z0=float(((np.abs(W@v.T-o)*am).sum(1)+(np.abs(W@v2.T-o2)*a2).sum(1)).mean());Z1=float(((np.abs(W@v.T-o)*am).sum(1)+(np.abs(W@v2.T-o2)*a2).sum(1)).std())
    def f(q): u=q-c;L=np.maximum(1e-3,np.linalg.norm(u,axis=1));return np.maximum((L-rad(u/L[:,None]))*.62,-(q[:,2]-.004))
    solid(F(f),(-R*1.3,-R*1.3,-.03),(R*1.3,R*1.3,R*2.2),(.020,.016,.013)[k],p,'cr',0);r=LINE()
    N=np.array((.0,.76,.65));tw=(.5,-.3,.9)[k];X0=np.array((1.0,0,0));Y0=np.cross(N,X0);X=X0*math.cos(tw)+Y0*math.sin(tw);Y=-X0*math.sin(tw)+Y0*math.cos(tw)
    def on(a,b): h=1-a*a-b*b;w=X*a+Y*b+N*math.sqrt(max(0,h));w/=np.linalg.norm(w);q=c+w*(float(rad(w[None])[0])+.004);return tuple(q)
    for q in np.arange(-.80,.81,.20):
        m=math.sqrt(max(0,.93-q*q));t=np.linspace(-m,m,34)
        for A,B in((t,np.full(34,q)),(np.full(34,q),t)):
            P=[on(a,b) for a,b in zip(A,B)];P=[z for z in P if z[2]>.03]
            if len(P)>4: tube(P,.0085*(R/.6)**.5,r,4,3)
def pagecurl(k=0):
    """말려 올라온 원고지 귀퉁이: 0 높이 감긴 것 1 낮게 들린 것. 안쪽에 붉은 칸"""
    p=PP('xcu2',(.62,.58,.47));W=(2.3,1.9)[k];R=(.52,.34)[k];L=(2.3,1.7)[k]
    def S_(u,v,o=0):
        s=v*L;flat=.55;x=(u-.5)*W
        if s<flat: y,z=s,.015
        else: a=min((s-flat)/R,4.1);r=R*(1-.05*a)+o;y,z=flat+r*math.sin(a),.015+R-(r)*math.cos(a)
        return (x+.10*math.sin(v*2)*(u-.5),-(y-.8),z+.03*math.sin(u*5)*v)
    grid(lambda u,v:S_(u,v),14,40,p,.016,'cur');r=LINE();[tube([S_(u,v,-.012) for v in np.linspace(.02,.98,34)],.011,r,5) for u in np.linspace(.08,.92,7)];[tube([S_(u,v,-.012) for u in np.linspace(.08,.92,9)],.011,r,5) for v in np.linspace(.08,.94,8)]
def typeblock(k=0):
    """커다란 납 활자: 뒤집힌 글자가 돋을새김된 네모 기둥. 0 '끝' 1 '죽' 넘어진 것 2 작은 활자 셋"""
    m=mat('xty',color=(.20,.205,.215),rough=.42,metal=.45,noise=.35,nscale=7,grime=.6,edge=.6);i=INK()
    def blk(w,h,ch,at,rot=0,lie=0):
        with group() as g:
            box(w,w,h,(0,0,0),m,.03);box(w+.012,w+.012,.05,(0,0,h*.22),C('xtd',(.07,.07,.075),.8),.0);text(ch,w*2.15,(0,0,h+.012),i,(0,0,0),.040,FT);t=bpy.context.scene.objects[-1];t.scale=(-1,1,1)
        if lie:
            for o in g.objs:o.matrix_world=Matrix.Translation((0,0,w/2))@Matrix.Rotation(math.radians(90),4,'X')@Matrix.Translation((0,0,-h/2))@o.matrix_world
        move(g.objs,at,rot)
    if k==0: blk(.92,1.25,'끝',(0,0,0),12)
    elif k==1: blk(.86,1.35,'죽',(0,0,0),-14,1)
    else: blk(.50,.72,'살',(-.36,-.10,0),18);blk(.46,.66,'나',(.30,-.22,0),-10);blk(.44,.70,'다',(.12,.50,0),25,1)
def blotter():
    """반달 압지: 나무 손잡이와 휜 바닥, 먹이 배어 찍힌 종이"""
    w=W1('xbo',(.22,.11,.055));p=PP('xbp',(.50,.47,.40));P=[(.95*math.sin(a),.95-.95*math.cos(a)) for a in np.linspace(-1.05,1.05,18)];prism(P+[(.80,.62),(-.80,.62)],.72,(0,-.36,.02),w,.03,axis='y');n=18;grid(lambda u,v:(.965*math.sin(-1.07+2.14*u),-.37+.74*v,.965-.965*math.cos(-1.07+2.14*u)+.005),n,4,p,.02,'bp');lathe([(.10,0),(.08,.08),(.17,.22),(.15,.34),(0,.38)],(0,0,.62),w,20);box(1.3,.60,.05,(0,0,.60),BR(),.01)
one('xa_fountainpen',fountainpen,-45);[one('xa_inkwell%d'%k,lambda k=k:inkwell(k),(-45,-60)[k],1.12) for k in range(2)];[one('xa_crumple%d'%k,lambda k=k:crumple(k),-45) for k in range(3)];[one('xa_pagecurl%d'%k,lambda k=k:pagecurl(k),(-45,-10)[k]) for k in range(2)];[one('xa_typeblock%d'%k,lambda k=k:typeblock(k),-30) for k in range(3)];one('xa_blotter',blotter,-35,1.05)
# ---- 2 검은 공방 길 -----------------------------------------------------------------------------------------
def furnace(k=0):
    """검은 공방의 화로: 내화벽돌 몸통에 쇠띠, 아치 입 속에서 숯이 끓는다. 쇠문은 활짝 젖혀졌다"""
    m=[BRK('xfb%d'%q,c) for q,c in enumerate(((.060,.050,.046),(.075,.060,.052),(.048,.042,.040)))];i=IR();rs=np.random.RandomState(3);W,D,H=2.7,1.0,3.15;d=C('xfd',(.05,.012,.006),.95,noise=0,emit=(1.0,.16,.02,.55));box(W-.06,D-.30,H-.2,(0,-.20,0),C('xfm',(.030,.026,.025),.95),.0);R=.74;zc=1.02;bh=.20;n=15
    for j in range(n):
        z=j*bh;nb=7;o=(j%2)*.5
        for q in range(-1,nb+1):
            a=max(-W/2,-W/2+(q+o)*W/nb);b=min(W/2,-W/2+(q+1+o)*W/nb)
            if b-a<.05: continue
            zm=z+bh/2;hw=R if zm<zc else math.sqrt(max(0,R*R-(zm-zc)**2)) if zm<zc+R else 0
            for x0,x1 in(((a,min(b,-hw)),(max(a,hw),b)) if hw and .30<zm else ((a,b),)):
                if x1-x0>.05: box(x1-x0-.016,.30,bh-.016,((x0+x1)/2,D/2-.20+rs.uniform(-.012,.012),z),m[rs.randint(3)],.012)
    for q in range(11):
        a=math.pi*q/10;x,z=(R+.12)*math.cos(a),zc+(R+.12)*math.sin(a)
        with group() as g: box(.22,.40,.26,(0,0,-.13),m[q%3],.015)
        for o in g.objs:o.matrix_world=Matrix.Translation((x,-(D/2-.14),z))@Matrix.Rotation(math.radians(90)-a,4,'Y')@o.matrix_world
    box(R*2,.02,R+zc-.25,(0,-.02,.28),d,.0);E=[GLOW('xe%d'%q,c,e) for q,(c,e) in enumerate((((1.0,.34,.05),3.2),((1.0,.62,.16),4.2),((.8,.13,.02),1.6)))];K=C('xek',(.035,.028,.026),.9,noise=.5)
    for q in range(46): x=rs.uniform(-R+.12,R-.12);y=rs.uniform(.02,.40);z=.32+.42*math.exp(-(x/.42)**2)*rs.rand()+.06*rs.rand();r=rs.uniform(.06,.12);solid(ell((0,0,0),(r,r*.85,r*.8)).disp(lambda p,s=q:.014*np.sin(p[:,0]*60+s)+.012*np.sin(p[:,2]*55)),(-.16,-.16,-.16),(.16,.16,.16),.028,(K if q%5>2 else E[q%3]),'co',0);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((x,-y,z))
    for q in range(9): x=-.5+q*.125;h=rs.uniform(.35,.80);grid(lambda u,v,x=x,h=h,q=q:(x+(u-.5)*.20*math.sin(math.pi*min(1,.18+v*.9))+.05*math.sin(v*5+q),.12+.02*(q%3),.52+h*v),6,10,E[1 if q%2 else 0],.0,'fl')
    box(W+.10,.10,.16,(0,D/2-.02,2.50),i,.02);box(W+.10,.34,.14,(0,D/2-.10,.0),i,.02);box(R*2+.10,.34,.10,(0,D/2+.06,.24),i,.02);[solid(ell((x,D/2+.035,2.58),(.045,.03,.045)),(x-.07,D/2,2.5),(x+.07,D/2+.1,2.66),.012,i,'rv',0) for x in np.linspace(-1.2,1.2,7)]
    for s in(-1,1):
        with group() as g: prism([(0,0),(.70,0)]+[(.70*math.cos(a) if a>0 else .70,.76+.70*math.sin(a)) for a in np.linspace(0,math.pi/2,9)],.06,(0,0,0),i,.01,axis='y');[box(.60,.09,.06,(.34,.03,z),RU(),.01) for z in(.18,.70)]
        for o in g.objs:
            o.matrix_world=Matrix.Translation((s*(R+.10),-(D/2+.02),.30))@Matrix.Rotation(-math.radians(62 if s>0 else 118),4,'Z')@o.matrix_world
    box(W+.16,D-.1,.16,(0,-.10,H-.16),i,.03)
    if k: tube([(-.8,-.2,H),(-.8,-.2,H+.55)],.20,i,16)
def roadslab(k=0):
    """화로에 던져질 길바닥: 무너진 아스팔트 판과 하얀 차선 토막, 휜 표지판 기둥"""
    a=mat('xas',color=(.060,.060,.064),rough=.97,noise=.5,nscale=14,grime=.6,edge=.45);g=CN('xag',(.17,.15,.13));w=PAINT('xaw',(.44,.42,.36),noise=.5);rs=np.random.RandomState(12+k);L=((-.55,.10,.0,1.5,1.2,-8,14,10),(.50,-.10,.12,1.35,1.3,14,-22,-25),(-.05,.05,.42,1.25,1.05,-20,8,40),(.75,.62,.0,.9,.7,6,5,15)) if k==0 else ((-.35,.0,.0,1.5,1.25,10,-10,-12),(.30,.12,.26,1.2,1.1,-26,12,30),(-.75,.62,.0,.7,.6,5,8,50))
    for q,(x,y,z,W,D,tx,ty,r) in enumerate(L):
        n=11;P=[(W/2*(1+rs.uniform(-.18,.10))*math.copysign(abs(math.cos(t))**.55,math.cos(t)),D/2*(1+rs.uniform(-.18,.10))*math.copysign(abs(math.sin(t))**.55,math.sin(t))) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
        with group() as o_:
            prism(P,.13,(0,0,.09),a,.015);prism([(u*.97,v*.97) for u,v in P],.10,(0,0,0),g,.02)
            if q<3: prism([(-W*.40,-.085),(W*.34,-.085),(W*.36,.085),(-W*.38,.085)],.012,(0,rs.uniform(-.1,.1),.222),w,.0)
        for o in o_.objs:o.matrix_world=Matrix.Translation((x,-y,z+.16))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Rotation(math.radians(tx),4,'X')@Matrix.Rotation(math.radians(ty),4,'Y')@o.matrix_world
    for q in range(16): t=rs.uniform(0,6.28);r=rs.uniform(.8,1.35);s=rs.uniform(.05,.13);blob((r*math.cos(t),r*.75*math.sin(t),.02),(s,s*.9,s*.8),a if q%2 else g,q,.02,16,.022)
    if k==0: m=mat('xsp3',color=(.28,.28,.27),rough=.45,metal=.4,noise=.35,grime=.6,edge=.5);tube([(-.10,-.35,.1),(-.05,-.38,1.2),(.25,-.30,2.0),(.62,-.10,2.35)],.042,m,9,6);prism([(-.40,-.26),(.40,-.26),(.40,.26),(-.40,.26)],.03,(0,0,0),PAINT('xsb',(.045,.13,.11),noise=.5),.01,axis='y');o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((.44,.12,2.14))@Matrix.Rotation(math.radians(34),4,'Y')@Matrix.Rotation(math.radians(8),4,'X');box(.6,.034,.05,(0,.0,-.04),w,.0);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((.44,.10,2.14))@Matrix.Rotation(math.radians(34),4,'Y')@Matrix.Rotation(math.radians(8),4,'X')
def gear(R,n,th,m,at,ph=0,hub=None):
    x,y,z=at;P=[]
    for q in range(n):
        for t,r in((-.27,R*.86),(-.16,R),(.16,R),(.27,R*.86)): a=2*math.pi*(q+t)/n+ph;P.append((x+r*math.cos(a),z+r*math.sin(a)))
    f_=[(x+R*.66*math.cos(a),z+R*.66*math.sin(a)) for a in np.linspace(0,2*math.pi,40)]
    # 테: 바깥 이빨 고리 + 살 + 바퀴통
    outer=np.array(P);inner=np.array([(x+R*.68*math.cos(math.atan2(b-z,a-x)),z+R*.68*math.sin(math.atan2(b-z,a-x))) for a,b in P]);N=len(P);v=[(a,y,b) for a,b in outer]+[(a,y,b) for a,b in inner]+[(a,y+th,b) for a,b in outer]+[(a,y+th,b) for a,b in inner];f=[]
    for q in range(N):
        k=(q+1)%N;f+=[(q,k,N+k,N+q),(2*N+k,2*N+q,3*N+q,3*N+k),(q,2*N+q,2*N+k,k),(N+k,3*N+k,3*N+q,N+q)]
    from kit import _mesh
    o=_mesh('gear',v,f,m,False);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();bev(o,.012)
    for q in range(6): a=ph+q*math.pi/3;tube([(x+.10*R*math.cos(a),y+th/2,z+.10*R*math.sin(a)),(x+R*.72*math.cos(a),y+th/2,z+R*.72*math.sin(a))],.070*R+.02,m,8)
    cyl(R*.22,th+.10,(x,y+th+.05,z),m,24,axis='y');cyl(R*.09,th+.20,(x,y+th+.12,z),hub or BR(),16,axis='y')
def gearwall():
    """벽에 물린 톱니 셋: 화로의 열로 도는 큰 바퀴와 작은 바퀴, 쇠 받침대"""
    i=mat('xgi2',color=(.085,.078,.074),rough=.5,metal=.4,noise=.45,nscale=8,grime=.6,edge=.7);r=RU();b=mat('xgb2',color=(.26,.15,.055),rough=.4,metal=.55,noise=.4,grime=.6,edge=.6);W=2.7
    [box(.16,.22,2.9,(x,-.10,0),i,.02) for x in(-W/2+.08,W/2-.08)];[box(W-.05,.15,.16,(0,-.12,z),i,.02) for z in(.10,1.42,2.72)];gear(.98,20,.14,r,(-.32,.05,1.55));gear(.46,10,.14,b,(.96,.05,2.02),.16);gear(.40,9,.14,i,(.66,.05,.68),.05);box(W+.1,.42,.12,(0,.0,0),i,.02)
def bellows():
    """가죽 풀무: 나무 틀 위의 커다란 주름 가죽, 지렛대, 화로로 가는 주둥이"""
    w=RW();l=C('xle',(.115,.052,.030),.75,noise=.4,nscale=8,grime=.6,edge=.45);i=IR();[box(.14,.14,1.5,(x,y,0),w,.015) for x in(-.95,.55) for y in(-.42,.42)];[box(1.58,.11,.12,(-.20,y,.52),w,.01) for y in(-.42,.42)];[box(.11,.94,.12,(x,0,1.44),w,.01) for x in(-.95,.55)]
    def leaf(z,t):
        P=[(-.98,-.10),(-.92,-.40),(-.45,-.46),(.40,-.20),(.72,-.07),(.72,.07),(.40,.20),(-.45,.46),(-.92,.40),(-.98,.10)]
        with group() as g: prism(P,.06,(0,0,0),w,.012)
        for o in g.objs:o.matrix_world=Matrix.Translation((.70,0,z))@Matrix.Rotation(math.radians(t),4,'Y')@Matrix.Translation((-.70,0,0))@o.matrix_world
    leaf(.66,0);leaf(.80,20)
    def sk(u,v):
        a=2*math.pi*u;c,s=math.cos(a),math.sin(a);x=-.20+.76*c;ww=np.interp(x,[-.96,-.45,.40,.62],[.36,.44,.19,.08]);y=ww*(1 if s>0 else -1)*min(1,abs(s)*1.7);top=.70+max(0,(.70-x))*math.tan(math.radians(20))+.10;return (x*(1+.0),y*(1+.09*math.sin(v*math.pi*7)),.72+(top-.72)*v)
    grid(sk,40,26,l,.0,'lea',True);tube([(.66,0,.72),(1.10,0,.62),(1.34,0,.55)],.075,i,12,4,r_end=.045);tube([(-.95,.0,1.55),(-.95,.0,2.05)],.05,w,8);plank((-1.35,.0,1.72),(.35,.0,2.22),.12,.09,w);tube([(-1.30,0,1.74),(-1.18,0,1.45),(-.98,0,1.30)],.012,i,6)
def ladle():
    """쇳물 바가지: 삼각 받침에 쇠사슬로 매달린 도가니, 달아오른 쇳물이 넘실거린다"""
    i=IR();T_=(0,0,2.85);[tube([(1.05*math.cos(a),1.05*math.sin(a),.02),(0,0,2.85)],.050,i,8) for a in(.52,2.62,4.71)];[tube([(1.05*.62*math.cos(a),1.05*.62*math.sin(a),1.10),(1.05*.62*math.cos(b),1.05*.62*math.sin(b),1.10)],.024,i,6) for a,b in((.52,4.71),(2.62,4.71))];lathe([(.12,0),(.14,.05),(.06,.16)],(0,0,2.78),i,14)
    for q in range(7): z=2.70-.115*q;tube([((.042*math.cos(t) if q%2 else 0),(0 if q%2 else .042*math.cos(t)),z+.072*math.sin(t)) for t in np.linspace(0,2*math.pi,12)],.013,i,5)
    tube([(-.42,0,1.52),(-.36,0,1.86),(0,0,1.96),(.36,0,1.86),(.42,0,1.52)],.030,i,8,6);m=mat('xcr',color=(.070,.060,.056),rough=.8,noise=.5,nscale=8,grime=.5,edge=.5);lathe([(0,.86),(.22,.86),(.36,1.02),(.42,1.30),(.44,1.62),(.47,1.64),(.47,1.68),(.38,1.68),(.36,1.52)],(0,0,0),m,32);lathe([(0,1.60),(.385,1.60)],(0,0,0),GLOW('xml',(1.0,.30,.03),1.5),28);lathe([(.425,1.24),(.450,1.28),(.450,1.38),(.430,1.42)],(0,0,0),i,32);tube([(.36,.12,1.64),(.49,.17,1.62),(.51,.18,1.40),(.50,.17,1.15)],.030,GLOW('xml2',(1.0,.24,.02),1.3),7,5,r_end=.045)
def anvil():
    """모루: 통나무 받침, 두드리다 만 달군 쇠막대와 큰 망치"""
    i=mat('xan',color=(.085,.088,.095),rough=.40,metal=.5,noise=.35,nscale=7,grime=.5,edge=.75);lathe([(.44,0),(.46,.05),(.42,.55),(.40,.58),(0,.58)],(0,0,0),RW('xst2',(.20,.13,.085)),20);[lathe([(.455-.03*q,.10+.32*q),(.475-.03*q,.12+.32*q),(.455-.03*q,.18+.32*q)],(0,0,0),IR(),24) for q in(0,1)]
    f=rbox((0,0,.68),(.38,.24,.10),.03).u(rbox((0,0,.84),(.22,.15,.14),.03),.08).u(rbox((-.02,0,1.04),(.52,.19,.11),.03),.05).u(cap((.45,0,1.08),(1.02,0,1.10),.13,.02),.05);solid(f.cut(F(lambda p:1.150-p[:,2]),.004),(-.7,-.35,.55),(1.1,.35,1.25),.018,i,'an',1);tube([(-.95,.10,1.19),(.30,.02,1.185)],.034,RU(),8);tube([(-.10,.045,1.187),(.34,.017,1.185)],.040,GLOW('xhb',(1.0,.42,.07),4.2),8);tube([(.62,.62,.05),(.18,.44,.62),(.02,.36,.94)],.030,WD(),8);box(.36,.18,.18,(.66,.64,.0),i,.03,rot=25)
def slagheap():
    """식지 않은 쇠똥 더미: 검은 덩이 틈으로 불씨가 빛난다"""
    k=[C('xk%d'%q,c,.95,noise=.5,nscale=12,grime=.4,edge=.3) for q,c in enumerate(((.036,.032,.031),(.055,.047,.043),(.042,.030,.026)))];e=GLOW('xse',(1.0,.20,.02),1.5);rs=np.random.RandomState(6);blob((0,0,0),(1.05,.80,.38),e,2,.02,6,.03)
    for q in range(74):
        a=rs.uniform(0,6.28);r=rs.rand()**.55;x,y=1.16*r*math.cos(a),.90*r*math.sin(a);z=.42*math.sqrt(max(0,1-r*r));s=rs.uniform(.10,.22)*(1-.25*r);solid(ell((0,0,0),(s,s*.85,s*.75)).disp(lambda p,q=q:.030*np.sin(p[:,0]*22+q)*np.sin(p[:,1]*19+q*2)+.016*np.sin(p[:,2]*34+q)),(-.3,-.3,-.3),(.3,.3,.3),.034,k[q%3],'sl',0);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((x,-y,max(z,s*.45)))
[both('xa_furnace%d'%k,lambda k=k:furnace(k)) for k in range(2)];[one('xa_roadslab%d'%k,lambda k=k:roadslab(k),-45,1.12) for k in range(2)];both('xa_gearwall',gearwall);both('xa_bellows',bellows);one('xa_ladle',ladle,-45);one('xa_anvil',anvil,-30,1.12);one('xa_slagheap',slagheap,-45)
# ---- 3 옛집 마당 길 ------------------------------------------------------------------------------------------
def homegate():
    """옛집 대문: 붉은 벽돌 기둥과 작은 기와지붕, 풀빛 쇠대문 두 짝이 안으로 열려 노란 저녁 불빛이 새어 나온다"""
    c=CN('xhc',(.30,.28,.24));t=[mat('xrt%d'%q,color=k,rough=.8,noise=.35,nscale=7,grime=.6,edge=.4) for q,k in enumerate(((.27,.095,.055),(.23,.082,.050)))];g=PAINT('xgr2',(.075,.21,.15),noise=.45,grime=.7,edge=.5);W=2.5;H=2.45
    for s in(-1,1): brick_(.46,.46,H,(s*(W/2+.20),0,0),6+s);box(.56,.56,.10,(s*(W/2+.20),0,0),c,.02)
    box(W+1.1,.60,.16,(0,0,H),c,.02);n=17
    for s in(-1,1):
        for q in range(n):
            x=-(W+1.2)/2+(q+.5)*(W+1.2)/n;tube([(x,s*.50,H+.20),(x,s*.06,H+.44)],.075,t[q%2],9)
    tube([(-(W+1.3)/2,0,H+.50),((W+1.3)/2,0,H+.50)],.085,t[1],12);box(W+1.2,.96,.05,(0,0,H+.14),C('xsf',(.10,.07,.05),.9),.01);L=GLOW('xhl2',(1.0,.42,.06),.80);box(W-.06,.02,H-.05,(0,-.20,.02),L,.0)
    for s in(-1,1):
        with group() as o_:
            w=W/2-.03;[box(*q,g,.008) for q in((.08,.06,H-.16,(s*.04,0,.08)),(.08,.06,H-.16,(s*(w-.04),0,.08)),(w,.06,.09,(s*w/2,0,.08)),(w,.06,.09,(s*w/2,0,H-.17)),(w,.06,.08,(s*w/2,0,1.15)))];box(w-.1,.025,1.05,(s*w/2,0,.12),g,.0);[tube([(s*(.12+.155*q),0,1.2),(s*(.12+.155*q),0,H-.12)],.018,g,7) for q in range(7)];tube([(s*w/2+.24*math.cos(a),.0,1.72+.24*math.sin(a)) for a in np.linspace(0,2*math.pi,22)],.018,g,6);lathe([(0,0),(.05,.0),(.05,.03),(0,.05)],(0,0,0),BR(),14);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((s*(w-.14),-.05,1.02))@Matrix.Rotation(math.radians(90),4,'X')
        for o in o_.objs:o.matrix_world=Matrix.Translation((-s*W/2,-.10,0))@Matrix.Rotation(-math.radians(-s*64),4,'Z')@o.matrix_world
    box(.20,.05,.34,(W/2+.20,.255,1.55),PP('xnp',(.50,.46,.36)),.006);lathe([(.10,0),(.12,.02),(.12,.05),(.05,.10),(.05,.14)],(0,.18,H-.17),IR(),16);solid(ell((0,.18,H-.21),(.075,.075,.09)),(-.1,.05,H-.33),(.1,.3,H-.1),.014,GLOW('xhb2',(1.0,.76,.42),4.5),'bulb',1)
def lowtable():
    """평상 위 낮은 밥상: 둥근 상에 밥그릇 셋과 숟가락, 뚜껑 덮은 주발, 방석 둘. 김이 식지 않았다"""
    w=[W1('xpy%d'%q,c) for q,c in enumerate(((.34,.22,.12),(.30,.19,.105),(.38,.25,.14)))];t=W1('xtb',(.20,.085,.040));wh=C('xbw2',(.62,.62,.58),.25,noise=.12,nscale=5,grime=.35,edge=.3);b=BR('xbs2',(.52,.36,.12));W,D=3.0,2.2;[box(.14,.14,.44,(x,y,0),w[1],.015) for x in(-W/2+.14,W/2-.14) for y in(-D/2+.14,D/2-.14)];[box(W,.10,.12,(0,y,.36),w[1],.01) for y in(-D/2+.08,D/2-.08)];[box(.10,D,.12,(x,0,.36),w[1],.01) for x in(-W/2+.08,W/2-.08)];[box(W/13-.018,D,.055,(-W/2+(q+.5)*W/13,0,.46),w[q%3],.008) for q in range(13)]
    z=.515;lathe([(.72,.34),(.76,.36),(.76,.41),(.70,.42),(.69,.395),(0,.395)],(0,-.10,z),t,44);[tube([(.50*math.cos(a),-.10+.50*math.sin(a),z+.35),(.60*math.cos(a),-.10+.60*math.sin(a),z+.16),(.52*math.cos(a),-.10+.52*math.sin(a),z)],.034,t,8,5) for a in(.78,2.36,3.93,5.50)];Z=z+.395
    def bowl(x,y,r=.135,rice=1):
        lathe([(r*.45,0),(r*.48,.025),(r*.85,.075),(r*1.02,.15),(r*.95,.15),(r*.80,.08)],(x,y,Z),wh,26);rice and solid(ell((x,y,Z+.125),(r*.92,r*.92,.075)),(x-.2,y-.2,Z+.08),(x+.2,y+.2,Z+.25),.014,C('xri',(.70,.69,.64),.9,noise=.3,nscale=30),'rc',0)
    bowl(-.30,.20);bowl(.26,.24);bowl(.02,-.42);lathe([(.11,0),(.19,.03),(.20,.12),(.20,.13)],(.02,-.04,Z),b,28);lathe([(.205,.12),(.18,.19),(.05,.22),(.04,.25),(0,.26)],(.02,-.04,Z),b,28);[lathe([(0,.0),(.10,.004),(.115,.028)],(x,y,Z),wh,20) for x,y in((-.42,-.14),(.44,-.12),(-.02,.42))];[tube([(x,y,Z+.02),(x+.02,y+.20,Z+.02)],.010,b,5) for x,y in((-.52,.10),(.46,.20))]
    for x,y,c,q in((-.98,.35,(.30,.055,.060),0),(.98,.42,(.055,.13,.24),1)): solid(rbox((x,y,z+.07),(.30,.30,.075),.07),(x-.36,y-.36,z-.02),(x+.36,y+.36,z+.18),.02,C('xcs%d'%q,c,.92,noise=.3,nscale=10),'cs',1)
    [solid(ell((x,y,.05),(.075,.16,.05)).cut(ell((x,y-.04,.10),(.05,.09,.05)),.01),(x-.1,y-.2,-.01),(x+.1,y+.2,.12),.012,wh,'sh',1) for x,y in((-.42,D/2+.26),(-.24,D/2+.30))]
def openwindow():
    """열린 창: 나무 미닫이 두 짝이 벌어졌고, 봄바람에 흰 무명 커튼이 밖으로 부푼다. 방 안은 노란 불빛"""
    w=W1('xww',(.36,.23,.125));W,H=2.0,1.45;L=GLOW('xwl2',(1.0,.42,.06),.80);box(W,.02,H,(0,-.06,0),L,.0);[box(*q,w,.012) for q in((W+.22,.18,.12,(0,0,-.12)),(W+.22,.14,.11,(0,0,H)),(.11,.14,H,(-W/2-.05,0,0)),(.11,.14,H,(W/2+.05,0,0)),(W+.34,.26,.05,(0,.04,-.13)))]
    for s in(-1,1): 
        x=s*(W/2-.20);[box(*q,w,.006) for q in((.055,.05,H,(x-.22,.0,0)),(.055,.05,H,(x+.22,.0,0)),(.46,.05,.06,(x,0,0)),(.46,.05,.06,(x,0,H-.06)),(.46,.04,.035,(x,0,H*.5)),(.030,.04,H,(x,0,0)))]
    c=C('xct',(.47,.46,.41),.9,noise=.12,nscale=7,grime=.25)
    for s,l,p in((-1,1.30,.0),(1,1.14,1.3)):
        def cu(u,v,s=s,l=l,p=p): t=v;return (s*(.86-.60*u*(1-.10*t))+(.16*t*t)*(-1 if s>0 else 1)*.4,.07+.52*math.sin(t*1.5)**2*(.65+.35*math.sin(u*3+p))+.045*math.sin(u*20+t*2)*(.4+.6*t),H-.04-l*t+.16*t*t*math.sin(u*2.6+p))
        grid(cu,34,22,c,.014,'cur')
    tube([(-W/2,.07,H-.03),(W/2,.07,H-.03)],.016,BR(),7);p=mat('xtc',color=(.36,.15,.08),rough=.85,noise=.35,nscale=8,grime=.6,edge=.35);lathe([(.08,0),(.11,.13),(.13,.13),(.13,.17),(.10,.17)],(0,.10,-.08),p,18);[grid(lambda u,v,a=a:(.17*u*math.cos(a)-.04*(v-.5)*math.sin(a),.10+.10*u*math.sin(a)+.04*(v-.5)*math.cos(a),.08+.22*math.sin(u*1.9)),6,3,GR(),.007,'l') for a in(.3,1.4,2.6,3.9,5.2)]
def jars(k=0):
    """장독대: 돌단 위 크고 작은 항아리. 0 여섯 1 넷"""
    s_=CN('xjs',(.26,.25,.23));m=[mat('xjr%d'%q,color=c,rough=.28,noise=.35,nscale=5,grime=.5,edge=.35) for q,c in enumerate(((.135,.062,.034),(.105,.050,.030),(.16,.080,.042)))];W=2.5 if k==0 else 1.8;brick_ and box(W,1.15,.22,(0,0,0),s_,.03);[box(W/4-.03,.10,.18,(-W/2+(q+.5)*W/4,.58,.01),s_,.02) for q in range(4)]
    L=((-.80,-.18,1.00,.42),(.02,-.24,1.18,.46),(.82,-.16,.92,.40),(-.42,.30,.56,.27),(.38,.32,.62,.29),(.92,.36,.40,.20)) if k==0 else ((-.42,-.12,.98,.42),(.44,-.18,.84,.37),(.02,.34,.50,.25),(.66,.36,.38,.19))
    for q,(x,y,h,r) in enumerate(L):
        a=m[q%3];z=.22;lathe([(r*.58,0),(r*.66,.02),(r*.92,h*.32),(r*1.0,h*.55),(r*.90,h*.80),(r*.66,h*.93),(r*.68,h*.96),(r*.70,h)],(x,y,z),a,32);lathe([(r*.76,h),(r*.78,h+.03),(r*.62,h+.09),(r*.20,h+.13),(r*.18,h+.17),(0,h+.18)],(x,y,z),a,32);lathe([(r*.985,h*.60),(r*1.015,h*.62),(r*.985,h*.64)],(x,y,z),a,32)
def clothesline(k=0):
    """빨랫줄: 나무 장대 둘 사이 바람에 나부끼는 흰 홑청과 아이 옷"""
    w=RW('xcl',(.28,.21,.15));L=3.6;[tube([(x,0,0),(x*1.01,0,2.45)],.050,w,9) for x in(-L/2,L/2)];[box(.36,.36,.07,(x,0,0),CN(),.02) for x in(-L/2,L/2)];sg=lambda x:2.34-.13*(1-(x/(L/2))**2);tube([(x,0,sg(x)) for x in np.linspace(-L/2,L/2,18)],.011,CR(),6);c=[C('xck%d'%q,k_,.92,noise=.12,nscale=7,grime=.28) for q,k_ in enumerate(((.66,.65,.60),(.60,.56,.44),(.20,.34,.44),(.50,.19,.15)))]
    S_=((-.92,1.28,1.45,0,0),(.42,.62,.72,2,1),(1.12,.66,1.05,1,.6)) if k==0 else ((-1.10,.62,.76,3,.4),(-.30,.62,.62,2,1.2),(.80,1.22,1.36,0,0))
    for x0,W,H,ci,ph in S_:
        def sh(u,v,x0=x0,W=W,H=H,ph=ph): x=x0+(u-.5)*W;t=v;return (x+.05*t*math.sin(u*4+ph),.02+.46*t**1.4*(.72+.28*math.sin(u*5+ph))+.05*t*math.sin(u*13+ph),sg(x)+.012-H*t*(1-.10*t*math.sin(u*3+ph)))
        grid(sh,26,20,c[ci],.012,'sh');[box(.030,.05,.10,(x0+s*W*.42,.01,sg(x0+s*W*.42)-.04),w,.004) for s in(-1,1)]
        if W<.7:                                                                             # 소매
            for s in(-1,1): grid(lambda u,v,s=s:(x0+s*(W/2+.20*u),.05+.10*v+.05*u,sg(x0)-.03-.20*u-.24*v),5,5,c[ci],.012,'sl')
def yardtap():
    """수돗가: 시멘트 턱을 두른 자리, 굽은 수도꼭지, 붉은 고무 대야의 물, 바가지와 빨래판"""
    c=CN('xyc',(.30,.29,.265));i=mat('xyt',color=(.26,.27,.27),rough=.35,metal=.5,noise=.3,grime=.6,edge=.6);r=mat('xrb2',color=(.22,.060,.040),rough=.55,noise=.25,nscale=6,grime=.5,edge=.4);g=mat('xwt3',color=(.10,.17,.19),rough=.04,noise=.05);W,D=2.2,1.6;box(W-.02,D-.02,.06,(0,0,0),c,.01);[box(*q,c,.025) for q in((W,.14,.18,(0,D/2-.07,0)),(W,.14,.18,(0,-D/2+.07,0)),(.14,D-.28,.175,(-W/2+.07,0,0)),(.14,D-.28,.175,(W/2-.07,0,0)))];box(.24,.24,.80,(-.55,-.52,.06),c,.02);tube([(-.55,-.52,.85),(-.55,-.52,1.12),(-.55,-.36,1.20),(-.55,-.18,1.16),(-.55,-.14,1.02)],.038,i,10,5);[tube([(-.55+.12*math.cos(a),-.47,1.24+.0),(-.55-.12*math.cos(a),-.47+.12*math.sin(a),1.24)],.018,i,6) for a in(0,)];cyl(.03,.10,(-.55,-.46,1.16),i,10)
    lathe([(.40,0),(.44,.03),(.56,.36),(.60,.38),(.60,.42),(.53,.41),(.42,.06)],(-.30,.18,.06),r,36);lathe([(0,.30),(.52,.30)],(-.30,.18,.06),g,30);solid(ell((-.12,.26,.40),(.16,.16,.09)).cut(ell((-.12,.26,.46),(.135,.135,.10)),.004),(-.32,.06,.28),(.1,.46,.50),.012,W1('xgo',(.46,.30,.12)),'gd',1);tube([(.02,.30,.42),(.20,.36,.46)],.022,W1('xgo2',(.46,.30,.12)),7)
    with group() as g_: box(.52,.045,.92,(0,0,0),WD('xbd3',(.36,.24,.13)),.01);[box(.40,.03,.035,(0,.030,.14+.075*q),WD('xbd4',(.30,.19,.10)),.008) for q in range(9)]
    for o in g_.objs:o.matrix_world=Matrix.Translation((.62,.50,.08))@Matrix.Rotation(math.radians(16),4,'X')@o.matrix_world
    lathe([(.20,0),(.27,.20),(.29,.21),(.25,.20),(.18,.03),(0,.03)],(.62,.30,.06),mat('xnb',color=(.42,.44,.42),rough=.35,metal=.4,noise=.3,grime=.5,edge=.6),26)
def forsythia(k=0):
    """개나리 덤불: 휘어 늘어진 가지마다 노란 꽃"""
    rs=np.random.RandomState(40+k);b=C('xfb',(.13,.085,.045),.9,noise=.4,nscale=12);Y=[mat('xfy%d'%q,color=c,rough=.75,noise=.2,nscale=10,grime=.3,edge=.2) for q,c in enumerate(((.78,.50,.035),(.70,.42,.030),(.82,.58,.10)))];n=(26,17)[k];R=(1.25,.90)[k];H=(1.75,1.25)[k];V=[[],[],[]];F_=[[],[],[]]
    for q in range(n):
        a=2*math.pi*q/n+rs.uniform(-.2,.2);r=R*rs.uniform(.55,1);h=H*rs.uniform(.68,1.08);c,s=math.cos(a),math.sin(a);P=[(.05*c,.05*s,0),(.16*r*c,.16*r*s,h*.55),(.50*r*c,.45*r*s,h),(.86*r*c,.78*r*s,h*.78),(1.05*r*c,.95*r*s,h*.42)];tube(P,.022,b,6,6,r_end=.008);B=bez(P,14)
        for j in range(12,len(B)):
            for _ in range(2):
                p=B[j]+rs.uniform(-.05,.05,3);m=rs.randint(3);e=rs.uniform(0,6.28);u=rs.normal(size=3);u/=np.linalg.norm(u);w=np.cross(u,(0,0,1.0));w/=max(1e-3,np.linalg.norm(w));t=np.cross(u,w);l=rs.uniform(.055,.085)
                for z in range(4):
                    d=math.cos(e+z*1.571)*w+math.sin(e+z*1.571)*t;f=-math.sin(e+z*1.571)*w+math.cos(e+z*1.571)*t;i0=len(V[m]);V[m]+=[tuple(p),tuple(p+d*l*.6+f*l*.30+u*l*.25),tuple(p+d*l*1.1+u*l*.10),tuple(p+d*l*.6-f*l*.30+u*l*.25)];F_[m].append((i0,i0+1,i0+2,i0+3))
    from kit import _mesh
    [_mesh('fl%d'%m,V[m],F_[m],Y[m],False) for m in range(3)]
def tricycle():
    """세발자전거: 칠 벗겨진 붉은 틀, 작은 바퀴 셋"""
    r=PAINT('xtr',(.42,.060,.045),noise=.4,grime=.5,edge=.5);k=C('xty',(.028,.028,.030),.9);s=mat('xsv',color=(.36,.36,.35),rough=.35,metal=.5,noise=.3,grime=.5,edge=.6)
    def wh(x,y,R):
        with group() as g: lathe([(R+.035*math.cos(a),.035*math.sin(a)) for a in np.linspace(0,2*math.pi,9)],(0,0,0),k,26);[tube([(0,0,0),(R*math.cos(a),R*math.sin(a),0)],.010,s,5) for a in np.linspace(0,2*math.pi,8,endpoint=False)];cyl(.045,.10,(0,0,-.05),s,12)
        for o in g.objs:o.matrix_world=Matrix.Translation((x,-y,R+.035))@Matrix.Rotation(math.radians(90),4,'X')@o.matrix_world
    wh(.52,0,.26);wh(-.42,.30,.17);wh(-.42,-.30,.17);tube([(-.42,-.30,.205),(-.42,.30,.205)],.022,s,8);tube([(.52,0,.62),(.36,0,.52),(-.10,0,.36),(-.42,0,.24)],.036,r,9,5);[tube([(.52,q*.065,.30),(.50,q*.065,.58),(.44,0,.66)],.022,r,7,4) for q in(-1,1)];tube([(.44,0,.64),(.38,0,.92)],.026,s,8);tube([(.34,-.27,.96),(.40,-.10,.94),(.40,.10,.94),(.34,.27,.96)],.022,s,8,5);[tube([(.33,q*.27,.96),(.29,q*.36,.965)],.032,k,8) for q in(-1,1)];solid(ell((-.12,0,.50),(.20,.16,.055)),(-.36,-.2,.42),(.12,.2,.58),.014,C('xse2',(.045,.045,.050),.7),'st',1);[box(.10,.09,.025,(.52,q*.14,.27+.08*q),k,.006) for q in(-1,1)]
def walldraw():
    """벽에 붙은 그림 한 장: 굵은 실로 테를 붙인 둥근 밥그릇과 낮은 상, 열린 창"""
    p=PP('xwd2',(.64,.60,.49));t=C('xth',(.30,.10,.07),.9);W,H=1.15,.85;grid(lambda u,v:((u-.5)*W,.02+.03*math.sin(u*3)*v,H*v),10,8,p,.008,'pp');Y=.045;L=lambda P,c=t,r=.013,n=6:tube([(x,Y,z) for x,z in P],r,c,6,n);L([(-.40,.30),(.40,.30)]);L([(-.40,.30),(-.46,.10)]);L([(.40,.30),(.46,.10)]);[L([(x-.10,.40),(x-.07,.33),(x+.07,.33),(x+.10,.40),(x-.10,.40)],C('xth%d'%q,((.06,.12,.24),(.30,.10,.07),(.10,.20,.10))[q],.9),.011) for q,x in enumerate((-.22,.02,.26))];L([(-.12,.52),(-.12,.74),(.22,.74),(.22,.52),(-.12,.52)],n=0);L([(.05,.52),(.05,.74)],n=0);L([(.26,.70),(.38,.66),(.46,.70)],C('xth3',(.12,.24,.32),.9),.009);[box(.10,.012,.05,(s*W*.42,.04,H-.04),C('xtp',(.50,.44,.26),.8),.0) for s in(-1,1)]
both('xa_homegate',homegate,1.04);both('xa_lowtable',lowtable);both('xa_openwindow',openwindow);[both('xa_jars%d'%k,lambda k=k:jars(k)) for k in range(2)];[both('xa_clothesline%d'%k,lambda k=k:clothesline(k)) for k in range(2)];both('xa_yardtap',yardtap);[one('xa_forsythia%d'%k,lambda k=k:forsythia(k),0) for k in range(2)];one('xa_tricycle',tricycle,-20,1.15);both('xa_walldraw',walldraw)
