"""본편 지역 새 몹 셋째 묶음(R3460~)"""
import home1,home2
from home1 import *
from home2 import enamel,label,panel,claw,armb,reach,sway,rig,makeF,poly,receiptT,tail
def sandT(c=(58,54,60),seed=0,sp=(150,136,110)):
    """검은 모래: 잔 알갱이와 반짝이는 낱알, 바람 물결"""
    h,w=128,192;q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,.8,seed,.22)+noise(h,w,(3,18),seed+1,.16))[...,None];r=np.random.default_rng(seed);k=r.random((h,w))>.985;q[k]=np.array(sp,float)*r.uniform(.6,1.1,(int(k.sum()),1));return None,np.clip(q,0,255)
def dial(seed=0,c=(206,196,168),ink=(40,34,34),n=512):
    """시계 글자판(512 화판 가운데 반지름 100)"""
    q=np.tile(np.array(c,float),(n,n,1))*(1+noise(n,n,30,seed,.10)+noise(n,n,1.5,seed+1,.05))[...,None]
    for i in range(60):
        t=2*np.pi*i/60;r0=84 if i%5 else 74;cv2.line(q,(int(256+r0*np.sin(t)),int(256-r0*np.cos(t))),(int(256+92*np.sin(t)),int(256-92*np.cos(t))),ink,1 if i%5 else 5)
    cv2.circle(q,(256,256),96,ink,3);cv2.circle(q,(256,256),50,(130,116,96),1);return np.ones((n,n),bool),np.clip(q,0,255).astype(np.float32)
def clock(a,p,n,r,b,seed=0,h=(40,200),roll=0.,T=None,HK=None):
    """테 두른 시계: 바늘 둘(도)"""
    p=np.asarray(p,float);n=nzv(n);M=fr(n,roll=roll);loop(a,T,p,n,r*1.04,r*1.04,max(2.2,r*KG*.13),b,n=20,m=6);oval(a,dial(seed),r,r,p+n*.004,n,b,roll=roll,T=1.6,tri=90);ball(a,T,p-n*r*.245,r*.98,b,ax=n,sq=.22,n=5,m=14)
    for g,l,w in ((h[0],.52,.055),(h[1],.80,.035)):t=np.radians(g);d=M@V(np.sin(t),np.cos(t),0);pipe(a,HK,[p+n*.013-d*r*.12,p+n*.013+d*r*l*.6,p+n*.013+d*r*l],[w*r*KG,w*r*KG*1.2,.3],b,n=4,m=5)
    ball(a,HK,p+n*.013,r*.08,b,ax=n,n=4,m=7)
