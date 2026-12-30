"""감정의 탑 몹 고쳐 짓기(R3454 심사 뒤): 옆에서도 얼굴·입·두건이 읽히게 몸을 통째로 입체로 짓는다. python emo6.py <이름> <나갈 자리>"""
import emo3
from emo3 import *
from home1 import folds,gown,rag
def grid(a,T,G,b,rep=2,inn=None,off=.008,wts=None,size=(256,128)):
    """n×m 점판(둘레로 닫힘)을 양면으로. G[i,j]: i 뒤→앞, j 둘레(끝=처음). 바깥이 +"""
    n,m=G.shape[:2];du=np.gradient(G,axis=1);du[:,0]=du[:,-1]=(G[:,1]-G[:,-2])/2;NN=np.cross(np.gradient(G,axis=0),du);NN/=np.linalg.norm(NN,axis=2,keepdims=True)+1e-9;c=G[:,:-1].mean(1)[:,None];NN*=np.sign(((G-c)*NN).sum(2).mean()+1e-9)
    F=np.array([f for i in range(n-1) for j in range(m-1) for f in ((i*m+j,(i+1)*m+j,(i+1)*m+j+1),(i*m+j,(i+1)*m+j+1,i*m+j+1))]);P=G.reshape(-1,3);N=NN.reshape(-1,3);f0=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);F=F if (f0*N[F[:,0]]).sum()>0 else F[:,::-1]
    q=np.abs((np.arange(m)*rep*2/(m-1))%2-1)*.96+.02;UV=np.stack([np.repeat(np.linspace(.02,.98,n)[:,None],m,1),np.repeat(q[None],n,0)],2).reshape(-1,2);im=np.clip(cv2.resize(T[1].astype(np.float32),size),0,255).astype(np.uint8);W=wts or b;a.add(P,N,F,a.tex(im),UV,W)
    if inn is not None:a.add(P-N*off,-N,F[:,::-1],a.tex(np.clip(cv2.resize(inn[1].astype(np.float32),(32,32)),0,255).astype(np.uint8)),UV,W)
def hood(a,T,c,M,b,w=.15,h=.17,L=.26,tip=.10,pt=.35,vis=.07,inn=None,n=13,m=37,fo=.03,pl=9,low=.25,rep=3):
    """두건: 뒤 꼭지에서 앞 테까지. tip 뒤 꼭지 높이, pt 위 끝 뾰족함, vis 위쪽 테가 앞으로 나온 만큼"""
    G=np.zeros((n,m,3));t=np.linspace(0,2*np.pi,m);C,S=np.cos(t),np.sin(t)
    for i in range(n):
        u=i/(n-1);k=max(.02,(1-(1-u)**2.1)**.55)*(1-.05*u**4);k=k*(1+fo*np.cos(pl*t+2*u)*u);y=h*k*C*np.where(C>0,1+pt*np.abs(C)**5*u,1.);x=w*k*S*np.where(C<0,1-low*C*C,1.);G[i]=np.stack([x,y+tip*(1-u)**1.6,-L*(1-u)+vis*C*u**2.5],1)
    G=np.asarray(c)+G@M.T;grid(a,T,G,b,rep=rep,inn=inn);R_=G[-1];return [R_[int(j)] for j in np.linspace(0,m-1,19)]
def surf(a,y,g,b0=0,tol=.05):
    """지금까지 지은 살갗에서 높이 y(m)·각 g(도) 쪽 가장 바깥 점과 바깥 방향"""
    Q=np.vstack(a.P[b0:]);r=np.radians(g);d=V(np.sin(r),0,np.cos(r));s=V(np.cos(r),0,-np.sin(r));k=np.abs(Q[:,1]-y)<tol;Q=Q[k];c=V((Q[:,0].min()+Q[:,0].max())/2,y,(Q[:,2].min()+Q[:,2].max())/2);q=Q-c;i=int(np.argmax(q@d-1.5*np.abs(q@s)));return c+d*float(q[i]@d),d
def dish(a,T,p,M,rx_,ry_,b,dep=.05,z0=.006,m=20):
    """안으로 우묵한 타원"""
    P=[];F=[]
    for e in (0,.45,.8,1.):P+=[p+M@V(rx_*e*np.cos(t),ry_*e*np.sin(t),z0-dep*(1-e*e)) for t in np.linspace(0,2*np.pi,m,endpoint=False)]
    for i in range(3):
        for j in range(m):q=(j+1)%m;F+=[(i*m+j,(i+1)*m+j,(i+1)*m+q),(i*m+j,(i+1)*m+q,i*m+q)]
    P=np.array(P);F=np.array(F);f0=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])@M[:,2];F=F if f0.sum()>0 else F[:,::-1];a.add(P,np.tile(M[:,2],(len(P),1)),F,a.tex(np.clip(cv2.resize(T[1].astype(np.float32),(32,32)),0,255).astype(np.uint8)),np.tile(V(.5,.5)[:2] if 0 else np.array([.5,.5]),(len(P),1)),b)
def mouth(a,LP,DK,TT,p,n_,b,rx_,ry_,roll=0.,k=6,seed=0,k0=0):
    """벌린 입: 두툼한 입술, 깊은 속, 위아래 이"""
    M=fr(n_,roll=roll);q=lambda x,y,z:p+M@V(x,y,z)
    for i in range(k0):   # 살갗을 입 모양으로 파고 둘레를 고른다
        l=(a.P[i]-p)@M;e=np.sqrt((l[:,0]/rx_)**2+(l[:,1]/ry_)**2);near=(np.abs(l[:,2])<.16)&(e<1.7);t=np.clip((e-1.05)/.65,0,1);z=np.where(e<1.05,-.055,0*l[:,2]);l2=l.copy();l2[:,2]=np.where(near,z*(1-t)+l[:,2]*t,l[:,2]);a.P[i]=p+l2@M.T
    dish(a,DK,p,M,rx_*1.02,ry_*1.02,b)
    L_=[q(rx_*np.cos(t)*(1.04-.04*np.sin(3*t+seed)),ry_*np.sin(t)*(1+.06*np.sin(2*t+seed*2)),.012+.006*abs(np.sin(t))) for t in np.linspace(0,2*np.pi,19)];pipe(a,LP,L_,[2.0+2.4*abs(np.sin(t))**1.5 for t in np.linspace(0,2*np.pi,19)],b,n=22,m=6)
    for s in (1,-1):
        for j in range(k):
            t=np.radians(-50+100*j/(k-1))*.92;x=rx_*np.sin(t)*.86;y=s*ry_*np.cos(t)*.80;pipe(a,TT,[q(x,y+s*.012,.012),q(x,y-s*ry_*.10,.017),q(x*.98,y-s*ry_*.24,.012)],[rx_*KG*.135,rx_*KG*.125,rx_*KG*.05],b,n=4,m=5)
