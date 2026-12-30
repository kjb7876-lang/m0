"""옥상으로 돌아온 기억 잔향(relief166): 금 간 검은 공 머리, 바람에 휩쓸린 올리브빛 큰 망토, 뻗은 창백한 왼손, 치마 밑에 매달린 종과 패. 망토를 뒤로 부풀렸다가 몸을 눕혀 날아들며 움켜쥔다. 쓰러지면 천이 가라앉고 머리가 굴러 나온다."""
from core import *
from anim import *
from ghost import *
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.560,.045);HR=.215
ST_=[((-.15,1.215,-.09),(-.80,.10,-.60),.56,.085),((-.22,1.02,-.16),(-.84,-.10,-.54),.62,.115),((.05,1.16,-.17),(-.18,.06,-1.),.56,.095),((-.10,.92,-.27),(-.45,-.16,-.88),.62,.125),((.20,.90,-.24),(.30,-.20,-.93),.54,.110),((-.32,.72,-.17),(-.86,-.26,-.44),.50,.120)]
CM=[(-.52,'bell'),(-.12,'leaf'),(.30,'tag'),(.72,'bell'),(2.55,'bell'),(3.10,'leaf'),(3.70,'tag')]
def skeleton():
    human(hip=.86,spine=.97,chest=1.08,neck=1.290,head=1.345,sx=.165,sy=1.205,sz=.0,el=(.330,1.030,.060),wr=(.470,.920,.230),tx=.05,ty=.80,kn=(.06,.60,.06),an=(.06,.42,-.02),toe=.10,palm=.080,fingers=True)
    ring3(10,.900,.215,.200,.72)
    J['wn']=('chest',V(0,1.05,-.10));J['wh']=('hips',V(0,.72,-.10))
    for i,(b,d,L,w) in enumerate(ST_):b=V(*b);d=nz(V(*d));chain(f'st{i}_','wn' if b[1]>.9 else 'wh',[b,b+d*L*.34+V(0,.012,0),b+d*L*.68,b+d*L+V(0,-.03,0)],'free',K=62.,C=8.5,g=.12,floor=.05)
    for i,(a,k) in enumerate(CM):o=V(np.sin(a),0,np.cos(a));j=int((a/(2*np.pi)*10-.5)%10+.5)%10;b=o*.365+V(0,.430,0);chain(f'cm{i}_',f'sk{j}_1',[b,b+V(o[0]*.012,-.150,o[2]*.012)],'free',K=30.,C=3.,g=1.,floor=.05)
    w=J['haL'][1];e=J['faL'][1];q=e*.30+w*.70;chain('sl','faL',[q+V(.0,-.05,-.03),q+V(.01,-.16,-.06),q+V(.02,-.27,-.08)],'free',K=50.,C=5.,g=.9,floor=.05)
G=Grid((-.50,.20,-.46),(.62,1.40,.48),.0066);H=Grid((-.25,1.31,-.20),(.25,1.80,.29),.0060);C=Grid((-.42,.10,-.46),(.42,.50,.46),.0050);A_=Grid((.20,.72,-.05),(.72,1.14,.50),.0048)
CK=[]
def cracks():
    CK.clear();r=np.random.default_rng(3);T=nz(V(.22,.97,.10))
    def path(A,n=8,am=.10):
        A=[nz(V(*a)) for a in A];P=[]
        for a,b in zip(A,A[1:]):
            for k in range(n):P.append(nz(a*(1-k/n)+b*k/n+r.normal(0,am if P else 0,3)*.7))
        return np.array(P+[A[-1]])
    CK.extend([path([T,(.42,.62,.66),(.62,.05,.78),(.80,-.45,.40)],5),path([T,(-.12,.66,.74),(-.52,.20,.83)],6),path([(.42,.62,.66),(-.05,.42,.91)],4),path([(.62,.05,.78),(.30,-.38,.87)],4),path([T,(.30,.60,-.74),(-.10,.05,-1.),(-.30,-.40,-.86)],5),path([(.30,.60,-.74),(.85,.20,-.48)],5),path([(-.10,.05,-1.),(-.80,.25,-.54)],5)])
