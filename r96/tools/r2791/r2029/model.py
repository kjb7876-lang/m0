"""R2029 태엽 수집자 — 2D 원화(r1452/08) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
누더기 두건 속 열쇠구멍 가면, 오른쪽 어깨의 쥐덫, 정강이까지 늘어진 놋쇠 집게 팔, 붕대 감은 왼팔에 안은 태엽 열쇠 다발."""
from hum import *
from cloth import planar
D_='r1452/08-clockwork-scavenger';S,F,B,S6=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4'),Art(D_,'atk_side6',3);M=Model();pi=math.pi;rnd=np.random.default_rng(2029)
# ---------- 원화 부위 ----------
F.layer('hood',[[(238,176),(256,170),(290,157),(322,168),(346,196),(362,226),(346,236),(338,206),(314,188),(286,190),(264,206),(252,236),(244,262),(236,244),(246,216),(238,196)]],soft=6,er=1);F.layer('mask',[[(278,240),(288,226),(300,222),(316,226),(324,240),(320,266),(308,287),(296,286),(284,264)]],soft=2,er=0);F.layer('strap',[[(290,204),(302,198),(312,226),(296,230)]],soft=2,er=0);F.layer('inner',[[(262,226),(276,206),(290,198),(286,222),(274,244),(280,272),(262,262)]],soft=3,er=1)
F.layer('trap',[[(152,240),(160,226),(210,218),(226,196),(238,206),(216,252)]],soft=3,er=1);F.layer('coil',[[(160,214),(212,208),(216,222),(164,230)]],soft=2,er=0);F.layer('wire',[[(200,148),(212,150),(232,172),(228,206),(220,206),(222,178),(206,158),(184,172),(180,164)]],soft=2,er=0);F.layer('ropes',[[(244,274),(300,300),(302,330),(250,346),(246,310)]],soft=4,er=1);F.layer('strip',[[(238,300),(248,290),(252,340),(262,392),(252,410),(246,370),(236,350)],[(230,258),(250,262),(248,300),(234,300)]],soft=4,er=1)
F.layer('red',[[(278,352),(302,345),(302,396),(286,440),(276,444),(262,416),(270,380)]],soft=4,er=1);F.layer('ring',[[(136,290),(150,286),(172,296),(172,310),(150,308),(136,304)]],soft=2,er=1);F.layer('rod',[[(120,340),(136,308),(152,308),(138,334),(128,346)]],soft=2,er=1);F.layer('key',[[(306,304),(324,288),(340,272),(356,268),(374,282),(368,304),(350,304),(340,316),(326,324),(310,318)]],cut=[[(312,300),(322,294),(332,302),(328,314),(314,314)],[(350,278),(360,278),(364,288),(356,294),(348,290)]],soft=2,er=1);F.layer('shaft',[[(340,318),(354,310),(364,330),(350,338)]],soft=2,er=1)
F.layer('band',[[(350,336),(384,318),(398,326),(398,356),(372,378),(360,360)]],soft=4,er=1);F.layer('fist',[[(308,344),(324,336),(352,338),(356,360),(330,376),(312,366)]],soft=3,er=1);F.layer('shin',[[(180,424),(190,400),(228,406),(226,424),(214,442),(200,440)]],soft=3,er=1);F.layer('cuff',[[(192,376),(200,362),(230,372),(224,398),(196,396)]],soft=3,er=1);F.layer('foot',[[(162,474),(174,460),(224,460),(226,482),(184,488)]],soft=2,er=0)
S.layer('hood',[[(248,184),(268,162),(296,156),(322,166),(342,186),(326,178),(304,180),(290,206),(280,232),(268,256),(246,246),(252,214),(240,190)]],soft=6,er=1);S.layer('mask',[[(304,216),(318,206),(334,212),(328,226),(326,250),(332,268),(322,271),(310,250)]],soft=5,er=0);S.layer('cape',[[(188,330),(206,302),(240,320),(250,256),(262,300),(262,344),(236,342),(214,352),(196,346)]],soft=5,er=1);S.layer('patch',[[(204,298),(236,286),(248,288),(246,312),(228,318)]],soft=3,er=1);S.layer('leather',[[(200,360),(260,350),(272,372),(258,400),(220,398)],[(210,262),(244,256),(244,284),(222,284)]],soft=5,er=1)
S.layer('cap',[[(184,252),(196,240),(222,248),(210,270),(196,258)]],soft=3,er=1);S.layer('arm',[[(158,270),(200,262),(206,278),(172,284)]],soft=3,er=1);S.layer('ring',[[(150,286),(160,280),(186,292),(182,302),(150,298)]],soft=2,er=1);S.layer('rod',[[(142,330),(158,298),(172,302),(162,332)]],soft=2,er=1);S.layer('prong',[[(112,388),(142,334),(152,336),(126,386),(130,430),(126,434)]],soft=2,er=1);S.layer('cuff',[[(208,374),(224,346),(244,350),(252,370),(246,392),(222,384)]],soft=3,er=1);S.layer('shin',[[(182,428),(200,402),(234,412),(230,444),(204,448)]],soft=3,er=1);S.layer('foot',[[(180,480),(184,466),(244,466),(246,484),(184,486)]],soft=2,er=0);S.layer('ankle',[[(182,460),(200,452),(234,456),(236,464),(190,466)]],soft=3,er=1);S.layer('band',[[(352,322),(380,300),(396,316),(380,346),(362,350)]],soft=4,er=1)
S6.layer('sleeve',[[(224,240),(250,228),(288,236),(284,262),(268,280),(240,276),(226,262)]],soft=3,er=1);S6.layer('ring',[[(292,244),(318,244),(318,278),(296,278)]],soft=2,er=1);S6.layer('rod',[[(320,250),(362,246),(362,258),(322,264)]],soft=2,er=1);S6.layer('pivot',[[(366,246),(384,246),(386,262),(368,266)]],soft=2,er=1);S6.layer('prong',[[(388,248),(412,236),(446,220),(462,220),(448,226),(414,246),(392,252)]],soft=2,er=0)
B.layer('lin',[[(200,184),(214,176),(246,172),(248,196),(240,232),(208,232)]],soft=4,er=1);LIN=(207,184,241,226)
B.layer('hood',[[(196,206),(214,176),(244,170),(262,176),(242,206),(236,236),(224,256),(200,232),(206,214)]],soft=6,er=1);B.layer('cape',[[(196,240),(222,240),(224,262),(196,268)],[(188,346),(224,316),(278,302),(266,326),(234,346),(200,362)]],soft=6,er=1);B.layer('red',[[(284,312),(300,340),(290,372),(272,404),(252,444),(240,392),(236,356),(262,332)]],soft=4,er=1);B.layer('strip',[[(224,232),(240,216),(250,260),(240,284),(230,272)]],soft=4,er=1)
# ---------- 뼈대 ----------
LD=nz(V(-.10,-.98,.06));PL=nz(V(-.78,0,.62));WR=V(.490,.735,.045)
R=rig(hips=.60,spine=.76,chest=.90,neck=1.120,top=1.55,sh=(.372,1.165,-.020),el=(.450,.965,-.050),wr=tuple(WR),th=(.185,.590,-.010),kn=(.215,.385,.045),an=(.232,.150,-.020),toe=(.255,0,.150),arms={'L':((.365,1.120,-.010),(.525,.770,.080),(.300,.700,.340))},skirt=(.74,.36,.20,-.22),
  extra=[('pa',(-WR[0],WR[1],WR[2]),(-WR[0]-.1,WR[1]-.3,WR[2]),'handR'),('pb',(-WR[0],WR[1],WR[2]),(-WR[0]+.05,WR[1]-.3,WR[2]),'handR')])
