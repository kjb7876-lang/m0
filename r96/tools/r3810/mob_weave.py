"""기억절제 연결자(relief155): 가죽띠를 엮은 커다란 바구니를 등에 지고 떠다니는 사람. 두건 속은 비어 술만 늘어지고, 두 손으로 흰 등불을 받쳐 든다. 왼쪽의 열린 바구니를 뒤로 뺐다가 앞으로 덮어씌워 삼킨다. 다리 대신 땋은 밧줄 고리 둘이 늘어져 있다."""
from rope import *
import rope
from snake import Snake
from anim import *
from bake import field,finish,noise3
G=GP=None
BC=V(-.05,1.135,-.17);BR_=V(.420,.385,.345)      # 등 바구니
PC=V(.430,1.050,.075);PR=V(.255,.240,.265);PA=nz(V(.42,-.10,1.));PV=V(.300,1.130,-.080)   # 열린 바구니: 가운데, 반지름, 입이 향하는 쪽, 달린 자리
LN=V(-.010,1.040,.345);NC=6
CP=[V(.130,1.230,-.02),V(.215,1.375,-.13),V(.390,1.440,-.26),V(.500,1.330,-.30),PV+V(.055,.02,-.055)]
def skeleton():
    human(hip=.74,spine=.88,chest=1.02,neck=1.36,head=1.42,sx=.165,sy=1.245,sz=.03,el=(.255,1.030,.080),wr=(.120,1.010,.290),tx=.09,ty=.70,kn=(.10,.42,.0),an=(.10,.10,-.02),toe=.10)
    J['neck']=('chest',V(0,1.36,.06));J['head']=('neck',V(0,1.42,.10));J['ln']=('chest',LN.copy());J['pd']=('root',PV.copy())
    C=Snake.dense(CP);X=resample(C,NC)
    for i in range(NC+1):J[f'c{i}']=('root',X[i].copy())
    for s,k in (('L',1),('R',-1)):
        P=[V(k*.055,.690,.0),V(k*.120,.575,.005),V(k*.128,.440,.008),V(k*.122,.330,.005),V(k*.125,.215,.0),V(k*.128,.085,.0)];chain('lp'+s,'hips',P,K=70.,C=10.,g=.75,vmax=3.2,floor=.105)
    chain('fr','head',[(0,1.475,.235),(0,1.400,.250),(0,1.300,.250)],K=30.,C=4.5,g=1.,vmax=3.)
def resample(C,N):d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];x=np.linspace(0,d[-1],N+1);return np.stack([np.interp(x,d,C[:,k]) for k in range(3)],1)
def bones():
    j=lambda n:J[n][1];BS.clear();BS.update({'hips':(V(0,.62,0),V(0,.78,0),.11),'spine':(V(0,.84,0),V(0,.94,0),.13),'chest':(V(0,1.02,-.10),V(0,1.24,-.10),.30),'neck':(V(0,1.36,.03),V(0,1.40,.05),.12),'head':(V(0,1.44,.10),V(0,1.52,.12),.13)})
    for s in 'LR':BS.update({'ua'+s:(j('ua'+s),j('fa'+s),.06),'fa'+s:(j('fa'+s),j('ha'+s),.055),'ha'+s:(j('ha'+s)+nz(LN-j('ha'+s))*.01,j('ha'+s)*.55+LN*.45,.045)})
def ell(x,y,z,C,R):a,b,c=(x-C[0])/R[0],(y-C[1])/R[1],(z-C[2])/R[2];r=np.sqrt(a*a+b*b+c*c);return (r-1)*min(R)*.96,a,b,c
def weavef(ph,h,n,m,w):
    """엮은 띠: 두 비스듬한 가닥(위아래로 넘나듦)과 가로띠. 돌려줌: 겉면에서 솟은 두께(없으면 -1)"""
    A=ph*n/(2*np.pi)+h*m;Bq=ph*n/(2*np.pi)-h*m;fa,fb=np.abs(((A)%1)-.5)*2,np.abs(((Bq)%1)-.5)*2;ov=np.where((np.floor(A)+np.floor(Bq))%2==0,1.,-1.);k=np.cos(np.pi*fb)*0+ov
    ta=np.where(fa<w,.0125+.0055*k*(1-fb**2),-1.);tb=np.where(fb<w,.0125-.0055*k*(1-fa**2),-1.);return np.maximum(ta,tb)
