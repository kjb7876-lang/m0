"""R1981 거미줄에 묶인 수호병 — 게임 그림(r380/mobs/web-bound-guardian-v4) 그대로의 입체. 앞 +Z, 오른쪽 -X.
앞으로 구부정한 해골: 큰 머리뼈, 속이 빈 갈비뼈, 등에 박힌 부러진 창대, 온몸에 엉겨 늘어진 거미줄, 발목에 감긴 검은 기운."""
from hum import *
from strip import Strip
P_='r380/mobs/web-bound-guardian-v4.webp';S,T=Strip(P_,128,0,(-4,72,136)),Strip(P_,128,8,(-4,72,136))
M=Model();pi=math.pi;k_=269.;X0=248.;at=lambda x,y,lx=0.:V(lx,(480-y)/k_,(x-X0)/k_)
S.layer('all',None,soft=4,er=2);T.layer('all',None,soft=4,er=2)
S.layer('skull',[[(300,60),(312,42),(330,36),(348,42),(360,58),(361,76),(357,90),(356,106),(344,108),(330,104),(316,98),(302,84)]],soft=5,er=2)
S.layer('jaw',[[(320,98),(332,104),(352,106),(353,122),(342,130),(330,122),(320,110)]],soft=4,er=1)
S.layer('cap',[[(236,118),(256,102),(272,104),(282,118),(262,128),(246,146),(232,150)]],soft=5,er=1)
S.layer('hip',[[(196,196),(214,196),(236,216),(244,240),(224,236),(204,222)]],soft=5,er=1)
R=rig(hips=.725,spine=.90,chest=1.10,neck=1.375,top=1.65,arms={k:((.190,1.300,.020),(.262,1.005,-.085),(.282,.715,.005)) for k in 'RL'},th=(.095,.700,0),kn=(.120,.420,.050),an=(.122,.100,-.030),toe=(.140,0,.170),skirt=(.72,.42,.10,-.14),cape=((0,1.36,.06),(0,1.10,-.16),(0,.84,-.22)))
for n,p in (('hips',(0,.725,-.01)),('spine',(0,.90,-.035)),('chest',(0,1.10,-.010)),('head',(0,1.375,.150))):R.J[n]=V(*p);R.T[n]=V(*p)+Y*.12
HD={'head':1.};CH={'chest':1.}
def bone(P,r,W,p0,p1,hw=5.,g=1.15,A=S,nu=8,nv=11,tag='bone',**k):tb(M,P,r,W,A,'all',p0,p1,g=g,nu=nu,nv=nv,hw=hw,tag=tag,tip=k.pop('tip',.7),dens=k.pop('dens',2.),ao=.45,**k)
def ball(c,r,W,q=(338,345),hw=11,g=1.12,tag='joint',ax=Y):c=np.asarray(c,float);r=np.broadcast_to(np.asarray(r,float),(3,));limb(M,[c-ax*r[1]*.92,c-ax*r[1]*.55,c,c+ax*r[1]*.55,c+ax*r[1]*.92],{'S':(S,'all',[(q[0],q[1]-hw*.8,hw*.6),(q[0],q[1]-hw*.4,hw),(q[0],q[1],hw),(q[0],q[1]+hw*.4,hw),(q[0],q[1]+hw*.8,hw*.6)])},W,nu=12,nv=7,wide=r[0]*np.array([.40,.84,1.,.84,.40]),deep=r[2]*np.array([.40,.84,1.,.84,.40]),g=g,tag=tag,cap=(r[1]*.08,r[1]*.08),dens=2.)
# 머리뼈: 원화의 옆 윤곽
HY=[35.5,40,48,58,68,78,87,96,104,109];HB=[316,304,295,290,290,294,301,311,319,326];HF=[340,350,357,361.5,361.5,358.5,357,357,355,351];HW=[.040,.070,.096,.110,.110,.098,.086,.074,.060,.042]
PH=math.radians(24);cp_,sp_=math.cos(PH),math.sin(PH);near=lambda P:(X0+(P[...,2]*cp_-np.abs(P[...,0])*sp_)*k_+8,480-P[...,1]*k_)
def skull(P,t,a):
    P=P.copy();y=480-P[...,1]*k_;c=np.cos(a);u=np.abs(P[...,0]);g=lambda v,m,w:np.exp(-((v-m)/w)**2);f=np.clip(c+.15,0,1)
    P[...,2]+=f*(-.040*g(y,83,7.5)*g(u,.046,.024)+.010*g(y,71,4.5)*g(u,.045,.034)-.024*g(y,94,4.5)*g(u,.0,.016)+.008*g(y,102,5.)*g(u,.0,.034));P[...,0]*=1+.10*g(y,90,4.)*np.clip(1-np.abs(c-.5)/.5,0,1)-.14*g(y,101,6.)*np.clip(1-np.abs(c-.35)/.6,0,1);return P
