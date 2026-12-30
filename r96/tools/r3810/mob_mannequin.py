"""규칙을 어기지 않는 마네킹(relief205): 각진 빈 얼굴, 이음매가 드러난 회보라 껍데기, 검은 경첩. 박자에 맞춰 딱딱 끊어 움직이고, 넘어질 때도 차렷 자세 그대로다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3,L as LT
def skeleton():
    human(hip=.93,spine=1.05,chest=1.18,neck=1.44,head=1.50,sx=.190,sy=1.375,sz=-.012,el=(.212,1.125,-.016),wr=(.216,.885,.004),tx=.088,ty=.895,kn=(.098,.520,.012),an=(.106,.098,-.018),toe=.165,fingers=True,palm=.07)
G=Grid((-.36,-.01,-.20),(.36,1.80,.24),.0050)
HX=V(0,1.638,.022)
def headmesh():
    """머리만은 거리장 겉면 대신 모서리가 칼같은 각기둥으로 바꾼다(원화의 각진 덩이)"""
    R=frame((0,1,-.02),(0,0,1));A=[];T=[];L_=((-.133,.066,.070,.026),(-.108,.094,.099,.036),(-.03,.099,.105,.040),(.05,.102,.107,.041),(.108,.101,.105,.040),(.134,.078,.082,.030))
    for y,w,d,c in L_:
        for x,z in ((w-c,d),(w,d-c),(w,-d+c),(w-c,-d),(-w+c,-d),(-w,-d+c),(-w,d-c),(-w+c,d)):A.append(HX+R@V(x,y,z*(1.03 if z>0 and y<.0 else 1)))
    n=len(L_)
    for i in range(n-1):
        for j in range(8):a,b=i*8+j,i*8+(j+1)%8;T+=[(a,b,b+8),(a,b+8,a+8)]
    for j in range(1,7):T.append((0,j+1,j));o=(n-1)*8;T.append((o,o+j,o+j+1))
    A=np.array(A);T=np.array(T);c=A.mean(0);f=A[T];s_=np.einsum('ij,ij->i',np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]),f.mean(1)-c);T[s_<0]=T[s_<0][:,::-1]
    return A,T
def box(q):q['P'],q['T']=headmesh();q['W']=one(q['P'],'head')
def shape():
    g=G;Z=(0,0,1)
    # 머리: 이목구비 없는 각진 덩이
    A,F_=headmesh();X=g.P((slice(None),)*3);d_=np.full(g.n,-9.,np.float32)
    for a,b,c in A[F_]:n_=nz(np.cross(b-a,c-a));d_=np.maximum(d_,sum((X[i]-a[i])*n_[i] for i in range(3)))
    g.F['head']=np.minimum(d_,.12).astype(np.float32);g.cyl('neckj',(0,1.42,-.004),(0,1.515,.010),.036,.034,rd=.004)
    for y in (1.445,1.468,1.491):g.cyl('neckj',(0,y,.000),(0,y+.010,.002),.043,rd=.003)
    # 가슴: 앞가운데가 살짝 솟은 껍데기, 목깃
    g.cone('chest',(-.085,1.345,-.012),(.085,1.345,-.012),.078,.078,.05,(1,1,1.0));g.cone('chest',(0,1.33,.0),(0,1.175,.004),.118,.090,.05,(1.18,1,.88));g.cone('chest',(0,1.285,.040),(0,1.235,.038),.070,.052,.05,(1.5,1,.8));g.cyl('chest',(0,1.385,-.004),(0,1.447,.004),.060,.054,sm=.02,rd=.005)
    for s in (1,-1):g.plane('chest',p=(s*.060,1.30,.092),n=(s*.55,.32,.80));g.plane('chest',p=(s*.060,1.23,.088),n=(s*.50,-.30,.82));g.plane('chest',p=(s*.07,1.30,-.080),n=(s*.40,.15,-.90))
    g.slab('chest',(0,1.10,0),np.eye(3),(.2,.045,.2),.002,cut=True)
    g.cone('waist',(0,1.165,.002),(0,1.05,.004),.082,.088,.02,(1.10,1,.86));g.slab('waist',(0,1.022,0),np.eye(3),(.2,.03,.2),.002,cut=True)
    # 골반: 다리 구멍을 비스듬히 파낸 껍데기
    g.cone('hips',(0,1.045,.002),(0,.955,-.004),.092,.112,.03,(1.16,1,.92));g.cone('hips',(0,.94,-.006),(0,.862,.006),.100,.046,.04,(1.25,1,1))
    for s in (1,-1):g.cone('hips',(s*.058,.935,-.050),(s*.056,.905,-.050),.066,.062,.03)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];h=HAND[n];m=lambda x,y,z:V(s*x,y,z)
        g.ball('ja'+n,a+m(-.012,0,0),.045);g.slab('ja'+n,a+m(.0,-.004,0),np.eye(3),(.038,.040,.030),.005)
        # 위팔: 어깨 뚜껑이 있는 네모진 통
        R=frame(e-a,Z);g.slab('ua'+n,a*.52+e*.48+m(.002,.006,0),R,(.043,.098,.046),.010,(.10,.10),.026);g.cone('ua'+n,a+m(.010,.0,0),a+m(.006,-.04,0),.050,.046,.02)
        g.cyl('jb'+n,e+m(-.042,0,0),e+m(.042,0,0),.0285,rd=.004);g.slab('jb'+n,e,frame(e-a,Z),(.024,.046,.026),.004)
        R=frame(w-e,Z);g.slab('fa'+n,e*.46+w*.54,R,(.039,.085,.042),.009,(.16,.16),.024)
        if n=='L':q=e*.38+w*.62;d=nz(w-e);g.cyl('fa'+n,q-d*.007,q+d*.007,.0460,rd=.002,sm=.002)
        g.cyl('jc'+n,w-nz(w-e)*.018,w+nz(w-e)*.020,.0235,rd=.003)
        # 손: 손등 판, 마디 있는 손가락 넷과 엄지
        d=nz(w-e);x=V(s,0,0);x=nz(x-d*(x@d));z=np.cross(x,d)*s;z=z*np.sign(z[2]);g.slab('ha'+n,w+d*.052,np.stack([np.cross(d,z),d,z],1),(.0155,.036,.039),.007,(0,-.08),.010)
        for i in range(4):
            q=w+d*(.087-.003*abs(i-1.4))+z*(.029-.0195*i);l=(.040,.044,.042,.034)[i];g.cyl('k1'+n,q,q+d*l,.0098,.0092,rd=.003,sm=.001);g.cyl('k2'+n,q+d*(l+.002),q+d*(l+l*.86),.0090,.0070,rd=.004,sm=.001)
        g.cyl('tb'+n,w+d*.030+z*.034,w+d*.062+z*.058,.0125,.0105,rd=.004);g.cyl('tb'+n,w+d*.062+z*.058,w+d*.094+z*.062,.0105,.0080,rd=.004)
        # 다리: 넓적다리 껍데기, 무릎 경첩, 정강이, 발목 띠, 각진 신
        g.ball('jh'+n,t+m(0,-.01,0),.066);g.cone('th'+n,t+m(.004,-.030,-.002),k+m(0,.075,.002),.0790,.0530,.03,(1,1,1.10));g.slab('th'+n,k+m(0,-.005,0),np.eye(3),(.09,.045,.09),.002,cut=True)
        g.plane('th'+n,p=t+m(.050,-.16,.050),n=(s*.72,-.05,.70));g.plane('th'+n,p=t+m(-.034,-.16,.060),n=(-s*.60,-.05,.80))
        g.cyl('jk'+n,k+m(-.046,0,0),k+m(.046,0,0),.034,rd=.004);g.slab('jk'+n,k,np.eye(3),(.030,.056,.034),.005);g.slab('jk'+n,k+m(0,.002,.030),np.eye(3),(.021,.026,.014),.004)
        g.cone('si'+n,k+m(.001,-.085,-.006),c+m(0,.075,0),.0545,.0400,.03,(1,1,1.12));g.cone('si'+n,k+m(0,-.10,-.022),k+m(0,-.20,-.014),.044,.034,.04);g.slab('si'+n,k+m(0,.005,0),np.eye(3),(.09,.050,.09),.002,cut=True)
        g.plane('si'+n,p=k+m(.030,-.2,.028),n=(s*.70,-.08,.70));g.plane('si'+n,p=k+m(-.024,-.2,.030),n=(-s*.66,-.08,.74))
        g.cyl('jf'+n,c+m(0,-.03,0),c+m(0,.055,0),.0310,rd=.004)
        g.cyl('ft'+n,c+m(0,.004,0),c+m(0,.050,-.002),.0520,.0500,rd=.005,sq=(1,1.10));o=.5*(c+T);g.slab('ft'+n,V(o[0],.034,o[2]-.014),np.eye(3),(.047,.032,.125),.010,(.12,.10),.020);g.cone('ft'+n,c+m(0,-.02,-.004),T+V(0,.012,-.05),.046,.034,.03,(1,1,1))
    arm=lambda k:k[:2] in('ja','ua','jb','fa','jc','ha','k1','k2','tb');g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    p=lambda k,t,b,kind='shell',**q:part(g,[k],t,b,kind,hard=38,ao='arm' if arm(k) else 'all',**q)
    box(p('head',420,'head',den=1.5));p('neckj',240,'neck','joint',den=.7);p('chest',1500,'chest');p('waist',500,'spine');p('hips',900,'hips')
    for n in 'LR':
        p('ja'+n,170,'ua'+n,'joint',den=.7);p('ua'+n,420,'ua'+n);p('jb'+n,230,'fa'+n,'joint',den=.7);p('fa'+n,360,'fa'+n);p('jc'+n,90,'ha'+n,'joint',den=.7);p('ha'+n,170,'ha'+n)
        p('k1'+n,300,'k1'+n);p('k2'+n,280,'k2'+n);p('tb'+n,150,'tb'+n);p('jh'+n,110,'th'+n,'joint',den=.6);p('th'+n,520,'th'+n);p('jk'+n,260,'si'+n,'joint',den=.7);p('si'+n,480,'si'+n);p('jf'+n,80,'ft'+n,'joint',den=.6);p('ft'+n,380,'ft'+n)
ln=lambda d,w=.0046:np.clip(1.25-np.abs(d)/w,0,1)
def color(p,q,n,lu,I):
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,4,2),fbm(Q,14,1),fbm(Q,60,4);x,y,z=q.T;m=len(Q)
    if p['kind']=='joint':
        c=mixc(np.tile(V(30,29,37),(m,1)),(62,60,72),np.clip(cv*1.5+.2*f2,0,1)*.7);c=mixc(c,(96,70,58),np.clip(f1-.55,0,1)*.5);return finish(c,N,n,ao*.8,cv,cw,1.2)
    c=mixc(np.tile(V(138,135,152),(m,1)),(102,100,122),np.clip(.35+f0*.9,0,1)*.55);c=mixc(c,(184,179,184),np.clip(cv*.9+.1*f2,0,1)*.45);c=mixc(c,(118,104,112),np.clip(ao*1.1-.12+.25*f1,0,1)*.62)   # 틈에 낀 때
    c=mixc(c,(150,128,116),np.clip(f1-.35,0,1)*.45)
    # 이음선
    h=p['P'];s=0*x;ax=np.abs(x);torso=(ax<.17)&(y>.84)&(y<1.45);
    if torso.all() or (y.min()>.80 and ax.max()<.21 and y.max()<1.5):
        s=np.maximum(s,ln(x)*(y>.88)*(y<1.44));s=np.maximum(s,ln(ax-(.070+.34*np.clip(1.18-y,0,.2)-.10*np.clip(y-1.22,0,.2)))*(z>0)*(y<1.36));s=np.maximum(s,ln(y-(1.335-.55*ax))*(z>0)*(ax>.02));s=np.maximum(s,ln(ax-(.085+.05*np.sin((y-.9)*9)))*(z<0));s=np.maximum(s,ln(y-(1.30+.2*ax))*(z<0))
        s=np.maximum(s,ln(y-(.965+.55*(ax-.05)))*(ax>.04)*(z>0)*(y<1.03))
    if y.min()>1.48:s=np.maximum(s,ln(z-.012,.0013)*.8)
    if y.max()<.86:s=np.maximum(s,ln(z-.012-.02*np.sin(y*9),.0015)*(y>.14)*.8);s=np.maximum(s,ln(y-.026,.0018)*(y<.05))
    c=mixc(c,(44,40,52),s*.88)
    # 금: 가늘게 갈라진 자국. 얼굴에는 크게 하나
    w=np.abs(noise3(Q,11,2)+.5*noise3(Q,26,5));ck=np.clip(1-w/.055,0,1)*np.clip(fbm(Q,6,9)*2.2-.75,0,1);c=mixc(c,(52,44,54),ck*.9)
    ch=np.clip((cv*1.1+.5*f2+.35*f1-.78)/.1,0,1);c=mixc(c,(70,64,74),ch*.8)   # 모서리가 깨져 속이 드러남
    if y.min()>1.45:
        a=x+.020;b=y-1.70;w=np.abs(a-.030*np.sin(b*21)-.012*np.sin(b*57)+.25*b);k=np.clip(1-w/(.0022+.010*np.clip(b+.02,0,.1)),0,1)*(z>.02)*(b>-.115);c=mixc(c,(38,32,42),k*.92);w=np.abs(b+.035+.7*a)+0*a;c=mixc(c,(44,38,48),np.clip(1-w/.0020,0,1)*(a>.005)*(a<.066)*(z>.02)*.85)
        c=mixc(c,(120,112,132),np.clip(1-np.hypot(x/.075,(y-1.655)/.055),0,1)*(z>.03)*.55)   # 눈이 있어야 할 자리가 옅게 꺼져 보임
    if y.min()>.86 and x.min()>.12 and y.max()<1.16:c=mixc(c,(54,132,158),np.clip(1-np.abs(y-(.62*.885+.38*1.125))/.0075,0,1)**.4*.92)
    return finish(c,N,n,np.clip(ao*1.35,0,1),cv,cw,.42,.9)
# ── 동작
ST=dict(hip=(0,-.008,0),hipR=(0,0,0),spine=(0,0,0),chest=(-2,0,0),neck=(0,0,0),head=(2,0,0),fL=(-.012,0,0,0,4),fR=(.012,0,0,0,4),aL=(.226,-.372,.030),aR=(-.200,-.060,.232),poL=(.5,-.1,-1),poR=(-.35,-.3,-1),hR=(0,-90,0),hL=(0,0,0),kL=(10,8,0),kR=(6,8,8),shL=(0,0,0),shR=(0,0,0),kn=.05)
tick=lambda t,a,b:np.clip((t-a)/(b-a),0,1)
def snap(t,a,d=.07):   # 딱 멈추는 움직임: 살짝 넘쳤다가 제자리
    u=np.clip((t-a)/d,0,3);return np.where(u<1,u*u*(3-2*u),1+.16*np.exp(-2.4*(u-1))*np.sin((u-1)*7)*(u<3))
def idle(t):
    y=0
    for a,v in ((.50,14),(.72,14),(.94,14),(1.75,-21),(1.97,-21)):y=y+v*float(snap(t,a,.06))
    p=t/3.2;w=float(snap(t,2.45,.05)-snap(t,2.80,.08));return plus(ST,hip=(.004*S_(p,.2),.006*S_(p),0),hipR=(.6*S_(p,.1),0,0),chest=(1.7*S_(p),0,0),head=(0,y,8*w),aR=(0,.004*S_(p,-.1),0),kR=(16*w,24*w,0),hR=(0,0,6*w))
WT=1.0
def walk(t):
    """행진: 넓적다리를 허리까지 들어 박자마다 딱 내려놓는다. 팔은 규칙대로 하나만 젓는다"""
    p=t/WT;b=dict(ST)
    def ft(p):
        p%=1;d=.56
        if p<d:return (0,0,.17*(1-2*p/d),0,3)
        u=(p-d)/(1-d);e=u*u*(3-2*u);l=np.sin(np.pi*min(1,u*1.02))**.75;return (0,.33*max(0,l),-.17+.34*e+.10*np.sin(np.pi*u),16*np.sin(np.pi*u)-6*np.sin(2*np.pi*u),3)
    b.update(fL=ft(p),fR=ft(p+.5));j=.010*np.exp(-((p*2)%1)*7)*np.cos(((p*2)%1)*26);sw=np.tanh(2.2*C_(p,-.03))/np.tanh(2.2)
    b.update(hip=(.030*S_(p,-.02),-.034+.018*C_(2*p,-.30)-j,.0),hipR=(0,-5*sw,-2.6*S_(p,-.02)),chest=(-2,9*sw,0),spine=(0,2*sw,-1.4*S_(p,-.02)),head=(2+60*j,-6*sw,2.*S_(p,-.02)),aL=(.224,-.360,.03-.17*sw),aR=(-.200,-.060+.4*j,.232),hL=(-6*sw,0,0));return b
P0=dict(hR=(0,86,0),kR=(82,88,26))
W=dict(gR=1,poR=(-1,-.2,-.2))
AT=track([(0,dict(ST,gR=0,wR=(-.2,1.12,.30))),(.07,dict(ST)),
 (.16,dict(P0,hip=(-.008,-.018,-.030),hipR=(0,-14,0),chest=(-3,-16,0),spine=(0,-6,0),head=(2,36,0),aR=(-.250,.060,.060),poR=(-.75,.05,-1),fL=(-.012,.07,.0,4,4),fR=(.012,0,0,0,16),aL=(.226,-.36,.02))),
 (.24,dict(hip=(-.014,-.024,-.055),hipR=(0,-18,0),chest=(-6,-20,0),head=(3,45,0),aR=(-.262,.165,-.020),poR=(-.8,.30,-1),fL=(-.012,.09,-.01,6,4),fR=(.012,0,0,0,20))),
 (.40,dict(hip=(-.014,-.026,-.060),hipR=(0,-19,0),chest=(-7,-21,0),spine=(0,-7,0),head=(3,47,0),aR=(-.265,.172,-.040),fL=(-.012,.10,-.015,8,4),gR=0,wR=(-.22,1.10,.05))),
 (.455,dict(hip=(-.004,-.055,.060),hipR=(1,2,0),chest=(0,0,0),spine=(1,0,0),head=(1,-2,0),aR=(-.215,.175,.190),poR=(-.95,.0,-.6),gR=.6,wR=(-.15,1.36,.36),fL=(-.012,.05,.40,-4,4),fR=(.012,0,0,8,20),shR=(0,0,.01))),
 (.50,dict(W,hip=(.0,-.074,.185),hipR=(3,22,0),chest=(3,24,0),spine=(3,8,0),head=(-5,-54,0),wR=(-.09,1.375,1.02),aL=(.226,-.33,-.12),fL=(-.012,0,.43,0,4),fR=(.012,0,-.01,24,16),shR=(0,0,.060))),
 (.535,dict(hip=(.0,-.080,.195),chest=(4,26,0),wR=(-.09,1.370,1.035),head=(-5,-57,2))),(.57,dict(hip=(.0,-.071,.181),chest=(2,23,0),wR=(-.09,1.380,1.015),head=(-5,-53,-1))),
 (.72,dict(W,hip=(.0,-.074,.185),hipR=(3,22,0),chest=(3,24,0),spine=(3,8,0),head=(-5,-54,0),wR=(-.09,1.375,1.02),aL=(.226,-.33,-.12),fL=(-.012,0,.43,0,4),fR=(.012,0,-.01,24,16),shR=(0,0,.060),aR=(-.205,-.040,.280),**P0)),
 (.80,dict(gR=0,hip=(0,-.045,.09),hipR=(0,5,0),chest=(-1,3,0),spine=(0,2,0),head=(1,-9,0),aR=(-.205,-.040,.280),poR=(-.35,-.3,-1),shR=(0,0,0),fL=(-.012,.06,.18,4,4),fR=(.012,0,0,10,8),hR=(0,-40,0),kR=(40,44,16))),
 (.88,dict(ST,hip=(0,-.014,.008))),(1.,ST)],1.)
HT=track([(0,ST),(.045,dict(hip=(.01,-.02,-.070),hipR=(-9,8,0),chest=(-12,12,0),head=(-20,-22,-10),aR=(-.235,-.02,.24),aL=(.27,-.35,.14),fL=(-.012,0,0,-9,4),fR=(.012,0,0,-9,4))),(.12,dict(hip=(0,-.012,-.030),hipR=(5,-3,0),chest=(4,-4,0),head=(9,10,6),aR=(-.195,-.08,.31),aL=(.21,-.37,-.02),fL=(-.012,0,0,2,4),fR=(.012,0,0,2,4))),(.20,dict(hip=(0,-.010,-.012),hipR=(-3,1,0),chest=(-4,1,0),head=(-3,-5,-3),fL=(-.012,0,0,0,4),fR=(.012,0,0,0,4))),(.29,dict(hip=(0,-.008,.004),hipR=(1,0,0),chest=(-1,0,0),head=(3,3,1),aR=ST['aR'],aL=ST['aL'])),(.44,ST)],.44)
def death(t):
    """차렷 자세 그대로 뒤로 넘어간다. 바닥에 부딪혀 한 번 튀고, 그제야 관절이 풀린다"""
    a=.12;T=.80;u=np.clip((t-a)/(T-a),0,1);th=-90*(.10*u+.90*u**3.0)
    if t>T:v=t-T;th=-90+(9*abs(np.sin(v*np.pi/.26))*np.exp(-v*5.5) if v<.52 else 0)
    r=np.radians(th);pv=V(0,0,-.088);R=E_(th,0,0);mv=lambda p:R@(p-pv)+pv;lift=.062*np.clip(-th/90,0,1)**2;sl=.80*u**2.2;d=dict(plus(ST));k=float(snap(t,a-.06,.08));k2=np.clip((t-T)/.30,0,1);k2=k2*k2*(3-2*k2);jl=np.exp(-max(0,t-T)*7)*(t>T)*np.sin((t-T)*34)
    d['hip']=mv(RP['hips'])-RP['hips']+V(0,lift,sl);d['hipR']=(th,0,0)
    for n in 'LR':d['f'+n]=tuple(mv(RP['ft'+n])-RP['ft'+n]+V((.012 if n=='R' else -.012)+(.05 if n=='L' else -.03)*k2,lift,sl))+(th,4+(26 if n=='L' else 34)*k2)
    d['aR']=tuple(np.array([-.200,-.060,.232])*(1-k2)+V(-.45,-.08,.10)*k2);d['aL']=tuple(np.array([.226,-.372,.030])*(1-k2)+V(.39,-.24,.08)*k2);d['head']=(2-6*k+10*jl,34*k2,8*k-22*k2);d['chest']=(-2+3*jl,0,3*k2);d['hR']=(0,-90+60*k2,0);d['kR']=(6+30*k2,8+34*k2,8);d['kL']=(10+22*k2,8+20*k2,0);d['poR']=(-.35-.65*k2,-.3,-1+1.3*k2);d['poL']=(.5+.5*k2,-.1,-1+1.3*k2);d['kn']=.05+.5*k2;return d
def clips():
    OPT.update(sole=((-.096,.145),(-.096,-.075)));return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',death,1.6,False,60)]

TONE=(.95,1.12)
