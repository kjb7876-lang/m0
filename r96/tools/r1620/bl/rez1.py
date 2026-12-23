# R-05 조형물: 객차가 지나는 플랫폼(1) · 무너진 계단의 생존자(2) · 승전식(3) · 마지막 객차(4)
from rfz1 import *
J=JOBS={}
def both(n,f,**kw): J[n+'_n']=(lambda:grp(f),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90),dict(kw))
def face(n,f,rot=-45,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot),dict(kw))
CONC=lambda n='con',c=(.30,.295,.285),**k:tm(n,'concrete_wall_001',.8,color=c,rough=.92,bump=.35,noise=.4,nscale=5,grime=.6,edge=.35,**k)
PAINT=lambda n,c,**k:C(n,c,.55,noise=k.pop('noise',.35),nscale=k.pop('nscale',6),grime=k.pop('grime',.75),edge=.3,**k)
def rusty(m,lo=.56,hi=.64,scale=2.6,seed=0,c=(.62,.40,.27),amt=.92,soot=None):
    """칠 위에 녹 얼룩을 얹는다. lo~hi = 얼룩이 시작되고 꽉 차는 자리, soot=(x,y,z,r) 이면 그 둘레를 그을린다"""
    nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket;tc=N.new('ShaderNodeNewGeometry')
    nz=N.new('ShaderNodeTexNoise');nz.noise_dimensions='4D';nz.inputs['W'].default_value=seed*3.7;nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=9;nz.inputs['Roughness'].default_value=.66;L.new(tc.outputs['Position'],nz.inputs['Vector'])
    rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=lo;rp.color_ramp.elements[1].position=hi;L.new(nz.outputs[0],rp.inputs[0])
    im=N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(tex('rust_coarse_01')['diff'],check_existing=True);im.projection='BOX';im.projection_blend=.25;L.new(tc.outputs['Position'],im.inputs['Vector'])
    mu=N.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;L.new(im.outputs[0],mu.inputs[6]);mu.inputs[7].default_value=(*c,1)
    k=N.new('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=amt;L.new(rp.outputs[0],k.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(k.outputs[0],mx.inputs[0]);L.new(src,mx.inputs[6]);L.new(mu.outputs[2],mx.inputs[7]);o=mx.outputs[2]
    if soot:
        d=N.new('ShaderNodeVectorMath');d.operation='DISTANCE';L.new(tc.outputs['Position'],d.inputs[0]);d.inputs[1].default_value=(soot[0],-soot[1],soot[2]);n2=N.new('ShaderNodeMath');n2.operation='MULTIPLY_ADD';L.new(nz.outputs[0],n2.inputs[0]);n2.inputs[1].default_value=1.4;L.new(d.outputs['Value'],n2.inputs[2])
        mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=soot[3]*.55+.7;mr.inputs['From Max'].default_value=soot[3]+.7;mr.inputs['To Min'].default_value=.93;mr.inputs['To Max'].default_value=0;L.new(n2.outputs[0],mr.inputs['Value'])
        sx=N.new('ShaderNodeMix');sx.data_type='RGBA';L.new(mr.outputs['Result'],sx.inputs[0]);L.new(o,sx.inputs[6]);sx.inputs[7].default_value=(.010,.009,.009,1);o=sx.outputs[2]
    L.new(o,b.inputs['Base Color']);return m
# ---- 객차 ---------------------------------------------------------------------------------------
CL,CW,ZF,ZW,ZR=7.2,2.10,.62,2.42,2.86          # 길이, 폭, 바닥, 벽 위, 지붕 위
def bend(objs,fn):
    """세계 좌표에서 점을 옮긴다(찌그러짐). fn(x,y,z) → (x,y,z), 게임 좌표"""
    bpy.context.view_layer.update()
    for o in objs:
        if o.type!='MESH':continue
        M=o.matrix_world.copy();o.data=o.data.copy();o.matrix_world=Matrix.Identity(4)
        for v in o.data.vertices: p=M@v.co;x,y,z=fn(p.x,-p.y,p.z);v.co=(x,-y,z)
def torn(a,b,z0,z1,m,y,side,seed=0,n=9):
    """찢어진 판의 끝: 톱니처럼 들쭉날쭉한 얇은 철판. side=+1 이면 오른쪽 끝이 찢겼다"""
    rs=np.random.RandomState(seed);P=[]
    for i in range(n+1): t=i/n;P.append(((b if side>0 else a)+side*rs.uniform(-.13,.05),z0+(z1-z0)*t))
    q=[(a if side>0 else b,z0)]+(P if side>0 else P)+[(a if side>0 else b,z1)];return prism([(x,z) for x,z in q],.045,(0,y-.0225,0),m,.004,axis='y')
def car(kind,guns=False):
    """찌그러진 객차 한 칸. 앞벽(+y)이 찢겨 열려 다른 시대의 장소가 보인다. 0 새빛호텔 비상계단 · 1 끊어진 고가도로 · 2 북극권 벙커의 눈보라 · 3 호외 신문으로 바른 유리창 · 4 지붕에 포탑"""
    so=(1.2,.9,2.5,2.0) if kind==0 else None;P=rusty(PAINT('carp',(.052,.082,.090)),.57,.63,2.2,kind,soot=so);Q=rusty(PAINT('carq',(.27,.25,.205)),.55,.62,2.6,kind+9,soot=so);R=rusty(PAINT('carr',(.085,.090,.092),nscale=9),.50,.62,1.5,kind+4,soot=so);k=IRON('cari',(.050,.050,.056),.6);g=mat('carg',color=(.030,.040,.048),rough=.12,noise=.2);D=C('card',(.022,.022,.026),.95,noise=.2);ru=C('caru',(.17,.085,.045),.9,nscale=11,noise=.5)
    W=CW/2;h0=ZF;op={0:(-.10,2.55),1:(-1.30,1.55),2:(-2.30,.55),3:None,4:None}[kind];H=[]
    with group() as body:
        box(CL-.10,CW-.10,.16,(0,0,ZF-.16),k,.01);box(CL-.2,CW-.16,.03,(0,0,ZF),C('flr',(.16,.15,.14),.85),.004)
        for x in(-2.45,2.45):                                                                                            # 대차와 바퀴
            box(1.55,1.50,.13,(x,0,.30),k,.02)
            for dx in(-.52,.52):
                for y in(-.62,.62): vcyl(.30,.10,(x+dx,y+.05,.30),ru,seg=26);vcyl(.09,.16,(x+dx,y+.08,.30),k,seg=14)
        box(1.5,.8,.26,(0,.15,.24),k,.02)
        xs=np.linspace(-CL/2,CL/2,13)
        def wall(y,open_=None,news=False):
            for a,b in zip(xs[:-1],xs[1:]):
                c=(a+b)/2;w=b-a
                if open_ and open_[0]<=c<=open_[1]: continue
                i=int(round((c+CL/2)/w-.5));win=i not in(0,3,8,11)
                box(w+.002,.05,.64,(c,y,ZF),P,.0);box(w+.002,.062,.10,(c,y,ZF+.40),Q,.0);box(w+.002,.05,.36,(c,y,ZW-.36),P,.0)
                if win:
                    for x in(a+.05,b-.05): box(.10,.05,.82,(x,y,ZF+.63),P,.0)
                    box(w-.18,.016,.80,(c,y-.004,ZF+.64),mat('dimw',color=(.10,.07,.035),rough=.5,emit=(.62,.36,.14,.34)) if news and y>0 and i in(2,5,9) else g,.0)
                    if news and y>0 and i in(2,5,9):
                        lathe([(0,0),(.17,0),(.16,.16),(.075,.24),(.07,.30),(.105,.36),(.105,.47),(.0,.47)],(c+.01,y+.006,ZF+.66),D,18,sy=.035);box(.25,.012,.085,(c+.01,y+.010,ZF+1.11),D,.004);box(.27,.014,.022,(c+.03,y+.012,ZF+1.095),D,.003)
                    box(w-.18,.030,.035,(c,y+.006,ZF+1.22),R,.002)
                    if news and y>0:
                        rs=np.random.RandomState(i);pp=PAPER('nwx',(.26,.225,.155)) if i==5 else PAPER('nws%d'%(i%3),((.27,.235,.165),(.225,.195,.135),(.30,.265,.19))[i%3]);
                        for (px,pz,pw,ph) in((-.10,.02,.30,.42),(.10,.06,.28,.40),(-.08,.40,.32,.38),(.11,.42,.26,.34)):
                            if rs.rand()<(.16 if i not in(2,5,9) else .62): continue
                            a_=rs.uniform(-9,9);box(pw,.008,ph,(c+px,y+.018+.004*rs.rand(),ZF+.66+pz),pp,.0,0,(0,a_))
                            it=C('nink',(.085,.070,.052),.9);box(pw*.80,.003,.030,(c+px,y+.028,ZF+.66+pz+ph-.055),INK(),.0,0,(0,a_));box(pw*.34,.003,.085,(c+px+(.05 if rs.rand()<.5 else -.05),y+.028,ZF+.66+pz+ph-.165),it,.0,0,(0,a_))
                            for t in range(5):
                                for sx in(-1,1): box(pw*rs.uniform(.30,.36),.003,.007,(c+px+sx*pw*.20,y+.028,ZF+.685+pz+.030*t),it,.0,0,(0,a_))
                else: box(w,.05,.84,(c,y,ZF+.62),P,.0)
                if i in(3,8):                                                                                             # 드나드는 문
                    box(w-.10,.030,1.62,(c,y+.018,ZF+.04),R,.006);box(w-.30,.020,.62,(c,y+.032,ZF+.86),g,.004);box(.03,.03,.24,(c+w*.30,y+.045,ZF+.62),k,.004)
        wall(-W);wall(W,op,kind==3)
        if op: torn(op[0]-.02,op[0]+.16,ZF,ZF+.62,P,W,1,kind);torn(op[1]-.16,op[1]+.02,ZF,ZF+.62,P,W,-1,kind+3);torn(op[0]-.02,op[0]+.10,ZF+.9,ZW,P,W,1,kind+5);torn(op[1]-.10,op[1]+.02,ZF+.9,ZW,P,W,-1,kind+7)
        A=[(y*(CW/2+.02),ZW+(ZR-ZW-.05)*math.sqrt(max(0,1-abs(y)**2.6))) for y in np.linspace(-1,1,15)]
        for s in(-1,1):                                                                                                  # 앞뒤 벽: 지붕 아치까지 막힌 판, 고무 주름을 두른 드나드는 문
            x=s*(CL/2-.02);prism([(-CW/2+.01,ZF)]+[(y,z) for y,z in A]+[(CW/2-.01,ZF)],.05,(x-.025,0,0),P,.0,axis='x');box(.062,CW-.04,.10,(x,0,ZF+.40),Q,.0)
            box(.03,.72,1.52,(x+.030*s,0,ZF+.05),D,.004);box(.03,.66,1.46,(x+.040*s,0,ZF+.06),R,.004);box(.02,.36,.52,(x+.055*s,0,ZF+.82),g,.004)
            for j in range(2):
                X=x+(.055+.060*j)*s
                for y in(-.44,.44): box(.045,.11,1.70,(X,y,ZF),D if j else k,.012)
                box(.045,.99,.11,(X,0,ZF+1.62),D if j else k,.012)
            for y in(-.78,.78): box(.02,.30,.58,(x+.03*s,y,ZF+.74),g,.004)
            box(.30,.24,.16,(s*(CL/2+.10),0,ZF-.20),k,.02)
        def roof(a,b,seed,ja=0,jb=0):
            rs=np.random.RandomState(seed);n=max(4,int((b-a)*5));e0=rs.uniform(-.16,.10,13)*ja;e1=rs.uniform(-.10,.16,13)*jb
            grid(lambda u,v:((a+e0[int(v*12)])*(1-u)+(b+e1[int(v*12)])*u,(v-.5)*(CW+.10),ZW+(ZR-ZW)*math.sqrt(max(0,1-abs(2*v-1)**2.6))),n,13,R,.045,'roof')
            for q in np.arange(math.ceil((a+.12)/.6)*.6,b-.10,.6): tube([(q,(v-.5)*(CW+.11),ZW+.030+(ZR-ZW)*math.sqrt(max(0,1-abs(2*v-1)**2.6))) for v in np.linspace(.015,.985,17)],.020,R,6)
        if op and kind in(0,1): roof(-CL/2,op[0]+.1,1,0,1);roof(op[1]-.1,CL/2,2,1,0)
        else: roof(-CL/2,CL/2,3)
        for x in([-2.6,2.9] if op else [-2.4,.1,2.5]):
            if not guns: box(.62,.74,.12,(x,0,ZR-.03),R,.02)
    # 찌그러짐: 지붕이 내려앉고 벽이 배부르다
    d=((-2.2,.26),(2.7,.22),(2.3,.30),(.6,.34),(-1.9,.20))[kind]
    def cr(x,y,z):
        t=np.exp(-((x-d[0])/1.15)**2);u=max(0,(z-ZF)/(ZR-ZF));return(x+.05*math.sin(x*2.1+kind)*u,y+(.10*t*math.sin(math.pi*min(1,u*1.1)))*(1 if y>0 else -.5),z-d[1]*t*u**1.6-.03*math.sin(x*3+kind)*u)
    bend(body.objs,cr)
    if op: box(op[1]-op[0]+.1,.02,1.70,((op[0]+op[1])/2,-W+.10,ZF+.02),D,.0)
    if kind==0:      # 비상계단: 그을린 콘크리트 계단이 문턱 밖으로 쏟아졌다
        c=CONC('st0',(.17,.165,.160));rl=IRON('rl',(.20,.055,.045),.6)
        for i in range(7): box(1.55,.27,.20+.20*i,(1.25,W+.62-.27*i,.0 if i<3 else .02),c,.014)
        for x in(.50,2.0): tube([(x,W+.62,1.0),(x,W-.75,2.05)],.028,rl,9);[tube([(x,W+.62-.27*i,.2+.2*i),(x,W+.62-.27*i,1.0+.207*i)],.018,rl,7) for i in(0,2,4)]
        box(.40,.02,.17,(1.25,-W+.13,1.95),mat('exit',color=(.10,.42,.24),rough=.5,emit=(.12,.70,.36,.9)),.006)
    if kind==1:      # 끊어진 고가도로 상판: 휜 철근과 바랜 차선
        c=CONC('rd1',(.20,.20,.205));y_=C('lane',(.50,.46,.34),.9,noise=.5);rb=C('rb1',(.18,.085,.045),.85)
        with group() as g_:
            prism([(-1.05,-1.0),(1.10,-1.05),(1.16,.52),(.62,.92),(.10,.72),(-.44,1.02),(-1.10,.62)],.24,(0,0,0),c,.02);box(.12,.62,.012,(.05,-.55,.24),y_,.0);box(.12,.40,.012,(.05,.22,.24),y_,.0)
            for i,x in enumerate((-.85,-.50,-.12,.28,.62,.95)): tube([(x,.60,.12),(x+.02,.98+.05*(i%3),.10),(x+.05*(-1)**i,1.24+.06*(i%2),-.06+.12*(i%2))],.017,rb,6,5)
            for s in(-1.02,): box(.14,1.5,.36,(s,-.16,.22),c,.012)
        for o in g_.objs:o.matrix_world=Matrix.Translation((.12,-.30,1.42))@Matrix.Rotation(math.radians(-24),4,'X')@Matrix.Rotation(math.radians(7),4,'Y')@o.matrix_world
    if kind==2:      # 벙커 문과 쏟아진 눈
        s_=STEEL('bk',(.25,.27,.28),.5);sn=SNOW()
        prism([(-.86+0,0),(.86,0),(.86,1.30),(.60,1.62),(-.60,1.62),(-.86,1.30)],.14,(-.87,-.55,ZF+.02),s_,.02,axis='y')
        for a in range(6): t=a*math.pi/3;tube([(-.87,-.38,ZF+.86),(-.87+.30*math.cos(t),-.38,ZF+.86+.30*math.sin(t))],.022,IRON('wh2'),8)
        with group() as rg: tube([(.30*math.cos(t),0,.30*math.sin(t)) for t in np.linspace(0,6.283,25)],.028,IRON('wh2'),8)
        move(rg.objs,(-.87,-.38,ZF+.86))
        f=ell((-.87,.30,ZF-.05),(1.30,.85,.42)).u(ell((-.70,1.10,.18),(1.05,.62,.52)),.35).u(ell((-1.30,1.30,.02),(.70,.55,.26)),.25).u(ell((.05,1.22,.0),(.62,.50,.24)),.25).cut(rbox((0,0,-.5),(5,5,.5),.001))
        solid(f.disp(lambda p:.02*np.sin(p[:,0]*5+p[:,1]*3)),(-2.4,-.6,-.02),(.9,2.0,1.35),.03,sn,'spill',3)
        for i,x in enumerate(np.linspace(-2.15,.40,12)): q=.10+.16*((i*7)%5)/5;lathe([(.0,-q),(.020,-q*.4),(.030,0)],(x,W+.03,ZW-.02),mat('ice',color=(.52,.62,.68),rough=.2),8)
    if kind==3:      # 유리창 너머 군모 그림자(옅은 등빛 앞)
        pass
    if guns:
        for x,a in((-1.75,18),(1.55,-14)): move(grp(lambda:turret(.0)),(x,.0,ZR-.12),a)
def turret(base=.34):
    """무인 기관포탑: 둥근 받침, 네모난 몸, 두 줄 포신, 꺼진 조준 눈"""
    s=rusty(PAINT('tu',(.155,.160,.150)),.60,.68,3.5,3,amt=.7);k=IRON('tk2',(.05,.052,.058),.5);r=mat('teye',color=(.30,.02,.02),rough=.3,emit=(.9,.06,.03,.8))
    if base: [tube([(0,0,base+.05),(.42*math.cos(a),.42*math.sin(a),.02)],.035,k,8) for a in(.6,2.7,4.7)]
    z=base;lathe([(.0,z),(.30,z),(.32,z+.03),(.32,z+.10),(.22,z+.16),(.0,z+.16)],mat=k,seg=26)
    solid(rbox((0,-.02,z+.36),(.23,.29,.17),.05).cut(rbox((0,.30,z+.50),(.30,.12,.08),.02),.02),(-.3,-.4,z+.1),(.3,.4,z+.6),.014,s,'tb',2);box(.10,.36,.24,(-.29,-.03,z+.24),s,.02);box(.10,.36,.24,(.29,-.03,z+.24),s,.02)
    for x in(-.10,.10): tube([(x,.20,z+.33),(x,.92,z+.33)],.036,k,14);tube([(x,.84,z+.33),(x,.97,z+.33)],.052,k,14);tube([(x,.22,z+.33),(x,.42,z+.33)],.060,k,14)
    tube([(0,.24,z+.47),(0,.30,z+.47)],.045,r,14);tube([(.20,-.30,z+.30),(.26,-.42,z+.16),(.10,-.40,z+.04)],.018,k,7,6)
for i in range(4): J['re_car%d'%i]=((lambda i=i:grp(lambda:car(i))),{'slice':('x',[-4.0,-2.7,-1.35,0,1.35,2.7,4.0]),'samples':16})
def derailed():
    with group() as g: car(4,True)
    for o in g.objs:o.matrix_world=Matrix.Translation((0,0,.10))@Matrix.Rotation(math.radians(6.5),4,'X')@o.matrix_world
J['re_guncar']=(lambda:grp(derailed),{'slice':('x',[-4.0,-2.7,-1.35,0,1.35,2.7,4.0]),'samples':16})
face('re_turret_c',lambda:turret(),30)
