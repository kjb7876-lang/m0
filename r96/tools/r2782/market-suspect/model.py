"""R1979 암시장의 수상한 자 — 현대 도시의 약 거래상. 앞 +Z, 오른쪽 -X.
게임 그림의 실루엣(깊은 두건, 어둠 속 보랏빛 두 눈, 낮게 든 칼)은 그대로 두고 옷을 현대로 바꿨다: 후드 위에 누빈 패딩, 어깨에 멘 작은 가방, 조거 바지와 흰 창 운동화, 파란 니트릴 장갑, 긴 주방칼."""
from hum import *
from strip import Strip
P_='r380/mobs/blackmarket-suspect-v1.webp';S,T=Strip(P_,256,4,(0,40,264)),Strip(P_,256,5,(0,40,264))
def plain(A):
    """금테 두른 자리를 옆의 가죽으로 메운 그림(금테는 관으로 따로 만든다)"""
    from scipy.ndimage import binary_dilation as dil,distance_transform_edt as ed;B=copy.copy(A);B.lay={};r=A.rgb;g=dil((r[...,0]-r[...,2]>34)&(r[...,0]>84),iterations=6);i=ed(g,return_distances=False,return_indices=True);c=r[i[0],i[1]];k=cv2.GaussianBlur(g.astype(np.float32),(0,0),1.5)[...,None];B.rgb=r*(1-k)+(cv2.GaussianBlur(c,(0,0),2.)*.6+c*.4)*k;return B
import copy,cv2
S0,T0=S,T;S,T=plain(S),plain(T);S0.layer('all',None,soft=4,er=2);T0.layer('all',None,soft=4,er=2)
M=Model();pi=math.pi;k_=267.6;PH=math.radians(40);cp,sp_=math.cos(PH),math.sin(PH)
S.layer('all',None,soft=4,er=2);T.layer('all',None,soft=4,er=2)
S.layer('hood',[[(178,50),(200,48),(226,72),(220,82),(200,92),(181,116),(192,138),(208,158),(206,168),(180,150),(156,146),(150,132),(150,112),(160,84)]],soft=5,er=2,patch=[(24,0),(24,-14),(-34,0),(-34,-20)])
S.layer('mantle',[[(150,146),(180,142),(198,152),(222,196),(236,190),(236,250),(222,262),(200,262),(188,214),(176,176),(150,163),(118,186),(118,176)]],soft=6,er=1,patch=[(-20,-14),(20,0),(0,84),(-40,84),(40,84)])
S.layer('skirt',[[(150,262),(222,262),(236,266),(256,306),(254,316),(240,320),(222,320),(170,312),(122,318),(118,308)]],soft=5,er=2)
T.layer('torso',[[(120,196),(158,196),(180,222),(212,232),(210,252),(200,242),(120,240)]],soft=8,er=2,patch=[(0,60),(-40,60),(-40,0)])
T.layer('mantle',[[(140,142),(182,150),(216,152),(180,170),(158,190),(114,188),(116,166)]],soft=4,er=1,patch=[(-30,10),(0,-12)])
T.layer('belt',[[(120,244),(212,238),(212,256),(120,262)]],soft=3,er=1)
S.layer('leg',[[(196,330),(222,322),(244,322),(262,350),(262,366),(256,400),(256,414),(204,414),(204,380)]],soft=5,er=2,patch=[(0,24),(20,30)])
S.layer('boot',[[(206,420),(254,418),(256,446),(286,466),(290,496),(206,496)]],soft=5,er=2)
T.layer('arm',[[(172,176),(200,166),(240,178),(288,190),(286,226),(230,226),(180,212)]],soft=5,er=1,patch=[(40,10),(60,14)])
T.layer('glove',[[(290,190),(314,188),(314,226),(286,228)]],soft=4,er=1);S.layer('glove',[[(176,224),(210,224),(214,254),(176,258)]],soft=5,er=1)
T0.layer('sword',[[(311,178),(326,178),(328,192),(452,190),(472,201),(454,210),(330,216),(329,231),(314,231)]],soft=3,er=1)
def fab(col,g=1.,weave=.05,fold=.10,seam=0,hem=0.,shine=0.,seed=0,dirt=0.):
    """원화를 비추지 않는 옷감: 고른 색 + 큰 접힘 몇 줄 + 잔 올. seam = 가로 박음질 줄 수, shine = 나일론의 띠 빛"""
    def f(o,H,W,hm,wm,r):
        r=np.random.RandomState(seed+int(col[0]));v=np.linspace(0,1,H)[:,None];u=np.linspace(0,1,W)[None];c=np.ones((H,W,1),np.float32)*V(*col)
        mm=H/max(hm,1e-3);big=lambda sx,sy:(lambda q:q/(q.std()+1e-6))(cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=max(1.,sx*mm),sigmaY=max(1.,sy*mm)))
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32);n0=cv2.remap(big(.050,.0075),xx,(yy+.34*np.abs(xx-W/2))%(H-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);b=n0   # 비스듬히 당겨진 구김
        n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=.6,sigmaY=1.6);n/=n.std()+1e-6;k=1-fold*1.5*np.clip(-b-.55,0,1.3)+fold*.75*np.clip(b-.7,0,1.2)+weave*n;k=k*(1-dirt*np.clip((v-.55)/.45,0,1)*(.75+.25*np.clip(big(.03,.03),-1,1)))
        if seam:q=(v*seam)%1.;d=np.minimum(q,1-q)*np.ones_like(u);k=k*(1-.50*np.exp(-(d/.075)**2)+shine*np.exp(-((q-.34)/.13)**2)*(.75+.25*np.clip(b,-1,1)))
        if hem:k=k*np.where((v>1-hem),.80+.16*np.sign(np.sin(u*W*.9)),1.)
        return np.clip(c*k[...,None]*g,0,255)
    return Paint('leg1',fn=f,grain=0,ao=.55,top=.4)
