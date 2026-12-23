# R1620 공용 조형물 1: 문·빈 액자·상담실 가구·검은 뿌리. 앞면은 +y(왼쪽 아래)를 본다. rot=-90 이면 앞이 +x(오른쪽 아래).
from figs import *
from kit import _mesh
def grp(f,*a,**k):
    with group() as g: f(*a,**k)
    return g.objs
def W1(n='wd1',c=(.42,.27,.20),**k): return tm(n,'rosewood_veneer1',.55,color=c,rough=.5,bump=.15,noise=.35,nscale=7,grime=.6,edge=.25,**k)
def IRON(n='iron',c=(.075,.078,.088),r=.5): return mat(n,color=c,rough=r,metal=.45,noise=.45,nscale=12,grime=.5,edge=.35)
def BRASS(n='brass',c=(.62,.42,.18)): return mat(n,color=c,rough=.38,metal=.7,noise=.4,grime=.6)
def PAINT(n,c,**k): return mat(n,color=c,rough=k.pop('rough',.6),noise=k.pop('noise',.35),nscale=k.pop('nscale',6),grime=k.pop('grime',.6),edge=k.pop('edge',.35),**k)
def knob(x,y,z,m,r=.032): lathe([(0,0),(.014,0),(.012,.02),(r*.75,.03),(r,.05),(r*.8,.068),(0,.072)],(0,0,0),m,14);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((x,-y,z))@Matrix.Rotation(math.radians(90),4,'X')
def frame3(w,h,t,d,m,z=0,b=.012,sill=False):
    """문틀: 안쪽 w×h, 틀 두께 t, 깊이 d"""
    for s in(-1,1): box(t,d,h+.02,(s*(w/2+t/2),0,z),m,b)
    box(w+2*t+.06,d+.03,t,(0,0,z+h),m,b)
    if sill: box(w+2*t,d+.04,.05,(0,0,z),m,b)