def crack(D):
    """공 겉면에서 가장 가까운 금까지의 거리(반지름 1 기준)와 굵기"""
    o=np.full(len(D),9.)
    for P in CK:
        for i,(a,b) in enumerate(zip(P,P[1:])):o=np.minimum(o,seg(D,a,b)/(1.15-.6*i/len(P)))
    return o
def shape():
    g=G;h=H;c=C;ar=A_;cracks()
    def ball_(x,y,z):
        X=np.stack(np.broadcast_arrays(x-HC[0],y-HC[1],z-HC[2]),-1);sh=X.shape[:-1];X=X.reshape(-1,3);r=np.linalg.norm(X,axis=1);D=X/np.maximum(r,1e-6)[:,None];o=r-HR;m=np.abs(o)<.03;k=np.full(len(o),9.);k[m]=crack(D[m]);D2=noise3(D[m],3.2,4) if m.any() else 0;o[m]+=.011*np.clip(1-k[m]/.034,0,1)-.0035*D2;return o.reshape(sh)
    h.add('head',HC-HR,HC+HR,ball_,.001);h.F['all']=h.F['head']
    # 속몸: 천을 받칠 좁은 종 모양
    g.cone('core',(0,1.20,-.01),(0,.90,0),.150,.190,.05,(1.10,1,1));g.cone('core',(0,.90,0),(0,.76,0),.190,.200,.05,(1.06,1,1));g.cone('core',(-.13,1.215,0),(.13,1.215,0),.070,.070,.05);g.cone('core',(0,1.20,0),(0,1.34,.02),.110,.120,.04);g.F['all']=g.F['core']
    ar.cone('slv',J['uaL'][1],J['faL'][1],.062,.056,.03);claw(ar,'L',1,1.05,1.32);ar.F['arm']=np.min([ar.F[k] for k in ar.F],0)
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,[k],t,b,kind,id=k,**z)
    p('core',420,lambda P:wbody(P,.045,tuple(ARM)+('head','thL','thR','siL','siR','ftL','ftR')),'inner',ao='all',den=.35);p('head',1300,'head','stone',h,ao='all',den=1.15)
    for k,t in (('ha',300),('k1',250),('k2',260),('tb',130)):p(k+'L',t,k+'L','skin',ar,ao='arm',den=1.1)
    zz=nz(V(-.55,0,-.8))
    # 겹천: f 를 만드는 틀. 높이마다 반지름, 큰 주름, 밑단 이
    def tier(y0,y1,R,nu,nv,sd,am,per,fold,nf,kind='cloth',lean=0.,W=None,ph=0.,ov=.0,th=.008):
        tt=teeth(nu,sd,am,per);Y=[r[0] for r in R]
        def f(a,t,i):
            y=y0-(y0-y1)*tt[i]*t*(1-(.20*np.exp(-((a+np.pi)%(2*np.pi)-np.pi)**2/.5) if sd==42 else 0));yy=-y;rx=np.interp(yy,[-v for v in Y],[r[1] for r in R]);rz=np.interp(yy,[-v for v in Y],[r[2] for r in R]);sn,cs=np.sin(a),np.cos(a);s=np.sin(a*nf+ph+1.3*np.sin(a*2+sd)+3.0*t);w=fold*np.clip(t*1.3,.10,1)*(s-.35*np.cos(2*(a*nf+ph)+t))+.4*fold*t*np.sin(a*(nf*2+3)+sd);o=nz(V(sn/rx,.18,cs/rz));return V(sn*rx,y,cs*rz)+V(o[0],0,o[2])*w+zz*lean*t*t*(1+.3*s),o
        cloth(f,nu,nv,W or (lambda P:rw(P,skip=('head',)+tuple(ARM),up=.24)),sd,kind,1.,th)
    tier(.72,.22,[(.72,.27,.26),(.45,.345,.335),(.0,.40,.39)],36,5,41,.18,3,.030,5,'inner',.03)
    tier(1.02,.40,[(1.02,.215,.205),(.80,.30,.285),(.50,.415,.395),(.2,.50,.48)],46,8,42,.17,4,.040,6,'cloth',.07,ph=.8)
    tier(1.225,.66,[(1.225,.175,.165),(1.10,.265,.225),(.85,.345,.315),(.55,.44,.42)],42,7,43,.16,3,.036,5,'cloth',.08,ph=2.1)
    tier(1.300,.93,[(1.300,.165,.165),(1.19,.255,.225),(.95,.325,.285)],38,5,44,.15,3,.028,6,'cloth',.05,ph=3.6)
    # 깃: 머리를 받치는 벌어진 두 겹
    for lay,(yb,yt,rb,rt,sd) in enumerate(((1.255,1.415,.150,.272,51),(1.265,1.345,.160,.300,52))):
        tt=teeth(34,sd,.20,2)
        def f(a,t,i,yb=yb,yt=yt,rb=rb,rt=rt,tt=tt,lay=lay):s=np.sin(a*5+lay*2+1.2*np.sin(a*2));r=rb+(rt-rb)*t**.8+.016*t*s;y=yb+(yt-yb)*t*(1+.10*s)*tt[i]-.045*t*np.clip(np.cos(a),0,1)**2-(.05*t**3*(1+s) if lay else 0);o=nz(V(np.sin(a),-.7,np.cos(a)));return V(np.sin(a)*r,y,np.cos(a)*r+.015),o
        cloth(f,34,4,lambda P:wbody(P,.05,tuple(ARM)+('head',)),sd,'cloth',1.,.008)
    # 왼소매: 넓게 늘어진 겹
    a,e,w=(J[k][1] for k in('uaL','faL','haL'));d=nz(w-a)
    for lay,(u,L0,R,fl,sd) in enumerate(((a*.80+e*.20,.215,.105,.050,61),(e*.95+w*.05,.150,.068,.045,62))):
        z=nz(V(0,1.,0)-d*d[1]);x=np.cross(d,z);nu=20;tt=teeth(nu,sd,.18,2)
        def f(an,t,i,u=u,L0=L0,R=R,fl=fl,tt=tt,x=x,z=z):o=x*np.sin(an)+z*np.cos(an);low=np.clip(-o[1]*1.2,0,1);return u+o*(R*min(1,.7+t)+fl*t*t+.012*np.sin(an*4+sd)*t)+d*L0*tt[i]*t*(1-.45*low)+V(0,-1,-.15)*(.20 if lay else .24)*low*t**1.4*tt[i],o
        def W(P,lay=lay,u=u):
            W=wbody(P,.08,('head','hips','spine'));l=np.clip((u[1]-.05-P[:,1])/.46,0,1);k=np.clip(l*1.6-.5,0,1);W=W*(1-l)[:,None];W[:,IX['sl0']]+=l*(1-k);W[:,IX['sl1']]+=l*k;return top4(W)
        cloth(f,nu,5,W,sd,'cloth',1.,.007)
    # 바람에 날리는 띠
    for i,(b,dd,L,wd) in enumerate(ST_):
        b=V(*b);dd=nz(V(*dd));n=8;t=np.linspace(0,1,n);sd=np.cross(dd,V(0,1,0));CC=[b-dd*.05*(1-x)+dd*L*x+V(0,.012+.050*np.sin(x*5.8+i*1.7)*x-.05*x*x,0)+sd*.050*np.sin(x*4+i)*x for x in t];prof=np.array([1.,1.05,1.,.92,.86,.70,.42,.05])
        def B(t,i=i):x=t*3;return {f'st{i}_0':np.clip(1.5-x,0,1),f'st{i}_1':np.clip(min(x-.5,2.5-x),0,1),f'st{i}_2':np.clip(x-1.5,0,1)}
        leaf(CC,wd*prof,nz(V(dd[0]*.3,1,dd[2]*.3)),B,'cloth',70+i,fold=.30,th=.007,nu=2,jag=.20,den=1.)
    # 치마 밑의 종과 패
    for i,(a,k) in enumerate(CM):
        o=V(np.sin(a),0,np.cos(a));b=o*.365+V(0,.430,0);t_=V(np.cos(a),0,-np.sin(a));R=np.stack([t_,V(0,1,0),np.cross(t_,V(0,1,0))],1);q=f'cm{i}';c.slab(q,b+V(0,-.035,0),R,(.009,.045,.004),.002)
        for y in (-.080,-.098):P=[b+V(0,y,0)+(t_ if y<-.09 else o)*np.sin(v)*.010+V(0,np.cos(v)*.012,0) for v in np.linspace(0,2*np.pi,9)];c.tube(q,P,[.0042]*9,.001,m=1)
        B=b+V(0,-.112,0)
        if k=='bell':c.lathe(q,B,[(-.092,.050),(-.084,.056),(-.066,.044),(-.030,.036),(-.010,.028),(.0,.012)],sm=.003);c.lathe(q,B,[(-.10,.046),(-.066,.036),(-.030,.028),(-.018,.010)],cut=True,sm=.002);c.ball(q,B+V(0,-.082,0),.014,.001)
        elif k=='leaf':
            for x,y in ((-.026,-.036),(.026,-.036),(0,-.014),(0,-.058)):c.cyl(q,B+t_*x+V(0,y,0)-o*.007,B+t_*x+V(0,y,0)+o*.007,.024,rd=.003,sm=.003)
            c.cyl(q,B+V(0,-.036,0)-o*.011,B+V(0,-.036,0)+o*.011,.014,rd=.003);c.cone(q,B+V(0,-.075,0),B+V(0,-.100,0),.010,.003,.004)
        else:c.slab(q,B+V(0,-.045,0),R,(.021,.048,.007),.003);c.slab(q,B+V(0,-.095,0)+t_*.012,R@np.array([[.8,-.6,0],[.6,.8,0],[0,0,1.]]),(.014,.016,.02),.001,cut=True)
    c.F['all']=np.min([c.F[k] for k in c.F],0)
    for i,(a,k) in enumerate(CM):p(f'cm{i}',{'bell':230,'leaf':170,'tag':110}[k],f'cm{i}_0','brz',c,ao='all',hard=50,den=1.1)
    # 앞섶을 여미는 띠와 단추, 고리
    c2=G
    for s,(x0,y0,x1,y1) in enumerate(((-.155,1.155,.165,1.085),)):
        A=lambda x,y:g.surf(['core'],y,np.arctan2(x,.2))
    B=V(.030,1.112,.262);g.cyl('btn',B-V(0,0,.012),B+V(0,0,.010),.024,rd=.004);g.ball('btn',B+V(0,0,.012),.010,.004);B2=V(-.075,1.125,.255);P=[B2+V(np.cos(v)*.024,np.sin(v)*.030-.02,.006) for v in np.linspace(0,2*np.pi,13)];g.tube('btn',P,[.0055]*13,.001,m=2);p('btn',240,'chest','brz',ao='btn',den=1.2)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
