"""R1806 뿌리에 묶인 근위의 기억 — 2D 원화(r1452/01) 그대로의 입체. 앞 +Z, 왼손(뿌리 팔) +X, 키 약 1.76m"""
from lib import *
from sw import SW,HELM,HELMA,FLOWER
S_=.0052
def pf(x,y,z=0.):return V((x-233)*S_,(488-y)*S_,z)
def pb(x,y,z=0.):return V(-(x-271)*S_,(488-y)*S_,z)     # 뒷모습 그림
rs=np.random.RandomState(1806);D_=math.radians
R=Rig();M=Model()
# ================= 뼈대 =================
R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',V(0,.95,-.03),V(0,1.05,-.03),'root');R.add('spine',V(0,1.05,-.03),V(0,1.18,.0),'hips');R.add('chest',V(0,1.18,.0),V(.01,1.38,.05),'spine')
R.add('neck',V(.03,1.40,.07),V(.055,1.40,.16),'chest');R.add('head',V(.055,1.40,.15),V(.06,1.55,.20),'neck')
R.add('clavR',V(-.06,1.42,.02),V(-.255,1.38,.02),'chest');R.add('armR',V(-.255,1.38,.02),V(-.40,1.02,-.03),'clavR');R.add('foreR',V(-.40,1.02,-.03),V(-.49,.74,.05),'armR');R.add('handR',V(-.49,.74,.05),V(-.49,.64,.09),'foreR')
R.add('clavL',V(.08,1.44,-.02),V(.30,1.38,-.01),'chest');R.add('armL',V(.30,1.38,-.01),V(.47,1.00,.03),'clavL');R.add('foreL',V(.47,1.00,.03),V(.555,.72,.10),'armL');R.add('handL',V(.555,.72,.10),V(.57,.60,.13),'foreL')
FG={ # 뿌리 손가락: 뿌리, 마디, 끝, 반지름
 'a':(V(.460,.665,.16),V(.295,.560,.250),V(.270,.415,.300),.049),
 'b':(V(.520,.610,.19),V(.440,.425,.285),V(.405,.235,.280),.052),
 'c':(V(.605,.600,.18),V(.620,.395,.235),V(.612,.190,.205),.053),
 'd':(V(.685,.625,.12),V(.800,.450,.135),V(.822,.265,.095),.049),
 'e':(V(.615,.645,.035),V(.655,.520,-.050),V(.640,.390,-.075),.036)}
_w=V(.555,.72,.10);FG={k:(_w+(a-_w)*1.12,_w+(b-_w)*1.20,_w+(c-_w)*1.22,r*1.20) for k,(a,b,c,r) in FG.items()}   # 원화처럼 몸통만 한 뿌리 손
for k,(a,b,c,r) in FG.items():R.add('f'+k+'0',a,b,'handL');R.add('f'+k+'1',b,c,'f'+k+'0')
for s,q in (('R',-1),('L',1)):
    R.add('thigh'+s,V(.10*q,.93,-.02),V(.145*q,.53,.055),'hips');R.add('shin'+s,V(.145*q,.53,.055),V(.165*q,.115,-.02),'thigh'+s);R.add('foot'+s,V(.165*q,.115,-.02),V(.175*q,.03,.10),'shin'+s);R.add('toe'+s,V(.175*q,.03,.10),V(.18*q,.02,.17),'foot'+s)
SK=[D_(a) for a in (28,80,130,180,-130,-80,-28)]
def skirt(a,v,off=0.):
    b=(1-math.cos(a))/2;y=1.035-(.56+.10*b)*v;rx=np.interp(v,[0,.2,.55,1],[.150,.205,.262,.315])+off;rz=np.interp(v,[0,.2,.55,1],[.128,.170,.212,.250])+off;return V(math.sin(a)*rx,y,math.cos(a)*rz-.025-.03*b*v)
for i,a in enumerate(SK):
    p=[skirt(a,v) for v in (.12,.55,1.)];R.add(f'sk{i}0',p[0],p[1],'hips');R.add(f'sk{i}1',p[1],p[2],f'sk{i}0')
R.add('slv0',V(-.30,1.33,.0),V(-.40,1.20,-.02),'armR');R.add('slv1',V(-.40,1.20,-.02),V(-.50,1.05,-.03),'slv0')
# ================= 물감 =================
BARK=['bark1','bark2','bark3','bark4'];
def moss(o,H,W,hm,wm,r):   # 뿌리 이끼빛: 위쪽 얼룩
    n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),9);n=np.clip(n/(n.std()+1e-6)-.4,0,1)[...,None]*.34;return o*(1-n)+o*np.array([.96,1.03,.74])*n
P_bark=lambda **k:Paint(BARK,len_=.34,wid=.09,around=1,grain=.10,line=.62,fn=moss,**k)
P_barkB=lambda **k:Paint(BARK+['barkB'],len_=.34,wid=.08,around=1,grain=.10,line=.62,gain=1.0,fn=moss,**k)
P_cloth=lambda g=1.,**k:Paint(['cloth1','cloth3','cloth5','cloth1','cloth2'],len_=.30,wid=.085,grain=.10,gain=g*.80,sat=1.12,rim=.10,rimw=.006,side=1.,**k)
P_clothB=lambda g=.86,**k:Paint(['cloth4','cloth1','cloth3'],len_=.30,wid=.085,grain=.10,gain=g,rim=.06,rimw=.006,side=1.,**k)
P_iron=lambda g=1.,**k:Paint(['iron1','iron2','iron3','iron4','iron6'],len_=.15,wid=.13,grain=.06,gain=g*.99,sat=.75,line=.18,crack=.75,cell=.09,**{**dict(rim=.95,rimw=.0065,side=1.3),**k})
P_dark=lambda g=.8:Paint('dark',len_=.12,wid=.08,grain=.10,gain=g)
P_rimc=Paint('iron5',len_=.25,wid=.06,around=1,grain=.06,gain=1.05)
# ================= 몸통 속 =================
zc=lambda y:np.interp(y,[.86,.95,1.05,1.18,1.32,1.46],[-.03,-.03,-.03,.0,.03,.02])
TW=lambda y:ramp(y,[(.96,'hips'),(1.09,'spine'),(1.24,'chest')])
TR=[(1.50,.10,.09),(1.44,.19,.14),(1.34,.215,.165),(1.24,.195,.155),(1.14,.160,.132),(1.05,.146,.122),(.97,.165,.135),(.86,.15,.13)]
loft(M,[(V(.01,y,zc(y)),a,b,X,Z) for y,a,b in TR],lambda v:TW(np.interp(v*(len(TR)-1),range(len(TR)),[t[0] for t in TR])),P_clothB(.72),nu=14,nv=12,tag='torso')
def body(a,y,off=0.):
    ys=[t[0] for t in TR][::-1];rx=np.interp(y,ys,[t[1] for t in TR][::-1])+off;rz=np.interp(y,ys,[t[2] for t in TR][::-1])+off;return V(.01+math.sin(a)*rx,y,zc(y)+math.cos(a)*rz)
bodyn=lambda a:nz(V(math.sin(a),0.1,math.cos(a)))
# 등과 어깨의 뿌리 덩이 속
HC,HR=V(.045,1.41,-.085),V(.285,.215,.205)
def hump(az,el,k=1.):return HC+HR*k*V(math.cos(el)*math.sin(az),math.sin(el),math.cos(el)*math.cos(az))
P=np.zeros((9,17,3));O=np.zeros_like(P)
for i,el in enumerate(np.linspace(1.5,-.9,9)):
    for j,az in enumerate(np.linspace(-np.pi,np.pi,17)):P[i,j]=hump(az,el,.86);O[i,j]=P[i,j]-HC
M.add(P,{'chest':1.},P_dark(1.1),O,True,tag='humpcore',dens=.8)
# ================= 가슴 갑옷 =================
def chestplate():
    nv,nu=7,17;P=np.zeros((nv,nu,3));O=np.zeros_like(P)
    for j,a in enumerate(np.linspace(D_(-104),D_(104),nu)):
        top=1.165+.055*min(1,abs(a)/1.0)**1.2+.02*(abs(a)>1.2);bot=1.055+.012*((j*7)%3-1)
        for i in range(nv):
            v=i/(nv-1);y=top+(bot-top)*v;P[i,j]=body(a,y,.022+.012*math.sin(v*math.pi));P[i,j,2]+=.022*math.exp(-(a/.28)**2)*(1-v);O[i,j]=bodyn(a)
    M.add(P,lambda p,i,j:TW(p[1]),P_iron(.86,rim=.5),O,tag='cuirass')
