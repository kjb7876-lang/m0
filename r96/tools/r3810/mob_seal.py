"""성벽 침식 봉인병(relief152): 갈라진 돌로 된 거인. 곱슬머리와 찌푸린 얼굴, 한쪽 어깨에 두른 해진 돌 천, 두 손에 쥔 소용돌이 무늬 돌망치. 무겁게 걷다가 망치를 크게 휘둘러 내리친다."""
from core import *
from core import _two
from anim import *
from bake import fbm,mixc,field,finish,noise3
from manhead import manhead,face_paint
from scipy.spatial import cKDTree
def skeleton():
    human(hip=.84,spine=.97,chest=1.11,neck=1.415,head=1.462,sx=.300,sy=1.345,sz=-.020,el=(.450,1.075,-.050),wr=(.508,.835,.020),tx=.125,ty=.80,kn=(.160,.470,.040),an=(.182,.125,-.015),toe=.185,palm=.090,fingers=False)
    ring(10,.945,.200,.170,.40,(.030,.060),K=95.,C=8.5,g=.5)
G=Grid((-.66,-.01,-.36),(.66,1.60,.40),.0068);H=Grid((-.17,1.36,-.17),(.17,1.79,.21),.0044)
HC=V(0,1.584,.056);HS=1.10
HM={}
def shape():
    g=G;Z=(0,0,1);h=H
    # 머리: 얼굴과 곱슬머리
    manhead(h,HC,HS,k='face',gaunt=.4,stern=1.7,wide=1.04);h.cone('face',(0,1.40,-.010),(0,1.53,.012),.108,.092,.02)
    for s in (1,-1):h.cone('face',(s*.078,1.530,.005),(s*.022,1.41,.080),.024,.024,.02)
    # 납작한 돌 조각이 비늘처럼 겹친 머리카락
    r_=np.random.default_rng(3);N=150
    for i in range(N):
        y=1-1.45*(i+.5)/N;a=i*2.39996;rr=np.sqrt(max(0,1-y*y));o=V(rr*np.sin(a),y,rr*np.cos(a))
        if o[2]>.50 and o[1]<.62 or (o[2]>-.05 and o[1]<.10) or o[1]<-.42:continue
        c=HC+(V(0,.036,-.016)+o*V(.082*.98,.087,.096))*HS;t=r_.uniform(.85,1.2);dn=nz(V(0,-1,-.25)-o*(V(0,-1,-.25)@o)+r_.normal(0,.35,3)*.6);dn=nz(dn-o*(dn@o));oo=nz(o+dn*.42);dn=nz(dn-oo*(dn@oo));h.slab('hair',c+o*.004,np.stack([np.cross(dn,oo),dn,oo],1),V(.0155,.0215,.0085)*t,.0045,(0,-.45),sm=.001)
    h.ball('hair',HC+V(0,.040,-.022)*HS,.080*HS,.004,(.98,1.0,1.14));h.F['hair']=np.maximum(h.F['hair'],-(h.F['face']-.12*0+.002)*0-9);h.F['all']=np.minimum(h.F['face'],h.F['hair'])
    # 몸통: 두꺼운 가슴, 등, 허리
    g.cone('body',(0,1.300,-.020),(0,1.10,.0),.192,.168,.06,(1.22,1,.96));g.cone('body',(-.205,1.335,-.022),(.205,1.335,-.022),.116,.116,.06);g.cone('body',(0,1.10,.0),(0,.93,.0),.168,.178,.04,(1.16,1,.94));g.cone('body',(0,1.36,-.040),(0,1.45,-.018),.150,.118,.07)
    for s in (1,-1):
        g.cone('body',(s*.055,1.280,.112),(s*.175,1.300,.080),.072,.076,.040);g.cone('body',(s*.11,1.24,-.145),(s*.17,1.34,-.125),.066,.072,.04)   # 가슴 근육, 등
        g.cone('body',(s*.044,1.18,.126),(s*.040,1.03,.124),.042,.042,.030)
    g.cone('body',(-.04,.90,-.01),(.04,.90,-.01),.142,.142,.05)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];m=lambda x,y,z:V(s*x,y,z);d=nz(w-e);u=nz(e-a);f_=nz(V(0,0,1)-u*u[2]);z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s
        g.ball('body',a+m(.018,.004,0),.122,.04,(1,1,1.05));g.cone('body',a,e,.100,.082,.03);g.cone('body',a*.62+e*.38+f_*.040,a*.28+e*.72+f_*.034,.070,.060,.03);g.cone('body',a*.6+e*.4-f_*.038,a*.25+e*.75-f_*.030,.064,.054,.03);g.ball('body',e-f_*.012,.080,.02)
        g.cone('body',e,e*.62+w*.38,.080,.090,.03);g.cone('body',e*.62+w*.38,w+d*.005,.090,.056,.03);g.cone('body',e*.9+w*.1+xo*.022,e*.45+w*.55+xo*.016,.044,.034,.03)
        # 주먹: 망치 자루를 감아쥠
        R=np.stack([np.cross(d,z),d,z],1);C=HAND[n];g.slab('ha'+n,w+d*.050+xo*.014,R,(.030,.050,.056),.018,(0,-.05),sm=.02);g.cone('ha'+n,w-d*.02,w+d*.03,.048,.046,.02)
        for i in range(4):
            q=z*(.044-.0295*i);A=[w+d*.090+xo*.030+q,w+d*.122+xo*.008+q,w+d*.120-xo*.026+q,w+d*.088-xo*.036+q]
            for x_,(p0,p1) in enumerate(zip(A,A[1:])):g.cone('ha'+n,p0,p1,.0180-.0012*x_,.0170-.0012*x_,.003)
        g.cone('ha'+n,w+d*.040+z*.050-xo*.010,w+d*.070+z*.056-xo*.038,.0200,.0175,.004);g.cone('ha'+n,w+d*.070+z*.056-xo*.038,w+d*.098+z*.026-xo*.050,.0175,.0150,.003)
        # 돌망치
        C=w+d*.094-xo*.006;k_='hm'+n;g.cyl(k_,C-z*.135,C+z*.16,.0215,rd=.004);g.cyl(k_,C-z*.165,C-z*.115,.031,.033,rd=.010);RH=np.stack([xo*s,z,np.cross(xo*s,z)],1);HM[n]=(C+z*.205,RH);g.slab(k_,C+z*.205,RH,(.060,.062,.112),.012,ch=.030,sm=.003)
        for v in (1,-1):g.slab(k_,C+z*.205+RH[:,2]*v*.088,RH,(.0655,.0675,.010),.004,ch=.030,sm=.002)
        # 다리: 돌 각반과 뭉툭한 신
        g.cone('body',t+V(0,.02,0),k,.128,.092,.04,(1,1,1.05));g.ball('body',k+V(0,.0,.030),.078,.03);g.cone('body',k,k*.55+c*.45,.086,.094,.03);g.cone('body',k*.6+c*.4+V(0,0,-.024),k*.4+c*.6+V(0,0,-.018),.062,.058,.03);g.cone('body',k*.55+c*.45,c+V(0,.02,0),.094,.070,.03)
        for v in (.36,.60,.80):q=k*(1-v)+c*v;g.cyl('body',q+V(0,.030,0),q-V(0,.022,0),.092-.016*v+.006,.100-.016*v+.006,rd=.006,sm=.006,sq=(1,1.05))
        f='ft'+n;g.cone(f,c+V(0,-.02,-.030),T+V(0,.040,-.060),.078,.066,.04,(1.04,1,1));g.cone(f,c+V(0,.03,0),c,.074,.078,.03);g.cone(f,T+V(0,.040,-.075),T+V(0,.022,-.015),.068,.052,.03,(1.10,.95,1));o=.5*(c+T);g.slab(f,V(o[0],.014,o[2]-.008),np.eye(3),(.076,.014,.160),.006,ch=.055,sm=.004)
    arm=lambda k:k[:2] in('ha','hm');g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)]+[g.F['body']],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    p=lambda k,t,b,kind='stone',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p('body',4300,lambda P:wbody(P,.028),ao='all');p('face',1500,hw,'face',h,ao='all',den=1.45);p('hair',2300,'head','hair',h,ao='all',den=.75)
    for n in 'LR':p('ha'+n,760,'ha'+n,ao='arm');p('hm'+n,300,'ha'+n,'ham',hard=36,ao='arm',den=1.1);p('ft'+n,420,lambda P,n=n:boot(P,n),ao='all')
    # 어깨에 겹쳐 얹은 해진 천
    for n,s in (('L',1),('R',-1)):
        a,e=J['ua'+n][1],J['fa'+n][1];d=nz(e-a+V(s*.02,0,0));z=nz(V(0,0,1.)-d*d[2]);x=np.cross(d,z)
        for lay,(u0,R0,L0,fl) in enumerate(((-.120,.012,.165,.125),(-.072,.085,.165,.060))):
            nu=18;tt=teeth(nu,30+lay+4*(s>0),.20)
            def f(an,t,i,u0=u0,R0=R0,L0=L0,fl=fl,tt=tt,d=d,x=x,z=z,a=a,lay=lay):
                o=x*np.sin(an)+z*np.cos(an);return a+d*(u0+L0*tt[i]*t)+o*(R0+(fl)*np.sin(min(1,t*1.25)*1.57)+.006*np.sin(an*6+lay)*t),nz(o-d*.35)
            cloth(f,nu,4,lambda A:wbody(A,.05),60+lay+4*(s>0),'rag')
    # 띠: 왼어깨에서 오른 허리로. 가슴과 등을 따라 붙는다
    for lay,(dx,w0,w1,sd) in enumerate(((.0,.118,.080,1),(-.150,.060,.052,2))):
        for zs in (1,-1):
            rows=[]
            for t in np.linspace(0,1,13):
                c=V(.120+dx*.6,1.400-.02*lay)*(1-t)+V(-.150+dx*.1,1.015)*t;c=c+V(0,-.02*np.sin(t*np.pi));w=w0*(1-t)+w1*t;nn=nz(V(.415,.300));rows.append([tuple(c+nn*w*u+V(0,.004*np.sin(t*17+u*3))) for u in (1,.5,0,-.5,-1)])
            plate(g,['body'],rows,lambda A:wbody(A,.04),'sash',sd+2*(zs<0),off=.010+.010*(1-lay),th=.012,zs=zs)
    # 허리띠 세 겹
    for i,(y,r_i) in enumerate(((.985,.004),(.950,.012),(.918,.006))):
        def f(an,t,j,y=y,r_i=r_i,i=i):
            o=V(np.sin(an),0,np.cos(an));yy=y+.030*(.5-t)*2+.010*np.sin(an*2+i*2.1);r=g.surf(['body'],yy,an)+.010+r_i+.010*np.sin(t*np.pi);return V(o[0]*r,yy,o[2]*r),o
        cloth(f,22,3,lambda A:wbody(A,.04),80+i,'sash',th=.010)
    # 허리 자락 세 겹, 앞은 길게 늘어짐
    fr=lambda u:np.exp(-(np.minimum(abs(u-.03),abs(u-1.03))/.10)**2)
    drape(g,['body'],0,2*np.pi,30,6,.925,lambda u:.330+.085*fr(u)+.035*np.sin(u*2*np.pi*4+1),.014,lambda u:.24,'tail',41,ns=10,seg0=.47,L0=.40,wav=.018,th=.010,jag=.05,over=.80,den=1.)
    drape(g,['body'],0,2*np.pi,28,4,.935,lambda u:.205+.04*np.sin(u*2*np.pi*3+2.),.030,lambda u:.34,'tail',42,ns=10,seg0=.47,L0=.40,wav=.018,th=.010,jag=.07,over=.80,den=1.)
