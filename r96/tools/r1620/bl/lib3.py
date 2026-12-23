# R1620 공용 조형물 3: 보물상자(닫힘·열림), 벽지를 뚫고 들어간 리본 자리. 앞 = +y
from lib2 import *
def chest(open_=False):
    """쇠띠를 두른 낡은 궤: 널판 몸통 + 둥근 뚜껑. 열리면 붉은 안감과 옅은 빛이 보인다"""
    W=.98;D=.62;h=.40;w=tm('chw','medieval_wood',.62,color=(.44,.29,.20),rough=.75,bump=.45,noise=.4,grime=.6,edge=.35);i=IRON('chi',(.10,.10,.115),.48);b=BRASS('chb',(.60,.42,.20));dk=C('chd',(.05,.03,.025))
    t=.05
    # 몸통: 앞·뒤·옆 널판(속은 비어 있다)
    for y in(-D/2+t/2,D/2-t/2):
        for k in range(2): box(W,t,h/2-.004,(0,y,.04+k*h/2),w,.010)
    for x in(-W/2+t/2,W/2-t/2):
        for k in range(2): box(t,D-2*t,h/2-.004,(x,0,.04+k*h/2),w,.010)
    box(W+.04,D+.04,.05,(0,0,0),w,.012);box(W-2*t,D-2*t,.02,(0,0,.06),dk,.0)
    # 쇠띠: 앞면 세 줄, 모서리 쇠붙이
    for x in(-.34,.34): box(.075,.020,h+.02,(x,D/2+.006,.035),i,.006);box(.075,.020,h+.02,(x,-D/2-.006,.035),i,.006)
    for sx in(-1,1):
        for sy in(-1,1): box(.10,.016,h+.01,(sx*(W/2-.05),sy*(D/2+.006),.038),i,.005);box(.016,.10,h+.01,(sx*(W/2+.006),sy*(D/2-.05),.038),i,.005)
    for x in(-.34,.34):
        for z in(.12,.34): solid(ell((x,D/2+.020,z),(.016,.010,.016)),(x-.03,D/2,z-.03),(x+.03,D/2+.04,z+.03),.005,b,'nail',0)
    # 뚜껑: 반원통 널판 + 쇠띠
    with group() as g:
        R=D/2+.012;n=7
        for k in range(n):
            a0=math.pi*k/n+.012;a1=math.pi*(k+1)/n-.012;P=[(R*math.cos(a),.80*R*math.sin(a)) for a in np.linspace(a0,a1,4)]+[((R-.045)*math.cos(a),.80*(R-.045)*math.sin(a)) for a in np.linspace(a1,a0,4)]
            prism(P,W+.012,(-W/2-.006,0,0),w,.006,axis='x')
        for sx in(-1,1): prism([(R*.97*math.cos(a),.80*R*.97*math.sin(a)) for a in np.linspace(0,math.pi,17)],.035,(sx*(W/2-.018)-.0175,0,0),w,.006,axis='x')
        for x in(-.34,.34,-W/2+.03,W/2-.03):
            P=[((R+.014)*math.cos(a),.80*(R+.014)*math.sin(a)) for a in np.linspace(0,math.pi,17)]+[((R-.002)*math.cos(a),.80*(R-.002)*math.sin(a)) for a in np.linspace(math.pi,0,17)];prism(P,.075 if abs(x)<.4 else .055,(x-(.0375 if abs(x)<.4 else .0275),0,0),i,.004,axis='x')
        if open_: prism([((R-.05)*math.cos(a),.80*(R-.05)*math.sin(a)) for a in np.linspace(0,math.pi,17)],W-.09,(-W/2+.045,0,-.004),C('lin',(.105,.014,.024),.92,nscale=14),.0,axis='x')
        box(W+.03,.022,.035,(0,D/2+.004,-.002),i,.005);box(.13,.030,.11,(0,D/2+.012,-.07),b,.008)       # 걸쇠
    if open_:
        P=Matrix.Translation((0,D/2-.0,h+.05))@Matrix.Rotation(math.radians(-104),4,'X')@Matrix.Translation((0,-D/2,0))      # 뒤(-y_g = +Y) 경첩을 축으로 젖힌다
        for o in g.objs:o.matrix_world=P@o.matrix_world
        lin=C('lin2',(.13,.017,.028),.92,nscale=14);solid(rbox((0,0,.245),(W/2-.055,D/2-.055,.05),.04).disp(lambda p:.010*np.sin(p[:,0]*31+3*np.sin(p[:,1]*7))+.006*np.sin(p[:,1]*23)),(-W/2,-D/2,.2),(W/2,D/2,.42),.014,lin,'lining',1)
        import bpy;L=bpy.data.lights.new('in','POINT');L.energy=2.6;L.color=(1,.62,.30);L.shadow_soft_size=.12;o=bpy.data.objects.new('in',L);o.location=(0,.04,.60);bpy.context.scene.collection.objects.link(o)   # 안에서 새는 옅은 등빛
    else:
        for o in g.objs:o.matrix_world=Matrix.Translation((0,0,h+.05))@o.matrix_world
    box(.17,.026,.17,(0,D/2+.012,h-.13),b,.008);cyl(.022,.012,(0,D/2+.034,h-.045),dk,14,axis='y');box(.014,.012,.05,(0,D/2+.034,h-.10),dk,.0)   # 자물쇠
    for sx in(-1,1): tube([(sx*(W/2+.02),-.11,.27),(sx*(W/2+.06),-.09,.22),(sx*(W/2+.06),.09,.22),(sx*(W/2+.02),.11,.27)],.014,i,8,6)