chestplate()
# 가슴 틈으로 보이는 해진 옷
P=np.zeros((6,9,3));O=np.zeros_like(P)
for j,a in enumerate(np.linspace(D_(-100),D_(30),9)):
    for i,y in enumerate(np.linspace(1.46,1.13,6)):P[i,j]=body(a,y,.010+.006*(j%2));O[i,j]=bodyn(a)
M.add(P,lambda p,i,j:TW(p[1]),P_cloth(.95),O,tag='gambeson')
# 목둘레 두꺼운 쇠테: 오른 어깨 뒤 → 위 → 앞가슴 V → 왼쪽 뿌리 속
col=[V(-.075,1.30,-.20),V(-.135,1.43,-.15),V(-.150,1.545,-.04),V(-.150,1.52,.07),V(-.155,1.40,.155),V(-.120,1.285,.200),V(-.045,1.200,.205),V(.010,1.150,.212),V(.075,1.205,.205),V(.150,1.245,.180)]
tube(M,col,[.014,.019,.021,.021,.020,.019,.019,.020,.018,.012],lambda t:{'chest':1.},P_rimc,nu=7,nv=30,flat=1.25,tag='collar')
# 앞가슴 아래로 늘어진 조각
def plate(C,U,Vd,w,h,W,paint,jag=.25,nu=5,nv=4,curv=.18,seed=0,tag='plate',tilt=0.):
    """찢긴 쇠판: C 윗변 가운데, U 가로, Vd 아래, 아래 가장자리가 들쭉날쭉, 가로로 둥글다"""
    r=np.random.RandomState(seed);U=nz(U);Vd=nz(Vd-U*(Vd@U));N=np.cross(U,Vd);N=N if W is None else N;jj=1-jag*r.rand(nu);js=r.rand((nv))*.10;P=np.zeros((nv,nu,3));sg=1
    for i in range(nv):
        for j in range(nu):
            u=j/(nu-1)*2-1;v=i/(nv-1);wd=w*.5*(1-.10*v+js[i]*(1 if j in(0,nu-1) else 0));P[i,j]=C+U*(u*wd)+Vd*(h*v*(jj[j] if i==nv-1 else 1.))
    return P,N
def shell(center,rad,az0,az1,el0,el1,W,paint,jag=.18,nu=9,nv=6,seed=0,flare=.0,ax=None,tag='shell',lift=0.):
    """어깨판: 타원 껍질. el 위(90°)에서 아래로, 아래 끝은 들쭉날쭉"""
    r=np.random.RandomState(seed);jj=r.rand(nu)*jag;A=np.eye(3) if ax is None else ax;P=np.zeros((nv,nu,3));O=np.zeros_like(P)
    for i in range(nv):
        v=i/(nv-1)
        for j in range(nu):
            u=j/(nu-1);az=D_(az0+(az1-az0)*u);el=D_(el0+(el1-el0)*(v*(1-jj[j]) if i==nv-1 else v*(1-jj[j]*.5)));d=V(math.cos(el)*math.sin(az),math.sin(el),math.cos(el)*math.cos(az));k=1+flare*v**3+lift;P[i,j]=center+A@(rad*d*k);O[i,j]=A@d
    return M.add(P,W,paint,O,tag=tag)
from mo import Rx,Ry,Rz
WS=lambda p,i,j:ramp(-p[0],[(.14,'chest'),(.24,'clavR'),(.34,'armR')])
SHc=V(-.262,1.365,.012)
A_=Rz(-16)
shell(SHc+V(.01,.02,0),V(.178,.170,.200),-178,2,88,2,WS,P_iron(1.05),jag=.30,nu=12,nv=7,seed=3,flare=.08,ax=A_,tag='pauld1')
shell(SHc+V(-.012,-.035,0),V(.170,.168,.190),-168,-12,46,-30,WS,P_iron(.98),jag=.34,nu=10,nv=5,seed=5,flare=.10,ax=A_,tag='pauld2')
shell(SHc+V(.03,-.075,.012),V(.135,.150,.170),-62,14,30,-38,lambda p,i,j:ramp(-p[0],[(.16,'chest'),(.26,'clavR'),(.38,'armR')]),P_iron(.92),jag=.30,nu=6,nv=5,seed=8,flare=.06,tag='pauld3')
shell(SHc+V(.03,-.075,-.012),V(.135,.150,.170),166,232,30,-34,lambda p,i,j:ramp(-p[0],[(.16,'chest'),(.26,'clavR'),(.38,'armR')]),P_iron(.80),jag=.30,nu=6,nv=5,seed=9,flare=.06,tag='pauld4')
# ================= 투구 =================
H0=V(.062,1.390,.200);HX=Ry(3)@Rx(-3)
def helm():
    # 그림은 앞에서 곧장 비춘다: 화소 → 투구 자리
    # 원화 투구: x 221~272, y 186~262 / 가운데 247, 챙 226, 턱 258
    prof=[(.168,.012,.012,-.03),(.155,.055,.062,-.028),(.125,.088,.098,-.02),(.080,.106,.118,-.01),(.035,.112,.124,.0),(-.008,.111,.126,.006),(-.035,.104,.128,.010)]
    nu,nv=20,13;t=np.linspace(0,len(prof)-1,nv);q=cat(np.array(prof),t);th=np.linspace(-np.pi,np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);L=np.zeros((nv,nu+1,2))
    for i in range(nv):
        y,rx,rz,z=q[i]
        for j,a in enumerate(th):
            r=1+.10*math.exp(-(a/.30)**2)*min(1,i/4);p=V(math.sin(a)*rx,y,z+math.cos(a)*rz*r);P[i,j]=H0+HX@p;O[i,j]=HX@V(math.sin(a),.25 if i else 2,math.cos(a))
    P[:,-1]=P[:,0];M.add(P,{'head':1.},Paint('iron1',fn=proj('dome'),ao=.8),O,True,1.7,'helm')
    # 챙: 톱니진 아래 끝이 살짝 들린다
    P=np.zeros((4,17,3));O=np.zeros_like(P);jj=np.array([0,.4,.1,.6,.2,.8,.3,.9,1.5,.9,.3,.8,.2,.6,.1,.4,0])*.012
    for j,a in enumerate(np.linspace(D_(-112),D_(112),17)):
        for i in range(4):
            v=i/3;y=.012-.040*v-jj[j]*(v**2)-.012*math.exp(-(a/.3)**2)*v;k=1.03+.075*v;r=1+.12*math.exp(-(a/.30)**2);P[i,j]=H0+HX@V(math.sin(a)*.112*k,y,.004+math.cos(a)*.126*k*r);O[i,j]=HX@V(math.sin(a),.2,math.cos(a))
    M.add(P,{'head':1.},Paint('iron1',len_=.12,wid=.12,gain=1.12,rim=.85,rimw=.006,grain=.05),O,tag='brim',dens=1.7)
    # 새 부리 얼굴 가리개: 앞 모서리, 턱으로 모인다
    vz=[(-.020,.098,.126),(-.055,.090,.128),(-.095,.066,.120),(-.135,.036,.098),(-.172,.006,.070)]
    nu,nv=14,11;q=cat(np.array(vz),np.linspace(0,len(vz)-1,nv));P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        y,rx,rz=q[i]
        for j,a in enumerate(np.linspace(D_(-100),D_(100),nu+1)):
            u=a/D_(100);x=rx*(u if abs(u)<.72 else math.copysign(.72+(abs(u)-.72)*1.0,u));z=.012+rz*(1.10-.62*abs(u)-.75*max(0,abs(u)-.62)**1.3*1.6);P[i,j]=H0+HX@V(x,y,z);O[i,j]=HX@V(u*.8,-.1,1)
    M.add(P,{'head':1.},Paint('iron1',fn=proj('visor'),ao=.25,gain=1.4),O,tag='visor',dens=2.2)
    # 투구 테: 이마 둘레를 두른 굵은 쇠테
    hoop=[H0+HX@V(math.sin(a)*.122,.02+math.cos(a)*.150+.0,.045-.03*math.cos(a)) for a in np.linspace(D_(-112),D_(112),15)]
    tube(M,hoop,[.010,.014,.016,.014,.010],lambda t:{'head':1.},P_rimc,nu=6,nv=17,flat=1.5,up=Z,tag='hoop',dens=1.4)
