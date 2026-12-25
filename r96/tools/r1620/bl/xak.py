# R1636 역행 덧구역 조형물 공용: 재질과 작은 도구
from s2e import *
from s6z1 import plate
from rdz1 import tilt
J=JOBS={}
def fam(J):
    def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
    def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
    return both,one
WD=lambda n='xwd',c=(.30,.19,.11):W1(n,c)
WK=lambda n='xwk',c=(.135,.085,.055):W1(n,c)
RW=lambda n='xrw',c=(.24,.18,.13):tm(n,'medieval_wood',.7,color=c,rough=.85,bump=.5,noise=.4,nscale=5,grime=.7,edge=.35)
IR=lambda n='xir',c=(.055,.058,.064):mat(n,color=c,rough=.55,metal=.35,noise=.4,nscale=9,grime=.5,edge=.55)
RU=lambda n='xru',c=(.22,.115,.065):mat(n,color=c,rough=.85,metal=.15,noise=.6,nscale=8,grime=.6,edge=.45)
BR=lambda n='xbr',c=(.42,.29,.11):mat(n,color=c,rough=.34,metal=.6,noise=.35,nscale=8,grime=.6,edge=.5)
GD=lambda n='xgd',c=(.60,.40,.12):mat(n,color=c,rough=.32,metal=.55,noise=.35,nscale=7,grime=.6,edge=.5)
PP=lambda n='xpp',c=(.62,.58,.48):C(n,c,.92,noise=.18,nscale=11,grime=.40,edge=.25)
WH=lambda n='xwh',c=(.58,.57,.52):C(n,c,.5,noise=.18,nscale=6,grime=.5,edge=.35)
TE=lambda n='xte',c=(.030,.235,.205):mat(n,color=c,rough=.16,noise=.15,nscale=4,grime=.25,edge=.35)
SO=lambda n='xso',c=(.055,.040,.028):C(n,c,.97,noise=.5,nscale=16,grime=.5)
CN=lambda n='xcn',c=(.24,.235,.225):mat(n,color=c,rough=.95,noise=.45,nscale=7,grime=.7,edge=.35)
GR=lambda n='xgr',c=(.085,.165,.045):C(n,c,.75,noise=.4,nscale=9,grime=.5,edge=.25)
CR=lambda n='xcr',c=(.42,.36,.26):C(n,c,.9,noise=.3,nscale=10,grime=.6)
GLS=lambda n='xgl',c=(.30,.40,.40):mat(n,color=c,rough=.08,noise=.12,nscale=3,edge=.6)
WARMG=lambda n='xwg',e=2.2:GLOW(n,(1.0,.70,.34),e)
def cord(P,r=.016,m=None,n=6): return tube(P,r,m or CR(),7,n)
def knots(P,at,m=None,r=.034):
    for k in at: solid(ell(P[k] if isinstance(k,int) else k,(r,r,r*.8)),tuple(v-.06 for v in (P[k] if isinstance(k,int) else k)),tuple(v+.06 for v in (P[k] if isinstance(k,int) else k)),.012,m or CR(),'kn',1)
def blob(c,r,m,seed=0,amp=.03,f=9,step=.03,flat=True):
    """둥글둥글한 덩어리: 바닥은 평평하게 자른다"""
    c=np.array(c,float);r=np.array(r,float);rs=np.random.RandomState(seed);w=rs.uniform(-1,1,(5,3))*f;ph=rs.uniform(0,6.28,5)
    g=ell(c,r).disp(lambda p:amp*sum(np.sin(p@w[i]+ph[i]) for i in range(5))/2.2)
    if flat: g=g.cut(F(lambda p:p[:,2]-.004),.02)
    return solid(g,c-r-amp*3,c+r+amp*3,step,m,'blob',1)
def plank(a,b,w,t,m):
    """두 점을 잇는 널"""
    return tube([a,b],.01,m,4,flat=(w*1.414,t*1.414))
def pailtin(r,h,m,at=(0,0,0)):
    """물감 통: 골 진 양철, 위 테두리"""
    x,y,z=at;return lathe([(r*.96,0),(r,.02),(r,.05),(r*.965,.07),(r*.965,h*.32),(r*1.0,h*.34),(r*.965,h*.36),(r*.965,h*.64),(r*1.0,h*.66),(r*.965,h*.68),(r*.965,h-.05),(r*1.03,h-.03),(r*1.03,h),(r*.93,h),(r*.93,h-.10)],at,m,36)

_lathe=lathe
def lathe(prof,at=(0,0,0),mat=None,seg=28,name='lathe',smooth=True,sx=1,sy=1,rot=0):
    """돌림: 납작한 원판은 겹치지 않는 얇은 통으로, 이어진 고리(바퀴 테)는 뚜껑 없이"""
    if len(prof)==2 and prof[0][0]<1e-5 and abs(prof[0][1]-prof[1][1])<1e-6: return _lathe([(prof[1][0],prof[0][1]-.012),(prof[1][0],prof[0][1])],at,mat,seg,name,False)
    if len(prof)>4 and abs(prof[0][0]-prof[-1][0])<1e-4 and abs(prof[0][1]-prof[-1][1])<1e-4:
        v=[];f=[];P=prof[:-1];n=len(P)
        for r,z in P:
            for i in range(seg): a=2*math.pi*i/seg;v.append(rotpt((r*math.cos(a),r*math.sin(a),z),rot,at))
        for j in range(n):
            for i in range(seg): k=(i+1)%seg;m=(j+1)%n;f.append((j*seg+i,j*seg+k,m*seg+k,m*seg+i))
        return _mesh(name,v,f,mat,True)
    return _lathe(prof,at,mat,seg,name,smooth,sx,sy,rot)
from kit import _mesh
def coil(R,z,m,at=(0,0,0),r=.007): return tube([(at[0]+R*math.cos(a),at[1]+R*math.sin(a),at[2]+z) for a in np.linspace(0,2*math.pi,30)],r,m,5)
