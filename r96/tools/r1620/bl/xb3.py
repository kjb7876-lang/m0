# 역행 광장·길 조형물 셋째 묶음: R-05 광장 '승전 행진 한복판에 처박힌 기관차'
from xb1 import *
from xb2 import STN
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
RED_=lambda n='rd',c=(.30,.045,.040):C(n,c,.9,noise=.25,nscale=9,edge=.35)
def wreck():
    """탈선한 기관차: 바깥쪽 바퀴가 들린 채 기울어 멈췄다. 코 앞에 갈려 올라온 돌바닥, 휘감긴 레일, 외눈 등은 아직 켜져 있다"""
    with group() as g: loco()
    M=Matrix.Translation((.80,0,-.10))@Matrix.Rotation(math.radians(13),4,'Y')@Matrix.Rotation(math.radians(-3.5),4,'X')@Matrix.Translation((-.80,0,0))
    for o in g.objs:o.matrix_world=M@o.matrix_world
    r=np.random.RandomState(11);s=[STN('gs%d'%q,c) for q,c in enumerate(((.19,.185,.18),(.14,.135,.135),(.235,.225,.21)))];d=C('gd',(.085,.070,.058),.98,noise=.6,nscale=5,grime=.6)
    solid(ell((.05,2.25,.0),(1.75,.75,.52)).u(ell((-1.45,.9,.0),(.55,1.6,.30)),.3).disp(lambda p:.05*np.sin(p[:,0]*7+p[:,1]*5)+.03*np.sin(p[:,1]*17)).cut(F(lambda p:p[:,2])),(-2.3,-1.0,-.02),(2.1,3.3,.75),.045,d,'dirt',2)
    for i in range(34):
        a=r.uniform(-.15,1.15)*math.pi;R=r.uniform(.75,1.12);x,y=.05+1.75*R*math.cos(a),2.25+.75*R*math.sin(a);h=max(.02,.50*(1.05-R)+.02);w=r.uniform(.22,.44);box(w,r.uniform(.20,.34),r.uniform(.10,.17),(x,y,h),s[r.randint(3)],.025,rot=r.uniform(0,90),tilt=(r.uniform(-34,34),r.uniform(-34,34)))
    for i in range(12): y=r.uniform(-1.6,1.8);x=-1.35-r.uniform(0,.55);box(r.uniform(.2,.36),r.uniform(.18,.3),r.uniform(.09,.15),(x,y,.03),s[r.randint(3)],.025,rot=r.uniform(0,90),tilt=(r.uniform(-24,24),r.uniform(-24,24)))
    k=RST('rr',(.17,.095,.062));tube([(-1.1,-2.5,.10),(-1.25,-1.2,.16),(-1.35,.4,.20),(-1.25,1.9,.55),(-.75,2.7,1.10),(-.35,2.75,1.35)],.062,k,8,10,flat=(.055,.085))
    # 앞머리에 감긴 승전 천: 찢긴 붉은 띠와 흰 띠
    for j,(x0,m) in enumerate(((-1.0,RED_()),(-.80,WHT_()),(-.60,RED_()))): grid(lambda u,v,x0=x0:(x0+.19*u+.85*v,1.98+.05*math.sin(v*9),1.42-.20*v-.12*math.sin(v*3.14)+.0*u),3,14,m,.012,'sash')
WHT_=lambda n='sw',c=(.50,.485,.44):C(n,c,.95,noise=.2)
def bassdrum():
    """버려진 큰북: 가죽이 찢겨 속이 어둡다. 붉은 테, 끊긴 조임줄, 굴러 떨어진 북채"""
    r_=RED_('br');w=WHT_('bw',(.56,.52,.44));b=C('bs',(.115,.155,.215),.8,noise=.2);k=BLK();R=.62;D=.52
    with group() as g:
        vcyl(R,D,(0,-D/2,R+.03),b,seg=44);vcyl(R-.02,.02,(0,D/2-.015,R+.03),w,seg=44);[tube([((R+.02)*math.cos(a),y,R+.03+(R+.02)*math.sin(a)) for a in np.linspace(0,6.283,45)],.045,r_,8) for y in(-D/2,D/2)]
        P=[(.30,.02),(.10,.16),(.02,.38),(-.14,.12),(-.40,.18),(-.20,-.05),(-.30,-.30),(-.02,-.14),(.18,-.34),(.14,-.06)];prism([(x,R+.03+z) for x,z in P],.012,(0,D/2+.004,0),k,.0,axis='y')
        for j in range(12):
            a=j*.5236;a2=a+.26
            if j not in(3,8): tube([((R+.03)*math.cos(a),D/2,R+.03+(R+.03)*math.sin(a)),((R+.03)*math.cos(a2),-D/2,R+.03+(R+.03)*math.sin(a2))],.012,w,6)
    [solid(cap((.16+.07*q,.42+.13*q,.05),(.66+.07*q,.60+.10*q,.05),.022).u(ell((.16+.07*q,.42+.13*q,.075),(.085,.085,.075)),.01),(.0,.25,-.01),(.9,.85,.17),.010,(TIM('bt',(.26,.17,.10))),'st',1) for q in(0,1)]