C1,H1={'chest':1.},{'head':1.};WT=w_torso(R);WSK=w_skirt(R,.74,.38,.40)
WC=lambda p,i=0,j=0:WSK(p,i,j) if p[1]<.72 else WT(p,i,j)
sharp=lambda c,H,W,hm,wm,r:np.clip((c-cv2.GaussianBlur(c,(0,0),max(2.,W/8)))*1.06+cv2.GaussianBlur(c,(0,0),max(2.,W/8)),0,255)
# ---------- 도구 ----------
def rect(n,m,x0,y0,x1,y1):return np.stack(np.meshgrid(np.linspace(x0,x1,m),np.linspace(y0,y1,n)),-1)
def rag(f,A,nm,src,W,L0,nr=6,nc=11,jag=.30,g=1.,thick=.016,fold=.016,nf=2.5,seed=0,tag='rag',gb=.45,top_=.0,dark=.30,rep=None):
    """누더기 한 장: f(u -1~1, v 0~1) → (자리, 바깥 방향). 아랫단은 굵은 톱니, 세로 주름은 바깥·안으로 물결친다. src = 원화의 네모"""
    r=np.random.default_rng(seed);U=np.linspace(-1,1,nc);U[1:-1]+=r.uniform(-.38,.38,nc-2)*(2/(nc-1));e=np.where(np.arange(nc)%2==0,1.-jag*.75*r.uniform(0,1,nc)**1.6,1-jag*r.uniform(.8,1.25,nc));P=np.zeros((nr,nc,3));O=np.zeros((nr,nc,3));ph=r.uniform(0,6.3);G=rect(nr,nc,*src);G[...,1]=src[1]+(src[3]-src[1])*np.outer(np.linspace(0,1,nr),e)
    if rep:tri=lambda k,n:np.abs((np.linspace(0,n,k)+1)%2-1);G=np.stack(np.broadcast_arrays(src[0]+(src[2]-src[0])*tri(nc,rep[0])[None],src[1]+(src[3]-src[1])*tri(nr,rep[1])[:,None]),-1)
    for i in range(nr):
        for j in range(nc):
            v=i/(nr-1)*e[j];p,o=f(U[j],v);P[i,j]=p+o*fold*math.sin(nf*pi*U[j]+ph)*min(1,v*2+.15);O[i,j]=o
    def sh(c,H,W_,hm,wm,rr):
        u=np.linspace(-1,1,W_)[None];v=np.linspace(0,1,H)[:,None];k=np.sin(nf*pi*u+ph);w=np.clip(v*2.2+.1,0,1);q=(1+.20*k*w-dark*np.clip(-k-.35,0,1)*w)*(1+.22*np.clip((v-.90)/.08,0,1))*(1-top_*np.clip(1-v/.3,0,1));return np.clip(c*q[...,None],0,255)
    f2=(lambda c,*a:sh(calm(c),*a)) if nm=='lin' else sh
    quad(M,G,P,W,A,nm,O,g=g,ao=.4,thick=thick,tag=tag,dens=1.7,fn=f2,gb=gb,tint=(1.04,.955,.86) if nm=='lin' else (1,1,1));return P