OL=V(124,107,66)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,15,1),fbm(q,58,4);inn=np.where(I>=p['half'],.45,1.)[:,None]
        if k=='inner':
            c=mixc(np.tile(V(92,66,44),(m,1)),(46,36,28),np.clip(.35+f0*.7+.4*f1,0,1)*.6);a=np.arctan2(q[:,0],q[:,2])*3.2;y=q[:,1]*9.;iy=np.floor(y);X=(a*1.6+.5*(iy%2))%1-.5;Y=y-iy;r=np.hypot(X*1.4,Y);w=np.exp(-((r-.85)/.07)**2)+np.exp(-((r-.55)/.07)**2)+np.exp(-((r-.25)/.07)**2);c=mixc(c,(158,112,66),np.clip(w,0,1)*np.clip(.8-.5*f1,.1,1)*.55);return c*(.62+.6*t)[:,None]*inn
        c=mixc(np.tile(OL,(m,1)),OL*V(.46,.45,.42),np.clip(.30+f0*.6+.4*f1,0,1)*.65);a=(u+1)*np.pi if sd<60 else u*.35+sd;s=np.sin(a*13+2.4*np.sin(t*3+a*2)+1.4*f0);c=c*(1+.26*s*np.clip(t*2,.25,1))[:,None]*(.66+.44*np.clip(t*1.4,0,1))[:,None]
        v=np.abs(noise3(q*V(1,.5,1),13,6)+.4*noise3(q,31,2));c=mixc(c,(196,176,112),np.clip(1-v/.085,0,1)*.40);e=np.clip((t-.93)/.03,0,1) if sd<65 else np.maximum(np.clip((abs(u)-.86)/.08,0,1),np.clip((t-.92)/.05,0,1));c=mixc(c,(206,182,122),e*np.clip(.75+.6*f1,0,1)*.7);c=mixc(c,(58,44,30),np.clip(f1*1.8-.95,0,1)*.7);return c*inn*(.90+.25*np.clip(n@V(-.45,.5,.7),-.5,1))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,52,4);x,y,z=q.T
    if k=='stone':
        D=nz(q-HC);d=crack(D);c=mixc(np.tile(V(98,84,72),(m,1)),(50,43,39),np.clip(.35+f0*.7+.35*f1,0,1)*.7);c=mixc(c,(112,96,78),np.clip(f2*1.1-.35,0,1)*.35);ed=np.clip(1-np.abs(d-.036)/.014,0,1);c=mixc(c,(196,138,70),ed*.75);c=mixc(c,(12,9,9),np.clip(1.25-d/.020,0,1));c=c*(.80+.34*np.clip(D@V(-.45,.75,.45),-.6,1))[:,None]
        for s in (1,-1):e=nz(V(s*.34,-.02,.92));r=np.linalg.norm(D-e,axis=1);c=mixc(c,(28,20,16),np.exp(-(r/.085)**2)*.8);c=mixc(c,(255,206,120),np.clip((.036-r)/.010,0,1))
        return finish(c,N,n,ao*0,cv*.2,cw*.3,.5,.8)
    if k=='skin':
        c=mixc(np.tile(V(186,160,130),(m,1)),(118,92,74),np.clip(.30+f1*.8,0,1)*.6);c=mixc(c,(214,192,162),np.clip(cv*1.3+.15*f2,0,1)*.45);c=mixc(c,(96,72,58),np.clip(ao*1.3-.3,0,1)*.6);return finish(c,N,n,ao*.8,cv,cw,1.1)
    if k=='brz':
        c=mixc(np.tile(V(146,100,64),(m,1)),(74,52,40),np.clip(.35+f1*.8,0,1)*.65);c=mixc(c,(214,166,112),np.clip(cv*1.4+.1*f2-.05,0,1)*.6);c=mixc(c,(96,112,84),np.clip(f0*1.4-.35,0,1)*.35);c=mixc(c,(36,26,22),np.clip(ao*1.3-.3,0,1)*.7)*(.42 if p['id']=='btn' else .80);return finish(c,N,n,ao,cv,cw,1.1)
    c=mixc(np.tile(V(58,48,34),(m,1)),(34,29,24),np.clip(.4+f1*.8,0,1)*.6);return finish(c,N,n,ao*.6,cv*.4,cw,1.)
