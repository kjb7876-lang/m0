"""R2024 흑마법사의 저주창 — 2D 원화(r1395/082) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
속이 빈 쇠 원통 투구, 금테 두른 높은 깃과 어깨 망토, 겹겹이 해진 긴 외투. 왼팔은 팔꿈치 아래가 그대로 비틀린 창이다."""
from hum import *
from cloth import planar
D_='r1395/082-ep1b08-warlock-cursed-spear';S,F,B=Art(D_,'walk_side6'),Art(D_,'walk_down4'),Art(D_,'walk_up4');M=Model();pi=math.pi
for A in (S,F,B):A.layer('all',er=1)
F.layer('helm',[[(218,122),(262,122),(262,182),(218,182)]],soft=3,er=1);F.layer('vest',[[(228,200),(256,200),(258,250),(256,272),(232,272),(226,240)]],soft=3,er=1)
F.layer('coat',[[(206,166),(222,190),(258,190),(270,166),(284,182),(300,200),(262,246),(272,280),(300,330),(326,400),(318,436),(166,446),(164,370),(206,262),(222,244),(172,200)]],soft=4,er=1);F.layer('hand',[[(166,298),(180,298),(178,326),(170,340),(158,334),(158,304)]],soft=3,er=1);F.layer('cuffL',[[(290,276),(300,262),(322,262),(326,284),(318,250),(300,238),(286,256)]],soft=3,er=1)
S.layer('helm',[[(242,121),(284,133),(270,174),(232,163)]],soft=3,er=1);S.layer('coat',[[(224,166),(262,178),(274,192),(268,240),(276,290),(300,340),(318,412),(270,440),(200,450),(90,456),(96,390),(130,330),(210,262),(190,240),(200,206)]],cut=[[(222,266),(248,258),(284,308),(300,330),(280,336),(238,316)]],soft=5,er=1)
S.layer('arm',[[(226,266),(246,258),(266,286),(242,300)]],soft=3,er=1);S.layer('cuff',[[(240,300),(262,284),(280,300),(270,314),(250,324)]],soft=3,er=1);S.layer('hand',[[(262,312),(274,308),(292,320),(294,336),(276,338)]],soft=3,er=1);S.layer('spear',[[(286,262),(300,252),(330,260),(420,270),(420,276),(340,274),(300,282),(288,282)]],soft=3,er=1);S.layer('sleeve',[[(272,244),(296,250),(288,268),(282,286),(270,280)]],soft=3,er=1);S.layer('paul',[[(200,214),(222,188),(252,196),(268,230),(250,220),(226,206)]],soft=4,er=1)
S.layer('boot',[[(302,406),(318,406),(330,446),(368,450),(358,472),(326,486),(318,470),(306,444),(294,424)]],soft=4,er=1);F.layer('boot',[[(214,414),(236,414),(242,484),(212,484)]],soft=4,er=1);B.layer('boot',[[(256,432),(272,432),(274,486),(248,486)]],soft=4,er=1)
B.layer('helm',[[(260,126),(300,126),(300,162),(260,162)]],soft=3,er=1);B.layer('coat',[[(252,164),(310,164),(340,204),(310,240),(338,390),(300,440),(272,450),(200,436),(172,410),(180,340),(240,262),(262,224),(226,200)]],soft=4,er=1);B.layer('cape',[[(228,196),(250,182),(312,182),(338,204),(284,236)]],soft=3,er=1)
R=rig(hips=.98,spine=1.08,chest=1.22,neck=1.50,top=1.84,sh=(.185,1.385,-.015),el=(.250,1.135,-.045),wr=(.262,.900,.030),th=(.085,.93,0),kn=(.095,.500,.045),an=(.105,.115,-.030),toe=(.120,0,.150),skirt=(1.08,.45,.10,-.12),arms={'L':((.185,1.385,-.015),(.275,1.150,-.060),(.262,1.085,.170))})
C1,H1={'chest':1.},{'head':1.};WT=w_torso(R);WK=w_skirt(R,1.10,.35,.38)
Fp=lambda p:(241+p[0]*200,487-p[1]*200);Sp=lambda p:(252+p[2]*200,487-p[1]*200);Bp=lambda p:(279-p[0]*200,482-p[1]*200)
def ring(P,r,W,A,name,tex,g=1.,nu=6,nv=30,tag='rim',dens=1.8,closed=True):
    P=[np.asarray(p,float) for p in P];P=P+[P[0]] if closed else P;tube(M,P,[r]*2,(lambda t:W(cat(np.array(P),np.array([t*(len(P)-1)]))[0])) if callable(W) else (lambda t:W),Paint('leg1'),nu=nu,nv=nv,tag=tag,dens=dens);q=M.parts[-1];n,m=q['P'].shape[:2];s=np.abs(np.linspace(-1,1,n));cc,xx,wl,wr=band(tex,s,200);u=1-np.abs(np.linspace(-1,1,m));u=u*2-1;G=cc[:,None]+u[None,:,None]*xx[:,None]*wl[:,None,None]*.95;q['paint']=art([(A,name,G,np.ones((n,m)))],g,.3)