def teeth(n,sd,am):
    r=np.random.default_rng(sd);return np.where(np.arange(n)%2,1-am*r.uniform(.3,1.2,n),1+am*r.uniform(.1,1.,n))
def cloth(f,nu,nv,W,sd,kind='tail',den=1.,th=.008):
    A=[];O=[];uv=[];uw=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):
                a=2*np.pi*(i%nu)/nu;t=it/nv;p_,o=f(a,t,i%nu);A.append(p_+(o*th*(1 if 0<it<nv else 0) if side>0 else 0));O.append(o);uv.append((2*i/nu-1,t));uw.append((2*np.pi*i/nu*.15,t*.18))
    A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(uw),kind,sd,den,np.array(O))
def hw(P):
    t=np.clip((P[:,1]-1.440)/.070,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['head']]=t;W[:,IX['neck']]=(1-t);return W
def boot(P,n):
    k,c=J['si'+n][1],J['ft'+n][1];W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.125)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
r0=np.random.default_rng(8);SEED=r0.uniform((-.75,-.05,-.5),(.75,1.9,.5),(5200,3));TREE=cKDTree(SEED);VAL=r0.uniform(0,1,len(SEED))
def cells(q,s=1.):
    """갈라진 돌 조각: 금(0~1), 조각마다 다른 밝기"""
    w=q*s+.012*np.stack([noise3(q,28,i) for i in (3,4,5)],1);d,i=TREE.query(w,k=2);return np.clip(1.15-(d[:,1]-d[:,0])/.0085,0,1),VAL[i[:,0]]