def pit(a,k0,k1,p,n_,rx_,ry_,roll,T,b,dep=.05,seed=0,w1=.10,w2=.07,lip=None,lr=(2.6,1.8),m=22,wide=.55,out=.0,cl=.16):
    """살갗을 제 굴곡대로 파고 속을 채운 구멍. lip 을 주면 살과 이어진 입술 둔덕. (행렬, 테 높이, 모양) 을 돌려준다"""
    M=fr(n_,roll=roll);A=(np.vstack(a.P[k0:k1])-p)@M;A=A[np.abs(A[:,2])<cl]
    def hf(x,y):d=((A[:,0]-x)**2+(A[:,1]-y)**2);j=np.argsort(d)[:7];u=1/(d[j]+1e-5);return float((A[j,2]*u).sum()/u.sum())
    g=lambda t:1+w1*np.sin(2*t+seed*1.7)+w2*np.sin(3*t+seed*2.3);ts=np.linspace(0,2*np.pi,m,endpoint=False);rim=[(rx_*g(t)*np.cos(t),ry_*g(t)*np.sin(t)) for t in ts];hz=np.array([hf(x*1.12,y*1.12) for x,y in rim]);hz=(np.roll(hz,1)+hz*2+np.roll(hz,-1))/4
    for i in range(k0,k1):
        l=(a.P[i]-p)@M;t=np.arctan2(l[:,1]/ry_,l[:,0]/rx_);e=np.sqrt((l[:,0]/rx_)**2+(l[:,1]/ry_)**2)/g(t);near=(np.abs(l[:,2])<cl)&(e<1.06);l2=l.copy();h0=np.interp(np.mod(t,2*np.pi),np.r_[ts,2*np.pi],np.r_[hz,hz[:1]]);l2[:,2]=np.where(near,np.minimum(l[:,2],h0*np.clip(e,0,1)**2-dep*1.35),l[:,2]);a.P[i]=p+l2@M.T
    P=[];F=[]
    for e in (0,.45,.8,1.03):P+=[p+M@V(x*e,y*e,(z+.004)*e*e-dep*(1-e*e)) for (x,y),z in zip(rim,hz)]
    for i in range(3):
        for j in range(m):q=(j+1)%m;F+=[(i*m+j,(i+1)*m+j,(i+1)*m+q),(i*m+j,(i+1)*m+q,i*m+q)]
    P=np.array(P);F=np.array(F);f0=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])@M[:,2];F=F if f0.sum()>0 else F[:,::-1];a.add(P,np.tile(M[:,2],(len(P),1)),F,a.tex(np.clip(cv2.resize(T[1].astype(np.float32),(32,32)),0,255).astype(np.uint8)),np.tile(np.array([.5,.5]),(len(P),1)),b)
    if lip is not None:L_=[p+M@V(x*1.05,y*1.05,z+out) for (x,y),z in zip(rim,hz)];pipe(a,lip,L_+L_[:1],[lr[1]+(lr[0]-lr[1])*abs(np.sin(t)) for t in [*ts,0]],b,n=26,m=7,fl=wide)
    return M,hz,rim
def maw(a,LP,DK,TT,p,n_,b,rx_,ry_,roll,k,seed,k0):
    M,hz,rim=pit(a,0,k0,p,n_,rx_,ry_,roll,DK,b,dep=.06,seed=seed,lip=LP,lr=(8.5,5.),out=-.026,wide=.8);m=len(rim)
    for s in (1,-1):
        for j in range(k):
            t=np.pi/2*s+np.radians(-54+108*j/(k-1));u=np.mod(t,2*np.pi)/(2*np.pi)*m;i=int(u)%m;f=u-int(u);x,y=np.array(rim[i])*(1-f)+np.array(rim[(i+1)%m])*f;z=hz[i]*(1-f)+hz[(i+1)%m]*f-.014;d=nzv(V(-x*.35,-y,0));L_=min(rx_,ry_)*(.52+.16*np.sin(j*2.1+seed));q=V(x*.95,y*.95,z);w_=min(rx_,ry_)*KG*.17;pipe(a,TT,[p+M@(q-d*.006),p+M@(q+d*L_*.5+V(0,0,.004)),p+M@(q+d*L_-V(0,0,.006))],[w_,w_*.85,.3],b,n=4,m=5)
