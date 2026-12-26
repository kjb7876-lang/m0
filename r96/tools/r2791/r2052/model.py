"""R2052 장미이슬 슬라임 — 원화 r1395/101. 앞이 둥글고 뒤로 꼬리를 끄는 옅은 이슬 덩어리, 앞쪽 꼭대기에 꽃잎을 겹겹이 두른 장미."""
import sys;sys.path.insert(0,'/tmp/w/kit')
from k2 import *
m=Mob('r1395/101-last304-rose-dew-slime',2052,cx=256,fl=487,side=-90,cs=256,cb=256,sp=4,fp=4,bp=4,files=('walk_down4','idle_side4','walk_up4'));A=m.bone;VW=m.VW
m.lay('dew',S=[[(22,478),(20,460),(60,430),(120,405),(170,350),(215,300),(262,276),(330,262),(400,285),(450,325),(484,380),(490,410),(480,440),(462,462),(466,480),(300,492),(60,488)]],cS=[[(255,205),(425,205),(430,285),(395,300),(350,304),(300,300),(262,288)]],
 F=[[(20,470),(20,440),(60,410),(100,385),(140,330),(190,304),(290,290),(370,304),(420,350),(450,400),(488,440),(488,470),(440,482),(280,494),(60,488)]],cF=[[(198,240),(370,240),(372,320),(340,340),(280,346),(225,338),(198,310)]],
 B=[[(24,455),(24,430),(70,395),(110,370),(150,325),(200,300),(260,290),(340,300),(390,340),(430,380),(480,420),(484,450),(450,474),(280,492),(90,484)]],cB=[[(168,230),(346,230),(348,295),(310,318),(260,322),(205,316),(172,296)]],soft=6)
m.lay('rose',S=[[(258,256),(300,216),(345,212),(400,228),(428,258),(420,282),(385,300),(345,304),(300,300),(270,285)]],F=[[(200,290),(235,250),(290,245),(330,252),(366,292),(355,320),(320,340),(285,344),(240,336),(212,315)]],B=[[(172,268),(205,238),(262,232),(310,245),(345,268),(335,295),(300,312),(255,316),(210,312),(180,295)]],soft=3)
m.lay('bud',S=[[(300,250),(305,225),(345,214),(390,225),(400,250),(385,280),(350,290),(315,280)]],F=[[(238,290),(245,262),(290,250),(328,262),(332,295),(315,322),(285,328),(252,318)]],B=[[(210,270),(225,240),(262,233),(300,242),(306,272),(290,290),(255,294),(225,288)]],soft=3)
# ---------- 뼈대 ----------
RC=V(.10,1.03,.445)     # 장미 밑동
A('root',(0,0,0),(0,.1,0));A('body',(0,.10,0),(0,.3,0),'root')
for s,k in (('R',-1),('L',1)):A('w'+s,(k*.68,.10,0),(k*1.05,.10,0),'body')
A('lf',(0,.10,.55),(0,.10,1.05),'body');A('lb',(0,.10,-.50),(0,.10,-1.1),'body');A('up',(0,.30,.05),(0,.60,.15),'body');A('uf',(0,.45,.70),(0,.45,1.1),'up');A('ub',(0,.35,-.40),(0,.35,-.85),'up')
for s,k in (('R',-1),('L',1)):A('u'+s,(k*.55,.42,.1),(k*.90,.42,.1),'up')
A('mid',(0,.68,.22),(0,.95,.34),'up');A('c0',RC-V(0,.06,0),RC+V(0,.16,0),'mid')
PB=[];_a=math.radians(17);TL=np.array([[1,0,0],[0,math.cos(_a),-math.sin(_a)],[0,math.sin(_a),math.cos(_a)]])
for i in range(6):a=2*pi*i/6+.3;d=V(math.sin(a),0,math.cos(a));A(f'p{i}',RC+d*.09+V(0,.03,0),RC+d*.36+V(0,.10,0),'c0');PB.append(d)
A('q0',RC+V(0,.10,0),RC+V(0,.34,0),'c0')
# ---------- 이슬 몸 ----------
# (높이, 반폭, 앞, 뒤, 네모짐)
RW=[(.0,1.03,1.00,-1.06,2.2),(.035,1.075,1.045,-1.12,2.2),(.09,1.10,1.06,-1.14,2.2),(.16,1.085,1.075,-1.06,2.15),(.26,.985,1.12,-.90,2.1),(.37,.865,1.15,-.70,2.05),(.48,.770,1.135,-.555,2.),(.60,.715,1.110,-.49,2.),(.72,.640,1.060,-.42,2.),(.84,.545,.975,-.32,2.),(.94,.435,.870,-.18,2.),(1.01,.320,.750,-.02,2.),(1.055,.17,.60,.18,2.),(1.066,.01,.41,.39,2.)]
Q=cat(np.array(RW),np.linspace(0,len(RW)-1,34));nu=64;th=np.linspace(-pi,pi,nu+1);P=np.zeros((len(Q),nu+1,3))
fold=lambda t,y:1+(.030*math.sin(3*t+2.2*y+.5)+.020*math.sin(5*t-5*y+1.)+.010*math.sin(9*t+7*y))*(1-smooth((y-.75)/.3))+.022*math.exp(-((y-.05)/.07)**2)*math.sin(6*t+1)
for i,(y,a,zf,zb,p) in enumerate(Q):
    zc,b=(zf+zb)/2,(zf-zb)/2;x0=RC[0]*float(smooth((y-.45)/.6))
    for j,t in enumerate(th):
        s_,c_=math.sin(t),math.cos(t);k=(abs(c_)**p+abs(s_)**p)**(-1/p)*fold(t,y)
        w=1-.34*float(smooth((-c_)/1.))*(1 if y<.5 else .5)      # 꼬리 쪽으로 갈수록 좁다
        P[i,j]=V(x0+s_*k*a*w,y,zc+c_*k*b)