calm=lambda c:c*.20+cv2.GaussianBlur(c,(0,0),14.)*.30+c.mean((0,1),keepdims=True)*.50*np.array([.96,.98,1.02],np.float32)
def skin(az0,az1,y0,y1,r0,r1,z0=0.,z1=0.,by=.0):
    """몸을 두른 자락: 방위각 az0~az1(0 앞, +90 왼쪽 = +X), 위 y0 → 아래 y1, r = (가로, 앞뒤) 반지름"""
    def f(u,v):
        a=math.radians((az0+az1)/2+(az1-az0)/2*u);s,c=math.sin(a),math.cos(a);k=v**.85;rx,rz=r0[0]+(r1[0]-r0[0])*k,r0[1]+(r1[1]-r0[1])*k;return V(s*rx,y0+(y1-y0)*v,c*rz+z0+(z1-z0)*v),nz(V(s,.15,c))
    return f
def torus(c,n,R0,w,h,W,A,nm,px,g=1.,nv=18,nu=8,up=Y,tag='key',sc=200.):
    """구멍 뚫린 둥근 쇠: 원화의 둥근 고리를 그대로 비춘다. px = 고리 가운데 화소"""
    c=np.asarray(c,float);n=nz(n);r=nz(np.cross(up,n));u=nz(np.cross(n,r));P=np.zeros((nv+1,nu+1,3));G=np.zeros((nv+1,nu+1,2));O=np.zeros_like(P)
    for i in range(nv+1):
        a=2*pi*(i%nv)/nv;d=r*math.cos(a)+u*math.sin(a)
        for j in range(nu+1):b=2*pi*(j%nu)/nu;q=lambda v:math.copysign(abs(v)**.6,v);x=q(math.cos(b))*w;y=q(math.sin(b))*h;P[i,j]=c+d*(R0+x)+n*y;k=(R0+x*.72)*sc;G[i,j]=(px[0]+math.cos(a)*k,px[1]-math.sin(a)*k);O[i,j]=d*math.cos(b)+n*math.sin(b)
    M.add(P,W,art([(A,nm,G,np.ones(G.shape[:2]))],g,.35,.3),nz(O),True,2.2,tag)
def hoop(C,r,W,A,nm,tex,g=1.,nv=30,nu=6,tag='hoop',flat=1.,dens=1.8,fn=None):
    P=[np.asarray(p,float) for p in C];P=P+[P[0]];tube(M,P,[r]*2,(lambda t:W(cat(np.array(P),np.array([t*(len(P)-1)]))[0],0,0)) if callable(W) else (lambda t:W),Paint('leg1'),nu=nu,nv=nv,flat=flat,tag=tag,dens=dens);q=M.parts[-1];n,m=q['P'].shape[:2];s=np.abs(np.linspace(-1,1,n));cc,xx,wl,wr=band(tex,s,200);u=1-np.abs(np.linspace(-1,1,m));u=u*2-1;G=cc[:,None]+u[None,:,None]*xx[:,None]*wl[:,None,None]*.95;q['paint']=art([(A,nm,G,np.ones((n,m)))],g,.35,fn=fn)
def box(c,ax,ay,az,sx,sy,sz,W,A,nm,src,g=1.,tag='plate',sq=.35,nu=16,taper=1.,pj=None):
    """모서리를 조금 깎은 두꺼운 판. ay 가 길이(위→아래) 방향, az 가 앞면"""
    limb(M,[c-ay*sy,c-ay*sy*.93,c,c+ay*sy*.93,c+ay*sy],{'S':(A,nm,src)},W,front=az,nu=nu,nv=9,wide=[sx*.94,sx,sx*(1+taper)/2,sx*taper,sx*taper*.94],deep=[sz*.8,sz,sz,sz,sz*.8],g=g,tag=tag,cap=(.002,.002),dens=2.,sq=sq)
    if pj:planar(M,pj,g=g,ao=.3,relief=.0,fn=sharp)
def rivet(p,n,r,W,g=1.2):tb(M,[np.asarray(p,float)-nz(n)*r*.4,np.asarray(p,float)+nz(n)*r*.6],[r,r*.8],W,F,'key',(336,284),(344,288),g,nu=6,nv=3,tag='rivet',tip=.8)
# ---------- 몸통: 어두운 가죽과 쇠 ----------
TY=[1.34,1.26,1.12,.98,.84,.72,.60,.50];TW=[.12,.27,.335,.335,.315,.300,.285,.20];TD=[.10,.19,.235,.240,.230,.215,.200,.14];TZ=[-.03,-.03,-.01,.01,.01,.005,0.,0.]
limb(M,[V(0,y,z) for y,z in zip(TY,TZ)],{'S':(S,'leather',[(232,356,20),(236,366,22),(240,374,22),(240,382,22),(238,390,18)]),'F':(F,'ropes',[(272,288,24),(273,300,26),(274,316,26),(274,330,26),(274,340,22)])},WT,nu=24,nv=16,wide=TW,deep=TD,g=.92,tag='core',cap=(.02,.02),dens=1.5)
at=lambda q,y:float(np.interp(-y,[-v for v in TY],q))
sf=lambda az,y,o=0.:V(math.sin(math.radians(az))*(at(TW,y)+o),y,at(TZ,y)+math.cos(math.radians(az))*(at(TD,y)+o))
twist=lambda c,H,W_,hm,wm,r:np.clip(c*(.78+.42*np.abs(np.sin(np.linspace(0,H/9.,H)[:,None]+np.linspace(0,3,W_)[None])))[...,None],0,255)
for y0,am,rr in ((.905,.075,.017),(.845,-.050,.017)):hoop([sf(a,y0+am*math.sin(math.radians(a)),.030) for a in np.linspace(0,360,25)[:-1]],rr,WT,F,'ropes',[(252,284,4),(264,290,4),(276,296,4),(286,302,4)],1.35,nv=44,tag='rope',fn=twist)
hoop([sf(a,.735+.010*math.cos(math.radians(a)),.026) for a in np.linspace(0,360,25)[:-1]],.026,WT,S,'leather',[(230,362,5),(240,366,5),(250,364,5)],1.15,nv=36,tag='belt')
hoop([V(-.02+.030*math.sin(a),.640+.075*math.cos(a),.262) for a in np.linspace(0,2*pi,13)[:-1]],.0125,WSK,F,'ropes',[(252,284,4),(264,290,4),(276,296,4)],1.45,nv=20,tag='rope',fn=twist)
box(sf(-14,.98,.012),X,-Y,nz(V(-.24,.0,1)),.060,.062,.022,C1,S6,'ring',[(305,250,10),(305,258,11),(305,266,10)],.95,tag='badge',sq=.5)
# ---------- 누더기 망토 ----------