def dye(tag,p,i0=0):
    for q in M.parts[i0:]:
        if q['tag']==tag:q['paint']=p
PLUM,HOOD,JOG,NIT,SOLE,INK_=(98,58,66),(92,86,92),(74,74,82),(74,102,122),(168,160,146),(40,38,43)
R=rig(hips=.80,spine=.92,chest=1.06,neck=1.30,top=1.70,arms={k:((.205,1.190,-.015),(.268,.945,-.045),(.285,.725,.035)) for k in 'RL'},th=(.095,.790,0),kn=(.120,.460,.025),an=(.126,.150,-.030),toe=(.145,0,.190),skirt=(.88,.68,.11,-.13),weapon=(-.292,.655,.062))
near=lambda P:(185+(P[...,2]*cp-np.abs(P[...,0])*sp_)*k_,500-P[...,1]*k_)   # 원화는 몹의 오른쪽 앞 40도에서 본 그림: 반대쪽은 거울
wn=lambda P,N,t,a:np.clip(N[...,2]*sp_+np.abs(N[...,0])*cp+.15,0,1)
wb=lambda P,N,t,a:np.clip(-N[...,2]-.10,0,1);n1=lambda P,N,t,a:near(P)
def edge(P,W,r,A=S0,p0=(172,309.5),p1=(148,311),hw=1.8,g=.62,tag='gold',nv=None,flat=1.):
    """금테: 이미 만든 겉면의 가장자리 점을 따라가는 관. W = 자리마다의 무게(함수나 표)"""
    P=np.asarray(P,float);n=nv or max(8,len(P));q=np.linspace(0,len(P)-1,n);Q=cat(P,q);w=(lambda t:W(Q[int(round(t*(n-1)))],0,0)) if callable(W) else W
    tb(M,Q,[r,r],w,A,'all',p0,p1,g=g,nu=5,nv=n,hw=hw,tag=tag,tip=None,dens=1.2,ao=.2,flat=flat)