GOLD=(F,'helm',[(222,134,2.6),(232,138,2.6),(241,139.5,2.6),(250,138,2.6)]);HEM=(S,'coat',[(196,403,3),(206,404,3),(216,404,3)])
# ---------- 투구: 위가 뚫린 쇠 원통 ----------
hb,ax=V(0,1.525,.020),nz(V(0,1,.16));HR=[.110,.107,.105,.104,.104,.105];HQ=[.325,.27,.20,.12,.05,0.]
limb(M,[hb+ax*q for q in HQ],{'F':(F,'helm',[(241,139,22),(241,144,21.5),(241,152,21),(241,163,20.5),(241,174,20.5),(241,181,20)]),'S':(S,'helm',[(264,127,21),(261,135,21),(258,144,20),(254,155,20),(252,163,19.5),(250,168,19)]),'B':(B,'helm',[(280,128,20),(280,134,20),(280,142,20),(280,150,19.5),(280,156,19.5),(280,161,19)])},H1,nu=26,nv=9,wide=HR,deep=HR,g=1.12,ao=.25,tag='head',dens=2.6)
RM=M.parts[-1]['P'][0].copy();IN=np.stack([RM,(RM-(hb+ax*.325))*.90+hb+ax*.29,(RM-(hb+ax*.325))*.84+hb+ax*.13,(RM-(hb+ax*.325))*.05+hb+ax*.10]);M.add(IN,H1,Paint('leg1',gain=.34,tint=(1.05,.95,.82),ao=.4),np.broadcast_to(ax,IN.shape),True,.9,'headin')
for q,r,rr in ((.325,.0105,.111),(.052,.0060,.107),(.004,.0105,.106)):
    e1=nz(np.cross(ax,Z));e2=np.cross(e1,ax);ring([hb+ax*q+(X*math.sin(a)+nz(Z-ax*(Z@ax))*math.cos(a))*rr for a in np.linspace(0,TAU,23)[:-1]],r*1.18,H1,*GOLD,1.75,nv=30,nu=5)