rag(skin(-150,-44,1.06,.665,(.350,.275),(.435,.355)),B,'lin',LIN,WC,.6,nr=9,nc=19,jag=.26,g=1.02,nf=3.6,seed=3,rep=(3,2))
rag(skin(-134,-60,.94,.545,(.330,.265),(.385,.310)),B,'lin',LIN,WC,.6,nr=7,nc=13,jag=.30,g=.72,nf=2.6,seed=4,dark=.4,rep=(3,2))
P_=rag(skin(-108,-68,.955,.765,(.388,.312),(.415,.340)),S,'patch',(206,292,246,314),WC,.2,nr=5,nc=7,jag=.22,g=1.10,fold=.004,nf=1.,seed=9,thick=.010,tag='patch')
for i,(u,v) in enumerate(((0,1),(0,3),(6,1),(6,3),(2,4),(4,4))):
    p=P_[v,u];o=nz(p*V(1,0,1));sd=nz(np.cross(Y,o));a=(sd if u in (0,6) else Y);tb(M,[p-a*.034+o*.006,p+o*.016,p+a*.034+o*.006],[.0085]*3,WC(p),F,'ropes',(252,284),(264,290),1.75,nu=5,nv=5,tag='stitch')
rag(skin(126,234,1.12,.64,(.340,.290),(.400,.370)),B,'lin',LIN,WC,.5,nr=9,nc=19,jag=.26,g=1.0,nf=3.8,seed=5,rep=(3,2))
rag(skin(114,250,.82,.42,(.345,.290),(.395,.350)),B,'lin',LIN,WC,.5,nr=7,nc=21,jag=.32,g=.74,nf=4.2,seed=6,dark=.4,rep=(4,2))
rag(skin(160,206,.80,.215,(.360,.355),(.290,.385)),B,'red',(244,336,292,430),WC,.6,nr=9,nc=9,jag=.26,g=1.12,nf=2.2,seed=7,tag='red')
rag(skin(48,132,1.02,.66,(.350,.270),(.420,.335)),B,'lin',LIN,WC,.4,nr=7,nc=13,jag=.28,g=.92,nf=2.8,seed=8,rep=(2,2))
rag(skin(52,118,.80,.48,(.330,.265),(.370,.300)),B,'lin',LIN,WC,.4,nr=6,nc=11,jag=.30,g=.72,nf=2.6,seed=10,dark=.4,rep=(2,2))
rag(skin(-40,-18,1.12,.42,(.340,.292),(.310,.310)),B,'lin',LIN,WC,.7,nr=9,nc=5,jag=.22,g=1.10,nf=1.2,seed=11,tag='strip',rep=(1,4))
rag(skin(-12,20,.735,.235,(.270,.262),(.250,.290)),F,'red',(268,352,300,430),WC,.5,nr=8,nc=7,jag=.28,g=1.18,nf=1.8,seed=12,tag='red')
rag(skin(20,46,.735,.44,(.310,.255),(.320,.290)),B,'lin',LIN,WC,.3,nr=5,nc=5,jag=.28,g=.90,nf=1.2,seed=13,tag='strip',rep=(1,2))
# 어깨 덮개: 두건 밑단에서 어깨로 퍼진다(오른쪽 어깨는 쥐덫 자리라 비움)
rag(skin(34,226,1.330,1.000,(.200,.185),(.455,.350),-.02,-.02),B,'lin',LIN,C1,.4,nr=8,nc=27,jag=.34,g=1.08,nf=5.,seed=14,rep=(5,2),fold=.018)
# ---------- 두건 ----------
hw=lambda p,i=0,j=0:ramp(-p[1],[(-1.24,'head'),(-1.02,'chest')])
HZ=[-.215,-.205,-.150,-.060,.040,  .125,.185,.240,.285];HX=[.09,.165,.215,.240,.248,.244,.236,.228,.222];HT=[1.335,1.440,1.530,1.592,1.632,1.655,1.645,1.605,1.535];HB=[1.14,1.08,1.05,1.04,1.04,1.05,1.07,1.09,1.12]
nh,mh=len(HZ),29;TH=np.linspace(-1,1,mh);P=np.zeros((nh,mh,3));O=np.zeros((nh,mh,3))
for i in range(nh):
    for j,t in enumerate(TH):
        a=t*2.35;up=HX[i]*1.02;yc=HT[i]-up;b_=abs(a)-pi/2;x=HX[i]*math.sin(a) if b_<0 else math.copysign(HX[i]*(1+.16*b_),a);y=yc+up*math.cos(a) if b_<0 else yc-(yc-HB[i])*b_/(2.35-pi/2);jg=1 if j%2 else -1
        z=HZ[i]+(.026*jg if i==nh-1 else 0)-.050*(abs(t)**2)*(i/(nh-1))
        if abs(t)>.995:y+=(.050 if i%2 else -.040)
        k=1+.040*math.sin(5.5*a+.7*i)+.020*math.sin(11*a-.5*i);P[i,j]=V(x*k,y+.016*math.sin(4*a+1.1*i),z);O[i,j]=V(math.sin(a) if b_<0 else math.copysign(1,a),max(0,math.cos(a)),(-.8 if i<2 else .1))