def proj(kind):
    h,w=HELM.shape[:2]
    def f(o,H,W,hm,wm,r):
        uu=np.linspace(-1,1,W)
        if kind=='dome':
            a=uu*np.pi;x=np.sin(a);back=np.cos(a)<0;x=np.where(back,np.sign(x)*(2-np.abs(x))*.0+x*.92,x);v=np.linspace(0,1,H);px=(247-221+x*20.5)*6;py=(195+v*31-186)*6;mx=np.tile(px[None],(H,1));my=np.tile(py[:,None],(1,W))
        else:
            v=np.linspace(0,1,H);hw=np.interp(v,[0,.25,.6,1],[17.5,15.5,9.5,1.5]);mx=(247-221+uu[None]*hw[:,None])*6;my=np.tile(((229+v*28)-186)[:,None]*6,(1,W))
        c=cv2.remap(HELM.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        if kind=='dome':
            b=np.clip((np.abs(uu)-.50)/.12,0,1)[None,:,None];b=b*b*(3-2*b);c=c*(1-b)+np.clip(o*.86,0,255)*b
        return c
    return f
helm()
nk=[(V(.02,1.45,.02),.105,.085),(V(.035,1.42,.08),.095,.085),(V(.052,1.395,.14),.088,.085),(H0+V(0,-.03,-.02),.086,.088)]
loft(M,[(c,a,b,X,nz(V(0,.80,.60))) for c,a,b in nk],lambda v:ramp(v,[(.1,'chest'),(.5,'neck'),(.95,'head')]),P_cloth(.72),nu=10,nv=7,tag='neckcloth')
# ================= 허리띠 =================
def belt(y,tilt,w,off,paint,W,a0=-180,a1=180,nu=22):
    P=np.zeros((3,nu+1,3));O=np.zeros_like(P)
    for j,a in enumerate(np.radians(np.linspace(a0,a1,nu+1))):
        for i,d in enumerate((w/2,0,-w/2)):P[i,j]=body(a,y+tilt*math.sin(a)+d,off+(.006 if i==1 else 0));O[i,j]=bodyn(a)
    M.add(P,W,paint,O,a1-a0==360,1.2,'belt')
P_lea=Paint('leather',len_=.40,wid=.04,grain=.08,gain=1.05,rim=.2,rimw=.004)
def turn(p):   # 가로로 두르는 띠에 세로 그림을 눕혀 쓴다
    q=Paint(p.names,p.len_,p.wid,grain=0);
    def f(o,H,W,hm,wm,r):c=q.make(W,H,wm,hm,SW,r);return np.transpose(c,(1,0,2))*p.gain
    return Paint(p.names,fn=f,grain=0)
belt(1.045,-.012,.050,.020,turn(P_lea),{'hips':.5,'spine':.5});belt(1.028,.030,.036,.028,turn(P_lea),{'hips':.7,'spine':.3})
# 앞 고리와 늘어진 끈
rc=skirt(D_(-32),.17,.050);tt=np.linspace(0,2*np.pi,13);tube(M,[rc+X*math.cos(a)*.021+Y*math.sin(a)*.023 for a in tt],[.0062],lambda t:{'hips':1.},P_rimc,nu=5,nv=17,tag='ring')
def strap(pts,w,Wf,paint,N,tag='strap',nv=9):
    C=cat(np.array(pts),np.linspace(0,len(pts)-1,nv));T=nz(np.gradient(C,axis=0));Nn=np.array([nz(V(c[0],0,c[2]+.02)) for c in C]) if N is None else np.tile(N,(nv,1));Xd=np.cross(T,Nn);h=np.r_[np.ones(nv-1),.25]*w/2;sheet(M,C,Xd,Nn,h,h,Wf,paint,nc=3,bulge=.08,tag=tag,dens=1.2)
strap([body(D_(28),1.10,.035),body(D_(2),1.05,.045),rc+V(.012,.02,.0)],.024,{'hips':.6,'spine':.4},P_lea,None)
strap([rc-V(0,.02,-.004),skirt(D_(-34),.45,.045),skirt(D_(-36),.72,.040)],.026,lambda v:mix((1-v,{'hips':1.}),(v,{'sk60':.6,'sk61':.4})),P_lea,None)
strap([body(D_(180),1.03,.035),skirt(D_(180),.30,.045),skirt(D_(180),.62,.052),skirt(D_(180),.90,.052)],.034,lambda v:ramp(v,[(.1,'hips'),(.4,'sk30'),(.85,'sk31')]),P_lea,None,nv=11)
# ================= 치마 누더기 =================
def wsk(a,v):
    r=max(0,1-v/.22);d=[(((a-b+math.pi)%(2*math.pi))-math.pi,i) for i,b in enumerate(SK)];lo=min([t for t in d if t[0]>=0],default=min(d,key=lambda t:abs(t[0])));hi=max([t for t in d if t[0]<0],default=lo);f=0 if lo is hi else float(smooth(lo[0]/(lo[0]-hi[0]+1e-9)));ch=lambda i:ramp(v,[(.35,f'sk{i}0'),(.85,f'sk{i}1')])
    return mix((r,{'hips':1.}),(1-r,mix((1-f,ch(lo[1])),(f,ch(hi[1])))))
# 속 치마(다리 사이 어둠)
P=np.zeros((5,17,3));O=np.zeros_like(P);aa=np.linspace(-np.pi,np.pi,17)
for i in range(5):
    for j,a in enumerate(aa):v=i/4*(.66+.09*((j*5)%3-1)*(i==4));P[i,j]=skirt(a,v,-.030);O[i,j]=V(math.sin(a),0,math.cos(a))
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:wsk(aa[j],i/4*.66),P_clothB(.62),O,True,.6,'under')
def rag(a0,v0,v1,w,off,paint,seed,drift=0.,tails=2,surf=skirt,wf=wsk,flare=.03,nv=8,tag='rag',curl=0.):
    """끝이 갈라진 천 한 가닥(갈래마다 따로 한 장)"""
    r=np.random.RandomState(seed)
    for k in range(tails):
        c=(k-(tails-1)/2)*w*.52 if tails>1 else 0.;L=v1*(1 if k==0 else .72+.22*r.rand());C=[];Xd=[];N=[];hl=[];hr=[];ang=[]
        for i in range(nv):
            t=i/(nv-1);v=v0+(L-v0)*t;a=a0+drift*t+r.normal()*.006;p=surf(a,min(v,1.25),off+flare*t*t+.004*k);e=.02;ta=nz(surf(a+e,min(v,1.25),off)-surf(a-e,min(v,1.25),off));n=nz(np.cross(ta,V(0,1,0)));n=n if n@V(p[0],0,p[2]+.02)>0 else -n
            sp=c*(.35+.95*t);p=p+ta*sp+n*curl*t*t;q=np.interp(t,[0,.3,.72,1],[.95,1.,.70,.04]);jl,jr=1-.30*r.rand()*(i%2),1-.30*r.rand()*((i+1)%2);C.append(p);Xd.append(ta);N.append(n);hl.append(w*.5*q*jl*(.72 if tails>1 else 1));hr.append(w*.5*q*jr*(.72 if tails>1 else 1));ang.append((a,v))
        WW=[wf(a,min(v,1.)) for a,v in ang];sheet(M,np.array(C),np.array(Xd),np.array(N),hl,hr,lambda t:WW[int(round(t*(nv-1)))],paint,nc=3,bulge=.10,tag=tag,nb=.3)