# 어두운 목
limb(M,[V(0,1.56,.02),V(0,1.50,.0),V(0,1.42,-.01)],{'F':(F,'vest',[(241,244,6),(241,248,6),(241,252,6)])},lambda t:ramp(t,[(.2,'head'),(.8,'chest')]),nu=12,nv=5,wide=[.075,.070,.090],deep=[.075,.070,.080],g=.35,tag='neck')
# ---------- 몸통과 조끼 ----------
TY=[1.47,1.43,1.37,1.28,1.18,1.10,1.02];TWd=[.085,.140,.178,.180,.158,.146,.155];TD=[.075,.105,.128,.130,.118,.112,.125]
limb(M,[V(0,y,-.012) for y in TY],{'F':(F,'vest',[(241,205,12),(241,265,12)])},WT,nu=28,nv=18,wide=TWd,deep=TD,tag='core',cap=(.02,.02),dens=1.6,sq=.92);planar(M,[(S,'coat',lambda p:(250+p[2]*160,487-p[1]*200),lambda n:abs(n[0])*.8),(F,'vest',lambda p:(241+p[0]*110,487-p[1]*200),lambda n:max(0,n[2])+.05),(B,'coat',Bp,lambda n:max(0,-n[2]))],g=1.15,ao=.35,relief=.004)
at=lambda q,y:float(np.interp(-y,[-v for v in TY],q))
for m in (1,-1):
    for y in (1.34,1.285,1.23,1.175):x=m*.040;z=-.012+at(TD,y)*math.sqrt(1-(x/at(TWd,y))**2);p=V(x,y,z);tb(M,[p-Z*.004,p+Z*.010],[.0115,.010],WT(p,0,0),*GOLD[:2],(236,139),(246,139),1.7,nu=6,nv=2,tag='btn',hw=2,tip=.8)
ring([V(at(TWd,1.10)*1.06*math.sin(a),1.105-.020*math.cos(a),-.012+at(TD,1.10)*1.08*math.cos(a)) for a in np.linspace(0,TAU,25)[:-1]],.024,lambda p:WT(p,0,0),F,'vest',[(230,256,4),(238,258,4),(248,258,4),(254,256,4)],1.15,nv=34,tag='belt')
tb(M,[V(0,1.088,.112),V(0,1.088,.136)],[.030,.026],WT(V(0,1.09,0),0,0),*GOLD[:2],(236,139),(246,139),1.5,nu=10,nv=3,tag='btn',hw=3,tip=.75)
# ---------- 외투 치마 ----------
SY=[1.13,1.06,.95,.81,.65,.49,.36];SW_=[.156,.168,.186,.206,.228,.250,.264];SD=[.126,.138,.156,.178,.204,.232,.250];SZ=[-.012,-.016,-.026,-.042,-.066,-.096,-.125]
limb(M,[V(0,y,z) for y,z in zip(SY,SZ)],{'F':(F,'coat',[(241,265,20),(241,400,60)]),'S':(S,'coat',[(250,265,20),(230,400,60)]),'B':(B,'coat',[(279,260,20),(262,390,60)])},WK,nu=30,nv=16,wide=SW_,deep=SD,jag=.09,tag='skirt',dens=1.4,bump=lambda th,v:1+.055*np.sin(9*th+1.)*v)
planar(M,[(F,'coat',Fp,lambda n:max(0,n[2])+.04),(S,'coat',lambda p:(250+p[2]*230-(1.1-p[1])*20,487-p[1]*200),lambda n:abs(n[0])),(B,'coat',lambda p:(279-p[0]*190-(1.1-p[1])*18,482-p[1]*200),lambda n:max(0,-n[2]))],g=.80,ao=.4,relief=.006)
q=M.parts[-1];M.add(q['P']-q['N']*.014,WK,Paint('leg1',gain=.28,tint=(1.,.96,.85),ao=.4),-q['N'],True,.5,'skirtin')
sat=lambda q,y:float(np.interp(-y,[-v for v in SY],q))
def sk(az,y,k=1.):a=math.radians(az);return V(math.sin(a)*sat(SW_,y)*k,y,sat(SZ,y)+math.cos(a)*sat(SD,y)*k),nz(V(math.sin(a)/sat(SW_,y),0,math.cos(a)/sat(SD,y)))
st=dict(s1=(S,(216,276),(166,338),13),s2=(S,(224,296),(116,396),14),s3=(S,(206,372),(150,440),14),s4=(S,(236,372),(212,438),11),s5=(S,(258,332),(262,432),10),s6=(S,(288,332),(306,398),9),g1=(S,(228,318),(196,402),17),b1=(B,(286,250),(246,326),15),b2=(B,(290,312),(212,374),16),b3=(B,(306,272),(318,350),10),b4=(B,(300,330),(300,432),12),b5=(B,(262,376),(268,440),14),f1=(F,(204,300),(176,420),13),f2=(F,(300,320),(318,398),11),f3=(F,(216,352),(200,396),15))
r_=np.random.default_rng(66);LP=(.62,1.,1.,.80,.06)
def shd(c,H,W,hm,wm,r):t=np.linspace(0,1,H)[:,None,None];e=np.abs(np.linspace(-1,1,W))[None,:,None];return c*(.46+.54*np.clip(t/.35,0,1))*(1+.45*np.clip((t-.72)/.2,0,1))*(1+.55*np.clip((e-.62)/.3,0,1)*np.clip(t/.3,0,1))
def strip(nm,az,y,L,wd,fl,bk=.0,W=WK,g=1.1,P0=None,n=None,prof=LP,curl=.05,tag='rag'):
    A,p0,p1,hw=st[nm];p,n_=sk(az,y,1.02) if P0 is None else (P0,n);f=math.radians(fl);q=sk(az,y-.08,1.02)[0]-p if P0 is None else -Y;d=nz(nz(q)*math.cos(f)+n_*math.sin(f)+V(0,0,-bk));leaf(M,A,'coat',p0,p1,hw,p+n_*.012,d,n_,L,wd,W,curl=curl,camber=.28,prof=prof,g=g,thick=.010,tag=tag,dens=1.35,nu=5,tw=r_.uniform(-8,8),fn=shd)