# 두건: 마름모로 열린 앞. 줄마다 연 각이 달라진다
RY=[1.712,1.655,1.578,1.505,1.432,1.360,1.300,1.250];ZF=[-.006,.105,.200,.178,.150,.150,.150,.145];ZB=[-.008,-.115,-.150,-.180,-.205,-.185,-.165,-.170];RW=[.001,.090,.140,.170,.190,.182,.168,.180];OP=[0,0,.0,.52,.96,.60,.30,.0]
hw_=lambda p,i=0,j=0:ramp(-p[1],[(-1.36,'head'),(-1.24,'chest')])
def hood(P0,t,a):
    q=lambda L:np.interp(t,np.linspace(0,1,len(L)),L);y,zf,zb,w,o=[q(L) for L in (RY,ZF,ZB,RW,OP)];b=o+np.abs(a-pi)*0;u=np.sign(a-pi)*(pi-o)*np.abs(a-pi)/pi+pi;zc=(zf+zb)/2;d=(zf-zb)/2;s,c=np.sin(u),np.cos(u)
    fo=1+.022*np.sin(6*u+9*t)*smooth(np.clip((t-.25)/.3,0,1));P=np.stack([w*np.sign(s)*np.abs(s)**.92*fo,y+0*s,zc+d*c*fo],-1);P[...,1]-=.030*np.clip(-c,0,1)*np.clip(t*2-.6,0,1);return P
ts=lambda n:np.linspace(0,1,n)
shell(M,[(0,y,(f+b)/2) for y,f,b in zip(RY,ZF,ZB)],RW,[(f-b)/2 for f,b in zip(ZF,ZB)],hw_,[(S,'hood',n1,wn),(S,'hood',lambda P,N,t,a:(163+P[...,0]*120,500-P[...,1]*k_),wb)],nu=34,nv=24,arc=(.0005,2*pi-.0005),drop=hood,g=1.0,ao=.35,top=.3,tag='hood',dens=1.9)
hd=M.parts[-1];M.add(hd['P']-hd['N']*.014,hw_,Paint('leg1',gain=.05,ao=.2),-hd['N'],False,.5,'hoodin')
n_=len(hd['P']);i0=int(round(.29*(n_-1)));rm_=np.vstack([hd['P'][i0:,0],hd['P'][i0:,-1][::-1]]);on=rm_*V(1,1,1)+Z*.004;edge(np.vstack([on,on[:1]]),hw_,.0150,nv=52,tag='hoodhem')
dye('hood',fab(HOOD,1.05,fold=.20));dye('hoodhem',fab(HOOD,.86))
for s_ in (-1,1):   # 후드 끈
    c0=V(s_*.052,1.262,.172);tb(M,[c0,c0+V(s_*.010,-.060,.026),c0+V(s_*.008,-.135,.030),c0+V(s_*.014,-.190,.030)],[.0085]*4,hw_ if 0 else {'chest':1.},S,'all',(172,309),(148,311),nu=6,nv=8,tag='cord',tip=None,dens=1.4);tb(M,[c0+V(s_*.014,-.188,.030),c0+V(s_*.015,-.222,.030)],[.0115,.0105],{'chest':1.},S,'all',(172,309),(148,311),nu=6,nv=3,tag='cordtip',tip=.8)
dye('cord',fab((186,180,168)));dye('cordtip',fab(INK_))
hc={'head':1.};limb(M,[(0,1.60,.03),(0,1.52,.045),(0,1.43,.04),(0,1.34,.02),(0,1.24,.0)],{'S':(S,'hood',[(212,100,4),(212,108,4),(212,116,4),(212,124,4),(212,132,4)])},lambda t:ramp(t,[(.6,'head'),(.95,'chest')]),nu=14,nv=7,wide=[.05,.115,.130,.115,.10],deep=[.05,.085,.090,.085,.08],g=.03,ao=.1,tag='face',cap=(.01,0))   # 두건 속 어둠
for s in (-1,1):
    e=V(s*.040,1.462,.128);disc(M,e,V(s*.12,.0,1),Y,(.021,.0165),[(0.,.010),(.5,.008),(1.,.0)],hc,S,'all',(210.5,109.5),(6.4,5.2),g=1.25,nu=12,tag='eye',back=0,dens=3.4,ao=0.)
    disc(M,e-Z*.004,V(s*.12,.0,1),Y,(.036,.026),[(0.,.0),(1.,.0)],hc,S,'all',(210,110),(9.,8.),g=1.0,nu=12,tag='glow',back=0,dens=2.4,ao=0.)
