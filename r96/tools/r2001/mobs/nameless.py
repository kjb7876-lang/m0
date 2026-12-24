"""R2001 이름 없던 공포(ep1b01): 해진 천이 겹쳐 뭉친, 앞이 통째로 입인 떠 있는 덩어리. 공격은 입을 활짝 벌리고 갈고리 혀를 내지른다."""
from hull import *;import moves
D='r1395/060-ep1b01-nameless-dread/';G=dict(ppm=210,cx=256,gy=485,sharp=1.1)
AS=Art(D+'walk_side6.webp',0,az=65,**G);AF=Art(D+'walk_down4.webp',0,az=0,**G);AB=Art(D+'walk_up4.webp',0,az=180,**G);AK=Art(D+'atk_side6.webp',3,az=65,**G)
M=Model();R=Rig();C0=V(0,.95,-.02)
R.add('root',V(0,0,0),V(0,.1,0));R.add('body',C0,C0+Y*.1,'root')
R.add('jawU',V(0,1.02,-.18),V(0,1.2,.6),'body');R.add('jawL',V(0,.88,-.18),V(0,.7,.5),'body')
FL={'fT':(0,1,-.25),'fBT':(0,.75,-.75),'fB':(0,.05,-1),'fBD':(0,-.7,-.75),'fD':(0,-1,.0),'fLT':(.85,.55,-.1),'fL':(1,-.1,-.1),'fLD':(.7,-.75,0)}
FL.update({k.replace('L','R'):(-a,b,c) for k,(a,b,c) in list(FL.items()) if 'L' in k});FD={k:nz(V(*v)) for k,v in FL.items()};RD=V(.60,.62,.66)
for k,d in FD.items():R.add(k,C0+d*RD*.82,C0+d*RD*1.3,'body')
R.add('tg',V(0,.93,-.17),V(0,.93,.3),'body');R.add('tg2',V(0,.93,.42),V(0,.93,.6),'tg');R.add('tg3',V(0,.95,.72),V(0,1,.9),'tg2');R.scaled=('body','tg','jawL','jawU')
def base(p):
    kz=float(smooth((p[2]+.12)/.55));u=float(smooth((p[1]-.66)/.60));return mix((1-kz,{'body':1.}),(kz*u,{'jawU':1.}),(kz*(1-u),{'jawL':1.}))
def wt(p,a=None,b=None):
    q=(p-C0)/RD;r=np.linalg.norm(q);f=float(smooth((r-.86)/.60));f*=1-float(smooth((p[2]-.18)/.3))
    if f<.01:return base(p)
    n=nz(q);k={b_:max(0,float(n@d))**7 for b_,d in FD.items()};t=sum(k.values())+1e-9;return mix((1-f,base(p)),*[(f*v/t,{b_:1.}) for b_,v in k.items()])
# --- 몸: 뒤 꼭지 → 입술까지 돌아가는 고리들
nu=48;th=np.linspace(-np.pi,np.pi,nu+1)   # 0 = 위
KP=[(0,V(0,1.30,.80)),(45,V(.22,1.21,.60)),(90,V(.29,.98,.33)),(135,V(.21,.75,.47)),(180,V(0,.66,.66))]
def rim(a):
    a=abs(np.degrees(a));t=np.interp(a,[k[0] for k in KP],range(5));return cat([k[1] for k in KP],[t])[0]
RIM=np.array([rim(a)*V(np.sign(a) if a else 1,1,1) for a in th])
def ring(ph,k=1.):
    s,c=math.sin(ph*D2),math.cos(ph*D2);return np.stack([RD[0]*s*np.sin(th)*k,C0[1]+RD[1]*s*np.cos(th)*k,np.full_like(th,C0[2]-RD[2]*c*k)],1)
lump=lambda P,amp=.022:P+nz(P-C0)*(amp*(np.sin(9*np.arctan2(P[...,0],P[...,1])+7*P[...,2])+.6*np.sin(5*np.arctan2(P[...,0],P[...,1])-11*P[...,2]))[...,None])
RD0=RD;rows=[ring(p,.95) for p in (2,18,36,55,74,92)]+[(ring(112)*.55+RIM*.45)*1.0+nz(ring(112)-C0)*.02,RIM]
n=40;tt=np.linspace(0,len(rows)-1,n);BP=np.stack([cat(np.array([r[j] for r in rows]),tt) for j in range(nu+1)],1);k=np.minimum(1,np.minimum(np.arange(n)/4,(n-1-np.arange(n))/4))[:,None,None];LK=Look([(AS,'all','S',1.),(AF,'all','1',1.4),(AB,'all','1',1.6)],pw=6,light=.10,fn=lambda c,P,N:lip(c,P))
from scipy.spatial import cKDTree
_K=cKDTree(cat(RIM,np.linspace(0,nu,400)))
def lip(c,P,w=.032,k=.62):   # 원화처럼 해어져 희끗한 입술 선
    q=(np.exp(-(_K.query(P.reshape(-1,3))[0].reshape(P.shape[:2])/w)**2)*k)[...,None];return c*(1-q)+(c*.35+V(118,114,124))*q