shell(M,[at((a+b)/2,y) for y,a,b in zip(HY,HB,HF)],HW,[(b-a)/2/k_ for a,b in zip(HB,HF)],HD,[(S,'skull',lambda P,N,t,a:near(P),lambda P,N,t,a:np.clip(N[...,2]*.8+np.abs(N[...,0])+.1,0,1)),(S,'skull',lambda P,N,t,a:(318+P[...,0]*150,np.clip(480-P[...,1]*k_,42,74)),lambda P,N,t,a:np.clip(-N[...,2]-.1,0,1)*1.6)],nu=34,nv=26,drop=skull,cap=(.006,.004),g=1.20,ao=.5,top=.3,tag='skull',dens=2.6)
for s in (-1,1):
    disc(M,at(347.5,83,s*.047),nz(V(s*.42,-.05,1)),Y,(.027,.025),[(0.,-.012),(.55,-.006),(1.,.004)],HD,S,'all',(342,82),(5,5),g=.10,nu=14,tag='socket',back=0,dens=2.4,ao=0.)
    disc(M,at(357.5,95,s*.010),V(s*.35,0,1),V(0,1,0),(.009,.016),[(0.,.0),(1.,.002)],HD,S,'all',(342,82),(4,4),g=.10,nu=8,tag='socket',back=0,dens=2.4,ao=0.)
# 아래턱: 조금 벌어진 입
JP=[at(318,100),at(328,113),at(343,121),at(354,123)]
limb(M,JP,{'S':(S,'jaw',[(324,102,6),(331,111,7),(341,119,7),(350,118,7)])},HD,front=Y,nu=16,nv=8,wide=[.074,.070,.058,.034],deep=[.026,.026,.026,.024],g=1.12,ao=.5,tag='jaw',cap=(.008,.010),dens=2.2)
limb(M,[at(326,103),at(338,110),at(350,112)],{'S':(S,'all',[(342,82,4),(342,83,4),(342,84,4)])},HD,front=Y,nu=10,nv=4,wide=[.056,.050,.034],deep=[.020,.022,.018],g=.08,tag='mouth')
for q in range(-3,4):   # 이
    x=q*.0125;z=354.5-abs(q)*2.2;tb(M,[at(z,106.5,x),at(z+.6,112.,x)],[.0066,.0050],HD,S,'skull',(340,60),(346,66),g=1.18,nu=5,nv=3,hw=2,tag='tooth',tip=.4,dens=2.)
_c=V(0,1.385,.165)   # 머리는 원화 비율대로 조금 작게
for p_ in M.parts:p_['P'][:]=_c+(p_['P']-_c)*.90
# 목뼈와 등뼈
sp=[(306,98),(292,112),(268,126),(246,148),(236,178),(236,208),(238,236),(243,262),(246,284)];wsp=lambda t:ramp(t,[(.04,'head'),(.16,'chest'),(.52,'chest'),(.66,'spine'),(.78,'spine'),(.90,'hips')])
tube_=lambda th,v:1+.32*np.abs(np.sin(v*pi*15))**.8
P=[at(x,y,0)-V(0,0,.02) for x,y in sp];tb(M,P,[.030,.034,.038,.042,.040,.038,.040,.044,.050],wsp,S,'all',(246,214),(262,246),g=.95,nu=8,nv=34,hw=6,tag='spine',dens=1.8);
for i,t in enumerate(np.linspace(.18,.92,9)):   # 등뼈 가시
    c=cat(np.array(P),[t*(len(P)-1)])[0];b=nz(V(0,.25,-1));tb(M,[c-b*.01,c+b*.050,c+b*.075-Y*.012],[.020,.015,.005],wsp(t),S,'cap',(252,110),(268,120),g=1.05,nu=6,nv=5,hw=4,tag='spine',tip=.5,dens=1.6)