T3=[(0,.70,'f3',.32),(38,.66,'f1',.38),(-38,.68,'f1',.36),(78,.65,'s5',.42),(-78,.65,'g1',.42),(118,.66,'s3',.48),(-118,.67,'s3',.48),(156,.66,'b5',.48),(-160,.65,'b2',.50)]
T2=[(58,.89,'s4',.40),(-58,.90,'s5',.40),(98,.91,'s2',.48),(-98,.91,'g1',.46),(138,.91,'b2',.52),(-138,.90,'s2',.52),(178,.89,'b1',.50)]
T1=[(72,1.11,'s1',.38),(-72,1.11,'s4',.38),(116,1.12,'s2',.52),(-116,1.11,'s1',.50),(158,1.11,'b1',.54),(-160,1.12,'b3',.52)]
PR=((.75,1.,.92,.62,.04),(.70,1.,.80,.42,.03),(.80,.95,1.,.55,.05));ix=0
for T,wd,fl,g in ((T3,.106,8,.98),(T2,.108,11,1.06),(T1,.104,12,1.14)):
    for az,y,nm,L in T:ix+=1;bk=max(0,-math.cos(math.radians(az)));sd_=abs(math.sin(math.radians(az)));strip(nm,az,y,L*(1+.10*bk)*r_.uniform(.88,1.12),wd*r_.uniform(.85,1.18),fl+7*bk,.24*bk+.30*sd_,g=g*r_.uniform(.88,1.10),prof=PR[ix%3],curl=r_.uniform(-.04,.12))
# 앞섶: 금테 두른 두 자락(깃 → 무릎)
def panel(pts,G0,m,W,g=1.12,tag='lapel',nu=5,nv=14,th=.012,A=F,off=.0):
    """pts [(안쪽 점),(바깥 점)]… 위→아래"""
    t=np.linspace(0,1,nv)*(len(pts)-1);a=cat(np.array([p[0] for p in pts],float),t);b=cat(np.array([p[1] for p in pts],float),t);ga=cat(np.array([q[0] for q in G0],float),t);gb=cat(np.array([q[1] for q in G0],float),t);u=np.linspace(0,1,nu);P=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2))
    for j,v in enumerate(u):P[:,j]=a*(1-v)+b*v;P[:,j,2]+=.022*math.sin(pi*v);G[:,j]=ga*(1-v)+gb*v
    quad(M,G,P,W,A,'coat',np.tile(nz(V(m*.35,.05,1)),(nv,nu,1)),g=g,ao=.3,thick=th,tag=tag,dens=2.)
    ring([p for p in a[::2]]+[a[-1]],.0065,(lambda p,W=W:W(p,0,0)),*GOLD,1.35,nv=16,nu=5,closed=False,tag='hem')