def slit():
    """꿰맨 벽지가 벌어진 틈. 리본이 이 속으로 들어간다. 원점 = 틈 아래 끝, 벽 y=0"""
    dk=C('sld',(.012,.008,.010),1,noise=0,grime=0);th=mat('slt',color=(.020,.016,.018),rough=.7);pp=C('slp',(.27,.215,.20),.95,nscale=10)
    H=.62;f=lambda t:.074*math.sin(math.pi*t)**.8*(1+.10*math.sin(8*t))
    hl=C('slh',(.105,.080,.078),1,noise=.2,grime=0);hs=[(f(t)*1.75+.016,H*(1.10*t-.05)) for t in np.linspace(0,1,19)];prism(hs+[(-x,z) for x,z in hs[::-1][1:-1]],.004,(0,.001,0),hl,.0,axis='y')   # 틈 둘레의 짧은 그늘
    lens=[(f(t),H*t) for t in np.linspace(0,1,19)];prism(lens+[(-x,z) for x,z in lens[::-1][1:-1]],.010,(0,.002,0),dk,.0,axis='y')
    for s in(-1,1):   # 말려 일어난 벽지 가장자리(고르게)
        P=[(s*(f(t)+.012),.012+.020*math.sin(math.pi*t),H*t) for t in np.linspace(.03,.97,14)];tube(P,.013,pp,8,3,r_end=.013)
    for z in(.034,.095,H-.095,H-.034): tube([(-.062,.020,z-.010),(0,.034,z),(.062,.020,z+.010)],.0075,th,6,3)
def pendant():
    """식탁 위 천장에서 내려온 장미빛 갓 등. 원점 = 갓 아래 끝"""
    b=BRASS();s=mat('pshade',color=(.50,.17,.17),rough=.9,noise=.22,nscale=8,emit=(1,.40,.22,.42));w=GLOW('pb',(1.0,.74,.44),.9);bk=mat('pcord',color=(.018,.014,.016),rough=.6)
    lathe([(.335,.055),(.345,.055),(.330,.120),(.268,.225),(.165,.315),(.090,.350),(.084,.342),(.158,.306),(.258,.216),(.320,.116),(.335,.055)],(0,0,0),s,40)
    f=mat('pfr',color=(.60,.39,.23),rough=.9)
    for k in range(34): a=k*2*math.pi/34;tube([(.340*math.cos(a),.340*math.sin(a),.060),(.340*math.cos(a),.340*math.sin(a),-.004)],.011,f,5)
    ring(.338,.060,.010,b,n=48);solid(ell((0,0,.045),(.10,.10,.075)),(-.13,-.13,-.05),(.13,.13,.14),.010,w,'bulb',1)
    lathe([(0,0),(.098,0),(.100,.018),(.060,.040),(.030,.075),(.022,.110),(.030,.125),(0,.135)],(0,0,.340),b,24)
    tube([(0,0,.46),(.004,0,1.2),(0,0,2.1)],.0085,bk,6,4)
