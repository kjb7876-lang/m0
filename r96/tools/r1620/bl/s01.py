# S-01 꿰맨 장미의 집: 긴 식탁 한 벌(식탁·의자·앉은 주민·시종 인형·천장 시계·찬장)
from figs import *
WOOD=(.16,.085,.055)
def wood(name='wood',c=(.42,.27,.20),scale=.55,rough=.45,rot=(0,0,0),**k): return tm(name,'rosewood_veneer1',scale,color=c,rough=rough,bump=.15,rot=rot,noise=.35,nscale=7,grime=.65,edge=.25,**k)
def velvet(c=(.26,.075,.095)): return mat('velvet',color=c,rough=.95,noise=.5,nscale=11,grime=.6)
def ribbon(): return mat('ribbon',color=(.018,.015,.018),rough=.45,noise=.15)
def chair(rib=True,seed=0):
    """등받이 높은 의자, 앞 = +x, 앉는 면 .46"""
    with group() as g:
        w=wood();v=velvet();r=ribbon()
        solid(rbox((.0,0,.435),(.225,.225,.040),.03).u(ell((0,0,.462),(.20,.20,.028)),.02),(-.27,-.27,.36),(.27,.27,.52),.010,v,'seat')
        box(.45,.45,.045,(0,0,.375),w,.012)
        for s in(-1,1):
            lathe([(.012,0),(.017,.02),(.013,.05),(.020,.12),(.024,.20),(.016,.215),(.026,.24),(.027,.375)],(.195,s*.19,0),w,14)
            tube([(-.265,s*.185,0),(-.225,s*.185,.20),(-.205,s*.185,.40),(-.225,s*.185,.70),(-.262,s*.165,.98)],.019,w,8,6,r_end=.016)
        # 등받이: 둥근 틀 + 벨벳
        top=[(-.262-.02*math.sin(math.pi*t),.165-.33*t,.98+.075*math.sin(math.pi*t)) for t in np.linspace(0,1,13)];tube(top,.021,w,8);tube([(-.214,.185,.565),(-.214,-.185,.565)],.017,w,8)
        solid(ell((-.050,0,0),(.026,.165,.235)),(-.1,-.2,-.26),(0,.2,.26),.010,v,'back');o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((-.186,0,.785))@Matrix.Rotation(math.radians(-8.5),4,'Y')
        if rib:   # 등받이에 묶인 검은 리본(매듭 + 늘어진 끈)
            z=.80;x=-.285
            for s in(-1,1):
                grid(lambda u,q:(x-.012-.030*math.sin(math.pi*u),s*(.012+.125*u),z+(q-.5)*(.020+.085*math.sin(math.pi*min(1,u*1.05)))+.018*u),12,5,r,.012,'bow')
                # 짧은 꼬리만 늘어지고, 긴 끈은 게임에서 벽까지 팽팽히 당겨진다(엔진 ribbon)
                tube([(x-.012,s*.012,z),(x-.034,s*.040,z-.075),(x-.030,s*.066,z-.150),(x-.040,s*.074,z-.215)],.01,r,6,6,flat=(.040,.008),up=(1,0,0))
            solid(ell((x-.016,0,z),(.022,.026,.028)),(x-.06,-.05,z-.05),(x+.03,.05,z+.05),.006,r,'knot',1)
            tube([(-.235,.18,.80),(-.285,.06,.80),(x-.01,0,.80),(-.285,-.06,.80),(-.235,-.18,.80)],.01,r,6,4,flat=(.05,.008),up=(1,0,0))
    return g.objs
def cup(at,s=1.75,tint=(.80,.76,.70),rot=0,lip=False):
    p=mat('porcelain',color=tint,rough=.22,noise=.12,nscale=4,grime=.45);r=mat('rosepaint',color=(.42,.13,.15),rough=.4,noise=.2)
    with group() as g:
        lathe([(.0,.004),(.030,.004),(.055,.010),(.076,.018),(.078,.021),(.055,.014),(.030,.010),(0,.010)],(0,0,0),p,28)
        lathe([(.016,.010),(.018,.014),(.030,.024),(.041,.045),(.044,.064),(.0415,.064),(.038,.046),(.026,.026),(.0,.022)],(0,0,0),p,24)
        tube([(.042,0,.055),(.062,0,.056),(.066,0,.040),(.052,0,.028),(.036,0,.030)],.0045,p,6,5);tube([(.0445*math.cos(a),.0445*math.sin(a),.0615) for a in np.linspace(0,6.283,29)],.0022,r,5)
    return move(g.objs,at,rot,s)