INK=fab((14,13,16),1)
# ── 1. 젖은 배달 영수증의 잔영: 앞으로 굽은 유령, 처진 두건 속의 우는 얼굴, 길게 끌리는 영수증 꼬리
def receipt():
    a=Asm();a.op=1;R=Rig();X={};w=rig(R,400,330,236,170,(-.10,-.02,.12,.24));RC=[receiptT(i,c=c) for i,c in ((1,(208,202,190)),(4,(184,178,168)),(7,(220,214,204)))];CL=folds((176,170,160),3,7,.30);FC=fab((196,188,178),5,a=.10);DK=fab((26,28,32),2);BLK=fab((30,27,28),3);SC=mean(mat(dart('tm01f'),260,258,281,296,2,1),118,.3)
    f=shell(a,CL,[222,240,268,300,336,372,404,430],[.07,.155,.195,.175,.145,.105,.065,.02],[.06,.12,.16,.15,.125,.09,.055,.018],[.13,.09,.05,.0,-.05,-.10,-.15,-.19],w,n=20,m=18);S=[sheet((None,p[1])) for p in RC]
    PG=[[(206,190),(306,186),(312,280),(296,322),(280,300),(262,346),(240,306),(222,330),(200,276)],[(212,188),(300,192),(306,270),(318,318),(284,306),(262,330),(236,302),(206,326)],[(204,192),(302,188),(300,290),(270,352),(248,300),(218,318)]];pc=lambda i,r=0:(S[i%3],PG[i%3],(256,194),r);H=[]
    for y,gs,k,tag,on in ((366,(-120,-60,0,60,120,180),.50,'d','hips'),(330,(-150,-95,-40,40,95,150),.60,'c','hips'),(292,(-165,-118,-72,-28,28,72,118,165),.60,'b','chest'),(256,(-172,-128,-86,-44,44,86,128,172),.56,'a','chest')):H+=hem(a,R,f,[pc(0,14),pc(1,-8),pc(2,6)],y,gs,k,on=on,tag=tag,ln=.26,curl=-.7,tri=90,lean=.10,sp=.22,T_=2.4)
    # 두건과 얼굴
    c=V(0,Y(204),.235);Mh=rx(16);Q=lambda x,y,z:c+Mh@V(x,y,z);rod(a,CL,[(0,244,.10),(0,220,.17)],[15,14],'head',n=5,m=11);RM=hood(a,RC[2],Q(0,.0,.075),Mh,'head',w=.150,h=.175,L=.285,tip=.03,pt=.32,vis=.085,inn=BLK,fo=.035,pl=7,rep=2);pipe(a,FC,RM,3.4,'head',n=30,m=6)
    for i,(g,y,r_) in enumerate(((-70,.05,30),(70,.05,-30),(-110,-.02,10),(110,-.02,-10),(180,.02,0),(-150,.10,0),(150,.10,0))):t=np.radians(g);n_=Mh@nzv(V(np.sin(t),.35,np.cos(t)*.6-.15));poly(a,S[i%3],PG[i%3],Q(np.sin(t)*.146,y+.045,-.06+np.cos(t)*.13),n_,'head',k=.42,T=2.2,piv=(256,194),roll=r_,curl=-1.2,tri=60)
    pipe(a,FC,[Q(0,.105,.045),Q(0,.07,.082),Q(0,.0,.105),Q(0,-.075,.112),Q(0,-.135,.100),Q(0,-.150,.095)],[11,18.5,20,16,9,1],'head',n=16,m=16,fl=.80)
    for s in (1,-1):pipe(a,BLK,[Q(s*.022,.040,.176),Q(s*.052,.022,.166),Q(s*.080,-.012,.132)],[2.6,6.2,2.2],'head',n=9,m=8,fl=.6);pipe(a,BLK,[Q(s*.052,.005,.170),Q(s*.050,-.05,.172),Q(s*.040,-.10,.158)],[3.0,2.0,.5],'head',n=8,m=5);pipe(a,FC,[Q(s*.018,.062,.160),Q(s*.056,.052,.156),Q(s*.092,.012,.118)],[2.4,3.8,1.6],'head',n=8,m=6)
    pipe(a,FC,[Q(0,.045,.168),Q(0,-.01,.196),Q(0,-.028,.188)],[2.6,3.6,1.5],'head',n=6,m=6);pipe(a,BLK,[Q(-.030,-.078,.180),Q(0,-.070,.190),Q(.030,-.078,.180)],[1.2,2.8,1.2],'head',n=7,m=5)
    # 가슴의 젖은 전화기
    x,d,z=f(272);p=V(.0,Y(272),z+d*1.24);Mp=rx(12)@rz(-4);box(a,DK,p,(.066,.112,.014),'chest',M=Mp);box(a,SC,p+Mp@V(0,.004,.0125),(.055,.092,.004),'chest',M=Mp)
    for s,n in ((1,'L'),(-1,'R')):
        P=armb(a,R,[(s*.17,Y(256),.09),(s*.29,Y(304),.10),(s*.235,Y(312),.30),(s*.20,Y(302),.42)],[15,14,12,12.5,12],CL,CL,n,m=11);ball(a,CL,P[0],.082,'ua'+n,n=7,m=11)
        for i,(t,b,g_) in enumerate(((.05,'ua',.1),(.45,'ua',.5),(.85,'ua',.3),(.25,'fa',.5),(.7,'fa',.4))):u,v=(P[0],P[1]) if b=='ua' else (P[1],P[2]);poly(a,S[i%3],PG[i%3],u*(1-t)+v*t+V(s*.05,.035,.01),nzv(V(s,.35,g_-.2)),b+n,k=.44,T=2.2,piv=(256,194),roll=s*(-14+12*i),curl=-1.1,tri=64)
        for i in range(4):o=(i-1.5);X=sway(X,ribbon(a,R,RC[i%3],[P[2]+V(o*.02,.02,-.03),P[2]+V(o*.036,.03,.08),P[2]+V(o*.046,-.03,.17),P[2]+V(o*.05,-.15-.03*(i%2),.17)],[.022,.024,.022,.006],'rb%s%d'%(n,i),'ha'+n,N=2,n=9,side=(1,0,.1),tw=12*o),6,9)
    # 꼬리: 넓은 영수증 두 가닥이 뒤로 길게 끌린다
    TL=ribbon(a,R,RC[2],[V(0,Y(372),-.08),V(.03,Y(408),-.20),V(-.05,Y(440),-.38),V(.04,Y(466),-.58),V(.12,Y(474),-.76),V(.04,Y(456),-.92)],[.095,.10,.09,.075,.055,.008],'t','hips',N=6,n=34,side=(1,.15,0),tw=40);T2=ribbon(a,R,RC[1],[V(-.03,Y(380),-.06),V(-.10,Y(420),-.12),V(-.02,Y(454),-.26),V(-.14,Y(474),-.44),V(-.22,Y(470),-.62)],[.07,.075,.065,.05,.008],'v','hips',N=5,n=28,side=(.8,.1,.5),tw=-50)
    whip(X,TL,10,6,1);sway(X,TL,4.5,9,d=(-10,0,6));sway(X,T2,4.5,9,d=(-8,0,-6));X=swing(X,[(b,g) for b,g in H],i_=3,w_=8,d=18,WT=1.1)
    for n,s in (('L',1),('R',-1)):reach(X,n,((26,0,s*10),(-40,0,0),(0,0,0)),((-54,0,0),(26,0,0),(-10,0,0)));X['Idle']['ua'+n]=wv(4,.1,2.8);X['Walk']['ua'+n]=wv(7,.2,1.1)
    return a,R,dict(X=X,GAIN=1.40,SAT=1.05,CON=1.06,CR=-.02,lean=12,ddrop=.2,dfall=66,lunge=.34,fy=.14)