def rock(q,base,f0,f1,f2,cv,cw,ao,s=1.,ck=1.):
    m=len(q);e,v=cells(q,s);c=np.tile(base,(m,1))*(.91+.16*v)[:,None];c=mixc(c,base*V(.62,.62,.66),np.clip(.35+f0*.8+.4*f1,0,1)*.24);c=mixc(c,(166,132,96),np.clip(fbm(q,6,8)*1.7-.40+.25*(v-.5),0,1)*.26);c=mixc(c,(112,118,128),np.clip(fbm(q,7,12)*1.5-.45,0,1)*.16);c=c*(1+.07*f2)[:,None]
    c=mixc(c,(172,164,152),np.clip(cv*1.0+cw*.08+.10*f2-.05,0,1)*.45);c=mixc(c,(42,39,40),np.clip(ao*1.2-.25+.25*f1,0,1)*.55);return mixc(c,(38,35,37),e*ck*np.clip(.45+f1*.9,.12,1)*.62)
ST0=V(118,113,107)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('tail','rag','sash'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);sd=p.get('seed',0);c=rock(q,ST0*V(1.03,1.0,.95),f0,f1,f2,0*f1,0*f1,.05+0*f1,1.,.45);sh=.92+.26*np.clip(n@V(-.45,.45,.75),-.5,1);inn=I>=p['half']
        if k=='sash':
            v=np.sin(t*0+u*7+1.6*np.sin(t*5+sd)+1.2*f0) if p.get('seed',0)<20 else np.sin(t*9+1.5*np.sin(u*9+sd)+f0);s=1+.26*v;e=(np.clip((abs(u)-.90)/.1,0,1) if sd<20 else 0*u);c=mixc(c,(168,157,140),np.clip(v-.55,0,1)*.6+e*.35);return c*np.where(inn,.5,1.)[:,None]*(s*sh)[:,None]
        a=np.arctan2(q[:,0],q[:,2]) if k=='tail' else (u+1)*np.pi+sd;fr=9 if k=='tail' else 5;v=np.sin(a*fr+1.7*np.sin(t*2.4+a*2)+1.1*f0);s=(1+.30*v*np.clip(t*1.8,.25,1))*np.clip(.55+t*1.2,0,1);c=mixc(c,(166,154,136),np.clip(v-.5,0,1)*.45);e=np.clip((t-.88)/.10,0,1);c=mixc(c,(186,170,146),e*np.clip(.6+f1,0,1)*.65)
        if k=='tail' and sd==41:b=(t>.80)*(t<.90)*(q[:,2]>.05);c=mixc(c,(58,54,52),b*(np.sin(a*70)>.1)*.55+np.clip(1.2-abs(t-.78)/.008,0,1)*.4*(q[:,2]>.05))
        return c*np.where(inn,.42 if k=='tail' else .62,1.)[:,None]*(s*sh)[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,15,1),fbm(Q,55,4);x,y,z=q.T
    if k=='face':
        c=rock(Q,ST0*1.18,f0,f1,f2,cv,cw,ao*.7,1.6,.55);c=face_paint(c,q,HC,HS,n,wide=1.04,dark=(46,42,42),lip=(108,102,98),iris=(70,68,68),mix=mixc);X,Y,Z_=((q-HC)/HS).T
        c=mixc(c,(150,146,140),np.exp(-((((abs(X)-.030)/.0165)**2+((Y-.0015)/.0078)**2))*1.2)*(Z_>.04)*.55);ns=np.exp(-((X/.026)**2+((Y+.028)/.024)**2))*(Z_>.06);return finish(c,N,n,ao*(.42-.3*ns),np.maximum(cv,-.5)*(1-.7*ns),cw*(1-.6*ns),.9,.0)
    if k=='hair':return finish(rock(Q,ST0*.80,f0,f1,f2,cv*.6,cw,ao,1.,.2),N,n,ao*1.05,cv,cw,.9,.9)
    c=rock(Q,ST0*(1.02 if k=='ham' else 1.),f0,f1,f2,cv,cw,ao,1.,.5 if k=='ham' else 1.)
    if k=='ham':
        C,R=HM['L' if x.mean()>0 else 'R'];X,Y,Z_=((q-C)@R).T;fa=np.abs(n@R);s_=np.where(fa[:,0]>fa[:,1],Y,X);ok=(abs(Z_)<.074)&(abs(s_)<.036)&(fa[:,2]<.5);r=np.hypot(s_,(Z_+.074)%.049-.0245);sp=np.sin(r*420-np.arctan2(s_*np.where(((Z_+.074)//.049)%2,1,-1),(Z_+.074)%.049-.0245));c=mixc(c,(52,48,48),ok*(r<.024)*np.clip(sp*1.8,0,1)*.75);c=mixc(c,(196,184,166),ok*(r<.024)*np.clip(-sp*1.8-.9,0,1)*.4);c=mixc(c,(54,50,50),np.exp(-((abs(s_)-.040)/.0022)**2)*(abs(Z_)<.078)*(fa[:,2]<.5)*.6)
    return finish(c,N,n,ao*.92,cv,cw,.85,.8)
# ── 동작
ST=dict(hip=(0,-.050,-.010),hipR=(6,-9,0),spine=(7,2,0),chest=(11,6,0),neck=(3,0,0),head=(-12,2,0),fL=(.040,0,.115,0,14),fR=(-.040,0,-.095,0,20),aL=(.450,-.470,.125),aR=(-.450,-.470,.125),poL=(.9,-.1,-.8),poR=(-.9,-.1,-.8),hL=(-14,0,0),hR=(-14,0,0),shL=(0,0,0),shR=(0,0,0),kn=.40)
B=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """돌이 숨 쉬듯 느리게 오르내리다가, 두 망치를 가슴 앞에서 한 번 맞부딪는다"""
    p=t/3.2;w=float(np.clip((p-.42)/.12,0,1)-np.clip((p-.66)/.16,0,1));w=w*w*(3-2*w);k=B(p,.58,.018);o=B(p,.53,.030);d=plus(ST,hip=(.010*S_(p),.010*S_(p,.05),0),chest=(2.4*S_(p,-.06)-3*w,0,-.8*S_(p)),spine=(1.4*S_(p),0,0),head=(1.8*S_(p,-.18)+5*w,6*S_(p,.1)*(1-w),0))
    j=.045*o-.010*k;d['aL']=np.array(ST['aL'])*(1-w)+V(.150+j,-.215,.400)*w+V(0,.010*S_(p,-.12),0);d['aR']=np.array(ST['aR'])*(1-w)+V(-.150-j,-.215,.400)*w+V(0,.010*S_(p,-.2),0);d['hL']=(-14*(1-w)-52*w,0,0);d['hR']=(-14*(1-w)-52*w,0,0);d['head']=np.array(d['head'])+V(5*k,0,0);return d
WT=1.2
def walk(t):
    p=t/WT;b=dict(ST);im=np.exp(-((p*2)%1)*7);b.update(fL=np.add(foot(p,.205,.64,.095,12,28,14,-.035),(.040,0,.01,0,0)),fR=np.add(foot(p+.5,.205,.64,.095,12,28,16,.035),(-.040,0,-.01,0,0)))
    b.update(hip=(.050*S_(p,-.04),-.066-.028*C_(2*p,-.10),-.01+.012*S_(2*p,.1)),hipR=(8+2*S_(2*p,.05),-11*C_(p,-.02),5*S_(p,-.04)),spine=(8+2*S_(2*p,-.05),5*C_(p,-.06),-3.4*S_(p,-.06)),chest=(13+3.4*S_(2*p,-.12),15*C_(p,-.10),-5.5*S_(p,-.09)),neck=(4,0,0),head=(-17-2.5*S_(2*p,-.2)+2*im,-10*C_(p,-.18),4*S_(p,-.2)),
      aL=(.430,-.450+.02*C_(2*p,.1),.130-.19*C_(p,-.08)),aR=(-.430,-.450+.02*C_(2*p,.1),.130+.19*C_(p,-.08)),hL=(-14+14*C_(p,-.18),0,0),hR=(-14-14*C_(p,-.18),0,0));return b
AT=track([(0,ST),
 # 오른 망치를 뒤로 크게 돌려 든다
 (.12,dict(hip=(-.025,-.105,-.050),hipR=(9,-26,1),spine=(9,-8,0),chest=(12,-15,-3),head=(-12,36,0),aR=(-.46,-.30,-.05),aL=(.36,-.22,.30),hR=(-10,0,0),hL=(-40,0,0),gR=0,wR=(-.50,.95,-.18),fL=(.040,.03,.14,-6,12),fR=(-.040,0,-.095,0,26))),
 (.25,dict(hip=(-.040,-.105,-.120),hipR=(4,-36,3),spine=(-2,-13,0),chest=(-6,-24,-7),neck=(0,0,0),head=(0,62,4),gR=1,wR=(-.42,1.72,-.30),hR=(-80,0,0),poR=(-1,.2,-.5),aL=(.26,-.10,.42),hL=(-60,0,0),fL=(.040,.100,.18,-12,10),fR=(-.040,0,-.095,0,32),shR=(0,.05,-.02))),
 (.40,dict(hip=(-.042,-.095,-.145),hipR=(2,-39,3),spine=(-4,-14,0),chest=(-10,-27,-8),head=(3,67,5),wR=(-.38,1.80,-.34),hR=(-95,0,0),fL=(.040,.125,.24,-14,10))),
 (.455,dict(hip=(-.015,-.135,.050),hipR=(10,-6,0),spine=(7,0,0),chest=(10,-2,0),head=(-16,8,0),wR=(-.26,1.72,.44),hR=(-15,0,0),aL=(.40,-.24,.10),fL=(.040,.035,.40,-8,12),fR=(-.040,0,-.095,10,28),poR=(-1,.4,-.3))),
 (.50,dict(hip=(.0,-.205,.170),hipR=(16,19,-1),spine=(13,8,0),chest=(17,19,2),neck=(4,0,0),head=(-30,-42,0),wR=(-.13,.92,1.10),poR=(-1,.3,-.2),hR=(62,0,0),shR=(0,-.02,.06),aL=(.47,-.24,-.18),hL=(-10,0,0),fL=(.040,0,.44,0,12),fR=(-.040,0,-.095,30,30))),
 (.54,dict(hip=(.0,-.235,.182),chest=(22,22,2),wR=(-.12,.78,1.10),hR=(66,0,0),head=(-34,-45,0))),
 # 박힌 채 버틴다
 (.68,dict(hip=(.0,-.228,.170),hipR=(16,17,-1),spine=(13,8,0),chest=(21,19,2),head=(-33,-40,0),wR=(-.12,.77,1.06),poR=(-1,.3,-.2),hR=(64,0,0),shR=(0,-.02,.06),aL=(.47,-.26,-.14),fL=(.040,0,.44,0,12),fR=(-.040,0,-.095,28,28),gR=1,aR=(-.36,-.42,.30))),
 (.84,dict(hip=(-.01,-.115,.060),hipR=(10,-1,0),spine=(9,3,0),chest=(15,7,0),neck=(3,0,0),head=(-18,-8,0),gR=0,aR=(-.40,-.44,.22),wR=(-.32,.72,.42),hR=(0,0,0),hL=(-14,0,0),aL=(.43,-.40,.04),shR=ST['shR'],fL=(.040,.060,.27,6,14),fR=(-.040,0,-.095,4,22),poR=ST['poR'])),(1.,dict(ST,gR=0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.006,-.070,-.070),hipR=(-2,2,2),spine=(-2,5,1),chest=(-6,12,4),head=(-22,-14,-9),aR=(-.45,-.38,.16),aL=(.46,-.40,.12),fL=(.040,0,.115,-8,14))),(.14,dict(hip=(-.01,-.085,-.045),hipR=(9,-6,1),spine=(10,2,0),chest=(17,4,-2),head=(0,8,6),aR=(-.39,-.47,.10),aL=(.40,-.47,.16),fL=(.040,0,.115,0,14))),(.26,dict(hip=(0,-.060,-.020),chest=(12,6,0),head=(-11,2,1))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.0,-.060,-.060),hipR=(-2,0,2),spine=(-2,4,2),chest=(-7,8,4),head=(-20,-8,-8),aR=(-.47,-.34,.14),aL=(.47,-.36,.12),fL=(.040,0,.115,-8,14))),
 (.36,dict(hip=(-.01,-.300,-.010),hipR=(8,-4,-2),spine=(13,0,-1),chest=(18,0,-3),neck=(6,0,0),head=(12,4,8),aR=(-.43,-.36,.22),aL=(.43,-.38,.20),fL=(.040,0,.08,20,12),fR=(-.040,0,-.17,50,12))),
 (.52,dict(hip=(-.01,-.400,.02),hipR=(7,-3,1),spine=(11,0,2),chest=(13,0,3),head=(0,8,10),aR=(-.43,-.34,.24),aL=(.43,-.36,.22),fL=(.040,0,-.27,64,10),fR=(-.040,0,-.31,64,10))),
 (.76,dict(hip=(-.01,-.392,.05),hipR=(15,-2,0),spine=(15,0,0),chest=(21,0,1),neck=(10,0,0),head=(16,4,4),aR=(-.44,-.28,.26),aL=(.44,-.30,.26),hL=(-30,0,0),hR=(-30,0,0),poL=(1,.2,-.3),poR=(-1,.2,-.3))),
 (1.02,dict(hip=(-.01,-.615,.18),hipR=(66,-2,2),spine=(12,0,2),chest=(8,0,3),neck=(-4,0,0),head=(-16,16,8),aR=(-.50,.04,.10),aL=(.50,.02,.10),hL=(0,0,0),hR=(0,0,0),fL=(.040,0,-.55,72,10),fR=(-.040,0,-.59,74,10))),
 (1.12,dict(hip=(-.01,-.596,.185),hipR=(68,-2,2),chest=(4,0,3),head=(-21,20,10))),(1.26,dict(hip=(-.01,-.624,.19),hipR=(70,-2,2),chest=(6,0,3),head=(-14,25,12))),(1.6,dict())],1.6)
def clips():
    OPT.update(sole=((-.124,.200),(-.124,-.110),(-.105,.220)),leg=.150,floor=.10,shin=(.150,.110),follow=.7,vmax=4.5,web=1.35)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.80,.92,.55)   # 게임 화면에서 원화보다 밝고 얼룩져 보여 낮춘다