def pane(w,h,x,z,y,m,d=.012): return box(w,d,h,(x,y,z),m,.002)
def door(kind,open_=0,seed=0):
    """문 한 짝(틀 포함). 원점 = 바닥 가운데"""
    H=2.05;W=.92
    if kind=='castle':     # 두 사람의 성: 두꺼운 널문 + 쇠띠
        m=tm('oak','medieval_wood',.8,color=(.50,.36,.26),rough=.8,bump=.5,noise=.4,grime=.6,edge=.3);s=tm('stone','medieval_blocks_02',.9,color=(.55,.53,.52),rough=.9,bump=.6,noise=.35,grime=.5);i=IRON()
        arc=[(-W/2,0),(W/2,0),(W/2,1.55)]+[(W/2*math.cos(a),1.55+.46*math.sin(a)) for a in np.linspace(0,math.pi,15)[1:-1]]+[(-W/2,1.55)]
        for k in range(5):
            x=-W/2+(k+.5)*W/5;box(W/5-.012,.07,1.52+.42*math.sqrt(max(0,1-(x/(W/2))**2)),(x,.02,.02),m,.012)
        for z in(.35,.95,1.52): box(W-.02,.03,.085,(0,.068,z),i,.006);[lathe([(0,0),(.022,0),(.016,.014),(0,.018)],(0,0,0),i,10) for _ in ()]
        for z in(.39,.99,1.56):
            for x in(-.36,-.18,0,.18,.36): solid(ell((x,.088,z),(.019,.012,.019)),(x-.03,.06,z-.03),(x+.03,.11,z+.03),.006,i,'nail',0)
        tube([(.30+.055*math.cos(a),.105,1.18+.055*math.sin(a)) for a in np.linspace(0,6.283,17)],.010,i,8)
        for s_ in(-1,1):
            for j in range(6): box(.24+(.05 if j%2 else 0),.26,.255,(s_*(W/2+.12),0,j*.262),s,.022)
        n=9
        for j in range(n):
            a0=math.pi*j/n;a1=math.pi*(j+1)/n;r0,r1=W/2+.0,W/2+.27;pts=[(r0*math.cos(a),1.56+r0*math.sin(a)) for a in np.linspace(a0+.01,a1-.01,4)]+[(r1*math.cos(a),1.56+r1*math.sin(a)) for a in np.linspace(a1-.008,a0+.008,4)];prism(pts,.26,(0,-.13,0),s,.02,axis='y')
        return
    if kind=='school':     # 밤의 출석부: 교실 미닫이 두 짝, 위는 유리
        m=PAINT('sch',(.40,.33,.24));d=PAINT('schd',(.26,.31,.27));g=mat('gls',color=(.32,.38,.40),rough=.25,noise=.35,nscale=3);frame3(1.36,H,.10,.16,m)
        for i,x in enumerate((-.34,.34)):
            y=.03 if i else -.03
            for a in(-.31,.31): box(.07,.045,H-.03,(x+a,y,.02),d,.006)
            for z,h in((.02,.12),(.92,.08),(H-.10,.09)): box(.62,.045,h,(x,y,z),d,.006)
            box(.56,.02,.80,(x,y,.13),d,.004);pane(.56,1.0,x,.99,y,g)
            for z in(1.32,1.64): box(.56,.03,.025,(x,y+.01,z),d,.003)
            box(.03,.03,.16,(x+(-.24 if i else .24),y+.028,.98),IRON(),.006)
        box(.44,.02,.13,(0,.09,H+.0),PAINT('plate',(.70,.68,.60)),.004);return
    if kind=='ward':       # 새빛병원: 흰 칠 문, 작은 창, 손잡이
        m=PAINT('wf',(.46,.50,.48));d=PAINT('wd',(.66,.67,.63));g=mat('gls2',color=(.30,.38,.40),rough=.2,noise=.3,nscale=3);frame3(W,H,.09,.17,m);box(W-.02,.055,H-.02,(0,.0,.01),d,.006);box(.30,.012,.52,(.14,.032,1.24),m,.006);pane(.24,.46,.14,1.27,.038,g)
        for z in(1.40,1.55,1.70):box(.24,.008,.006,(.14,.046,z),m,.0)
        box(W-.10,.012,.24,(0,.032,.06),IRON('kick',(.42,.43,.42)),.004);tube([(-.33,.05,.96),(-.33,.10,.96),(-.20,.10,.96)],.014,IRON('lever',(.50,.50,.48)),8);box(.16,.010,.09,(-.22,.034,1.58),PAINT('pl2',(.30,.42,.40)),.003);return
    if kind=='hotel':      # 새빛호텔: 짙은 판문, 놋 번호판
        m=W1('hw',(.30,.15,.11));b=BRASS();frame3(W,H,.10,.16,m);box(W-.02,.05,H-.02,(0,0,.01),m,.008)
        for z,h in((.16,.62),(.92,.96)):
            box(.66,.014,h,(0,.030,z),m,.012);box(.54,.022,h-.12,(0,.036,z+.06),m,.020)
        knob(.36,.045,.98,b);box(.20,.012,.13,(0,.060,1.62),b,.006);return
    if kind=='tavern':     # 경성 술집: 격자 유리 여닫이
        m=W1('tv',(.26,.14,.09));g=mat('amb',color=(.62,.40,.17),rough=.35,noise=.45,nscale=4,emit=(.9,.50,.16,.35));frame3(1.2,H,.09,.15,m)
        for s in(-1,1):
            x=s*.30
            for a in(-.265,.265): box(.06,.045,H-.02,(x+a,0,.01),m,.006)
            for z,h in((.01,.14),(.72,.07),(H-.08,.07)): box(.53,.045,h,(x,0,z),m,.006)
            box(.48,.018,.58,(x,0,.15),m,.004);pane(.47,1.18,x,.79,0,g)
            for z in np.linspace(1.08,1.72,3): box(.47,.028,.022,(x,.006,z),m,.002)
            for a in(-.085,.085): box(.022,.028,1.18,(x+a,.006,.79),m,.002)
            box(.026,.03,.20,(s*.055,.035,.92),BRASS(),.006)
        return
    if kind=='steel':      # 좁은 원룸 철문: 녹 슨 페인트, 번호 자물쇠
        m=tm('rust','rust_coarse_01',1.0,color=(.40,.42,.44),rough=.7,bump=.4,noise=.45,grime=.6,edge=.4);i=IRON();frame3(W,H,.08,.18,i);box(W-.02,.06,H-.02,(0,0,.01),m,.010)
        for z in(.55,1.35): box(W-.12,.018,.05,(0,.036,z),i,.006)
        box(.13,.045,.22,(.31,.045,.92),i,.010);[box(.022,.012,.022,(.29+.026*(k%3)-.006,.070,1.00+.03*(k//3)),PAINT('key',(.55,.62,.55)),.002) for k in range(9)];tube([(.31,.06,.90),(.31,.11,.90),(.18,.11,.90)],.015,i,8);box(.10,.014,.05,(0,.034,1.60),i,.004);return
    if kind=='rose':       # 장미의 집: 흰 문, 장미 새김, 검은 꿰맴
        m=PAINT('rw',(.62,.56,.50),noise=.45);r=PAINT('rr',(.34,.07,.09));gn=PAINT('rg',(.16,.20,.12));bk=mat('thr',color=(.02,.016,.018),rough=.6);frame3(W,H,.10,.16,m);box(W-.02,.05,H-.02,(0,0,.01),m,.008)
        for z,h in((.16,.70),(1.0,.88)): box(.64,.014,h,(0,.030,z),m,.012);box(.52,.022,h-.12,(0,.034,z+.06),m,.018)
        for x,z in((-.12,.36),(.10,.55),(-.05,1.25),(.13,1.45),(-.14,1.62)):
            solid(ell((x,.050,z),(.066,.016,.066)).u(ell((x+.004,.064,z+.006),(.042,.016,.042)),.004).u(ell((x+.002,.076,z+.004),(.020,.014,.020)),.003).cut(cap((x-.05,.075,z+.01),(x+.0,.075,z+.034),.004,.004),.004).cut(cap((x+.012,.08,z-.03),(x+.045,.070,z+.0),.004,.004),.004),(x-.09,.02,z-.09),(x+.09,.11,z+.09),.006,r,'ros',0);solid(ell((x+.075,.055,z-.05),(.045,.012,.020)),(x,.03,z-.1),(x+.14,.09,z),.008,gn,'lf',0)
        for z in np.arange(.14,1.95,.105): tube([(-.40,.032,z),(-.355,.044,z+.03)],.007,bk,5)
        knob(.36,.045,.98,BRASS());return
    if kind=='studio':     # 도겸의 작업실: 키 작은 나무문, 물감 손자국
        m=W1('st',(.52,.38,.26));frame3(.80,1.86,.08,.14,m)
        for k in range(4): box(.80/4-.008,.045,1.84,(-.40+(k+.5)*.2,0,.01),m,.006)
        for z in(.30,1.40): box(.76,.025,.12,(0,.034,z),m,.008)
        box(.05,.05,.05,(.30,.05,.95),IRON(),.012);tube([(.30,.08,.99),(.30,.12,.97),(.30,.12,.90),(.30,.08,.88)],.010,IRON(),8)
        for x,z,c in((-.18,1.05,(.10,.18,.38)),(-.10,1.10,(.55,.38,.08)),(-.24,.96,(.40,.09,.07)),(-.02,1.02,(.16,.28,.16))): solid(ell((x,.024,z),(.030,.006,.052)),(x-.05,.0,z-.07),(x+.05,.05,z+.07),.006,PAINT('p%f'%x,c,rough=.4,edge=0),'dab',0)
        return
    if kind=='kairo':      # 카이로 회랑: 돌틀 + 문 위 시계
        s=tm('kst','marble_01',1.2,color=(.52,.50,.47),rough=.7,bump=.2,noise=.4,grime=.55);b=BRASS();dk=PAINT('kd',(.10,.105,.13));box(W-.02,.06,H-.02,(0,-.01,.01),dk,.008)
        for s_ in(-1,1): box(.18,.24,H+.02,(s_*(W/2+.09),0,0),s,.018);box(.24,.28,.14,(s_*(W/2+.09),0,0),s,.018);box(.24,.28,.10,(s_*(W/2+.09),0,H-.06),s,.018)
        box(W+.50,.28,.14,(0,0,H+.04),s,.02);cyl(.27,.12,(0,.02,H+.44),s,36,axis='y');cyl(.225,.02,(0,.14,H+.44),mat('kf',color=(.72,.67,.56),rough=.5,noise=.3),36,axis='y');tube([(.24*math.cos(a),.150,H+.44+.24*math.sin(a)) for a in np.linspace(0,6.283,37)],.016,b,8)
        for k in range(12): a=k*math.pi/6;tube([(.17*math.sin(a),.165,H+.44+.17*math.cos(a)),(.205*math.sin(a),.165,H+.44+.205*math.cos(a))],.008,PAINT('kh',(.03,.03,.03)),5)
        for a,l in((5.9,.11),(5.75*0+1.1,.165)): tube([(0,.170,H+.44),(l*math.sin(a),.170,H+.44+l*math.cos(a))],.010,PAINT('kh2',(.03,.03,.03)),5)
        for x in(-.22,.22): box(.36,.016,.72,(x,.026,.20),dk,.012);box(.36,.016,.82,(x,.026,1.08),dk,.012)
        for s_ in(-1,1): tube([(s_*.05,.05,.92),(s_*.05,.09,.98),(s_*.05,.05,1.10)],.012,b,8)
        return
    if kind=='lift':       # 감정의 탑: 승강기 문 두 짝, 위에 층 표시판
        s=PAINT('lfw',(.40,.40,.41));d=mat('lfd',color=(.46,.48,.50),rough=.34,metal=.5,noise=.35,nscale=5,grime=.55,edge=.3);dk=PAINT('lfk',(.06,.06,.07));b=BRASS();frame3(1.16,H,.12,.18,s)
        for x in(-.29,.29):
            box(.572,.05,H-.02,(x,0,.01),d,.008)
            for z,h in((.12,.80),(1.02,.88)): box(.42,.014,h,(x,.028,z),d,.012)
        box(.016,.056,H-.02,(0,.0,.01),dk,.0);box(1.40,.03,.26,(0,.105,H+.13),dk,.01);box(1.40,.12,.32,(0,.03,H+.10),s,.012)
        for k in range(7): cyl(.030,.02,(-.48+k*.16,.115,H+.27),mat('lamp%d'%(k==5),color=(.75,.55,.22) if k==5 else (.16,.14,.12),rough=.4,emit=(1,.62,.22,1.4) if k==5 else None),16,axis='y')
        box(.10,.03,.22,(.68,.10,.98),b,.006)
        for z,c in((1.13,(.8,.2,.12)),(1.05,(.16,.14,.12))): cyl(.022,.014,(.68,.13,z),mat('bt%d'%int(z*100),color=c,rough=.4),14,axis='y')
        return
    if kind=='train':      # 끊어진 순환선: 전동차 문 두 짝, 둥근 유리창
        m=mat('trb',color=(.34,.40,.42),rough=.42,metal=.35,noise=.4,nscale=4,grime=.6,edge=.35);st=PAINT('trs',(.50,.38,.14));g=mat('gls5',color=(.10,.13,.15),rough=.15,noise=.3,nscale=3);rb=PAINT('trr',(.035,.035,.04));i=IRON('tri',(.42,.43,.43))
        frame3(1.24,H,.13,.20,m);box(1.56,.21,.12,(0,0,H+.13),m,.05)
        for s_ in(-1,1):
            x=s_*.31;box(.60,.05,H-.02,(x,0,.01),m,.010);solid(rbox((x,.030,1.36),(.19,.014,.34),.013),(x-.25,.0,.98),(x+.25,.06,1.74),.009,rb,'gsk',0);solid(rbox((x,.038,1.36),(.155,.012,.305),.011),(x-.25,.0,.98),(x+.25,.06,1.74),.009,g,'win',0);box(.60,.012,.11,(x,.026,.72),st,.002);box(.40,.012,.40,(x,.026,.16),m,.010);box(.020,.03,.20,(s_*.055,.036,.90),i,.004)
        box(.030,.058,H-.02,(0,0,.01),rb,.0);box(1.40,.10,.05,(0,.09,0),i,.008);return
    if kind=='plain':      # 뿌리에 묻힌 낡은 문: 아래쪽이 손때로 닳은 손잡이
        m=W1('pl',(.30,.21,.15));b=BRASS();frame3(W,H,.10,.12,m)
        for k in range(5): box(W/5-.008,.05,H-.02,(-W/2+(k+.5)*W/5,0,.01),m,.006)
        for z in(.35,1.55): box(W-.06,.02,.13,(0,.036,z),m,.008)
        box(.10,.014,.24,(.30,.030,.88),b,.008);knob(.30,.036,1.0,b,.048);return
    if kind=='dojo':       # 검은 도복의 대련장: 한지 미닫이
        m=W1('dj',(.24,.17,.12));p=mat('hanji',color=(.72,.66,.54),rough=.9,noise=.35,nscale=3,grime=.4);frame3(1.30,H,.09,.15,m)
        for i,x in enumerate((-.325,.325)):
            y=.025 if i else -.025
            for a in(-.30,.30): box(.05,.04,H-.02,(x+a,y,.01),m,.005)
            for z,h in((.01,.10),(.46,.05),(H-.07,.06)): box(.60,.04,h,(x,y,z),m,.005)
            box(.55,.014,.36,(x,y,.10),m,.004);pane(.55,1.50,x,.50,y-.006,p)
            for z in np.linspace(.78,1.78,5): box(.55,.022,.018,(x,y+.008,z),m,.002)
            for a in(-.14,0,.14): box(.018,.022,1.48,(x+a,y+.008,.51),m,.002)
        return
def leaned(kind,rot=0,lean=0,yaw=0,drop=0):
    """문이 바닥 앞뒤로 lean 도, 옆으로 yaw 도 기운다"""
    g=grp(door,kind);R=Matrix.Rotation(math.radians(lean),4,'X')@Matrix.Rotation(math.radians(yaw),4,'Y')
    for o in g:o.matrix_world=Matrix.Translation((0,0,-drop))@R@o.matrix_world
    return move(g,(0,0,0),rot)
def eframe(kind=0,inside=None):
    """벽에 거는 빈 액자. 원점 = 아래 가운데, 벽은 y=0, 앞 +y. inside: button|glass"""
    sz=[(.62,.80),(.90,.66),(.50,.62),(.74,.96),(1.05,.78),(.46,.46)][kind%6];w,h=sz;col=[(.40,.27,.12),(.16,.09,.065),(.34,.31,.27),(.44,.30,.13),(.12,.075,.06),(.30,.20,.12)][kind%6];m=PAINT('fr%d'%kind,col,rough=.45,noise=.4,edge=.5);bg=mat('void',color=(.045,.042,.050) if not inside else (.20,.20,.20),rough=.8,noise=.35,nscale=5);t=.075
    # 모서리를 45도로 맞춘 틀(겹친 면이 없게 한 덩이씩)
    def ring(W,H,T,z0,y0,d,b):
        o=[(-W/2,z0),(W/2,z0),(W/2,z0+H),(-W/2,z0+H)];i=[(-W/2+T,z0+T),(W/2-T,z0+T),(W/2-T,z0+H-T),(-W/2+T,z0+H-T)]
        for k in range(4): j=(k+1)%4;prism([o[k],o[j],i[j],i[k]],d,(0,y0,0),m,b,axis='y')
    ring(w,h,t,0,0,.055,.006);ring(w-t*.7,h-t*.7,t*.42,t*.35,.05,.03,.006)
    box(w-t*1.4,.012,h-t*1.4,(0,.012,t*.7),bg,.0)
    if kind%6 in(0,3):
        for sx in(-1,1):
            for z in(.03,h-.03): solid(ell((sx*(w/2-.03),.065,z),(.055,.032,.055)),(sx*(w/2-.03)-.08,.02,z-.08),(sx*(w/2-.03)+.08,.12,z+.08),.008,m,'orn',0)
    if inside=='button':   # 흰 가운 앞자락과 플라스틱 단추 하나
        c=M('coat',(.70,.70,.68),.9,noise=.25);grid(lambda u,v:(-(w/2-.085)+(w-.17)*u,.030+.018*math.sin(u*7+v*1.5),.085+(h-.17)*v),18,14,c,.004,'coat');tube([(.02,.055,.09),(.05,.058,h*.5),(.03,.055,h-.10)],.006,M('seam',(.42,.42,.42)),5,5)
        lathe([(0,0),(.052,0),(.055,.010),(.044,.016),(0,.012)],(0,0,0),mat('btn',color=(.86,.84,.78),rough=.25),20);o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((-.045,-.062,h*.50))@Matrix.Rotation(math.radians(90),4,'X')
        for a in range(4): tube([(-.045+.016*math.cos(a*1.57+.78),.082,h*.5+.016*math.sin(a*1.57+.78)),(-.045+.017*math.cos(a*1.57+.78),.084,h*.5+.017*math.sin(a*1.57+.78))],.006,M('hole',(.1,.1,.1)),6)
    if inside=='glass':    # 탁자에 물컵을 내려놓는 손끝(틀 안에서만)
        t_=M('tbl',(.30,.20,.14),.6);box(w-.14,.05,.13,(0,.035,.07),t_,.004);gl=mat('wg',color=(.62,.74,.78),rough=.1,noise=0);cyl(.080,.21,(-.10,.065,.195),gl,24,r2=.092);cyl(.070,.13,(-.10,.070,.205),mat('wa',color=(.40,.56,.64),rough=.1),24,r2=.080)
        sk=M('sk',(.66,.54,.47),.6,noise=.1,grime=.3)
        f=ell((.17,.055,.58),(.105,.030,.105))
        for k,(x0,z0,x1,z1,x2,z2) in enumerate(((.10,.60,-.02,.60,-.070,.47),(.11,.55,.02,.54,-.030,.43),(.12,.51,.05,.48,.000,.39),(.16,.49,.10,.44,.035,.365))): f=f.u(cap((x0,.062,z0),(x1,.085,z1),.024,.021),.010).u(cap((x1,.085,z1),(x2,.082,z2),.021,.015),.006)
        solid(f.u(cap((.17,.055,.60),(.33,.050,.705),.070,.066),.03).cut(rbox((.25,.05,1.0),(.6,.3,.295),.0)).cut(rbox((.75,.05,.5),(.30,.3,.6),.0)),(-.16,-.02,.32),(.47,.14,.74),.009,sk,'hand',1)
def armchair(c=(.17,.21,.20)):
    """상담실 안락의자, 앞 = +x"""
    f=mat('fab',color=c,rough=.95,noise=.5,nscale=9,grime=.6);w=W1('leg',(.36,.22,.15))
    solid(rbox((.02,0,.33),(.30,.30,.09),.05).u(rbox((.05,0,.43),(.26,.25,.055),.045),.01),(-.36,-.38,.2),(.4,.38,.55),.013,f,'seat')
    solid(rbox((-.29,0,.62),(.075,.33,.33),.06),(-.45,-.42,.25),(-.15,.42,1.0),.013,f,'back');o=bpy.context.scene.objects[-1]
    for s in(-1,1): solid(rbox((.0,s*.345,.46),(.30,.055,.15),.05),(-.36,s*.345-.09,.26),(.36,s*.345+.09,.66),.013,f,'arm')
    for x in(-.26,.26):
        for y in(-.30,.30): cyl(.026,.24,(x,y,0),w,12,r2=.032)
def rtable(r=.36,h=.52):
    w=W1('rt',(.44,.28,.19));lathe([(.22,0),(.23,.02),(.05,.06),(.035,.12),(.045,.30),(.035,h-.06),(.10,h-.035),(r-.02,h-.03),(r,h-.018),(r,h),(0,h)],(0,0,0),w,36)
def glass(at,s=1.0,full=.6):
    gl=mat('wglass',color=(.62,.74,.78),rough=.08,noise=0,alpha=.55);wa=mat('wat',color=(.40,.58,.66),rough=.05,alpha=.85)
    with group() as g: lathe([(0,.0),(.040,0),(.048,.13),(.044,.13),(.037,.008),(0,.008)],(0,0,0),gl,24);cyl(.037,.12*full,(0,0,.010),wa,24,r2=.037+.006*full)
    return move(g.objs,at,0,s)
def desk(w=1.5,d=.72):
    """의사 책상: 앞(환자 쪽) = +y"""
    m=W1('dk',(.40,.26,.18));h=.74;box(w,d,.045,(0,0,h),m,.012)
    for s in(-1,1): box(.40,d-.10,h,(s*(w/2-.24),0,0),m,.008)
    box(w-.12,.03,.46,(0,d/2-.10,h-.46),m,.006)
    for s in(-1,1): box(.30,.014,.56,(s*(w/2-.24),d/2-.045,.09),m,.012)
def record(at,rot=0):
    """펼친 환자 기록철"""
    p=M('pg',(.74,.70,.60),.95,noise=.25,nscale=5);c=M('cv',(.10,.13,.17),.7);ink=M('ink',(.08,.08,.12),.9,noise=0,grime=0)
    with group() as g:
        box(.52,.36,.014,(0,0,0),c,.004)
        for s in(-1,1):
            grid(lambda u,v:(s*(.008+.235*u),-.16+.32*v,.018+.030*math.sin(math.pi*min(1,u*1.05))**.7),12,3,p,.004,'page')
            for k in range(6): z=.049;tube([(s*.05,-.11+k*.042,z),(s*(.19 if k!=5 else .12),-.11+k*.042,z-.010)],.0032,ink,4)
    return move(g.objs,at,rot)
def lampdesk(at):
    b=BRASS();s=mat('shade',color=(.10,.24,.18),rough=.3,noise=.2,emit=(.4,.8,.5,.10));bl=mat('bulb',color=(.9,.8,.6),emit=(1,.78,.45,3.0))
    with group() as g: lathe([(0,0),(.09,0),(.095,.015),(.03,.03),(.014,.06),(.014,.34),(0,.34)],(0,0,0),b,20);solid(rbox((0,0,.36),(.17,.075,.045),.04).cut(rbox((0,0,.30),(.15,.055,.045),.03)),(-.2,-.1,.28),(.2,.1,.43),.009,s,'sh',1);cyl(.02,.22,(-.11,0,.325),bl,10,axis='x')
    return move(g.objs,at)
def root(pts,rad,m,seed=0,seg=26,ridge=.16,n=10):
    """굵은 뿌리 하나: 세로로 골이 파이고 옹이가 진 관. rad = 점마다 굵기"""
    rs=np.random.RandomState(seed);P=bez([tuple(p)+(r,) for p,r in zip(pts,rad)],n);N=len(P);v=[];f=[];prev=None;ph=rs.uniform(0,6.28,6);L=0;kn=[(rs.uniform(.12,.8),rs.uniform(0,6.28),rs.uniform(.10,.28)) for _ in range(4)]
    for i,q in enumerate(P):
        p=q[:3];R=max(q[3],.004);t=P[min(i+1,N-1)][:3]-P[max(i-1,0)][:3];t=t/max(np.linalg.norm(t),1e-9);u=np.array((0,0,1.)) if prev is None else prev;u=u-t*np.dot(u,t)
        if np.linalg.norm(u)<1e-4:u=np.array((1.,0,0))-t*t[0]
        u=u/np.linalg.norm(u);prev=u;w=np.cross(t,u);w0=i/(N-1);L+=0 if i==0 else np.linalg.norm(p-P[i-1][:3])
        for k in range(seg):
            a=2*math.pi*k/seg;tw=a+L*1.1
            g=.55*math.sin(5*tw+ph[0])+.35*math.sin(8*tw+ph[1]-L*1.7)+.30*math.sin(3*a+L*4.1+ph[2])+.22*math.sin(L*9+2*a+ph[3])
            g=math.copysign(abs(g)**.8,g);b=sum(h*math.exp(-((w0-c)/.045)**2-(math.atan2(math.sin(a-an),math.cos(a-an))/.8)**2) for c,an,h in kn)
            rr=R*(1+ridge*g+b);v.append(tuple(p+u*math.cos(a)*rr+w*math.sin(a)*rr))
    for i in range(N-1):
        for k in range(seg): j=(k+1)%seg;f.append((i*seg+k,i*seg+j,(i+1)*seg+j,(i+1)*seg+k))
    f.append(tuple(range(seg-1,-1,-1)));f.append(tuple((N-1)*seg+k for k in range(seg)));return _mesh('root',v,f,m,True)
def BARK(): return tm('bark','bark_brown_02',.55,color=(.24,.165,.155),rough=.85,bump=.9,noise=.45,nscale=5,grime=.75,edge=.25)
def wallroot(x0,top,base,out,r,m,seed,dx=0,side=0):
    """벽을 타고 내려와 바닥으로 기는 뿌리: 위도 아래도 가늘어진다(잘린 단면이 없다)"""
    rs=np.random.RandomState(seed);j=lambda a:rs.uniform(-a,a)
    P=[(x0+dx*.9+j(.10),.015,top),(x0+dx*.55+j(.12),.045,top*.66),(x0+dx*.2+j(.06),.085,top*.34),(x0,.16,base),(x0+side*.35+j(.05),.16+out*.36,.10),(x0+side*.75+j(.08),.16+out*.70,.045),(x0+side*1.2,.16+out,.004)]
    root(P,[.012,r*.42,r*.78,r,r*.78,r*.44,.006],m,seed)
    q=P[4];s=1 if rs.rand()>.5 else -1;root([q,(q[0]+s*.16,q[1]+.12,.06),(q[0]+s*.34,q[1]+.30,.03),(q[0]+s*.44,q[1]+.52,.004)],[r*.5,r*.40,r*.24,.005],m,seed+50)
    q=P[1];s=-s;root([q,(q[0]+s*.12,.03,q[2]+.16),(q[0]+s*.26,.022,q[2]+.26),(q[0]+s*.36,.012,q[2]+.44)],[r*.34,r*.26,r*.16,.005],m,seed+90)
def roots(kind=0):
    """벽 틈에서 내려와 바닥을 움켜쥔 검은 나무뿌리(앞 = +y)"""
    m=BARK();rs=np.random.RandomState(kind+3);n=(4,5,3)[kind%3]
    for k in range(n): x=(k-(n-1)/2)*.42+rs.uniform(-.06,.06);wallroot(x,rs.uniform(1.3,2.3),.16,rs.uniform(.8,1.35),rs.uniform(.085,.125),m,kind*17+k,rs.uniform(-.5,.5),rs.uniform(-.35,.35))
def rootdoor():
    """뿌리 틈새에 숨은 작은 나무문과 닳은 손잡이"""
    d=grp(door,'plain');move(d,(0,.02,0));m=BARK()
    for k,(x,t,o,r,dx,sd) in enumerate(((-.62,2.5,1.0,.15,.25,-.35),(-.86,1.9,.8,.11,-.35,-.6),(.62,2.6,1.05,.15,-.30,.30),(.90,2.0,.75,.12,.25,.65),(-.40,2.75,.55,.10,.62,-.1),(.42,2.35,.6,.09,.55,.15))): wallroot(x,t,.18,o,r,m,40+k,dx,sd)
    root([(-1.05,.05,2.02),(-.62,.17,2.24),(-.20,.20,2.16),(.24,.20,2.30),(.62,.17,2.14),(1.10,.05,2.02)],[.008,.048,.066,.060,.046,.006],m,77)
    root([(-.86,.10,.40),(-.52,.20,.78),(-.16,.17,.70),(.14,.15,.46)],[.02,.050,.038,.005],m,78)
def opendoor():
    """활짝 열린 문: 문틀 안은 깊은 어둠, 문짝은 앞으로 젖혀졌다"""
    W=1.0;H=2.12;m=PAINT('odf',(.62,.60,.55),noise=.4);d=PAINT('odd',(.60,.60,.56),noise=.4);frame3(W,H,.10,.18,m)
    box(W,.012,H,(0,-.075,0),mat('abyss',color=(.006,.007,.012),rough=1,emit=(.05,.07,.16,.10)),0)
    with group() as g:
        box(W-.02,.05,H-.02,(W/2,0,.01),d,.006)
        for z,h in((.16,.70),(1.0,.92)): box(.68,.014,h,(W/2,.030,z),d,.012);box(.56,.022,h-.12,(W/2,.034,z+.06),d,.018);box(.68,.014,h,(W/2,-.030,z),d,.012);box(.56,.022,h-.12,(W/2,-.034,z+.06),d,.018)
        knob(W-.10,.045,.98,BRASS());knob(W-.10,-.11,.98,BRASS())
    move(g.objs,(-W/2+.01,.09,0),98)
def floorlamp(on=True):
    """상담실 스탠드 등: 천 갓 + 놋대"""
    b=BRASS();s=mat('fshade',color=(.62,.50,.34),rough=.9,noise=.2,nscale=8,emit=(1,.72,.40,.75 if on else .02));lathe([(0,0),(.17,0),(.175,.018),(.05,.035),(.018,.05),(.016,1.28),(0,1.28)],(0,0,0),b,24);lathe([(.205,1.16),(.215,1.16),(.145,1.50),(.135,1.50),(.205,1.16)],(0,0,0),s,28);tube([(0,0,1.20),(0,0,1.53)],.010,b,8);lathe([(0,0),(.03,.0),(.02,.03),(0,.045)],(0,0,1.50),b,12)
def roselamp():
    """장미의 집 스탠드 등: 장미빛 천 갓에 술 장식, 휘어진 놋대"""
    b=BRASS();s=mat('rshade',color=(.56,.20,.20),rough=.9,noise=.2,nscale=8,emit=(1,.42,.26,.55));lathe([(0,0),(.19,0),(.195,.022),(.10,.05),(.03,.075),(.022,.12),(.030,.16),(.018,.22),(.016,1.22),(0,1.22)],(0,0,0),b,26)
    lathe([(.255,1.10),(.262,1.10),(.225,1.24),(.150,1.40),(.085,1.47),(.080,1.47),(.145,1.395),(.218,1.235),(.255,1.10)],(0,0,0),s,34)
    f=mat('fringe',color=(.62,.40,.24),rough=.9)
    for k in range(26): a=k*2*math.pi/26;tube([(.258*math.cos(a),.258*math.sin(a),1.105),(.258*math.cos(a),.258*math.sin(a),1.045)],.010,f,5)
    lathe([(0,0),(.03,.0),(.024,.03),(.034,.05),(0,.075)],(0,0,1.465),b,14)