# ── 7. 무너지는 복도의 질주자: 앞으로 크게 기울인 살덩이 상체, 떨어진 턱, 뜯겨 나온 복도 바닥
def sprinter():
    F,S=dart('tm07f'),dart('tm07s');a=Asm();a.op=1;R=Rig();X={};w=rig(R,384,316,250,206,(-.20,-.06,.24,.40));MU=mix(folds((98,94,90),4,13,.22),(92,88,84),.15);M2=fab((96,94,92),4,a=.16,s=(3,12),grain=.08);SK=fab((116,113,110),4,a=.12);DK=fab((12,11,12),2);TI=mean((None,F[1][380:420,190:246]),112,.26);CN=fab((116,114,110),6,a=.14);GR=fab((44,82,50),7,a=.2);TN=fab((74,72,70),8,a=.2,s=(3,14));TE=fab((170,164,150),3)
    f=shell(a,MU,[232,244,264,288,316,346,372,388],[.07,.17,.235,.225,.175,.150,.175,.23],[.07,.13,.165,.165,.135,.12,.14,.19],[.26,.21,.15,.07,-.04,-.13,-.19,-.21],w,n=22,m=22)
    # 근육: 가슴판·등·배·옆구리
    at=lambda y,g,o=0.:(lambda x,d,z:V(np.sin(np.radians(g))*(x+o),Y(y),z+np.cos(np.radians(g))*(d+o)))(*f(y))
    for s in (1,-1):
        ball(a,MU,at(268,s*34,-.045),.115,'chest',ax=(s*.4,.2,1),sq=.62,n=8,m=13);ball(a,MU,at(262,s*140,-.055),.120,'chest',ax=(s*.5,.7,-1),sq=.6,n=8,m=13);[pipe(a,M2,[at(286+13*i,s*118,-.004),at(292+13*i,s*72,.004),at(302+13*i,s*30,-.004)],[2,5.2,2],'chest' if i<2 else 'hips',n=8,m=6) for i in range(4)]
        [pipe(a,MU,[at(300+20*i,s*14,-.012),at(309+20*i,s*14,.004),at(318+20*i,s*14,-.012)],[6,9,6],'chest' if i<1 else 'hips',n=6,m=8,fl=.7) for i in range(3)];[pipe(a,M2,[V(s*.03*k,Y(236),.30),V(s*(.06+.03*k),Y(248),.27),V(s*(.10+.05*k),Y(258),.22)],[5,6.4,3],'chest',n=7,m=7) for k in (.5,1.4,2.4)]
    [ball(a,M2,at(250+16*i,180,.0),.030,'chest' if i<4 else 'hips',ax=(0,.5,-1),sq=.8,n=5,m=8) for i in range(8)]
    # 바닥에 뿌리내린 힘줄
    for i in range(13):g=i*27.7;r=np.radians(g);L_=.30+.05*np.sin(i*2.1);pipe(a,TN if i%2 else MU,[at(340,g,-.03),at(368,g,.005),V(np.sin(r)*.25,Y(388)+.055,-.15+np.cos(r)*.24),V(np.sin(r)*L_*1.05,Y(388)+.036,-.10+np.cos(r)*L_*1.2)],[8,9.5,7,1.2],'hips',n=11,m=7)
    # 머리: 민머리와 떨어진 턱
    c=V(0,Y(214),.40);Mh=rx(10);Q=lambda x,y,z:c+Mh@V(x,y,z);pipe(a,MU,[V(0,Y(256),.20),V(0,Y(240),.29),V(0,Y(222),.36)],[20,16,14.5],'head',n=8,m=13)
    ball(a,SK,Q(0,.040,-.015),.138,'head',ax=(0,.30,-1),sq=1.13,n=12,m=18,fl=1.08);pipe(a,SK,[Q(0,.055,.085),Q(0,.015,.122),Q(0,-.028,.132),Q(0,-.050,.122)],[19,17.5,14,9],'head',n=10,m=15,fl=.62)
    for s in (1,-1):
        pipe(a,SK,[Q(s*.012,.030,.158),Q(s*.055,.036,.142),Q(s*.100,.012,.080)],[3,5,2.4],'head',n=8,m=7);ball(a,DK,Q(s*.050,.004,.139),.023,'head',ax=(s*.6,0,1),sq=.45,n=5,m=9);pipe(a,SK,[Q(s*.105,.0,.055),Q(s*.090,-.028,.100),Q(s*.050,-.042,.140)],[4,5.4,3],'head',n=8,m=7)
        pipe(a,SK,[Q(s*.108,-.012,.018),Q(s*.106,-.090,.030),Q(s*.086,-.150,.070),Q(s*.045,-.180,.112),Q(0,-.188,.124)],[6.5,8,7.6,7.2,7.4],'head',n=15,m=9);[pipe(a,TN,[Q(s*(.100-.02*k),-.020,.055+.035*k),Q(s*(.094-.02*k),-.085,.056+.035*k),Q(s*(.084-.018*k),-.145,.072+.026*k)],[3.2,1.9,3],'head',n=8,m=5) for k in range(3)]
    ball(a,DK,Q(0,-.095,.038),.088,'head',ax=(0,1,0),sq=1.0,n=8,m=13,fl=.95);[box(a,TE,Q(.0+.019*i,-.058,.146-.7*(.019*i)**2*8),(.0075,.013,.006),'head',M=Mh,j=.15,seed=i+5) for i in range(-2,3)];[box(a,TE,Q(.0+.019*i,-.160,.128-.7*(.019*i)**2*8),(.0075,.012,.006),'head',M=Mh,j=.15,seed=i+15) for i in range(-2,3)]
    for s,n,pp in ((1,'L',[(.27,Y(262),.16),(.40,Y(318),.14),(.32,Y(322),.46),(.29,Y(306),.58)]),(-1,'R',[(-.27,Y(262),.14),(-.46,Y(268),-.16),(-.52,Y(340),-.16),(-.53,Y(362),-.14)])):
        P=armb(a,R,pp,[17,16,11.5,13.5,8],MU,MU,n,m=13);ball(a,MU,P[0]+V(0,.008,0),.118,'ua'+n,n=9,m=14);ball(a,SK,P[1],.058,'fa'+n,n=5,m=9);ax=nzv(P[1]-P[0]);sd=nzv(np.cross(ax,V(0,0,1)));ball(a,MU,P[0]*.5+P[1]*.5+sd*.030,.066,'ua'+n,ax=ax,sq=1.6,n=7,m=10);ball(a,MU,P[0]*.45+P[1]*.55-sd*.030,.060,'ua'+n,ax=ax,sq=1.6,n=7,m=10);a2=nzv(P[2]-P[1]);[pipe(a,M2,[P[1]*(1-t)+P[2]*t+V(np.cos(k)*.05*(1.1-t),0,np.sin(k)*.05*(1.1-t)) for t in (.08,.4,.8)],[3,4.4,1.4],'fa'+n,n=7,m=6) for k in (0,2.1,4.2)]
        claw(a,SK,P[2],nzv(P[3]-P[2]),(-s,0,.2) if s>0 else (0,-.2,1),'ha'+n,L=.18,r=5.2,w=.11,sp=.55,curl=.7,thumb=s)
    # 복도 바닥 조각
    for i,(x,z,wx,wz,dy) in enumerate(((0,-.08,.30,.34,0),(-.33,-.04,.10,.25,-.012),(.33,-.10,.10,.27,-.010),(-.04,.33,.24,.10,-.014),(.05,-.51,.25,.10,-.016),(-.28,-.37,.10,.10,-.02),(.27,.23,.09,.09,-.02))):box(a,TI,V(x,Y(392)+dy,z),(wx,.030,wz),'hips',M=ry(3*(-1)**i)@rz(1.5*(-1)**i),j=.10,seed=i+3)
    for i in range(14):g=i*2.4;r=.10+.022*i;box(a,CN,V(np.cos(g)*r,Y(408)-.03-.10*(1-r/.45)*(1+.3*np.sin(i)),np.sin(g)*r-.10),(.115,.075,.10),'hips',M=ry(50*i)@rx(12*np.sin(i*3.)),j=.32,seed=i)
    for z in (-.52,-.3,-.08,.14,.34):box(a,GR,V(.20,Y(392)+.026,z),(.055,.012,.105),'hips',j=.06,seed=int(z*50)+40)
    for i,(x,y,z,s) in enumerate(((-.1,466,-.4,.045),(.06,478,-.28,.03),(-.2,458,-.22,.028),(.16,462,.0,.03),(-.02,484,-.08,.022))):bn='r%d'%i;R.add(bn,V(x,Y(y),z),V(x,Y(y)+.05,z),'hips');box(a,CN,V(x,Y(y),z),(s,s*.7,s*.8),bn,M=rz(34*i)@ry(40*i),j=.4,seed=i);X.setdefault('Idle',{})[bn+'.t']=[(0,0),(1.4,(0,.03*(-1)**i,0)),(2.8,0)]
    X.setdefault('Walk',{}).update(uaL=wv(30,.0,1.1),uaR=wv(34,.5,1.1),faL=wv(14,.1,1.1),faR=wv(14,.6,1.1));X['Idle'].update(uaL=wv(3,.0,2.8),uaR=wv(3,.4,2.8));reach(X,'R',((14,0,-10),(-10,0,0),(0,0,0)),((-128,10,34),(44,0,0),(-10,0,0)));reach(X,'L',((-16,0,0),(0,0,0),(0,0,0)),((60,0,14),(-10,0,0),(0,0,0)));X['Death']={'uaL':[(0,0),(.5,(-30,0,0)),(.9,(-50,0,20)),(1.6,(-50,0,20))],'uaR':[(0,0),(.5,(-40,0,0)),(.9,(-90,0,-26)),(1.6,(-90,0,-26))],'chest':[(0,0),(.5,(10,0,0)),(.9,(36,0,0)),(1.6,(36,0,0))]}
    return a,R,dict(X=X,GAIN=1.25,SAT=1.0,CON=1.05,lean=9,tw=26,dfall=44,ddrop=.02,droll=10,lunge=.36)
