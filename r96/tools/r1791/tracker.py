"""R1791 뿌리 추적자 — 2D 원화(r1395/047) 그대로의 입체. 앞 +Z, 오른팔 -X. 1 m = 원화 200 화소.
이끼는 가지마다 톱니 윤곽을 가진 얇은 면, 몸통·팔다리는 꼬인 뿌리 관. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,FR,FD,S as AS,F as AF
rs=np.random.RandomState(1791);D_=math.radians;PX=.005
R=Rig();M=Model()
# ================= 뼈대 =================
A_=R.add
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.56,-.30),V(0,.62,-.14),'root');A_('spine',V(0,.66,-.08),V(0,.72,.08),'hips');A_('chest',V(0,.74,.16),V(0,.80,.36),'spine');A_('head',V(0,.84,.44),V(0,.80,.82),'chest');A_('jaw',V(0,.80,.47),V(0,.77,.80),'head')
AR={'R':(V(-.36,.78,.28),V(-.56,.585,.02),V(-.37,.475,.33)),'L':(V(.36,.76,.36),V(.45,.475,.49),V(.52,.455,.73))}
CL={'R':((V(-.355,.50,.36),V(-.285,.505,.435),V(-.225,.455,.475),V(-.195,.385,.485)),(V(-.365,.455,.36),V(-.335,.395,.415),V(-.265,.365,.445),V(-.185,.375,.462))),
    'L':((V(.525,0.475,.765),V(.550,0.535,.83),V(.585,0.565,.885),V(.62,0.545,.935)),(V(.525,0.435,.765),V(.55,0.395,.83),V(.59,0.390,.895),V(.635,0.435,.945)))}
for s in 'RL':
    a,e,w=AR[s];A_('arm'+s,a,e,'chest');A_('fore'+s,e,w,'arm'+s);A_('hand'+s,w,w+nz(w-e)*.06,'fore'+s)
    for i,c in enumerate(CL[s]):A_(f'claw{s}{i}',c[0],c[-1],'hand'+s)
LG={'R':(V(-.27,.52,-.28),V(-.365,.375,-.50),V(-.40,.150,-.80),V(-.43,0,-.76)),'L':(V(.24,.50,.10),V(.31,.335,.36),V(.20,.145,.235),V(.19,0,.38))}
for s in 'RL':
    h,k,a,t=LG[s];A_('thigh'+s,h,k,'hips');A_('shin'+s,k,a,'thigh'+s);A_('foot'+s,a,V(t[0],.03,t[2]),'shin'+s)
MB={'mR':(V(-.36,.92,-.02),V(-.46,.76,-.12),V(-.50,.60,-.20),'spine'),'mL':(V(.36,.92,-.02),V(.46,.76,-.12),V(.50,.60,-.20),'spine'),'mT':(V(0,.86,-.36),V(0,.68,-.54),V(0,.50,-.68),'hips'),'mB':(V(0,1.17,.05),V(0,1.14,-.14),V(0,1.04,-.32),'chest'),'mF':(V(0,1.12,.42),V(0,1.06,.58),V(0,.96,.70),'head')}
for n,(a,b,c,p) in MB.items():A_(n+'0',a,b,p);A_(n+'1',b,c,n+'0')
# ================= 물감 =================
def tone(g,tint=(1,1,1),sat=1.):
    t=np.array(tint,np.float32)
    def f(o):l=(o@np.array([.3,.59,.11],np.float32))[...,None];return (l+(o-l)*sat)*g*t
    return f
def P_leaf(names,g=1.,tint=(1,1,1),flip=False,sat=1.):
    """원화 이끼 가지 한 장을 그대로: 밑동은 어둡게 잠기고 가장자리는 먹빛으로 눌러 가지마다 갈라져 보이게"""
    tn=tone(g,tint,sat)
    def f(o,H,W,hm,wm,r):
        c=SW[names[r.randint(len(names))]].astype(np.float32);c=c[:,::-1] if r.rand()<.5 else c;c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA if c.shape[0]>H else cv2.INTER_CUBIC)
        v=(np.arange(H)+.5)/H;u=np.abs((np.arange(W)+.5)/W*2-1);k=(.34+.94*np.clip(v/.62,0,1)**1.3)[:,None]*(1-.24*np.clip((u-.62)/.38,0,1)**1.5)[None];return tn(c)*k[...,None]
    return Paint(names[0],fn=f,grain=0,ao=.75,top=1.15)
LIT=['fb','fc','fe','fq','fs','ft','fi'];MID=['fe','fi','fj','ft','fs','dn'];WHT=['fk'];ORG=['fl','fe','fs']
BK=['bk1','bk2','bk3','bk6','bk7'];BKD=['bk4','bk5','bk8','bk1','belly']
def mossy(k):
    def f(o,H,W,hm,wm,r):
        n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),7);n=np.clip(n/(n.std()+1e-6)-.35,0,1)[...,None]*k;l=(o@np.array([.3,.59,.11],np.float32))[...,None];return o*(1-n)+l*np.array([1.10,1.12,.38],np.float32)*n
    return f
def woody(k,tint=(1.10,.97,.84)):
    """나무껍질: 허연 얼룩을 누르고 붉은 갈색 기운을 살린다"""
    ms=mossy(k)
    def f(o,H,W,hm,wm,r):
        l=np.maximum(1,(o@np.array([.3,.59,.11],np.float32))[...,None]);o=ms(o*np.minimum(1,(96+.34*np.maximum(0,l-96))/l),H,W,hm,wm,r);return o*np.array(tint,np.float32)*1.10
    return f
P_bark=lambda g=1.,m=.20,line=.34,**k:Paint(BK,**{**dict(len_=.30,wid=.085,around=1,grain=.06,line=line,gain=g,fn=woody(m*.5)),**k})
P_barkD=lambda g=1.,m=.3,**k:Paint(BKD,**{**dict(len_=.32,wid=.08,around=1,grain=.06,line=.34,gain=g,fn=mossy(m)),**k})
P_dark=lambda g=1.:Paint(['bk4','bk5'],len_=.40,wid=.12,grain=.08,line=.30,gain=g,fn=lambda o,H,W,hm,wm,r:mossy(.6)(o,H,W,hm,wm,r)*np.array([.86,.92,.74],np.float32))
def P_fit(n,g=1.,ao=.8):
    f=lambda o,H,W,hm,wm,r:cv2.resize(SW[n].astype(np.float32),(W,H),interpolation=cv2.INTER_AREA if SW[n].shape[0]>H else cv2.INTER_CUBIC)*g
    return Paint(n,fn=f,grain=0,ao=ao)
# ================= 몸통 =================
RG=np.array([(-.70,.50,.05,.05),(-.60,.51,.19,.15),(-.42,.56,.33,.26),(-.18,.655,.415,.375),(.06,.725,.44,.445),(.26,.76,.415,.43),(.42,.80,.345,.36),(.54,.84,.25,.26),(.60,.85,.17,.18)])
def core(z,a,off=0.):
    zz=np.clip(z,RG[0,0],RG[-1,0]);y,rx,ry=[np.interp(zz,RG[:,0],RG[:,i]) for i in (1,2,3)];p=V(math.sin(a)*rx,y+math.cos(a)*ry,z);e=.02
    d=[np.interp(np.clip(zz+e,RG[0,0],RG[-1,0]),RG[:,0],RG[:,i])-np.interp(np.clip(zz-e,RG[0,0],RG[-1,0]),RG[:,0],RG[:,i]) for i in (1,2,3)]
    n=nz(V(math.sin(a)/max(rx,.05),math.cos(a)/max(ry,.05),0))*1.;n=nz(n-Z*np.clip((d[0]*math.cos(a)+(d[1]*abs(math.sin(a))+d[2]*abs(math.cos(a))))/(2*e),-1.2,1.2));return p+n*off,n
TW=lambda z:ramp(z,[(-.24,'hips'),(-.02,'spine'),(.24,'chest')])
nv,nu=13,18;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);zz=np.linspace(-.69,.58,nv)
for i,z in enumerate(zz):
    for j,a in enumerate(np.linspace(-np.pi,np.pi,nu+1)):P[i,j],O[i,j]=core(z,a)
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:TW(p[2]),P_dark(.60),O,True,.55,'core')
# 몸통을 감아 내리는 굵은 뿌리: 등 → 옆 → 배
def rope(z0,a0,z1,a1,r,off,g,seed,sway=.05,nv=11,m=.3):
    q=np.random.RandomState(seed);ph=q.rand()*6;pts=[]
    for t in np.linspace(0,1,7):z=z0+(z1-z0)*t+sway*math.sin(ph+t*5);a=a0+(a1-a0)*t;pts.append(core(z,a,off+.012*math.sin(ph*2+t*7))[0])
    tube(M,pts,[r*.5,r*.9,r,r*1.05,r*.9,r*.45],lambda t:TW(z0+(z1-z0)*t),P_barkD(g,m) if g<.98 else P_bark(g,m),nu=6,nv=nv,flat=.9,tag='rope',dens=.85)
sd=0
for q in (-1,1):
    for i,z in enumerate(np.linspace(-.50,.42,10)):
        sd+=1;rope(z+.03*rs.normal(),q*(.80+.12*rs.rand()),z+.10+.05*rs.normal(),q*(2.35+.35*rs.rand()),.046+.016*rs.rand(),.010,1.02+.20*rs.rand(),sd)
    for i,z in enumerate(np.linspace(-.42,.34,6)):
        sd+=1;rope(z+.03*rs.normal(),q*(1.25+.2*rs.rand()),z+.02+.10*rs.normal(),q*(2.9+.2*rs.rand()),.032+.012*rs.rand(),.030,1.00+.20*rs.rand(),sd+50)
for i,a in enumerate(np.linspace(-1.15,1.15,8)):   # 엉덩이의 세로 뿌리
    sd+=1;q=[core(-.24,a*.70,-.035)[0],core(-.36,a*.75,.004)[0],core(-.50,a,.02)[0],core(-.585,a*1.25,.03)[0]+V(0,-.05,0),core(-.55,a*1.6 if abs(a)>.3 else a+math.pi*.0,.03)[0]*V(1,0,1)+V(0,.34,0),V(math.sin(a)*.20,.265,-.40)];tube(M,q,[.006,.026,.036,.042,.040,.024],lambda t:TW(-.4),P_bark(.92+.14*rs.rand(),.3) if i%2 else P_barkD(1.0),nu=6,nv=11,tag='rope',dens=.85)
# ================= 등 그루터기 =================
def cutface(o,H,W,hm,wm,r):
    rr=1-(np.arange(H)+.5)/H;a=(np.arange(W)+.5)/W*2*np.pi;u=.5+.48*rr[:,None]*np.cos(a)[None];v=.5+.48*rr[:,None]*np.sin(a)[None];q=SW['cut'].astype(np.float32);h,w=q.shape[:2];c=cv2.remap(q,(u*(w-1)).astype(np.float32),(v*(h-1)).astype(np.float32),cv2.INTER_LINEAR);e=np.exp(-((1-rr)/.10)**2)[:,None,None];l=c.mean(2,keepdims=True)
    return np.clip((l*.45+c*.55)*np.array([.98,.82,.66],np.float32)*(.66+.62*e),0,255)
def stump(base,mid,top,r0,r1,r2,sw,W,seed,sq=1.):
    q=np.random.RandomState(seed);ax=nz(top-mid);nu,nv=14,11;C=cat(np.array([base,mid,top]),np.linspace(0,2,nv));T,A,U=frames(C,X);th=np.linspace(0,2*np.pi,nu+1);jag=(q.rand(nu+1)-.35)*.050;jag[-1]=jag[0];rad=np.interp(np.linspace(0,1,nv),[0,.35,.72,.92,1],[r0,r1*.98,r1,r2*.95,r2]);kn=1+.10*q.normal(size=nu+1)*1.;kn[-1]=kn[0];P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        d=np.outer(np.cos(th),A[i])+np.outer(np.sin(th),U[i]);f=(i/(nv-1))**6;P[i]=C[i]+d*(rad[i]*(1+(kn-1)*(.6+.6*f)))[:,None]+np.outer(jag*f,T[i]);O[i]=d
    P[:,-1]=P[:,0];M.add(P,W,Paint(sw,len_=np.linalg.norm(np.diff(C,axis=0),axis=1).sum()*1.02,wid=.16,around=2,grain=.05,line=.22,gain=1.06,fn=lambda o,H,Wd,hm,wm,r:o*(1+.28*np.clip((np.arange(H)/H-.88)/.12,0,1))[:,None,None]),O,True,1.15,'stump')
    # 잘린 단면: 가운데로 살짝 꺼지고 결이 가로로 흐른다
    c=C[-1]+T[-1]*-.012;K=3;Q=np.zeros((K,nu+1,3));
    for i,k in enumerate((1.,.55,.03)):Q[i]=c+(P[-1]-c)*k+T[-1]*(.0 if i==0 else -.010*i)
    M.add(Q,W,Paint('cut',fn=cutface,grain=0,ao=.5),np.broadcast_to(T[-1],Q.shape),True,1.5,'cut')
stump(V(-.17,.98,.16),V(-.250,1.17,-.060),V(-.365,1.375,-.290),.125,.082,.112,['stump','stumpB'],{'chest':1.},3)
stump(V(.235,1.02,.36),V(.270,1.18,.420),V(.350,1.340,.470),.095,.058,.088,['stumpB','stump'],{'chest':.45,'head':.55},9)
# ================= 부리 머리 =================
def texpos(P,H,W):
    nv,nu=P.shape[:2];yy=((np.arange(H)+.5)/H*(nv-1)).astype(np.float32);xx=((np.arange(W)+.5)/W*(nu-1)).astype(np.float32);return cv2.remap(P.astype(np.float32),np.tile(xx[None],(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_LINEAR)
def P_proj(P,N,g=1.,front=.0):
    """그 자리의 원화 화소를 그대로 옮긴다: 옆 원화, 앞을 보는 면은 앞 원화(18도 내려다본 그림)"""
    def f(o,H,W,hm,wm,r):
        q=texpos(P,H,W);n=nz(texpos(N,H,W));get=lambda A,u,v:cv2.remap(A.fill,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        s=get(AS,256+q[...,2]/PX,488-q[...,1]/PX);
        fr=get(AF,266+q[...,0]/PX,488-(q[...,1]*.951-q[...,2]*.309)/PX);w=np.clip((n[...,2]-.30)/.35,0,1)[...,None]*front;return np.clip(s*(1-w)+fr*w,0,255)*g
    return Paint('bk1',fn=f,grain=0,ao=.35,top=.5)
HZ=[.44,.50,.56,.62,.68,.74,.79,.825]            # 부리 줄
MY=np.interp(HZ,[.44,.52,.60,.70,.825],[.955,.935,.885,.835,.782]);TY=np.interp(HZ,[.44,.55,.62,.70,.76,.825],[1.20,1.125,1.045,.945,.872,.795]);HWd=np.interp(HZ,[.44,.52,.60,.70,.78,.825],[.235,.200,.150,.092,.038,.006]);BY=np.interp(HZ,[.44,.52,.60,.70,.78,.825],[.62,.685,.715,.742,.762,.772])
nu=15;uu=np.linspace(-1,1,nu);P=np.zeros((len(HZ),nu,3));O=np.zeros_like(P)
for i,z in enumerate(HZ):
    for j,u in enumerate(uu):
        c=abs(u);y=MY[i]+(TY[i]-MY[i])*(1-c**1.7)**.85+.010*(j%2)*(0<j<nu-1)*(1-i/len(HZ));P[i,j]=V(math.copysign(HWd[i]*c**.80,u),y,z+.030*(1-c)*(i<len(HZ)-1));O[i,j]=V(u*1.2,.9*(1-c)+.1,.45)
M.add(P,{'head':1.},P_proj(P,O,1.32,.8),O,tag='beak',dens=2.3)
P=np.zeros((len(HZ),nu,3));O=np.zeros_like(P)
gap=np.interp(HZ,[.44,.52,.60,.70,.80,.825],[.022,.034,.034,.022,.010,.004])
for i,z in enumerate(HZ):
    for j,u in enumerate(uu):c=abs(u);P[i,j]=V(math.copysign(HWd[i]*c**.75*.97,u),(MY[i]-gap[i])+(BY[i]-(MY[i]-gap[i]))*(1-c**1.8)**.8,z);O[i,j]=V(u*1.2,-.8*(1-c)-.1,.35)
M.add(P,{'jaw':1.},P_proj(P,O,1.06,.0),O,tag='jaw',dens=1.8)
# 입속 불빛과 눈
def P_glow(kind):
    def f(o,H,W,hm,wm,r):
        v=np.linspace(0,1,H)[:,None];u=np.abs(np.linspace(-1,1,W))[None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),1.6);n=n/(n.std()+1e-6)*.10
        k=np.exp(-((v-.52)/.24)**2)*np.clip(1.15-abs(u-.92)*1.2,0,1)+n if kind=='mouth' else np.clip(1.1-((u/.95)**2+((v-.5)/.5)**2)*.8,0,1);k=np.clip(k,0,1)[...,None]
        return np.array([58,8,5],np.float32)*(1-k)+(np.array([214,62,14],np.float32)*(1-k)+np.array([255,196,58],np.float32)*k)*k
    return Paint('horn',fn=f,grain=0,ao=0.,top=0.)
P=np.zeros((len(HZ),9,3));O=np.zeros_like(P)
for i,z in enumerate(HZ):
    for j,u in enumerate(np.linspace(-1,1,9)):P[i,j]=V(HWd[i]*.90*u,MY[i]-gap[i]*.5+.004,z-.012);O[i,j]=V(0,-1,0)
M.add(P,{'head':1.},P_glow('mouth'),O,tag='mouth',dens=1.)
def slit(o,H,W,hm,wm,r):
    t=np.linspace(0,1,H)[:,None];u=np.linspace(-1,1,W)[None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),1.5);n=n/(n.std()+1e-6);hot=np.exp(-((t-.50)/.17)**2);k=np.clip((1-np.abs(u)**1.6)*(.35+1.1*hot)+.05*n,0,1)[...,None]
    return np.where(k<.45,np.array([30,5,4],np.float32)*(1-k/.45)+np.array([196,44,12],np.float32)*(k/.45),np.array([196,44,12],np.float32)*(1-(k-.45)/.55)+np.array([255,214,84],np.float32)*((k-.45)/.55))
for q in (-1,1):   # 부리를 따라 벌어진 불빛 틈과 실눈
    n=11;P=np.zeros((n,5,3));O=np.zeros_like(P)
    for i,z in enumerate(np.linspace(.515,.790,n)):
        t=i/(n-1);hw=np.interp(z,HZ,HWd);my=np.interp(z,HZ,MY);h=.024*math.sin(math.pi*min(1,t*1.02+.02))**.7*(1.05-.35*t)+.001;yc=my+.016+.012*(1-t)
        for j,e in enumerate((-1,-.5,0,.5,1)):y=yc+e*h;c=max(.05,1-((y-my)/max(.02,np.interp(z,HZ,TY)-my))**1.15)**(1/1.7)if y>my else 1.;P[i,j]=V(q*(hw*c**.8+.007),y,z+.030*(1-c)+.003);O[i,j]=V(q,.25,.45)
    M.add(P,{'head':1.},Paint('horn',fn=slit,grain=0,ao=0.,top=0.),O,tag='eye',dens=2.6)
# 이마의 나무 볏 셋
for q,(dx,l,r_) in zip((0,-1,1),((0,.34,.020),(.055,.20,.013),(.055,.20,.013))):
    pts=[V(q*(dx+.05),1.16,.44),V(q*dx,np.interp(.56,HZ,TY)+.012,.565),V(q*dx*.55,np.interp(.56+l*.45,HZ,TY)+.010,.575+l*.45),V(q*dx*.15,np.interp(.56+l*.72,HZ,TY)+.004,.575+l*.70)];tube(M,pts,[r_*1.1,r_,r_*.8,.004],lambda t:{'head':1.},P_bark(1.12,.45,.2),nu=6,nv=9,flat=.7,tag='crest',dens=1.4)
# 뺨에서 목으로 이어지는 뿌리
for q in (-1,1):
    for k,(z0,y0,z1,y1,r_) in enumerate(((.56,.80,.24,.66,.036),(.57,.74,.28,.54,.034),(.50,.70,.20,.42,.034),(.55,.90,.30,.80,.030))):
        x0=np.interp(z0,HZ,HWd);tube(M,[V(q*(x0+.004),y0,z0),V(q*(x0+.10),(y0+y1)/2+.03,(z0*.6+z1*.4)),V(q*(.36 if k!=2 else .27),y1,z1)],[r_*.35,r_,r_*1.1,r_*.6],lambda t:ramp(t,[(.0,'head'),(.7,'chest')]),P_bark(1.02,.25),nu=6,nv=9,tag='cheek')
for i,(z,w,yb,yt,r_,g) in enumerate(((.555,.185,.665,1.00,.030,1.06),(.500,.240,.590,1.02,.036,1.0),(.430,.300,.500,1.00,.040,.96),(.345,.345,.415,.96,.042,.92),(.250,.375,.345,.90,.042,.86))):
    pts=[V(math.copysign(w*math.sin(min(abs(a),1.)*math.pi*.5)**.9,a),yb+(yt-yb)*(abs(a)**1.7)+.018*math.sin(a*9+i),z-.05*abs(a)**2+.035*(1-abs(a))) for a in np.linspace(-1,1,11)];tube(M,pts,[r_*.35,r_*.9,r_,r_*1.1,r_,r_*.9,r_*.35],lambda t,i=i:{'head':[.8,.5,.2,0,0][i],'chest':1-[.8,.5,.2,0,0][i]} if i<3 else {'chest':1.},P_bark(g,.15),nu=6,nv=21,flat=.8,tag='collar')
for q in (-1,1):   # 앞가슴과 배로 흘러내리는 뿌리
    for i,x in enumerate((.05,.14,.23,.31)):tube(M,[V(q*x,.52-.02*i,.47-.03*i),V(q*(x*1.05+.01),.42,.40-.03*i),V(q*x*.95,.325,.26-.02*i),V(q*x*.8,.285,.08)],[.020,.036,.038,.022],lambda t:{'chest':1.} if t<.6 else {'chest':.5,'spine':.5},P_barkD(.95-.05*i,.2),nu=6,nv=9,tag='rope')
# ================= 팔과 집게 =================
def twist(a,b,r,n,W,g,seed,k=1.,turns=.55,m=.35,thin=.42,nv=9,tag='vine'):
    """관을 감는 가는 뿌리"""
    T=nz(b-a);u=nz(np.cross(T,X if abs(T[0])<.8 else Y));v=np.cross(T,u);q=np.random.RandomState(seed)
    for i in range(n):
        ph=2*math.pi*(i/n+q.rand()*.2);d=1 if i%2 else -1;pts=[a+(b-a)*t+(u*math.cos(ph+d*turns*2*math.pi*t)+v*math.sin(ph+d*turns*2*math.pi*t))*r(t)*.93 for t in np.linspace(0,1,6)];rm=thin*r(.5);tube(M,pts,[rm*.5,rm,rm*.95,rm*.45],W,P_bark(g+.12*q.rand(),m),nu=5,nv=nv,tag=tag,dens=1.)
HOR=lambda g=1.:Paint(['horn','horn2'],fn=lambda o,H,W,hm,wm,r:cv2.resize(np.hstack([SW['horn2'][:,10:62],SW['horn2'][:,10:62][:,::-1]]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)*np.array([.80,.76,.70],np.float32)*g*np.interp(np.linspace(0,1,H),[0,.3,1],[.74,.96,1.10])[:,None,None],grain=.04,ao=.7)
for s in 'RL':
    a,e,w=AR[s];ar,fo,ha='arm'+s,'fore'+s,'hand'+s;q=-1 if s=='R' else 1
    tube(M,[a+nz(a-e)*.07,a*.55+e*.45,e,e*.5+w*.5,w,w+nz(w-e)*.035],[.078,.070,.064,.060,.058,.040],lambda t:ramp(t,[(.02,'chest'),(.14,ar),(.34,ar),(.48,fo),(.74,fo),(.88,ha)]),P_bark(1.26,.22,around=2,len_=.24),nu=9,nv=17,tag='arm',dens=1.15,bump=lambda th,t:1+.10*np.sin(th*3+t*9))
    twist(a,e,lambda t:.070-.008*t,3,lambda t:ramp(t,[(.0,'chest'),(.16,ar),(.80,ar),(1.05,fo)]),1.05,30+ord(s))
    twist(e,w,lambda t:.062-.004*t,3,lambda t:ramp(t,[(-.05,ar),(.15,fo),(.85,fo),(1.05,ha)]),1.10,60+ord(s))
    tube(M,[e+nz(e-a)*-.02,e+nz(e*2-a-w)*.035],[.050,.030],lambda t:{fo:.5,ar:.5},P_bark(1.0,.3),nu=6,nv=4,tip=.8,tag='elbow')
    for i,c in enumerate(CL[s]):tube(M,[c[0]-(c[1]-c[0])*.5,*c],[.046,.046,.040,.027,.004],lambda t,i=i:ramp(t,[(.02,ha),(.22,f'claw{s}{i}')]),HOR(1.10),nu=7,nv=11,tag='claw',dens=1.5)
# ================= 다리와 발 =================
for s in 'RL':
    h,k,a,t=LG[s];th,sh,ft='thigh'+s,'shin'+s,'foot'+s;q=-1 if s=='R' else 1
    tube(M,[h+nz(h-k)*.08,h*.5+k*.5,k,k*.45+a*.55,a,a+V(0,-.05,.02)],[.150,.128,.098,.080,.078,.088],lambda v:ramp(v,[(.34,th),(.48,sh),(.76,sh),(.92,ft)]),P_bark(1.02,.35,around=4,len_=.26),nu=11,nv=17,tag='leg',dens=1.1,bump=lambda b,v:1+.09*np.sin(b*4+v*8))
    twist(h,k,lambda v:.140-.045*v,4,lambda v:ramp(v,[(.82,th),(1.05,sh)]),1.0,90+ord(s),thin=.34)
    twist(k,a,lambda v:.092-.014*v,4,lambda v:ramp(v,[(-.05,th),(.15,sh),(.85,sh),(1.05,ft)]),1.06,120+ord(s),thin=.40,turns=.4)
    c=V(a[0]*.35+t[0]*.65,0,a[2]*.45+t[2]*.55);tube(M,[V(a[0],.105,a[2]-.045),V(a[0],.115,a[2]+.01),V(c[0],.088,c[2]),V(t[0],.055,t[2]+.02)],[.052,.088,.094,.062],lambda v:{ft:1.},P_bark(.98,.3,around=3,len_=.22),nu=9,nv=9,flat=.86,tag='foot',dens=1.)
    for i,(yaw,l,r_) in enumerate(((-46,.20,.040),(-15,.255,.050),(15,.25,.050),(46,.19,.040))):   # 발가락 넷: 마디 진 뭉툭한 뿌리와 발톱
        d=V(math.sin(D_(yaw)),0,math.cos(D_(yaw)));b=c+d*.035-V(0,0,.03);pts=[b+Y*.085,b+d*l*.45+Y*(r_+.030),b+d*l*.80+Y*(r_*.98),b+d*l*1.0+Y*(r_*.72)]
        P0=len(M.parts);tube(M,pts,[r_*.95,r_*1.05,r_*1.08,r_*.62],lambda v:{ft:1.},Paint('toe',fn=lambda o,H,W,hm,wm,r:np.roll(cv2.resize(np.hstack([SW['toe'][:,::-1][:,:60],SW['toe'],SW['toe'][:,60:][:,::-1]]).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA),W//4,1)*1.04,grain=.04,ao=.8),nu=9,nv=10,tip=.9,up=Y,tag='toe',dens=1.3,bump=lambda b,v:1+.07*((v*4)%1))
# ================= 이끼 =================
def leaf(C,N,w,W,paint,seed,k=11,tag='leaf',curl=.0):
    """톱니진 가지 한 장: 줄마다 넓고 좁게 번갈아 잔가지 끝이 갈라져 보인다. 잔가지 끝은 진행 방향으로 쏠린다."""
    q=np.random.RandomState(seed);t=np.linspace(0,1,k);C=cat(np.asarray(C,float),t*(len(C)-1));T=nz(np.gradient(C,axis=0));N=nz(cat(np.asarray(N,float),t*(len(N)-1)));Xd=nz(np.cross(T,N));N=np.cross(Xd,T);env=np.interp(t,[0,.12,.40,.75,1],[.40,.85,1.,.66,.03])*w;sg=np.linalg.norm(C[-1]-C[0])/(k-1);P=np.zeros((k,3,3));O=np.zeros_like(P)
    for i in range(k):
        for j,sd_ in ((0,-1),(2,1)):
            big=((i+(j==2))%2==0);e=env[i]*(1.22-.26*q.rand() if big else .52+.14*q.rand());P[i,j]=C[i]+Xd[i]*sd_*e+T[i]*(sg*(1.45 if big else -.10) if 0<i<k-1 else 0)-N[i]*(.16*e+(curl*e))
        P[i,1]=C[i]+N[i]*.10*env[i];O[i]=N[i]
    WW=[W(x) for x in t];M.add(P,lambda p,i,j:WW[i],paint,O,tag=tag,dens=1.05,nb=.35)
LN=[0]
def mw(z,a,base,chain):
    def W(t):f=float(smooth((t-.15)/.85))*.85;return mix((1-f,base),(f,ramp(t,[(.35,chain+'0'),(1.,chain+'1')])))
    return W
def drape(z0,a0,L,dz,off,w,paint,lift=.05,base=None,chain=None,droop=.06):
    """몸 겉을 따라 흘러내리는 가지. a 는 등줄기에서 옆으로 도는 각"""
    LN[0]+=1;r=np.interp(z0,RG[:,0],(RG[:,2]+RG[:,3])/2);da=math.copysign(math.sqrt(max(.02,L*L-dz*dz))/max(r,.16),a0 if abs(a0)>.02 else rs.normal());C=[];N=[]
    for t in np.linspace(0,1,5):
        a=a0+da*t;z=z0+dz*t;am=math.copysign(min(abs(a),1.50),a);p,n=core(z,am,off*min(1.,.12+2.4*t)+lift*t**1.6);p=p-Y*(max(0,abs(a)-1.50)*r+droop*t*t);C.append(p);N.append(nz(n+Y*.35))
    ch=chain or ('mT' if z0<-.40 else 'mB' if abs(a0)<.42 else 'mR' if a0<0 else 'mL');leaf(C,N,w,mw(z0,a0,base or TW(z0),ch),paint,LN[0])
def pick(z,a,layer):
    r=rs.rand();h=abs(a)
    if r<.07 and z<.12:return P_leaf(WHT,1.05)
    if h<.75 and z>-.25:return P_leaf(LIT,1.10+.20*rs.rand(),(1.02,1.0,.90)) if r<.8 else P_leaf(ORG,1.28)
    if h<1.2:return P_leaf(LIT+MID,.98+.22*rs.rand(),(1,1,.92)) if r<.75 else P_leaf(ORG,1.12)
    return P_leaf(MID,.84+.22*rs.rand(),(.93,1.0,.84))
for ly,(a0,n,z0,z1,L,off,w) in enumerate(((.98,3,-.56,-.06,.20,.024,.074),(.80,5,-.58,.30,.25,.038,.088),(.56,5,-.56,.38,.29,.052,.094),(.32,5,-.52,.40,.33,.066,.094),(.10,5,-.42,.38,.33,.080,.088))):
    for q in (-1,1):
        for i in range(n):
            z=z0+(z1-z0)*(i+.5+.30*rs.normal())/n;a=q*(a0+.09*rs.normal());b=np.interp(z,[-.6,-.2,.2,.42],[-.15,-.14,-.09,.02])+.05*rs.normal();drape(z,a,L*(.82+.36*rs.rand()),b,off+.010*rs.rand(),w*(.88+.26*rs.rand()),pick(z,a,ly),lift=.035+.060*rs.rand(),droop=.030)
for i in range(7):
    q=1 if i%2 else -1;a=q*(.04+.62*rs.rand());drape(.12-.30*(i/7.),a,.32+.08*rs.rand(),-.24+.05*rs.normal(),.085+.012*rs.rand(),.082,P_leaf(LIT,1.08+.2*rs.rand(),(1.02,1.,.90)),lift=.05+.05*rs.rand())
for i in range(9):   # 정수리와 그루터기 사이 빈 곳
    q=1 if i%2 else -1;a=q*(.02+.50*rs.rand());drape(.30-.62*(i/9.),a,.28+.08*rs.rand(),-.14+.10*rs.normal()*.5,.100+.014*rs.rand(),.082,P_leaf(LIT if i%4 else ORG,1.02+.22*rs.rand(),(1.02,1.,.90)),lift=.03+.04*rs.rand())
for i in range(8):   # 등줄기를 따라 곧게 넘어가는 가지(가르마가 비지 않게)
    z=.20-.68*(i+.5)/8;b=-.24+.03*rs.normal();drape(z,(1 if i%2 else -1)*(.03+.10*rs.rand()),math.hypot(b,.05+.05*rs.rand()),b,.088+.014*(i%3),.090,P_leaf(LIT if i%4 else ORG,1.04+.2*rs.rand(),(1.02,1.,.90)),lift=.05+.03*rs.rand())
# 꼬리 끝과 엉덩이 뒤
for i,a in enumerate(np.linspace(-1.25,1.25,7)):drape(-.50-.05*rs.rand(),a,.22+.05*rs.rand(),-.16,.030+.012*(i%2),.066,P_leaf(MID+LIT,.92+.2*rs.rand()),lift=.05,droop=.08)
# 이마에서 앞과 옆으로 쏟아지는 가지
def brow(az,L,off,w,paint,start=.03,y0=1.185,z0=.40):
    LN[0]+=1;C=[];N=[];d=V(math.sin(az),0,math.cos(az))
    for t in np.linspace(0,1,5):
        r=start+L*t*(1-.22*t);x=d[0]*r;z=z0+d[2]*r;top=np.interp(z,[.30,.44,.55,.62,.70,.76],[1.19,1.195,1.120,1.042,.945,.872]);hw=np.interp(z,[.30,.44,.52,.60,.70],[.42,.30,.225,.165,.10]);y=top-(top-np.interp(z,[.3,.6],[.80,.88]))*min(1.15,abs(x)/hw)**2.0+off+.030*t**2;C.append(V(x,y,z));N.append(nz(V(x*1.8,.75,(z-.30)*1.0)))
    leaf(C,N,w,mw(0,0,{'head':.75,'chest':.25},'mF'),paint,LN[0])
for ly,(n,L,off,w) in enumerate(((8,.30,.020,.074),(6,.25,.036,.072),(4,.20,.050,.064))):
    for i in range(n):
        az=D_(-118+236*(i+.5+.2*rs.normal())/n);brow(az,L*(.9+.25*rs.rand())*(1-.18*math.exp(-(az/.5)**2)),off,w*(.9+.2*rs.rand()),P_leaf(LIT if rs.rand()<.8 else ORG,1.12+.20*rs.rand(),(1.02,1.,.90)))
for i in range(8):   # 볏 뒤에서 등으로 넘어가는 가지
    az=D_(112+136*(i+.5+.15*rs.normal())/8);brow(az,.30+.08*rs.rand(),.045+.012*(i%2),.054,P_leaf(LIT if i%4 else ORG,1.02+.2*rs.rand(),(1.02,1.,.90)),start=-.02,z0=.33)
for q in (-1,1):   # 뺨 옆으로 드리운 가지
    for i in range(3):z=.25+.09*i;drape(z,q*(.74+.10*(i%2)+.05*rs.normal()),.22-.016*i+.04*rs.rand(),.02+.03*rs.rand(),.040+.012*(i%2),.074,P_leaf(LIT+MID,.98+.2*rs.rand(),(1,1,.92)),lift=.05)
# 정수리에서 위로 뻗친 가지
for i in range(9):
    LN[0]+=1;az=D_(40*i+15*rs.normal());b=V(.02+.05*rs.normal(),1.15,.16+.06*rs.normal());d=V(math.sin(az)*.6,1.,math.cos(az)*.6-.35);l=.15+.06*rs.rand();C=[b,b+d*l*.5,b+d*l+V(math.sin(az)*.05,-.01,math.cos(az)*.05-.05)];leaf(C,[nz(V(math.sin(az),.4,math.cos(az)))]*3,.034,mw(0,0,{'chest':1.},'mB'),P_leaf(LIT,.95+.15*rs.rand()),LN[0],k=9)
# 팔뚝·허벅지·종아리의 작은 이끼
def tuft(p,d,n,L,w,W,g=.95,k=9):LN[0]+=1;d=nz(d);leaf([p,p+d*L*.5+n*.02,p+d*L-Y*L*.18],[n,n,nz(n+d*.3)],w,W,P_leaf(MID+LIT,g),LN[0],k=k)
for s in 'RL':
    a,e,w=AR[s];q=-1 if s=='R' else 1;h,k,an,t=LG[s]
    for i,u in enumerate((.25,.50,.72)):p=e+(w-e)*u+V(q*.02,.058-.03*i*.0,0);tuft(p,nz(w-e)*.6+V(q*.25*(i%2*2-1),-.5,-.1),nz(V(q*.6,.8,.1)),.13,.026,lambda t:{'fore'+s:1.},1.0)
    for i,u in enumerate((.15,.45)):tuft(e+(w-e)*u-Y*.045,V(q*.1,-1,-.15*(i*2-1)),nz(V(q,.1,.2)),.13,.026,lambda t:{'fore'+s:1.},.82)
    for i in range(5):b=D_(-60+40*i);p=h+(k-h)*(.15+.10*i)+V(q*.135,.03-.01*i,.05*math.sin(b));tuft(p,V(q*.18,-1,-.15+.12*(i%3)),nz(V(q,.25,.1)),.24,.044,lambda t:{'thigh'+s:1.},.92,11)
    for i in range(3):p=k+(an-k)*(.25+.2*i)+V(q*.06,0,-.045);tuft(p,V(q*.2,-.8,-.7),nz(V(q*.6,.1,-.8)),.15,.030,lambda t:{'shin'+s:1.},.72)
# 배 밑으로 처진 어두운 이끼
for i in range(12):
    a=(1 if i%2 else -1)*(2.25+.7*rs.rand());z=-.42+.75*(i+.5)/12;p,n=core(z,a,-.004);tuft(p,V(n[0]*.2,-1,-.2),nz(V(n[0],.1,-.5 if z<0 else .5)),.105+.04*rs.rand(),.030,(lambda b:lambda t:b)(TW(z)),.60)
if __name__=='__main__':
    import collections;print('조각',len(M.parts),'삼각형',M.tris(),collections.Counter(p['tag'] for p in M.parts).most_common(),'뼈',len(R.order))