sd=100
for ring,(n,off,v0,lo,hi,w) in enumerate(((13,.004,.10,.86,1.08,.105),(13,.020,.08,.66,.92,.100),(12,.036,.06,.42,.66,.088))):
    for i in range(n):
        a=-math.pi+2*math.pi*(i+.5*(ring%2)+.18*rs.normal())/n;f=abs((a+math.pi)%(2*math.pi)-math.pi)
        if ring>0 and D_(-44)<((a+math.pi)%(2*math.pi)-math.pi)<D_(-4):continue      # 오른 허벅지 앞은 쇠판 자리
        L=lo+(hi-lo)*rs.rand();L=L*(.92 if f<.5 else 1.);sd+=1;rag(a,v0,L,w*(.9+.3*rs.rand()),off,(P_clothB(.80) if f>2.0 else P_cloth(.92+.12*rs.rand())) if ring else P_clothB(.74),sd,drift=.07*rs.normal(),tails=2 if rs.rand()<.75 else 1)
# 허리 쇠판 자락
def tass(a,v0,h,w,off,seed,g=1.,jag=.30,lean=0.,W=None):
    r=np.random.RandomState(seed);nu,nv=5,5;P=np.zeros((nv,nu,3));O=np.zeros_like(P);jj=r.rand(nu)*jag
    for i in range(nv):
        for j in range(nu):
            u=j/(nu-1)*2-1;v=i/(nv-1);vv=v0+h*v*(1-jj[j]*(v**2));aa_=a+u*w*.5*(1+.10*v)+lean*v;P[i,j]=skirt(aa_,vv,off+.016*v);O[i,j]=V(math.sin(aa_),.1,math.cos(aa_))
    M.add(P,W or (lambda p,i,j:mix((1-.55*i/4,{'hips':1.}),(.55*i/4,wsk(a,.5)))),P_iron(g),O,tag='tasset')
for a,h,w,g,l in ((-62,.20,.62,.86,0),(-20,.27,.66,1.02,.05),(42,.17,.50,.84,.08),(80,.17,.62,.80,0),(-100,.17,.55,.80,0),(124,.17,.55,.74,0),(158,.18,.50,.74,-.05),(-150,.20,.60,.80,.04)):tass(D_(a),.02,h,w,.050,int(a)+400,g,lean=l)
tass(D_(-158),.30,.26,.34,.050,77,.82,.4,lean=.06,W=lambda p,i,j:wsk(D_(-158),.35+.3*i/4));tass(D_(-152),.52,.34,.36,.046,78,.84,.45,lean=.08,W=lambda p,i,j:wsk(D_(-152),.6+.35*i/4));tass(D_(150),.30,.34,.34,.048,79,.80,.45,lean=-.10,W=lambda p,i,j:wsk(D_(150),.4+.35*i/4))
# ================= 다리 =================
def lerp(a,b,t):return a*(1-t)+b*t
for s,q in (('R',-1),('L',1)):
    h,k,a=R.J['thigh'+s],R.J['shin'+s],R.J['foot'+s];th,sh,ft='thigh'+s,'shin'+s,'foot'+s
    loft(M,[(lerp(h,k,-.02),.095,.10,X,Z),(lerp(h,k,.4),.092,.098,X,Z),(lerp(h,k,.8),.078,.085,X,Z),(lerp(k,a,.05),.070,.078,X,Z),(lerp(k,a,.3),.066,.072,X,Z)],lambda v:ramp(v,[(.05,'hips'),(.2,th),(.62,th),(.86,sh)]),Paint('greave',len_=.2,wid=.10,around=1,gain=.95,grain=.10),nu=10,nv=9,tag='leg')
    def gstep(th_,v):return 1+.085*((v*4)%1)*(1 if v<.99 else 0)
    loft(M,[(lerp(k,a,.02),.074,.082,X,Z),(lerp(k,a,.22),.076,.082,X,Z),(lerp(k,a,.50),.068,.076,X,Z),(lerp(k,a,.78),.058,.064,X,Z),(lerp(k,a,.99),.062,.072,X,Z)],lambda v:ramp(v,[(-.12,th),(.10,sh),(.9,sh),(1.06,ft)]),Paint('greave',len_=.17,wid=.12,around=0,fn=None,grain=.06,gain=1.04,crack=.55,cell=.11),nu=12,nv=17,disp=gstep,tag='greave')
    # 무릎 아래로 겹친 앞판(발목 위 톱니)
    for i,(t,rad,hh,g) in enumerate(((.14,.084,.15,.94),)):
        c=lerp(k,a,t);P=np.zeros((4,9,3));O=np.zeros_like(P);r=np.random.RandomState(int(50+i+q))
        for j,b in enumerate(np.linspace(D_(-105),D_(105),9)):
            dn=.30*r.rand()
            for ii in range(4):vv=ii/3;P[ii,j]=c+V(math.sin(b)*rad*(1+.02*vv),-hh*vv*(1-dn*vv)-.03*math.exp(-(b/.5)**2)*vv,math.cos(b)*rad*1.08*(1+.02*vv)+.004);O[ii,j]=V(math.sin(b),.1,math.cos(b))
        M.add(P,{sh:1.},P_iron(g),O,tag='shinplate')
    # 장화: 뒤꿈치→코, 발등에 마디 턱
    dx=nz(R.T['toe'+s]*V(1,0,1)-a*V(1,0,1));sx=V(dx[2],0,-dx[0]);b0=a*V(1,0,1)
    bz=[(-.075,.030,.040,.060),(-.058,.048,.060,.072),(-.01,.054,.068,.078),(.05,.055,.056,.064),(.10,.058,.047,.054),(.145,.056,.038,.045),(.185,.040,.028,.036),(.205,.010,.010,.030)]
    loft(M,[(b0+dx*z+Y*(c-.004-.010*(z<0)),w,hh,sx,Y) for z,w,hh,c in bz],lambda v:ramp(v,[(.55,ft),(.75,'toe'+s)]),Paint('boot',len_=.12,wid=.15,grain=.05,gain=1.0,around=1,crack=.45,cell=.12),nu=12,nv=18,disp=lambda th_,v:1+.075*((v*5.2)%1)*np.clip(np.cos(th_)+.2,0,1)*(v>.2)*(v<.93),tag='boot',dens=1.2)
    # 밑창
    zz=np.linspace(-.088,.200,11);hw=np.interp(zz,[-.088,-.06,0,.10,.16,.19,.20],[.018,.044,.049,.055,.050,.032,.014]);P=np.zeros((11,5,3));O=np.zeros_like(P)
    for i,(z,w) in enumerate(zip(zz,hw)):
        for j,(u,y) in enumerate(((-1,.018),(-1.01,.002),(0,.0),(1.01,.002),(1,.018))):P[i,j]=b0+dx*z+sx*(u*w)+Y*y;O[i,j]=sx*u+V(0,-.6,0)
    M.add(P,lambda p,i,j:ramp(zz[i],[(.08,ft),(.14,'toe'+s)]),Paint('leather',len_=.3,wid=.15,gain=.80),O,tag='sole',dens=.7)
# 오른 허벅지 앞 겹판 셋(원화에서 가장 밝은 쇠)
for i,(y,hh,rx,g) in enumerate(((.775,.135,.112,1.10),(.665,.125,.108,1.04),(.560,.120,.100,.98))):
    t=(R.J['thighR'][1]-y)/(R.J['thighR'][1]-R.J['shinR'][1]);c=lerp(R.J['thighR'],R.J['shinR'],t);P=np.zeros((5,11,3));O=np.zeros_like(P);r=np.random.RandomState(20+i)
    for j,b in enumerate(np.linspace(D_(-100),D_(78),11)):
        dn=.34*r.rand();up=-.030*math.cos(b*1.1)
        for ii in range(5):vv=ii/4;P[ii,j]=c+V(math.sin(b)*rx*(1+.10*vv),.03-up*.0+.022*math.cos(b)-hh*vv*(1-dn*vv*vv),math.cos(b)*(rx+.030)*(1+.12*vv));O[ii,j]=V(math.sin(b),.1,math.cos(b))
    M.add(P,(lambda p,ii,j,i=i:mix((1-.22*i,{'thighR':1.}),(.22*i,{'shinR':1.}))) if i else {'thighR':.9,'hips':.1},P_iron(g,rim=.75),O,tag='cuisse')
