"""기운 누더기 골렘(relief193): 버려진 천을 꿰매고 노끈으로 동여맨 몸. 왼팔은 천을 뭉쳐 만든 커다란 자루 주먹, 오른팔은 꼬다 만 새끼줄이다. 자루 주먹을 끌고 다니다 온몸을 비틀어 앞으로 내지른다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
BE=dict(el=(.545,1.020,-.050),wr=(.665,.735,.060))
def skeleton():
    human(hip=.74,spine=.85,chest=.98,neck=1.42,head=1.45,sx=.300,sy=1.310,sz=-.02,tx=.155,ty=.720,kn=(.215,.420,.050),an=(.245,.130,-.020),toe=.24,palm=.170,**BE)
    J['uaR']=('chest',V(-.290,1.300,-.02));J['faR']=('uaR',V(-.455,1.060,-.050));J['haR']=('faR',V(-.540,.800,.040));d=nz(J['haR'][1]-J['faR'][1]);HAND['R']=J['haR'][1]+d*.08
    ring(8,.93,.215,.175,.30,(.040,.075),K=95.,C=7.,g=.5)
    d=nz(J['haR'][1]-J['faR'][1]);e=HAND['R']
    for i,(x,z) in enumerate(((-.03,.02),(.01,.05),(.03,-.02),(-.01,-.05))):chain('fr'+str(i),'haR',[e+V(x*.5,0,z*.5),e+d*.10+V(x,0,z),e+d*.21+V(x*2,0,z*2)],K=26.,C=4.,g=.8,vmax=4.)
    chain('ra','haL',[(.60,.70,.300),(.60,.60,.325),(.605,.48,.325)],K=34.,C=4.5,g=1.,vmax=3.5);chain('rb','haL',[(.67,.70,.300),(.675,.62,.330),(.68,.52,.335)],K=34.,C=4.5,g=1.,vmax=3.5)
    chain('rc','hips',[(-.03,.930,.222),(-.04,.820,.262),(-.045,.70,.280)],K=60.,C=5.,g=.9,vmax=3.);chain('rd','hips',[(.03,.930,.222),(.045,.850,.258),(.055,.76,.275)],K=60.,C=5.,g=.9,vmax=3.)
G=Grid((-.50,.60,-.42),(.50,1.72,.48),.0066);AG={'L':Grid((.06,.22,-.44),(1.06,1.50,.52),.0066),'R':Grid((-.76,.56,-.24),(-.10,1.50,.26),.0056)};LG={'L':Grid((.0,-.02,-.30),(.48,.86,.40),.0058),'R':Grid((-.4813,-.0211,-.3017),(.0,.86,.40),.0058)}
I3=np.eye(3);Z=(0,0,1)
jag=lambda a,k=9,am=.030,s=0.:am*(np.abs(((a*k/np.pi+s)%2)-1)-.5)*2+am*.6*np.sin(a*5+s*3)
HEM=lambda x,z:1.150-.040*np.cos(np.arctan2(x,z)*2)+jag(np.arctan2(x,z+.02),7,.026,.3)
FC=V(.700,.560,.135);FR=np.eye(3)
def shape():
    g=G;global FC,FR
    # 몸통: 구부정한 등, 겹겹이 두른 천
    g.cone('body',(0,1.24,-.045),(0,1.02,-.005),.235,.215,.05,(1.18,1,1.),wr(.012,26,.4,.5));g.cone('body',(-.22,1.300,-.030),(.22,1.300,-.030),.128,.128,.07,(1,1,1.10));g.cone('body',(0,1.02,0),(0,.86,0),.200,.190,.05,(1.16,1,1),wr(.010,24,1.3,.5));g.cone('body',(0,1.38,-.10),(0,1.30,-.06),.135,.17,.08,(1.4,1,1))
    for i,(y0,t) in enumerate(((1.135,.35),(1.045,-.45),(.955,.30))):   # 비스듬히 감은 띠 천
        g.band('body','wrap',lambda x,y,z,y0=y0,t=t,i=i:np.abs(y-y0-t*x-.012*np.sin(np.arctan2(x,z)*7+i))-.050-.006*np.sin(np.arctan2(x,z)*13+2*i),.013+.004*(i%2))
    # 어깨에 걸친 바랜 천: 톱니처럼 해진 밑단
    g.band(('body',),'cape',lambda x,y,z:HEM(x,z)-y,.020);
    for (x0,y0,z0,w,h,q) in ((.150,1.345,.12,.062,.050,.2),(-.175,1.300,.13,.055,.060,-.3),(-.06,1.330,-.20,.075,.060,.15),(.17,1.260,-.18,.050,.055,-.2)):   # 덧댄 헝겊
        g.band('cape','pat',lambda x,y,z,x0=x0,y0=y0,z0=z0,w=w,h=h,q=q:np.maximum(np.maximum(np.abs((x-x0)+q*(y-y0))-w,np.abs((y-y0)-q*(x-x0))-h),.0-(z*np.sign(z0))),.010)
    # 머리: 매듭지어 뭉친 천 뭉치
    H=V(.030,1.490,.120);
    for c,r in ((V(0,.0,0),.086),(V(.066,.052,-.010),.058),(V(-.062,.060,.004),.054),(V(.006,.098,.014),.050),(V(-.004,.036,.066),.052)):g.cone('knot',H+c,H+c+V(.004,.012,0),r,r*.92,.010,(1.05,.92,1),lambda t,a,r=r:.0042*np.sin(a*4+r*400+t*6)+.0020*np.sin(a*9+r*90))
    for a,b in (((-.085,.030,.05),(.095,.026,.045)),):A,B=H+V(*a),H+V(*b);g.tube('rope',[A,(A+B)/2+V(0,.004,.030),B],[.0115]*3)
    g.cone('neck',(0,1.34,.02),H-V(0,.02,0),.115,.080,.03)
    # 허리 노끈 두 줄과 매듭
    a_=np.linspace(0,2*np.pi,41)
    for y0,t in ((.935,.018),(.965,-.022)):
        P=[]
        for a in a_:r=g.surf(['body','wrap'],y0,a)+.006;P.append(V(np.sin(a)*r,y0+t*np.sin(a),np.cos(a)*r))
        for i,(p,q) in enumerate(zip(P,P[1:])):g.cone('rope',p,q,.0150,.0150,.003)
    for c,r in ((V(0,.945,.246),.030),(V(-.052,.962,.240),.022),(V(.052,.965,.240),.022)):g.ball('rope',c,r,.006,(1.2,.9,.8))
    # 왼팔: 굵게 감은 팔과 자루 주먹
    q=AG['L'];a,e,w=(J[k][1] for k in('uaL','faL','haL'));d=nz(w-e);FC=w+d*.215;FR=frame(-d,(0,0,1));wz=lambda am,ph,k=20:wr(am,k,ph,.5)
    q.cone('uaL',a+V(-.03,.0,0),e,.150,.140,.04,(1,1,1.05),wz(.011,.7));q.cone('faL',e,w,.135,.150,.04,(1,1,1),wz(.010,1.6))
    def hx(x,y,z,A,B,n0,ph):   # 비스듬히 감은 띠. 두 끝(어깨·무릎)은 빈틈없이 덮는다
        R=frame(B-A,Z);X,Y,Zz=[(x-A[0])*R[0,i]+(y-A[1])*R[1,i]+(z-A[2])*R[2,i] for i in range(3)];L=np.linalg.norm(B-A)
        return np.minimum((np.abs(((Y*n0+np.arctan2(X,Zz)/(2*np.pi)+ph)%1)-.5)-.425)*.12,np.minimum(Y-.035,L-Y-.020))
    q.band('uaL','wuL',lambda x,y,z:hx(x,y,z,a,e,6.5,.1),.012);q.band('faL','wfL',lambda x,y,z:hx(x,y,z,e,w,6.5,.5),.012)
    def sack(x,y,z):
        X=[(x-FC[0])*FR[0,i]+(y-FC[1])*FR[1,i]+(z-FC[2])*FR[2,i] for i in range(3)];an=np.arctan2(X[0],X[2]);r=np.sqrt((X[0]/.225)**2+(X[1]/.245)**2+(X[2]/.232)**2);return (r-1)*.225*.92+.010*np.sin(an*5+X[1]*9+1.2*np.sin(an*2))*np.clip(.35+X[1]*4,0,1)+.0055*np.sin(an*3+X[1]*24+2*np.sin(an*2+1))+.0030*np.sin(an*9-X[1]*17)
    q.add('sack',FC-.27,FC+.27,sack,.01);q.cone('sack',w-d*.02,FC,.140,.150,.07)
    cap=lambda x,y,z:(lambda X,Y,Zz:Y+.020+jag(np.arctan2(X,Zz),10,.030,.7)-.05*Zz*3)(*[(x-FC[0])*FR[0,i]+(y-FC[1])*FR[1,i]+(z-FC[2])*FR[2,i] for i in range(3)])   # 주먹 끝을 덮은 바랜 천
    q.band('sack','capL',cap,.014)
    P=lambda th,u,o=.006,k='sack':(lambda D:(lambda r:FC+D*(r+o))(float(np.linspace(0,.36,220)[np.where(np.min([q.at(kk,FC+D*np.linspace(0,.36,220)[:,None]) for kk in('sack','capL')],0)<0)[0][-1]])))(nz(FR@V(np.sin(th)*np.cos(u),np.sin(u),np.cos(th)*np.cos(u))))
    for th in (-.55,.10,.75,1.45,2.2,2.95,-1.3,-2.1):   # 큼직한 가위표 바느질
        for a0,a1 in (((-.13,-.17),(.13,.13)),((.13,-.17),(-.13,.13))):b0,b1=P(th+a0[0],a0[1]-.03,.004),P(th+a1[0],a1[1]-.03,.004);m_=P(th,-.05,.012);q.tube('st',[b0,m_,b1],[.0105]*3,.003,m=3)
    for k,o in ((-.03,.004),(.012,.006)):   # 손목을 조인 노끈
        c=w+d*k
        A=[c+(FR[:,0]*np.sin(t)+FR[:,2]*np.cos(t))*(.158+o) for t in np.linspace(0,2*np.pi,25)]
        for p0,p1 in zip(A,A[1:]):q.cone('st',p0,p1,.0145,.0145,.003)
    kn_=V(.635,.700,.265);q.ball('st',kn_,.030,.006,(1.25,.9,.8))
    for s_ in((-.045,.018),(.045,.016)):q.ball('st',kn_+V(s_[0],s_[1],0),.022,.005)
    q.F['all']=np.min([q.F[k] for k in list(q.F)],0)
    # 오른팔: 세 가닥으로 꼰 새끼줄 같은 팔
    q=AG['R'];a,e,w=(J[k][1] for k in('uaR','faR','haR'));q.cone('uaR',a+V(.03,0,0),a*.35+e*.65,.112,.082,.03,(1,1,1.05),wr(.009,20,.3,.5));h=HAND['R']
    def braid(k,A,B,r0,r1,n0,sm):
        L=np.linalg.norm(B-A);R=frame(B-A,Z);t=np.linspace(0,1,26)
        for j in range(3):
            ph=2*np.pi*j/3;C=[A+(B-A)*u+R[:,0]*np.sin(2*np.pi*n0*u+ph)*(r0+(r1-r0)*u)*.62+R[:,2]*np.sin(4*np.pi*n0*u+2*ph)*(r0+(r1-r0)*u)*.42 for u in t]
            for i in range(25):q.cone(k,C[i],C[i+1],(r0+(r1-r0)*t[i])*.60,(r0+(r1-r0)*t[i+1])*.60,sm)
    braid('uaR',a*.45+e*.55,e,.078,.066,.7,.006);braid('faR',e+(e-w)*.05,w+(h-w)*.7,.070,.056,1.5,.005)
    for c in (w+(h-w)*.55,):
        R=frame(h-w,Z);A=[c+(R[:,0]*np.sin(t)+R[:,2]*np.cos(t))*.058 for t in np.linspace(0,2*np.pi,17)]
        for o in(-.012,.012):
            for p0,p1 in zip(A,A[1:]):q.cone('stR',p0+(h-w)*o*9,p1+(h-w)*o*9,.0110,.0110,.003)
    q.F['all']=np.min([q.F[k] for k in list(q.F)],0)
    # 다리: 붕대처럼 감은 천, 무릎 헝겊, 자루 신
    for n,s in (('L',1),('R',-1)):
        r=LG[n];t,k,f=(J[z_+n][1] for z_ in('th','si','ft'));m=lambda x,y,z:V(s*x,y,z)
        r.cone('th'+n,t+V(0,.05,0),k,.140,.112,.03,(1,1,1.05),wr(.009,20,.5+s,.6));r.band('th'+n,'wt'+n,lambda x,y,z:hx(x,y,z,t,k,5.2,.3*s),.012)
        r.cone('si'+n,k,f+V(0,.02,0),.112,.118,.03,(1,1,1.04),wr(.009,20,2+s,.7));r.band('si'+n,'ws'+n,lambda x,y,z:hx(x,y,z,k,f,5.8,.2+.3*s),.013)
        kc=k+V(0,.0,.05);r.band('si'+n,'kn'+n,lambda x,y,z:np.maximum(np.maximum(np.abs(x-kc[0])-.085,np.abs(y-kc[1]-.02)-.070-.012*np.sin(x*60)),kc[2]-z),.022)
        T=TOE[n];r.cone('ft'+n,f+V(0,-.03,-.015),f+V(0,.055,0),.120,.118,.03);r.cone('ft'+n,f+V(0,-.045,.03),T+V(0,.050,-.055),.108,.096,.05,(1.10,.92,1),wr(.007,20,1.,.3));r.plane('ft'+n,p=(0,.0,0),n=(0,-1,0))
        o=V(.5*(f[0]+T[0]),.014,.5*(f[2]+T[2])-.005);r.slab('so'+n,o,I3,(.118,.016,.195),.010,ch=.07)
        for z0 in (.05,):
            A=[f+V(np.sin(u)*.126,.075+.01*np.cos(u),np.cos(u)*.124) for u in np.linspace(0,2*np.pi,21)]
            for p0,p1 in zip(A,A[1:]):r.cone('rf'+n,p0,p1,.0115,.0115,.003)
        r.F['all']=np.min([r.F[z_] for z_ in list(r.F)],0)
    g.F['all']=np.min([g.F[k] for k in list(g.F)],0)
    def p(k,t,b,kind,gg,**z):return part(gg,[k],t,b,kind,id=k,**{**dict(hard=62,ao='all'),**z})
    top=lambda P_:top4(np.where((P_[:,1]>.0)[:,None],0,0)+one(P_,'chest')*np.clip((P_[:,1]-.90)/.14,0,1)[:,None]+one(P_,'hips')*(1-np.clip((P_[:,1]-.90)/.14,0,1))[:,None])
    def sh(P_):   # 어깨 천은 팔을 조금 따라 들린다
        W=one(P_,'chest').astype(float)
        for n,s in (('L',1),('R',-1)):k=np.clip((s*P_[:,0]-.20)/.16,0,1)*.38;W[:,IX['ua'+n]]+=k;W[:,IX['chest']]-=k
        return top4(W)
    p('body',620,top,'dark',g);p('wrap',760,top,'mid',g);p('cape',1500,sh,'pale',g,den=1.1);p('pat',420,sh,'mid',g,den=1.1);p('knot',560,'head','pale',g,den=1.3);p('neck',60,'neck','dark',g,den=.6);p('rope',760,'hips','rope',g,den=.8)
    x=PARTS[-1];x['W']=np.where((x['P'][:,1]>1.30)[:,None],one(x['P'],'head'),one(x['P'],'hips'))
    q=AG['L'];p('uaL',220,'uaL','dark',q,ao='uaL');p('wuL',420,'uaL','mid',q,ao='wuL');p('faL',200,'faL','dark',q,ao='faL');p('wfL',420,'faL','mid',q,ao='wfL');p('sack',560,'haL','dark',q);p('capL',620,'haL','pale',q);p('st',900,'haL','rope',q,den=.9)
    q=AG['R'];p('uaR',420,'uaR','dark',q);p('faR',520,'faR','mid',q);p('stR',150,'haR','rope',q)
    for n in 'LR':r=LG[n];p('th'+n,170,'th'+n,'dark',r,den=.8,ao='th'+n);p('wt'+n,360,'th'+n,'mid',r,ao='wt'+n);p('si'+n,170,'si'+n,'dark',r,den=.8,ao='si'+n);p('ws'+n,380,'si'+n,'pale' if n=='R' else 'mid',r,ao='ws'+n);p('kn'+n,130,'si'+n,'pale',r);p('ft'+n,260,'ft'+n,'mid',r);p('so'+n,90,'ft'+n,'dark',r,den=.8);p('rf'+n,150,'ft'+n,'rope',r,den=.8)
    # 허리에서 늘어진 헝겊 두 겹
    for ly,(cnt,y0,L0,wd_) in enumerate(((11,.945,.300,.082),(9,.950,.205,.085))):
        for i in range(cnt):
            a=2*np.pi*(i+.5*ly+.13*np.sin(i*2.3))/cnt;o=V(np.sin(a),0,np.cos(a));L=L0*rg.uniform(.82,1.16);r0=g.surf(['body','wrap'],y0,a)-.004;b0=V(o[0]*r0,y0,o[2]*r0);t=np.linspace(0,1,6);C=np.array([b0+o*((.055+.025*ly)*np.sqrt(x+.02)+.045*x)+V(0,-L*x,0)+V(np.cos(a),0,-np.sin(a))*.018*np.sin(x*3+i) for x in t]);f=(a/(2*np.pi)*8-.5)%8;j=int(f);sc=L/.30
            leaf(C,wd_*np.array([.86,1.04,1.06,1.,.84,.30 if i%3 else .62]),o,lambda t,j=j,fr=f-j,sc=sc:{f'sk{j}_0':(1-fr)*(1-min(1,t*sc*.95)),f'sk{(j+1)%8}_0':fr*(1-min(1,t*sc*.95)),f'sk{j}_1':(1-fr)*min(1,t*sc*.95),f'sk{(j+1)%8}_1':fr*min(1,t*sc*.95)},'rag'+str((i+ly)%3),200+i+20*ly,fold=.10,jag=.12,th=.006,den=.95)
    for i in range(13):   # 어깨 천에서 늘어진 자락
        a=2*np.pi*(i+.5+.2*np.sin(i*3.1))/13;o=V(np.sin(a),0,np.cos(a));y0=HEM(o[0],o[2])+.070;L=(.175+.045*np.sin(i*2.7))*(1. if abs(o[0])<.8 else .7);r0=g.surf(['body','wrap','cape'],y0,a)-.001;r1=g.surf(['body','wrap'],y0-L,a)+.004;b0=V(o[0]*r0,y0,o[2]*r0);t=np.linspace(0,1,5);C=np.array([b0+o*(max(r1-r0,-.05)*x+.034*np.sin(np.pi*min(1,x*.8)))+V(0,-L*x,0)+V(np.cos(a),0,-np.sin(a))*.020*np.sin(x*2.4+i) for x in t])
        leaf(C,(.072+.012*np.sin(i*1.9))*np.array([.95,1.08,1.02,.80,.16 if i%2 else .42]),o,'x' and (lambda t:{'chest':1.}),'ragp',600+i,fold=.12,jag=.12,th=.007,den=1.)
    for i in range(9):   # 목둘레에서 덮어 내린 윗자락
        a=2*np.pi*(i+.2+.25*np.sin(i*2.1))/9;o=V(np.sin(a),0,np.cos(a));y0=1.405-.055*np.cos(a);L=.185+.035*np.sin(i*1.7);t=np.linspace(0,1,5);C=[]
        for x in t:
            y=y0-L*x;r=g.surf(['cape','body','pat'],y,a);C.append(V(o[0]*r,y,o[2]*r)+o*(.004+.012*np.sin(np.pi*min(1,x*.9))))
        leaf(np.array(C),(.090+.014*np.sin(i*1.9))*np.array([.80,1.05,1.05,.86,.18 if i%2 else .50]),o+V(0,.4,0),lambda t:{'chest':1.},'ragp',640+i,fold=.10,jag=.12,th=.007,den=1.)
    # 노끈 끝, 새끼줄 끝의 풀린 올
    t=np.linspace(0,1,6)
    for nm,A,B,C_ in (('ra',V(.612,.700,.290),V(.60,.60,.325),V(.605,.48,.325)),('rb',V(.660,.700,.290),V(.675,.62,.330),V(.68,.52,.335)),('rc',V(-.025,.940,.236),V(-.04,.820,.262),V(-.045,.70,.280)),('rd',V(.025,.940,.236),V(.045,.850,.258),V(.055,.76,.275))):
        P_=np.array([cr([A,B,C_],x*2) for x in t]);bn=lambda x,nm=nm:{nm+'0':1-np.clip((x-.30)/.4,0,1),nm+'1':np.clip((x-.30)/.4,0,1)}
        for N_ in ((0,.1,1),(1,.1,0)):leaf(P_,np.array([.013,.013,.013,.013,.015,.022]),V(*N_),bn,'twine',400,fold=.0,th=.011,den=.8)
    e=HAND['R'];w=J['haR'][1];d=nz(e-w)
    for i,(x,z) in enumerate(((-.03,.02),(.01,.05),(.03,-.02),(-.01,-.05))):
        P_=np.array([cr([w+d*.055+V(x*.4,0,z*.4),e+d*.10+V(x,0,z),e+d*.21+V(x*2,0,z*2)],u*2) for u in t]);leaf(P_,np.array([.028,.032,.032,.028,.020,.004]),V(x*20-.3,0,z*20),lambda x_,i=i:{f'fr{i}0':1-np.clip((x_-.35)/.4,0,1),f'fr{i}1':np.clip((x_-.35)/.4,0,1)},'rag'+str(i%3),430+i,fold=.15,jag=.15,th=.008,den=.9)
TC=dict(pale=V(158,150,148),mid=V(104,99,106),dark=V(80,76,84),rope=V(146,110,66))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='twine':t=lu[:,1];c=np.tile(TC['rope'],(m,1))*(.80+.30*np.sin(t*70+lu[:,0]*2))[:,None];return mixc(c,(112,80,46),np.clip((t-.86)/.1,0,1)*.6)*np.where(I>=p['half'],.72,1.)[:,None]
    if k[:3]=='rag':
        u,t=lu[:,0],lu[:,1];b=TC['pale'] if k[3]=='p' else (TC['mid'],TC['pale']*.86,TC['dark']*1.12)[int(k[3])];f=fbm(q,26,p['seed']%9);we=np.sin(u*46)*np.sin(t*120);c=mixc(np.tile(b,(m,1)),b*V(.55,.54,.60),np.clip(.30+f,0,1)*.6);c=c*(1+.07*we)[:,None];c=mixc(c,b*1.30+10,np.clip((np.abs(u)-.86)/.08,0,1)*.45+np.clip((t-.93)/.05,0,1)*.35);return c*(np.clip((.85 if k[3]=='p' else .50)+t*1.5,0,1)*np.where(I>=p['half'],.62,1.)*(.93+.14*f))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,4,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T
    if k=='rope':c=np.tile(TC['rope'],(m,1))*(1+.34*np.sin((x*1.1+y*1.3+z*1.0)*230))[:,None];c=mixc(c,(92,64,40),np.clip(ao*1.4-.25,0,1)*.8);c=mixc(c,(186,150,98),np.clip(cv*1.1,0,1)*.4);return finish(c,N,n,ao*.8,cv,cw,1.,1.)
    b=TC[k];we=np.sin((x+z*.6)*560)*np.sin(y*560);c=mixc(np.tile(b,(m,1)),b*V(.60,.58,.64),np.clip(.26+f0*.8+f1*.45,0,1)*.62);c=mixc(c,b*1.28+12,np.clip(cv*1.3+cw*.12+.12*f2-.08,0,1)*.55);c=c*(1+.075*we)[:,None];c=mixc(c,(84,66,56),np.clip(f1*1.3+.35*f0-.42,0,1)*.42);c=mixc(c,(24,20,26),np.clip(ao*1.35-.22,0,1)*.78)
    if p['id']=='cape':
        h=HEM(x,z);c=mixc(c,(54,48,54),np.clip(1-np.abs(y-h-.040-.006*np.sin(np.arctan2(x,z)*60))/.0055,0,1)*.6)   # 밑단 바늘땀
        for u0 in (.55,-.95,2.5,-2.3):   # 어깨 천의 이음매
            d_=np.abs(np.arctan2(x,z+.03)-u0)*.2;c=mixc(c,(58,52,58),np.clip(1-d_/.006,0,1)*.7);c=mixc(c,(50,44,50),np.clip(1-np.abs(d_-.012)/.012,0,1)*(np.abs(np.sin(y*150))>.86)*.7)
        for x0,y0,s_ in ((.02,1.245,1),(-.205,1.235,1),(.215,1.255,1)):
            X=x-x0;Y=y-y0;c=mixc(c,(46,40,46),np.clip(1-np.minimum(np.abs(X-Y),np.abs(X+Y))/.0065,0,1)*(np.maximum(np.abs(X),np.abs(Y))<.030)*(z>0)*.85)
    if p['id']=='pat':ed=np.clip(1-np.abs(np.sin((x*.8+y+z*.4)*150))/.35,0,1);c=mixc(c,(190,176,160),ed*np.clip(cv*2,0,1)*.4)
    c=c*np.interp(y,[.03,.30],[.80,1.])[:,None];return finish(c,N,n,ao,cv,cw,1.1,1.)
# ── 동작
ST=dict(hip=(.01,-.045,0),hipR=(8,-6,2),spine=(5,-2,1),chest=(10,-4,2),neck=(4,0,0),head=(-10,10,-2),fL=(.02,0,.090,0,14),fR=(-.03,0,-.100,0,20),aL=(.660,-.460,.190),aR=(-.560,-.310,.110),poL=(1,.10,-.55),poR=(-1,-.10,-.7),shL=(0,0,0),kn=.4)
def idle(t):
    """자루 주먹의 무게에 왼쪽으로 처진 채 느리게 숨 쉰다. 매듭 머리가 갸웃거린다"""
    p=t/3.2;return plus(ST,hip=(.016*S_(p,.05),.012*S_(p),0),hipR=(1.2*S_(p,-.04),2.0*S_(p),1.4*S_(p,.05)),chest=(2.8*S_(p,-.10),2.4*S_(p,-.06),-1.6*S_(p)),head=(2*S_(p,-.2),9*S_(p,-.25),5*S_(p,-.18)),aL=(.008*S_(p,-.2),.016*S_(p,-.18),.020*S_(p,-.1)),aR=(-.012*S_(p,-.2),.020*S_(p,-.22),.028*S_(p,.05)))
WT=1.20
def walk(t):
    """절룩이며 걷는다. 왼쪽을 디딜 때 자루 주먹이 앞으로 쏠리고, 새끼줄 팔이 뒤늦게 흔들린다"""
    p=t/WT;b=dict(ST);im=np.exp(-((2*(p+.0))%1)*7);b.update(fL=np.add(foot(p,.225,.62,.105,14,24,14,-.05),(.004,0,.01,0,0)),fR=np.add(foot(p+.5,.200,.60,.120,12,26,16,.05),(-.004,0,.0,0,0)))
    b.update(hip=(.038*S_(p,-.03)+.012,-.072-.022*C_(2*p,-.08)-.016*im,.02),hipR=(13+2*S_(2*p,.05),-13*C_(p,-.02),5*S_(p,-.04)+2),spine=(7,4*C_(p,-.06),-2.5*S_(p,-.06)),chest=(14+3.5*S_(2*p,-.14),17*C_(p,-.11),-4*S_(p,-.10)+2),neck=(2,0,0),head=(-22-3*S_(2*p,-.2),-8*C_(p,-.09),6*S_(p,-.2)),aL=(.650,-.440+.030*S_(2*p,-.2),.215-.210*C_(p,-.10)),aR=(-.560,-.290+.030*S_(2*p,-.2),.120+.200*C_(p,-.06)));return b
wl=(.70,.53,.22)
AT=track([(0,dict(ST,gL=0,gR=0,wL=wl)),
 (.13,dict(hip=(.025,-.095,-.050),hipR=(10,16,1),spine=(5,8,0),chest=(8,16,2),head=(-14,-24,0),gL=.55,wL=(.74,.56,-.06),aR=(-.50,-.20,.26),fL=(.03,0,.060,0,24),fR=(-.03,0,-.100,0,14))),
 # 몸을 왼쪽 뒤로 크게 비틀어 자루를 끌어 올린다
 (.28,dict(hip=(.045,-.085,-.150),hipR=(1,36,2),spine=(0,12,0),chest=(-6,26,5),head=(2,-52,0),gL=1,wL=(.66,.94,-.50),poL=(.8,.2,-.4),aR=(-.36,-.06,.36),fR=(-.03,.08,.10,-8,12),fL=(.03,0,.02,0,34))),
 (.40,dict(hip=(.050,-.080,-.195),hipR=(-2,42,2),spine=(-1,14,0),chest=(-8,30,6),head=(4,-60,0),wL=(.60,1.02,-.60),aR=(-.34,-.04,.36),fR=(-.03,.10,.08,-10,12),fL=(.03,0,.0,4,36))),
 (.455,dict(hip=(.0,-.110,.040),hipR=(9,8,0),spine=(4,0,0),chest=(6,2,0),head=(-14,-8,0),wL=(.52,1.08,.20),poL=(1,.0,-.3),aR=(-.46,-.16,.16),fR=(-.03,.035,.32,-6,14),fL=(.03,0,-.02,14,30))),
 # 허리까지 돌려 자루 주먹을 곧게 내지른다
 (.50,dict(hip=(-.035,-.165,.185),hipR=(13,-30,-2),spine=(7,-12,0),chest=(9,-22,-2),head=(-24,54,0),wL=(.14,1.04,1.06),poL=(1,-.05,-.1),shL=(-.02,.0,.06),aR=(-.58,-.16,-.26),fR=(-.03,0,.34,0,14),fL=(.04,0,-.08,32,26))),
 (.55,dict(hip=(-.038,-.178,.200),hipR=(14,-33,-2),chest=(10,-25,-2),head=(-25,58,0),wL=(.12,1.01,1.09),aR=(-.58,-.13,-.30))),
 (.70,dict(hip=(-.035,-.165,.185),hipR=(13,-29,-2),spine=(7,-11,0),chest=(9,-20,-2),head=(-24,50,0),gL=1,wL=(.16,1.00,1.04),shL=(-.02,0,.05),aR=(-.57,-.20,-.20),fR=(-.03,0,.34,0,14),fL=(.04,0,-.08,28,26))),
 (.85,dict(hip=(.0,-.095,.060),hipR=(10,-10,0),spine=(6,-4,0),chest=(11,-8,0),head=(-14,20,0),gL=.45,wL=(.62,.60,.50),shL=(0,0,0),poL=ST['poL'],aR=(-.56,-.29,.02),fR=(-.03,.055,.10,4,18),fL=(.03,0,.03,8,18))),
 (.94,dict(gL=0,fR=(-.03,0,-.095,0,20),fL=(.02,0,.085,0,14))),(1.,dict(ST,gL=0,gR=0,wL=wl))],1.)
HT=track([(0,ST),(.05,dict(hip=(.0,-.055,-.090),hipR=(-6,-12,-3),spine=(-4,-4,0),chest=(-8,-16,-4),head=(-22,-14,12),aL=(.70,-.38,.10),aR=(-.62,-.10,.0))),(.14,dict(hip=(.02,-.085,-.060),hipR=(12,-2,3),chest=(18,2,4),head=(14,8,-10),aL=(.64,-.48,.23),aR=(-.54,-.35,.18))),(.27,dict(hip=(.01,-.055,-.025),chest=(9,-3,1),head=(-6,12,0))),(.44,ST)],.44)
# 실이 풀리듯 무릎부터 꺾이고, 자루에 끌려 앞으로 무너진다
DT=track([(0,dict(ST)),(.10,dict(hip=(.0,-.055,-.085),hipR=(-8,-8,-3),spine=(-4,-3,0),chest=(-10,-12,-4),head=(-24,-10,10),aL=(.72,-.34,.10),aR=(-.66,-.04,.0))),
 (.36,dict(hip=(.02,-.250,-.010),hipR=(12,4,5),spine=(9,2,2),chest=(18,4,5),head=(16,6,-14),aL=(.66,-.40,.18),aR=(-.52,-.34,.20),fL=(.03,0,.09,16,18),fR=(-.03,0,-.18,40,18),limp=.2)),
 (.54,dict(hip=(.03,-.385,.02),hipR=(16,6,4),spine=(12,2,2),chest=(20,4,4),head=(10,8,-20),aL=(.63,-.40,.20),aR=(-.50,-.30,.24),fL=(.03,.0,-.20,62,14),fR=(-.03,0,-.27,62,14),limp=.35)),
 (.80,dict(hip=(.04,-.420,.10),hipR=(46,4,3),spine=(14,0,1),chest=(20,2,2),head=(-4,14,-24),aL=(.60,-.20,.14),aR=(-.54,-.04,.34),fL=(.03,.0,-.38,72,14),fR=(-.03,0,-.42,74,14),limp=.6)),
 (1.00,dict(hip=(.05,-.430,.16),hipR=(68,2,3),spine=(10,0,1),chest=(10,2,2),head=(-14,24,-26),aL=(.62,.04,.0),aR=(-.60,.16,.10),fL=(.04,.0,-.46,78,14),fR=(-.04,0,-.50,78,14),limp=.9)),
 (1.12,dict(hip=(.05,-.412,.165),hipR=(66,2,3),chest=(7,2,2))),(1.26,dict(hip=(.05,-.435,.17),hipR=(69,2,3),chest=(11,2,2),limp=1.)),(1.6,dict(chest=(12,2,2),head=(-15,26,-27)))],1.6)
def clips():
    OPT.update(sole=((-.130,.300),(-.130,-.085)),leg=.14,floor=.03);return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.92,1.10,.92)