tri=lambda k,n:np.abs((np.linspace(0,n,k)+1)%2-1);G=np.stack(np.broadcast_arrays(LIN[0]+(LIN[2]-LIN[0])*tri(mh,4)[None],LIN[1]+(LIN[3]-LIN[1])*tri(nh,2)[:,None]),-1)
def hf(c,H,W_,hm,wm,r):
    u=np.linspace(-1,1,W_)[None]*2.35;v=np.linspace(0,1,H)[:,None]*(nh-1);k=np.sin(5.5*u+.7*v)+.45*np.sin(11*u-.5*v);seam=np.exp(-((v-3.1-.5*np.sin(3*u))/.10)**2);c=calm(c)*np.array([1.04,.955,.86],np.float32);return np.clip(c*((1+.15*k-.30*np.clip(-k-.4,0,1))*(1-.45*seam)*(1+.25*np.clip((v/(nh-1)-.95)/.03,0,1)))[...,None],0,255)
for w_,gn,off in ((O,1.08,0.),(-O,.34,.018)):M.add(P-nz(O)*off,hw,art([(B,'lin',G,np.ones(G.shape[:2]))],gn,.35,.35,fn=hf),w_,False,2.2 if off==0 else 1.,'hood')
for x,y,z,a in ():
    o=nz(V(x*1.3,.10,z*.2 if abs(x)>.1 else -.5));q=V(x,y,z)+o*.016;a=nz(a);tb(M,[q-a*.040-o*.012,q+o*.006,q+a*.040-o*.012],[.009]*3,hw(q),F,'ropes',(252,284),(264,290),1.7,nu=5,nv=5,tag='stitch')
for j in (4,7,10,18,21,24):   # 두건을 가로지르는 꿰맨 자국
    p=(P[3,j]+P[4,j])/2;o=nz((O[3,j]+O[4,j])/2);a=nz(P[4,j]-P[3,j]);tb(M,[p-a*.040+o*.004,p+o*.018,p+a*.040+o*.004],[.0095]*3,H1,F,'ropes',(252,284),(264,290),1.75,nu=5,nv=5,tag='stitch')
# 두건 안: 어두운 가죽 투구와 굵은 테 둘
MC=V(0,1.215,.300)
limb(M,[V(0,1.500,.12),V(0,1.470,.13),V(0,1.36,.14),V(0,1.22,.15),V(0,1.08,.14),V(0,1.00,.12)],{'F':(F,'inner',[(276,212,6),(272,222,7),(268,234,8),(268,248,8),(270,260,8)]),'S':(F,'inner',[(276,212,6),(272,222,7),(268,234,8),(268,248,8),(270,260,8)])},H1,nu=18,nv=10,wide=[.06,.15,.205,.215,.175,.08],deep=[.05,.11,.145,.150,.125,.06],g=.72,tag='helm',cap=(.01,.01),dens=1.5)
for rx,ry,z,r,g in ((.205,.245,.205,.024,1.05),(.160,.205,.262,.022,1.2)):hoop([MC*V(1,1,0)+V(rx*math.sin(a),ry*math.cos(a)+.01,z+.020*math.cos(a)) for a in np.linspace(0,2*pi,25)[:-1]],r,H1,F,'inner',[(272,214,4),(268,226,4),(266,240,4),(270,256,4)],g,nv=34,tag='ringh')
# 열쇠구멍 가면
MY=[1.415,1.395,1.350,1.285,1.215,1.135,1.060,1.010,.985];MW=[.025,.064,.101,.124,.128,.113,.083,.048,.015];MD=[.018,.045,.074,.094,.100,.088,.064,.036,.012]
limb(M,[V(0,y,.300+(1.215-y)*.10) for y in MY],{'F':(F,'mask',[(300,250,10),(300,260,10)])},H1,nu=26,nv=22,wide=MW,deep=MD,tag='mask',cap=(.004,.004),dens=3.2,sq=.96)
mp=lambda p:(301.5+p[0]*182,254-(p[1]-1.205)*176)
planar(M,[(F,'mask',mp,lambda n:max(0,n[2])+.10),(S,'mask',lambda p:(322+(p[2]-.31)*150,239-(p[1]-1.205)*165),lambda n:max(0,abs(n[0])*1.05-.45))],g=1.10,ao=.15,relief=.0,fn=sharp)
mz=lambda x,y:.300+(1.215-y)*.10+float(np.interp(-y,[-v for v in MY],MD))*math.sqrt(max(.05,1-(x/float(np.interp(-y,[-v for v in MY],MW)))**2))
hoop([V(.012+.052*math.sin(a),1.232+.052*math.cos(a),mz(.012+.052*math.sin(a),1.232+.052*math.cos(a))+.002) for a in np.linspace(0,2*pi,15)[:-1]],.0085,H1,F,'mask',[(286,240,3),(288,250,3),(290,262,3)],1.35,nv=20,nu=5,tag='eyer')
tb(M,[V(.012,1.232,mz(0,1.23)-.030),V(.012,1.232,mz(0,1.23)+.012),V(.012,1.230,mz(0,1.23)+.020)],[.026,.024,.008],H1,F,'mask',(301,243),(305,244),1.75,nu=10,nv=6,tag='eye',tip=.3,hw=3,ao=0)
limb(M,[V(0,1.455,.215),V(0,1.440,.305),V(0,1.385,.362),V(0,1.330,.392)],{'F':(F,'strap',[(296,204,8),(300,210,9),(303,217,9),(306,225,8)])},H1,front=nz(V(0,.6,1)),nu=10,nv=12,wide=[.036,.040,.042,.040],deep=[.016]*4,g=1.10,tag='strap',cap=(.004,.006),dens=2.4,sq=.6);rivet(V(0,1.345,.402),V(0,.3,1),.012,H1,1.4)
# ---------- 쥐덫 ----------
TC=V(-.355,1.340,-.050);tn=nz(V(-.34,.86,.40));ty=nz(V(.10,-.40,.90)-tn*(V(.10,-.40,.90)@tn));tx=nz(np.cross(ty,tn));tx=tx*(1 if tx[0]<0 else -1);TW1={'chest':1.}
tp=lambda x,y,n=0.:TC+tx*x+ty*y+tn*n
sl=lambda p:(lambda d:(np.clip(196-(d@tx)*-1*-1*215,158,234),np.clip(228+(d@ty)*62+(d@tx)*-34,204,250)))(p-TC)
for i,(x,w,n) in enumerate(((-.150,.052,.004),(-.045,.052,.014),(.062,.054,.006),(.160,.044,.012))):box(tp(x,0,n),tx,ty,tn,w,.200+.012*(i%2),.024,TW1,F,'trap',[(200+x*-160,214 if x<0 else 226,8),(200+x*-160,226 if x<0 else 232,9),(200+x*-160,236 if x<0 else 240,8)],1.12-.10*(i%2),tag='trap',sq=.4)
for y in (-.180,.185):box(tp(0,y,.030),ty,tx,tn,.024,.215,.014,TW1,F,'trap',[(222,212,4),(220,226,4),(216,240,4)],1.0,tag='trap',sq=.5,nu=10)
for x in (-.18,.18):
    for y in (-.180,.185):rivet(tp(x,y,.046),tn,.016,TW1)
