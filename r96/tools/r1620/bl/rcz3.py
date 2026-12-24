# R-03 장 조형물 셋째 묶음: 종이 왕(6). 맘몬의 금고(5)는 사용자 승인 전이라 따로 보관한다
from rcz2 import *
from rdz1 import tilt
from kit import F,bez,_mesh
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def face(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
LEAF=lambda n='lf',c=(.92,.57,.11):mat(n,color=c,rough=.34,metal=.40,noise=.45,nscale=11,grime=.45,edge=.5)
def bend(o,fn):
    me=o.data
    for v in me.vertices: v.co=Vector(fn(*v.co))
    me.update()
# ---- 6 종이 왕 -------------------------------------------------------------------------------------
def crumple(R,seed,at,m,sz=1.0,step=.022):
    """구겨진 종이 뭉치: 각진 면이 겹친 덩어리"""
    rs=np.random.RandomState(seed);V=[]
    for i in range(20): v=rs.normal(size=3);v/=np.linalg.norm(v);V.append((*v,R*rs.uniform(.62,1.0)))
    V=np.array(V);A=np.array(at)
    def f(p):
        q=(p-A)/np.array((1,1,sz));return np.max(q@V[:,:3].T-V[:,3],1)
    solid(F(f),tuple(A-R*1.3),tuple(A+R*1.3),step,m,'cr',0)
def paperthrone():
    """종이 왕의 옥좌: 구겨지고 겹겹이 접힌 판정문과 계약서로 쌓은 높은 자리. 팔걸이와 등받이도 접은 종이, 금박이 군데군데 붙었다. 앞 = +y"""
    ps=[C('pt%d'%i,c,.95,nscale=7,noise=.25,grime=.35) for i,c in enumerate(((.60,.56,.46),(.50,.465,.38),(.66,.62,.52)))];g=LEAF('ptg');r=C('ptr',(.48,.065,.05),.75,noise=.1);k=C('ptk',(.07,.06,.055),.85,noise=0,grime=0);rs=np.random.RandomState(12)
    def fold(w,d,h,at,n,m,rot=0,amp=.03):                                                                           # 아코디언으로 접은 종이 켜
        for i in range(n): z=at[2]+h*i/n;prism([(-w/2+rs.uniform(-amp,amp),-d/2+rs.uniform(-amp,amp)),(w/2+rs.uniform(-amp,amp),-d/2+rs.uniform(-amp,amp)),(w/2+rs.uniform(-amp,amp),d/2+rs.uniform(-amp,amp)),(-w/2+rs.uniform(-amp,amp),d/2+rs.uniform(-amp,amp))],h/n*.80,(at[0],at[1],z),ps[(i+m)%3],.004,rot=rot+rs.uniform(-2.5,2.5))
    fold(3.0,2.1,.30,(0,0,.0),5,0);fold(2.5,1.70,.30,(0,-.16,.30),5,1);fold(2.0,1.30,.28,(0,-.32,.60),5,2)
    fold(1.05,.86,.50,(0,-.34,.88),8,0,amp=.02)
    for s in(-1,1): fold(.30,.90,.86,(s*.68,-.34,.88),13,1,amp=.025);grid(lambda u,v,s=s:(s*(.68+(u-.5)*.40),-.34+(v-.5)*1.04,1.78+.05*math.sin(u*math.pi)+.03*math.sin(v*9)),8,16,ps[2],.020,'arm')
    # 부챗살로 접어 편 등받이
    n=17
    for i in range(n):
        a=math.radians(28+124*i/(n-1));b=math.radians(28+124*(i+1)/(n-1));L=1.95 if i%2==0 else 1.80;y=-.84-.06*(i%2);c=(0,1.42);P=[(.34*math.cos(a),1.42+.34*math.sin(a)*.6),(L*math.cos(a)*.78,1.42+L*math.sin(a)),(L*math.cos(b)*.78,1.42+L*math.sin(b)*(1.0)),(.34*math.cos(b),1.42+.34*math.sin(b)*.6)]
        if i<n-1: prism(P,.022,(0,y,0),ps[(i*2)%3],.0,axis='y');[tube([(P[0][0]+(P[1][0]-P[0][0])*t+.03,y+.028,P[0][1]+(P[1][1]-P[0][1])*t),(P[3][0]+(P[2][0]-P[3][0])*t-.03,y+.028,P[3][1]+(P[2][1]-P[3][1])*t)],.0065,k if i%3 else r,4) for t in(.35,.48,.61,.74)]
        if i%3==1 and i<n-1: prism([((1-t)*P[1][0]+t*P[2][0]+dx,(1-t)*P[1][1]+t*P[2][1]+dz) for t,dx,dz in((0,0,.01),(1,0,.01),(.9,-.02,-.22),(.35,.0,-.34),(.1,.02,-.16))],.010,(0,y+.026,0),g,.0,axis='y')
    fold(1.0,.16,1.0,(0,-.74,1.38),12,2,amp=.02)
    for i,(x,y,z,R) in enumerate(((-1.38,.70,.16,.24),(1.30,.78,.14,.21),(-1.02,.98,.11,.16),(1.62,.30,.12,.17),(.92,1.06,.09,.13))): crumple(R,20+i,(x,y,z),ps[i%3],.8)
    for x,y,z,ro in((-.95,.42,.61,12),(.80,.58,.61,-20),(.98,.88,.305,30)): prism([(-.17,-.12),(.15,-.14),(.18,.11),(-.12,.14)],.008,(x,y,z),g,.0,rot=ro)
def papercrown():
    """바닥에 떨어진 종이 왕관: 금박 입힌 두꺼운 종이띠를 접어 만들었고, 이음매가 풀려 안쪽 흰 종이가 보인다"""
    g=LEAF('pcg');p=C('pcp',(.62,.58,.48),.95,nscale=9);k=C('pck',(.10,.075,.05),.8);n=9;R=.36
    with group() as gg:
        for i in range(n*2):
            a=i*math.pi/n*.955;b=(i+1)*math.pi/n*.955;h0=.24 if i%2 else .46;h1=.46 if i%2 else .24;y0=R*(1.0+.02*(i%3));P=[(y0*math.cos(a),y0*math.sin(a)),(y0*math.cos(b),y0*math.sin(b))]
            for r_,m in((1.0,g),(.955,p)): _mesh('cw',[(P[0][0]*r_,P[0][1]*r_,0),(P[1][0]*r_,P[1][1]*r_,0),(P[1][0]*r_*1.05,P[1][1]*r_*1.05,h1),(P[0][0]*r_*1.05,P[0][1]*r_*1.05,h0)],[(0,1,2,3)],m,False)
        for z in(.05,.17): tube([(R*1.015*math.cos(a),R*1.015*math.sin(a),z) for a in np.linspace(0,2*math.pi*.955,36)],.010,k,5)
    tilt(gg.objs,'X',17);move(gg.objs,(0,.0,.115),25)
def tuberig():
    """부서진 천장 지지대: 총탄에 꺾인 철제 받침에서 유리관 다발이 깨지지 않은 채 늘어졌다. 아래 끝 = 0"""
    k=IRON('tk',(.085,.088,.10));s=STEEL('ts',(.36,.37,.39));gl=mat('tgl',color=(.50,.62,.66),rough=.08,noise=.1,grime=0,edge=.4);lq=GLOW('tlq',(1.0,.62,.24),1.05);g=GOLD('tg');H=2.3;rs=np.random.RandomState(3)
    for x0,x1,z0,z1 in((-1.15,-.12,H,H-.05),(1.15,.16,H,H-.42)): tube([(x0,0,z0),(x1,0,z1)],.050,k,10);[vcyl(.085,.03,(x0+(x1-x0)*t,.0,z0+(z1-z0)*t),s,'x',14) for t in(.25,.7)]
    for i in range(5): a=rs.uniform(0,6.28);tube([(-.12,0,H-.05),(-.12+.13*abs(math.cos(a)),.10*math.sin(a),H-.05+.14*math.cos(a*2))],.012,k,5,r_end=.002);tube([(.16,0,H-.42),(.16-.12*abs(math.cos(a)),.10*math.sin(a),H-.42+.12*math.sin(a*2))],.012,k,5,r_end=.002)
    for x in(-.92,.94): tube([(x,0,H),(x,0,H+.95)],.022,k,7)
    for i in range(8):
        t=i/7;x=-1.0+2.0*t;y=.10*(-1)**i;zz=H-.02-(.0 if x<0 else .30*(1-(x)/1.0));z1=rs.uniform(.02,.55) if i%3 else .0;e=(x*.62+rs.uniform(-.12,.12),y*1.8,z1);P=[(x,y*.4,zz+.06),(x*.98,y,zz-.35),(x*.80+rs.uniform(-.1,.1),y*1.5,(zz+z1)*.45),e];r=(.040,.032)[i%2];tube(P,r,gl,10,14);tube(P,r*.45,lq,6,14);vcyl(r*1.4,.07,(e[0],e[1],e[2]-.02 if e[2]>.03 else 0),g,'z',12)
def bigstamp():
    """허공에서 내려찍히다 멈춘 거대한 재주문 도장: 검은 자루, 놋 목, 붉은 인주가 묻은 네모난 밑면. 아래 끝 = 0"""
    w=mat('bsw',color=(.050,.040,.042),rough=.30,noise=.3,nscale=6,grime=.2,edge=.6);g=GOLD('bsg');r=C('bsr',(.52,.045,.035),.35,noise=.35,nscale=9,grime=.1);k=C('bsk',(.10,.018,.016),.6)
    box(1.10,.78,.10,(0,0,0),r,.012);box(1.16,.84,.22,(0,0,.09),w,.040);lathe([(.40,.31),(.42,.34),(.30,.42),(.17,.52),(.13,.66),(.17,.84),(.23,1.00),(.24,1.14),(.17,1.27),(.0,1.32)],mat=w,seg=30);[lathe([(a,z-.02),(a+.025,z),(a,z+.02)],mat=g,seg=30) for a,z in((.405,.335),(.150,.60))]
    box(.62,.020,.13,(0,.425,.135),g,.006);[tube([(x,.10*s+.0,.0),(x+.01,.10*s,-.0)],.02,r,6) for x in() for s in(1,)]
    for i in range(7): x=-.46+.155*i;L=(.10,.20,.06,.26,.09,.15,.05)[i];tube([(x,.392,.06),(x+.005,.400,.0),(x+.004,.398,-L)],.018,r,7,r_end=.010) if False else None
    for i in range(8): z=1.36+.10*i;tube([(.045*math.cos(b)*(1 if i%2 else .2),.045*math.cos(b)*(.2 if i%2 else 1),z+.064*math.sin(b)) for b in np.linspace(0,6.283,11)],.012,IRON('bsi',(.10,.085,.07)),6)
def gildshell(kind=0):
    """사람에게서 뜯겨 나온 금박 껍데기: 가슴과 팔의 모양만 남은 빈 겉껍질, 찢긴 안쪽에 눌러 쓴 붉은 판정문"""
    g=LEAF('sh%d'%kind);p=C('shp',(.56,.50,.40),.9,nscale=9);r=C('shr',(.55,.055,.04),.7,noise=.1);rs=np.random.RandomState(kind+5);T_=(.95,.72,1.15)[kind]
    def ed(a): return T_*(1+.10*math.sin(3*a+kind)+.07*math.sin(7*a)+.05*math.sin(13*a+1))
    def fn(u,v,k=1.0):
        a=math.radians(200)*(u-.5)+math.pi/2;z=v*ed(a)*(1.0+.0*u);rr=(.36,.30,.40)[kind]*(1-.18*(v-.5)**2*4*.5+.06*math.sin(a*5+v*4));return (rr*1.15*math.cos(a)*k,-rr*math.sin(a)*k+.16,z)
    grid(lambda u,v:fn(u,v,1.0),46,26,g,.010,'sh');grid(lambda u,v:fn(.02+.96*u,.015+.955*v,.955),46,26,p,.004,'in')
    for j in range(6):                                                                                            # 눌러 쓴 붉은 판정문: 낱말 길이가 다른 가로줄
        u0=.17
        while u0<.80:
            L=rs.uniform(.045,.13);v=.15+.115*j;q=[fn(min(.83,u0+L*k_/3),v+.006*math.sin(k_*3+j),.915) for k_ in range(4)];tube(q,.0105,r,4);u0+=L+.035
for a,q in(('n',0),('w',-90)):
    for i in range(3): J['rc_gildshell%d_%s'%(i,a)]=(lambda i=i,q=q:move(grp(lambda:gildshell(i)),(0,0,0),q,1.1),{})
both('rc_paperthrone',paperthrone,1.05);face('rc_papercrown',papercrown,-30,1.25);both('rc_tuberig',tuberig);face('rc_stamp',bigstamp,-20,1.15)
if __name__=='__main__':
    import jobs;jobs.run('rcz3',sys.argv[1:])
