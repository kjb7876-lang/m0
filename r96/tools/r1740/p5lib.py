# 5부(카이로노미콘) 공용 재질·부품: 6부 공방의 재질 함수 + 검은 모래·시계판·명령문 유리판
exec(open('/tmp/w/r17/a_p6.py').read().split('# ── 잔혹동화의 성(서쪽)')[0])
from lib17 import frame as fr17
def frame(*a,**k): return fr17(*a,**k)
def glow(name,c,e=1.0):
    """빛나는 것도 면이 읽히게: 바탕색을 누르고 빛은 절반만 낸다(하얗게 타지 않게)"""
    return mat(name,color=tuple(v*.30 for v in c),rough=.40,emit=(*[v**1.7 for v in c],.44*e))
def sandm(n='bsd',c=(.085,.078,.105)): return M(n,c,.62,.25,.65,26,.15,.6)        # 검은 모래: 보랏빛이 도는 먹색 알갱이
def glint(n='gln',c=(.95,.74,.34),e=.7): return glow(n,c,e)
def navy(c=(.10,.15,.27),n='nvy'): return pt(n,c,.62)
def ivory(c=(.66,.62,.53),n='ivs'): return M(n,c,.90,0,.40,4,.85,.55)
def basalt(c=(.23,.235,.27),n='bas'): return M(n,c,.92,0,.45,4,1.0,.75)
def dune(x,y,rx,ry,h,m=None,seed=1,n=30,p=1.5,z=0):
    """모래 더미: 부드러운 능선과 흘러내린 자락"""
    m=m or sandm();rs=np.random.RandomState(seed);ph=rs.uniform(0,6.28,6)
    def f(u,v):
        a=2*math.pi*u;e=1+.10*math.sin(3*a+ph[0])+.06*math.sin(5*a+ph[1]);d=v;X=x+rx*e*d*math.cos(a);Y=y+ry*e*d*math.sin(a);zz=h*(1-d**p)*(1+.10*math.sin(2*a+ph[2])*d)+.012*math.sin(15*d+4*a+ph[3])*d*(1-d)*4*h;return(X,Y,z+max(.001,zz) if v<1 else z)
    o=grid(f,n*2,n//2+4,m,0,closed=False);return o
def specks(x,y,rx,ry,h,n=16,seed=2,p=1.5,z=0,c=(1,.80,.40),r=.014):
    """모래 속에 섞인 빛 알갱이: 사라진 가능성"""
    g=glint('spk%d'%int(c[2]*99),c,.95);rs=random.Random(seed)
    for _ in range(n):
        a=rs.uniform(0,6.28);d=rs.uniform(.1,.86);cyl(r*rs.uniform(.7,1.3),r,(x+rx*d*math.cos(a),y+ry*d*math.sin(a),z+h*(1-d**p)+.004),g,6)
def fall(x,y,z0,z1,m=None,r=.030,r2=None): return tube([(x,y,z0),(x+.004,y,(z0+z1)/2),(x,y,z1)],r,m or sandm(),8,5,r_end=r2 or r*1.25)
def ball(c,r,m,step=.012): r=(r,)*3 if isinstance(r,(int,float)) else r;return solid(ell(c,r),tuple(v-q-.03 for v,q in zip(c,r)),tuple(v+q+.03 for v,q in zip(c,r)),step,m)
def dial(C,R,rim=None,face=None,hand=None,h=(10,8),t=.05,ticks=12,tk=None,rot=0,lit=0):
    """앞(+y)을 보는 시계판. h=(시침이 가리키는 시, 분침이 가리키는 시)"""
    rim=rim or brass();face=face or (glow('dfl',(.95,.86,.62),.55) if lit else M('dfc',(.78,.73,.60),.8,0,.18,5,.5,.1));hand=hand or ink('hnd',(.05,.045,.05));tk=tk or hand
    with group() as g:
        cyl(R,t,(0,-t/2,0),face,44,axis='y');ring((0,t*.5,0),R,rim,R*.085,'y',52)
        for k in range(ticks):
            a=2*math.pi*k/ticks;l=.20 if k%3==0 else .11;tube([(R*.84*math.sin(a),t*.55,R*.84*math.cos(a)),(R*(.84-l)*math.sin(a),t*.55,R*(.84-l)*math.cos(a))],R*(.034 if k%3==0 else .02),tk,5)
        for q,l,w in((h[0],.46,.055),(h[1],.70,.036)):
            a=2*math.pi*q/12;tube([(-R*.12*math.sin(a),t*.75,-R*.12*math.cos(a)),(R*l*math.sin(a),t*.75,R*l*math.cos(a))],R*w,hand,6,r_end=R*w*.35)
        cyl(R*.07,t*.5,(0,t*.4,0),rim,14,axis='y')
    return move(g.objs,C,rot)
def pane(w,h,at,rot=0,c=(.40,.86,.95),lines=6,seed=3,bad=None,fr=None,e=.95):
    """명령문이 새겨진 유리판(앞 +y). bad=붉게 어긋난 줄"""
    rs=random.Random(seed);gl=pt('pg%d'%int(c[0]*99),(c[0]*.16+.02,c[1]*.16+.02,c[2]*.18+.03),.25);tx=glow('pt%d%d'%(int(c[0]*99),int(c[2]*99)),c,e);rd=glow('prd',(1,.24,.16),1.0);fr=fr or brass()
    with group() as g:
        box(w,.035,h,(0,0,0),gl,.008);frame(w+.07,h+.07,.045,.06,(0,0,-.035),fr)
        for i in range(lines):
            z=h-.10-(h-.2)*i/max(1,lines-1);x=-w/2+.08;m=rd if bad==i else tx
            while x<w/2-.12:
                l=min(rs.uniform(.05,.17),w/2-.06-x);box(l,.012,min(.034,(h-.2)/lines*.42),(x+l/2,.024,z-.016),m,0);x+=l+.035
                if rs.random()<.16:break
    return move(g.objs,at,rot)
def books(x0,x1,y,z,h,d=.26,seed=1,cs=None,lean=.1):
    cs=cs or ((.10,.15,.27),(.34,.10,.09),(.42,.32,.15),(.15,.24,.22),(.30,.20,.14));rs=random.Random(seed);x=x0
    while x<x1-.03:
        w=min(rs.uniform(.05,.10),x1-x);c=rs.choice(cs);k=h*rs.uniform(.74,1);box(w-.008,d,k,(x+w/2,y,z),M('bk%d%d'%(int(c[0]*99),int(c[2]*99)),c,.75,0,.3,6,.6,.6),.007,0,(0,rs.choice((0,0,0,5)) if rs.random()<lean*3 else 0));box(w-.02,.012,.03,(x+w/2,y+d/2+.001,z+k*.72),brass(),.001);x+=w

def xf(objs,T):
    """모형 좌표(+y 앞)의 이동·회전을 블렌더 좌표(y 뒤집힘)로 옮겨 적용"""
    S=Matrix.Diagonal((1,-1,1,1));K=S@T@S
    for o in objs:o.matrix_world=K@o.matrix_world