# ── 11. 빼앗긴 이능의 껍데기: 비늘로 덮인 빈 몸, 턱에서 배까지 갈라진 틈, 치켜든 두 손
def husk():
    F=dart('tm11f');a=Asm();a.op=1;R=Rig();X={};w=rig(R,420,350,290,240,(-.07,-.01,.04,.03));SC=fab((176,172,166),3,a=.10);SD=fab((128,124,120),5,a=.12);DK=fab((22,18,20),2);DR=fab((58,34,34),4,a=.2);SM=fab((128,126,130),4,a=.12)
    f=shell(a,SD,[284,300,322,352,390,424,452,474],[.065,.165,.19,.165,.145,.150,.115,.03],[.06,.115,.14,.13,.115,.115,.09,.025],[.04,.03,.015,-.005,-.04,-.08,-.12,-.16],w,n=20,m=20)
    PC=[(F,[(224,300),(250,296),(254,318),(236,334),(222,326)],(240,300),20),(F,[(226,344),(250,336),(252,360),(238,384),(226,376)],(240,340),14),(F,[(218,410),(246,392),(250,420),(238,452),(222,446)],(236,398),0),(F,[(286,412),(312,404),(318,440),(300,452),(288,440)],(300,406),0)];H=[]
    for y,gs,pc,k,tag,on in ((452,(-150,-100,-50,0,50,100,150,180),PC[2:],1.25,'g','hips'),(426,(-164,-124,-84,-46,46,84,124,164),PC[2:],1.35,'d','hips'),(394,(-176,-138,-100,-66,-38,38,66,100,138),PC[1:3],1.25,'c','hips'),(362,(-160,-122,-84,-46,46,84,122,160),PC[1:3],1.2,'b','hips'),(332,(-176,-140,-104,-68,-46,46,68,104,140),PC[:2],1.3,'a','chest'),(304,(-160,-120,-80,-50,50,80,120,160),PC[:2],1.3,'e','chest')):H+=hem(a,R,f,pc,y,gs,k,on=on,tag=tag,ln=.16,curl=-1.1,tri=72,lean=.24,sp=.14,T_=2.8)
    # 갈라진 틈: 살갗에 파인 검은 골과 뒤집힌 가장자리
    ys=np.linspace(296,436,12);zq=dict((y,surf(a,Y(y),0,0,.03)[0][2]) for y in [*ys,322,346,374,400]);cx=lambda y:.018*np.sin(y*.09);pt=lambda y,o=0.:V(cx(y),Y(y),zq[y]+o);hw=lambda y:np.interp(y,[296,310,370,436],[3,10,8,1.2]);pipe(a,DK,[pt(y,-.002) for y in ys],[hw(y) for y in ys],'chest',n=22,m=8,fl=.30,side=(1,0,0),wt=w)
    for s in (1,-1):pipe(a,SC,[pt(y,.004)+V(s*(hw(y)+1.6+1.4*(i%2))/KG,0,-.006) for i,y in enumerate(ys)],[1.4+2.4*(i%2) if 0<i<11 else 1. for i in range(12)],'chest',n=26,m=6,wt=w)
    [pipe(a,DR,[pt(y,.004)+V(-hw(y)*.8/KG,.008,-.004),pt(y,.006),pt(y,.004)+V(hw(y)*.8/KG,-.006,-.004)],[1.1,.7,1.1],'chest' if y<350 else 'hips',n=5,m=4) for y in (322,346,374,400)]
    # 머리: 하늘을 보는 갈라진 두개
    rod(a,SC,[(0,300,.03),(0,284,.045),(0,268,.05)],[13,10.5,11],'head',n=6,m=12);c=V(0,Y(246),.055);Mh=rx(-14);Q=lambda x,y,z:c+Mh@V(x,y,z);k0=len(a.P);pipe(a,SC,[Q(0,y,z) for y,z in ((-.128,.034),(-.118,.036),(-.085,.036),(-.040,.026),(.015,.012),(.070,.0),(.120,-.012),(.152,-.020),(.166,-.022))],[2,9.5,15,19.5,23.5,25,20.5,11,1],'head',n=34,m=38,fl=1.12);k1=len(a.P);A_=(np.vstack(a.P[k0:k1])-c)@Mh
    def face(x,y):d=(A_[:,0]-x)**2+(A_[:,1]-y)**2+(A_[:,2]<0)*9;q=A_[np.argsort(d)[:4]].mean(0);n=nzv(V(q[0]*1.25,(q[1]-.03)*.6,q[2]));return Q(x,y,q[2]),Mh@n
    for s in (1,-1):p,n=face(s*.052,.022);pit(a,k0,k1,p,n,.031,.036,-s*12,DK,'head',dep=.045,seed=s*2+3,w1=.10,w2=.05,cl=.07);p,n=face(s*.012,-.030);pit(a,k0,k1,p,n,.0065,.013,s*14,DK,'head',dep=.012,w1=0,w2=0,m=12,cl=.05)
    p,n=face(0,-.080);pit(a,k0,k1,p,n,.017,.033,0,DK,'head',dep=.035,seed=5,w1=.08,w2=.10,cl=.07)
    for i,P_ in enumerate((((.0,.150),(.022,.115),(.006,.080),(.026,.052)),((-.040,.135),(-.062,.100),(-.050,.068)),((.066,.120),(.088,.085),(.080,.055)),((.030,-.010),(.046,-.045),(.040,-.075)))):pipe(a,DK,[face(*q)[0]+face(*q)[1]*.001 for q in P_],[.5]+[1.5]*(len(P_)-2)+[.4],'head',n=9,m=5,fl=.5)
    k_=[(PC[0][0],PC[0][1],PC[0][2])]
    for i,(g,y,r_) in enumerate(((180,.06,0),(140,.09,30),(-140,.09,-30),(100,.05,20),(-100,.05,-20),(160,.0,0),(-160,.0,0))):t=np.radians(g);poly(a,F,PC[0][1],Q(np.sin(t)*.122,y,-.022+np.cos(t)*.138),Mh@nzv(V(np.sin(t),.3,np.cos(t))),'head',k=1.25,T=2.4,piv=PC[0][2],roll=r_,curl=-1.4,tri=50)
    for s,n in ((1,'L'),(-1,'R')):
        P=armb(a,R,[(s*.19,Y(314),.03),(s*.33,Y(364),.07),(s*.32,Y(306),.24),(s*.31,Y(284),.28)],[13,11.5,9,9.5,6.6],SC,SC,n,m=11);ball(a,SC,P[0],.080,'ua'+n,n=7,m=11)
        for u,v,b in ((P[0],P[1],'ua'),(P[1],P[2],'fa')):
            for j in range(4):t=(j+.3)/4;d=nzv(v-u);o=nzv(V(s*.9,.0,-.3+.4*(j%2))-d*(V(s*.9,0,-.3)@d));poly(a,PC[1][0],PC[1][1],u*(1-t)+v*t+o*.050,o+V(0,.1,0),b+n,k=.95,T=2.6,piv=PC[1][2],roll=s*12*(j%2),curl=-1.3,tri=54)
        claw(a,SC,P[2],nzv(P[3]-P[2]),(-s*.2,.0,1),'ha'+n,L=.23,r=4.2,w=.085,sp=.9,curl=1.,thumb=-s,nail=SD);reach(X,n,((-24,0,s*20),(-20,0,0),(-20,0,0)),((8,-s*14,-s*4),(58,0,0),(40,0,0)));X.setdefault('Idle',{})['fa'+n]=wv(4,.1,2.8);X['Idle']['ha'+n]=wv(7,.3,2.8);X.setdefault('Walk',{})['ua'+n]=wv(9,.1+.4*(s>0),1.1);X.setdefault('Death',{})['ua'+n]=[(0,0),(.4,(-30,0,s*14)),(.86,(40,0,s*20)),(1.6,(40,0,s*20))]
    X=swing(X,[(b,g) for b,g in H],i_=2,w_=5,d=18,WT=1.1);return a,R,dict(X=X,GAIN=1.2,SAT=1.0,CON=1.06,CR=-.04,lean=11,ddrop=.24,dfall=82,lunge=.34)