# 누빈 패딩: 가로 여섯 칸, 앞은 지퍼로 잠겼다. 밑단은 골반에서 끝난다
wt=w_torso(R);QN=6;quilt=lambda n,a_:(lambda th,v:1+a_*(np.abs(np.sin(np.pi*n*v))**.55-.5))
shell(M,[(0,1.300,-.006),(0,1.255,-.004),(0,1.180,.002),(0,1.080,.006),(0,.980,.004),(0,.890,.0),(0,.835,.0)],[.128,.196,.236,.234,.222,.214,.196],[.098,.142,.176,.180,.172,.164,.146],wt,[(S,'mantle',n1,lambda P,N,t,a:np.ones(P.shape[:2]))],nu=32,nv=37,ao=.55,tag='puffer',dens=1.6,sq=.92,bump=quilt(QN,.085))
dye('puffer',fab(PLUM,1.05,seam=QN,shine=.42,fold=.13,dirt=.10))
shell(M,[(0,.850,.0),(0,.815,.0),(0,.785,.0)],[.196,.190,.182],[.146,.142,.136],w_skirt(R,.86,.62,.30),[(S,'mantle',n1,lambda P,N,t,a:np.ones(P.shape[:2]))],nu=28,nv=5,ao=.4,tag='rib',dens=1.4,sq=.92);dye('rib',fab(INK_,1.25,hem=1.));inner(M,.012,.22,'ribin',.4)
zf=lambda y:float(np.interp(-y,[-1.300,-1.255,-1.180,-1.080,-.980,-.890,-.835],[.092,.138,.178,.186,.176,.164,.146]))+.010   # 지퍼
tb(M,[V(0,y,zf(y)) for y in (1.262,1.20,1.12,1.04,.96,.88,.82)],[.0115]*7,lambda t:wt(V(0,1.262-.442*t,.15),0,0),S,'all',(172,309),(148,311),nu=6,nv=18,tag='zip',tip=None,dens=1.6);dye('zip',fab((170,168,172),1.,seam=22))
# 목을 감싼 깃
limb(M,[V(0,1.262,.006),V(0,1.300,.012),V(0,1.330,.018)],{'S':(S,'mantle',[(178,170,20),(178,180,20)])},{'chest':1.},nu=24,nv=6,wide=[.150,.150,.136],deep=[.130,.132,.120],tag='collar',dens=1.5);dye('collar',fab(PLUM,.92,seam=1,shine=.2))
# 어깨에 비스듬히 멘 작은 가방: 약병이 든 불룩한 주머니
sg=[V(-.150,1.292,-.020),V(-.120,1.235,.150),V(-.040,1.130,.206),V(.060,1.010,.206),V(.150,.905,.160)];bk=[V(-.150,1.292,-.020),V(-.110,1.220,-.150),V(0,1.100,-.196),V(.110,.985,-.176),V(.196,.900,-.060)]
for q_ in (sg,bk):
    P_=[np.asarray(p,float) for p in q_];n_s=[nz(p*V(1,.0,1)+V(0,.25,0)) for p in P_];strap(M,P_,[.021]*5,n_s,wt,S,'all',[(172,309,4),(160,310,4),(148,311,4)],nv=16,nu=3,thick=.010,tag='sling',dens=1.4)