def ridge(t,y):
    r=0.
    for t0,t1,y0,y1,w,h in ((-.25,-2.0,.92,.20,.055,.030),(.35,1.85,.88,.14,.055,.032),(-.80,-2.75,.62,.10,.050,.026),(.95,2.65,.66,.12,.050,.026),(-.05,.95,.56,.18,.045,.022),(-.35,-1.15,.44,.10,.040,.020),(2.9,2.1,.80,.24,.05,.024),(-2.9,-2.3,.72,.20,.05,.022)):
        q=(t-t0)/(t1-t0)
        if 0<=q<=1:e=(y-(y0+(y1-y0)*smooth(q)))/w;r+=.62*h*math.sin(pi*q)**.5*(math.exp(-e*e*(1. if e>0 else 5.)))
    return float(r)
for i in range(len(Q)):
    for j in range(nu+1):
        o=P[i,j]-V(P[i,:,0].mean(),P[i,j,1],P[i,:,2].mean());P[i,j]+=nz(o+1e-6*Z)*ridge(th[j],Q[i,0])
P[:,-1]=P[:,0]
def nrm(P):
    du=np.roll(P[:,:-1],-1,1)-np.roll(P[:,:-1],1,1);dv=np.gradient(P[:,:-1],axis=0);n=nz(np.cross(du,-dv));return np.concatenate([n,n[:,:1]],1)