b0=M.grid(relief(BP,LK,.05,out=BP-C0),wt,LK,center=C0,base=BP,wrap=True,tag='shell',dens=1.1)
# --- 입속: 안으로 말려 들어가는 어두운 굴
CV=V(0,.95,.02);inn=[RIM,RIM*.86+(CV+V(0,.02,.40))*.14-Z*.05,RIM*.62+(CV+V(0,.02,.25))*.38-Z*.16,RIM*.34+CV*.66-Z*.08,np.repeat((CV-Z*.10)[None],nu+1,0)*.94+RIM*.06-Z*.05]
nk=14;IP=np.stack([cat(np.array([r[j] for r in inn]),np.linspace(0,4,nk)) for j in range(nu+1)],1)
def dark(c,P,N):
    d=_K.query(P.reshape(-1,3))[0].reshape(P.shape[:2]);up=np.clip((P[...,1]-.95)/.2,0,1);f=np.clip(1-(d-.02)/(.15-.05*up),0,1)**1.2;return lip(c*(.03+.97*f)[...,None]*V(.95,.95,1.08),P,.026)
IL=Look([(AF,'all','1',1.)],pw=1,light=0,fn=dark);M.grid(IP,lambda p,a,b:base(p) if a<.75 else {'body':1.},IL,out=nz(V(0,.95,.6)-IP)+Z*.3,wrap=True,tag='mouth')
# --- 갈고리 혀: 공격 원화의 혀를 그대로 오려 가운데 면에 두툼하게 세운다(쉴 때는 목구멍 안에 접혀 있다)
AT=Art(D+'atk_side6.webp',3,az=90,**G);tm=AT.mask([(300,285),(345,262),(395,245),(405,212),(462,212),(468,272),(430,292),(395,294),(345,316),(300,318)],lo=140)
TB=V(0,.93,-.17);tk=1.62
def tb(P):q=P.copy();q[:,2]=TB[2]+(P[:,2]-.20)*tk;q[:,1]=TB[1]+(P[:,1]-.90)*1.2;return q
M.cut(AT,tm,lambda p,a:ramp(p[2],[(-.1,'tg'),(.30,'tg'),(.44,'tg2'),(.62,'tg2'),(.76,'tg3'),(2,'tg3')]),thick=.055,step=6,tag='tongue',bend=tb,gain=1.05)
# --- 해진 가장자리: 옆·앞 원화의 윤곽을 그대로 오려 몸 가운데 면에 세운다
top=[[(196,60),(316,60),(300,200),(212,200)]];fringe(M,AF,wt,('shell',),sweep=.40,ero=7,sink=.03,lift=.0,cut=top);fringe(M,AS,wt,('shell',),mirror=True,sweep=.30,ero=13,sink=.05,lift=.006);fringe(M,AB,wt,('shell',),sweep=.40,ero=7,sink=.03,lift=.0,cut=top)
def clips(P,W):
    B=lambda f,d,**k:moves.bake(R,f,d,**k);S,C,add=moves.S,moves.C,moves.add;FK=list(FD)
    # 물결: 앞에서 뒤로 흘러가는 해진 자락
    def flut(p,a,lean=0.):
        o={}
        for i,(k,d) in enumerate(FD.items()):
            ph=.35*(1-d[2])+.13*i;w=a*S(p,ph);o[k]=dict(e=(w*(1 if d[1]>=0 else -1)*(.4+abs(d[1]))+lean*(-1 if d[1]>0 else 1)*abs(d[1]),-w*.8*np.sign(d[0])*abs(d[0])+lean*np.sign(d[0])*abs(d[0]),w*.3))
        return o
    HID=dict(tg=dict(s=(.3,.3,.06)),tg3=dict(e=(0,0,0)))
    def idle(t):
        p=t/2.4;return add(HID,flut(p,7),dict(body=dict(t=(.012*S(p,.2),.035*S(p),0),e=(2.5*S(p,.25),2*S(p,.5),1.5*S(p,.1)),s=(1+.012*S(p,.1),1-.012*S(p,.1),1)),jawU=(-3+3*S(p,.15),0,0),jawL=(3-3*S(p,.15),0,0)))
    def walk(t):
        p=t/.9;return add(HID,flut(p,12,14),dict(body=dict(t=(.02*S(p,.1),.05*S(p),.03*S(2*p,.2)),e=(9+4*S(p,.3),3*S(p,.1),4*S(p,.15)),s=(1-.02*S(p),1+.02*S(p),1.03+.02*S(p,.2))),jawU=(-6+7*S(p,.1),0,0),jawL=(5-6*S(p,.1),0,0)))
    K=[(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=dict(e=(-3,0,0)),jawL=dict(e=(3,0,0)),tg=dict(s=(.3,.3,.06),e=(0,0,0)),tg2=(0,0,0),tg3=(0,0,0))),
       (.16,dict(body=dict(t=(0,.02,-.10),e=(-6,0,0),s=(1.02,.97,1.0)),jawU=(6,0,0),jawL=(-7,0,0))),
       (.36,dict(body=dict(t=(0,.10,-.34),e=(-20,0,0),s=(1.10,1.02,.84)),jawU=(12,0,0),jawL=(-13,0,0),tg=dict(s=(.3,.3,.06),e=(-6,0,0)))),
       (.41,dict(body=dict(t=(0,.11,-.36),e=(-22,0,0),s=(1.12,1.03,.82)),tg=dict(s=(.4,.4,.10)))),
       (.50,dict(body=dict(t=(0,-.01,.26),e=(10,0,0),s=(1.12,1.04,1.10)),jawU=(-32,0,0),jawL=(29,0,0),tg=dict(s=(1.25,1.25,1.20),e=(4,0,0)),tg2=(-3,0,0),tg3=(-14,0,0))),
       (.60,dict(body=dict(t=(0,-.02,.30),e=(12,0,0),s=(1.14,1.04,1.12)),jawU=(-33,0,0),jawL=(30,0,0),tg=dict(s=(1.25,1.25,1.08),e=(8,0,0)),tg2=(10,0,0),tg3=(30,0,0))),
       (.72,dict(tg=dict(s=(.9,.9,.6),e=(4,0,0)),jawU=(-22,0,0),jawL=(20,0,0))),
       (.82,dict(body=dict(t=(0,.02,.06),e=(0,0,0),s=(1.02,.98,1.0)),jawU=(-4,0,0),jawL=(4,0,0),tg=dict(s=(.3,.3,.06),e=(0,0,0)),tg2=(0,0,0),tg3=(0,0,0))),
       (1.,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0)))]
    fa=moves.keyed(K);ln=moves.keyed([(0,dict(q=(0,0,0))),(.38,dict(q=(-16,0,0))),(.5,dict(q=(34,0,0))),(.64,dict(q=(30,0,0))),(.85,dict(q=(-10,0,0))),(1,dict(q=(0,0,0)))])
    def atk(t):l=float(ln(t)['q']['e'][0]);e=math.sin(math.pi*min(1,t/1.));return add(fa(t),flut(t/.5,6*e,l))
    H=moves.keyed([(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0))),(.07,dict(body=dict(t=(.02,.03,-.17),e=(-17,6,6),s=(1.08,.92,.9)),jawU=(-22,0,0),jawL=(16,0,0),q=(38,0,0))),(.18,dict(body=dict(t=(.01,-.04,-.13),e=(-6,3,4),s=(.95,1.06,1.03)),jawU=(4,0,0),jawL=(-4,0,0),q=(-18,0,0))),(.30,dict(body=dict(t=(0,.01,-.03),e=(3,0,-1)),q=(8,0,0))),(.42,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0)))])
    def hit(t):h=H(t);l=float(h.pop('q')['e'][0]);return add(HID,h,flut(t/.42,0,l))
    DD=moves.keyed([(0,dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),jawU=(-3,0,0),jawL=(3,0,0),q=(0,0,0),r=(0,0,0))),(.12,dict(body=dict(t=(0,.12,-.14),e=(-20,4,5),s=(1.1,1.05,.9)),jawU=(-24,0,0),jawL=(18,0,0),q=(26,0,0))),(.34,dict(body=dict(t=(.02,.10,-.12),e=(-12,-3,-6),s=(.9,1.05,.95)),jawU=(-16,0,0),jawL=(14,0,0),q=(-10,0,0))),
       (.62,dict(body=dict(t=(.02,-.46,-.02),e=(6,-3,5),s=(1.08,.80,1.08)),jawU=(-14,0,0),jawL=(6,0,0),q=(30,0,0),r=(0,0,0))),(.74,dict(body=dict(t=(.02,-.58,0),e=(5,-3,7),s=(1.2,.46,1.2)),jawU=(-8,0,0),jawL=(3,0,0),q=(20,0,0),r=(10,0,0))),(.90,dict(body=dict(t=(.02,-.56,0),e=(4,-3,6),s=(1.17,.52,1.17)),q=(10,0,0),r=(16,0,0))),(1.2,dict(body=dict(t=(.02,-.60,0),e=(3,-3,6),s=(1.22,.44,1.22)),jawU=(4,0,0),jawL=(0,0,0),q=(4,0,0),r=(26,0,0))),(1.5,dict(body=dict(t=(.02,-.62,0),e=(3,-3,6),s=(1.24,.41,1.24)),jawU=(5,0,0),q=(2,0,0),r=(28,0,0)))])
    def death(t):h=DD(t);l=float(h.pop('q')['e'][0]);r=float(h.pop('r')['e'][0]);f=flut(t/.6,8*max(0,1-t/.9),l);return add(HID,h,f)
    o=dict(Idle=B(idle,2.4,loop=True),Walk=B(walk,.9,loop=True),Attack=B(atk,1.),Hit=B(hit,.42),Death=B(death,1.5));print('들어 올림',round(moves.floor(R,o['Death'],P,W,'body',lim=.0),3));return o

TONE=(.95,1.05,80.,1.18)