# ── 동작. wv = 바람 띠의 (들림, 돌림), hd = 머리가 떨어져 구르는 자리(세상)와 몫
L0=dict(fL=(0,0,.0,0,0),fR=(0,0,.0,0,0))
ST=dict(L0,hip=(0,.078,0),hipR=(6,-6,0),spine=(5,-2,0),chest=(6,-3,0),neck=(3,0,0),head=(-8,8,2),aL=(.315,-.175,.320),aR=(-.24,-.34,.10),poL=(.9,-.6,-.4),hL=(-10,0,0),kL=(16,22,6),shL=(0,0,.02),shR=(0,0,0),kn=.1,wv=(0,0),hd=(0,0,0,0),hr=(0,0))
def idle(t):
    p=t/3.2;return plus(ST,hip=(.018*S_(p,.1),.030*S_(p),.010*S_(2*p)),hipR=(2*S_(p,-.1),3*S_(p,.2),3*S_(p,.05)),spine=(1.5*S_(p,-.15),0,-1.5*S_(p)),chest=(1.5*S_(p,-.2),2*S_(p,.1),0),head=(2.5*S_(p,-.3),7*S_(p,-.1),6*S_(p,-.15)),aL=(.012*S_(p,.3),.024*S_(p,-.2),.020*S_(p,-.1)),hL=(6*S_(p,-.35),0,0),kL=(8*S_(2*p,-.2),14*S_(2*p,-.25),6*S_(2*p,-.2)),wv=(7*S_(2*p)+4*S_(p,.3),9*S_(p,-.2)))