# ── 9. 검은 빗물의 기록지: 뾰족한 두건 속의 어둠과 두 눈, 층층이 늘어진 기록지 망토, 접은 종이 소매
def pages():
    a=Asm();a.op=1;R=Rig();X={};w=rig(R,390,310,230,150,(-.05,-.01,.05,.10));WH=fab((255,250,235),2);PT=[paperT(s,c) for s,c in ((3,(222,204,170)),(8,(202,184,152)),(5,(232,216,184)))];S=[sheet((None,p[1])) for p in PT];CL=folds((196,178,146),4,9,.30);CD=folds((160,142,114),6,8,.34);EG=fab((176,158,128),3)
    f=shell(a,CD,[214,232,258,300,340,380],[.07,.14,.185,.225,.255,.27],[.06,.11,.145,.18,.205,.215],[.06,.04,.02,.0,-.03,-.05],w,n=16,m=20);H=gown(a,R,CD,[330,360,400,436,468],[.245,.29,.335,.355,.34],[.195,.235,.275,.295,.285],[-.02,-.04,-.07,-.10,-.13],'sk',jag=.16,pl=11,am=.07)
    PG=[[(212,190),(302,190),(312,300),(318,392),(292,350),(272,420),(252,362),(232,404),(204,360),(206,290)],[(208,192),(300,188),(316,310),(300,398),(276,356),(258,436),(236,366),(210,388),(202,300)],[(214,188),(306,192),(308,290),(326,372),(290,366),(262,404),(244,350),(214,420),(200,310)]];pc=lambda i,r=0:(S[i%3],PG[i%3],(256,196),r)
    for y,gs,k,tag,on in ((366,(-164,-127,-90,-54,-18,18,54,90,127,164),.69,'d','hips'),(318,(-180,-145,-106,-73,-37,0,35,72,108,145),.68,'c','hips'),(270,(-161,-123,-85,-51,-17,16,50,86,124,162),.62,'b','chest'),(232,(-172,-130,-88,-46,46,88,130,172),.54,'a','chest')):H+=hem(a,R,f,[pc(0,8),pc(1,-6),pc(2,3)],y,gs,k,on=on,tag=tag,ln=.34,curl=-.5,tri=110,lean=.16,sp=.24,T_=2.4)
    c=V(0,Y(196),.09);Mh=rx(6);Q=lambda x,y,z:c+Mh@V(x,y,z);RM=hood(a,CL,Q(0,.0,.11),Mh,'head',w=.150,h=.185,L=.33,tip=.20,pt=.62,vis=.075,inn=INK,fo=.03,pl=7,low=.35);pipe(a,EG,RM,3.2,'head',n=34,m=6);pipe(a,INK,[Q(0,-.15,.010),Q(0,-.10,.015),Q(0,.0,.020),Q(0,.11,.015),Q(0,.20,.015)],[10,20,25,19,4],'head',n=12,m=16,fl=.5)
    for s in (1,-1):ball(a,WH,Q(s*.044,.018,.088),.0135,'head',ax=(s*.5,0,1),n=5,m=8)
    for i,(g,y,r_) in enumerate(((95,-.03,-16),(-95,-.03,16),(150,.02,0),(-150,.02,0),(180,-.08,0),(60,-.10,-20),(-60,-.10,20))):t=np.radians(g);poly(a,S[i%3],PG[i%3],Q(np.sin(t)*.150,y,-.02+np.cos(t)*.15),Mh@nzv(V(np.sin(t),.25,np.cos(t)*.9)),'head',k=.44,T=2.2,piv=(256,196),roll=r_,curl=-1.,tri=70)
    # 접은 종이 소매: 어깨에서 끊김 없이 이어지고 끝은 뾰족한 종이 손가락
    for s,n in ((1,'L'),(-1,'R')):
        P=armb(a,R,[(s*.15,Y(246),.05),(s*.28,Y(306),.06),(s*.25,Y(330),.24),(s*.23,Y(334),.36)],[14,14,12,14,19],CL,CL,n,m=13);ball(a,CL,P[0],.085,'ua'+n,n=8,m=12);ax=nzv(P[2]-P[1]);pipe(a,INK,[P[2]-ax*.02,P[2]+ax*.004],[17,17],'fa'+n,n=3,m=13)
        for i,(t,b) in enumerate(((.1,'ua'),(.55,'ua'),(.1,'fa'),(.55,'fa'))):u,v=(P[0],P[1]) if b=='ua' else (P[1],P[2]);poly(a,S[i%3],PG[i%3],u*(1-t)+v*t+V(s*.05,.045,.0),nzv(V(s,.35,.1)),b+n,k=.44,T=2.2,piv=(256,196),roll=s*(8-20*(b=='fa')),curl=-.9,tri=64)
        for j in range(4):o=(j-1.5)/1.5;e=nzv(ax+V(o*.30,-.05-.12*abs(o),0));q=P[2]+V(o*.045,.0,0);pipe(a,(CL,EG)[j%2],[q-ax*.04,q+e*.08,q+e*.17+V(0,-.02,0),q+e*.27+V(0,-.06,0)],[5,8.5,6,.4],'ha'+n,n=10,m=6,fl=.35,side=(1,0,0))
        reach(X,n,((34,0,s*20),(-46,0,0),(-10,0,0)),((-70,-s*10,s*2),(26,0,0),(10,0,0)));X.setdefault('Idle',{})['ua'+n]=wv(4,.2,2.8);X.setdefault('Walk',{})['ua'+n]=wv(8,.1,1.1);X.setdefault('Death',{})['ua'+n]=[(0,0),(.4,(-24,0,s*10)),(.86,(-60,0,s*16)),(1.6,(-60,0,s*16))]
    for i,(x,y,z) in enumerate(((.1,478,.02),(-.14,470,-.10),(.24,462,-.05),(-.26,474,-.02))):bn='k%d'%i;R.add(bn,V(x,Y(y),z),V(x,Y(y)+.05,z),'hips');pipe(a,INK,[V(x,Y(y)+.035,z),V(x,Y(y)+.012,z),V(x,Y(y)-.004,z),V(x,Y(y)-.013,z)],[.4,2.0,2.9,1.2],bn,n=6,m=7);X['Idle'][bn+'.t']=[(0,(0,.05,0)),(2.8*.98,(0,-.07,0)),(2.8,(0,.05,0))]
    X=swing(X,[(b,g) for b,g in H],i_=3,w_=7,d=18,WT=1.1);return a,R,dict(X=X,GAIN=1.55,SAT=1.05,CON=1.04,lean=11,ddrop=.30,dfall=80,lunge=.36,fy=.125)