def shape():
    global G,GP
    bones();LINES.clear();TREE.clear();r=np.random.default_rng(8);j=lambda n:J[n][1]
    G=g=Grid((-.56,.56,-.58),(.46,1.70,.50),.0078);b='base'
    # 등 바구니
    al_=(slice(None),)*3;X=g.P(al_);d,a_,b_,c_=ell(*X,BC,BR_);d=d+.0*a_;ph=np.arctan2(a_,c_);nk=.10*np.clip((X[1]-1.38)/.16,0,1)   # 위로 갈수록 두건 쪽으로 오므라든다
    T=weavef(ph+.12*np.sin(b_*3),b_*.62+.05*np.sin(ph*3),13,3.4,.60);T=np.where(np.abs(b_-.02-.05*np.sin(ph*2))<.055,.024,T);T=np.where(np.abs(b_-.50)<.045,.022,T);T=np.where(np.abs(b_+.50)<.045,.022,T);g.F['base']=np.minimum(d+.010,.12).astype(np.float32);g.F['strap']=np.clip(np.where(T>0,d-T,np.maximum(d,.0)+.012),-.2,.12).astype(np.float32)
    g.cone('hod',(-.01,1.40,-.17),(0,1.52,.02),.23,.150,.05)
    # 몸통과 아래로 꼬이며 가늘어지는 허리
    g.cone('tor',(0,1.24,.02),(0,1.00,.03),.150,.140,.05,(1.1,1,.95));g.cone('tor',(0,1.00,.03),(0,.80,.01),.140,.110,.04);g.cone('tor',(0,.80,.01),(0,.66,.0),.110,.082,.03)
    # 두건
    g.cone('hod',(0,1.440,.040),(0,1.545,.085),.158,.118,.05,(1.,1,1.05));g.cone('hod',(0,1.575,.04),(0,1.560,.175),.098,.074,.04,(1.,.95,1));g.cone('hod',(0,1.47,.17),(0,1.40,.205),.106,.092,.03,(.95,1.2,.8))
    op=lambda a_,b_,ra,rb,sm:g.cone('hod',a_,b_,ra,rb,sm,(.92,1.3,1.),None,True);op((0,1.505,.215),(0,1.385,.262),.066,.074,.010)
    for K_,A_,h_,n_,m_,w_,q_ in(('hod',np.arctan2(X[0],X[1]-1.43),X[2],9,4.6,.60,1.),('tor',np.arctan2(X[0],X[2]-.01),X[1],5,3.6,.62,1.1)):
        t_=weavef(A_,h_,n_,m_,w_)*q_
        if K_=='hod':t_=np.where((X[2]>.165)&(X[1]<1.60)&(np.abs(X[0])<.10),-1.,t_)
        dk=g.F[K_];g.F[b]=np.minimum(g.F[b],dk+.004);g.F['strap']=np.minimum(g.F['strap'],np.clip(np.where(t_>0,dk-t_,.03+np.maximum(dk,0)),-.2,.12)).astype(np.float32)
    for s,k in(('L',1),('R',-1)):
        g.cone(b,j('ua'+s)+V(-k*.02,.01,0),j('fa'+s),.078,.066,.03);g.cone(b,j('fa'+s),j('ha'+s),.066,.048,.025)
        h=j('ha'+s);u=nz(LN-h);g.cone('hand',h,h+u*.045,.036,.034,.015,(1,1.15,1))
        for q in range(4):y=.030-.021*q;P=[h+u*.040+V(0,y,.012),LN+V(k*.058,y-.004,.030),LN+V(k*.030,y-.006,.066),LN+V(k*.006,y-.008,.070)];g.tube('hand',P,[.0125,.0120,.0110,.0095],.004,m=3)
        g.tube('hand',[h+u*.03+V(0,.035,-.01),LN+V(k*.050,.055,.012),LN+V(k*.030,.066,.040)],[.0130,.0120,.0095],.004,m=3)
    # 몸을 감은 띠(납작한 관을 겉면에 눕힌다)
    i=0
    for s,k in(('L',1),('R',-1)):
        CA=path([j('ua'+s),j('fa'+s),j('ha'+s)],10)
        for q in range(8):   # 팔에 감은 띠 고리
            t0=.10+.115*q;P=[];x=t0*(len(CA)-1);k0=min(int(x),len(CA)-2);c=CA[k0]*(1-x+k0)+CA[k0+1]*(x-k0);T_,U_,S_=frames(CA,(0,1,0))
            for a in np.linspace(0,2*np.pi,15):dr=nz(U_[k0]*np.cos(a)+S_[k0]*np.sin(a));P.append(c+dr*(cast(g,[b],c,dr,.13)+.004)+T_[k0]*.014*np.sin(a+q))
            note(g.tube('wr',P,[.0155]*15,.003,m=2),.016,i);i+=1
    P=[]
    for a in np.linspace(-2.5,2.5,25):c=V(0,1.470,.210);dr=V(np.sin(a),np.cos(a),0);P.append(c+dr*V(.082,.128,0)+V(0,0,.040-.030*abs(a)/2.5-.018*(1-np.cos(a))))
    note(g.tube('wr',P,[.0125]*25,.006,m=3),.013,i);i+=1
    # 버클
    for a,y in ((-.9,1.14),(.95,1.14),(2.6,1.145)):
        dr=V(np.sin(a),0,np.cos(a));c=V(BC[0],y,BC[2]);p=c+dr*(cast(g,['strap'],c,dr,.6)+.003);X_=frame((0,1,0),dr);g.slab('metal',p,X_,(.034,.030,.008),.004);g.slab('metal',p+dr*.004,X_,(.020,.017,.02),.003,cut=True);g.slab('metal',p+dr*.002,X_,(.030,.0045,.007),.002)
    # 등불
    KL=1.35
    for y0,pr in ((-.092,[(0,.050),(.012,.054),(.024,.046),(.030,.040)]),(.052,[(0,.040),(.008,.052),(.018,.052),(.030,.034),(.040,.036),(.050,.022),(.058,.024),(.072,.008)])):g.lathe('metal',tuple(LN+V(0,y0*KL,0)),[(a_*KL,b_*KL) for a_,b_ in pr],.002)
    for a in np.linspace(0,2*np.pi,7)[:-1]:p=LN+V(np.sin(a)*.043*KL,0,np.cos(a)*.043*KL);g.cyl('metal',p+V(0,-.066*KL,0),p+V(0,.056*KL,0),.0068,None,.002,.001)
    g.lathe('glass',tuple(LN+V(0,-.066*KL,0)),[(0,.036*KL),(.05*KL,.040*KL),(.12*KL,.036*KL)],.002)
    g.F['bk']=np.minimum(g.F['strap'],g.F['base']);g.F['all']=np.min([g.F[k] for k in('bk','wr','hand','metal','glass')],0);g.F['bd']=np.minimum(g.F['bk'],g.F['wr'])
    def w(P):
        W=wbody(P,.03,skip=('haL','haR'));e=ell(P[:,0],P[:,1],P[:,2],BC,BR_)[0];t=np.clip((.075-e)/.055,0,1)*np.clip((1.47-P[:,1])/.10,0,1)*np.clip((.10-P[:,2])/.10,0,1);W=W*(1-t)[:,None];W[:,IX['chest']]+=t;return top4(W)
    part(g,['bd'],6250,w,'bd',1.15);part(g,['hand'],620,lambda P:one(P,'haL')*(P[:,0]>LN[0])[:,None]+one(P,'haR')*(P[:,0]<=LN[0])[:,None],'hand',.9);part(g,['metal'],760,lambda P:one(P,'ln')*(np.linalg.norm(P-LN,axis=1)<.16)[:,None]+one(P,'chest')*(np.linalg.norm(P-LN,axis=1)>=.16)[:,None],'metal',.9);part(g,['glass'],90,'ln','glass',.8)
    # 열린 바구니
    GP=p=Grid(tuple(PC-.34),tuple(PC+.34),.0068);F_=frame((0,1,.0),PA);X=p.P(al_);Q=[(X[0]-PC[0])*F_[0,k]+(X[1]-PC[1])*F_[1,k]+(X[2]-PC[2])*F_[2,k] for k in range(3)]
    d,a_,b_,c_=ell(Q[0],Q[1],Q[2],V(0,0,0),PR);cut=c_*PR[2]-.055;ph=np.arctan2(a_,b_);rr=np.sqrt(a_*a_+b_*b_);T=np.where(np.abs(((ph*11/(2*np.pi))%1)-.5)*2<.50,.013,-1.);T=np.where((np.abs(c_+.28)<.10)|(np.abs(c_+.72)<.09)|(rr<.22),.019,T);sh=np.maximum(np.where(T>0,d-T,.02+np.maximum(d,0)),-(d+.015));p.F['rib']=np.clip(np.maximum(sh,cut),-.2,.12).astype(np.float32)
    ri=np.sqrt(max(0,1-(.055/PR[2])**2));P=[PC+F_@V(np.sin(a)*PR[0]*ri,np.cos(a)*PR[1]*ri,.055) for a in np.linspace(0,2*np.pi,33)];p.tube('rim',P,[.0165]*33,.004,m=2)
    q_=PC+F_@V(0,PR[1]*ri+.012,.055);p.slab('rim',q_,F_,(.030,.012,.026),.004)
    p.F['all']=np.minimum(p.F['rib'],p.F['rim']);part(p,['all'],2200,'pd','pod',1.05)
    # 바구니를 잇는 줄 둘, 두건 속의 술
    C=Snake.dense(CP);X_=resample(C,8);Tn=nz(np.gradient(X_,axis=0));u=nz(np.cross(Tn,V(0,0,1)))
    for q,o in enumerate((-.022,.022)):rope.rope(X_+u*o,[.021]*9,along([f'c{k}' for k in range(NC+1)]),'rope',600+q,ns=6,m=2)
    for q in range(9):
        x=-.064+.016*q;L=r.uniform(.12,.21);leaf([V(x,1.500-.5*x*x*20,.222)+V(x*.1*t,-L*t,.010*np.sin(t*3+q)) for t in np.linspace(0,1,5)],V(.0075,.0085,.0075,.007,.002),(0,0,1),lambda t:{'head':max(0,1-t*2),'fr0':1-abs(t*2-1),'fr1':max(0,t*2-1)},'fringe',620+q,fold=.1,th=.004,jag=.3)
    # 땋은 밧줄 고리와 술
    for s,k in(('L',1),('R',-1)):
        ns_=[f'lp{s}{q}' for q in range(5)]
        def wf(A,C_,s=s,k=k):
            y=C_[:,1];Y=np.array([J[f'lp{s}{q}'][1][1] for q in range(5)]);O=np.zeros((len(A),len(NAMES)));yy=np.repeat(y,len(A)//len(y));x=np.interp(-yy,-Y,np.arange(5));i0=np.minimum(x.astype(int),3);h=x-i0;O[np.arange(len(A)),[IX[ns_[v]] for v in i0]]=1-h;O[np.arange(len(A)),[IX[ns_[v+1]] for v in i0]]+=h;return O
        loop=[V(k*.045,.720,.0),V(k*.030,.640,.016),V(k*.052,.545,.022),V(k*.070,.450,.010),V(k*.105,.365,.004),V(k*.125,.325,.0)];lo2=[V(k*.080,.720,-.01),V(k*.165,.640,-.014),V(k*.250,.545,-.014),V(k*.252,.445,-.010),V(k*.180,.365,-.004),V(k*.130,.325,.0)];zs=lambda Q:[x_+V(0,0,k*.085*min(1,(.72-x_[1])/.38)) for x_ in Q]
        for q,Lp in enumerate((loop,lo2)):
            C=path(zs(Lp),5);T_,U_,S_=frames(C,(0,0,1));n=len(C)
            for e in range(3):   # 세 가닥 땋기
                t=np.linspace(0,1,n);w1=t*4.2*2*np.pi+e*2*np.pi/3;rope.rope(C+U_*(np.sin(w1)*.0195)[:,None]+S_*(np.sin(2*w1)*.0105)[:,None],[.0215]*n,wf,'braid',640+e+4*q+(20 if k<0 else 0),ns=5,m=1)
        rope.rope([V(k*.127,.345,k*.085),V(k*.127,.330,k*.085),V(k*.126,.300,k*.085),V(k*.126,.285,k*.085)],[.030,.045,.045,.032],wf,'rope',680+(k>0),ns=9,m=2);rope.rope([V(k*.126,.252,k*.085),V(k*.126,.242,k*.085),V(k*.126,.222,k*.085),V(k*.126,.212,k*.085)],[.028,.038,.038,.028],wf,'rope',682+(k>0),ns=9,m=2)
        for q in range(9):a=2*np.pi*q/9;o=V(np.sin(a),0,np.cos(a));rope.rope([V(k*.126,.290,k*.085)+o*.016,V(k*.126,.225,k*.085)+o*.022,V(k*.126,.150,k*.085)+o*.040,V(k*.127,.075+.02*(q%3==0),k*.085)+o*(.050+.006*(q%2))],[.013,.014,.0155,.012],wf,'strip',690+q,ns=4,m=2)
C0=dict(dk=V(18,18,20),md=V(60,58,58),hi=V(146,141,134),bl=V(66,82,92))
def leather(b,l,f0,f1,m):b=mixc(np.tile(C0['md'],(m,1)),C0['hi'],np.clip(.05+f0*.7+f1*.9,0,1)*.45);b=mixc(b,C0['bl'],np.clip(fbm_(f0)+.05,0,1)*.35);return b
fbm_=lambda f:f*1.4
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k in('rope','braid','strip','fringe'):
        a,s=lu[:,0],lu[:,1];f=fbm(q,22);rr=p.get('rad',.02)
        if k=='rope':w=weave(s,a,.030,1.6,4)
        elif k=='braid':w=np.abs(((a*4)%1)-.5)*2
        else:w=.6+0*a
        b=mixc(np.tile(C0['md'],(m,1)),C0['hi'],np.clip(w*1.1-.45+f*.7,0,1)*.6);b=mixc(b,C0['dk'],np.clip(1-w/.40,0,1)*.6);return b*((.55 if k=='fringe' else .72)+.62*l)[:,None]
    g=GP if k=='pod' else G;q2,N,ao,cv,cw=field(g,q,n);f0,f1=fbm(q2,6,1),fbm(q2,30,2)
    if k=='glass':t=np.clip(1-np.abs(q2[:,1]-LN[1])/.10,0,1);return mixc(np.tile(V(196,226,244),(m,1)),(255,255,255),t)
    if k=='metal':b=mixc(np.tile(V(56,53,49),(m,1)),(142,130,112),np.clip(.1+f1+cv*1.4,0,1)*.7);b=mixc(b,(190,214,230),np.exp(-(np.linalg.norm(q2-LN,axis=1)/.075)**4)*.25);return finish(b,N,n,ao,cv,cw,1.15,1.)
    if k=='hand':b=mixc(np.tile(V(92,86,80),(m,1)),(150,140,128),np.clip(.2+f1,0,1)*.5);b=b+np.exp(-(np.linalg.norm(q2-LN,axis=1)/.09)**2)[:,None]*V(20,32,42);return finish(b,N,n,ao,cv,cw,1.25,1.)
    b=leather(None,l,f0,f1,m)
    if k=='pod':
        F_=frame((0,1,0),PA);Q=(q2-PC)@F_;e=np.linalg.norm(Q/PR,axis=1);in_=np.clip((1.0-e)/.03,0,1)*(np.linalg.norm(q-PC,axis=1)<9);b=mixc(b,C0['dk'],in_*.55)*.86
    else:
        hole=np.clip((g.at('strap',q2)-.003)/.004,0,1)*(np.minimum(g.at('wr',q2),0)>-.001)*(np.abs(q2[:,0])<.7);b=mixc(b,C0['dk']*.6,hole*.85)
        c=q2-V(0,1.45,.165);dp=np.clip(1-np.linalg.norm(c/V(.09,.15,.085),axis=1),0,1)*(c[:,2]<.075);b=mixc(b,V(9,9,11),np.clip(dp*5,0,1))
        b=b+(np.exp(-(np.linalg.norm(q2-LN,axis=1)/.15)**2)*np.clip(((LN-q2)*N).sum(1)*12,0,1))[:,None]*V(24,38,50)
    st=np.exp(-(np.clip(cv,-1,1)-.35)**2/.02)*.0;b=mixc(b,C0['hi'],np.clip(cv*2.0-.3,0,1)*.38+st);return finish(b,N,n,ao,cv,cw,1.25,1.)
# ── 동작
AL=dict(aL=(.050,.005,.330),aR=(-.065,.005,.330),poL=(.9,-.8,-.1),poR=(-.9,-.8,-.1))
LC=None
def cord(A,B,L,dr):
    t=np.linspace(0,1,41)[:,None];d=nz(dr);lo,hi=0.,1.;f=lambda h:A+(B-A)*t+d*h*np.sin(np.pi*t)
    for _ in range(16):
        m=(lo+hi)/2
        if Snake.len(f(m))<L:lo=m
        else:hi=m
    return f(lo)
def post(G_,T_,q):
    Gc,Tc=G_['chest'],T_['chest'];at=lambda p:Tc+Gc@(p-RP['chest']);v=np.asarray(q['pd'],float);R=Gc@E_(*v[3:6]);G_['ln']=Gc;T_['ln']=at(RP['ln']);G_['pd']=R;T_['pd']=at(PV+v[:3]);A=at(CP[0]);B=T_['pd']+R@(CP[-1]-PV);w=float(q.get('cw',1.));C0_=Snake.dense(CP);L=Snake.len(C0_);C=resample(cord(A,B,L,Gc@V(.5,.6,-.6)),48)*(1-w)+w*resample(A+(C0_-CP[0])@Gc.T+(B-A-Gc@(CP[-1]-CP[0]))*np.linspace(0,1,len(C0_))[:,None],48);X=resample(C,NC);tn=nz(np.gradient(X,axis=0));t0=nz(np.gradient(resample(C0_,NC),axis=0))
    for i in range(NC+1):
        R_=al(Gc@t0[0],tn[0])@Gc if i==0 else al(R_@t0[i],tn[i])@R_;G_[f'c{i}']=R_;T_[f'c{i}']=X[i]
def idle(t):
    """떠서 천천히 오르내리고, 열린 바구니가 숨 쉬듯 벌어진다"""
    p=t/3.2;return dict(AL,hip=(.010*S_(p),.036+.036*S_(p,.1),0),hipR=(2*S_(p,.3),2*S_(p),1.5*S_(p,.2)),spine=(3+1.5*S_(p,.05),0,1.5*S_(p,.1)),chest=(3+1.5*S_(p,.0),2*S_(p,.1),1.5*S_(p)),neck=(4+2*S_(p,-.1),0,2*S_(p)),head=(6+3*S_(p,-.15),4*S_(p,.1),3*S_(p,-.1)),pd=np.array([.010*S_(p,-.1),.018*S_(p,-.15),0,4*S_(p,-.1),5*S_(p,-.2),4*S_(p,-.1)]),cw=1.)
WT=1.20
def walk(t):
    """몸을 앞으로 숙인 채 미끄러지고 밧줄 고리가 뒤로 끌린다"""
    p=t/WT;q=idle(p*3.2);q.update(hip=(.020*S_(p),.035+.026*C_(2*p),.012*S_(2*p)),hipR=(13+3*S_(2*p,.1),5*S_(p),4*S_(p,.05)),spine=(4+2*S_(2*p),-3*S_(p),2*S_(p)),chest=(3+2*S_(2*p,-.05),-3*S_(p),2*S_(p)),neck=(-3,2*S_(p),0),head=(-2+4*S_(2*p,-.1),3*S_(p),3*S_(p,-.1)),pd=np.array([.012*S_(p,-.1),.030*S_(2*p,-.12),.0,7*S_(2*p,-.1),8*S_(p,-.1),6*S_(p,-.1)]));return q
def clips():
    OPT['post']=post;R=idle(0);k=lambda **a:dict(a)
    AT=track([(0,R),(.17,k(hip=(-.01,.01,-.05),hipR=(-6,8,0),spine=(-3,6,0),chest=(-4,9,0),head=(8,-12,0),pd=(.03,.02,-.10,-12,14,8),cw=.8)),(.33,k(hip=(-.02,.0,-.12),hipR=(-14,16,0),spine=(-7,11,0),chest=(-9,15,0),neck=(8,-14,0),head=(12,-18,0),pd=(.05,.08,-.22,-34,30,16),cw=.4)),(.405,k(hip=(-.02,.0,-.135),hipR=(-15,18,0),spine=(-8,12,0),chest=(-10,16,0),neck=(8,-15,0),head=(14,-19,0),pd=(.05,.09,-.24,-37,32,18),cw=.4)),
      (.455,k(hip=(0,.06,.06),hipR=(6,2,0),spine=(2,0,0),chest=(3,0,0),neck=(0,0,0),head=(2,0,0),pd=(.02,.28,.16,-26,-2,4),cw=.0)),(.50,k(hip=(.01,.03,.24),hipR=(20,-12,0),spine=(9,-9,0),chest=(11,-12,0),neck=(-8,8,0),head=(-8,10,0),pd=(-.14,.37,1.02,14,-24,-6),cw=.0)),(.555,k(hip=(.01,-.01,.27),hipR=(24,-14,0),spine=(11,-10,0),chest=(13,-13,0),neck=(-9,9,0),head=(-8,12,0),pd=(-.18,.31,1.04,38,-26,-8),cw=.0)),
      (.68,k(hip=(.01,.0,.22),hipR=(18,-10,0),spine=(8,-7,0),chest=(9,-9,0),neck=(-4,6,0),head=(-2,8,0),pd=(-.14,.02,.46,40,-18,-5),cw=.1)),(.84,k(hip=(0,.03,.08),hipR=(4,-2,0),spine=(3,-1,0),chest=(3,-2,0),neck=(2,1,0),head=(5,1,0),pd=(-.03,.01,.09,10,-3,0),cw=.7)),(1.,R)],1.)
    HT=track([(0,R),(.06,k(hip=(.02,.0,-.11),hipR=(-16,-10,6),spine=(-9,-6,4),chest=(-10,-7,4),neck=(12,4,0),head=(18,6,6),pd=(.02,.05,.06,22,-10,-8),cw=.7)),(.16,k(hip=(0,.04,-.05),hipR=(8,4,-3),spine=(7,3,-2),chest=(8,3,-2),neck=(-3,0,0),head=(-4,-3,-3),pd=(0,-.02,-.04,-14,6,5),cw=.8)),(.29,k(hip=(0,.03,-.01),hipR=(-2,0,1),spine=(1,0,0),chest=(1,0,0),neck=(5,0,0),head=(8,0,0),pd=(0,.01,.01,5,0,0),cw=.95)),(.44,R)],.44)
    DT=track([(0,R),(.14,k(hip=(.01,.05,-.07),hipR=(-13,-6,5),spine=(-8,-4,3),chest=(-9,-4,3),neck=(10,0,0),head=(14,4,6),pd=(.02,.05,.04,18,-8,-6),cw=.7)),(.38,k(hip=(.0,-.20,-.02),hipR=(6,2,-4),spine=(12,2,-2),chest=(14,2,-2),neck=(14,0,0),head=(20,-4,-6),pd=(.03,-.02,.03,14,-4,-10),cw=.7)),(.62,k(hip=(-.02,-.50,.02),hipR=(18,4,-10),spine=(20,3,-6),chest=(20,3,-6),neck=(20,0,-4),head=(26,-6,-10),pd=(.09,-.12,.08,26,8,-30),cw=.5)),(.74,k(hip=(-.02,-.475,.02),hipR=(14,4,-9),spine=(18,3,-5),chest=(18,3,-5),neck=(18,0,-4),head=(18,-6,-10),pd=(.10,-.13,.09,20,8,-34),cw=.5)),(.88,k(hip=(-.02,-.51,.02),hipR=(20,4,-11),spine=(21,3,-6),chest=(21,3,-6),neck=(22,0,-5),head=(27,-6,-12),pd=(.10,-.12,.09,24,8,-34),cw=.5)),(1.6,k(hip=(-.02,-.51,.02),hipR=(20,4,-11),spine=(21,3,-6),chest=(21,3,-6),neck=(22,0,-5),head=(28,-6,-12),pd=(.10,-.12,.09,24,8,-34),cw=.5))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
SIZE=1.07
TONE=(.84,1.10)