def WL(p,i=0,j=0):return WT(p,0,0) if p[1]>1.10 else WK(p,0,0)
for m in (1,-1):
    x=lambda v:m*v
    panel([(V(x(.075),1.455,.075),V(x(.150),1.455,.045)),(V(x(.062),1.38,.132),V(x(.190),1.40,.095)),(V(x(.060),1.27,.142),V(x(.150),1.27,.120)),(V(x(.072),1.13,.128),V(x(.150),1.12,.100))],[((222,196),(204,190)),((225,212),(200,212)),((226,234),(206,222)),((226,252),(212,246))] if m<0 else [((258,196),(272,190)),((260,212),(286,208)),((258,232),(276,222)),((257,252),(268,242))],m,WL,1.18)
    panel([(V(x(.030),1.10,.128),V(x(.130),1.10,.105)),(V(x(.045),.95,.160),V(x(.150),.95,.130)),(V(x(.085),.80,.200),V(x(.200),.79,.165)),(V(x(.120),.64,.236),V(x(.235),.68,.180))],[((236,272),(222,268)),((230,300),(208,300)),((226,326),(200,330)),((226,346),(194,360))] if m<0 else [((248,272),(262,268)),((262,300),(276,296)),((270,330),(290,330)),((276,372),(302,358))],m,WL,1.12)
# ---------- 어깨 망토와 높은 깃 ----------
CY=[1.485,1.455,1.415,1.365,1.300]
limb(M,[V(0,y,z) for y,z in zip(CY,(-.020,-.022,-.026,-.030,-.036))],{'B':(B,'cape',[(283,186,20),(283,214,40)]),'F':(F,'coat',[(240,186,20),(240,214,50)]),'S':(S,'paul',[(236,194,10),(224,212,20)])},lambda p,i,j:(lambda k:{'chest':1-k,'armL' if p[0]>0 else 'armR':k})(.45*float(smooth((abs(p[0])-.13)/.12))),nu=30,nv=9,wide=[.100,.150,.205,.246,.262],deep=[.095,.120,.142,.156,.164],arc=(math.radians(28),math.radians(332)),tag='cape',dens=2.,bump=lambda a,v:1+.05*np.sin(5*a)*v)
q=M.parts[-1];P=q['P'];n=P.shape[0]   # 등 가운데는 뾰족하게 내려오고, 끝은 들쭉날쭉
for j in range(P.shape[1]):
    a=j/(P.shape[1]-1)*2-1;dp=.10*max(0,1-abs(a)/.42)-.03*(1-abs(a))+.016*math.sin(j*2.3)
    for i in range(n):P[i,j,1]-=dp*(i/(n-1))**2
planar(M,[(S,'paul',lambda p:(230+p[2]*150,487-(p[1]-.0)*200+2),lambda n:abs(n[0])),(B,'cape',Bp,lambda n:max(0,-n[2])),(F,'coat',Fp,lambda n:max(0,n[2])*.8)],g=1.18,ao=.25,relief=.003);q=M.parts[-1];M.add(q['P']-q['N']*.014,q['W'] if 'W' in q else C1,Paint('leg1',gain=.3,tint=(1.,.96,.85),ao=.4),-q['N'],False,.5,'capein') if 0 else None
ring([p for p in q['P'][-1][::2]],.0085,lambda p:(lambda k:{'chest':1-k,'armL' if p[0]>0 else 'armR':k})(.45*float(smooth((abs(p[0])-.13)/.12))),*GOLD,1.75,nv=34,nu=5,closed=False,tag='hem')
# 깃: 뒤가 높고 앞으로 벌어진다
nu,nv=23,5;P=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2));O=np.zeros_like(P)
for i in range(nv):
    v=i/(nv-1)
    for j in range(nu):
        a=math.radians(38+284*j/(nu-1));bk=max(0,-math.cos(a));r=.112+.052*v+.012*math.sin(v*pi)*-1;y=1.445+v*(.115+.045*bk);P[i,j]=V(math.sin(a)*r,y,-.016+math.cos(a)*r*.98);O[i,j]=V(math.sin(a),-.2,math.cos(a));G[i,j]=(283-math.sin(a)*28,186-v*18)
