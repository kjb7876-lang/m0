"""R1979 암시장의 수상한 자 — 게임 그림(r380/mobs/blackmarket-suspect-v1) 그대로의 입체. 앞 +Z, 오른쪽 -X.
마름모로 열린 큰 두건과 어둠 속 보랏빛 두 눈, 금테 두른 가죽 저고리, 자루 같은 바지와 두꺼운 구두, 넓은 짧은 검."""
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
n_=len(hd['P']);i0=int(round(.29*(n_-1)));rm_=np.vstack([hd['P'][i0:,0],hd['P'][i0:,-1][::-1]]);on=rm_*V(1,1,1)+Z*.004;edge(np.vstack([on,on[:1]]),hw_,.0125,nv=52)
hc={'head':1.};limb(M,[(0,1.60,.03),(0,1.52,.045),(0,1.43,.04),(0,1.34,.02),(0,1.24,.0)],{'S':(S,'hood',[(212,100,4),(212,108,4),(212,116,4),(212,124,4),(212,132,4)])},lambda t:ramp(t,[(.6,'head'),(.95,'chest')]),nu=14,nv=7,wide=[.05,.115,.130,.115,.10],deep=[.05,.085,.090,.085,.08],g=.03,ao=.1,tag='face',cap=(.01,0))   # 두건 속 어둠
for s in (-1,1):
    e=V(s*.040,1.462,.128);disc(M,e,V(s*.12,.0,1),Y,(.021,.0165),[(0.,.010),(.5,.008),(1.,.0)],hc,S,'all',(210.5,109.5),(6.4,5.2),g=1.25,nu=12,tag='eye',back=0,dens=3.4,ao=0.)
    disc(M,e-Z*.004,V(s*.12,.0,1),Y,(.036,.026),[(0.,.0),(1.,.0)],hc,S,'all',(210,110),(9.,8.),g=1.0,nu=12,tag='glow',back=0,dens=2.4,ao=0.)