for i,(y,rx) in enumerate(((.62,.098),)):   # 왼 무릎 판
    c=lerp(R.J['thighL'],R.J['shinL'],.80);P=np.zeros((4,9,3));O=np.zeros_like(P);r=np.random.RandomState(31)
    for j,b in enumerate(np.linspace(D_(-85),D_(95),9)):
        dn=.4*r.rand()
        for ii in range(4):vv=ii/3;P[ii,j]=c+V(math.sin(b)*rx*(1+.08*vv),.04-.15*vv*(1-dn*vv),math.cos(b)*(rx+.012)*(1+.10*vv));O[ii,j]=V(math.sin(b),.1,math.cos(b))
    M.add(P,{'thighL':.75,'shinL':.25},P_iron(.80),O,tag='cuisse')
# ================= 오른팔과 단검 =================
sh,el,wr=R.J['armR'],R.J['foreR'],R.J['handR'];ax1=nz(el-sh);ax2=nz(wr-el)
def perp(d,f):f=nz(f-d*(f@d));return np.cross(f,d)*-1.,f
def limb(p,q,rows,W,paint,nu=10,nv=None,disp=None,tag='arm',dens=1.):
    d=nz(q-p);xx,ff=perp(d,Z);loft(M,[(lerp(p,q,t),a,b,xx,ff) for t,a,b in rows],W,paint,nu,nv,None,disp,tag,dens)
WU=lambda v:ramp(v,[(.10,'clavR'),(.28,'armR'),(.86,'armR'),(1.05,'foreR')])
limb(sh,el,[(-.05,.075,.08),(.3,.074,.078),(.7,.064,.068),(1.02,.056,.06)],WU,P_dark(1.25),nu=9,nv=6)
limb(el,wr,[(-.05,.055,.058),(.5,.050,.053),(1.0,.040,.044)],{'foreR':1.},P_dark(1.2),nu=8,nv=4)
def cuffp(p,q,t0,t1,r0,r1,W,g,seed,n=11,jag=.16,tag='cuff'):
    d=nz(q-p);xx,ff=perp(d,Z);r=np.random.RandomState(seed);jj=r.rand(n)*jag;jj[-1]=jj[0];nv=5;P=np.zeros((nv,n,3));O=np.zeros_like(P)
    for i in range(nv):
        v=i/(nv-1)
        for j,b in enumerate(np.linspace(-np.pi,np.pi,n)):rr=r0+(r1-r0)*v**1.6+.006*math.sin(v*math.pi);o=xx*math.sin(b)+ff*math.cos(b);P[i,j]=lerp(p,q,t0+(t1-t0)*v*(1-jj[j]*v))+o*rr;O[i,j]=o
    P[:,-1]=P[:,0];M.add(P,W,P_iron(g),O,True,1.15,tag)
cuffp(sh,el,.70,1.06,.072,.092,{'armR':1.},1.08,41,jag=.10);cuffp(el,wr,.02,.36,.074,.074,{'foreR':1.},1.0,42);cuffp(el,wr,.30,.66,.062,.066,{'foreR':1.},.98,43);cuffp(el,wr,.60,.92,.054,.066,{'foreR':1.},1.05,44)
HA=nz(V(.05,-.93,.36));hp=wr+HA*.055
cuffp(wr-ax2*.03,wr+HA*.06,0.,1.,.050,.064,{'handR':1.},1.05,45,jag=.25)
# 칼: 주먹 안쪽을 지나 아래-안-앞으로
BD=nz(V(.36,-.86,.36));GR=wr+HA*.082+V(.012,0,.012);BX=nz(np.cross(BD,V(.2,.2,1.)));BN=np.cross(BX,BD)
loft(M,[(wr+HA*.02,.040,.046,BX,BN),(wr+HA*.06,.050,.056,BX,BN),(wr+HA*.11,.050,.054,BX,BN),(wr+HA*.142,.022,.026,BX,BN)],{'handR':1.},Paint('greave',len_=.2,wid=.1,around=1,gain=.80),nu=9,nv=7,tag='fist')
for i in range(4):
    o=GR+BD*(-.036+.024*i);c=[o+BN*(-.030)+BX*.036,o+BN*.026+BX*.044,o+BN*.050+BX*.004,o+BN*.034-BX*.034,o-BN*.006-BX*.040];tube(M,c,[.013,.0145,.0145,.013,.010],lambda t:{'handR':1.},Paint('greave',len_=.1,wid=.05,around=1,gain=.95),nu=6,nv=9,tag='finger')
tube(M,[GR-BD*.105,GR-BD*.06,GR+BD*.07],[.013,.013,.013],lambda t:{'handR':1.},P_lea,nu=6,nv=4,tag='grip')
# 자루 끝 구슬, 코등이
def ball(c,r,axis,paint,W,n=7,nu=9,tag='ball',sq=1.):
    xx=nz(np.cross(axis,V(.3,.4,.8)));yy=np.cross(axis,xx);P=np.zeros((n,nu+1,3));O=np.zeros_like(P)
    for i,e in enumerate(np.linspace(1.45,-1.45,n)):
        for j,b in enumerate(np.linspace(0,2*np.pi,nu+1)):d=xx*math.cos(e)*math.cos(b)+yy*math.cos(e)*math.sin(b)+axis*math.sin(e)*sq;P[i,j]=c+d*r;O[i,j]=d
    P[:,-1]=P[:,0];M.add(P,W,paint,O,True,1.,tag)
ball(GR-BD*.125,.030,-BD,Paint('iron3',len_=.1,wid=.1,around=1,gain=.9),{'handR':1.},tag='pommel')
loft(M,[(GR+BD*.062,.030,.016,BX,BN),(GR+BD*.070,.056,.026,BX,BN),(GR+BD*.084,.056,.026,BX,BN),(GR+BD*.092,.026,.014,BX,BN)],{'handR':1.},P_rimc,nu=10,nv=5,tag='guard')
bl=[(.085,.024),(.15,.031),(.24,.033),(.32,.027),(.395,.016),(.440,.002)]
P=np.zeros((9,5,3));O=np.zeros_like(P);tq=np.linspace(0,5,9);q=cat(np.array(bl),tq);jr=np.random.RandomState(4)
for i,(d,w) in enumerate(q):
    e=1-.12*jr.rand()*(0<i<8)
    for j,(x,n) in enumerate(((0,.0085),(1,0),(0,-.0085),(-1,0),(0,.0085))):P[i,j]=GR+BD*d*1.08+BX*(x*w*e*1.4)+BN*(n*min(1,w/.02));O[i,j]=BX*x+BN*n*120
def bladep(o,H,W,hm,wm,r):
    u=(np.arange(W)+.5)/W*4;f=u%1.;edge=np.minimum(np.abs(u-1),np.abs(u-3));k=np.where((u%2)<1,1.08,.84)[None,:,None];c=o*k;c=c+(np.array([228,220,212.])-c)*(np.exp(-(edge/.16)**2)*.85)[None,:,None];return c
M.add(P,{'handR':1.},Paint('blade',len_=.36,wid=.06,gain=1.0,fn=bladep,ao=.4),O,True,2.,'blade')
# 소매 누더기: 어깨판 밑에서 팔 바깥·뒤로
def slv(a,v,off=0.):
    c=lerp(sh,el,-.05+.72*v)+V(-.035,0,0)*v;d=ax1;xx,ff=perp(d,Z);r=.105+.045*v+off;return c+(xx*math.sin(a)+ff*math.cos(a))*r
xx_,ff_=perp(ax1,Z);sgo=1 if xx_@X<0 else -1
def wsl(a,v):return ramp(v,[(.05,'armR'),(.42,'slv0'),(.95,'slv1')])
for i,(a,v1,g,w) in enumerate([(-10,.62,.95,.085),(18,.84,1.,.09),(44,1.02,.98,.09),(70,1.18,1.,.095),(96,1.22,.98,.10),(122,1.12,.92,.095),(150,.98,.86,.09),(178,.80,.80,.09),(58,.66,1.06,.09),(88,.76,1.08,.095),(116,.72,.98,.09),(30,.56,1.05,.085)]):
    rag(D_(a)*sgo,.0,v1,w,.0 if i<8 else .018,P_cloth(g) if a<140 else P_clothB(.9),200+i,drift=.06*sgo*rs.normal(),tails=2,surf=slv,wf=wsl,flare=.05,tag='sleeve')