WT=1.20
def walk(t):
    """앞으로 기울어 미끄러진다. 띠와 자락이 뒤로 길게 흐른다"""
    p=t/WT;return plus(ST,hip=(.022*S_(p),.026*S_(2*p),.03),hipR=(17+3*S_(2*p,-.1),5*S_(p,.02),6*S_(p)),spine=(6+2*S_(2*p,-.15),-3*S_(p),-3*S_(p)),chest=(5+2*S_(2*p,-.2),-3*S_(p,-.05),0),head=(-22-3*S_(2*p,-.28),3*S_(p,-.1),5*S_(p,-.2)),aL=(.01,.05+.020*S_(2*p,-.2),.05+.030*S_(p,-.1)),hL=(8*S_(2*p,-.3),0,0),kL=(6*S_(p),8*S_(p,-.1),4*S_(p)),wv=(8+9*S_(2*p),7*S_(p,-.2)))
AT=track([(0,dict(ST,set=0)),
 # 몸을 뒤로 말며 망토가 부풀고, 손을 얼굴 앞으로 거둔다
 (.13,dict(hip=(-.01,.050,-.09),hipR=(-6,-16,0),spine=(-3,-6,0),chest=(-4,-8,0),head=(0,22,4),aL=(.230,-.02,.32),hL=(-46,0,0),kL=(34,50,20),wv=(34,-12),gL=0,wL=(.26,1.12,.30))),
 (.26,dict(hip=(-.02,.110,-.19),hipR=(-15,-28,3),spine=(-8,-9,0),chest=(-10,-12,-3),neck=(-3,0,0),head=(8,42,6),aL=(.170,.02,.250),hL=(-64,0,0),kL=(48,66,30),wv=(60,-16),wL=(.34,1.26,.02))),
 (.40,dict(hip=(-.02,.130,-.22),hipR=(-18,-31,3),chest=(-13,-14,-3),head=(10,47,7),aL=(.160,.03,.230),wv=(70,-18),gL=.2,wL=(.36,1.30,-.02))),
 (.455,dict(hip=(0,.06,.08),hipR=(22,-6,0),spine=(9,0,0),chest=(10,0,0),head=(-26,12,0),gL=1,wL=(.22,1.16,.62),hL=(-20,0,0),kL=(4,10,-14),wv=(20,0),shL=(0,0,.06))),
 # 거의 눕듯이 날아들어 손끝으로 움켜쥔다
 (.50,dict(hip=(0,-.02,.46),hipR=(50,-10,0),spine=(12,-6,0),chest=(12,-14,0),neck=(4,0,0),head=(-60,24,0),wL=(.05,1.04,1.60),hL=(-6,0,0),kL=(-4,4,-22),wv=(-6,4),shL=(0,.0,.12),poL=(1,-.2,-.1))),
 (.55,dict(hip=(0,-.035,.47),hipR=(53,-11,0),chest=(13,-16,0),wL=(.04,1.00,1.53),kL=(40,56,24))),
 (.66,dict(hip=(0,-.02,.34),hipR=(48,-9,0),spine=(12,-6,0),chest=(12,-13,0),head=(-56,22,0),wL=(.08,.98,1.24),kL=(52,70,34),hL=(10,0,0),wv=(4,6),gL=1)),
 (.70,dict(set=0)),(.84,dict(set=.6,hip=(0,.0,.11),hipR=(19,-2,0),spine=(7,-2,0),chest=(8,-4,0),neck=(3,0,0),head=(-22,12,2),gL=0,aL=(.290,-.14,.39),wL=(.24,1.02,.66),hL=(-4,0,0),kL=(26,34,12),wv=(14,2),shL=ST['shL'],poL=ST['poL'])),(.92,dict(set=1.)),(1.,dict(ST,set=1.,gL=0,wL=(.3,1.1,.45)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.015,.040,-.130),hipR=(-14,6,4),spine=(-6,4,2),chest=(-8,8,3),neck=(-5,0,0),head=(-26,-12,-14),aL=(.36,.02,.34),kL=(0,8,-20),wv=(-30,10))),(.14,dict(hip=(0,-.010,-.090),hipR=(12,-8,-2),spine=(9,-2,0),chest=(12,-4,0),head=(8,16,14),aL=(.27,-.22,.34),kL=(24,34,10),wv=(18,-6))),(.27,dict(hip=(0,.022,-.035),chest=(7,-3,0),head=(-10,8,-2),wv=(-4,0))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0,gL=0)),(.10,dict(hip=(.01,.075,-.110),hipR=(-14,8,4),spine=(-8,4,2),chest=(-10,8,3),neck=(-6,0,0),head=(-24,-10,-12),aL=(.38,.10,.30),kL=(-4,4,-24),wv=(30,8),limp=0,gL=0,wL=(.46,1.10,.40),hd=(0,0,0,0),hr=(0,0))),
 # 바람이 빠지듯 천이 주저앉고, 머리가 빠져나와 구른다
 (.34,dict(gL=.6,wL=(.46,.66,.56),hip=(0,-.180,-.02),hipR=(14,0,2),spine=(12,0,0),chest=(16,0,2),neck=(8,0,0),head=(14,6,8),aL=(.30,-.16,.36),kL=(10,16,4),wv=(10,0),limp=.35,hd=(.02,1.10,.30,0),hr=(20,0))),
 (.52,dict(gL=1,wL=(.50,.22,.80),hL=(-52,0,0),hip=(0,-.420,.02),hipR=(34,0,3),spine=(16,0,0),chest=(18,0,2),limp=.7,hd=(.03,.62,.46,1),hr=(60,6),aL=(.28,-.10,.42),wv=(0,0))),
 (.64,dict(hip=(0,-.530,.04),hipR=(52,0,4),limp=1.,hd=(.04,HR+.005,.60,1),hr=(110,10))),(.76,dict(wL=(.48,.150,1.02),hL=(-22,0,0),hip=(0,-.580,.05),hipR=(64,0,4),spine=(12,0,0),chest=(12,0,2),hd=(.05,HR+.075,.72,1),hr=(150,14))),
 (.90,dict(wL=(.48,.135,1.04),hip=(0,-.605,.06),hipR=(74,0,4),spine=(8,0,0),chest=(8,0,2),hd=(.06,HR+.003,.84,1),hr=(190,18),aL=(.34,-.02,.40),kL=(4,4,-6))),
 (1.20,dict(hip=(0,-.610,.06),hipR=(78,0,4),hd=(.07,HR+.003,.98,1),hr=(228,22))),(1.6,dict(hd=(.07,HR+.003,1.02,1),hr=(240,23),kL=(10,16,4),limp=1.))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.035,vmax=5.)
    def post(G,T,q):
        a,b=np.asarray(q.get('wv',(0,0)),float);l=float(q.get('limp',0));u=np.eye(3)*1.
        for j,pa,s in (('wn','chest',1.),('wh','hips',.6)):T[j]=T[pa]+G[pa]@(RP[j]-RP[pa]);yaw=half(np.eye(3),G['hips'],.5);G[j]=yaw@E_(a*s-22*l,b*s,0)
        hd=np.asarray(q.get('hd',(0,0,0,0)),float);w=np.clip(hd[3],0,1)
        if w>0:r=np.asarray(q['hr'],float);R=E_(r[0],r[1],0)@E_(-8,8,2);c=T['head']+G['head']@(HC-RP['head']);c=c*(1-w)+hd[:3]*w;G['head']=half(G['head'],R,w);T['head']=c-G['head']@(HC-RP['head'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.72,1.15,.62)