# 저고리 몸통
wt=w_torso(R);front=lambda P,N,t,a:(214-np.abs(P[...,0])*150,500-P[...,1]*k_)
shell(M,[(0,1.290,-.005),(0,1.215,-.002),(0,1.110,.006),(0,1.010,.004),(0,.930,.0),(0,.880,-.002)],[.120,.200,.208,.190,.176,.180],[.090,.142,.158,.146,.134,.138],wt,[(S,'mantle',front,lambda P,N,t,a:np.clip(N[...,2],0,1)),(T,'torso',lambda P,N,t,a:(150+P[...,2]*180,500-P[...,1]*k_),lambda P,N,t,a:np.abs(N[...,0])),(T,'torso',lambda P,N,t,a:(150+P[...,0]*150,500-P[...,1]*k_),lambda P,N,t,a:np.clip(-N[...,2],0,1))],nu=26,nv=12,g=.98,ao=.55,tag='torso',dens=1.4,sq=.92,bump=lambda th,v:1+.018*np.sin(4*th+11*v))
to=M.parts[-1]
# 어깨를 덮는 덧옷: 앞은 벌어지고 팔 위에서 아치로 들린다
def mdrop(P,t,a):P=P.copy();s=np.abs(np.sin(a));P[...,1]+=(.105*np.clip(t*1.3-.3,0,1)*s**5-.018*np.clip(-np.cos(a),0,1)*t);P[...,0]*=1+.05*t*s**4;return P
mw=lambda p,i=0,j=0:(lambda k:{'chest':1-k,'armR' if p[0]<0 else 'armL':k})(.38*float(smooth((abs(p[0])-.16)/.12)))
shell(M,[(0,1.335,-.010),(0,1.285,-.008),(0,1.235,-.004),(0,1.180,.002),(0,1.105,.006)],[.150,.190,.236,.262,.272],[.130,.150,.170,.182,.188],mw,[(T,'mantle',lambda P,N,t,a:(150+P[...,2]*150,148+t*40),lambda P,N,t,a:np.abs(N[...,0])+.05),(S,'mantle',lambda P,N,t,a:(214-np.abs(P[...,0])*130,500-P[...,1]*k_),lambda P,N,t,a:np.clip(N[...,2],0,1)),(T,'mantle',lambda P,N,t,a:(146+P[...,0]*90,150+t*36),lambda P,N,t,a:np.clip(-N[...,2],0,1))],nu=40,nv=10,arc=(.34,2*pi-.34),drop=mdrop,g=1.02,ao=.4,tag='mantle',dens=1.5,sq=.95)
ma=M.parts[-1];inner(M,.012,.22,'mantlein',.4);mp_=ma['P'];pth=np.vstack([mp_[1:,0],mp_[-1,1:-1],mp_[1:,-1][::-1]]);edge(pth,mw,.0125,nv=54)
for s in (-1,1):edge([V(s*.090,1.150,.176),V(s*.062,1.070,.170),V(s*.036,.985,.158),V(s*.018,.905,.147)],wt,.0085,nv=8)   # 앞섶
# 허리띠
limb(M,[(0,.965,.001),(0,.935,.0),(0,.900,-.001)],{'S':(T,'belt',[(166,243,42),(166,250,42),(166,257,42)])},wt,nu=24,nv=4,wide=[.192,.198,.194],deep=[.148,.154,.150],g=1.22,ao=.3,tag='belt',dens=1.6)
disc(M,V(0,.934,.156),Z,Y,(.036,.030),[(0,.006),(.55,.006),(.70,.014),(.92,.014),(1.,.0)],{'hips':.6,'spine':.4},T,'all',(321,186),(5,5),g=1.05,nu=12,tag='buckle')
# 저고리 자락: 앞이 갈라져 있고 끝에 금테
sk=w_skirt(R,.90,.62,.40)
def sdrop(P,t,a):P=P.copy();c=np.cos(a);P[...,1]+=.030*t*np.clip(np.abs(np.sin(a)),0,1)**3*0+(-.030*t*np.clip(1-np.abs(((a%(2*pi))-pi))/pi,0,.0));return P
shell(M,[(0,.935,.0),(0,.860,.0),(0,.780,.0),(0,.690,.0)],[.180,.208,.236,.262],[.138,.170,.196,.218],sk,[(S,'skirt',lambda P,N,t,a:(178+P[...,2]*cp*k_-np.abs(P[...,0])*sp_*k_*.55,262+t*56),lambda P,N,t,a:np.abs(N[...,0])+.05),(S,'skirt',lambda P,N,t,a:(216-np.abs(P[...,0])*230,262+t*56),lambda P,N,t,a:np.clip(N[...,2],0,1)),(S,'skirt',lambda P,N,t,a:(172+P[...,0]*150,262+t*50),lambda P,N,t,a:np.clip(-N[...,2],0,1))],nu=44,nv=10,arc=(.13,2*pi-.13),drop=None,bump=lambda th,v:1+.045*np.sin(5*th+1.)*smooth(v/.6),g=1.02,ao=.55,tag='skirt',dens=1.5)
sk_=M.parts[-1];inner(M,.012,.22,'skirtin',.4);q=sk_['P'];edge(np.vstack([q[:,0],q[-1,1:-1],q[:,-1][::-1]]),sk,.0125,nv=60)
# 소매: 어깨가 부풀고 손목에 금테 두른 장갑
for s in 'RL':
    a,e,w=R.AR[s];m=V(SX[s],1,1);W=w_slv(R,s,.07,.07)
    limb(M,[a+V(-.045,.030,0)*m,a+V(.012,-.030,0)*m,a*.45+e*.55,e,e*.45+w*.55,e*.18+w*.82],{'S':(T,'arm',[(184,190,16),(200,192,22),(222,200,25),(244,205,23),(264,206,21),(282,207,19)])},W,nu=18,nv=17,wide=[.070,.092,.092,.086,.076,.068],deep=[.078,.104,.102,.092,.080,.072],g=1.0,ao=.5,tag='arm',cap=(.02,0),dens=1.7,bump=lambda th,v:1+.05*np.sin(2*th+v*24)*smooth(v/.2))
    u=nz(w-e);c=e*.18+w*.82
    limb(M,[c-u*.030,c+u*.004,c+u*.050],{'S':(T,'glove',[(292,208,18),(300,208,18),(311,207,18)])},W,nu=16,nv=4,wide=[.074,.074,.058],deep=[.078,.078,.062],g=1.0,tag='cuff',dens=1.7)
    P=M.parts[-1]['P'];edge(P[0],W,.0105,nv=14)