# ================= 뿌리 =================
def onhump(pts,k):return [hump(D_(a),D_(e),kk*k) for a,e,kk in [(p+(1.,))[:3] for p in pts]]
CH=lambda t:{'chest':1.}
def root(ctrl,rad,W,seed,nu=6,nv=16,paint=None,tag='root',wob=.012,**k):
    r=np.random.RandomState(seed);c=np.asarray(ctrl,float);c=c+r.normal(size=c.shape)*wob*np.r_[0,np.ones(len(c)-2),0][:,None];ph=r.rand()*6
    tube(M,c,rad,W,paint or P_bark(gain=.92+.16*r.rand()),nu=nu,nv=nv,tag=tag,bump=lambda th,v:1+.13*np.sin(3*th+9*v+ph)+.07*np.sin(2*th-17*v+ph*2),**k)
WL=lambda a=.35,b=.8:(lambda t:ramp(t,[(a,'chest'),(b,'clavL')]))
# 어깨 위를 넘어 앞가슴으로 흘러내리는 굵은 줄기(원화 앞모습 투구 왼쪽)
for i,(p,r_) in enumerate((
 ([(-60,52),(-10,72),(40,58),(62,30),(58,4),(40,-22)],(.022,.030,.032,.030,.026,.016)),
 ([(-100,40),(-150,74),(60,70),(74,40),(70,12),(58,-14),(44,-36)],(.020,.028,.032,.031,.028,.022,.014)),
 ([(-90,60),(-60,84),(88,66),(92,38),(86,10),(80,-20)],(.020,.027,.032,.034,.032,.026)),
 ([(-30,50),(20,62),(56,44),(52,16),(34,-6),(24,-30)],(.018,.026,.027,.026,.022,.012)),
 ([(-45,38),(-5,54),(30,46),(40,24),(30,6)],(.016,.023,.024,.022,.013)))):root(onhump(p,1.02),r_,WL(.55,1.1) if i<3 else CH,300+i,nv=20)
for i,(p,r_) in enumerate((
 ([(-120,30),(-100,66),(20,82),(70,56),(86,26),(96,-6)],(.022,.030,.036,.038,.036,.026)),
 ([(-70,30),(-60,64),(24,70),(50,42),(50,12),(62,-12),(56,-36)],(.020,.028,.033,.034,.031,.026,.016)),
 ([(-140,50),(150,78),(100,58),(100,30),(94,4)],(.022,.030,.036,.038,.030)),
 ([(-20,34),(8,44),(24,28),(26,8)],(.016,.024,.024,.014)))):root(onhump(p,1.07),r_,WL(.55,1.1),320+i,nv=20)
# 등: 허리에서 엇갈려 올라 어깨를 감는다(원화 뒷모습)
back=[([V(-.02,1.07,-.165),pb(258,262,-.215),pb(240,240,-.26),pb(246,218,-.29),pb(262,205,-.30),pb(258,188,-.26),pb(268,172,-.18)],(.016,.022,.026,.028,.028,.026,.020)),
 ([V(.06,1.07,-.155),pb(262,268,-.21),pb(282,252,-.24),pb(286,232,-.27),pb(272,212,-.30),pb(262,196,-.28),pb(280,182,-.21),pb(300,190,-.14)],(.015,.021,.024,.026,.028,.028,.026,.018)),
 ([V(-.09,1.09,-.14),pb(284,262,-.20),pb(268,250,-.24),pb(252,232,-.28),pb(238,214,-.29),pb(226,206,-.24)],(.015,.020,.024,.027,.028,.022)),
 ([V(.11,1.12,-.12),pb(246,250,-.21),pb(258,226,-.28),pb(276,208,-.29),pb(292,200,-.24),pb(304,196,-.16)],(.015,.022,.027,.028,.025,.018)),
 ([pb(300,262,-.16),pb(286,240,-.24),pb(268,226,-.29),pb(250,206,-.29),pb(244,186,-.22),pb(250,170,-.12)],(.014,.021,.027,.029,.027,.020)),
 ([pb(236,268,-.17),pb(232,240,-.24),pb(246,216,-.29),pb(268,196,-.29),pb(284,176,-.20),pb(290,170,-.08)],(.016,.024,.028,.029,.026,.018))]
back+=[([V(-.13,1.12,-.10),pb(300,240,-.19),pb(292,214,-.23),pb(276,194,-.25),pb(256,178,-.19),pb(238,176,-.10)],(.018,.026,.030,.030,.028,.020)),
 ([V(.14,1.10,-.09),pb(240,262,-.20),pb(228,238,-.23),pb(222,216,-.24),pb(234,196,-.23),pb(256,186,-.22),pb(276,172,-.15)],(.018,.026,.030,.031,.030,.028,.020)),
 ([V(.02,1.06,-.17),pb(272,262,-.21),pb(262,244,-.25),pb(270,222,-.285),pb(284,204,-.26),pb(288,186,-.19),pb(276,168,-.10)],(.018,.026,.030,.032,.030,.028,.020)),
 ([pb(292,270,-.15),pb(276,256,-.215),pb(256,252,-.24),pb(238,256,-.20)],(.016,.024,.026,.018)),
 ([pb(248,276,-.16),pb(264,250,-.235),pb(290,246,-.21),pb(304,250,-.14)],(.016,.024,.024,.016))]
back=[(p,tuple(x*1.45 for x in r_)) for k,(p,r_) in enumerate(back) if k in (0,2,4,6,8)]
for i,(p,r_) in enumerate(back):root(p,r_,lambda t:ramp(t,[(-.05,'spine'),(.22,'chest')]),330+i,nv=22,paint=P_barkB())
def lame(y0,y1,rx,rz,a0,a1,z0,tilt,g_,seed,W,jag=.24,nu=15,nv=6):
    r=np.random.RandomState(seed);jj=r.rand(nu)*jag;jj[1::2]*=.35;P=np.zeros((nv,nu,3));O=np.zeros_like(P);A=Rz(tilt)
    for i in range(nv):
        v=i/(nv-1)
        for j in range(nu):
            u=j/(nu-1);a=D_(a0+(a1-a0)*u);b=.92+.13*math.sin(min(1,v*1.15)*math.pi*.5)+.035*v**4;arc=.055*(1-(2*u-1)**2);y=y0+(y1-y0)*v*(1-jj[j]*v*v)-arc*v;d=V(math.sin(a)*rx*b,0,math.cos(a)*rz*b);P[i,j]=V(-.01,0,z0)+A@(V(d[0],y-1.35,d[2]))+V(0,1.35,0);O[i,j]=A@nz(V(math.sin(a),.35-.3*v,math.cos(a)))
    M.add(P,W,P_iron(g_,rim=1.),O,tag='backplate',dens=1.15)
WB_=lambda p,i,j:ramp(p[1],[(1.08,'spine'),(1.26,'chest')])
lame(1.27,1.075,.235,.255,118,258,-.02,4,.92,81,WB_)
lame(1.43,1.215,.285,.300,112,262,-.02,6,1.0,82,WB_)
lame(1.60,1.365,.275,.280,122,270,-.02,9,1.08,83,lambda p,i,j:{'chest':1.})
# 가슴 틈의 잔뿌리
for i,(p,r_) in enumerate((([V(-.12,1.44,.13),V(-.075,1.36,.185),V(-.10,1.27,.195),V(-.04,1.20,.195)],(.010,.014,.013,.008)),([V(-.05,1.47,.12),V(-.085,1.33,.18),V(-.045,1.25,.20),V(-.09,1.18,.185)],(.009,.012,.011,.007)),([V(.02,1.27,.19),V(-.04,1.24,.20),V(-.09,1.29,.19),V(-.13,1.22,.17)],(.008,.011,.011,.007)),([V(.13,1.27,.17),V(.16,1.18,.165),V(.12,1.12,.17),V(.16,1.04,.14)],(.014,.018,.016,.008)),([V(.18,1.33,.12),V(.215,1.22,.12),V(.18,1.14,.13),V(.20,1.05,.10)],(.016,.020,.017,.008)),([V(.20,1.30,-.06),V(.225,1.18,-.02),V(.19,1.08,.0),V(.19,1.0,.02)],(.016,.020,.016,.008)))):root(p,r_,lambda t:ramp(t,[(.55,'chest'),(1.05,'spine')]),360+i,nu=5,nv=13,wob=.006)
# ---- 큰 팔
sL,eL,wL,hL=R.J['armL'],R.J['foreL'],R.J['handL'],R.T['handL'];axis=np.array([V(.13,1.47,-.06),V(.25,1.43,-.03),sL+V(.02,-.03,0),lerp(sL,eL,.5)+V(.025,0,0),eL,lerp(eL,wL,.5),wL,hL+V(0,-.02,.0)])
AR=np.array([.135,.150,.155,.152,.142,.132,.132,.105]);AW=lambda t:ramp(t,[(.02,'chest'),(.20,'clavL'),(.34,'armL'),(.50,'armL'),(.62,'foreL'),(.76,'foreL'),(.88,'handL')])
tube(M,axis,AR*.66,AW,P_dark(1.15),nu=9,nv=14,tag='armcore')
T_,A2,U2=frames(cat(axis,np.linspace(0,7,40)))
def armpt(t,ang,k=1.):
    i=np.clip(t*39,0,39);c=cat(axis,np.array([t*7]))[0];a=A2[int(round(i))];u=U2[int(round(i))];r=np.interp(t*7,range(8),AR)*k;return c+a*math.cos(ang)*r+u*math.sin(ang)*r