nc_=9;limb(M,[tp(x,.02,.072) for x in np.linspace(-.165,.165,7)],{'S':(F,'coil',[(170,222,5),(186,220,5),(200,218,5),(210,216,5)])},TW1,front=tn,nu=10,nv=nc_*4+1,wide=[.046]*7,deep=[.046]*7,g=1.25,tag='coil',cap=(.004,.004),dens=2.2,bump=lambda a,v:1-.20*(.5+.5*math.cos(2*pi*nc_*v)),fn=lambda c,H,W_,hm,wm,r:c*(.48+.72*np.abs(np.sin(np.linspace(0,nc_*pi,H)))**.7)[:,None,None])
for x in (-.185,.185):tb(M,[tp(x-.022,.02,.072),tp(x+.022,.02,.072)],[.040,.040],TW1,F,'coil',(206,214),(212,216),1.1,nu=9,nv=3,tag='coil')
kink=lambda P,k=.14:[np.asarray(P[0],float)]+[q for i in range(1,len(P)-1) for q in (P[i]+(P[i-1]-P[i])*k,P[i]*1.,P[i]+(P[i+1]-P[i])*k)]+[np.asarray(P[-1],float)]
def wire(P):P=kink(P);tb(M,P,[.0175]*(len(P)-1)+[.0125],TW1,F,'wire',(224,200),(212,156),1.35,nu=7,nv=22,tag='wirec',hw=3.5)
wire([tp(-.185,.02,.07),tp(-.190,-.02,.20),tp(-.165,-.05,.300),tp(-.080,-.07,.355),tp(-.015,-.075,.325)]);wire([tp(.185,.02,.07),tp(.215,.00,.17),tp(.185,-.03,.255),tp(.115,-.05,.300)])
# ---------- 오른팔: 놋쇠 집게 ----------
a,e,w=R.AR['R'];wa=w_arm('R',.02,.16);da=nz(e-a);dw=nz(w-e)
limb(M,[a+Y*.02-da*.03,a*.6+e*.4,e+da*.02],{'S':(S,'arm',[(196,268,6),(186,272,7),(176,276,6)])},{'armR':1.},front=Z,nu=12,nv=8,wide=[.080,.082,.072],deep=[.085,.086,.074],g=1.0,tag='arm',cap=(.01,.02),dens=1.5)
for k0,k1,r0,r1 in ((-.10,.42,.104,.122),(.34,.86,.098,.112)):
    c0,c1=a*(1-k0)+e*k0,a*(1-k1)+e*k1;limb(M,[c0,c0*.85+c1*.15,c0*.4+c1*.6,c1],{'S':(S6,'sleeve',[(256,234,18),(254,244,19),(252,256,19),(250,268,18)])},{'armR':1.},front=Z,nu=18,nv=8,wide=[r0*.62,r0*.94,r1*.98,r1],deep=[r0*.66,r0*.98,r1*1.02,r1*1.04],g=1.02,tag='sleeve',cap=(.012,-.012),dens=1.9,fn=sharp)