gl=[(178,240,13),(192,240,14),(208,240,12)]
fist(M,R,'R',S,'glove',gl,c=R.J['sp'],ax=Y,g=1.18,k=1.45);palm(M,R,'L',S,'glove',gl,g=1.12,k=1.35,spread=.12,curl=.85)
# 넓은 짧은 검(세워 짓고 손에서 눕힌다)
h=R.J['sp'];SP={'sp':1.};z0=lambda y,z=0.:h+V(0,y,z)
tb(M,[z0(-.075),z0(-.040),z0(.055)],[.022,.018,.018],SP,T,'glove',(292,196),(308,222),g=.8,nu=8,nv=6,hw=6,tag='grip',tip=1.)
tb(M,[z0(.070,-.118),z0(.078,-.060),z0(.080,0),z0(.078,.060),z0(.070,.118)],[.026,.021,.023,.021,.026],SP,T0,'sword',(319,181),(321,229),g=1.05,nu=8,nv=10,hw=5,tag='guard',tip=.6,dens=1.9)
tb(M,[z0(.070,-.112),z0(.070,-.120)],[.026,.012],SP,T0,'sword',(319,181),(320,188),g=1.05,nu=8,nv=3,hw=5,tag='guard',tip=.6)
limb(M,[z0(.090),z0(.20),z0(.36),z0(.50),z0(.590),z0(.652,.012)],{'S':(T0,'sword',[(332,203,12),(362,202,11.5),(400,201,11),(436,200,10),(456,200,7),(470,201,1.5)])},SP,nu=8,nv=16,wide=[.012,.0115,.011,.010,.008,.002],deep=[.050,.048,.045,.042,.031,.004],g=1.08,ao=.15,top=.2,tag='blade',cap=(0,.004),dens=2.)
# 자루 바지, 금테 단, 두꺼운 구두
for s in 'RL':
    hp,k,c,t=R.LG[s];m=V(SX[s],1,1);W=w_shin(R,s,.08);yc=.318;u=(k[1]-yc)/(k[1]-c[1]);cu=k*(1-u)+c*u
    limb(M,[hp+V(-.01,.055,0)*m,hp*.62+k*.38,hp*.2+k*.8,k*1.,cu*.6+k*.4,cu],{'S':(S,'leg',[(226,326,22),(230,340,24),(234,356,27),(234,370,27),(232,392,26),(230,410,26)])},W,nu=20,nv=18,wide=[.098,.110,.108,.106,.100,.100],deep=[.110,.124,.122,.120,.108,.108],g=1.06,ao=.5,tag='leg',dens=1.6,bump=lambda th,v:1+.045*np.sin(2*th+v*17)*smooth(v/.25))
    lg=M.parts[-1];M.add(lg['P'][-4:]-lg['N'][-4:]*.012,W,Paint('leg1',gain=.2,ao=.4),-lg['N'][-4:],True,.4,'legin');edge(lg['P'][-1],W,.0115,nv=20)
    limb(M,[k*.12+cu*.88,cu*.5+c*.5,c+V(0,.04,0),c+V(0,-.03,.006)],{'S':(S,'boot',[(230,424,23),(230,434,23),(230,446,24),(231,460,25)])},W,nu=16,nv=8,wide=[.078,.078,.080,.082],deep=[.086,.084,.088,.096],g=.98,ao=.5,tag='boot',dens=1.7,bump=lambda th,v:1+.035*np.sin(v*20+np.cos(th)*1.5))
    boot(M,R,s,{'S':(S,'boot',[(216,474,19),(234,472,23),(250,472,22),(266,480,16),(282,484,11)])},w=.086,h=.172,back=.105,g=.98,toe=.045,blunt=1.6,dens=1.8)
    so=M.parts[-1]
# 원화의 길쭉한 비례: 다리를 늘이고 몸통 폭을 줄인다(골격도 함께)
def slim(p):
    p=np.array(p,float);y=p[...,1].copy();p[...,1]=np.where(y<.80,y*1.15,y+.12);p[...,0]*=.90;p[...,2]*=.93;return p
for q in M.parts:q['P']=slim(q['P'])
for J_ in (R.J,R.T):
    for n in J_:J_[n]=slim(J_[n])
for J_ in (R.AR,R.LG):
    for n in J_:J_[n]=tuple(slim(v) for v in J_[n])
if __name__=='__main__':print(M.tris(),len(M.parts))