def teapot(at,s=1.0,rot=0):
    p=mat('porcelain2',color=(.78,.74,.68),rough=.22,noise=.15,nscale=4,grime=.5);r=mat('rosepaint2',color=(.42,.13,.15),rough=.4,noise=.2);g_=mat('leafpaint',color=(.14,.20,.13),rough=.5)
    with group() as g:
        lathe([(.0,0),(.075,0),(.080,.010),(.070,.022),(.105,.060),(.135,.115),(.130,.165),(.098,.205),(.070,.215),(.074,.222),(.060,.236),(.030,.252),(.012,.258),(.020,.272),(.018,.288),(0,.294)],(0,0,0),p,32)
        tube([(.120,0,.090),(.175,0,.105),(.200,0,.155),(.235,0,.205)],.026,p,10,5,r_end=.013)
        tube([(-.118,0,.175),(-.185,0,.190),(-.205,0,.130),(-.170,0,.075),(-.112,0,.085)],.0105,p,8,5)
        for k in range(5):
            a=k*1.2566+.3;solid(ell((.128*math.cos(a),.128*math.sin(a),.125),(.022,.022,.020)),(-.17,-.17,.09),(.17,.17,.16),.008,r,'rose',0)
            solid(ell((.129*math.cos(a+.35),.129*math.sin(a+.35),.115),(.014,.014,.010)),(-.17,-.17,.09),(.17,.17,.16),.008,g_,'leaf',0)
    return move(g.objs,at,rot,s)
def rosehead(c,d,m,m2,R=.062,seed=0):
    """겹꽃잎 장미 한 송이. c = 가운데, d = 꽃이 보는 쪽(단위 벡터)"""
    rs=np.random.RandomState(seed);d=np.array(d,float);d/=np.linalg.norm(d);u=np.cross(d,(0,0,1.));u=u/max(np.linalg.norm(u),1e-6) if np.linalg.norm(u)>1e-3 else np.array((1.,0,0));w=np.cross(d,u);c=np.array(c,float);out=[]
    f=ell(tuple(c),(R*.52,R*.52,R*.52));solid(f,c-R,c+R,.007,m2,'core',1)
    for ring,(n,r,op) in enumerate(((4,R*.72,.95),(6,R*1.05,.55))):
        for k in range(n):
            a0=2*math.pi*(k+ring*.5)/n+rs.uniform(-.1,.1);hw=1.25*math.pi/n
            def pet(uu,vv,a0=a0,hw=hw,r=r,op=op):
                a=a0+(uu-.5)*2*hw*math.sin(math.pi*min(1,.25+.75*vv)*.62+.35);t=vv;rr=r*(.35+.65*math.sin(t*1.7));h=-r*.62+r*1.25*t*op-(.18*r if t>.8 else 0)*(t-.8)*5;return tuple(c+u*math.cos(a)*rr+w*math.sin(a)*rr+d*h)
            grid(pet,7,7,m if ring else m2,.006,'petal')
def wilt(at,seed=0,n=5,h=.34):
    """시든 장미 꽃병: 고개를 떨군 큰 송이 다섯"""
    rs=np.random.RandomState(seed);v=mat('vase',color=(.055,.058,.085),rough=.22,noise=.2);st=mat('stem',color=(.060,.072,.036),rough=.8,noise=.4);r1=mat('wr1',color=(.200,.022,.034),rough=.85,noise=.45,nscale=26);r2=mat('wr2',color=(.085,.014,.018),rough=.9,noise=.4,nscale=26)
    with group() as g:
        lathe([(0,0),(.058,0),(.060,.010),(.040,.024),(.070,.080),(.074,.125),(.042,.185),(.038,.205),(.056,.228),(.048,.228),(.034,.205),(0,.20)],(0,0,0),v,24)
        for k in range(n):
            a=k*6.2832/n+rs.uniform(-.25,.25);d=rs.uniform(.12,.17);z=.30+h*rs.uniform(.30,.62);top=np.array((d*.75*math.cos(a),d*.75*math.sin(a),z+.035));e=np.array((d*1.25*math.cos(a),d*1.25*math.sin(a),z-.03));tube([(0,0,.20),(d*.30*math.cos(a),d*.30*math.sin(a),z-.10),tuple(top),tuple(e)],.0085,st,6,6);dn=(e-top)+np.array((0,0,-.02));rosehead(e+dn/np.linalg.norm(dn)*.02,dn,r1,r2,.062,seed*7+k)
            if k%2==0: tube([(d*.35*math.cos(a),d*.35*math.sin(a),z-.08),(d*.8*math.cos(a+.6),d*.8*math.sin(a+.6),z-.10),(d*1.05*math.cos(a+.7),d*1.05*math.sin(a+.7),z-.16)],.016,st,6,4,flat=(.055,.007))
    return move(g.objs,at)
