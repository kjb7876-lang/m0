"""살아 움직이는 쓰레기들(movingTrash): 넝마 자루를 끈으로 조여 만든 뚱뚱한 몸에 찌그러진 양동이를 머리로 쓴 덩치. 오른손은 커다란 넝마 뭉치. 뒤뚱뒤뚱 걸어와 뭉치 주먹을 곧게 내지른다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.62,spine=.74,chest=.95,neck=1.25,head=1.28,sx=.300,sy=1.150,sz=-.03,el=(.480,.925,-.030),wr=(.550,.765,.060),tx=.140,ty=.600,kn=(.190,.360,.050),an=(.215,.125,-.030),toe=.25,palm=.12)
    J['uaR']=('chest',V(-.305,1.150,-.03));J['faR']=('uaR',V(-.480,.920,-.030));J['haR']=('faR',V(-.558,.800,.050));HAND['R']=J['haR'][1]+nz(J['haR'][1]-J['faR'][1])*.16
    for k,x,y,z,L in (('ka',-.030,1.185,.235,.20),('kb',.035,1.180,.235,.17)):chain(k,'chest',[(x,y,z),(x*1.6,y-L*.5,z+.045),(x*2.0,y-L,z+.050)],K=60.,C=5.,g=.8,vmax=3.)
    for k,x,L in (('kc',.075,.17),('kd',.125,.25)):chain(k,'spine',[(x,.900,.285),(x*1.12,(.900-L*.5),.345),(x*1.2,(.900-L),.350)],K=60.,C=5.,g=.8,vmax=3.)
    for k,x,L in (('ke',-.020,.22),('kf',.045,.26)):chain(k,'spine',[(x,.900,-.305),(x*1.3,.900-L*.5,-.370),(x*1.5,.900-L,-.375)],K=60.,C=5.,g=.8,vmax=3.)
G=Grid((-.54,.36,-.46),(.54,1.42,.46),.0068);HG=Grid((-.26,1.14,-.22),(.34,1.72,.36),.0052);AG={'L':Grid((.10,.36,-.28),(.80,1.34,.40),.0064),'R':Grid((-.98,.24,-.36),(-.10,1.36,.50),.0070)};LG={'L':Grid((.0,-.02,-.28),(.42,.72,.36),.0058),'R':Grid((-.4213,-.0211,-.2817),(.0,.72,.36),.0058)}
I3=np.eye(3);Z=(0,0,1)
jag=lambda a,k=9,am=.030,s=0.:am*(np.abs(((a*k/np.pi+s)%2)-1)-.5)*2+am*.6*np.sin(a*5+s*3)
BA=nz(V(.24,1,.16));BB=V(.035,1.262,.085);BR_=frame(BA,Z)   # 양동이 축과 밑동
FC={};FR={}
def bag(g,k,c,r,n,am,ph=0.,sm=.02,R=I3,tw=0.):
    """주둥이를 조인 자루. 주름이 위아래 끝으로 모인다"""
    c=np.asarray(c,float);m=max(r)*1.15
    def f(x,y,z):
        X,Y,W=[(x-c[0])*R[0,i]+(y-c[1])*R[1,i]+(z-c[2])*R[2,i] for i in range(3)];a=np.arctan2(X/r[0],W/r[2]);u=Y/r[1];q=np.sqrt((X/r[0])**2+u*u+(W/r[2])**2);w=np.clip(np.abs(u)*1.5-.25,.10,1.);u=np.clip(u,-1.2,1.2);A=a*n+tw*u+ph+.9*np.sin(a*3+ph)
        return (q-1)*min(r)*.90+am*w*(np.abs(np.sin(A*.5))*2-1.1)+am*.45*np.sin(a*3+u*5+ph)
    g.add(k,c-m,c+m,f,sm)
def cinch(g,k,c,R,rx,rz,th=.017,n=28,wob=.006,rows=((-.013,0.),(.014,.9))):
    for dy,ph in rows:
        A=[c+R[:,0]*np.sin(t)*rx+R[:,2]*np.cos(t)*rz+R[:,1]*(dy+wob*np.sin(3*t+ph)) for t in np.linspace(0,2*np.pi,n)]
        for p,q in zip(A,A[1:]):g.cone(k,p,q,th,th,.004)
def shape():
    g=G
    bag(g,'body',(0,.715,.015),(.368,.272,.325),15,.0135,.4,.05,tw=1.2);bag(g,'body',(0,1.060,-.005),(.338,.222,.278),13,.0125,1.7,.022,tw=-1.);bag(g,'body',(-.225,1.155,-.03),(.172,.140,.168),9,.009,.3,.03);bag(g,'body',(.225,1.155,-.03),(.172,.140,.168),9,.009,2.3,.03);g.cone('body',(0,1.18,.0),(.02,1.29,.05),.175,.125,.05,(1,1,1),wr(.008,18,.4,.4))
    # 두 군데를 동여맨 천 끈과 매듭
    for y0,k in ((.898,'ta'),(1.215,'tb')):
        a_=np.linspace(0,2*np.pi,37)
        for dy,ph,th in ((-.022,0,.0235),(.020,1.3,.0225)):
            P=[]
            for a in a_:y=y0+dy+.010*np.sin(2*a+ph);r=g.surf(['body'],y,a)+.004;P.append(V(np.sin(a)*r,y,np.cos(a)*r))
            for p,q in zip(P,P[1:]):g.cone(k,p,q,th,th,.004)
    for k,c,s in (('tb',V(.0,1.205,.250),1.),('ta',V(.095,.900,.292),1.15),('ta',V(.010,.900,-.318),1.1),('tb',V(.0,1.215,-.225),1.)):
        g.ball(k,c,.034*s,.006,(1.15,1.,.8))
        for sx in(1,-1):g.cone(k,c+V(sx*.020,.004,.006*np.sign(c[2])),c+V(sx*.062,.022*(sx+.4),.0),.020*s,.028*s,.006,(1,1,.75))
    # 어깨에 걸친 해진 천 두 겹 (오른쪽이 크다)
    AL=np.arctan2
    def sh(x,y,z):return np.where(x<0,1.105-.10*np.clip((-x-.12)/.2,0,1),1.135-.03*np.clip((x-.12)/.2,0,1))+jag(AL(x,z),8,.028,.3)-y
    g.band(('body',),'cape',lambda x,y,z:np.maximum(sh(x,y,z),np.where(x<0,.14,.17)-np.abs(x)-.12*np.clip((y-1.16)*4,0,1)-.10*(np.abs(z)>.11)*0),.019)
    g.F['all']=np.min([g.F[k] for k in list(g.F)],0)
    # 찌그러진 양동이
    q=HG;R=BR_;c=BB
    def L(x,y,z):return [(x-c[0])*R[0,i]+(y-c[1])*R[1,i]+(z-c[2])*R[2,i] for i in range(3)]
    def prof(x,y,z):
        X,Y,W=L(x,y,z);a=np.arctan2(X,W);r0=.136+.105*Y+.0045*np.sin(a*3+1)+.0040*np.sin(a*5+Y*9);d=.020*np.exp(-((((a-.95+np.pi)%(2*np.pi)-np.pi)/.36)**2+((Y-.225)/.075)**2))+.014*np.exp(-((((a+1.7+np.pi)%(2*np.pi)-np.pi)/.30)**2+((Y-.09)/.06)**2));top=.292+.018*np.sin(a*2+.6)+.012*np.sin(a*3+2)-.060*np.exp(-(((a-.95+np.pi)%(2*np.pi)-np.pi)/.34)**2)
        return X,Y,W,a,np.hypot(X,W)-(r0-d),top
    lo,hi=V(-.24,1.15,-.20),V(.32,1.70,.34)
    def shell(x,y,z):X,Y,W,a,r,top=prof(x,y,z);return np.maximum(np.maximum(np.abs(r+.007)-.0085,Y-top),-.012-Y)*.92
    q.add('pail',lo,hi,shell,.003)
    def rim(x,y,z):X,Y,W,a,r,top=prof(x,y,z);return (np.hypot(r-.001,Y-top)-.0135)*.9
    q.add('pail',lo,hi,rim,.004)
    for y0,h in ((.012,.013),(.170,.0065)):
        q.add('pail',lo,hi,lambda x,y,z:(lambda p:np.maximum(np.abs(p[4])-.0125,np.abs(p[1]-y0)-h)*.9)(prof(x,y,z)),.003)
    q.add('pail',lo,hi,lambda x,y,z:(lambda p:np.maximum(np.maximum(np.abs(p[4])-.0125,np.abs(p[0]+.085)-.009),np.maximum(np.maximum(-p[2],.015-p[1]),p[1]-.165))*.9)(prof(x,y,z)),.003)   # 옆 이음매
    e=c+R@V(.030,.068,.150);q.cone('pail',e-R[:,2]*.06,e+R[:,2]*.06,.029,.029,.003,(1.1,.8,1),cut=True)   # 눈구멍
    q.cyl('gut',c-R[:,1]*.02,c+R[:,1]*.150,.120,.126,rd=.01)
    q.F['all']=np.min([q.F[k] for k in list(q.F)],0)
    # 팔
    for n,s,S in (('L',1,1.12),('R',-1,1.46)):
        q=AG[n];a,e,w=(J[k+n][1] for k in('ua','fa','ha'));d=nz(w-e);r_=.112 if s>0 else .130;q.cone('ua'+n,a+V(-s*.03,0,0),e,r_*1.18,r_,.03,(1,1,1.05),wr(.010,15,.5+s,.5));q.cone('fa'+n,e,w,r_*.98,r_*.86,.03,(1,1,1),wr(.009,15,1.5+s,.5))
        Rb=frame(e-a,Z);bag(q,'ua'+n,a+(e-a)*.50,(r_*1.22,.150,r_*1.25),9,.008,.8+s,.03,Rb)
        fr=frame(-d,Z);FR[n]=fr;rr=V(.128,.150,.135)*S;fc=w+d*(rr[1]*.92);FC[n]=fc;bag(q,'sack'+n,fc,rr,11,.0115*S,1.3+s,.02,fr,tw=1.6)
        if s>0:   # 작은 손은 세 뭉치로 갈라진 주먹
            for i in range(3):o=fc+fr@V((.055-.055*i),-.075-.012*(i==1),.055);q.cone('sack'+n,o+fr@V(0,.05,.01),o+fr@V(0,-.030,-.015),.040,.034,.012)
        cinch(q,'tie'+n,w-d*.005,fr,r_*.93,r_*.95,.018*(1.1 if s<0 else 1.),24)
        k_=w-d*.005+fr@V(-s*.02,0,r_*1.05);q.ball('tie'+n,k_,.030,.006,(1.2,1,.8))
        rag_=lambda x,y,z:(lambda X,Y,W:np.maximum(Y*-1-.02*0-(.050+.035*np.sin(np.arctan2(X,W)+1.))*S-jag(np.arctan2(X,W),4,.040,.4),Y-.12*S))(*[(x-w[0])*fr[0,i]+(y-w[1])*fr[1,i]+(z-w[2])*fr[2,i] for i in range(3)])
        q.band(('sack'+n,'fa'+n),'cuff'+n,rag_,.015)
        q.F['all']=np.min([q.F[k] for k in list(q.F)],0)
    # 다리: 짧고 통통한 자루 다리, 해진 천 발목, 앞코가 둥근 작업화
    for n,s in (('L',1),('R',-1)):
        r=LG[n];t,k,f=(J[z_+n][1] for z_ in('th','si','ft'));m=lambda x,y,z:V(s*x,y,z)
        r.cone('th'+n,t+V(0,.05,0),k,.150,.120,.03,(1,1,1.08),wr(.010,17,.5+s,.6));bag(r,'th'+n,(t+k)/2+V(s*.02,0,.02),(.150,.150,.155),9,.009,s+2.,.03)
        r.cone('si'+n,k,f+V(0,.05,0),.112,.092,.03,(1,1,1.04),wr(.008,17,2+s,.6))
        r.band('si'+n,'rag'+n,lambda x,y,z:np.maximum(.205+jag(np.arctan2(x-f[0],z-f[2]),6,.022,.5+s)-y,y-.318-jag(np.arctan2(x-f[0],z-f[2]),5,.012,.1)),.017)
        T=TOE[n];r.cone('ft'+n,f+V(0,.075,0),f+V(0,-.03,-.005),.094,.108,.02);r.cone('ft'+n,f+V(0,-.045,.02),T+V(0,.058,-.075),.102,.098,.045,(1.08,.94,1));r.ball('ft'+n,T+V(0,.058,-.080),.106,.02,(1.06,.90,1.0));r.plane('ft'+n,p=(0,.0,0),n=(0,-1,0))
        r.band('ft'+n,'cap'+n,lambda x,y,z:np.maximum(T[2]-.120-z+.10*np.clip(y-.05,0,1),.03-y),.009);r.band('ft'+n,'cap'+n,lambda x,y,z:np.abs(y-f[1]-.062)-.015,.012)
        o=V(.5*(f[0]+T[0]),.016,.5*(f[2]+T[2])-.010);r.slab('so'+n,o,I3,(.116,.018,.200),.010,ch=.085)
        for i in range(3):y=f[1]+.030-.025*i;z=.052+.030*i;r.cone('la'+n,f+V(-.040,y-f[1],z+.045),f+V(.040,y-f[1]+.004,z+.045),.0100,.0100,.003)
        r.F['all']=np.min([r.F[z_] for z_ in list(r.F)],0)
    def p(k,t,b,kind,gg,**z):return part(gg,[k],t,b,kind,id=k,**{**dict(hard=66,ao='all'),**z})
    def top(P_):
        y=P_[:,1];W=one(P_,'chest').astype(float)*np.clip((y-.86)/.14,0,1)[:,None];h=1-np.clip((y-.86)/.14,0,1);a=np.clip((y-.56)/.18,0,1);W[:,IX['spine']]+=h*a;W[:,IX['hips']]+=h*(1-a)
        for n,s in (('L',1),('R',-1)):k=np.clip((s*P_[:,0]-.26)/.14,0,1)*np.clip((y-1.0)/.08,0,1)*.45;W[:,IX['ua'+n]]+=k;W[:,IX['chest']]-=k*np.clip((y-.86)/.14,0,1)
        return top4(np.maximum(W,0))
    p('body',2150,top,'bag',g);p('ta',560,'spine','tie',g);p('tb',560,'chest','tie',g);p('cape',900,top,'tie',g,den=1.1)
    p('pail',1950,'head','rust',HG,den=1.3,hard=48);p('gut',120,'head','void',HG,den=.6)
    for n in 'LR':
        q=AG[n];p('ua'+n,400,'ua'+n,'bag',q,ao='ua'+n);p('fa'+n,150,'fa'+n,'bag',q,ao='fa'+n);p('sack'+n,860 if n=='R' else 620,'ha'+n,'bag',q);p('tie'+n,300,'ha'+n,'tie',q);p('cuff'+n,430,'ha'+n,'tie',q,den=1.1)
        r=LG[n];p('th'+n,360,'th'+n,'bag',r,ao='th'+n);p('si'+n,120,'si'+n,'bag',r,den=.8,ao='si'+n);p('rag'+n,380,'si'+n,'tie',r);p('ft'+n,330,'ft'+n,'boot',r);p('cap'+n,230,'ft'+n,'boot',r);p('so'+n,120,'ft'+n,'sole',r,den=.8);p('la'+n,90,'ft'+n,'tie',r,den=.8)
    # 매듭에서 늘어진 천 끝
    t=np.linspace(0,1,6)
    for i,(nm,wd_) in enumerate((('ka',.050),('kb',.042),('kc',.046),('kd',.058),('ke',.050),('kf',.056))):
        A,B=J[nm+'0'][1],J[nm+'1'][1];E=B+(B-A)*V(.7,1,.1);P_=np.array([cr([A,B,E],x*2) for x in t]);s=np.sign(A[2])
        leaf(P_,wd_*np.array([.40,.80,1.,1.08,.84,.14]),V(.2*(-1)**i,.1,s),lambda x,nm=nm:{nm+'0':1-np.clip((x-.30)/.4,0,1),nm+'1':np.clip((x-.30)/.4,0,1)},'ragp',400+i,fold=.16,jag=.16,th=.009,den=1.2)
    for i in range(9):   # 어깨 천 밑으로 늘어진 갈래
        a=(-2.15,-1.80,-1.45,-1.10,-.75,1.05,1.45,1.85,2.2)[i];o=V(np.sin(a),0,np.cos(a));L=.135 if a<0 else .10;y0=(1.075 if a<0 else 1.125)+.02;r0=g.surf(['cape','body'],y0,a,hi=.48)-.004;b0=V(o[0]*r0,y0,o[2]*r0);t5=np.linspace(0,1,5);C=np.array([b0+o*(.022*np.sin(np.pi*min(1,x*.8))-.012*x)+V(0,-L*x,0)+V(np.cos(a),0,-np.sin(a))*.016*np.sin(x*2.4+i) for x in t5])
        leaf(C,(.062+.010*np.sin(i*1.9))*np.array([.95,1.06,.96,.70,.14]),o,lambda x,s=('R' if a<0 else 'L'):{'chest':.55,'ua'+s:.45},'ragp',600+i,fold=.12,jag=.14,th=.008,den=1.)
TC=dict(tie=V(140,118,98),bag=V(92,86,82),rust=V(122,96,74),boot=V(100,74,58),sole=V(74,58,50))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='ragp':
        u,t=lu[:,0],lu[:,1];b=TC['tie'];f=fbm(q,26,p['seed']%9);we=np.sin(u*46)*np.sin(t*120);c=mixc(np.tile(b,(m,1)),b*V(.60,.54,.50),np.clip(.25+f,0,1)*.6)*(1+.07*we)[:,None];c=mixc(c,b*1.25+10,np.clip((np.abs(u)-.86)/.08,0,1)*.45+np.clip((t-.93)/.05,0,1)*.35);return c*(np.clip(.80+t*1.4,0,1)*np.where(I>=p['half'],.62,1.)*(.93+.14*f))[:,None]
    if k=='void':return np.tile(V(15,12,11),(m,1))
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,4,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T;b=TC[k]
    c=mixc(np.tile(b,(m,1)),b*V(.58,.55,.56),np.clip(.26+f0*.8+f1*.45,0,1)*.62)
    if k in('bag','tie'):we=np.sin((x+z*.6)*560)*np.sin(y*560);c=c*(1+.07*we)[:,None]
    c=mixc(c,b*1.32+14,np.clip(cv*1.4+cw*.14+.12*f2-.08,0,1)*dict(rust=.62,tie=.26,boot=.36).get(k,.62));c=mixc(c,(86,92,58) if k=='bag' else (92,62,46),np.clip(f1*1.3+.35*f0-.42,0,1)*.42);c=mixc(c,(24,19,19),np.clip(ao*1.38-.22,0,1)*.80)
    if k=='rust':
        X=(q-BB)@BR_;r=np.hypot(X[:,0],X[:,2])-(.136+.105*X[:,1]);c=mixc(c,(150,88,56),np.clip(f1*1.6+f0*.6-.35,0,1)*.45);c=mixc(c,(66,48,40),np.clip(np.sin(np.arctan2(X[:,0],X[:,2])*34+f1*5)-.55,0,1)*np.clip(1-X[:,1]*3,0,1)*.6)
        ins=(r<-.0085)&(X[:,1]>.01);c=c*np.where(ins,.42,1.)[:,None]
    if k=='bag':   # 붉은 실로 꿰맨 자리
        for A,B in ((V(-.20,.80,.24),V(-.10,.56,.27)),(V(.20,1.10,.17),V(.05,1.00,.26)),(V(.12,.62,.28),V(.26,.76,.18)),(V(-.15,1.12,.20),V(-.24,.99,.14)),(V(-.12,.80,-.27),V(.14,.62,-.27)),(V(.16,1.12,-.18),V(-.10,1.02,-.25))):
            u=(B-A)/np.linalg.norm(B-A);h=(q-A)@u;d=np.linalg.norm(q-A-np.clip(h,0,np.linalg.norm(B-A))[:,None]*u,axis=1);c=mixc(c,(40,26,28),np.clip(1-np.abs(d-.0)/.008,0,1)*.8);c=mixc(c,(168,84,80),(np.abs(d)<.020)*(np.sin(h*230)>.45)*(h>0)*(h<np.linalg.norm(B-A))*.85)
    c=c*np.interp(y,[.03,.30],[.82,1.])[:,None];return finish(c,N,n,ao,cv,cw,1.12,1.)
# ── 동작
ST=dict(hip=(.0,-.030,0),hipR=(4,6,-1),spine=(4,2,0),chest=(8,2,-2),neck=(0,0,0),head=(-13,-6,0),fL=(.02,0,.075,0,16),fR=(-.03,0,-.085,0,22),aL=(.500,-.330,.170),aR=(-.560,-.375,.150),poL=(1,-.10,-.7),poR=(-1,-.10,-.7),kn=.45)
def idle(t):
    """자루가 부풀었다 꺼지듯 숨 쉬고, 양동이가 반 박자 늦게 갸웃거린다"""
    p=t/3.2;return plus(ST,hip=(.018*S_(p,.05),.012*S_(p),0),hipR=(1.2*S_(p,-.04),2.0*S_(p),1.6*S_(p,.05)),chest=(2.6*S_(p,-.10),2.4*S_(p,-.06),-2.0*S_(p)),head=(2.4*S_(p,-.2),11*S_(p,-.25),6*S_(p,-.20)),aL=(.010*S_(p,-.2),.016*S_(p,-.18),.020*S_(p,-.1)),aR=(-.010*S_(p,-.2),.018*S_(p,-.22),.022*S_(p,.05)))
WT=1.12
def walk(t):
    """짧은 다리로 뒤뚱거린다. 디딜 때마다 배가 출렁하고 무거운 오른손이 늦게 따라온다"""
    p=t/WT;b=dict(ST);im=np.exp(-((2*(p+.0))%1)*7);b.update(fL=np.add(foot(p,.185,.60,.095,16,28,16,-.03),(.004,0,.0,0,0)),fR=np.add(foot(p+.5,.185,.60,.095,16,28,18,.03),(-.004,0,.0,0,0)))
    b.update(hip=(.046*S_(p,-.03),-.045-.022*C_(2*p,-.08)-.014*im,.02),hipR=(8+2*S_(2*p,.05),-12*C_(p,-.02),7*S_(p,-.04)),spine=(5,4*C_(p,-.06),-3.5*S_(p,-.06)),chest=(10+3*S_(2*p,-.14),15*C_(p,-.11),-6*S_(p,-.10)),head=(-14-4*S_(2*p,-.2),-6*C_(p,-.09),9*S_(p,-.22)),aL=(.520,-.310+.030*S_(2*p,-.2),.170-.190*C_(p,-.08)),aR=(-.570,-.355+.030*S_(2*p,-.24),.150+.170*C_(p,-.12)));return b
wr0=(-.56,.55,.15)
AT=track([(0,dict(ST,gL=0,gR=0,wR=wr0)),
 (.13,dict(hip=(-.02,-.080,-.045),hipR=(6,-12,0),spine=(4,-6,0),chest=(6,-14,-2),head=(-10,18,0),gR=.6,wR=(-.62,.60,-.08),aL=(.44,-.20,.30),fR=(-.03,0,-.10,0,26),fL=(.03,0,.05,0,14))),
 # 오른손 뭉치를 허리 뒤로 한껏 뺀다. 배가 꼬인다
 (.28,dict(hip=(-.045,-.080,-.140),hipR=(-3,-30,-2),spine=(-2,-12,0),chest=(-8,-24,-5),head=(4,44,4),gR=1,wR=(-.60,.86,-.46),poR=(-1,.1,-.4),aL=(.30,-.02,.40),fL=(.03,.07,.09,-8,12),fR=(-.03,0,.0,0,34))),
 (.40,dict(hip=(-.050,-.078,-.180),hipR=(-6,-36,-2),spine=(-3,-14,0),chest=(-11,-28,-6),head=(6,54,6),wR=(-.55,.94,-.55),aL=(.28,.0,.42),fL=(.03,.09,.07,-10,12),fR=(-.03,0,-.02,4,36))),
 (.455,dict(hip=(.0,-.100,.040),hipR=(8,-4,0),spine=(4,0,0),chest=(6,0,0),head=(-10,4,0),wR=(-.66,.86,.12),poR=(-1,-.6,-.2),aL=(.42,-.14,.18),fL=(.03,.030,.28,-6,14),fR=(-.03,0,-.04,14,30))),
 # 배와 어깨를 함께 돌려 곧게 내지른다
 (.50,dict(hip=(.035,-.140,.175),hipR=(13,30,2),spine=(7,12,0),chest=(10,24,2),head=(-22,-54,-4),wR=(-.08,.95,.98),poR=(-1,-.6,-.2),shR=(.02,.0,.07),aL=(.52,-.16,-.22),fL=(.03,0,.31,0,14),fR=(-.04,0,-.08,34,26))),
 (.55,dict(hip=(.038,-.152,.190),hipR=(14,33,2),chest=(11,27,2),head=(-23,-58,-7),wR=(-.06,.92,1.00),aL=(.52,-.13,-.26))),
 (.70,dict(hip=(.035,-.140,.175),hipR=(13,29,2),spine=(7,11,0),chest=(10,22,2),head=(-22,-50,2),gR=1,wR=(-.10,.91,.95),shR=(.02,0,.05),aL=(.51,-.20,-.16),fL=(.03,0,.31,0,14),fR=(-.04,0,-.08,30,26))),
 (.85,dict(hip=(.0,-.075,.060),hipR=(8,12,0),spine=(5,4,0),chest=(10,10,0),head=(-10,-20,0),gR=.45,wR=(-.52,.58,.45),shR=(0,0,0),poR=ST['poR'],aL=(.51,-.31,.05),fL=(.03,.050,.10,4,16),fR=(-.03,0,.02,8,20))),
 (.94,dict(gR=0,fL=(.02,0,.075,0,16),fR=(-.03,0,-.080,0,22))),(1.,dict(ST,gL=0,gR=0,wR=wr0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.0,-.040,-.085),hipR=(-6,10,3),spine=(-4,4,0),chest=(-9,14,4),head=(-24,14,14),aL=(.58,-.12,.02),aR=(-.64,-.26,.04))),(.14,dict(hip=(.0,-.075,-.055),hipR=(9,2,-3),chest=(16,-2,-4),head=(16,-10,-14),aL=(.47,-.36,.22),aR=(-.54,-.40,.20))),(.27,dict(hip=(.0,-.040,-.022),chest=(8,3,0),head=(-6,-8,4))),(.44,ST)],.44)
# 끈이 풀린 자루처럼 푹 주저앉았다가 옆으로 엎어지고 양동이가 바닥에 처박힌다
DT=track([(0,dict(ST)),(.10,dict(hip=(.0,-.035,-.085),hipR=(-8,8,3),spine=(-5,3,0),chest=(-11,10,4),head=(-26,10,12),aL=(.62,-.02,.0),aR=(-.66,-.16,.02))),
 (.36,dict(hip=(.0,-.235,-.030),hipR=(8,-2,-4),spine=(8,-2,-2),chest=(16,-4,-5),head=(16,-8,-14),aL=(.48,-.34,.22),aR=(-.54,-.38,.22),fL=(.05,0,.12,10,26),fR=(-.05,0,-.08,30,28))),
 (.54,dict(hip=(.0,-.300,-.010),hipR=(14,-4,-5),spine=(11,-2,-2),chest=(20,-4,-5),head=(8,-10,-20),aL=(.48,-.24,.28),aR=(-.52,-.34,.28),fL=(.06,.0,-.06,46,26),fR=(-.06,0,-.16,58,28))),
 (.80,dict(hip=(-.02,-.320,.080),hipR=(44,-6,-6),spine=(14,-2,-2),chest=(18,-2,-4),head=(-8,-14,-24),aL=(.50,-.10,.22),aR=(-.56,-.12,.28),fL=(.06,.0,-.28,70,24),fR=(-.06,0,-.32,72,26))),
 (1.00,dict(hip=(-.03,-.300,.13),hipR=(70,-6,-7),spine=(9,-2,-2),chest=(8,-2,-3),head=(-16,-22,-30),aL=(.54,.08,.10),aR=(-.60,.06,.16),fL=(.07,.0,-.37,78,24),fR=(-.07,0,-.40,78,26))),
 (1.12,dict(hip=(-.03,-.282,.135),hipR=(67,-6,-7),chest=(5,-2,-3))),(1.26,dict(hip=(-.03,-.302,.14),hipR=(71,-6,-7),chest=(9,-2,-3))),(1.6,dict(chest=(10,-2,-3),head=(-17,-24,-32)))],1.6)
def clips():
    OPT.update(sole=((-.125,.300),(-.125,-.115)),leg=.14,floor=.03);return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.74,1.14)
