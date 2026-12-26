"""R2018 낡은 장난감 요요 — 2D 원화(r1395/077) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 허공에 떠 있음.
갈라지고 칠이 벗겨진 두툼한 나무 바퀴 두 짝, 앞짝에는 외눈처럼 깊게 파인 구멍, 뒷짝에는 놋쇠 징. 틈에 감긴 줄과 옆으로 늘어진 고리. 때릴 때 눈구멍에서 줄이 곧게 튀어나온다."""
from art import *
from free import *
from scipy.interpolate import CubicSpline
D_='r1395/077-ep1b06b-old-toy-yoyo';S,F,B,A3=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4'),Art(D_,'atk_side6',3);M=Model();pi=math.pi;CY=.835;O_=V(0,CY,0)
def fit(p):
    (cx,cy),(d1,d2),a=cv2.fitEllipse(np.array(p,np.float32));t=math.radians(a);Q=np.array([[math.cos(t),-math.sin(t)],[math.sin(t),math.cos(t)]]);return V(cx,cy),Q@np.diag([d1/2,d2/2])@Q.T
FC,FE=fit([(188,300),(200,262),(225,240),(262,226),(300,223),(335,232),(365,258),(383,300),(387,335),(375,380),(350,415),(315,440),(275,448),(240,436),(212,405),(195,360)])
BC,BE=fit([(157,305),(165,270),(185,242),(215,222),(256,213),(300,222),(332,244),(352,275),(362,310),(356,350),(338,385),(305,412),(256,421),(208,410),(178,384),(161,345)])
HC=np.array([(207,344),(222,327),(250,310),(280,296),(312,286),(342,283),(364,287),(369,296),(356,314),(334,328),(306,340),(276,351),(246,357),(218,355)],float);IC,IE=V(284,326),None
R_=.575;RF=.525
poly=lambda C,E_,k:[tuple(C+E_@V(math.cos(a),math.sin(a))*k) for a in np.linspace(0,2*pi,60)]
F.layer('face',[poly(FC,FE,.985)],cut=[HC.tolist()],soft=5,er=1);F.layer('slot',[HC.tolist()],cut=[[(243,330),(262,312),(290,304),(322,306),(329,316),(312,334),(284,345),(256,347)]],soft=4,er=0);B.layer('face',[poly(BC,BE,.985)],cut=[[(256+27*math.cos(a),311+27*math.sin(a)) for a in np.linspace(0,2*pi,30)]],soft=5,er=1);B.layer('stud',[[(256+22*math.cos(a),310+22*math.sin(a)) for a in np.linspace(0,2*pi,30)]],soft=3,er=0)
RO_=np.array([(206,372),(203,330),(209,285),(232,243),(275,221),(318,215)],float);RI_=np.array([(226,378),(224,330),(232,290),(256,254),(290,234),(322,228)],float);S.layer('rim',[RO_.tolist()+RI_[::-1].tolist()],soft=4,er=1);S.layer('ball',[[(179,332),(184,322),(192,319),(200,324),(200,338),(194,345),(184,343)]],soft=3,er=0);A3.layer('rope',[[(232,318),(290,316),(408,310),(416,318),(408,327),(300,332),(232,333)]],soft=3,er=1)
R=Rig();A_=R.add;A_('root',V(0,0,0),V(0,.1,0));A_('body',O_,O_+Z*.2,'root');A_('fd',O_+Z*.13,O_+Z*.23,'body');A_('bd',O_-Z*.13,O_-Z*.23,'body');A_('rp',O_+Z*.08,O_+Z*.6,'body');A_('rl',O_+Z*1.,O_+Z*1.1,'body')
A_('sl0',O_+V(-.53,.05,0),O_+V(-.66,-.14,0),'bd');A_('sl1',O_+V(-.66,-.14,0),O_+V(-.66,-.43,0),'sl0');R.scaled=('body','rp','rl','sl0')
rs=np.random.RandomState(4);ph=rs.uniform(0,2*pi,(2,4));rag=lambda a,i:1+.012*np.sin(2*a+ph[i,0])+.009*np.sin(5*a+ph[i,1])+.007*np.sin(9*a+ph[i,2])+.005*np.sin(17*a+ph[i,3])
def loc(p,C,E_):q=np.linalg.solve(E_,np.asarray(p,float)-C);return V(q[0],-q[1])*RF      # 원화 → 바퀴 면 좌표
def pix(x,y,C,E_):return C+E_@V(x,-y)/RF
HL=np.array([loc(p,FC,FE) for p in HC]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[HL,HL[:1]],axis=0),axis=1))];HS=CubicSpline(d/d[-1],np.r_[HL,HL[:1]],bc_type='periodic')
N=88;tt=np.linspace(0,1,N+1);HP=HS(tt);hc=HL.mean(0);HA=np.unwrap(np.arctan2(HP[:,1]-hc[1],HP[:,0]-hc[0]))   # 구멍 둘레와 그 방향
# 바깥 둘레 각은 구멍 둘레를 따라 고르게 펴되 방향을 맞춘다
AA=HA[0]+np.sign(HA[-1]-HA[0])*2*pi*tt;AA=.45*HA+.55*AA
LUM={}
def lum(A,n):
    if n not in LUM:l=cv2.GaussianBlur(A.lay[n[1]][0].mean(2),(0,0),8);LUM[n]=l-cv2.GaussianBlur(l,(0,0),60)
    return LUM[n]