# ── 최초명령 코어(kair01): 검은 모래 침공병. 모래가 새는 유리 가슴, 시간 갑주 조각, 모래가 굳은 칼 팔
def trooper(fo):
    a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(31)
    AR={'L':[(.22,214,.02),(.32,272,.05),(.31,316,.19),(.31,334,.24)],'R':[(.22,214,.02),(.34,270,.0),(.35,318,.13),(.35,340,.18)]};LG={'L':[(.11,334,-.01),(.15,396,.10),(.145,458,.0),(.15,480,.17)],'R':[(.11,334,-.01),(.155,396,.03),(.15,458,-.13),(.155,480,.05)]}
    w=skel(R,G,[(332,-.03),(302,-.01),(262,.02),(206,.05),(192,.08),(136,.11)],AR,LG)
    SA=sandT((66,60,68),3);S2=sandT((50,46,54),6);SG=sandT((112,96,72),9,(230,200,140));AM=enamel((116,118,130),4,rust=(70,58,60),k=1.0,edge=.2);A2=enamel((84,86,100),7,rust=(52,46,50),k=1.1,edge=.2);GO=fab((170,136,82),4,a=.18,s=(4,6),grain=.10);DK=fab((14,13,18),1);GL=fab((150,176,184),5,a=.10,s=(3,16));CY=fab((110,214,226),7,a=.15);RD=folds((84,40,48),5,7,.32)
    f=shell(a,SA,[196,208,232,258,286,310,336],[.09,.19,.215,.185,.140,.155,.165],[.08,.13,.155,.135,.105,.115,.12],[.07,.06,.05,.03,.01,.0,-.01],w,n=16,m=20)
    # 가슴의 모래시계: 위아래 놋쇠 판, 유리, 흘러내리는 금빛 모래
    x,d,z=f(240);c=V(0,Y(246),z+d*.80)
    for y in (.125,-.125):pipe(a,GO,[c+V(0,y-.012,0),c+V(0,y-.012,0),c+V(0,y+.012,0),c+V(0,y+.012,0)],[1,17,17,1],'chest',n=6,m=16)
    pipe(a,GL,[c+V(0,v,0) for v in (.113,.09,.05,.012,0,-.012,-.05,-.09,-.113)],[13,14,12,4.5,2.6,4.5,12,14,13],'chest',n=22,m=14);pipe(a,SG,[c+V(0,v,.006) for v in (-.112,-.085,-.050,-.030,-.026)],[13.4,14.4,12,4,.6],'chest',n=9,m=14);pipe(a,SG,[c+V(0,v,.004) for v in (.045,.03,.0,-.03)],[12.2,9.5,2.4,1.4],'chest',n=8,m=12)
    for k in range(3):t=(k-1)*1.15;o=V(np.sin(t),0,np.cos(t))*.090;pipe(a,GO,[c+o+V(0,.115,0),c+o+V(0,-.115,0)],2.6,'chest',n=4,m=6)
    # 갑주: 어깨에서 가슴을 감싸는 판, 배의 겹판, 허리 자락
    for s in (1,-1):
        for i,(y,g,sx,sy) in enumerate(((222,62,.075,.075),(252,66,.066,.055),(278,68,.050,.040))):r=np.radians(s*g);x,d,z=f(y);n=nzv(V(np.sin(r)/x,.10,np.cos(r)/d));panel(a,AM if i%2==0 else A2,V(np.sin(r)*x,Y(y),z+np.cos(r)*d)+n*.018,(sx,sy,.014),'chest' if y<262 else 'body',M=fr(n)@rz(s*(-8,4,8)[i]))
    for i,y in enumerate((290,304)):x,d,z=f(y);loop(a,(A2,AM)[i],V(0,Y(y),z),V(0,1,-.08),x*1.10,d*1.13,7.5,'body',n=22,m=6)
    H=hem(a,R,f,[(sheet((None,np.transpose(RD[1],(1,0,2)))),[(214,196),(298,196),(306,290),(290,342),(270,318),(252,360),(232,322),(212,340),(206,280)],(256,200),0)],318,(0,180),.78,tag='lc',ln=.36,curl=-.2,tri=110)+hem(a,R,f,[(AS_:=sheet(AM[1] is not None and AM),[(216,196),(296,196),(302,270),(282,308),(230,308),(210,270)],(256,200),0)],318,(62,-62,118,-118),.66,tag='tp',ln=.26,curl=-.35,tri=80)
    # 뒷등의 부서진 시계 테
    q0=V(0,Y(226),-.165);R.add('bk',q0,q0+V(0,.3,0),'chest');n_=nzv(V(0,.12,-1));u=nzv(np.cross(V(0,1,0),n_));v=np.cross(n_,u);rr=.285;P=[q0+u*rr*np.cos(t)+v*rr*np.sin(t) for t in np.linspace(-.35,np.pi+.75,26)];pipe(a,GO,P,[2.]+[6.2]*24+[2.],'bk',n=40,m=8)
    for k in range(9):t=-.25+k*.46;e=u*np.cos(t)+v*np.sin(t);pipe(a,GO,[q0+e*rr*.99,q0+e*rr*(.80 if k%3 else .66)],[4,2.2],'bk',n=3,m=6)
    for g,l,r_ in ((.7,.26,5),(2.1,.20,6)):e=u*np.cos(g)+v*np.sin(g);pipe(a,A2,[q0,q0+e*l*.7,q0+e*l],[r_,r_*1.2,.4],'bk',n=6,m=6)
    ball(a,GO,q0,.052,'bk',ax=tuple(n_),sq=.7,n=6,m=11)
    # 머리: 투구, 앞은 좁은 시간 틈, 아래로 새는 모래
    rod(a,SA,[(0,204,.06),(0,184,.09)],[14,12],'neck',n=5,m=12);c=V(0,Y(162),.105);Mh=rx(6);Q=lambda x,y,z:c+Mh@V(x,y,z)
    pipe(a,S2,[Q(0,-.10,-.01),Q(0,-.06,.0),Q(0,.03,.0),Q(0,.08,-.01)],[12,17,17,8],'head',n=9,m=14);pipe(a,AM,[Q(0,-.055,-.018),Q(0,-.02,-.018),Q(0,.05,-.015),Q(0,.105,-.02),Q(0,.135,-.03),Q(0,.137,-.03)],[21.5,23.5,23,17,7,1],'head',n=16,m=18)
    for s in (1,-1):panel(a,A2,Q(s*.072,-.035,.078),(.044,.082,.012),'head',M=Mh@ry(s*48)@rz(s*6));pipe(a,GO,[Q(s*.105,.03,.03),Q(s*.150,.10,-.03),Q(s*.165,.20,-.10),Q(s*.150,.275,-.155)],[6,6.5,5,.5],'head',n=14,m=9,fl=.6)
    pipe(a,DK,[Q(x,.012,.118-1.7*x*x) for x in np.linspace(-.085,.085,7)],[2,4.6,5.4,5.6,5.4,4.6,2],'head',n=14,m=8);pipe(a,CY,[Q(x,.012,.142-1.7*x*x) for x in np.linspace(-.062,.062,5)],[.6,2.2,2.6,2.2,.6],'head',n=10,m=6);pipe(a,GO,[Q(0,.045,.112),Q(0,.10,.085),Q(0,.145,.0),Q(0,.12,-.10)],[3,4,4.4,2],'head',n=14,m=7)
    for s,n in ((1,'L'),(-1,'R')):
        P=arm(a,SA,S2,AR,(17,16,13,15,12),n,m=12);panel(a,AM,P[0]+V(s*.045,.035,.0),(.085,.075,.090),'ua'+n,M=rz(-s*24));loop(a,GO,P[0]+V(s*.055,-.035,0),nzv(P[1]-P[0]),.090,.090,3.2,'ua'+n,n=16,m=5);ax=nzv(P[2]-P[1])
        for t in (.22,.50,.78):loop(a,A2 if t!=.5 else AM,P[1]*(1-t)+P[2]*t,ax,.084-.012*t,.084-.012*t,7,'fa'+n,n=14,m=6)
        if n=='L':hand(a,S2,[(3,20),(50,20),(100,20)],[18]*3,s,n,(AR['L'][2][0],AR['L'][2][1]+3,AR['L'][2][2]+.01),r=5.6,L=.17,w=.10)
        else:   # 모래가 굳어 자란 칼
            h=P[2];d=nzv(V(-.05,-.62,.78));q=nzv(np.cross(d,V(1,0,0)));pipe(a,SA,[h-ax*.06,h,h+d*.08],[12,17,14],'haR',n=7,m=12);K=[(0,.055),(.12,.075),(.30,.070),(.46,.060),(.62,.038),(.76,.004)]
            pipe(a,SA,[h+d*(t+.02)+q*(.05*np.sin(t*2.4)) for t,_ in K],[r*KG for _,r in K],'haR',n=20,m=12,fl=.28,side=tuple(q));pipe(a,SG,[h+d*(t+.03)+q*(.05*np.sin(t*2.4)-r*.86) for t,r in K],[1.8,2.4,2.4,2.2,1.6,.4],'haR',n=18,m=6)
            for k in range(6):t=.10+.10*k;pipe(a,S2,[h+d*t+q*(.05+.0*k),h+d*(t-.04)+q*(.100-.008*k)],[5,.5],'haR',n=4,m=6)
        L=limb(a,SA,LG,(20,18,13,14,11),n);panel(a,AM,L[0]*.55+L[1]*.45+nzv(V(s*.4,.0,1))*.085,(.058,.095,.014),'th'+n,M=fr(nzv(V(s*.4,.15,1))));ball(a,GO,L[1]+V(0,.0,.045),.058,'si'+n,ax=(0,.2,1),sq=.6,n=6,m=11);panel(a,A2,L[1]*.42+L[2]*.58+V(0,.0,.062),(.052,.115,.013),'si'+n,M=fr(V(0,-.12,1)))
        shoe(a,A2,LG[n][2][0]*s,LG[n][2][2],'ft'+n,L=.24,w=13,sole=DK)
        # 다리에서 흘러내리는 모래
        for k in range(3):t=2.1*k+s;pipe(a,S2,[L[1]*.5+L[2]*.5+V(.06*np.cos(t),.0,.06*np.sin(t)-.01),L[2]+V(.085*np.cos(t),.05,.08*np.sin(t))],[4,6],'si'+n,n=4,m=6)
    # 몸을 도는 모래 띠
    TL=tail(a,R,SA,[V(.10,Y(300),-.12),V(.24,Y(318),-.24),V(.18,Y(356),-.40),V(.02,Y(372),-.52),V(-.10,Y(352),-.62)],[9,12,10,6,.6],'sd','hips',N=4,n=26,m=9)
    X=swing({},H,w_=7,d=20);X['Idle']['bk']=[(t_,(0,0,3*np.sin(2*np.pi*t_/2.8))) for t_ in np.linspace(0,2.8,9)];home2.sway(X,TL,8,13,WT=1.0,d=(26,0,0));X['Attack']['haR']=[(0,0),(.40,(-24,0,0)),(.50,(-6,0,0)),(.62,(0,0,0)),(1.,0)]
    return a,R,G,dict(X=X,step=.21,WT=1.0,toe=16,lift=.09,aw=16,back=.17,lunge=.32,windarm=(62,-46,-10),hitarm=(-78,-4,0),GAIN=1.65,CR=.05,CON=1.05,SAT=1.05,fall=78,drop=.62,drop2=.34)
