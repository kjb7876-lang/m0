# R3615 새로 지은 모형(옛 모형이 새 겉면만으로는 모자란 것). 이름·발밑·등불은 옛 것 그대로 둔다.
from lib17 import *
from p1lib import *
import a_p1d as A
from s01 import rosehead
def re3(name):
    r=REG.get(name,{})   # 다른 부를 구울 때는 그 이름이 없다
    def d(fn):r['fn']=fn;return fn
    return d
def leaf3(P,d,L,m,w=.46,up=(0,0,1)):
    """잎 한 장: 잎맥에서 접힌 달걀꼴"""
    d=np.array(d,float);d/=np.linalg.norm(d);b=np.cross(d,up);b/=np.linalg.norm(b)+1e-6;u=np.cross(b,d);P=np.array(P,float);mid=[P+d*L*a-u*L*.22*a*a for a in(0,.2,.45,.72,1)];W=(0,.7,1,.68,0);V=[tuple(q) for q in mid]
    for s in(1,-1):V+=[tuple(mid[c]+b*L*w*.5*W[c]*s+u*L*.10*W[c]) for c in(1,2,3)]
    from kit import _mesh
    return _mesh('lf',V,[(0,5,1),(1,5,6,2),(2,6,7,3),(3,7,4),(0,1,8),(1,2,9,8),(2,3,10,9),(3,4,10)],m,True)
@re3('vl_rose')
def vl_rose():
    """검은 장미 덤불: 휘어 오른 가시 줄기, 겹꽃잎이 살아 있는 잿빛 장미"""
    b=brk((.085,.068,.070),'br2');G=[M('lva',(.060,.100,.055),.8,0,.4,16,.5,.0),M('lvb',(.105,.155,.075),.8,0,.4,16,.5,.0)];p=M('ros',(.36,.10,.135),.72,0,.3,14,.4,.0,cls='cloth');p2=M('ro2',(.17,.035,.055),.75,0,.3,14,.4,.0,cls='cloth');p3=M('ro3',(.50,.20,.215),.72,0,.3,14,.4,.0,cls='cloth');rs=random.Random(12)
    for k in range(9):
        a=.35+k*.698;x,y=.12*math.cos(a),.08*math.sin(a);e=(.42*math.cos(a)*rs.uniform(.55,1.1),.28*math.sin(a)*rs.uniform(.55,1.1),rs.uniform(.38,.74));P=bez([(x,y,0),(e[0]*.45,e[1]*.45,e[2]*.95),e],9);tube([tuple(q) for q in P],.020,b,7,0,r_end=.011)
        for j in range(1,len(P)-1):
            q=P[j];t=rs.uniform(0,6.283);tube([tuple(q),(q[0]+.040*math.cos(t),q[1]+.035*math.sin(t),q[2]+.022)],.008,b,4,r_end=.001)
            for _ in range(2 if j>2 else 1):t=rs.uniform(0,6.283);leaf3(tuple(q),(math.cos(t),math.sin(t),rs.uniform(-.1,.55)),rs.uniform(.12,.175),G[rs.random()<.5],.58)
        d=np.array((math.cos(a)*.55-.10,math.sin(a)*.45+.35,.85));rosehead((e[0],e[1],e[2]+.03),d,(p,p3)[k%3==0],p2,rs.uniform(.082,.102),k)
        for t in(0,2.1,4.2):leaf3((e[0],e[1],e[2]-.015),(math.cos(t+k),math.sin(t+k),-.1),.085,G[0],.4)
    rs2=random.Random(4);[leaf3((.40*math.cos(t)*r,.27*math.sin(t)*r+.02,.035+.05*(1-r)),(math.cos(t+1),math.sin(t+1),.1),.09,(p2,p,G[0])[i%3],.62) for i,(t,r) in enumerate((rs2.uniform(0,6.28),rs2.uniform(.4,1)) for _ in range(12))]
    mound(0,.02,.44,.29,.075,soil(),5,1.3,0,.02)
@re3('vl_topi')
def vl_topi():
    """정원수: 잎을 조금 밝게(어두운 정원에서 잎과 속이 한 덩어리로 뭉치던 것)"""
    M0=A.M
    def M1(n,c,*a,**k):return M0(n,tuple(min(1,v*1.55) for v in c) if n in('lva','lvb','lvd','lya','lyb','lyd') else tuple(v*1.6 for v in c) if n=='lvc' else c,*a,**k)
    A.M=M1
    try:A.vl_topi()
    finally:A.M=M0
@re3('ve_fluo')
def ve_fluo():
    """떨어진 형광등: 천장 격자째 뜯겨 내려와 뒤에 기대서고, 형광등은 그 앞에 떨어져 있다(허공에 떠 있던 가는 전선 대신)"""
    s=steel((.50,.53,.55),.32);s2=steel((.40,.42,.44),.42);t=tiler((.58,.60,.58),'cp');t2=tiler((.44,.45,.42),'cq');e=glow('fl',(.90,.98,1),1.6);e2=glow('fd',(.55,.62,.68),.5);k=ink();rs=random.Random(3)
    with group() as f:
        for x in(-.46,0,.46):box(.045,.045,1.36 if x<.4 else 1.02,(x,0,0),s2,.006)
        for z in(.02,.62,1.22):box(.96 if z<1 else .50,.045,.045,(0 if z<1 else -.23,0,z),s2,.006)
        box(.40,.03,.54,(-.23,.0,.055),t,.004);box(.40,.03,.54,(-.23,0,.655),t2,.004);box(.40,.03,.54,(.23,0,.055),t2,.004)
        box(.34,.03,.40,(.25,.09,.64),t,.004,0,(-24,0))
    xf(f.objs,T_(-.02,-.26,0)@R_(7,'X')@R_(4,'Y'))
    with group() as g:
        box(1.16,.36,.09,(0,0,0),s,.012);box(1.08,.29,.02,(0,0,.085),t,.004)
        for q,y in enumerate((-.07,.08)):cyl(.030,.98,(-.49,y,.125),(e,e2)[q],12,axis='x')
        for x in(-.52,.52):box(.05,.26,.09,(x,0,.09),s,.008)
    xf(g.objs,T_(.05,.12,.19)@R_(13,'Y')@R_(-14,'X')@R_(6,'Z'))
    [box(rs.uniform(.16,.26),rs.uniform(.14,.22),.03,(x,y,.012),t,.004,rs.uniform(0,90),(rs.uniform(-10,10),rs.uniform(-8,8))) for x,y in((-.46,.38),(.40,.36),(.66,-.14))]
@re3('d_fold')
def d_fold():
    """부풀어 오른 바닥: 둥근 더미 하나로 뭉치지 않게 주름 몇 가닥이 바닥으로 뻗어 나온다"""
    import a_p2b as B2
    B2.d_fold();f=B2.flesh();rs=random.Random(5)
    for a,l in((2.55,.20),(3.6,.34),(-.45,.18),(.95,.36),(1.7,.30)):
        x,y=.80*math.cos(a),.40*math.sin(a);dx,dy=math.cos(a),math.sin(a)*.8;P=[(x*.8,y*.8,.10),(x+dx*l*.35,y+dy*l*.35,.085),(x+dx*l*.7-dy*.10,y+dy*l*.7+dx*.10,.06),(x+dx*l,y+dy*l,.03)];tube(P,.075,f,12,8,r_end=.022)