i0=M.add(P,C1,art([(B,'coat',G,np.ones((nv,nu)))],1.18,.3,.3),O,False,2.2,'collar');q=M.parts[i0];M.add(q['P']-q['N']*.013,C1,art([(B,'coat',G,np.ones((nv,nu)))],.55,.4,.3),-O,False,1.2,'collar');ring(list(P[-1][::1]),.0085,C1,*GOLD,1.95,nv=34,nu=5,closed=False,tag='hem')
# 어깨 아래의 해진 자락 두 겹
for s in 'RL':
    m=SX[s];a,e,w=R.AR[s];WS=lambda p,i=0,j=0,s=s:{'chest':.35,'arm'+s:.65}
    for k,(y,rr,L) in enumerate(((1.300,.090,.155),(1.375,.098,.165))):
        for az in ((20,58,96,134,170) if k==0 else (5,40,76,112,150)):
            t=math.radians(az);n=nz(V(m*math.sin(t),.05,math.cos(t)));p=V(m*(.170+.02*(1-k)),y,-.018)+n*rr*V(.95,1,1);nm=('s1','s4','s1','b3','s1')[(int(az)//30+k)%5];strip(nm,0,0,L*r_.uniform(.9,1.12),.066,26,.10,W=WS,g=1.15+.08*k,P0=p,n=n,curl=.10,tag='srag')
# ---------- 팔 ----------
for s in 'RL':
    a,e,w=R.AR[s];wa=w_arm(s,.02,.16);d=nz(w-e);f_=nz(Z-d*(Z@d));r_v=nz(np.cross(f_,d))
    limb(M,[a,a*.5+e*.5,e,e+d*.03],{'S':(S,'arm',[(232,264,8),(240,272,9),(250,284,9),(254,290,9)])},lambda t,s=s:ramp(t,[(.05,'chest'),(.2,'arm'+s),(.72,'arm'+s),(1.,'fore'+s)]),nu=14,nv=11,wide=[.075,.074,.066,.064],deep=[.080,.078,.070,.066],g=1.05,tag='arm',cap=(.01,.02),dens=1.6,steps=(.5,.75),amp=.07)
    if s=='R':
        limb(M,[e-d*.01,e*.55+w*.45,w-d*.085],{'S':(S,'arm',[(236,270,8),(246,280,9),(256,290,9)])},{'foreR':1.},nu=14,nv=9,wide=[.062,.056,.052],deep=[.064,.058,.054],g=1.05,tag='fore',dens=1.6,steps=(.5,),amp=.08)
        limb(M,[w-d*.115,w-d*.060,w+d*.000],{'S':(S,'cuff',[(254,292,14),(260,301,14),(266,311,13)])},{'foreR':1.},nu=18,nv=7,wide=[.070,.075,.080],deep=[.072,.078,.084],g=1.18,tag='cuff',cap=(.012,-.012),dens=2.)
        for k,rr in ((-.112,.072),(.0,.083)):ring([w+d*k+(r_v*math.sin(t)+f_*1.04*math.cos(t))*rr for t in np.linspace(0,TAU,17)[:-1]],.0085,{'foreR':1.},*GOLD,1.4,nv=20,nu=5)
        palm(M,R,s,S,'hand',[(270,314,6),(276,322,7),(284,332,6)],g=1.15,k=1.28,spread=.35,curl=.75)
    else:
        L={'foreL':1.};limb(M,[e-d*.045,e+d*.03,e+d*.10,e+d*.145],{'S':(S,'sleeve',[(276,264,14),(281,265,15),(286,266,16),(290,267,16)])},L,front=Y,nu=18,nv=9,wide=[.064,.076,.086,.094],deep=[.064,.078,.088,.096],g=1.15,tag='sleeve',cap=(.02,-.015),dens=2.);sd=nz(np.cross(Y,d));up=np.cross(d,sd)
        for k,rr in ((.145,.096),(.030,.080)):ring([e+d*k+(sd*math.sin(t)+up*math.cos(t))*rr for t in np.linspace(0,TAU,19)[:-1]],.0095,L,*GOLD,1.45,nv=22,nu=5)
        # 비틀린 창: 세 가닥이 꼬이며 가늘어진다
        SPQ=[e+d*q for q in (.11,.19,.30,.42,.54,.665,.785)];limb(M,SPQ,{'S':(S,'spear',[(294,267,13),(306,266,12),(324,267,8),(346,269,5),(368,270.5,3.2),(394,271.5,2.2),(416,272,1.5)])},L,front=Y,nu=15,nv=30,wide=[.076,.070,.054,.038,.026,.018,.011],deep=[.076,.070,.054,.038,.026,.018,.011],g=.92,tag='spear',cap=(.0,.02),dens=2.3,ao=.2,bump=lambda th,v:1+.17*np.cos(3*th+30*v)*(1-.55*v))
        limb(M,[e+d*.10,e+d*.125],{'S':(F,'vest',[(241,244,6),(241,250,6)])},L,front=Y,nu=14,nv=2,wide=[.088,.088],deep=[.088,.088],g=.3,tag='plug',cap=(0,.004))
# ---------- 다리: 끈으로 조인 장화 ----------
for s in 'RL':
    h,k,an,t=R.LG[s]
    limb(M,[h+Y*.02,k,an*.4+k*.6,an+Y*.02],{'S':(S,'boot',[(306,410,10),(310,420,12),(316,436,12),(322,452,12)]),'F':(F,'boot',[(224,418,11),(225,430,13),(226,446,13),(227,460,12)])},w_leg(s),nu=14,nv=16,wide=[.078,.070,.066,.058],deep=[.082,.076,.072,.066],g=1.12,tag='leg',cap=(.02,.01),dens=1.7,steps=(.56,),amp=.10)
    for i in range(4):
        y=an[1]+.05+i*.062;u=(y-an[1])/(k[1]-an[1]);c=an*(1-u)+k*u;r=.066+.006*u;tb(M,[c+V(-.040,-.016,r*.86),c+V(0,.0,r*1.10),c+V(.040,.016,r*.86)],[.0085]*3,{'si'+s:1.},*GOLD[:2],(232,139),(250,139),.95,nu=5,nv=6,hw=2,tag='lace')
    boot(M,R,s,{'S':(S,'boot',[(318,478,8),(324,470,12),(334,464,12),(346,460,9),(356,458,7),(364,454,4)]),'F':(F,'boot',[(227,460,11),(227,464,14),(227,468,15),(227,472,15),(227,476,14),(227,479,10)])},w=.060,h=.118,back=.070,g=1.0,toe=.045,blunt=.10,dens=2.)
    f=nz((t-an)*V(1,0,1));L0=np.linalg.norm((t-an)*V(1,0,1));c0=V(an[0],0,an[2]);SL=[c0-f*.082,c0-f*.03,c0+f*.05,c0+f*(L0*.62),c0+f*(L0+.060)];limb(M,[p+Y*.013 for p in SL],{'S':(S,'boot',[(324,480,3),(330,478,3),(340,474,3),(350,470,3),(360,464,3)])},{'ft'+s:1.},front=Y,nu=14,nv=9,wide=[.040,.060,.058,.062,.028],deep=[.013]*5,g=.75,tag='sole',cap=(.008,.010),dens=1.8,sq=.62)
if __name__=='__main__':
    print(M.tris(),len(M.parts));import collections;c=collections.Counter()
    for p in M.parts:c[p['tag']]+=2*(p['P'].shape[0]-1)*(p['P'].shape[1]-1)
    print(c)