def rel(A,n,g):
    q=np.clip(((g+.5)*K-.5).astype(int),0,A.lay[n][0].shape[0]-1);return float(np.clip(lum(A,(id(A),n))[q[1],q[0]]/26,-1,1))
def grain(c,H,W,hm,wm,rs_):
    m=c.mean(2,keepdims=True);b=cv2.GaussianBlur(m[...,0],(0,0),max(3.,W/40))[...,None];return c*(1+.30*np.clip((m-b)/(b+14),-1,1.2))
zf=lambda r:.215+.012*(1-(r/RF)**2)
def ffront():
    nr=13;P=np.zeros((nr,N+1,3));G=np.zeros((nr,N+1,2))
    for i,s in enumerate(np.linspace(0,1,nr)**.9):
        for j in range(N+1):
            a=AA[j];c=V(math.cos(a),math.sin(a))*RF*rag(a,0);p=HP[j]*(1-s)+c*s;g=pix(*p*.985,FC,FE);r=np.hypot(*p);P[i,j]=O_+V(p[0],p[1],zf(r)+.010*rel(F,'face',g)*math.sin(pi*min(1,s*1.02))-.010*(s==0));G[i,j]=g
    P[:,-1]=P[:,0];M.add(P,{'fd':1.},art([(F,'face',G,np.ones(G.shape[:2]))],1.22,.35,.3,fn=grain),Z,True,2.3,'face')
    # 눈구멍 안벽: 안으로 갈수록 좁고 어둡다
    n=7;P=np.zeros((n,N+1,3));G=np.zeros((n,N+1,2));Oo=np.zeros_like(P);inn=np.array([(284,326)])
    for i,s in enumerate(np.linspace(0,1,n)):
        for j in range(N+1):
            p=hc+(HP[j]-hc)*(1-.40*s**.8);P[i,j]=O_+V(p[0],p[1],zf(np.hypot(*p))-.010-.155*s);g=pix(*HP[j],FC,FE);G[i,j]=g+(V(285,327)-g)*(.06+.34*s);Oo[i,j]=V(hc[0]-p[0],hc[1]-p[1],.02)
    P[:,-1]=P[:,0];sh=lambda c,H,W,hm,wm,r:c*(1.12-.80*np.linspace(0,1,H)**.8)[:,None,None];M.add(P,{'fd':1.},art([(F,'slot',G,np.ones(G.shape[:2]))],.84,.30,.2,fn=sh),nz(Oo),True,2.,'slot')
    P=np.array([[O_+V(*(hc+(HP[j]-hc)*.60*k),.050) for j in range(N+1)] for k in (.02,1.)]);M.add(P,{'fd':1.},art([(F,'slot',np.full((2,N+1,2),(232.,348.)),np.ones((2,N+1)))],.20,.3,.1),Z,True,.6,'bore')
def fback():
    n=21;u=np.sin(np.linspace(-1,1,n)*pi/2*.86)/math.sin(pi/2*.86);P=np.zeros((n,n,3));G=np.zeros((n,n,2))
    for i,v in enumerate(u):
        for j,h in enumerate(u):
            x=h*math.sqrt(1-v*v/2);y=-v*math.sqrt(1-h*h/2);a=math.atan2(y,x);k=RF*(1+(rag(a,1)-1)*min(1,math.hypot(x,y)));g=BC+BE@V(-x,-y)*.985;r=math.hypot(x,y);P[i,j]=O_+V(x*k,y*k,-zf(r*RF)-.010*rel(B,'face',g)*(1-r**8));G[i,j]=g
    M.add(P,{'bd':1.},art([(B,'face',G,np.ones(G.shape[:2]))],1.24,.35,.3,fn=grain),-Z,False,2.3,'face')