# 갈비뼈: 어두운 속을 여섯 쌍이 감쌈
CC=[at(272,128),at(270,146),at(264,166),at(258,186),at(256,202)];limb(M,CC,{'S':(S,'all',[(250,222,5),(250,224,5),(250,226,5),(250,228,5),(250,230,5)])},CH,nu=16,nv=9,wide=[.055,.110,.125,.112,.060],deep=[.055,.105,.120,.105,.060],g=.10,ao=.2,tag='void',cap=(.02,.02))
for i in range(6):
    t=i/5;y=126+13.5*i;zb=246-9*min(i,3)+1.*max(0,i-3);zf=306-4.*i-(10*(i-3) if i>3 else 0);w=(.118,.150,.164,.164,.152,.128)[i];dr=(6,9,12,14,15,15)[i]
    for s in (-1,1):
        b=at(zb,y-4,s*.022);f=at(zf,y+dr,s*(.018 if i<4 else .055));m=at((zb*.52+zf*.48),y+1,s*w);m1=at(zb*.88+zf*.12,y-5,s*w*.66);m2=at(zb*.14+zf*.86,y+dr*.8,s*w*.72)
        tb(M,[b,m1,m,m2,f],[.018,.0205,.0205,.0190,.0150],CH,S,'all',(238,158+3*i),(284,166+3*i),g=1.12-.03*i,nu=7,nv=16,hw=3.4,tag='rib',tip=None,dens=2.)
bone([at(306,124),at(304,146),at(298,168),at(292,182)],[.022,.026,.024,.014],CH,(262,120),(276,112),5,g=.85,tag='sternum',flat=.7)
for s in (-1,1):
    bone([at(300,122,s*.025),at(288,114,s*.090),at(268,116,s*.165),at(256,122,s*.195)],[.018,.017,.019,.026],{'chest':.8,'arm'+('R' if s<0 else 'L'):.2},(246,120),(276,108),4,g=.90,tag='clav')
    AW={'chest':.75,'arm'+('R' if s<0 else 'L'):.25};c=at(246,126,s*.145)   # 어깨뼈: 넓은 판이 등에 얹힘
    shell(M,[at(262,106,s*.150),at(250,116,s*.158),at(236,136,s*.140),at(226,158,s*.105),at(222,172,s*.080)],[.040,.086,.080,.052,.010],[.022,.036,.030,.022,.006],AW,[(S,'cap',lambda P,N,t,a:(240+P[...,2]*0+ (1-t)*28+np.sin(a)*12,106+t*38),lambda P,N,t,a:np.ones_like(P[...,0]))],front=nz(V(s*.55,.25,-1)),nu=16,nv=10,cap=(.012,.006),g=.95,ao=.45,tag='scap',dens=2.)
    ball(R.AR['R' if s<0 else 'L'][0]+V(0,.006,0),(.056,.056,.056),AW,q=(258,114),hw=9,g=.92)
# 골반
shell(M,[at(244,250),at(245,262),at(247,276),at(249,290),at(250,304)],[.150,.158,.125,.085,.040],[.070,.084,.082,.066,.036],{'hips':1.},[(S,'hip',lambda P,N,t,a:(218+P[...,2]*120,204+t*30),lambda P,N,t,a:np.abs(N[...,0])+.05),(S,'hip',lambda P,N,t,a:(222-np.abs(P[...,0])*110,204+t*30),lambda P,N,t,a:np.abs(N[...,2]))],nu=26,nv=10,bump=lambda th,v:1+.13*np.cos(2*th+pi)*(1-v)+.05*np.sin(4*th),g=1.06,ao=.5,tag='pelvis',cap=(.0,.01),dens=1.8)
P=M.parts[-1]
for i,q in enumerate((.105,.080,.045,.015)):P['P'][i,:,1]-=q*np.abs(np.cos(np.linspace(-pi,pi,P['P'].shape[1])))**1.6
M.add(P['P'][:5]-P['N'][:5]*.012,{'hips':1.},Paint('leg1',gain=.12,ao=.3),-P['N'][:5],True,.4,'pelvin')
# 팔: 위팔뼈, 아래팔 두 뼈, 갈퀴 손
for s in 'RL':
    a,e,w=R.AR[s];m=V(SX[s],1,1);A1={'arm'+s:1.};F1={'fore'+s:1.};H1={'hand'+s:1.};d=nz(w-e);sd=nz(np.cross(d,X))
    bone([a,a*.75+e*.25,a*.4+e*.6,e],[.046,.030,.028,.044],A1,(262,114),(222,150),5,g=.98,nv=13);ball(e,(.046,.044,.048),F1,q=(204,204),hw=10)
    for q,r in ((-1,.024),(1,.021)):bone([e+sd*q*.020+d*.02,e*.6+w*.4+sd*q*.032,e*.2+w*.8+sd*q*.024,w+sd*q*.014],[r*1.15,r*.85,r*.85,r*1.2],F1,(203,227),(240,293),4,g=.98,nv=11)
    ball(w,(.036,.030,.038),H1,q=(338,345),hw=11,g=.98);palm(M,R,s,S,'all',[(238,292,7),(242,304,8),(248,318,7)],g=.92,k=1.42,spread=.75,curl=.42,claw=.75)