# ── 비 오는 횡단보도(murder01): 젖은 교정지를 뒤집어쓴 형상. 붉은 교정 부호가 번진 종이 외투, 부러진 우산살, 단도처럼 쥔 빨간 색연필
def proofT(seed=0,h=256,w=192,c=(186,184,176)):
    """교정지: 활자 줄, 붉은 고침표, 아래로 번진 빗물"""
    rg=np.random.default_rng(seed);q=np.tile(np.array(c,float),(h,w,1))*(1+noise(h,w,16,seed,.10)+noise(h,w,1.,seed+1,.03))[...,None]
    for y in range(14,h-10,9):
        x=14
        while x<w-16:
            l=int(rg.integers(6,22))
            if rg.random()<.86:q[y:y+3,x:min(w-14,x+l)]*=.42
            x+=l+5
    for _ in range(9):
        y=int(rg.integers(16,h-24));x=int(rg.integers(16,w-60));R_=(176,34,40);k=int(rg.integers(0,4))
        if k==0:cv2.line(q,(x,y+1),(x+int(rg.integers(24,48)),y+1),R_,3)
        elif k==1:cv2.ellipse(q,(x+18,y+2),(20,8),0,0,360,R_,2)
        elif k==2:cv2.polylines(q,[np.array([(x,y+12),(x+6,y),(x+12,y+12)],np.int32)],False,R_,2);cv2.line(q,(x+6,y),(x+40,y-8),R_,2)
        else:cv2.line(q,(x,y),(x+16,y+14),R_,3);cv2.line(q,(x+16,y),(x,y+14),R_,3)
    b=cv2.GaussianBlur(q.astype(np.float32),(0,0),sigmaX=1.2,sigmaY=9);k=np.clip(noise(h,w,24,seed+4,.9)-.1,0,1)[...,None];q=q*(1-k)+b*.88*k;return None,np.clip(q,0,255)