def hoop(b,sg,i0,A0):
    """바퀴 둘레: 앞면 모서리 → 둥근 테 → 틈 쪽 면"""
    pr=[(RF,.215,.98),(RF+.022,.203,.86),(RF+.040,.172,.62),(R_,.130,.38),(R_-.006,.088,.16),(R_-.030,.052,.04),(.45,.040,.02),(.28,.040,.02)];an=A0;P=np.zeros((len(pr),len(an),3));G=np.zeros((len(pr),len(an),2));Oo=np.zeros_like(P);so,si=[CubicSpline(np.linspace(0,1,6),q) for q in (RO_,RI_)]
    for i,(r,z_,k) in enumerate(pr):
        for j,a in enumerate(an):
            q=rag(a,i0);P[i,j]=O_+V(math.cos(a)*r*q,math.sin(a)*r*q,sg*z_);t=(a/(2*pi)*4+.3)%2;t=t if t<1 else 2-t;kk=.10+.80*k;G[i,j]=so(t)*(1-kk)+si(t)*kk;Oo[i,j]=V(math.cos(a)*(1 if i<6 else 0),math.sin(a)*(1 if i<6 else 0),sg*(.6 if i<2 else -1. if i>5 else 0))
    P[:,-1]=P[:,0]
    def fn(c,H,W,hm,wm,r):
        l=cv2.GaussianBlur(c.mean(2),(0,0),W/24);c=c*((l.mean()/(l+8))**.55)[...,None];v=np.linspace(0,1,H);return c*(np.interp(v,[0,.18,.42,.66,.72,.86,1.],[1.05,1.16,1.0,.72,.34,.20,.14]))[:,None,None]
    M.add(P,{b:1.},art([(S,'rim',G,np.ones(G.shape[:2]))],.92,.4,.4,fn=fn),nz(Oo),True,1.8,'hoop')
ffront();fback();hoop('fd',1,0,AA);hoop('bd',-1,1,np.linspace(0,2*pi,73))
def rope(path,r,W,rep,n=8,nv=None,tag='rope',g=1.05,closed=False,tip=True,dens=1.5):
    """꼰 줄: 원화의 곧은 줄 결을 길이대로 되풀이한다"""
    C=np.asarray(path,float);L=np.linalg.norm(np.diff(C,axis=0),axis=1).sum();nv=nv or max(6,int(L/.045));q=cat(C,np.linspace(0,len(C)-1,nv));rad=np.full(nv,r);
    if tip:rad[0]*=.55;rad[-1]*=.35
    T,A,U=frames(q,X);th=np.linspace(0,2*pi,n+1);P=np.zeros((nv,n+1,3));Oo=np.zeros_like(P);G=np.zeros((nv,n+1,2));dl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    for i in range(nv):
        o=np.outer(np.cos(th),A[i])+np.outer(np.sin(th),U[i]);P[i]=q[i]+o*rad[i];Oo[i]=o;s=(dl[i]*200/150)%2;s=s if s<1 else 2-s;G[i,:,0]=245+150*s;G[i,:,1]=325-7.5*s+np.cos(th)*6.5
    P[:,-1]=P[:,0]
    def fn(c,H,W_,hm,wm,rs_):v=((np.arange(H)+.5)/H)[:,None];x=((np.arange(W_)+.5)/W_)[None];return c*(.86+.26*np.cos((v*L/.075+x*1.)*2*pi))[...,None]*1.02
    M.add(P,W,art([(A3,'rope',G,np.ones(G.shape[:2]))],g,.35,.35,fn=fn),Oo,True,dens,tag)