O=nrm(P);O=O if O[12,nu//2]@Z>0 else -O
def Wb(p):
    y=p[1];w=dict(ramp(y,[(.10,'body'),(.38,'up'),(.52,'up'),(.80,'mid'),(.92,'mid'),(1.05,'c0')]))
    lo=1-float(smooth((y-.10)/.26));cx,cz=p[0]/1.08,(p[2]-.0)/1.08;r=math.hypot(cx,cz);k=float(smooth((r-.18)/.70))*.92*lo
    a=math.atan2(cx,cz);o={b:v*(1-k) for b,v in w.items()}
    for n,c in (('lf',math.cos(a)),('lb',-math.cos(a)),('wL',math.sin(a)),('wR',-math.sin(a))):
        if c>0 and k>0:o[n]=o.get(n,0)+k*c*c
    hi=float(smooth((y-.16)/.20))*(1-float(smooth((y-.55)/.35)));cz2=(p[2]-.22)/.90;r=math.hypot(p[0]/.85,cz2);k=float(smooth((r-.30)/.65))*.80*hi
    if k>0:
        a=math.atan2(p[0]/.85,cz2);o={b:v*(1-k) for b,v in o.items()}
        for n,c in (('uf',math.cos(a)),('ub',-math.cos(a)),('uL',math.sin(a)),('uR',-math.sin(a))):
            if c>0:o[n]=o.get(n,0)+k*c*c
    return o
i0=m.mark();m.M.add(P,lambda p,i,j:Wb(p),Paint('leg1'),O,True,1.4,'dew')
sy=(487-300)/1.062   # 정면·뒤 원화는 꼭대기가 낮아 세로만 맞춘다
m.paint('dew',i0,g=1.04,ao=.22,top=.25,T={'S':m.PX['S'],'F':(207,256,sy,490),'B':(207,256,sy+4,489)})
# ---------- 장미 ----------
Bt=np.zeros((13,nu+1,3))    # 밑을 막는 판: 몸을 들어도 검은 틈이 안 보인다
for i,q in enumerate(np.linspace(.995,0,13)):Bt[i]=P[0]*V(q,1,q);Bt[i,:,1]=.026*math.sin(min(1,(1-q)*3)*pi/2)
m.M.add(Bt,lambda p,i,j:Wb(p),Paint('leg1',fn=lambda o,H,W,*a:np.broadcast_to(np.array((128,140,164),np.float32),(H,W,3)).copy(),grain=0,ao=.1,top=0),np.broadcast_to(V(0,-1,0),Bt.shape),True,.8,'sole')
def petal(a,r0,r1,h0,h1,w,W,curl=.09,cup=.35,n=9,name='rose',g=1.0,rot=0.):
    """꽃잎: 밑동 r0,h0 → 끝 r1,h1 로 벌어지고 끝이 바깥으로 말린다"""
    d=V(math.sin(a),0,math.cos(a));t_=V(math.cos(a),0,-math.sin(a));C=[];AX=[];AY=[];S=[]
    for q in np.linspace(0,1,n):
        e=smooth(q);r=r0+(r1-r0)*q**1.15;h=h0+(h1-h0)*math.sin(q*pi/2)**1.1-curl*max(0,(q-.70)/.30)**2;C.append(RC+d*r+V(0,h,0));f=math.sin(pi*(.12+.80*q**.85))**.62;f=f*(1-.40*max(0,(q-.90)/.10)**2);S.append((w*f,w*cup*f+.004))
    C=np.array(C);T_=nz(np.gradient(C,axis=0));AX=[nz(t_+Y*rot)]*n;AY=[nz(np.cross(T_[i],AX[i])) for i in range(n)];AY=[v if v@(Y*.8-d)>0 else -v for v in AY]
    sec=[(-1,.86),(-.74,.44),(-.38,.14),(0,.04),(.38,.14),(.74,.44),(1,.86),(.84,.16),(.44,-.24),(0,-.36),(-.44,-.24),(-.84,.16)];i0=m.mark();m.sweep(list(C),AX,AY,S,sec,W,tag='petal',cap=(0,0),dens=1.7);return i0
i0=m.mark()
for i in range(6):   # 바깥 큰 꽃잎
    a=2*pi*i/6+.3;b=f'p{i}';petal(a,.05,(.475,.450,.485,.455,.48,.445)[i],.0,(.110,.165,.095,.155,.105,.170)[i],.300,lambda t,b=b:ramp(t,[(.05,'c0'),(.30,b)]),curl=.055,cup=.34,n=11,rot=(.12,-.1,.08,-.14,.1,-.06)[i])
m.paint('rose',i0,g=1.13,ao=.28,top=.45,T='fit');i0=m.mark()
for i in range(3):   # 봉오리를 감싸는 겹
    a=2*pi*i/3+.10;petal(a,.06,(.300,.285,.305,.28)[i],.03,(.235,.265,.23,.27)[i],.290,lambda t,i=i:ramp(t,[(.1,'c0'),(.6,'q0')]),curl=.045,cup=.60,n=11,rot=(.1,-.12,.1,-.08)[i])
m.paint('rose',i0,g=1.16,ao=.22,top=.45,T='fit')
# 봉오리: 나선으로 감긴 꽃잎 가장자리를 돋을새김
i0=m.mark();nb,nt=26,40;BP=np.zeros((nb,nt+1,3));BO=np.zeros_like(BP);BR=.232
for i in range(nb):
    f=i/(nb-1)*pi*.62
    for j in range(nt+1):
        t=2*pi*(j%nt)/nt;q=(f/(pi*.62)*3.1-t/(2*pi)*1.)%1.;h=.030*(1-q)**2*math.sin(min(1,i/4)*pi/2);d=V(math.sin(f)*math.sin(t),math.cos(f)*.92,math.sin(f)*math.cos(t));BP[i,j]=RC+V(0,.170,0)+d*(BR-.012+h)-V(0,.030,0)*math.exp(-(f/.32)**2);BO[i,j]=d
m.M.add(BP,{'q0':1.},Paint('leg1'),BO,True,1.6,'bud');m.paint('bud',i0,g=1.12,ao=.42,top=.45,T='fit')
m.lathe(RC-V(0,.09,0),Y,[(0,.17),(.05,.15),(.09,.12),(.13,.06),(.14,0)],{'c0':1.},nu=16,tag='calyx',paint=flat_col((120,86,98),ao=.6,top=.2,noise=.08))
for q in m.M.parts:
    if q['tag'] in ('petal','bud','calyx'):q['P']=RC+(q['P']-RC)@TL.T;q['N']=q['N']@TL.T
# 몸속으로 뻗은 옅은 줄기 자국: 장미 아래에서 앞으로 흘러내린다
for a0,a1,y1 in ():
    C=[];U=[]
    for q in np.linspace(0,1,9):y=.985+(y1-.985)*q;t=a0+(a1-a0)*q+.10*math.sin(q*7+a0*9);i=int(np.argmin(np.abs(Q[:,0]-y)));j=int(round((t+pi)/(2*pi)*nu))%nu;C.append(P[i,j]+O[i,j]*.001);U.append(O[i,j])
    m.tube(C,[.011,.009,.006,.002],pos(Wb),nu=5,nv=13,tag='vein',paint=flat_col((140,116,134),ao=.1,top=.2,noise=.1))
if __name__=='__main__':print(m.M.tris(),len(m.M.parts))