def cloth_table(L=16.0,W=1.9,H=.78,drop=.40,seed=0):
    """긴 식탁 + 식탁보(검은 실로 꿰맨 솔기). 가운데 원점, 길이 = x"""
    rs=np.random.RandomState(seed);w=wood('tw',(.36,.22,.16));ln=mat('linen',color=(.50,.435,.345),rough=.95,noise=.38,nscale=1.3,grime=.60,seed=seed);bk=mat('thread',color=(.018,.014,.016),rough=.7);lace=mat('lace',color=(.40,.335,.255),rough=.95,noise=.3)
    for x in np.linspace(-L/2+.35,L/2-.35,max(2,int(L/2.6))):
        for y in(-W/2+.22,W/2-.22): lathe([(.030,0),(.052,.02),(.050,.06),(.030,.09),(.046,.18),(.062,.30),(.040,.42),(.050,.47),(.060,.52),(.060,.74)],(x,y,0),w,16)
    # 둘레 매개변수(모서리 둥글게)
    r=.10;hx,hy=L/2+.02,W/2+.02;segs=[('l',(-hx+r,-hy),(hx-r,-hy)),('a',(hx-r,-hy+r),-90),('l',(hx,-hy+r),(hx,hy-r)),('a',(hx-r,hy-r),0),('l',(hx-r,hy),(-hx+r,hy)),('a',(-hx+r,hy-r),90),('l',(-hx,hy-r),(-hx,-hy+r)),('a',(-hx+r,-hy+r),180)]
    lens=[math.hypot(s[2][0]-s[1][0],s[2][1]-s[1][1]) if s[0]=='l' else math.pi/2*r for s in segs];tot=sum(lens)
    def per(s):
        s=s%tot
        for q,l in zip(segs,lens):
            if s<=l+1e-9:
                t=s/l
                if q[0]=='l':
                    a,b=q[1],q[2];dx,dy=(b[0]-a[0])/l,(b[1]-a[1])/l;return a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,dy,-dx
                an=math.radians(q[2]+90*t);return q[1][0]+r*math.cos(an),q[1][1]+r*math.sin(an),math.cos(an),math.sin(an)
            s-=l
        return per(0)
    ph=rs.uniform(0,6.28,6)
    def fold(s): return .55*math.sin(s*7.3+ph[0])+.30*math.sin(s*12.9+ph[1])+.25*math.sin(s*4.1+ph[2])+.18*math.sin(s*21+ph[3])
    def hem(s): return drop+.020*math.sin(s*1.9+ph[4])+.012*math.sin(s*5.3+ph[5])
    nu=int(tot/.024)
    def f(u,v):
        s=u*tot;x,y,nx,ny=per(s);k=v**1.25;o=.004+.012*v+.034*k*(fold(s)+.55);return(x+nx*o,y+ny*o,H+.006-hem(s)*v-.006*(1-min(1,v*20)))
    grid(f,nu,14,ln,0,'cloth',True)
    pts=[per(i/220*tot)[:2] for i in range(220)];prism([(p[0],p[1]) for p in pts],.012,(0,0,H-.004),ln,.004,name='top')
    # 레이스 단 + 꿰맨 땀
    grid(lambda u,v:tuple(np.array(f(u,1.0))+np.array((per(u*tot)[2]*.004,per(u*tot)[3]*.004,-.020*v-.010*abs(math.sin(u*tot*16))*v))),nu,3,lace,0,'lace',True)
    s=0
    while s<tot:
        a=np.array(f(s/tot,.80));b=np.array(f((s+.045)/tot,.80));n=np.array((*per(s)[2:],0));tube([a+n*.004,(a+b)/2+n*.010,b+n*.004],.0050,bk,5);s+=.088
    x=-hx+.1;y0=.0
    while x<hx-.1:   # 식탁 위를 가로지르는 긴 솔기
        yy=.10*math.sin(x*.9)+.05*math.sin(x*2.3);tube([(x,yy-.035,H+.011),(x+.03,yy+.035,H+.011)],.0055,bk,5);x+=.105
    tube([(x,.10*math.sin(x*.9)+.05*math.sin(x*2.3),H+.0095) for x in np.linspace(-hx+.1,hx-.1,200)],.0032,bk,5)