# 다리: 굵은 넙다리뼈, 불거진 무릎, 두 뼈 정강이, 뼈 발
for s in 'RL':
    h,k,c,t=R.LG[s];TH={'th'+s:1.};SI={'si'+s:1.};FT={'ft'+s:1.};d=nz(c-k)
    ball(h,(.050,.050,.050),TH,q=(208,208),hw=10);bone([h,h*.75+k*.25,h*.35+k*.65,k],[.044,.036,.034,.054],TH,(162,275),(180,350),6,g=1.02,A=T,nv=13);ball(k+Z*.004,(.060,.060,.062),{'th'+s:.5,'si'+s:.5},q=(336,344),hw=14,g=1.18)
    bone([k+d*.03,k*.6+c*.4+Z*.004,k*.2+c*.8,c],[.044,.030,.026,.036],SI,(323,366),(320,394),5,g=1.05,nv=12);bone([k+d*.045+V(SX[s]*.036,0,-.02),k*.55+c*.45+V(SX[s]*.036,0,-.026),c+V(SX[s]*.022,.02,-.012)],[.020,.014,.018],SI,(323,366),(320,394),4,g=.95,nv=9)
    ball(c,(.038,.036,.042),FT,q=(150,446),hw=9,g=1.0);f=nz((t-c)*V(1,0,1));sd=np.cross(Y,f);b=c+V(0,-.02,0)
    tb(M,[b,b-f*.045-Y*.030,b-f*.060-Y*.050],[.036,.034,.024],FT,S,'all',(300,452),(330,462),g=1.05,nu=8,nv=5,hw=7,tag='heel',tip=.7,dens=1.8)
    for i in range(5):
        u=(i-2)/2;L=.215-.030*abs(u-.2)-.02*(i==0);p0=b+f*.02+sd*u*.020;p1=b+f*L*.5+sd*u*.058+Y*(.012-b[1]*.45);p2=V(*(b+f*L*.82+sd*u*.076));p2[1]=.030;p3=V(*(b+f*L*1.05+sd*u*.082));p3[1]=.012
        tb(M,[p0,p1,p2,p3],[.024,.017,.018,.008],FT,S,'all',(206,452),(240,478) if i%2 else (330,458),g=1.10,nu=6,nv=9,hw=4,tag='toe',tip=.7,dens=1.8)
# 등에 박힌 부러진 창대와 뼈 가시
for pts,r in ((((244,122),(228,98),(213,72)),[.020,.018,.015]),(((236,140),(208,128),(180,119)),[.018,.016,.013]),(((228,166),(200,178),(166,189)),[.019,.016,.010])):
    for s in ((-1,) if r[0]==.020 else (1,) if r[0]==.018 else (-1,1)):bone([at(x,y,s*(.060+.045*i)) for i,(x,y) in enumerate(pts)],r,CH,(236,104),(218,78),4,g=1.05,nv=9,tag='shaft',tip=.25)
# 거미줄: 가는 줄과 너덜한 자락
def web(P,W,r=.0075,g=1.05,nv=9):
    tb(M,P,[r*1.2,r,r*1.15],W,S,'skull',(330,46),(346,60),g=g,nu=4,nv=nv,hw=4,tag='web',tip=None,dens=1.2,ao=.15)