ns=8
for i in range(ns):
    a0=2*math.pi*i/ns;tw=(2.3 if i%2 else -1.5)+.4*rs.normal();lay=.80 if i%2 else .92;f='abcde'[i%5];n=7;ts=np.linspace(0,.80,n);c=[armpt(t,a0+tw*t+.25*math.sin(5*t+i),lay*(1+.05*math.sin(7*t+i))) for t in ts];fb=min(FG,key=lambda k:np.linalg.norm(FG[k][0]-(c[-1]+V(0,-.12,0))));f=fb;q0,q1=FG[fb][0],FG[fb][1];o_=nz(c[-1]-lerp(eL,wL,.8));c+=[lerp(c[-1],q0,.62)+o_*.020,lerp(q0,q1,.22)+o_*.020];n+=2;rr=np.interp(np.linspace(0,1,n),[0,.2,.6,1],[.030,.054,.054,.030])*(1.05 if i%2 else .92)
    root(c,rr,lambda t,f=f:AW(t/.78*.80) if t<.80 else ramp(t,[(.80,'handL'),(.93,'handL'),(1.05,'f'+f+'0')]),400+i,nu=7,nv=27,wob=.006,tag='armroot',paint=P_bark(gain=1.28))
# 손등: 굵은 줄기가 엇갈려 손가락으로 이어진다
FW=lambda f:(lambda t:ramp(t,[(.02,'foreL'),(.16,'handL'),(.30,'handL'),(.42,'f'+f+'0'),(.60,'f'+f+'0'),(.72,'f'+f+'1')]))
src={'a':(.72,-1.2),'b':(.70,.2),'c':(.68,1.4),'d':(.70,2.6),'e':(.72,4.0)}
for i,(f,(a,b,c,r)) in enumerate(FG.items()):
    t0,_=src[f];ang=[j/39*0 for j in (0,)];d0=lerp(eL,wL,.55);out=nz(a-(wL+V(0,-.02,0)));st=d0+out*.05+V(0,0,.02);md=wL+out*.072
    kn=lambda th,v:1+.10*np.sin(3*th+7*v+i)+.16*np.exp(-((v-.60)/.045)**2)+.06*np.sin(11*v+i)
    tube(M,[st,md,a,lerp(a,b,.5)+nz(b-a)*0+V(0,0,.012),b,lerp(b,c,.5)+V(0,0,.010),c],[r*.75,r*1.0,r*1.08,r*.96,r*1.14,r*.94,r*.84],FW(f),P_bark(gain=1.30,vdark=[.9,1,1,1.03,1.05,1.0,.72]),nu=9,nv=22,bump=kn,tip=.95,tag='fingerroot',dens=1.15)
    g=[md+out*.018+np.cross(out,Y)*.03,a+out*.012,lerp(a,b,.55)+out*.026+V(0,0,.02),b+V(0,0,.034)];root(g,[r*.34,r*.46,r*.42,r*.20],lambda t,f=f:ramp(t,[(.15,'handL'),(.45,'f'+f+'0')]),450+i,nu=5,nv=12,wob=.004,tag='fingerroot')
P=np.zeros((7,11,3));O=np.zeros_like(P);pc=V(.585,.665,.125)
for i,e in enumerate(np.linspace(1.5,-1.5,7)):
    for j,az in enumerate(np.linspace(-np.pi,np.pi,11)):d=V(math.cos(e)*math.sin(az),math.sin(e),math.cos(e)*math.cos(az));P[i,j]=pc+d*V(.112,.100,.090);O[i,j]=d
M.add(P,{'handL':1.},P_barkB(),O,True,tag='palm')
for i,(f,(a,b,c,r)) in enumerate(FG.items()):   # 손가락을 감는 잔뿌리
    d1,d2=nz(b-a),nz(c-b);u=nz(np.cross(d1,V(.2,.3,1.)));w=np.cross(d1,u)
    for k_ in range(1):
        g0=i*1.3+k_*math.pi;pp=[]
        for t in np.linspace(-.25,1.45,8):
            g=g0+t*2.6*(1 if k_ else -1);ce=lerp(a,b,t) if t<1 else lerp(b,c,(t-1));rr_=r*(1.02 if abs(t-1)>.2 else 1.12);pp.append(ce+(u*math.cos(g)+w*math.sin(g))*rr_+V(0,0,.012 if .2<t<1.4 else 0))
        root(pp,[r*.24,r*.28,r*.26,r*.10],lambda t,f=f:ramp(t,[(.05,'handL'),(.28,'f'+f+'0'),(.66,'f'+f+'0'),(.82,'f'+f+'1')]),500+i*2+k_,nu=5,nv=17,wob=.003,tag='wrap')
for i,(p,q_) in enumerate((('a','c'),('d','b'),('c','a'),('e','d'))):   # 손등을 가로지르는 매듭
    a,b=FG[p][0],FG[q_][0];m_=wL+V(0,-.035,.115 if i<3 else -.04);root([lerp(eL,wL,.72)+(a-wL)*.55,m_+(a-m_)*.35,m_+(b-m_)*.55+V(0,0,.018),b+V(0,-.05,.035 if i<3 else -.01)],[.022,.031,.030,.018],lambda t,q_=q_:ramp(t,[(.1,'foreL'),(.35,'handL'),(1.2,'f'+q_+'0')]),470+i,nu=6,nv=13,wob=.004,tag='fingerroot')
# ---- 뿌리 팔에 남은 갑옷
dA=nz(eL-sL);xA,fA=perp(dA,Z)
def armplate(t0,t1,b0,b1,rad,W,g,seed,jag=.3,nu=9,nv=5,flare=.10,curve=0.,p=sL,q=eL,off=V(.02,0,0),jt=.16):
    d=nz(q-p);xx,ff=perp(d,Z);xx=xx if xx@X>0 else -xx;r=np.random.RandomState(seed);jj=r.rand(nu)*jag;jj[1::2]*=.25;jk=r.rand(nu)*jt;en=np.abs(np.linspace(-1,1,nu))**4;jj=jj+.28*en;jk=jk+.20*en;P=np.zeros((nv,nu,3));O=np.zeros_like(P)
    for i in range(nv):
        v=i/(nv-1)
        for j in range(nu):
            u=j/(nu-1);b=D_(b0+(b1-b0)*u);o=xx*math.sin(b)+ff*math.cos(b);t=t0+(t1-t0)*(jk[j]*(1-v)+v*(1-jj[j]*v*v))+curve*(2*u-1)**2;P[i,j]=lerp(p,q,t)+off+o*rad*(1+flare*v**2);O[i,j]=o
    M.add(P,W,P_iron(g,rim=.75),O,tag='armplate')