def setting(L=16.0,W=1.9,H=.78,pitch=1.34,seed=1):
    rs=np.random.RandomState(seed);n=int((L-1.0)/pitch)+1;xs=[(-(n-1)/2+i)*pitch for i in range(n)]
    for i,x in enumerate(xs):
        for s in(-1,1): cup((x+rs.uniform(-.04,.04),s*(W/2-.24),H+.008),1.8,rot=rs.uniform(-40,40)+(90 if s>0 else -90))
    for i,x in enumerate([(j-(n-1)/2)*pitch for j in range(1,n,2)]):
        if i%2==0: wilt((x,.05,H+.008),seed=i)
        else: teapot((x,-.04,H+.008),1.25,rot=20+70*i)
    return xs
def clock(kind=0,cord=1.6,seed=0):
    """천장에서 내려온 줄에 매달린 시계. 원점 = 시계 아래 끝. 앞면이 +y 쪽(왼쪽 아래)"""
    b=mat('brass',color=(.62,.42,.18),rough=.38,metal=.7,noise=.4,grime=.6);w=wood('cw',(.34,.20,.14),.4);f=mat('face',color=(.80,.75,.64),rough=.5,noise=.3,nscale=5);bk=mat('hand',color=(.02,.016,.015),rough=.5)
    R=[.26,.20,.32][kind%3];cz=R+.02+(0 if kind!=1 else .0)
    def face(cx,cy,cz,R,h,m):
        cyl(R*.86,.012,(cx,cy+.055,cz),f,36,axis='y')
        for k in range(12):
            a=k*math.pi/6;r0,r1=R*.66,R*.80;tube([(cx+r0*math.sin(a),cy+.071,cz+r0*math.cos(a)),(cx+r1*math.sin(a),cy+.071,cz+r1*math.cos(a))],.0095 if k%3==0 else .006,bk,5)
        for a,l,t in((h*math.pi/6+m*math.pi/360,.46,.012),(m*math.pi/30,.68,.008)): tube([(cx-.06*R*math.sin(a),cy+.075,cz-.06*R*math.cos(a)),(cx+l*R*math.sin(a),cy+.075,cz+l*R*math.cos(a))],t,bk,6,r_end=t*.4)
        cyl(.018,.02,(cx,cy+.068,cz),b,12,axis='y')
    def ring(cx,cy,cz,R,t,m): tube([(cx+R*math.cos(a),cy,cz+R*math.sin(a)) for a in np.linspace(0,2*math.pi,49)],t,m,10)
    if kind%3==0: cyl(R*.95,.10,(0,-.04,cz),w,40,axis='y');ring(0,.05,cz,R*.93,.030,b);face(0,0,cz,R,11,59)
    elif kind%3==1:   # 처마 달린 상자 시계 + 흔들이
        cz=.46;box(.44,.15,.44,(0,0,cz-.21),w,.012);prism([(-.27,cz+.22),(.27,cz+.22),(0,cz+.42)],.17,(0,-.085,0),w,.008,axis='y');ring(0,.075,cz,.175,.020,b);face(0,.03,cz,.185,11,59)
        tube([(0,.0,cz-.21),(.05,.0,.10)],.007,b,6);cyl(.055,.018,(.055,.0,.075),b,24,axis='y')
        for s in(-1,1): tube([(s*.12,.02,cz-.21),(s*.12,.02,.16)],.003,bk,4);solid(ell((s*.12,.02,.12),(.024,.024,.055)),(s*.12-.05,-.03,.05),(s*.12+.05,.07,.19),.007,b,'cone',0)
    else:   # 큰 역 시계(양면)
        cyl(R,.15,(0,-.075,cz),mat('iron',color=(.055,.055,.065),rough=.45,metal=.4,noise=.4),44,axis='y');ring(0,.085,cz,R*.95,.024,b);face(0,.02,cz,R*1.0,11,59);tube([(-.16,0,cz+R*.9),(0,0,cz+R+.13),(.16,0,cz+R*.9)],.014,b,8,6)
    top={0:2*R+.03,1:.90,2:2*R+.17}[kind%3]
    ring(0,0,top+.012,.030,.008,b);tube([(0,0,top+.03),(.004,0,top+cord*.5),(0,0,top+cord)],.0085,bk,6,4)
def gclock(face_=5.99):
    """큰 괘종시계(벽 붙임, 앞 = +y)"""
    load('vintage_grandfather_clock_01',1.0,0)
def sideboard():
    load('GothicCabinet_01',1.0,0)
def shot(n,fn,k=3,samples=40,**kw):
    import time
    t=time.time();reset();light();fn();a=time.time()-t;m=shoot(n,k=k,ss=2,samples=samples,**kw);print(n,'model %.1f'%a,m['W'],m['H'],m['sec'],flush=True)