def silk(k=1):
    """방금 만든 조각 k 개를 뼈보다 차고 흐린 거미줄 빛으로"""
    for p in M.parts[-k:]:
        n,m=p['P'].shape[:2];x=np.linspace(-1,1,m);G=np.stack(np.broadcast_arrays(338+x[None]*6,(48+np.linspace(0,14,n))[:,None]),-1);p['paint']=art([(S,'skull',G,np.ones((n,m)))],.80,.25,.25,tint=(.95,1.0,1.04))
def web(P,W,r=.0075,g=1.,nv=9):tb(M,P,[r*1.25,r,r*1.15],W,S,'skull',(330,46),(346,60),g=g,nu=4,nv=nv,hw=4,tag='web',tip=None,dens=1.,ao=.15);silk()
def veil(P,hw,out,W,g=1.,nv=8,cut=.5,seed=0):
    """찢긴 거미줄 한 폭: 나란히 늘어진 실 네 가닥(길이가 저마다 다름)과 그 사이를 잇는 처진 가로실"""
    W=W if callable(W) else (lambda t,W=W:W);r=np.random.RandomState(seed);P=cat(np.array(P,float),np.linspace(0,len(P)-1,13));u=np.linspace(0,1,13);h=np.interp(u,np.linspace(0,1,len(hw)),hw);h=np.maximum(h,.35*max(hw));T_=nz(np.gradient(P,axis=0));o=nz(np.asarray(out,float));R_=nz(np.cross(T_,o));n=4;Q=[]
    for i in range(n):
        x=(i/(n-1)*2-1);L=(1.-.45*abs(x)*r.rand()-.22*r.rand());t=u*L;ph=r.rand()*6;c=np.stack([np.interp(t,u,P[:,a]) for a in range(3)],1)+np.stack([np.interp(t,u,R_[:,a]) for a in range(3)],1)*(x*np.interp(t,u,h)+.010*np.sin(ph+t*7))[:,None]+o*(.010*np.sin(ph*2+t*5))[:,None];Q.append((L,c))
        w=.0185*(1.15-.3*abs(x));tb(M,c[::2],[w*.75,w,w*.8,w*.5,.0015],lambda t,L=L:W(t*L),S,'skull',(330,46),(346,60),nu=4,nv=nv,hw=4,tag='veil',tip=None,dens=.9,flat=.45,up=o);silk()
    for i in range(n-1):
        for v in (.16,.40,.66):
            v+=r.uniform(-.05,.05);(La,a),(Lb,b)=Q[i],Q[i+1]
            if v>min(La,Lb)*.97:continue
            f=lambda L,c:np.array([np.interp(v/L,np.linspace(0,1,13),c[:,k]) for k in range(3)]);p,q=f(La,a),f(Lb,b);tb(M,[p,(p+q)/2+T_[min(12,int(v*12))]*.014,q],[.0085,.0065,.0085],(lambda t,v=v:W(v)),S,'skull',(330,46),(346,60),nu=3,nv=4,hw=4,tag='web',tip=None,dens=.7);silk()
hw_=lambda t:ramp(t,[(.15,'head'),(.75,'chest')])
for s in (-1,1):   # 뒤통수에서 어깨로 늘어진 줄
    for (x,y,lx),(x1,y1,l1),sag in (((300,62,.085),(262,104,.150),4),((296,72,.080),(246,118,.110),6),((302,84,.090),(276,114,.120),6),((314,96,.075),(292,124,.070),5)):
        a,b=at(x,y,s*lx),at(x1,y1,s*l1);web([a,(a+b)/2-Y*sag/k_,b],hw_)