def proofs(fo):
    a=Asm();a.op=1;R=Rig();G=[];rg=np.random.default_rng(41)
    AR={'L':[(.18,216,.04),(.27,274,.05),(.25,318,.22),(.25,330,.28)],'R':[(.18,216,.04),(.29,274,.02),(.28,322,.18),(.28,338,.24)]};LG={'L':[(.085,340,-.01),(.10,402,.02),(.10,461,-.01),(.105,480,.14)],'R':[(.085,340,-.01),(.10,402,.0),(.10,461,-.05),(.11,480,.10)]}
    w=skel(R,G,[(338,-.04),(306,-.01),(262,.05),(208,.11),(194,.14),(138,.20)],AR,LG)
    CO=folds((52,54,62),4,8,.32);C2=folds((74,74,82),7,8,.28);PP=[proofT(i,c=c) for i,c in ((2,(188,186,178)),(5,(168,168,164)),(8,(200,196,186)))];DK=fab((14,14,18),1);RD=fab((178,40,44),3,a=.14);RI=fab((120,20,28),5,a=.2);SK=fab((132,130,134),6,a=.12);IR=fab((112,114,122),5,a=.18,grain=.12);WD=fab((176,142,96),6,a=.12,s=(2,14));LE=fab((40,38,42),4,a=.16)
    f=shell(a,CO,[202,214,238,266,300,340],[.085,.165,.195,.185,.155,.165],[.08,.125,.15,.145,.125,.135],[.13,.11,.09,.05,.0,-.02],w,n=16,m=20)
    H=gown(a,R,CO,[300,336,380,430,466],[.165,.20,.235,.262,.285],[.135,.170,.205,.235,.255],[.0,.0,.0,.0,-.01],'sk',jag=.05,pl=9)
    # 젖어 들러붙은 교정지: 외투 위를 아래에서 위로 겹쳐 덮는다
    S=[sheet(p) for p in PP];PG=[[(204,190),(308,186),(314,262),(306,338),(284,330),(250,344),(206,334),(198,262)],[(208,188),(302,192),(310,270),(300,332),(262,340),(230,328),(202,336)],[(200,194),(310,188),(306,300),(286,346),(256,334),(214,342),(206,270)]];cf=prof([300,340,390,440],[.175,.215,.25,.275],[.145,.185,.22,.245],[.0,.0,.0,-.005])
    for r_,(y,n_,k) in enumerate(((388,8,.66),(340,7,.66))):
        for i in range(n_):g=360*(i+.5*(r_%2))/n_;g=g-360 if g>180 else g;b=min(H,key=lambda h:abs((h[1]-g+180)%360-180))[0];put(a,cf,(S[(i+r_)%3],PG[(i*2+r_)%3],(256,192)),g,y,b,k*rg.uniform(.92,1.08),rr=rg.uniform(-9,9),out=.030+.012*(i%2)+.01*r_,curl=-.42,tri=64,T_=2.2,sp=.20,lean=.05)
    for r_,(y,n_,k) in enumerate(((280,6,.62),(244,6,.64),(212,6,.58))):
        for i in range(n_):g=360*(i+.5*(r_%2))/n_-8;g=g-360 if g>180 else g;put(a,f,(S[(i+r_+1)%3],PG[(i+r_)%3],(256,192)),g,y,'chest' if y<262 else 'body',k*rg.uniform(.92,1.06),rr=rg.uniform(-8,8),out=.022+.012*(i%2)+.006*r_,curl=-.55,tri=60,T_=2.2,sp=.06,lean=.06,w=w)
    # 얼굴 없는 머리: 종이를 겹쳐 싸고 붉은 끈으로 묶음, 눈 자리엔 번진 붉은 고침표
    rod(a,SK,[(0,206,.12),(0,186,.16)],[10,9],'neck',n=5,m=11);c=V(0,Y(164),.195);Mh=rx(16);Q=lambda x,y,z:c+Mh@V(x,y,z);rd=lambda y:.100*np.sqrt(max(0,1-(y/.142)**2))*(1 if y>0 else 1+.55*y)
    pipe(a,PP[2],[Q(0,y,0) for y in np.linspace(-.141,.141,13)],[max(.8,rd(y)*KG) for y in np.linspace(-.141,.141,13)],'head',n=18,m=18,fl=1.08)
    for i,(g,y,k,rl) in enumerate(((0,.075,.44,6),(62,.085,.42,-12),(-62,.080,.42,14),(125,.080,.44,8),(-125,.085,.44,-8),(180,.07,.46,0),(30,-.0,.34,-16),(-32,.005,.34,12))):r=np.radians(g);n_=Mh@nzv(V(np.sin(r),.18,np.cos(r)));p=Q(np.sin(r)*rd(y*.4)*1.03,y,np.cos(r)*rd(y*.4)*1.10);leaf(a,S[i%3],PG[i%3],2,'head',p+n_*(.006+.004*(i%2)),(256,196),M=k*fr(n_,roll=rl),R=2,tri=60,curl=-1.1)
    for y,t in ((.045,.06),(-.052,-.08)):loop(a,RD,Q(0,y,.002),Mh@V(t,1,.05),rd(y)*1.13,rd(y)*1.24,2.6,'head',n=22,m=5)
    zc=lambda x,y:np.sqrt(max(1e-4,(rd(y)*1.17)**2-x*x))+.012
    for s in (1,-1):   # 눈: 겹친 X 와 흘러내린 붉은 먹
        e=(s*.040,.010)
        for q in (1,-1):pipe(a,RI,[Q(e[0]-.021,e[1]-q*.020,zc(e[0]-.021,e[1])),Q(e[0],e[1],zc(*e)+.004),Q(e[0]+.021,e[1]+q*.020,zc(e[0]+.021,e[1]))],[2,3.2,2],'head',n=6,m=6)
        pipe(a,RI,[Q(e[0],e[1]-.01,zc(*e)+.002),Q(e[0]+s*.004,-.055,zc(e[0],-.055)),Q(e[0]+s*.002,-.10,zc(e[0]*.8,-.10)-.004)],[2.2,1.8,.5],'head',n=9,m=5)
    # 등에 꽂힌 부러진 우산: 살과 찢긴 검은 천
    u0=V(.05,Y(250),-.10);ud=nzv(V(.22,1,-.34));R.add('um',u0,u0+ud*.5,'chest');pipe(a,IR,[u0-ud*.22,u0,u0+ud*.62],[2.8,3,2.6],'um',n=8,m=7);pipe(a,LE,[u0-ud*.22,u0-ud*.30,u0-ud*.33+V(.05,0,0),u0-ud*.28+V(.075,0,0)],[4,4.4,4.2,3],'um',n=9,m=7);tp=u0+ud*.60;e1=nzv(np.cross(ud,V(0,0,1)));e2=np.cross(e1,ud);pipe(a,IR,[tp,tp+ud*.10],[3,.5],'um',n=3,m=6);RB_=[]
    for k in range(7):t=2*np.pi*k/7+.3;o=e1*np.cos(t)+e2*np.sin(t);br=k in (2,5);P=[tp,tp+o*.17-ud*.045,tp+o*(.27 if br else .31)-ud*(.20 if br else .15)]+([tp+o*.20-ud*.33] if br else []);pipe(a,IR,P,[1.8,1.8,1.6]+([1.2] if br else []),'um',n=10,m=5);RB_.append(P)
    dk=a.tex(np.clip(CO[1],0,255).astype(np.uint8)[:96,:128])
    for k in range(7):   # 살 사이의 천
        if k==3:continue
        A_,B_=RB_[k],RB_[(k+1)%7];mid=lambda i,sgn:(A_[i]+B_[i])/2-ud*sgn
        V_=[tp,A_[1],mid(1,.012),B_[1],A_[2],mid(2,-.055),B_[2]];F_=[(0,1,2),(0,2,3),(1,4,5),(1,5,2),(2,5,3),(3,5,6)];P_=np.array(V_);nn=np.array([nzv(ud*.8+((p-tp)-ud*((p-tp)@ud))*.9) if np.linalg.norm(p-tp)>1e-6 else ud for p in P_]);uv=np.array([(.5,.02),(.1,.5),(.5,.5),(.9,.5),(.05,.95),(.5,.9),(.95,.95)])
        F_=np.array([f_ if np.cross(P_[f_[1]]-P_[f_[0]],P_[f_[2]]-P_[f_[0]])@ud>0 else f_[::-1] for f_ in F_]);a.add(P_+ud*.004,nn,F_,dk,uv,'um');a.add(P_-ud*.004,-nn,F_[:,::-1],dk,uv,'um')
    for s,n in ((1,'L'),(-1,'R')):
        P=arm(a,CO,CO,AR,(14.5,14,12.5,13.5,12),n,m=12);ball(a,CO,P[0],.082,'ua'+n,ax=(s*.6,1,0),sq=.85,n=8,m=12);ax=nzv(P[2]-P[1]);loop(a,C2,P[2]-ax*.01,ax,.066,.066,4,'fa'+n,n=14,m=6)
        for i,t in enumerate((.25,.75)):q=P[0]*(1-t)+P[1]*t;n_=nzv(V(s,.2,.3-.5*i));leaf(a,S[i],PG[i],2,'ua'+n,q+n_*.080,(256,240),M=.42*fr(n_,roll=s*10),R=2,tri=50,curl=-.9)
        q=P[1]*.55+P[2]*.45;n_=nzv(np.cross(ax,V(-s,0,0)));leaf(a,S[2],PG[2],2,'fa'+n,q+V(s*.074,.01,0),(256,250),M=.46*fr(V(s,.15,.1),roll=20*s),R=2,tri=50,curl=-.9)
        if n=='L':
            hand(a,SK,[(3,20),(50,20),(100,20)],[18]*3,s,n,(AR['L'][2][0],AR['L'][2][1]+4,AR['L'][2][2]+.02),r=4.6,L=.18,w=.085)
            R.add('st',P[3]+V(0,-.10,.02),P[3]+V(0,-.36,.02),'haL')
            for i in range(3):leaf(a,S[i],PG[i],2,'st',P[3]+V(.01+.012*i,-.10,.02+.02*i),(256,192),M=.62*fr(V(1,.1,.4-.3*i),roll=(-8,5,14)[i]),R=2,tri=60,curl=-.2)
        else:   # 빨간 색연필
            h=P[3];d=nzv(V(0,-.35,1));fist(a,SK,h,d,'haR',s,r=.042,f=5.);pipe(a,RD,[h-d*.17,h-d*.16,h+d*.26,h+d*.265],[1,6.4,6.4,6.2],'haR',n=6,m=6);pipe(a,WD,[h+d*.262,h+d*.33],[6.2,2.6],'haR',n=4,m=8);pipe(a,RI,[h+d*.325,h+d*.375],[2.8,.3],'haR',n=3,m=6);loop(a,IR,h-d*.13,d,.034,.034,2.6,'haR',n=10,m=5)
        limb(a,LE,LG,(9,8,8,8,7),n,m=8);shoe(a,LE,LG[n][2][0]*s,LG[n][2][2],'ft'+n,L=.22,w=10,sole=DK)
    X=swing({},H,w_=7,d=18);X['Idle']['um']=wv(1.6,.1,2.8);X['Walk']['um']=wv(3.5,.1,1.1);X['Attack']['um']=[(0,0),(.40,(-6,0,0)),(.54,(10,0,0)),(.74,(-4,0,0)),(1.,0)];X['Idle']['st']=wv(5,.2,2.8);X['Walk']['st']=wv(11,.2,1.1);X['Death']['um']=[(0,0),(.5,(-8,0,0)),(.88,(14,0,10)),(1.6,(12,0,12))];X['Attack']['uaL']=[(0,0),(.40,(64,0,0)),(.50,(8,0,0)),(1.,0)]
    return a,R,G,dict(X=X,step=.13,WT=1.1,toe=9,lift=.06,aw=10,sway=1.5,back=.15,lunge=.26,windarm=(44,-86,-6),hitarm=(-82,-6,0),off=(12,-26),GAIN=1.60,CR=.05,CON=1.05,SAT=1.05,fall=74,drop=.58,drop2=.34)
D3={'trooper':trooper,'proofs':proofs}
if __name__=='__main__':go(D3)