FR={'foreR':1.};f_=nz(Z-dw*(Z@dw));r_=nz(np.cross(f_,dw))
for sx in (-.036,.036):tb(M,[e-dw*.02+r_*sx,e+dw*.10+r_*sx],[.026,.026],FR,S,'arm',(190,268),(168,278),1.0,nu=8,nv=4,tag='rodd')
limb(M,[e+dw*.035,e+dw*.045,e+dw*.095,e+dw*.105],{'S':(S6,'ring',[(305,250,10),(305,256,11),(305,264,11),(305,270,10)])},FR,front=Z,nu=18,nv=7,wide=[.074,.086,.086,.074],deep=[.074,.086,.086,.074],g=1.08,tag='ring',cap=(.002,.002),dens=2.);rivet(e+dw*.07+(-r_*.6+f_*.8)*.084,-r_*.6+f_*.8,.014,FR)
for sx,rr in ((-.026,.030),(.026,.030)):tb(M,[e+dw*.09+r_*sx,e*.4+w*.6+r_*sx,w+r_*sx*.6],[rr,rr,rr*1.05],FR,S6,'rod',(324,256),(360,252),1.12,nu=9,nv=7,tag='rod',hw=5)
pn=nz(np.cross(dw,PL));PAX=pn;HR={'handR':1.}
limb(M,[w-pn*.050,w-pn*.042,w+pn*.042,w+pn*.050],{'S':(S6,'pivot',[(376,250,6),(376,254,7),(376,258,7),(376,262,6)])},HR,front=dw,nu=16,nv=6,wide=[.046,.056,.056,.046],deep=[.046,.056,.056,.046],g=1.15,tag='pivot',cap=(.002,.002),dens=2.)
l_=nz(PL-dw*(PL@dw))
for nm,sg,ln in (('pa',1,1.),('pb',-1,.94)):
    q=lambda x,d:w+l_*sg*x+dw*d*ln;limb(M,[q(.012,-.01),q(.040,.09),q(.082,.205),q(.092,.232),q(.088,.262),q(.052,.375),q(.018,.480)],{'S':(S,'prong',[(148,338,4),(140,352,5),(129,374,5.5),(122,386,6),(121,396,6),(126,414,5),(130,430,3)])},{nm:1.},front=pn,nu=8,nv=14,wide=[.030,.034,.034,.034,.030,.022,.007],deep=[.024,.028,.028,.028,.024,.018,.007],g=1.18,tag='prong',cap=(.004,.0),dens=2.,sq=.62)
# ---------- 왼팔: 붕대와 열쇠 다발 ----------
a,e,w=R.AR['L'];da=nz(e-a);dw=nz(w-e);AL,FL,HL={'armL':1.},{'foreL':1.},{'handL':1.}
limb(M,[a+Y*.03,a*.55+e*.45,e+da*.03],{'S':(B,'lin',[(224,186,14),(224,205,16),(224,224,14)])},lambda t:ramp(t,[(.02,'chest'),(.18,'armL'),(1.,'armL')]),front=Z,nu=14,nv=9,wide=[.098,.098,.082],deep=[.098,.098,.084],g=.95,tag='arm',cap=(.01,.02),dens=1.5,fn=lambda c,*a:calm(c)*np.array([1.04,.955,.86],np.float32))
wrap=lambda n:(lambda c,H,W_,hm,wm,r:np.clip(c*(lambda k:1.05-.42*np.exp(-(((k%1)-.5)/.10)**2))((np.linspace(0,n,H)[:,None]+np.linspace(-1,1,W_)[None]*.35))[...,None],0,255))
limb(M,[e-dw*.105,e-dw*.080,e+dw*.02,e*.45+w*.55,w-dw*.045,w-dw*.02],{'S':(F,'band',[(388,330,12),(384,338,15),(378,346,17),(372,354,15),(366,360,12)])},FL,front=Y,nu=16,nv=14,wide=[.060,.090,.108,.098,.080,.062],deep=[.060,.092,.110,.098,.080,.062],g=1.02,tag='band',cap=(.02,.01),dens=2.,fn=wrap(4.5))
KD=nz(V(.18,.93,.10));kr=nz(np.cross(KD,Z));PC=w+dw*.050
limb(M,[w-dw*.04,w-dw*.015,w+dw*.050,w+dw*.105,w+dw*.130],{'S':(F,'fist',[(350,350,9),(342,354,14),(330,356,16),(318,356,13),(312,356,9)])},HL,front=Z,nu=16,nv=12,wide=[.055,.074,.082,.074,.045],deep=[.055,.078,.090,.080,.046],g=1.05,tag='fist',cap=(.006,.012),dens=2.2,fn=wrap(2.2))
for i in range(4):
    y=(1.5-i)*.037;c=PC+KD*y+Z*.070;tb(M,[c+X*.058-Z*.030,c+X*.030+Z*.018,c-X*.026+Z*.020,c-X*.062-Z*.030],[.0205,.0225,.0225,.019],HL,F,'fist',(346,344+i*7),(314,346+i*7),1.12-.05*(i%2),nu=7,nv=8,tag='finger',hw=4)
def key(base,d,n,L,k,pxs,g=1.,low=.13):
    """태엽 열쇠: 긴 대와 구멍 둘 뚫린 머리"""
    d=nz(d);n=nz(n-d*(n@d));s=nz(np.cross(d,n));h=base+d*L
    tb(M,[base-d*low,base,h-d*.03*k],[.026*k,.025*k,.023*k],HL,F,'shaft',(346,318),(356,332),1.15*g,nu=9,nv=6,tag='shaft',hw=5,tip=1.);limb(M,[base-d*(low+.03),base-d*(low-.004)],{'S':(F,'shaft',[(348,320,5),(356,332,5)])},HL,front=n,nu=10,nv=4,wide=[.034*k]*2,deep=[.034*k]*2,g=1.2*g,tag='shaft',cap=(.004,.004),dens=1.6)
    limb(M,[h-d*.075*k,h-d*.02*k,h+d*.05*k],{'S':(F,'key',[(340,310,6),(338,300,7),(340,290,6)])},HL,front=n,nu=10,nv=6,wide=[.030*k,.046*k,.040*k],deep=[.018*k]*3,g=.95*g,tag='key',cap=(.004,.004),dens=1.8,sq=.6)
    for q,p in zip((-1,1),pxs):torus(h+s*q*.082*k+d*.045*k,n,.066*k,.034*k,.019*k,HL,F,'key',p,g,up=d)