def horn():
    """길에 떨어진 큰 나팔: 우그러진 놋쇠 나팔꽃"""
    b=BRASS('hb',(.55,.38,.13));k=C('hk',(.05,.030,.015),.9);P=[(.0,.0,.14),(.42,.10,.13),(.62,.34,.13),(.50,.60,.14),(.18,.66,.15),(-.16,.52,.17),(-.20,.22,.20),(.02,.06,.26),(.34,.18,.29)];tube(P,.062,b,10,8);tube([(.0,.0,.14),(-.30,-.10,.18),(-.52,-.16,.26)],.085,b,12,6)
    with group() as g: lathe([(.085,0),(.10,.12),(.15,.26),(.26,.38),(.42,.45),(.43,.47),(.40,.462),(.24,.37),(.13,.25),(.08,.12)],(0,0,0),b,34);lathe([(0,.14),(.10,.16)],(0,0,0),k,20)
    M=Matrix.Translation((-.50,.155,.25))@Matrix.Rotation(math.radians(-104),4,'Y')@Matrix.Rotation(math.radians(8),4,'X')
    for o in g.objs:o.matrix_world=M@o.matrix_world
    [cyl(.030,.16,(.16+.11*j,.34,.13),b,12) for j in range(3)];[cyl(.040,.02,(.16+.11*j,.34,.29),WHT_('hp',(.5,.47,.38)),12) for j in range(3)]
def flagpole():
    """기운 깃대: 찢긴 승전 깃발이 축 늘어졌다"""
    s=STN('fs',(.20,.195,.19));p=BRASS('fp',(.34,.25,.11));r=RED_('fr');w=WHT_('fw');lathe([(.34,0),(.36,.07),(.24,.14),(.10,.20),(.08,.24)],(0,0,0),s,24);T=(.20,-.10,2.95);tube([(0,0,.16),T],.030,p,10);solid(ell((T[0]+.005,T[1],3.02),(.055,.055,.085)),(.08,-.2,2.9),(.33,0,3.13),.010,p,'tip',1);tube([(-.10,.36,2.74),(.24,-.16,2.80),(.50,-.60,2.84)],.016,p,7,2)
    for j,(m,a0,a1) in enumerate(((r,0,.36),(w,.36,.62),(r,.62,1.0))):
        grid(lambda u,v,a0=a0,a1=a1:((lambda q:(-.08+.56*q,.34-.90*q+.07*math.sin(q*13)*(.3+v),2.72+.08*q-v*(1.30+.28*math.sin(q*9+1)-.34*(q>.7)+.10*math.sin(q*31))))(a0+(a1-a0)*u)),7,14,m,.013,'fl')
def stand():
    """빈 사열대: 세 단 마루에 붉고 흰 천을 둘렀고, 한쪽 천은 뜯겨 흘렀다. 높은 사람의 의자만 쓰러져 있다"""
    w=TIM('tw',(.185,.125,.085));r=RED_('tr');c=WHT_('tw2');g=BRASS('tg');W=2.9
    for j in range(3):
        z=.34*(j+1);y=.62-.48*j;box(W,.50,.06,(0,y,z-.06),w,.01);box(W-.06,.05,z-.06,(0,y+.20,0),TIM('tw3',(.13,.09,.065)),.0);[box(W/8-.012,.012,.28,(-W/2+W/16+j2*W/8,y+.232,z-.36),TIM('tw4',(.155,.105,.075)),.004) for j2 in range(8)]
    [box(.09,.09,1.90,(q*(W/2-.05),-.52,0),w,.01) for q in(-1,1)];box(W,.07,.10,(0,-.52,1.84),w,.01)
    for j in range(6):                                                 # 둘러친 천: 반달 주름
        x=-W/2+.24+.484*j
        if j==4: grid(lambda u,v:(x-.22+.30*u+.10*v,-.44+.02*math.sin(u*9),1.88-1.15*v),6,12,r,.012,'rip');continue
        for k,(m,R) in enumerate(((r,.40),(c,.28),(r,.16))): prism([(x-.24,1.90)]+[(x+.24*math.cos(t),1.90-R*math.sin(t)) for t in np.linspace(math.pi,0,13)]+[(x+.24,1.90)],.012,(0,-.475+.012*k,0),m,.0,axis='y')
    with group() as h: box(.46,.44,.05,(0,0,.42),r,.02);[tube([(x,y,0),(x,y,.42)],.022,g,7) for x in(-.19,.19) for y in(-.18,.18)];box(.46,.05,.60,(0,-.21,.46),r,.02)
    M=Matrix.Translation((.55,.18,1.24))@Matrix.Rotation(math.radians(24),4,'Z')@Matrix.Rotation(math.radians(-88),4,'X')@Matrix.Translation((0,0,-.0))
    for o in h.objs:o.matrix_world=M@o.matrix_world
one('xb_wreck',wreck,-62,1.28,samples=18);one('xb_bassdrum0',bassdrum,-20);one('xb_bassdrum1',bassdrum,-74);one('xb_horn',horn,-30);one('xb_flagpole',flagpole,-10);one('xb_flagpoleb',flagpole,-70);both('xb_stand',stand)
