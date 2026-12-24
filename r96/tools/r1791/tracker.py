"""R1791 뿌리 추적자 — 2D 원화(r1395/047) 그대로의 입체. 앞 +Z, 오른팔 -X. 1 m = 원화 200 화소.
이끼는 가지마다 톱니 윤곽을 가진 얇은 면, 몸통·팔다리는 꼬인 뿌리 관. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,S as AS,F as AF,B as AB
from proj import View,orth,fit,fringe,texpos
rs=np.random.RandomState(1791);D_=math.radians;PX=.005
R=Rig();M=Model()
# ================= 뼈대 =================
A_=R.add
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.56,-.30),V(0,.62,-.14),'root');A_('spine',V(0,.66,-.08),V(0,.72,.08),'hips');A_('chest',V(0,.74,.16),V(0,.80,.36),'spine');A_('head',V(0,.84,.44),V(0,.80,.82),'chest');A_('jaw',V(0,.80,.47),V(0,.77,.80),'head')
AR={'R':(V(-.36,.78,.28),V(-.56,.585,.02),V(-.37,.475,.33)),'L':(V(.36,.76,.36),V(.53,.545,.52),V(.515,.665,.86))}
CL={'R':((V(-.355,.50,.36),V(-.285,.505,.435),V(-.225,.455,.475),V(-.195,.385,.485)),(V(-.365,.455,.36),V(-.335,.395,.415),V(-.265,.365,.445),V(-.185,.375,.462))),
    'L':tuple(tuple(p+V(-.005,.215,.130) for p in c) for c in ((V(.525,0.475,.765),V(.550,0.545,.83),V(.585,0.585,.90),V(.62,0.555,.965)),(V(.525,0.435,.765),V(.55,0.385,.83),V(.59,0.375,.905),V(.635,0.425,.97))))}
for s in 'RL':
    a,e,w=AR[s];A_('arm'+s,a,e,'chest');A_('fore'+s,e,w,'arm'+s);A_('hand'+s,w,w+nz(w-e)*.06,'fore'+s)
    for i,c in enumerate(CL[s]):A_(f'claw{s}{i}',c[0],c[-1],'hand'+s)
LG={'R':(V(-.25,.52,-.28),V(-.325,.375,-.50),V(-.335,.150,-.80),V(-.345,0,-.76)),'L':(V(.27,.50,.08),V(.40,.335,.33),V(.345,.145,.195),V(.365,0,.33))}
for s in 'RL':
    h,k,a,t=LG[s];A_('thigh'+s,h,k,'hips');A_('shin'+s,k,a,'thigh'+s);A_('foot'+s,a,V(t[0],.03,t[2]),'shin'+s)
MB={'mR':(V(-.36,.92,-.02),V(-.46,.76,-.12),V(-.50,.60,-.20),'spine'),'mL':(V(.36,.92,-.02),V(.46,.76,-.12),V(.50,.60,-.20),'spine'),'mT':(V(0,.86,-.36),V(0,.68,-.54),V(0,.50,-.68),'hips'),'mB':(V(0,1.17,.05),V(0,1.14,-.14),V(0,1.04,-.32),'chest'),'mF':(V(0,1.12,.42),V(0,1.06,.58),V(0,.96,.70),'head')}
for n,(a,b,c,p) in MB.items():A_(n+'0',a,b,p);A_(n+'1',b,c,n+'0')
# ================= 물감 =================
def tone(g,tint=(1,1,1),sat=1.):
    t=np.array(tint,np.float32)
    def f(o):l=(o@np.array([.3,.59,.11],np.float32))[...,None];return (l+(o-l)*sat)*g*t
    return f
# ================= 원화에서 부위 오리기 =================
VS,VF,VB=View(AS,4,(60,180)),View(AF,3,(90,180)),View(AB,3,(90,180));VW={'S':VS,'F':VF,'B':VB}
s_armR=[(850,600),(960,630),(890,710),(1000,770),(1110,790),(1200,880),(1150,960),(1030,910),(900,840),(790,815),(750,765),(785,680)]
s_armL=[(1110,730),(1180,740),(1230,780),(1290,770),(1340,750),(1400,720),(1440,690),(1530,690),(1535,830),(1420,840),(1360,820),(1290,830),(1230,860),(1170,820)]
s_legR=[(330,940),(420,900),(470,860),(540,900),(600,1000),(420,1060),(330,1060),(290,1110),(380,1210),(230,1232),(36,1222),(50,1120),(180,1030),(250,960)]
s_legL=[(880,960),(1000,960),(1080,880),(1150,940),(1150,1000),(1060,1080),(1180,1130),(1290,1210),(1180,1228),(880,1222),(900,1080)]
s_stA=[(435,150),(560,60),(660,90),(650,190),(740,260),(860,340),(800,385),(700,360),(620,300),(520,310),(450,230)];s_stB=[(1060,180),(1100,140),(1180,150),(1280,220),(1270,260),(1220,350),(1150,330),(1090,300),(1110,230)]
s_head=[(1200,490),(1230,400),(1290,390),(1450,600),(1180,680),(1140,600)];ALL=[(-240,-720),(1808,-720),(1808,1328),(-240,1328)]
f_armR=[(165,520),(290,490),(340,520),(260,560),(300,590),(370,555),(415,600),(400,640),(380,695),(300,680),(240,640),(170,610)];f_armL=[(700,500),(770,510),(800,580),(840,535),(895,540),(900,650),(850,695),(790,660),(720,650),(700,600)]
f_legL=[(560,700),(620,640),(690,640),(720,700),(660,780),(780,860),(782,920),(480,920),(480,860),(560,790)];f_legR=[(200,690),(320,680),(340,760),(385,830),(382,857),(175,857),(190,790),(220,770)]
f_stA=[(220,130),(350,55),(375,90),(350,160),(410,230),(400,290),(330,290),(290,230)];f_stB=[(650,120),(680,105),(780,170),(780,200),(720,290),(640,280),(620,240),(660,180)];f_head=[(440,470),(530,400),(620,470),(600,540),(530,620),(460,560)]
b_armR=[(65,540),(80,460),(130,455),(130,510),(180,540),(230,520),(240,590),(180,620),(70,600)];b_armL=[(700,420),(760,480),(800,480),(810,390),(850,355),(930,410),(925,490),(850,540),(800,595),(740,570),(690,510)]
b_legR=[(170,640),(330,640),(330,740),(300,800),(400,880),(395,922),(60,922),(70,870),(190,800)];b_legL=[(560,740),(620,640),(720,650),(730,760),(780,830),(780,860),(550,860),(550,810),(590,770)]
b_stA=[(195,120),(270,65),(340,75),(340,160),(420,230),(380,270),(320,290),(280,220),(215,160)];b_stB=[(600,100),(650,95),(725,150),(690,240),(620,230),(625,170)]
for n,(a,b,c) in {'armR':(s_armR,f_armR,b_armR),'armL':(s_armL,f_armL,b_armL),'legR':(s_legR,f_legR,b_legR),'legL':(s_legL,f_legL,b_legL),'stA':(s_stA,f_stA,b_stA),'stB':(s_stB,f_stB,b_stB)}.items():VS.lay(n,[a]);VF.lay(n,[b]);VB.lay(n,[c])
ALL3=[(-270,-540),(1266,-540),(1266,996),(-270,996)]
VS.lay('body',[ALL],[s_armR,s_armL,s_legR,s_legL,s_stA,s_stB,s_head]);VF.lay('body',[ALL3],[f_armR,f_armL,f_legR,f_legL,f_stA,f_stB,f_head]);VB.lay('body',[ALL3],[b_armR,b_armL,b_legR,b_legL,b_stA,b_stB])
def patch_(V,name,poly,rows,cols,g):
    # 팔에 가려 있던 옆구리: 가까운 화소를 끌어오면 먹선 색으로 뭉개지므로 배의 뿌리결을 거울로 이어 붙인다
    b,bb,ok=V.L[name];h,w=V.art.al.shape;m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(V.px(poly)).astype(np.int32)],255);m=cv2.dilate(m,np.ones((5,5),np.uint8));k=cv2.GaussianBlur(cv2.resize(m,None,fx=4,fy=4).astype(np.float32)/255,(0,0),6)[...,None]
    y,x=np.mgrid[0:h*4,0:w*4].astype(np.float32)/4;t=lambda a,lo,hi:lo+(1-np.abs(((a-lo)/(hi-lo))%2-1))*(hi-lo);src=cv2.resize(V.art.rgb.astype(np.float32),None,fx=4,fy=4,interpolation=cv2.INTER_LANCZOS4);q=cv2.remap(src,(t(x+.35*y,*cols)*4).astype(np.float32),(t(y,*rows)*4).astype(np.float32),cv2.INTER_LINEAR)
    V.L[name]=(np.clip(b*(1-k)+q*g*k,0,255).astype(np.float32),bb,ok)
patch_(VS,'body',s_armR,(402,430),(232,292),1.25)
def green(V):
    c=V.art.rgb.astype(np.float32);return ((c[...,2]<c[...,1]*.70)&(c[...,1]>c[...,0]*.80)&(V.art.al>130))|((c.min(2)>95)&(V.art.al>205)&(c[...,1]>=c[...,0]))
TB={'S':(1,256,1,488),'F':(1,266,1,470.4),'B':(1,250,1,464.2)}      # 몸통은 원화 자리 그대로
def body_paint(p,**k):p['paint']=orth(p,VW,'body',TB,PX,**k)
GRP={}
def grp(n,i0):
    GRP.setdefault(n,[]).extend(M.parts[i0:])
# ================= 몸통 =================
# 옆 원화의 등줄기·배 윤곽 그대로: z, 가운데 높이, 반폭, 반높이
_z=[-.665,-.60,-.545,-.43,-.355,-.205,-.105,.06,.15,.27,.43,.555,.60];_t=[.46,.56,.63,.80,.93,1.02,1.05,1.12,1.155,1.15,1.09,1.00,.95];_b=[.38,.365,.355,.335,.31,.275,.25,.245,.27,.35,.52,.62,.68];_w=[.04,.15,.22,.305,.345,.395,.415,.425,.42,.40,.335,.245,.17]
RG=np.array([(z,(t+b)/2,w,(t-b)/2) for z,t,b,w in zip(_z,_t,_b,_w)])
def core(z,a,off=0.):
    """몸 겉의 한 점과 바깥 방향. a=0 등줄기, ±pi 배. 어깨는 넓고 배는 좁다"""
    def at(z,a):
        zz=np.clip(z,RG[0,0],RG[-1,0]);y,rx,ry=[np.interp(zz,RG[:,0],RG[:,i]) for i in (1,2,3)];c=math.cos(a);k=1+.06*max(0.,c)-.34*max(0.,-c)**1.1;return V(math.copysign(abs(math.sin(a))**.92,math.sin(a))*rx*k,y+c*ry,z)
    p=at(z,a);e=.02;da=at(z,a+e)-at(z,a-e);dz=at(min(z+e,.60),a)-at(max(z-e,-.665),a);n=np.cross(dz,da);n=nz(n) if np.linalg.norm(n)>1e-9 else V(0,0,-1.);c=V(math.sin(a),math.cos(a),0)
    if n@c<0:n=-n
    return p+n*off,n
def side_a(z,y):
    yc,ry=np.interp(z,RG[:,0],RG[:,1]),np.interp(z,RG[:,0],RG[:,3]);return math.acos(np.clip((y-yc)/ry,-1,1))
TW=lambda z:ramp(z,[(-.24,'hips'),(-.02,'spine'),(.24,'chest')])
def mw(base,chain):
    def W(t):f=float(smooth((t-.10)/.90))*.80;return mix((1-f,base),(f,ramp(t,[(.35,chain+'0'),(1.,chain+'1')])))
    return W
fl=lambda d:float(min(1.,np.linalg.norm(d)/16))      # 짧은 가지는 덜 흔들린다(짧은 변이 두 배로 늘지 않게)
def mwz(z,ch):
    """꼬리 쪽 사슬(mT)과 그 앞 사슬을 z 로 부드럽게 잇는다. 뚝 바꾸면 옆 칸끼리 벌어져 그림이 늘어난다"""
    a,b=mw(TW(z),'mT'),mw(TW(z),ch);k=float(1-smooth(np.clip((z+.60)/.36,0,1)));return b if k<=0 else a if k>=1 else lambda t:mix((k,a(t)),(1-k,b(t)))
nv,nu=25,28;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);wob=cv2.GaussianBlur(rs.normal(size=(nv,nu+1)).astype(np.float32),(0,0),1.1);wob/=np.abs(wob).max();wob[:,-1]=wob[:,0]
for i,z in enumerate(np.linspace(-.665,.60,nv)):
    for j,a in enumerate(np.linspace(-np.pi,np.pi,nu+1)):P[i,j],O[i,j]=core(z,a,.014*wob[i,j]*(0<i<nv-1))
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:TW(p[2]),Paint('bk1'),O,True,1.35,'core');body_paint(M.parts[-1],ao=.34,fn=lambda c,q,n,H,W:c*(1+.80*smooth(np.clip((.86-q[...,1])/.26,0,1)))[...,None]*np.array([1.06,.98,.92],np.float32))   # 배 쪽 뿌리는 그늘에 묻히지 않게 조금 밝게
# 옆구리 치마: 원화 이끼의 아래 가장자리(가지 끝)까지 몸에서 들뜬 겹
GS,GF,GB=green(VS),green(VF),green(VB)
for m_,c_,V_ in ((GS,(s_armR,s_armL,s_legR,s_legL,s_stA,s_stB,s_head),VS),(GF,(f_armR,f_armL,f_legR,f_legL,f_stA,f_stB,f_head),VF),(GB,(b_armR,b_armL,b_legR,b_legL,b_stA,b_stB),VB)):
    q=np.zeros(m_.shape,np.uint8)
    for c in c_:cv2.fillPoly(q,[np.round(V_.px(c)).astype(np.int32)],255)
    m_&=q==0
def skirt(path,up,lean,reach,n,off,seed,rise=.05,g=1.):
    C,E=fringe(VS,GS,VS.px(path),lean,reach,n)
    for q in (-1,1):
        nv=7;P=np.zeros((nv,n,3));O=np.zeros_like(P);W=[[None]*n for _ in range(nv)];U=np.zeros((nv,n,2))
        for j in range(n):
            top=C[j]+V(3,-up)
            for i,t in enumerate(np.linspace(0,1,nv)):
                u=top+(C[j]-top)*(t/.5) if t<=.5 else C[j]+(E[j]-C[j])*((t-.5)/.5);z=(u[0]-256)*PX;y=(488-u[1])*PX+rise*t;a=side_a(z,y);p,n_=core(z,q*a,off*(.12+.88*smooth(min(1,t*1.6)))+.030*max(0,t-.5)*2);P[i,j]=p;O[i,j]=nz(n_+Y*.2);U[i,j]=u;W[i][j]=mwz(z,'mR' if q<0 else 'mL')(t)
        M.add(P,W,Paint('bk1'),O,tag='skirt',dens=1.35,nb=.35);p=M.parts[-1]
        def f(o,H,W_,hm,wm,r,U=U):
            u=texpos(np.dstack([U,U[...,:1]]),H,W_);v=((np.arange(H)+.5)/H)[:,None,None];return np.clip(at_(VS.L['body'][0],u[...,0],u[...,1])*g*(.86+.22*v),0,255)
        p['paint']=Paint('bk1',fn=f,grain=0,ao=.45,top=.35)
from proj import at as at_
skirt([(1075,540),(1030,550),(940,540),(850,512),(760,545),(690,560),(610,545)],24,14,15,44,.050,1)
skirt([(640,610),(560,620),(500,690),(440,745),(370,790),(320,850)],22,10,24,30,.045,2,rise=.03)
# 등줄기 가지 끝: 원화 윤곽을 그대로 세운 얇은 겹(가운데와 양옆)
def ridge(path,lean,reach,n,aa,inn=9):
    C,E=fringe(VS,GS,VS.px(path),lean,reach,n)
    for q in aa:
        nv=4;P=np.zeros((nv,n,3));O=np.zeros_like(P);U=np.zeros((nv,n,2));W=[[None]*n for _ in range(nv)]
        for j in range(n):
            d=nz(E[j]-C[j])
            for i,u in enumerate((C[j]-d*inn,C[j],(C[j]+E[j])/2,E[j])):
                k=1-.18*abs(q)/.5;z=(u[0]-256)*PX;y=(488-u[1])*PX;yc=np.interp(z,RG[:,0],RG[:,1]);P[i,j]=V(math.sin(q)*np.interp(z,RG[:,0],RG[:,2])*.95,yc+(y-yc)*(math.cos(q) if q else 1)*1.,z);O[i,j]=nz(V(.55*(1 if q>=0 else -1),.8,-.1));U[i,j]=u;W[i][j]=mwz(z,'mB')([0,.3,.65,1][i]*fl(E[j]-C[j]))
        M.add(P,W,Paint('bk1'),O,tag='ridge',dens=1.35,nb=.8);p=M.parts[-1]
        def f(o,H,W_,hm,wm,r,U=U):u=texpos(np.dstack([U,U[...,:1]]),H,W_);return at_(VS.L['body'][0],u[...,0],u[...,1])
        p['paint']=Paint('bk1',fn=f,grain=0,ao=.25,top=.2)
BACK=[(335,890),(330,840),(390,735),(455,665),(480,600),(500,545),(530,495),(600,455),(690,425)]
ridge(BACK,-42,40,46,(0.,));ridge(BACK,-42,34,38,(-.62,.62));ridge([(850,390),(885,320),(930,300),(1000,322),(1090,350),(1200,400)],-35,34,30,(0.,-.55,.55))
# 양옆 갈기: 앞 원화와 뒤 원화의 옆 윤곽
def mane(V_,G,path,lean,reach,n,z0,back,inn,sx=.86):
    C,E=fringe(V_,G,V_.px(path),lean,reach,n);cx=TB[V_ is VB and 'B' or 'F'][1];ry=TB[V_ is VB and 'B' or 'F'][3];nv=5;P=np.zeros((nv,n,3));O=np.zeros_like(P);U=np.zeros((nv,n,2));W=[[None]*n for _ in range(nv)]
    for j in range(n):
        d=nz(E[j]-C[j]);sg=1 if C[j][0]>cx else -1;inner=C[j]-V(sg*inn,inn*.35)
        for i,u in enumerate((inner,(inner+C[j])/2,C[j],(C[j]+E[j])/2,E[j])):
            x=(u[0]-cx)*PX*sx;z=z0-back*max(0,abs(x)-.34);y=((ry-u[1])*PX+(z*.14 if V_ is VF else -z*.14))/.99;P[i,j]=V(x,y,z);O[i,j]=nz(V(sg*.7,.45,.55 if V_ is VF else -.55));U[i,j]=u;W[i][j]=mw(TW(z),'mL' if sg>0 else 'mR')([0,.15,.4,.7,1][i]*fl(E[j]-C[j]))
    M.add(P,W,Paint('bk1'),O,tag='mane',dens=1.25,nb=.7);p=M.parts[-1];L=V_.L['body'][0]
    def f(o,H,W_,hm,wm,r,U=U):u=texpos(np.dstack([U,U[...,:1]]),H,W_);return at_(L,u[...,0],u[...,1])
    p['paint']=Paint('bk1',fn=f,grain=0,ao=.35,top=.2)
mane(VF,GF,[(160,575),(165,520),(190,440),(240,360),(320,310)],-45,46,34,.16,.55,26);mane(VF,GF,[(700,300),(760,340),(800,400),(815,460),(810,500)],40,40,24,.16,.55,26)
mane(VB,GB,[(215,560),(205,480),(220,400),(250,330),(320,300)],-45,46,34,-.14,-.45,26);mane(VB,GB,[(670,260),(715,300),(745,360),(740,410)],40,40,20,-.14,-.45,26)
# ================= 따로 선 이끼 가지 =================
def chain_(z,a):return 'mT' if z<-.40 else 'mB' if abs(a)<.42 else 'mR' if a<0 else 'mL'
LN=[0]
def P_frond(P,N,names,g,tint=(1,1,1)):
    """따로 떨어진 가지 한 줄기: 원화 가지 그대로, 밑동은 잠기고 가장자리는 눌러 선다"""
    def f(o,H,W,hm,wm,r):
        c=SW[names[r.randint(len(names))]].astype(np.float32);c=c[:,::-1] if r.rand()<.5 else c;c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA if c.shape[0]>H else cv2.INTER_CUBIC);l=(c@np.array([.3,.59,.11],np.float32))[...,None];m=l.mean();c=c*(1+.10*(np.clip(m/np.maximum(l,20),.5,2)-1))
        v=(np.arange(H)+.5)/H;u=np.abs((np.arange(W)+.5)/W*2-1);k=(.42+.72*np.clip(v/.55,0,1)**1.2)[:,None]*(1.06-.34*np.clip((u-.35)/.65,0,1)**1.4)[None];return c*k[...,None]*g*np.array(tint,np.float32)
    return Paint(names[0],fn=f,grain=0,ao=.7,top=1.)
def leaf(C,N,w,W,names,seed,g=1.,k=17,tag='leaf',curl=.10,tint=(1,1,1)):
    """길게 늘어진 가지: 폭은 가운데가 넓고 끝이 가늘며, 가장자리에 앞으로 누운 잔잎이 잘게 선다"""
    q=np.random.RandomState(seed);t=np.linspace(0,1,k);C=cat(np.asarray(C,float),t*(len(C)-1));T=nz(np.gradient(C,axis=0));N=nz(cat(np.asarray(N,float),t*(len(N)-1)));Xd=nz(np.cross(T,N));N=np.cross(Xd,T);env=np.interp(t,[0,.10,.38,.75,1],[.45,.82,1.,.60,.03])*w;sg=np.linalg.norm(C[-1]-C[0])/(k-1);P=np.zeros((k,3,3));O=np.zeros_like(P)
    for i in range(k):
        for j,sd_ in ((0,-1),(2,1)):
            big=((i+(j==2))%2==0);e=env[i]*(1.12-.16*q.rand() if big else .70+.08*q.rand());P[i,j]=C[i]+Xd[i]*sd_*e+T[i]*(sg*(.95 if big else 0) if 0<i<k-1 else 0)-N[i]*((.22+curl)*e)
        P[i,1]=C[i]+N[i]*.16*env[i];O[i]=N[i]
    WW=[W(x) for x in t];M.add(P,lambda p,i,j:WW[i],Paint('fb'),O,tag=tag,dens=1.15,nb=.35);p=M.parts[-1];p['paint']=P_frond(p['P'],p['N'],names,g,tint)
def drape(z0,a0,L,dz,off,w,names,g=1.,lift=.05,droop=.06,amax=1.42):
    """몸 겉을 따라 흘러내리다 끝에서 곧게 늘어지는 가지"""
    LN[0]+=1;r=np.interp(z0,RG[:,0],(RG[:,2]+RG[:,3])/2);da=math.copysign(math.sqrt(max(.02,L*L-dz*dz))/max(r,.16),a0 if abs(a0)>.02 else rs.normal());C=[];N=[]
    for t in np.linspace(0,1,6):
        a=a0+da*t;z=z0+dz*t;am=math.copysign(min(abs(a),amax),a);p,n=core(max(z,-.69),am,off*min(1.,.12+2.4*t)+lift*t**1.6);p=p+V(0,0,min(0,z+.69))-Y*(max(0,abs(a)-amax)*r+droop*t*t);C.append(p);N.append(nz(n+Y*.30))
    leaf(C,N,w,mw(TW(z0),chain_(z0,a0)),names,LN[0],g)
YEL=['fb','fc','fq','fs'];OLV=['fe','fi','fj','ft','fo'];ORG=['fl'];WHT=['fk'];DRK=['dn','df']
for i,(z,a,L,b,nm) in enumerate(((.26,.50,.34,-.24,YEL),(.22,-.52,.34,-.24,YEL),(.10,.22,.36,-.33,ORG),(.06,-.24,.36,-.33,YEL),(-.08,.62,.34,-.26,OLV),(-.10,-.64,.34,-.26,YEL),(-.18,.12,.36,-.33,YEL),(-.22,-.34,.34,-.30,OLV),(-.26,.44,.34,-.30,YEL),(-.34,-.06,.34,-.31,ORG))):
    drape(z,a,L,b,.070,.046,nm,.95,lift=.075,droop=.02)
for q in (-1,1):
    for i,(z,a,L,dz,nm) in enumerate(((.34,.80,.17,.00,YEL),(.20,.84,.17,-.05,ORG),(.04,.82,.18,-.07,YEL),(-.12,.86,.19,-.10,OLV),(-.27,.84,.21,-.14,ORG),(-.42,.84,.24,-.18,YEL))):
        drape(z+.015*rs.normal(),q*(a+.04*rs.normal()),L*(.95+.12*rs.rand()),dz,.060,.044,nm,.95,lift=.060+.03*(i%2),droop=.05)
    for i,(z,a,L,dz) in enumerate(((.16,.60,.23,-.03),(.02,.64,.23,-.08),(.28,.62,.22,.02))):drape(z,q*a,L,dz,.075,.046,(YEL,ORG,YEL)[i],.98,lift=.13,droop=.02)   # 어깨 갈기: 앞뒤에서 옆으로 뻗어 보인다
for i,a in enumerate(np.linspace(-1.05,1.05,6)):drape(-.48-.02*(i%2),a,.27+.04*(i%2),-.17,.040+.014*(i%2),.044,(YEL,OLV,ORG)[i%3],.90,lift=.06,droop=.07)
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
stump(V(-.17,.98,.16),V(-.262,1.205,-.090),V(-.385,1.435,-.375),.140,.096,.136,['stump','stumpB'],{'chest':1.},3)
stump(V(.235,1.02,.36),V(.275,1.205,.435),V(.365,1.400,.505),.110,.070,.108,['stumpB','stump'],{'chest':.45,'head':.55},9)
# ================= 부리 머리 =================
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
gap=np.interp(HZ,[.44,.52,.60,.70,.80,.825],[.030,.050,.056,.046,.026,.014])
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
        t=i/(n-1);hw=np.interp(z,HZ,HWd);my=np.interp(z,HZ,MY);h=.030*math.sin(math.pi*min(1,t*1.02+.02))**.7*(1.05-.35*t)+.001;yc=my+.016+.012*(1-t)
        for j,e in enumerate((-1,-.5,0,.5,1)):y=yc+e*h;c=max(.05,1-((y-my)/max(.02,np.interp(z,HZ,TY)-my))**1.15)**(1/1.7)if y>my else 1.;P[i,j]=V(q*(hw*c**.8+.007),y,z+.030*(1-c)+.003);O[i,j]=V(q,.25,.45)
    M.add(P,{'head':1.},Paint('horn',fn=slit,grain=0,ao=0.,top=0.),O,tag='eye',dens=2.6)
for q in (-1,1):   # 윗입술을 따라 난 뾰족한 이
    for z,l in ((.535,.050),(.590,.062),(.645,.060),(.700,.050),(.750,.040)):
        hw=np.interp(z,HZ,HWd);my=np.interp(z,HZ,MY);tube(M,[V(q*hw*.95,my+.014,z),V(q*(hw*.97+.004),my-l*.45,z+.004),V(q*(hw*.93+.002),my-l,z+.010)],[.015,.011,.002],lambda t:{'head':1.},Paint('cut',len_=.2,wid=.1,around=1,grain=.05,ao=.2,gain=1.0,tint=(1.0,.86,.62)),nu=5,nv=4,tag='tooth')
for p in M.parts:      # 머리 전체를 넓고 길게
    if p['tag'] in ('beak','jaw','mouth','eye','tooth'):Q=np.array(p['P'],float);Q[...,0]*=1.30;Q[...,2]=.44+(Q[...,2]-.44)*1.26;Q[...,1]=.86+(Q[...,1]-.86)*1.16;p['P']=Q
for p in M.parts:
    if p['tag']=='stump':GRP.setdefault('stA' if p['P'][:,:,0].mean()<0 else 'stB',[]).append(p)
# 목과 턱 밑으로 감기는 뿌리
tube(M,[V(0,.88,.26),V(0,.90,.40),V(0,.905,.50),V(0,.89,.585)],[.34,.285,.225,.150],lambda t:ramp(t,[(.25,'chest'),(.75,'head')]),Paint('bk1'),nu=14,nv=8,flat=.92,tag='neck',dens=1.1);body_paint(M.parts[-1],ao=.5)
for i,(z,w,yb,yt,r_) in enumerate(((.555,.180,.665,.98,.026),(.490,.240,.590,.98,.030),(.410,.300,.490,.95,.034))):
    pts=[V(math.copysign(w*math.sin(min(abs(a),1.)*math.pi*.5)**.9,a),yb+(yt-yb)*(abs(a)**1.7)+.012*math.sin(a*9+i),z-.05*abs(a)**2+.035*(1-abs(a))) for a in np.linspace(-1,1,11)];tube(M,pts,[r_*.35,r_*.9,r_,r_*1.1,r_,r_*.9,r_*.35],lambda t,i=i:{'head':[.8,.5,.2][i],'chest':1-[.8,.5,.2][i]},Paint('bk1'),nu=6,nv=21,flat=.8,tag='collar');body_paint(M.parts[-1],g=1.15,ao=.5)
# ================= 팔과 집게 =================
for s in 'RL':
    a,e,w=AR[s];ar,fo,ha='arm'+s,'fore'+s,'hand'+s;i0=len(M.parts)
    tube(M,[a+nz(a-e)*.07,a*.55+e*.45,e,e*.5+w*.5,w,w+nz(w-e)*.035],[.086,.078,.074,.064,.060,.042],lambda t:ramp(t,[(.02,'chest'),(.14,ar),(.34,ar),(.48,fo),(.74,fo),(.88,ha)]),Paint('bk1'),nu=10,nv=19,tag='arm',dens=1.4,bump=lambda th,t:1+.09*np.sin(th*3+t*9))
    for i,c in enumerate(CL[s]):tube(M,[c[0]-(c[1]-c[0])*.5,*c],[.048,.048,.041,.027,.004],lambda t,i=i:ramp(t,[(.02,ha),(.22,f'claw{s}{i}')]),Paint('bk1'),nu=8,nv=12,tag='claw',dens=1.5)
    grp('arm'+s,i0)
# ================= 다리와 발 =================
for s in 'RL':
    h,k,a,t=LG[s];th,sh,ft='thigh'+s,'shin'+s,'foot'+s;i0=len(M.parts)
    tube(M,[h+nz(h-k)*.08,h*.5+k*.5,k,k*.45+a*.55,a,a+V(0,-.05,.02)],[.150,.130,.102,.084,.084,.094],lambda v:ramp(v,[(.34,th),(.48,sh),(.76,sh),(.92,ft)]),Paint('bk1'),nu=12,nv=19,tag='leg',dens=1.4,bump=lambda b,v:1+.09*np.sin(b*4+v*8))
    c=V(a[0]*.35+t[0]*.65,0,a[2]*.45+t[2]*.55);tube(M,[V(a[0],.105,a[2]-.045),V(a[0],.115,a[2]+.01),V(c[0],.088,c[2]),V(t[0],.055,t[2]+.02)],[.052,.088,.094,.062],lambda v:{ft:1.},Paint('bk1'),nu=10,nv=9,flat=.86,tag='foot',dens=1.3)
    for i,(yaw,l,r_) in enumerate(((-46,.20,.040),(-15,.255,.050),(15,.25,.050),(46,.19,.040))):   # 발가락 넷
        d=V(math.sin(D_(yaw)),0,math.cos(D_(yaw)));b=c+d*.035-V(0,0,.03);pts=[b+Y*.085,b+d*l*.45+Y*(r_+.030),b+d*l*.80+Y*(r_*.98),b+d*l*1.0+Y*(r_*.72)];tube(M,pts,[r_*.95,r_*1.05,r_*1.08,r_*.62],lambda v:{ft:1.},Paint('bk1'),nu=9,nv=10,tip=.9,up=Y,tag='toe',dens=1.3,bump=lambda b,v:1+.07*((v*4)%1))
    grp('leg'+s,i0)
for n,ps in GRP.items():
    T=fit(ps,VW,n,PX)
    for p in ps:p['paint']=orth(p,VW,n,T,PX,ao=.26 if n[:3]=='arm' else .34,g=1.12 if n[:2]=='st' else 1.46,tint=(1.,1.,1.) if n[:2]=='st' else (1.07,.97,.94),fn=lambda c,q,n_,H,W:np.where(c>150,150+(c-150)*.45,c))
# 이마에서 앞과 옆으로 쏟아지는 가지
def brow(az,L,off,w,names,g,start=.03,z0=.40):
    LN[0]+=1;C=[];N=[];d=V(math.sin(az),0,math.cos(az))
    for t in np.linspace(0,1,6):
        r=start+L*t*(1-.22*t);x=d[0]*r;z=z0+d[2]*r;top=np.interp(z,[.30,.44,.55,.62,.70,.76],[1.19,1.195,1.120,1.042,.945,.872]);hw=np.interp(z,[.30,.44,.52,.60,.70],[.42,.30,.225,.165,.10]);y=top-(top-np.interp(z,[.3,.6],[.80,.88]))*min(1.15,abs(x)/hw)**2.0+off+.030*t**2;C.append(V(x,y,z));N.append(nz(V(x*1.8,.75,(z-.30)*1.0)))
    leaf(C,N,w,mw({'head':.75,'chest':.25},'mF'),names,LN[0],g)
for ly,(n,L,off,w) in enumerate(((8,.32,.022,.052),(7,.27,.040,.050),(4,.20,.056,.046))):
    for i in range(n):
        az=D_(-122+244*(i+.5+.15*rs.normal())/n);brow(az,L*(.92+.2*rs.rand())*(1-.22*math.exp(-(az/.5)**2)),off,w*(.95+.15*rs.rand()),YEL if rs.rand()<.75 else ORG,1.02)
for i in range(7):   # 볏 뒤에서 등으로 넘어가는 가지
    az=D_(116+128*(i+.5+.15*rs.normal())/7);brow(az,.32+.08*rs.rand(),.050+.012*(i%2),.048,YEL if i%3 else ORG,.98,start=-.02,z0=.33)
if __name__=='__main__':
    import collections;print('조각',len(M.parts),'삼각형',M.tris(),collections.Counter(p['tag'] for p in M.parts).most_common(),'뼈',len(R.order))