dye('sling',fab(INK_,1.35,hem=0));bg=V(.190,.905,.085);n0=nz(V(.80,0,.60))
limb(M,[bg+Y*.092,bg+Y*.080+n0*.016,bg+n0*.030,bg-Y*.085+n0*.026,bg-Y*.105],{'S':(S,'mantle',[(178,170,14),(178,190,14)])},{'hips':.7,'spine':.3},front=n0,nu=18,nv=12,wide=[.070,.096,.104,.100,.070],deep=[.022,.044,.054,.050,.022],tag='bag',cap=(.006,.006),dens=1.8,sq=.7);dye('bag',fab((70,76,66),1.1,fold=.10))
tb(M,[bg+Y*.040+n0*.080+V(.05,0,-.066),bg+Y*.040+n0*.090,bg+Y*.040+n0*.080-V(.05,0,-.066)],[.0085]*3,{'hips':.7,'spine':.3},S,'all',(172,309),(148,311),nu=6,nv=8,tag='zip2',tip=.6);dye('zip2',fab((178,174,160),1.,seam=9))
# 소매: 누빈 패딩, 손목은 고무단, 파란 니트릴 장갑
for s in 'RL':
    a,e,w=R.AR[s];m=V(SX[s],1,1);W=w_slv(R,s,.07,.07)
    limb(M,[a+V(-.045,.030,0)*m,a+V(.012,-.030,0)*m,a*.45+e*.55,e,e*.45+w*.55,e*.18+w*.82],{'S':(T,'arm',[(184,190,16),(200,192,22),(222,200,25),(244,205,23),(264,206,21),(282,207,19)])},W,nu=18,nv=36,wide=[.070,.092,.092,.086,.076,.068],deep=[.078,.104,.102,.092,.080,.072],g=1.0,ao=.5,tag='arm',cap=(.02,0),dens=1.7,bump=quilt(7,.13))
    u=nz(w-e);c=e*.18+w*.82
    limb(M,[c-u*.030,c+u*.004,c+u*.050],{'S':(T,'glove',[(292,208,18),(300,208,18),(311,207,18)])},W,nu=16,nv=4,wide=[.074,.074,.058],deep=[.078,.078,.062],g=1.0,tag='cuff',dens=1.7)