armplate(.10,.68,-80,125,.222,lambda p,i,j:{'armL':1.},1.06,61,jag=.25,nu=12,nv=6,flare=.13,curve=-.18)
armplate(.08,.55,130,236,.218,lambda p,i,j:{'armL':1.},.95,62,jag=.4,nu=7,nv=5,flare=.10)
armplate(.84,1.44,-60,95,.200,lambda p,i,j:{'foreL':1.},1.06,63,jag=.45,nu=7,nv=5,flare=.05)
armplate(.10,.95,30,165,.196,lambda p,i,j:{'foreL':1.},1.16,64,jag=.30,nu=10,nv=6,flare=.16,p=eL,q=wL,off=V(.012,0,0))
armplate(.46,1.02,20,170,.232,lambda p,i,j:ramp(p[1],[(1.00,'foreL'),(1.10,'armL')]),1.14,65,jag=.30,nu=11,nv=6,flare=.14,off=V(.022,0,0))
# ================= 잎과 꽃 =================
def leafp(o,H,W,hm,wm,r):
    y,x=np.mgrid[0:H,0:W];u=np.abs((x+.5)/W*2-1);v=(y+.5)/H;c=np.array([98,97,66.])*(1+.09*r.normal())+np.array([3,0,-2.])*r.normal();sh=.80+.30*u-.10*v;vein=np.exp(-(u/.07)**2)*.45+(np.abs(((v*5.2-u*1.1)%1)-.5)<.07)*.20*(u<.85);edge=np.clip((u-.78)/.2,0,1)*.30;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),2.2);n/=n.std()+1e-6;return c[None,None]*(sh+vein-edge+.07*n)[...,None]
P_leaf=lambda g=1.:Paint('leaf',fn=leafp,grain=.04,ao=.8)
def leaf(p,d,n,L,W,seed):
    r=np.random.RandomState(seed);d=nz(d);n=nz(n-d*(n@d));x=np.cross(d,n);t=np.linspace(0,1,7);L=L*.98;w=np.array([.03,.30,.27,.43,.27,.24,.01])*L*(.95+.2*r.rand());C=p+np.outer(t*L,d)+np.outer(-.30*L*t**2,n)
    sheet(M,C,np.tile(x,(7,1)),np.tile(n,(7,1)),w,w*(.9+.2*r.rand()),W,P_leaf(.86+.3*r.rand()),nc=3,bulge=-.10,tag='leaf',dens=1.3)
def sprig(p,n,k,L,W,seed,spread=1.):
    r=np.random.RandomState(seed);n=nz(n);a=nz(np.cross(n,V(.2,.9,.3)));b=np.cross(n,a);ph=r.rand()*6
    for i in range(k):
        g=ph+2*math.pi*i/k*spread;d=nz(a*math.cos(g)+b*math.sin(g)+n*.35);leaf(p+d*.012,d,n,L*(.8+.4*r.rand()),W,seed*10+i)
CHW={'chest':1.};
sprig(V(-.13,1.60,.02),V(-.6,.8,.35),4,.105,CHW,1);sprig(V(-.04,1.665,-.02),V(-.2,1,.4),4,.10,CHW,2);sprig(V(.36,1.62,.0),V(.6,.75,.1),3,.095,{'clavL':1.},3)
sprig(V(.47,1.47,.03),V(.9,.35,.35),4,.115,{'clavL':.7,'armL':.3},4);sprig(V(.41,1.33,.13),V(.5,.2,.9),3,.09,{'armL':1.},5);sprig(V(.50,1.06,.17),V(.3,.2,1),2,.10,{'armL':.6,'foreL':.4},6);sprig(V(.665,.93,.06),V(1,.4,.2),3,.085,{'foreL':1.},7)
sprig(V(.22,1.62,-.22),V(.4,.8,-.6),4,.105,CHW,8);sprig(V(.33,1.47,-.24),V(.6,.3,-.9),4,.105,{'clavL':1.},9);sprig(V(-.17,1.60,-.12),V(-.6,.7,-.4),3,.10,CHW,10);sprig(V(.42,1.24,-.14),V(.7,.1,-.8),3,.09,{'armL':1.},11);sprig(V(.62,.83,-.05),V(.6,.1,-.8),3,.09,{'foreL':1.},12)
def flowerp(o,H,W,hm,wm,r):
    h,w=FLOWER.shape[:2];c=cv2.resize(FLOWER[20:-26,16:-16],(W,H),interpolation=cv2.INTER_AREA);return c
def flower(c,n,rad,W,seed):
    """작은 꽃송이가 모인 공: 어두운 속 + 낱꽃(가운데가 솟은 네모)"""
    n=nz(n);r=np.random.RandomState(seed);ball(c-n*rad*.25,rad*.84,n,Paint('leaf',len_=.1,wid=.1,gain=.95,around=1,ao=.4),W,n=5,nu=8,tag='flcore');k=30;g=math.pi*(3-math.sqrt(5));a=nz(np.cross(n,V(.31,.77,.55)));b=np.cross(n,a);PP=np.zeros((3,3,3))
    for i in range(k):
        z=1-1.18*(i+.5)/k;q=math.sqrt(max(0,1-z*z));d=n*z+a*q*math.cos(g*i)+b*q*math.sin(g*i);p=c-n*rad*.25+d*rad*(.98+.10*r.rand());x=nz(np.cross(d,b if abs(d@b)<.9 else a));y=np.cross(d,x);an=r.rand()*3;x,y=x*math.cos(an)+y*math.sin(an),y*math.cos(an)-x*math.sin(an);s=rad*(.235+.05*r.rand());P=np.zeros((3,3,3))
        for ii in range(3):
            for j in range(3):u,v=j-1,ii-1;m=1. if u*v==0 else .74;P[ii,j]=p+(x*u+y*v)*s*m-d*s*.55*(abs(u)+abs(v)>0)*(1.2 if u*v else 1)
        M.add(P,W,PF,np.broadcast_to(d,P.shape),tag='petal',dens=1.2,nb=.25)
def petal(o,H,W,hm,wm,r):
    y,x=np.mgrid[0:H,0:W];u,v=(x+.5)/W*2-1,(y+.5)/H*2-1;d=np.sqrt(u*u+v*v);a=np.arctan2(v,u);c=np.array([196,176,164.])*(.80+.30*r.rand())+np.array([3,-2,-1.])*r.normal();k=1-.32*np.clip(d-.35,0,1)**1.2-.20*(np.abs(np.sin(2*a))>.93)*(d>.25);o=c*k[...,None];m=np.exp(-(d/.20)**2)[...,None];return o*(1-m*.55)+np.array([150,132,92.])*m*.55
PF=Paint('dark',fn=petal,grain=0,top=.8,ao=.75)
for c,n,r_,W,sd_ in ((V(.115,1.690,.045),V(.1,.9,.55),.078,CHW,1),(V(.40,1.475,.075),V(.45,.35,.85),.062,{'clavL':.8,'armL':.2},2),(V(.395,1.335,.150),V(.4,.15,.95),.064,{'clavL':.4,'armL':.6},3),(V(.690,.835,.095),V(.85,.25,.55),.064,{'foreL':1.},4),(V(-.045,1.640,-.17),V(-.1,.8,-.6),.056,CHW,5),(V(.290,1.440,-.235),V(.45,.35,-.85),.064,{'clavL':1.},6),(V(.170,1.480,-.285),V(.15,.35,-.95),.054,CHW,7),(V(.555,.925,-.085),V(.45,.2,-.9),.060,{'foreL':1.},8)):flower(c,n,r_,W,500+sd_)
if __name__=='__main__':
    import time;t0=time.time();P,N,F=M.mesh();lo=P[:,1].min();print('꼭짓점',len(P),'삼각형',len(F),'뼈',len(R.order),'키',P[:,1].max().round(3),'바닥',lo.round(4))
    import collections;c=collections.Counter()
    for p in M.parts:c[p['tag']]+=len(p['F'])
    print(c.most_common(30))
    ao=np.load('ao.npy') if os.environ.get('FAST') and os.path.exists('ao.npy') and len(np.load('ao.npy'))==len(P) else ao_bake(P,N,F);np.save('ao.npy',ao);print('그늘',round(time.time()-t0,1),np.percentile(ao,[5,50,95]).round(2));img,D,_=build_atlas(M,SW,(2048,1024),ao=ao,gain=float(os.environ.get('GAIN','1')));print('화소/m',round(D))
    Image.fromarray(img).save('paint.png');img=untone(img);Image.fromarray(img).save('atlas.png');clips=None
    if '--static' not in sys.argv:
        import motion;clips=motion.author(R)
    print(write_glb('retainer.glb',R,M,P,N,F,img,clips),os.path.getsize('retainer.glb'),round(time.time()-t0,1));np.savez('mesh.npz',P=P,N=N,F=F)