K0=PC+KD*.02
key(K0+Z*.035,V(.02,1,.12),V(-.62,-.05,1),.285,1.10,((322,305),(356,285)),1.05,.16);key(K0+V(.05,0,-.02),V(.36,1,.05),V(-.45,.02,1),.400,.98,((356,285),(322,305)),.86,.15);key(K0+V(.02,0,-.03),V(.80,1,-.10),V(.35,.10,1),.300,1.0,((322,305),(356,285)),.92,.13)
# ---------- 다리 ----------
for s in 'RL':
    m=SX[s];h,k,an,t=R.LG[s];f=nz((t-an)*V(1,0,1));sd=nz(np.cross(Y,f));SI,FT={'si'+s:1.},{'ft'+s:1.}
    limb(M,[h+Y*.04,h*.5+k*.5,k-Y*.01],{'S':(S,'leather',[(236,360,18),(238,374,20),(238,388,18)])},lambda t_,s=s:ramp(t_,[(.05,'hips'),(.35,'th'+s),(.90,'th'+s),(1.,'si'+s)]),front=Z,nu=14,nv=9,wide=[.125,.118,.095],deep=[.130,.125,.100],g=1.0,tag='thigh',cap=(.02,.02),dens=1.5)
    c0=h*.62+k*.38;c1=h*.14+k*.86
    for j,(p0,p1,r) in enumerate(((c0+Y*.05,c0*.45+c1*.55,.128),(c0*.55+c1*.45,c1-Y*.02,.118))):limb(M,[p0,p0*.8+p1*.2,p1],{'S':(S,'cuff',[(232,356,17),(232,366,19),(232,380,18)])},{'th'+s:1.},front=Z,nu=18,nv=7,wide=[r*.80,r*.94,r],deep=[r*.84,r*.98,r*1.04],g=1.06,tag='cuff',cap=(.008,-.010),dens=1.9,fn=sharp)
    limb(M,[k+Y*.04,k-Y*.03,k*.4+an*.6,an],{'S':(S,'leather',[(230,360,12),(236,372,12),(240,386,12)])},lambda t_,s=s:ramp(t_,[(.0,'th'+s),(.25,'si'+s),(.8,'si'+s),(1.,'ft'+s)]),front=Z,nu=12,nv=8,wide=[.080,.082,.088,.094],deep=[.084,.086,.092,.098],g=.72,tag='shank',cap=(.01,.02),dens=1.5)
    # 정강이 덮개: 위가 뾰족하게 벌어진 구릿빛 판
    n0=k+Y*.030;n1=an+Y*.035;limb(M,[n0+f*.012,n0*.85+n1*.15+f*.010,n0*.4+n1*.6+f*.006,n1+f*.004],{'F':(F,'shin',[(206,406,16),(206,414,20),(206,426,18),(208,438,10)]),'S':(S,'shin',[(214,408,16),(212,420,22),(214,432,18),(216,444,12)])},SI,front=f,nu=18,nv=9,wide=[.124,.126,.112,.108],deep=[.132,.132,.116,.112],g=1.08,tag='shin',cap=(.006,.008),dens=2.,fn=sharp,arc=(-2.5,2.5))
    for a_,y_ in ((.55,.62),(-.55,.62),(.5,.12),(-.5,.12)):o=nz(f*math.cos(a_)+sd*math.sin(a_));rivet(n0*y_+n1*(1-y_)+o*(.130 if y_>.5 else .116),o,.014,SI)
    # 발등과 굵은 세 발가락
    c=V(an[0],0,an[2]);limb(M,[c+Y*.165-f*.01,c+Y*.135,c+Y*.085+f*.03,c+Y*.030+f*.035,c+Y*.006+f*.035],{'S':(S,'ankle',[(210,455,14),(210,458,16),(210,461,18),(210,463,18)])},FT,front=f,nu=16,nv=9,wide=[.092,.112,.128,.132,.124],deep=[.092,.116,.150,.158,.150],g=.95,tag='foot',cap=(.004,.004),dens=1.7,sq=.75)
    for i,(v,x0) in enumerate(((-1,.0),(0,.028),(1,.0))):
        d=nz(f+sd*v*.22);b=c+f*.085+sd*v*.082;px=(211,213,212)[i];limb(M,[b+Y*.085-d*.02,b+Y*.082+d*.03,b+Y*.062+d*(.105+x0),b+Y*.040+d*(.142+x0),b+Y*.034+d*(.150+x0)],{'S':(S,'foot',[(px,468,6),(px,471,7),(px,476,7.5),(px,480,7.5),(px,482,6)])},FT,front=Y,nu=10,nv=9,wide=[.036,.041,.043,.040,.030],deep=[.046,.050,.050,.036,.026],g=.84,tag='toe',cap=(.004,.003),dens=2.,sq=.42)
if __name__=='__main__':
    print(M.tris(),len(M.parts));import collections;c=collections.Counter()
    for p in M.parts:c[p['tag']]+=2*(p['P'].shape[0]-1)*(p['P'].shape[1]-1)
    print(c)