veil([at(326,116,.070),at(324,150,.085),at(322,190,.090),at(324,232,.085)],[.030,.046,.044,.018],V(.5,0,1),lambda t:ramp(t,[(.05,'chest'),(1.,'chest')]),1.,9,.5,31)   # 턱 밑에서 앞가슴으로 늘어진 폭
for x0,x1_,s0 in ((-.03,-.07,1),(.04,.06,2)):veil([at(294,62,x0),at(276,84,x0*1.3),at(256,108,x1_),at(238,134,x1_)],[.030,.044,.050,.030],nz(V(0,.6,-1)),hw_,1.0,9,.45,s0)
cw=lambda t:ramp(t,[(.10,'chest'),(.60,'ca0'),(.95,'ca1')])
for lx,z0,L,wd,sd_ in ((-.110,236,.46,.050,3),(.0,230,.54,.060,4),(.105,238,.44,.050,5)):   # 등에서 늘어진 자락
    a=at(z0,142,lx);veil([a,a+V(lx*.1,-L*.35,-.055),a+V(lx*.2,-L*.7,-.085),a+V(lx*.2,-L,-.105)],[wd,wd*1.1,wd*.8,.010],V(lx,0,-1),cw,.92,12,.5,sd_)
skw=lambda n,s=None:(lambda t:ramp(t,[(.12,'hips'),(.55,n),(1.,n)]))
for lx,zz,n,L,wd,sd_ in ((-.125,-.060,'skB',.34,.050,6),(-.040,-.095,'skB',.42,.055,7),(.050,-.095,'skB',.40,.055,8),(.130,-.055,'skB',.32,.048,9),(-.100,.085,'skF',.27,.046,10),(.010,.105,'skF',.31,.050,11),(.105,.080,'skF',.25,.046,12)):   # 골반에 엉긴 자락
    a=V(lx,.800,zz-.01);z=-1 if zz<0 else 1;veil([a,a+V(lx*.12,-L*.33,z*.040),a+V(lx*.22,-L*.68,z*.060),a+V(lx*.25,-L,z*.075)],[wd,wd*1.05,wd*.72,.008],V(lx*2,0,z),skw(n),.94,12,.55,sd_)
for (p,W0),(q,W1) in (((at(300,150,-.03),CH),(V(-.13,.80,.05),{'hips':1.})),((at(296,170,.05),CH),(V(.12,.79,.07),{'hips':1.})),((at(270,196,-.09),CH),(V(.03,.76,.09),{'hips':1.})),((at(262,200,.10),CH),(V(-.05,.78,-.08),{'hips':1.}))):web([p,(p+q)/2-Y*.02,q],lambda t:ramp(t,[(.1,'chest'),(.5,'spine'),(.9,'hips')]),.0070)
for s in 'RL':   # 팔과 다리를 가로지르는 줄
    a,e,w=R.AR[s];i=V(-SX[s],0,0);web([a+V(-SX[s]*.03,-.05,.045),a*.5+e*.5+V(-SX[s]*.045,-.05,.03),e+V(0,.015,.045)],{'arm'+s:1.},.0068);web([e+V(0,-.02,.045),e*.5+w*.5+V(-SX[s]*.055,-.02,.02),w+V(0,.02,.03)],{'fore'+s:1.},.0062)
    p=a*.35+e*.65;veil([p,p+V(-SX[s]*.012,-.09,-.03),p+V(-SX[s]*.012,-.17,-.045),p+V(-SX[s]*.010,-.25,-.05)],[.034,.036,.026,.005],V(SX[s],0,-.2),{'arm'+s:1.},.95,9,.5,20+(s=='L'))
    h,k,c,t=R.LG[s];web([h+V(SX[s]*.03,-.05,.05),h*.5+k*.5+V(SX[s]*.045,0,.045),k+V(SX[s]*.04,.03,.045)],{'th'+s:1.},.0068)
# 발목에 감긴 검은 기운
rs=np.random.RandomState(5)
for s in 'RL':
    c=R.LG[s][2]
    for i in range(7):
        a=2*pi*i/7+rs.uniform(-.25,.25);o=V(math.sin(a),0,math.cos(a));L=rs.uniform(.12,.21);tw=nz(np.cross(Y,o))*(1 if i%2 else -1);b=c+o*.020+Y*rs.uniform(-.02,.06)
        tb(M,[b,b+o*L*.42+Y*L*.10,b+o*L*.62+Y*L*.48+tw*L*.12,b+o*L*.42+Y*L*.80+tw*L*.26,b+o*L*.55+Y*L*1.02+tw*L*.12],[.024,.023,.016,.009,.001],{'si'+s:1.},S,'all',(150,420),(156,428),g=.55,nu=6,nv=11,hw=3,tag='smoke',tip=None,dens=.8,ao=.2)
if __name__=='__main__':print(M.tris(),len(M.parts))