gl=[(178,240,13),(192,240,14),(208,240,12)]
fist(M,R,'R',S,'glove',gl,c=R.J['sp'],ax=Y,g=1.18,k=1.45);palm(M,R,'L',S,'glove',gl,g=1.12,k=1.35,spread=.12,curl=.85)
dye('arm',fab(PLUM,1.05,seam=7,shine=.42,fold=.13,dirt=.18));dye('cuff',fab(INK_,1.25,hem=1.))
HAND=[q for q in M.parts if q['tag'] in ('finger','hand')]
for q in HAND:q['paint']=fab(NIT,1.,fold=.05,weave=.02)
# 넓은 짧은 검(세워 짓고 손에서 눕힌다)
h=R.J['sp'];SP={'sp':1.};z0=lambda y,z=0.:h+V(0,y,z)
tb(M,[z0(-.075),z0(-.040),z0(.055)],[.022,.018,.018],SP,T,'glove',(292,196),(308,222),g=.8,nu=8,nv=6,hw=6,tag='grip',tip=1.)
dye('grip',fab((58,48,44),1.1))
limb(M,[z0(.090),z0(.20),z0(.36),z0(.50),z0(.590),z0(.652,.012)],{'S':(T0,'sword',[(332,203,12),(362,202,11.5),(400,201,11),(436,200,10),(456,200,7),(470,201,1.5)])},SP,nu=8,nv=16,wide=[.010,.0095,.009,.008,.006,.002],deep=[.046,.046,.045,.042,.030,.004],g=1.08,ao=.15,top=.2,tag='blade',cap=(0,.004),dens=2.)
# 자루 바지, 금테 단, 두꺼운 구두
for s in 'RL':
    hp,k,c,t=R.LG[s];m=V(SX[s],1,1);W=w_shin(R,s,.08);yc=.262;u=(k[1]-yc)/(k[1]-c[1]);cu=k*(1-u)+c*u
    limb(M,[hp+V(-.01,.055,0)*m,hp*.62+k*.38,hp*.2+k*.8,k*1.,cu*.6+k*.4,cu],{'S':(S,'leg',[(226,326,22),(230,340,24),(234,356,27),(234,370,27),(232,392,26),(230,410,26)])},W,nu=20,nv=18,wide=[.098,.110,.108,.106,.100,.100],deep=[.110,.124,.122,.120,.108,.108],g=1.06,ao=.5,tag='leg',dens=1.6,bump=lambda th,v:1+.045*np.sin(2*th+v*17)*smooth(v/.25))
    lg=M.parts[-1];M.add(lg['P'][-4:]-lg['N'][-4:]*.012,W,Paint('leg1',gain=.2,ao=.4),-lg['N'][-4:],True,.4,'legin');dye('leg',fab(JOG,1.05,fold=.26,dirt=.22));limb(M,[cu+V(0,.030,0),cu+V(0,-.020,0),cu*.80+c*.20],{'S':(S,'leg',[(230,400,20),(230,410,20)])},W,nu=18,nv=5,wide=[.092,.084,.072],deep=[.100,.092,.080],tag='anklerib',dens=1.4);dye('anklerib',fab(INK_,1.3,hem=1.))
    limb(M,[cu*.86+c*.14,cu*.45+c*.55,c+V(0,.03,0),c+V(0,-.03,.006)],{'S':(S,'boot',[(230,424,23),(230,434,23),(230,446,24),(231,460,25)])},W,nu=16,nv=8,wide=[.056,.054,.058,.072],deep=[.062,.060,.068,.090],g=.98,ao=.5,tag='boot',dens=1.7,bump=None)
    dye('boot',fab((58,56,60),1.));i1=len(M.parts)
    boot(M,R,s,{'S':(S,'boot',[(216,474,19),(234,472,23),(250,472,22),(266,480,16),(282,484,11)])},w=.086,h=.172,back=.105,g=.98,toe=.030,blunt=1.0,dens=1.8)
    for q in M.parts[i1:]:q['tag']='shoe';q['paint']=fab((132,124,114),1.05,fold=.12,weave=.03,dirt=.2)
    x=t[0]*.5+c[0]*.5;kx=SX[s];zz=np.linspace(-.108,.245,9);hw=[.050,.082,.090,.088,.092,.098,.098,.084,.046]   # 두꺼운 흰 창
    limb(M,[V(x+kx*.004*i,.030,z_) for i,z_ in enumerate(zz)],{'S':(S,'boot',[(216,474,19),(282,484,11)])},{'ft'+s:1.},front=Y,nu=16,nv=12,wide=hw,deep=[.026]*9,tag='sole',cap=(.012,.012),sq=.45,dens=1.4);dye('sole',fab(SOLE,1.1,fold=.03,weave=.02,dirt=.15))
    for z_,y_,w_ in ((.075,.142,.050),(.108,.122,.050),(.140,.104,.048)):tb(M,[V(x-w_,y_-.012,z_),V(x,y_+.004,z_+.004),V(x+w_,y_-.012,z_)],[.007]*3,{'ft'+s:1.},S,'all',(172,309),(148,311),nu=5,nv=6,tag='lace',tip=.6)
    dye('lace',fab((214,208,196)))
# 원화의 길쭉한 비례: 다리를 늘이고 몸통 폭을 줄인다(골격도 함께)
def slim(p):
    p=np.array(p,float);y=p[...,1].copy();p[...,1]=np.where(y<.80,y*1.15,y+.12);p[...,0]*=.90;p[...,2]*=.93;return p
for q in M.parts:q['P']=slim(q['P'])
for J_ in (R.J,R.T):
    for n in J_:J_[n]=slim(J_[n])
for J_ in (R.AR,R.LG):
    for n in J_:J_[n]=tuple(slim(v) for v in J_[n])
if __name__=='__main__':print(M.tris(),len(M.parts))