# ── 4. 구하지 못한 목소리: 둘레를 도는 입 아홉, 벽에서 나오는 손
def voices():
    F,B=dart('tm04f'),dart('tm04b');a=Asm();a.op=1;R=Rig();X={};w=rig(R,440,340,230,160);PL=fab((206,178,146),4,a=.09);DK=fab((24,15,14),2);BR=fab((150,128,104),6);LP=fab((198,168,136),5,a=.20,s=(5,4));TT=fab((214,200,170),3,a=.06)
    vol(a,F,ALL,50,'c',0,B,(155,150,358,482),R=44,tri=2600,w=w,zf=lambda q:float(np.interp(q[1],[.05,.35,.8,1.3,1.6],[.40,.80,1.12,1.24,.85]))*(1+.10*np.sin(q[1]*17+q[0]*9)),ends=[(B,(160,155,230,475)),(B,(270,155,345,475))]);k0=len(a.P)
    for i,(g,y,rx_,ry_,rr) in enumerate(((24,218,.130,.078,24),(-26,300,.122,.060,-10),(14,346,.054,.100,-12),(-14,412,.092,.046,24),(92,236,.062,.122,-10),(80,330,.112,.056,16),(-92,226,.108,.060,14),(-84,344,.056,.112,-14),(180,262,.122,.066,8))):
        p,n_=surf(a,Y(y),g);bn='m%d'%i;R.add(bn,p,p+V(0,.05,0),'head' if y<240 else 'chest' if y<350 else 'hips');maw(a,LP,DK,TT,p,n_,bn,rx_,ry_,rr,7,i,k0);j=.2*(i%4);X.setdefault('Idle',{})[bn+'.t']=[(0,0),(.9+j,tuple(n_*-.012)),(1.6+j,tuple(n_*.014)),(2.8,0)];X.setdefault('Attack',{})[bn+'.t']=[(0,0),(.40,tuple(n_*-.02)),(.50,tuple(n_*.035)),(.66,tuple(n_*.035)),(1.,0)]
    for n,s,P,nr in (('L',1,[(.27,Y(292),.08),(.34,Y(310),.24),(.31,Y(296),.38)],(-.3,-.3,-1)),('R',-1,[(-.24,Y(254),.10),(-.31,Y(256),.26),(-.27,Y(238),.40)],(.3,-.3,-1)),('L2',1,[(.14,Y(378),.05),(.19,Y(392),.22),(.16,Y(386),.33)],(-.2,.4,-1))):
        P=[V(*p) for p in P];R.add('ua'+n,P[0],P[1],'chest');R.add('fa'+n,P[1],P[2],'ua'+n);e=nzv(P[1]-P[0]);pipe(a,PL,[P[0]-e*.24,P[0],P[0]*.5+P[1]*.5,P[1]],[17,15,11.5,10.4],'ua'+n,n=9,m=11);pipe(a,PL,[P[1],P[1]*.5+P[2]*.5,P[2]],[10.6,10.4,8],'fa'+n,n=6,m=11);claw(a,PL,P[2],nzv(P[2]-P[1])+V(0,.35,0),nr,'fa'+n,L=.19 if n!='L2' else .15,r=5.4,w=.10,sp=.9,curl=.9,thumb=s)
        for g in range(7):t=g/7*2*np.pi;box(a,BR if g%2 else PL,P[0]*.75+P[1]*.25+V(np.cos(t)*.092,np.sin(t)*.092,-.02),(.034,.026,.018),'chest',M=rz(np.degrees(t)+90)@rx(24),j=.3,seed=g)
        k=.5 if n=='L2' else 1.;X.setdefault('Attack',{})['ua'+n+'.t']=[(0,0),(.12,(0,0,-.03)),(.40,(0,0,-.12)),(.50,(-s*.05*k,0,.18*k)),(.62,(-s*.05*k,0,.18*k)),(.80,(0,0,.05)),(1.,0)];X['Attack']['fa'+n]=[(0,0),(.40,(-22,0,0)),(.50,(16,0,0)),(.62,(16,0,0)),(1.,0)];X.setdefault('Idle',{})['fa'+n]=wv(6,.2*s,2.8);X.setdefault('Walk',{})['fa'+n]=wv(9,.2*s,1.1);X.setdefault('Death',{})['ua'+n]=[(0,0),(.5,(14,0,0)),(.9,(-26,0,0)),(1.6,(-26,0,0))]
    for i,(x,y,z,s) in enumerate(((.13,470,.05,.028),(-.12,462,.10,.034),(.03,482,-.10,.022),(-.20,440,-.06,.026),(.21,448,-.04,.024))):bn='r%d'%i;R.add(bn,V(x,Y(y),z),V(x,Y(y)+.05,z),'hips');box(a,BR,V(x,Y(y),z),(s,s*.8,s*.7),bn,M=rz(30*i)@ry(40*i),j=.4,seed=i);X['Idle'][bn+'.t']=[(0,0),(1.4,(0,.03*(-1)**i,0)),(2.8,0)]
    return a,R,dict(X=X,GAIN=1.40,SAT=1.05,lean=6,tw=12,dfall=80,ddrop=-.10,pit=(-14,16))
D2.update(receipt=receipt,sprinter=sprinter,husk=husk,pages=pages,voices=voices)
if __name__=='__main__':
    n=sys.argv[1]
    if n in D3:go(D3)
    else:makeF(D2[n],n,sys.argv[2])