# 틈에 감긴 줄: 겹겹이 감긴 것처럼 골이 진 굴대
an=np.linspace(0,2*pi,41);pr=[(.28,-.045),(.345,-.040),(.352,-.024),(.340,-.012),(.352,.000),(.340,.012),(.352,.024),(.345,.040),(.28,.045)];P=np.array([[O_+V(math.cos(a)*r,math.sin(a)*r,z_) for a in an] for r,z_ in pr]);G=np.array([[(250+130*abs(((a/pi*3)%2)-1),324+(i-4)*1.6) for a in an] for i in range(len(pr))]);M.add(P,{'bd':1.},art([(A3,'rope',G,np.ones(G.shape[:2]))],.55,.6,.3),np.array([[V(math.cos(a),math.sin(a),0) for a in an]]*len(pr)),True,1.2,'coil')
def cap(b,sg,z_):
    # 갈라졌을 때 보이는 안쪽 면: 어두운 나무 속
    n=13;u=np.linspace(-1,1,n);P=np.zeros((n,n,3));G=np.zeros((n,n,2))
    for i,v in enumerate(u):
        for j,h in enumerate(u):x=h*math.sqrt(1-v*v/2);y=-v*math.sqrt(1-h*h/2);P[i,j]=O_+V(x*.285,y*.285,z_);G[i,j]=BC+BE@V(-x,-y)*.62
    M.add(P,{b:1.},art([(B,'face',G,np.ones(G.shape[:2]))],.42,.3,.3,fn=grain),Z*sg,False,1.5,'cap')
cap('bd',1,.043);cap('fd',-1,.038)
def ball(c,r,W,A,n,p,pr,g=1.,sq=(1,1,1),tag='brass',dens=2.2,ax=Z):
    e1=X if abs(ax[0])<.9 else Y;e1=nz(np.cross(ax,e1));e2=np.cross(ax,e1);f=np.linspace(.05,pi-.05,11);t=np.linspace(0,2*pi,17);P=np.zeros((11,17,3));Oo=np.zeros_like(P);G=np.zeros((11,17,2))
    for i,a in enumerate(f):
        for j,b in enumerate(t):o=(e1*math.cos(b)+e2*math.sin(b))*math.sin(a)+ax*math.cos(a);Oo[i,j]=o;P[i,j]=c+o*r*V(*sq);G[i,j]=(p[0]-o[0]*(1 if ax[2]>=0 else -1)*0+math.cos(b)*math.sin(a)*pr,p[1]+math.sin(b)*math.sin(a)*pr)
    P[:,-1]=P[:,0];M.add(P,W,art([(A,n,G,np.ones((11,17)))],g,.35,.4),Oo,True,dens,tag)
ball(O_-Z*.225,.112,{'bd':1.},B,'stud',(256,310),20,g=1.25,sq=(1,1,.42),ax=-Z)
for x,y in ((-.066,.062),(.066,.062),(-.066,-.062),(.066,-.062)):ball(O_+V(x,y,-.250),.016,{'bd':1.},B,'stud',(243,300),3,g=1.5,ax=-Z,tag='nail',dens=1.2)
ball(O_+V(-.535,.055,0),.058,{'bd':1.},S,'ball',(190,332),9,g=1.15);ball(O_+V(hc[0],hc[1],.105),.118,{'fd':1.},A3,'rope',(320,325),5,g=2.1,sq=(1.55,.74,.45),tag='eye')   # 눈처럼 희게 비치는 구멍(2D 는 뒤가 뚫려 하얗게 보인다)
# 옆으로 늘어진 고리
sp=[(-.545,.05,0),(-.615,-.06,.004),(-.725,-.19,.010),(-.805,-.34,.014),(-.800,-.47,.012),(-.715,-.545,.004),(-.610,-.515,-.006),(-.540,-.41,-.010),(-.46,-.30,-.008),(-.34,-.21,0)]
NL=34;wl=lambda p,i,j:ramp(i/(NL-1),[(.05,'bd'),(.16,'sl0'),(.26,'sl0'),(.40,'sl1'),(.62,'sl1'),(.72,'sl0'),(.80,'bd')]);rope([O_+V(*q) for q in sp],.031,wl,0,nv=NL)
# 눈구멍에서 튀어나오는 줄과 끝의 매듭 고리
hx=V(hc[0],hc[1],0);rope([O_+hx+Z*z_ for z_ in np.linspace(.08,1.0,12)],.058,{'rp':1.},0,nv=22,tag='lash',g=1.75)
rope([O_+hx+V(0,math.sin(a)*.115,1.085-math.cos(a)*.115) for a in np.linspace(0,2*pi,13)],.048,{'rl':1.},0,nv=16,tag='noose',tip=False,g=1.75)
